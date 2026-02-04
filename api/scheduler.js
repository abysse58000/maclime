/**
 * SCHEDULER v2
 * Déclenche l'allumage/extinction automatique à des heures précises
 * Features: vérification d'état, cooldown, logging, traçabilité
 */

import { TuyaContext } from '@tuya/tuya-connector-nodejs';
import { kv } from '@vercel/kv';
import {
  TUYA_CONFIG,
  CONTROL_CODES,
  STATUS_CODES,
  Validators,
  Logger,
  TuyaError,
  ErrorHandler,
} from './tuya-config.js';

// ============================================================================
// CONSTANTES
// ============================================================================

const SCHEDULER_LOG_KEY = 'scheduler_logs';
const SCHEDULER_STATE_KEY = 'scheduler_state';
const MAX_LOG_ENTRIES = 100;
const TIMEZONE = 'Europe/Paris';

// ============================================================================
// UTILITAIRES DE DATE/HEURE
// ============================================================================

function getCurrentHour() {
  const now = new Date();
  const formatter = new Intl.DateTimeFormat('fr-FR', {
    timeZone: TIMEZONE,
    hour: 'numeric',
    hour12: false,
  });
  return parseInt(formatter.format(now));
}

function getCurrentTime() {
  const now = new Date();
  const formatter = new Intl.DateTimeFormat('fr-FR', {
    timeZone: TIMEZONE,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
  return formatter.format(now);
}

// ============================================================================
// LOGGING SCHEDULER
// ============================================================================

async function logSchedulerAction(action, status, details = {}) {
  try {
    const logEntry = {
      timestamp: new Date().toISOString(),
      time: getCurrentTime(),
      action,
      status, // 'success' | 'skipped' | 'error'
      details,
    };

    // Récupérer les logs précédents
    let logs = [];
    try {
      const cached = await kv.get(SCHEDULER_LOG_KEY);
      if (cached) {
        logs = JSON.parse(cached);
      }
    } catch (error) {
      Logger.warn('Error reading scheduler logs:', error.message);
    }

    // Ajouter le nouveau log
    logs.unshift(logEntry);

    // Garder seulement les MAX_LOG_ENTRIES derniers
    logs = logs.slice(0, MAX_LOG_ENTRIES);

    // Sauvegarder
    await kv.set(SCHEDULER_LOG_KEY, JSON.stringify(logs));
    Logger.log(`Scheduler log: ${action} [${status}]`, details);

    return logEntry;
  } catch (error) {
    Logger.error('Error logging scheduler action:', error.message);
  }
}

// ============================================================================
// STATE MANAGEMENT
// ============================================================================

async function getSchedulerState() {
  try {
    const state = await kv.get(SCHEDULER_STATE_KEY);
    return state ? JSON.parse(state) : { lastOnHour: null, lastOffHour: null };
  } catch (error) {
    Logger.warn('Error reading scheduler state:', error.message);
    return { lastOnHour: null, lastOffHour: null };
  }
}

async function setSchedulerState(state) {
  try {
    await kv.set(SCHEDULER_STATE_KEY, JSON.stringify(state));
  } catch (error) {
    Logger.warn('Error saving scheduler state:', error.message);
  }
}

// ============================================================================
// TUYA OPERATIONS
// ============================================================================

async function createTuyaContext() {
  const accessId = process.env.TUYA_ID;
  const accessSecret = process.env.TUYA_SECRET;

  if (!accessId || !accessSecret) {
    throw new TuyaError(
      'Variables d\'environnement Tuya manquantes (TUYA_ID, TUYA_SECRET)',
      'MISSING_ENV_VARS'
    );
  }

  return new TuyaContext({
    baseUrl: TUYA_CONFIG.BASE_URL,
    accessKey: accessId,
    secretKey: accessSecret,
  });
}

async function getDeviceStatus(tuya, deviceId) {
  try {
    const response = await tuya.request({
      path: `/v1.0/devices/${deviceId}/status`,
      method: 'GET',
    });

    if (!response.success) {
      throw new TuyaError(
        response.msg || 'Impossible de récupérer le statut',
        'STATUS_FETCH_FAILED'
      );
    }

    // Extraire la valeur Power du statut
    const powerStatus = response.result?.find(item => item.code === CONTROL_CODES.POWER);
    return powerStatus?.value;
  } catch (error) {
    Logger.error('Error fetching device status:', error.message);
    throw error;
  }
}

async function sendPowerCommand(tuya, deviceId, powerOn) {
  try {
    const response = await tuya.request({
      path: `/v1.0/devices/${deviceId}/commands`,
      method: 'POST',
      body: {
        commands: [
          {
            code: CONTROL_CODES.POWER,
            value: powerOn,
          },
        ],
      },
    });

    if (!response.success) {
      throw new TuyaError(
        response.msg || 'Impossible d\'envoyer la commande',
        'COMMAND_FAILED'
      );
    }

    return response;
  } catch (error) {
    Logger.error('Error sending power command:', error.message);
    throw error;
  }
}

// ============================================================================
// SCHEDULER LOGIC
// ============================================================================

async function executeScheduler() {
  const currentHour = getCurrentHour();
  const currentTime = getCurrentTime();
  const deviceId = process.env.TUYA_DEVICE;

  if (!deviceId) {
    throw new TuyaError(
      'ID de l\'appareil Tuya manquant (TUYA_DEVICE)',
      'MISSING_DEVICE_ID'
    );
  }

  Logger.log(`Scheduler check at ${currentTime} (hour: ${currentHour})`);

  // Récupérer l'état du planificateur
  const state = await getSchedulerState();

  // Récupérer les horaires configurés
  let hourOn = null;
  let hourOff = null;
  try {
    hourOn = await kv.get('hour_on');
    hourOff = await kv.get('hour_off');
  } catch (error) {
    Logger.warn('Error fetching scheduled hours:', error.message);
  }

  // Utiliser les defaults si non configurés
  hourOn = hourOn ? parseInt(hourOn) : 7;
  hourOff = hourOff ? parseInt(hourOff) : 22;

  // Valider les heures
  try {
    Validators.validateHour(hourOn);
    Validators.validateHour(hourOff);
  } catch (error) {
    Logger.error('Invalid scheduled hours:', error.message);
    await logSchedulerAction('validate_hours', 'error', {
      hourOn,
      hourOff,
      error: error.message,
    });
    throw error;
  }

  // Initialiser Tuya
  const tuya = await createTuyaContext();

  // ========================================================================
  // HEURE D'ALLUMAGE
  // ========================================================================
  if (currentHour === hourOn && state.lastOnHour !== hourOn) {
    Logger.log(`Triggering ON command at ${hourOn}h`);

    try {
      // Vérifier l'état actuel
      const currentPower = await getDeviceStatus(tuya, deviceId);
      Logger.log(`Current power state: ${currentPower}`);

      if (currentPower === true) {
        // Déjà allumé, skip
        Logger.log('Device already ON, skipping');
        await logSchedulerAction('turn_on', 'skipped', {
          currentPower,
          reason: 'Already powered on',
        });
      } else {
        // Envoyer la commande ON
        const response = await sendPowerCommand(tuya, deviceId, true);
        Logger.log('Device turned ON successfully', response);

        await logSchedulerAction('turn_on', 'success', {
          hour: hourOn,
          tid: response.tid,
        });
      }

      // Mettre à jour l'état
      state.lastOnHour = hourOn;
      await setSchedulerState(state);
    } catch (error) {
      Logger.error(`Error turning on device at ${hourOn}h:`, error.message);
      await logSchedulerAction('turn_on', 'error', {
        hour: hourOn,
        error: error.message,
      });
    }
  }

  // ========================================================================
  // HEURE D'EXTINCTION
  // ========================================================================
  if (currentHour === hourOff && state.lastOffHour !== hourOff) {
    Logger.log(`Triggering OFF command at ${hourOff}h`);

    try {
      // Vérifier l'état actuel
      const currentPower = await getDeviceStatus(tuya, deviceId);
      Logger.log(`Current power state: ${currentPower}`);

      if (currentPower === false) {
        // Déjà éteint, skip
        Logger.log('Device already OFF, skipping');
        await logSchedulerAction('turn_off', 'skipped', {
          currentPower,
          reason: 'Already powered off',
        });
      } else {
        // Envoyer la commande OFF
        const response = await sendPowerCommand(tuya, deviceId, false);
        Logger.log('Device turned OFF successfully', response);

        await logSchedulerAction('turn_off', 'success', {
          hour: hourOff,
          tid: response.tid,
        });
      }

      // Mettre à jour l'état
      state.lastOffHour = hourOff;
      await setSchedulerState(state);
    } catch (error) {
      Logger.error(`Error turning off device at ${hourOff}h:`, error.message);
      await logSchedulerAction('turn_off', 'error', {
        hour: hourOff,
        error: error.message,
      });
    }
  }

  return {
    currentHour,
    hourOn,
    hourOff,
    status: 'OK',
  };
}

// ============================================================================
// HTTP HANDLER
// ============================================================================

export default async function handler(req, res) {
  try {
    Logger.log('Scheduler handler called');
    Logger.log(`Method: ${req.method}, URL: ${req.url}`);

    const result = await executeScheduler();

    return res.status(200).json({
      success: true,
      ...result,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    const tuyaError = error instanceof TuyaError
      ? error
      : ErrorHandler.handleTuyaError(error, 'scheduler');

    Logger.error('Scheduler execution failed:', tuyaError.message);

    return res.status(500).json(
      ErrorHandler.formatErrorResponse(tuyaError)
    );
  }
}

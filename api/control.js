/**
 * CONTROL API v2
 * Gère les commandes et le statut du climatiseur via Tuya Cloud API
 * Features: validation, cache, retry logic, logging détaillé
 */

import { TuyaContext } from '@tuya/tuya-connector-nodejs';
import { kv } from '@vercel/kv';
import {
  TUYA_CONFIG,
  CONTROL_CODES,
  STATUS_CODES,
  Validators,
  Converters,
  Logger,
  TuyaError,
  ErrorHandler,
} from './tuya-config.js';

// ============================================================================
// CONSTANTES LOCALES
// ============================================================================

const CACHE_TTL = 10; // secondes
const STATUS_CACHE_KEY = 'tuya_status_cache';
const LAST_COMMAND_KEY = 'tuya_last_command';
const COMMAND_COOLDOWN = 500; // ms entre deux commandes

// ============================================================================
// INITIALISATION TUYA
// ============================================================================

function createTuyaContext(accessId, accessSecret) {
  if (!accessId || !accessSecret) {
    throw new TuyaError(
      'Identifiants Tuya manquants',
      'MISSING_CREDENTIALS'
    );
  }

  return new TuyaContext({
    baseUrl: TUYA_CONFIG.BASE_URL,
    accessKey: accessId,
    secretKey: accessSecret,
  });
}

// ============================================================================
// CACHE MANAGEMENT
// ============================================================================

async function getFromCache(key) {
  try {
    const cached = await kv.get(key);
    if (!cached) return null;

    const { data, timestamp } = JSON.parse(cached);
    const age = (Date.now() - timestamp) / 1000;

    if (age > CACHE_TTL) {
      await kv.del(key);
      return null;
    }

    Logger.debug(`Cache hit for ${key} (age: ${age.toFixed(1)}s)`);
    return data;
  } catch (error) {
    Logger.warn(`Cache read error for ${key}:`, error.message);
    return null;
  }
}

async function setCache(key, data) {
  try {
    await kv.setex(
      key,
      CACHE_TTL,
      JSON.stringify({ data, timestamp: Date.now() })
    );
    Logger.debug(`Cache set for ${key}`);
  } catch (error) {
    Logger.warn(`Cache write error for ${key}:`, error.message);
  }
}

async function invalidateCache() {
  try {
    await kv.del(STATUS_CACHE_KEY);
    Logger.debug('Status cache invalidated');
  } catch (error) {
    Logger.warn('Cache invalidation error:', error.message);
  }
}

// ============================================================================
// COOLDOWN ANTI-DOUBLONS
// ============================================================================

async function checkCommandCooldown() {
  try {
    const lastCommand = await kv.get(LAST_COMMAND_KEY);
    if (!lastCommand) return true;

    const timeSinceLastCommand = Date.now() - parseInt(lastCommand);
    if (timeSinceLastCommand < COMMAND_COOLDOWN) {
      Logger.warn(`Command cooldown active (${COMMAND_COOLDOWN}ms)`);
      return false;
    }
    return true;
  } catch (error) {
    Logger.warn('Cooldown check error:', error.message);
    return true;
  }
}

async function setCommandCooldown() {
  try {
    await kv.set(LAST_COMMAND_KEY, String(Date.now()), { ex: 1 });
  } catch (error) {
    Logger.warn('Cooldown set error:', error.message);
  }
}

// ============================================================================
// RETRY LOGIC
// ============================================================================

async function retryWithExponentialBackoff(fn, retries = TUYA_CONFIG.RETRY_COUNT) {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      if (attempt === retries) throw error;

      const delay = TUYA_CONFIG.RETRY_DELAY * Math.pow(2, attempt - 1);
      Logger.warn(`Attempt ${attempt}/${retries} failed. Retrying in ${delay}ms...`);
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }
}

// ============================================================================
// STATUS RETRIEVAL
// ============================================================================

async function fetchDeviceStatus(tuya, deviceId) {
  Logger.log(`Fetching status for device: ${deviceId}`);

  return retryWithExponentialBackoff(async () => {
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

    Logger.log(`Status fetched successfully for device: ${deviceId}`);
    return response.result || [];
  });
}

// ============================================================================
// COMMAND SENDING
// ============================================================================

async function sendDeviceCommand(tuya, deviceId, code, value) {
  // Vérifier le cooldown
  const canSend = await checkCommandCooldown();
  if (!canSend) {
    throw new TuyaError(
      'Commande trop rapide. Attendez quelques millisecondes.',
      'COMMAND_COOLDOWN'
    );
  }

  Logger.log(`Sending command to device: ${deviceId}`, { code, value });

  return retryWithExponentialBackoff(async () => {
    const response = await tuya.request({
      path: `/v1.0/devices/${deviceId}/commands`,
      method: 'POST',
      body: {
        commands: [{ code, value }],
      },
    });

    if (!response.success) {
      throw new TuyaError(
        response.msg || 'Impossible d\'envoyer la commande',
        'COMMAND_FAILED'
      );
    }

    // Mettre à jour le cooldown
    await setCommandCooldown();

    // Invalider le cache (nouvelle commande)
    await invalidateCache();

    Logger.log(`Command sent successfully`, { code, value });
    return response;
  });
}

// ============================================================================
// VALIDATION ET NORMALISATION DES COMMANDES
// ============================================================================

function normalizeCommand(code, value) {
  try {
    switch (code) {
      // Température
      case CONTROL_CODES.TEMP_SET:
        return {
          code,
          value: Validators.validateTemp(value),
        };

      // Booléens
      case CONTROL_CODES.POWER:
      case CONTROL_CODES.MODE_ECO:
      case CONTROL_CODES.MODE_DRY:
      case CONTROL_CODES.HEAT:
      case CONTROL_CODES.LIGHT:
      case CONTROL_CODES.SWING3D:
      case CONTROL_CODES.SLEEP:
      case CONTROL_CODES.HEALTH:
      case CONTROL_CODES.CLEAN:
      case CONTROL_CODES.HEAT8:
        return {
          code,
          value: Validators.validateBoolean(value),
        };

      // Énums
      case CONTROL_CODES.MODE:
        return { code, value: Validators.validateMode(value) };
      case CONTROL_CODES.WINDSPEED:
        return { code, value: Validators.validateWindspeed(value) };
      case CONTROL_CODES.WINDSHAKE:
        return { code, value: Validators.validateWindshake(value) };
      case CONTROL_CODES.HORIZONTAL:
        return { code, value: Validators.validateHorizontal(value) };
      case CONTROL_CODES.VERTICAL:
        return { code, value: Validators.validateVertical(value) };
      case CONTROL_CODES.COUNTDOWN:
        return { code, value: Validators.validateCountdown(value) };

      default:
        Logger.warn(`Unknown control code: ${code}`);
        return { code, value };
    }
  } catch (error) {
    throw new TuyaError(`Validation error: ${error.message}`, 'VALIDATION_ERROR');
  }
}

// ============================================================================
// HANDLER PRINCIPAL
// ============================================================================

export default async function handler(req, res) {
  // Vérifier la méthode
  if (req.method !== 'POST') {
    return res.status(405).json({
      success: false,
      error: 'Méthode HTTP non autorisée',
      code: 'METHOD_NOT_ALLOWED',
    });
  }

  const { accessId, accessSecret, deviceId, action, code, value } = req.body;

  try {
    // Valider les paramètres obligatoires
    if (!accessId || !accessSecret || !deviceId || !action) {
      return res.status(400).json({
        success: false,
        error: 'Paramètres obligatoires manquants',
        code: 'MISSING_PARAMS',
        required: ['accessId', 'accessSecret', 'deviceId', 'action'],
      });
    }

    // Initialiser Tuya
    const tuya = createTuyaContext(accessId, accessSecret);

    let response;

    // ========================================================================
    // ACTION: GET STATUS
    // ========================================================================
    if (action === 'getStatus') {
      // Essayer le cache d'abord
      let statusData = await getFromCache(STATUS_CACHE_KEY);

      if (!statusData) {
        // Récupérer du cloud Tuya
        statusData = await fetchDeviceStatus(tuya, deviceId);
        
        // Mettre en cache
        await setCache(STATUS_CACHE_KEY, statusData);
      }

      response = {
        success: true,
        result: statusData,
        cached: !!statusData,
      };
    }
    // ========================================================================
    // ACTION: SEND COMMAND
    // ========================================================================
    else if (action === 'sendCommand') {
      if (!code || value === undefined || value === null) {
        return res.status(400).json({
          success: false,
          error: 'Code et valeur de commande obligatoires',
          code: 'MISSING_COMMAND_PARAMS',
          required: ['code', 'value'],
        });
      }

      // Normaliser et valider la commande
      const normalizedCommand = normalizeCommand(code, value);

      // Envoyer la commande
      const commandResponse = await sendDeviceCommand(
        tuya,
        deviceId,
        normalizedCommand.code,
        normalizedCommand.value
      );

      response = {
        success: true,
        message: 'Commande envoyée avec succès',
        command: normalizedCommand,
        tid: commandResponse.tid,
      };
    }
    // ========================================================================
    // ACTION: INCONNUE
    // ========================================================================
    else {
      return res.status(400).json({
        success: false,
        error: 'Action inconnue',
        code: 'UNKNOWN_ACTION',
        validActions: ['getStatus', 'sendCommand'],
      });
    }

    return res.status(200).json(response);

  } catch (error) {
    const tuyaError = error instanceof TuyaError 
      ? error 
      : ErrorHandler.handleTuyaError(error, action);

    Logger.error(`Handler error for action ${action}:`, tuyaError.message);

    return res.status(500).json(
      ErrorHandler.formatErrorResponse(tuyaError)
    );
  }
}

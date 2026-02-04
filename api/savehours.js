/**
 * SAVEHOURS API v2
 * Gère la sauvegarde et la récupération des horaires de planification
 * Utilise Vercel KV pour la persistance
 */

import { kv } from '@vercel/kv';
import {
  Validators,
  Logger,
  TuyaError,
  ErrorHandler,
} from './tuya-config.js';

// ============================================================================
// CONSTANTES
// ============================================================================

const HOUR_ON_KEY = 'hour_on';
const HOUR_OFF_KEY = 'hour_off';
const SCHEDULE_HISTORY_KEY = 'schedule_history';
const MAX_HISTORY = 50;

// ============================================================================
// UTILITAIRES
// ============================================================================

function getCurrentTimestamp() {
  return new Date().toISOString();
}

async function logScheduleChange(action, hourOn, hourOff, details = {}) {
  try {
    const entry = {
      timestamp: getCurrentTimestamp(),
      action,
      hourOn,
      hourOff,
      details,
    };

    // Récupérer l'historique
    let history = [];
    try {
      const cached = await kv.get(SCHEDULE_HISTORY_KEY);
      if (cached) {
        history = JSON.parse(cached);
      }
    } catch (error) {
      Logger.warn('Error reading schedule history:', error.message);
    }

    // Ajouter l'entrée
    history.unshift(entry);

    // Garder seulement les MAX_HISTORY dernières
    history = history.slice(0, MAX_HISTORY);

    // Sauvegarder
    await kv.set(SCHEDULE_HISTORY_KEY, JSON.stringify(history));
    Logger.log(`Schedule change logged: ${action}`, { hourOn, hourOff });

    return entry;
  } catch (error) {
    Logger.warn('Error logging schedule change:', error.message);
  }
}

// ============================================================================
// GET SCHEDULE
// ========================================================================

async function getSchedule() {
  try {
    const hourOn = await kv.get(HOUR_ON_KEY);
    const hourOff = await kv.get(HOUR_OFF_KEY);

    return {
      hourOn: hourOn ? parseInt(hourOn) : 7,
      hourOff: hourOff ? parseInt(hourOff) : 22,
    };
  } catch (error) {
    Logger.error('Error reading schedule from KV:', error.message);
    throw new TuyaError(
      'Impossible de lire le planning sauvegardé',
      'SCHEDULE_READ_ERROR',
      error
    );
  }
}

// ============================================================================
// SAVE SCHEDULE
// ============================================================================

async function saveSchedule(hourOn, hourOff) {
  try {
    // Valider les heures
    const validatedHourOn = Validators.validateHour(hourOn);
    const validatedHourOff = Validators.validateHour(hourOff);

    // Vérifier que ON != OFF
    if (validatedHourOn === validatedHourOff) {
      throw new TuyaError(
        'L\'heure d\'allumage et d\'extinction ne peuvent pas être identiques',
        'INVALID_SCHEDULE'
      );
    }

    // Sauvegarder dans KV
    await kv.set(HOUR_ON_KEY, String(validatedHourOn));
    await kv.set(HOUR_OFF_KEY, String(validatedHourOff));

    // Logger la modification
    await logScheduleChange('save', validatedHourOn, validatedHourOff, {
      source: 'api_call',
    });

    Logger.log('Schedule saved successfully', {
      hourOn: validatedHourOn,
      hourOff: validatedHourOff,
    });

    return {
      hourOn: validatedHourOn,
      hourOff: validatedHourOff,
      saved: true,
    };
  } catch (error) {
    if (error instanceof TuyaError) {
      throw error;
    }

    Logger.error('Error saving schedule to KV:', error.message);
    throw new TuyaError(
      'Impossible de sauvegarder le planning',
      'SCHEDULE_SAVE_ERROR',
      error
    );
  }
}

// ============================================================================
// GET HISTORY
// ============================================================================

async function getScheduleHistory(limit = 20) {
  try {
    const cached = await kv.get(SCHEDULE_HISTORY_KEY);
    if (!cached) return [];

    const history = JSON.parse(cached);
    return history.slice(0, limit);
  } catch (error) {
    Logger.warn('Error reading schedule history:', error.message);
    return [];
  }
}

// ============================================================================
// HTTP HANDLER
// ============================================================================

export default async function handler(req, res) {
  // ========================================================================
  // GET /api/savehours - Récupérer le planning actuel
  // ========================================================================
  if (req.method === 'GET') {
    try {
      const schedule = await getSchedule();

      // Optionnel: inclure l'historique si demandé
      let history = null;
      if (req.query.includeHistory === 'true') {
        history = await getScheduleHistory(10);
      }

      return res.status(200).json({
        success: true,
        schedule,
        history,
      });
    } catch (error) {
      const tuyaError = error instanceof TuyaError
        ? error
        : new TuyaError('Erreur inconnue', 'UNKNOWN_ERROR', error);

      Logger.error('GET /api/savehours failed:', tuyaError.message);
      return res.status(500).json(
        ErrorHandler.formatErrorResponse(tuyaError)
      );
    }
  }

  // ========================================================================
  // POST /api/savehours - Sauvegarder le planning
  // ========================================================================
  if (req.method === 'POST') {
    try {
      const { hourOn, hourOff } = req.body;

      // Valider les paramètres
      if (hourOn === undefined || hourOff === undefined) {
        return res.status(400).json({
          success: false,
          error: 'Paramètres manquants: hourOn et hourOff requis',
          code: 'MISSING_PARAMS',
          received: { hourOn, hourOff },
        });
      }

      // Sauvegarder
      const result = await saveSchedule(hourOn, hourOff);

      return res.status(200).json({
        success: true,
        message: 'Planning sauvegardé avec succès',
        data: result,
      });
    } catch (error) {
      const tuyaError = error instanceof TuyaError
        ? error
        : new TuyaError('Erreur inconnue', 'UNKNOWN_ERROR', error);

      Logger.error('POST /api/savehours failed:', tuyaError.message);

      return res.status(
        error.code === 'INVALID_SCHEDULE' ? 400 : 500
      ).json(
        ErrorHandler.formatErrorResponse(tuyaError)
      );
    }
  }

  // ========================================================================
  // GET /api/savehours/history - Récupérer l'historique complet
  // ========================================================================
  if (req.method === 'GET' && req.url.includes('/history')) {
    try {
      const limit = parseInt(req.query.limit) || 50;
      const history = await getScheduleHistory(limit);

      return res.status(200).json({
        success: true,
        history,
        count: history.length,
      });
    } catch (error) {
      Logger.error('GET /api/savehours/history failed:', error.message);
      return res.status(500).json({
        success: false,
        error: 'Erreur lors de la lecture de l\'historique',
        code: 'HISTORY_READ_ERROR',
      });
    }
  }

  // ========================================================================
  // Méthode non autorisée
  // ========================================================================
  return res.status(405).json({
    success: false,
    error: 'Méthode HTTP non autorisée',
    code: 'METHOD_NOT_ALLOWED',
    allowed: ['GET', 'POST'],
  });
}

/**
 * TUYA CONFIGURATION & UTILITIES
 * Configuration centralisée pour tous les appels Tuya
 * Basée sur la documentation technique AIRTON AC
 */

// ============================================================================
// CONSTANTES TUYA & AIRTON
// ============================================================================

export const TUYA_CONFIG = {
  BASE_URL: 'https://openapi.tuyaeu.com', // Data center Europe Centrale
  TIMEOUT: 10000, // ms
  RETRY_COUNT: 3,
  RETRY_DELAY: 1000, // ms
};

// ============================================================================
// CODES DE COMMANDE (CONTROL INSTRUCTIONS)
// ============================================================================

export const CONTROL_CODES = {
  // Alimentation
  POWER: 'Power',
  
  // Température (min: 160 = 16°C, max: 880 = 88°C, scale: 1, step: 10)
  TEMP_SET: 'temp_set',
  
  // Mode de fonctionnement
  MODE: 'mode',
  MODES: {
    AUTO: 'auto',
    COLD: 'cold',
    WET: 'wet', // Déshumidification
    HEAT: 'heat',
    FAN: 'fan',
  },
  
  // Vitesse ventilation
  WINDSPEED: 'windspeed',
  WINDSPEEDS: {
    AUTO: 'auto',
    LOW: 'low',
    LOW_MID: 'low_mid',
    MID: 'mid',
    MID_HIGH: 'mid_high',
    HIGH: 'high',
    MUTE: 'mute',
    TURBO: 'turbo',
  },
  
  // Oscillations
  WINDSHAKE: 'windshake',
  WINDSHAKES: {
    UP_DOWN: 'un_down',
    LEFT_RIGHT: 'left_right',
    ALL: 'all',
    OFF: 'off',
  },
  
  // Positionnement horizontal
  HORIZONTAL: 'horizontal',
  HORIZONTALS: {
    OFF: 'off',
    SAME: 'same',
    OPPOSITE: 'opposite',
  },
  
  // Positionnement vertical
  VERTICAL: 'vertical',
  VERTICALS: {
    OFF: 'off',
    POS_15: '15',
    POS_1: '1',
    POS_2: '2',
    POS_3: '3',
    POS_4: '4',
    POS_5: '5',
  },
  
  // Minuteur (0-24 heures)
  COUNTDOWN: 'Countdown',
  COUNTDOWNS: Array.from({ length: 25 }, (_, i) => String(i)),
  
  // Unité température
  UNIT: 'unit',
  UNITS: {
    CELSIUS: 'c',
    FAHRENHEIT: 'f',
  },
  
  // Options booléennes
  MODE_ECO: 'mode_ECO',
  MODE_DRY: 'mode_dry',
  HEAT: 'heat',
  LIGHT: 'light',
  SWING3D: 'swing3d',
  SLEEP: 'sleep',
  HEALTH: 'health',
  CLEAN: 'clean',
  HEAT8: 'heat8',
};

// ============================================================================
// CODES DE STATUT (DEVICE STATUS)
// ============================================================================

export const STATUS_CODES = {
  POWER: 'Power',
  TEMP_CURRENT: 'temp_current',
  TEMP_SET: 'temp_set',
  MODE: 'mode',
  CURRENT_MODE: 'current_mode',
  WINDSPEED: 'windspeed',
  WINDSHAKE: 'windshake',
  HORIZONTAL: 'horizontal',
  VERTICAL: 'vertical',
  COUNTDOWN_LEFT: 'countdown_left',
  ELECTRICITY: 'electricity',
  ELECTRICITY_NUMBER: 'electricity_number',
  USE_NUMBER: 'use_number',
  TOTAL_TIME: 'total_time',
  TYPE: 'type',
  UNIT: 'unit',
  FAULT_BITMAP: 'FaultBitmap',
  FAULT2_BITMAP: 'fault2Bitmap',
};

// ============================================================================
// CONSTANTES DE VALIDATION
// ============================================================================

export const LIMITS = {
  TEMP: {
    MIN: 160, // 16°C (en unités Tuya ÷10)
    MAX: 880, // 88°C
    SCALE: 1,
    STEP: 10,
  },
  COUNTDOWN: {
    MIN: 0,
    MAX: 24,
  },
  HOURS: {
    MIN: 0,
    MAX: 23,
  },
};

// ============================================================================
// UTILITAIRES DE VALIDATION
// ============================================================================

export const Validators = {
  /**
   * Valide une température en °C
   */
  validateTemp: (tempCelsius) => {
    const tempTuya = Math.round(tempCelsius * 10);
    if (tempTuya < LIMITS.TEMP.MIN || tempTuya > LIMITS.TEMP.MAX) {
      throw new Error(
        `Température invalide: ${tempCelsius}°C (min: 16, max: 88)`
      );
    }
    return tempTuya;
  },

  /**
   * Valide un mode
   */
  validateMode: (mode) => {
    if (!Object.values(CONTROL_CODES.MODES).includes(mode)) {
      throw new Error(`Mode invalide: ${mode}`);
    }
    return mode;
  },

  /**
   * Valide une vitesse ventilation
   */
  validateWindspeed: (speed) => {
    if (!Object.values(CONTROL_CODES.WINDSPEEDS).includes(speed)) {
      throw new Error(`Vitesse ventilation invalide: ${speed}`);
    }
    return speed;
  },

  /**
   * Valide une oscillation
   */
  validateWindshake: (shake) => {
    if (!Object.values(CONTROL_CODES.WINDSHAKES).includes(shake)) {
      throw new Error(`Oscillation invalide: ${shake}`);
    }
    return shake;
  },

  /**
   * Valide un positionnement horizontal
   */
  validateHorizontal: (direction) => {
    if (!Object.values(CONTROL_CODES.HORIZONTALS).includes(direction)) {
      throw new Error(`Direction horizontale invalide: ${direction}`);
    }
    return direction;
  },

  /**
   * Valide un positionnement vertical
   */
  validateVertical: (position) => {
    if (!Object.values(CONTROL_CODES.VERTICALS).includes(position)) {
      throw new Error(`Position verticale invalide: ${position}`);
    }
    return position;
  },

  /**
   * Valide un minuteur (0-24)
   */
  validateCountdown: (hours) => {
    const h = parseInt(hours);
    if (isNaN(h) || h < LIMITS.COUNTDOWN.MIN || h > LIMITS.COUNTDOWN.MAX) {
      throw new Error(
        `Minuteur invalide: ${hours} (min: 0, max: 24 heures)`
      );
    }
    return String(h);
  },

  /**
   * Valide une heure (0-23)
   */
  validateHour: (hour) => {
    const h = parseInt(hour);
    if (isNaN(h) || h < LIMITS.HOURS.MIN || h > LIMITS.HOURS.MAX) {
      throw new Error(`Heure invalide: ${hour} (0-23)`);
    }
    return h;
  },

  /**
   * Valide un booléen
   */
  validateBoolean: (value) => {
    if (typeof value !== 'boolean') {
      throw new Error(`Valeur booléenne invalide: ${value}`);
    }
    return value;
  },
};

// ============================================================================
// UTILITAIRES DE CONVERSION
// ============================================================================

export const Converters = {
  /**
   * Convertit une température Tuya (÷10) en °C
   */
  tuyaToCelsius: (tuyaTemp) => {
    return (tuyaTemp / 10).toFixed(1);
  },

  /**
   * Convertit une température °C en unités Tuya (×10)
   */
  celsiusToTuya: (celsius) => {
    return Math.round(celsius * 10);
  },

  /**
   * Convertit l'électricité Tuya (÷10) en Watts
   */
  tuyaToWatts: (tuyaElec) => {
    return (tuyaElec / 10).toFixed(1);
  },

  /**
   * Formate le temps total en heures lisibles
   */
  formatTotalTime: (hours) => {
    return `${hours}h`;
  },

  /**
   * Formate un compte à rebours en minutes lisibles
   */
  formatCountdown: (minutes) => {
    if (minutes <= 0 || minutes === 1) return '--';
    return `${minutes}min`;
  },
};

// ============================================================================
// UTILITAIRES DE LOGGING
// ============================================================================

export const Logger = {
  log: (message, data = null) => {
    const timestamp = new Date().toISOString();
    console.log(`[${timestamp}] ${message}`, data || '');
  },

  error: (message, error = null) => {
    const timestamp = new Date().toISOString();
    console.error(`[${timestamp}] ERROR: ${message}`, error || '');
  },

  warn: (message, data = null) => {
    const timestamp = new Date().toISOString();
    console.warn(`[${timestamp}] WARN: ${message}`, data || '');
  },

  debug: (message, data = null) => {
    if (process.env.DEBUG === 'true') {
      const timestamp = new Date().toISOString();
      console.debug(`[${timestamp}] DEBUG: ${message}`, data || '');
    }
  },
};

// ============================================================================
// UTILITAIRES DE GESTION D'ERREURS
// ============================================================================

export class TuyaError extends Error {
  constructor(message, code = 'TUYA_ERROR', originalError = null) {
    super(message);
    this.name = 'TuyaError';
    this.code = code;
    this.originalError = originalError;
    this.timestamp = new Date().toISOString();
  }
}

export const ErrorHandler = {
  /**
   * Traite les erreurs Tuya API
   */
  handleTuyaError: (error, context = '') => {
    Logger.error(`Tuya API Error [${context}]`, error.message);

    if (error.response) {
      // Erreur de réponse HTTP
      return new TuyaError(
        `Erreur Tuya API: ${error.response.status} ${error.response.statusText}`,
        'TUYA_HTTP_ERROR',
        error
      );
    } else if (error.message) {
      // Erreur de validation ou autre
      return new TuyaError(error.message, 'TUYA_VALIDATION_ERROR', error);
    } else {
      // Erreur inconnue
      return new TuyaError('Erreur inconnue lors de la communication Tuya', 'TUYA_UNKNOWN_ERROR', error);
    }
  },

  /**
   * Formate une erreur pour la réponse HTTP
   */
  formatErrorResponse: (error) => {
    return {
      success: false,
      error: error.message || 'Erreur inconnue',
      code: error.code || 'UNKNOWN_ERROR',
      timestamp: error.timestamp || new Date().toISOString(),
    };
  },
};

export default {
  TUYA_CONFIG,
  CONTROL_CODES,
  STATUS_CODES,
  LIMITS,
  Validators,
  Converters,
  Logger,
  TuyaError,
  ErrorHandler,
};

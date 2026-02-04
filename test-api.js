/**
 * TEST API - Valider les endpoints Tuya
 * Utilisation: node test-api.js
 */

import fetch from 'node-fetch';

// ============================================================================
// CONFIGURATION
// ============================================================================

const API_BASE = process.env.API_URL || 'http://localhost:3000';
const TUYA_ID = process.env.TUYA_ID;
const TUYA_SECRET = process.env.TUYA_SECRET;
const TUYA_DEVICE = process.env.TUYA_DEVICE;

// ============================================================================
// COULEURS CONSOLE
// ============================================================================

const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function success(message) {
  log(`✅ ${message}`, 'green');
}

function error(message) {
  log(`❌ ${message}`, 'red');
}

function warning(message) {
  log(`⚠️  ${message}`, 'yellow');
}

function info(message) {
  log(`ℹ️  ${message}`, 'blue');
}

function header(title) {
  log(`\n${'='.repeat(70)}`, 'cyan');
  log(`  ${title}`, 'cyan');
  log(`${'='.repeat(70)}`, 'cyan');
}

// ============================================================================
// CHECKS PRÉ-TEST
// ============================================================================

function validateConfig() {
  header('Configuration Check');

  const required = ['TUYA_ID', 'TUYA_SECRET', 'TUYA_DEVICE'];
  let allValid = true;

  required.forEach(key => {
    const value = process.env[key];
    if (!value) {
      error(`${key} est manquant`);
      allValid = false;
    } else {
      const masked = value.substring(0, 4) + '*'.repeat(Math.max(0, value.length - 8)) + value.slice(-4);
      success(`${key}: ${masked}`);
    }
  });

  if (!allValid) {
    error('Configuration incomplète. Définir les variables d\'environnement:');
    error('  export TUYA_ID=your_id');
    error('  export TUYA_SECRET=your_secret');
    error('  export TUYA_DEVICE=your_device');
    process.exit(1);
  }

  info(`API Base: ${API_BASE}`);
}

// ============================================================================
// TEST FUNCTIONS
// ============================================================================

async function testGetStatus() {
  header('Test: GET STATUS');

  try {
    const response = await fetch(`${API_BASE}/api/control`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'getStatus',
        accessId: TUYA_ID,
        accessSecret: TUYA_SECRET,
        deviceId: TUYA_DEVICE,
      }),
    });

    const data = await response.json();

    if (!data.success) {
      error(`Erreur API: ${data.error}`);
      return false;
    }

    success(`Status récupéré (${data.result.length} items)`);
    info('Exemples de statut:');

    const samples = data.result.slice(0, 5);
    samples.forEach(item => {
      console.log(`  • ${item.code}: ${JSON.stringify(item.value)}`);
    });

    return true;
  } catch (err) {
    error(`Exception: ${err.message}`);
    return false;
  }
}

async function testSendCommand(code, value) {
  header(`Test: SEND COMMAND - ${code} = ${value}`);

  try {
    const response = await fetch(`${API_BASE}/api/control`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'sendCommand',
        code,
        value,
        accessId: TUYA_ID,
        accessSecret: TUYA_SECRET,
        deviceId: TUYA_DEVICE,
      }),
    });

    const data = await response.json();

    if (!data.success) {
      error(`Erreur API: ${data.error}`);
      return false;
    }

    success(`Commande envoyée: ${code} = ${value}`);
    info(`TID: ${data.tid}`);
    return true;
  } catch (err) {
    error(`Exception: ${err.message}`);
    return false;
  }
}

async function testSaveHours() {
  header('Test: SAVE HOURS');

  const hourOn = 7;
  const hourOff = 22;

  try {
    const response = await fetch(`${API_BASE}/api/savehours`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ hourOn, hourOff }),
    });

    const data = await response.json();

    if (!data.success) {
      error(`Erreur API: ${data.error}`);
      return false;
    }

    success(`Horaires sauvegardés: ${hourOn}h → ${hourOff}h`);
    return true;
  } catch (err) {
    error(`Exception: ${err.message}`);
    return false;
  }
}

async function testGetHours() {
  header('Test: GET HOURS');

  try {
    const response = await fetch(`${API_BASE}/api/savehours`, {
      method: 'GET',
    });

    const data = await response.json();

    if (!data.success) {
      error(`Erreur API: ${data.error}`);
      return false;
    }

    success(`Horaires récupérés:`);
    console.log(`  • Allumage: ${data.schedule.hourOn}h`);
    console.log(`  • Extinction: ${data.schedule.hourOff}h`);
    return true;
  } catch (err) {
    error(`Exception: ${err.message}`);
    return false;
  }
}

async function testScheduler() {
  header('Test: SCHEDULER');

  try {
    const response = await fetch(`${API_BASE}/api/scheduler`, {
      method: 'POST',
    });

    const data = await response.json();

    if (!data.success) {
      error(`Erreur API: ${data.error}`);
      return false;
    }

    success(`Scheduler exécuté:`);
    console.log(`  • Heure actuelle: ${data.currentHour}h`);
    console.log(`  • Heure allumage: ${data.hourOn}h`);
    console.log(`  • Heure extinction: ${data.hourOff}h`);
    console.log(`  • Status: ${data.status}`);
    return true;
  } catch (err) {
    error(`Exception: ${err.message}`);
    return false;
  }
}

// ============================================================================
// TEMPERATURE TEST
// ============================================================================

async function testTemperature() {
  header('Test: TEMPERATURE ADJUSTMENT');

  // Récupérer la temp actuelle
  const statusResponse = await fetch(`${API_BASE}/api/control`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      action: 'getStatus',
      accessId: TUYA_ID,
      accessSecret: TUYA_SECRET,
      deviceId: TUYA_DEVICE,
    }),
  });

  const statusData = await statusResponse.json();
  const currentTemp = statusData.result.find(item => item.code === 'temp_set');

  if (!currentTemp) {
    error('Impossible de récupérer la température actuelle');
    return false;
  }

  const currentValue = currentTemp.value;
  const newValue = currentValue + 10; // Ajouter 0.5°C

  info(`Température actuelle: ${(currentValue / 10).toFixed(1)}°C`);
  info(`Nouvelle température: ${(newValue / 10).toFixed(1)}°C`);

  return await testSendCommand('temp_set', newValue);
}

// ============================================================================
// MAIN TEST SUITE
// ============================================================================

async function runAllTests() {
  validateConfig();

  header('DÉMARRAGE DES TESTS');
  
  const results = [];

  // Tests basiques
  log('\n📋 Test 1: Récupérer le statut');
  results.push(await testGetStatus());

  log('\n⏸️  Attendre 2s...');
  await new Promise(resolve => setTimeout(resolve, 2000));

  log('\n📋 Test 2: Sauvegarder les horaires');
  results.push(await testSaveHours());

  log('\n⏸️  Attendre 1s...');
  await new Promise(resolve => setTimeout(resolve, 1000));

  log('\n📋 Test 3: Récupérer les horaires');
  results.push(await testGetHours());

  log('\n⏸️  Attendre 1s...');
  await new Promise(resolve => setTimeout(resolve, 1000));

  log('\n📋 Test 4: Ajuster la température');
  results.push(await testTemperature());

  log('\n⏸️  Attendre 2s...');
  await new Promise(resolve => setTimeout(resolve, 2000));

  log('\n📋 Test 5: Exécuter le scheduler');
  results.push(await testScheduler());

  // Résumé
  header('RÉSUMÉ DES TESTS');
  const passed = results.filter(r => r).length;
  const total = results.length;

  log(`\nRésultats: ${passed}/${total} tests réussis`);

  if (passed === total) {
    success('Tous les tests sont passés! ✨');
    process.exit(0);
  } else {
    warning(`${total - passed} test(s) échoué(s)`);
    process.exit(1);
  }
}

// ============================================================================
// RUN
// ============================================================================

runAllTests().catch(err => {
  error(`Erreur fatale: ${err.message}`);
  process.exit(1);
});

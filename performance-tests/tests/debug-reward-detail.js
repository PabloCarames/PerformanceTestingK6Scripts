// tests/debug-reward-detail.js
//
// Objetivo: Depurar por qué falla el endpoint de detalle de reward.
// Ejecuta una única iteración con logs detallados.
//
// COMANDOS PARA EJECUTAR:
// 1. Vista simple:  k6 run tests/debug-reward-detail.js
// 2. Vista TOTAL:  k6 run tests/debug-reward-detail.js --http-debug="full"
//

import http from 'k6/http';
import { check } from 'k6';
import { login, QA_USER } from '../helpers/auth.js';
import { TEST_DATA } from '../config/constants.js';

export const options = {
  // Ejecutamos solo 1 vez
  vus: 1,
  iterations: 1,
};

// Copiamos aquí la función que falla para añadirle logs
function debugFlowRewardDetail(token) {

  // Elige un ID aleatorio del array, igual que en el test original
  const rewardId = TEST_DATA.rewardIds[Math.floor(Math.random() * TEST_DATA.rewardIds.length)];

  // =============================================
  // === LOGS DE DEPURACIÓN ===
  // =============================================
  console.log('╔══════════════════════════════════════╗');
  console.log('║   DEPURANDO flowRewardDetail         ║');
  console.log('╚══════════════════════════════════════╝');
  console.log(`[INFO] Usando token: Bearer ${token.substring(0, 15)}...`);
  console.log(`[INFO] Array de rewardIds en TEST_DATA: [${TEST_DATA.rewardIds.join(', ')}]`);
  console.log(`[INFO] rewardId seleccionado para esta llamada: ${rewardId}`);

  // Construimos la URL completa para asegurarnos de que es correcta
  const url = `${TEST_DATA.BASE_URL || 'https://pre-middleware-app.herokuapp.com'}/api/mobile/v3/reward/${rewardId}`;
  console.log(`[INFO] URL completa que se va a llamar: ${url}`);
  // =============================================

  const res = http.get(
    url,
    {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Accept':        'application/json',
      }
    }
  );

  // =============================================
  // === LOGS DE LA RESPUESTA ===
  // =============================================
  console.log('\n--- RESPUESTA RECIBIDA ---');
  console.log(`[RESULT] Status Code: ${res.status}`);
  console.log(`[RESULT] Response Body: ${res.body}`);
  // =============================================


  check(res, {
    'reward detail status 200': (r) => r.status === 200,
  });
}


export default function () {
  // Primero, hacemos login para obtener un token válido
  const token = login(QA_USER.email, QA_USER.password);

  if (!token) {
    console.error('[ERROR] El login falló. No se puede continuar con la depuración.');
    return;
  }

  // Ejecutamos la función de detalle de reward con los logs
  debugFlowRewardDetail(token);
}
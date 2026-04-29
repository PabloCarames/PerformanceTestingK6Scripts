// debug-auth-CORREGIDO.js

import http from 'k6/http';
import { check, sleep } from 'k6';
import encoding from 'k6/encoding';

export const options = { vus: 1, duration: '30s' };

const BASE_URL = 'https://pre-middleware-app.herokuapp.com';
const EMAIL    = 'eqp.crm+3@ametllerorigen.cat';
const PASSWORD = 'Ametllertest3';  // <-- Usé el que se infiere del Basic, ajústalo si es otro

export default function () {

  console.log('\n╔══════════════════════════════════════╗');
  console.log('║   DIAGNÓSTICO AUTH - v1 (CORREGIDO)  ║');
  console.log('╚══════════════════════════════════════╝');

  // ============================================
  // PASO 1: LOGIN (Sabemos que funciona)
  // ============================================
  const encodedBasic = encoding.b64encode(`${EMAIL}:${PASSWORD}`);
  const resLogin = http.post(
    `${BASE_URL}/movil/api/v1/public/login`,
    null,
    {
      headers: {
        'Authorization': `Basic ${encodedBasic}`,
        'Accept': 'application/json',
      },
    }
  );

  console.log(`\n─── PASO 1: LOGIN ───`);
  console.log(`Status: ${resLogin.status}`);
  check(resLogin, { 'Login es 200': (r) => r.status === 200 });

  // Si el login falla, no continuamos
  if (resLogin.status !== 200) {
    console.log('[ERROR] El login falló, no se puede continuar.');
    return;
  }

  // Extraer el token de la respuesta
  const tokenCompleto = JSON.parse(resLogin.body).token;
  console.log(`Token recibido (completo): ${tokenCompleto}`);

  // ============================================
  // PASO 2: LIMPIAR EL TOKEN (SOLUCIÓN #1)
  // Quitamos el "Bearer " del inicio
  // ============================================
  const tokenLimpio = tokenCompleto.replace('Bearer ', '');
  console.log(`Token limpio (para usar):  ${tokenLimpio}`);

  sleep(1);

  // ============================================
  // PASO 3: CREDENTIALS-STATE (SOLUCIÓN #2)
  // Usamos encodeURIComponent para el email con '+'
  // ============================================
  console.log('\n─── PASO 3: CREDENTIALS STATE (Corregido) ───');
  const emailCodificado = encodeURIComponent(EMAIL);
  const urlCredenciales = `${BASE_URL}/movil/api/v1/public/club/credentials-state?email=${emailCodificado}`;
  console.log(`URL de credenciales: ${urlCredenciales}`);

  const resCred = http.get(urlCredenciales, {
    headers: { 'Accept': 'application/json' },
  });

  console.log(`Status: ${resCred.status}`);
  console.log(`Body:   ${resCred.body}`);
  check(resCred, { 'Credentials-state es 200': (r) => r.status === 200 });

  sleep(1);

  // ============================================
  // PASO 4: USAR TOKEN LIMPIO EN /club
  // ============================================
  console.log('\n─── PASO 4: USAR TOKEN EN /club (Corregido) ───');
  const resClub = http.get(
    `${BASE_URL}/movil/api/v1/club`,
    {
      headers: {
        'Authorization': `Bearer ${tokenLimpio}`, // <-- Usamos el token limpio
        'Accept': 'application/json',
      },
    }
  );

  console.log(`Status: ${resClub.status}`);
  console.log(`Body (primeros 200): ${resClub.body.substring(0, 200)}...`);
  check(resClub, { 'Acceso a /club es 200': (r) => r.status === 200 });

  sleep(1);
}
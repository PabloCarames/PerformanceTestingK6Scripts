import http from 'k6/http';
import { check, sleep } from 'k6';
import { randomIntBetween, randomString } from 'https://jslib.k6.io/k6-utils/1.2.0/index.js';

export const options = {
  stages: [
    { duration: '2m', target: 2000 },   // sube a 2000 usuarios en 2 min
    { duration: '5m', target: 5000 },   // mantiene 5000 durante 5 min
    { duration: '2m', target: 10000 },  // pico de 10 000
    { duration: '3m', target: 10000 },  // mantiene el pico
    { duration: '5m', target: 0 },      // baja
  ],
  thresholds: {
    http_req_duration: ['p(95)<2000'], // 95% de requests < 2 segundos
    http_req_failed: ['rate<0.05'],    // menos del 2% de errores
  },
  summaryTrendStats: ['avg', 'min', 'max', 'p(90)', 'p(95)', 'p(99)'],
};

const BASE_URL = 'https://api-qa.tuapp.com';   // <<<<< AQUÍ CAMBIAS TU URL

export default function () {
  // Genera datos únicos por cada usuario virtual
  const phone = `54911${randomIntBetween(30000000, 99999999)}`;
  const email = `test${__VU}_${randomString(8)}@temporal.com`;
  const deviceId = `device_${__VU}_${randomIntBetween(1000, 9999)}`;

  // =============== ENDPOINTS QUE PUEDES USAR ===============
  // Cambia o añade los que necesites, solo descomenta el que quieras probar

  // 1. Registro con teléfono (el más común)
  //  let payload = JSON.stringify({
  //   phone: phone,
  //   countryCode: "54",
  //   deviceId: deviceId,
  //   platform: "android",
  //   appVersion: "5.2.1"
  // });
  // let endpoint = '/v1/auth/register-phone';    

  // 2. Si tu registro es con email + password
  let payload = JSON.stringify({
    email: email,
    phone: phone,
    password: "Test1234!",
    name: "Test User " + __VU,
    countryCode: "54",
    deviceId: deviceId,
    platform: "android",
    appVersion: "5.2.1"
  });
  let endpoint = '/v1/users/register';

  // 3. Si primero envías OTP y luego verificas
  // Primer request: solicitar OTP
  // let res1 = http.post(`${BASE_URL}/v1/otp/request`, JSON.stringify({phone: phone}), params);

  const params = {
    headers: {
      'Content-Type': 'application/json',
      'User-Agent': 'TuApp/5.2.1 (Android 14; Pixel 7)',
      'Accept': 'application/json',
      // 'Authorization': 'Bearer token_si_necesitas'  // descomenta si ya necesitas token
    },
  };

  const response = http.post(`${BASE_URL}${endpoint}`, payload, params);

  check(response, {
    'status 200/201': (r) => r.status === 200 || r.status === 201,
    'respuesta exitosa': (r) => {
      try {
        const body = JSON.parse(r.body);
        return body.success === true || body.status === "ok" || body.message === "OTP sent";
      } catch (e) {
        return r.status === 201;
      }
    },
  });

  sleep(0.3); // comportamiento humano real
}
//k6 run register-stress.js --vus 50 --duration 30s
//k6 run register-stress.js
//k6 run register-stress.js --max-redirects 50
//k6 run register-stress.js --out json=resultados-10000.json --out csv=resultados-10000.csv
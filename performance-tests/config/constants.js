// =============================================
// CONFIGURACIÓN GLOBAL
// Cambia BASE_URL y TOKEN según tu entorno
// =============================================

export const BASE_URL = 'https://pre-middleware-app.herokuapp.com';

// IDs reales de tu entorno QA
// Ajusta estos valores antes de correr los tests
export const TEST_DATA = {
  // IDs de rewards existentes en QA
  rewardIds: ['48', '45', '11', '115', '114', '81'],

  // IDs de coupons existentes en QA
  couponIds: ['202687', '202686', '202685', '202684', '202683', '202689', '202688'],

  // IDs de campaigns existentes en QA
  campaignIds: [1, 2, 3, 4, 5],

  // Store codes existentes en QA
  storeCodes: ['5565524', '5565523', '5565525', '5565520', '5565527', '5565530', '5565529'],

  // Coordenadas de prueba (Madrid)
  latitude: 41.38,
  longitude: 2.1382859,
};

// Thresholds comunes
export const THRESHOLDS = {
  standard: {
    http_req_duration: ['p(95)<2000', 'p(99)<3000'],
    http_req_failed:   ['rate<0.01'],
  },
  strict: {
    http_req_duration: ['p(95)<1000', 'p(99)<2000'],
    http_req_failed:   ['rate<0.005'],
  },
  relaxed: {
    http_req_duration: ['p(95)<3000', 'p(99)<5000'],
    http_req_failed:   ['rate<0.05'],
  },
};

export const HEADERS = (token) => ({
  headers: {
    'Content-Type':   'application/json',
    'Accept':         'application/json',
    'accept-language': 'es',
    'Authorization':  `Bearer ${token}`,
    'User-Agent':     'MobileApp/3.0 (Android 14)',
  },
});
import { htmlReport } from "https://raw.githubusercontent.com/benc-uk/k6-reporter/main/dist/bundle.js";

import { sleep } from 'k6';
import { login, QA_USER } from '../helpers/auth.js';
import { flowHome, flowClub, flowPoints, flowProgress }
  from '../flows/entrypoints.js';
import { flowRewardsList }    from '../flows/listings.js';
import { flowRewardDetail }   from '../flows/details.js';
import { THRESHOLDS }         from '../config/constants.js';

// =============================================
// PRUEBA 1: BASELINE TÉCNICO
// Objetivo: establecer referencia de tiempos normales
// Usuarios: 100
// Duración: 5 minutos
// Ejecutar ANTES de cualquier otra prueba
// =============================================
// COMANDO: k6 run tests/01-baseline.js

export const options = {
//   stages: [
//     { duration: '1m', target: 50  },   // sube suave
//     { duration: '3m', target: 100 },   // mantiene 100
//     { duration: '1m', target: 0   },   // baja
//   ],
//   thresholds: {
//     ...THRESHOLDS.strict,              // más estricto en baseline
//     'home_duration':     ['p(95)<1500'],
//     'club_duration':     ['p(95)<1500'],
//     'rewards_duration':  ['p(95)<1500'],
//   },
stages: [
    // Mantenemos la carga en cada nivel para observar el comportamiento
    { duration: '1m', target: 20 },  // Nivel base
    { duration: '2m', target: 20 },
    { duration: '1m', target: 40 },  // Sabemos que aquí va bien
    { duration: '2m', target: 40 },
    { duration: '1m', target: 60 },  // ¿Se rompe aquí?
    { duration: '2m', target: 60 },
    { duration: '1m', target: 80 },  // ¿O aquí?
    { duration: '2m', target: 80 },
    { duration: '1m', target: 100 }, // ¿O aquí?
    { duration: '2m', target: 100 },
    { duration: '1m', target: 0 },
  ],
  thresholds: {
    'http_req_duration': ['p(95)<2000'], // Umbral estricto para ver cuándo se rompe
    'http_req_failed':   ['rate<0.01'],
  },
  summaryTrendStats: ['avg', 'min', 'max', 'p(90)', 'p(95)', 'p(99)'],
};

export default function () {

  // STEP 1: Login
  const token = login(QA_USER.email, QA_USER.password);
  if (!token) return; // Si no hay token no continúa

  sleep(0.5);

  // STEP 2: Pantalla principal (siempre se llama al abrir app)
  flowHome(token);

  sleep(0.5);

  // STEP 3: Sección Club
  flowClub(token);
  flowPoints(token);
  flowProgress(token);

  sleep(0.5);

  // STEP 4: Rewards (listado)
  flowRewardsList(token);

  sleep(0.8);

  // STEP 5: Detalle de reward
  flowRewardDetail(token);

  sleep(1);
}

// export function handleSummary(data) {
//   return {
//     "reporte-baseline.html": htmlReport(data),
//   };
// }
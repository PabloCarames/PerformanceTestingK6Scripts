import { sleep } from 'k6';
import { login, QA_USER }                from '../helpers/auth.js';
import { flowHome, flowClub, flowPoints } from '../flows/entrypoints.js';
import { flowRewardsList }               from '../flows/listings.js';

// =============================================
// PRUEBA 4: ESTRÉS (ROMPER)
// Objetivo: encontrar el punto de quiebre
// Subida progresiva hasta que el sistema falle
// Documenta en qué punto empieza a fallar
// =============================================
// COMANDO: k6 run tests/04-stress.js

export const options = {
  stages: [
    // Warmup
    { duration: '3m',  target: 2000  },
    { duration: '2m',  target: 2000  },

    // Subida progresiva
    { duration: '3m',  target: 5000  },
    { duration: '2m',  target: 5000  },

    { duration: '3m',  target: 10000 },
    { duration: '2m',  target: 10000 },

    { duration: '3m',  target: 15000 },
    { duration: '2m',  target: 15000 },

    { duration: '3m',  target: 20000 },
    { duration: '2m',  target: 20000 },

    { duration: '3m',  target: 25000 },
    { duration: '2m',  target: 25000 },

    // Bajada (ver si se recupera)
    { duration: '5m',  target: 5000  },
    { duration: '3m',  target: 0     },
  ],

  // Thresholds MUY relajados (no queremos que el test
  // se detenga antes de llegar al límite)
  thresholds: {
    http_req_duration: ['p(99)<10000'],  // muy permisivo
    http_req_failed:   ['rate<0.50'],    // hasta 50% errores
  },

  summaryTrendStats: ['avg', 'min', 'max', 'p(90)', 'p(95)', 'p(99)'],
};

export default function () {

  const token = login(QA_USER.email, QA_USER.password);
  if (!token) {
    sleep(1);
    return;
  }

  sleep(0.2);

  // Solo los endpoints core, máxima presión
  flowHome(token);

  if (Math.random() < 0.7) {
    flowClub(token);
  }

  if (Math.random() < 0.5) {
    flowPoints(token);
  }

  if (Math.random() < 0.5) {
    flowRewardsList(token);
  }

  sleep(0.5);
}
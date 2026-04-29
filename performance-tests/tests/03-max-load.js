import { sleep } from 'k6';
import { login, QA_USER }                from '../helpers/auth.js';
import { flowHome, flowClub, flowPoints } from '../flows/entrypoints.js';
import { flowRewardsList }               from '../flows/listings.js';
import { THRESHOLDS }                    from '../config/constants.js';

// =============================================
// PRUEBA 3: CARGA MÁXIMA ESPERADA
// Objetivo: validar que el sistema aguanta 10k usuarios
// Esta es la prueba que aprueba el release
// Foco: endpoints más críticos bajo carga máxima
// =============================================
// COMANDO: k6 run tests/03-max-load.js

export const options = {
  stages: [
    { duration: '5m',  target: 2000  },  // warmup suave
    { duration: '5m',  target: 5000  },  // subida media
    { duration: '5m',  target: 10000 },  // subida a máximo
    { duration: '20m', target: 10000 },  // mantiene 20 min
    { duration: '5m',  target: 0     },  // baja controlada
  ],
  thresholds: {
    http_req_duration:     ['p(95)<2000'],   // SLA: 95% < 2s
    http_req_failed:       ['rate<0.01'],    // error rate < 1%
    'home_duration':       ['p(95)<2000'],   // home < 2s
    'club_duration':       ['p(95)<2000'],
    'rewards_duration':    ['p(95)<2000'],
    'points_duration':     ['p(95)<2000'],
    'login_errors':        ['count<200'],    // max 200 errores de login
  },
  summaryTrendStats: ['avg', 'min', 'max', 'p(90)', 'p(95)', 'p(99)'],
};

export default function () {

  const token = login(QA_USER.email, QA_USER.password);
  if (!token) return;

  sleep(0.3);

  // Flujo principal bajo carga máxima
  // Solo los endpoints más críticos para no sobrecargar el test
  flowHome(token);
  sleep(0.5);

  flowClub(token);
  sleep(0.3);

  flowPoints(token);
  sleep(0.3);

  // 60% también consulta rewards
  if (Math.random() < 0.6) {
    flowRewardsList(token);
    sleep(0.5);
  }

  sleep(Math.random() * 1);
}
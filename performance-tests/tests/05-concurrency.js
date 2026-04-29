import http from 'k6/http';
import { check, sleep } from 'k6';
import { login, QA_USER }          from '../helpers/auth.js';
import { flowRedeemReward,
         flowActivateCoupon,
         flowDeactivateCoupon }    from '../flows/actions.js';
import { BASE_URL, HEADERS }       from '../config/constants.js';

// =============================================
// PRUEBA 5: CONCURRENCIA EN ACCIONES CRÍTICAS
// Objetivo: detectar race conditions y problemas
// de concurrencia en escrituras
//
// Escenarios:
// A) 2000 usuarios redimiendo el MISMO reward
// B) 1000 usuarios activando/desactivando el MISMO cupón
// =============================================
// COMANDO: k6 run tests/05-concurrency.js

// ID del reward y coupon a estresar
// Usa uno que exista en QA y tenga stock
const CONCURRENCY_REWARD_ID = 'reward_001';  // <-- cambia al ID real
const CONCURRENCY_COUPON_ID = 'coupon_001';  // <-- cambia al ID real

export const options = {
  scenarios: {

    // ==========================================
    // ESCENARIO A: Redeem masivo mismo reward
    // Detecta: doble redención, bloqueos, 500s
    // ==========================================
    redeem_concurrency: {
      executor:          'ramping-arrival-rate',  // arrival rate = más real
      startRate:         50,
      timeUnit:          '1s',
      preAllocatedVUs:   200,
      maxVUs:            2500,
      stages: [
        { duration: '30s', target: 200  },   // sube rápido
        { duration: '2m',  target: 2000 },   // carga máxima
        { duration: '1m',  target: 0    },   // baja
      ],
      exec: 'redeemFlow',
    },

    // ==========================================
    // ESCENARIO B: Activate/Deactivate mismo cupón
    // Detecta: estados inconsistentes, race conditions
    // ==========================================
    coupon_concurrency: {
      executor:          'ramping-arrival-rate',
      startRate:         20,
      timeUnit:          '1s',
      preAllocatedVUs:   100,
      maxVUs:            1200,
      stages: [
        { duration: '30s', target: 100  },
        { duration: '2m',  target: 1000 },
        { duration: '1m',  target: 0    },
      ],
      exec: 'couponFlow',
      startTime: '30s',   // empieza 30s después del redeem
    },
  },

  thresholds: {
    'redeem_duration':              ['p(95)<3000'],
    'redeem_success_rate':          ['rate>0.90'],  // permite 10% error esperado por business rules
    'coupon_activate_success_rate': ['rate>0.85'],
    'redeem_errors':                ['count<50'],
  },

  summaryTrendStats: ['avg', 'min', 'max', 'p(90)', 'p(95)', 'p(99)'],
};

// ==========================================
// FUNCIÓN A: Redeem del mismo reward
// ==========================================
export function redeemFlow() {
  const token = login(QA_USER.email, QA_USER.password);
  if (!token) {
    sleep(0.5);
    return;
  }

  // Primero consulta detalle (como haría el usuario real)
  const detail = http.get(
    `${BASE_URL}/api/mobile/v3/reward/${CONCURRENCY_REWARD_ID}`,
    HEADERS(token)
  );

  check(detail, {
    'reward detail ok antes de redeem': (r) => r.status === 200,
  });

  sleep(0.2);

  // Intenta redimir
  flowRedeemReward(token, CONCURRENCY_REWARD_ID);

  sleep(0.5);
}

// ==========================================
// FUNCIÓN B: Activate/Deactivate mismo cupón
// ==========================================
export function couponFlow() {
  const token = login(QA_USER.email, QA_USER.password);
  if (!token) {
    sleep(0.5);
    return;
  }

  // Consulta detalle del cupón
  const detail = http.get(
    `${BASE_URL}/api/mobile/v3/coupons/${CONCURRENCY_COUPON_ID}`,
    HEADERS(token)
  );

  check(detail, {
    'coupon detail ok': (r) => r.status === 200,
  });

  sleep(0.2);

  // Mitad de usuarios activan, mitad desactivan
  // Esto crea presión de concurrencia real en el estado
  if (Math.random() < 0.5) {
    flowActivateCoupon(token, CONCURRENCY_COUPON_ID);
  } else {
    flowDeactivateCoupon(token, CONCURRENCY_COUPON_ID);
  }

  sleep(0.5);
}
import http from 'k6/http';
import { check, sleep } from 'k6';
import { BASE_URL, TEST_DATA, HEADERS } from '../config/constants.js';
import {
  rewardsTime, couponsTime, shopsTime
} from '../helpers/metrics.js';

// =============================================
// FLUJOS: LISTADOS (ALTO VOLUMEN)
// GET /rewards | /coupons | /shops | /experiences
// =============================================

export function flowRewardsList(token) {
  const res = http.get(
    `${BASE_URL}/api/mobile/v3/rewards`,
    HEADERS(token)
  );

  rewardsTime.add(res.timings.duration);

  check(res, {
    'rewards status 200': (r) => r.status === 200,
    'rewards no vacio':   (r) => r.body.length > 0,
  });

  sleep(0.5);

  // Simula que el usuario mira la lista
  // Retorna el body parseado por si el siguiente paso necesita IDs reales
  try {
    return JSON.parse(res.body);
  } catch (e) {
    return null;
  }
}

export function flowCouponsList(token) {
  const res = http.get(
    `${BASE_URL}/api/mobile/v3/coupons`,
    HEADERS(token)
  );

  couponsTime.add(res.timings.duration);

  check(res, {
    'coupons status 200': (r) => r.status === 200,
  });

  sleep(0.5);

  try {
    return JSON.parse(res.body);
  } catch (e) {
    return null;
  }
}

export function flowShopsList(token) {
  const res = http.get(
    `${BASE_URL}/api/mobile/v3/shops` +
    `?latitude=${TEST_DATA.latitude}&longitude=${TEST_DATA.longitude}`,
    HEADERS(token)
  );

  shopsTime.add(res.timings.duration);

  check(res, {
    'shops status 200': (r) => r.status === 200,
  });

  sleep(0.5);

  try {
    return JSON.parse(res.body);
  } catch (e) {
    return null;
  }
}

export function flowExperiences(token) {
  const res = http.get(
    `${BASE_URL}/api/mobile/v3/experiences`,
    HEADERS(token)
  );

  check(res, {
    'experiences status 200': (r) => r.status === 200,
  });

  sleep(0.4);
  return res;
}
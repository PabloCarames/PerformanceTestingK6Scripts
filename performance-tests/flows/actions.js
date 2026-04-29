import http from 'k6/http';
import { check, sleep } from 'k6';
import { BASE_URL, TEST_DATA, HEADERS } from '../config/constants.js';
import {
  redeemTime, redeemErrors,
  redeemSuccess, couponSuccess, couponErrors
} from '../helpers/metrics.js';

// =============================================
// FLUJOS: ACCIONES CRÍTICAS (ESCRITURAS)
// POST /reward/{id}/redeem
// POST /coupons/{id}/activate
// POST /coupons/{id}/deactivate
// =============================================

function randomItem(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function flowRedeemReward(token, rewardId = null) {
  const id = rewardId || randomItem(TEST_DATA.rewardIds);

  const res = http.post(
    `${BASE_URL}/api/mobile/v3/reward/${id}/redeem`,
    null,
    HEADERS(token)
  );

  redeemTime.add(res.timings.duration);

  const ok = check(res, {
    'redeem status 200':  (r) => r.status === 200,
    'redeem no error':    (r) => r.status !== 500,
    'redeem no 424':      (r) => r.status !== 424,
  });

  redeemSuccess.add(ok ? 1 : 0);
  if (!ok) redeemErrors.add(1);

  sleep(1);
  return res;
}

export function flowActivateCoupon(token, couponId = null) {
  const id = couponId || randomItem(TEST_DATA.couponIds);

  const res = http.post(
    `${BASE_URL}/api/mobile/v3/coupons/${id}/activate`,
    null,
    HEADERS(token)
  );

  const ok = check(res, {
    'coupon activate status 200': (r) => r.status === 200 || r.status === 201,
    'coupon activate no error':   (r) => r.status !== 500,
  });

  couponSuccess.add(ok ? 1 : 0);
  if (!ok) couponErrors.add(1);

  sleep(0.5);
  return res;
}

export function flowDeactivateCoupon(token, couponId = null) {
  const id = couponId || randomItem(TEST_DATA.couponIds);

  const res = http.post(
    `${BASE_URL}/api/mobile/v3/coupons/${id}/deactivate`,
    null,
    HEADERS(token)
  );

  check(res, {
    'coupon deactivate status 200': (r) => r.status === 200 || r.status === 201,
  });

  sleep(0.5);
  return res;
}
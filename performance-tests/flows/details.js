import http from 'k6/http';
import { check, sleep } from 'k6';
import { BASE_URL, TEST_DATA, HEADERS } from '../config/constants.js';

// =============================================
// FLUJOS: DETALLE (VOLUMEN MEDIO)
// GET /reward/{id} | /coupons/{id}
// GET /campaign/{id} | /shops/{storeCode}
// =============================================

// Elige un ID aleatorio del array de test data
function randomItem(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function flowRewardDetail(token) {
  const rewardId = randomItem(TEST_DATA.rewardIds);

  const res = http.get(
    `${BASE_URL}/api/mobile/v3/reward/${rewardId}`,
    HEADERS(token)
  );

  check(res, {
    'reward detail status 200':    (r) => r.status === 200,
    'reward detail tiene titulo':  (r) => {
      try {
        return JSON.parse(r.body).title !== undefined;
      } catch (e) { return false; }
    },
  });

  sleep(1); // usuario lee el detalle

  // Devuelve el reward para que el siguiente paso pueda hacer redeem
  try {
    return JSON.parse(res.body);
  } catch (e) {
    return null;
  }
}

export function flowCouponDetail(token) {
  const couponId = randomItem(TEST_DATA.couponIds);

  const res = http.get(
    `${BASE_URL}/api/mobile/v3/coupons/${couponId}`,
    HEADERS(token)
  );

  check(res, {
    'coupon detail status 200': (r) => r.status === 200,
  });

  sleep(0.8);

  try {
    return JSON.parse(res.body);
  } catch (e) {
    return null;
  }
}

export function flowCampaignDetail(token) {
  const campaignId = randomItem(TEST_DATA.campaignIds);

  const res = http.get(
    `${BASE_URL}/api/mobile/v3/campaigns/${campaignId}`,
    HEADERS(token)
  );

  check(res, {
    'campaign detail status 200': (r) => r.status === 200,
  });

  sleep(0.5);
  return res;
}

export function flowShopDetail(token) {
  const storeCode = randomItem(TEST_DATA.storeCodes);

  const res = http.get(
    `${BASE_URL}/api/mobile/v3/shops/${storeCode}` +
    `?latitude=${TEST_DATA.latitude}&longitude=${TEST_DATA.longitude}`,
    HEADERS(token)
  );

  check(res, {
    'shop detail status 200':  (r) => r.status === 200,
    'shop tiene nombre':       (r) => {
      try {
        return JSON.parse(r.body).name !== undefined;
      } catch (e) { return false; }
    },
  });

  sleep(0.5);
  return res;
}
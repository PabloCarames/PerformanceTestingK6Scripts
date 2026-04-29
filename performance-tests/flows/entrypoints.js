import http from 'k6/http';
import { check, sleep } from 'k6';
import { BASE_URL, TEST_DATA, HEADERS } from '../config/constants.js';
import {
  homeTime, clubTime,
  pointsTime, progressTime,
  homeErrors
} from '../helpers/metrics.js';

// =============================================
// FLUJOS: ENDPOINTS DE ENTRADA (CRÍTICOS)
// GET /home | /club | /club/points | /club/progress
// =============================================

export function flowHome(token) {
  const params = HEADERS(token);

  const res = http.get(
    `${BASE_URL}/api/mobile/v3/home` +
    `?os=android&deviceToken=test_${__VU}`,
    params
  );

  homeTime.add(res.timings.duration);

  const ok = check(res, {
    'home status 200':         (r) => r.status === 200,
    'home body no vacio':      (r) => r.body.length > 0,
    'home tiene user_component': (r) => {
      try {
        return JSON.parse(r.body).user_component !== undefined;
      } catch (e) { return false; }
    },
  });

  if (!ok) homeErrors.add(1);

  sleep(0.3);
  return res;
}

export function flowClub(token) {
  const params = HEADERS(token);

  const res = http.get(
    `${BASE_URL}/api/mobile/v3/club`,
    params
  );

  clubTime.add(res.timings.duration);

  check(res, {
    'club status 200':          (r) => r.status === 200,
    'club tiene rewards':       (r) => {
      try {
        return JSON.parse(r.body).rewards_component !== undefined;
      } catch (e) { return false; }
    },
  });

  sleep(0.2);
  return res;
}

export function flowPoints(token) {
  const params = HEADERS(token);

  const res = http.get(
    `${BASE_URL}/api/mobile/v3/club/points`,
    params
  );

  pointsTime.add(res.timings.duration);

  check(res, {
    'points status 200':     (r) => r.status === 200,
    'points tiene puntos':   (r) => {
      try {
        const b = JSON.parse(r.body);
        return b.points !== undefined;
      } catch (e) { return false; }
    },
  });

  sleep(0.2);
  return res;
}

export function flowProgress(token) {
  const params = HEADERS(token);

  const res = http.get(
    `${BASE_URL}/api/mobile/v3/club/progress`,
    params
  );

  progressTime.add(res.timings.duration);

  check(res, {
    'progress status 200':   (r) => r.status === 200,
    'progress tiene nivel':  (r) => {
      try {
        return JSON.parse(r.body).current_level !== undefined;
      } catch (e) { return false; }
    },
  });

  sleep(0.2);
  return res;
}
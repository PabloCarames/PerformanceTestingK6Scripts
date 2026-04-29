import { Trend, Counter, Rate } from 'k6/metrics';

// =============================================
// MÉTRICAS PERSONALIZADAS POR ENDPOINT
// Para ver tiempos individuales en el reporte
// =============================================

// Tiempos por sección
export const homeTime      = new Trend('home_duration',     true);
export const clubTime      = new Trend('club_duration',     true);
export const pointsTime    = new Trend('points_duration',   true);
export const progressTime  = new Trend('progress_duration', true);
export const rewardsTime   = new Trend('rewards_duration',  true);
export const couponsTime   = new Trend('coupons_duration',  true);
export const shopsTime     = new Trend('shops_duration',    true);
export const redeemTime    = new Trend('redeem_duration',   true);

// Contadores de errores por tipo
export const loginErrors   = new Counter('login_errors');
export const homeErrors    = new Counter('home_errors');
export const redeemErrors  = new Counter('redeem_errors');
export const couponErrors  = new Counter('coupon_errors');

// Tasas de éxito por acción crítica
export const redeemSuccess = new Rate('redeem_success_rate');
export const couponSuccess = new Rate('coupon_activate_success_rate');
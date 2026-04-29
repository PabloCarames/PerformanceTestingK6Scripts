import { sleep } from 'k6';
import { login, QA_USER } from '../helpers/auth.js';
import {
    flowHome, flowClub,
    flowPoints, flowProgress
} from '../flows/entrypoints.js';
import {
    flowRewardsList,
    flowCouponsList,
    flowShopsList,
    flowExperiences
} from '../flows/listings.js';
import {
    flowRewardDetail,
    flowCouponDetail
} from '../flows/details.js';
import {
    flowRedeemReward,
    flowActivateCoupon
} from '../flows/actions.js';
import { THRESHOLDS } from '../config/constants.js';

// =============================================
// PRUEBA 2: CARGA REALISTA
// Simula comportamiento real de usuarios
// Distribución realista de acciones
// =============================================
// COMANDO: k6 run tests/02-realistic-load.js

export const options = {
    stages: [
        { duration: '3m', target: 2000 },
        { duration: '5m', target: 5000 },
        { duration: '10m', target: 5000 },  // mantiene carga
        { duration: '3m', target: 0 },
    ],
    thresholds: {
        ...THRESHOLDS.standard,
        'home_duration': ['p(95)<2000'],
        'club_duration': ['p(95)<2000'],
        'rewards_duration': ['p(95)<2000'],
        'redeem_duration': ['p(95)<3000'],
        'redeem_success_rate': ['rate>0.95'],
        'coupon_activate_success_rate': ['rate>0.95'],
        'login_errors': ['count<100'],
    },
    summaryTrendStats: ['avg', 'min', 'max', 'p(90)', 'p(95)', 'p(99)'],
};

export default function () {

    // ==========================================
    // 100% de usuarios hacen LOGIN
    // ==========================================
    if (Math.random() < 0.3) {
        const token = login(QA_USER.email, QA_USER.password);
        if (!token) return;

        sleep(0.5);
    }

    // ==========================================
    // 90% abren HOME
    // ==========================================
    if (Math.random() < 0.9) {
        flowHome(token);
        sleep(1);
    }

    // ==========================================
    // 70% van a CLUB
    // ==========================================
    if (Math.random() < 0.7) {
        flowClub(token);

        // Del 70% que va al club, 50% también ve puntos
        if (Math.random() < 0.5) {
            flowPoints(token);
        }

        // Y 30% ve el progreso
        if (Math.random() < 0.3) {
            flowProgress(token);
        }

        sleep(0.5);
    }

    // ==========================================
    // 60% ven REWARDS (listado)
    // ==========================================
    if (Math.random() < 0.6) {
        flowRewardsList(token);
        sleep(0.5);

        // ========================================
        // 40% (del total) ven DETALLE de reward
        // ========================================
        if (Math.random() < 0.67) { // 0.6 * 0.67 ≈ 0.4
            flowRewardDetail(token);
            sleep(1);

            // ======================================
            // 10% (del total) hacen REDEEM
            // ======================================
            if (Math.random() < 0.17) { // 0.4 * 0.17 ≈ 0.07 → ~10% total
                flowRedeemReward(token);
                sleep(1);
            }
        }
    }

    // ==========================================
    // 20% ven COUPONS (listado)
    // ==========================================
    if (Math.random() < 0.2) {
        flowCouponsList(token);
        sleep(0.5);

        // ========================================
        // 5% (del total) ACTIVAN cupón
        // ========================================
        if (Math.random() < 0.25) { // 0.2 * 0.25 = 0.05
            flowActivateCoupon(token);
            sleep(0.5);
        }
    }

    // ==========================================
    // 30% ven TIENDAS
    // ==========================================
    if (Math.random() < 0.3) {
        flowShopsList(token);
        sleep(0.5);
    }

    // ==========================================
    // 20% ven EXPERIENCIAS
    // ==========================================
    if (Math.random() < 0.2) {
        flowExperiences(token);
        sleep(0.5);
    }

    // Pausa final (usuario cierra app o queda idle)
    sleep(Math.random() * 2 + 0.5);
}
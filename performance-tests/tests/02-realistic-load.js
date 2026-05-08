// import { sleep } from 'k6';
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

// Función auxiliar para tiempos aleatorios más humanos
const humanDelay = (min = 3, max = 10) => sleep(Math.random() * (max - min) + min);

export const options = {
    stages: [
        { duration: '2m', target: 500 },
        { duration: '1m', target: 500 },
        { duration: '1m', target: 1000 },
        { duration: '1m', target: 1000 },
        { duration: '1m', target: 1000 },
        { duration: '1m', target: 1500 },
        { duration: '1m', target: 1800 },
        { duration: '2m', target: 2000 },
        { duration: '2m', target: 2000 },
        { duration: '5m', target: 5000 },
        { duration: '3m', target: 5000 },
        { duration: '3m', target: 0 },
    ],
    thresholds: {
        ...THRESHOLDS.standard,
        'home_duration': ['p(95)<3000'],
        'club_duration': ['p(95)<3000'],
        'login_errors': ['count<50'], // Bajamos el margen de error permitido
    },
    summaryTrendStats: ['avg', 'p(95)', 'p(99)'],
};

export default function () {

    // ==========================================
    // 1. LOGIN (Acción Pesada)
    // En producción no todos se loguean siempre, 
    // muchos ya tienen la sesión iniciada.
    // ==========================================
    if (Math.random() < 0.5) { // Bajamos a 60% la probabilidad de login por ciclo
        const token = login(QA_USER.email, QA_USER.password);
        if (!token) return;

        // Un usuario tarda en "entrar" y ver la home
        humanDelay(5, 12);

        // ==========================================
        // 90% abren HOME
        // ==========================================
        if (Math.random() < 0.7) {
            flowHome(token);
            humanDelay(8, 15); // Tiempo leyendo noticias/banners
        }

        // ==========================================
        // 70% van a CLUB
        // ==========================================
        if (Math.random() < 0.5) {
            flowClub(token);
            humanDelay(4, 8);

            if (Math.random() < 0.5) {
                flowPoints(token);
                humanDelay(10, 20); // Mirando el detalle de puntos
            }

            if (Math.random() < 0.3) {
                flowProgress(token);
                humanDelay(5, 10);
            }
        }

        // ==========================================
        // 40% ven REWARDS (Bajamos probabilidad)
        // ==========================================
        if (Math.random() < 0.4) {
            flowRewardsList(token);
            humanDelay(6, 12);

            if (Math.random() < 0.5) {
                flowRewardDetail(token);
                humanDelay(15, 30); // Leyendo condiciones del regalo

                if (Math.random() < 0.1) {
                    flowRedeemReward(token);
                    humanDelay(5, 10);
                }
            }
        }

        // ==========================================
        // 20% ven COUPONS
        // ==========================================
        if (Math.random() < 0.2) {
            flowCouponsList(token);
            humanDelay(5, 10);

            if (Math.random() < 0.2) {
                flowActivateCoupon(token);
                humanDelay(3, 7);
            }
        }

        // ==========================================
        // TIENDAS Y EXPERIENCIAS (Acciones de consulta)
        // ==========================================
        if (Math.random() < 0.15) {
            flowShopsList(token);
            humanDelay(10, 25); // Buscando una tienda en el mapa
        }

        // Pausa muy larga al final: El usuario deja la app abierta o termina su sesión
        // Esto es CLAVE para mantener los VUs arriba sin pedir nada al server
        sleep(Math.random() * 40 + 20);

    } else {
        // Los que no entran al flujo, esperan para no saturar
        sleep(30);
    }
}

export function handleSummary(data) {
    return {
        "reporte-baseline.html": htmlReport(data),
    };
}
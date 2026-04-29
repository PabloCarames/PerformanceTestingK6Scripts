// helpers/auth.js  <-- LA VERSIÓN FINAL Y CORRECTA

import http from 'k6/http';
import { check } from 'k6';
import encoding from 'k6/encoding';
import { BASE_URL } from '../config/constants.js';

// =============================================
// FUNCIÓN DE LOGIN (API v1)
// Devuelve el token LIMPIO (sin "Bearer ")
// =============================================
export function login(email, password) {
  const encoded = encoding.b64encode(`${email}:${password}`);

  const res = http.post(
    `${BASE_URL}/movil/api/v1/public/login`,
    null,
    {
      headers: {
        'Authorization': `Basic ${encoded}`,
        'Accept':        'application/json',
      },
      tags: { name: 'Login' } // Etiqueta para agrupar en resultados
    }
  );

  const success = check(res, {
    'login status 200': (r) => r.status === 200,
    'login tiene token': (r) => {
      try {
        const body = JSON.parse(r.body);
        return body && body.token;
      } catch (e) {
        return false;
      }
    },
  });

  if (!success) {
    console.error(`Login fallido para ${email}. Status: ${res.status}, Body: ${res.body}`);
    return null;
  }

  // SOLUCIÓN CLAVE: Devolvemos el token sin el prefijo "Bearer "
  const tokenCompleto = JSON.parse(res.body).token;
  return tokenCompleto.replace('Bearer ', '');
}

// =============================================
// USUARIO DE PRUEBA
// =============================================
export const QA_USER = {
  email:    'eqp.crm+3@ametllerorigen.cat',
  password: 'Ametllertest3',
};
# Performance Tests - Mobile v3

## Orden de ejecución recomendado

1. Baseline (referencia)
2. Realistic Load (comportamiento real)
3. Max Load (aprobación release)
4. Stress (punto de quiebre)
5. Concurrency (acciones críticas)

## Comandos

### Básico
k6 run tests/01-baseline.js

### Con output
k6 run tests/02-realistic-load.js \
  --out json=resultados/02-realistic-$(date +%Y%m%d).json
k6-reporter resultados_baseline.json --report-name "Reporte Baseline 100 Usuarios"
k6 run tests/01-baseline.js --out json=resultados_baseline.json


### Con dashboard en tiempo real
k6 run tests/03-max-load.js \
  --out web-dashboard
k6 run tests/01-baseline.js --out web-dashboard
k6 run tests/01-baseline.js --out 'web-dashboard=period=1s'
        =export=report.html


### Con CSV para Excel
k6 run tests/04-stress.js \
  --out csv=resultados/04-stress.csv

## Antes de ejecutar

1. Ajusta BASE_URL en config/constants.js
2. Ajusta QA_USER en helpers/auth.js
3. Ajusta TEST_DATA (IDs reales de QA) en config/constants.js
4. En 05-concurrency.js ajusta CONCURRENCY_REWARD_ID y CONCURRENCY_COUPON_ID

## Qué medir en cada prueba

| Test       | Métrica clave              | Umbral       |
|------------|----------------------------|--------------|
| Baseline   | p95 home                   | < 1.5s       |
| Realistic  | error rate                 | < 1%         |
| Max Load   | p95 home bajo 10k usuarios | < 2s         |
| Stress     | Punto de quiebre           | Documentar   |
| Concurrency| redeem_success_rate        | > 90%        |
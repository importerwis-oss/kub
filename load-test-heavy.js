import http from 'k6/http';
import { check, sleep } from 'k6';
import { Trend, Rate, Counter } from 'k6/metrics';

/**
 * TESTE DE CARGA PROFISSIONAL - HPA + ALERTAS
 *
 * OBJETIVOS
 * [A] Validar AutoScaling Kubernetes (HPA)
 *     - subir para 100 VUs
 *     - subir para 200 VUs
 *     - observar aumento de pods
 *
 * [B] Validar Alertas
 *     - elevar CPU acima do threshold
 *     - Alertmanager enviar Slack
 *
 * IMPORTANTE:
 * Troque o IP abaixo pelo IP da sua VM/Linux
 * Descobrir com:
 * hostname -I
 *
 * EXECUTAR:
 * sudo docker run --rm -i grafana/k6 run - < load-test-heavy.js
 */

/* =========================
   MÉTRICAS CUSTOMIZADAS
========================= */

export const apiLatency = new Trend('api_latency');
export const apiErrors = new Rate('api_errors');
export const successCount = new Counter('success_count');

/* =========================
   CONFIGURAÇÃO AVANÇADA
========================= */

export const options = {
  discardResponseBodies: false,

  scenarios: {
    ramping_load: {
      executor: 'ramping-vus',
      startVUs: 1,

      stages: [
        // Aquecimento
        { duration: '30s', target: 20 },

        // ETAPA A - HPA
        { duration: '1m', target: 100 },
        { duration: '2m', target: 100 },

        // ETAPA B - ALERTAS / CPU
        { duration: '1m', target: 200 },
        { duration: '3m', target: 200 },

        // Redução
        { duration: '1m', target: 50 },

        // Encerramento
        { duration: '30s', target: 0 },
      ],

      gracefulRampDown: '30s',
    },
  },

  thresholds: {
    http_req_failed: ['rate<0.05'],
    http_req_duration: ['p(95)<1000'],
    checks: ['rate>0.95'],
    api_errors: ['rate<0.05'],
  },

  summaryTrendStats: [
    'avg',
    'min',
    'med',
    'max',
    'p(90)',
    'p(95)',
    'p(99)',
  ],
};

/* =========================
   URL BASE
========================= */

const BASE_URL = 'http://192.168.100.129:30007';

/* =========================
   TESTE PRINCIPAL
========================= */

export default function () {
  const res = http.get(BASE_URL, {
    tags: {
      service: 'nginx-service',
      endpoint: '/',
      env: 'local-lab',
      objective: 'hpa-alert-test',
    },
    timeout: '5s',
  });

  apiLatency.add(res.timings.duration);

  const ok = check(res, {
    'status is 200': (r) => r && r.status === 200,
    'response time < 1000ms': (r) => r && r.timings.duration < 1000,
    'body not empty': (r) => r && r.body && r.body.length > 0,
  });

  if (ok) {
    successCount.add(1);
  } else {
    apiErrors.add(1);
  }

  sleep(Math.random() * 1.2);
}

/* =========================
   RELATÓRIO FINAL
========================= */

export function handleSummary(data) {
  return {
    stdout: `
=========================================
 TESTE DE CARGA FINALIZADO
=========================================
Requisições Totais : ${data.metrics.http_reqs.values.count}
Falhas HTTP        : ${(data.metrics.http_req_failed.values.rate * 100).toFixed(2)}%
Latência Média     : ${data.metrics.http_req_duration.values.avg.toFixed(2)} ms
P95                : ${data.metrics.http_req_duration.values['p(95)'].toFixed(2)} ms
P99                : ${data.metrics.http_req_duration.values['p(99)'].toFixed(2)} ms
Sucessos           : ${data.metrics.success_count ? data.metrics.success_count.values.count : 0}
=========================================

VALIDAÇÕES ESPERADAS

[ETAPA A] 100 VUs
kubectl get hpa -w
kubectl get pods -w

Esperado:
- CPU acima de 50%
- réplicas sobem automaticamente

[ETAPA B] 200 VUs

Esperado:
- CPU alta
- novos pods criados
- alerta Slack disparado (se configurado)

[FINAL]

Esperado:
- carga reduz
- HPA retorna ao mínimo (2 pods)
=========================================
`,
  };
}

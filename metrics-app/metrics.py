from prometheus_client import Counter, start_http_server
import time

jobs = Counter('queue_jobs_total', 'Total de jobs processados')

start_http_server(8000)

print("Metrics server running on 8000")

while True:
    jobs.inc()
    time.sleep(2)
# 🧩 Multi-Service Application Using the Sidecar Pattern

This project demonstrates a real-world implementation of the **Sidecar Pattern** using Docker Compose.

The goal of this project is to separate business logic from cross-cutting concerns like logging and metrics collection, following modern cloud-native architecture practices.

Instead of embedding observability logic inside application code, dedicated sidecar containers handle logging and metrics enrichment independently.

## Demo Video

Watch the walkthrough here: https://youtu.be/NlMDSsV2pmo

---

## 🏗️ Architecture Overview

The system consists of:

- 3 Application Services:
  - user-service
  - product-service
  - order-service

Each service has:
- 1 Logging Sidecar
- 1 Metrics Sidecar

Additionally:
- 1 Central Log Aggregator service

Total Containers:
- 3 Applications
- 3 Logging Sidecars
- 3 Metrics Sidecars
- 1 Log Aggregator

---

## 🔄 How It Works

### 🟢 Application Services

Each service:
- Writes structured JSON logs to `/var/log/app/app.log`
- Exposes a `/health` endpoint
- Exposes a `/metrics` endpoint in Prometheus format
- Is completely unaware of logging or monitoring infrastructure

Example Log Format:

```json
{
  "level": "info",
  "message": "User service root accessed",
  "timestamp": "2026-03-01T17:13:35.344Z"
}
```
## 🪵 Logging Sidecar

#### Each logging sidecar:

Reads logs from the shared volume

Enriches logs with:

service_name

environment

Forwards enriched logs to the central log aggregator

#### Example Enriched Log:

```json
{
  "level": "info",
  "message": "User service root accessed",
  "timestamp": "...",
  "service_name": "user-service",
  "environment": "development"
}
```

## 📊 Metrics Sidecar

#### Each metrics sidecar:

Scrapes the application's /metrics endpoint

#### Adds labels:

service_name

environment

Exposes enriched metrics on a separate port

#### Example Enriched Metric:
```bash
http_requests_total{service_name="user-service",environment="development"} 2
```
## 📥 Log Aggregator

#### The log aggregator:

Accepts POST requests at /logs

Stores the last 10 logs in memory

Exposes GET /logs for verification

Responds with HTTP 202 on successful log ingestion

## 🐳 Running the Project

### 1️⃣ Build Everything
```bash
docker compose build
```

### 2️⃣ Start All Services
```bash
docker compose up -d
```
### 3️⃣ Verify Running Containers
```bash
docker compose ps
```
All services should become healthy within a few seconds.

## 🧪 Testing the System
### Trigger Application Logs
```bash
curl http://localhost:3001/

curl http://localhost:3002/

curl http://localhost:3003/
```
### Check Centralized Logs
```bash
curl http://localhost:8080/logs
```

You should see enriched log entries.

Check Metrics Sidecars

### User service metrics:
```bash
curl http://localhost:9101/metrics
```
### Product service metrics:
```bash
curl http://localhost:9102/metrics
```
### Order service metrics:
```bash
curl http://localhost:9103/metrics
```
Each response should include service_name and environment labels.

## 📂 Project Structure

```bash
sidecar-project/
│
├── docker-compose.yml
├── .env.example
├── README.md
│
├── user-service/
├── product-service/
├── order-service/
│
├── logging-sidecar/
├── metrics-sidecar/
│
└── log-aggregator/
```

## 🔐 Environment Variables

See .env.example for all configurable values.

### Example:
```bash
USER_SERVICE_PORT=3001
PRODUCT_SERVICE_PORT=3002
ORDER_SERVICE_PORT=3003
LOG_AGGREGATOR_URL=http://localhost:8080/logs
ENVIRONMENT=development
```
## 🎯 Key Concepts Demonstrated

Sidecar Pattern

Container Composition

Shared Volumes

Health Checks

Service-to-Service Networking

Log Enrichment

Metrics Enrichment

Infrastructure Abstraction

Separation of Concerns

## 💡 Why This Matters

In real production environments (especially Kubernetes), sidecars are widely used for:

Logging agents (Fluentd, Vector)

Service meshes (Istio + Envoy)

Security proxies

Monitoring agents

This project simulates that real-world architecture using Docker Compose.

## 🏁 Conclusion

This implementation demonstrates how cross-cutting concerns like logging and monitoring can be decoupled from application logic.

The application services remain simple and focused on business functionality, while infrastructure responsibilities are handled by independent sidecar containers.

This pattern improves maintainability, scalability, and operational flexibility in microservice architectures.
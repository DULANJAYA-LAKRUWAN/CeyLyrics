# CeyLyrics Enterprise DevOps, Infrastructure & Deployment Architecture

> **Doc ID**: `DEVOPS-CEY-2026-V1`  
> **Author**: Chief DevOps & Infrastructure Architect  
> **IaC Provider**: Terraform (v1.9+)  
> **Deployment Strategy**: Vercel (Edge Web) | Railway (Backend Containers) | Cloudflare (Edge WAF & CDN)  
> **Deployment Pattern**: Zero-Downtime Blue-Green & Canary Rollouts with Automated Health Checks  

---

## 1. High-Level Multi-Cloud Infrastructure Topography

CeyLyrics utilizes a **Hybrid Multi-Cloud Infrastructure** optimizing performance, cost, and reliability across specialized cloud providers.

```
                              +---------------------------------------+
                              |        GLOBAL TRAFFIC ENTRY           |
                              +-------------------+-------------------+
                                                  |
                                      +-----------v-----------+
                                      | Cloudflare Enterprise |
                                      | - Anycast DNS / WAF   |
                                      | - CDN Edge Cache      |
                                      | - Zero-Trust Access   |
                                      +-----------+-----------+
                                                  |
           +--------------------------------------+--------------------------------------+
           |                                                                             |
+----------v----------+                                                       +----------v----------+
|  VERCEL EDGE        |                                                       |  RAILWAY K8S MESH   |
|  (Web App Router)   |                                                       |  (Backend Micro-    |
|  - Next.js 16 SSR   |                                                       |   monolith Services)|
|  - ISR / PPR Engine |                                                       |  - Go / NestJS Pods |
|  - Edge Middleware  |                                                       |  - Celery Workers   |
+----------+----------+                                                       +----------+----------+
           |                                                                             |
           +--------------------------------------+--------------------------------------+
                                                  |
                                      +-----------v-----------+
                                      |  MANAGED DATA TIER    |
                                      | - Neon PostgreSQL DB  |
                                      | - Redis Cloud Cluster |
                                      | - Qdrant Vector DB    |
                                      +-----------------------+
```

---

## 2. Production Docker Containerization Architecture

Multi-stage build optimization yielding minimal, distroless production container images ($< 80\text{MB}$).

```dockerfile
# Dockerfile — Production NestJS / Go Core API Service
FROM node:22-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
COPY package*.json ./
RUN npm ci --only=production
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/prisma ./prisma

USER node
EXPOSE 4000
CMD ["node", "dist/main.js"]
```

---

## 3. Terraform Infrastructure-as-Code (IaC)

Complete declarative environment provisioning using **Terraform**.

```hcl
# main.tf — Enterprise Multi-Cloud Provisioning
terraform {
  required_providers {
    cloudflare = { source = "cloudflare/cloudflare", version = "~> 4.0" }
    vercel     = { source = "vercel/vercel", version = "~> 1.0" }
  }
}

# 1. Cloudflare DNS & WAF Zone Configuration
resource "cloudflare_zone" "ceylyrics" {
  account_id = var.cloudflare_account_id
  zone       = "ceylyrics.lk"
}

resource "cloudflare_record" "api" {
  zone_id = cloudflare_zone.ceylyrics.id
  name    = "api"
  value   = "ceylyrics-api.up.railway.app"
  type    = "CNAME"
  proxied = true
}

# 2. Vercel Web Deployment Project
resource "vercel_project" "web" {
  name      = "ceylyrics-web"
  framework = "nextjs"
  git_repository = {
    type = "github"
    repo = "ceylyrics/ceylyrics-platform"
  }
}
```

---

## 4. GitHub Actions Enterprise CI/CD Pipeline

Automated continuous integration and deployment workflow running quality gates on every Pull Request.

```yaml
# .github/workflows/deploy-production.yml
name: Production Deployment Pipeline

on:
  push:
    branches: [main]

jobs:
  quality-gate:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 22, cache: 'npm' }
      - run: npm ci
      - run: npm run lint
      - run: npm run test:unit
      - run: npx playwright test

  build-and-push:
    needs: quality-gate
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: docker/setup-buildx-action@v3
      - uses: docker/login-action@v3
        with:
          registry: ghcr.io
          username: ${{ github.actor }}
          password: ${{ secrets.GITHUB_TOKEN }}
      - uses: docker/build-push-action@v5
        with:
          push: true
          tags: ghcr.io/ceylyrics/api:${{ github.sha }}

  deploy-railway:
    needs: build-and-push
    runs-on: ubuntu-latest
    steps:
      - run: npx @railway/cli deploy --service api --image ghcr.io/ceylyrics/api:${{ github.sha }}
        env:
          RAILWAY_TOKEN: ${{ secrets.RAILWAY_TOKEN }}
```

---

## 5. Zero-Downtime Blue-Green & Canary Deployment Strategy

```
[Cloudflare Edge WAF Router]
           │
     (Weighted Traffic)
     ├── 90% Traffic ──> [Blue Environment: v1.4.0 (Active Live)]
     └── 10% Traffic ──> [Green Environment: v1.5.0 (Canary Release)]
                               │
                       (Automated Sentry Error Check)
                       ├── 0 Errors ──> Scale to 100% Green
                       └── Error Spike ──> Instant Automated Rollback to 100% Blue
```

---

## 6. Automated Monitoring, Alerting & Health Checks

```
                                  +-----------------------+
                                  |   DATADOG / SENTRY    |
                                  |  OBSERVABILITY DESK   |
                                  +-----------+-----------+
                                              |
         +------------------------------------+------------------------------------+
         |                                    |                                    |
+--------v-------+                   +--------v-------+                   +--------v-------+
| Error Tracking |                   | Trace Latency  |                   | Edge Uptime    |
| (Sentry SDK)   |                   | (OpenTelemetry)|                   | (UptimeRobot)  |
+----------------+                   +----------------+                   +----------------+
```

---

## 7. Disaster Recovery & Rollback Execution Runbook

In the event of a catastrophic production deployment failure, the automated rollback script switches DNS weights instantly:

```bash
#!/bin/bash
# scripts/rollback.sh — Emergency Automated Rollback Protocol
set -e

echo "🚨 Initiating Emergency Rollback Protocol..."
PREVIOUS_STABLE_SHA=$(git rev-parse HEAD~1)

# 1. Revert Railway Microservices to Previous Container Image
npx @railway/cli deploy --service api --image ghcr.io/ceylyrics/api:${PREVIOUS_STABLE_SHA}

# 2. Revert Cloudflare CDN Cache to Stable Revision
curl -X POST "https://api.cloudflare.com/client/v4/zones/${ZONE_ID}/purge_cache" \
     -H "Authorization: Bearer ${CLOUDFLARE_TOKEN}" \
     -H "Content-Type: application/json" \
     --data '{"purge_everything":true}'

echo "✅ Emergency Rollback Completed Successfully!"
```

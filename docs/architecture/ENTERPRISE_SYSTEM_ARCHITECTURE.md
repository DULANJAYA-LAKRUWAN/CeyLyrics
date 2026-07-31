# CeyLyrics Enterprise System Architecture Specification

> **Doc ID**: `ARCH-CEY-2026-V1`  
> **Author**: Chief Enterprise Software Architect  
> **Target Scale**: 10M MAU | 500K DAU | 100K+ Songs | 50M+ Monthly Queries | Sub-50ms Global P99 SLA  
> **Target Ecosystem**: CeyLyrics Web | CeyLyrics Mobile | Developer API | Enterprise CMS | CeyStream Readiness  

---

## 1. Strategic Domain-Driven Design (DDD)

CeyLyrics is decomposed into core, supporting, and generic domains using Domain-Driven Design principles to ensure high cohesion, loose coupling, independent scalability, and domain isolation.

```
                              +---------------------------------------+
                              |          CEYLYRICS ECOSYSTEM          |
                              +-------------------+-------------------+
                                                  |
           +--------------------------------------+--------------------------------------+
           |                                      |                                      |
+----------v----------+                +----------v----------+                +----------v----------+
|     CORE DOMAINS    |                |  SUPPORTING DOMAINS |                |   GENERIC DOMAINS   |
| (Competitive Edge)  |                |  (Business Context) |                | (Off-The-Shelf/Infra)|
+----------+----------+                +----------+----------+                +----------+----------+
           |                                      |                                      |
           |-- Catalog & Knowledge Graph          |-- Content Operations & CMS           |-- AuthN & Identity (OIDC)
           |-- Multilingual Lyrics Engine         |-- Community & Crowdsourcing          |-- CDN & Edge Delivery
           |-- Interactive Chords Studio          |-- Music Encyclopedia Editorial       |-- Notifications & Push (FCM)
           |-- Synchronized Karaoke Engine        |-- Events & Concerts                  |-- Payment & Subscriptions
           |-- AI Semantic Vector RAG Search      |-- Data Analytics & Telemetry         |-- Asset Processing (Transcoding)
```

### Domain Categorization Matrix

| Domain Category | Bounded Context | Business Value / Impact | Strategic Objective |
| :--- | :--- | :--- | :--- |
| **Core Domain** | Catalog & Knowledge Graph | High / Unique IP | Canonical truth for all Sri Lankan music metadata, creators, relationships. |
| **Core Domain** | Lyrics & Transliteration | High / Core UX | Multi-script rendering engine (Sinhala, Romanized, Tamil, English). |
| **Core Domain** | Chords & Transposition | High / Musician Loyalty | Real-time pitch transposition, Capo calculation, and interactive fretboards. |
| **Core Domain** | AI RAG & Vector Engine | High / Differentiation | Natural language semantic discovery using high-dimensional vector embeddings. |
| **Supporting** | Content CMS & Moderation | Medium / Quality Assurance | Editorial verification, crowdsourced edit workflows, audit trails. |
| **Supporting** | Music Encyclopedia | Medium / SEO & Heritage | Long-form academic research articles, historical timelines, instrument archives. |
| **Generic** | Identity & Access (IAM) | Low (Standardized) | OAuth2/OIDC, JWT tokens, RBAC, Passkeys authentication. |
| **Generic** | Media Pipeline & CDN | Low (Standardized) | Multi-bitrate HLS audio streaming, image optimization, edge caching. |

---

## 2. Bounded Contexts & Context Mapping

```mermaid
graph TD
    subgraph Identity ["Identity & Access Context"]
        IAM[IAM Service]
    end

    subgraph Catalog ["Music Knowledge Graph Context"]
        Songs[Song Aggregate]
        Artists[Artist Aggregate]
        Albums[Album Aggregate]
        Genres[Genre Aggregate]
    end

    subgraph Content ["Lyrics & Chords Context"]
        Lyrics[Lyrics Aggregate]
        Chords[Chord Sheet Aggregate]
        Transposer[Transposition Service]
    end

    subgraph SearchAI ["Search & AI Vector Context"]
        VectorDB[(Qdrant / Vector Index)]
        Elastic[(Elasticsearch Cluster)]
        RAG[RAG Recommendation Engine]
    end

    subgraph Moderation ["CMS & Moderation Context"]
        Workflow[Moderation Queue]
        Contributions[Community Edits]
    end

    IAM -->|OIDC / Auth Tokens| Catalog
    IAM -->|Auth Tokens| Content
    Catalog -->|Domain Events: SongPublished| SearchAI
    Catalog -->|Entity References| Content
    Content -->|Domain Events: LyricsUpdated| SearchAI
    Contributions -->|Upstream / Customer-Supplier| Workflow
    Workflow -->|Conformist / Approved Edits| Catalog
```

### Upstream/Downstream Integration Relationships
1. **Catalog Context $\rightarrow$ Search & AI Context**: *Publisher-Subscriber Pattern*. Domain events (`SongPublished`, `ArtistMetadataUpdated`) emitted via Kafka/NATS update search indices asynchronously.
2. **Community Moderation Context $\rightarrow$ Catalog Context**: *Customer-Supplier Pattern*. Edits submitted by contributors remain isolated in staging until approved by editorial moderators.
3. **Lyrics & Chords Context $\rightarrow$ Client Application**: *Open Host Service / Published Language*. Standardized JSON/GraphQL schema for client consumption.

---

## 3. Microservice & Service Architecture

To balance operational simplicity with scale, CeyLyrics adopts a **Modular Microservice Architecture** containerized on Kubernetes (EKS/GKE), using gRPC for high-throughput inter-service RPC and REST/GraphQL at the Edge API Gateway.

```
                                  +-----------------------+
                                  |   Public Internet     |
                                  +-----------+-----------+
                                              |
                                  +-----------v-----------+
                                  | Cloudflare WAF / Edge |
                                  +-----------+-----------+
                                              |
                                  +-----------v-----------+
                                  |  Kong API Gateway /   |
                                  |  Envoy Ingress Proxy  |
                                  +-----------+-----------+
                                              |
      +------------------------+--------------+--------------+------------------------+
      |                        |                             |                        |
+-----v-------+        +-------v------+              +-------v------+          +------v-------+
| Catalog     |        | Lyrics &     |              | AI Vector &  |          | Media        |
| Service     |        | Chords       |              | Search       |          | Transcoder   |
| (Go / Nest) |        | Service      |              | Service      |          | Worker       |
|             |        | (Go / Rust)  |              | (Python/Go)  |          | (Go/FFmpeg)  |
+------+------+        +-------+------+              +-------+------+          +------+-------+
       |                       |                             |                        |
+------v------+        +-------v------+              +-------v------+          +------v-------+
| Postgres DB |        | Postgres DB  |              | Qdrant &     |          | Object S3    |
| Cluster     |        | Cluster      |              | Elastic      |          | Storage      |
+-------------+        +--------------+              +--------------+          +--------------+
```

### Microservice Specifications

| Service Name | Tech Stack | Primary Responsibilities | Scaling Vector | Protocol |
| :--- | :--- | :--- | :--- | :--- |
| **API Gateway** | Kong / Envoy / Rust | TLS termination, Rate limiting, JWT validation, Route mapping. | CPU / Network I/O | HTTP/2, HTTP/3 |
| **Catalog Service** | Go (Golang) / NestJS | Canonical metadata CRUD, Creator relations, Discography graph. | Memory / Read IOPS | gRPC, REST |
| **Lyrics & Chords Service**| Go / Rust | ChordPro parsing, semitone transposition algorithm, LRC time-sync. | CPU Compute | gRPC, GraphQL |
| **AI Vector Search Service**| Python (FastAPI) / Go | Sentence-Transformers embeddings, Qdrant ANN search, RAG pipeline. | GPU / Memory | gRPC, REST |
| **Media & Audio Service** | Go + FFmpeg | HLS audio segmenting, image thumbnailing, Cloudinary proxy. | CPU / Disk I/O | Async Queue |
| **CMS Moderation Service** | TypeScript / NestJS | Workflow state machine, version control diffs, audit trails. | Storage IOPS | REST |

---

## 4. Event-Driven Architecture (EDA) & Messaging

All state changes within CeyLyrics trigger immutable **Domain Events** published to an enterprise Event Bus (**Apache Kafka Cluster** running on Strimzi/KMS).

```
                      +-------------------+
                      |   Catalog Admin   |
                      +---------+---------+
                                |
                                | Emits: song.created.v1
                                v
                      +-------------------+
                      |   Kafka Cluster   |
                      |   (Event Bus)     |
                      +----+----+----+----+
                           |    |    |
       +-------------------+    |    +-------------------+
       |                        |                        |
+------v-------+         +------v-------+         +------v-------+
| Search Index |         | AI Embedding |         | Analytics    |
| Worker       |         | Worker       |         | Pipeline     |
| (Meili/ES)   |         | (Qdrant)     |         | (ClickHouse) |
+--------------+         +--------------+         +--------------+
```

### Event Payload Schema Example (`song.created.v1`)
```json
{
  "eventId": "evt_9f8d7c6b-5a4e-3d2c-1b0a-9f8e7d6c5b4a",
  "eventType": "ceylyrics.catalog.song.created",
  "eventVersion": "1.0.0",
  "timestamp": "2026-07-31T12:00:00Z",
  "producer": "catalog-service-pod-7f8d",
  "data": {
    "songId": "sng_01H9A3B4C5D6E7F8G9H0",
    "slug": "api-kawruda",
    "titleEn": "Api Kawruda",
    "titleSi": "අපි කවුරුද",
    "artistIds": ["art_senaka_batagoda"],
    "keySignature": "G",
    "language": "SINHALA",
    "hasChords": true,
    "hasKaraoke": true
  }
}
```

---

## 5. Asynchronous Queue System & Job Processing

For background processing, high-volume batch tasks, and async side-effects, CeyLyrics utilizes a two-tier queuing system:
1. **BullMQ / Redis Streams**: Low-latency, fast background jobs (Email notifications, Webhook delivery, Cache warming, Sitemap updates).
2. **Apache Kafka / Celery Workers**: Heavy computational jobs (HLS Audio transcoding, batch vector embedding calculation, bulk CSV catalog imports).

```
[API Gateway] --(Enqueue Task)--> [Redis / BullMQ Queue]
                                           |
                                 +---------+---------+
                                 |                   |
                       +---------v-------+ +---------v-------+
                       | Worker Pool A   | | Worker Pool B   |
                       | (Image Resizer) | | (PDF Exporter)  |
                       +-----------------+ +-----------------+
```

---

## 6. Multi-Tier Redis Strategy (Caching & In-Memory State)

To support 10 million MAU with sub-10ms response times, CeyLyrics deploys a multi-cluster Redis configuration using **Redis Cluster (v7.2+)** with Read Replicas.

```
                          +------------------------+
                          |   Client Application   |
                          +-----------+------------+
                                      |
                          +-----------v------------+
                          |  L1 In-Memory Cache    |
                          |  (Next.js Server Node) |
                          +-----------+------------+
                                      | Cache Miss
                          +-----------v------------+
                          |  L2 Redis Cluster      |
                          |  (Shared Data Cache)   |
                          +-----------+------------+
                                      | Cache Miss
                          +-----------v------------+
                          | Primary PostgreSQL DB  |
                          +------------------------+
```

### Redis Cluster Partitioning Strategy
* **Cluster 1 (Session & Auth)**: OAuth tokens, active user sessions, rate limiting counters (`sliding_window`).
* **Cluster 2 (Content Cache)**: Pre-rendered song JSON payloads, chord charts, artist biographies (TTL: 24 Hours).
* **Cluster 3 (Real-time Pub/Sub & Lock)**: Distributed locking (`Redlock`), Karaoke sync state, live analytics buffer.

---

## 7. Multi-Layer CDN & Edge Compute Strategy

CeyLyrics routes 100% of public web and media traffic through **Cloudflare Enterprise Edge Platform**.

```
[User Browser / Mobile] 
        |
        v
[Cloudflare Anycast DNS & Edge WAF] 
        |
        +---> [Static Asset Cache (Images/JS/CSS)] ----> Served from Edge (Hit Rate: 98.2%)
        |
        +---> [Edge Worker (Country/Lang Route)] ------> Dynamic ISR / PPR Handling
        |
        +---> [Origin Shield Gateway] -----------------> Primary Kubernetes Ingress
```

### Cache Key & Invalidation Policy
* **Static Assets (Covers, JS, CSS)**: `Cache-Control: public, max-age=31536000, immutable`.
* **Song & Artist HTML/JSON**: Served via Cloudflare Edge Cache. Invalidated instantly on CMS update using Cloudflare Purge API via Kafka event listener.

---

## 8. File & Object Storage Architecture

All binary media assets (Album covers, Artist photos, Audio samples, Sheet PDFs) are stored in multi-region Object Storage with CDN proxying.

```
[CMS Admin / Transcoder] 
        |
        v
[AWS S3 / Cloudflare R2 Primary Bucket (us-east-1)]
        |
        +--- (Cross-Region Replication) ---> [S3 Secondary Bucket (eu-west-1)]
        |
        v
[Cloudinary / ImageKit Pipeline] (On-the-fly WebP/AVIF generation, Blurhash generation)
        |
        v
[Cloudflare CDN Distribution] (Global Fast Delivery)
```

---

## 9. Database Architecture & Clustering Strategy

Primary relational data is managed by an enterprise **PostgreSQL 16 Cluster** hosted on Neon / AWS Aurora PostgreSQL with multi-AZ replication.

```
                                +---------------------------+
                                | Catalog / Write Operations|
                                +-------------+-------------+
                                              |
                                  +-----------v-----------+
                                  | Primary PostgreSQL    |
                                  | (Read-Write Master)   |
                                  +-----------+-----------+
                                              |
                     +------------------------+------------------------+
                     | (Streaming WAL Replication)                      |
         +-----------v-----------+                           +-----------v-----------+
         | Read Replica Node 1   |                           | Read Replica Node 2   |
         | (Asia Pacific / SG)   |                           | (US / Europe)         |
         +-----------------------+                           +-----------------------+
```

### Database Sharding & Partitioning
* **Table Partitioning**: `audit_logs`, `analytics_events`, and `search_queries` are partitioned by range (`MONTH`).
* **Connection Pooling**: PgBouncer deployed alongside every database instance (Max Pool: 5,000 connections).

---

## 10. Enterprise Search Cluster (Elasticsearch / Meilisearch)

To deliver instant sub-10ms autocomplete search with typo-tolerance across Sinhala Unicode, Romanized Singlish, and English text, CeyLyrics runs a dedicated **Search Cluster**.

```
[User Type Query: "nim hm sewa"] 
              |
              v
[Meilisearch / Elasticsearch Cluster]
  ├── Sinhala Custom Analyzer (ICU Tokenizer)
  ├── Phonetic Matching Engine (Double Metaphone)
  ├── Typo Tolerance (Max Levenshtein Distance = 2)
  └── Synonyms Mapping ("අමරදේව" <-> "Amaradeva")
              |
              v
[Ranked Results Returned in 8ms]
```

---

## 11. AI Services & Hybrid Vector RAG Architecture

CeyLyrics implements an advanced **Hybrid Retrieval-Augmented Generation (RAG)** pipeline combining dense vector embeddings with sparse keyword search.

```
User Query: "Sad song about rain by Victor Ratnayake"
                      |
        +-------------+-------------+
        |                           |
[Meilisearch Keyword Search]  [Embedding Generator (Cohere/OpenAI)]
        |                           |
  Keyword Ranked                Dense Vector (1536 Dimensions)
  Matches                           |
        \                     [Qdrant Vector DB (HNSW Index)]
         \                          /
          \                        /
           +-----------+----------+
                       |
             [Reciprocal Rank Fusion]
                       |
             [Hybrid Ranked Results]
                       |
         [LLM Context Synthesizer (Claude/GPT-4o)]
                       |
  Response: Contextual Explanation + Songs Knowledge Cards
```

---

## 12. Authentication (AuthN) Architecture

Authentication relies on **OpenID Connect (OIDC)** and **OAuth 2.0** with JWT Bearer Tokens.

```
[Client App] --(1. Social Auth / Passkey)--> [Auth0 / Identity Server]
     |                                                 |
     | <-------(2. Signed JWT RS256 Tokens)-----------+
     |
     +--(3. Bearer Token in Header)--> [Kong API Gateway (Public Key Verified)]
```

---

## 13. Authorization (AuthZ) & Fine-Grained RBAC / ABAC

Authorization uses **Role-Based Access Control (RBAC)** coupled with **Attribute-Based Access Control (ABAC)** enforced at the API Gateway and Service layer via **Open Policy Agent (OPA)**.

```python
# Open Policy Agent (OPA) Rule Example
default allow = false

allow {
    input.role == "MODERATOR"
    input.action == "APPROVE_LYRICS"
    input.resource.status == "PENDING"
}

allow {
    input.role == "CONTRIBUTOR"
    input.action == "EDIT_LYRICS"
    input.resource.ownerId == input.userId
}
```

---

## 14. Big Data Analytics & Telemetry Pipeline

All client interactions (Song plays, Transpositions, Searches, Scroll depth) flow through an asynchronous event analytics pipeline powered by **ClickHouse**.

```
[Web / Mobile Clients] 
        |
        v (HTTP POST Batch)
[Collector Ingestion Service] 
        |
        v
[Kafka Topic: analytics.events] 
        |
        v
[Vector / FluentBit Agent] 
        |
        v
[ClickHouse Analytics Database] ---> [Grafana / Enterprise Analytics Dashboard]
```

---

## 15. Structured Logging & Distributed Tracing

* **Structured Logging**: All microservices log in JSON format adhering to the Elastic Common Schema (ECS).
* **Distributed Tracing**: Implemented using **OpenTelemetry (OTel)** SDKs. Every incoming HTTP request gets assigned a `traceparent` W3C header passed across gRPC boundaries.

---

## 16. Observability, Monitoring & SLA Alerting

```
[Prometheus Metrics Scraper] ──> [Grafana Dashboard]
                                        │
                                 (Threshold > 99.5% Error Rate)
                                        │
                                        ▼
                             [PagerDuty / Slack Alerting]
```

### Core Service Level Indicators (SLIs) & Objectives (SLOs)
* **Availability SLO**: 99.95% Uptime per calendar month.
* **Latency SLO**: P95 < 50ms, P99 < 120ms for all read endpoints.
* **Error Rate SLO**: < 0.01% HTTP 5xx responses globally.

---

## 17. Enterprise CI/CD Pipeline

Continuous Integration and Continuous Deployment rely on **GitHub Actions** and **ArgoCD (GitOps)**.

```
[Developer Push] ──> [GitHub Actions CI] ──> [Build Docker Images] ──> [Trivy Vulnerability Scan]
                                                                                │
[ArgoCD Sync] <── [Update K8s Manifest Repo] <── [Push to Container Registry] ◄─┘
      │
      ▼
[Canary Deployment on Kubernetes] ──> [Automated E2E Playwright Tests] ──> [Promote to Production]
```

---

## 18. Disaster Recovery (DR) & Multi-Region Strategy

* **Recovery Point Objective (RPO)**: < 1 Minute (Zero data loss).
* **Recovery Time Objective (RTO)**: < 5 Minutes (Automatic DNS failover via Cloudflare Health Checks).

---

## 19. Enterprise Security Architecture

1. **Zero-Trust Network Architecture**: Mutual TLS (mTLS) enforced between all internal microservices via **Istio Service Mesh**.
2. **OWASP Top 10 Protections**: SQL injection prevention via Prisma ORM parameterized queries, XSS prevention via React automatic escaping, CSRF SameSite cookie flags.
3. **Data Encryption**:
   - **In-Transit**: TLS 1.3 enforced for all external endpoints; mTLS inside Kubernetes.
   - **At-Rest**: AES-256 encryption on AWS S3, EBS volumes, and PostgreSQL disk storage.

---

## 20. Complete System Infrastructure & Topography Diagram

```
                                  +-----------------------+
                                  |   PUBLIC INTERNET     |
                                  +-----------+-----------+
                                              |
                                  +-----------v-----------+
                                  | Cloudflare Enterprise |
                                  | - Anycast Global WAF  |
                                  | - Edge Worker Routing |
                                  | - Static Asset Cache  |
                                  +-----------+-----------+
                                              |
                                  +-----------v-----------+
                                  |   Kong API Gateway    |
                                  | - JWT Validation      |
                                  | - Rate Limiting (Redis)|
                                  +-----------+-----------+
                                              |
         +------------------------------------+------------------------------------+
         |                                    |                                    |
+--------v-------+                   +--------v-------+                   +--------v-------+
|  FRONTEND PODS |                   |  BACKEND PODS  |                   |   AI / SEARCH  |
| (Next.js SSR)  |                   | (Go / NestJS)  |                   |     PODS       |
+--------+-------+                   +--------+-------+                   +--------+-------+
         |                                    |                                    |
         +------------------------------------+------------------------------------+
                                              |
        +------------------+------------------+------------------+
        |                  |                  |                  |
+-------v-------+  +-------v-------+  +-------v-------+  +-------v-------+
| Primary DB    |  | Redis Cluster |  | Qdrant DB     |  | Elasticsearch |
| PostgreSQL 16 |  | (Session/Cache|  | (Vector Index)|  | Cluster       |
| (AWS Aurora)  |  |  PubSub)      |  | (HNSW ANN)    |  | (Meilisearch) |
+---------------+  +---------------+  +---------------+  +---------------+
```

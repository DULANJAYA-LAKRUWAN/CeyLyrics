# CeyLyrics Enterprise API Platform Architecture & OpenAPI Specification

> **Doc ID**: `API-CEY-2026-V1`  
> **Author**: Chief Enterprise API Architect  
> **Base URL**: `https://api.ceylyrics.lk/v1`  
> **GraphQL Endpoint**: `https://api.ceylyrics.lk/graphql`  
> **SLA**: Sub-30ms Global Latency | 99.95% Availability | RFC 7807 Standard Response Envelope  

---

## 1. High-Level API Platform Topology

The CeyLyrics API Platform is built around an enterprise **API Gateway (Kong / Envoy Proxy)** enforcing rate limits, authentication, scope verification, response caching, and OpenAPI validation prior to microservice routing.

```
                              +---------------------------------------+
                              |         PUBLIC API CONSUMERS          |
                              |  (Web, Mobile, SDKs, 3rd Party Devs)  |
                              +-------------------+-------------------+
                                                  |
                                      +-----------v-----------+
                                      | Cloudflare Edge WAF   |
                                      | - DDoS Protection     |
                                      | - TLS 1.3 Termination |
                                      +-----------+-----------+
                                                  |
                                      +-----------v-----------+
                                      |   Kong API Gateway    |
                                      | - Rate Limiter (Redis)|
                                      | - JWT / OAuth Verifier|
                                      | - OpenAPI Validator   |
                                      +-----------+-----------+
                                                  |
           +--------------------------------------+--------------------------------------+
           |                                      |                                      |
+----------v----------+                +----------v----------+                +----------v----------+
|    REST API v1      |                |    GraphQL Engine   |                |  Webhooks Gateway   |
| (NestJS / Go Mesh)  |                | (Apollo / Hasura)   |                | (Kafka Event Dispatch)
+---------------------+                +---------------------+                +---------------------+
```

---

## 2. Authentication & OAuth 2.0 Authorization

CeyLyrics uses OAuth 2.0 and OpenID Connect (OIDC) with **JWT (JSON Web Tokens)** signed via **RS256** asymmetric keys.

### 2.1 Authorization Code Flow with PKCE (Mobile & Single Page Apps)
1. **Authorization Request**:
   `GET https://auth.ceylyrics.lk/oauth2/authorize?client_id=CLIENT_ID&response_type=code&scope=read:lyrics%20read:chords&redirect_uri=REDIRECT_URI&code_challenge=CHALLENGE`
2. **Token Exchange**:
   `POST https://auth.ceylyrics.lk/oauth2/token`

### 2.2 API Key Authentication (Server-to-Server)
Developers pass their API key via the HTTP `Authorization` header:
```http
Authorization: Bearer cey_live_9f8d7c6b5a4e3d2c1b0a
```

### 2.3 Scope Matrix

| OAuth Scope | Description | Target Endpoints |
| :--- | :--- | :--- |
| `read:songs` | Access public song metadata and creators graph | `GET /v1/songs`, `GET /v1/artists` |
| `read:lyrics` | Access multilingual lyrics & LRC time-sync data | `GET /v1/songs/:slug/lyrics` |
| `read:chords` | Access ChordPro tabs and transposition specs | `GET /v1/songs/:slug/chords` |
| `write:contributions` | Submit crowdsourced edits or chord sheets | `POST /v1/contributions` |
| `admin:cms` | Full enterprise CMS administrative actions | `/v1/admin/*` |

---

## 3. Rate Limiting Strategy (Distributed Sliding Window)

Rate limits are enforced at the API Gateway using **Redis Sorted Sets (ZSET)**.

```
[Request Arrives] ──> [Redis ZSET sliding window count check]
                                  │
          +-----------------------+-----------------------+
          | Under Limit                                   | Exceeds Limit
          v                                               v
[Forward to Microservice]                       [Return HTTP 429 Too Many Requests]
                                                Header: Retry-After: 36
```

### Tiered Rate Limit Thresholds

| Plan Tier | Rate Limit (Requests / Min) | Burst Capacity | Cost / Month |
| :--- | :--- | :--- | :--- |
| **Free Developer** | 60 req/min | 100 req/burst | $0 |
| **Pro Developer** | 1,000 req/min | 2,500 req/burst | $49 |
| **Enterprise API** | 50,000 req/min | 100,000 req/burst | Custom SLA |

---

## 4. Standardized Response Envelope & Error Format (RFC 7807)

All REST responses follow a uniform JSON structure.

### 4.1 Success Response Envelope
```json
{
  "success": true,
  "statusCode": 200,
  "data": {
    "id": "sng_01H9A3B4C5D6E7F8G9H0",
    "slug": "api-kawruda",
    "titleEn": "Api Kawruda",
    "titleSi": "අපි කවුරුද",
    "keySignature": "G"
  },
  "meta": {
    "apiVersion": "v1.4.0",
    "timestamp": "2026-07-31T12:00:00Z",
    "executionTimeMs": 12
  }
}
```

### 4.2 Error Response (RFC 7807 Problem Details)
```json
{
  "type": "https://ceylyrics.lk/errors/rate-limit-exceeded",
  "title": "Too Many Requests",
  "status": 429,
  "detail": "Rate limit quota exceeded (60 req/min). Retry after 36 seconds.",
  "instance": "/v1/songs/nim-him-sewwa",
  "code": "CEY_RATE_LIMIT_EXCEEDED"
}
```

---

## 5. Core REST API Endpoints Specification

### 5.1 `GET /v1/songs` — List & Filter Songs
* **Query Params**: `genre`, `language`, `key`, `search`, `page`, `limit`.
* **Headers**: `If-None-Match` (ETag validation supported).

### 5.2 `GET /v1/songs/:slug` — Get Song Knowledge Page
* Returns metadata, creator graph, lyrics summary, chords, and streaming links.

### 5.3 `POST /v1/search/hybrid` — Execute Hybrid Search Query
```json
{
  "query": "Victor Ratnayake Dm key songs",
  "mode": "HYBRID",
  "limit": 10,
  "filters": {
    "keySignature": "Dm"
  }
}
```

---

## 6. Enterprise GraphQL API Schema

For complex client queries, CeyLyrics exposes a full GraphQL schema:

```graphql
type Song {
  id: ID!
  slug: String!
  titleEn: String!
  titleSi: String
  keySignature: String
  tempoBpm: Int
  artists: [Artist!]!
  lyrics: Lyrics
  chords: ChordSheet
}

type Artist {
  id: ID!
  slug: String!
  nameEn: String!
  nameSi: String
  popularSongsCount: Int!
}

type Lyrics {
  contentSi: String
  contentRoman: String
  contentEn: String
  meaningSummary: String
}

type ChordSheet {
  key: String!
  chordProContent: String!
  suggestedCapo: Int!
}

type Query {
  song(slug: String!): Song
  songs(genre: String, limit: Int = 20): [Song!]!
  search(query: String!): [Song!]!
}
```

---

## 7. Webhooks & Event Subscription Engine

Developers can register webhook endpoints to receive real-time notifications when catalog entities change.

### 7.1 Webhook Signature Security (HMAC-SHA256)
Every webhook delivery includes an `X-CeyLyrics-Signature` header calculated using the secret key:

```python
import hmac
import hashlib

def verify_webhook_signature(payload_bytes, secret, signature_header):
    expected_sig = hmac.new(secret.encode(), payload_bytes, hashlib.sha256).hexdigest()
    return hmac.compare_digest(f"sha256={expected_sig}", signature_header)
```

### 7.2 Webhook Event Payload Example (`song.published.v1`)
```json
{
  "event": "song.published.v1",
  "deliveryId": "dlv_9f8d7c6b5a4e",
  "timestamp": "2026-07-31T12:00:00Z",
  "data": {
    "songId": "sng_01H9A3B4C5D6E7F8G9H0",
    "slug": "api-kawruda",
    "publishedAt": "2026-07-31T12:00:00Z"
  }
}
```

---

## 8. Multi-Language SDK Architecture

CeyLyrics publishes official SDKs for TypeScript/Node.js, Python, Swift, and Kotlin.

### 8.1 TypeScript SDK Usage Example (`@ceylyrics/sdk`)
```typescript
import { CeyLyricsClient } from '@ceylyrics/sdk';

const ceylyrics = new CeyLyricsClient({
  apiKey: process.env.CEYLYRICS_API_KEY,
});

async function main() {
  const song = await ceylyrics.songs.getBySlug('api-kawruda');
  console.log(`Title: ${song.titleEn} (${song.titleSi}) - Key: ${song.keySignature}`);
}
```

---

## 9. OpenAPI 3.1.0 Specification Fragment

```yaml
openapi: 3.1.0
info:
  title: CeyLyrics Platform REST API
  version: 1.4.0
  description: Enterprise Music Knowledge Platform API for Sri Lanka.
servers:
  - url: https://api.ceylyrics.lk/v1
    description: Production API Server
paths:
  /songs/{slug}:
    get:
      summary: Get Song Knowledge Page
      parameters:
        - name: slug
          in: path
          required: true
          schema:
            type: string
      responses:
        '200':
          description: Successful Response
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/SongResponse'
```

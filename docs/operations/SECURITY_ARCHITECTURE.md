# CeyLyrics Enterprise Security Architecture & Compliance Specification

> **Doc ID**: `SEC-CEY-2026-V1`  
> **Author**: Chief Information Security Officer (CISO)  
> **Security Model**: Zero-Trust Network Architecture (ZTNA)  
> **Compliance Standards**: ISO 27001 | SOC 2 Type II | GDPR | OWASP Top 10  
> **Encryption Standards**: TLS 1.3 In-Transit | AES-256-GCM At-Rest | RS256 Asymmetric JWT  

---

## 1. Zero-Trust Security Architecture

CeyLyrics operates under a strict **Zero-Trust Security Posture**: *"Never Trust, Always Verify."* Every request across external boundaries and internal service-to-service communication is authenticated, authorized, and encrypted.

```
                              +---------------------------------------+
                              |         PUBLIC INTERNET CLIENTS       |
                              +-------------------+-------------------+
                                                  |
                                      +-----------v-----------+
                                      | Cloudflare Enterprise |
                                      | - Anycast DDoS Engine |
                                      | - WAF Rules & Bot Mgmt|
                                      | - OWASP Top 10 Shield |
                                      +-----------+-----------+
                                                  |
                                      +-----------v-----------+
                                      |   Kong API Gateway    |
                                      | - RS256 JWT Verifier  |
                                      | - OAuth Scope Check   |
                                      | - Sliding Rate Limit  |
                                      +-----------+-----------+
                                                  |
           +--------------------------------------+--------------------------------------+
           | (Internal Kubernetes Service Mesh with Istio mTLS Enforced)                  |
+----------v----------+                +----------v----------+                +----------v----------+
| Catalog Service     | <──(mTLS 1.3)─> | Lyrics & Chords     | <──(mTLS 1.3)─> | AI Vector & Search  |
| Pod (Go / NestJS)   |                | Service (Go/Rust)   |                | Service (Python/Go) |
+---------------------+                +---------------------+                +---------------------+
```

---

## 2. Authentication & JWT Lifecycle Management

1. **Token Signatures**: Signed using **RS256** asymmetric keys (Private key held in KMS/Vault, Public key exposed via `/.well-known/jwks.json`).
2. **Short-Lived Access Tokens**: Lifetime set to **15 minutes**.
3. **Rotating Refresh Tokens**: Lifetime set to **7 days**, stored in HTTP-Only, Secure, SameSite=Strict cookies with automatic reuse detection revocation.

```json
{
  "header": {
    "alg": "RS256",
    "typ": "JWT",
    "kid": "key_2026_07_v1"
  },
  "payload": {
    "iss": "https://auth.ceylyrics.lk",
    "sub": "usr_01H9A3B4C5D6E7F8G9H0",
    "aud": "https://api.ceylyrics.lk",
    "role": "MODERATOR",
    "scopes": ["read:lyrics", "read:chords", "write:contributions"],
    "exp": 1785500000,
    "iat": 1785499100
  }
}
```

---

## 3. OWASP Top 10 Defensive Implementations

### 3.1 SQL Injection Defenses
- **Primary Prevention**: 100% of database queries execute via **Prisma ORM** using parameterized SQL statements. Raw queries are banned via static analysis (`Semgrep`).
- **Input Sanitization**: Strict input validation using **Zod** schema checkers at the API boundary.

### 3.2 Cross-Site Scripting (XSS) Defenses
- **Contextual Escaping**: React 19 automatic JSX HTML escaping.
- **Rich Text Sanitization**: All community annotations and encyclopedia articles sanitized via **DOMPurify** before rendering.
- **Content Security Policy (CSP Level 3)**:
```http
Content-Security-Policy: default-src 'self'; script-src 'self' 'nonce-rAnd0m123'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; img-src 'self' https://res.cloudinary.com https://images.unsplash.com data:; font-src 'self' https://fonts.gstatic.com; frame-ancestors 'none'; object-src 'none'; base-uri 'self';
```

### 3.3 Cross-Site Request Forgery (CSRF) Defenses
- **SameSite Cookies**: Session cookies set to `SameSite=Strict; Secure; HttpOnly`.
- **Anti-CSRF Tokens**: Double-submit cookie pattern enforced on state-modifying requests (`POST`, `PUT`, `DELETE`).

---

## 4. Encryption & Key Management (KMS & HashiCorp Vault)

```
                       +-------------------------------+
                       |   AWS KMS / HashiCorp Vault   |
                       | (Root Master Key - HSM FIPS)  |
                       +---------------+---------------+
                                       |
                               (Envelope Encryption)
                                       |
                       +---------------v---------------+
                       |  Data Encryption Keys (DEK)   |
                       |  - Database Disk: AES-256-GCM  |
                       |  - S3 Buckets: SSE-KMS        |
                       |  - User Data: Field-Level     |
                       +-------------------------------+
```

* **Field-Level Encryption**: Sensitive user data (OAuth tokens, hashed passwords) encrypted via AES-256-GCM before writing to PostgreSQL.

---

## 5. Secrets Management Architecture

* **Zero Hardcoded Secrets**: All DB credentials, API keys, and private keys dynamically injected at runtime via **AWS Secrets Manager / HashiCorp Vault**.
* **Dynamic Database Credentials**: Database passwords rotate automatically every 30 days.

---

## 6. Immutable Audit Logging (WORM Storage)

All security events (Login attempts, role escalation, data modifications, admin actions) write to an immutable audit log stored in **AWS S3 Object Lock (WORM - Write Once Read Many)**.

```json
{
  "auditId": "aud_9f8d7c6b5a4e",
  "actorId": "usr_admin_kamal",
  "action": "ROLE_ESCALATION",
  "targetUserId": "usr_contributor_nuwan",
  "previousRole": "CONTRIBUTOR",
  "newRole": "MODERATOR",
  "ipHash": "sha256_e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
  "timestamp": "2026-07-31T12:00:00Z"
}
```

---

## 7. Automated Backup & Point-In-Time Recovery (PITR)

* **Continuous WAL Archiving**: PostgreSQL Write-Ahead Logs (WAL) continuously streamed to AWS S3.
* **Point-In-Time Recovery (PITR)**: Enables database restoration to any exact second within the last 35 days.
* **Automated Daily Snapshots**: Encrypted multi-region backup snapshots replicated to secondary AWS Region (`eu-west-1`).

---

## 8. Disaster Recovery (DR) & High Availability

| Metric | Business Target | Technical Implementation |
| :--- | :--- | :--- |
| **Recovery Point Objective (RPO)** | $< 1\text{ Minute}$ | Continuous WAL streaming & multi-region S3 replication. |
| **Recovery Time Objective (RTO)** | $< 5\text{ Minutes}$ | Cloudflare Global Health Checks automatic DNS failover. |

---

## 9. Security Monitoring, SIEM & Intrusion Detection

```
[System & WAF Logs] ──> [AWS GuardDuty / Cloudflare Security Analytics]
                                       │
                                (Threat Detection)
                                       │
                                       ▼
                       [Datadog SIEM Security Operations Center]
                                       │
                        (Critical Severity Escalation)
                                       │
                                       ▼
                             [PagerDuty Security On-Call]
```

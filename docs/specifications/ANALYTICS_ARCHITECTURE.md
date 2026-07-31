# CeyLyrics Enterprise Analytics & Business Intelligence Architecture

> **Doc ID**: `ANALYTICS-CEY-2026-V1`  
> **Author**: Chief Analytics Architect  
> **Data Warehousing Engine**: ClickHouse Distributed Cluster (Columnar DB)  
> **Stream Processing**: Apache Kafka + Vector / Apache Flink  
> **BI Dashboarding**: Apache Superset / Metabase / Grafana  
> **Target Volume**: 500 Million Monthly Analytics Events | Sub-second OLAP Query SLA  

---

## 1. High-Level Analytics Platform Topology

The CeyLyrics Analytics Ecosystem utilizes an asynchronous, non-blocking telemetry ingestion pipeline that buffers client interaction events into Kafka topics before batch-writing into **ClickHouse Columnar Storage** for instant OLAP analysis.

```
[Web Browser / Mobile App] ──> [Analytics Beacon Collector (FastAPI/Go)]
                                                │
                                       (HTTP POST Batches)
                                                │
                                                ▼
                                [Kafka Topic: telemetry.events]
                                                │
                                                ▼
                               [Vector Ingestion / Flink Agent]
                                                │
                                                ▼
                              [ClickHouse Distributed Cluster]
                                (Columnar Storage Engine)
                                                │
         +--------------------------------------+--------------------------------------+
         |                                      |                                      |
+--------v-------+                     +--------v-------+                     +--------v-------+
|  Music Industry|                     | SEO & Search   |                     | AI Telemetry & |
|  Analytics     |                     | Intelligence   |                     | Cost Tracking  |
+--------+-------+                     +--------+-------+                     +--------+-------+
         |                                      |                                      |
         +--------------------------------------+--------------------------------------+
                                                |
                                    +-----------v-----------+
                                    | Metabase / Superset BI|
                                    |   Executive Dashboards|
                                    +-----------------------+
```

---

## 2. ClickHouse OLAP Table Schema Specifications

### 2.1 Raw Interaction Events Table (`telemetry_events`)
```sql
CREATE TABLE default.telemetry_events (
    event_id UUID,
    event_name LowCardinality(String),
    user_id Nullable(UUID),
    session_id String,
    song_id Nullable(UUID),
    artist_id Nullable(UUID),
    device_category LowCardinality(String),
    country_code LowCardinality(String),
    duration_ms UInt32,
    metadata JSON,
    timestamp DateTime64(3, 'UTC') DEFAULT now64(3)
) ENGINE = MergeTree()
PARTITION BY toYYYYMM(timestamp)
ORDER BY (event_name, timestamp, song_id);
```

### 2.2 Search Query Performance Table (`search_analytics`)
```sql
CREATE TABLE default.search_analytics (
    query_text String,
    query_language LowCardinality(String),
    mode LowCardinality(String), -- HYBRID, VECTOR, KEYWORD
    results_count UInt16,
    execution_time_ms UInt16,
    clicked_song_id Nullable(UUID),
    is_zero_result UInt8,
    timestamp DateTime64(3, 'UTC')
) ENGINE = MergeTree()
PARTITION BY toYYYYMM(timestamp)
ORDER BY (is_zero_result, query_text, timestamp);
```

---

## 3. Core Analytics Engine Specifications

### 3.1 Real-Time Search Intelligence Engine
* **Zero-Result Search Alerts**: Automatically surfaces queries with 0 results (e.g. newly released songs requested by users) to content editors in the CMS.
* **Search Conversion Rate (CTR)**: Tracks percentage of queries leading to a song page click:

$$\text{Search CTR} = \frac{\text{Queries with Click}}{\text{Total Queries}} \times 100\%$$

### 3.2 Music Industry & Artist Analytics
* **Lyrical Engagement Index**: Measures scroll depth and active time spent per lyrics page.
* **Musician Loyalty Metric**: Tracks chord transposition frequency, instrument switcher toggles, and PDF downloads.
* **Karaoke Completion Rate**: Tracks percentage of users completing full song synchronized playback.

### 3.3 AI Platform Telemetry & LLM Observability
* **Token Expenditure Tracking**: Monitors input/output token usage per model tier (`claude-3-5-sonnet` vs `gpt-4o` vs local `llama-3`).
* **Semantic Cache Hit Ratio**:
$$\text{Cache Hit Ratio} = \frac{\text{Semantic Cache Hits}}{\text{Total AI Queries}} \times 100\%$$
* **RAG Groundedness Score**: Automated tracking of hallucination metrics via Arize AI.

---

## 4. Conversion Funnels & User Journey Analytics

Tracks user drop-off across key platform conversion milestones:

```
[Anonymous Visitor (100%)] 
         │
         ├──> [Search / Explore Song (78%)]
         │           │
         │           └──> [Toggle Script / Transpose Chords (42%)]
         │                       │
         │                       └──> [Create Account (12%)]
         │                                   │
         │                                   └──> [Submit Community Edit (1.8%)]
```

---

## 5. SEO & Organic Search Intelligence Pipeline

1. **Google Rich Snippet Impression Tracking**: Integrates Google Search Console API with ClickHouse to track impressions for `MusicRecording` schemas.
2. **Core Web Vitals Telemetry**: Captures real-user LCP (Largest Contentful Paint), FID (First Input Delay), and CLS (Cumulative Layout Shift) scores from edge beacons.

---

## 6. Privacy & GDPR Compliance Strategy

- **Anonymization Engine**: Client IP addresses are hashed using `SHA-256(IP + Daily Dynamic Salt)` before storage.
- **Zero PII in Analytics**: No raw email addresses or real names stored in ClickHouse columnar storage.

# CeyLyrics Enterprise CMS Architecture & Operations Specification

> **Doc ID**: `CMS-CEY-2026-V1`  
> **Author**: Chief Content Operations Architect  
> **Inspirations**: Contentful | Sanity.io | Notion | Strapi | WordPress VIP  
> **Target Scale**: 100,000+ Verified Songs | 1,500+ Active Contributors | 5,000+ Daily Community Edits | Sub-second Workflow Transitions  

---

## 1. Editorial Workflow State Machine

The CeyLyrics Enterprise CMS governs every content node (`Song`, `Lyrics`, `ChordSheet`, `Artist`, `Article`) through an immutable 6-stage workflow state machine.

```
                          +-------------------------+
                          |      DRAFT STAGE        |
                          |  (Created by Author)    |
                          +------------+------------+
                                       |
                                       v
                          +-------------------------+
                          |   AUTOMATED AI PRE-CHECK|
                          | (Duplicate & Profanity) |
                          +------------+------------+
                                       |
                                       v
                          +-------------------------+
                          |     IN REVIEW QUEUE     |
                          | (Assigned to Moderator) |
                          +-----+-------------+-----+
                                |             |
                      +---------+             +---------+
                      | Rejected                        | Approved
                      v                                 v
          +-----------------------+         +-----------------------+
          |    NEEDS REVISION     |         |   SCHEDULED STAGE     |
          | (Feedback to Author)  |         | (Cron Queue Target)   |
          +-----------------------+         +-----------+-----------+
                                                        |
                                                        v
                                            +-----------------------+
                                            |    PUBLISHED STAGE    |
                                            | (Live on CDN & Edge)  |
                                            +-----------------------+
```

### State Machine Transition Rules

| Initial State | Target State | Triggering Action | Required Role | Automated Edge Effects |
| :--- | :--- | :--- | :--- | :--- |
| `NEW` | `DRAFT` | Save Draft | Contributor / Editor | Creates initial `song_revisions` record (v1). |
| `DRAFT` | `IN_REVIEW` | Submit for Approval | Contributor | Enqueues entry into `moderation_queue`. Runs AI duplicate check. |
| `IN_REVIEW` | `NEEDS_REVISION` | Request Edit | Moderator / Editor | Sends push/email notification with moderator feedback. |
| `IN_REVIEW` | `SCHEDULED` | Approve & Schedule | Editor / Admin | Sets `publish_at` timestamp in BullMQ scheduler. |
| `SCHEDULED` | `PUBLISHED` | Cron Execution | System Automator | Emits `song.published.v1` Kafka event. Purges Cloudflare CDN cache. |
| `PUBLISHED` | `ARCHIVED` | Soft Delete / Deprecate| Admin / Superadmin | Sets `deleted_at` timestamp. Removes from Meilisearch index. |

---

## 2. Fine-Grained Role-Based Access Control (RBAC) Matrix

The CMS enforces granular authorization policies using **Open Policy Agent (OPA)** rules across six distinct administrative roles.

```
Superadmin ──> Admin ──> Editor ──> Moderator ──> Contributor ──> User
```

| Feature / Permission | User | Contributor | Moderator | Editor | Admin | Superadmin |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **View Catalog & Public Songs** | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| **Submit Lyric/Chord Edits** | ❌ | ✅ | ✅ | ✅ | ✅ | ✅ |
| **Approve Community Submissions** | ❌ | ❌ | ✅ | ✅ | ✅ | ✅ |
| **Publish / Unpublish Songs** | ❌ | ❌ | ❌ | ✅ | ✅ | ✅ |
| **Bulk CSV Import / Export** | ❌ | ❌ | ❌ | ❌ | ✅ | ✅ |
| **Manage AI Embeddings & Queue** | ❌ | ❌ | ❌ | ❌ | ✅ | ✅ |
| **Role Assignment & Audit Logs**| ❌ | ❌ | ❌ | ❌ | ❌ | ✅ |

---

## 3. Enterprise Digital Asset Manager (DAM) & Media Pipeline

All media assets uploaded via the CMS (Album covers, artist portraits, scanned sheet music PDFs, audio stems) are processed through an automated media pipeline.

```
[CMS File Upload] ──> [AWS S3 / Cloudflare R2 Temp Bucket]
                                  │
                                  ▼
                    [AWS Lambda Media Transcoder]
  ├── Image Processing: Converts PNG/JPG to WebP & AVIF format (80%, 400px, 800px)
  ├── Blurhash Generator: Generates 32-character Blurhash placeholder string
  ├── Audio Processing: Converts MP3/WAV to HLS Adaptive Bitrate Stream (.m3u8)
  └── AI Metadata Extractor: Generates auto-alt text using Vision Transformer
                                  │
                                  ▼
[Cloudinary / AWS S3 Production Storage] ──> [Cloudflare CDN Fast Delivery]
```

---

## 4. Revision Control & Snapshot Rollback Engine

Every content node modification automatically creates a versioned, immutable JSON snapshot in `song_revisions`, `lyrics_revisions`, or `chord_sheet_revisions`.

```json
{
  "revisionId": "rev_01H9A3B4C5D6E7F8G9H0",
  "entityType": "Song",
  "entityId": "sng_nim_him_sewwa",
  "version": 4,
  "changedByUserId": "usr_editor_kamal",
  "timestamp": "2026-07-31T12:00:00Z",
  "changeReason": "Corrected line 3 Sinhala spelling and updated key to Em",
  "diff": {
    "keySignature": { "old": "E", "new": "Em" },
    "lyricsContentSi": {
      "line3": { "old": "සරාගි මහද", "new": "සරාගී මහද" }
    }
  }
}
```

### Visual Side-by-Side Diff Component Design
The CMS provides editors with a Git-style visual side-by-side diff comparison tool:
- **Green Highlights**: Added Sinhala lines or chord markers.
- **Red Highlights**: Deleted or superseded content.
- **One-Click Rollback**: Reverts entity state to any historical revision with single-click confirmation.

---

## 5. AI Editorial Assistant Suite

Built directly into the CMS editor interface to empower non-technical content managers:

1. **Auto-Transliteration Engine**: Converts Sinhala Unicode text (`නිම් හිම් සෙවූ`) into standard Romanized Singlish (`Nim him sewwa`) instantaneously.
2. **AI Multilingual Translation**: Generates draft English and Tamil line-by-line translations using context-aware musical LLM prompts.
3. **Automated Metadata & Key Extractor**: Analyzes song audio samples or sheet music to auto-detect musical Key (`Em`), Tempo (`72 BPM`), and Time Signature (`4/4`).
4. **Duplicate & Copyright Detector**: Computes vector similarity against the catalog to block accidental duplicate entries prior to approval.

---

## 6. Bulk Upload & Data Ingestion Engine

The CMS includes an enterprise bulk ingestion engine capable of processing batch catalog imports up to 10,000 songs per batch.

```
[CSV / JSON / LRC Data File] ──> [Validation & Zod Schema Parser]
                                              │
                                              ▼
                                 [Batch Queue Processor]
                                              │
                    +-------------------------+-------------------------+
                    |                                                   |
        +-----------v-----------+                           +-----------v-----------+
        |  PostgreSQL Bulk Ops  |                           | Meilisearch Sync Job  |
        |  (COPY / UNNEST Query)|                           | (Index Refresh Queue) |
        +-----------------------+                           +-----------------------+
```

### Bulk Import File Format Specs (`songs_import.csv`)
```csv
title_en,title_si,artist_slug,composer_slug,lyricist_slug,genre,key,bpm,release_year,lyrics_si,chordpro_content
"Nim Him Sewwa","නිම් හිම් සෙවූ","pandith-w-d-amaradeva","pandith-w-d-amaradeva","mahagama-sekara","Sarala Gee","Em",72,1978,"නිම් හිම් සෙවූ මා...","[Em]නිම් හිම් සෙවූ..."
```

---

## 7. Automated SEO & Structured Schema Manager

Every CMS update automatically generates and validates search engine microdata:

1. **Schema.org JSON-LD Generator**: Automatically populates `MusicRecording`, `MusicGroup`, `Person`, `FAQPage`, and `BreadcrumbList`.
2. **OpenGraph & Twitter Card Preview**: Interactive real-time social media card preview renderer inside the CMS editor.
3. **Dynamic XML Sitemap Updater**: Pushes newly published song URLs into `/sitemaps/songs-latest.xml` and submits ping requests to Google Search Console API.

---

## 8. Real-Time Editorial Analytics Dashboard

The CMS provides content managers with real-time performance insights powered by ClickHouse analytics:
* **Catalog Health Indicator**: Percentage of songs with verified chords (target: $> 85\%$), verified lyrics ($> 98\%$), and time-synced karaoke ($> 60\%$).
* **Trending Search Queries**: Unmatched search terms enabling editors to prioritize missing catalog songs.
* **Contributor Leaderboard**: Weekly rankings of top community annotators and chord submission authors.

---

## 9. Notification & Webhook Engine

```
[CMS Event Trigger] ──> [Notification Service Engine]
                                   │
         +-------------------------+-------------------------+
         |                         |                         |
+--------v--------+       +--------v--------+       +--------v--------+
| In-App Alert    |       | Slack / Discord |       | Customer Email  |
| (Web Notification)|     | Webhook Channel |       | (SendGrid/SES)  |
+-----------------+       +-----------------+       +-----------------+
```

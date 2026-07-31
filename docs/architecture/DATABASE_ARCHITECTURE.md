# CeyLyrics Enterprise Database Architecture & Schema Specification

> **Doc ID**: `DB-CEY-2026-V1`  
> **Author**: Principal Database Architect  
> **Target Engine**: PostgreSQL 16+ with `pgvector` & `pgcrypto` Extensions  
> **Target Scale**: 100 Million Rows | Sub-10ms P99 Read Latency | Prisma & Meilisearch CDC Native  

---

## 1. Enterprise Entity-Relationship Diagram (ERD)

```mermaid
erDiagram
    users ||--o{ annotations : "creates"
    users ||--o{ comments : "posts"
    users ||--o{ song_ratings : "rates"
    users ||--o{ user_favorites : "bookmarks"
    users ||--o{ collections : "owns"
    users ||--o{ contributions : "submits"
    users ||--o{ moderation_queue : "moderates"

    artists ||--o{ song_artists : "performs"
    artists ||--o{ song_composers : "composes"
    artists ||--o{ song_lyricists : "writes"
    artists ||--o{ albums : "releases"

    songs ||--o{ song_artists : "has_vocalist"
    songs ||--o{ song_composers : "has_composer"
    songs ||--o{ song_lyricists : "has_lyricist"
    songs ||--|| lyrics : "contains"
    songs ||--o{ chord_sheets : "has_chords"
    songs ||--o{ song_genres : "categorized_as"
    songs ||--o{ song_tags : "tagged_with"
    songs ||--o{ annotations : "annotated_by"
    songs ||--o{ comments : "commented_on"
    songs ||--o{ song_ratings : "rated_by"
    songs ||--o{ song_revisions : "tracks_history"
    songs ||--|| song_vectors : "has_embedding"
    songs ||--o{ song_views_daily : "aggregates_views"

    lyrics ||--o{ lyrics_revisions : "tracks_history"
    chord_sheets ||--o{ chord_sheet_revisions : "tracks_history"
    contributions ||--|| moderation_queue : "triggers"
    collections ||--o{ collection_songs : "includes"
```

---

## 2. Table Specifications & Data Modeling

### 2.1 Core Relational Tables & Primary Keys

| Table Name | Primary Key | Description | Sharding Key | Soft Delete Support |
| :--- | :--- | :--- | :--- | :---: |
| `users` | `id (UUID v4)` | User accounts, roles, reputation points, OAuth IDs. | `id` | Yes (`deleted_at`) |
| `artists` | `id (UUID v4)` | Vocalists, Composers, Lyricists knowledge nodes. | `id` | Yes (`deleted_at`) |
| `songs` | `id (UUID v4)` | Master song knowledge entity. | `id` | Yes (`deleted_at`) |
| `song_artists` | `(song_id, artist_id)` | Junction table mapping vocalists to songs. | `song_id` | No |
| `song_composers`| `(song_id, artist_id)` | Junction table mapping composers to songs. | `song_id` | No |
| `song_lyricists`| `(song_id, artist_id)` | Junction table mapping lyricists to songs. | `song_id` | No |
| `lyrics` | `id (UUID v4)` | Multilingual lyrics (Sinhala, Romanized, English). | `song_id` | No |
| `chord_sheets` | `id (UUID v4)` | Transposable ChordPro tabs and capo settings. | `song_id` | No |
| `song_vectors` | `song_id (UUID v4)` | High-dimensional `vector(1536)` AI embeddings. | `song_id` | No |
| `song_views_daily`| `(song_id, date)` | Partitioned daily pageview aggregation table. | `date` | No |

---

## 3. High-Performance Indexing Strategy

To guarantee sub-10ms SLA across 100M+ records, CeyLyrics employs a multi-index strategy combining B-Tree, GIN (Generalized Inverted Index for Full-Text Search), and HNSW (Hierarchical Navigable Small World) vector indexing.

```sql
-- 1. B-Tree Indexes for Fast Slug & ID Lookups
CREATE UNIQUE INDEX idx_songs_slug ON songs(slug) WHERE deleted_at IS NULL;
CREATE INDEX idx_songs_key_signature ON songs(key_signature);
CREATE INDEX idx_songs_views_count ON songs(views_count DESC);
CREATE INDEX idx_songs_average_rating ON songs(average_rating DESC);

-- 2. GIN Indexes for Multilingual Full-Text Search (PostgreSQL)
CREATE INDEX idx_songs_title_en_gin ON songs USING gin(to_tsvector('english', title_en));
CREATE INDEX idx_songs_title_si_gin ON songs USING gin(to_tsvector('simple', title_si));
CREATE INDEX idx_lyrics_content_si_gin ON lyrics USING gin(to_tsvector('simple', content_si));
CREATE INDEX idx_lyrics_content_roman_gin ON lyrics USING gin(to_tsvector('english', content_roman));

-- 3. HNSW Index for AI Vector Search (pgvector 1536-Dimension Cosine Distance)
CREATE INDEX idx_song_vectors_embedding_hnsw 
ON song_vectors 
USING hnsw (embedding vector_cosine_ops)
WITH (m = 16, ef_construction = 64);
```

---

## 4. Foreign Keys, Cascade Constraints & Integrity

 Referential integrity is enforced at the database level with strict ON DELETE behavioral rules:

1. `ON DELETE CASCADE`: Used on dependency entities such as `song_artists`, `song_composers`, `song_lyricists`, `lyrics`, `chord_sheets`, `song_vectors`, `annotations`, and `comments` when the parent `song` is hard-deleted.
2. `ON DELETE SET NULL`: Used on non-critical relations like `songs.album_id` and `audit_logs.user_id` to preserve operational history even if a record is deleted.

---

## 5. Audit Tables, Soft Delete & Version Control

To guarantee enterprise compliance and historical rollback capabilities, CeyLyrics implements versioned snapshot auditing for critical content.

```sql
-- Trigger Function for Automatic Version History on Song Update
CREATE OR REPLACE FUNCTION fn_audit_song_revision()
RETURNS TRIGGER AS $$
BEGIN
    IF (OLD.title_en IS DISTINCT FROM NEW.title_en OR 
        OLD.title_si IS DISTINCT FROM NEW.title_si OR 
        OLD.key_signature IS DISTINCT FROM NEW.key_signature) THEN
        
        INSERT INTO song_revisions (
            id, song_id, version, changed_by_user_id, snapshot_json, created_at
        ) VALUES (
            gen_random_uuid(),
            NEW.id,
            (SELECT COALESCE(MAX(version), 0) + 1 FROM song_revisions WHERE song_id = NEW.id),
            COALESCE(current_setting('app.current_user_id', true)::uuid, '00000000-0000-0000-0000-000000000000'::uuid),
            row_to_json(NEW)::jsonb,
            NOW()
        );
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_song_revision
BEFORE UPDATE ON songs
FOR EACH ROW
EXECUTE FUNCTION fn_audit_song_revision();
```

---

## 6. Multilingual Text Architecture

CeyLyrics handles four distinct scripts and languages per song:

```
                  +-----------------------------------+
                  |        Song Entity (Master)       |
                  +-----------------+-----------------+
                                    |
     +-----------------+------------+------------+-----------------+
     |                 |                         |                 |
+----v-----+     +-----v----+              +-----v----+      +-----v----+
| Sinhala  |     | Romanized|              | English  |      | Tamil    |
| Unicode  |     | Singlish |              | Translate|      | Unicode  |
| (content_si)   | (content_roman)         | (content_en)    | (content_ta)
+----------+     +----------+              +----------+      +----------+
```

### Database Encoding & Collation Requirements
* **Database Encoding**: `UTF-8`
* **Collation**: `si_LK.UTF-8` for Sinhala alphabetical sorting rules.
* **Storage Standard**: NFC (Normalization Form C) enforced via application middleware prior to SQL insertion.

---

## 7. High-Volume Analytics Table Partitioning

To support millions of daily pageview logs without degrading primary query performance, `song_views_daily` is partitioned by range (`MONTH`).

```sql
-- Partition Master Table
CREATE TABLE song_views_daily (
    song_id UUID NOT NULL,
    date DATE NOT NULL,
    views_count INT DEFAULT 0,
    PRIMARY KEY (song_id, date)
) PARTITION BY RANGE (date);

-- Monthly Partitions
CREATE TABLE song_views_daily_2026_07 
PARTITION OF song_views_daily 
FOR VALUES FROM ('2026-07-01') TO ('2026-08-01');

CREATE TABLE song_views_daily_2026_08 
PARTITION OF song_views_daily 
FOR VALUES FROM ('2026-08-01') TO ('2026-09-01');
```

---

## 8. Change Data Capture (CDC) Trigger for Meilisearch / Elasticsearch

When a song or lyrics entry is created or updated, PostgreSQL triggers a CDC notification payload caught by Kafka Debezium to instantly sync Meilisearch search indices.

```sql
CREATE OR REPLACE FUNCTION fn_notify_search_cdc()
RETURNS TRIGGER AS $$
DECLARE
    payload JSONB;
BEGIN
    payload = json_build_object(
        'table', TG_TABLE_NAME,
        'action', TG_OP,
        'id', NEW.id,
        'timestamp', NOW()
    );
    PERFORM pg_notify('search_cdc_channel', payload::text);
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_songs_cdc
AFTER INSERT OR UPDATE ON songs
FOR EACH ROW
EXECUTE FUNCTION fn_notify_search_cdc();
```

# CeyLyrics Music Knowledge Graph Architecture Specification

> **Doc ID**: `GRAPH-CEY-2026-V1`  
> **Author**: Chief Graph Database Architect  
> **Target Graph Engine**: Neo4j 5.x Enterprise Cluster (Cypher Query Language)  
> **Target Scale**: 100,000+ Songs | 15,000+ Creators | 500,000+ Entity Relationships  
> **GNN Integration**: Node2Vec / GraphSAGE Embeddings for Deep Music Recommendations  

---

## 1. Graph Schema & Visual Architecture

The CeyLyrics Knowledge Graph models the rich cultural, historical, and musical relationships across Sri Lankan music history.

```
(Artist:Amaradeva) ──[:COMPOSED]──> (Song:NimHimSewwa) <──[:WRITTEN_BY]── (Lyricist:MahagamaSekara)
       │                                   │                                    │
  [:INFLUENCED]                       [:HAS_GENRE]                      [:LITERARY_MOVEMENT]
       ▼                                   ▼                                    ▼
(Artist:KasunKalhara)               (Genre:SaralaGee)                   (Movement:ColomboPoets)
       │                                   │
  [:PERFORMS_AT]                     [:USES_INSTRUMENT]
       ▼                                   ▼
(Event:RadicalPremayaLive)          (Instrument:GetaBeraya)
       │
  [:HELD_AT]
       ▼
(Festival:AugustArtFest)
```

---

## 2. Node Schema & Property Definitions

### 2.1 Node Definitions Matrix

| Node Label | Key Properties | Primary Unique Constraint | Description |
| :--- | :--- | :--- | :--- |
| `:Song` | `id, slug, titleEn, titleSi, key, bpm, releaseYear` | `s.slug IS UNIQUE` | Canonical song knowledge node. |
| `:Artist` | `id, slug, nameEn, nameSi, primaryRole, listeners` | `a.slug IS UNIQUE` | Vocalist, performer, or musical master node. |
| `:Composer` | `id, slug, nameEn, nameSi, musicalSchool` | `c.slug IS UNIQUE` | Music composer node. |
| `:Lyricist` | `id, slug, nameEn, nameSi, writingStyle` | `l.slug IS UNIQUE` | Songwriter / poet node. |
| `:Album` | `id, slug, titleEn, titleSi, releaseYear` | `al.slug IS UNIQUE` | Audio album collection node. |
| `:Genre` | `id, slug, nameEn, nameSi, historicalEra` | `g.slug IS UNIQUE` | Musical genre classification node. |
| `:Instrument` | `id, slug, nameEn, nameSi, acousticFamily` | `i.slug IS UNIQUE` | Acoustic / traditional instrument node. |
| `:Award` | `id, titleEn, titleSi, year, category` | `aw.id IS UNIQUE` | Honor or award entity node. |
| `:Festival` | `id, nameEn, location, month` | `f.id IS UNIQUE` | Cultural or music festival node. |
| `:Event` | `id, titleEn, eventDate, venue` | `e.id IS UNIQUE` | Concert or live performance node. |

---

## 3. Relationship (Edge) Definitions Matrix

| Relationship Type | Source Node $\rightarrow$ Target Node | Properties | Business Purpose |
| :--- | :--- | :--- | :--- |
| `:PERFORMED_BY` | `(:Song) -> (:Artist)` | `role: "PRIMARY" \| "FEATURED"` | Connects vocalists to songs. |
| `:COMPOSED_BY` | `(:Song) -> (:Composer)` | `scale: "Raag Yaman"` | Connects composers to songs. |
| `:WRITTEN_BY` | `(:Song) -> (:Lyricist)` | `meter: "Gi Meter"` | Connects poets/lyricists to songs. |
| `:BELONGS_TO_ALBUM`| `(:Song) -> (:Album)` | `trackNumber: 3` | Maps track order within albums. |
| `:HAS_GENRE` | `(:Song) -> (:Genre)` | `isPrimary: true` | Genre taxonomy classification. |
| `:USES_INSTRUMENT` | `(:Song) -> (:Instrument)` | `prominence: "SOLO"` | Identifies core instrumentation. |
| `:WON_AWARD` | `(:Song) -> (:Award)` | `year: 1979` | Recognizes song honors. |
| `:INFLUENCED_BY` | `(:Artist) -> (:Artist)` | `eraDifferenceYears: 30` | Models musical lineage. |
| `:COLLABORATED_WITH`| `(:Artist) -> (:Artist)` | `collaborationCount: 14` | Discovers creator networks. |
| `:PERFORMS_AT` | `(:Artist) -> (:Event)` | `isHeadliner: true` | Tracks live concert appearances. |
| `:HELD_AT` | `(:Event) -> (:Festival)` | `editionYear: 2026` | Links concerts to cultural festivals. |

---

## 4. Cypher DDL Statements (Constraints & Indexes)

```cypher
// 1. Unique Node Constraints
CREATE CONSTRAINT cstr_song_slug IF NOT EXISTS FOR (s:Song) REQUIRE s.slug IS UNIQUE;
CREATE CONSTRAINT cstr_artist_slug IF NOT EXISTS FOR (a:Artist) REQUIRE a.slug IS UNIQUE;
CREATE CONSTRAINT cstr_genre_slug IF NOT EXISTS FOR (g:Genre) REQUIRE g.slug IS UNIQUE;

// 2. High-Performance Lookup Indexes
CREATE INDEX idx_song_key_bpm IF NOT EXISTS FOR (s:Song) ON (s.key, s.bpm);
CREATE INDEX idx_song_release_year IF NOT EXISTS FOR (s:Song) ON (s.releaseYear);
CREATE INDEX idx_artist_listeners IF NOT EXISTS FOR (a:Artist) ON (a.listeners DESC);
```

---

## 5. Sample Enterprise Cypher Queries

### 5.1 Discovering Collaborative Creator Networks
Find all songs where **Pandith W. D. Amaradeva** composed music for lyrics written by **Mahagama Sekara**:

```cypher
MATCH (a:Artist {slug: "pandith-w-d-amaradeva"})<-[:COMPOSED_BY]-(s:Song)-[:WRITTEN_BY]->(l:Lyricist {slug: "mahagama-sekara"})
RETURN s.titleEn AS TitleEn, s.titleSi AS TitleSi, s.releaseYear AS Year
ORDER BY s.releaseYear ASC;
```

### 5.2 Influential Musical Lineage Path Finding
Discover shortest musical lineage connection paths between classic masters and modern crossover artists:

```cypher
MATCH path = shortestPath(
  (master:Artist {slug: "pandith-w-d-amaradeva"})-[:INFLUENCED_BY|COLLABORATED_WITH*..5]-(modern:Artist {slug: "kasun-kalhara"})
)
RETURN path;
```

---

## 6. Graph Embeddings & Recommendation Pipeline (GraphSAGE)

CeyLyrics extracts 128-dimension graph embeddings ($\vec{e}_{\text{graph}}$) using **GraphSAGE** node representation learning:

$$\vec{h}_v^{(k)} = \sigma \left( \mathbf{W}^{(k)} \cdot \text{AGGREGATE}_k \left( \{ \vec{h}_u^{(k-1)}, \forall u \in \mathcal{N}(v) \} \right) \right)$$

These graph embeddings feed directly into our hybrid vector RAG recommendation engine to suggest musically and contextually related compositions.

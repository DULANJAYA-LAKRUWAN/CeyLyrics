# CeyLyrics Enterprise Search Architecture Specification

> **Doc ID**: `SEARCH-CEY-2026-V1`  
> **Author**: Chief Search Infrastructure Architect (Spotify + Google Search Benchmark)  
> **Target Latency**: Sub-10ms Autocomplete | Sub-30ms Full Hybrid Search | 99.8% Recall @ 10  
> **Supported Languages**: Sinhala Unicode | Romanized Singlish | English | Tamil Unicode  

---

## 1. High-Level Search Engine Topology

CeyLyrics utilizes a **Multi-Tier Hybrid Search Engine** combining high-speed sparse keyword retrieval (Meilisearch / Elasticsearch cluster) with dense vector neural search (Qdrant HNSW Cluster) merged via **Reciprocal Rank Fusion (RRF)**.

```
[User Query Input: "nim hm sewa"] ──> [Voice / Audio ASR (Optional)]
                                                 │
                                                 ▼
[Query Understanding & Transliteration Gateway]
  ├── NFC Normalization
  ├── Script Detector (Sinhala Unicode vs Singlish vs English vs Tamil)
  ├── Phonetic Normalizer (Double Metaphone / Sinhala Soundex)
  └── Synonym Expansion ("අමරදේව" <-> "Amaradeva")
                                                 │
                   +-----------------------------+-----------------------------+
                   |                                                           |
       +-----------v-----------+                                   +-----------v-----------+
       | Sparse Keyword Search |                                   | Dense Neural Vector   |
       | (Meilisearch Cluster) |                                   | (Qdrant HNSW 1536D)   |
       | - Sub-8ms Autocomplete|                                   | - Semantic Intent     |
       | - Typo Tolerance (d=2)|                                   | - Cosine Distance     |
       +-----------+-----------+                                   +-----------+-----------+
                   |                                                           |
                   +-----------------------------+-----------------------------+
                                                 |
                                     +-----------v-----------+
                                     | Reciprocal Rank Fusion|
                                     |    (RRF Merger)       |
                                     +-----------+-----------+
                                                 | Top 50 Candidates
                                     +-----------v-----------+
                                     | Cohere Re-Rank Engine |
                                     |  (Cross-Encoder LTR)  |
                                     +-----------+-----------+
                                                 | Top 10 Ranked Results
                                     +-----------v-----------+
                                     |  Client Autocomplete  |
                                     +-----------------------+
```

---

## 2. Multilingual Tokenization & Text Analyzers

### 2.1 Sinhala Unicode Analyzer Specification
Custom Elasticsearch / Lucene analyzer pipeline handling Sinhala agglutination and vowel signs (*Pili*):

```json
{
  "settings": {
    "analysis": {
      "analyzer": {
        "sinhala_analyzer": {
          "type": "custom",
          "tokenizer": "icu_tokenizer",
          "filter": [
            "icu_normalizer",
            "sinhala_vowel_strip",
            "lowercase",
            "sinhala_stemmer"
          ]
        }
      }
    }
  }
}
```

### 2.2 Romanized Singlish Transliteration Engine
Maps Singlish input (`nim him sewwa`) into canonical Sinhala Unicode (`නිම් හිම් සෙවූ`) using a trie-based phonetic dictionary prior to query execution.

---

## 3. Phonetic Search & Double Metaphone Engine

Handles pronunciation variations (e.g. `Amaradeva` vs `Amaradewa`, `Sekara` vs `Shekara`):

```
Query: "Shekara" ──> [Phonetic Encoder] ──> Hash Key: "SKR" ──> Matches: "Mahagama Sekara" (SKR)
```

---

## 4. Synonym Dictionary & Entity Mapping Engine

```json
{
  "synonyms": [
    ["අමරදේව", "Amaradeva", "Pandith Amaradeva", "W.D. Amaradeva"],
    ["සේකර", "Sekara", "Mahagama Sekara"],
    ["වික්ටර්", "Victor", "Victor Ratnayake", "SA Concert"],
    ["කසුන්", "Kasun", "Kasun Kalhara"]
  ]
}
```

---

## 5. Two-Stage Learning-to-Rank (LTR) Scoring Architecture

Matches are scored using a two-stage pipeline:

### Stage 1: Sparse + Dense Relevance Score ($S_{\text{stage1}}$)
$$S_{\text{stage1}} = \alpha \cdot \text{BM25}(\text{Query}, \text{Doc}) + \beta \cdot \cos(\vec{v}_{\text{query}}, \vec{v}_{\text{doc}})$$

Where $\alpha = 0.4$, $\beta = 0.6$.

### Stage 2: Cross-Encoder Learning-to-Rank Signals ($S_{\text{final}}$)
$$S_{\text{final}} = S_{\text{stage1}} + w_{\text{pop}} \cdot \log(\text{views}) + w_{\text{rate}} \cdot \text{rating} + w_{\text{exact}} \cdot I(\text{exact\_match})$$

---

## 6. Autocomplete & Instant Search Engine

* **Latency SLA**: Sub-10ms response time on keypress.
* **Tokenization**: Prefix-N-Gram tokenization (`min_gram: 1, max_gram: 15`).
* **Entity Categorization**: Groups instant results into **Songs**, **Artists**, **Chords**, and **Encyclopedia Articles**.

```
[User Types: "kas"]
  ├── ARTISTS : Kasun Kalhara (Verified Master)
  ├── SONGS   : Kasun Kalhara Ballads Collection
  └── CHORDS  : Kasun Kalhara Guitar Tabs (Am Key)
```

---

## 7. Real-Time Trending Search Topics Engine

Powered by **Redis Sorted Sets (ZSET)** using time-decayed rolling counters:

$$Score = \text{SearchCount} \times e^{-\lambda \Delta t}$$

```
1. "Nim Him Sewwa Chords"    (Trending 🔥 14,250 queries/hr)
2. "Api Kawruda Lyrics"       (Trending 🔥 11,800 queries/hr)
3. "Victor Ratnayake SA"      (Trending 🔥 8,400 queries/hr)
```

---

## 8. Voice Search & Audio Intent Parser

```
[Microphone Audio Stream (16kHz)] ──> [Whisper-Sinhala-FineTuned]
                                                  │
                                          (Decoded Text)
                                                  │
                                                  ▼
[Intent Parser] ──> Query: "Victor Ratnayake Dm key songs" ──> [Executes Filtered Hybrid Search]
```

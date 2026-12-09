# CeyLyrics AI Platform Architecture & Machine Learning Specification

> **Doc ID**: `AI-CEY-2026-V1`  
> **Author**: AI Engineering Lead  
> **Target Scale**: 50M+ Monthly AI Vector Queries | Sub-100ms End-to-End Latency | Hybrid RAG Engine | 99.2% Relevance Precision  
> **Ecosystem Integration**: CeyLyrics Web | CeyLyrics Mobile | Voice Search Gateway | Enterprise CMS Moderation  

---

## 1. High-Level AI Platform Topology

The CeyLyrics AI Platform is an enterprise-grade, event-driven machine learning ecosystem structured around a decoupled **Model Router Gateway**, **Hybrid Retrieval Engine**, **Vector Knowledge Database**, and **LLM RAG Synthesizer**.

```
                                     +-------------------------------+
                                     |    Client Voice / Web App     |
                                     +---------------+---------------+
                                                     |
                                     +---------------+---------------+
                                     |  Voice / Intent Gateway (ASR) |
                                     +---------------+---------------+
                                                     |
                                     +---------------+---------------+
                                     |   AI Model Router Gateway     |
                                     |  - Rate Limiter & Token Ctr   |
                                     |  - Semantic Cache (Redis/GPT) |
                                     +-------+---------------+-------+
                                             |               |
                    +------------------------+               +------------------------+
                    | Cache Miss                                                      | Cache Miss
        +-----------v-----------+                                         +-----------v-----------+
        |  Dense Embedding Engine|                                         |  Sparse Keyword Search|
        | (Cohere / Voyage AI)  |                                         | (Meilisearch / ES)    |
        +-----------+-----------+                                         +-----------+-----------+
                    |                                                                 |
        +-----------v-----------+                                                     |
        | Qdrant Vector Cluster |                                                     |
        | (HNSW 1536D Index)    |                                                     |
        +-----------+-----------+                                                     |
                    |                                                                 |
                    +------------------------+---------------+------------------------+
                                             |
                                 +-----------v-----------+
                                 | Reciprocal Rank Fusion|
                                 |  (RRF Hybrid Scoring) |
                                 +-----------+-----------+
                                             | Top K Results
                                 +-----------v-----------+
                                 | Cohere Rerank Engine  |
                                 | (Cross-Encoder Rank)  |
                                 +-----------+-----------+
                                             | Top 5 Candidates
                                 +-----------v-----------+
                                 | LLM RAG Synthesizer   |
                                 | (Claude 3.5 / GPT-4o) |
                                 +-----------+-----------+
                                             |
                                 +-----------v-----------+
                                 | Formatted AI Response |
                                 +-----------------------+
```

---

## 2. Hybrid Search Engine & Reciprocal Rank Fusion (RRF)

To achieve unmatched accuracy across Sinhala Unicode, Romanized Singlish, English, and Tamil, CeyLyrics combines **Dense Vector ANN Search** with **Sparse Keyword Search** using **Reciprocal Rank Fusion (RRF)**.

$$\text{RRF Score}(d \in D) = \sum_{m \in M} \frac{1}{k + r_m(d)}$$

Where:
* $M$: Set of retrieval systems (Dense Qdrant Vector Search + Sparse Meilisearch Keyword Search).
* $r_m(d)$: Rank of document $d$ in retrieval system $m$.
* $k$: Smoothing constant (Default: $k = 60$).

```python
# Hybrid Search Reciprocal Rank Fusion Implementation
def reciprocal_rank_fusion(dense_results, sparse_results, k=60):
    rrf_scores = {}
    
    # Process Dense Vector Ranks
    for rank, item in enumerate(dense_results):
        doc_id = item['id']
        rrf_scores[doc_id] = rrf_scores.get(doc_id, 0) + (1.0 / (k + rank + 1))
        
    # Process Sparse Keyword Ranks
    for rank, item in enumerate(sparse_results):
        doc_id = item['id']
        rrf_scores[doc_id] = rrf_scores.get(doc_id, 0) + (1.0 / (k + rank + 1))
        
    # Sort Documents by Final RRF Score
    ranked_docs = sorted(rrf_scores.items(), key=lambda x: x[1], reverse=True)
    return ranked_docs
```

---

## 3. Two-Stage Learning-to-Rank (LTR) & Re-Ranking

1. **Stage 1 (Fast Retrieval)**: Hybrid Dense + Sparse Search retrieves top 50 candidate songs ($< 25\text{ms}$).
2. **Stage 2 (Precision Re-ranking)**: Cross-Encoder model (`cohere-rerank-v3` or fine-tuned `bge-reranker-large`) scores query-document pairs considering user context, musical key, tempo preference, and exact Sinhala script nuances ($< 15\text{ms}$).

---

## 4. Multi-Script Vector Embedding Pipeline

CeyLyrics uses a dual-embedding strategy optimized for multilingual Sri Lankan text:
* **Primary Text Embeddings**: `text-embedding-3-large` / `cohere-embed-multilingual-v3.0` (1536 dimensions).
* **Cross-Lingual Alignment**: Fine-tuned on parallel corpora of Sinhala Unicode $\leftrightarrow$ Romanized Singlish lyrics pairs.

```
[Input: "නිම් හිම් සෙවූ මා"] ──> [NFC Normalizer] ──> [Multilingual Tokenizer] ──> [1536D Vector]
```

---

## 5. Knowledge Graph Engine & Musical Entity Embeddings

CeyLyrics constructs a Graph Neural Network (GNN) and Knowledge Graph representing entities (`Song`, `Artist`, `Lyricist`, `Composer`, `Genre`, `Instrument`, `Era`) to discover latent relationships.

```
(W. D. Amaradeva) ──[:COMPOSED]──> (Nim Him Sewwa) ──[:WRITTEN_BY]──> (Mahagama Sekara)
        │                                  │
   [:INFLUENCED]                      [:HAS_GENRE]
        ▼                                  ▼
(Kasun Kalhara)                    (Sarala Gee) ──[:USES_INSTRUMENT]──> (Geta Beraya)
```

---

## 6. RAG Architecture & Contextual Music Synthesizer

When users ask complex conversational queries (*"Explain the meaning of Nim Him Sewwa and why Sekara wrote it"*), the platform executes a Retrieval-Augmented Generation pipeline:

```
[User Query] ──> [Intent Classifier] ──> [Hybrid Search Retrieval]
                                                   │
                                     (Top 3 Songs + Stories)
                                                   │
                                                   ▼
[RAG Prompt Assembly] ──> [LLM Guardrail Check] ──> [LLM Inference Engine] ──> [Grounded Output]
```

---

## 7. Automated Mood, Genre, and Meaning Pipelines

### 7.1 Automated Mood & Emotion Classifier
* **Model**: Fine-tuned RoBERTa-Multilingual model classifying songs into 8 primary mood vectors (*Nostalgic*, *Melancholic*, *Romantic*, *Devotional*, *Patriotic*, *Joyful*, *Protest*, *Philosophical*).

### 7.2 Automated Genre & Era Predictor
* Multi-label classifier evaluating lyric meter, musical key signature, BPM, and creator network to predict primary and secondary genres (*Sarala Gee*, *Baila*, *Folk Rock*, *Contemporary Pop*).

### 7.3 AI Hermeneutic Lyric Meaning Generator
* LLM pipeline analyzing poetic metaphors, Sinhala literary tropes (e.g. *Upama*, *Rupaka*), and historical context to generate line-by-line meanings.

---

## 8. Song Similarity & Acoustic/Lyrical Clustering

Calculates holistic song similarity ($S_{\text{total}}$) combining embedding distance, metadata overlap, and musical key compatibility:

$$S_{\text{total}} = w_1 \cdot \cos(\vec{v}_{\text{lyrics\_A}}, \vec{v}_{\text{lyrics\_B}}) + w_2 \cdot J(G_A, G_B) + w_3 \cdot \Delta(\text{Key}, \text{BPM})$$

Where:
* $w_1 = 0.5$, $w_2 = 0.3$, $w_3 = 0.2$.
* $\cos(\vec{v}_A, \vec{v}_B)$: Cosine similarity between 1536D lyric vectors.
* $J(G_A, G_B)$: Jaccard similarity of genres/mood tags.

---

## 9. Speech Recognition (ASR), Voice Search & OCR

```
[Voice Input Audio] ──> [FFmpeg Audio Resampler (16kHz)] ──> [Whisper-Sinhala-FineTuned]
                                                                     │
                                                               (Sinhala Text)
                                                                     │
                                                                     ▼
[Camera Scan / PDF Sheet] ──> [Tesseract / EasyOCR (Sinhala)] ──> [Text Normalizer]
```

---

## 10. Vector Database Architecture (Qdrant HNSW Cluster)

Distributed **Qdrant Cluster** deployed on Kubernetes with HNSW (Hierarchical Navigable Small World) indexing:

```json
{
  "vector_size": 1536,
  "distance": "Cosine",
  "hnsw_config": {
    "m": 16,
    "ef_construct": 64,
    "full_scan_threshold": 10000
  },
  "optimizers_config": {
    "indexing_threshold": 20000
  }
}
```

---

## 11. Intelligent Model Router Gateway & Cost Optimization

To minimize LLM API costs while guaranteeing sub-100ms response times, CeyLyrics deploys an **Intelligent Model Router**:

```
[Incoming Request] ──> [Semantic Cache Check (Redis/GPTCache)]
                               │
                       (Cache Hit -> Return in 5ms)
                               │
                       (Cache Miss)
                               │
             +-----------------+-----------------+
             | Complex Query                     | Simple Lookup
             v                                   v
   [Claude 3.5 Sonnet / GPT-4o]          [Local Llama-3 8B / FastText]
```

### Cost Optimization Matrix
1. **Semantic Caching**: Caches embeddings and answers for similar queries ($\cos(\vec{q}_1, \vec{q}_2) > 0.96$), saving ~40% API costs.
2. **Model Cascading**: Simple metadata and genre queries routed to local lightweight models ($< 10\text{ms}$ execution).

---

## 12. Enterprise Prompt Management System

Prompts are stored as version-controlled templates in Git:

```yaml
# prompt_templates/song_meaning_v2.yaml
name: song_meaning_analysis
version: "2.1.0"
model: claude-3-5-sonnet
temperature: 0.2
max_tokens: 500
system_prompt: |
  You are an expert Sri Lankan musicologist and literary scholar.
  Analyze the provided Sinhala lyrics with academic precision.
user_template: |
  Song Title: {{title_en}} ({{title_si}})
  Artist: {{artist_name}}
  Lyrics:
  {{lyrics_text}}
```

---

## 13. AI Evaluation Framework & Quality Guardrails

* **Retrieval Evaluation**: Hit Rate @ 10, MRR (Mean Reciprocal Rank), NDCG @ 5.
* **Generation Evaluation**: RAGAS Groundedness Score ($> 0.90$), BLEU/ROUGE for translations.
* **Guardrails**: Automated hallucination filter verifying all generated facts against canonical PostgreSQL metadata prior to rendering.

---

## 14. AI Observability, Monitoring & Drift Detection

Integrated with **Arize AI / OpenInference (OpenTelemetry)** to track:
* Embedding drift over time.
* Latency percentiles ($P_{50}, P_{95}, P_{99}$).
* Token expenditure & daily cost budgets per model tier.

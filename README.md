# PaperMind AI — Intelligent Research Understanding Platform
**Full-Stack AI/ML Research Platform powered by MongoDB Vector Search, Hybrid RRF, and Verifiable Evidence Grounding**

---

## 🌟 Overview & Architecture

**PaperMind AI** transforms dense scientific papers into structured, explainable, and verifiable knowledge. Built on the foundational axiom of **Evidence Before Generation**, every summary bullet, question answer, and comparative matrix is deterministically anchored to verbatim document spans.

```
+-----------------------------------------------------------------------------------+
|  Client (React 18 + Vite + Tailwind CSS)                                           |
|  - 3-Panel Workspace: PDF Document Reader | Structured Synthesis | Grounded Chat  |
|  - Multi-Paper Comparison Matrix & Research Gap Hypotheses Explorer               |
+-----------------------------------------------------------------------------------+
                                        | (REST & SSE)
+-----------------------------------------------------------------------------------+
|  API Gateway (Node.js + Express + TypeScript)                                     |
|  - Ingestion Orchestration, Auth, Zod Validation, Model Provider Router            |
+-----------------------------------------------------------------------------------+
                    |                                       |
+---------------------------------------+   +---------------------------------------+
|  Database Layer                       |   |  AI / ML Engine (Python FastAPI)      |
|  - MongoDB 7.0+ (Atlas Vector Search) |   |  - PyMuPDF Layout Extraction          |
|  - Hybrid Vector + Lucene Indexing    |   |  - Section-Aware Recursive Chunking   |
|  - Flexible BSON Document Hierarchy   |   |  - Hybrid Reciprocal Rank Fusion      |
+---------------------------------------+   +---------------------------------------+
```

---

## 🚀 Quickstart Guide

### Prerequisites
- **Node.js**: v18+ (tested on v24.11.0)
- **Python**: v3.10+ (tested on v3.14.0)
- **MongoDB**: MongoDB 7.0+ / Atlas cluster (or zero-dependency in-memory vector store proxy included out of the box)

### 1. Install Dependencies
```bash
# In the root repository directory:
npm install
npm --workspace=apps/web run build
```

### 2. Start the Python AI Service (Port 8000)
```bash
cd services/ai
python -m uvicorn app.main:app --reload --port 8000
```

### 3. Start the Express API Gateway (Port 4000)
```bash
npm --workspace=apps/api run dev
```

### 4. Start the React Frontend Workspace (Port 3000)
```bash
npm --workspace=apps/web run dev
```
Open **[http://localhost:3000](http://localhost:3000)** in your browser!

---

## 🧪 Automated Verification & Testing

Run the automated integration test suite covering PDF ingestion, MongoDB vector indexing, hierarchical summarization, grounded Q&A with citation verification, and multi-paper comparison:

```bash
# Run API integration test suite:
npm --workspace=apps/api run test

# Run Python AI algorithmic test suite:
cd services/ai && python -m pytest tests
```

---

## 📂 Project Structure

```
papermind-ai/
├── apps/
│   ├── web/                    # React 18 + Vite + Tailwind CSS Workspace
│   │   ├── src/components/     # 3-Panel Workspace, Comparison, Gaps, Dashboard
│   │   └── src/services/api.ts # Typed HTTP client for /api/v1
│   └── api/                    # Node.js + Express Gateway
│       ├── prisma/             # Prisma MongoDB Schema
│       ├── src/controllers/    # Route controllers
│       ├── src/services/       # Paper, Chat, Comparison, Study Mode services
│       ├── src/db/mongo.ts     # MongoDB Atlas client with In-Memory Vector fallback
│       └── test-api.ts         # End-to-end automated verification suite
├── services/
│   └── ai/                     # Python 3.12+ FastAPI Inference Engine
│       ├── app/ingestion/      # PyMuPDF section & font-weight layout parser
│       ├── app/chunking/       # Section-aware token chunker
│       ├── app/embeddings/     # 384-dimensional normalized vector embedder
│       ├── app/retrieval/      # Hybrid Reciprocal Rank Fusion (RRF)
│       ├── app/summarization/  # Hierarchical map-reduce summarizer
│       ├── app/verification/   # Verbatim quotation citation validator
│       └── tests/              # Pytest algorithmic tests
├── packages/
│   └── contracts/              # Shared TypeScript interfaces & Zod schemas
├── docker-compose.yml          # Container configuration for MongoDB 7.0 & Redis
├── .env.example                # Sample environment variables
└── README.md
```

---

## 📑 Core Capabilities Implemented in Milestone 1

1. **Intelligent PDF Layout Extraction:**
   - Detects IEEE/ACM/arXiv headers, font weights, and section boundaries using PyMuPDF.
2. **Section-Aware Chunking:**
   - Sliding token window (400–800 tokens) anchored to section titles and page numbers.
3. **MongoDB Vector Search & Hybrid RRF:**
   - Dense cosine vectors fused with lexical matching via Reciprocal Rank Fusion:
     $$RRF\_Score(d) = \sum_{m \in \{Dense, Lexical\}} \frac{1}{60 + r_m(d)}$$
4. **Hierarchical Multi-Level Summaries:**
   - 30-Second Executive Digest, Key Contributions, Methodology & Datasets, and Author Limitations.
5. **Grounded Q&A with Citation Highlighting:**
   - Interactive chat assistant returning verified citations `[p.X §Section]` that smooth-scroll and highlight target passages in the document reader.
6. **Multi-Paper Comparison Matrix:**
   - Side-by-side tabular comparison of architectures, datasets, metrics, and limitations.
7. **Research Gap Explorer:**
   - Synthesizes tentative literature gap hypotheses backed by author limitations.
8. **Study Mode:**
   - Step-by-step mathematical breakdown for complex formulas and viva defense practice decks.

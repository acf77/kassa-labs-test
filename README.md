# Kassa Labs — Image-Based Furniture Search

An AI-powered furniture search tool. Upload a photo of any furniture piece and get ranked matches from a MongoDB catalog, powered by OpenAI GPT vision and semantic embeddings.

## Architecture

```
kass-labs-test/
├── backend/     # Bun + Hono + LangChain API  (port 3001)
└── frontend/    # Next.js 15 App Router        (port 3000)
```

The two projects are fully independent — no shared packages.

## How It Works

```
User uploads image
       │
       ▼
GPT Vision (gpt-4o)  →  text description of the furniture
       │
       ▼
OpenAI Embeddings (text-embedding-3-large)  →  query vector
       │
       ▼
LangChain MemoryVectorStore  →  top-K similar products from MongoDB
       │
       ▼
GPT Re-ranker  →  top-N ranked results with per-product reasoning
       │
       ▼
Frontend displays ranked ProductCards
```

## Setup

### Prerequisites

- [Bun](https://bun.sh) v1.0+ (backend runtime)
- Node.js 20+ (frontend)
- MongoDB instance with a `products` collection
- OpenAI API key with access to `gpt-4o` and `text-embedding-3-large`

---

### Backend

```bash
cd backend

# 1. Copy and configure environment
cp .env.example .env
# Edit .env — set MONGODB_URI and optionally OPENAI_API_KEY

# 2. Install dependencies
bun install

# 3. Start dev server (hot reload)
bun run dev
```

The server starts on **http://localhost:3001**.

On startup it will:
1. Connect to MongoDB
2. Load all products from the `products` collection
3. Embed all products with `text-embedding-3-large` (if `OPENAI_API_KEY` is set)
4. Populate the in-memory `MemoryVectorStore`

If `OPENAI_API_KEY` is not set at startup, the vector store won't be initialized. You can initialize it later via:

```bash
curl -X POST http://localhost:3001/admin/reindex \
  -H "x-openai-key: sk-..."
```

---

### Frontend

```bash
cd frontend

# Install dependencies
npm install

# Start dev server
npm run dev
```

The app starts on **http://localhost:3000**.

On first load you'll be prompted to enter your OpenAI API key. It's stored in React Context (in-memory only, never persisted to disk or sent to our servers).

---

## MongoDB Products Schema

Documents in the `products` collection should follow this shape:

```json
{
  "_id": "ObjectId",
  "title": "Coastal Linen Sofa",
  "description": "A relaxed, beach-inspired 3-seater with linen upholstery",
  "category": "Sofa",
  "type": "3-Seater",
  "price": 1299.99,
  "width": 220,
  "height": 85,
  "depth": 95
}
```

All numeric dimension fields (`width`, `height`, `depth`) are in cm.

---

## API Reference

### Search

| Method | Path    | Body                                        | Headers           |
|--------|---------|---------------------------------------------|-------------------|
| POST   | /search | `{ imageBase64, prompt? }` | `x-openai-key`    |

**Response:**
```json
{
  "results": [
    {
      "product": { "_id": "...", "title": "...", ... },
      "score": 0.87,
      "reasoning": "Matches the modern scandinavian style..."
    }
  ],
  "description": "A modern three-seater sofa with..."
}
```

### Admin

| Method | Path               | Body                    | Headers           |
|--------|--------------------|-------------------------|-------------------|
| GET    | /admin/config      | —                       | —                 |
| PATCH  | /admin/config      | `Partial<SearchConfig>` | —                 |
| POST   | /admin/reindex     | —                       | `x-openai-key`    |
| GET    | /admin/products    | —                       | —                 |

---

## Search Configuration

Accessible and editable at runtime via the Admin panel (`/admin`) or the PATCH `/admin/config` endpoint:

| Field            | Default                     | Description                              |
|------------------|-----------------------------|------------------------------------------|
| `topK`           | 20                          | Candidates fetched from vector store     |
| `topN`           | 5                           | Final results returned to the user       |
| `minScore`       | 0.5                         | Minimum cosine similarity threshold      |
| `embeddingModel` | `text-embedding-3-large`    | OpenAI embedding model                   |
| `chatModel`      | `gpt-4o`                    | OpenAI chat model for vision + ranking   |
| `visionPrompt`   | *(see config.ts)*           | System prompt for the vision step        |
| `rerankerPrompt` | *(see config.ts)*           | System prompt for the re-ranking step    |

Config lives in memory — changes are lost on restart. Restart the backend and use `/admin/reindex` to re-initialize.

---

## Design Decisions & Tradeoffs

### In-memory vector store
`LangChain MemoryVectorStore` keeps all embeddings in RAM. Advantages: zero latency for similarity search (no network hop), zero infrastructure. Tradeoff: embeddings are rebuilt on every restart, and memory scales linearly with catalog size. For millions of products, migrate to a persistent store (Pinecone, pgvector, Qdrant).

### Per-request OpenAI keys
The API key is forwarded per-request via `x-openai-key` rather than stored server-side. This eliminates secret management complexity for an internal tool but isn't suitable for multi-tenant production use.

### Embedding query with caller's key
On each search, the query text is embedded using the request's API key via `embedQuery()`, then compared against the stored document vectors using `similaritySearchVectorWithScore()`. This correctly supports per-request keys without rebuilding the vector store.

### No auth on admin routes
Admin routes are internal-use only per spec. For production, add HTTP Basic Auth or an API key middleware in front of the `/admin/*` router.

### Stateless config
`SearchConfig` lives in a module-level singleton. Any change is lost on restart. For persistence, serialize to a JSON file or a config document in MongoDB.

### GPT model
Default is `gpt-4o`, which supports vision and is widely available. Change it to `gpt-5` (or any other model) in the Admin panel once you have access. The model is runtime-configurable — no restart required.

---

## Future Features

- **Persistent vector store** — Pinecone, pgvector, or Qdrant for large catalogs
- **Visual embeddings** — CLIP or OpenAI image embeddings in addition to text, for better visual matching
- **Auth-protected admin** — HTTP Basic Auth or JWT middleware
- **Persistent config** — serialize config to MongoDB or a JSON file
- **Batch evaluation upload** — import CSV of test cases for larger eval runs
- **A/B prompt testing** — run searches with two different prompt configs and compare results
- **Rate limiting** — protect against abuse in shared deployments
- **Product image thumbnails** — display images alongside results if products have image URLs

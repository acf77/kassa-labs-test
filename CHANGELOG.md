# Changelog

All notable changes to this project are recorded here, along with the AI prompts that produced them.

---

## [0.1.0] — 2026-02-19

### Initial implementation

**Prompt given to AI:**

> Implement the following plan: [full plan document for Image-Based Product Search — Kassa Labs]
>
> Greenfield full-stack app. User uploads a furniture image → gets ranked matches from a read-only MongoDB catalog. Two fully independent projects: Next.js frontend + Bun/Hono backend. No shared package between them.

**What was built:**

#### Backend (`/backend`)

- `src/index.ts` — Hono app entry point; connects to MongoDB, loads products, builds `MemoryVectorStore` on startup
- `src/config.ts` — In-memory singleton `SearchConfig` with getters/setters
- `src/types.ts` — `Product`, `SearchResult`, `SearchConfig` interfaces
- `src/services/catalog.ts` — MongoDB connection + product loader using the official `mongodb` driver
- `src/services/vectorStore.ts` — LangChain `MemoryVectorStore` builder + `similaritySearchVectorWithScore` for per-request API key support
- `src/services/vision.ts` — GPT-4o vision: converts image base64 to detailed furniture description
- `src/services/ranker.ts` — GPT-4o re-ranker: takes top-K candidates and returns top-N with reasoning
- `src/routes/search.ts` — `POST /search` — full pipeline: vision → embed → vector search → rerank
- `src/routes/admin.ts` — `GET/PATCH /admin/config`, `POST /admin/reindex`, `GET /admin/products`

**Key technical decision:** Query embedding uses `OpenAIEmbeddings.embedQuery()` with the request's API key, then `MemoryVectorStore.similaritySearchVectorWithScore()` to compare against the pre-built catalog vectors. This avoids re-embedding the entire catalog per request while still supporting per-request API keys.

#### Frontend (`/frontend`)

- `lib/ApiKeyContext.tsx` — React Context storing `openaiKey` in memory
- `app/layout.tsx` — Root layout wrapping with `ApiKeyProvider`
- `app/page.tsx` — Main search page (client component): ApiKeySetup modal + SearchForm + SearchResults
- `app/admin/page.tsx` — Admin page: ConfigForm + ReindexButton + EvalPanel
- `app/actions/search.ts` — Server action: forwards `imageBase64` + `x-openai-key` to `POST /search`
- `app/actions/admin.ts` — Server actions: `getConfig`, `updateConfig`, `reindex`, `getProductCount`
- `components/ApiKeySetup.tsx` — Modal prompt for OpenAI API key
- `components/SearchForm.tsx` — Drag & drop image upload + optional text prompt
- `components/ProductCard.tsx` — Displays a single result: title, category, price, dimensions, reasoning
- `components/SearchResults.tsx` — Grid of ProductCards with loading skeletons, empty states, error states
- `components/admin/ConfigForm.tsx` — Live-edit all `SearchConfig` fields
- `components/admin/ReindexButton.tsx` — One-click re-index with status feedback and product count display
- `components/admin/EvalPanel.tsx` — Lightweight evaluation: add image test cases, run batch search, display hit/miss table + overall score %

#### Root

- `README.md` — Setup instructions, architecture diagram, API reference, design decisions, future features
- `CHANGELOG.md` — This file
- `backend/.env.example` — Template for `MONGODB_URI` and `OPENAI_API_KEY`

---

*Generated with Claude Code (claude-sonnet-4-6)*

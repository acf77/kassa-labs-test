export interface Product {
  _id: string;
  title: string;
  description: string;
  category: string;
  type: string;
  price: number;
  width: number;
  height: number;
  depth: number;
}

export interface SearchResult {
  product: Product;
  score: number;      // similarity score (0-1)
  reasoning: string;  // GPT explanation of why this matches
}

export interface SearchConfig {
  topK: number;           // candidates from vector store (default: 20)
  topN: number;           // final results returned to user (default: 5)
  minScore: number;       // similarity threshold (default: 0.5)
  visionPrompt: string;   // system prompt for GPT vision step
  rerankerPrompt: string; // system prompt for GPT re-ranking step
  embeddingModel: string; // OpenAI embedding model (default: "text-embedding-3-large")
  chatModel: string;      // OpenAI chat model (default: "gpt-4o")
}

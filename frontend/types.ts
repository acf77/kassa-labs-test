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
  topK: number;
  topN: number;
  minScore: number;
  visionPrompt: string;
  rerankerPrompt: string;
  embeddingModel: string;
  chatModel: string;
}

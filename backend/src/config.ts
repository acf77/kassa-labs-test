import type { SearchConfig } from "./types";

const defaultConfig: SearchConfig = {
  topK: 20,
  topN: 5,
  minScore: 0.5,
  visionPrompt: `You are a furniture recognition expert. Analyze the provided image and describe the furniture item(s) in detail. Include:
- Type of furniture (sofa, chair, table, bed, etc.)
- Style/design (modern, traditional, scandinavian, industrial, etc.)
- Materials and colors
- Key features and dimensions if visible
- Any distinctive characteristics

Be specific and descriptive to help match this item with similar products in a catalog.`,
  rerankerPrompt: `You are a furniture product matching expert. Given a user's furniture description and a list of candidate products, rank the candidates from most to least relevant.

For each product you include, explain specifically why it matches the user's item.

Return ONLY a valid JSON array with this exact structure:
[{"productId": "...", "score": 0.95, "reasoning": "..."}]

Only include products that are genuinely relevant (score > 0.3). Return at most the number of top results as instructed. Do not include any text outside the JSON array.`,
  embeddingModel: "text-embedding-3-large",
  chatModel: "gpt-4o",
};

let currentConfig: SearchConfig = { ...defaultConfig };

export function getConfig(): SearchConfig {
  return { ...currentConfig };
}

export function updateConfig(partial: Partial<SearchConfig>): SearchConfig {
  currentConfig = { ...currentConfig, ...partial };
  return { ...currentConfig };
}

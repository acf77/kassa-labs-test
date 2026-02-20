import { MemoryVectorStore } from "langchain/vectorstores/memory";
import { OpenAIEmbeddings } from "@langchain/openai";
import { Document } from "@langchain/core/documents";
import type { Product } from "../types";
import { getConfig } from "../config";

let vectorStore: MemoryVectorStore | null = null;
let productCount = 0;

export async function buildVectorStore(
  products: Product[],
  apiKey: string
): Promise<void> {
  const config = getConfig();

  const embeddings = new OpenAIEmbeddings({
    apiKey,
    model: config.embeddingModel,
  });

  const documents = products.map(
    (product) =>
      new Document({
        pageContent: [
          product.title,
          product.description,
          product.category,
          product.type,
        ]
          .filter(Boolean)
          .join(" | "),
        metadata: product,
      })
  );

  vectorStore = await MemoryVectorStore.fromDocuments(documents, embeddings);
  productCount = products.length;
  console.log(`Indexed ${products.length} products`);
}

export async function searchSimilar(
  queryText: string,
  apiKey: string,
  topK: number,
  minScore: number
): Promise<Array<{ product: Product; score: number }>> {
  if (!vectorStore) {
    throw new Error("Vector store not initialized. Run POST /admin/reindex first.");
  }

  const config = getConfig();

  // Embed the query with the caller's API key so different keys work per request
  const queryEmbeddings = new OpenAIEmbeddings({
    apiKey,
    model: config.embeddingModel,
  });
  const queryVector = await queryEmbeddings.embedQuery(queryText);

  // Use the precomputed document vectors for similarity (avoids re-embedding the catalog)
  const results = await vectorStore.similaritySearchVectorWithScore(
    queryVector,
    topK
  );

  return results
    .filter(([, score]) => score >= minScore)
    .map(([doc, score]) => ({
      product: doc.metadata as Product,
      score,
    }));
}

export function isVectorStoreReady(): boolean {
  return vectorStore !== null;
}

export function getProductCount(): number {
  return productCount;
}

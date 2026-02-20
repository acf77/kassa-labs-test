import { ChatOpenAI } from "@langchain/openai";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import type { Product, SearchResult } from "../types";
import { getConfig } from "../config";

interface RankerCandidate {
  productId: string;
  score: number;
  reasoning: string;
}

export async function rankResults(
  description: string,
  candidates: Array<{ product: Product; score: number }>,
  apiKey: string,
  topN: number
): Promise<SearchResult[]> {
  if (candidates.length === 0) return [];

  const config = getConfig();

  const model = new ChatOpenAI({
    apiKey,
    model: config.chatModel,
    maxTokens: 1200,
    temperature: 0.1,
  });

  const candidateList = candidates
    .map(
      (c) =>
        `ID: ${c.product._id}
Title: ${c.product.title}
Category: ${c.product.category}
Type: ${c.product.type}
Description: ${c.product.description}
Price: $${c.product.price.toFixed(2)}
Dimensions: ${c.product.width}W × ${c.product.height}H × ${c.product.depth}D cm`
    )
    .join("\n\n---\n\n");

  const userMessage = `User's furniture image description:
${description}

Candidate products (return at most ${topN}):

${candidateList}

Return a JSON array of the top ${topN} most relevant matches.`;

  const response = await model.invoke([
    new SystemMessage(config.rerankerPrompt),
    new HumanMessage(userMessage),
  ]);

  const content =
    typeof response.content === "string"
      ? response.content
      : JSON.stringify(response.content);

  // Extract JSON array robustly
  const jsonMatch = content.match(/\[[\s\S]*\]/);
  if (!jsonMatch) {
    console.warn("Ranker returned no valid JSON array:", content);
    return [];
  }

  let ranked: RankerCandidate[];
  try {
    ranked = JSON.parse(jsonMatch[0]);
  } catch (err) {
    console.warn("Failed to parse ranker JSON:", err);
    return [];
  }

  return ranked
    .map((r) => {
      const candidate = candidates.find((c) => c.product._id === r.productId);
      if (!candidate) return null;
      return {
        product: candidate.product,
        score: r.score,
        reasoning: r.reasoning,
      } satisfies SearchResult;
    })
    .filter((r): r is SearchResult => r !== null)
    .slice(0, topN);
}

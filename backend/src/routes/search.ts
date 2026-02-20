import { Hono } from "hono";
import { describeImage } from "../services/vision";
import { searchSimilar, isVectorStoreReady } from "../services/vectorStore";
import { rankResults } from "../services/ranker";
import { getConfig } from "../config";

const search = new Hono();

search.post("/", async (c) => {
  const apiKey = c.req.header("x-openai-key");
  if (!apiKey) {
    return c.json({ error: "Missing x-openai-key header" }, 401);
  }

  if (!isVectorStoreReady()) {
    return c.json(
      {
        error:
          "Vector store not ready. Ensure OPENAI_API_KEY is set at startup or call POST /admin/reindex.",
      },
      503
    );
  }

  let body: { imageBase64?: string; prompt?: string };
  try {
    body = await c.req.json();
  } catch {
    return c.json({ error: "Invalid JSON body" }, 400);
  }

  const { imageBase64, prompt } = body;
  if (!imageBase64) {
    return c.json({ error: "imageBase64 is required" }, 400);
  }

  const config = getConfig();

  try {
    // Step 1: GPT vision → text description
    const description = await describeImage(imageBase64, apiKey);

    // Step 2: Combine description + optional user prompt for richer query
    const searchQuery = prompt
      ? `${description}\n\nAdditional context: ${prompt}`
      : description;

    // Step 3: Vector similarity search
    const candidates = await searchSimilar(
      searchQuery,
      apiKey,
      config.topK,
      config.minScore
    );

    if (candidates.length === 0) {
      return c.json({
        results: [],
        message: "No good matches found",
        description,
      });
    }

    // Step 4: GPT re-ranker
    const results = await rankResults(
      description,
      candidates,
      apiKey,
      config.topN
    );

    return c.json({ results, description });
  } catch (error: unknown) {
    if (error instanceof Error) {
      const msg = error.message;
      if (
        msg.includes("401") ||
        msg.includes("Unauthorized") ||
        msg.includes("Invalid API key")
      ) {
        return c.json({ error: "Invalid OpenAI API key" }, 401);
      }
      console.error("Search error:", msg);
      return c.json({ error: msg }, 500);
    }
    return c.json({ error: "Internal server error" }, 500);
  }
});

export default search;

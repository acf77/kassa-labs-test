import { Hono } from "hono";
import {
  getConfig as getConfigStore,
  updateConfig,
} from "../config";
import { connectMongoDB, loadProducts } from "../services/catalog";
import {
  buildVectorStore,
  getProductCount,
} from "../services/vectorStore";
import type { SearchConfig } from "../types";

const admin = new Hono();

// GET /admin/config — return current in-memory config
admin.get("/config", (c) => {
  return c.json(getConfigStore());
});

// PATCH /admin/config — update one or more config fields
admin.patch("/config", async (c) => {
  let partial: Partial<SearchConfig>;
  try {
    partial = await c.req.json();
  } catch {
    return c.json({ error: "Invalid JSON body" }, 400);
  }
  const updated = updateConfig(partial);
  return c.json(updated);
});

// POST /admin/reindex — reload products from MongoDB and re-embed
admin.post("/reindex", async (c) => {
  const apiKey = c.req.header("x-openai-key");
  if (!apiKey) {
    return c.json({ error: "Missing x-openai-key header" }, 401);
  }

  try {
    await connectMongoDB();
    const products = await loadProducts();
    await buildVectorStore(products, apiKey);
    return c.json({
      message: `Re-indexed ${products.length} products`,
      count: products.length,
    });
  } catch (error: unknown) {
    if (error instanceof Error) {
      return c.json({ error: error.message }, 500);
    }
    return c.json({ error: "Re-index failed" }, 500);
  }
});

// GET /admin/products — index health: total product count
admin.get("/products", (c) => {
  return c.json({ count: getProductCount() });
});

export default admin;

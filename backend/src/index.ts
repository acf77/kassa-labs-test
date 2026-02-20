import { Hono } from "hono";
import { cors } from "hono/cors";
import { logger } from "hono/logger";
import searchRoute from "./routes/search";
import adminRoute from "./routes/admin";
import { connectMongoDB, loadProducts } from "./services/catalog";

const app = new Hono();

// Middleware
app.use("*", logger());
app.use(
  "*",
  cors({
    origin: ["http://localhost:3000", "http://localhost:3002"],
    allowHeaders: ["Content-Type", "x-openai-key"],
    allowMethods: ["GET", "POST", "PATCH", "OPTIONS"],
  })
);

// Routes
app.route("/search", searchRoute);
app.route("/admin", adminRoute);

app.get("/health", (c) =>
  c.json({ status: "ok", timestamp: new Date().toISOString() })
);

app.notFound((c) => c.json({ error: "Not found" }, 404));

// Startup — connect to MongoDB only. Embedding is deferred to POST /admin/reindex.
async function startup() {
  try {
    await connectMongoDB();
    const products = await loadProducts();
    console.log(
      `Loaded ${products.length} products from MongoDB. ` +
        "Call POST /admin/reindex with x-openai-key to build the vector store."
    );
  } catch (error) {
    console.error("Startup error:", error);
    console.warn(
      "Could not connect to MongoDB. " +
        "Call POST /admin/reindex once the database is reachable."
    );
  }
}

startup().then(() => {
  console.log("Kassa Labs backend running on http://localhost:3001");
});

export default {
  port: 3001,
  idleTimeout: 0, // disable — embedding 2500+ products can take >10s (Bun default)
  fetch: app.fetch,
};

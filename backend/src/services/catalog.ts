import { MongoClient } from "mongodb";
import type { Product } from "../types";

const MONGODB_URI = process.env.MONGODB_URI || "mongodb://localhost:27017/kass-labs";

let client: MongoClient | null = null;

export async function connectMongoDB(): Promise<MongoClient> {
  if (client) return client;
  client = new MongoClient(MONGODB_URI, { serverSelectionTimeoutMS: 5000 });
  await client.connect();
  console.log("Connected to MongoDB at", MONGODB_URI.replace(/\/\/.*@/, "//***@"));
  return client;
}

export async function loadProducts(): Promise<Product[]> {
  if (!client) throw new Error("MongoDB not connected");

  // Infer DB name from URI or fall back to "kass-labs"
  const dbName = new URL(MONGODB_URI).pathname.slice(1) || "kass-labs";
  const db = client.db(dbName);
  const collection = db.collection("products");

  const docs = await collection.find({}).toArray();

  return docs.map((doc) => ({
    _id: doc._id.toString(),
    title: String(doc.title ?? ""),
    description: String(doc.description ?? ""),
    category: String(doc.category ?? ""),
    type: String(doc.type ?? ""),
    price: Number(doc.price ?? 0),
    width: Number(doc.width ?? 0),
    height: Number(doc.height ?? 0),
    depth: Number(doc.depth ?? 0),
  }));
}

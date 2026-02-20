"use server";

import type { SearchConfig } from "../../types";

const BACKEND_URL = process.env.BACKEND_URL || "http://localhost:3001";

export async function getConfig(): Promise<SearchConfig> {
  const res = await fetch(`${BACKEND_URL}/admin/config`, {
    cache: "no-store",
  });
  if (!res.ok) throw new Error("Failed to fetch config");
  return res.json();
}

export async function updateConfig(
  partial: Partial<SearchConfig>
): Promise<SearchConfig> {
  const res = await fetch(`${BACKEND_URL}/admin/config`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(partial),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Failed to update config");
  return data;
}

export async function reindex(
  openaiKey: string
): Promise<{ message: string; count: number }> {
  const res = await fetch(`${BACKEND_URL}/admin/reindex`, {
    method: "POST",
    headers: { "x-openai-key": openaiKey },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Re-index failed");
  return data;
}

export async function getProductCount(): Promise<{ count: number }> {
  const res = await fetch(`${BACKEND_URL}/admin/products`, {
    cache: "no-store",
  });
  if (!res.ok) throw new Error("Failed to fetch product count");
  return res.json();
}

"use server";

const BACKEND_URL = process.env.BACKEND_URL || "http://localhost:3001";

export async function searchByImage(
  imageBase64: string,
  prompt: string | undefined,
  openaiKey: string
): Promise<{ results: import("../../types").SearchResult[]; description?: string; message?: string }> {
  const res = await fetch(`${BACKEND_URL}/search`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-openai-key": openaiKey,
    },
    body: JSON.stringify({ imageBase64, prompt }),
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.error || `Search failed (${res.status})`);
  }

  return data;
}

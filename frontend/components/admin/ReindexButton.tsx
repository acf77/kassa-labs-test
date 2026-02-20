"use client";

import { useState, useEffect } from "react";
import { reindex, getProductCount } from "../../app/actions/admin";

interface Props {
  openaiKey: string;
}

type Status = "idle" | "loading" | "success" | "error";

export default function ReindexButton({ openaiKey }: Props) {
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");
  const [count, setCount] = useState<number | null>(null);

  useEffect(() => {
    getProductCount()
      .then((data) => setCount(data.count))
      .catch(() => setCount(null));
  }, []);

  const handleReindex = async () => {
    if (!openaiKey) {
      setMessage("Enter your OpenAI key first (click the key icon above).");
      setStatus("error");
      return;
    }

    setStatus("loading");
    setMessage("");

    try {
      const result = await reindex(openaiKey);
      setMessage(result.message);
      setCount(result.count);
      setStatus("success");
    } catch (err) {
      setMessage(
        err instanceof Error ? err.message : "Re-index failed"
      );
      setStatus("error");
    }
  };

  return (
    <div className="flex flex-col gap-3">
      {count !== null && (
        <p className="text-sm text-gray-600">
          Current index:{" "}
          <span className="font-semibold text-gray-900">{count} products</span>
        </p>
      )}

      <div className="flex items-center gap-4">
        <button
          onClick={handleReindex}
          disabled={status === "loading"}
          className="bg-orange-500 text-white px-6 py-2 rounded-lg font-semibold text-sm disabled:opacity-50 hover:bg-orange-600 transition-colors"
        >
          {status === "loading" ? "Re-indexing…" : "Re-index Catalog"}
        </button>

        {message && (
          <p
            className={`text-sm ${
              status === "success" ? "text-green-600" : "text-red-600"
            }`}
          >
            {message}
          </p>
        )}
      </div>

      <p className="text-xs text-gray-400">
        Reloads all products from MongoDB and rebuilds the in-memory vector
        store. Requires a valid OpenAI key.
      </p>
    </div>
  );
}

"use client";

import { useState, useEffect } from "react";
import { getConfig, updateConfig } from "../../app/actions/admin";
import type { SearchConfig } from "../../types";

type SaveStatus = "idle" | "saving" | "success" | "error";

export default function ConfigForm() {
  const [config, setConfig] = useState<SearchConfig | null>(null);
  const [status, setStatus] = useState<SaveStatus>("idle");
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    getConfig()
      .then(setConfig)
      .catch(() => setConfig(null));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!config) return;
    setStatus("saving");
    setErrorMsg("");
    try {
      const updated = await updateConfig(config);
      setConfig(updated);
      setStatus("success");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to save");
      setStatus("error");
    } finally {
      setTimeout(() => setStatus("idle"), 3000);
    }
  };

  if (!config) {
    return (
      <p className="text-sm text-gray-400 animate-pulse">
        Loading configuration…
      </p>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Numeric params */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {(
          [
            { key: "topK", label: "Top K (candidates)", min: 1, max: 200, step: 1 },
            { key: "topN", label: "Top N (results)", min: 1, max: 20, step: 1 },
            {
              key: "minScore",
              label: "Min Score (0–1)",
              min: 0,
              max: 1,
              step: 0.05,
            },
          ] as const
        ).map(({ key, label, min, max, step }) => (
          <label key={key} className="block">
            <span className="block text-sm font-medium text-gray-700 mb-1">
              {label}
            </span>
            <input
              type="number"
              value={config[key]}
              onChange={(e) =>
                setConfig({ ...config, [key]: Number(e.target.value) })
              }
              min={min}
              max={max}
              step={step}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
          </label>
        ))}
      </div>

      {/* Model names */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {(
          [
            { key: "embeddingModel", label: "Embedding Model" },
            { key: "chatModel", label: "Chat Model" },
          ] as const
        ).map(({ key, label }) => (
          <label key={key} className="block">
            <span className="block text-sm font-medium text-gray-700 mb-1">
              {label}
            </span>
            <input
              type="text"
              value={config[key]}
              onChange={(e) => setConfig({ ...config, [key]: e.target.value })}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
          </label>
        ))}
      </div>

      {/* Prompts */}
      {(
        [
          { key: "visionPrompt", label: "Vision Prompt" },
          { key: "rerankerPrompt", label: "Reranker Prompt" },
        ] as const
      ).map(({ key, label }) => (
        <label key={key} className="block">
          <span className="block text-sm font-medium text-gray-700 mb-1">
            {label}
          </span>
          <textarea
            value={config[key]}
            onChange={(e) => setConfig({ ...config, [key]: e.target.value })}
            rows={5}
            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-blue-400 resize-y"
          />
        </label>
      ))}

      <div className="flex items-center gap-4">
        <button
          type="submit"
          disabled={status === "saving"}
          className="bg-blue-600 text-white px-6 py-2 rounded-lg font-semibold text-sm disabled:opacity-50 hover:bg-blue-700 transition-colors"
        >
          {status === "saving" ? "Saving…" : "Save Configuration"}
        </button>
        {status === "success" && (
          <span className="text-green-600 text-sm">Saved!</span>
        )}
        {status === "error" && (
          <span className="text-red-600 text-sm">{errorMsg}</span>
        )}
      </div>
    </form>
  );
}

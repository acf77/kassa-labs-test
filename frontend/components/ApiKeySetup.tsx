"use client";

import { useState } from "react";
import { useApiKey } from "../lib/ApiKeyContext";

export default function ApiKeySetup() {
  const { setOpenaiKey } = useApiKey();
  const [value, setValue] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (value.trim()) {
      setOpenaiKey(value.trim());
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl p-8 w-full max-w-md shadow-2xl">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-900">
            Enter your OpenAI key
          </h2>
          <p className="text-gray-500 text-sm mt-2">
            Your key is stored in memory only and never sent to our servers —
            it goes directly to OpenAI via the backend.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="password"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="sk-..."
            className="w-full border border-gray-300 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            autoFocus
            autoComplete="off"
          />
          <button
            type="submit"
            disabled={!value.trim()}
            className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold disabled:opacity-40 hover:bg-blue-700 transition-colors"
          >
            Continue
          </button>
        </form>

        <p className="text-xs text-gray-400 mt-4 text-center">
          Need a key?{" "}
          <a
            href="https://platform.openai.com/api-keys"
            target="_blank"
            rel="noreferrer"
            className="underline"
          >
            platform.openai.com
          </a>
        </p>
      </div>
    </div>
  );
}

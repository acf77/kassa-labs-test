"use client";

import { useState } from "react";
import Link from "next/link";
import { useApiKey } from "../lib/ApiKeyContext";
import ApiKeySetup from "../components/ApiKeySetup";
import SearchForm from "../components/SearchForm";
import SearchResults from "../components/SearchResults";
import { searchByImage } from "./actions/search";
import type { SearchResult } from "../types";

export default function HomePage() {
  const { openaiKey, setOpenaiKey } = useApiKey();
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | undefined>();
  const [message, setMessage] = useState<string | undefined>();
  const [description, setDescription] = useState<string | undefined>();

  const handleSearch = async (imageBase64: string, prompt?: string) => {
    if (!openaiKey) return;
    setIsLoading(true);
    setError(undefined);
    setMessage(undefined);
    setDescription(undefined);
    setResults([]);

    try {
      const data = await searchByImage(imageBase64, prompt, openaiKey);
      setResults(data.results || []);
      setMessage(data.message);
      setDescription(data.description);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Search failed");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gray-50">
      {!openaiKey && <ApiKeySetup />}

      {/* Nav */}
      <nav className="border-b border-gray-100 bg-white">
        <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
          <span className="font-bold text-gray-900 tracking-tight">
            Kassa Labs
          </span>
          <div className="flex items-center gap-4">
            {openaiKey && (
              <button
                onClick={() => setOpenaiKey("")}
                className="text-xs text-gray-400 hover:text-gray-600"
                title="Clear API key"
              >
                Clear key
              </button>
            )}
            <Link
              href="/admin"
              className="text-sm text-gray-500 hover:text-gray-900"
            >
              Admin →
            </Link>
          </div>
        </div>
      </nav>

      <div className="max-w-5xl mx-auto px-4 py-12">
        {/* Hero */}
        <div className="text-center mb-10">
          <h1 className="text-4xl font-bold text-gray-900 tracking-tight">
            Find furniture by photo
          </h1>
          <p className="text-gray-400 mt-3 text-lg">
            Upload any furniture image and we&apos;ll find the closest matches
            in our catalog using AI.
          </p>
        </div>

        {/* Search card */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <SearchForm onSearch={handleSearch} isLoading={isLoading} />
          <SearchResults
            results={results}
            isLoading={isLoading}
            error={error}
            message={message}
            description={description}
          />
        </div>
      </div>
    </main>
  );
}

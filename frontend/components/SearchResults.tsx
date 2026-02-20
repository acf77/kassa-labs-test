"use client";

import type { SearchResult } from "../types";
import ProductCard from "./ProductCard";

interface Props {
  results: SearchResult[];
  isLoading: boolean;
  error?: string;
  message?: string;
  description?: string;
}

function Skeleton() {
  return (
    <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm animate-pulse flex flex-col gap-3">
      <div className="h-3 bg-gray-200 rounded w-1/4" />
      <div className="h-5 bg-gray-200 rounded w-3/4" />
      <div className="h-4 bg-gray-200 rounded w-1/2" />
      <div className="h-6 bg-gray-200 rounded w-1/4" />
      <div className="h-3 bg-gray-200 rounded w-2/3 mt-4" />
      <div className="h-3 bg-gray-200 rounded w-full" />
    </div>
  );
}

export default function SearchResults({
  results,
  isLoading,
  error,
  message,
  description,
}: Props) {
  if (isLoading) {
    return (
      <div className="mt-8">
        <p className="text-sm text-gray-400 mb-4 italic">
          Analyzing image and searching catalog…
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <Skeleton />
          <Skeleton />
          <Skeleton />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm">
        <span className="font-semibold">Error: </span>
        {error}
      </div>
    );
  }

  if (results.length === 0 && message) {
    return (
      <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-xl text-yellow-700 text-sm">
        {message}
      </div>
    );
  }

  if (results.length === 0) return null;

  return (
    <div className="mt-8">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-gray-800">
          {results.length} match{results.length !== 1 ? "es" : ""} found
        </h2>
      </div>

      {description && (
        <details className="mb-4 text-xs text-gray-400">
          <summary className="cursor-pointer select-none hover:text-gray-600">
            Image description (from GPT)
          </summary>
          <p className="mt-2 pl-3 border-l-2 border-gray-200 leading-relaxed">
            {description}
          </p>
        </details>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {results.map((result, i) => (
          <ProductCard key={result.product._id} result={result} rank={i + 1} />
        ))}
      </div>
    </div>
  );
}

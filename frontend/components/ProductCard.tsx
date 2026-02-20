"use client";

import type { SearchResult } from "../types";

interface Props {
  result: SearchResult;
  rank: number;
}

export default function ProductCard({ result, rank }: Props) {
  const { product, score, reasoning } = result;
  const matchPct = Math.round(score * 100);

  return (
    <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow flex flex-col gap-3">
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <span className="text-xs font-bold text-gray-400 bg-gray-100 rounded-full px-2 py-0.5">
          #{rank}
        </span>
        <span
          className={`text-xs font-semibold rounded-full px-2 py-0.5 ${
            matchPct >= 80
              ? "bg-green-100 text-green-700"
              : matchPct >= 60
              ? "bg-yellow-100 text-yellow-700"
              : "bg-gray-100 text-gray-600"
          }`}
        >
          {matchPct}% match
        </span>
      </div>

      {/* Product info */}
      <div>
        <h3 className="font-bold text-gray-900 text-base leading-tight">
          {product.title}
        </h3>
        <p className="text-sm text-gray-500 mt-0.5">
          {product.category}
          {product.type ? ` · ${product.type}` : ""}
        </p>
      </div>

      {/* Price */}
      <p className="text-xl font-bold text-gray-900">
        ${product.price.toFixed(2)}
      </p>

      {/* Dimensions */}
      {(product.width || product.height || product.depth) > 0 && (
        <p className="text-xs text-gray-400">
          {product.width}W × {product.height}H × {product.depth}D cm
        </p>
      )}

      {/* Reasoning */}
      {reasoning && (
        <div className="border-t border-gray-100 pt-3 mt-auto">
          <p className="text-xs text-gray-600 leading-relaxed">{reasoning}</p>
        </div>
      )}
    </div>
  );
}

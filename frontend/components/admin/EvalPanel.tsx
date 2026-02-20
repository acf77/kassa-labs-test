"use client";

import { useState, useRef } from "react";
import { searchByImage } from "../../app/actions/search";
import type { SearchResult } from "../../types";

interface TestCase {
  id: string;
  imageBase64: string;
  imagePreview: string;
  expectedCategory: string;
}

interface EvalResult {
  testCaseId: string;
  expectedCategory: string;
  topResult?: SearchResult;
  hit: boolean;
}

interface Props {
  openaiKey: string;
}

export default function EvalPanel({ openaiKey }: Props) {
  const [testCases, setTestCases] = useState<TestCase[]>([]);
  const [evalResults, setEvalResults] = useState<EvalResult[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [pendingFile, setPendingFile] = useState<string | null>(null);
  const [pendingPreview, setPendingPreview] = useState<string | null>(null);
  const [expectedCategory, setExpectedCategory] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      const dataUrl = reader.result as string;
      setPendingPreview(dataUrl);
      setPendingFile(dataUrl.split(",")[1]);
    };
    reader.readAsDataURL(file);
  };

  const addTestCase = () => {
    if (!pendingFile || !expectedCategory.trim()) return;
    setTestCases((prev) => [
      ...prev,
      {
        id: `${Date.now()}-${Math.random()}`,
        imageBase64: pendingFile,
        imagePreview: pendingPreview!,
        expectedCategory: expectedCategory.trim(),
      },
    ]);
    setPendingFile(null);
    setPendingPreview(null);
    setExpectedCategory("");
    if (fileRef.current) fileRef.current.value = "";
  };

  const removeTestCase = (id: string) =>
    setTestCases((prev) => prev.filter((tc) => tc.id !== id));

  const runEvaluation = async () => {
    if (!openaiKey) return;
    if (testCases.length === 0) return;

    setIsRunning(true);
    setEvalResults([]);
    const results: EvalResult[] = [];

    for (const tc of testCases) {
      try {
        const data = await searchByImage(tc.imageBase64, undefined, openaiKey);
        const top3: SearchResult[] = (data.results || []).slice(0, 3);
        const hit = top3.some(
          (r) =>
            r.product.category.toLowerCase() ===
            tc.expectedCategory.toLowerCase()
        );
        results.push({
          testCaseId: tc.id,
          expectedCategory: tc.expectedCategory,
          topResult: data.results?.[0],
          hit,
        });
      } catch {
        results.push({
          testCaseId: tc.id,
          expectedCategory: tc.expectedCategory,
          hit: false,
        });
      }
    }

    setEvalResults(results);
    setIsRunning(false);
  };

  const hits = evalResults.filter((r) => r.hit).length;
  const score =
    evalResults.length > 0
      ? Math.round((hits / evalResults.length) * 100)
      : null;

  return (
    <div className="space-y-6">
      {/* Add test case form */}
      <div className="border border-gray-200 rounded-xl p-4 space-y-3">
        <h3 className="text-sm font-semibold text-gray-700">Add Test Case</h3>
        <div className="flex flex-wrap gap-3 items-end">
          <div>
            <label className="block text-xs text-gray-500 mb-1">Image</label>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              onChange={handleFileSelect}
              className="text-sm"
            />
          </div>
          <div className="flex-1 min-w-[160px]">
            <label className="block text-xs text-gray-500 mb-1">
              Expected Category
            </label>
            <input
              type="text"
              value={expectedCategory}
              onChange={(e) => setExpectedCategory(e.target.value)}
              placeholder="e.g. Sofa"
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
          </div>
          <button
            onClick={addTestCase}
            disabled={!pendingFile || !expectedCategory.trim()}
            className="bg-gray-800 text-white px-4 py-2 rounded-lg text-sm disabled:opacity-40 hover:bg-gray-700 transition-colors"
          >
            Add
          </button>
        </div>
        {pendingPreview && (
          <img
            src={pendingPreview}
            alt="preview"
            className="h-20 rounded object-cover"
          />
        )}
      </div>

      {/* Test case list */}
      {testCases.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold text-gray-700 mb-2">
            Test Cases ({testCases.length})
          </h3>
          <div className="space-y-2">
            {testCases.map((tc) => (
              <div
                key={tc.id}
                className="flex items-center gap-3 border border-gray-100 rounded-lg p-3"
              >
                <img
                  src={tc.imagePreview}
                  alt="test"
                  className="h-12 w-12 object-cover rounded"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">
                    Expected: <span className="text-blue-600">{tc.expectedCategory}</span>
                  </p>
                </div>
                <button
                  onClick={() => removeTestCase(tc.id)}
                  className="text-red-400 text-xs hover:text-red-600"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Run button */}
      <div className="flex items-center gap-4">
        <button
          onClick={runEvaluation}
          disabled={isRunning || testCases.length === 0 || !openaiKey}
          className="bg-green-600 text-white px-6 py-2 rounded-lg font-semibold text-sm disabled:opacity-40 hover:bg-green-700 transition-colors"
        >
          {isRunning ? "Running…" : "Run Evaluation"}
        </button>
        {score !== null && (
          <span
            className={`text-lg font-bold ${
              score >= 70
                ? "text-green-600"
                : score >= 40
                ? "text-yellow-600"
                : "text-red-600"
            }`}
          >
            Score: {hits}/{evalResults.length} ({score}%)
          </span>
        )}
      </div>

      {/* Results table */}
      {evalResults.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="bg-gray-50 text-left">
                <th className="border border-gray-200 px-3 py-2 font-semibold text-gray-600">
                  Image
                </th>
                <th className="border border-gray-200 px-3 py-2 font-semibold text-gray-600">
                  Expected
                </th>
                <th className="border border-gray-200 px-3 py-2 font-semibold text-gray-600">
                  Top Result
                </th>
                <th className="border border-gray-200 px-3 py-2 font-semibold text-gray-600">
                  Hit?
                </th>
              </tr>
            </thead>
            <tbody>
              {evalResults.map((result, i) => {
                const tc = testCases.find((t) => t.id === result.testCaseId);
                return (
                  <tr
                    key={result.testCaseId}
                    className={i % 2 === 0 ? "bg-white" : "bg-gray-50/50"}
                  >
                    <td className="border border-gray-200 px-3 py-2">
                      {tc && (
                        <img
                          src={tc.imagePreview}
                          alt="test"
                          className="h-10 w-10 object-cover rounded"
                        />
                      )}
                    </td>
                    <td className="border border-gray-200 px-3 py-2 font-medium">
                      {result.expectedCategory}
                    </td>
                    <td className="border border-gray-200 px-3 py-2">
                      {result.topResult ? (
                        <div>
                          <p className="font-medium leading-tight">
                            {result.topResult.product.title}
                          </p>
                          <p className="text-gray-400 text-xs">
                            {result.topResult.product.category}
                          </p>
                        </div>
                      ) : (
                        <span className="text-gray-400 text-xs">No results</span>
                      )}
                    </td>
                    <td className="border border-gray-200 px-3 py-2 text-center">
                      <span
                        className={
                          result.hit
                            ? "text-green-600 font-bold text-base"
                            : "text-red-500 font-bold text-base"
                        }
                      >
                        {result.hit ? "✓" : "✗"}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

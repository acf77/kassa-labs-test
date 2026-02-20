"use client";

import Link from "next/link";
import { useApiKey } from "../../lib/ApiKeyContext";
import ApiKeySetup from "../../components/ApiKeySetup";
import ConfigForm from "../../components/admin/ConfigForm";
import ReindexButton from "../../components/admin/ReindexButton";
import EvalPanel from "../../components/admin/EvalPanel";

export default function AdminPage() {
  const { openaiKey } = useApiKey();

  return (
    <main className="min-h-screen bg-gray-50">
      {!openaiKey && <ApiKeySetup />}

      {/* Nav */}
      <nav className="border-b border-gray-100 bg-white">
        <div className="max-w-4xl mx-auto px-4 h-14 flex items-center justify-between">
          <span className="font-bold text-gray-900 tracking-tight">
            Kassa Labs{" "}
            <span className="text-gray-400 font-normal text-sm">/ Admin</span>
          </span>
          <Link href="/" className="text-sm text-blue-600 hover:underline">
            ← Back to Search
          </Link>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto px-4 py-10 space-y-8">
        {/* Search Configuration */}
        <section className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-5">
            Search Configuration
          </h2>
          <ConfigForm />
        </section>

        {/* Catalog Index */}
        <section className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-5">
            Catalog Index
          </h2>
          <ReindexButton openaiKey={openaiKey} />
        </section>

        {/* Evaluation */}
        <section className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-1">
            Evaluation
          </h2>
          <p className="text-sm text-gray-400 mb-5">
            Upload test images with expected categories, run a batch search, and
            see hit/miss scores.
          </p>
          <EvalPanel openaiKey={openaiKey} />
        </section>
      </div>
    </main>
  );
}

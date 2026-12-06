'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';
import type { ManufacturerReport } from '@/types/analytics';

export default function ManufacturerReportPage() {
  return (
    <Suspense fallback={<p role="status">Loading manufacturer report…</p>}>
      <ManufacturerReportContent />
    </Suspense>
  );
}

function ManufacturerReportContent() {
  const { id } = useParams<{ id: string }>();
  const [report, setReport] = useState<ManufacturerReport | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    async function loadReport() {
      try {
        const response = await fetch(`/api/analytics/manufacturers/${encodeURIComponent(id)}`, {
          cache: 'no-store', signal: controller.signal,
        });
        if (!response.ok) throw new Error(response.status === 404 ? 'Manufacturer not found.' : 'Unable to load the manufacturer report.');
        const data: ManufacturerReport = await response.json();
        if (!controller.signal.aborted) setReport(data);
      } catch (error: unknown) {
        if (!controller.signal.aborted) setError(error instanceof Error ? error.message : 'Unable to load the manufacturer report.');
      }
    }
    void loadReport();
    return () => controller.abort();
  }, [id]);

  return (
    <main className="min-h-screen bg-[#f5f7f9] text-gray-800">
      <div className="mx-auto max-w-6xl px-6 py-10">
        <Link href="/" className="mb-5 inline-block text-[#337ab7] hover:underline">← Back to search</Link>
        {error ? <p role="alert" className="text-red-700">{error}</p> : !report ? (
          <p role="status">Loading manufacturer report…</p>
        ) : (
          <>
            <header className="mb-6 rounded-md bg-[#d9edf7] px-7 py-6">
              <h1 className="text-4xl font-light text-[#31708f]">{report.manufacturer ?? 'Unknown manufacturer'} report</h1>
              <p className="mt-3">{report.make_count} makes · {report.model_count} models · {report.recall_count} distinct recalls reported since 2020</p>
            </header>
            <section className="rounded-md border border-gray-200 bg-white shadow-sm" aria-labelledby="models-heading">
              <div className="border-b p-4">
                <h2 id="models-heading" className="text-2xl text-[#31708f]">Makes and models</h2>
                <p className="mt-2 text-sm text-gray-600">Recall counts are model-level recalls reported since January 1, 2020. They do not indicate whether a specific vehicle is affected or repaired.</p>
              </div>
              {report.models.length === 0 ? <p className="p-6">No models found for this manufacturer.</p> : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead className="border-b bg-gray-50 text-[#337ab7]"><tr><th scope="col" className="p-4">Make</th><th scope="col" className="p-4">Model</th><th scope="col" className="p-4">Model year</th><th scope="col" className="p-4">Recalls</th></tr></thead>
                    <tbody>{report.models.map((model) => (
                      <tr key={model.model_id} className="border-b hover:bg-[#d9edf7]">
                        <td className="p-4">{model.make_name ?? 'Unknown'}</td>
                        <td className="p-4"><Link href={`/vehicles/${model.model_id}`} className="text-[#337ab7] underline hover:text-[#286090]">{model.model ?? 'Unknown'}</Link></td>
                        <td className="p-4">{model.model_year === 9999 ? 'Unknown' : model.model_year ?? 'Unknown'}</td>
                        <td className="p-4">{model.recall_count}</td>
                      </tr>
                    ))}</tbody>
                  </table>
                </div>
              )}
            </section>
          </>
        )}
      </div>
    </main>
  );
}

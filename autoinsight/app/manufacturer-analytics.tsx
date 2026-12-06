'use client';

import { useEffect, useState, type FormEvent } from 'react';
import Link from 'next/link';
import type { ManufacturerStat } from '@/types/analytics';

export default function ManufacturerAnalytics() {
  const [search, setSearch] = useState('');
  const [request, setRequest] = useState({ query: '' });
  const [results, setResults] = useState<ManufacturerStat[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function loadManufacturers() {
      try {
        const params = new URLSearchParams({ q: request.query });
        const response = await fetch(`/api/analytics/manufacturers?${params}`, {
          cache: 'no-store',
          signal: controller.signal,
        });
        if (!response.ok) {
          const body: { error?: string } = await response.json().catch(() => ({}));
          throw new Error(body.error || `Manufacturer search failed (HTTP ${response.status}). Please try again.`);
        }
        const data: ManufacturerStat[] = await response.json();
        if (!Array.isArray(data)) throw new Error('Unexpected manufacturer response.');
        if (!controller.signal.aborted) setResults(data);
      } catch (error: unknown) {
        if (!controller.signal.aborted) {
          setError(error instanceof Error ? error.message : 'Manufacturer search failed.');
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    void loadManufacturers();
    return () => controller.abort();
  }, [request]);

  function runSearch(query: string) {
    setLoading(true);
    setError(null);
    setRequest({ query });
  }

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    runSearch(search.trim());
  }

  return (
    <section aria-labelledby="manufacturer-heading" className="mt-8 rounded-md border border-gray-200 bg-white shadow-sm">
      <header className="border-b p-4">
        <h2 id="manufacturer-heading" className="text-2xl text-[#31708f]">
          Manufacturers by model count
        </h2>
        <p className="mt-2 text-sm text-gray-600">
          Search manufacturer names across all model years. Ranked by model count.
        </p>
      </header>
      <form onSubmit={submitSearch} className="flex flex-wrap items-end gap-4 border-b p-4">
        <div className="min-w-56 flex-1">
          <label htmlFor="manufacturer-search" className="mb-2 block text-sm font-medium">
            Manufacturer name
          </label>
          <input
            id="manufacturer-search"
            type="search"
            maxLength={100}
            placeholder="e.g. Toyota, Ford, General Motors"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="w-full rounded border border-gray-300 px-4 py-3"
          />
        </div>
        <button type="submit" className="rounded bg-[#337ab7] px-5 py-3 text-white hover:bg-[#286090]">
          Search manufacturers
        </button>
        <button
          type="button"
          onClick={() => {
            setSearch('');
            runSearch('');
          }}
          className="rounded border px-4 py-3 hover:bg-gray-100"
        >
          Clear
        </button>
      </form>
      <div aria-live="polite" aria-busy={loading}>
        {loading ? (
          <p role="status" className="p-8 text-center">Searching manufacturers…</p>
        ) : error ? (
          <p role="alert" className="p-8 text-center text-red-700">{error}</p>
        ) : results.length === 0 ? (
          <p className="p-8 text-center text-gray-500">No matching manufacturers found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="border-b bg-gray-50 text-[#337ab7]">
                <tr>
                  <th scope="col" className="p-4">Manufacturer</th>
                  <th scope="col" className="p-4">Models</th>
                  <th scope="col" className="p-4">Makes</th>
                </tr>
              </thead>
              <tbody>
                {results.map((row) => (
                  <tr key={row.manufacturer_id} className="border-b hover:bg-[#d9edf7]">
                    <td className="p-4"><Link href={`/manufacturers/${row.manufacturer_id}`} className="text-[#337ab7] underline hover:text-[#286090]">{row.manufacturer ?? 'Unknown'}</Link></td>
                    <td className="p-4">{row.model_count}</td>
                    <td className="p-4">{row.make_count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      <p className="border-t bg-gray-50 px-5 py-3 text-sm text-gray-500">
        {loading || error ? 'Up to 15 manufacturers per search.' : `Showing ${results.length} manufacturers (maximum 15).`}
        {' '}Search applies across the database before the result limit.
      </p>
    </section>
  );
}

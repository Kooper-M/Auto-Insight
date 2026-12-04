'use client';

import { useEffect, useState, type FormEvent } from 'react';
import Link from 'next/link';
import type { RecallStat } from '@/types/analytics';
import ManufacturerAnalytics from './manufacturer-analytics';
import AddToGarage from './add-to-garage';

export default function Home() {
  const [search, setSearch] = useState('');
  const [year, setYear] = useState('');
  const [sort, setSort] = useState('recalls');
  const [request, setRequest] = useState({ query: '' });
  const [results, setResults] = useState<RecallStat[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function loadResults() {
      try {
        const response = await fetch(`/api/analytics/recalls?${request.query}`, {
          cache: 'no-store',
          signal: controller.signal,
        });
        if (!response.ok) {
          throw new Error(`Search failed (HTTP ${response.status}). Please try again.`);
        }
        const data: RecallStat[] = await response.json();
        if (!Array.isArray(data)) throw new Error('Unexpected search response.');
        if (!controller.signal.aborted) setResults(data);
      } catch (error: unknown) {
        if (!controller.signal.aborted) {
          setError(error instanceof Error ? error.message : 'Search failed.');
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    void loadResults();
    return () => controller.abort();
  }, [request]);

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const params = new URLSearchParams({ sort });
    if (search.trim()) params.set('q', search.trim());
    if (year) params.set('year', year);
    setLoading(true);
    setError(null);
    setRequest({ query: params.toString() });
  }

  function clearSearch() {
    setSearch('');
    setYear('');
    setSort('recalls');
    setLoading(true);
    setError(null);
    setRequest({ query: '' });
  }

  return (
    <main className="min-h-screen bg-[#f5f7f9] px-6 py-10 text-gray-800">
      <div className="mx-auto max-w-7xl">
        <header className="mb-8 rounded-md bg-[#d9edf7] px-7 py-6">
          <h1 className="text-4xl font-light text-[#31708f]">AutoInsight</h1>
          <Link href="/garage" className="mr-5 mt-3 inline-block text-[#337ab7] underline">My Garage</Link>
          <Link href="/maintenance" className="mt-3 inline-block text-[#337ab7] underline">Manage vehicle maintenance</Link>
          <p className="mt-2 text-sm text-[#31708f]">
            Search vehicle models by recalls reported since 2020
          </p>
        </header>

        <section className="rounded-md border border-gray-200 bg-white shadow-sm">
          <form onSubmit={submitSearch} className="flex flex-wrap items-end gap-4 border-b p-4">
            <div className="min-w-56 flex-1">
              <label htmlFor="vehicle-search" className="mb-2 block text-sm font-medium">
                Make or model
              </label>
              <input
                id="vehicle-search"
                type="search"
                placeholder="e.g. Toyota, Ford F-150, Civic"
                maxLength={100}
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                className="w-full rounded border border-gray-300 px-4 py-3"
              />
            </div>
            <div>
              <label htmlFor="model-year" className="mb-2 block text-sm font-medium">
                Model year (optional)
              </label>
              <input
                id="model-year"
                type="number"
                min={1886}
                max={9999}
                step={1}
                placeholder="Any year"
                value={year}
                onChange={(event) => setYear(event.target.value)}
                className="w-44 rounded border border-gray-300 px-4 py-3"
              />
            </div>
            <div>
              <label htmlFor="sort-order" className="mb-2 block text-sm font-medium">
                Sort by
              </label>
              <select
                id="sort-order"
                value={sort}
                onChange={(event) => setSort(event.target.value)}
                className="rounded border border-gray-300 bg-white px-4 py-3"
              >
                <option value="recalls">Most recalls</option>
                <option value="year">Newest model year</option>
                <option value="model">Make and model</option>
              </select>
            </div>
            <button type="submit" className="rounded bg-[#337ab7] px-5 py-3 text-white hover:bg-[#286090]">
              Search
            </button>
            <button type="button" onClick={clearSearch} className="rounded border px-4 py-3 hover:bg-gray-100">
              Clear
            </button>
          </form>

          <div aria-live="polite" aria-busy={loading}>
            {loading ? (
              <p role="status" className="p-8 text-center">Searching the database…</p>
            ) : error ? (
              <p role="alert" className="p-8 text-center text-red-700">{error}</p>
            ) : results.length === 0 ? (
              <p className="p-8 text-center text-gray-500">
                No matching models with recalls reported since 2020.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="border-b bg-gray-50 text-[#337ab7]">
                    <tr>
                      <th scope="col" className="p-4">Make</th>
                      <th scope="col" className="p-4">Model</th>
                      <th scope="col" className="p-4">Model year</th>
                      <th scope="col" className="p-4">Garage</th>
                      <th scope="col" className="p-4">Recalls</th>
                    </tr>
                  </thead>
                  <tbody>
                    {results.map((row) => (
                      <tr key={row.model_id} className="border-b hover:bg-[#d9edf7]">
                        <td className="p-4">{row.make_name ?? 'Unknown'}</td>
                        <td className="p-4">
                          <Link href={`/vehicles/${row.model_id}`} prefetch={false} className="text-[#337ab7] underline hover:text-[#286090]">
                            {row.model ?? 'Unknown'}
                          </Link>
                        </td>
                        <td className="p-4">{row.model_year ?? 'Unknown'}</td>
                        <td className="p-4">
                          <AddToGarage modelId={row.model_id} label={`${row.model_year ?? ''} ${row.make_name ?? ''} ${row.model ?? ''}`} />
                        </td>
                        <td className="p-4">
                          <Link
                            href={`/vehicles/${row.model_id}`}
                            prefetch={false}
                            aria-label={`View ${row.recall_count} recalls for ${row.model_year ?? ''} ${row.make_name ?? ''} ${row.model ?? ''}`}
                            className="text-[#337ab7] underline hover:text-[#286090]"
                          >
                            {row.recall_count} — View recalls
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
          <p className="border-t bg-gray-50 px-5 py-3 text-sm text-gray-500">
            {loading || error ? 'Up to 15 results per search.' : `Showing ${results.length} results (maximum 15).`}
            {' '}Search and model-year filters apply across the database before the result limit.
          </p>
        </section>

        <ManufacturerAnalytics />
      </div>
    </main>
  );
}

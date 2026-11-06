import { Suspense } from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { connection } from 'next/server';
import type { RowDataPacket } from 'mysql2/promise';

import { pool } from '@/lib/db';

interface VehicleModelRow extends RowDataPacket {
  model_id: number;
  make_name: string | null;
  model: string | null;
  model_year: number | null;
}

interface RecallRow extends RowDataPacket {
  recall_id: number;
  campaign_number: string | null;
  report_date: string | null;
  summary: string | null;
  remedy: string | null;
}

interface VehiclePageProps {
  params: Promise<{ id: string }>;
}

async function RecallDetails({ params }: VehiclePageProps) {
  await connection();
  const { id } = await params;
  const modelId = Number(id);

  if (!/^\d+$/.test(id) || !Number.isSafeInteger(modelId) || modelId > 2_147_483_647) {
    notFound();
  }

  const [models] = await pool.execute<VehicleModelRow[]>(
    `SELECT vm.model_id, m.make_name, vm.model, vm.model_year
     FROM VEHICLE_MODEL vm
     LEFT JOIN MAKE m ON m.make_id = vm.make_id
     WHERE vm.model_id = ?`,
    [modelId],
  );
  const vehicle = models[0];
  if (!vehicle) notFound();

  const [recalls] = await pool.execute<RecallRow[]>(
    `SELECT r.recall_id,
            r.campaign_number,
            DATE_FORMAT(r.report_date, '%Y-%m-%d') AS report_date,
            r.summary,
            r.remedy
     FROM RECALL_MODEL rm
     JOIN RECALL r ON r.recall_id = rm.recall_id
     WHERE rm.model_id = ? AND r.report_date >= '2020-01-01'
     ORDER BY r.report_date DESC, r.recall_id DESC`,
    [modelId],
  );

  return (
    <>
      <header className="mb-6 rounded-md bg-[#d9edf7] px-7 py-6">
        <h1 className="text-4xl font-light text-[#31708f]">
          {vehicle.model_year ?? 'Unknown year'} {vehicle.make_name ?? 'Unknown make'} {vehicle.model ?? 'Unknown model'}
        </h1>
      </header>
      <section aria-labelledby="recalls-heading" className="rounded-md border border-gray-200 bg-white p-6 shadow-sm">
        <h2 id="recalls-heading" className="text-2xl font-medium">Safety recalls</h2>
        <p className="mb-6 mt-2 text-gray-600">
          {recalls.length} {recalls.length === 1 ? 'recall' : 'recalls'} reported since January 1, 2020. Most recent first.
        </p>
        {recalls.length === 0 ? (
          <p className="text-gray-600">No recalls reported since 2020 were found for this model in the database.</p>
        ) : (
          <div className="space-y-6">
            {recalls.map((recall) => (
              <article key={recall.recall_id} className="rounded-md border border-gray-200 p-5">
                <h3 className="text-xl font-medium text-[#31708f]">
                  Campaign {recall.campaign_number ?? 'number unavailable'}
                </h3>
                <p className="mt-2 text-sm text-gray-600">
                  Reported: {recall.report_date ? (
                    <time dateTime={recall.report_date}>{recall.report_date}</time>
                  ) : 'Date unavailable'}
                </p>
                <h4 className="mb-2 mt-5 font-semibold">What was recalled</h4>
                <p className="whitespace-pre-wrap">{recall.summary?.trim() || 'No summary provided.'}</p>
                <h4 className="mb-2 mt-5 font-semibold">Remedy</h4>
                <p className="whitespace-pre-wrap">{recall.remedy?.trim() || 'No remedy provided.'}</p>
              </article>
            ))}
          </div>
        )}
      </section>
    </>
  );
}

export default function VehicleDetails({ params }: VehiclePageProps) {
  return (
    <main className="min-h-screen bg-[#f5f7f9] text-gray-800">
      <div className="mx-auto max-w-6xl px-6 py-10">
        <Link href="/" className="mb-5 inline-block text-[#337ab7] hover:underline">
          ← Back to Search
        </Link>
        <Suspense fallback={<p role="status">Loading recall details…</p>}>
          <RecallDetails params={params} />
        </Suspense>
      </div>
    </main>
  );
}

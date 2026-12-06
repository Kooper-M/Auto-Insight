import { NextResponse } from 'next/server';
import type { ProcedureCallPacket, RowDataPacket } from 'mysql2/promise';
import { pool } from '@/lib/db';
import { positiveId } from '@/lib/maintenance';
import type { ManufacturerReport } from '@/types/analytics';

interface ReportRow extends RowDataPacket {
  manufacturer: string | null;
  make_count: number | string;
  model_count: number | string;
  total_recall_count: number | string;
  make_name: string | null;
  model_id: number | null;
  model: string | null;
  model_year: number | null;
  recall_count: number | string;
}

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const id = positiveId((await params).id);
  if (!id) return NextResponse.json({ error: 'Invalid manufacturer ID.' }, { status: 400 });

  try {
    const [data] = await pool.execute<ProcedureCallPacket<ReportRow[]>>(
      'CALL GetVehicleAnalytics(?, ?)', ['manufacturer-report', String(id)],
    );
    const rows = data[0];
    if (!rows.length) return NextResponse.json({ error: 'Manufacturer not found.' }, { status: 404 });
    const first = rows[0];
    const report: ManufacturerReport = {
      manufacturer: first.manufacturer,
      make_count: Number(first.make_count),
      model_count: Number(first.model_count),
      recall_count: Number(first.total_recall_count),
      models: rows.filter((row) => row.model_id !== null).map((row) => ({
        model_id: row.model_id!,
        make_name: row.make_name,
        model: row.model,
        model_year: row.model_year,
        recall_count: Number(row.recall_count),
      })),
    };
    return NextResponse.json(report, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error: unknown) {
    console.error('Manufacturer report error:', error);
    return NextResponse.json({ error: 'Unable to load the manufacturer report.' }, { status: 500 });
  }
}

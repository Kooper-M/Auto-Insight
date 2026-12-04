import { connection, NextResponse } from 'next/server';
import type { RowDataPacket, ProcedureCallPacket } from 'mysql2/promise';

import { pool } from '@/lib/db';
import type { ApiError, YearStat } from '@/types/analytics';

interface YearRow extends RowDataPacket {
  model_year: number;
  recall_count: number | string;
  model_count: number | string;
  make_count: number | string;
}

export async function GET(): Promise<
  NextResponse<YearStat[] | ApiError>
> {
  await connection();

  try {
    // call stored procedure for year analytics
const [data] = await pool.execute<ProcedureCallPacket<YearRow[]>>(
  'CALL GetVehicleAnalytics(?, ?)',
  ['by-year', null]
);

const rows = data[0];

    const results: YearStat[] = rows.map((row) => ({
      model_year: row.model_year,
      recall_count: Number(row.recall_count),
      model_count: Number(row.model_count),
      make_count: Number(row.make_count),
    }));

    return NextResponse.json(results, {
      headers: { 'Cache-Control': 'no-store' },
    });
  } catch (error: unknown) {
    console.error('Year analytics error:', error);

    return NextResponse.json(
      { error: 'Failed to fetch year analytics' },
      { status: 500 },
    );
  }
}

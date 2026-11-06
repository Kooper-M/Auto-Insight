import { connection, NextResponse } from 'next/server';
import type { RowDataPacket } from 'mysql2/promise';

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
    const [rows] = await pool.execute<YearRow[]>(`
      SELECT vm.model_year,
             COUNT(DISTINCT r.recall_id) AS recall_count,
             COUNT(DISTINCT vm.model_id) AS model_count,
             COUNT(DISTINCT m.make_id) AS make_count
      FROM MAKE m
      JOIN VEHICLE_MODEL vm ON m.make_id = vm.make_id
      JOIN RECALL_MODEL rm ON vm.model_id = rm.model_id
      JOIN RECALL r ON rm.recall_id = r.recall_id
      WHERE r.report_date >= '2020-01-01'
        AND vm.model_year <> 9999
      GROUP BY vm.model_year
      ORDER BY vm.model_year DESC
      LIMIT 15
    `);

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
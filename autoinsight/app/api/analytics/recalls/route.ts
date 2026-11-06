import { connection, NextResponse } from 'next/server';
import type { RowDataPacket } from 'mysql2/promise';

import { pool } from '@/lib/db';
import type { ApiError, RecallStat } from '@/types/analytics';

interface RecallRow extends RowDataPacket {
  model_id: number;
  make_name: string | null;
  model: string | null;
  model_year: number | null;
  recall_count: number | string;
}

export async function GET(
  request: Request,
): Promise<NextResponse<RecallStat[] | ApiError>> {
  await connection();

  const params = new URL(request.url).searchParams;
  const yearParam = params.get('year');
  const search = (params.get('q') ?? '').trim();
  const year = yearParam === null || yearParam === '' ? undefined : Number(yearParam);
  const sort = params.get('sort') ?? 'recalls';
  const orderBy = {
    recalls: 'recall_count DESC, m.make_name, vm.model, vm.model_year DESC',
    year: 'vm.model_year DESC, recall_count DESC, m.make_name, vm.model',
    model: 'm.make_name, vm.model, vm.model_year DESC, recall_count DESC',
  };

  if (search.length > 100) {
    return NextResponse.json(
      { error: 'Search must be 100 characters or fewer' },
      { status: 400 },
    );
  }

  if (!Object.hasOwn(orderBy, sort)) {
    return NextResponse.json({ error: 'Invalid sort order' }, { status: 400 });
  }

  if (
    year !== undefined &&
    (!Number.isInteger(year) || year < 1886 || year > 9999)
  ) {
    return NextResponse.json(
      { error: 'Invalid model year' },
      { status: 400 },
    );
  }

  try {
    const conditions: string[] = [];
    const values: (string | number)[] = [];

    if (search) {
      conditions.push("LOWER(CONCAT_WS(' ', m.make_name, vm.model)) LIKE LOWER(?) ESCAPE '!'");
      values.push(`%${search.replace(/[!%_]/g, '!$&')}%`);
    }

    if (year !== undefined) {
      conditions.push('vm.model_year = ?');
      values.push(year);
    }

    const [rows] = await pool.execute<RecallRow[]>(
      `
        SELECT vm.model_id,
               m.make_name,
               vm.model,
               vm.model_year,
               COUNT(*) AS recall_count
        FROM MAKE m
        JOIN VEHICLE_MODEL vm ON m.make_id = vm.make_id
        JOIN RECALL_MODEL rm ON vm.model_id = rm.model_id
        JOIN RECALL r ON rm.recall_id = r.recall_id
        WHERE r.report_date >= '2020-01-01'
        ${conditions.map((condition) => `AND ${condition}`).join('\n')}
        GROUP BY vm.model_id, m.make_name, vm.model, vm.model_year
        ORDER BY ${orderBy[sort as keyof typeof orderBy]}, vm.model_id
        LIMIT 15
      `,
      values,
    );

    const results: RecallStat[] = rows.map((row) => ({
      model_id: row.model_id,
      make_name: row.make_name,
      model: row.model,
      model_year: row.model_year,
      recall_count: Number(row.recall_count),
    }));

    return NextResponse.json(results, {
      headers: { 'Cache-Control': 'no-store' },
    });
  } catch (error: unknown) {
    console.error('Recall analytics error:', error);

    return NextResponse.json(
      { error: 'Failed to fetch recall analytics' },
      { status: 500 },
    );
  }
}

import { connection, NextResponse } from 'next/server';
import type { RowDataPacket, ProcedureCallPacket } from 'mysql2/promise';

import { pool } from '@/lib/db';
import type {
  ApiError,
  ManufacturerStat,
} from '@/types/analytics';

interface ManufacturerRow extends RowDataPacket {
  manufacturer: string | null;
  model_count: number | string;
  make_count: number | string;
}

export async function GET(request: Request): Promise<
  NextResponse<ManufacturerStat[] | ApiError>
> {
  await connection();

  const search = (new URL(request.url).searchParams.get('q') ?? '').trim();

  if (search.length > 100) {
    return NextResponse.json(
      { error: 'Search must be 100 characters or fewer' },
      { status: 400 },
    );
  }

  try {
    // call stored procedure for manufacturer analytics
    const searchPattern = search
      ? `%${search.replace(/[!%_]/g, '!$&')}%`
      : null;

    const [data] = await pool.execute<ProcedureCallPacket<ManufacturerRow[]>>(
      'CALL GetVehicleAnalytics(?, ?)',
      ['manufacturers', searchPattern],
    );

    const rows = data[0];

    const results: ManufacturerStat[] = rows.map((row) => ({
      manufacturer: row.manufacturer,
      model_count: Number(row.model_count),
      make_count: Number(row.make_count),
    }));

    return NextResponse.json(results, {
      headers: { 'Cache-Control': 'no-store' },
    });
  } catch (error: unknown) {
    console.error('Manufacturer analytics error:', error);

    return NextResponse.json(
      { error: 'Failed to fetch manufacturer analytics' },
      { status: 500 },
    );
  }
}

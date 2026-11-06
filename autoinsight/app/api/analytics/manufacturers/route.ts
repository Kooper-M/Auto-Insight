import { connection, NextResponse } from 'next/server';
import type { RowDataPacket } from 'mysql2/promise';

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
    const [rows] = await pool.execute<ManufacturerRow[]>(`
      SELECT mf.name AS manufacturer,
             COUNT(vm.model_id) AS model_count,
             COUNT(DISTINCT m.make_id) AS make_count
      FROM MANUFACTURER mf
      JOIN MAKE m ON mf.manufacturer_id = m.manufacturer_id
      JOIN VEHICLE_MODEL vm ON m.make_id = vm.make_id
      ${search ? "WHERE LOWER(mf.name) LIKE LOWER(?) ESCAPE '!'" : ''}
      GROUP BY mf.manufacturer_id, mf.name
      ORDER BY model_count DESC, mf.name, mf.manufacturer_id
      LIMIT 15
    `, search ? [`%${search.replace(/[!%_]/g, '!$&')}%`] : []);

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

import { connection, NextResponse } from 'next/server';
import type { ResultSetHeader, RowDataPacket } from 'mysql2/promise';
import { pool } from '@/lib/db';
import { positiveId } from '@/lib/maintenance';

function databaseError(error: unknown) {
  console.error('Garage database error:', error);
  const code = (error as { code?: string })?.code;
  if (code === 'ER_NO_REFERENCED_ROW_2') {
    return NextResponse.json({ error: 'That vehicle model no longer exists. Search again.' }, { status: 409 });
  }
  return NextResponse.json({ error: 'Unable to access the garage. Check the database connection and garage SQL setup.' }, { status: 500 });
}

export async function GET() {
  await connection();
  try {
    const [vehicles] = await pool.execute<RowDataPacket[]>(`
      SELECT v.vehicle_id, v.model_id, v.created_by_user_id, v.vin,
             m.make_name, vm.model, vm.model_year
      FROM VEHICLE v
      LEFT JOIN VEHICLE_MODEL vm ON vm.model_id = v.model_id
      LEFT JOIN MAKE m ON m.make_id = vm.make_id
      ORDER BY v.vehicle_id DESC`);
    return NextResponse.json(vehicles, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) { return databaseError(error); }
}

export async function POST(request: Request) {
  const body: unknown = await request.json().catch(() => null);
  const modelId = body && typeof body === 'object'
    ? positiveId((body as Record<string, unknown>).model_id) : null;
  if (!modelId) return NextResponse.json({ error: 'A valid vehicle model is required.' }, { status: 400 });
  try {
    // No login/session exists yet. New vehicles are unassigned; existing owners
    // are never changed, and client-supplied owner IDs are not trusted.
    const [result] = await pool.execute<ResultSetHeader>(`
      INSERT INTO VEHICLE (model_id, created_by_user_id, vin)
      SELECT model_id, NULL, NULL FROM VEHICLE_MODEL WHERE model_id = ?`, [modelId]);
    if (!result.affectedRows) return NextResponse.json({ error: 'Vehicle model not found.' }, { status: 404 });
    return NextResponse.json({ vehicle_id: result.insertId }, { status: 201 });
  } catch (error) { return databaseError(error); }
}

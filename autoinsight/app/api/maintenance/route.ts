import { connection, NextResponse } from 'next/server';
import type { ResultSetHeader, RowDataPacket } from 'mysql2/promise';
import { pool } from '@/lib/db';
import { maintenanceError, parseMaintenance, positiveId } from '@/lib/maintenance';

export async function GET(request: Request) {
  await connection();
  const vehicleId = positiveId(new URL(request.url).searchParams.get('vehicle_id'));
  if (!vehicleId) return NextResponse.json({ error: 'A valid vehicle is required.' }, { status: 400 });
  try {
    const [rows] = await pool.execute<RowDataPacket[]>(`
      SELECT maintenance_id, vehicle_id, component_id, mileage,
             DATE_FORMAT(maintenance_date, '%Y-%m-%d') AS maintenance_date, description
      FROM MAINTENANCE WHERE vehicle_id = ?
      ORDER BY maintenance_date DESC, maintenance_id DESC`, [vehicleId]);
    return NextResponse.json(rows, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) { return maintenanceError(error); }
}

export async function POST(request: Request) {
  const data = parseMaintenance(await request.json().catch(() => null));
  if (!data) return NextResponse.json({ error: 'Provide a valid vehicle, component, nonnegative mileage, date, and description (1–5000 characters).' }, { status: 400 });
  try {
    const [result] = await pool.execute<ResultSetHeader>(`
      INSERT INTO MAINTENANCE
        (vehicle_id, component_id, created_by_user_id, mileage, maintenance_date, description)
      SELECT vehicle_id, ?, created_by_user_id, ?, ?, ? FROM VEHICLE WHERE vehicle_id = ?`,
      [data.componentId, data.mileage, data.date, data.description, data.vehicleId]);
    if (!result.affectedRows) return NextResponse.json({ error: 'Vehicle not found.' }, { status: 404 });
    return NextResponse.json({ maintenance_id: result.insertId }, { status: 201 });
  } catch (error) { return maintenanceError(error); }
}

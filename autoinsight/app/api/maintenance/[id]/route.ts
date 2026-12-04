import { NextResponse } from 'next/server';
import type { ResultSetHeader } from 'mysql2/promise';
import { pool } from '@/lib/db';
import { maintenanceError, parseMaintenance, positiveId } from '@/lib/maintenance';

type Context = { params: Promise<{ id: string }> };

export async function PUT(request: Request, { params }: Context) {
  const id = positiveId((await params).id);
  const data = parseMaintenance(await request.json().catch(() => null));
  if (!id || !data) return NextResponse.json({ error: 'Invalid record or maintenance fields.' }, { status: 400 });
  try {
    const [result] = await pool.execute<ResultSetHeader>(`
      UPDATE MAINTENANCE SET component_id = ?, mileage = ?, maintenance_date = ?, description = ?
      WHERE maintenance_id = ? AND vehicle_id = ?`,
      [data.componentId, data.mileage, data.date, data.description, id, data.vehicleId]);
    if (!result.affectedRows) return NextResponse.json({ error: 'Maintenance record not found.' }, { status: 404 });
    return NextResponse.json({ success: true });
  } catch (error) { return maintenanceError(error); }
}

export async function DELETE(request: Request, { params }: Context) {
  const id = positiveId((await params).id);
  const vehicleId = positiveId(new URL(request.url).searchParams.get('vehicle_id'));
  if (!id || !vehicleId) return NextResponse.json({ error: 'Invalid record or vehicle.' }, { status: 400 });
  try {
    const [result] = await pool.execute<ResultSetHeader>(
      'DELETE FROM MAINTENANCE WHERE maintenance_id = ? AND vehicle_id = ?', [id, vehicleId]);
    if (!result.affectedRows) return NextResponse.json({ error: 'Maintenance record not found.' }, { status: 404 });
    return NextResponse.json({ success: true });
  } catch (error) { return maintenanceError(error); }
}

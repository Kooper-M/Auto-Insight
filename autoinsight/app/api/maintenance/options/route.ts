import { connection, NextResponse } from 'next/server';
import type { RowDataPacket } from 'mysql2/promise';
import { pool } from '@/lib/db';
import { maintenanceError } from '@/lib/maintenance';

export async function GET() {
  await connection();
  try {
    const [vehicles] = await pool.execute<RowDataPacket[]>(`
      SELECT v.vehicle_id,
             CONCAT_WS(' ', vm.model_year, m.make_name, vm.model,
               CONCAT('(Vehicle #', v.vehicle_id, ')'), v.vin) AS label
      FROM VEHICLE v
      LEFT JOIN VEHICLE_MODEL vm ON vm.model_id = v.model_id
      LEFT JOIN MAKE m ON m.make_id = vm.make_id
      ORDER BY v.vehicle_id`);
    const [components] = await pool.execute<RowDataPacket[]>(`
      SELECT component_id, component_name FROM COMPONENT ORDER BY component_name, component_id`);
    return NextResponse.json({ vehicles, components }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) { return maintenanceError(error); }
}

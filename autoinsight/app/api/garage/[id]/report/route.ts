import { NextResponse } from 'next/server';
import type { PoolConnection, RowDataPacket } from 'mysql2/promise';
import { pool } from '@/lib/db';
import { positiveId } from '@/lib/maintenance';

type Context = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Context) {
  const id = positiveId((await params).id);
  if (!id) return NextResponse.json({ error: 'Invalid vehicle ID.' }, { status: 400 });

  let connection: PoolConnection | undefined;
  let inTransaction = false;
  try {
    connection = await pool.getConnection();
    // Applies to the next transaction only, so the pooled session is not changed.
    await connection.query('SET TRANSACTION ISOLATION LEVEL REPEATABLE READ');
    await connection.beginTransaction();
    inTransaction = true;
    const [vehicles] = await connection.execute<RowDataPacket[]>(
      'SELECT vehicle_id FROM VEHICLE WHERE vehicle_id = ?', [id]);
    if (!vehicles.length) {
      await connection.rollback();
      inTransaction = false;
      return NextResponse.json({ error: 'Vehicle not found.' }, { status: 404 });
    }
    const [recalls] = await connection.execute<RowDataPacket[]>(`
      SELECT c.component_id, c.component_name, COUNT(DISTINCT r.recall_id) AS recall_count
      FROM VEHICLE v
      JOIN RECALL_MODEL rm ON rm.model_id = v.model_id
      JOIN RECALL r ON r.recall_id = rm.recall_id
      JOIN RECALL_COMPONENT rc ON rc.recall_id = r.recall_id
      JOIN COMPONENT c ON c.component_id = rc.component_id
      WHERE v.vehicle_id = ?
      GROUP BY c.component_id, c.component_name
      ORDER BY recall_count DESC, c.component_name, c.component_id`, [id]);
    const [maintenance] = await connection.execute<RowDataPacket[]>(`
      SELECT c.component_id, c.component_name, COUNT(m.maintenance_id) AS service_count,
             DATE_FORMAT(MAX(m.maintenance_date), '%Y-%m-%d') AS latest_service_date
      FROM VEHICLE v
      JOIN MAINTENANCE m ON m.vehicle_id = v.vehicle_id
      LEFT JOIN COMPONENT c ON c.component_id = m.component_id
      WHERE v.vehicle_id = ?
      GROUP BY c.component_id, c.component_name
      ORDER BY service_count DESC, c.component_name, c.component_id`, [id]);
    await connection.commit();
    inTransaction = false;
    return NextResponse.json({ recalls, maintenance }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    if (connection && inTransaction) {
      try { await connection.rollback(); } catch (rollbackError) {
        console.error('Vehicle report rollback failed:', rollbackError);
        connection.destroy();
        connection = undefined;
      }
    }
    console.error('Vehicle report database error:', error);
    return NextResponse.json({ error: 'Unable to generate the vehicle report. Please try again.' }, { status: 500 });
  } finally {
    connection?.release();
  }
}

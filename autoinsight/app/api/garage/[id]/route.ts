import { NextResponse } from 'next/server';
import type { PoolConnection, ResultSetHeader, RowDataPacket } from 'mysql2/promise';
import { pool } from '@/lib/db';
import { positiveId } from '@/lib/maintenance';

type Context = { params: Promise<{ id: string }> };

export async function DELETE(_request: Request, { params }: Context) {
  const id = positiveId((await params).id);
  if (!id) return NextResponse.json({ error: 'Invalid vehicle ID.' }, { status: 400 });

  let connection: PoolConnection | undefined;
  let inTransaction = false;
  try {
    connection = await pool.getConnection();
    await connection.beginTransaction();
    inTransaction = true;
    const [vehicles] = await connection.execute<RowDataPacket[]>(
      'SELECT vehicle_id FROM VEHICLE WHERE vehicle_id = ? FOR UPDATE', [id]);
    if (!vehicles.length) {
      await connection.rollback();
      inTransaction = false;
      return NextResponse.json({ error: 'Vehicle not found. Refresh your garage.' }, { status: 404 });
    }
    await connection.execute('DELETE FROM MAINTENANCE WHERE vehicle_id = ?', [id]);
    await connection.execute<ResultSetHeader>('DELETE FROM VEHICLE WHERE vehicle_id = ?', [id]);
    await connection.commit();
    inTransaction = false;
    return NextResponse.json({ success: true });
  } catch (error) {
    if (connection && inTransaction) {
      try { await connection.rollback(); } catch (rollbackError) {
        console.error('Garage deletion rollback failed:', rollbackError);
        connection.destroy();
        connection = undefined;
      }
    }
    console.error('Garage deletion error:', error);
    if ((error as { code?: string })?.code === 'ER_ROW_IS_REFERENCED_2') {
      return NextResponse.json({ error: 'This vehicle has other linked records and cannot be deleted. Its maintenance was not deleted.' }, { status: 409 });
    }
    return NextResponse.json({ error: 'Unable to delete the vehicle. Please try again.' }, { status: 500 });
  } finally {
    connection?.release();
  }
}

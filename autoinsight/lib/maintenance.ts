import { NextResponse } from 'next/server';

export function positiveId(value: unknown): number | null {
  if (typeof value !== 'number' && typeof value !== 'string') return null;
  if (typeof value === 'string' && !/^\d+$/.test(value)) return null;
  const id = Number(value);
  return Number.isInteger(id) && id > 0 && id <= 2147483647 ? id : null;
}

export function parseMaintenance(value: unknown) {
  if (!value || typeof value !== 'object') return null;
  const body = value as Record<string, unknown>;
  const vehicleId = positiveId(body.vehicle_id);
  const componentId = body.component_id === null ? null : positiveId(body.component_id);
  const date = body.maintenance_date;
  const description = typeof body.description === 'string' ? body.description.trim() : '';
  if (!vehicleId || (body.component_id !== null && !componentId) ||
      typeof body.mileage !== 'number' || !Number.isInteger(body.mileage) ||
      body.mileage < 0 || body.mileage > 2147483647 ||
      typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
      date < '1000-01-01' || date > '9999-12-31' ||
      !Number.isFinite(Date.parse(date)) || new Date(date).toISOString().slice(0, 10) !== date ||
      !description || description.length > 5000) return null;
  return { vehicleId, componentId, mileage: body.mileage, date, description };
}

export function maintenanceError(error: unknown) {
  const code = (error as { code?: string })?.code;
  if (code === 'ER_NO_REFERENCED_ROW_2') {
    return NextResponse.json({ error: 'The selected vehicle or component no longer exists. Reload the page.' }, { status: 409 });
  }
  console.error('Maintenance database error:', error);
  return NextResponse.json({ error: 'Unable to access maintenance records. Check the database connection and maintenance SQL setup.' }, { status: 500 });
}

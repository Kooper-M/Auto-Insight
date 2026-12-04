'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import type { GarageVehicle, VehicleReport } from '@/types/garage';

export default function GaragePage() {
  const [vehicles, setVehicles] = useState<GarageVehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [report, setReport] = useState<{ vehicleId: number; data: VehicleReport } | null>(null);
  const [reportLoading, setReportLoading] = useState<number | null>(null);
  const [reportError, setReportError] = useState('');
  const [deleting, setDeleting] = useState<number | null>(null);
  const [deleteError, setDeleteError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const response = await fetch('/api/garage', { cache: 'no-store', signal: controller.signal });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error ?? 'Unable to load garage.');
        if (!controller.signal.aborted) setVehicles(data);
      } catch (err) {
        if (!controller.signal.aborted) setError(err instanceof Error ? err.message : 'Unable to load garage.');
      } finally { if (!controller.signal.aborted) setLoading(false); }
    }
    void load();
    return () => controller.abort();
  }, []);

  async function deleteVehicle(vehicleId: number) {
    if (!window.confirm(`Delete vehicle #${vehicleId}? This will also permanently delete all saved maintenance for this vehicle.`)) return;
    setDeleting(vehicleId);
    setDeleteError('');
    try {
      const response = await fetch(`/api/garage/${vehicleId}`, { method: 'DELETE' });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? 'Unable to delete vehicle.');
      setVehicles((current) => current.filter((vehicle) => vehicle.vehicle_id !== vehicleId));
      setReport((current) => current?.vehicleId === vehicleId ? null : current);
    } catch (err) {
      setDeleteError(err instanceof Error ? err.message : 'Unable to delete vehicle.');
    } finally { setDeleting(null); }
  }

  async function generateReport(vehicleId: number) {
    setReportLoading(vehicleId);
    setReportError('');
    setReport(null);
    try {
      const response = await fetch(`/api/garage/${vehicleId}/report`, { cache: 'no-store' });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? 'Unable to generate report.');
      setReport({ vehicleId, data });
    } catch (err) {
      setReportError(err instanceof Error ? err.message : 'Unable to generate report.');
    } finally { setReportLoading(null); }
  }

  return <main className="min-h-screen bg-[#f5f7f9] px-6 py-10 text-gray-800">
    <div className="mx-auto max-w-5xl space-y-6">
      <Link href="/" className="text-[#337ab7] underline">Back to vehicle search</Link>
      <header className="rounded-md bg-[#d9edf7] p-6">
        <h1 className="text-3xl font-light text-[#31708f]">My Garage</h1>
        <p className="mt-2">Saved vehicles and their maintenance history.</p>
        <p className="mt-2 text-sm">This project currently uses a shared garage. Saved vehicles are visible to everyone using the app.</p>
      </header>
      {loading ? <p role="status">Loading saved vehicles…</p> : error ? <p role="alert" className="text-red-700">{error}</p> : vehicles.length === 0 ?
        <section className="rounded border bg-white p-6"><p>Your garage is empty. Search for a model and choose “Add to My Garage.”</p><Link href="/" className="mt-3 inline-block text-[#337ab7] underline">Find a vehicle</Link></section> :
        <ul className="grid gap-4 sm:grid-cols-2">{vehicles.map((vehicle) => <li key={vehicle.vehicle_id} className="relative flex min-h-56 flex-col rounded border bg-white p-6 shadow-sm">
          {vehicle.model_id !== null && <Link href={`/vehicles/${vehicle.model_id}`} className="absolute right-4 top-4 flex min-h-9 items-center justify-center whitespace-nowrap rounded-full bg-[#e6f2f8] px-3 py-2 text-center text-xs font-medium text-[#286090] hover:bg-[#cfe7f4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#337ab7]">View recalls</Link>}
          <div className="pr-24">
            <h2 className="text-xl font-medium">{vehicle.model_year ?? 'Unknown year'} {vehicle.make_name ?? 'Unknown make'} {vehicle.model ?? 'Unknown model'}</h2>
            <p className="mt-2 text-sm text-gray-600">Vehicle #{vehicle.vehicle_id} · VIN: {vehicle.vin ?? 'Not provided'}</p>
          </div>
          <div className="relative mt-auto flex flex-wrap items-end justify-center gap-2 pt-6 pl-10">
            <button type="button" disabled={deleting !== null || reportLoading !== null} onClick={() => void deleteVehicle(vehicle.vehicle_id)} aria-label={deleting === vehicle.vehicle_id ? 'Deleting vehicle' : `Delete vehicle #${vehicle.vehicle_id}`} title="Delete vehicle" className="absolute bottom-0 left-0 flex h-10 w-10 items-center justify-center cursor-pointer rounded-full text-red-700 hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700 disabled:cursor-not-allowed disabled:opacity-50">
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5"><path d="M4 7h16M10 11v6m4-6v6M5.5 7l1 12a2 2 0 0 0 2 2h7a2 2 0 0 0 2-2l1-12M9 7V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3" /></svg>
            </button>
            <button type="button" disabled={reportLoading !== null || deleting !== null} onClick={() => void generateReport(vehicle.vehicle_id)} className="flex min-h-9 cursor-pointer items-center justify-center whitespace-nowrap rounded-full bg-[#e6f2f8] px-3 py-2 text-center text-xs font-medium text-[#286090] hover:bg-[#cfe7f4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#337ab7] disabled:cursor-not-allowed disabled:opacity-50">{reportLoading === vehicle.vehicle_id ? 'Generating…' : 'Generate vehicle report'}</button>
            <Link href={`/maintenance?vehicle_id=${vehicle.vehicle_id}`} className="flex min-h-9 items-center justify-center whitespace-nowrap rounded-full bg-[#e6f2f8] px-3 py-2 text-center text-xs font-medium text-[#286090] hover:bg-[#cfe7f4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#337ab7]">Manage maintenance</Link>
          </div>
        </li>)}</ul>}
      {deleteError && <p role="alert" className="text-red-700">{deleteError}</p>}
      {reportLoading !== null && <p role="status">Generating report for vehicle #{reportLoading}…</p>}
      {reportError && <p role="alert" className="text-red-700">{reportError}</p>}
      {report && <section className="space-y-5 rounded border bg-white p-6" aria-live="polite">
        <h2 className="text-2xl font-medium">Vehicle #{report.vehicleId} report</h2>
        <div><h3 className="text-lg font-medium">Model recalls by component</h3>
          <p className="text-sm text-gray-600">These counts reflect recalls associated with the vehicle model and components in the database. They do not establish VIN-specific applicability or recall completion.</p>
          {report.data.recalls.length === 0 ? <p className="mt-2">No component-linked recalls found for this model.</p> :
            <ul className="mt-2 list-disc pl-5">{report.data.recalls.map((row) => <li key={row.component_id}>{row.component_name ?? 'Unnamed component'}: {row.recall_count} recall(s)</li>)}</ul>}
        </div>
        <div><h3 className="text-lg font-medium">Maintenance by component</h3>
          <p className="text-sm text-gray-600">Maintenance history does not indicate whether a recall has been remedied.</p>
          {report.data.maintenance.length === 0 ? <p className="mt-2">No maintenance history recorded for this vehicle.</p> :
            <ul className="mt-2 list-disc pl-5">{report.data.maintenance.map((row) => <li key={row.component_id ?? 'unassigned'}>{row.component_name ?? (row.component_id === null ? 'No component specified' : 'Unnamed component')}: {row.service_count} service(s) · Latest: {row.latest_service_date ?? 'Unknown date'}</li>)}</ul>}
        </div>
      </section>}
    </div>
  </main>;
}

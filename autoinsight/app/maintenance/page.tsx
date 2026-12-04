'use client';

import Link from 'next/link';
import { useEffect, useState, type FormEvent } from 'react';
import type { MaintenanceOptions, MaintenanceRecord } from '@/types/maintenance';

async function api<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, { ...init, cache: 'no-store' });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error ?? 'Request failed.');
  return data as T;
}

const emptyForm = { component: '', mileage: '', date: '', description: '' };
const inputClass = 'w-full rounded border border-gray-300 bg-white px-3 py-2';

export default function MaintenancePage() {
  const [options, setOptions] = useState<MaintenanceOptions>({ vehicles: [], components: [] });
  const [vehicle, setVehicle] = useState('');
  const [records, setRecords] = useState<MaintenanceRecord[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [editing, setEditing] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    let active = true;
    api<MaintenanceOptions>('/api/maintenance/options')
      .then((data) => {
        if (!active) return;
        setOptions(data);
        const requestedVehicle = new URLSearchParams(window.location.search).get('vehicle_id');
        const selected = data.vehicles.find((item) => String(item.vehicle_id) === requestedVehicle) ?? data.vehicles[0];
        setVehicle(selected ? String(selected.vehicle_id) : '');
      })
      .catch((err: Error) => { if (active) setError(err.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!vehicle) return;
    let active = true;
    api<MaintenanceRecord[]>(`/api/maintenance?vehicle_id=${vehicle}`)
      .then((data) => { if (active) setRecords(data); })
      .catch((err: Error) => { if (active) setError(err.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [vehicle]);

  async function reload() {
    setRecords(await api<MaintenanceRecord[]>(`/api/maintenance?vehicle_id=${vehicle}`));
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true); setError(''); setNotice('');
    try {
      await api(editing === null ? '/api/maintenance' : `/api/maintenance/${editing}`, {
        method: editing === null ? 'POST' : 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ vehicle_id: Number(vehicle), component_id: form.component ? Number(form.component) : null,
          mileage: Number(form.mileage), maintenance_date: form.date, description: form.description }),
      });
      setNotice(editing === null ? 'Maintenance record added.' : 'Maintenance record updated.');
      setForm(emptyForm); setEditing(null);
      await reload();
    } catch (err) { setError(err instanceof Error ? err.message : 'Unable to save.'); }
    finally { setBusy(false); }
  }

  async function remove(record: MaintenanceRecord) {
    if (!window.confirm(`Delete maintenance from ${record.maintenance_date}? This cannot be undone.`)) return;
    setBusy(true); setError(''); setNotice('');
    try {
      await api(`/api/maintenance/${record.maintenance_id}?vehicle_id=${vehicle}`, { method: 'DELETE' });
      setNotice('Maintenance record deleted.');
      if (editing === record.maintenance_id) { setEditing(null); setForm(emptyForm); }
      await reload();
    } catch (err) { setError(err instanceof Error ? err.message : 'Unable to delete.'); }
    finally { setBusy(false); }
  }

  return (
    <main className="min-h-screen bg-[#f5f7f9] px-6 py-10 text-gray-800">
      <div className="mx-auto max-w-5xl space-y-6">
        <Link href="/" className="text-[#337ab7] hover:underline">← Back to search</Link>
        <header className="rounded-md bg-[#d9edf7] p-6">
          <h1 className="text-3xl font-light text-[#31708f]">Vehicle maintenance</h1>
          <p className="mt-2">Track service history for your saved vehicles.</p>
          <Link href="/garage" className="mt-2 inline-block text-[#337ab7] underline">My Garage</Link>
        </header>
        {error && <p role="alert" className="rounded border border-red-300 bg-red-50 p-4 text-red-800">{error}</p>}
        {notice && <p role="status" className="rounded bg-green-50 p-4 text-green-800">{notice}</p>}
        <label className="block font-medium">Saved vehicle
          <select className={`${inputClass} mt-2`} value={vehicle} disabled={busy || options.vehicles.length === 0}
            onChange={(event) => {
              setVehicle(event.target.value); setRecords([]); setLoading(true);
              setForm(emptyForm); setEditing(null); setError(''); setNotice('');
            }}>
            {!options.vehicles.length && <option value="">No saved vehicles available</option>}
            {options.vehicles.map((item) => <option key={item.vehicle_id} value={item.vehicle_id}>{item.label}</option>)}
          </select>
        </label>
        {!loading && !vehicle && !error && <p><Link href="/" className="text-[#337ab7] underline">Search for a model and add it to My Garage</Link> before recording maintenance.</p>}
        {vehicle && <>
          <section className="rounded border bg-white p-6">
            <h2 className="mb-4 text-xl font-medium">{editing === null ? 'Add maintenance' : 'Edit maintenance'}</h2>
            <form onSubmit={save}>
              <fieldset disabled={busy || loading} className="grid gap-4 disabled:opacity-60 sm:grid-cols-2">
                <label>Component (optional)
                  <select className={inputClass} value={form.component} onChange={(e) => setForm({ ...form, component: e.target.value })}>
                    <option value="">General maintenance</option>
                    {options.components.map((item) => <option key={item.component_id} value={item.component_id}>{item.component_name ?? `Component #${item.component_id}`}</option>)}
                  </select>
                </label>
                <label>Odometer mileage
                  <input className={inputClass} type="number" required min="0" max="2147483647" step="1" value={form.mileage}
                    onChange={(e) => setForm({ ...form, mileage: e.target.value })} />
                </label>
                <label>Service date
                  <input className={inputClass} type="date" required min="1000-01-01" max="9999-12-31" value={form.date}
                    onChange={(e) => setForm({ ...form, date: e.target.value })} />
                </label>
                <label className="sm:col-span-2">Description
                  <textarea className={inputClass} required maxLength={5000} rows={3} value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })} />
                </label>
                <div className="flex gap-3 sm:col-span-2">
                  <button className="rounded bg-[#337ab7] px-4 py-2 text-white" type="submit">{busy ? 'Saving…' : editing === null ? 'Add record' : 'Save changes'}</button>
                  {editing !== null && <button type="button" className="rounded border px-4 py-2" onClick={() => { setEditing(null); setForm(emptyForm); }}>Cancel edit</button>}
                </div>
              </fieldset>
            </form>
          </section>
          <section className="rounded border bg-white p-6" aria-busy={loading}>
            <h2 className="mb-4 text-xl font-medium">Service history</h2>
            {loading ? <p role="status">Loading records…</p> : records.length === 0 ? <p>No maintenance records yet.</p> :
              <ul className="space-y-4">{records.map((record) => (
                <li key={record.maintenance_id} className="rounded border p-4">
                  <p className="font-medium">{record.maintenance_date} · {record.mileage?.toLocaleString() ?? 'Unknown'} miles</p>
                  <p className="text-sm text-gray-600">{record.component_id === null ? 'General maintenance' : options.components.find((c) => c.component_id === record.component_id)?.component_name ?? `Component #${record.component_id}`}</p>
                  <p className="my-3 whitespace-pre-wrap break-words">{record.description}</p>
                  <div className="flex gap-4">
                    <button type="button" disabled={busy} className="text-[#337ab7] underline disabled:opacity-50" onClick={() => {
                      setEditing(record.maintenance_id);
                      setForm({ component: record.component_id === null ? '' : String(record.component_id), mileage: String(record.mileage ?? ''), date: record.maintenance_date ?? '', description: record.description ?? '' });
                      setNotice('');
                    }}>Edit</button>
                    <button type="button" disabled={busy} className="text-red-700 underline disabled:opacity-50" onClick={() => void remove(record)}>Delete</button>
                  </div>
                </li>
              ))}</ul>}
          </section>
        </>}
      </div>
    </main>
  );
}

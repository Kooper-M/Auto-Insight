'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import type { GarageVehicle } from '@/types/garage';

export default function GaragePage() {
  const [vehicles, setVehicles] = useState<GarageVehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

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
        <ul className="grid gap-4 sm:grid-cols-2">{vehicles.map((vehicle) => <li key={vehicle.vehicle_id} className="rounded border bg-white p-6 shadow-sm">
          <h2 className="text-xl font-medium">{vehicle.model_year ?? 'Unknown year'} {vehicle.make_name ?? 'Unknown make'} {vehicle.model ?? 'Unknown model'}</h2>
          <p className="mt-2 text-sm text-gray-600">Vehicle #{vehicle.vehicle_id} · VIN: {vehicle.vin ?? 'Not provided'}</p>
          <div className="mt-4 flex flex-wrap gap-4">
            <Link href={`/maintenance?vehicle_id=${vehicle.vehicle_id}`} className="text-[#337ab7] underline">Manage maintenance</Link>
            {vehicle.model_id !== null && <Link href={`/vehicles/${vehicle.model_id}`} className="text-[#337ab7] underline">View recalls</Link>}
          </div>
        </li>)}</ul>}
    </div>
  </main>;
}

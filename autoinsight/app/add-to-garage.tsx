'use client';

import Link from 'next/link';
import { useRef, useState } from 'react';

export default function AddToGarage({ modelId, label }: { modelId: number; label: string }) {
  const saving = useRef(false);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  async function add() {
    if (saving.current || saved) return;
    saving.current = true;
    setBusy(true); setError('');
    try {
      const response = await fetch('/api/garage', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ model_id: modelId }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? 'Unable to save vehicle.');
      setSaved(true);
    } catch (err) { setError(err instanceof Error ? err.message : 'Unable to save vehicle.'); }
    finally { saving.current = false; setBusy(false); }
  }

  return <div>
    <button type="button" disabled={busy || saved} onClick={() => void add()}
      aria-label={`Add ${label} to My Garage`}
      className="rounded bg-[#337ab7] px-4 py-2 text-white hover:bg-[#286090] disabled:opacity-60">
      {busy ? 'Adding…' : saved ? 'Added to garage' : 'Add to My Garage'}
    </button>
    {saved && <p role="status" className="mt-2 text-sm"><Link href="/garage" className="text-[#337ab7] underline">View My Garage</Link></p>}
    {error && <p role="alert" className="mt-2 max-w-xs text-sm text-red-700">{error}</p>}
  </div>;
}

'use client';

import { useCallback, useEffect, useState } from 'react';
import { signIn, signOut } from 'next-auth/react';
import { usePlanner } from '../../hooks/usePlanner';
import { snapshotSchema, type Snapshot } from '../../lib/snapshot';
import Sidebar from '../layout/Sidebar';

type Backup = { email: string; revision: number; snapshot: Snapshot | null; updatedAt: string | null };

export default function CloudSync() {
  const { state, setState, ready } = usePlanner();
  const [backup, setBackup] = useState<Backup | null>(null);
  const [status, setStatus] = useState<'loading' | 'signed-out' | 'ready' | 'unavailable'>('loading');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  const refresh = useCallback(async () => {
    setBusy(true);
    try {
      const res = await fetch('/api/planner', { cache: 'no-store' });
      const data = await res.json();
      if (res.status === 401) { setBackup(null); setStatus('signed-out'); setMessage(''); return; }
      if (!res.ok) { setBackup(null); setStatus('unavailable'); setMessage(data.error || 'Cloud is unavailable.'); return; }
      setBackup(data);
      setStatus('ready');
      setMessage('');
    } catch {
      setStatus('unavailable');
      setMessage('Could not connect to the server.');
    } finally { setBusy(false); }
  }, []);

  useEffect(() => { void refresh(); }, [refresh]);

  async function save() {
    if (!backup || !ready || busy) return;
    if (!confirm('Upload the planner data from this browser to ' + backup.email + '? ' +
        (backup.snapshot ? 'This will replace the current cloud backup.' : 'Your local data stays unchanged.'))) return;
    setBusy(true);
    try {
      const snapshot = localSnapshot();
      const res = await fetch('/api/planner', {
        method: 'PUT', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ revision: backup.revision, snapshot }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage(data.error || 'Could not save backup.');
        if (res.status === 409 || res.status === 401) setBackup(null);
        return;
      }
      setBackup(data);
      setMessage('Cloud backup saved.');
    } catch { setMessage('Could not save. Your local planner is unchanged.'); }
    finally { setBusy(false); }
  }

  function restoreSnapshot(snapshot: Snapshot) {
    const { theme, hiddenWidgets, ...planner } = snapshot;
    try {
      // Keep a recovery copy of the local planner before replacing it.
      localStorage.setItem('dayline-before-cloud-restore', JSON.stringify({
        ...state,
        theme: localStorage.getItem('dayline-theme') || 'lavender',
        hiddenWidgets: JSON.parse(localStorage.getItem('dayline-hidden') || '[]'),
      }));
      localStorage.setItem('dayline-theme', theme);
      localStorage.setItem('dayline-hidden', JSON.stringify(hiddenWidgets));
      localStorage.setItem('dayline-react', JSON.stringify(planner));
      document.documentElement.dataset.theme = theme;
      setState(planner);
      setMessage('Backup restored to this browser.');
    } catch { setMessage('Restore could not be completed. Check browser storage.'); }
  }

  function restore() {
    if (!backup?.snapshot || !ready || busy) return;
    if (confirm('Replace the planner in this browser with the cloud backup?')) restoreSnapshot(backup.snapshot);
  }

  function localSnapshot() {
    return {
      ...state,
      theme: localStorage.getItem('dayline-theme') || 'lavender',
      hiddenWidgets: JSON.parse(localStorage.getItem('dayline-hidden') || '[]'),
    };
  }

  async function importLocal(file: File) {
    if (file.size > 1000000) { setMessage('Backup is too large.'); return; }
    try {
      const parsed = snapshotSchema.safeParse({ theme: 'lavender', hiddenWidgets: [], ...JSON.parse(await file.text()) });
      if (!parsed.success) { setMessage('Not a valid Dayline backup.'); return; }
      if (confirm('Replace the planner in this browser with this backup?')) restoreSnapshot(parsed.data);
    } catch { setMessage('Could not read the backup.'); }
  }

  function exportLocal() {
    const blob = new Blob([JSON.stringify(localSnapshot(), null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'dayline-local-backup.json'; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return <><Sidebar/><main className="workspace-page">
    <header><h1>Cloud backup</h1><p>Save your planner to your Google account and restore it on another device.</p></header>
    <section className="glass" style={{ gridColumn: '1 / -1' }}>
      <h2>Account</h2>
      {status === 'loading' && <p>Checking connection…</p>}
      {status === 'signed-out' && <button onClick={() => void signIn('google', { redirectTo: '/sync' })}>Continue with Google</button>}
      {status === 'unavailable' && <p>Cloud setup is incomplete or the service is temporarily unavailable.</p>}
      {status === 'ready' && <><p>{backup?.email ?? 'Refresh your backup status.'}</p><button onClick={() => void signOut({ redirectTo: '/sync' })}>Sign out</button></>}
      <button style={{ marginLeft: 8 }} disabled={busy} onClick={() => void refresh()}>Refresh status</button>
    </section>
    <section className="glass">
      <h2>This browser</h2>
      <p>{state.tasks.length} tasks · {state.habits.length} habits</p>
      <button disabled={!ready} onClick={exportLocal}>Download local backup</button>
      <p><label>Import local backup <input type="file" accept="application/json,.json" disabled={!ready || busy} onChange={e => { const file = e.target.files?.[0]; if (file) void importLocal(file); e.target.value = ''; }}/></label></p><p>Browser data is separate from your cloud account.</p>
    </section>
    <section className="glass">
      <h2>Cloud backup</h2>
      <p>{backup?.snapshot ? 'Saved ' + new Date(backup.updatedAt || '').toLocaleString() : 'No backup loaded.'}</p>
      <button disabled={!backup || !ready || busy} onClick={() => void save()}>Save to cloud</button>{' '}
      <button disabled={!backup?.snapshot || !ready || busy} onClick={restore}>Restore here</button>
      <p>Backups are manual. Save before switching devices, then restore on the other device.</p>
    </section>
    {message && <p role="status" style={{ gridColumn: '1 / -1' }}>{message}</p>}
  </main></>;
}

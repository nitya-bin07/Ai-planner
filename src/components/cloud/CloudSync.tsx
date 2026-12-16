'use client';

import { useState } from 'react';
import { signIn, signOut } from 'next-auth/react';
import { usePlanner } from '../../hooks/usePlanner';
import { snapshotSchema, type Snapshot } from '../../lib/snapshot';
import Sidebar from '../layout/Sidebar';

function download(snapshot: Snapshot, filename: string) {
  const blob = new Blob([JSON.stringify(snapshot, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function CloudSync() {
  const { state, snapshot, ready, replace, status, message, email, pending, updatedAt,
    conflict, recovery, refresh, resolveConflict, pauseForSignOut, resume } = usePlanner();
  const [actionMessage, setActionMessage] = useState('');
  const [signing, setSigning] = useState(false);

  async function importLocal(file: File) {
    if (file.size > 1000000) { setActionMessage('Backup is too large.'); return; }
    try {
      const parsed = snapshotSchema.safeParse({ theme: 'lavender', hiddenWidgets: [], ...JSON.parse(await file.text()) });
      if (!parsed.success) { setActionMessage('Not a valid Dayline backup.'); return; }
      if (!confirm('Replace this planner with the backup? If signed in, the replacement will sync to your account.')) return;
      if (replace(parsed.data)) setActionMessage('Backup imported. It will sync if you are signed in.');
      else setActionMessage('Could not preserve your current planner. Download a backup before retrying.');
    } catch { setActionMessage('Could not read the backup.'); }
  }

  async function logout() {
    if (pending && !confirm('There are changes waiting to sync. They will remain cached in this browser for this account. Sign out anyway?')) return;
    setSigning(true);
    pauseForSignOut();
    try { await signOut({ redirectTo: '/login' }); }
    catch { resume(); setSigning(false); setActionMessage('Could not sign out. Try again.'); }
  }

  const description = {
    checking: 'Checking your account…',
    'signed-out': 'Sign in once to synchronize your planner across devices.',
    saving: 'Saving changes automatically…',
    synced: 'Your planner is up to date.',
    offline: 'Offline. Your edits are kept on this device.',
    conflict: 'Two versions need your review.',
    error: 'Cloud sync is temporarily unavailable. Your planner remains usable locally.',
  }[status];

  return <><Sidebar/><main className="workspace-page">
    <header><h1>Cloud sync</h1><p>Keep your planner in sync across your devices.</p></header>
    <section className="glass cloud-account" style={{ gridColumn: '1 / -1' }}>
      <h2>Account</h2>
      {email && <p className="cloud-email">{email}</p>}
      <p role="status">{description}</p>
      {updatedAt && status === 'synced' && <p>Last saved {new Date(updatedAt).toLocaleString()}</p>}
      <div className="cloud-actions">
        {status === 'signed-out' && <button disabled={signing} onClick={()=>void signIn('google', {redirectTo:'/sync'})}>Continue with Google</button>}
        {email && <button disabled={signing} onClick={()=>void logout()}>Sign out</button>}
        <button className="secondary-button" onClick={refresh}>Check now</button>
      </div>
    </section>
    {conflict && <section className="glass conflict-card" style={{ gridColumn: '1 / -1' }}>
      <h2>Choose a version</h2>
      <p>This browser and the cloud both have different data. Automatic saving is paused until you choose. The replaced version will be kept as a local recovery copy.</p>
      <p>This browser: {snapshot.tasks.length} tasks · {snapshot.habits.length} habits</p>
      <p>Cloud: {conflict.snapshot?.tasks.length ?? 0} tasks · {conflict.snapshot?.habits.length ?? 0} habits{conflict.updatedAt ? ' · updated '+new Date(conflict.updatedAt).toLocaleString() : ''}</p>
      <div className="cloud-actions">
        <button onClick={()=>{if(confirm('Replace this browser with the cloud version?'))resolveConflict('cloud')}}>Use cloud version</button>
        <button className="secondary-button" onClick={()=>{if(confirm('Replace the cloud version with this browser’s planner?'))resolveConflict('local')}}>Keep this browser</button>
        {conflict.snapshot && <button className="secondary-button" onClick={()=>download(conflict.snapshot!, 'dayline-cloud-conflict.json')}>Download cloud version</button>}
      </div>
    </section>}
    <section className="glass">
      <h2>This browser</h2>
      <p>{state.tasks.length} tasks · {state.habits.length} habits</p>
      <button disabled={!ready} onClick={()=>download(snapshot, 'dayline-local-backup.json')}>Download local backup</button>
      <p><label>Import local backup <input type="file" accept="application/json,.json" disabled={!ready} onChange={e=>{const file=e.target.files?.[0]; if(file)void importLocal(file);e.target.value='';}}/></label></p>
    </section>
    <section className="glass">
      <h2>Automatic sync</h2>
      <p>{email ? 'On for this account. Edits are saved automatically, and other devices are checked when you return to the app.' : 'Available after Google sign-in.'}</p>
      <p>{pending ? 'There are changes waiting to sync.' : 'Manual uploads and restores are no longer required.'}</p>
      {recovery && <button className="secondary-button" onClick={()=>download(recovery,'dayline-recovery.json')}>Download recovery copy</button>}
    </section>
    {(message || actionMessage) && <p role="status" style={{ gridColumn: '1 / -1' }}>{message || actionMessage}</p>}
  </main></>;
}

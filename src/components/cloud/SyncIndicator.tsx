'use client';
import Link from 'next/link';
import { usePlanner } from '../../hooks/usePlanner';
export default function SyncIndicator() {
  const { status, pending } = usePlanner();
  const labels = {
    checking: 'Connecting…', 'signed-out': 'Local only · Sign in', saving: 'Saving…',
    synced: 'All changes saved', offline: pending ? 'Offline · changes pending' : 'Offline',
    conflict: 'Review sync conflict', error: 'Cloud unavailable',
  };
  return <Link href="/sync" className="sync-indicator" data-status={status} title="Manage cloud synchronization">
    <span className="sync-dot" aria-hidden="true"/><span role="status">{labels[status]}</span>
  </Link>;
}

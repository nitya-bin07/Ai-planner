'use client';

import { createContext, useCallback, useContext, useEffect, useRef, useState, type Dispatch, type ReactNode, type SetStateAction } from 'react';
import { ownerSchema, snapshotSchema, type Snapshot } from '../../lib/snapshot';
import { acknowledge, emptySnapshot, freshWorkspace, reconcile, sameSnapshot, type CloudRecord, type Workspace } from '../../lib/sync';
import {dateKey,type Planner} from '../../types/planner';
import {achievement} from '../../lib/achievement';

type Status = 'checking' | 'signed-out' | 'saving' | 'synced' | 'offline' | 'conflict' | 'error';
type SyncContext = {
  state: Planner; setState: Dispatch<SetStateAction<Planner>>; ready: boolean;
  snapshot: Snapshot; replace: (snapshot: Snapshot) => boolean;
  theme: Snapshot['theme']; setTheme: (theme: Snapshot['theme']) => void;
  hidden: string[]; setHidden: (hidden: string[]) => void;
  status: Status; message: string; email: string | null; updatedAt: string | null;
  pending: boolean; conflict: CloudRecord | null; recovery: Snapshot | null;
  refresh: () => void; resolveConflict: (choice: 'cloud' | 'local') => void;
  pauseForSignOut: () => void; resume: () => void;
};

const Context = createContext<SyncContext | null>(null);
const ACTIVE = 'dayline-active-owner-v2';
const GUEST = 'dayline-guest-v2';
const accountKey = (owner: string) => 'dayline-account-v2:' + owner;
const recoveryKey = (owner: string | null) => 'dayline-recovery-v2:' + (owner ?? 'guest');
const cacheKey = (owner: string | null) => owner ? accountKey(owner) : GUEST;
const draftKey = (owner: string | null) => 'dayline-tab-draft-v2:' + (owner ?? 'guest');
const validOwner = (value: unknown): value is string => ownerSchema.safeParse(value).success;

function readWorkspace(owner: string | null): Workspace | null {
  try {
    let draft: string | null = null;
    try { draft = sessionStorage.getItem(draftKey(owner)); } catch {}
    const raw = draft || localStorage.getItem(cacheKey(owner));
    if (!raw) return null;
    const saved = JSON.parse(raw);
    const result = snapshotSchema.safeParse(saved.snapshot);
    if (!result.success || saved.owner !== owner || typeof saved.dirty !== 'boolean' ||
        !(saved.revision === null || Number.isInteger(saved.revision) && saved.revision >= 0)) return null;
    return { owner, snapshot: result.data, revision: saved.revision, dirty: saved.dirty };
  } catch { return null; }
}

function readGuest(): Workspace {
  const existing = readWorkspace(null);
  if (existing) return existing;
  try {
    const parsed = snapshotSchema.safeParse({
      ...emptySnapshot, ...JSON.parse(localStorage.getItem('dayline-react') || '{}'),
      theme: localStorage.getItem('dayline-theme') || 'lavender',
      hiddenWidgets: JSON.parse(localStorage.getItem('dayline-hidden') || '[]'),
    });
    if (parsed.success) return { ...freshWorkspace(), snapshot: parsed.data };
  } catch {}
  // Keep the original legacy keys untouched if their data cannot be migrated.
  return freshWorkspace();
}

function readRecovery(owner: string | null): Snapshot | null {
  try {
    const result = snapshotSchema.safeParse(JSON.parse(localStorage.getItem(recoveryKey(owner)) || 'null'));
    return result.success ? result.data : null;
  } catch { return null; }
}

function readCloud(data: unknown): CloudRecord {
  if (!data || typeof data !== 'object') throw new Error('Invalid cloud response.');
  const c = data as Record<string, unknown>;
  const snapshot = c.snapshot === null ? null : snapshotSchema.parse(c.snapshot);
  if (!validOwner(c.owner) || typeof c.email !== 'string' ||
      typeof c.revision !== 'number' || !Number.isInteger(c.revision) || c.revision < 0 ||
      !(c.updatedAt === null || typeof c.updatedAt === 'string')) throw new Error('Invalid cloud response.');
  return { owner: c.owner, email: c.email, revision: c.revision, snapshot, updatedAt: c.updatedAt };
}

export function PlannerProvider({ children }: { children: ReactNode }) {
  const current = useRef<Workspace>(freshWorkspace());
  const [workspace, setWorkspace] = useState<Workspace>(current.current);
  const [ready, setReady] = useState(false);
  const [status, setStatus] = useState<Status>('checking');
  const [message, setMessage] = useState('');
  const [email, setEmail] = useState<string | null>(null);
  const [updatedAt, setUpdatedAt] = useState<string | null>(null);
  const [conflict, setConflict] = useState<CloudRecord | null>(null);
  const [recovery, setRecovery] = useState<Snapshot | null>(null);
  const initialized = useRef(false);
  const busy = useRef(false);
  const queued = useRef(false);
  const paused = useRef(false);
  const epoch = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const runRef = useRef<() => Promise<void>>(async () => {});
  const storageFailed = useRef(false);

  const schedule = useCallback((delay = 900) => {
    if (paused.current) return;
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => { timer.current = null; void runRef.current(); }, delay);
  }, []);

  const persist = useCallback((next: Workspace) => {
    try {
      const serialized = JSON.stringify(next);
      // A tab's own pending draft survives a refresh even when another tab
      // saves to the shared browser cache. Cloud revision checks arbitrate writes.
      if (next.dirty) {
        try { sessionStorage.setItem(draftKey(next.owner), serialized); } catch {}
      } else {
        try { sessionStorage.removeItem(draftKey(next.owner)); } catch {}
      }
      localStorage.setItem(cacheKey(next.owner), serialized);
      if (next.owner) localStorage.setItem(ACTIVE, next.owner);
      else localStorage.removeItem(ACTIVE);
      storageFailed.current = false;
    } catch {
      storageFailed.current = true;
      setMessage('Browser storage is full or unavailable. Keep this tab open and download a local backup.');
    }
  }, []);

  const commit = useCallback((next: Workspace, force = false) => {
    const previous = current.current;
    if (!force && previous.owner === next.owner && previous.revision === next.revision &&
        previous.dirty === next.dirty && sameSnapshot(previous.snapshot, next.snapshot)) return;
    const changedOwner = current.current.owner !== next.owner;
    current.current = next;
    setWorkspace(next);
    persist(next);
    document.documentElement.dataset.theme = next.snapshot.theme;
    if (changedOwner) setRecovery(readRecovery(next.owner));
  }, [persist]);

  const preserve = useCallback((owner: string | null, snapshot: Snapshot) => {
    try {
      localStorage.setItem(recoveryKey(owner), JSON.stringify(snapshot));
      setRecovery(snapshot);
      return true;
    } catch {
      setMessage('Could not create a recovery copy. Download a local backup before replacing your data.');
      return false;
    }
  }, []);

  // The anonymous workspace is distinct from every authenticated account.
  const detach = useCallback(() => {
    if (current.current.owner) commit(readGuest());
    setEmail(null);
    setUpdatedAt(null);
    setConflict(null);
  }, [commit]);

  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;
    let owner: string | null = null;
    try { const value = localStorage.getItem(ACTIVE); if (validOwner(value)) owner = value; } catch {}
    const initial = (owner && readWorkspace(owner)) || readGuest();
    commit(initial, true);
    setRecovery(readRecovery(initial.owner));
    setReady(true);
    schedule(0);
  }, [commit, schedule]);

  const mutate = useCallback((update: (previous: Snapshot) => Snapshot) => {
    if (!initialized.current) return;
    const previous = current.current;
    const parsed = snapshotSchema.safeParse(update(previous.snapshot));
    if (!parsed.success) {
      setMessage('This edit exceeds the planner limits and was not applied.');
      if (previous.owner) setStatus('error');
      return;
    }
    const next = parsed.data;
    if (sameSnapshot(previous.snapshot, next)) return;
    commit({ ...previous, snapshot: next, dirty: true });
    if (previous.owner) {
      if (!navigator.onLine) setStatus('offline');
      else setStatus(old => old === 'conflict' ? old : 'saving');
      schedule();
    }
  }, [commit, schedule]);

  const setState: Dispatch<SetStateAction<Planner>> = useCallback(action => {
    const before=current.current.snapshot;
    mutate(old => {
      const { theme, hiddenWidgets, ...planner } = old;
      const next = typeof action === 'function' ? action(planner) : action;
      return { ...next, theme, hiddenWidgets };
    });
    if(before!==current.current.snapshot){const text=achievement(before,current.current.snapshot,dateKey());if(text)window.dispatchEvent(new CustomEvent('dayline-achievement',{detail:{text}}));}
  }, [mutate]);

  const run = useCallback(async () => {
    if (!initialized.current || paused.current) return;
    if (busy.current) { queued.current = true; return; }
    if (!navigator.onLine) {
      setStatus('offline');
      if (!storageFailed.current) setMessage('Offline. Changes stay in this browser and sync when you reconnect.');
      return;
    }
    busy.current = true;
    const generation = epoch.current;
    const stale = () => generation !== epoch.current || paused.current;
    try {
      const response = await fetch('/api/planner', { cache: 'no-store', signal: AbortSignal.timeout(20000) });
      if (stale()) return;
      if (response.status === 401) {
        detach();
        setStatus('signed-out');
        if (!storageFailed.current) setMessage('');
        return;
      }
      if (!response.ok) {
        const error = await response.json().catch(() => null);
        if (stale()) return;
        setStatus('error');
        if (!storageFailed.current) setMessage(error?.error || 'Cloud unavailable; your changes stay on this device.');
        return;
      }
      const remote = readCloud(await response.json());
      if (stale()) return;
      setEmail(remote.email);
      setUpdatedAt(remote.updatedAt);
      let local = current.current;
      if (local.owner !== remote.owner) {
        const guest = local.owner === null ? local : null;
        const cached = readWorkspace(remote.owner);
        local = cached || {
          ...freshWorkspace(remote.owner),
          snapshot: guest?.snapshot ?? emptySnapshot,
          dirty: Boolean(guest && !sameSnapshot(guest.snapshot, emptySnapshot)),
        };
        // Only a first sign-in may migrate anonymous data. Other accounts
        // always load their own cache/cloud, never the last account's data.
        commit(local);
        if (!cached && guest && !sameSnapshot(guest.snapshot, emptySnapshot)) {
          // The account cache now holds the draft; save the guest original too.
          if (preserve(remote.owner, guest.snapshot)) {
            try { localStorage.setItem(GUEST, JSON.stringify(freshWorkspace())); sessionStorage.removeItem(draftKey(null)); } catch {}
          }
        }
      }
      const result = reconcile(local, remote);
      if (result.kind === 'conflict') {
        setConflict(remote);
        setStatus('conflict');
        if (!storageFailed.current) setMessage('This browser and the cloud have different changes. Choose which version to keep.');
        return;
      }
      setConflict(null);
      if (result.kind === 'pull' && !sameSnapshot(local.snapshot, emptySnapshot)) {
        // Preserve the previous local version before adopting a newer cloud copy.
        if (!preserve(local.owner, local.snapshot)) { setStatus('error'); return; }
      }
      commit(result.workspace);
      if (result.kind !== 'push') {
        setStatus('synced');
        if (!storageFailed.current) setMessage('');
        return;
      }
      const sent = result.workspace;
      setStatus('saving');
      const parsed = snapshotSchema.safeParse(sent.snapshot);
      if (!parsed.success) {
        setStatus('error');
        setMessage('Some planner data exceeds the sync limits. Download a local backup before editing it.');
        return;
      }
      const saved = await fetch('/api/planner', {
        method: 'PUT', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ owner: sent.owner, revision: sent.revision, snapshot: parsed.data }),
        signal: AbortSignal.timeout(30000),
      });
      if (stale()) return;
      if (saved.status === 409 || saved.status === 401 || saved.status === 403) {
        // Refresh the latest revision/account; never retry a stale write blindly.
        queued.current = true;
        if (saved.status === 403) {
          const data = await saved.json().catch(() => null);
          if (data?.error !== 'Account changed. Refresh before saving.') {
            queued.current = false;
            setStatus('error'); setMessage(data?.error || 'Cloud save was rejected.'); return;
          }
        }
        return;
      }
      const data = await saved.json().catch(() => null);
      if (stale()) return;
      if (!saved.ok) {
        setStatus('error');
        if (!storageFailed.current) setMessage(data?.error || 'Cloud save failed. Your local data is unchanged.');
        return;
      }
      const remoteSaved = readCloud(data);
      const next = acknowledge(sent, current.current, remoteSaved);
      commit(next);
      setUpdatedAt(remoteSaved.updatedAt);
      setStatus(next.dirty ? 'saving' : 'synced');
      if (!storageFailed.current) setMessage('');
      if (next.dirty) queued.current = true;
    } catch {
      if (!stale()) {
        setStatus(navigator.onLine ? 'error' : 'offline');
        if (!storageFailed.current) setMessage('Could not reach cloud sync. Changes are kept locally and will retry.');
      }
    } finally {
      busy.current = false;
      if (queued.current) { queued.current = false; schedule(); }
    }
  }, [commit, detach, preserve, schedule]);

  useEffect(() => { runRef.current = run; }, [run]);
  useEffect(() => {
    const trigger = () => schedule(0);
    const visible = () => { if (document.visibilityState === 'visible') schedule(0); };
    const offline = () => { setStatus('offline'); if (!storageFailed.current) setMessage('Offline. Changes stay in this browser.'); };
    const otherTab = (event: StorageEvent) => {
      if (event.key === ACTIVE || event.key === cacheKey(current.current.owner)) schedule(300);
    };
    const poll = setInterval(visible, 30000);
    // Restore the initial check after React dev-mode effect cleanup.
    schedule(0);
    window.addEventListener('online', trigger);
    window.addEventListener('offline', offline);
    window.addEventListener('focus', trigger);
    window.addEventListener('storage', otherTab);
    document.addEventListener('visibilitychange', visible);
    return () => {
      clearInterval(poll);
      if (timer.current) clearTimeout(timer.current);
      window.removeEventListener('online', trigger);
      window.removeEventListener('offline', offline);
      window.removeEventListener('focus', trigger);
      window.removeEventListener('storage', otherTab);
      document.removeEventListener('visibilitychange', visible);
    };
  }, [schedule]);

  const resolveConflict = useCallback((choice: 'cloud' | 'local') => {
    if (!conflict || busy.current || current.current.owner !== conflict.owner) return;
    const local = current.current;
    if (choice === 'cloud') {
      if (!preserve(local.owner, local.snapshot)) return;
      commit({ owner: conflict.owner, snapshot: conflict.snapshot ?? emptySnapshot, revision: conflict.revision, dirty: false });
    } else {
      if (conflict.snapshot && !preserve(local.owner, conflict.snapshot)) return;
      commit({ ...local, revision: conflict.revision, dirty: true });
    }
    setConflict(null);
    setStatus(choice === 'local' ? 'saving' : 'synced');
    if (!storageFailed.current) setMessage('');
    schedule(0);
  }, [commit, conflict, preserve, schedule]);

  const pauseForSignOut = useCallback(() => {
    paused.current = true;
    epoch.current++;
    if (timer.current) clearTimeout(timer.current);
    detach();
    setStatus('signed-out');
  }, [detach]);
  const resume = useCallback(() => { paused.current = false; schedule(0); }, [schedule]);

  return <Context.Provider value={{
    state: workspace.snapshot, setState, ready, snapshot: workspace.snapshot,
    replace: snapshot => {
      const local = current.current;
      if (!preserve(local.owner, local.snapshot)) return false;
      mutate(() => snapshot);
      return true;
    },
    theme: workspace.snapshot.theme, setTheme: theme => mutate(s => ({ ...s, theme })),
    hidden: workspace.snapshot.hiddenWidgets, setHidden: hiddenWidgets => mutate(s => ({ ...s, hiddenWidgets })),
    status, message, email, updatedAt, pending: workspace.dirty && Boolean(workspace.owner),
    conflict, recovery, refresh: () => schedule(0), resolveConflict, pauseForSignOut, resume,
  }}>{children}</Context.Provider>;
}

export function usePlanner() {
  const context = useContext(Context);
  if (!context) throw new Error('PlannerProvider is missing.');
  return context;
}

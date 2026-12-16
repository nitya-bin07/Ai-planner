import type { Snapshot } from './snapshot';

export type Workspace = {
  owner: string | null;
  snapshot: Snapshot;
  revision: number | null;
  dirty: boolean;
};

export type CloudRecord = {
  owner: string;
  email: string;
  revision: number;
  snapshot: Snapshot | null;
  updatedAt: string | null;
};

export const emptySnapshot: Snapshot = {
  tasks: [], habits: [], water: {}, reading: {}, notes: '', goals: '',
  theme: 'lavender', hiddenWidgets: [],
};

export function freshWorkspace(owner: string | null = null): Workspace {
  return { owner, snapshot: emptySnapshot, revision: null, dirty: false };
}

// Database query order is not a change in the planner. Normalize ordering
// only for comparison; retain the original snapshot for display and storage.
export function sameSnapshot(a: Snapshot, b: Snapshot): boolean {
  const sorted = (x: Record<string, number>) => Object.entries(x).sort(([a], [b]) => a.localeCompare(b));
  const canonical = (x: Snapshot) => JSON.stringify({
    life: x.life && [x.life.profile?.name,x.life.analyticsHidden?.slice().sort(),x.life.taskCategories?.slice().sort(),x.life.taskDetails?.slice().sort((a,b)=>a.id.localeCompare(b.id)).map(t=>[t.id,t.priority,t.category,t.subtasks.map(s=>[s.id,s.name,s.done])]),x.life.journal?.slice().sort((a,b)=>a.day.localeCompare(b.day)).map(j=>[j.day,j.morning,j.evening,j.gratitude,j.diary,j.photo]),x.life.goalItems?.map(g=>[g.id,g.name,g.category,g.deadline,g.mode,g.target,g.value,g.unit,g.steps.map(t=>[t.id,t.name,t.done])]),x.life.habitMetrics?.slice().sort((a,b)=>a.id.localeCompare(b.id)).map(m=>[m.id,m.target,m.unit,m.start,sorted(m.values)]),sorted(x.life.mood ?? {}), sorted(x.life.energy ?? {}), sorted(x.life.sleep ?? {}),
      x.life.layout?.map(w=>[w.title,w.width]), x.life.balance, x.life.visionYears?.slice().sort((a,b)=>a.year-b.year).map(v=>[v.year,v.word,v.reflection,v.balance]), x.life.vision?.map(v => [v.id,v.name,v.year,v.done,v.image])],
    notes: x.notes, goals: x.goals, theme: x.theme,
    tasks: [...x.tasks].sort((a,b) => a.id.localeCompare(b.id)).map(t => [t.id,t.name,t.date,t.time,t.duration,t.done]),
    habits: [...x.habits].sort((a,b) => a.id.localeCompare(b.id)).map(h => [h.id,h.name,[...h.days].sort()]),
    water: sorted(x.water).filter(([,v]) => v !== 0),
    reading: sorted(x.reading).filter(([,v]) => v !== 0),
    hiddenWidgets: [...x.hiddenWidgets].sort(),
  });
  return canonical(a) === canonical(b);
}

export type Reconciliation =
  | { kind: 'synced' | 'push' | 'pull'; workspace: Workspace }
  | { kind: 'conflict' };

// Three cases: a clean device follows cloud, a dirty device saves against its
// last known revision, and simultaneously changed versions require a choice.
export function reconcile(local: Workspace, remote: CloudRecord): Reconciliation {
  if (local.owner !== remote.owner) return { kind: 'conflict' };
  const cloud = remote.snapshot ?? emptySnapshot;
  if (sameSnapshot(local.snapshot, cloud)) {
    return { kind: 'synced', workspace: { ...local, revision: remote.revision, dirty: false } };
  }
  if (local.revision === null) {
    if (remote.snapshot === null) return { kind: 'push', workspace: { ...local, revision: 0, dirty: true } };
    if (sameSnapshot(local.snapshot, emptySnapshot)) {
      return { kind: 'pull', workspace: { owner: remote.owner, snapshot: cloud, revision: remote.revision, dirty: false } };
    }
    return { kind: 'conflict' };
  }
  // Never silently discard a nonempty workspace when a server revision rolls back.
  if (remote.revision < local.revision) return { kind: 'conflict' };
  if (local.dirty) {
    return remote.revision === local.revision
      ? { kind: 'push', workspace: local }
      : { kind: 'conflict' };
  }
  return { kind: 'pull', workspace: { owner: remote.owner, snapshot: cloud, revision: remote.revision, dirty: false } };
}

export function acknowledge(sent: Workspace, current: Workspace, remote: CloudRecord): Workspace {
  if (current.owner !== sent.owner || remote.owner !== sent.owner) return current;
  // Edits made during a write stay dirty and are sent using the new revision.
  return {
    ...current,
    revision: remote.revision,
    dirty: !sameSnapshot(current.snapshot, remote.snapshot ?? sent.snapshot),
  };
}

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { acknowledge, emptySnapshot, freshWorkspace, reconcile, sameSnapshot, type CloudRecord, type Workspace } from '../src/lib/sync.ts';
import { syncSaveSchema } from '../src/lib/snapshot.ts';

const owner = 'google:123';
const draft = (notes: string) => ({ ...emptySnapshot, notes });
const remote = (revision: number, notes: string | null): CloudRecord => ({
  owner, email: 'person@example.test', revision, snapshot: notes === null ? null : draft(notes), updatedAt: null,
});
const local = (revision: number | null, notes: string, dirty: boolean): Workspace => ({
  owner, revision, snapshot: draft(notes), dirty,
});

test('first clean device loads existing cloud planner', () => {
  const decision = reconcile(freshWorkspace(owner), remote(7, 'cloud'));
  assert.equal(decision.kind, 'pull');
  if (decision.kind === 'pull') assert.equal(decision.workspace.snapshot.notes, 'cloud');
});
test('first local planner uploads only when cloud has no data', () => {
  assert.equal(reconcile(local(null, 'local', true), remote(0, null)).kind, 'push');
  assert.equal(reconcile(local(null, 'local', true), remote(2, 'cloud')).kind, 'conflict');
});
test('equal existing manual backup adopts cloud revision without another write', () => {
  const decision = reconcile(local(null, 'same', true), remote(9, 'same'));
  assert.equal(decision.kind, 'synced');
  if (decision.kind === 'synced') assert.deepEqual([decision.workspace.revision, decision.workspace.dirty], [9, false]);
});
test('offline edits upload when the cloud revision is unchanged', () => {
  assert.equal(reconcile(local(4, 'offline', true), remote(4, 'previous')).kind, 'push');
});
test('clean device receives newer changes but dirty device pauses', () => {
  assert.equal(reconcile(local(4, 'old', false), remote(5, 'new')).kind, 'pull');
  assert.equal(reconcile(local(4, 'different offline edit', true), remote(5, 'new')).kind, 'conflict');
});
test('cloud rollback and different account never overwrite local drafts', () => {
  assert.equal(reconcile(local(5, 'previous', false), remote(0, null)).kind, 'conflict');
  assert.equal(reconcile({ ...local(5, 'private', true), owner: 'google:other' }, remote(5, 'cloud')).kind, 'conflict');
});
test('edits during save retain the newer local content and revision', () => {
  const saved = acknowledge(local(4, 'sent', true), local(4, 'typed while saving', true), remote(5, 'sent'));
  assert.equal(saved.snapshot.notes, 'typed while saving');
  assert.equal(saved.revision, 5);
  assert.equal(saved.dirty, true);
  assert.equal(acknowledge(local(4,'sent',true), local(4,'sent',true), remote(5,'sent')).dirty, false);
});
test('acknowledgement cannot alter another account workspace', () => {
  const other = { ...local(1, 'different account', true), owner: 'google:other' };
  assert.equal(acknowledge(local(4, 'sent', true), other, remote(5, 'sent')), other);
});
test('query ordering does not create phantom changes', () => {
  const a = { ...emptySnapshot, habits: [{id:'1',name:'Read',days:['2026-12-15','2026-12-16']},{id:'2',name:'Run',days:[]}], hiddenWidgets:['Reading','Notes'], water:{'2026-12-16':2,'2026-12-15':0} };
  const b = { ...a, habits: [...a.habits].reverse().map(h=>({...h,days:[...h.days].reverse()})), hiddenWidgets:[...a.hiddenWidgets].reverse(), water:{'2026-12-16':2} };
  assert.ok(sameSnapshot(a,b));
});
test('automatic writes require an account owner as well as a revision', () => {
  assert.equal(syncSaveSchema.safeParse({revision:0,snapshot:emptySnapshot}).success, false);
  assert.equal(syncSaveSchema.safeParse({owner:'google:123',revision:0,snapshot:emptySnapshot}).success, true);
});

test('wellness and vision changes trigger sync and validate on import',()=>{
  const life={sleep:{'2026-12-16':7.5},balance:[1,2,3,4,5,6],vision:[{id:'g',name:'Learn',year:2027,done:false}]};
  const snapshot={...emptySnapshot,life};
  assert.equal(sameSnapshot(snapshot,emptySnapshot),false);
  assert.equal(sameSnapshot(snapshot,{...snapshot,life:{...life,balance:[1,2,3,4,5,7]}}),false);
  assert.deepEqual(syncSaveSchema.parse({revision:1,owner,snapshot}).snapshot,snapshot);
  assert.equal(syncSaveSchema.safeParse({revision:1,owner,snapshot:{...snapshot,life:{mood:{'2026-12-16':6}}}}).success,false);
});

test('first-time setup distinguishes a skipped profile from a new guest and syncs the preferred name',()=>{
  const skipped={...emptySnapshot,life:{profile:{name:''}}};
  const personal={...emptySnapshot,life:{profile:{name:'Nitya'}}};
  assert.equal(sameSnapshot(skipped,emptySnapshot),false);
  assert.equal(sameSnapshot(personal,skipped),false);
  assert.deepEqual(syncSaveSchema.parse({owner,revision:0,snapshot:personal}).snapshot,personal);
  assert.equal(syncSaveSchema.safeParse({owner,revision:0,snapshot:{...emptySnapshot,life:{profile:{name:'x'.repeat(41)}}}}).success,false);
});

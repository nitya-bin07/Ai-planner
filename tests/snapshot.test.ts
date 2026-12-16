import { test } from 'node:test';
import assert from 'node:assert/strict';
import { saveSchema } from '../src/lib/snapshot.ts';

const valid = {
  revision: 0,
  snapshot: {
    tasks: [{ id: 't1', name: 'Study', date: '2026-12-16', time: '09:00', duration: 30, done: false }],
    habits: [{ id: 'h1', name: 'Read', days: ['2026-12-16'] }],
    water: { '2026-12-16': 1 }, reading: { '2026-12-16': 10 },
    notes: '', goals: '', theme: 'lavender', hiddenWidgets: [],
  },
};
test('valid snapshot is accepted', () => assert.equal(saveSchema.safeParse(valid).success, true));
test('invalid dates and durations are rejected', () => {
  const candidate = structuredClone(valid);
  candidate.snapshot.tasks[0].date = '2026-02-30';
  candidate.snapshot.tasks[0].duration = -1;
  assert.equal(saveSchema.safeParse(candidate).success, false);
});
test('duplicate IDs and daily checkins are rejected', () => {
  const candidate = structuredClone(valid);
  candidate.snapshot.tasks.push(candidate.snapshot.tasks[0]);
  candidate.snapshot.habits[0].days.push('2026-12-16');
  assert.equal(saveSchema.safeParse(candidate).success, false);
});
test('client supplied ownership is stripped', () => {
  const parsed = saveSchema.parse({ ...valid, userId: 'victim', snapshot: {...valid.snapshot, tasks: [{...valid.snapshot.tasks[0], userId: 'victim'}]}});
  assert.equal('userId' in parsed, false);
  assert.equal('userId' in parsed.snapshot.tasks[0], false);
});
test('negative revision is rejected', () => assert.equal(saveSchema.safeParse({...valid, revision: -1}).success, false));

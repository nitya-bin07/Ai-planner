import {test} from 'node:test';import assert from 'node:assert/strict';import {shift,span,streakStats,ratio,loggedValue} from '../src/lib/habits.ts';
test('calendar respects leap years',()=>{assert.equal(shift('2028-02-28',1),'2028-02-29');assert.equal(span('2028-01-01','2028-12-31').length,366)});
test('streaks ignore duplicates and future checks',()=>{assert.deepEqual(streakStats(['2026-12-14','2026-12-15','2026-12-15','2026-12-18'],'2026-12-16'),{best:2,current:2})});
test('old checks retain their completion and partial values are preserved',()=>{assert.equal(loggedValue(['2026-12-16'],{},'2026-12-16',8),8);assert.equal(loggedValue([],{'2026-12-16':3},'2026-12-16',8),3);assert.equal(ratio(3,4),75)});

import {test} from 'node:test';
import assert from 'node:assert/strict';
import {schedule,repeatDates} from '../src/lib/schedule.ts';
const task=(id:string,duration:number,time='',done=false)=>({id,name:id,date:'2026-12-16',time,duration,done});
test('repeats cross year and leap day boundaries',()=>{
  assert.deepEqual(repeatDates('2026-12-28',7,2),['2026-12-28','2027-01-04']);
  assert.equal(repeatDates('2028-02-28',1,2)[1],'2028-02-29')
});
test('fills gaps, preserves bookings, skips completed and oversized items',()=>{
  const result=schedule([task('busy',60,'10:00'),task('a',90),task('b',60),task('c',300),task('d',15,'',true)],540,750);
  assert.deepEqual(result.map(t=>[t.id,t.time]),[['b','09:00'],['a','11:00']])
});
test('priority cannot duplicate tasks or create new tasks',()=>{
  assert.deepEqual(schedule([task('a',30),task('b',30)],540,600,[1,1,99]).map(t=>t.id),['b','a'])
})

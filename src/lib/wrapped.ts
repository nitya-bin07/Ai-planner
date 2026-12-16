import type {Planner} from '../types/planner';
import {shift,streakStats} from './habits';
export type Range='Week'|'Month'|'Year';
export function bounds(day:string,range:Range){
 const y=Number(day.slice(0,4)),m=Number(day.slice(5,7));
 if(range==='Week'){const start=shift(day,-((new Date(day+'T12:00:00Z').getUTCDay()+6)%7));return {start,end:shift(start,6)}}
 return range==='Year'?{start:day.slice(0,4)+'-01-01',end:day.slice(0,4)+'-12-31'}:{start:day.slice(0,7)+'-01',end:new Date(Date.UTC(y,m,0,12)).toISOString().slice(0,10)}
}
export function recap(s:Planner,start:string,end:string,today:string){
 const within=(d:string)=>d>=start&&d<=end&&d<=today;
 const tasks=s.tasks.filter(t=>within(t.date)),done=tasks.filter(t=>t.done);
 const habits=s.habits.map(h=>({name:h.name,days:[...new Set(h.days)].filter(within)}));
 const checks=habits.reduce((n,h)=>n+h.days.length,0);
 const active=new Set([...done.map(t=>t.date),...habits.flatMap(h=>h.days)]);
 const sum=(v:Record<string,number>)=>Object.entries(v).filter(([d])=>within(d)).reduce((n,[,x])=>n+x,0);
 const journals=(s.life?.journal??[]).filter(j=>within(j.day));
 const moods=Object.entries(s.life?.mood??{}).filter(([d])=>within(d)).map(([,v])=>v);
 const top=habits.filter(h=>h.days.length).sort((a,b)=>b.days.length-a.days.length)[0];
 const best=Math.max(0,...habits.map(h=>streakStats(h.days,end<today?end:today).best));
 return {planned:tasks.length,completed:done.length,minutes:done.reduce((n,t)=>n+t.duration,0),checks,active:active.size,pages:sum(s.reading),water:sum(s.water),journals:journals.length,mood:moods.length?moods.reduce((a,b)=>a+b,0)/moods.length:null,top:top?.name??null,topCount:top?.days.length??0,best};
}
export function letter(r:ReturnType<typeof recap>){
 if(!r.planned&&!r.checks&&!r.pages&&!r.water&&!r.journals&&r.mood===null)return 'There are no recorded activities for this period yet. You can begin with one small action and build from there.';
 return 'Dear me,\n\nIn this chapter, I recorded '+r.completed+' completed tasks, '+r.checks+' habit check-ins and '+r.journals+' journal entries. '+(r.top?'My most recorded habit was '+r.top+'. ':'')+'These records are a reminder of what I made time for, not a measure of my worth. Next chapter, I can choose one manageable priority and make room for rest.\n\nOne day at a time.';
}

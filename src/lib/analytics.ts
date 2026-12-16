import type {Planner} from '../types/planner';
import {span,shift} from './habits';
export function activity(s:Planner,start:string,end:string,today:string){
 const rows=span(start,end).map(day=>({day,planned:0,tasks:0,habits:0,minutes:0,pages:0,water:0,mood:null as number|null}));
 const map=new Map(rows.map(r=>[r.day,r]));
 for(const t of s.tasks){const r=map.get(t.date);if(r&&t.date<=today){r.planned++;if(t.done){r.tasks++;r.minutes+=t.duration}}}
 for(const h of s.habits)for(const d of new Set(h.days)){const r=map.get(d);if(r&&d<=today)r.habits++}
 for(const r of rows)if(r.day<=today){r.pages=s.reading[r.day]??0;r.water=s.water[r.day]??0;r.mood=s.life?.mood?.[r.day]??null}
 return rows;
}
export function annualGrid(year:number){const start=year+'-01-01',end=year+'-12-31';const offset=(new Date(start+'T12:00:00Z').getUTCDay()+6)%7;return span(start,end).map((day,i)=>({day,column:Math.floor((i+offset)/7),row:(i+offset)%7}))}
export function recentRange(day:string,count:number){return {start:shift(day,1-count),end:day}}

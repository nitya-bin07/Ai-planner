import type {Snapshot} from './snapshot';
export function yearStats(s:Pick<Snapshot,'tasks'|'habits'|'water'|'reading'|'life'>,year:number,today:string){
 const within=(d:string)=>d.startsWith(String(year)+'-')&&d<=today;
 const tasks=s.tasks.filter(t=>within(t.date)&&t.done);
 const habits=s.habits.flatMap(h=>[...new Set(h.days)].filter(within));
 const sum=(r:Record<string,number>)=>Object.entries(r).filter(([d])=>within(d)).reduce((n,[,v])=>n+v,0);
 const cards=(s.life?.vision??[]).filter(v=>v.year===year);
 const months=Array.from({length:12},(_,i)=>{const prefix=year+'-'+String(i+1).padStart(2,'0');return {tasks:tasks.filter(t=>t.date.startsWith(prefix)).length,habits:habits.filter(d=>d.startsWith(prefix)).length}});
 return {tasks:tasks.length,habits:habits.length,minutes:tasks.reduce((n,t)=>n+t.duration,0),water:sum(s.water),reading:sum(s.reading),active:new Set([...tasks.map(t=>t.date),...habits]).size,achieved:cards.filter(v=>v.done).length,goals:cards.length,months};
}
export function sector(i:number,r:number){const point=(a:number)=>[150+Math.sin(a*Math.PI/3)*r,150-Math.cos(a*Math.PI/3)*r].join(' ');return 'M150 150 L'+point(i-.5)+' A'+r+' '+r+' 0 0 1 '+point(i+.5)+' Z'}

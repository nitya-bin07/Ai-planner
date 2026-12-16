import type {Task} from '../types/planner';
export function repeatDates(date:string,step:number,count:number){
  const start=new Date(date+'T12:00:00Z');
  return Array.from({length:count},(_,i)=>{
    const d=new Date(start);
    d.setUTCDate(d.getUTCDate()+step*i);
    return d.toISOString().slice(0,10)
  })
}
export function minutes(time:string){
  const [h,m]=time.split(':').map(Number);
  return h*60+m
}
export function clock(n:number){
  return String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0')
}
export function schedule(tasks:Task[],start:number,end:number,priority:number[]=[]){
  const occupied=tasks.filter(t=>t.time).map(t=>[minutes(t.time),minutes(t.time)+t.duration]).sort((a,b)=>a[0]-b[0]);
  const pending=tasks.filter(t=>!t.time&&!t.done);
  const order=new Set([...priority,...pending.map((_,i)=>i)]);
  const slots:Task[]=[];
  for(const index of order){
    const t=pending[index];
    if(!t)continue;
    let cursor=start;
    for(const [a,b] of occupied){
      if(cursor+t.duration<=a)break;
      cursor=Math.max(cursor,b);
    }
    if(cursor+t.duration>end)continue;
    slots.push({...t,time:clock(cursor)});
    occupied.push([cursor,cursor+t.duration]);
    occupied.sort((a,b)=>a[0]-b[0]);
  }
  return slots.sort((a,b)=>a.time.localeCompare(b.time))
}

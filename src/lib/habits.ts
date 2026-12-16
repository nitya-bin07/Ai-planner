export function shift(day:string,n:number){const d=new Date(day+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)}
export function span(start:string,end:string){const out:string[]=[];for(let d=start;d<=end&&out.length<366;d=shift(d,1))out.push(d);return out}
export function streakStats(days:string[],today:string){const unique=[...new Set(days)].filter(d=>d<=today).sort();let best=0,run=0,prev='';for(const d of unique){run=prev&&shift(prev,1)===d?run+1:1;best=Math.max(best,run);prev=d}return {best,current:prev===today||prev===shift(today,-1)?run:0}}
export function ratio(done:number,total:number){return total?Math.round(done/total*100):0}
export function loggedValue(days:string[],values:Record<string,number>,day:string,target:number){return values[day]??(days.includes(day)?target:0)}

export function setHabitValue(p:import('../types/planner').Planner,id:string,day:string,value:number,today:string):import('../types/planner').Planner{
 if(day>today||!Number.isFinite(value))return p;
 const h=p.habits.find(h=>h.id===id);if(!h)return p;
 const list=p.life?.habitMetrics??[],m=list.find(m=>m.id===id)??{id,target:1,unit:'times',start:day,values:{}};
 if(day<m.start&&!h.days.includes(day))return p;
 const v=Math.max(0,Math.min(100000,Math.round(value)));
 return {...p,habits:p.habits.map(x=>x.id===id?{...x,days:v>=m.target?[...new Set([...x.days,day])]:x.days.filter(d=>d!==day)}:x),life:{...p.life,habitMetrics:[...list.filter(x=>x.id!==id),{...m,values:{...m.values,[day]:v}}]}};
}

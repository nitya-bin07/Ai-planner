import type {Planner} from '../types/planner';
export function achievement(before:Planner,after:Planner,today:string):string|null{
 const old=new Map(before.tasks.map(t=>[t.id,t]));
 const completed=after.tasks.filter(t=>t.date===today&&t.done&&old.get(t.id)?.done===false);
 if(completed.length){const todayTasks=after.tasks.filter(t=>t.date===today);return todayTasks.length&&todayTasks.every(t=>t.done)?'Today’s tasks are complete.':'One task completed.'}
 const previous=new Map(before.habits.map(h=>[h.id,h]));
 if(after.habits.some(h=>previous.has(h.id)&&h.days.includes(today)&&!previous.get(h.id)!.days.includes(today)))return 'A daily ritual completed.';
 const previousGoals=new Map((before.life?.goalItems??[]).map(g=>[g.id,g]));
 for(const g of after.life?.goalItems??[]){const oldGoal=previousGoals.get(g.id);if(!oldGoal)continue;const done=(x:typeof g)=>x.mode==='number'?x.value>=x.target:x.steps.length>0&&x.steps.every(s=>s.done);if(done(g)&&!done(oldGoal))return 'A personal goal achieved.'}
 return null;
}

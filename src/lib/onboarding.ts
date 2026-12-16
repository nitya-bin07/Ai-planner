import type {Planner} from '../types/planner';
import type {Snapshot} from './snapshot';
type Goal=NonNullable<NonNullable<Snapshot['life']>['goalItems']>[number];
export const goalSuggestions=[['Build a healthier routine','Health'],['Learn a new language','Study'],['Save more money','Money'],['Visit a new place','Travel'],['Finish a creative project','Creative'],['Make time for myself','Personal']] as const;
export type StarterGoal={name:string;category:Goal['category']};
export type Setup={name:string;goals:StarterGoal[];habits:string[];categories:string[];task:string;time:string;taskCategory:string;day:string};
export function cleanNames(names:string[],limit:number,length:number){return [...new Map(names.map(n=>n.trim()).filter(n=>n&&n.length<=length).map(n=>[n.toLowerCase(),n])).values()].slice(0,limit)}
export function applySetup(p:Planner,s:Setup,id:()=>string):Planner{
 const categories=cleanNames(s.categories,30,40);
 const goals:Goal[]=s.goals.filter(g=>g.name.trim()&&g.name.length<=200).slice(0,Math.max(0,50-(p.life?.goalItems?.length??0))).map(g=>({id:id(),name:g.name.trim(),category:g.category,deadline:'',mode:'steps',target:1,value:0,unit:'',steps:[]}));
 const habits=cleanNames(s.habits,20,200).filter(n=>!p.habits.some(h=>h.name.toLowerCase()===n.toLowerCase())).slice(0,Math.max(0,100-p.habits.length)).map(name=>({id:id(),name,days:[] as string[]}));
 const task=s.task.trim()&&p.tasks.length<3000?{id:id(),name:s.task.trim().slice(0,200),date:s.day,time:s.time,duration:30,done:false}:null;
 return {...p,habits:[...p.habits,...habits],tasks:task?[...p.tasks,task]:p.tasks,life:{...p.life,profile:{name:s.name.trim().slice(0,40)},goalItems:[...(p.life?.goalItems??[]),...goals],taskCategories:cleanNames([...(p.life?.taskCategories??[]),...categories],30,40),taskDetails:task?[...(p.life?.taskDetails??[]).filter(m=>p.tasks.some(t=>t.id===m.id)),{id:task.id,category:categories.includes(s.taskCategory)?s.taskCategory:'',priority:'Medium',subtasks:[]}]:p.life?.taskDetails}};
}

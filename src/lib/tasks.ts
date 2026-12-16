import type {Snapshot} from './snapshot';
import type {Task} from '../types/planner';
export type Detail=NonNullable<NonNullable<Snapshot['life']>['taskDetails']>[number];
export const periods=['Morning','Afternoon','Evening','Anytime'] as const;
export type Period=typeof periods[number];
export function period(time:string):Period{return !time?'Anytime':time<'12:00'?'Morning':time<'18:00'?'Afternoon':'Evening'}
export const periodTime:Record<Period,string>={Morning:'09:00',Afternoon:'14:00',Evening:'18:00',Anytime:''};
export function detail(id:string,details:Detail[]):Detail{return details.find(t=>t.id===id)??{id,priority:'Medium',category:'',subtasks:[]}}
export function sortTasks(tasks:Task[],details:Detail[]){const rank={High:0,Medium:1,Low:2};return [...tasks].sort((a,b)=>rank[detail(a.id,details).priority]-rank[detail(b.id,details).priority]||a.time.localeCompare(b.time)||a.name.localeCompare(b.name))}

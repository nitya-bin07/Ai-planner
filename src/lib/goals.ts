import type {Snapshot} from './snapshot';
export type Goal=NonNullable<NonNullable<Snapshot['life']>['goalItems']>[number];
export function goalProgress(g:Goal){const fraction=g.mode==='number'?g.value/g.target:g.steps.length?g.steps.filter(s=>s.done).length/g.steps.length:0;return Math.max(0,Math.min(100,fraction*100))}
export function goalStatus(g:Goal,today:string){return goalProgress(g)>=100?'Achieved':g.deadline&&g.deadline<today?'Overdue':'Active'}

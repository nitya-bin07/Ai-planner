import type {Snapshot} from './snapshot';
export type JournalEntry=NonNullable<NonNullable<Snapshot['life']>['journal']>[number];
export function blankEntry(day:string):JournalEntry{return {day,morning:'',evening:'',gratitude:'',diary:''}}
export function hasContent(e:JournalEntry){return !!(e.morning.trim()||e.evening.trim()||e.gratitude.trim()||e.diary.trim()||e.photo)}
export function updateJournal(list:JournalEntry[],day:string,patch:Partial<Omit<JournalEntry,'day'>>){const entry={...(list.find(e=>e.day===day)??blankEntry(day)),...patch,day};const next=[...list.filter(e=>e.day!==day),...(hasContent(entry)?[entry]:[])];return next.length<=366&&JSON.stringify(next).length<=180000?next:null}
export function journalSearch(list:JournalEntry[],query:string,month:string){const q=query.trim().toLowerCase();return list.filter(e=>(!month||e.day.startsWith(month))&&[e.day,e.morning,e.evening,e.gratitude,e.diary].some(v=>v.toLowerCase().includes(q))).sort((a,b)=>b.day.localeCompare(a.day))}

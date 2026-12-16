'use client';
import ChapterArt from './ChapterArt';
import {useEffect,useState} from 'react';
import Sidebar from '../layout/Sidebar';
import ThemePicker from '../ui/ThemePicker';
import {usePlanner} from '../../hooks/usePlanner';
import {dateKey} from '../../types/planner';
import {shift,span,streakStats,ratio,loggedValue} from '../../lib/habits';

const presets=[['Exercise','1','session'],['Read','10','pages'],['Drink water','8','glasses'],['Study','60','minutes'],['Vitamins','1','dose']];
export default function HabitStudio({initialDate}:{initialDate:string}){
 const {state,setState,ready}=usePlanner();
 const [day,D]=useState(initialDate),[today,T]=useState(initialDate),[range,R]=useState('Week'),[name,N]=useState(''),[target,G]=useState(1),[unit,U]=useState('times'),[theme,A]=useState(false);
 const [selected,S]=useState<string|null>(null);
 useEffect(()=>{const d=dateKey();D(d);T(d)},[]);
 const metrics=state.life?.habitMetrics??[];
 const meta=(id:string)=>metrics.find(m=>m.id===id);
 const habits=state.habits;
 const first=day.slice(0,8)+'01',year=day.slice(0,4);
 const week=shift(day,-((new Date(day+'T12:00:00Z').getUTCDay()+6)%7));
 const endMonth=new Date(Date.UTC(Number(year),Number(day.slice(5,7)),0,12)).toISOString().slice(0,10);
 const dates=range==='Day'?[day]:range==='Week'?span(week,shift(week,6)):range==='Month'?span(first,endMonth):span(year+'-01-01',year+'-12-31');
 const eligible=(h:typeof habits[number],d:string)=>d<=today&&(!meta(h.id)||d>=meta(h.id)!.start||h.days.includes(d));
 const done=habits.reduce((n,h)=>n+dates.filter(d=>eligible(h,d)&&h.days.includes(d)).length,0);
 const total=habits.reduce((n,h)=>n+dates.filter(d=>eligible(h,d)).length,0);
 const best=Math.max(0,...habits.map(h=>streakStats(h.days,today).best));
 function log(id:string,d:string,value:number){
  if(!ready||d>today)return;
  setState(p=>{const h=p.habits.find(h=>h.id===id);if(!h)return p;
   const list=p.life?.habitMetrics??[],m=list.find(m=>m.id===id)??{id,target:1,unit:'times',start:d,values:{}};
   const v=Math.max(0,Math.min(100000,Math.round(value)));
   const updated={...m,values:{...m.values,[d]:v}};
   return {...p,habits:p.habits.map(x=>x.id===id?{...x,days:v>=m.target?[...new Set([...x.days,d])]:x.days.filter(k=>k!==d)}:x),life:{...p.life,habitMetrics:[...list.filter(x=>x.id!==id),updated]}};
  })
 }
 function add(){if(!ready||!name.trim()||habits.length>=100||!Number.isInteger(target)||target<1||target>100000)return;
 const id=crypto.randomUUID();setState(p=>({...p,habits:[...p.habits,{id,name:name.trim(),days:[]}],life:{...p.life,habitMetrics:[...p.life?.habitMetrics??[],{id,target,unit:unit.trim()||'times',start:today,values:{}}]}}));N('');G(1);U('times')}
 function move(n:number){if(range==='Day'||range==='Week')D(shift(day,n*(range==='Week'?7:1)));else {const d=new Date(day+'T12:00:00Z');d.setUTCDate(1);if(range==='Month')d.setUTCMonth(d.getUTCMonth()+n);else d.setUTCFullYear(d.getUTCFullYear()+n);D(d.toISOString().slice(0,10))}}
 return <><Sidebar/><main className="studio habit-studio">
 <header className="cinematic-chapter"><ChapterArt chapter={'habits'}/><div className="intro"><div><small>YOUR DAILY RITUALS</small><h1>Small steps, <em>every day.</em></h1><p>Build consistency, not perfection.</p></div><div className="tools"><button onClick={()=>A(!theme)}>◈ Theme</button>{theme&&<ThemePicker/>}</div></div></header>
 <section className="glass habit-stat"><small>Period consistency</small><strong>{total?ratio(done,total)+'%':'—'}</strong><p>{done} of {total} eligible checks</p></section>
 <section className="glass habit-stat"><small>Best streak</small><strong>{best} <em>days</em></strong><p>Across all habits</p></section>
 <section className="glass habit-stat"><small>Today</small><strong>{habits.filter(h=>h.days.includes(today)).length} / {habits.length}</strong><p>Daily goals reached</p></section>
 <section className="glass habit-full"><div className="habit-toolbar"><h2>Your rhythm</h2><div className="habit-tabs">{['Day','Week','Month','Year'].map(r=><button key={r} aria-pressed={r===range} onClick={()=>R(r)}>{r}</button>)}</div></div>
 <div className="habit-toolbar"><button onClick={()=>move(-1)} aria-label="Previous period">‹</button><input aria-label="Tracking date" type="date" value={day} onChange={e=>e.target.value&&D(e.target.value)}/><button onClick={()=>move(1)} aria-label="Next period">›</button><button onClick={()=>D(today)}>Today</button></div>
 {!habits.length&&<p>No habits yet. Create your first ritual below.</p>}
 {range==='Year'?<div className="habit-year">{Array.from({length:12},(_,i)=>{const prefix=year+'-'+String(i+1).padStart(2,'0');const ds=dates.filter(d=>d.startsWith(prefix));return <div key={prefix}><small>{new Date(prefix+'-01T12:00:00Z').toLocaleDateString('en',{month:'short',timeZone:'UTC'})}</small><div className="habit-monthmap">{ds.map(d=>{const count=habits.filter(h=>eligible(h,d)).length;const hits=habits.filter(h=>eligible(h,d)&&h.days.includes(d)).length;return <button key={d} data-level={count?Math.ceil(hits/count*4):0} disabled={d>today} title={d+': '+hits+'/'+count} aria-label={d+': '+hits+' completed'} onClick={()=>{D(d);R('Day')}}/>})}</div></div>})}</div>:<div className="habit-scroll"><table className="habit-table"><thead><tr><th>Habit</th>{dates.map(d=><th key={d}>{range==='Day'?'Progress':d.slice(-2)}{range==='Week'&&<small>{new Date(d+'T12:00:00Z').toLocaleDateString('en',{weekday:'short',timeZone:'UTC'})}</small>}</th>)}<th>Streak</th></tr></thead><tbody>{habits.map(h=>{const m=meta(h.id),goal=m?.target??1;return <tr key={h.id}><th><button className="habit-name" onClick={()=>S(selected===h.id?null:h.id)}>{h.name}</button><small>{goal} {m?.unit??'times'} / day</small></th>{dates.map(d=>{const v=loggedValue(h.days,m?.values??{},d,goal);return <td key={d}>{range==='Day'?<div className="habit-count"><button disabled={!eligible(h,d)||!ready} onClick={()=>log(h.id,d,v-1)}>−</button><input aria-label={h.name+' value'} key={h.id+d+v} type="number" min={0} max={100000} defaultValue={v} disabled={!eligible(h,d)||!ready} onBlur={e=>{if(e.target.value!==''&&Number.isFinite(Number(e.target.value)))log(h.id,d,Number(e.target.value))}}/><button disabled={!eligible(h,d)||!ready} onClick={()=>log(h.id,d,v+1)}>+</button><span>/ {goal}</span></div>:<button className="habit-cell" data-partial={v>0&&v<goal} aria-pressed={h.days.includes(d)} disabled={!eligible(h,d)||!ready} title={d+': '+v+'/'+goal} aria-label={h.name+' '+d+' '+v+'/'+goal} onClick={()=>{D(d);if(goal>1){R('Day')}else log(h.id,d,h.days.includes(d)?0:1)}}>{h.days.includes(d)?'✓':v>0?'·':''}</button>}</td>})}<td>{streakStats(h.days,today).current}d</td></tr>})}</tbody></table></div>}
 {selected&&habits.some(h=>h.id===selected)&&<div className="habit-toolbar"><span>{habits.find(h=>h.id===selected)?.name}</span><button onClick={()=>{const h=habits.find(h=>h.id===selected);const text=prompt('Rename habit',h?.name);if(text?.trim()&&text.trim().length<=200)setState(p=>({...p,habits:p.habits.map(x=>x.id===selected?{...x,name:text.trim()}:x)}))}}>Rename</button><button onClick={()=>{if(confirm('Delete this habit and its history?')){setState(p=>({...p,habits:p.habits.filter(h=>h.id!==selected),life:{...p.life,habitMetrics:p.life?.habitMetrics?.filter(m=>m.id!==selected)}}));S(null)}}}>Delete</button></div>}
 <p>Completed checks are filled. Partial progress is dotted. Select a numerical habit's day to log its value.</p></section>
 <section className="glass habit-full"><h2>Make a new ritual</h2><div className="habit-tabs">{presets.map(([n,g,u])=><button key={n} onClick={()=>{N(n);G(Number(g));U(u)}}>+ {n}</button>)}</div><form onSubmit={e=>{e.preventDefault();add()}}><input aria-label="Habit name" placeholder="Habit name" maxLength={200} required value={name} onChange={e=>N(e.target.value)}/><input aria-label="Daily target" type="number" min={1} max={100000} required value={target} onChange={e=>G(Number(e.target.value))}/><input aria-label="Unit" maxLength={30} value={unit} onChange={e=>U(e.target.value)}/><button disabled={!ready||habits.length>=100}>Add habit</button></form></section>
 </main></>
}

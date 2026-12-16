'use client';
import ChapterArt from './ChapterArt';
import {useEffect,useState} from 'react';
import {usePlanner} from '../../hooks/usePlanner';
import {dateKey} from '../../types/planner';
import Sidebar from '../layout/Sidebar';
import ThemePicker from '../ui/ThemePicker';
import {thumbnail} from './Vision';
import {yearStats,sector} from '../../lib/vision';
import type {Snapshot} from '../../lib/snapshot';
const areas=['Health','Study','Friends','Rest','Money','Growth'];
const colors=['#a8e7cb','#8ccdfc','#c7abff','#f3a3cd','#ffd59a','#d9ea97'];
type Year=NonNullable<NonNullable<Snapshot['life']>['visionYears']>[number];
export default function VisionStudio({initialDate}:{initialDate:string}){
 const {state:s,setState:set,ready}=usePlanner();
 const [today,T]=useState(initialDate),[year,Y]=useState(Number(initialDate.slice(0,4))),[theme,A]=useState(false),[busy,B]=useState(false),[error,E]=useState('');
 const [editing,Q]=useState<string|null>(null),[name,N]=useState(''),[filter,F]=useState('All');
 useEffect(()=>{const d=dateKey();T(d);Y(Number(d.slice(0,4)))},[]);
 const current=Number(today.slice(0,4));
 const entry=s.life?.visionYears?.find(v=>v.year===year);
 const balance=entry?.balance??(year===current?s.life?.balance:undefined);
 const cards=(s.life?.vision??[]).filter(v=>v.year===year);
 const stats=yearStats(s,year,today);
 const max=Math.max(1,...stats.months.map(m=>m.tasks+m.habits));
 function update(patch:Partial<Omit<Year,'year'>>){if(!ready)return;set(p=>{const list=p.life?.visionYears??[],old=list.find(v=>v.year===year);if(!old&&list.length>=50)return p;return {...p,life:{...p.life,visionYears:[...list.filter(v=>v.year!==year),{year,word:'',reflection:'',...old,...patch}],...(year===current&&patch.balance?{balance:patch.balance}:{})}}})}
 function choose(y:number){Y(Math.max(1900,Math.min(9999,y)));Q(null);E('')}
 return <><Sidebar/><main className="studio vision-studio">
 <header className="cinematic-chapter"><ChapterArt chapter={'vision'}/><div className="intro"><div><small>✦ THE BIG PICTURE</small><h1>My year, <em>my vision.</em></h1><p>A space for the life you are building.</p></div><div className="tools"><button onClick={()=>A(!theme)}>◈ Theme</button>{theme&&<ThemePicker/>}</div></div>
 <div className="vision-banner"><div><small>YOUR CHAPTER</small><strong>{year}</strong><label>Word of the year<input disabled={!ready} placeholder="Growth, courage, balance…" maxLength={100} value={entry?.word??''} onChange={e=>update({word:e.target.value})}/></label></div><div className="vision-nav"><button aria-label="Previous year" onClick={()=>choose(year-1)}>‹</button><button onClick={()=>choose(current)}>This year</button><button aria-label="Next year" onClick={()=>choose(year+1)}>›</button></div></div></header>
 {([['Tasks completed',stats.tasks],['Habit check-ins',stats.habits],['Completed task hours',Math.round(stats.minutes/60*10)/10],['Pages read',stats.reading],['Active days',stats.active],['Vision goals achieved',stats.achieved+' / '+stats.goals]] as const).map(([label,value])=><section className="glass vision-stat" key={label}><small>{label}</small><strong>{value}</strong></section>)}
 <section className="glass vision-chart"><h2>Your year in motion</h2><p>Completed tasks and habit check-ins by month</p><div className="vision-bars">{stats.months.map((m,i)=><div key={i} title={m.tasks+' tasks · '+m.habits+' habits'}><div className="vision-bar-track"><i style={{height:(m.tasks+m.habits)/max*100+'%'}}><b style={{height:(m.tasks?m.tasks/(m.tasks+m.habits)*100:0)+'%'}}/></i></div><small>{'JFMAMJJASOND'[i]}</small></div>)}</div><p>■ Tasks · <span style={{color:'var(--accent2)'}}>■ Habits</span></p></section>
 <section className="glass vision-wheel"><h2>Life balance</h2><p>Personal ratings for {year}, not automatic scores.</p><svg viewBox="0 0 300 300" role="img" aria-label={balance?areas.map((a,i)=>a+' '+balance[i]+'/10').join(', '):'Life balance not rated'}>{areas.map((a,i)=><g key={a}><path d={sector(i,112)} fill={colors[i]} opacity=".17"/>{!!balance?.[i]&&<path d={sector(i,balance[i]*11.2)} fill={colors[i]} opacity=".9"/>}<title>{a}</title></g>)}{[22.4,44.8,67.2,89.6,112].map(r=><circle key={r} cx="150" cy="150" r={r} fill="none" stroke="currentColor" opacity=".22"/>)}<circle cx="150" cy="150" r="35" fill="var(--panel)"/><text x="150" y="157" textAnchor="middle" fontSize="22" fill="currentColor">{balance?(balance.reduce((a,b)=>a+b,0)/6).toFixed(1):'—'}</text></svg>
 <div className="vision-ratings">{areas.map((a,i)=><label key={a}><span><i style={{background:colors[i]}}/>{a}</span><input disabled={!ready} aria-label={a+' rating'} type="range" min={0} max={10} value={balance?.[i]??0} onChange={e=>{const b=balance?.slice()??[0,0,0,0,0,0];b[i]=Number(e.target.value);update({balance:b})}}/><b>{balance?.[i]??'—'}</b></label>)}</div></section>
 <section className="glass vision-board"><div className="habit-toolbar"><h2>Vision board · {year}</h2><div className="habit-tabs">{['All','In progress','Achieved'].map(f=><button key={f} aria-pressed={f===filter} onClick={()=>F(f)}>{f}</button>)}</div></div>
 <div className="vision-progress"><i style={{width:(cards.length?stats.achieved/cards.length*100:0)+'%'}}/></div><p>{stats.achieved} of {cards.length} milestones achieved</p>
 <div className="tiles">{cards.filter(v=>filter==='All'||(filter==='Achieved'?v.done:!v.done)).map(v=><article key={v.id}>{v.image&&<img src={v.image} alt=""/>}<div className="vision-actions"><button disabled={!ready} onClick={()=>{Q(v.id);N(v.name)}}>Edit</button><button disabled={!ready} aria-label={'Remove '+v.name} onClick={()=>{if(confirm('Remove this milestone?'))set(p=>({...p,life:{...p.life,vision:p.life?.vision?.filter(x=>x.id!==v.id)}}))}}>×</button></div><label><small>{v.done?'Achieved':'In progress'}</small><input disabled={!ready} type="checkbox" checked={v.done} onChange={()=>set(p=>({...p,life:{...p.life,vision:p.life?.vision?.map(x=>x.id===v.id?{...x,done:!x.done}:x)}}))}/>{v.name}</label></article>)}</div>
 {editing&&<form onSubmit={e=>{e.preventDefault();if(!name.trim())return;set(p=>({...p,life:{...p.life,vision:p.life?.vision?.map(v=>v.id===editing?{...v,name:name.trim()}:v)}}));Q(null)}}><input aria-label="Milestone name" value={name} maxLength={200} required onChange={e=>N(e.target.value)}/><button disabled={!ready}>Save name</button><button type="button" onClick={()=>Q(null)}>Cancel</button></form>}
 {!cards.length&&<p>Imagine something you want to make real this year.</p>}
 {(s.life?.vision?.length??0)<8?<form onSubmit={async e=>{e.preventDefault();if(!ready||busy)return;const form=e.currentTarget,data=new FormData(form),name=String(data.get('goal')).trim();if(!name)return;B(true);E('');try{const file=data.get('photo') as File;const image=file?.size?await thumbnail(file):undefined;const item={id:crypto.randomUUID(),name,year,image,done:false};set(p=>{const list=p.life?.vision??[];return list.length>=8?p:{...p,life:{...p.life,vision:[...list,item]}}});form.reset()}catch{E('Choose a smaller JPEG, PNG or WebP image.')}finally{B(false)}}}><input name="goal" aria-label="New milestone" placeholder="A dream worth working towards…" maxLength={200} required/><input name="photo" aria-label="Optional vision photo" type="file" accept="image/jpeg,image/png,image/webp"/><button disabled={!ready||busy}>Pin milestone</button></form>:<p>Eight cards are supported across all years. Remove a card to add another.</p>}{error&&<p role="alert">{error}</p>}</section>
 <section className="glass vision-board"><h2>A letter to myself</h2><p>What matters most this year? What would make you proud?</p><textarea disabled={!ready} maxLength={2000} aria-label="Annual reflection" placeholder="Dear future me…" value={entry?.reflection??''} onChange={e=>update({reflection:e.target.value})}/></section>
 </main></>
}

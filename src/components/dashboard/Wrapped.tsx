'use client';
import ChapterArt from './ChapterArt';
import {useEffect,useState} from 'react';
import {usePlanner} from '../../hooks/usePlanner';
import Sidebar from '../layout/Sidebar';
import ThemePicker from '../ui/ThemePicker';
import {dateKey} from '../../types/planner';
import {bounds,recap,letter,type Range} from '../../lib/wrapped';
export default function Wrapped({initialDate}:{initialDate:string}){
 const {state,ready}=usePlanner();
 const [day,D]=useState(initialDate),[today,T]=useState(initialDate),[range,R]=useState<Range>('Month'),[slide,S]=useState(0),[theme,A]=useState(false);
 useEffect(()=>{const d=dateKey();D(d);T(d)},[]);
 const {start,end}=bounds(day,range),r=recap(state,start,end,today);
 const stories=[{tag:'01 / Showing up',big:String(r.active),unit:'active days',copy:'Days with a completed task or habit check-in.'},{tag:'02 / Making time',big:String(r.completed),unit:'completed tasks',copy:r.planned+' tasks planned · '+(r.planned?Math.round(r.completed/r.planned*100):0)+'% completed.'},{tag:'03 / Focus',big:(r.minutes/60).toFixed(1),unit:'planned hours completed',copy:'Based on the durations of completed tasks, not a stopwatch.'},{tag:'04 / Daily rituals',big:String(r.checks),unit:'habit check-ins',copy:r.top?'Most recorded: '+r.top+' · '+r.topCount+' days.':'No completed habits in this period.'},{tag:'05 / Little victories',big:String(r.best),unit:'day best streak',copy:'Longest habit streak within this period.'},{tag:'06 / Remembering',big:String(r.journals),unit:'journal days',copy:r.pages+' pages read · '+r.water+' glasses logged.'}];
 const story=stories[slide];
 function download(){const blob=new Blob([start+' to '+end+'\n\n'+stories.map(s=>s.big+' '+s.unit+' — '+s.copy).join('\n')+'\n\n'+letter(r)],{type:'text/plain'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='dayline-wrapped-'+start+'.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
 return <><Sidebar/><main className="studio wrapped-studio"><header className="cinematic-chapter"><ChapterArt chapter={'wrapped'}/><div className="intro"><div><small>✦ YOUR STORY IN NUMBERS</small><h1>Life, <em>wrapped.</em></h1><p>Look back on the little things that made up your days.</p></div><div className="tools"><button onClick={()=>A(!theme)}>◈ Theme</button>{theme&&<ThemePicker/>}</div></div><div className="habit-toolbar"><div className="habit-tabs">{(['Week','Month','Year'] as const).map(x=><button key={x} aria-pressed={range===x} onClick={()=>{R(x);S(0)}}>{x}</button>)}</div><input type="date" aria-label="Recap date" value={day} max={today} onChange={e=>{if(e.target.value&&e.target.value<=today){D(e.target.value);S(0)}}}/><button onClick={()=>{D(today);S(0)}}>Current period</button></div><p>{start} – {end}{end>today?' · so far':''}</p></header>
 {!ready?<section className="glass wrapped-full">Loading your history…</section>:<><section className="wrapped-story" data-slide={slide} aria-live="polite"><div className="wrapped-progress">{stories.map((x,i)=><button key={x.tag} aria-label={'Story '+(i+1)} aria-current={i===slide?'step':undefined} onClick={()=>S(i)}/>)}</div><div className="wrapped-content" key={slide}><small>{story.tag}</small><strong>{story.big}</strong><h2>{story.unit}</h2><p>{story.copy}</p></div><div className="wrapped-nav"><button disabled={slide===0} onClick={()=>S(slide-1)}>← Previous</button><span>{slide+1} / {stories.length}</span><button disabled={slide===stories.length-1} onClick={()=>S(slide+1)}>Next →</button></div></section>
 {stories.map(x=><section className="glass wrapped-stat" key={x.tag}><small>{x.unit}</small><strong>{x.big}</strong><p>{x.copy}</p></section>)}
 <section className="glass wrapped-full"><h2>Wellness & memories</h2><p>{r.mood===null?'No mood ratings recorded.':'Average recorded mood: '+r.mood.toFixed(1)+' / 5'}</p><p>{r.pages} pages read · {r.water} glasses logged · {r.journals} journal days</p></section>
 <section className="glass wrapped-full"><h2>A letter to myself</h2><p>Automatically assembled from your recorded activities; not an AI assessment.</p><div className="wrapped-letter">{letter(r)}</div><button onClick={download}>Download my recap</button></section></>}</main></>
}

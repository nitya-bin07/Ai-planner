'use client';
import ChapterArt from './ChapterArt';
import {useEffect,useState,useRef} from 'react';
import Sidebar from '../layout/Sidebar';
import ThemePicker from '../ui/ThemePicker';
import {usePlanner} from '../../hooks/usePlanner';
import {dateKey} from '../../types/planner';
import {shift} from '../../lib/habits';
import {blankEntry,updateJournal,journalSearch,type JournalEntry} from '../../lib/journal';
const moods=['Very low','Low','Neutral','Good','Great'];
async function photoThumbnail(file:File){
 if(file.size>20000000||!['image/jpeg','image/png','image/webp'].includes(file.type))throw Error('Choose a JPEG, PNG or WebP under 20 MB.');
 const bitmap=await createImageBitmap(file);try{
 const canvas=document.createElement('canvas');const scale=Math.min(1,240/Math.max(bitmap.width,bitmap.height));canvas.width=Math.max(1,Math.round(bitmap.width*scale));canvas.height=Math.max(1,Math.round(bitmap.height*scale));const ctx=canvas.getContext('2d');if(!ctx)throw Error('Photo unavailable');ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);
 for(const quality of [.65,.45,.25,.12]){const image=canvas.toDataURL('image/jpeg',quality);if(image.length<=12000)return image}throw Error('Choose a smaller photo.');
 }finally{bitmap.close()}
}
export default function JournalStudio({initialDate}:{initialDate:string}){
 const {state:s,setState:set,ready,status}=usePlanner();
 const [day,D]=useState(initialDate),[today,T]=useState(initialDate),[theme,A]=useState(false),[query,Q]=useState(''),[month,M]=useState(''),[error,E]=useState(''),[busy,B]=useState(false);
 const active=useRef(day);active.current=day;
 useEffect(()=>{const d=dateKey();D(d);T(d)},[]);
 const list=s.life?.journal??[],entry=list.find(e=>e.day===day)??blankEntry(day),mood=s.life?.mood?.[day];
 const history=journalSearch(list,query,month);
 function change(patch:Partial<Omit<JournalEntry,'day'>>,key=day){
 if(!ready||key>today)return;
 const next=updateJournal(list,key,patch);
 if(!next){E('Journal storage limit reached. Export older entries before removing them.');return}
 E('');set(p=>{const updated=updateJournal(p.life?.journal??[],key,patch);return updated?{...p,life:{...p.life,journal:updated}}:p})
 }
 function choose(d:string){if(d&&d<=today){D(d);E('')}}
 function exportJournal(){const blob=new Blob([JSON.stringify(list,null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='dayline-journal.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
 const fields=[['morning','Morning intention','What deserves my attention today?',2000],['gratitude','Gratitude','What am I grateful for today?',1000],['evening','Evening reflection','What went well? What can I learn?',2000],['diary','Dear diary','Write anything you want to remember…',5000]] as const;
 return <><Sidebar/><main className="studio journal-studio">
 <header className="cinematic-chapter"><ChapterArt chapter={'journal'}/><div className="intro"><div><small>✦ A MOMENT FOR YOURSELF</small><h1>Between the <em>lines.</em></h1><p>A quiet place to record your days, thoughts and little victories.</p></div><div className="tools"><button onClick={()=>A(!theme)}>◈ Theme</button>{theme&&<ThemePicker/>}</div></div>
 <div className="journal-banner"><div><small>YOUR JOURNAL</small><h2>{new Date(day+'T12:00:00').toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric'})}</h2><p>{list.length} days written · {status==='synced'?'Cloud up to date':status==='saving'?'Syncing': 'Local editing available'}</p></div><div className="journal-nav"><button aria-label="Previous day" onClick={()=>choose(shift(day,-1))}>‹</button><input type="date" aria-label="Journal date" max={today} value={day} onChange={e=>choose(e.target.value)}/><button aria-label="Next day" disabled={day>=today} onClick={()=>choose(shift(day,1))}>›</button><button onClick={()=>choose(today)}>Today</button></div></div></header>
 <section className="glass journal-full"><h2>How are you feeling?</h2><div className="journal-moods">{moods.map((m,i)=><button key={m} disabled={!ready} aria-pressed={mood===i+1} onClick={()=>set(p=>({...p,life:{...p.life,mood:{...p.life?.mood,[day]:i+1}}}))}><span aria-hidden="true">{['☹','◔','○','☺','✦'][i]}</span>{m}</button>)}</div><p>Uses the same daily mood log as Wellness.</p></section>
 {fields.map(([key,label,prompt,max])=><section className={'glass journal-field '+(key==='diary'?'journal-full':'')} key={key}><h2>{label}</h2><p>{prompt}</p><textarea disabled={!ready} aria-label={label} maxLength={max} placeholder={prompt} value={entry[key]} onChange={e=>change({[key]:e.target.value})}/><small>{entry[key].length} / {max}</small></section>)}
 <section className="glass journal-field"><h2>Photo of the day</h2>{entry.photo?<img className="journal-photo" src={entry.photo} alt="Your journal photo"/>:<div className="journal-photo-empty">◇<p>Save a little moment.</p></div>}<label>Choose a photo<input disabled={!ready||busy} type="file" accept="image/jpeg,image/png,image/webp" onChange={async e=>{const file=e.target.files?.[0],key=day;e.target.value='';if(!file)return;B(true);E('');try{const image=await photoThumbnail(file);if(active.current===key)change({photo:image},key)}catch(err){E(err instanceof Error?err.message:'Could not read photo.')}finally{B(false)}}}/></label>{entry.photo&&<button disabled={!ready||busy} onClick={()=>change({photo:undefined})}>Remove photo</button>}<p>Photos are compressed thumbnails to keep offline storage small.</p></section>
 <section className="glass journal-field"><h2>Entry actions</h2><p>Writing saves automatically on this device and syncs when signed in.</p><button disabled={!ready||!list.length} onClick={exportJournal}>Export journal JSON</button> <button disabled={!ready||!list.some(e=>e.day===day)} onClick={()=>{if(confirm('Delete this journal entry? Your separate Wellness mood log will remain.'))set(p=>({...p,life:{...p.life,journal:p.life?.journal?.filter(e=>e.day!==day)}}))}}>Delete entry</button><p>Use Cloud settings for a restorable full planner backup.</p></section>
 {error&&<p className="journal-full" role="alert">{error}</p>}
 <section className="glass journal-full"><h2>Past pages</h2><div className="journal-nav"><input aria-label="Search journal" placeholder="Find a memory…" value={query} onChange={e=>Q(e.target.value)}/><input aria-label="Filter journal month" type="month" value={month} onChange={e=>M(e.target.value)}/><button onClick={()=>{Q('');M('')}}>Clear</button></div><div className="journal-history">{history.map(e=><button key={e.day} onClick={()=>{choose(e.day);window.scrollTo(0,0)}}>{e.photo&&<img src={e.photo} alt=""/>}<div><small>{e.day}</small><p>{(e.diary||e.morning||e.evening||e.gratitude||'Photo memory').slice(0,140)}</p></div><span>↗</span></button>)}</div>{!history.length&&<p>No matching journal entries.</p>}</section></main></>
}

'use client';
import {useState,useEffect} from 'react';
import {Brand,useEntry,type Theme} from './Shared';
import {InfinityArt,ThemeGallery,usePublicMotion} from './PublicArt';
import Opening from './Opening';

const sample=[['08:00','Morning walk',30],['10:00','Sketch a new idea',45],['14:30','Review class notes',50],['18:00','Call a friend',20]] as const;
function Preview(){
  const [done,setDone]=useState([true,true,false,false]);
  const [water,W]=useState(5);
  const [habit,H]=useState(false);
  const n=done.filter(Boolean).length;
  return <div className="dl-demo" id="preview">
    <div className="dl-bar"><span>✦ dayline.</span><small>Interactive preview</small><b>Today</b></div>
    <div className="dl-demo-body">
      <div className="dl-list"><h3>Daily plan <span>{n} of 4</span></h3>
        {sample.map(([time,name,duration],i)=><button key={time} aria-pressed={done[i]} onClick={()=>setDone(done.map((x,j)=>i===j?!x:x))}>
          <i>{done[i]?'✓':''}</i><time>{time}</time><span>{name}</span><small>{duration}m</small>
        </button>)}
      </div>
      <div className="dl-progress"><h3>Daily rhythm</h3>
        <div className="dl-dial" style={{background:'conic-gradient(var(--sun) '+n*25+'%,#ffffff19 0)'}}><span>{n*25}%</span></div>
        <div>{sample.reduce((sum,t,i)=>sum+(done[i]?t[2]:0),0)} min completed</div>
      </div>
      <div className="dl-mini"><h3>Weekly activity</h3>
        <div className="dl-bars">{[3,5,4,7,3,6,n].map((x,i)=><div key={i}><i style={{height:x*10+3}}/>{'MTWTFSS'[i]}</div>)}</div>
        <button className="dl-ritual" onClick={()=>H(!habit)} aria-pressed={habit}>Read 10 pages <b>{habit?'✓ 7 days':'+ 6 days'}</b></button>
      </div>
    </div>
    <div className="dl-water">Water <span>{water} / 8</span>{Array.from({length:8},(_,i)=><button key={i} aria-label={'Glass '+(i+1)} aria-pressed={water>i} onClick={()=>W(water===i+1?i:i+1)}/>)}</div>
  </div>
}
export default function Landing({auto=false}:{auto?:boolean}){
  const {existing,email,ready,status}=useEntry();
  const [theme,T]=useState<Theme>('lavender');
  const [intro,I]=useState(false);
  const motion=usePublicMotion();
  useEffect(()=>{if(!ready||existing||email||status==='checking'||location.hash||matchMedia('(prefers-reduced-motion: reduce)').matches)return;try{if(sessionStorage.getItem('dayline-intro-v4'))return;sessionStorage.setItem('dayline-intro-v4','seen');I(true)}catch{/* Storage unavailable: replay remains available. */}},[ready,existing,email,status]);
  useEffect(()=>{
    if(!auto||!ready)return;
    if(existing||email||location.hash==='#goals'){
      location.replace(location.hash==='#goals'?'/goals':status==='conflict'?'/sync':existing?'/today':'/onboarding');
    }
  },[auto,ready,existing,email,status]);
  const start=existing?'/today':email?'/onboarding':'/login';
  return <div className="dl dl-cinema" data-sky={theme} ref={motion}>
    {intro&&<Opening close={()=>I(false)} start={start} existing={existing}/>}
    <div className="dl-top"><Brand/><div className="dl-links"><a href="#preview">Preview</a><a href="#themes">Themes</a><a href="#features">Features</a></div>
      <a className="dl-login" href={email?'/today':'/login'}>{email?'Dashboard':'Sign in'} ↗</a>
    </div>
    <div className="dl-hero"><div className="dl-hero-art"><InfinityArt/><span>01 / THE ART OF LIVING</span></div><div className="dl-hero-copy"><small>YOUR LIFE, IN RHYTHM</small>
      <h1><span>Make time</span><span>for <em>what</em></span><span><em>matters.</em></span></h1>
      <p>Plan your day, build habits and see your progress<br className="dl-break"/> in one calm space of your own.</p>
      <a className="dl-cta" href={start}>{existing?'Open my planner':'Get started'} <span>→</span></a>
      <a className="dl-scroll-link" href="#preview">Explore the experience ↓</a></div>
    </div>
    <div className="opening-replay-wrap">{existing&&<a className="opening-replay" href="/wheel">Explore life wheel ↗</a>}<button className="opening-replay" onClick={()=>I(true)}>↻ Replay introduction</button></div>
    <section className="dl-preview-section"><small>02 / THE EVERYDAY</small><h2>A little better, <em>every day.</em></h2><p>Try the live sample. Check off a task, track water, or complete a ritual.</p><Preview/></section>
    <section id="themes" className="dl-section"><small>03 &nbsp; / &nbsp; Appearance</small>
      <h2>Find your <em>colour.</em></h2>
      <p>Try a palette here. Your saved planner stays the same.</p>
      <ThemeGallery value={theme} change={T}/><a className="dl-scroll-link" href="#preview">See this atmosphere in the interactive planner ↑</a>
    </section>
    <section id="features" className="dl-features">
      <div className="dl-copy"><small>04 &nbsp; / &nbsp; Your daily routine</small>
        <h2>From your desk<br/>to your <em>pocket.</em></h2>
        <p>Block out study time on your laptop. Check off your walk on your phone. Sign in with Google to keep both in sync.</p>
        <p>Prefer to keep it local? Start as a guest and work offline after the first download.</p>
        <a className="dl-cta" href={start}>{existing?'Open my planner':'Get started'} <span>→</span></a>
      </div>
      <div className="dl-phone" aria-label="Mobile planner example"><b>✦ dayline.</b><h3>My <em>overview</em></h3>
        <div className="dl-dates">{['M','T','W','T','F','S','S'].map((d,i)=><span key={i}>{d}<br/>{14+i}</span>)}</div>
        <div className="dl-tile">Daily rituals <b>2 / 3</b><div><i/>Morning walk</div><div><i/>Drink water</div><div><i/>Read 10 pages</div></div>
        <div className="dl-tile">Sleep <b>7.5 h</b></div>
      </div>
    </section>
    <div className="dl-top dl-footer"><Brand/><a href="#preview">Back to preview ↑</a></div>
  </div>
}

'use client';
import EmailAccess from './EmailAccess';
import {useEffect,useState} from 'react';
import {signIn} from 'next-auth/react';
import {dateKey} from '../../types/planner';
import {Brand,Palette,useEntry,type Theme} from './Shared';
import Sky from './Sky';
import {InfinityArt} from './PublicArt';
import {applySetup,goalSuggestions,cleanNames,type StarterGoal} from '../../lib/onboarding';
const suggestions=['Read 10 pages','Take a walk','Journal','Stretch','Meditate','Practice a skill'];

export default function Entry({setup=false}:{setup?:boolean}){
  const {ready,existing,email,status,setState,setTheme,refresh}=useEntry();
  const [theme,T]=useState<Theme>('lavender'),[name,N]=useState(''),[goal,G]=useState('');
  const [goals,GS]=useState<StarterGoal[]>([]),[goalCategory,GC]=useState<StarterGoal['category']>('Personal'),[customHabit,CH]=useState(''),[categories,CS]=useState<string[]>([]),[customCategory,CC]=useState(''),[taskCategory,TC]=useState('');
  const categorySuggestions=['Study','Work','Shopping','Ideas','Personal','Health'];
  function toggleGoal(g:StarterGoal){GS(old=>old.some(x=>x.name.toLowerCase()===g.name.toLowerCase())?old.filter(x=>x.name.toLowerCase()!==g.name.toLowerCase()):old.length<20?[...old,g]:old)}
  const [habits,H]=useState<string[]>([]),[task,Q]=useState(''),[time,D]=useState('09:00');
  const [error,E]=useState(''),[busy,B]=useState(false),[callback,C]=useState(false);
  const [step,J]=useState(0);
  const [redeeming]=useState(()=>typeof window!=='undefined'&&/^#(signup|reset)=/.test(location.hash));
  useEffect(()=>{
    const params=new URLSearchParams(location.search);
    if(params.has('error'))E('Sign-in did not finish. Try again or continue locally.');
    C(params.has('google')||params.has('email'));
  },[]);
  useEffect(()=>{
    if(!ready||status==='checking')return;
    if(status==='conflict')location.replace('/sync');
    else if(setup&&existing)location.replace('/today');
    else if(!setup&&email&&!redeeming)location.replace(existing?'/today':'/onboarding');
  },[ready,setup,status,existing,email,redeeming]);
  const waiting=!ready||status==='checking';
  async function google(){
    B(true);E('');
    try{await signIn('google',{redirectTo:'/onboarding?google=1'})}
    catch{E('Unable to start Google sign-in. Please try again.');B(false)}
  }
  function finish(skip:boolean){
    if(waiting||existing||busy)return;
    B(true);
    setState(p=>skip?({...p,life:{...p.life,profile:{name:''}}}):applySetup(p,{name,goals,habits,categories,task,time,taskCategory,day:dateKey()},()=>crypto.randomUUID()));
    if(!skip)setTheme(theme);
    location.replace('/today');
  }
  return <div className={setup?"dl dl-entry":"dl dl-entry dl-auth-cinema"} data-sky={theme}>{setup&&<Sky/>}
    <div className="dl-top"><Brand/><a href="/welcome">← Back to preview</a></div>
    <div className="dl-centered">
    {!setup&&<div className="dl-auth-art"><small>DAYLINE / YOUR PERSONAL SPACE</small><InfinityArt/><div><h2>Every day,<br/><em>a new chapter.</em></h2><p>Make space for the person you are becoming.</p></div></div>}
    {!setup?<section className="dl-panel">
      <div className="dl-spark">✦</div><small>WELCOME TO DAYLINE</small><h1>Your space<br/><em>awaits.</em></h1>
      <p>Sign in to sync your planner across devices.</p>
      <button className="dl-cta" disabled={waiting||busy||status==='offline'||!!email} onClick={google}>
        <svg width="19" height="19" viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285f4" d="M22.6 12.3q0-1.2-.2-2.2H12v4.2h5.9a5 5 0 01-2.2 3.3v2.8h3.6a10.7 10.7 0 003.3-8.1"/><path fill="#34a853" d="M12 23q4.5 0 7.3-2.6l-3.6-2.8a6.7 6.7 0 01-10-3.5H2v2.8A11 11 0 0012 23"/><path fill="#fbbc05" d="M5.7 14.1a7 7 0 010-4.2V7.1H2a11 11 0 000 9.8z"/><path fill="#ea4335" d="M12 5.3c1.7 0 3.1.6 4.2 1.6l3.2-3.1A11 11 0 002 7.1l3.7 2.8A6.6 6.6 0 0112 5.3"/></svg>
        {busy?'Opening Google…':waiting?'Checking account…':'Continue with Google'}</button>
      <EmailAccess disabled={waiting||busy||status==='offline'}/>
      <a className="dl-guest" href={existing?'/today':'/onboarding'}>{existing?'Open saved planner':'Continue as guest'} →</a>
      <p className="dl-fine">{status==='offline'?'Reconnect for Google sign-in. ':''}Guest data stays in this browser.</p>
      {error&&<p role="alert">{error}</p>}
    </section>:waiting||existing||callback&&!email?<section className="dl-panel">
      <h1>{waiting||existing?'Opening Dayline…':'Sign-in incomplete'}</h1>
      {!waiting&&!existing&&<><button className="dl-cta" onClick={refresh}>Check again</button><a className="dl-guest" href="/login">Back to sign in</a></>}
    </section>:<section className="dl-panel dl-setup">
      <small>YOUR FIRST CHAPTER · {step+1} / 5</small><div className="setup-progress">{[0,1,2,3,4].map(i=><i key={i} data-active={i<=step}/>)}</div>
      <h1>{['Make it','Dream a little','Find your rhythm','Make a plan','Ready to begin'][step]} <em>{['yours.','bigger.','daily.','your way.','?'][step]}</em></h1>
      <form onSubmit={e=>{e.preventDefault();if(step<4)J(step+1);else finish(false)}}><div className="setup-step" key={step}>
      {step===0&&<><label>Preferred name<input maxLength={40} value={name} onChange={e=>N(e.target.value)} placeholder="What should we call you?"/></label><fieldset><legend>Choose your atmosphere</legend><Palette value={theme} change={T}/><div className="setup-theme-preview"><span>✦ dayline.</span><strong>My <em>overview</em></strong><div><i/> Daily rhythm <b>70%</b></div><div><i/> A moment for myself</div><small>Illustrative theme preview</small></div></fieldset></>}
      {step===1&&<><fieldset><legend>What would make this year yours?</legend><div className="dl-options">{goalSuggestions.map(([name,category])=><button key={name} type="button" aria-pressed={goals.some(g=>g.name===name)} onClick={()=>toggleGoal({name,category})}>{name}</button>)}</div></fieldset><div className="setup-add"><input aria-label="Custom goal" placeholder="Your own goal" maxLength={200} value={goal} onChange={e=>G(e.target.value)}/><select aria-label="Goal category" value={goalCategory} onChange={e=>GC(e.target.value as StarterGoal['category'])}>{['Health','Study','Money','Travel','Creative','Personal','Other'].map(c=><option key={c}>{c}</option>)}</select><button type="button" disabled={!goal.trim()||goals.length>=20} onClick={()=>{if(!goals.some(g=>g.name.toLowerCase()===goal.trim().toLowerCase()))toggleGoal({name:goal.trim(),category:goalCategory});G('')}}>Add</button></div><div className="setup-selected">{goals.map(g=><button type="button" key={g.name} onClick={()=>toggleGoal(g)}>{g.name} ×</button>)}</div></>}
      {step===2&&<><fieldset><legend>Small things you want to repeat</legend><div className="dl-options">{suggestions.map(h=><button key={h} type="button" aria-pressed={habits.includes(h)} onClick={()=>H(habits.includes(h)?habits.filter(x=>x!==h):cleanNames([...habits,h],20,200))}>{h}</button>)}</div></fieldset><div className="setup-add"><input aria-label="Custom habit" maxLength={200} value={customHabit} onChange={e=>CH(e.target.value)} placeholder="Your own habit"/><button type="button" disabled={!customHabit.trim()||habits.length>=20} onClick={()=>{H(cleanNames([...habits,customHabit],20,200));CH('')}}>Add</button></div><div className="setup-selected">{habits.map(h=><button type="button" key={h} onClick={()=>H(habits.filter(x=>x!==h))}>{h} ×</button>)}</div></>}
      {step===3&&<><fieldset><legend>Organise your to-do lists</legend><div className="dl-options">{categorySuggestions.map(c=><button key={c} type="button" aria-pressed={categories.includes(c)} onClick={()=>CS(categories.includes(c)?categories.filter(x=>x!==c):cleanNames([...categories,c],30,40))}>{c}</button>)}</div></fieldset><div className="setup-add"><input aria-label="Custom task category" maxLength={40} value={customCategory} onChange={e=>CC(e.target.value)} placeholder="New category"/><button type="button" disabled={!customCategory.trim()||categories.length>=30} onClick={()=>{CS(cleanNames([...categories,customCategory],30,40));CC('')}}>Add</button></div><div className="setup-selected">{categories.map(c=><button type="button" key={c} onClick={()=>CS(categories.filter(x=>x!==c))}>{c} ×</button>)}</div><label>Today's first priority (optional)<input value={task} onChange={e=>Q(e.target.value)} maxLength={200} placeholder="A 30-minute task"/></label><div className="dl-first"><label>Start time<input type="time" value={time} onChange={e=>D(e.target.value)}/></label><label>Category<select value={categories.includes(taskCategory)?taskCategory:''} onChange={e=>TC(e.target.value)}><option value="">None</option>{categories.map(c=><option key={c}>{c}</option>)}</select></label></div></>}
      {step===4&&<div className="setup-summary"><p>{name.trim()?'Welcome, '+name.trim()+'.':'Welcome to Dayline.'}</p><div><span>Goals</span><b>{goals.length}</b></div><div><span>Daily habits</span><b>{habits.length}</b></div><div><span>Task categories</span><b>{categories.length}</b></div><div><span>First task</span><b>{task.trim()||'Not added'}</b></div><p>You can change all of these later.</p></div>}
      </div><button className="dl-cta" disabled={busy}>{step===4?'Open my planner →':'Continue →'}</button>{step>0&&<button type="button" className="dl-skip" onClick={()=>J(step-1)}>← Back</button>}
      <button className="dl-skip" type="button" disabled={busy} onClick={()=>finish(true)}>Skip setup</button></form>
    </section>}
    </div></div>
}

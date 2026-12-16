'use client';
import EmailAccess from './EmailAccess';
import {useEffect,useState} from 'react';
import {signIn} from 'next-auth/react';
import {dateKey} from '../../types/planner';
import {Brand,Palette,useEntry,type Theme} from './Shared';
import Sky from './Sky';
const suggestions=['Read 10 pages','Take a walk','Journal','Stretch','Meditate','Practice a skill'];

export default function Entry({setup=false}:{setup?:boolean}){
  const {ready,existing,email,status,setState,setTheme,refresh}=useEntry();
  const [theme,T]=useState<Theme>('lavender'),[name,N]=useState(''),[goal,G]=useState('');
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
    const first=skip?'':task.trim();
    const additions=(skip?[]:habits).map(name=>({id:crypto.randomUUID(),name,days:[] as string[]}));
    const tasks=first?[{id:crypto.randomUUID(),name:first,time,date:dateKey(),duration:30,done:false}]:[];
    setState(p=>({...p,life:{...p.life,profile:{name:skip?'':name.trim()}},
      goals:skip?p.goals:goal.trim()||p.goals,habits:[...p.habits,...additions],tasks:[...p.tasks,...tasks]}));
    if(!skip)setTheme(theme);
    location.replace('/today');
  }
  return <div className="dl dl-entry" data-sky={theme}><Sky/>
    <div className="dl-top"><Brand/><a href="/welcome">← Back to preview</a></div>
    <div className="dl-centered">
    {!setup?<section className="dl-panel">
      <div className="dl-spark">✦</div><h1>Your space<br/><em>awaits.</em></h1>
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
      <small>YOUR FIRST CHAPTER · {step+1} / 3</small><div className="setup-progress">{[0,1,2].map(i=><i key={i} data-active={i<=step}/>)}</div>
      <h1>Make it <em>yours.</em></h1>
      <form onSubmit={e=>{e.preventDefault();if(step<2)J(step+1);else finish(false)}}><div className="setup-step" key={step}>{step===0&&<>
        <label>Preferred name<input maxLength={40} value={name} onChange={e=>N(e.target.value)} placeholder="What should we call you?"/></label>
        <label>One goal to work towards<input value={goal} maxLength={200} onChange={e=>G(e.target.value)} placeholder="Learn a new language"/></label>
        </>}{step===1&&<><div className="dl-first"><label>Today’s priority<input value={task} onChange={e=>Q(e.target.value)} maxLength={200} placeholder="First 30-minute task"/></label>
        <label>Start time<input type="time" value={time} onChange={e=>D(e.target.value)}/></label></div>
        <fieldset><legend>Daily habits</legend><div className="dl-options">{suggestions.map(h=><button key={h} type="button" aria-pressed={habits.includes(h)} onClick={()=>H(habits.includes(h)?habits.filter(x=>x!==h):[...habits,h])}>{habits.includes(h)?'✓ ':'+ '}{h}</button>)}</div></fieldset>
        </>}{step===2&&<fieldset><legend>Theme</legend><Palette value={theme} change={T}/></fieldset>}</div>
        <button className="dl-cta" disabled={busy}>{step===2?'Open my planner →':'Continue →'}</button>{step>0&&<button type="button" className="dl-skip" onClick={()=>J(step-1)}>← Back</button>}
        <button className="dl-skip" type="button" disabled={busy} onClick={()=>finish(true)}>Skip setup</button>
      </form>
    </section>}
    </div></div>
}

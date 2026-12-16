'use client';
import {useEffect,useState} from 'react';
import {signIn} from 'next-auth/react';

type Mode='login'|'signup'|'reset'|'finish';
const labels={login:'Sign in with email',signup:'Send verification link',reset:'Send reset link',finish:'Save password'};

export default function EmailAccess({disabled}:{disabled:boolean}){
  const [mode,setMode]=useState<Mode>('login');
  const [link,setLink]=useState<{purpose:string;token:string}|null>(null);
  const [address,setAddress]=useState('');
  const [message,report]=useState('');
  const [busy,setBusy]=useState(false);
  const [available,enable]=useState<boolean|null>(null);
  useEffect(()=>{
    const result=/^#(signup|reset)=([a-zA-Z0-9_-]{43})$/.exec(location.hash);
    if(result){
      setLink({purpose:result[1],token:result[2]});
      setMode('finish');
      history.replaceState(null,'','/login');
    }
    const check=()=>fetch('/api/account',{cache:'no-store'}).then(r=>r.json()).then(x=>enable(x.enabled===true)).catch(()=>enable(false));
    void check();
    window.addEventListener('online',check);
    return ()=>window.removeEventListener('online',check);
  },[]);
  function switchTo(next:Mode){
    setMode(next);report('');setLink(null)
  }
  async function submit(e:React.FormEvent<HTMLFormElement>){
    e.preventDefault();
    if(disabled||busy)return;
    const form=new FormData(e.currentTarget);
    const secret=String(form.get('password')??'');
    if(mode==='finish'&&secret!==form.get('confirm')){report('The passwords do not match.');return}
    setBusy(true);report('');
    try{
      if(mode==='login'){
        const result=await signIn('credentials',{email:address.trim().toLowerCase(),password:secret,redirect:false,redirectTo:'/onboarding?email=1'});
        if(!result?.ok||result.error){report('Could not sign in. Check your email and password or try again later.');return}
        location.replace('/onboarding?email=1');return;
      }
      const payload=mode==='finish'?{action:'finish',...link,password:secret}:{action:'request',purpose:mode,email:address};
      const res=await fetch('/api/account',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
      const data=await res.json();
      if(res.ok&&mode==='finish')switchTo('login');
      report(data.message);
    }catch{report('Could not reach Dayline. Check your connection and try again.')}
    finally{setBusy(false)}
  }
  return <div className="email-access">
    <div className="email-divider">or use email</div>
    {mode==='finish'?<h2>{link?.purpose==='signup'?'Verify & set password':'Choose a new password'}</h2>:
      <div className="email-modes">{(['login','signup'] as const).map(x=>
        <button key={x} disabled={busy} type="button" aria-pressed={mode===x} onClick={()=>switchTo(x)}>{x==='login'?'Sign in':'Create account'}</button>)}</div>}
    {mode==='signup'&&<p>Verify your email first, then choose a password. Google and email accounts have separate planners.</p>}
    {mode==='reset'&&<p>Enter the address you used to create your password account.</p>}
    <form key={mode} onSubmit={submit}>
      {mode!=='finish'&&<label>Email address<input name="email" type="email" autoComplete="username" required maxLength={254} value={address} onChange={e=>setAddress(e.target.value)} placeholder="you@example.com"/></label>}
      {(mode==='login'||mode==='finish')&&<label>{mode==='login'?'Password':'New password · 15–128 characters'}<input type="password" name="password" autoComplete={mode==='login'?'current-password':'new-password'} required minLength={15} maxLength={128}/></label>}
      {mode==='finish'&&<label>Confirm password<input type="password" name="confirm" autoComplete="new-password" required minLength={15} maxLength={128}/></label>}
      {available===false&&<p role="status">Email signup and recovery are unavailable. You can still use Google or continue as a guest.</p>}
      <button className="dl-cta" disabled={disabled||busy||(mode!=='login'&&!available)}>{busy?'Please wait…':labels[mode]}</button>
    </form>
    {message&&<p role="status">{message}</p>}
    <button className="email-text" disabled={busy} onClick={()=>switchTo(mode==='login'||mode==='finish'?'reset':'login')}>{mode==='login'?'Forgot password?':mode==='finish'?'Request another reset link':'Back to sign in'}</button>
  </div>
}

'use client';
import {useEffect,useRef,useState} from 'react';
import {usePathname,useRouter} from 'next/navigation';
const workspaces=new Set(['/today','/planner','/habits','/journal','/wellness','/notes','/goals','/analytics','/vision','/wrapped','/wheel','/sync']);
export default function MotionLayer(){
 const path=usePathname(),router=useRouter(),[notice,N]=useState<{text:string,id:number}|null>(null),[haptic,H]=useState(false);
 const timer=useRef<ReturnType<typeof setTimeout>|null>(null),pending=useRef(false),sequence=useRef(0);
 useEffect(()=>{try{H(localStorage.getItem('dayline-haptic')==='1')}catch{}},[]);
 useEffect(()=>{pending.current=false;const main=document.querySelector<HTMLElement>('main.studio');if(!main||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const animations:Animation[]=[];const items=Array.from(main.children).filter(e=>e.matches('section, header, .glass')).slice(0,14);
 items.forEach((el,i)=>{if(el instanceof HTMLElement&&typeof el.animate==='function')animations.push(el.animate([{opacity:.35,transform:'translateY(10px)'},{opacity:1,transform:'translateY(0)'}],{duration:420,delay:Math.min(i*35,245),easing:'cubic-bezier(.2,.75,.25,1)',fill:'backwards'}))});
 return()=>animations.forEach(a=>a.cancel())
 },[path]);
 useEffect(()=>{function navigate(e:MouseEvent){
 if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.altKey||e.shiftKey||!navigator.onLine)return;
 const link=e.target instanceof Element?e.target.closest('a'):null;if(!link||link.getAttribute('target')||link.hasAttribute('download'))return;
 const href=link.getAttribute('href');if(!href||!workspaces.has(href)||href===path||!workspaces.has(path))return;
 e.preventDefault();if(pending.current)return;pending.current=true;
 router.push(href);
 // Avoid leaving navigation locked if a network request fails.
 window.setTimeout(()=>{pending.current=false},1500);
 }document.addEventListener('click',navigate,true);return()=>document.removeEventListener('click',navigate,true)},[path,router]);
 useEffect(()=>{function celebrate(e:Event){const detail=(e as CustomEvent<{text?:string}>).detail;N({text:detail?.text||'A little progress today.',id:++sequence.current});if(timer.current)clearTimeout(timer.current);timer.current=setTimeout(()=>N(null),2200);if(haptic&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&'vibrate' in navigator)try{navigator.vibrate(12)}catch{}}
 window.addEventListener('dayline-achievement',celebrate);return()=>{window.removeEventListener('dayline-achievement',celebrate);}},[haptic]);
 useEffect(()=>()=>{if(timer.current)clearTimeout(timer.current)},[]);
 function toggle(){const v=!haptic;H(v);try{localStorage.setItem('dayline-haptic',v?'1':'0')}catch{}}
 return <>{workspaces.has(path)&&<div className="motion-settings"><button type="button" aria-pressed={haptic} onClick={toggle}>Haptics {haptic?'on':'off'}</button></div>}<div className="motion-announcement" role="status" aria-live="polite">{notice&&<div className="motion-celebration" key={notice.id}><span className="motion-spark" aria-hidden="true">✦</span><span>{notice.text}</span><button aria-label="Dismiss celebration" onClick={()=>N(null)}>×</button><div className="motion-confetti" aria-hidden="true">{Array.from({length:10},(_,i)=><i key={i} style={{transform:'rotate('+i*36+'deg)'}}/>)}</div></div>}</div></>
}

'use client';
import {useId,useEffect,useRef} from 'react';
import {themes} from '../ui/ThemePicker';
import type {Theme} from './Shared';
export function InfinityArt(){
 const id=useId().replace(/:/g,'');
 return <svg className="dl-infinity-art" viewBox="0 0 720 460" aria-hidden="true"><defs><linearGradient id={id} x1="0" y1="0" x2="1" y2="1"><stop stopColor="var(--tint)"/><stop offset=".5" stopColor="var(--sun)"/><stop offset="1" stopColor="var(--dawn)"/></linearGradient><radialGradient id={id+'halo'}><stop stopColor="var(--haze)" stopOpacity=".8"/><stop offset="1" stopColor="var(--haze)" stopOpacity="0"/></radialGradient></defs><ellipse cx="360" cy="230" rx="350" ry="220" fill={'url(#'+id+'halo)'}/><g className="dl-orbits" fill="none" stroke="var(--tint)" opacity=".24">{[145,180,215].map(r=><ellipse key={r} cx="360" cy="230" rx={r*1.55} ry={r*.8} transform="rotate(-18 360 230)" strokeDasharray={r===180?'2 8':undefined}/>)}</g>{Array.from({length:44},(_,i)=><circle key={i} cx={30+(i*137)%660} cy={30+(i*73)%400} r={i%7===0?2:.8} fill="var(--sun)" opacity={.2+(i%5)*.12}/>)}<g className="dl-ribbon" fill="none" stroke={'url(#'+id+')'}>{Array.from({length:17},(_,i)=><path key={i} d={'M360 230 C '+(160+i*3)+' '+(12+i*5)+' '+(45+i*5)+' '+(90+i*4)+' '+(76+i*4)+' 230 S '+(235+i*3)+' '+(430-i*5)+' 360 230 S '+(650-i*4)+' '+(55+i*5)+' '+(644-i*4)+' 230 S '+(485-i*3)+' '+(425-i*5)+' 360 230'} strokeWidth={i===8?2.4:.8} opacity={.28+i*.04}/>)}</g><circle cx="360" cy="230" r="4" fill="var(--sun)"/></svg>
}
const moods:Record<Theme,string>={lavender:'Soft focus',midnight:'After hours',forest:'Grounded',rose:'Warm light',mono:'Pure clarity',paper:'Slow mornings'};
export function ThemeGallery({value,change}:{value:Theme;change:(t:Theme)=>void}){
 return <div className="dl-gallery" role="group" aria-label="Preview an atmosphere">{themes.map(([id,label])=><button type="button" key={id} data-sky={id} aria-pressed={value===id} onClick={()=>change(id)}><div className="dl-swatch-art"><div className="dl-swatch-sun"/><div className="dl-swatch-ui"><span>✦ dayline.</span><i/><i/><b>Today · 70%</b></div></div><div className="dl-swatch-label"><span><strong>{label}</strong><small>{moods[id]}</small></span><span aria-hidden="true">{value===id?'✓':'↗'}</span></div></button>)}</div>
}
export function usePublicMotion(){
 const ref=useRef<HTMLDivElement>(null);
 useEffect(()=>{const el=ref.current;if(!el)return;const mq=matchMedia('(prefers-reduced-motion: reduce)');let frame=0;function update(){frame=0;if(!el)return;el.style.setProperty('--scroll-shift',mq.matches?'0px':Math.min(110,window.scrollY*.15)+'px')}function schedule(){if(!frame)frame=requestAnimationFrame(update)}window.addEventListener('scroll',schedule,{passive:true});mq.addEventListener('change',schedule);schedule();return()=>{cancelAnimationFrame(frame);window.removeEventListener('scroll',schedule);mq.removeEventListener('change',schedule)}},[]);
 return ref;
}

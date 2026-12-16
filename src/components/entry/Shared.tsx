'use client';
import {usePlanner} from '../../hooks/usePlanner';
import {sameSnapshot,emptySnapshot} from '../../lib/sync';
import {themes} from '../ui/ThemePicker';
import type {Snapshot} from '../../lib/snapshot';
export type Theme=Snapshot['theme'];
export function useEntry(){
  const planner=usePlanner();
  const existing=planner.ready&&!sameSnapshot(planner.snapshot,emptySnapshot);
  return {...planner,existing};
}
export function Palette({value,change}:{value:Theme;change:(t:Theme)=>void}){
  return <div className="dl-palette" role="group" aria-label="Colour theme">
    {themes.map(([id,label,color])=><button key={id} type="button" title={label} aria-label={label} aria-pressed={value===id} onClick={()=>change(id)}><i style={{background:color}}/></button>)}
    <span>{themes.find(([id])=>id===value)?.[1]}</span>
  </div>
}
export function Brand(){return <a className="dl-brand" href="/welcome">✦ dayline.</a>}

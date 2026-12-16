'use client';
import {useState} from 'react';
import {usePlanner} from '../../hooks/usePlanner';
import {dateKey} from '../../types/planner';
import Card from '../ui/Card';

export function offset(day:string, delta:number){
  const d=new Date(day+'T12:00:00');
  d.setDate(d.getDate()+delta);
  return dateKey(d);
}

export function streak(days:string[],today:string){
  const history=new Set(days);
  let day=history.has(today)?today:offset(today,-1), count=0;
  while(history.has(day)){count++;day=offset(day,-1)}
  return count;
}

const areas=['Health','Study','Friends','Rest','Money','Growth'];
const colors=['#a8e7cb','#8ccdfc','#c7abff','#f3a3cd','#ffd59a','#d9ea97'];
function point(i:number,r:number){
  return [145+Math.sin(i*Math.PI/3)*r,120-Math.cos(i*Math.PI/3)*r];
}
export function Insights({day}:{day:string}){
  const {state:s,setState:set}=usePlanner();
  const [range,change]=useState(7);
  const [edit,show]=useState(false);
  const values=s.life?.balance??areas.map(()=>0);
  const data=Array.from({length:range},(_,i)=>{
    const key=offset(day,i-range+1);
    const tasks=s.tasks.filter(t=>t.date===key&&t.done);
    const habits=s.habits.filter(h=>h.days.includes(key)).length;
    return {key,tasks:tasks.length,habits,minutes:tasks.reduce((sum,t)=>sum+t.duration,0)};
  });
  const max=Math.max(1,...data.map(d=>Math.max(d.tasks,d.habits)));
  const sum=(field:'minutes'|'tasks'|'habits')=>data.reduce((n,d)=>n+d[field],0);
  return <>
    <Card title="Activity flow" className="flow-chart">
      <div className="switch">{[7,30].map(n=><button key={n} aria-pressed={range===n} onClick={()=>change(n)}>{n}D</button>)}</div>
      <div className="totals"><span>Tasks <b>{sum('tasks')}</b></span><span>Habits <b>{sum('habits')}</b></span></div>
      <div className="columns">{data.map((d,i)=><div key={d.key} title={d.key+' · '+d.tasks+' tasks, '+d.habits+' habits'}>
        <i style={{height:100*d.tasks/max+'%'}}/><i style={{height:100*d.habits/max+'%'}}/>
        <small>{range===7?new Date(d.key+'T12:00:00').toLocaleDateString('en',{weekday:'narrow'}):i%6===0?d.key.slice(-2):''}</small>
      </div>)}</div>
      <p>{sum('minutes')} min in completed tasks · last {range} days</p>
    </Card>
    <Card title="Life balance" className="balance">
      <button className="switch" onClick={()=>show(!edit)}>{edit?'Done':'Rate areas'}</button>
      {edit?areas.map((a,i)=><label className="rating" key={a}>{a}<input type="range" min="0" max="10" value={values[i]} onChange={e=>{
        const balance=values.slice();balance[i]=Number(e.target.value);
        set(p=>{const year=new Date().getFullYear(),list=p.life?.visionYears??[],old=list.find(v=>v.year===year);return {...p,life:{...p.life,balance,visionYears:old?list.map(v=>v.year===year?{...v,balance}:v):list.length<50?[...list,{year,word:'',reflection:'',balance}]:list}}})
      }}/>{values[i]}</label>):
      <svg viewBox="0 0 290 240" role="img" aria-label={areas.map((a,i)=>a+' '+values[i]+' of 10').join(', ')}>
        {areas.map((a,i)=>{
          const [x,y]=point(i,110);
          const sector=(r:number)=>'M145 120 L'+point(i-.5,r)+' A'+r+' '+r+' 0 0 1 '+point(i+.5,r)+'Z';
          return <g key={a}><path d={sector(90)} fill={colors[i]} opacity=".22"/>
            <path d={sector(values[i]*9)} fill={colors[i]} opacity=".9"/>
            <text x={x} y={y+4} fontSize="12" fill="currentColor" textAnchor="middle">{a}</text>
            <title>{a+' '+values[i]+'/10'}</title></g>
        })}
        {[18,36,54,72,90].map(r=><circle key={r} cx="145" cy="120" r={r} fill="none" stroke="currentColor" opacity=".23"/>)}
        <circle cx="145" cy="120" r="24" fill="var(--panel)"/>
        <text x="145" y="125" textAnchor="middle" fill="currentColor" fontSize="15">{s.life?.balance?(values.reduce((a,b)=>a+b,0)/6).toFixed(1):'—'}</text>
      </svg>}
      <p>Personal ratings · out of 10</p>
    </Card>
  </>
}

export function CheckIn({day}:{day:string}){
  const {state:s,setState:set}=usePlanner();
  function log(k:'mood'|'energy'|'sleep',v:number){
    set(p=>({...p,life:{...p.life,[k]:{...p.life?.[k],[day]:v}}}))
  }
  return <Card title="Check-in" className="checkin">
    {(['mood','energy'] as const).map(k=><div key={k}><p>{k==='mood'?'Mood':'Energy'}</p>
      <div className="levels">{[1,2,3,4,5].map(v=><button key={v} aria-label={k+' '+v+' of 5'} aria-pressed={s.life?.[k]?.[day]===v} onClick={()=>log(k,v)}>
        {k==='energy'?v:<svg viewBox="0 0 24 24" width="24" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="12" cy="12" r="10"/><path d={'M8 9v2 M16 9v2 M7 15 Q12 '+(15+2*(v-3))+' 17 15'}/></svg>}
      </button>)}</div></div>)}
    <label>Sleep · {s.life?.sleep?.[day]??'—'} h<input type="range" min="0" max="24" step=".5" value={s.life?.sleep?.[day]??0} onChange={e=>log('sleep',Number(e.target.value))}/></label>
  </Card>
}

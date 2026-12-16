'use client';
import {useOfflineStatus} from '../cloud/Offline';
import {useState,useEffect} from 'react';
import {usePlanner} from '../../hooks/usePlanner';
import {dateKey} from '../../types/planner';
type Install=Event&{prompt:()=>Promise<unknown>};
const storage='dayline.alerts.v1';
export default function Device(){
  const {state,ready}=usePlanner();
  const offlineStatus=useOfflineStatus();
  const [install,I]=useState<Install|null>(null);
  const [open,O]=useState(false);
  const [alerts,A]=useState(false);
  const [message,M]=useState('');
  useEffect(()=>{
    const listen=(e:Event)=>{e.preventDefault();I(e as Install)};
    window.addEventListener('beforeinstallprompt',listen);
    try{A('Notification' in window&&Notification.permission==='granted'&&localStorage.getItem(storage)==='on')}catch{}
    return ()=>window.removeEventListener('beforeinstallprompt',listen)
  },[]);
  useEffect(()=>{
    if(!ready||!alerts)return;
    function check(){
      const now=new Date(),day=dateKey(now),time=now.toTimeString().slice(0,5);
      for(const t of state.tasks){
        if(t.done||t.date!==day||t.time!==time)continue;
        const tag=day+time+t.id;
        try{
          const key='dayline.last-alerts';
          const last=JSON.parse(localStorage.getItem(key)??'[]') as string[];
          if(last.includes(tag))continue;
          localStorage.setItem(key,JSON.stringify([...last.filter(x=>x.startsWith(day+time)),tag]));
          navigator.serviceWorker.ready.then(reg=>reg.showNotification('Dayline · '+time,{body:t.name,tag,icon:'/icons/192'})).catch(()=>M('Check notification permissions.'))
        }catch{M('Device storage unavailable.')}
      }
    }
    check();
    const timer=setInterval(check,15000);
    return ()=>clearInterval(timer)
  },[alerts,ready,state.tasks]);
  async function toggle(){
    try{
      if(!('Notification' in window&&'serviceWorker' in navigator))return M('Notifications unavailable in this browser.');
      if(!alerts&&await Notification.requestPermission()!=='granted')return M('Allow notifications in site settings to turn on alerts.');
      localStorage.setItem(storage,alerts?'off':'on');A(!alerts);M('')
    }catch{M('Could not change reminders on this device.')}
  }
  return <div className="device">
    <button aria-expanded={open} onClick={()=>O(!open)}>Device settings</button>
    {open&&<div className="device-menu"><div role="status" className="offline-readiness">{offlineStatus}</div>
      {install?<button onClick={async()=>{try{await install.prompt()}finally{I(null)}}}>Install Dayline</button>:<p>To install, use your browser’s Install app or Add to Home Screen option if available.</p>}
      <button aria-pressed={alerts} onClick={toggle}>{alerts?'Disable':'Enable'} reminders</button>
      <p>Shows task names on this device at their start time while Dayline is running. Background tabs may delay alerts.</p>
      <div role="status">{message}</div>
    </div>}
  </div>
}

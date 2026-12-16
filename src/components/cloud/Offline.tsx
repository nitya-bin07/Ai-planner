'use client';
import {useEffect,useState} from 'react';

export function Offline(){
  const [offline,setOffline]=useState(false);
  useEffect(()=>{
    const update=()=>setOffline(!navigator.onLine);
    update();
    window.addEventListener('online',update);
    window.addEventListener('offline',update);
    // Next's client-side links request uncached RSC payloads. Navigate using
    // the saved public document instead when the network is down.
    function follow(e:MouseEvent){
      if(navigator.onLine||e.defaultPrevented||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
      const a=e.target instanceof Element?e.target.closest<Element>('a'):null;
      if(a&&(a instanceof HTMLAnchorElement||a instanceof SVGAElement)&&!a.hasAttribute('download')&&!a.getAttribute('target')){
        const href=a.getAttribute('href');if(!href)return;const url=new URL(href,location.href);if(url.origin!==location.origin||url.pathname.startsWith('/api/')||url.pathname===location.pathname&&url.hash)return;
        e.preventDefault();
        location.assign(url.href);
      }
    }
    document.addEventListener('click',follow,true);
    return ()=>{
      window.removeEventListener('online',update);
      window.removeEventListener('offline',update);
      document.removeEventListener('click',follow,true);
    }
  },[]);
  return offline?<div className="offline-line" role="status">Offline · Editing on this device</div>:null;
}

export function useOfflineStatus(){
  const [label,set]=useState('Preparing offline access…');
  useEffect(()=>{
    if(!('serviceWorker' in navigator)||process.env.NODE_ENV!=='production'){
      set('Offline access unavailable in this browser.');return;
    }
    let stopped=false;
    const sw=navigator.serviceWorker;
    const report=(text:string)=>{if(!stopped)set(text)};
    const inspect=()=>{
      if(!sw.controller)return;
      const channel=new MessageChannel();
      channel.port1.onmessage=e=>{
        report(e.data?'Ready offline · all 16 pages':'Reconnect to refresh offline access.');
        channel.port1.close();
      };
      sw.controller.postMessage('dayline-check',[channel.port2]);
    };
    const register=()=>{
      sw.register('/sw.js?build='+encodeURIComponent(process.env.NEXT_PUBLIC_SHELL_BUILD!),{updateViaCache:'none'})
        .then(reg=>{
          const worker=reg.installing;
          if(worker)worker.addEventListener('statechange',()=>{
            if(worker.state==='redundant'&&!sw.controller)report('Offline setup failed. Reconnect and refresh.');
          });
          inspect();
        }).catch(()=>{if(!sw.controller)report('Offline setup failed. Reconnect and refresh.');else inspect()});
    };
    inspect();
    if(navigator.onLine)register();
    else if(!sw.controller)report('Reconnect to prepare offline access.');
    window.addEventListener('online',register);
    sw.addEventListener('controllerchange',inspect);
    return ()=>{
      stopped=true;
      window.removeEventListener('online',register);
      sw.removeEventListener('controllerchange',inspect);
    }
  },[]);
  return label;
}

'use client';
import {useEffect,useRef} from 'react';
import {lifeWords,wordPosition,streamWord} from '../../lib/opening';
export default function WordStream({elapsed}:{elapsed:React.RefObject<number>}){
 const canvas=useRef<HTMLCanvasElement>(null);
 useEffect(()=>{const el=canvas.current;if(!el)return;const ctx=el.getContext('2d');if(!ctx)return;let frame=0;let previous=-100;const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;if(reduced)return;
 function resize(){if(!el||!ctx)return;const d=Math.min(devicePixelRatio||1,2),w=Math.max(1,el.clientWidth),h=Math.max(1,el.clientHeight);el.width=Math.round(w*d);el.height=Math.round(h*d)}resize();const observer=new ResizeObserver(resize);observer.observe(el);
 function draw(now:number){if(!ctx||!el)return;const t=elapsed.current;if(now-previous>=30){previous=now;const w=el.width,h=el.height,scale=Math.min(w,h)/600;ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,w,h);ctx.setTransform(scale,0,0,scale,(w-600*scale)/2,(h-600*scale)/2);ctx.textAlign='center';ctx.textBaseline='middle';
 if(t>=3600&&t<19000){const phase=Math.floor((t-3600)/180),mobile=el.clientWidth<480,count=mobile?36:72;const merge=Math.max(0,Math.min(1,(t-11500)/2200)),morph=Math.max(0,Math.min(1,(t-15000)/3200));
 for(let j=0;j<count;j++){const i=mobile?j*2:j;const p=wordPosition(i,t),u=i/72*Math.PI*2;const x=300+(p.x-300)*(1-morph)+238*Math.cos(u)*morph,y=300+(p.y-300)*(1-morph)+238*Math.sin(u)*morph;const word=streamWord(j,phase,count);ctx.fillStyle=j%5===0?'#fff6e2':'#e8cda4';ctx.globalAlpha=(.48+(j%5)*.12)*(1-merge*.72);ctx.font=(j%5===0?'bold ':'')+(mobile?22:16+j%4*2)+'px Georgia';if(merge<1){ctx.save();ctx.translate(x,y);const shrink=Math.max(.015,1-merge);ctx.scale(shrink,shrink);ctx.fillText(word,0,0);ctx.restore()}ctx.globalAlpha=merge*.95;ctx.beginPath();ctx.arc(x,y,1.1+merge*1.5,0,Math.PI*2);ctx.fill()}
 if(t<9700){const i=Math.floor((t-3600)/420)%lifeWords.length;ctx.globalAlpha=.96;ctx.font='italic '+(mobile?48:45)+'px Georgia';ctx.fillStyle='#fff1d6';ctx.fillText(lifeWords[i],300,300)}ctx.globalAlpha=1}
 }frame=requestAnimationFrame(draw)}frame=requestAnimationFrame(draw);return()=>{cancelAnimationFrame(frame);observer.disconnect()}},[elapsed]);
 return <canvas ref={canvas} className="life-word-stream" aria-hidden="true"/>;
}

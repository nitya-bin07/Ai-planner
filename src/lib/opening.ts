// A sampled figure eight continuously becomes a circular orbit.
export function morphPath(progress:number){const p=Math.max(0,Math.min(1,progress));return Array.from({length:129},(_,i)=>{const t=i*2*Math.PI/128;const x=300+(1-p)*185*Math.sin(t)+p*238*Math.cos(t);const y=300+(1-p)*95*Math.sin(2*t)+p*238*Math.sin(t);return (i?'L':'M')+x.toFixed(2)+' '+y.toFixed(2)}).join(' ')+' Z'}

export const openingDuration=19000;
export function openingStage(t:number){return t<1800?0:t<3600?1:t<11500?2:t<15000?3:t<openingDuration?4:5}

export {lifeWords} from './lifeWords';
import {lifeWords} from './lifeWords';
export function wordPosition(i:number,t:number){const a=i*2.399963+t*.0042,r=65+(i*29)%220;const u=i/72*2*Math.PI;const blend=Math.max(0,Math.min(1,(t-9700)/1800));const b=blend*blend*(3-2*blend);return {x:300+(1-b)*Math.cos(a)*r+b*185*Math.sin(u),y:300+(1-b)*Math.sin(a)*r+b*95*Math.sin(2*u),blend:b}}

// Non-overlapping batches per cycle, distributed by a coprime stride.
export function streamWord(slot:number,batch:number,count:number){const stride=lifeWords.length%7===0?1:7;return lifeWords[((batch*count+slot)*stride)%lifeWords.length]}

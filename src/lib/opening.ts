// A sampled figure eight continuously becomes a circular orbit.
export function morphPath(progress:number){const p=Math.max(0,Math.min(1,progress));return Array.from({length:129},(_,i)=>{const t=i*2*Math.PI/128;const x=300+(1-p)*185*Math.sin(t)+p*238*Math.cos(t);const y=300+(1-p)*95*Math.sin(2*t)+p*238*Math.sin(t);return (i?'L':'M')+x.toFixed(2)+' '+y.toFixed(2)}).join(' ')+' Z'}

export const openingDuration=19000;
export function openingStage(t:number){return t<3200?0:t<6400?1:t<8000?2:t<13300?3:t<openingDuration?4:5}

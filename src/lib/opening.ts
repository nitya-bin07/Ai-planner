// A sampled figure eight continuously becomes a circular orbit.
export function morphPath(progress:number){const p=Math.max(0,Math.min(1,progress));return Array.from({length:129},(_,i)=>{const t=i*2*Math.PI/128;const x=300+(1-p)*185*Math.sin(t)+p*238*Math.cos(t);const y=300+(1-p)*95*Math.sin(2*t)+p*238*Math.sin(t);return (i?'L':'M')+x.toFixed(2)+' '+y.toFixed(2)}).join(' ')+' Z'}

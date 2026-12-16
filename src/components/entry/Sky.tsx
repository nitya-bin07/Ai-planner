// Seeded coordinates keep the landscape identical during hydration.
function noise(i:number){
  const v=Math.sin(i*78.233+3.14)*43758.5453;
  return v-Math.floor(v)
}
function ridge(layer:number){
  const y=(x:number)=>Math.round(538+layer*52-Math.pow(Math.abs(x-720)/720,1.3)*(260-layer*31)
    +Math.sin(x/90+layer*3)*34+Math.sin(x/32+layer*4)*12+Math.sin(x/13)*4+noise(x+layer)*7);
  let line='M-5 860';
  for(let x=-4;x<=1444;x+=4)line+=' L'+x+' '+y(x);
  return line+' V860Z'
}
export default function Sky(){
  return <div className="dl-sky" aria-hidden="true">
    <svg viewBox="0 0 1440 860" preserveAspectRatio="none">
      <defs>
        <linearGradient id="mist" x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="var(--night)"/><stop offset=".34" stopColor="var(--haze)"/>
          <stop offset=".58" stopColor="var(--dawn)"/><stop offset="1" stopColor="var(--night)"/>
        </linearGradient>
        <radialGradient id="halo"><stop stopColor="#fff4c9" stopOpacity=".94"/><stop offset="1" stopColor="#ffd8ae" stopOpacity="0"/></radialGradient>
        <linearGradient id="fade" x2="0" y2="1"><stop stopColor="var(--night)" stopOpacity="0"/><stop offset="1" stopColor="var(--night)"/></linearGradient>
      </defs>
      <path fill="url(#mist)" d="M0 0H1440V860H0Z"/>
      <ellipse cx="713" cy="500" rx="590" ry="208" fill="url(#halo)"/>
      <g className="dl-stars">{Array.from({length:150},(_,i)=><circle key={i} fill="#fff" opacity={(.28+noise(i+66)*.7).toFixed(2)} cx={Math.round(noise(i)*1440)} cy={Math.round(noise(i+300)*410)} r={i%12===0?1.6:.75}/>)}</g>
      {[0,1,2,3,4].map(i=><path key={i} d={ridge(i)} fill="var(--night)" opacity={[.21,.38,.59,.8,.98][i]}/>)}
      <path fill="url(#fade)" d="M0 520H1440V860H0Z"/>
    </svg>
    <i className="dl-moon"/>
  </div>
}

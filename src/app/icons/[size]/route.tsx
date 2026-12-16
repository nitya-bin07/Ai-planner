import {ImageResponse} from 'next/og';
export function generateStaticParams(){return ['192','512','180'].map(size=>({size}))}
export async function GET(_:Request,{params}:{params:Promise<{size:string}>}){
  const {size}=await params;
  if(!['180','192','512'].includes(size))return new Response(null,{status:404});
  const n=Number(size);
  return new ImageResponse(<div style={{display:'flex',background:'linear-gradient(145deg,#76639f,#231934)',width:n,height:n}}>
    <svg width={n} height={n} viewBox="0 0 100 100"><path fill="#fff1ca" d="M50 13 Q53 47 87 50 Q53 53 50 87 Q47 53 13 50 Q47 47 50 13Z"/><circle cx="74" cy="24" r="5" fill="#dbccff"/></svg>
  </div>,{width:n,height:n})
}

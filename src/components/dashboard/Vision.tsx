'use client';
import {useState} from 'react';
import {usePlanner} from '../../hooks/usePlanner';
import Card from '../ui/Card';

export async function thumbnail(file:File){
  const bitmap=await createImageBitmap(file);
  const canvas=document.createElement('canvas');
  canvas.width=300;canvas.height=200;
  const scale=Math.max(300/bitmap.width,200/bitmap.height);
  const w=bitmap.width*scale,h=bitmap.height*scale;
  canvas.getContext('2d')!.drawImage(bitmap,(300-w)/2,(200-h)/2,w,h);
  bitmap.close();
  const result=canvas.toDataURL('image/jpeg',.65);
  if(result.length>40000)throw Error();
  return result;
}
export default function Vision({initialYear}:{initialYear:number}){
  const {state:s,setState:set,ready}=usePlanner();
  const list=s.life?.vision??[];
  const [error,message]=useState('');
  const [busy,wait]=useState(false);
  return <Card title="Vision board" className="vision">
    <div className="tiles">{list.map(v=><article key={v.id}>
      {v.image&&<img alt="" src={v.image}/>}
      <button aria-label={'Remove '+v.name} onClick={()=>{if(confirm('Remove this vision card?'))set(p=>({...p,life:{...p.life,vision:list.filter(a=>a.id!==v.id)}}))}}>×</button>
      <label><small>{v.year}</small><input type="checkbox" checked={v.done} onChange={()=>set(p=>({...p,life:{...p.life,vision:list.map(a=>a.id===v.id?{...a,done:!a.done}:a)}}))}/><span className={v.done?'line-through':''}>{v.name}</span></label>
    </article>)}</div>
    {list.length<8?<form onSubmit={async e=>{
      e.preventDefault();
      const form=e.currentTarget, data=new FormData(form), name=String(data.get('goal')).trim();
      if(!name)return;
      wait(true);message('');
      try{
        const file=data.get('image') as File;
        const image=file.size?await thumbnail(file):undefined;
        const item={id:crypto.randomUUID(),name,year:Number(data.get('year')),image,done:false};
        set(p=>({...p,life:{...p.life,vision:[...p.life?.vision??[],item].slice(0,8)}}));
        form.reset();
      }catch{message('Choose a smaller JPEG or PNG.')}finally{wait(false)}
    }}>
      <input name="goal" aria-label="Milestone" placeholder="Something to work towards…" maxLength={200} required/>
      <input name="year" aria-label="Target year" type="number" min="1900" max="9999" key={ready?"local":"shell"} defaultValue={ready?new Date().getFullYear():initialYear} required/>
      <input name="image" aria-label="Optional photo" type="file" accept="image/jpeg,image/png,image/webp"/>
      <button disabled={!ready||busy}>Pin goal</button>
    </form>:<p>All eight spaces are filled.</p>}
    {error&&<p role="alert">{error}</p>}
  </Card>
}

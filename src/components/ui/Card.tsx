'use client';
import {useContext} from 'react';
import {WorkspaceContext,widgets,defaultOrder} from '../dashboard/WorkspaceContext';
import {usePlanner} from '../../hooks/usePlanner';

export default function Card({title,children,id,className=''}:{title:string;children:React.ReactNode;id?:string;className?:string}){
  const {view,hidden,custom}=useContext(WorkspaceContext);
  const {state,setState}=usePlanner();
  const home=view==='today', editing=home&&custom;
  if(home?hidden.includes(title):!widgets.some(([name,page])=>name===title&&page===view))return null;
  const saved=state.life?.layout??[];
  const titles=Array.from(new Set([...saved.map(w=>w.title),...defaultOrder])).filter(t=>defaultOrder.includes(t));
  const layout=titles.map(t=>({title:t,width:saved.find(w=>w.title===t)?.width??0}));
  const index=titles.indexOf(title);
  const visible=titles.filter(t=>!hidden.includes(t));
  const width=layout[index]?.width;
  function save(){
    setState(p=>({...p,life:{...p.life,layout}}))
  }
  function move(from:string,to:string){
    if(!titles.includes(from)||!titles.includes(to)||from===to)return;
    const [item]=layout.splice(titles.indexOf(from),1);
    layout.splice(titles.indexOf(to),0,item);
    save();
  }
  return <section id={id} className={'glass '+className}
    style={home?{order:index}:undefined} data-width={home?width:undefined}
    onDragOver={e=>{if(editing&&e.dataTransfer.types.includes('application/dayline'))e.preventDefault()}}
    onDrop={e=>{if(editing){e.preventDefault();move(e.dataTransfer.getData('application/dayline'),title)}}}>
    {editing&&<div className="arrange">
      <span draggable onDragStart={e=>e.dataTransfer.setData('application/dayline',title)}>⠿ Drag</span>
      {[-1,1].map(n=>{
        const dest=visible[visible.indexOf(title)+n];
        return <button key={n} disabled={!dest} aria-label={'Move '+title+(n<0?' earlier':' later')} onClick={()=>move(title,dest)}>{n<0?'↑':'↓'}</button>
      })}
      <select aria-label={title+' width'} value={width} onChange={e=>{layout[index].width=Number(e.target.value) as typeof width;save()}}>
        <option value="0">Auto</option><option value="4">Third</option><option value="6">Half</option><option value="12">Full</option>
      </select>
    </div>}
    <h2>{title}</h2>{children}
  </section>
}

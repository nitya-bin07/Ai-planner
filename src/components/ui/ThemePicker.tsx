'use client';
import { usePlanner } from '../../hooks/usePlanner';
import type { Snapshot } from '../../lib/snapshot';
export const themes: [Snapshot['theme'], string, string][] = [
  ['lavender','Lavender','#bba3ed'],['midnight','Midnight','#8cbcff'],
  ['forest','Forest','#a5d5a5'],['rose','Rose','#ffc4e1'],
  ['mono','Mono','#bdbdbd'],['paper','Paper','#d4b99a'],
];
export default function ThemePicker() {
  const { theme, setTheme, ready } = usePlanner();
  return <div className="theme-picker" aria-label="Dashboard theme">{themes.map(([id,label,color])=>
    <button key={id} type="button" disabled={!ready} aria-pressed={theme===id} onClick={()=>setTheme(id)}>
      <i style={{background:color}}/>{label}
    </button>)}</div>;
}

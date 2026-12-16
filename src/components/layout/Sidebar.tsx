'use client';
import {usePlanner} from '../../hooks/usePlanner';
import Device from './Device';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import SyncIndicator from '../cloud/SyncIndicator';
const links = [['◉','Today','/today'],['▦','Planner','/planner'],['✳','Habits','/habits'],['♡','Wellness','/wellness'],['▤','Notes','/notes'],['✎','Journal','/journal'],['◎','Goals','/goals'],['◫','Insights','/analytics'],['◇','Vision','/vision'],['✦','Life Wrapped','/wrapped'],['⇄','Cloud','/sync']];
export default function Sidebar() {
  const path = usePathname();
  const name=usePlanner().state.life?.profile?.name||'My space';
  return <aside><strong><a href="/welcome">✦ dayline.</a></strong><small className="nav-label">WORKSPACE</small>
    <nav>{links.map(([icon,label,href])=><Link key={href} href={href} aria-current={path===href?'page':undefined}><span aria-hidden="true">{icon}</span>{label}</Link>)}</nav>
    <div className="sidebar-bottom"><Device/><SyncIndicator/><div className="sidebar-foot"><div className="avatar">{name.slice(0,1).toUpperCase()}</div><div>{name}<small>Personal workspace</small></div></div></div>
  </aside>;
}

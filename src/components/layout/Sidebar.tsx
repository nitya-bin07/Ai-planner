'use client';
import Device from './Device';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import SyncIndicator from '../cloud/SyncIndicator';
const links = [['◉','Today','/'],['▦','Planner','/planner'],['✳','Habits','/habits'],['♡','Wellness','/wellness'],['▤','Notes','/notes'],['◎','Goals','/goals'],['◫','Insights','/analytics'],['◇','Vision','/vision'],['⇄','Cloud','/sync']];
export default function Sidebar() {
  const path = usePathname();
  return <aside><strong>✦ dayline.</strong><small className="nav-label">WORKSPACE</small>
    <nav>{links.map(([icon,label,href])=><Link key={href} href={href} aria-current={path===href?'page':undefined}><span aria-hidden="true">{icon}</span>{label}</Link>)}</nav>
    <div className="sidebar-bottom"><Device/><SyncIndicator/><div className="sidebar-foot"><div className="avatar">D</div><div>My space<small>Personal workspace</small></div></div></div>
  </aside>;
}

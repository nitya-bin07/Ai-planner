import ViewportFit from '../components/ui/ViewportFit';
import MotionLayer from '../components/ui/MotionLayer';
import {Offline} from '../components/cloud/Offline';
import { PlannerProvider } from '../components/cloud/PlannerProvider';
import type { Metadata, Viewport } from 'next';
import './globals.css';
import './studio.css';
import './entry.css';
import './habits.css';
import './vision.css';
import './goals.css';
import './journal.css';
import './tasks.css';
import './wrapped.css';
import './experience.css';
import './cinematic.css';
import './opening.css';
import './wheel.css';
import './setup.css';
import './analytics.css';
import './desktop.css';
import './motion.css';
import './responsive.css';
import './public-cinema.css';
export const viewport:Viewport={width:'device-width',initialScale:1,viewportFit:'cover'};
export const metadata: Metadata = { title: 'Dayline', icons:{apple:'/icons/180',icon:'/icons/192'}, description: 'Your personal life dashboard' };
export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en" suppressHydrationWarning><body><PlannerProvider><Offline/> {children}<MotionLayer/><ViewportFit/></PlannerProvider></body></html>;
}

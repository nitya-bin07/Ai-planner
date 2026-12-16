import MotionLayer from '../components/ui/MotionLayer';
import {Offline} from '../components/cloud/Offline';
import { PlannerProvider } from '../components/cloud/PlannerProvider';
import type { Metadata } from 'next';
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
export const metadata: Metadata = { title: 'Dayline', icons:{apple:'/icons/180',icon:'/icons/192'}, description: 'Your personal life dashboard' };
export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en" suppressHydrationWarning><body><PlannerProvider><Offline/> {children}<MotionLayer/></PlannerProvider></body></html>;
}

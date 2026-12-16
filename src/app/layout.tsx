import ThemeInit from '../components/cloud/ThemeInit';
import type { Metadata } from 'next'; import './globals.css'; export const metadata: Metadata={title:'Dayline',description:'Your personal life dashboard'}; export default function Layout({children}:{children:React.ReactNode}){return <html lang="en"><body><ThemeInit/>{children}</body></html>}

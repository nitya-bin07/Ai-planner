'use client';
import { useEffect } from 'react';
export default function ThemeInit() {
  useEffect(() => {
    try {
      const theme = localStorage.getItem('dayline-theme');
      if (theme && ['lavender','midnight','forest','rose','mono','paper'].includes(theme)) document.documentElement.dataset.theme = theme;
    } catch {}
  }, []);
  return null;
}

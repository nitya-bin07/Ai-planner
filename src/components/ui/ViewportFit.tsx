'use client';
import {useEffect} from 'react';
export default function ViewportFit(){
 useEffect(()=>{const vv=window.visualViewport,root=document.documentElement;let frame=0;function update(){cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>{const el=document.activeElement;const editing=el instanceof HTMLElement&&el.matches('textarea,input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=button]),[contenteditable=true]');const keyboard=!!vv&&editing&&window.innerHeight-vv.height>120&&vv.scale===1;root.dataset.keyboard=keyboard?'open':'closed';})}update();vv?.addEventListener('resize',update);window.addEventListener('resize',update);document.addEventListener('focusin',update);document.addEventListener('focusout',update);return()=>{cancelAnimationFrame(frame);vv?.removeEventListener('resize',update);window.removeEventListener('resize',update);document.removeEventListener('focusin',update);document.removeEventListener('focusout',update);delete root.dataset.keyboard}},[]);
 return null;
}

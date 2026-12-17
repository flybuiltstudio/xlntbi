import { useEffect, useMemo, useRef } from 'react';
import { calculatorVersion } from '@/lib/calculators/yearly';
import { sanitizeEmbeddedHtml } from '@/lib/sanitize-html';

export function WealthTax({lang,year}:{lang:'hu'|'en';year:number}){
 const host=useRef<HTMLDivElement>(null);
 const version=calculatorVersion(lang==='hu'?'vagyonado':'wealth-tax',year);
 const html=useMemo(()=>sanitizeEmbeddedHtml(version.html),[version.html]);
 useEffect(()=>{
  const el=host.current;if(!el)return;
  el.innerHTML=html;
  const root=el.querySelector('[data-fcva-app]');
  root?.removeAttribute('data-fcva-mounted');
  return version.mount?.(el);
 },[html,version.mount]);
 return <main className="mx-auto max-w-6xl px-4 py-8 md:py-12">
  <h1 className="mb-2 text-3xl font-bold text-primary">{lang==='hu'?'Vagyonadó-kalkulátor':'Wealth tax calculator'}</h1>
  <p className="mb-7 text-muted-foreground">{lang==='hu'?'2026. tárgyév · fordulónap: 2026. december 31. · 2026. évi LXXV. törvény':'Tax year 2026 · Valuation date: 31 December 2026 · Act LXXV of 2026'}</p>
  <div key={lang} ref={host} data-calculator-year={year} dangerouslySetInnerHTML={{__html:html}} />
 </main>;
}

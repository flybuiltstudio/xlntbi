import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { applyCalculatorOrder, STATIC_CALCULATORS } from './order';
import { counterpartPath } from '../i18n/routes';
type Engine={calculate:(state:unknown)=>{totals:{computed:number;payableRounded:number;base:number}}};
function engine(language:'hu'|'en'):Engine{
 const source=readFileSync(`src/lib/calculators/vagyonado/mount-${language}-2026.js`,'utf8');
 const begin=source.indexOf('(function (root, factory)');
 const end=source.indexOf('(function (root, factory)',begin+1);
 const context:{self:{FCVA?:{engine:Engine}}}={self:{}};
 runInNewContext(source.slice(begin,end),context);
 const found=context.self.FCVA?.engine;if(!found)throw Error('No engine');return found;
}
const state=(value:number)=>({subject:{residency:'belfoldi'},items:{financial:[{id:'bank',kind:'bank',value,share:100,ownerType:'sajat',verified:true}]},debts:[],reductions:{}});
describe('copied wealth tax calculation',()=>{
 it.each(['hu','en'] as const)('calculates the 1 billion exemption and 2 billion example in %s',lang=>{
  const api=engine(lang);
  expect(api.calculate(state(1e9)).totals.payableRounded).toBe(0);
  expect(api.calculate(state(2e9)).totals.payableRounded).toBe(10e6);
 });
 it('keeps the source upper tax band and allowance',()=>{
  const original=readFileSync('src/lib/calculators/vagyonado/engine-2026.source.txt','utf8');
  // Parsed numeric tokens include bands, rates and all valuation constants, not strings/comments.
  expect(original).toContain('FREE_PART: 1e9');
  expect(engine('en').calculate(state(101e9)).totals.computed).toBe(1005e6);
 });
 it('keeps identical numeric results in both languages across tax bands',()=>{
  const hu=engine('hu'),en=engine('en');
  for(const value of [0,1e9,1e9+1,2e9,100e9,101e9])expect(en.calculate(state(value)).totals).toEqual(hu.calculate(state(value)).totals);
 });
});
describe('wealth calculator placement and language pairing',()=>{
 it('is currently last even when saved order includes custom calculators',()=>{
  const items=[{id:'static:netto-ber'},{id:'static:vagyonado'},{id:'custom:example'}];
  expect(applyCalculatorOrder(items,['static:vagyonado','static:netto-ber']).map(x=>x.id)).toEqual(['static:netto-ber','custom:example','static:vagyonado']);
  expect(STATIC_CALCULATORS[0]?.key).toBe('netto-ber');
  expect(STATIC_CALCULATORS.at(-1)?.key).toBe('vagyonado');
 });
 it('switches between the actual HU/EN pages in both directions',()=>{
  expect(counterpartPath('/kalkulatorok/vagyonado','en')).toBe('/en/calculators/wealth-tax');
  expect(counterpartPath('/en/calculators/wealth-tax','hu')).toBe('/kalkulatorok/vagyonado');
 });
});

describe('wealth-tax speech integration',()=>{
 it.each(['hu','en'] as const)('interprets the two-billion bank example locally in %s',lang=>{
  const source=readFileSync(`src/lib/calculators/vagyonado/mount-${lang}-2026.js`,'utf8');
  const begin=source.indexOf('(function (root, factory)');
  const context:{self:unknown;window:unknown;host:unknown;listen:unknown;trackTimeout:unknown;api?:{speech:{parse:(s:string)=>{data:{financial:{value:number}[]}}}}}={self:{},window:{},host:{},listen:()=>{},trackTimeout:()=>{}};
  context.self=context.window;
  // Run all libraries and the language bridge, without mounting the app UI.
  const finish=source.indexOf('(function () {\n    \"use strict\";\n    var E = window.FCVA.engine;');
  if(finish<0)throw Error('App boundary missing');
  runInNewContext(source.slice(begin,finish)+';this.api=window.FCVA;',Object.assign(context,{TextEncoder,TextDecoder}));
  const text=lang==='hu'?'A bankban 2000 millió forint van.':'I have two billion forints in my bank account.';
  expect(context.api?.speech.parse(text).data.financial[0]?.value).toBe(2e9);
 });
});

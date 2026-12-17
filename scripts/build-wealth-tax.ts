/** Build scoped bilingual wealth-tax sources; numerical expressions remain untouched. */
import ts from 'typescript';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
const dir='src/lib/calculators/vagyonado';
const translations: Record<string,string> = existsSync(`${dir}/translations.json`) ? JSON.parse(readFileSync(`${dir}/translations.json`,'utf8')) : {};
const legalHu='A kalkulátor tájékoztató jellegű becslés a megadott adatok és a 2026. évi LXXV. törvény alapján. Nem helyettesíti az értékbecslést, az adótanácsadást vagy a bevallás szakszerű elkészítését. A külföldi illetőségű és vagyonkezelési adóalanyokat nem kezeli.';
const legalEn='This calculator provides an indicative estimate based on the supplied data and Act LXXV of 2026. It does not replace professional valuation, tax advice or preparation of a tax return. Non-resident taxpayers and asset-management entities are not covered.';
const privacyHu='A számítás, a szöveg értelmezése és a PDF az eszközödön készül. A beírt adatokat nem küldjük szerverre. A piszkozat csak a megnyitott oldalon marad meg; későbbi folytatáshoz mentsd a PDF-et. Diktálásnál a böngésző beszédfelismerőjének adatkezelési feltételei érvényesek.';
const privacyEn='Calculations, text interpretation and PDF generation take place on your device. Entered data is not sent to our server. Drafts last only while this page is open; save the PDF to resume later. Dictation is subject to your browser speech-recognition privacy terms.';
function branding(value:string){return value.replace(/fairconto\.hu/gi,'xlntbi.hu').replace(/FairConto Zrt\./g,'XLNT BI').replace(/FairConto/gi,'XLNT BI').replace(/fairconto\.hu/g,'xlntbi.hu').replace(/Ruszin Zsolt/g,'Sarinay Dávid').replace(/14448043-2-43|72905001-1-40/g,'').replace(/XLNT BI Zrt\./g,'XLNT BI').replace(/XLNT BI\.hu/g,'xlntbi.hu');}
function transform(code:string,lang:'hu'|'en',name:string){
 const source=ts.createSourceFile(`${name}.js`,code,ts.ScriptTarget.ES2022,true,ts.ScriptKind.JS);
 const result=ts.transform(source,[(context)=>{
  const visit:ts.Visitor=(node)=>{
   if(ts.isCallExpression(node)){
    const x=node.expression;
    if(ts.isPropertyAccessExpression(x)&&ts.isIdentifier(x.expression)&&x.expression.text==='document'&&['querySelector','querySelectorAll'].includes(x.name.text))return ts.factory.createCallExpression(ts.factory.createPropertyAccessExpression(ts.factory.createIdentifier('host'),x.name.text),undefined,node.arguments.map(a=>ts.visitNode(a,visit) as ts.Expression));
    if(ts.isPropertyAccessExpression(x)&&x.name.text==='addEventListener')return ts.factory.createCallExpression(ts.factory.createIdentifier('listen'),undefined,[ts.visitNode(x.expression,visit) as ts.Expression,...node.arguments.map(a=>ts.visitNode(a,visit) as ts.Expression)]);
    if(ts.isIdentifier(x)&&x.text==='setTimeout')return ts.factory.createCallExpression(ts.factory.createIdentifier('trackTimeout'),undefined,node.arguments.map(a=>ts.visitNode(a,visit) as ts.Expression));
   }
   if(ts.isNewExpression(node)&&ts.isIdentifier(node.expression)&&node.expression.text==='SR')return ts.factory.createCallExpression(ts.factory.createIdentifier('trackRecognition'),undefined,[node.expression]);
   if(ts.isPropertyAccessExpression(node)&&ts.isIdentifier(node.expression)&&node.expression.text==='document'&&node.name.text==='body')return ts.factory.createIdentifier('host');
   if(ts.isStringLiteral(node)||ts.isNoSubstitutionTemplateLiteral(node)){
    let value=node.text;
    if(value.startsWith('A kalkulátor és az általa készített dokumentum'))value=lang==='hu'?legalHu:legalEn;
    else if(value.startsWith('A kalkulátorba beírt vagy diktált adatokat'))value=lang==='hu'?privacyHu:privacyEn;
    else {value=lang==='en'?(translations[value]??value):value;value=branding(value);}
    if(value==='Piszkozat mentése ezen az eszközön')value='Piszkozat megőrzése a lap bezárásáig';
    if(lang==='en'&&/Save draft on this device|Save a draft on this device|Save draft on this/.test(value))value='Keep draft until this page is closed';
    if(lang==='en'&&value==='hu-HU')value='en-GB';
    return ts.isStringLiteral(node)?ts.factory.createStringLiteral(value):ts.factory.createNoSubstitutionTemplateLiteral(value);
   }
   return ts.visitEachChild(node,visit,context);
  };return n=>ts.visitNode(n,visit) as ts.SourceFile;
 }]);
 const output=ts.createPrinter({removeComments:true}).printFile(result.transformed[0]!);result.dispose();return output;
}
let css=readFileSync(`${dir}/style.source.txt`,'utf8').replace(/\/\*[\s\S]*?\*\//g,'').replace(/-webkit-appearance:\s*none;\s*/g,'');
const colors:Record<string,string>={'#2a4ec4':'#047857','#1f3c9e':'#064e3b','#14225c':'#064e3b','#0e1846':'#022c22','#f4f6fb':'#f0fdf4','#e3e7f1':'#d1fae5','#fdeeed':'#ecfdf5','#ff8a7f':'#34d399','#ff9a90':'#6ee7b7','#e5392c':'#047857','#ea4335':'#059669','#8c1d17':'#022c22'};
for(const [from,to] of Object.entries(colors))css=css.replaceAll(from,to);
css=css.replaceAll('rgba(229, 57, 44, .32)','rgba(4,120,87,.22)').replaceAll('"Source Sans 3"','Inter');
css+='\n.fcva.fcva .fcva-mic{background:linear-gradient(135deg,#059669,#064e3b)}\n@media(prefers-reduced-motion:reduce){.fcva.fcva *{animation:none!important;transition:none!important;scroll-behavior:auto!important}}\n';
writeFileSync(`${dir}/style.css`,css);
for(const lang of ['hu','en'] as const){
 const config={version:'1.4.0',siteUrl:lang==='hu'?'https://xlntbi.hu/':'https://xlntbi.hu/en',siteLabel:'xlntbi.hu',portraitUrl:'',dictation:true,ai:{enabled:false},expert:{name:'XLNT BI',title:lang==='hu'?'Könyvelés és adótanácsadás':'Bookkeeping and tax advisory',lines:['xlntbi.hu']},assets:{fontRegular:'/calculator-assets/wealth-tax/regular.ttf',fontSemiBold:'/calculator-assets/wealth-tax/semibold.ttf',logo:'',logoPng:''},legal:{legalText:lang==='hu'?legalHu:legalEn,privacyText:lang==='hu'?privacyHu:privacyEn,privacyUrl:lang==='hu'?'/adatvedelmi-tajekoztato':'/en/privacy-policy'}};
 let parts=['engine','pdf','report','speech','app'].map(name=>{
  let code=readFileSync(`${dir}/${name}-2026.source.txt`,'utf8');
  if(name==='report')code=code.replaceAll('[42, 78, 196]','[4, 120, 87]').replaceAll('[20, 34, 92]','[6, 78, 59]').replaceAll('[110, 140, 225]','[52, 211, 153]').replaceAll('[160, 178, 230]','[110, 231, 183]').replaceAll('[196, 206, 236]','[167, 243, 208]');
  if(name==='app')code=code.replace('m.value = fmtNum(obj[f.key]); onChange(f.structural);','m.value = fmtNum(obj[f.key]); if (f.structural) onChange(true);').replace('fetchBytes(a.logo).catch(function () { return null; })','a.logo ? fetchBytes(a.logo).catch(function () { return null; }) : Promise.resolve(null)');
  if(name==='speech')code=code.replace(/function refreshToken\(\) \{[\s\S]*?\n  function aiConsent\(\)/,'function refreshToken(){return Promise.reject(new Error("AI disabled"));}\nfunction aiExtract(){return Promise.reject(new Error("AI disabled"));}\n  function aiConsent()');
  return transform(code,lang,name);
 });
 const helpers=`
const cleanup=[],timers=new Set(),recognitions=new Set();let disposed=false;
const listen=(target,type,fn,options)=>{target.addEventListener(type,fn,options);cleanup.push(()=>target.removeEventListener(type,fn,options));};
const trackTimeout=(fn,ms,...args)=>{const id=globalThis.setTimeout(()=>{timers.delete(id);if(!disposed)fn(...args)},ms);timers.add(id);return id;};
const trackRecognition=(SR)=>{const r=new SR();recognitions.add(r);return r;};
const drafts=new Map();const localStorage={getItem:k=>drafts.get(k)??null,setItem:(k,v)=>drafts.set(k,String(v)),removeItem:k=>drafts.delete(k)};
const scope={FCVA:{},FCVA_CONFIG:${JSON.stringify(config)}};
const window=new Proxy(globalThis.window,{get(t,k){if(k in scope)return scope[k];const v=Reflect.get(t,k,t);return typeof v==='function'?v.bind(t):v},set(t,k,v){scope[k]=v;return true}});const self=window;
const dispose=()=>{disposed=true;cleanup.splice(0).forEach(fn=>fn());timers.forEach(id=>clearTimeout(id));recognitions.forEach(r=>{r.onend=null;r.onresult=null;r.onerror=null;try{r.abort()}catch{}});drafts.clear();};
`;
 if(lang==='en'){
  const pure=readFileSync(`${dir}/speech-2026.source.txt`,'utf8').split('/* ================= Böngészős rész')[0]!;
  const source=ts.createSourceFile('parser.js',pure,ts.ScriptTarget.Latest,true,ts.ScriptKind.JS);
  const parser=ts.createPrinter({removeComments:true}).printFile(source);
  const words:Record<string,string>={
   'bank account':'bankszámla','company equity':'saját tőke','share capital':'saját tőke','net profit':'adózott eredmény','mortgage loan':'jelzáloghitel',
   'holiday home':'nyaraló','building plot':'telek','agricultural land':'termőföld','real estate':'ingatlan','with my wife':'a feleségemmel közösen','with my husband':'a férjemmel közösen',
   'billion':'milliárd','million':'millió','thousand':'ezer','hundred':'száz','ninety':'kilencven','eighty':'nyolcvan','seventy':'hetven','sixty':'hatvan','fifty':'ötven','forty':'negyven','thirty':'harminc','twenty':'húsz','nineteen':'tizenkilenc','eighteen':'tizennyolc','seventeen':'tizenhét','sixteen':'tizenhat','fifteen':'tizenöt','fourteen':'tizennégy','thirteen':'tizenhárom','twelve':'tizenkettő','eleven':'tizenegy','ten':'tíz','nine':'kilenc','eight':'nyolc','seven':'hét','six':'hat','five':'öt','four':'négy','three':'három','two':'két','one':'egy',
   'house':'ház','flat':'lakás','apartment':'lakás','land':'telek','garage':'garázs','office':'iroda','warehouse':'raktár','car':'autó','vehicle':'jármű','boat':'hajó','jewellery':'ékszer','artwork':'műtárgy','cash':'készpénz','savings':'bankszámla','bank':'bankban','shares':'részvény','crypto':'kripto','gold':'arany','loan':'hitel','debt':'tartozás','company':'kft','percent':'százalék','huf':'forint','forints':'forint','and':'és','worth':'értéke','i own':'van','i have':'van'
  };
  const bridge=`const originalParser=(function(){const self={};${parser}return self.FCVA.speech;})();
const englishWords=${JSON.stringify(words)};
const translateInput=text=>{let t=String(text).toLowerCase();for(const [en,hu] of Object.entries(englishWords))t=t.replace(new RegExp('\\\\b'+en+'\\\\b','g'),hu);return t;};
window.FCVA.speech.parse=(text)=>{const r=originalParser.parse(translateInput(text));const labels=${JSON.stringify({...Object.fromEntries(Object.entries(translations).filter(([key])=>key.length<60)),'Ház':'House','Bankszámla':'Bank account','Autó':'Car','Hitel':'Loan','Lakás':'Flat'})};const walk=o=>{if(!o||typeof o!=='object')return;for(const k of Object.keys(o)){if(typeof o[k]==='string'&&k==='label')o[k]=labels[o[k]]??o[k];else walk(o[k])}};walk(r);r.transcript=String(text);return r;};`;
  parts.splice(4,0,bridge);
 }
 const body=helpers+'\n'+parts.join('\n');
 writeFileSync(`${dir}/mount-${lang}-2026.js`,`export default function mount(host){${body}\nreturn dispose;\n}\n`);
 writeFileSync(`${dir}/mount-${lang}-2026.d.ts`,'export default function mount(host: HTMLElement): () => void;\n');
 writeFileSync(`${dir}/script-${lang}-2026.txt`,body);
}

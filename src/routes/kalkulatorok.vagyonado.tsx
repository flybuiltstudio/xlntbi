import { createFileRoute, Link } from '@tanstack/react-router';
import { WealthTax } from '@/components/WealthTax';
import { activeCalculatorYear } from '@/lib/calculators/yearly';
import { buildHead } from '@/lib/i18n/head';
export const Route=createFileRoute('/kalkulatorok/vagyonado')({
 loader:()=>({year:activeCalculatorYear('vagyonado')}),
 head:()=>buildHead({huPath:'/kalkulatorok/vagyonado',lang:'hu',title:'Vagyonadó-kalkulátor | XLNT BI',description:'Ingatlanok, társasági részesedések, pénzügyi vagyon és tartozások alapján készülő vagyonadó-becslés, részletes PDF-levezetéssel.'}),
 component:Page,
 errorComponent:()=> <p className="p-8">A kalkulátor nem tölthető be. <Link to="/kalkulatorok">Vissza a kalkulátorokhoz</Link></p>,
 notFoundComponent:()=> <p className="p-8"><Link to="/kalkulatorok">Vissza a kalkulátorokhoz</Link></p>,
});
function Page(){const {year}=Route.useLoaderData();return <WealthTax lang="hu" year={year} />;}

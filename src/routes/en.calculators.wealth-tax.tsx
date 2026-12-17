import { createFileRoute, Link } from '@tanstack/react-router';
import { WealthTax } from '@/components/WealthTax';
import { activeCalculatorYear } from '@/lib/calculators/yearly';
import { buildHead } from '@/lib/i18n/head';
export const Route=createFileRoute('/en/calculators/wealth-tax')({
 loader:()=>({year:activeCalculatorYear('wealth-tax')}),
 head:()=>buildHead({huPath:'/kalkulatorok/vagyonado',lang:'en',title:'Wealth tax calculator | XLNT BI',description:'Estimate Hungarian wealth tax from property, company interests, financial assets and debts, with a detailed downloadable PDF report.'}),
 component:Page,
 errorComponent:()=> <p className="p-8">The calculator could not be loaded. <Link to="/en/calculators">Back to calculators</Link></p>,
 notFoundComponent:()=> <p className="p-8"><Link to="/en/calculators">Back to calculators</Link></p>,
});
function Page(){const {year}=Route.useLoaderData();return <WealthTax lang="en" year={year} />;}

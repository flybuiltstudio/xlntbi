import FC_MODEL from "./model-2027.js";
export default function mount(host){
const cleanup=[],timers=new Set(),recognitions=new Set();let disposed=false;
const byId=(id)=>host.querySelector('#'+CSS.escape(String(id)));
const listen=(target,type,fn,options)=>{target.addEventListener(type,fn,options);if(!(target instanceof Node)||target===document)cleanup.push(()=>target.removeEventListener(type,fn,options));};
const trackTimeout=(fn,ms,...args)=>{const id=globalThis.setTimeout(()=>{timers.delete(id);if(!disposed)fn(...args)},ms);timers.add(id);return id;};
const trackRecognition=(SR)=>{const r=new SR();recognitions.add(r);return r;};
const scope={};
const window=new Proxy(globalThis.window,{get(t,k){if(k in scope)return scope[k];const v=Reflect.get(t,k,t);return typeof v==='function'?v.bind(t):v},set(t,k,v){scope[k]=v;return true}});
const dispose=()=>{disposed=true;cleanup.splice(0).forEach(fn=>fn());timers.forEach(id=>clearTimeout(id));recognitions.forEach(r=>{r.onend=null;r.onresult=null;r.onerror=null;try{r.abort()}catch{}});};

//#part:engine
function calculator(model, overrides = {}) {
    const cache = {}, active = new Set(), val = model.values, ast = model.ast;
    const err = (code) => { throw Error(code); }, num = x => { if (x == null || x === "")
        return 0; const n = Number(x); if (!Number.isFinite(n))
        err("#VALUE!"); return n; }, truth = x => !!num(x), norm = x => typeof x === "string" ? x.toLocaleLowerCase("hu") : x;
    function cmp(a, b) { if (a == null)
        a = typeof b === "string" ? "" : 0; if (b == null)
        b = typeof a === "string" ? "" : 0; if (typeof a !== typeof b) {
        const rank = x => typeof x === "boolean" ? 2 : typeof x === "string" ? 1 : 0;
        return rank(a) - rank(b);
    } a = norm(a); b = norm(b); return a === b ? 0 : a > b ? 1 : -1; }
    function pos(s) { const m = /^([A-Z]+)(\d+)$/.exec(s); if (!m)
        err("#NAME? " + s); return [Number(m[2]), [...m[1]].reduce((a, c) => a * 26 + c.charCodeAt(0) - 64, 0)]; }
    function key(r, c) { let s = ""; while (c) {
        c--;
        s = String.fromCharCode(65 + c % 26) + s;
        c = Math.floor(c / 26);
    } return s + r; }
    function get(k) { if (Object.hasOwn(overrides, k))
        return overrides[k]; if (Object.hasOwn(cache, k))
        return cache[k]; if (!ast[k])
        return val[k] ?? null; if (active.has(k))
        err("#CYCLE! " + k); active.add(k); try {
        return cache[k] = ev(ast[k]);
    }
    finally {
        active.delete(k);
    } }
    function range(s) { const [a, b] = s.split(":").map(pos); const rows = []; for (let r = a[0]; r <= b[0]; r++) {
        let row = [];
        for (let c = a[1]; c <= b[1]; c++)
            row.push(key(r, c));
        rows.push(row);
    } return rows; }
    function ev(a) {
        const [t, x, y, z] = a;
        if (t === "v")
            return x;
        if (t === "r")
            return x.includes(":") ? range(x) : get(x);
        if (t === "u") {
            let n = num(ev(y));
            return x === "%" ? n / 100 : x === "-" ? -n : n;
        }
        if (t === "o") {
            let l = ev(y), r = ev(z);
            switch (x) {
                case "=": return cmp(l, r) === 0;
                case "<>": return cmp(l, r) !== 0;
                case ">": return cmp(l, r) > 0;
                case "<": return cmp(l, r) < 0;
                case ">=": return cmp(l, r) >= 0;
                case "<=": return cmp(l, r) <= 0;
                case "&": return String(l ?? "") + String(r ?? "");
                case "+": return num(l) + num(r);
                case "-": return num(l) - num(r);
                case "*": return num(l) * num(r);
                case "/":
                    if (!num(r))
                        err("#DIV/0!");
                    return num(l) / num(r);
                case "^": return num(l) ** num(r);
            }
        }
        const v = i => ev(y[i]);
        switch (x) {
            case "IF": return truth(v(0)) ? v(1) : y[2] ? v(2) : false;
            case "CALL_ADDIN": try {
                return v(1);
            }
            catch (e) {
                if (y[0][1] === "_xlfn.IFNA" && !e.message.startsWith("#N/A"))
                    throw e;
                return v(2);
            }
            case "OR": return y.map(ev).some(truth);
            case "AND": return y.map(ev).every(truth);
            case "VLOOKUP": {
                let search = v(0), rs = v(1), col = num(v(2)) - 1;
                for (let row of rs)
                    if (cmp(get(row[0]), search) === 0)
                        return get(row[col]) ?? 0;
                err("#N/A");
            }
            case "SUM": return y.map(ev).flat(Infinity).reduce((s, x) => s + (typeof x === "number" ? x : typeof x === "string" && /^[A-Z]+\d+$/.test(x) ? (typeof get(x) === "number" ? get(x) : 0) : 0), 0);
            case "CONCATENATE": return y.map(ev).map(x => x ?? "").join("");
            case "ABS": return Math.abs(num(v(0)));
            case "ROUND": {
                let n = num(v(0)), p = 10 ** num(v(1));
                return Math.sign(n) * Math.round(Math.abs(n) * p) / p;
            }
            default: err("#NAME? " + x);
        }
    }
    return { get };
}

//#part:rules
const FC_PARAMS = { 2026: { min: 322800, guaranteed: 373200, average: 693700, health: 12300, day: 410, pensionerMotherSzocho: 34356720 }, 2027: { min: 347000, guaranteed: 396000, average: 745500, health: 12400, day: 410, pensionerMotherSzocho: null } };
const fcNum = x => Math.max(0, Number(x) || 0), fcRound = x => Math.round(x), fcCredit = (w, m) => fcRound(Math.max(0, Math.min(w, m, 2 * m - w) * .06));
function fcAnnualCredit(normal, total, months, min) { const cap = Math.min(12, Math.max(0, Math.floor(fcNum(months)))) * min, n = fcNum(normal), t = Math.max(n, fcNum(total)); const amount = t <= cap ? Math.min(n, cap) * .06 : (2 * cap - t) * .06; return fcRound(Math.min(n * .15, Math.max(0, amount))); }
function fcHoursCheck(id, wage, hours, year) {
    if (![1, 2, 3, 24].includes(id))
        return null;
    const p = FC_PARAMS[year], W = fcNum(wage), h = fcNum(hours);
    if (!W || !h)
        return null;
    const floor = id === 2 ? p.guaranteed : p.min, exact = floor * h / 40;
    return { ok: W + 0.5 >= exact, floor, required: fcRound(exact), maxHours: Math.floor(W / floor * 40 * 100 + 1e-9) / 100, hours: h, wage: W, kind: id === 2 ? "guaranteed" : "min", ekho: id === 24 };
}
function fcRounded(model, ov) {
    const raw = calculator(model, ov), rounded = { ...ov };
    for (const i of [6, 7, 8, 9, 10, 11, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24])
        rounded["N" + i] = fcRound(Number(raw.get("N" + i)) || 0);
    const intermediate = calculator(model, rounded);
    for (const i of [27, 30])
        rounded["N" + i] = fcRound(Number(intermediate.get("N" + i)) || 0);
    if ([model.values.Q25, model.values.Q26].includes(ov.B5)) {
        const remainder = fcNum(ov.B6) - rounded.N6 - rounded.N7 - rounded.N11;
        if (remainder <= 0)
            rounded.N27 = fcRound(rounded.N27 + remainder - rounded.N8);
    }
    return calculator(model, rounded);
}
function fcCalc(model, input, year = 2027) {
    const p = FC_PARAMS[year], ov = { ...input, S67: p.min, S60: p.guaranteed, S72: p.min, S73: p.average, S68: p.health, G2: "Magyar", S43: input.B7 >= 3 ? 440000 : input.B7 == 2 ? 266660 : 133340, S44: input.B7 >= 3 ? 440000 : 266660 };
    const original = calculator(model, ov), id = Number(original.get("R" + (Object.keys(model.values).find(k => /^Q\d+$/.test(k) && Number(k.slice(1)) >= 4 && Number(k.slice(1)) <= 34 && model.values[k] === ov.B5) || "Q4").slice(1)));
    if ([22, 23].includes(id)) {
        const statutory = id === 22 ? p.min * .92 : fcNum(input.B6) * .15;
        const elected = fcNum(input.farmerBase) > statutory ? fcNum(input.farmerBase) : 0;
        ov[id === 22 ? "AF25" : "AF26"] = elected || statutory;
        const mode = input.farmerSzocho || (id === 22 ? "taxable" : "flatExempt");
        const floor = elected || p.min;
        const income = id === 22 ? Math.max(0, Number(original.get("AC25")) || 0) : fcNum(input.farmerCurrentIncome);
        const szocho = mode === "exempt" || mode === "flatExempt" ? elected : mode === "flatTaxable" ? floor : Math.max(income, floor);
        ov[id === 22 ? "AK25" : "AK26"] = szocho;
    }
    if (input.B19 === model.values.V69) {
        const full = Number(calculator(model, { ...ov, B19: "" }).get("L15")) || 0;
        ov.AE69 = full * (year === 2026 ? 0.5 : 1);
    }
    if (id === 3) {
        const limit = p.pensionerMotherSzocho;
        ov.AK6 = limit && input.B10 === "Igen" ? Math.max(0, fcNum(input.B6) - fcNum(input.B17) - limit / 12) : 0;
    }
    if ([1, 2, 5, 8, 24].includes(id))
        ov.K20 = Number(original.get("H20") ? model.values["S" + (id + 3)] : 0) || 0;
    if (year === 2026) {
        const c = fcRounded(model, ov);
        return { c, lines: [], id, raw: original, credit: 0, family: 0, tbCredit: 0 };
    }
    const neutral = { ...ov, B7: 0, B8: 0, B9: 0, B10: "Nem", B11: "Nem", B12: "Nem", B13: "Nem" };
    const base = calculator(model, neutral), get = k => Number(base.get(k)) || 0;
    const taxBase = Math.max(0, get("AD42")), grossTax = fcRound(taxBase * .15);
    const wageIds = [1, 2, 3, 4, 5, 8, 24], workIds = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26];
    const isWage = input.wageMode === "yes" || (input.wageMode !== "no" && wageIds.includes(id));
    const work = input.workMode === "yes" || (input.workMode !== "no" && workIds.includes(id));
    const workTax = work ? grossTax : 0, wage = isWage ? Math.max(0, fcNum(input.B6) - fcNum(input.B17)) : 0;
    let remaining = grossTax, remainingWork = workTax, lines = [];
    function take(label, amount, workOnly = true) { const n = Math.min(remaining, workOnly ? remainingWork : remaining, fcRound(Math.max(0, amount))); remaining -= n; remainingWork = Math.max(0, remainingWork - n); lines.push({ label, amount: n }); return n; }
    const ekhoWage = id === 24 && !input.fcAdvance ? fcNum(input.B18) : 0, testWage = wage + fcNum(input.otherWage) + ekhoWage;
    const creditAmount = testWage <= p.min ? Math.min(wage, p.min) * .06 : Math.max(0, (2 * p.min - testWage) * .06);
    const credit = take("Ad\u00F3j\u00F3v\u00E1\u00EDr\u00E1s", input.credit === "Nem" || !isWage ? 0 : Math.min(wage * .06, fcRound(creditAmount)));
    if (["3", "4", "2", "30"].includes(input.mother))
        take({ "3": "H\u00E1romgyermekes anya", "4": "N\u00E9gy vagy t\u00F6bb gyermekes anya", "2": "40 \u00E9v alatti k\u00E9tgyermekes anya", "30": "30 \u00E9v alatti anya" }[input.mother], Math.min(taxBase, 1000000) * .15);
    if (input.young === "Igen")
        take("25 \u00E9v alattiak kedvezm\u00E9nye", Math.min(taxBase, p.average) * .15);
    if (input.B11 === "Igen")
        take("Szem\u00E9lyi kedvezm\u00E9ny", Math.round(p.min * .05 / 100) * 100);
    if (input.B12 === "Igen")
        take("Els\u0151 h\u00E1zasok kedvezm\u00E9nye", Math.min(5000, input.marriageShare === "" || input.marriageShare == null ? 5000 : fcNum(input.marriageShare)));
    if ([22, 23].includes(id))
        take("\u0150stermel\u0151i tev\u00E9kenys\u00E9gi kedvezm\u00E9ny", Math.min(100000, fcNum(input.activityCredit)));
    const dependents = Math.floor(fcNum(input.B7)), children = Math.min(dependents, Math.floor(fcNum(input.B8))), sick = Math.min(children, Math.floor(fcNum(input.sick))), alternating = Math.min(children, Math.floor(fcNum(input.alternating))), alternatingSick = Math.min(sick, alternating, Math.floor(fcNum(input.alternatingSick)));
    let entitlement = (dependents === 1 ? 20000 : dependents === 2 ? 40000 : dependents >= 3 ? 66000 : 0) * (children - alternating / 2) + 20000 * (sick - alternatingSick / 2);
    const family = input.familyAmount === "" || input.familyAmount == null ? entitlement : Math.min(entitlement, fcNum(input.familyAmount));
    const usedFamily = take("Csal\u00E1di ad\u00F3kedvezm\u00E9ny", family);
    const tbBefore = Math.max(0, fcRound(get("N6")) + fcRound(get("N7"))), tbCredit = Math.min(tbBefore, Math.max(0, family - usedFamily));
    const c = fcRounded(model, { ...neutral, AD55: remaining, AK45: tbCredit, N11: remaining, L11: taxBase });
    const result = { c, raw: base, lines, id, grossTax, credit, family, usedFamily, tbCredit, taxBase, unusedFamily: Math.max(0, family - usedFamily - tbCredit), entitlement };
    if (id === 24 && fcNum(input.B18) > 0 && !input.fcAdvance) {
        const a = fcCalc(model, { ...input, fcAdvance: true }, year);
        result.advance = { credit: a.credit, net: Number(a.c.get("N27")) || 0, szja: Number(a.c.get("N11")) || 0, tbCredit: a.tbCredit };
    }
    return result;
}
function fcCompareInput(input, targetYear) {
    if (targetYear === 2026) {
        const mother = ["2", "3", "4"].includes(input.mother);
        return { ...input, B10: mother ? "Igen" : input.B10, B13: input.mother === "30" || input.young === "Igen" ? "Igen" : input.B13 };
    }
    return { ...input, mother: input.mother && input.mother !== "none" ? input.mother : input.B10 === "Igen" ? "3" : "none" };
}

//#part:app
const MODEL_TEXT={"Nincs":"None","Igen":"Yes","Nem":"No","Munkaviszony":"Employment","Munkaviszony legalább középfokú végzettséggel, képesítéssel":"Employment requiring at least secondary education or qualification","Munkaviszony, öregségi nyugdíjas":"Employment, old-age pensioner","Munkaviszony, OECD államban, vagy A1 biztosított":"Employment, insured in an OECD state or holding an A1 certificate","Szövetkezeti tag (nem iskola- nyugdíjasszövetkezet)":"Cooperative member (not a school or pensioners' cooperative)","Szociális szövetkezeti tag":"Social cooperative member","Iskolaszövetkezet tagja":"School cooperative member","Bedolgozói, közszolgálati, közalkalmazotti, bírósági, ügyészségi jogviszony":"Outworker, civil service, public employee, court or prosecution service relationship","Társas vállalkozó":"Working member of a company","Társas vállalkozó legalább középfokú végzettséggel":"Working member of a company with at least secondary education","Egyházi szolgálati jogviszony (nem nyugdíjas)":"Church service relationship (not a pensioner)","Szabadfoglalkozású jogviszony (pl. egészségügyi tevékenységhez)":"Freelance relationship (e.g. for healthcare activity)","Kiegészítő tevékenységű társas vállalkozó (öregségi nyugdíjas)":"Working member of a company with supplementary activity (old-age pensioner)","Egyéni vállalkozó (vállalkozói kivét esetén)":"Sole proprietor (entrepreneurial withdrawal)","Egyéni vállalkozó legalább középfokú végzettséggel (kivét esetén)":"Sole proprietor with at least secondary education (withdrawal)","Állami projektértékelői jogviszony":"State project evaluator relationship","Egyéni ügyvéd":"Sole practitioner lawyer","Állatorvos":"Veterinarian","Kiegészítő tevékenységű egyéni vállalkozó (öregségi nyugdíjas)":"Sole proprietor with supplementary activity (old-age pensioner)","Megbízott":"Contractor under an engagement contract","Vezető tisztségviselő, szervezet képviselője":"Executive officer, representative of an organisation","Mezőgazdasági őstermelő (kezdő és a bevételi határ feletti)":"Agricultural primary producer (starting or above the revenue threshold)","Mezőgazdasági őstermelő (max. a bevétel az éves minimálbér ötszöröse)":"Agricultural primary producer (revenue up to five times the annual minimum wage)","Munkaviszony EKHO alatt":"Employment under EKHO","Társas vállalkozói viszony EKHO alatt":"Working member of a company under EKHO","Egyéni vállalkozó EKHO alatt":"Sole proprietor under EKHO","Egyéb jövedelem":"Other income","Osztalék, árfolyamnyereség magyar TB illetőségű személynél":"Dividend or capital gain of a person insured in Hungary","Ingatlan bérleti díj":"Real estate rental income","Ingósági bérleti díj":"Movable property rental income","Önálló tevékenységből származó jövedelem":"Income from independent activity","Szakképzettség nélküliek és mezőgazdasági munkakörösek":"Unskilled and agricultural workers","Munkaerőpiacra lépők első 2 éve":"Labour market entrants, first 2 years","Munkaerőpiacra lépők 3. éve":"Labour market entrants, 3rd year","GYED, GYES, GYET után visszatértek első 3 éve":"Returning after childcare benefits (GYED, GYES, GYET), first 3 years","GYED, GYES, GYET után visszatértek 4-5. éve":"Returning after childcare benefits (GYED, GYES, GYET), 4th–5th year","Megváltozott munkaképességű kedvezménye":"Allowance for workers with reduced work capacity","Közfoglalkoztatottak után":"Public works employees","PhD vagy doktori fokozatú kutató, vagy fejlesztő":"Researcher or developer with a PhD or doctoral degree","Felsőoktatási hallgató vagy doktorjelölt":"Higher education student or doctoral candidate","K+F tevékenység utáni érvényesíthető kedvezmény":"Allowance for R&D activity","KIVA":"KIVA","Adók és jarulékok, bérköltség havi alapon, akár cafetériával":"Taxes, contributions and wage cost on a monthly basis, with optional cafeteria","Paraméterek":"Parameters","Számfejtés":"Payroll breakdown","Jogviszony (válassz =>)":"Legal relationship (select =>)","Levonások":"Deductions","A javadalmazás összege, ha van":"Amount of remuneration, if any","Társadalombiztosítási járulék":"Social security contribution","Eltartott":"Dependants","Kedvezményezett eltartott":"Eligible dependants","Megosztott családi kedvezmény":"Shared family allowance","2 gyermekesek 40 év alatt, és 3 vagy több gyermekesek SZJA kedvezménye":"Income tax allowance for mothers of 2 children under 40 and mothers of 3 or more children","Súlyos fogyatékossággal élők adóalap-kedvezménye":"Tax base allowance for persons with severe disability","Személyi jövedelemadó":"Personal income tax","Első házas és személyi adóalap-kedvezmény":"First-marriage and personal tax base allowance","Összesen":"Total","25 év alattiak és 30 év alatti anyák SZJA kedvezménye":"Income tax allowance for under-25s and mothers under 30","Közép- vagy felsőfokú nappalis tanuló?":"Full-time secondary or higher education student?","Közterhek":"Employer charges","Van másik 36 órás munkaviszony, vagy társas vállalkozó?":"Another 36-hour employment, or working member of a company elsewhere?","Szociális hozzájárulási adó":"Social contribution tax","Heti munkaidő (munkaviszony esetén)":"Weekly working hours (for employment)","Szociális hozzájárulási adó kedvezmény (KIVA)":"Social contribution tax allowance (KIVA)","Béren kívüli juttatás havi összege, adóterhe {p}%":"Monthly fringe benefits, tax burden {p}%","Alsó járulékminimum miatt TB járulék":"Social security contribution due to the minimum contribution base","Egyes meghatározott juttatások (havi), adóterhe {p}%":"Certain specified benefits (monthly), tax burden {p}%","Adómentes cafeteria elemek havi összege":"Monthly tax-free cafeteria items","Megjegyzések":"Notes","A minimálbér 2026.01.01-től 322.800 Ft, a garantált bérminimum 373.200 Ft.":"From 1 January 2026 the minimum wage is HUF 322,800 and the guaranteed wage minimum is HUF 373,200.","A minimálbér 2027.01.01-től várhatóan 347.000 Ft, a garantált bérminimum 396.000 Ft.":"From 1 January 2027 the minimum wage is expected to be HUF 347,000 and the guaranteed wage minimum HUF 396,000.","Az alsó járulékminimumot nem kell megfizetni ellátások és részhónap esetén. A szünetelésre a teljes havi TB fizetendő.":"The minimum contribution base does not apply during benefits or partial months. For a suspension the full monthly social security contribution is payable.","Nettó járandóság":"Net pay","A társas- és egyéni vállalkozó már csak 100% után fizeti a szociális hozzájárulási adót.":"Working members of companies and sole proprietors now pay social contribution tax on 100% of the base only.","Összes adó":"Total taxes","A SZÉP kártyák egyetlen zsebe 2025-től kiegészült az Aktív Magyarok zsebbel!":"From 2025 the single SZÉP card pocket has been complemented by the Active Hungarians pocket.","Összes költség (bruttó + közterhek)":"Total cost (gross + employer charges)","Munkaviszony esetén kötelező a bérfizetés!":"Wages must be paid in an employment relationship!","A munkabér túl alacsony a munkaidőhöz képest!":"The wage is too low for the working hours!","Béren kívüli juttatás - SZJA":"Fringe benefits – personal income tax","Béren kívüli juttatás - SZOCHÓ":"Fringe benefits – social contribution tax","Egyes meghatározott juttatások - SZJA":"Certain specified benefits – personal income tax","Egyes meghatározott juttatások - SZOCHÓ":"Certain specified benefits – social contribution tax","Az EKHO alapja nem lehet kitöltött!":"The EKHO base must not be filled in!","Nettó bér, amelyből a cafeteria összege":"Net pay, of which cafeteria","Összes adó, amelyből a cafeteriára miatti adó":"Total taxes, of which tax on cafeteria","Az összes bérköltség, amelyből a cafeteria költsége":"Total wage cost, of which cafeteria cost","Társadalombiztosítási járulék, kedvezménnyel!":"Social security contribution, with allowance","Potenciális családi adóalap-kedvezmény":"Potential family tax base allowance","Maximális járulék kedvezmény":"Maximum contribution allowance","Személyi jövedelemadó, adóalap-kedvezménnyel!":"Personal income tax, with tax base allowance","Nyugdíjjárulék":"Pension contribution","Egészségügyi szolgáltatási járulék":"Health service contribution","Taggal, egyéni vállalkozóval szembeni követelés":"Receivable from the member or sole proprietor","Költségelszámolás összege (ha lehetséges)":"Deductible costs (where allowed)","Őstermelő előző évi jövedelme havi átlagban":"Primary producer's previous-year income, monthly average","Egyszerűsített közterherviselési hozzájárulás":"Simplified contribution (EKHO)","EKHO alap":"EKHO base","Hiányzik az EKHO alap !!!":"The EKHO base is missing!","Az éves bér összege a SZOCHÓ kiszámításához":"Annual wage for calculating social contribution tax","Adójóváírás":"Wage tax credit","Családi adókedvezmény":"Family tax allowance","Személyi kedvezmény":"Personal (disability) allowance","Első házasok kedvezménye":"First-marriage allowance","Őstermelői tevékenységi kedvezmény":"Primary producer activity allowance","Háromgyermekes anya":"Mother of three children","Négy vagy több gyermekes anya":"Mother of four or more children","40 év alatti kétgyermekes anya":"Mother of two children under 40","30 év alatti anya":"Mother under 30","25 év alattiak kedvezménye":"Under-25 allowance","Túl sok jogviszony / Too many type !":"Too many legal relationships!","A jövedelem nem lehet negatív!":"Income cannot be negative!","A kedvezmény összeg túl magas!":"The allowance amount is too high!","Gyerekkedvezmény és első házasok kedvezményének egyszerre történő alkalmazása kizárt!":"The child allowance and the first-marriage allowance cannot be applied at the same time!"};
const tr=(s)=>{if(typeof s!=='string')return s;const k=s.trim();if(Object.hasOwn(MODEL_TEXT,k))return MODEL_TEXT[k];const m=/\d+(?:[.,]\d+)?(?=%)/.exec(k);if(m){const g=k.replace(m[0],'{p}');if(Object.hasOwn(MODEL_TEXT,g))return MODEL_TEXT[g].replace('{p}',m[0]);}return s;};
const $ = id => byId(id), m = FC_MODEL, money = n => Math.round(Number(n) || 0).toLocaleString("en-GB") + " HUF", num = n => Number(n) || 0;
let year = 2027, mode = "monthly", state = {};
const jobs = Array.from({ length: 31 }, (_, i) => m.values["Q" + (i + 4)]), social = ["", ...Array.from({ length: 11 }, (_, i) => m.values["V" + (i + 60)])];
const defaults = () => ({ B5: jobs[0], B6: FC_PARAMS[year].min, B7: 0, B8: 0, B9: 0, B10: "Nem", B11: "Nem", B12: "Nem", B13: "Nem", B14: "Nem", B15: "Nem", B16: 40, B17: 0, B18: 0, B19: "", B20: 0, B21: 0, B22: 0, C23: 0, credit: "Igen", mother: "none", young: "Nem", sick: 0, alternating: 0, alternatingSick: 0, familyAmount: "", marriageShare: 5000, otherWage: 0, activityCredit: 0, wageMode: "auto", workMode: "auto" });
state = defaults();
function node(tag, txt, cls) { let e = document.createElement(tag); if (txt != null)
    e.textContent = tr(txt); if (cls)
    e.className = cls; return e; }
function field(parent, key, label, options = null, attrs = {}) { let box = node("div", null, "field"); let l = node("label", label); l.htmlFor = key; box.append(l); let e = node(options ? "select" : "input"); e.id = key; e.name = key; if (options) {
    for (let opt of options) {
        let [v, t] = Array.isArray(opt) ? opt : [opt, opt || "Nincs"];
        let o = node("option", t);
        o.value = v;
        e.append(o);
    }
}
else {
    e.type = "number";
    e.min = 0;
    e.step = attrs.step || 1;
    if (attrs.max != null)
        e.max = attrs.max;
    if (attrs.placeholder)
        e.placeholder = attrs.placeholder;
} e.value = state[key] ?? ""; listen(e, "input", () => { state[key] = options ? e.value : e.value === "" ? "" : Math.max(0, Math.min(attrs.max ?? 1e12, Number(e.value) || 0)); if (key === "B5") {
    const previous = state;
    state = defaults();
    for (const k of ["B6", "B7", "B8", "B9", "B10", "B11", "B12", "B13", "credit", "mother", "young", "sick", "alternating", "alternatingSick", "familyAmount", "marriageShare", "otherWage"])
        state[k] = previous[k];
    state.B5 = e.value;
    renderFields();
}
else if (["B7", "B8", "B12", "mother", "B11", "young", "alternating", "sick", "farmerSzocho"].includes(key))
    renderFields(key); render(); }); box.append(e); parent.append(box); return box; }
const yes = ["Nem", "Igen"];
function renderFields(focus) {
    const f = $("fields"), x = $("extra");
    f.replaceChildren();
    x.replaceChildren();
    field(f, "B5", "Legal relationship", jobs);
    let r;
    try {
        r = fcCalc(m, state, year);
    }
    catch (e) {
        return;
    }
    const c = r.c;
    const label = i => { let v = c.get("A" + i); return typeof v === "string" && v ? v : null; };
    for (let i = 6; i <= 22; i++) {
        if (year === 2027 && [7, 8, 9, 10, 11, 12, 13].includes(i))
            continue;
        let name = label(i);
        if (!name)
            continue;
        let k = "B" + i;
        let opts = [10, 11, 12, 13, 14, 15].includes(i) ? yes : i === 19 ? social : null;
        if (i === 6 && r.id === 23)
            name = "Monthly average of last year's revenue excluding subsidies (HUF)";
        if (i === 6 && r.id === 24)
            name = "Gross wage taxed under the general rules (excluding EKHO)";
        if (i === 6 && [25, 26].includes(r.id))
            name = "Income taxed under the general rules (excluding EKHO)";
        if (i === 18 && [24, 25, 26].includes(r.id))
            name = "EKHO base (added to the previous field)";
        if (i === 18 && /gyermekesek/.test(name))
            opts = yes;
        name = name.replace(/\d+\.\d{6,}(?=%)/g, v => Number(Number(v).toFixed(2)).toLocaleString("en-GB"));
        field(f, k, name, opts, { max: [7, 8].includes(i) ? 11 : i === 16 ? 168 : undefined });
    }
    if (label(23))
        field(f, "C23", label(23));
    if ([22, 23].includes(r.id)) {
        field(f, "farmerBase", "Voluntarily higher monthly social security base (HUF; empty = statutory base)", null, { placeholder: "Statutory base" });
        if (!state.farmerSzocho)
            state.farmerSzocho = r.id === 22 ? "taxable" : "flatExempt";
        field(f, "farmerSzocho", "Current-year social contribution tax \u2013 taxation method and annual revenue", [["taxable", "Not flat-rate taxed \u2013 above \u00BD of the annual minimum wage"], ["exempt", "Not flat-rate taxed \u2013 up to \u00BD of the annual minimum wage"], ["flatTaxable", "Flat-rate taxed \u2013 above 5 times the annual minimum wage"], ["flatExempt", "Flat-rate taxed \u2013 up to 5 times the annual minimum wage"]]);
        if (r.id === 23 && state.farmerSzocho === "taxable")
            field(f, "farmerCurrentIncome", "Monthly average of current-year taxable income (HUF)");
    }
    if (year === 2027) {
        x.append(node("div", "Personal income tax allowances", "group"));
        field(x, "credit", "Claim the wage tax credit", yes);
        field(x, "wageMode", "Is the income a wage under the Personal Income Tax Act?", [["auto", "Based on the legal relationship"], ["yes", "Igen"], ["no", "Nem"]]);
        field(x, "workMode", "Income earned from work?", [["auto", "Based on the legal relationship"], ["yes", "Igen"], ["no", "Nem"]]);
        field(x, "otherWage", "Monthly wage / EKHO wage from other payers (HUF)");
        field(x, "mother", "Mothers' allowance", [["none", "Not eligible"], ["3", "Mother of three children"], ["4", "Mother of four or more children"], ["2", "Mother of two children under 40"], ["30", "Mother under 30"]]);
        field(x, "young", "Under-25 allowance", yes);
        field(x, "B11", "Personal (disability) allowance", yes);
        field(x, "B12", "First-marriage allowance", yes);
        if (state.B12 === "Igen")
            field(x, "marriageShare", "First-marriage allowance claimed (HUF)", null, { max: 5000 });
        x.append(node("div", "Family allowance", "group"));
        field(x, "B7", "Number of dependants", null, { max: 99 });
        field(x, "B8", "Number of eligible dependants", null, { max: num(state.B7) });
        field(x, "sick", "Eligible dependants with long-term illness / severe disability", null, { max: num(state.B8) });
        field(x, "alternating", "Eligible dependants in alternating care", null, { max: num(state.B8) });
        if (num(state.alternating) && num(state.sick))
            field(x, "alternatingSick", "Of these: long-term ill in alternating care", null, { max: Math.min(num(state.alternating), num(state.sick)) });
        field(x, "familyAmount", "Family allowance to claim (HUF) \u2013 empty = full amount", null, { placeholder: "Full entitlement" });
        if ([22, 23].includes(r.id))
            field(x, "activityCredit", "Primary producer activity allowance (HUF)", null, { max: 100000 });
    }
    if (focus && $(focus)) {
        const e = $(focus);
        e.focus({ preventScroll: true });
    }
}
function line(p, l, v, sub = "", cls = "") { let d = node("div", null, "line " + cls), a = node("div", l); if (sub)
    a.append(node("small", sub)); d.append(a, node("b", money(v))); p.append(d); }
function render() {
    const error = $("error");
    error.textContent = "";
    try {
        let r = fcCalc(m, state, year), c = r.c, v = k => num(c.get(k)), d = $("detail"), dc = $("discounts");
        d.replaceChildren();
        dc.replaceChildren();
        let net = v("N27"), tax = v("N28"), cost = v("N29");
        $("net").textContent = money(net);
        $("tax").textContent = money(tax);
        $("cost").textContent = money(cost);
        $("resultLabel").textContent = tr(String(c.get("H27") || "Net pay"));
        const farmer = [22, 23].includes(r.id);
        $("farmerBalance").hidden = !farmer;
        $("farmerBalance").textContent = farmer ? "After deducting own social contribution tax: " + money(net - v("N15")) : "";
        const ekhoJob = [24, 25, 26].includes(r.id);
        $("grossTotal").hidden = !ekhoJob;
        $("advance").hidden = !r.advance;
        $("advance").textContent = r.advance ? "By monthly tax advance (Section 49(2) of the PIT Act, excluding EKHO pay): wage tax credit " + money(r.advance.credit) + ", net " + money(r.advance.net) + ". " + (r.advance.net - net > 0 ? "Expected payment in the annual settlement: " + money(r.advance.net - net) + " per month, unless the payer applies the declared method under Section 49(4)." : "Same as the annual liability.") : "";
        $("grossTotal").textContent = ekhoJob ? "Total gross remuneration: " + money(num(state.B6) + num(state.B18)) + " (general: " + money(state.B6) + ", EKHO base: " + money(state.B18) + ")" : "";
        const hc = fcHoursCheck(r.id, state.B6, state.B16, year);
        if (hc && !hc.ok) {
            const hrs = x => Number(x).toLocaleString("en-GB", { maximumFractionDigits: 2 });
            const floorName = hc.kind === "guaranteed" ? "guaranteed wage minimum" : "minimum wage";
            const maxTxt = hc.maxHours > 0 ? "With the stated " + money(hc.wage) + " " + (hc.ekho ? "pay taxed under the general rules," : "pay,") + " the working time may be at most " + hrs(hc.maxHours) + " hours per week" + (Math.floor(hc.maxHours) !== hc.maxHours ? " (in whole hours: " + Math.floor(hc.maxHours) + " hours)" : "") + "." : "";
            error.textContent = (error.textContent ? error.textContent + " " : "") + "Invalid working time! Weekly working time of " + hrs(hc.hours) + " hours requires at least " + money(hc.required) + " " + (hc.ekho ? "in monthly pay taxed under the general rules" : "in monthly pay") + " as the pro-rata share of the " + floorName + " (" + money(hc.floor) + ", 40-hour week)" + (hc.ekho ? "; the guaranteed wage minimum does not apply to EKHO employment (Section 3(7) of the EKHO Act)" : "") + ". " + maxTxt;
        }
        if (farmer && net - v("N15") < 0)
            error.textContent = "Warning! Public charges exceed the amount on which the calculation is based. Shortfall including social contribution tax: " + money(v("N15") - net) + ".";
        $("bars").hidden = net < 0;
        $("legend").hidden = net < 0;
        let items = [["Net", net, "#6ee7b7"], ["Deductions", v("N12"), "#fcd34d"], ["Employer charges", v("N25"), "#d1d5db"]];
        let total = items.reduce((s, i) => s + Math.max(0, i[1]), 0) || 1;
        $("bars").replaceChildren();
        $("legend").replaceChildren();
        for (let [l, val, color] of items) {
            let bar = node("i");
            bar.style.width = Math.max(0, val) / total * 100 + "%";
            bar.style.background = color;
            $("bars").append(bar);
            let t = node("span", l);
            t.style.setProperty("--color", color);
            $("legend").append(t);
        }
        for (let i of [6, 7, 8, 9, 10, 11, 12, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 30]) {
            let label = c.get("H" + i), n = v("N" + i);
            if ((typeof label === "string" && label) || n) {
                let rate = v("K" + i), base = v("L" + i);
                line(d, typeof label === "string" && label ? label : "Other item", n, base || rate ? `Base: ${money(base)} \u00B7 ${Number((rate * 100).toFixed(3)).toLocaleString("en-GB")}%` : "", [12, 25].includes(i) ? "subtotal" : "");
            }
        }
        if (year === 2027) {
            line(dc, "Personal income tax before allowances", r.grossTax);
            for (let l of r.lines) {
                const adv = l.label === "Ad\u00F3j\u00F3v\u00E1\u00EDr\u00E1s" && r.advance;
                line(dc, adv ? "Wage tax credit (annual liability, Section 33)" : l.label, l.amount);
                if (adv)
                    line(dc, "Wage tax credit applied in the monthly tax advance (Section 49(2))", r.advance.credit, "For information; the tax payable shows the annual liability");
            }
            line(dc, "Family contribution allowance", r.tbCredit);
            line(dc, "Unused family allowance", r.unusedFamily);
            line(dc, "Personal income tax payable", v("N11"), "", "subtotal");
        }
        else
            dc.append(node("p", "The corrected 2026 tax allowances appear in the payroll breakdown.", "muted"));
        $("notes").replaceChildren();
        if ([22, 23].includes(r.id))
            $("notes").append(node("li", "Full monthly estimate for an insured primary producer. The annual revenue exemption from social contribution tax depends on the selected taxation method; with a voluntarily higher social security base it is payable even below the exemption threshold. The actual annual settlement may differ."));
        if (num(state.B6) === 0 && [1, 2, 5, 8, 24].includes(r.id))
            $("notes").append(node("li", "Even with zero pay we assume an active, full-month insured relationship and the minimum contribution base. The result may differ in case of exemption or suspension."));
        for (let k of ["B3", "B4", "H3", "J5", "A25", "A26", "A27", "A28", "A29"]) {
            let s = c.get(k);
            if (typeof s === "string" && s) {
                if (year === 2027)
                    s = s.replaceAll("2026.01.01-t\u0151l 322.800", "2027.01.01-t\u0151l v\u00E1rhat\u00F3an 347.000").replaceAll("373.200", "396.000");
                if (!$("notes").textContent.includes(tr(s)))
                    $("notes").append(node("li", s));
            }
        }
        if (year === 2026 && r.id === 3 && state.B10 === "Igen")
            $("notes").append(node("li", "For a retired mother, social contribution tax applies to the part above four times annual average earnings (2026: HUF 34,356,720); the monthly calculation uses one twelfth of the threshold, assuming even monthly income. The threshold must be checked per payer on an annual basis."));
        if (year === 2027) {
            $("notes").append(node("li", "Status as of 1 December 2026 under the promulgated acts; until the government decree is published, the 2027 minimum wage and guaranteed wage minimum follow the wage agreement. Expert review is needed especially for complex legal relationships, EKHO, several payers and mid-year changes."));
            if (num(state.B8) > num(state.B7))
                $("notes").append(node("li", "The number of eligible dependants cannot exceed the number of dependants."));
            if (r.id === 3 && ["2", "3", "4", "30"].includes(state.mother))
                $("notes").append(node("li", "For pensioners claiming the mothers' allowance, social contribution tax on income above four times annual average earnings [Sections 5(1a)\u2013(1b) of the Social Contribution Tax Act] is repealed from 2027 (Section 18(b) of Act LXXVII of 2026); it still applies to the 2026 liability, so the 2026 comparison figure may include it."));
        }
        const otherYear = year === 2027 ? 2026 : 2027;
        let other = fcCalc(m, fcCompareInput(state, otherYear), otherYear).c.get("N27");
        $("compare").textContent = `With the same inputs under the ${year === 2027 ? "2026" : "2027"} rules: ${money(other)} (difference: ${money(net - num(other))}).`;
    }
    catch (e) {
        error.textContent = "The calculation cannot be evaluated with the data provided. Check the legal relationship and the fields. (" + e.message + ")";
        for (let id of ["net", "tax", "cost"])
            $(id).textContent = "\u2013";
        $("detail").replaceChildren();
        $("discounts").replaceChildren();
        $("compare").textContent = "";
        $("farmerBalance").hidden = true;
        $("grossTotal").hidden = true;
        $("advance").hidden = true;
        $("bars").hidden = true;
        $("legend").hidden = true;
    }
}
function params() { let p = FC_PARAMS[year]; $("params").replaceChildren(); for (let [l, v] of [["Minimum wage", p.min], ["Guaranteed wage minimum", p.guaranteed], ["Under-25 threshold", p.average], ["Health service contribution / month", p.health], ["Health service contribution / day", p.day]]) {
    let b = node("div", l);
    b.append(node("b", money(v)));
    $("params").append(b);
} }
function change(y, a = false) { year = y; mode = a ? "annual" : "monthly"; $("monthly").hidden = a; $("annualPanel").hidden = !a; for (let [k, z] of [["year26", !a && y === 2026], ["year27", !a && y === 2027], ["annual", a]])
    $(k).setAttribute("aria-pressed", z); params(); if (a)
    annual();
else {
    renderFields();
    render();
} }
function annual() { let n = fcNum($("annualNormal").value), e = fcNum($("annualEkho").value), h = Math.max(0, Math.min(12, Math.floor(fcNum($("months").value)))), a = fcNum($("already").value), c = fcAnnualCredit(n, n + e, h, FC_PARAMS[2027].min); if ($("months").value !== "" && Number($("months").value) !== h)
    $("months").value = h; $("annualResult").textContent = money(c); $("annualDiff").textContent = "Preliminary difference versus the wage tax credit already applied: " + money(c - a); }
$("year26").onclick = () => change(2026);
$("year27").onclick = () => change(2027);
$("annual").onclick = () => change(2027, true);
$("reset").onclick = () => { state = defaults(); renderFields(); render(); };
$("print").onclick = () => window.print();
for (let id of ["annualNormal", "annualEkho", "months", "already"])
    $(id).oninput = annual;
change(2027);

return dispose;
}

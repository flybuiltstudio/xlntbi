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
const tr=(s)=>s;
const $ = id => byId(id), m = FC_MODEL, money = n => Math.round(Number(n) || 0).toLocaleString("hu-HU") + " Ft", num = n => Number(n) || 0;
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
    field(f, "B5", "Jogviszony", jobs);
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
            name = "El\u0151z\u0151 \u00E9vi t\u00E1mogat\u00E1s n\u00E9lk\u00FCli bev\u00E9tel havi \u00E1tlaga (Ft)";
        if (i === 6 && r.id === 24)
            name = "\u00C1ltal\u00E1nos szab\u00E1lyok szerint ad\u00F3z\u00F3 brutt\u00F3 b\u00E9r (EKHO n\u00E9lk\u00FCl)";
        if (i === 6 && [25, 26].includes(r.id))
            name = "\u00C1ltal\u00E1nos szab\u00E1lyok szerint ad\u00F3z\u00F3 j\u00F6vedelem (EKHO n\u00E9lk\u00FCl)";
        if (i === 18 && [24, 25, 26].includes(r.id))
            name = "EKHO-alap (az el\u0151z\u0151 mez\u0151h\u00F6z hozz\u00E1ad\u00F3dik)";
        if (i === 18 && /gyermekesek/.test(name))
            opts = yes;
        name = name.replace(/\d+\.\d{6,}(?=%)/g, v => Number(Number(v).toFixed(2)).toLocaleString("hu-HU"));
        field(f, k, name, opts, { max: [7, 8].includes(i) ? 11 : i === 16 ? 168 : undefined });
    }
    if (label(23))
        field(f, "C23", label(23));
    if ([22, 23].includes(r.id)) {
        field(f, "farmerBase", "\u00D6nk\u00E9nt v\u00E1llalt magasabb havi TB-alap (Ft; \u00FCresen a t\u00F6rv\u00E9nyi alap)", null, { placeholder: "T\u00F6rv\u00E9nyi alap" });
        if (!state.farmerSzocho)
            state.farmerSzocho = r.id === 22 ? "taxable" : "flatExempt";
        field(f, "farmerSzocho", "T\u00E1rgy\u00E9vi szocho \u2013 ad\u00F3z\u00E1si m\u00F3d \u00E9s \u00E9ves bev\u00E9tel", [["taxable", "Nem \u00E1tal\u00E1nyad\u00F3z\u00F3 \u2013 \u00E9ves minim\u00E1lb\u00E9r \u00BD-e felett"], ["exempt", "Nem \u00E1tal\u00E1nyad\u00F3z\u00F3 \u2013 \u00E9ves minim\u00E1lb\u00E9r \u00BD-\u00E9ig"], ["flatTaxable", "\u00C1tal\u00E1nyad\u00F3z\u00F3 \u2013 \u00E9ves minim\u00E1lb\u00E9r 5-sz\u00F6r\u00F6se felett"], ["flatExempt", "\u00C1tal\u00E1nyad\u00F3z\u00F3 \u2013 \u00E9ves minim\u00E1lb\u00E9r 5-sz\u00F6r\u00F6s\u00E9ig"]]);
        if (r.id === 23 && state.farmerSzocho === "taxable")
            field(f, "farmerCurrentIncome", "T\u00E1rgy\u00E9vi ad\u00F3k\u00F6teles j\u00F6vedelem havi \u00E1tlaga (Ft)");
    }
    if (year === 2027) {
        x.append(node("div", "SZJA-kedvezm\u00E9nyek", "group"));
        field(x, "credit", "Ad\u00F3j\u00F3v\u00E1\u00EDr\u00E1s k\u00E9r\u00E9se", yes);
        field(x, "wageMode", "A j\u00F6vedelem az Szja tv. szerinti b\u00E9r?", [["auto", "Jogviszony alapj\u00E1n"], ["yes", "Igen"], ["no", "Nem"]]);
        field(x, "workMode", "Munk\u00E1val szerzett j\u00F6vedelem?", [["auto", "Jogviszony alapj\u00E1n"], ["yes", "Igen"], ["no", "Nem"]]);
        field(x, "otherWage", "M\u00E1s kifizet\u0151kt\u0151l kapott havi b\u00E9r / EKHO-s b\u00E9r (Ft)");
        field(x, "mother", "Any\u00E1k kedvezm\u00E9nye", [["none", "Nem jogosult"], ["3", "H\u00E1romgyermekes anya"], ["4", "N\u00E9gy vagy t\u00F6bb gyermekes anya"], ["2", "40 \u00E9v alatti k\u00E9tgyermekes anya"], ["30", "30 \u00E9v alatti anya"]]);
        field(x, "young", "25 \u00E9v alattiak kedvezm\u00E9nye", yes);
        field(x, "B11", "Szem\u00E9lyi kedvezm\u00E9ny", yes);
        field(x, "B12", "Els\u0151 h\u00E1zasok kedvezm\u00E9nye", yes);
        if (state.B12 === "Igen")
            field(x, "marriageShare", "Ig\u00E9nybe vett els\u0151 h\u00E1zas kedvezm\u00E9ny (Ft)", null, { max: 5000 });
        x.append(node("div", "Csal\u00E1di kedvezm\u00E9ny", "group"));
        field(x, "B7", "Eltartottak sz\u00E1ma", null, { max: 99 });
        field(x, "B8", "Kedvezm\u00E9nyezett eltartottak sz\u00E1ma", null, { max: num(state.B7) });
        field(x, "sick", "Tart\u00F3san beteg / s\u00FAlyosan fogyat\u00E9kos kedvezm\u00E9nyezett", null, { max: num(state.B8) });
        field(x, "alternating", "Felv\u00E1ltva gondozott kedvezm\u00E9nyezett", null, { max: num(state.B8) });
        if (num(state.alternating) && num(state.sick))
            field(x, "alternatingSick", "Ebb\u0151l tart\u00F3san beteg, felv\u00E1ltva gondozott", null, { max: Math.min(num(state.alternating), num(state.sick)) });
        field(x, "familyAmount", "\u00C9rv\u00E9nyes\u00EDtend\u0151 csal\u00E1di kedvezm\u00E9ny (Ft) \u2013 \u00FCresen teljes \u00F6sszeg", null, { placeholder: "Teljes jogosults\u00E1g" });
        if ([22, 23].includes(r.id))
            field(x, "activityCredit", "\u0150stermel\u0151i tev\u00E9kenys\u00E9gi kedvezm\u00E9ny (Ft)", null, { max: 100000 });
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
        $("resultLabel").textContent = tr(String(c.get("H27") || "Nett\u00F3 j\u00E1rand\u00F3s\u00E1g"));
        const farmer = [22, 23].includes(r.id);
        $("farmerBalance").hidden = !farmer;
        $("farmerBalance").textContent = farmer ? "Saj\u00E1t szoch\u00F3 levon\u00E1sa ut\u00E1n: " + money(net - v("N15")) : "";
        const ekhoJob = [24, 25, 26].includes(r.id);
        $("grossTotal").hidden = !ekhoJob;
        $("advance").hidden = !r.advance;
        $("advance").textContent = r.advance ? "Havi ad\u00F3el\u0151leg szerint (Szja tv. 49. \u00A7 (2), az EKHO-s b\u00E9r n\u00E9lk\u00FCl): ad\u00F3j\u00F3v\u00E1\u00EDr\u00E1s " + money(r.advance.credit) + ", nett\u00F3 " + money(r.advance.net) + ". " + (r.advance.net - net > 0 ? "Az \u00E9ves elsz\u00E1mol\u00E1sban v\u00E1rhat\u00F3 befizet\u00E9s: " + money(r.advance.net - net) + " havonta, ha a kifizet\u0151 nem alkalmaz a 49. \u00A7 (4) szerinti bejelentett m\u00F3dszert." : "Az \u00E9ves k\u00F6telezetts\u00E9ggel megegyezik.") : "";
        $("grossTotal").textContent = ekhoJob ? "Teljes brutt\u00F3 javadalmaz\u00E1s: " + money(num(state.B6) + num(state.B18)) + " (\u00E1ltal\u00E1nos: " + money(state.B6) + ", EKHO-alap: " + money(state.B18) + ")" : "";
        const hc = fcHoursCheck(r.id, state.B6, state.B16, year);
        if (hc && !hc.ok) {
            const hrs = x => Number(x).toLocaleString("hu-HU", { maximumFractionDigits: 2 });
            const floorName = hc.kind === "guaranteed" ? "garant\u00E1lt b\u00E9rminimum" : "minim\u00E1lb\u00E9r";
            const maxTxt = hc.maxHours > 0 ? "A megadott " + money(hc.wage) + "-os " + (hc.ekho ? "\u00E1ltal\u00E1nos szab\u00E1lyok szerint ad\u00F3z\u00F3 b\u00E9rhez" : "b\u00E9rhez") + " legfeljebb heti " + hrs(hc.maxHours) + " \u00F3ra munkaid\u0151 tartozhat" + (Math.floor(hc.maxHours) !== hc.maxHours ? " (eg\u00E9sz \u00F3r\u00E1ban " + Math.floor(hc.maxHours) + " \u00F3ra)" : "") + "." : "";
            error.textContent = (error.textContent ? error.textContent + " " : "") + "Hib\u00E1s munkaid\u0151! Heti " + hrs(hc.hours) + " \u00F3r\u00E1s munkaid\u0151h\u00F6z legal\u00E1bb " + money(hc.required) + " " + (hc.ekho ? "\u00E1ltal\u00E1nos szab\u00E1lyok szerint ad\u00F3z\u00F3 havi" : "havi") + " b\u00E9r tartozik, a " + floorName + " (" + money(hc.floor) + ", heti 40 \u00F3ra) ar\u00E1nyos r\u00E9sze" + (hc.ekho ? "; EKHO-s munkaviszonyban garant\u00E1lt b\u00E9rminimum nem alkalmazand\u00F3 (Ekho tv. 3. \u00A7 (7))" : "") + ". " + maxTxt;
        }
        if (farmer && net - v("N15") < 0)
            error.textContent = "Figyelem! A k\u00F6zterhek meghaladj\u00E1k a sz\u00E1m\u00EDt\u00E1s alapj\u00E1ul szolg\u00E1l\u00F3 \u00F6sszeget. A szoch\u00F3val egy\u00FCtt sz\u00E1m\u00EDtott hi\u00E1ny: " + money(v("N15") - net) + ".";
        $("bars").hidden = net < 0;
        $("legend").hidden = net < 0;
        let items = [["Nett\u00F3", net, "#6ee7b7"], ["Levon\u00E1sok", v("N12"), "#fcd34d"], ["K\u00F6zterhek", v("N25"), "#d1d5db"]];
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
                line(d, typeof label === "string" && label ? label : "Egy\u00E9b t\u00E9tel", n, base || rate ? `Alap: ${money(base)} \u00B7 ${Number((rate * 100).toFixed(3)).toLocaleString("hu-HU")}%` : "", [12, 25].includes(i) ? "subtotal" : "");
            }
        }
        if (year === 2027) {
            line(dc, "Kedvezm\u00E9nyek el\u0151tti SZJA", r.grossTax);
            for (let l of r.lines) {
                const adv = l.label === "Ad\u00F3j\u00F3v\u00E1\u00EDr\u00E1s" && r.advance;
                line(dc, adv ? "Ad\u00F3j\u00F3v\u00E1\u00EDr\u00E1s (\u00E9ves k\u00F6telezetts\u00E9g, 33. \u00A7)" : l.label, l.amount);
                if (adv)
                    line(dc, "Havi ad\u00F3el\u0151legn\u00E9l figyelembe vett ad\u00F3j\u00F3v\u00E1\u00EDr\u00E1s (49. \u00A7 (2))", r.advance.credit, "T\u00E1j\u00E9koztat\u00F3; a fizetend\u0151 SZJA az \u00E9ves k\u00F6telezetts\u00E9get mutatja");
            }
            line(dc, "Csal\u00E1di j\u00E1rul\u00E9kkedvezm\u00E9ny", r.tbCredit);
            line(dc, "Fel nem haszn\u00E1lt csal\u00E1di kedvezm\u00E9ny", r.unusedFamily);
            line(dc, "Fizetend\u0151 SZJA", v("N11"), "", "subtotal");
        }
        else
            dc.append(node("p", "A 2026-os ad\u00F3kedvezm\u00E9nyek a sz\u00E1mfejt\u00E9sben jelennek meg.", "muted"));
        $("notes").replaceChildren();
        if ([22, 23].includes(r.id))
            $("notes").append(node("li", "Biztos\u00EDtott \u0151stermel\u0151 teljes havi becsl\u00E9se. A szocho \u00E9ves bev\u00E9teli mentess\u00E9ge a v\u00E1lasztott ad\u00F3z\u00E1si m\u00F3dt\u00F3l f\u00FCgg; \u00F6nk\u00E9nt v\u00E1llalt magasabb TB-alap eset\u00E9n a mentess\u00E9gi hat\u00E1r alatt is fizetend\u0151. A t\u00E9nyleges \u00E9ves elsz\u00E1mol\u00E1s elt\u00E9rhet."));
        if (num(state.B6) === 0 && [1, 2, 5, 8, 24].includes(r.id))
            $("notes").append(node("li", "0 Ft d\u00EDjaz\u00E1sn\u00E1l is akt\u00EDv, teljes havi biztos\u00EDt\u00E1si jogviszonyt \u00E9s az als\u00F3 j\u00E1rul\u00E9kk\u00FCsz\u00F6b alkalmaz\u00E1s\u00E1t felt\u00E9telezz\u00FCk. Mentess\u00E9g vagy sz\u00FCnetel\u00E9s eset\u00E9n elt\u00E9r\u0151 lehet az eredm\u00E9ny."));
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
            $("notes").append(node("li", "Nyugd\u00EDjas any\u00E1n\u00E1l a szocho az \u00E9ves \u00E1tlagkereset n\u00E9gyszeres\u00E9t (2026: 34 356 720 Ft) meghalad\u00F3 r\u00E9szt terheli; a havi sz\u00E1m\u00EDt\u00E1s a hat\u00E1r egytizenketted r\u00E9sz\u00E9vel, egyenletes havi j\u00F6vedelmet felt\u00E9telezve sz\u00E1mol. A hat\u00E1rt kifizet\u0151nk\u00E9nt, \u00E9ves szinten kell vizsg\u00E1lni."));
        if (year === 2027) {
            $("notes").append(node("li", "A kihirdetett t\u00F6rv\u00E9nyek szerinti, 2026.12.01-i \u00E1llapot; a 2027-es minim\u00E1lb\u00E9r \u00E9s garant\u00E1lt b\u00E9rminimum a korm\u00E1nyrendelet megjelen\u00E9s\u00E9ig a b\u00E9rmeg\u00E1llapod\u00E1s szerinti. K\u00FCl\u00F6n\u00F6sen \u00F6sszetett jogviszonyokn\u00E1l, EKHO-n\u00E1l, t\u00F6bb kifizet\u0151n\u00E9l \u00E9s \u00E9vk\u00F6zi v\u00E1ltoz\u00E1sn\u00E1l szak\u00E9rt\u0151i ellen\u0151rz\u00E9s sz\u00FCks\u00E9ges."));
            if (num(state.B8) > num(state.B7))
                $("notes").append(node("li", "A kedvezm\u00E9nyezett eltartottak sz\u00E1ma nem haladhatja meg az eltartottak\u00E9t."));
            if (r.id === 3 && ["2", "3", "4", "30"].includes(state.mother))
                $("notes").append(node("li", "Az any\u00E1k kedvezm\u00E9ny\u00E9t \u00E9rv\u00E9nyes\u00EDt\u0151 nyugd\u00EDjasn\u00E1l az \u00E9ves \u00E1tlagkereset n\u00E9gyszerese feletti j\u00F6vedelem ut\u00E1ni szocho [Szocho tv. 5. \u00A7 (1a)\u2013(1b)] 2027-t\u0151l hat\u00E1ly\u00E1t veszti (2026. \u00E9vi LXXVII. t\u00F6rv\u00E9ny 18. \u00A7 b)); a 2026. \u00E9vi k\u00F6telezetts\u00E9gre m\u00E9g alkalmazand\u00F3, ez\u00E9rt az \u00F6sszehasonl\u00EDt\u00F3 2026-os \u00E9rt\u00E9k tartalmazhatja."));
        }
        const otherYear = year === 2027 ? 2026 : 2027;
        let other = fcCalc(m, fcCompareInput(state, otherYear), otherYear).c.get("N27");
        $("compare").textContent = `Azonos bemenettel, ${year === 2027 ? "2026-os" : "2027-es"} szab\u00E1ly szerint: ${money(other)} (elt\u00E9r\u00E9s: ${money(net - num(other))}).`;
    }
    catch (e) {
        error.textContent = "A sz\u00E1m\u00EDt\u00E1s nem \u00E9rt\u00E9kelhet\u0151 a megadott adatokkal. Ellen\u0151rizd a jogviszonyt \u00E9s a mez\u0151ket. (" + e.message + ")";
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
function params() { let p = FC_PARAMS[year]; $("params").replaceChildren(); for (let [l, v] of [["Minim\u00E1lb\u00E9r", p.min], ["Garant\u00E1lt b\u00E9rminimum", p.guaranteed], ["25 \u00E9v alattiak hat\u00E1ra", p.average], ["Eg\u00E9szs\u00E9g\u00FCgyi szolg. j\u00E1rul\u00E9k / h\u00F3", p.health], ["Eg\u00E9szs\u00E9g\u00FCgyi szolg. j\u00E1rul\u00E9k / nap", p.day]]) {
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
    $("months").value = h; $("annualResult").textContent = money(c); $("annualDiff").textContent = "El\u0151zetes k\u00FCl\u00F6nb\u00F6zet a m\u00E1r figyelembe vett ad\u00F3j\u00F3v\u00E1\u00EDr\u00E1shoz k\u00E9pest: " + money(c - a); }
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

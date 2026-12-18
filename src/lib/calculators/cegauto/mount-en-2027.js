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
(function (root) {
    "use strict";
    const RATES = [
        { max: 50, m: [39000, 20000, 17500] }, { max: 90, m: [51500, 25500, 20000] }, { max: 120, m: [77000, 51500, 25500] },
        { max: 140, m: [116000, 87500, 58500] }, { max: 180, m: [131500, 99000, 66500] }, { max: 250, m: [172000, 129000, 86500] },
        { max: Infinity, m: [204500, 154000, 103000] }
    ];
    const MODES = {
        open: { i: 4, name: "Open-end lease" }, closed: { i: 3, name: "Closed-end lease" }, cash: { i: 2, name: "Company cash purchase" },
        rental: { i: 5, name: "Long-term rental" }, buyer: { i: 6, name: "Open-end lease with buyer nomination" }
    };
    const DEFAULTS = { price: 110000000, years: 6, kw: 300, cls: "2", infl: 0, fuel: 8000000, service: 4000000, ins: 8000000,
        mkt: 44000000, res: null, rental: null, settle: true, buyer: "wage", mode: "open", base: "div",
        vat: .27, ded: "50", dedc: .8, svcDed: .5, gja: 150000, chosen: true, tao: .09, szja: .15, tb: .185, szocho: .13, divSz: 0, divSzR: 0,
        intPriv: 0, intClosed: 0, intOpen: 0 };
    function bandIndex(kw) { for (let i = 0; i < RATES.length; i++) {
        if (kw <= RATES[i].max)
            return i;
    } return RATES.length - 1; }
    function catYear(p, y) { if (p.cls === "ev")
        return 0; return RATES[bandIndex(p.kw)].m[+p.cls] * 12 * Math.pow(1 + p.infl, y); }
    function taxLines(p) {
        let cat = 0, off = 0;
        for (let y = 0; y < p.years; y++) {
            const c = catYear(p, y);
            cat += c;
            if (p.chosen && c > 0)
                off -= Math.min(p.gja, c);
        }
        return { cat, off };
    }
    function sumLines(l) { return l.acq + l.res + l.fuel + l.svc + l.ins + l.int + l.gja + l.cat + l.off + l.vatL + l.vatS; }
    function fill(p) {
        const q = Object.assign({}, DEFAULTS, p);
        q.res = (q.res == null || isNaN(q.res)) ? q.mkt : q.res;
        q.rental = (q.rental == null || isNaN(q.rental)) ? q.price - q.res : q.rental;
        q.leaseDed = q.ded === "custom" ? q.dedc : (+q.ded) / 100;
        return q;
    }
    function model(p0) {
        const p = fill(p0), T = taxLines(p), k = p.vat / (1 + p.vat), gjaT = p.gja * p.years;
        const base = () => ({ acq: 0, res: 0, fuel: p.fuel, svc: p.service, ins: p.ins, int: 0, gja: gjaT, cat: 0, off: 0, vatL: 0, vatS: 0 });
        const corp = x => { x.cat = T.cat; x.off = T.off; x.vatS = -p.service * k * p.svcDed; return x; };
        const A = base();
        A.acq = p.price;
        A.res = -p.mkt;
        A.int = p.intPriv;
        const B = base();
        B.acq = p.price;
        B.res = -p.mkt;
        B.int = p.intPriv;
        const C = corp(base());
        C.acq = p.price;
        C.res = -p.mkt;
        const D = corp(base());
        D.acq = p.price;
        D.res = -p.mkt;
        D.int = p.intClosed;
        const E = corp(base());
        E.acq = p.price - p.res;
        E.res = p.settle ? (p.res - p.mkt) : 0;
        E.int = p.intOpen;
        E.vatL = -E.acq * k * p.leaseDed;
        const F = corp(base());
        F.acq = p.rental;
        F.vatL = -F.acq * k * p.leaseDed;
        const G = corp(base());
        G.acq = p.price - p.res;
        G.int = p.intOpen;
        G.vatL = -G.acq * k * p.leaseDed;
        const names = ["Private / dividend", "Private / wage", "Company cash", "Closed-end lease", "Open-end lease, return", "Long-term rental", "Open-end lease, buyer nomination"];
        const L = [A, B, C, D, E, F, G], out = [];
        for (let i = 0; i < L.length; i++) {
            const n = sumLines(L[i]);
            out.push({ name: names[i], l: L[i], net: n, gross: 0, tao: 0, szo: 0, priv: 0, total: n });
        }
        const g = (out[0].net + p.divSz) / (1 - p.szja);
        out[0].gross = g;
        out[0].tao = g / (1 - p.tao) - g;
        out[0].total = g + out[0].tao;
        const w = out[1].net / (1 - p.szja - p.tb);
        out[1].gross = w;
        out[1].szo = w * p.szocho;
        out[1].total = w + out[1].szo;
        const gf = 1 / ((1 - p.szja) * (1 - p.tao)), ben = Math.max(0, p.mkt - p.res);
        let taxPre = 0, szoPart = 0;
        if (p.buyer === "wage") {
            taxPre = gf * ben * (p.szja + p.tb);
            szoPart = ben * p.szocho;
        }
        else {
            taxPre = gf * ben * p.szja;
            szoPart = ben * p.divSzR;
        }
        out[6].priv = gf * (p.res - p.mkt) + taxPre + szoPart;
        out[6].total = out[6].net + out[6].priv;
        out[6].benefit = ben;
        out[6].benTax = taxPre + szoPart;
        return { alts: out, T, gf, p };
    }
    function decomp(m, xi, bi) {
        const A = m.alts[bi || 0], X = m.alts[xi], a = A.l, x = X.l;
        return { total: A.total - X.total, wedge: A.total - A.net, vat: -(x.vatL + x.vatS), cat: -x.cat, gja: (a.gja - x.gja) - x.off,
            other: (a.acq - x.acq) + (a.res - x.res) + (a.fuel - x.fuel) + (a.svc - x.svc) + (a.ins - x.ins) + (a.int - x.int), priv: -X.priv };
    }
    function headline(p0) {
        const p = fill(p0), m = model(p0), xi = MODES[p.mode || "open"].i, bi = p.base === "wage" ? 1 : 0;
        const d = decomp(m, xi, bi);
        return { m, p, xi, bi, d, chosen: m.alts[xi], baseline: m.alts[bi], advantage: d.total };
    }
    function sensitivity(p0, pcts) {
        const p = fill(p0);
        return (pcts || [0, 10, 20, 30, 40, 50, 60]).map(pct => {
            const q = Object.assign({}, p, { res: p.price * pct / 100, rental: null, settle: true }), mm = model(q), E = mm.alts[4], G = mm.alts[6];
            return { pct, res: q.res, vatL: -E.l.vatL, totE: E.total, totG: G.total, benefit: G.benefit, benTax: G.benTax, current: Math.abs(q.res - p.res) < 1 };
        });
    }
    function wageBlock(p0, m, f) {
        const p = fill(p0), burden = p.szja + p.tb + p.szocho;
        let base = 0;
        for (let y = 0; y < p.years; y++)
            base += 12 * f.rate * p.price * (f.decl ? Math.max(0, 1 - .125 * y) : 1);
        const first = f.rate * p.price, cat = m.T.cat + m.T.off;
        const cost = ((p.price - p.mkt) + p.fuel + p.service + p.ins + p.intOpen) / p.years;
        const V = f.share * cost, W = V / (1 - p.szja - p.tb), erW = W * (1 + p.szocho), catA = cat / p.years, erB = V + catA;
        return { burden, base, first, tax: base * burden, cat, cost, V, W, erW, erB, catA };
    }
    function countries(p0, m, c) {
        const p = fill(p0), D = p.price - p.mkt, vd = D + p.ins + p.intPriv, fs = p.fuel + p.service, kk = r => r / (1 + r);
        const sk = () => { let t = 0; for (let y = 0; y < p.years; y++)
            t += 12 * .01 * p.price * Math.max(0, 1 - .125 * y); return t; };
        const CT = [
            { n: "Hungary", r: .27, tao: p.tao, ben: () => 0, v: () => [0, p.leaseDed, 0], cap: () => 1, nt: "Private use exempt from personal income tax; company car tax applies." },
            { n: "Germany", r: .19, tao: .30, ben: () => .01 * p.price * 12 * p.years, v: () => [c.biz, c.biz, c.biz], cap: () => 1, nt: "1% of list price per month. The profit tax rate is an approximation that includes local trade tax." },
            { n: "Austria", r: .20, tao: .23, ben: () => 12 * p.years * Math.min(c.atr * p.price, (c.atr === .02 ? 960 : 720) * c.fx), v: () => [0, 0, 0], cap: () => Math.min(1, 40000 * c.fx / p.price), nt: "1.5% or 2% per month, capped at EUR 720 / 960. EUR 40,000 cost-deduction ceiling." },
            { n: "Slovakia", r: .23, tao: .21, ben: sk, v: () => [.5, .5, .5], cap: () => 1, nt: "1% per month on a base falling by 12.5% a year. 50% VAT deduction on purchase, lease and fuel." },
            { n: "Czechia", r: .21, tao: .21, ben: () => c.czr * p.price * 12 * p.years, v: () => [c.biz, c.biz, c.biz], cap: () => Math.min(1, 2000000 * (c.fx / c.czk) / p.price), nt: "No CZK 420,000 VAT cap from 2027. CZK 2 million depreciation limit." },
            { n: "Netherlands", r: .21, tao: .258, ben: () => .22 * p.price * p.years, v: () => [c.biz, c.biz, c.biz], cap: () => 1, nt: "22% of list price per year. The private-use VAT correction is not calculated." },
            { n: "Belgium", r: .21, tao: .25, ben: null, v: () => { const b = Math.min(c.biz, .5); return [b, b, b]; }, cap: () => c.fossil ? 0 : 1, nt: "The benefit base depends on CO\u2082 and age and is not calculated. For new fossil-fuel cars there is generally no corporate tax deduction from 2026." },
            { n: "France", r: .20, tao: .25, ben: null, v: () => [0, 0, 0], cap: () => 1, nt: "The benefit base and the CO\u2082-dependent depreciation cap are not calculated." },
            { n: "United Kingdom", r: .20, tao: .25, ben: () => c.ukr * p.price * p.years, v: () => [0, .5, 0], cap: () => 1, nt: "Annual benefit is an emission-dependent % of list price, up to 37%. 50% VAT on mixed-use leases." }
        ];
        return CT.map(x => {
            const b = x.ben ? x.ben() : null, d = x.v(), s = x.cap(), rec = s * vd + fs;
            return { n: x.n, nt: x.nt, hu: x.n === "Hungary", ben: b, burden: b == null ? null : (x.n === "Hungary" ? m.T.cat + m.T.off : b * c.bur),
                r: x.r, vatBuy: p.price * kk(x.r) * d[0], vatLease: (p.price - p.res) * kk(x.r) * d[1], vatFuel: p.fuel * kk(x.r) * d[2], cap: s, rec, taoR: x.tao, shield: rec * x.tao };
        });
    }
    function budget(p0, e) {
        const p = fill(p0), est = e.cars * e.per, perHead = est / e.wk / 12, gross = perHead / (1 + p.szocho), need = e.raise * 12 * e.wk * (1 + p.szocho);
        return { est, perHead, gross, need, cover: need > 0 ? est / need : 0 };
    }
    const api = { RATES, MODES, DEFAULTS, bandIndex, catYear, taxLines, fill, model, decomp, headline, sensitivity, wageBlock, countries, budget };
    if (typeof module !== "undefined" && module.exports)
        module.exports = api;
    root.FCCarEngine = api;
})(typeof window !== "undefined" ? window : globalThis);

//#part:voice
(function (root) {
    "use strict";
    const LEX = [["milli\u00E1rd", 1e9, "m"], ["milli\u00F3", 1e6, "m"], ["ezer", 1e3, "m"], ["sz\u00E1z", 100, "h"], ["kilencven", 90], ["nyolcvan", 80], ["hetven", 70], ["hatvan", 60],
        ["\u00F6tven", 50], ["negyven", 40], ["harminc", 30], ["huszon", 20], ["h\u00FAsz", 20], ["tizen", 10], ["t\u00EDz", 10], ["kilenc", 9], ["nyolc", 8], ["h\u00E9t", 7], ["hat", 6],
        ["\u00F6t", 5], ["n\u00E9gy", 4], ["h\u00E1rom", 3], ["kett\u0151", 2], ["k\u00E9t", 2], ["egy", 1], ["m\u00E1sf\u00E9l", 1.5], ["f\u00E9l", .5]];
    function wordsToNumber(s) {
        s = s.replace(/[\s-]+/g, "");
        let total = 0, cur = 0, k = 0, any = false;
        while (k < s.length) {
            const hit = LEX.find(([w]) => s.startsWith(w, k));
            if (!hit)
                return null;
            any = true;
            k += hit[0].length;
            const [, v, t] = hit;
            if (t === "h") {
                cur = (cur || 1) * 100;
            }
            else if (t === "m") {
                total += (cur || 1) * v;
                cur = 0;
            }
            else
                cur += v;
        }
        return any ? total + cur : null;
    }
    const WORD_ALT = LEX.map(l => l[0]).join("|");
    const WORDSEQ = new RegExp(`(?<![a-z\u0151\u0171\u00E1\u00E9\u00ED\u00F3\u00F6\u00FC\u00FA])((?:${WORD_ALT})(?:[\\s-]*(?:${WORD_ALT}))*)(?![a-z\u0151\u0171\u00E1\u00E9\u00ED\u00F3\u00F6\u00FC\u00FA])`, "g");
    function convertWordNumbers(t) {
        return t.replace(WORDSEQ, (m, g, off, str) => {
            if (/\d[\s,]*$/.test(str.slice(Math.max(0, off - 4), off)) && /^(milliárd|millió|ezer)$/.test(g.trim()))
                return m;
            const v = wordsToNumber(g);
            if (v == null)
                return m;
            const after = str.slice(off + m.length, off + m.length + 14);
            if (v < 10 && !/^\s*(%|százalék|millió|ezer|hónap|negyedév)/.test(after) && !/millió|ezer|száz/.test(g))
                return m;
            return String(v).replace(".", ",");
        });
    }
    function normalize(text) {
        let t = " " + String(text || "").toLowerCase().replace(/ /g, " ") + " ";
        t = t.replace(/(\d)\s+(?=\d{3}(?!\d))/g, "$1").replace(/(\d)\.(?=\d{3}(?!\d))/g, "$1");
        t = t.replace(/(^|[\s(])(kb|cca|ca|dr|pl|stb|ft|kft|bt|zrt|nyrt|ev|ill|vö|sz)\.(?=\s|,|$)/g, "$1$2");
        t = t.replace(/\bkörülbelül\b|\bnagyjából\b|\bmintegy\b|\bkábé\b/g, "kb");
        t = convertWordNumbers(t);
        t = t.replace(/(\d+(?:,\d+)?)\s*millió\s+(\d{1,6})(\s*ezer)?(?![\d,])/g, (m, a, b2, e) => {
            const x = Number(b2) * (e ? 1000 : 1);
            if (!e && (x < 1000 || /^(19|20)\d\d$/.test(b2)))
                return m;
            if (x >= 1e6)
                return m;
            return String(Math.round(Number(a.replace(",", ".")) * 1e6 + x));
        });
        t = t.replace(/\bmilla\b|\bmió\b|\bmillio\b/g, "milli\u00F3").replace(/(\d)\s*m\s*ft\b|(\d)\s*m\b/g, (m, a, b) => (a || b) + " milli\u00F3").replace(/(\d)\s*e\s*ft\b/g, "$1 ezer");
        t = t.replace(/(\d)\s*k\b/g, "$1 ezer");
        return t;
    }
    const AMOUNT = /(\d+(?:,\d+)?)\s*(milliárd|millió|ezer)?(?:\s*(?:forint|ft))?(?![\d%])/g;
    function amounts(cl) {
        const out = [];
        let m;
        AMOUNT.lastIndex = 0;
        while ((m = AMOUNT.exec(cl))) {
            const after = cl.slice(m.index + m[0].length, m.index + m[0].length + 14);
            if (/^\s*(%|százalék|-?os\b|-?es\b|-?ös\b|-?as\b)/.test(after) && !m[2])
                continue;
            if (/^\s*(kw|kilowatt|lóerő|le\b|hp\b|hónap|év\b|éves|évre|évig|évet|negyedév|órás|fő)/.test(after) && !m[2])
                continue;
            if (/^\s*(\.|-?(je|ji|jé|já|e|a|i)\b)/.test(after) && !m[2] && Number(m[1]) <= 31)
                continue;
            const v = Number(m[1].replace(",", ".")) * ({ milliárd: 1e9, millió: 1e6, ezer: 1e3 }[m[2]] || 1);
            if (!m[2] && v < 1000)
                continue;
            if (!m[2] && /^(19|20)\d\d$/.test(m[1]) && !/^\s*(forint|ft)/.test(cl.slice(m.index + m[1].length, m.index + m[1].length + 8)))
                continue;
            out.push({ v: Math.round(v), pos: m.index });
        }
        return out;
    }
    function percents(cl) {
        const out = [];
        let m;
        const re = /(\d+(?:,\d+)?)\s*(%|százalék)/g;
        while ((m = re.exec(cl)))
            out.push({ v: Number(m[1].replace(",", ".")), pos: m.index });
        return out;
    }
    const W = "(?<![a-z\u0151\u0171\u00E1\u00E9\u00ED\u00F3\u00F6\u00FC\u00FA])", Z = "(?![a-z\u0151\u0171\u00E1\u00E9\u00ED\u00F3\u00F6\u00FC\u00FA])";
    const SPLIT = new RegExp("[.;!?\\n]|,(?!\\d)|" + ["\u00E9s", "de", "valamint", "plusz", "illetve", "majd"].map(w => W + w + Z).join("|"));
    function splitClauses(t) { return t.split(SPLIT).map(s => " " + s.trim() + " ").filter(s => s.trim()); }
    const DIGITWORD = { egy: 1, két: 2, kettő: 2, három: 3, négy: 4, öt: 5, hat: 6, hét: 7, nyolc: 8, kilenc: 9, tíz: 10 };
    const TOPICS = [
        { key: "res", re: /maradvány/ },
        { key: "mkt", re: /végérték|piaci érték|végén|végére|futamidő vég|lejáratkor|eladási (érték|ár)|viszonteladás|visszavásárl/ },
        { key: "fuel", re: /üzemanyag|benzin|dízel|gázolaj|tankol/ },
        { key: "service", re: /szerviz|karbantart|javítás/ },
        { key: "ins", re: /biztosít|casco|kgfb/ },
        { key: "opex", re: /üzemeltet|fenntart/ }
    ];
    function parse(text) {
        const t = normalize(text), out = {};
        if (/vevőkijelöl|vevő kijelöl/.test(t))
            out.mode = "buyer";
        else if (/zárt végű|zárt lízing/.test(t))
            out.mode = "closed";
        else if (/bérlet|bérel|operatív lízing/.test(t))
            out.mode = "rental";
        else if (/készpénz|egy összegben|egyösszegű|megveszi a cég|céges vétel|céges vásárlás/.test(t))
            out.mode = "cash";
        else if (/nyílt végű|nyílt lízing|lízing/.test(t))
            out.mode = "open";
        if (/munkabér|bérből|fizetésből|bérként|munkabéres/.test(t))
            out.base = "wage";
        else if (/osztalék/.test(t))
            out.base = "div";
        if (/elektromos|nulla emisszi|villanyautó|villany autó/.test(t))
            out.cls = "ev";
        else {
            let m = t.match(/osztály\w*\s*(?:jelzés\w*\s*)?:?\s*(\d+)(?:\s*[-–/]\s*(\d+))?/) || t.match(/(\d+)(?:\s*[-–/]\s*(\d+))?\s*(?:-?(?:ös|es|os|as))?\s*(?:környezetvédelmi\s*)?osztály/);
            if (m) {
                const a = Number(m[1]), b = m[2] ? Number(m[2]) : a, n = Math.max(a, b);
                if (a >= 14 || a === 5 || (a <= 5 && b >= 14))
                    out.cls = "2";
                else if (a >= 6 && b <= 10)
                    out.cls = "1";
                else if (a <= 4)
                    out.cls = "0";
            }
            else if (/korszerű|modern|euro ?6|új autó|új személyautó/.test(t))
                out.cls = "2";
        }
        let m = t.match(/(\d+(?:,\d+)?)\s*(?:kw|kilowatt)/);
        if (m)
            out.kw = Math.round(Number(m[1].replace(",", ".")));
        else if ((m = t.match(/(\d+(?:,\d+)?)\s*(?:lóerő|lóerős|le\b|hp\b)/)))
            out.kw = Math.round(Number(m[1].replace(",", ".")) * 0.7355);
        if ((m = t.match(/(\d+(?:,\d+)?)\s*(?:-?\s*)?(?:éves|évre|évig|évet|évnyi)\b/)) && Number(m[1].replace(",", ".")) <= 30)
            out.years = Math.max(1, Math.round(Number(m[1].replace(",", "."))));
        else if ((m = t.match(/(egy|két|kettő|három|négy|öt|hat|hét|nyolc|kilenc|tíz)[\s-]*(?:éves|évre|évig|évet)\b/)))
            out.years = DIGITWORD[m[1]];
        else if ((m = t.match(/(\d+)\s*hónap/)) && Number(m[1]) >= 12)
            out.years = Math.max(1, Math.round(Number(m[1]) / 12));
        const used = new Set(), clauses = splitClauses(t);
        clauses.forEach((cl, ci) => {
            const am = amounts(cl), pc = percents(cl);
            if (!am.length && !pc.length)
                return;
            const top = TOPICS.find(x => x.re.test(cl));
            if (!top)
                return;
            if (top.key === "mkt" || top.key === "res") {
                if (am.length) {
                    out[top.key] = am[0].v;
                    used.add(ci);
                }
                else if (pc.length) {
                    out[top.key + "Pct"] = pc[0].v;
                    used.add(ci);
                }
            }
            else if (am.length) {
                out[top.key === "opex" ? "opex" : top.key] = am[0].v;
                used.add(ci);
            }
        });
        if (out.price == null) {
            for (let i = 0; i < clauses.length; i++) {
                if (used.has(i))
                    continue;
                const am = amounts(clauses[i]);
                if (am.length && am[0].v >= 2000000) {
                    out.price = am[0].v;
                    break;
                }
            }
        }
        return out;
    }
    function resolve(p, state) {
        const ch = {};
        state = state || {};
        ["price", "kw", "cls", "years", "mode", "base", "mkt", "res", "fuel", "service", "ins"].forEach(k => { if (p[k] != null)
            ch[k] = p[k]; });
        const price = ch.price != null ? ch.price : state.price;
        if (p.mktPct != null && price)
            ch.mkt = Math.round(price * Math.min(100, p.mktPct) / 100);
        if (p.resPct != null && price)
            ch.res = Math.round(price * Math.min(100, p.resPct) / 100);
        if (p.opex != null && ch.fuel == null && ch.service == null && ch.ins == null) {
            ch.fuel = Math.round(p.opex * .4);
            ch.service = Math.round(p.opex * .2);
            ch.ins = p.opex - ch.fuel - ch.service;
            ch.opexSplit = true;
        }
        return ch;
    }
    const HU = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, "\u00A0") + " HUF";
    const CLS = { "0": "\u201E0\u201D\u2013\u201E4\u201D", "1": "\u201E6\u201D\u2013\u201E10\u201D", "2": "\u201E5\u201D, \u201E5N\u201D, \u201E5P\u201D, \u201E14\u201315\u201D", ev: "Fully electric (exempt)" };
    const MODE = { open: "Open-end lease", closed: "Closed-end lease", cash: "Company cash purchase", rental: "Long-term rental", buyer: "Open-end lease with buyer nomination" };
    function describe(ch) {
        const L = [];
        if (ch.price != null)
            L.push(["Gross purchase price", HU(ch.price)]);
        if (ch.kw != null)
            L.push(["Power", ch.kw + " kW"]);
        if (ch.cls != null)
            L.push(["Environmental class", CLS[ch.cls]]);
        if (ch.years != null)
            L.push(["Term", ch.years + " years"]);
        if (ch.mkt != null)
            L.push(["Market value at the end of the term", HU(ch.mkt)]);
        if (ch.res != null)
            L.push(["Residual value", HU(ch.res)]);
        if (ch.fuel != null)
            L.push(["Fuel" + (ch.opexSplit ? " (40% of running costs)" : ""), HU(ch.fuel)]);
        if (ch.service != null)
            L.push(["Servicing" + (ch.opexSplit ? " (20%)" : ""), HU(ch.service)]);
        if (ch.ins != null)
            L.push(["Insurance" + (ch.opexSplit ? " (40%)" : ""), HU(ch.ins)]);
        if (ch.mode != null)
            L.push(["Financing method", MODE[ch.mode]]);
        if (ch.base != null)
            L.push(["Compared with", ch.base === "wage" ? "Private purchase from wages" : "Private purchase from dividends"]);
        return L;
    }
    const V = { parse, resolve, describe, normalize, amounts };
    if (typeof module !== "undefined" && module.exports)
        module.exports = V;
    root.FCCarVoice = V;
    if (typeof document === "undefined")
        return;
    const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;" }[c]));
    V.mount = function (rootEl, app) {
        const box = rootEl.querySelector(".fcce-voice");
        if (!box || box.__mounted)
            return;
        box.__mounted = true;
        const q = s => box.querySelector(s), openBtn = q("[data-vopen]"), panel = q("[data-vpanel]"), mic = q("[data-mic]"), status = q("[data-vstatus]"), title = q("[data-vtitle]"), text = q("[data-vtext]"), result = q("[data-vresult]"), apply = q("[data-vapply]"), close = q("[data-vclose]");
        const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
        const mobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent || "");
        const IDLE = status.textContent;
        const NO_SR = "This browser has no built-in speech recognition (for example Firefox). Type the sentence instead; the calculator interprets it the same way.";
        let rec = null, dict = null, listening = false, base = "", finalText = "", interim = "", pending = null, timer = null;
        if (!SR)
            box.classList.add("fcce-nosr");
        const setStatus = (t, cls) => { status.textContent = t; status.className = "fcce-vstatus" + (cls ? " " + cls : ""); };
        const grow = () => { text.style.height = "auto"; text.style.height = Math.min(240, text.scrollHeight + 2) + "px"; };
        function update() {
            grow();
            const t = text.value.trim();
            if (!t) {
                result.innerHTML = "";
                apply.disabled = true;
                pending = null;
                return;
            }
            const ch = V.resolve(V.parse(t), app.state()), L = V.describe(ch);
            pending = L.length ? ch : null;
            apply.disabled = !pending;
            result.innerHTML = L.length ? `<p class="fcce-vhead">This is what I understood. Press \u201CApply\u201D to put it into the calculator:</p><dl>${L.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>` : "<p class=\"fcce-vnone\">I could not find any usable data in this yet. Say for example: \u201CA 110 million forint car, 300 kilowatts, open-end lease for six years, worth 44 million forints at the end.\u201D</p>";
        }
        function ui() {
            mic.setAttribute("aria-pressed", String(listening));
            mic.setAttribute("aria-label", listening ? "Stop dictation" : "Start dictation: describe the car");
            box.classList.toggle("fcce-listening", listening);
            title.textContent = listening ? "Listening\u2026" : "Describe the car";
        }
        function composeText() { text.value = (base + finalText + interim).replace(/\s+/g, " ").trim(); update(); }
        function done() { listening = false; ui(); if (!/fcce-vwarn/.test(status.className))
            setStatus(text.value.trim() ? "Done. Check below what I understood, then press \u201CApply\u201D. Tap again to continue." : IDLE); }
        function stop() { if (dict && listening) {
            try {
                dict.stop();
            }
            catch (e) { }
        } if (rec) {
            try {
                rec.stop();
            }
            catch (e) { }
        } }
        function open(on, focusText) { panel.hidden = !on; openBtn.setAttribute("aria-expanded", String(on)); if (on && focusText)
            text.focus(); if (!on)
            stop(); }
        function startDict() {
            base = text.value.trim();
            if (base)
                base += " ";
            finalText = "";
            interim = "";
            setStatus(mobile ? "Speak now. It stops by itself after a short pause." : "Speak now. Tap the microphone again when you have finished.", "fcce-von");
            dict.start().catch(err => {
                const r = err && (err.reason || err.message || String(err));
                setStatus(/not_granted/.test(r) ? "Microphone access is not allowed. Type the sentence instead." : "Speech recognition did not start. Type the sentence instead.", "fcce-vwarn");
                listening = false;
                ui();
            });
        }
        function startRec() {
            rec = trackRecognition(SR);
            rec.lang = "en-GB";
            rec.interimResults = true;
            rec.continuous = !mobile;
            rec.maxAlternatives = 1;
            base = text.value.trim();
            if (base)
                base += " ";
            rec.onresult = e => {
                let fin = "", int = "";
                for (let k = 0; k < e.results.length; k++) {
                    const r = e.results[k];
                    if (r.isFinal)
                        fin += r[0].transcript + " ";
                    else
                        int += r[0].transcript;
                }
                finalText = fin;
                interim = int;
                composeText();
            };
            rec.onerror = e => {
                const m = { "not-allowed": "Microphone access is not allowed. Allow it in the browser address bar, or type the sentence.", "service-not-allowed": "The browser does not allow speech recognition. Type the sentence instead.", "no-speech": "I did not hear anything. Tap the microphone again and speak.", "audio-capture": "No microphone found. Type the sentence instead.", "network": "Speech recognition needs an internet connection. Type the sentence instead." }[e.error];
                if (m)
                    setStatus(m, "fcce-vwarn");
            };
            rec.onend = done;
            finalText = "";
            interim = "";
            try {
                rec.start();
                listening = true;
                ui();
                setStatus(mobile ? "Speak now. It stops by itself after a short pause." : "Speak now. Tap the microphone again when you have finished.", "fcce-von");
            }
            catch (e) {
                setStatus("Speech recognition did not start. Type the sentence instead.", "fcce-vwarn");
            }
        }
        listen(mic, "click", () => {
            if (dict) {
                if (panel.hidden)
                    open(true, false);
                if (listening)
                    stop();
                else
                    startDict();
                return;
            }
            if (!SR) {
                open(true, true);
                setStatus(NO_SR, "fcce-vwarn");
                return;
            }
            if (panel.hidden)
                open(true, false);
            listening ? stop() : startRec();
        });
        listen(openBtn, "click", () => { const on = panel.hidden; open(on, on); if (on && !SR && !dict)
            setStatus(NO_SR, "fcce-vwarn"); });
        listen(close, "click", () => { open(false); mic.focus(); });
        listen(text, "input", () => { clearTimeout(timer); timer = trackTimeout(update, 200); });
        listen(box, "keydown", e => { if (e.key === "Escape" && !panel.hidden) {
            open(false);
            mic.focus();
        } });
        listen(apply, "click", () => {
            if (!pending)
                return;
            stop();
            const n = V.describe(pending).length;
            app.apply(pending);
            setStatus(`Applied ${n} value(s). The result below has been updated. If I misunderstood something, correct the text and press again.`, "fcce-vok");
            apply.disabled = true;
            pending = null;
            const r = rootEl.querySelector(".fcce-results");
            if (r && r.scrollIntoView)
                r.scrollIntoView({ behavior: "smooth", block: "start" });
        });
    };
})(typeof window !== "undefined" ? window : globalThis);


{const hungarianParse=scope.FCCarVoice.parse,words=[["buyer nomination","vevőkijelölés"],["nominated buyer","vevőkijelölés"],["purchaser designation","vevőkijelölés"],["closed[- ]end","zárt végű"],["open[- ]end","nyílt végű"],["operating lease","bérlet"],["long[- ]term rental","bérlet"],["rental","bérlet"],["leasing","lízing"],["lease","lízing"],["cash purchase","készpénz"],["in cash","készpénz"],["cash","készpénz"],["salary","munkabér"],["wages","munkabér"],["wage","munkabér"],["dividends","osztalék"],["dividend","osztalék"],["fully electric","elektromos"],["electric","elektromos"],["kilowatts","kilowatt"],["horsepower","lóerő"],["residual value","maradvány"],["residual","maradvány"],["market value","piaci érték"],["at the end","a végén"],["end value","végérték"],["resale value","eladási érték"],["petrol","üzemanyag"],["diesel","üzemanyag"],["fuel","üzemanyag"],["servicing","szerviz"],["service","szerviz"],["maintenance","karbantartás"],["insurance","biztosítás"],["running costs","üzemeltetés"],["operating costs","üzemeltetés"],["environmental class","osztály"],["class","osztály"],["per cent","százalék"],["percent","százalék"],["forints","forint"],["huf","forint"],["one and a half","másfél"],["a half","fél"],["hundred and","száz"],["billion","milliárd"],["million","millió"],["thousand","ezer"],["hundred","száz"],["ninety","kilencven"],["eighty","nyolcvan"],["seventy","hetven"],["sixty","hatvan"],["fifty","ötven"],["forty","negyven"],["thirty","harminc"],["twenty","húsz"],["nineteen","tizenkilenc"],["eighteen","tizennyolc"],["seventeen","tizenhét"],["sixteen","tizenhat"],["fifteen","tizenöt"],["fourteen","tizennégy"],["thirteen","tizenhárom"],["twelve","tizenkettő"],["eleven","tizenegy"],["ten","tíz"],["nine","kilenc"],["eight","nyolc"],["seven","hét"],["six","hat"],["five","öt"],["four","négy"],["three","három"],["two","két"],["one","egy"],["months?","hónap"],["and","és"],["but","de"],["plus","plusz"]];
const translateInput=(input)=>{let t=' '+String(input).toLowerCase()+' ';t=t.replace(/(\d),(?=\d{3}(?!\d))/g,'$1').replace(/(\d)\.(\d{1,2})(?!\d)/g,'$1,$2');
for(const [en,hu] of words)t=t.replace(new RegExp('\\b'+en+'\\b','g'),hu);
return t.replace(/(\S+)[- ]years?\b/g,'$1 évre');};
scope.FCCarVoice.parse=(input)=>hungarianParse(translateInput(input));scope.FCCarVoice.translateInput=translateInput;}

//#part:ui
(function () {
    "use strict";
    const E = window.FCCarEngine, V = window.FCCarVoice;
    const root = byId("fcce") || host.querySelector(".fcce");
    if (!root || !E)
        return;
    const NF = new Intl.NumberFormat("en-GB", { maximumFractionDigits: 0 });
    const NF1 = new Intl.NumberFormat("en-GB", { maximumFractionDigits: 1 });
    const NF2 = new Intl.NumberFormat("en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    const sp = s => String(s).replace(/ /g, " ");
    const ft = x => sp(NF.format(x)) + " HUF";
    const mf = x => sp(NF2.format(x / 1e6)) + " m HUF";
    const pc = x => sp(NF1.format(x * 100)) + "%";
    const sgn = x => x < 0 ? "fcce-neg" : "fcce-pos";
    const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;" }[c]));
    let unit = "m";
    const fm = x => { if (!isFinite(x) || Math.abs(x) < 0.5)
        return "\u2013"; return sp(unit === "m" ? NF2.format(x / 1e6) : NF.format(x)); };
    const MAIN = [
        ["price", "Gross purchase price of the car (HUF)", "n", "110000000"],
        ["kw", "Power (kW)", "i", "300"],
        ["cls", "Environmental class code", "s", "2", [["0", "\u201E0\u201D\u2013\u201E4\u201D"], ["1", "\u201E6\u201D\u2013\u201E10\u201D"], ["2", "\u201E5\u201D, \u201E5N\u201D, \u201E5P\u201D, \u201E14\u201315\u201D"], ["ev", "Fully electric (exempt)"]]],
        ["years", "Term (years)", "i", "6"],
        ["mkt", "Market value at the end of the term (HUF)", "n", "44000000"],
        ["mode", "Financing method", "s", "open", [["open", "Open-end lease"], ["closed", "Closed-end lease"], ["cash", "Company cash purchase"], ["rental", "Long-term rental"], ["buyer", "Open-end lease with buyer nomination"]]],
        ["base", "Compare with", "s", "div", [["div", "Private purchase from dividends"], ["wage", "Private purchase from wages"]]]
    ];
    const ADV = [
        { t: "Running costs over the term (gross, total)", f: [["fuel", "Fuel (HUF)", "n", "8000000"], ["service", "Servicing (HUF)", "n", "4000000"], ["ins", "Insurance (HUF)", "n", "8000000"]] },
        { t: "Residual value, rental", f: [
                ["res", "Residual value of the open-end lease (HUF)", "n", "", "Left empty: same as the market value"],
                ["rental", "Gross long-term rental fee (HUF)", "n", "", "Left empty: purchase price minus residual value"],
                ["settle", "Settlement of the difference between market value and residual value", "s", "1", [["1", "Yes (genuine open-end lease)"], ["0", "No"]]],
                ["buyer", "Taxation of the benefit under buyer nomination", "s", "wage", [["wage", "Wage-type (employee, executive)"], ["div", "Dividend-type (owner)"]]]
            ] },
        { t: "VAT", f: [["vat", "VAT rate (%)", "d", "27"], ["ded", "Deduction of lease and rental VAT", "s", "50", [["50", "50% (simplified)"], ["custom", "Documented business share"], ["0", "0%"]]], ["dedc", "Documented business share (%)", "d", "80"], ["svcded", "VAT deduction on servicing (%)", "d", "50"]] },
        { t: "Taxes", f: [
                ["gja", "Annual motor vehicle tax (HUF)", "n", "150000"],
                ["chosen", "This car is the one chosen for the offset", "s", "1", [["1", "Yes"], ["0", "No (another car in the fleet)"]]],
                ["infl", "Annual increase in company car tax (%)", "d", "0"],
                ["tao", "Corporate income tax (%)", "d", "9"], ["szja", "Personal income tax (%)", "d", "15"], ["tb", "Employee contribution (%)", "d", "18.5"],
                ["szocho", "Social contribution tax on wages and wage-type benefits (%)", "d", "13"],
                ["divsz", "Total social contribution tax on the dividend (HUF)", "n", "0"], ["divszr", "Social contribution tax rate on dividend-type benefits (%)", "d", "0"]
            ] },
        { t: "Financing interest over the term (total)", f: [["intPriv", "Private financing (HUF)", "n", "0"], ["intClosed", "Closed-end lease (HUF)", "n", "0"], ["intOpen", "Open-end lease (HUF)", "n", "0"]] }
    ];
    function fieldHTML(f) {
        const id = "fcce-" + f[0], hid = f[0] === "dedc" ? " id=\"fcce-wdedc\" hidden" : "";
        let h = "<div" + hid + "><label for=\"" + id + "\">" + f[1] + "</label>";
        if (f[2] === "s") {
            h += "<select id=\"" + id + "\" data-f=\"" + f[0] + "\">" + f[4].map(o => "<option value=\"" + o[0] + "\"" + (o[0] === f[3] ? " selected" : "") + ">" + o[1] + "</option>").join("") + "</select>";
        }
        else {
            const v = f[2] === "n" && f[3] !== "" ? sp(NF.format(+f[3])) : f[3];
            h += "<input id=\"" + id + "\" data-f=\"" + f[0] + "\" data-k=\"" + f[2] + "\" type=\"" + (f[2] === "n" ? "text" : "number") + "\"" + (f[2] === "n" ? " inputmode=\"numeric\"" : " step=\"any\"") + (f[2] === "n" && f[3] === "" ? " placeholder=\"automatic\"" : "") + " value=\"" + v + "\">";
        }
        if (f[5])
            h += "<span class=\"fcce-hint\">" + f[5] + "</span>";
        return h + "</div>";
    }
    function build() {
        const logo = "";
        root.innerHTML =
            "<header class=\"fcce-header\">" + logo + "<p class=\"fcce-status\">Legal status as of <strong>13 December 2026</strong> \u2013 based on Act LXXX of 2026</p></header>" + "<div class=\"fcce-voice\"><div class=\"fcce-vbar\">" + "<button type=\"button\" class=\"fcce-mic\" data-mic aria-pressed=\"false\" aria-controls=\"fcce-vpanel\" aria-label=\"Start dictation: describe the car\"><svg viewBox=\"0 0 24 24\" aria-hidden=\"true\" focusable=\"false\"><path d=\"M12 15a3 3 0 0 0 3-3V6a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3z\"/><path d=\"M19 11a7 7 0 0 1-14 0M12 18v3M8 21h8\"/></svg></button>" + "<div class=\"fcce-vbar-text\"><p class=\"fcce-vtitle\" data-vtitle>Describe the car</p>" + "<p class=\"fcce-vstatus\" data-vstatus role=\"status\">Tap the microphone and list: how much the car costs, how many kW, for how many years, and what it is worth at the end.</p>" + "<button type=\"button\" class=\"fcce-vlink\" data-vopen aria-expanded=\"false\" aria-controls=\"fcce-vpanel\">or type it</button></div></div>" + "<div class=\"fcce-vpanel\" id=\"fcce-vpanel\" data-vpanel hidden>" + "<p class=\"fcce-vexample\">For example: \u201CA 110 million forint car, 300 kilowatts, open-end lease for six years, worth 44 million forints at the end.\u201D</p>" + "<label class=\"fcce-vtext\">Recognised text. You can correct it or type it yourself.<textarea data-vtext rows=\"2\" placeholder=\"What you say appears here\u2026\"></textarea></label>" + "<div class=\"fcce-vresult\" data-vresult aria-live=\"polite\"></div>" + "<div class=\"fcce-vactions\"><button type=\"button\" class=\"fcce-btn fcce-btn-main\" data-vapply disabled>Apply</button><button type=\"button\" class=\"fcce-btn\" data-vclose>Close</button></div>" + "<p class=\"fcce-vprivacy\">Your browser converts speech to text (Google's service in Chrome, Apple's in Safari). The calculator only interprets the resulting text, in your browser. It does not forward or store it.</p></div></div>" + "<section class=\"fcce-form\"><div class=\"fcce-grid\">" + MAIN.map(fieldHTML).join("") + "</div>" + "<details class=\"fcce-more\"><summary>More assumptions (running costs, residual value, VAT, taxes, interest)</summary>" +
                ADV.map(g => "<div class=\"fcce-grp\">" + g.t + "</div><div class=\"fcce-grid\">" + g.f.map(fieldHTML).join("") + "</div>").join("") + "</details></section>" + "<section class=\"fcce-results\" id=\"fcce-results\" aria-live=\"polite\"></section>" + "<div id=\"fcce-dd\"></div>" + "<p class=\"fcce-disc\">Static calculation without discounting. It does not replace an individual tax review. The breakdown is an illustrative assumption, not contractual data.</p>" + "<div class=\"fcce-print\"><button type=\"button\" class=\"fcce-btn\" data-print>Print / PDF</button></div>";
    }
    function gv(id) {
        const e = byId("fcce-" + id);
        if (!e)
            return 0;
        if (e.tagName === "SELECT")
            return e.value;
        const v = parseFloat(e.value.replace(/[\s\u00a0,]/g, ""));
        return isFinite(v) ? v : 0;
    }
    const blank = id => { const e = byId("fcce-" + id); return !e || e.value.trim() === ""; };
    function readP() {
        return { price: gv("price"), years: Math.max(1, Math.round(gv("years"))), kw: Math.max(1, gv("kw")), cls: gv("cls"), mode: gv("mode"), base: gv("base"), mkt: gv("mkt"),
            res: blank("res") ? null : gv("res"), rental: blank("rental") ? null : gv("rental"), settle: gv("settle") === "1", buyer: gv("buyer"),
            fuel: gv("fuel"), service: gv("service"), ins: gv("ins"), vat: gv("vat") / 100, ded: gv("ded"), dedc: gv("dedc") / 100, svcDed: gv("svcded") / 100,
            gja: gv("gja"), chosen: gv("chosen") === "1", infl: gv("infl") / 100, tao: gv("tao") / 100, szja: gv("szja") / 100, tb: gv("tb") / 100, szocho: gv("szocho") / 100,
            divSz: gv("divsz"), divSzR: gv("divszr") / 100, intPriv: gv("intPriv"), intClosed: gv("intClosed"), intOpen: gv("intOpen") };
    }
    const S = { w: { rate: 1, decl: 0, share: 50 }, c: { fx: 400, czk: 24.3, biz: 80, atr: "0.02", czr: "0.01", ukr: 37, bur: 40, fossil: "1" }, b: { cars: 30000, per: 1500000, wk: 100000, raise: 75000 } };
    const OPEN = new Set();
    function row(label, vals, cls) { return "<tr" + (cls ? " class=\"" + cls + "\"" : "") + "><td>" + label + "</td>" + vals.map(v => "<td>" + v + "</td>").join("") + "</tr>"; }
    function num(id, v, label, step, hint) { return "<div><label for=\"" + id + "\">" + label + "</label><input id=\"" + id + "\" type=\"number\" step=\"" + (step || "any") + "\" value=\"" + v + "\" data-s=\"" + id + "\">" + (hint ? "<span class=\"fcce-hint\">" + hint + "</span>" : "") + "</div>"; }
    function sel(id, v, label, opts) { return "<div><label for=\"" + id + "\">" + label + "</label><select id=\"" + id + "\" data-s=\"" + id + "\">" + opts.map(o => "<option value=\"" + o[0] + "\"" + (String(o[0]) === String(v) ? " selected" : "") + ">" + o[1] + "</option>").join("") + "</select></div>"; }
    function dd(id, title, body) { return "<details class=\"fcce-dd\" data-id=\"" + id + "\"" + (OPEN.has(id) ? " open" : "") + "><summary>" + title + "</summary><div class=\"fcce-ddb\">" + body + "</div></details>"; }
    function render() {
        const p = readP();
        $("#fcce-wdedc").hidden = gv("ded") !== "custom";
        const H = E.headline(p), m = H.m, d = H.d, al = m.alts, P = H.p;
        const auto = d.vat + d.cat + d.gja + d.priv;
        let r = "<div class=\"fcce-hero\"><div class=\"fcce-hk\">Tax advantage over the term</div><div class=\"fcce-hv " + sgn(H.advantage) + "\">" + mf(H.advantage) + "</div>" + "<div class=\"fcce-hs\">" + "Difference in the pre-tax company funds needed: " + E.MODES[p.mode].name.toLowerCase() + " versus a " + (p.base === "wage" ? "wage-financed" : "dividend-financed") + " private purchase. The private option needs " + mf(H.baseline.total) + ", the company car option " + mf(H.chosen.total) + ".</div></div>";
        r += "<div class=\"fcce-cards\">" + "<div class=\"fcce-card\"><div class=\"fcce-k\">Monthly company car tax (year 1)</div><div class=\"fcce-v\">" + ft(E.catYear(P, 0) / 12) + "</div></div>" + "<div class=\"fcce-card\"><div class=\"fcce-k\">Company car tax over the term</div><div class=\"fcce-v\">" + ft(m.T.cat) + "</div></div>" + "<div class=\"fcce-card\"><div class=\"fcce-k\">Deductible lease VAT (open-end)</div><div class=\"fcce-v\">" + ft(-al[4].l.vatL) + "</div></div>" + "<div class=\"fcce-card fcce-hl\"><div class=\"fcce-k\">Lease VAT minus company car tax</div><div class=\"fcce-v " + sgn(-al[4].l.vatL - m.T.cat) + "\">" + ft(-al[4].l.vatL - m.T.cat) + "</div></div></div>";
        r += "<h3>What makes up the difference?</h3><div class=\"fcce-panel fcce-scroll\"><table><thead><tr><th>Component</th><th>m HUF</th><th>%</th></tr></thead><tbody>";
        const dr = (l, v) => row(l, [mf(v), d.total !== 0 ? pc(v / d.total) : "\u2013"]);
        r += dr("Dividend tax wedge (personal income tax, corporate tax, social contribution tax). A general effect, not specific to cars.", d.wedge);
        r += dr("Deductible VAT (car, lease, servicing)", d.vat) + dr("Company car tax (paid by the company)", d.cat) + dr("Motor vehicle tax offset", d.gja);
        if (H.xi === 6)
            r += dr("Private-side effect of buyer nomination", d.priv);
        r += dr("Other differences (end value, settlement, interest)", d.other) + row("Total", [mf(d.total), "100%"], "fcce-tot") + "</tbody></table></div>";
        r += "<p class=\"fcce-lead\">" + (d.total > 0 ?
            "Of the difference, " + pc(d.wedge / d.total) + " (" + mf(d.wedge) + ") is the dividend tax wedge. It arises with every company expense and is not a tax advantage of the car or the lease. The car-specific items (VAT, company car tax, motor vehicle tax) together amount to " + mf(auto) + "." : "With these settings the selected company car option is not cheaper than the private option.") + "</p>";
        const notes = [];
        if (p.cls === "ev")
            notes.push("A fully electric car is exempt from company car tax, so the company car tax is zero.");
        if (P.res !== P.mkt && !p.settle)
            notes.push("The residual value differs from the market value and there is no settlement. The open-end lease columns are therefore not automatically comparable with the others.");
        if (!p.chosen)
            notes.push("This car is not the one chosen for the offset, so there is no motor vehicle tax offset.");
        notes.push("The company car columns assume that the full cost is a recognised business expense and that private use is tax-exempt (Personal Income Tax Act, Annex 1, point 8.37). If this does not hold, the dividend tax wedge returns. The user's legal relationship and the cost accounting must be reviewed case by case.");
        r += notes.map(n => "<div class=\"fcce-note\">" + n + "</div>").join("");
        $("#fcce-results").innerHTML = r;
        let dd1 = "<div class=\"fcce-unit\"><label for=\"fcce-unit\">Unit</label><select id=\"fcce-unit\"><option value=\"m\"" + (unit === "m" ? " selected" : "") + ">Milli\u00F3 Ft</option><option value=\"f\"" + (unit === "f" ? " selected" : "") + ">Ft</option></select></div>";
        dd1 += "<div class=\"fcce-panel fcce-scroll\"><table><thead><tr><th>Item</th>" + al.map(a => "<th>" + a.name + "</th>").join("") + "</tr></thead><tbody>";
        [["acq", "Gross acquisition / usage fee"], ["res", "Residual value / sale / settlement"], ["fuel", "Fuel"], ["svc", "Servicing"], ["ins", "Insurance"], ["int", "Financing interest"], ["gja", "Motor vehicle tax"], ["cat", "Company car tax before offset"], ["off", "Motor vehicle tax offset"], ["vatL", "Deductible VAT: car, lease, rental"], ["vatS", "Deductible VAT: servicing"]]
            .forEach(x => { dd1 += row(x[1], al.map(a => fm(a.l[x[0]]))); });
        dd1 += row("Net cash outlay", al.map(a => fm(a.net)), "fcce-sub") + row("Gross dividend / gross wage", al.map(a => fm(a.gross))) + row("Corporate tax on the profit needed for the dividend", al.map(a => fm(a.tao))) + row("Employer social contribution tax", al.map(a => fm(a.szo))) +
            row("Buyer nomination: private-side financing and benefit tax", al.map(a => fm(a.priv))) + row("Pre-tax funds required", al.map(a => fm(a.total)), "fcce-tot") +
            row("Difference versus the dividend-financed private option", al.map(a => fm(al[0].total - a.total))) + row("Difference versus the wage-financed private option", al.map(a => fm(al[1].total - a.total))) + "</tbody></table></div>";
        const mx = Math.max.apply(null, al.map(a => a.total));
        dd1 += "<div class=\"fcce-panel\">" + al.map(a => "<div class=\"fcce-barrow\"><span>" + a.name + "</span><div><div class=\"fcce-bar\" style=\"width:" + (mx > 0 ? a.total / mx * 100 : 0) + "%\"></div></div><span>" + mf(a.total) + "</span></div>").join("") + "</div>";
        dd1 += "<p class=\"fcce-hint\">Same period of use and same final financial position. Private-side items are grossed up as dividends or wages.</p>";
        const sens = E.sensitivity(p);
        let dd2 = "<p class=\"fcce-hint\">The market value is unchanged. The rows show the two variants of the open-end lease: return with settlement, and buyer nomination.</p><div class=\"fcce-panel fcce-scroll\"><table><thead><tr><th>Residual value (% of purchase price)</th><th>Amount</th><th>Deductible lease VAT</th><th>Return: funds needed</th><th>Buyer nomination: funds needed</th><th>Benefit (market value \u2212 residual)</th><th>Benefit tax</th></tr></thead><tbody>";
        sens.forEach(s => { dd2 += row(s.pct + "%", [mf(s.res), mf(s.vatL), mf(s.totE), mf(s.totG), mf(s.benefit), mf(s.benTax)], s.current ? "fcce-sel" : ""); });
        dd2 += "</tbody></table></div><ul class=\"fcce-n\"><li>On return, because of the settlement, the residual value only shifts the base of the VAT deduction. Every 1 HUF reduction in residual value yields more deductible VAT. This is the incentive behind a low residual value.</li>" + "<li>Under buyer nomination, the difference between market value and residual value is a personal financial benefit. The calculator taxes it according to the selected legal relationship.</li>" + "<li>VAT deducted from lease payments is at risk if the transaction qualifies as a supply of goods (CJEU C-164/16). The table does not include this correction.</li></ul>";
        const wf = { rate: (+S.w.rate || 0) / 100, decl: +S.w.decl === 1, share: (+S.w.share || 0) / 100 }, W = E.wageBlock(p, m, wf);
        let dd3 = "<div class=\"fcce-panel\"><div class=\"fcce-grid\">" + num("w-rate", S.w.rate, "Monthly benefit base as % of purchase price") + sel("w-decl", S.w.decl, "Reduction of the base", [[0, "None"], [1, "12.5% per year (Slovak model)"]]) + num("w-share", S.w.share, "Private-use share (%)", null, "The EU review mentions an estimated private share of 32\u201353%.") + "</div></div>";
        dd3 += "<h3>If Hungary had German-style benefit taxation</h3><div class=\"fcce-cards\">" + "<div class=\"fcce-card\"><div class=\"fcce-k\">Monthly benefit base (year 1)</div><div class=\"fcce-v\">" + ft(W.first) + "</div></div>" + "<div class=\"fcce-card\"><div class=\"fcce-k\">Total burden on the benefit</div><div class=\"fcce-v\">" + pc(W.burden) + "</div></div>" + "<div class=\"fcce-card\"><div class=\"fcce-k\">Monthly burden in year 1</div><div class=\"fcce-v\">" + ft(W.first * W.burden) + "</div></div>" + "<div class=\"fcce-card\"><div class=\"fcce-k\">Monthly company car tax (year 1)</div><div class=\"fcce-v\">" + ft(E.catYear(P, 0) / 12) + "</div></div>" + "<div class=\"fcce-card\"><div class=\"fcce-k\">Burden over the term</div><div class=\"fcce-v\">" + ft(W.tax) + "</div></div>" + "<div class=\"fcce-card fcce-hl\"><div class=\"fcce-k\">Company car tax over the term</div><div class=\"fcce-v\">" + ft(W.cat) + "</div></div></div>";
        dd3 += "<p class=\"fcce-hint\">The burden uses the personal income tax, contribution and social contribution tax on a benefit taxed as wages, on a fixed percentage of the car's value. The German system actually taxes at the user's individual income tax rate, so this is an upper estimate.</p>";
        dd3 += "<h3>Benefit versus wage: what does the same value cost the employer?</h3><div class=\"fcce-cards\">" + "<div class=\"fcce-card\"><div class=\"fcce-k\">Annual economic cost (gross)</div><div class=\"fcce-v\">" + ft(W.cost) + "</div></div>" + "<div class=\"fcce-card\"><div class=\"fcce-k\">Value of private use per year</div><div class=\"fcce-v\">" + ft(W.V) + "</div></div>" + "<div class=\"fcce-card\"><div class=\"fcce-k\">Equivalent gross wage per month</div><div class=\"fcce-v\">" + ft(W.W / 12) + "</div></div>" + "<div class=\"fcce-card\"><div class=\"fcce-k\">Employer cost: wage</div><div class=\"fcce-v\">" + ft(W.erW) + "/year</div></div>" + "<div class=\"fcce-card\"><div class=\"fcce-k\">Employer cost: company car benefit</div><div class=\"fcce-v\">" + ft(W.erB) + "/year</div></div>" + "<div class=\"fcce-card fcce-hl\"><div class=\"fcce-k\">Annual difference</div><div class=\"fcce-v " + sgn(W.erB - W.erW) + "\">" + ft(W.erW - W.erB) + "</div></div></div>" + "<ul class=\"fcce-n\"><li>The cost of the benefit is the share attributable to private use plus the full annual company car tax, because the tax is payable regardless of the share of use.</li><li>The cost of the wage is the gross wage whose net equals the value of private use, plus social contribution tax.</li><li>VAT deduction and the corporate tax effect are treated as identical on both branches and are therefore not shown.</li></ul>";
        const c = { fx: +S.c.fx || 400, czk: +S.c.czk || 24.3, biz: (+S.c.biz || 0) / 100, atr: +S.c.atr, czr: +S.c.czr, ukr: (+S.c.ukr || 0) / 100, bur: (+S.c.bur || 0) / 100, fossil: S.c.fossil === "1" }, C = E.countries(p, m, c);
        let dd4 = "<div class=\"fcce-panel\"><div class=\"fcce-grid\">" + num("c-fx", S.c.fx, "EUR/HUF") + num("c-czk", S.c.czk, "CZK/EUR") + num("c-biz", S.c.biz, "Documented business share (%)") +
            sel("c-atr", S.c.atr, "Austrian benefit rate", [["0.02", "2%, cap EUR 960"], ["0.015", "1.5%, cap EUR 720"]]) + sel("c-czr", S.c.czr, "Czech benefit rate", [["0.01", "1%"], ["0.005", "0,5%"], ["0.0025", "0,25%"]]) +
            num("c-ukr", S.c.ukr, "UK benefit % (% of list price per year)") + num("c-bur", S.c.bur, "Assumed burden on the benefit base (%)", null, "An illustrative uniform rate, not a country-specific tax rate.") + sel("c-fossil", S.c.fossil, "New fossil-fuel car (Belgium)", [["1", "Yes"], ["0", "No"]]) + "</div></div>";
        dd4 += "<h3>1. Private use: taxable benefit base over the term</h3><div class=\"fcce-panel fcce-scroll\"><table><thead><tr><th>Country</th><th>Total base</th><th>Burden at the assumed rate</th><th>Note</th></tr></thead><tbody>";
        C.forEach(x => { dd4 += row(x.n, [x.ben == null ? "not calculated" : mf(x.ben), x.burden == null ? "\u2013" : (x.hu ? mf(x.burden) + " (company car tax)" : mf(x.burden)), "<span class=\"fcce-left\">" + x.nt + "</span>"], x.hu ? "fcce-sel" : ""); });
        dd4 += "</tbody></table></div><p class=\"fcce-hint\">The burden column is not directly comparable with Hungarian company car tax: elsewhere the company may deduct the full cost, while in Hungary private use is tax-exempt. A single column is not a ranking of tax burdens.</p>";
        dd4 += "<h3>2. VAT deduction on the sample car</h3><div class=\"fcce-panel fcce-scroll\"><table><thead><tr><th>Country</th><th>VAT rate</th><th>Purchase</th><th>Lease, capital part</th><th>Fuel</th></tr></thead><tbody>";
        C.forEach(x => { dd4 += row(x.n, [pc(x.r), mf(x.vatBuy), mf(x.vatLease), mf(x.vatFuel)], x.hu ? "fcce-sel" : ""); });
        dd4 += "</tbody></table></div><p class=\"fcce-hint\">The forint-priced sample car is calculated at the same price in every country, using that country's VAT rate.</p>";
        dd4 += "<h3>3. Profit tax: recognised cost and tax saving</h3><div class=\"fcce-panel fcce-scroll\"><table><thead><tr><th>Country</th><th>Recognition ratio for value-dependent costs</th><th>Recognised cost</th><th>Profit tax rate</th><th>Tax saving</th></tr></thead><tbody>";
        C.forEach(x => { dd4 += row(x.n, [pc(x.cap), mf(x.rec), pc(x.taoR), mf(x.shield)], x.hu ? "fcce-sel" : ""); });
        dd4 += "</tbody></table></div><p class=\"fcce-hint\">Value-dependent costs: depreciation, insurance and private financing interest. Fuel and servicing are recognised in full. The profit tax rates are indicative and should be verified before publication. The French CO\u2082-dependent cap and the Austrian eight-year depreciation are not detailed in the calculation.</p>";
        const bd = E.budget(p, S.b);
        let dd5 = "<div class=\"fcce-panel\"><div class=\"fcce-grid\">" + num("b-cars", S.b.cars, "Number of cars") + num("b-per", S.b.per, "Annual tax difference per car (HUF)") + num("b-wk", S.b.wk, "Number of employees affected") + num("b-raise", S.b.raise, "Planned monthly gross pay rise per person (HUF)") + "</div></div>";
        dd5 += "<div class=\"fcce-cards\"><div class=\"fcce-card\"><div class=\"fcce-k\">Estimated annual revenue</div><div class=\"fcce-v\">" + sp(NF2.format(bd.est / 1e9)) + " bn HUF</div></div>" + "<div class=\"fcce-card\"><div class=\"fcce-k\">Monthly employer funds per person</div><div class=\"fcce-v\">" + ft(bd.perHead) + "</div></div>" + "<div class=\"fcce-card\"><div class=\"fcce-k\">Monthly gross pay rise this funds (after social contribution tax)</div><div class=\"fcce-v\">" + ft(bd.gross) + "</div></div>" + "<div class=\"fcce-card\"><div class=\"fcce-k\">Annual funding need of the planned rise</div><div class=\"fcce-v\">" + sp(NF2.format(bd.need / 1e9)) + " bn HUF</div></div>" + "<div class=\"fcce-card fcce-hl\"><div class=\"fcce-k\">Share of the funding need covered by the estimate</div><div class=\"fcce-v\">" + pc(bd.cover) + "</div></div></div>";
        dd5 += "<p class=\"fcce-hint\">The revenue is not automatically earmarked. The calculation is a technical illustration, not wage statistics.</p>";
        dd5 += "<h3>Sensitivity: annual tax difference (bn HUF)</h3><div class=\"fcce-panel fcce-scroll\"><table><thead><tr><th>Number of cars</th><th>0.5 m HUF/car</th><th>1 m HUF/car</th><th>1.5 m HUF/car</th><th>2 m HUF/car</th></tr></thead><tbody>";
        [710, 4479, 10000, 20000, 30000, 40000].forEach(n => { dd5 += row(sp(NF.format(n)), [.5, 1, 1.5, 2].map(v => sp(NF2.format(n * v * 1e6 / 1e9))), n === +S.b.cars ? "fcce-sel" : ""); });
        dd5 += "</tbody></table></div><p class=\"fcce-hint\">Static multiplication. It does not model behavioural changes, fleet reduction or the effect of other taxes.</p>";
        dd5 += "<h3>Budgetary effect of the 2027 measures (State Audit Office)</h3><div class=\"fcce-panel fcce-scroll\"><table><thead><tr><th>Measure</th><th>bn HUF</th></tr></thead><tbody>" +
            row("Power bands above 120 kW", ["19.7"]) + row("End of the exemption for former plug-in and range-extended hybrids", ["6.6"]) + row("Restriction of the motor vehicle tax offset", ["6.4"]) + row("Indexation", ["0.6"]) + row("Quantified measures in total", ["33.3"], "fcce-tot") + "</tbody></table></div>" + "<p class=\"fcce-hint\">The 2027 company car tax appropriation is HUF 135.6 bn; the amended 2026 appropriation is HUF 98.5 bn. The increase above 120 kW affects 76 thousand cars: on average about " + sp(NF.format(19.7e9 / 76000)) + " HUF per car. The appropriation is a plan, not actual data.</p>";
        const dd6 = "<ul class=\"fcce-n\"><li>Company car tax 2027: Annex 3 to Act LXXX of 2026. From 2027 the motor vehicle tax offset applies to one chosen car only.</li>" + "<li>VAT: Sections 124(4) and 125/A of the VAT Act. The EU authorisation for the 50% rule is valid until 31 December 2027 (2024/3205/EU).</li>" + "<li>Budget figures: State Audit Office opinion on the 2027 budget. The international rules must be verified one by one before publication.</li>" + "<li>Not included: time value, KIVA, SME interest allowance, investment tax base allowance, annual tax base limits, business expense reimbursement for private cars, the cap on social contribution tax on dividends.</li></ul>";
        const ae = document.activeElement, fid = ae && ae.id, fpos = (ae && ae.selectionStart != null && ae.type !== "number") ? ae.selectionStart : null;
        $("#fcce-dd").innerHTML = dd("l", "Derivation: six alternatives in detail", dd1) + dd("m", "Effect of the residual value", dd2) + dd("b", "Benefit and wage effect", dd3) + dd("o", "Other countries", dd4) + dd("k", "Budget estimate (G7 article)", dd5) + dd("f", "Sources and limitations", dd6);
        bindDD();
        if (fid && ae && ae.closest && ae.closest("#fcce-dd")) {
            const el = byId(fid);
            if (el) {
                el.focus();
                try {
                    if (fpos != null)
                        el.setSelectionRange(fpos, fpos);
                }
                catch (e) { }
            }
        }
    }
    function $(s) { return root.querySelector(s); }
    function bindDD() {
        root.querySelectorAll("#fcce-dd details").forEach(d => listen(d, "toggle", () => { d.open ? OPEN.add(d.dataset.id) : OPEN.delete(d.dataset.id); }));
        const u = $("#fcce-unit");
        if (u)
            u.onchange = function () { unit = this.value; render(); };
        root.querySelectorAll("#fcce-dd [data-s]").forEach(el => {
            const h = () => {
                const id = el.dataset.s, v = el.value;
                if (id.startsWith("w-"))
                    S.w[id.slice(2)] = v;
                else if (id.startsWith("c-"))
                    S.c[id.slice(2)] = v;
                else if (id.startsWith("b-"))
                    S.b[{ cars: "cars", per: "per", wk: "wk", raise: "raise" }[id.slice(2)]] = parseFloat(v) || 0;
                render();
            };
            listen(el, "input", h);
            listen(el, "change", h);
        });
    }
    function setField(id, v) {
        const e = byId("fcce-" + id);
        if (!e)
            return;
        if (e.tagName === "SELECT") {
            if ([].some.call(e.options, o => o.value === String(v)))
                e.value = String(v);
        }
        else
            e.value = e.dataset.k === "n" ? sp(NF.format(v)) : String(v);
    }
    function applyVoice(ch) {
        ["price", "kw", "cls", "years", "mkt", "res", "fuel", "service", "ins", "mode", "base"].forEach(k => { if (ch[k] != null)
            setField(k, ch[k]); });
        if (ch.res != null || ch.fuel != null || ch.service != null || ch.ins != null) {
            const mr = root.querySelector(".fcce-more");
            if (mr)
                mr.open = true;
        }
        render();
    }
    function theme() {
        let el = root, bg = null;
        while (el && el.nodeType === 1) {
            const c = getComputedStyle(el).backgroundColor, m = c.match(/rgba?\(([^)]+)\)/);
            if (m) {
                const a = m[1].split(",").map(Number);
                if (a.length < 4 || a[3] > 0.5) {
                    bg = a;
                    break;
                }
            }
            el = el.parentElement;
        }
        if (!bg) {
            root.classList.toggle("fcce-dark", !!(window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches));
            return;
        }
        root.classList.toggle("fcce-dark", (0.2126 * bg[0] + 0.7152 * bg[1] + 0.0722 * bg[2]) / 255 < 0.45);
    }
    build();
    root.querySelector("[data-print]").onclick = () => window.print();
    root.querySelectorAll(".fcce-form [data-f]").forEach(e => {
        listen(e, "input", render);
        listen(e, "change", render);
        if (e.dataset.k === "n")
            listen(e, "blur", () => { if (e.value.trim() === "")
                return; e.value = sp(NF.format(gv(e.dataset.f))); });
    });
    if (V && V.mount)
        V.mount(root, { apply: applyVoice, state: () => ({ price: gv("price") }) });
    theme();
    if (window.matchMedia)
        try {
            listen(matchMedia("(prefers-color-scheme: dark)"), "change", theme);
        }
        catch (e) { }
    render();
})();

return dispose;
}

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
        open: { i: 4, name: "Ny\u00EDlt v\u00E9g\u0171 l\u00EDzing" }, closed: { i: 3, name: "Z\u00E1rt v\u00E9g\u0171 l\u00EDzing" }, cash: { i: 2, name: "C\u00E9ges k\u00E9szp\u00E9nzes v\u00E1s\u00E1rl\u00E1s" },
        rental: { i: 5, name: "Tart\u00F3s b\u00E9rlet" }, buyer: { i: 6, name: "Ny\u00EDlt v\u00E9g\u0171 l\u00EDzing vev\u0151kijel\u00F6l\u00E9ssel" }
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
        const names = ["Mag\u00E1n / osztal\u00E9k", "Mag\u00E1n / munkab\u00E9r", "C\u00E9ges k\u00E9szp\u00E9nz", "Z\u00E1rt v\u00E9g\u0171 l\u00EDzing", "Ny\u00EDlt l\u00EDzing, visszaad\u00E1s", "Tart\u00F3s b\u00E9rlet", "Ny\u00EDlt l\u00EDzing, vev\u0151kijel\u00F6l\u00E9s"];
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
            { n: "Magyarorsz\u00E1g", r: .27, tao: p.tao, ben: () => 0, v: () => [0, p.leaseDed, 0], cap: () => 1, nt: "Szja-mentes mag\u00E1nhaszn\u00E1lat, c\u00E9gaut\u00F3ad\u00F3." },
            { n: "N\u00E9metorsz\u00E1g", r: .19, tao: .30, ben: () => .01 * p.price * 12 * p.years, v: () => [c.biz, c.biz, c.biz], cap: () => 1, nt: "Havi 1% lista\u00E1r. A nyeres\u00E9gad\u00F3-kulcs a helyi ipar\u0171z\u00E9si ad\u00F3t is tartalmaz\u00F3 k\u00F6zel\u00EDt\u00E9s." },
            { n: "Ausztria", r: .20, tao: .23, ben: () => 12 * p.years * Math.min(c.atr * p.price, (c.atr === .02 ? 960 : 720) * c.fx), v: () => [0, 0, 0], cap: () => Math.min(1, 40000 * c.fx / p.price), nt: "Havi 1,5% vagy 2%, plafon 720 / 960 EUR. 40 000 EUR k\u00F6lts\u00E9gelsz\u00E1mol\u00E1si \u00E9rt\u00E9khat\u00E1r." },
            { n: "Szlov\u00E1kia", r: .23, tao: .21, ben: sk, v: () => [.5, .5, .5], cap: () => 1, nt: "Havi 1%, \u00E9vente 12,5%-kal cs\u00F6kken\u0151 alap. 50% \u00E1fa a beszerz\u00E9sre, l\u00EDzingre \u00E9s \u00FCzemanyagra." },
            { n: "Csehorsz\u00E1g", r: .21, tao: .21, ben: () => c.czr * p.price * 12 * p.years, v: () => [c.biz, c.biz, c.biz], cap: () => Math.min(1, 2000000 * (c.fx / c.czk) / p.price), nt: "2027-t\u0151l nincs 420 000 CZK \u00E1faplafon. 2 milli\u00F3 CZK \u00E9rt\u00E9kcs\u00F6kken\u00E9si korl\u00E1t." },
            { n: "Hollandia", r: .21, tao: .258, ben: () => .22 * p.price * p.years, v: () => [c.biz, c.biz, c.biz], cap: () => 1, nt: "\u00C9vi 22% lista\u00E1r. A mag\u00E1nhaszn\u00E1lati \u00E1fakorrekci\u00F3t nem sz\u00E1molja." },
            { n: "Belgium", r: .21, tao: .25, ben: null, v: () => { const b = Math.min(c.biz, .5); return [b, b, b]; }, cap: () => c.fossil ? 0 : 1, nt: "A juttat\u00E1si alap CO\u2082- \u00E9s kor f\u00FCgg\u0151, nem sz\u00E1molt. \u00DAj fosszilis aut\u00F3n\u00E1l 2026-t\u00F3l f\u0151szab\u00E1ly szerint nincs TAO-levon\u00E1s." },
            { n: "Franciaorsz\u00E1g", r: .20, tao: .25, ben: null, v: () => [0, 0, 0], cap: () => 1, nt: "A juttat\u00E1si alap \u00E9s a CO\u2082-f\u00FCgg\u0151 \u00E9rt\u00E9kcs\u00F6kken\u00E9si plafon nem sz\u00E1molt." },
            { n: "Egyes\u00FClt Kir\u00E1lys\u00E1g", r: .20, tao: .25, ben: () => c.ukr * p.price * p.years, v: () => [0, .5, 0], cap: () => 1, nt: "\u00C9ves juttat\u00E1s a lista\u00E1r kibocs\u00E1t\u00E1sf\u00FCgg\u0151 %-a, legfeljebb 37%. Vegyes haszn\u00E1lat\u00FA l\u00EDzingn\u00E9l 50% \u00E1fa." }
        ];
        return CT.map(x => {
            const b = x.ben ? x.ben() : null, d = x.v(), s = x.cap(), rec = s * vd + fs;
            return { n: x.n, nt: x.nt, hu: x.n === "Magyarorsz\u00E1g", ben: b, burden: b == null ? null : (x.n === "Magyarorsz\u00E1g" ? m.T.cat + m.T.off : b * c.bur),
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
    const HU = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, "\u00A0") + " Ft";
    const CLS = { "0": "\u201E0\u201D\u2013\u201E4\u201D", "1": "\u201E6\u201D\u2013\u201E10\u201D", "2": "\u201E5\u201D, \u201E5N\u201D, \u201E5P\u201D, \u201E14\u201315\u201D", ev: "Tiszt\u00E1n elektromos (mentes)" };
    const MODE = { open: "Ny\u00EDlt v\u00E9g\u0171 l\u00EDzing", closed: "Z\u00E1rt v\u00E9g\u0171 l\u00EDzing", cash: "C\u00E9ges k\u00E9szp\u00E9nzes v\u00E1s\u00E1rl\u00E1s", rental: "Tart\u00F3s b\u00E9rlet", buyer: "Ny\u00EDlt v\u00E9g\u0171 l\u00EDzing vev\u0151kijel\u00F6l\u00E9ssel" };
    function describe(ch) {
        const L = [];
        if (ch.price != null)
            L.push(["Brutt\u00F3 v\u00E9tel\u00E1r", HU(ch.price)]);
        if (ch.kw != null)
            L.push(["Teljes\u00EDtm\u00E9ny", ch.kw + " kW"]);
        if (ch.cls != null)
            L.push(["K\u00F6rnyezetv\u00E9delmi oszt\u00E1ly", CLS[ch.cls]]);
        if (ch.years != null)
            L.push(["Futamid\u0151", ch.years + " \u00E9v"]);
        if (ch.mkt != null)
            L.push(["Piaci \u00E9rt\u00E9k a futamid\u0151 v\u00E9g\u00E9n", HU(ch.mkt)]);
        if (ch.res != null)
            L.push(["Maradv\u00E1ny\u00E9rt\u00E9k", HU(ch.res)]);
        if (ch.fuel != null)
            L.push(["\u00DCzemanyag" + (ch.opexSplit ? " (az \u00FCzemeltet\u00E9s 40%-a)" : ""), HU(ch.fuel)]);
        if (ch.service != null)
            L.push(["Szerviz" + (ch.opexSplit ? " (20%)" : ""), HU(ch.service)]);
        if (ch.ins != null)
            L.push(["Biztos\u00EDt\u00E1s" + (ch.opexSplit ? " (40%)" : ""), HU(ch.ins)]);
        if (ch.mode != null)
            L.push(["Finansz\u00EDroz\u00E1si m\u00F3d", MODE[ch.mode]]);
        if (ch.base != null)
            L.push(["\u00D6sszevet\u00E9s", ch.base === "wage" ? "Mag\u00E1nv\u00E1s\u00E1rl\u00E1s munkab\u00E9rb\u0151l" : "Mag\u00E1nv\u00E1s\u00E1rl\u00E1s osztal\u00E9kb\u00F3l"]);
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
        const NO_SR = "Ebben a b\u00F6ng\u00E9sz\u0151ben nincs be\u00E9p\u00EDtett besz\u00E9dfelismer\u00E9s (p\u00E9ld\u00E1ul Firefoxban). G\u00E9peld be a mondatot, a kalkul\u00E1tor ugyan\u00FAgy \u00E9rtelmezi.";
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
            result.innerHTML = L.length ? `<p class="fcce-vhead">Ezt \u00E9rtettem. A \u201EBe\u00E1ll\u00EDtom\u201D gombbal ker\u00FCl a kalkul\u00E1torba:</p><dl>${L.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>` : "<p class=\"fcce-vnone\">Ebb\u0151l m\u00E9g nem tal\u00E1ltam be\u00E1ll\u00EDthat\u00F3 adatot. Mondd p\u00E9ld\u00E1ul: \u201E110 milli\u00F3 forintos aut\u00F3, 300 kilowatt, hat \u00E9vre ny\u00EDlt v\u00E9g\u0171 l\u00EDzing, a v\u00E9g\u00E9n 44 milli\u00F3 forintot \u00E9r.\u201D</p>";
        }
        function ui() {
            mic.setAttribute("aria-pressed", String(listening));
            mic.setAttribute("aria-label", listening ? "Besz\u00E9d befejez\u00E9se" : "Besz\u00E9d ind\u00EDt\u00E1sa: mondd el az aut\u00F3 adatait");
            box.classList.toggle("fcce-listening", listening);
            title.textContent = listening ? "Hallgatlak\u2026" : "Mondd el az aut\u00F3 adatait";
        }
        function composeText() { text.value = (base + finalText + interim).replace(/\s+/g, " ").trim(); update(); }
        function done() { listening = false; ui(); if (!/fcce-vwarn/.test(status.className))
            setStatus(text.value.trim() ? "K\u00E9sz. N\u00E9zd \u00E1t lent, mit \u00E9rtettem, majd nyomd meg a \u201EBe\u00E1ll\u00EDtom\u201D gombot. \u00DAjabb koppint\u00E1ssal folytathatod." : IDLE); }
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
            setStatus(mobile ? "Besz\u00E9lj most. Ha befejezted, egy kis sz\u00FCnet ut\u00E1n mag\u00E1t\u00F3l le\u00E1ll." : "Besz\u00E9lj most. Ha befejezted, koppints \u00FAjra a mikrofonra.", "fcce-von");
            dict.start().catch(err => {
                const r = err && (err.reason || err.message || String(err));
                setStatus(/not_granted/.test(r) ? "A mikrofon haszn\u00E1lata nincs enged\u00E9lyezve. G\u00E9peld be a mondatot." : "A besz\u00E9dfelismer\u00E9s nem indult el. G\u00E9peld be a mondatot.", "fcce-vwarn");
                listening = false;
                ui();
            });
        }
        function startRec() {
            rec = trackRecognition(SR);
            rec.lang = "hu-HU";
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
                const m = { "not-allowed": "A mikrofon haszn\u00E1lata nincs enged\u00E9lyezve. Enged\u00E9lyezd a b\u00F6ng\u00E9sz\u0151 c\u00EDmsor\u00E1ban, vagy g\u00E9peld be a mondatot.", "service-not-allowed": "A b\u00F6ng\u00E9sz\u0151 nem engedi a besz\u00E9dfelismer\u00E9st. G\u00E9peld be a mondatot.", "no-speech": "Nem hallottam semmit. Koppints \u00FAjra a mikrofonra, \u00E9s besz\u00E9lj.", "audio-capture": "Nem tal\u00E1lhat\u00F3 mikrofon. G\u00E9peld be a mondatot.", "network": "A besz\u00E9dfelismer\u00E9shez internetkapcsolat kell. G\u00E9peld be a mondatot." }[e.error];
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
                setStatus(mobile ? "Besz\u00E9lj most. Ha befejezted, egy kis sz\u00FCnet ut\u00E1n mag\u00E1t\u00F3l le\u00E1ll." : "Besz\u00E9lj most. Ha befejezted, koppints \u00FAjra a mikrofonra.", "fcce-von");
            }
            catch (e) {
                setStatus("A besz\u00E9dfelismer\u00E9s nem indult el. G\u00E9peld be a mondatot.", "fcce-vwarn");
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
            setStatus(`Be\u00E1ll\u00EDtottam ${n} adatot. Az eredm\u00E9ny lent friss\u00FClt. Ha valamit f\u00E9lre\u00E9rtettem, jav\u00EDtsd a sz\u00F6veget, \u00E9s nyomd meg \u00FAjra.`, "fcce-vok");
            apply.disabled = true;
            pending = null;
            const r = rootEl.querySelector(".fcce-results");
            if (r && r.scrollIntoView)
                r.scrollIntoView({ behavior: "smooth", block: "start" });
        });
    };
})(typeof window !== "undefined" ? window : globalThis);


//#part:ui
(function () {
    "use strict";
    const E = window.FCCarEngine, V = window.FCCarVoice;
    const root = byId("fcce") || host.querySelector(".fcce");
    if (!root || !E)
        return;
    const NF = new Intl.NumberFormat("hu-HU", { maximumFractionDigits: 0 });
    const NF1 = new Intl.NumberFormat("hu-HU", { maximumFractionDigits: 1 });
    const NF2 = new Intl.NumberFormat("hu-HU", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    const sp = s => String(s).replace(/ /g, " ");
    const ft = x => sp(NF.format(x)) + " Ft";
    const mf = x => sp(NF2.format(x / 1e6)) + " mFt";
    const pc = x => sp(NF1.format(x * 100)) + "%";
    const sgn = x => x < 0 ? "fcce-neg" : "fcce-pos";
    const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;" }[c]));
    let unit = "m";
    const fm = x => { if (!isFinite(x) || Math.abs(x) < 0.5)
        return "\u2013"; return sp(unit === "m" ? NF2.format(x / 1e6) : NF.format(x)); };
    const MAIN = [
        ["price", "Aut\u00F3 brutt\u00F3 v\u00E9tel\u00E1ra (Ft)", "n", "110000000"],
        ["kw", "Teljes\u00EDtm\u00E9ny (kW)", "i", "300"],
        ["cls", "K\u00F6rnyezetv\u00E9delmi oszt\u00E1lyjelz\u00E9s", "s", "2", [["0", "\u201E0\u201D\u2013\u201E4\u201D"], ["1", "\u201E6\u201D\u2013\u201E10\u201D"], ["2", "\u201E5\u201D, \u201E5N\u201D, \u201E5P\u201D, \u201E14\u201315\u201D"], ["ev", "Tiszt\u00E1n elektromos (mentes)"]]],
        ["years", "Futamid\u0151 (\u00E9v)", "i", "6"],
        ["mkt", "Piaci \u00E9rt\u00E9k a futamid\u0151 v\u00E9g\u00E9n (Ft)", "n", "44000000"],
        ["mode", "Finansz\u00EDroz\u00E1si m\u00F3d", "s", "open", [["open", "Ny\u00EDlt v\u00E9g\u0171 l\u00EDzing"], ["closed", "Z\u00E1rt v\u00E9g\u0171 l\u00EDzing"], ["cash", "C\u00E9ges k\u00E9szp\u00E9nzes v\u00E1s\u00E1rl\u00E1s"], ["rental", "Tart\u00F3s b\u00E9rlet"], ["buyer", "Ny\u00EDlt l\u00EDzing vev\u0151kijel\u00F6l\u00E9ssel"]]],
        ["base", "\u00D6sszevet\u00E9s ezzel", "s", "div", [["div", "Mag\u00E1nv\u00E1s\u00E1rl\u00E1s osztal\u00E9kb\u00F3l"], ["wage", "Mag\u00E1nv\u00E1s\u00E1rl\u00E1s munkab\u00E9rb\u0151l"]]]
    ];
    const ADV = [
        { t: "\u00DCzemeltet\u00E9s a futamid\u0151 alatt (brutt\u00F3, \u00F6sszesen)", f: [["fuel", "\u00DCzemanyag (Ft)", "n", "8000000"], ["service", "Szerviz (Ft)", "n", "4000000"], ["ins", "Biztos\u00EDt\u00E1s (Ft)", "n", "8000000"]] },
        { t: "Maradv\u00E1ny\u00E9rt\u00E9k, b\u00E9rlet", f: [
                ["res", "Ny\u00EDlt l\u00EDzing maradv\u00E1ny\u00E9rt\u00E9ke (Ft)", "n", "", "\u00DCresen: azonos a piaci \u00E9rt\u00E9kkel"],
                ["rental", "Tart\u00F3s b\u00E9rlet brutt\u00F3 d\u00EDja (Ft)", "n", "", "\u00DCresen: v\u00E9tel\u00E1r m\u00EDnusz maradv\u00E1ny\u00E9rt\u00E9k"],
                ["settle", "Elsz\u00E1mol\u00E1s a piaci \u00E9rt\u00E9k \u00E9s a maradv\u00E1ny\u00E9rt\u00E9k k\u00FCl\u00F6nbs\u00E9g\u00E9r\u0151l", "s", "1", [["1", "Igen (val\u00F3di ny\u00EDlt v\u00E9g\u0171 l\u00EDzing)"], ["0", "Nem"]]],
                ["buyer", "Vev\u0151kijel\u00F6l\u00E9sn\u00E9l a juttat\u00E1s ad\u00F3z\u00E1sa", "s", "wage", [["wage", "B\u00E9rjelleg\u0171 (munkav\u00E1llal\u00F3, vezet\u0151)"], ["div", "Osztal\u00E9kjelleg\u0171 (tulajdonos)"]]]
            ] },
        { t: "\u00C1fa", f: [["vat", "\u00C1fakulcs (%)", "d", "27"], ["ded", "L\u00EDzing- \u00E9s b\u00E9rlet\u00E1fa levon\u00E1sa", "s", "50", [["50", "50% (egyszer\u0171s\u00EDtett)"], ["custom", "Igazolt \u00FCzleti ar\u00E1ny"], ["0", "0%"]]], ["dedc", "Igazolt \u00FCzleti ar\u00E1ny (%)", "d", "80"], ["svcded", "Szerviz \u00E1falevon\u00E1sa (%)", "d", "50"]] },
        { t: "Ad\u00F3k", f: [
                ["gja", "\u00C9ves g\u00E9pj\u00E1rm\u0171ad\u00F3 (Ft)", "n", "150000"],
                ["chosen", "Ez az aut\u00F3 a besz\u00E1m\u00EDt\u00E1sra v\u00E1lasztott aut\u00F3", "s", "1", [["1", "Igen"], ["0", "Nem (a flott\u00E1ban m\u00E1sik aut\u00F3)"]]],
                ["infl", "\u00C9ves c\u00E9gaut\u00F3ad\u00F3-emelked\u00E9s (%)", "d", "0"],
                ["tao", "T\u00E1rsas\u00E1gi ad\u00F3 (%)", "d", "9"], ["szja", "Szja (%)", "d", "15"], ["tb", "Munkav\u00E1llal\u00F3i j\u00E1rul\u00E9k (%)", "d", "18.5"],
                ["szocho", "Szocho munkab\u00E9rre \u00E9s b\u00E9rjelleg\u0171 juttat\u00E1sra (%)", "d", "13"],
                ["divsz", "Szocho az osztal\u00E9kon \u00F6sszesen (Ft)", "n", "0"], ["divszr", "Szocho-kulcs osztal\u00E9kjelleg\u0171 juttat\u00E1sra (%)", "d", "0"]
            ] },
        { t: "Finansz\u00EDroz\u00E1si kamat a futamid\u0151 alatt (\u00F6sszesen)", f: [["intPriv", "Mag\u00E1nfinansz\u00EDroz\u00E1s (Ft)", "n", "0"], ["intClosed", "Z\u00E1rt v\u00E9g\u0171 l\u00EDzing (Ft)", "n", "0"], ["intOpen", "Ny\u00EDlt v\u00E9g\u0171 l\u00EDzing (Ft)", "n", "0"]] }
    ];
    function fieldHTML(f) {
        const id = "fcce-" + f[0], hid = f[0] === "dedc" ? " id=\"fcce-wdedc\" hidden" : "";
        let h = "<div" + hid + "><label for=\"" + id + "\">" + f[1] + "</label>";
        if (f[2] === "s") {
            h += "<select id=\"" + id + "\" data-f=\"" + f[0] + "\">" + f[4].map(o => "<option value=\"" + o[0] + "\"" + (o[0] === f[3] ? " selected" : "") + ">" + o[1] + "</option>").join("") + "</select>";
        }
        else {
            const v = f[2] === "n" && f[3] !== "" ? sp(NF.format(+f[3])) : f[3];
            h += "<input id=\"" + id + "\" data-f=\"" + f[0] + "\" data-k=\"" + f[2] + "\" type=\"" + (f[2] === "n" ? "text" : "number") + "\"" + (f[2] === "n" ? " inputmode=\"numeric\"" : " step=\"any\"") + (f[2] === "n" && f[3] === "" ? " placeholder=\"automatikus\"" : "") + " value=\"" + v + "\">";
        }
        if (f[5])
            h += "<span class=\"fcce-hint\">" + f[5] + "</span>";
        return h + "</div>";
    }
    function build() {
        const logo = "";
        root.innerHTML =
            "<header class=\"fcce-header\">" + logo + "<p class=\"fcce-status\">Jogszab\u00E1lyi \u00E1llapot: <strong>2026. december 13.</strong> \u2013 a 2026. \u00E9vi LXXX. t\u00F6rv\u00E9ny alapj\u00E1n</p></header>" + "<div class=\"fcce-voice\"><div class=\"fcce-vbar\">" + "<button type=\"button\" class=\"fcce-mic\" data-mic aria-pressed=\"false\" aria-controls=\"fcce-vpanel\" aria-label=\"Besz\u00E9d ind\u00EDt\u00E1sa: mondd el az aut\u00F3 adatait\"><svg viewBox=\"0 0 24 24\" aria-hidden=\"true\" focusable=\"false\"><path d=\"M12 15a3 3 0 0 0 3-3V6a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3z\"/><path d=\"M19 11a7 7 0 0 1-14 0M12 18v3M8 21h8\"/></svg></button>" + "<div class=\"fcce-vbar-text\"><p class=\"fcce-vtitle\" data-vtitle>Mondd el az aut\u00F3 adatait</p>" + "<p class=\"fcce-vstatus\" data-vstatus role=\"status\">Koppints a mikrofonra, \u00E9s sorold: mennyibe ker\u00FCl az aut\u00F3, h\u00E1ny kW, h\u00E1ny \u00E9vre, mennyit \u00E9r a v\u00E9g\u00E9n.</p>" + "<button type=\"button\" class=\"fcce-vlink\" data-vopen aria-expanded=\"false\" aria-controls=\"fcce-vpanel\">vagy g\u00E9peld be</button></div></div>" + "<div class=\"fcce-vpanel\" id=\"fcce-vpanel\" data-vpanel hidden>" + "<p class=\"fcce-vexample\">P\u00E9ld\u00E1ul: \u201E110 milli\u00F3 forintos aut\u00F3, 300 kilowatt, hat \u00E9vre ny\u00EDlt v\u00E9g\u0171 l\u00EDzing, a v\u00E9g\u00E9n 44 milli\u00F3 forintot \u00E9r.\u201D</p>" + "<label class=\"fcce-vtext\">Elhangzott sz\u00F6veg. Jav\u00EDthatod, vagy be is g\u00E9pelheted.<textarea data-vtext rows=\"2\" placeholder=\"Ide ker\u00FCl, amit mondasz\u2026\"></textarea></label>" + "<div class=\"fcce-vresult\" data-vresult aria-live=\"polite\"></div>" + "<div class=\"fcce-vactions\"><button type=\"button\" class=\"fcce-btn fcce-btn-main\" data-vapply disabled>Be\u00E1ll\u00EDtom</button><button type=\"button\" class=\"fcce-btn\" data-vclose>Bez\u00E1r\u00E1s</button></div>" + "<p class=\"fcce-vprivacy\">A besz\u00E9det a b\u00F6ng\u00E9sz\u0151d alak\u00EDtja sz\u00F6vegg\u00E9 (Chrome-ban a Google, Safariban az Apple szolg\u00E1ltat\u00E1sa). A kalkul\u00E1tor csak a kapott sz\u00F6veget \u00E9rtelmezi, a b\u00F6ng\u00E9sz\u0151dben. Nem k\u00FCldi tov\u00E1bb \u00E9s nem t\u00E1rolja.</p></div></div>" + "<section class=\"fcce-form\"><div class=\"fcce-grid\">" + MAIN.map(fieldHTML).join("") + "</div>" + "<details class=\"fcce-more\"><summary>Tov\u00E1bbi feltev\u00E9sek (\u00FCzemeltet\u00E9s, maradv\u00E1ny\u00E9rt\u00E9k, \u00E1fa, ad\u00F3k, kamat)</summary>" +
                ADV.map(g => "<div class=\"fcce-grp\">" + g.t + "</div><div class=\"fcce-grid\">" + g.f.map(fieldHTML).join("") + "</div>").join("") + "</details></section>" + "<section class=\"fcce-results\" id=\"fcce-results\" aria-live=\"polite\"></section>" + "<div id=\"fcce-dd\"></div>" + "<p class=\"fcce-disc\">Statikus sz\u00E1m\u00EDt\u00E1s, nem diszkont\u00E1l. Nem helyettes\u00EDti az egyedi ad\u00F3szakmai vizsg\u00E1latot. A bont\u00E1s szeml\u00E9ltet\u0151 feltev\u00E9s, nem szerz\u0151d\u00E9ses adat.</p>" + "<div class=\"fcce-print\"><button type=\"button\" class=\"fcce-btn\" data-print>Nyomtat\u00E1s / PDF</button></div>";
    }
    function gv(id) {
        const e = byId("fcce-" + id);
        if (!e)
            return 0;
        if (e.tagName === "SELECT")
            return e.value;
        const v = parseFloat(e.value.replace(/[\s ]/g, "").replace(",", "."));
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
        let r = "<div class=\"fcce-hero\"><div class=\"fcce-hk\">Ad\u00F3el\u0151ny a futamid\u0151 alatt</div><div class=\"fcce-hv " + sgn(H.advantage) + "\">" + mf(H.advantage) + "</div>" + "<div class=\"fcce-hs\">" + "K\u00FCl\u00F6nbs\u00E9g az ad\u00F3z\u00E1s el\u0151tti v\u00E1llalati forr\u00E1sban: " + E.MODES[p.mode].name.toLowerCase() + " \u00E9s " + (p.base === "wage" ? "munkab\u00E9rb\u0151l" : "osztal\u00E9kb\u00F3l") + " finansz\u00EDrozott mag\u00E1nv\u00E1s\u00E1rl\u00E1s k\u00F6z\u00F6tt. A mag\u00E1nmegold\u00E1s " + mf(H.baseline.total) + ", a c\u00E9gaut\u00F3s megold\u00E1s " + mf(H.chosen.total) + ".</div></div>";
        r += "<div class=\"fcce-cards\">" + "<div class=\"fcce-card\"><div class=\"fcce-k\">Havi c\u00E9gaut\u00F3ad\u00F3 (1. \u00E9v)</div><div class=\"fcce-v\">" + ft(E.catYear(P, 0) / 12) + "</div></div>" + "<div class=\"fcce-card\"><div class=\"fcce-k\">C\u00E9gaut\u00F3ad\u00F3 a futamid\u0151 alatt</div><div class=\"fcce-v\">" + ft(m.T.cat) + "</div></div>" + "<div class=\"fcce-card\"><div class=\"fcce-k\">Levonhat\u00F3 l\u00EDzing\u00E1fa (ny\u00EDlt v\u00E9g\u0171)</div><div class=\"fcce-v\">" + ft(-al[4].l.vatL) + "</div></div>" + "<div class=\"fcce-card fcce-hl\"><div class=\"fcce-k\">L\u00EDzing\u00E1fa m\u00EDnusz c\u00E9gaut\u00F3ad\u00F3</div><div class=\"fcce-v " + sgn(-al[4].l.vatL - m.T.cat) + "\">" + ft(-al[4].l.vatL - m.T.cat) + "</div></div></div>";
        r += "<h3>Mib\u0151l \u00E1ll a k\u00FCl\u00F6nbs\u00E9g?</h3><div class=\"fcce-panel fcce-scroll\"><table><thead><tr><th>\u00D6sszetev\u0151</th><th>mFt</th><th>%</th></tr></thead><tbody>";
        const dr = (l, v) => row(l, [mf(v), d.total !== 0 ? pc(v / d.total) : "\u2013"]);
        r += dr("Osztal\u00E9kad\u00F3-\u00E9k (szja, TAO, szocho). \u00C1ltal\u00E1nos k\u00F6vetkezm\u00E9ny, nem aut\u00F3specifikus.", d.wedge);
        r += dr("Levonhat\u00F3 \u00E1fa (aut\u00F3, l\u00EDzing, szerviz)", d.vat) + dr("C\u00E9gaut\u00F3ad\u00F3 (a c\u00E9g fizeti)", d.cat) + dr("G\u00E9pj\u00E1rm\u0171ad\u00F3-besz\u00E1m\u00EDt\u00E1s", d.gja);
        if (H.xi === 6)
            r += dr("Vev\u0151kijel\u00F6l\u00E9s mag\u00E1noldali hat\u00E1sa", d.priv);
        r += dr("Egy\u00E9b elt\u00E9r\u00E9s (v\u00E9g\u00E9rt\u00E9k, elsz\u00E1mol\u00E1s, kamat)", d.other) + row("\u00D6sszesen", [mf(d.total), "100%"], "fcce-tot") + "</tbody></table></div>";
        r += "<p class=\"fcce-lead\">" + (d.total > 0 ?
            "A k\u00FCl\u00F6nbs\u00E9g " + pc(d.wedge / d.total) + "-a (" + mf(d.wedge) + ") az osztal\u00E9kad\u00F3-\u00E9k. Ez minden v\u00E1llalati k\u00F6lts\u00E9gn\u00E9l megjelenik, nem az aut\u00F3 vagy a l\u00EDzing ad\u00F3el\u0151nye. Az aut\u00F3specifikus t\u00E9telek (\u00E1fa, c\u00E9gaut\u00F3ad\u00F3, g\u00E9pj\u00E1rm\u0171ad\u00F3) egy\u00FCtt " + mf(auto) + "." : "A kiv\u00E1lasztott c\u00E9gaut\u00F3s megold\u00E1s ezen a be\u00E1ll\u00EDt\u00E1son nem olcs\u00F3bb a mag\u00E1nmegold\u00E1sn\u00E1l.") + "</p>";
        const notes = [];
        if (p.cls === "ev")
            notes.push("A tiszt\u00E1n elektromos aut\u00F3 mentes a c\u00E9gaut\u00F3ad\u00F3 al\u00F3l, ez\u00E9rt a c\u00E9gaut\u00F3ad\u00F3 nulla.");
        if (P.res !== P.mkt && !p.settle)
            notes.push("A maradv\u00E1ny\u00E9rt\u00E9k \u00E9s a piaci \u00E9rt\u00E9k elt\u00E9r, \u00E9s nincs elsz\u00E1mol\u00E1s. A ny\u00EDlt l\u00EDzing oszlopai ez\u00E9rt nem hasonl\u00EDthat\u00F3k automatikusan a t\u00F6bbihez.");
        if (!p.chosen)
            notes.push("Ez az aut\u00F3 nem a besz\u00E1m\u00EDt\u00E1sra v\u00E1lasztott aut\u00F3, ez\u00E9rt nincs g\u00E9pj\u00E1rm\u0171ad\u00F3-besz\u00E1m\u00EDt\u00E1s.");
        notes.push("A c\u00E9gaut\u00F3s oszlopok felt\u00E9telezik, hogy a teljes k\u00F6lts\u00E9g elismert v\u00E1llalkoz\u00E1si k\u00F6lts\u00E9g, \u00E9s a mag\u00E1nhaszn\u00E1lat ad\u00F3mentes (Szja tv. 1. mell\u00E9klet 8.37. pont). Ha ez nem teljes\u00FCl, az osztal\u00E9kad\u00F3-\u00E9k visszat\u00E9r. A haszn\u00E1l\u00F3 jogviszony\u00E1t \u00E9s a k\u00F6lts\u00E9gelsz\u00E1mol\u00E1st egyedileg kell vizsg\u00E1lni.");
        r += notes.map(n => "<div class=\"fcce-note\">" + n + "</div>").join("");
        $("#fcce-results").innerHTML = r;
        let dd1 = "<div class=\"fcce-unit\"><label for=\"fcce-unit\">Egys\u00E9g</label><select id=\"fcce-unit\"><option value=\"m\"" + (unit === "m" ? " selected" : "") + ">Milli\u00F3 Ft</option><option value=\"f\"" + (unit === "f" ? " selected" : "") + ">Ft</option></select></div>";
        dd1 += "<div class=\"fcce-panel fcce-scroll\"><table><thead><tr><th>T\u00E9tel</th>" + al.map(a => "<th>" + a.name + "</th>").join("") + "</tr></thead><tbody>";
        [["acq", "Brutt\u00F3 beszerz\u00E9s / haszn\u00E1lati d\u00EDj"], ["res", "Maradv\u00E1ny\u00E9rt\u00E9k / \u00E9rt\u00E9kes\u00EDt\u00E9s / elsz\u00E1mol\u00E1s"], ["fuel", "\u00DCzemanyag"], ["svc", "Szerviz"], ["ins", "Biztos\u00EDt\u00E1s"], ["int", "Finansz\u00EDroz\u00E1si kamat"], ["gja", "G\u00E9pj\u00E1rm\u0171ad\u00F3"], ["cat", "C\u00E9gaut\u00F3ad\u00F3 besz\u00E1m\u00EDt\u00E1s el\u0151tt"], ["off", "G\u00E9pj\u00E1rm\u0171ad\u00F3 besz\u00E1m\u00EDt\u00E1sa"], ["vatL", "Levonhat\u00F3 \u00E1fa: aut\u00F3, l\u00EDzing, b\u00E9rlet"], ["vatS", "Levonhat\u00F3 \u00E1fa: szerviz"]]
            .forEach(x => { dd1 += row(x[1], al.map(a => fm(a.l[x[0]]))); });
        dd1 += row("Nett\u00F3 p\u00E9nzkiad\u00E1s", al.map(a => fm(a.net)), "fcce-sub") + row("Brutt\u00F3 osztal\u00E9k / brutt\u00F3 b\u00E9r", al.map(a => fm(a.gross))) + row("TAO az osztal\u00E9khoz sz\u00FCks\u00E9ges nyeres\u00E9gen", al.map(a => fm(a.tao))) + row("Munk\u00E1ltat\u00F3i szocho", al.map(a => fm(a.szo))) +
            row("Vev\u0151kijel\u00F6l\u00E9s: mag\u00E1noldali finansz\u00EDroz\u00E1s \u00E9s juttat\u00E1si ad\u00F3", al.map(a => fm(a.priv))) + row("Sz\u00FCks\u00E9ges ad\u00F3z\u00E1s el\u0151tti forr\u00E1s", al.map(a => fm(a.total)), "fcce-tot") +
            row("K\u00FCl\u00F6nbs\u00E9g az osztal\u00E9kos mag\u00E1nmegold\u00E1shoz k\u00E9pest", al.map(a => fm(al[0].total - a.total))) + row("K\u00FCl\u00F6nbs\u00E9g a munkab\u00E9res mag\u00E1nmegold\u00E1shoz k\u00E9pest", al.map(a => fm(al[1].total - a.total))) + "</tbody></table></div>";
        const mx = Math.max.apply(null, al.map(a => a.total));
        dd1 += "<div class=\"fcce-panel\">" + al.map(a => "<div class=\"fcce-barrow\"><span>" + a.name + "</span><div><div class=\"fcce-bar\" style=\"width:" + (mx > 0 ? a.total / mx * 100 : 0) + "%\"></div></div><span>" + mf(a.total) + "</span></div>").join("") + "</div>";
        dd1 += "<p class=\"fcce-hint\">Azonos haszn\u00E1lati id\u0151 \u00E9s azonos v\u00E9gs\u0151 vagyoni helyzet. A mag\u00E1noldali t\u00E9teleket osztal\u00E9k-, illetve b\u00E9rbrutt\u00F3s\u00EDt\u00E1ssal sz\u00E1molja.</p>";
        const sens = E.sensitivity(p);
        let dd2 = "<p class=\"fcce-hint\">A piaci \u00E9rt\u00E9k v\u00E1ltozatlan. A sorok a ny\u00EDlt v\u00E9g\u0171 l\u00EDzing k\u00E9t v\u00E1ltozat\u00E1t mutatj\u00E1k: visszaad\u00E1s elsz\u00E1mol\u00E1ssal, \u00E9s vev\u0151kijel\u00F6l\u00E9s.</p><div class=\"fcce-panel fcce-scroll\"><table><thead><tr><th>Maradv\u00E1ny\u00E9rt\u00E9k (a v\u00E9tel\u00E1r %-a)</th><th>\u00D6sszeg</th><th>Levonhat\u00F3 l\u00EDzing\u00E1fa</th><th>Visszaad\u00E1s: forr\u00E1s</th><th>Vev\u0151kijel\u00F6l\u00E9s: forr\u00E1s</th><th>Juttat\u00E1s (piaci \u00E9rt\u00E9k \u2212 maradv\u00E1ny)</th><th>Juttat\u00E1si ad\u00F3</th></tr></thead><tbody>";
        sens.forEach(s => { dd2 += row(s.pct + "%", [mf(s.res), mf(s.vatL), mf(s.totE), mf(s.totG), mf(s.benefit), mf(s.benTax)], s.current ? "fcce-sel" : ""); });
        dd2 += "</tbody></table></div><ul class=\"fcce-n\"><li>Visszaad\u00E1sn\u00E1l az elsz\u00E1mol\u00E1s miatt a maradv\u00E1ny\u00E9rt\u00E9k csak az \u00E1falevon\u00E1s alapj\u00E1t mozgatja. Minden 1 Ft maradv\u00E1ny\u00E9rt\u00E9k-cs\u00F6kken\u00E9s t\u00F6bb levonhat\u00F3 \u00E1f\u00E1t ad. Ez az \u00F6szt\u00F6nz\u0151 \u00E1ll a kis maradv\u00E1ny\u00E9rt\u00E9k m\u00F6g\u00F6tt.</li>" + "<li>Vev\u0151kijel\u00F6l\u00E9sn\u00E9l a piaci \u00E9rt\u00E9k \u00E9s a maradv\u00E1ny\u00E9rt\u00E9k k\u00FCl\u00F6nbs\u00E9ge mag\u00E1nszem\u00E9lyi vagyoni el\u0151ny. A kalkul\u00E1tor ezt a v\u00E1lasztott jogviszony szerint ad\u00F3ztatja.</li>" + "<li>A l\u00EDzingd\u00EDjb\u00F3l levont \u00E1fa kock\u00E1zatos, ha az \u00FCgylet term\u00E9k\u00E9rt\u00E9kes\u00EDt\u00E9snek min\u0151s\u00FCl (EUB C-164/16). A t\u00E1bl\u00E1zat ezt a korrekci\u00F3t nem tartalmazza.</li></ul>";
        const wf = { rate: (+S.w.rate || 0) / 100, decl: +S.w.decl === 1, share: (+S.w.share || 0) / 100 }, W = E.wageBlock(p, m, wf);
        let dd3 = "<div class=\"fcce-panel\"><div class=\"fcce-grid\">" + num("w-rate", S.w.rate, "Juttat\u00E1si alap havonta a v\u00E9tel\u00E1r %-\u00E1ban") + sel("w-decl", S.w.decl, "Az alap cs\u00F6kken\u00E9se", [[0, "Nincs"], [1, "\u00C9vente 12,5% (szlov\u00E1k minta)"]]) + num("w-share", S.w.share, "Mag\u00E1nhaszn\u00E1lati ar\u00E1ny (%)", null, "Az uni\u00F3s vizsg\u00E1lat 32\u201353% k\u00F6z\u00F6tti becs\u00FClt mag\u00E1nar\u00E1nyt eml\u00EDt.") + "</div></div>";
        dd3 += "<h3>Ha Magyarorsz\u00E1gon n\u00E9met t\u00EDpus\u00FA juttat\u00E1sad\u00F3z\u00E1s lenne</h3><div class=\"fcce-cards\">" + "<div class=\"fcce-card\"><div class=\"fcce-k\">Havi juttat\u00E1si alap (1. \u00E9v)</div><div class=\"fcce-v\">" + ft(W.first) + "</div></div>" + "<div class=\"fcce-card\"><div class=\"fcce-k\">Teljes k\u00F6zteher a juttat\u00E1sra</div><div class=\"fcce-v\">" + pc(W.burden) + "</div></div>" + "<div class=\"fcce-card\"><div class=\"fcce-k\">Havi teher az 1. \u00E9vben</div><div class=\"fcce-v\">" + ft(W.first * W.burden) + "</div></div>" + "<div class=\"fcce-card\"><div class=\"fcce-k\">Havi c\u00E9gaut\u00F3ad\u00F3 (1. \u00E9v)</div><div class=\"fcce-v\">" + ft(E.catYear(P, 0) / 12) + "</div></div>" + "<div class=\"fcce-card\"><div class=\"fcce-k\">Teher a futamid\u0151 alatt</div><div class=\"fcce-v\">" + ft(W.tax) + "</div></div>" + "<div class=\"fcce-card fcce-hl\"><div class=\"fcce-k\">C\u00E9gaut\u00F3ad\u00F3 a futamid\u0151 alatt</div><div class=\"fcce-v\">" + ft(W.cat) + "</div></div></div>";
        dd3 += "<p class=\"fcce-hint\">A teher a b\u00E9rk\u00E9nt ad\u00F3z\u00F3 juttat\u00E1s szja-j\u00E1val, j\u00E1rul\u00E9k\u00E1val \u00E9s szoch\u00F3j\u00E1val sz\u00E1mol, az aut\u00F3 \u00E9rt\u00E9k\u00E9nek fix sz\u00E1zal\u00E9k\u00E1n. A n\u00E9met rendszer val\u00F3j\u00E1ban a haszn\u00E1l\u00F3 egy\u00E9ni j\u00F6vedelemad\u00F3-kulcs\u00E1n ad\u00F3ztat, ez\u00E9rt ez fels\u0151 becsl\u00E9s.</p>";
        dd3 += "<h3>Juttat\u00E1s \u00E9s munkab\u00E9r: mennyibe ker\u00FCl ugyanaz az \u00E9rt\u00E9k a munk\u00E1ltat\u00F3nak?</h3><div class=\"fcce-cards\">" + "<div class=\"fcce-card\"><div class=\"fcce-k\">\u00C9ves gazdas\u00E1gi k\u00F6lts\u00E9g (brutt\u00F3)</div><div class=\"fcce-v\">" + ft(W.cost) + "</div></div>" + "<div class=\"fcce-card\"><div class=\"fcce-k\">Mag\u00E1nhaszn\u00E1lat \u00E9rt\u00E9ke \u00E9vente</div><div class=\"fcce-v\">" + ft(W.V) + "</div></div>" + "<div class=\"fcce-card\"><div class=\"fcce-k\">Ekvivalens brutt\u00F3 munkab\u00E9r havonta</div><div class=\"fcce-v\">" + ft(W.W / 12) + "</div></div>" + "<div class=\"fcce-card\"><div class=\"fcce-k\">Munk\u00E1ltat\u00F3i k\u00F6lts\u00E9g: b\u00E9r</div><div class=\"fcce-v\">" + ft(W.erW) + "/\u00E9v</div></div>" + "<div class=\"fcce-card\"><div class=\"fcce-k\">Munk\u00E1ltat\u00F3i k\u00F6lts\u00E9g: c\u00E9gaut\u00F3-juttat\u00E1s</div><div class=\"fcce-v\">" + ft(W.erB) + "/\u00E9v</div></div>" + "<div class=\"fcce-card fcce-hl\"><div class=\"fcce-k\">\u00C9ves k\u00FCl\u00F6nbs\u00E9g</div><div class=\"fcce-v " + sgn(W.erB - W.erW) + "\">" + ft(W.erW - W.erB) + "</div></div></div>" + "<ul class=\"fcce-n\"><li>A juttat\u00E1s k\u00F6lts\u00E9ge a mag\u00E1nhaszn\u00E1latra jut\u00F3 r\u00E9sz plusz a teljes \u00E9ves c\u00E9gaut\u00F3ad\u00F3, mert az ad\u00F3 a haszn\u00E1lat ar\u00E1ny\u00E1t\u00F3l f\u00FCggetlen\u00FCl fizetend\u0151.</li><li>A b\u00E9r k\u00F6lts\u00E9ge az a brutt\u00F3 b\u00E9r, amelynek nett\u00F3ja egyenl\u0151 a mag\u00E1nhaszn\u00E1lat \u00E9rt\u00E9k\u00E9vel, plusz szocho.</li><li>Az \u00E1falevon\u00E1st \u00E9s a TAO-hat\u00E1st a k\u00E9t \u00E1gon azonosnak tekinti, ez\u00E9rt nem szerepel.</li></ul>";
        const c = { fx: +S.c.fx || 400, czk: +S.c.czk || 24.3, biz: (+S.c.biz || 0) / 100, atr: +S.c.atr, czr: +S.c.czr, ukr: (+S.c.ukr || 0) / 100, bur: (+S.c.bur || 0) / 100, fossil: S.c.fossil === "1" }, C = E.countries(p, m, c);
        let dd4 = "<div class=\"fcce-panel\"><div class=\"fcce-grid\">" + num("c-fx", S.c.fx, "EUR/HUF") + num("c-czk", S.c.czk, "CZK/EUR") + num("c-biz", S.c.biz, "Igazolt \u00FCzleti ar\u00E1ny (%)") +
            sel("c-atr", S.c.atr, "Osztr\u00E1k juttat\u00E1si kulcs", [["0.02", "2%, plafon 960 EUR"], ["0.015", "1,5%, plafon 720 EUR"]]) + sel("c-czr", S.c.czr, "Cseh juttat\u00E1si kulcs", [["0.01", "1%"], ["0.005", "0,5%"], ["0.0025", "0,25%"]]) +
            num("c-ukr", S.c.ukr, "Brit juttat\u00E1si % (a lista\u00E1r %-a \u00E9vente)") + num("c-bur", S.c.bur, "Felt\u00E9telezett teher a juttat\u00E1si alapra (%)", null, "Szeml\u00E9ltet\u0151 egys\u00E9ges kulcs, nem orsz\u00E1gspecifikus ad\u00F3kulcs.") + sel("c-fossil", S.c.fossil, "\u00DAj fosszilis aut\u00F3 (Belgium)", [["1", "Igen"], ["0", "Nem"]]) + "</div></div>";
        dd4 += "<h3>1. Mag\u00E1nhaszn\u00E1lat: juttat\u00E1si ad\u00F3alap a futamid\u0151 alatt</h3><div class=\"fcce-panel fcce-scroll\"><table><thead><tr><th>Orsz\u00E1g</th><th>Alap \u00F6sszesen</th><th>Teher a felt\u00E9telezett kulcson</th><th>Megjegyz\u00E9s</th></tr></thead><tbody>";
        C.forEach(x => { dd4 += row(x.n, [x.ben == null ? "nem sz\u00E1molt" : mf(x.ben), x.burden == null ? "\u2013" : (x.hu ? mf(x.burden) + " (c\u00E9gaut\u00F3ad\u00F3)" : mf(x.burden)), "<span class=\"fcce-left\">" + x.nt + "</span>"], x.hu ? "fcce-sel" : ""); });
        dd4 += "</tbody></table></div><p class=\"fcce-hint\">A teher oszlop nem hasonl\u00EDthat\u00F3 k\u00F6zvetlen\u00FCl a magyar c\u00E9gaut\u00F3ad\u00F3hoz: m\u00E1s orsz\u00E1gban a c\u00E9g a teljes k\u00F6lts\u00E9get elsz\u00E1molhatja, magyar oldalon a mag\u00E1nhaszn\u00E1lat ad\u00F3mentes. Egyetlen oszlop nem ad\u00F3terhel\u00E9si rangsor.</p>";
        dd4 += "<h3>2. \u00C1falevon\u00E1s a mintaaut\u00F3n</h3><div class=\"fcce-panel fcce-scroll\"><table><thead><tr><th>Orsz\u00E1g</th><th>\u00C1fakulcs</th><th>V\u00E1s\u00E1rl\u00E1s</th><th>L\u00EDzing, t\u0151ker\u00E9sz</th><th>\u00DCzemanyag</th></tr></thead><tbody>";
        C.forEach(x => { dd4 += row(x.n, [pc(x.r), mf(x.vatBuy), mf(x.vatLease), mf(x.vatFuel)], x.hu ? "fcce-sel" : ""); });
        dd4 += "</tbody></table></div><p class=\"fcce-hint\">A forintos mintaaut\u00F3t minden orsz\u00E1gban azonos \u00E1ron, az adott orsz\u00E1g \u00E1fakulcs\u00E1val sz\u00E1molja.</p>";
        dd4 += "<h3>3. Nyeres\u00E9gad\u00F3: elismert k\u00F6lts\u00E9g \u00E9s ad\u00F3megtakar\u00EDt\u00E1s</h3><div class=\"fcce-panel fcce-scroll\"><table><thead><tr><th>Orsz\u00E1g</th><th>Elismer\u00E9si ar\u00E1ny az \u00E9rt\u00E9kf\u00FCgg\u0151 k\u00F6lts\u00E9gekre</th><th>Elismert k\u00F6lts\u00E9g</th><th>Nyeres\u00E9gad\u00F3-kulcs</th><th>Ad\u00F3megtakar\u00EDt\u00E1s</th></tr></thead><tbody>";
        C.forEach(x => { dd4 += row(x.n, [pc(x.cap), mf(x.rec), pc(x.taoR), mf(x.shield)], x.hu ? "fcce-sel" : ""); });
        dd4 += "</tbody></table></div><p class=\"fcce-hint\">\u00C9rt\u00E9kf\u00FCgg\u0151 k\u00F6lts\u00E9g: \u00E9rt\u00E9kcs\u00F6kken\u00E9s, biztos\u00EDt\u00E1s \u00E9s mag\u00E1nfinansz\u00EDroz\u00E1si kamat. Az \u00FCzemanyag \u00E9s a szerviz teljes eg\u00E9sz\u00E9ben elismert. A nyeres\u00E9gad\u00F3-kulcsok t\u00E1j\u00E9koztat\u00F3 \u00E9rt\u00E9kek, k\u00F6zz\u00E9t\u00E9tel el\u0151tt ellen\u0151rizend\u0151k. A francia CO\u2082-f\u00FCgg\u0151 plafont \u00E9s az osztr\u00E1k nyolc\u00E9ves le\u00EDr\u00E1st a sz\u00E1m\u00EDt\u00E1s nem r\u00E9szletezi.</p>";
        const bd = E.budget(p, S.b);
        let dd5 = "<div class=\"fcce-panel\"><div class=\"fcce-grid\">" + num("b-cars", S.b.cars, "Aut\u00F3k sz\u00E1ma") + num("b-per", S.b.per, "\u00C9ves ad\u00F3k\u00FCl\u00F6nbs\u00E9g aut\u00F3nk\u00E9nt (Ft)") + num("b-wk", S.b.wk, "\u00C9rintett munkav\u00E1llal\u00F3k sz\u00E1ma") + num("b-raise", S.b.raise, "Tervezett havi brutt\u00F3 b\u00E9remel\u00E9s fejenk\u00E9nt (Ft)") + "</div></div>";
        dd5 += "<div class=\"fcce-cards\"><div class=\"fcce-card\"><div class=\"fcce-k\">Becs\u00FClt \u00E9ves bev\u00E9tel</div><div class=\"fcce-v\">" + sp(NF2.format(bd.est / 1e9)) + " Mrd Ft</div></div>" + "<div class=\"fcce-card\"><div class=\"fcce-k\">Havi munk\u00E1ltat\u00F3i forr\u00E1s fejenk\u00E9nt</div><div class=\"fcce-v\">" + ft(bd.perHead) + "</div></div>" + "<div class=\"fcce-card\"><div class=\"fcce-k\">Ebb\u0151l havi brutt\u00F3 b\u00E9remel\u00E9s (szocho ut\u00E1n)</div><div class=\"fcce-v\">" + ft(bd.gross) + "</div></div>" + "<div class=\"fcce-card\"><div class=\"fcce-k\">A tervezett emel\u00E9s \u00E9ves forr\u00E1sig\u00E9nye</div><div class=\"fcce-v\">" + sp(NF2.format(bd.need / 1e9)) + " Mrd Ft</div></div>" + "<div class=\"fcce-card fcce-hl\"><div class=\"fcce-k\">A becsl\u00E9s ennyit fedez a forr\u00E1sig\u00E9nyb\u0151l</div><div class=\"fcce-v\">" + pc(bd.cover) + "</div></div></div>";
        dd5 += "<p class=\"fcce-hint\">A bev\u00E9tel nem automatikusan c\u00E9lhoz k\u00F6t\u00F6tt. A sz\u00E1m\u00EDt\u00E1s technikai illusztr\u00E1ci\u00F3, nem b\u00E9rstatisztika.</p>";
        dd5 += "<h3>\u00C9rz\u00E9kenys\u00E9g: \u00E9ves ad\u00F3k\u00FCl\u00F6nbs\u00E9g (Mrd Ft)</h3><div class=\"fcce-panel fcce-scroll\"><table><thead><tr><th>Aut\u00F3k sz\u00E1ma</th><th>0,5 mFt/aut\u00F3</th><th>1 mFt/aut\u00F3</th><th>1,5 mFt/aut\u00F3</th><th>2 mFt/aut\u00F3</th></tr></thead><tbody>";
        [710, 4479, 10000, 20000, 30000, 40000].forEach(n => { dd5 += row(sp(NF.format(n)), [.5, 1, 1.5, 2].map(v => sp(NF2.format(n * v * 1e6 / 1e9))), n === +S.b.cars ? "fcce-sel" : ""); });
        dd5 += "</tbody></table></div><p class=\"fcce-hint\">Statikus szorz\u00E1s. A szerepl\u0151k viselked\u00E9si v\u00E1ltoz\u00E1s\u00E1t, a flottacs\u00F6kken\u00E9st \u00E9s m\u00E1s ad\u00F3nemek hat\u00E1s\u00E1t nem modellezi.</p>";
        dd5 += "<h3>2027-es int\u00E9zked\u00E9sek k\u00F6lts\u00E9gvet\u00E9si hat\u00E1sa (\u00C1SZ)</h3><div class=\"fcce-panel fcce-scroll\"><table><thead><tr><th>Int\u00E9zked\u00E9s</th><th>Mrd Ft</th></tr></thead><tbody>" +
            row("120 kW feletti teljes\u00EDtm\u00E9nys\u00E1vok", ["19,7"]) + row("Kor\u00E1bbi plug-in \u00E9s hat\u00F3t\u00E1vn\u00F6velt hibridek mentess\u00E9g\u00E9nek megsz\u0171n\u00E9se", ["6,6"]) + row("G\u00E9pj\u00E1rm\u0171ad\u00F3-besz\u00E1m\u00EDt\u00E1s korl\u00E1toz\u00E1sa", ["6,4"]) + row("Valoriz\u00E1ci\u00F3", ["0,6"]) + row("Sz\u00E1mszer\u0171s\u00EDtett int\u00E9zked\u00E9sek \u00F6sszesen", ["33,3"], "fcce-tot") + "</tbody></table></div>" + "<p class=\"fcce-hint\">A 2027. \u00E9vi c\u00E9gaut\u00F3ad\u00F3-el\u0151ir\u00E1nyzat 135,6 Mrd Ft, a 2026. \u00E9vi m\u00F3dos\u00EDtott el\u0151ir\u00E1nyzat 98,5 Mrd Ft. A 120 kW feletti emel\u00E9s 76 ezer aut\u00F3ra vonatkozik: ez \u00E1tlagosan kb. " + sp(NF.format(19.7e9 / 76000)) + " Ft aut\u00F3nk\u00E9nt. Az el\u0151ir\u00E1nyzat terv, nem t\u00E9nyadat.</p>";
        const dd6 = "<ul class=\"fcce-n\"><li>C\u00E9gaut\u00F3ad\u00F3 2027: 2026. \u00E9vi LXXX. t\u00F6rv\u00E9ny 3. mell\u00E9klete. A g\u00E9pj\u00E1rm\u0171ad\u00F3 besz\u00E1m\u00EDt\u00E1sa 2027-t\u0151l csak egy v\u00E1lasztott aut\u00F3ra j\u00E1r.</li>" + "<li>\u00C1fa: \u00C1fa tv. 124. \u00A7 (4) \u00E9s 125/A. \u00A7. Az 50%-os szab\u00E1ly uni\u00F3s enged\u00E9lye 2027. december 31-ig \u00E9rv\u00E9nyes (2024/3205/EU).</li>" + "<li>K\u00F6lts\u00E9gvet\u00E9si sz\u00E1mok: \u00C1SZ v\u00E9lem\u00E9ny a 2027. \u00E9vi k\u00F6lts\u00E9gvet\u00E9sr\u0151l. A nemzetk\u00F6zi szab\u00E1lyokat k\u00F6zz\u00E9t\u00E9tel el\u0151tt egyenk\u00E9nt ellen\u0151rizni kell.</li>" + "<li>Nem szerepel: id\u0151\u00E9rt\u00E9k, KIVA, KKV-kamatkedvezm\u00E9ny, beruh\u00E1z\u00E1si ad\u00F3alap-kedvezm\u00E9ny, \u00E9ves ad\u00F3alap-korl\u00E1tok, mag\u00E1naut\u00F3 \u00FCzleti k\u00F6lts\u00E9gt\u00E9r\u00EDt\u00E9se, a szocho osztal\u00E9kra vonatkoz\u00F3 fels\u0151 hat\u00E1ra.</li></ul>";
        const ae = document.activeElement, fid = ae && ae.id, fpos = (ae && ae.selectionStart != null && ae.type !== "number") ? ae.selectionStart : null;
        $("#fcce-dd").innerHTML = dd("l", "Levezet\u00E9s: hat alternat\u00EDva r\u00E9szletesen", dd1) + dd("m", "Maradv\u00E1ny\u00E9rt\u00E9k hat\u00E1sa", dd2) + dd("b", "Juttat\u00E1s \u00E9s b\u00E9rhat\u00E1s", dd3) + dd("o", "M\u00E1s orsz\u00E1gok", dd4) + dd("k", "K\u00F6lts\u00E9gvet\u00E9si becsl\u00E9s (G7-cikk)", dd5) + dd("f", "Forr\u00E1sok \u00E9s korl\u00E1tok", dd6);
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

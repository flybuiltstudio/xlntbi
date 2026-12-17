/** Generated bilingual calculator; regenerate with scripts/build-net-salary.ts. */
export default function mount(host){
const CALC_LANG="en",DECIMAL_SEP=CALC_LANG==='en'?'.':',';
const cleanup=[];
const timeouts=new Set(),intervals=new Set(),frames=new Set(),observers=new Set();
const byId=(id)=>host.querySelector('#'+id);
const listen=(target,type,fn,options)=>{target.addEventListener(type,fn,options);cleanup.push(()=>target.removeEventListener(type,fn,options));};
const trackTimeout=(fn,delay,...args)=>{const id=window.setTimeout((...inner)=>{timeouts.delete(id);fn(...inner)},delay,...args);timeouts.add(id);return id;};
const trackInterval=(fn,delay,...args)=>{const id=window.setInterval(fn,delay,...args);intervals.add(id);return id;};
const trackFrame=(fn)=>{const id=window.requestAnimationFrame((time)=>{frames.delete(id);fn(time)});frames.add(id);return id;};
const trackMutationObserver=(fn)=>{const observer=new MutationObserver(fn);observers.add(observer);return observer;};
const trackResizeObserver=(fn)=>{const observer=new ResizeObserver(fn);observers.add(observer);return observer;};
const trackIntersectionObserver=(fn,options)=>{const observer=new IntersectionObserver(fn,options);observers.add(observer);return observer;};
const dispose=()=>{cleanup.splice(0).forEach(fn=>fn());timeouts.forEach(id=>clearTimeout(id));intervals.forEach(id=>clearInterval(id));frames.forEach(id=>cancelAnimationFrame(id));observers.forEach(observer=>observer.disconnect());timeouts.clear();intervals.clear();frames.clear();observers.clear();};

var P = {
    y26: { mw: 322800, gm: 373200, avg: 715765, pers: 16140, first: 5000, mwd: 14850, gmd: 17160, mwh: 1856, gmh: 2145 },
    y27: { mw: 347000, gm: 396000, avg: 745500, pers: 17400, first: 5000, mwd: 15960, gmd: 18210, mwh: 1995, gmh: 2276 },
    tb: 0.185, szja: 0.15, momCap: 1000000
};
function famBase(n, year) { if (n <= 0)
    return 0; if (year === 2026)
    return Math.round(0.15 * (n == 1 ? 133340 : n == 2 ? 2 * 266660 : n * 440000)); return n == 1 ? 20000 : n == 2 ? 80000 : n * 66000; }
function famDis(year) { return year === 2026 ? Math.round(0.15 * 133340) : 20000; }
function crFn(g, y) { if (y !== 2027)
    return 0; var M = P.y27.mw; return g <= M ? 0.06 * g : Math.max(0, 0.06 * (2 * M - g)); }
function calc(o, g, year) {
    var y = year === 2027 ? P.y27 : P.y26, st = [];
    var T0 = P.szja * g, cr = 0;
    if (year === 2027 && !o.nonwage && o.claim !== false)
        cr = crFn(g, 2027);
    var T = Math.max(0, T0 - cr);
    var r = { g: g, t0: T0, cr: cr, mom: 0, u25: 0, pers: 0, first: 0, fam: 0, famRem: 0 };
    if (o.mom) {
        var cap = P.szja * (year === 2027 ? Math.min(g, P.momCap) : g);
        r.mom = Math.min(T, cap);
        T -= r.mom;
    }
    if (o.u25) {
        r.u25 = Math.min(T, P.szja * y.avg);
        T -= r.u25;
    }
    if (o.pers) {
        r.pers = Math.min(T, y.pers);
        T -= r.pers;
    }
    if (o.first) {
        r.first = Math.min(T, y.first);
        T -= r.first;
    }
    var D = o.famD != null ? o.famD : famBase(o.kids || 0, year) + famDis(year) * (o.kidsDis || 0);
    r.famD = D;
    r.fam = Math.min(T, D);
    T -= r.fam;
    r.famRem = D - r.fam;
    r.szja = T;
    var tbFull = o.nyug ? 0 : P.tb * g;
    r.tbFull = tbFull;
    r.tbRel = o.nyug ? 0 : Math.min(tbFull, r.famRem);
    r.tb = tbFull - r.tbRel;
    r.net = g - r.szja - r.tb;
    return r;
}
function famTotal(o, year) { return famBase(o.kids || 0, year) + famDis(year) * (o.kidsDis || 0); }
function household(oA, gA, oB, gB, year, shareA) {
    var D = famTotal(oA, year);
    function at(a) { var A = calc(Object.assign({}, oA, { famD: a }), gA, year), B = gB > 0 ? calc(Object.assign({}, oB, { kids: 0, kidsDis: 0, famD: D - a }), gB, year) : { net: 0, fam: 0, tbRel: 0, famRem: D - a }; return { a: a, A: A, B: B, net: A.net + B.net }; }
    var all = at(D), best = all, lost = function (x) { return x.A.famRem - x.A.tbRel + (gB > 0 ? x.B.famRem - x.B.tbRel : x.B.famRem); };
    if (D > 0 && gB > 0) {
        best = at(0);
        for (var a = 1000; a <= D; a = a + 1000 > D && a < D ? D : a + 1000) {
            var x = at(a);
            if (x.net > best.net - 0.5)
                best = x;
        }
    }
    var cur = shareA == null ? all : at(Math.max(0, Math.min(D, Math.round(shareA))));
    return { D: D, all: all, best: best, cur: cur, lostAll: lost(all), lostBest: lost(best), gain: best.net - all.net };
}
function calcOther(o, g, year, rent, gyed) {
    var y = year === 2027 ? P.y27 : P.y26, rI = 0.9 * (rent || 0), gy = gyed || 0, TW = P.szja * g, TR = P.szja * rI, r = { g: g, rent: rent || 0, rI: rI, gyed: gy, TR: TR, cr: 0, mom: 0, u25: 0, pers: 0, first: 0, fam: 0 };
    var PW = TW, PT;
    if (year === 2027 && !o.nonwage && o.claim !== false) {
        r.cr = Math.min(PW, crFn(g, 2027));
        PW -= r.cr;
    }
    PT = year === 2027 ? PW : PW + TR;
    function take(v, wageOnly) { var a = Math.min(v, wageOnly ? PW : PT, PT); PW = Math.max(0, PW - a); PT -= a; return a; }
    if (o.mom)
        r.mom = take(P.szja * (year === 2027 ? Math.min(g, P.momCap) : g), true);
    if (o.u25)
        r.u25 = take(P.szja * y.avg, true);
    if (o.pers)
        r.pers = take(y.pers, false);
    if (o.first)
        r.first = take(y.first, false);
    var D = famBase(o.kids || 0, year) + famDis(year) * (o.kidsDis || 0);
    r.famD = D;
    r.fam = take(D, false);
    var rem = D - r.fam;
    r.szja = year === 2027 ? PW + TR : PT;
    var tbW = o.nyug ? 0 : P.tb * g, relW = Math.min(tbW, rem);
    rem -= relW;
    var jG = 0.10 * gy, relG = Math.min(jG, rem);
    rem -= relG;
    r.tbW = tbW - relW;
    r.jG = jG - relG;
    r.relW = relW;
    r.relG = relG;
    r.lost = rem;
    r.net = g + (rent || 0) + gy - r.szja - r.tbW - r.jG;
    return r;
}
function cleanX(X) {
    X = X || {};
    var r = {}, k, F = ["rent", "gyed", "csed", "borr", "fsz", "uzm", "berl", "akm", "akr", "nd", "kd", "eur", "jut", "efm", "efmw", "eft", "eftw", "efa", "efaw", "efs", "efsw", "efsk"];
    for (var i = 0; i < F.length; i++) {
        k = F[i];
        var v = +X[k];
        r[k] = isFinite(v) && v > 0 ? v : 0;
    }
    if (!(+X.akr >= 0))
        r.akr = 30;
    r.nd = Math.min(31, Math.round(r.nd));
    r.kd = Math.min(31, Math.round(r.kd));
    if (r.nd + r.kd > 31)
        r.nd = 31 - r.kd;
    ["efm", "eft", "efa", "efs"].forEach(function (k) { r[k] = Math.min(31, Math.round(r[k])); });
    r.efsk = r.efsk ? 1 : 0;
    return r;
}
var EFO_T = { m: { n: "Seasonal agricultural work", r: 0.0075 }, t: { n: "Tourism seasonal work", r: 0.0075 }, a: { n: "Casual work", r: 0.015 }, s: { n: "Film extra", r: 0.03 } };
function r100(x) { return Math.round(x / 100) * 100; }
function efoBands(year, skilled) {
    var y = year === 2027 ? P.y27 : P.y26, d = skilled ? y.gmd : y.mwd, h = skilled ? y.gmh : y.mwh, lo = skilled ? 0.87 : 0.85;
    return { minD: Math.ceil(d * lo), minH: Math.ceil(h * lo / 5) * 5, keretD: Math.floor(d * 1.3), recH: Math.floor(h * 1.3 / 5) * 5, recD: Math.floor(h * 1.3 / 5) * 5 * 8, tao: 2 * y.mwd, taoH: Math.floor(2 * y.mwd / 8),
        kozt: { m: r100(y.mw * 0.0075), t: r100(y.mw * 0.0075), a: r100(y.mw * 0.015), s: r100(y.mw * 0.03), m2: r100(y.mw * 0.01125) }, sCap: r100(y.mw * 0.12) };
}
function calcEFO(year, X) {
    var B = efoBands(year, !!X.efsk), inc = 0, keret = 0, kozt = 0, nemEl = 0, sInc = 0, warn = [], rows = [];
    ["m", "t", "a", "s"].forEach(function (k) {
        var d = X["ef" + k] || 0, w = X["ef" + k + "w"] || 0;
        if (!d || !w)
            return;
        var i = d * w, kt = B.kozt[k] * d;
        if (k === "s") {
            sInc += i;
            if (w > B.sCap)
                warn.push("s_cap");
        }
        else
            keret += d * B.keretD;
        inc += i;
        kozt += kt;
        nemEl += d * Math.max(0, w - B.tao);
        if (w < B.minD)
            warn.push(k + "_min");
        if (k === "a" && d > 15)
            warn.push("a_15");
        rows.push({ k: k, n: EFO_T[k].n, d: d, w: w, inc: i, kozt: kt, band: w < B.minD ? 0 : (k === "s" ? 1 : w <= B.keretD ? 1 : w <= B.tao ? 2 : 3) });
    });
    var taxable = Math.max(0, inc - sInc - keret), szja = P.szja * taxable;
    return { B: B, rows: rows, inc: inc, keret: keret, taxable: taxable, szja: szja, net: inc - szja, kozt: kozt, nemEl: nemEl, warn: warn };
}
function calcX(o, g, year, X0) {
    var X = cleanX(X0), uzmEx = Math.min(X.uzm, 100000), uzmTax = X.uzm - uzmEx, autoEx = X.akm * Math.min(X.akr, 30), autoTax = X.akm * Math.max(0, X.akr - 30);
    var tax = X.jut + uzmTax + autoTax, r = calcOther(o, g + tax, year, X.rent, X.gyed), b = tax ? calcOther(o, g, year, X.rent, X.gyed) : r;
    var ndEx = X.nd * 9000, kdEx = X.kd * 85 * X.eur, fszJ = 0.185 * X.fsz, fszRel = 0, ex = X.borr + X.fsz + uzmEx + X.berl + autoEx + ndEx + kdEx + X.csed;
    var EF = calcEFO(year, X);
    return { ef: EF, g: g, gW: g + tax, tax: tax, jut: X.jut, uzmEx: uzmEx, uzmTax: uzmTax, autoEx: autoEx, autoTax: autoTax, ndEx: ndEx, kdEx: kdEx, fszJ: fszJ, fszRel: fszRel, ex: ex,
        rI: r.rI, TR: r.TR, cr: r.cr, crB: b.cr, szja: r.szja, tbW: r.tbW, jG: r.jG, relW: r.relW, relG: r.relG, fam: r.fam, pers: r.pers, first: r.first, lost: r.lost,
        netB: b.net, taxNet: r.net - b.net, net: r.net + ex - fszJ + fszRel + EF.net };
}
function grossFromNet(o, n, year) { var lo = 0, hi = 4000000; for (var i = 0; i < 50; i++) {
    var m = (lo + hi) / 2;
    if (calc(o, m, year).net < n)
        lo = m;
    else
        hi = m;
} return Math.round((lo + hi) / 2); }
function annual(o, arr, year, eligM) {
    var y = year === 2027 ? P.y27 : P.y26, W = 0, m = 0, E = eligM || 12;
    arr.forEach(function (g) { W += g; if (g > 0)
        m++; });
    var cr = 0;
    if (year === 2027 && !o.nonwage && o.claim !== false) {
        var L = m * y.mw;
        cr = W <= L ? 0.06 * W : Math.max(0, 0.06 * L - 0.06 * (W - L));
        cr = Math.min(cr, 0.06 * L);
    }
    var T = Math.max(0, P.szja * W - cr), r = { W: W, m: m, t0: P.szja * W, cr: cr, mom: 0, u25: 0, pers: 0, first: 0, fam: 0 };
    if (o.mom) {
        r.mom = Math.min(T, P.szja * (year === 2027 ? Math.min(W, E * P.momCap) : W));
        T -= r.mom;
    }
    if (o.u25) {
        r.u25 = Math.min(T, E * P.szja * y.avg);
        T -= r.u25;
    }
    if (o.pers) {
        r.pers = Math.min(T, E * y.pers);
        T -= r.pers;
    }
    if (o.first) {
        r.first = Math.min(T, E * y.first);
        T -= r.first;
    }
    var D = (famBase(o.kids || 0, year) + famDis(year) * (o.kidsDis || 0)) * E;
    r.famD = D;
    r.fam = Math.min(T, D);
    T -= r.fam;
    r.famRem = D - r.fam;
    r.szja = T;
    return r;
}
function monthlySum(o, arr, year, discOnFirstOnly) { var s = 0; arr.forEach(function (g) { if (g > 0)
    s += calc(o, g, year).szja; }); return s; }
function lateRefund(o, g) {
    var a = calc(o, g, 2027), o0 = {}, k;
    for (k in o)
        o0[k] = o[k];
    o0.claim = false;
    var b = calc(o0, g, 2027), arr = [];
    for (var i = 0; i < 12; i++)
        arr.push(g);
    var A = annual(o, arr, 2027);
    var sz = Math.max(0, 12 * b.szja - A.szja), jk = Math.max(0, Math.min(12 * a.tbFull, A.famRem) - 12 * b.tbRel);
    return { szja: sz, jk: jk, total: sz + jk, cr: A.cr, mNet: b.net, fullNet: a.net };
}
function netCurve(o, gs, year) { return gs.map(function (g) { return calc(o, g, year).net; }); }
function gfnMany(o, ns, year) { return ns.map(function (n) { return grossFromNet(o, n, year); }); }
function chartData(o26, o27, g26, g27, N, M2) {
    var a = calc(o26, g26, 2026), b = calc(o27, g27, 2027), nLo = 0.9 * Math.min(a.net, b.net), nHi = 1.1 * Math.max(a.net, b.net);
    var gLo = Math.max(0, grossFromNet(o26, nLo, 2026)), gHi = grossFromNet(o26, nHi, 2026);
    if (gHi - gLo < 10000)
        gHi = gLo + 10000;
    var xs = [], bx = [], tn = [];
    for (var i = 0; i <= N; i++)
        xs.push(gLo + (gHi - gLo) * i / N);
    for (var j = 0; j < M2; j++)
        bx.push(gLo + (gHi - gLo) * (j + .5) / M2);
    for (var n = Math.ceil(nLo / 20000) * 20000; n <= nHi && tn.length < 60; n += 20000)
        tn.push(n);
    var GS = [5000, 10000, 20000, 25000, 50000, 100000, 200000, 250000, 500000], gst = GS[GS.length - 1];
    for (var q = 0; q < GS.length; q++) {
        if ((gHi - gLo) / GS[q] <= 8) {
            gst = GS[q];
            break;
        }
    }
    var gt = [];
    for (var x = Math.ceil(gLo / gst) * gst; x <= gHi && gt.length < 20; x += gst)
        gt.push(x);
    return { a: a, b: b, nLo: nLo, nHi: nHi, gLo: gLo, gHi: gHi, xs: xs, y26: netCurve(o26, xs, 2026), y27: netCurve(o27, xs, 2027), bx: bx, q26: netCurve(o26, bx, 2026), q27: netCurve(o27, bx, 2027), tn: tn, tg: gfnMany(o26, tn, 2026), gt: gt, gtn: netCurve(o26, gt, 2026), dm: b.net - calc(o26, g27, 2026).net };
}
window.calcReady = function (f) { try {
    return Promise.resolve(f());
}
catch (e) {
    return Promise.reject(e);
} };
window.__calcBusy = function () { return false; };

(function () {
    "use strict";
    var $ = function (i) { return byId(i); };
    function grp(n) { n = Math.round(n); var s = String(Math.abs(n)).replace(/\B(?=(\d{3})+(?!\d))/g, "\u00A0"); return (n < 0 ? "\u2212" : "") + s; }
    function ft(n) { return grp(n) + "\u00A0Ft"; }
    function sg(n) { return (n > 0 ? "+" : n < 0 ? "\u2212" : "") + grp(Math.abs(n)) + "\u00A0Ft"; }
    var KEYS = [
        { k: "m3", t: "Mother raising 3 or more children", s26: "Szja tv. 29/D. \u00A7 (4+ children) and 2025. \u00E9vi XV. tv. (3 children), effective until 2026.12.31 \u00B7 exempt from personal income tax, no limit", s27: "Szja tv. 39. \u00A7, 44. \u00A7 (1) a), effective from 2027.01.01 \u00B7 exempt from personal income tax up to 1 M Ft per month", g: "mom" },
        { k: "m2", t: "Mother under 40 raising two children", s26: "2025. \u00E9vi XIV. tv., effective until 2026.12.31 \u00B7 exempt from personal income tax, without limit", s27: "Szja tv. 40. \u00A7, 44. \u00A7 (1) b), effective from 2027.01.01 \u00B7 exempt from personal income tax up to 1 M Ft per month", g: "mom" },
        { k: "m30", t: "Mother under 30", s26: "2025. \u00E9vi XIII. tv., effective until 2026.12.31 \u00B7 exempt from personal income tax, without limit", s27: "Szja tv. 41. \u00A7, 44. \u00A7 (1) c), effective from 2027.01.01 \u00B7 exempt from personal income tax up to 1 M Ft per month", g: "mom" },
        { k: "u25", t: "Young person under 25", s26: "Szja tv. 29/F. \u00A7, effective until 2026.12.31 \u00B7 up to the tax on average earnings", s27: "Szja tv. 43. \u00A7, 44. \u00A7 (1) d), effective from 2027.01.01 \u00B7 up to the tax on average earnings", g: "age" },
        { k: "nyug", t: "Working pensioner", s26: "pension in own right \u00B7 no social security contribution", s27: "pension in own right \u00B7 no social security contribution", g: "age" },
        { k: "pers", t: "Severe disability (personal allowance)", s26: "Szja tv. 29/E. \u00A7, effective until 2026.12.31 \u00B7 tax base allowance", s27: "Szja tv. 43/A. \u00A7, 44. \u00A7 (1) e), effective from 2027.01.01" },
        { k: "first", t: "First-married couples\u2019 relief", s26: "Szja tv. 29/C. \u00A7, effective until 2026.12.31 \u00B7 5 000 Ft per month for 24 months", s27: "Szja tv. 38. \u00A7, 44. \u00A7 (1) f), effective from 2027.01.01 \u00B7 5 000 Ft per month for 24 months" }
    ];
    var HELP = {
        m3: { e: "As a mother raising three or more children, you do not have to pay personal income tax on your wages." },
        m2: { e: "As a mother under 40 raising two children, you pay no personal income tax on your salary." },
        m30: { e: "As a mother under 30, you pay no personal income tax on your salary." },
        u25: { e: "Until you turn 25, you pay no personal income tax on your salary, up to the tax on national average gross earnings." },
        nyug: { e: "As a pensioner receiving a pension in your own right, no 18,5% social security contribution is deducted from your salary; personal income tax still applies." },
        pers: { e: "If you have a severe disability, you are entitled to a monthly tax allowance that reduces your personal income tax." },
        first: { e: "After marriage, if it is the first marriage for at least one spouse, tax relief of 5 000 Ft per month is available for up to 24 months." },
        fam: { t: "Family tax relief", e: "Monthly relief per dependent child. Any amount that cannot be used against personal income tax is deducted from the 18,5% social security contribution; any remaining excess is lost (shown under \u201CWhat drives the change?\u201D).", r26: "Szja tv. 29/A. \u00A7, effective until 2026.12.31", r27: "Szja tv. 36\u201337. \u00A7, 44. \u00A7 (1) h), effective from 2027.01.01" },
        late: { t: "When do I claim the tax credit?", e: "The payer of your wages (your employer) takes the tax credit into account each month when withholding tax advances (Szja tv. 49. \u00A7 (2), effective from 2027.01.01); you declare whether to claim it in your tax advance declaration (Szja tv. 48. \u00A7 (2) a), effective from 2027.01.01). If you do not claim it during the year, your monthly take-home pay is lower, and you receive it as a lump sum through your annual personal income tax return. If you also claim family relief, part of the difference is refunded as family contribution relief, which you can also claim in the return (Tbj. 81. \u00A7 (2), (4) b)). The calculator uses an asterisk to show how much you receive back at year-end." },
        claim: { t: "Tax credit (from 2027)", e: "6% of wages up to the minimum wage (347 000 Ft), gradually decreasing above it and exhausted at 694 000 Ft (a maximum of 20 820 Ft per month). Available only on \u201Cwages\u201D: for example, not on fees paid to a member-managing director under a mandate, sole trader withdrawals or mandate fees \u2013 in these cases, untick the box.", r27: "Szja tv. 33. \u00A7, effective from 2027.01.01" }
    };
    KEYS.forEach(function (d) { var h = HELP[d.k]; h.t = d.t; h.r26 = d.s26; h.r27 = d.s27; });
    (function () {
        function L(y) {
            var a = efoBands(y, 0), b = efoBands(y, 1);
            return "<b>" + y + (y === 2027 ? " (planned minimum wage: 347 000, guaranteed minimum wage: 396 000 Ft; no decree issued yet)" : "") + ":</b> " + "unskilled role: at least " + grp(a.minD) + " Ft/day (" + grp(a.minH) + " Ft/hour); tax-exempt " + grp(a.keretD) + " Ft/day \u2013 recommended maximum " + grp(a.recH) + " Ft/hour = " + grp(a.recD) + " Ft/day \u00B7 " + "skilled role: at least " + grp(b.minD) + " Ft/day (" + grp(b.minH) + " Ft/hour); tax-exempt " + grp(b.keretD) + " Ft/day \u2013 recommended maximum " + grp(b.recH) + " Ft/hour = " + grp(b.recD) + " Ft/day \u00B7 " + "recognised as a company expense up to " + grp(a.tao) + " Ft/day \u00B7 daily employer levy: seasonal work " + grp(a.kozt.m) + " (agricultural work after day 120 " + grp(a.kozt.m2) + "), alkalmi " + grp(a.kozt.a) + ", filmipari statiszta " + grp(a.kozt.s) + " Ft (daily net pay up to " + grp(a.sCap) + " Ft)";
        }
        HELP.efo = { t: "Simplified employment (EFO)", e: "Employment registered on a daily basis: agricultural and tourism seasonal work, casual work, film extras. The employee's pay is exempt from tax and contributions as long as it does not exceed the <b>exempt threshold</b> (days \u00D7 130% of the daily minimum wage; for skilled roles where at least 87% of the guaranteed minimum wage is payable, 130% of the daily guaranteed minimum wage); 15% personal income tax on the excess must be paid through the annual tax return. The employer pays a daily public charge; the portion of daily pay above twice the daily minimum wage is not treated as a business expense (it increases the corporate income tax and small business tax bases). Time limit: a total of 120 days per year (plus a further 90 days for agricultural seasonal work); casual work for one employer is limited to 5 consecutive days and 15 days per month.<br><br>" + L(2026) + "<br><br>" + L(2027),
            r26: "Efo. tv. (2010. \u00E9vi LXXV. tv.) 1. \u00A7 (4)\u2013(4a), 2. \u00A7 3., 4. \u00A7 (1a)\u2013(2), 8. \u00A7 (2), 9. \u00A7 (2)\u2013(4); Tao tv. 3. sz. mell\u00E9klet A) 14.; Katv. (KIVA tax base: Tao tv. 3. sz. mell\u00E9klet A) r\u00E9sz)",
            r27: "the same; in 2027, using the daily rates of the 2027 minimum wage and guaranteed minimum wage (the decree has not yet been published)" };
    })();
    HELP.haz = { t: "Sharing family tax relief with a spouse or partner", e: "If you cannot use all your family tax relief (because your tax and contributions are insufficient), your spouse or partner living in the same household may claim the remainder. Multiple eligible people may also claim jointly. You decide the allocation in your tax returns through a joint declaration stating each other\u2019s tax identification numbers, by dividing either the amount or the number of qualifying dependants. The allocation in the tax return may differ from that used for tax advances. Relief cannot be shared for a month in which you claim the single-parent rate of family allowance. The calculator searches for the highest combined net pay in steps of 1 000 Ft; where results are equal, it shows the allocation requiring the smallest transfer.", r26: "Szja tv. 29/B. \u00A7, effective until 2026.12.31", r27: "Szja tv. 37. \u00A7 (2)\u2013(5), effective from 2027.01.01 (in 2026: Szja tv. 29/B. \u00A7); family contribution allowance: Szja tv. 49. \u00A7 (3), Tbj. 34. \u00A7, 79. \u00A7" };
    HELP.hol = { t: "Where do I rank by earnings?", e: "At Bankmonitor\u2019s request, KSH published the gross earnings decile thresholds for full-time employees for the first half of 2026: the upper limit of the bottom decile is 347 286 Ft, that of the second decile is 382 852 Ft, the median is 605 364 Ft, and the top decile starts above 1 270 500 Ft. We estimate the intermediate decile thresholds using a lognormal approximation, so the percentage is indicative only. The salary calculator compares your 2026 gross salary with these figures.", r26: "KSH data (first half of 2026), Bankmonitor, October 2026", r27: "" };
    HELP.real = { t: "Real wages", e: "Real value shows what your 2027 take-home pay is worth at 2026 prices: we divide the 2027 net amount by the expected price increase factor (1 + inflation) and compare it with your 2026 net amount. For 2027 inflation, we use the annual average forecast of 3,1% from the MNB\u2019s September 2026 Inflation Report; we will update it after the December report.", r26: "", r27: "MNB, Inflation Report, September 2026" };
    var EFB = ["PROHIBITED", "RECOMMENDED", "+15% SZJA", "+TAO/KIVA"], EFC = ["b0", "b1", "b2", "b3"];
    function efoBand() {
        var e = $("efBand");
        if (!e)
            return;
        var B = efoBands(2027, !!OTH.efsk), mx = B.tao * 1.25, pc = function (v) { return (v / mx * 100).toFixed(2) + "%"; };
        e.innerHTML = "<div class=\"efbt\">2027 \u00B7 " + (OTH.efsk ? "skilled role (guaranteed minimum wage)" : "unskilled role (minimum wage)") + " \u00B7 Ft/day</div><div class=\"efbar\"><span class=\"b0\" style=\"width:" + pc(B.minD) + "\">PROHIBITED</span><span class=\"b1\" style=\"width:" + pc(B.keretD - B.minD) + "\">RECOMMENDED</span><span class=\"b2\" style=\"width:" + pc(B.tao - B.keretD) + "\">+15% SZJA</span><span class=\"b3\" style=\"flex:1\">+TAO/KIVA</span></div>" + "<div class=\"efbl\"><span style=\"left:" + pc(B.minD) + "\">" + grp(B.minD) + "</span><span style=\"left:" + pc(B.keretD) + "\">" + grp(B.keretD) + "</span><span style=\"left:" + pc(B.tao) + "\">" + grp(B.tao) + "</span></div>" + "<p class=\"small\">Recommended daily wage in 2027: <b>" + grp(B.minD) + " \u2013 " + grp(B.recD) + " Ft/day</b> (" + grp(B.minH) + " \u2013 " + grp(B.recH) + " Ft/hour, for 8 hours): tax-exempt for the employee; the employer pays only the daily levy (casual work: " + grp(B.kozt.a) + " Ft/day, seasonal work: " + grp(B.kozt.m) + " Ft/day).</p>";
        ["m", "t", "a", "s"].forEach(function (k) {
            var c = $("efb_" + k);
            if (!c)
                return;
            var w = OTH["ef" + k + "w"], d = OTH["ef" + k];
            if (!w) {
                c.textContent = "";
                c.className = "efb";
                return;
            }
            var b = w < B.minD ? 0 : (k === "s" ? (w > B.sCap ? 3 : 1) : w <= B.keretD ? 1 : w <= B.tao ? 2 : 3);
            c.className = "efb " + EFC[b];
            c.textContent = k === "s" && b === 3 ? "napi max. " + grp(B.sCap) : EFB[b];
            c.title = b === 2 ? "The daily wage exceeds the daily allowance; however, the exempt allowance is calculated for all simplified employment (EFO) days combined (Efo. tv. 9. \u00A7 (2))." : "";
        });
    }
    function inf(k, y) { return "<button type=\"button\" class=\"inf\" data-k=\"" + k + "\" data-y=\"" + y + "\" aria-label=\"What does this mean? " + HELP[k].t + "\" aria-expanded=\"false\">i</button>"; }
    var S = { 26: { kids: 0, kidsDis: 0 }, 27: { kids: 0, kidsDis: 0, claim: true } }, touched = {};
    function opts(y) { var s = S[y], o = { kids: s.kids, kidsDis: s.kidsDis, u25: s.u25, pers: s.pers, first: s.first, nyug: s.nyug, nonwage: y === 27 ? s.nonwage : false, claim: s.claim !== false && !(y === 27 && s.late) }; o.mom = s.m3 ? "m3" : s.m2 ? "m2" : s.m30 ? "m30" : ""; return o; }
    function buildBoxes(y) {
        var h = "";
        KEYS.forEach(function (d) {
            if (d.only27 && y !== 27)
                return;
            h += "<label class=\"bx\" data-y=\"" + y + "\" data-k=\"" + d.k + "\"><input type=\"checkbox\"><span><b>" + d.t + "</b><i>" + (y === 26 ? d.s26 : d.s27) + "</i></span>" + inf(d.k, y) + "</label>";
            if (d.k === "nyug") { }
        });
        h += "<div class=\"bx wide\" data-y=\"" + y + "\"><b>Family allowance (" + (y === 26 ? "Szja tv. 29/A. \u00A7, effective until 2026.12.31)" : "Szja tv. 36. \u00A7, effective from 2027.01.01)") + "</b><i>per dependent child \u00B7 per month of eligibility</i>" + inf("fam", y) + "<div class=\"rowsel\"><select data-y=\"" + y + "\" data-f=\"kids\" aria-label=\"Number of dependants\"></select><select data-y=\"" + y + "\" data-f=\"kidsDis\" aria-label=\"Of these, chronically ill or severely disabled\"></select></div></div>";
        if (y === 27)
            h += "<div class=\"bx wide crbx\" data-y=\"27\"><b>Tax credit (Szja tv. 33. \u00A7, effective from 2027.01.01)</b><i>6% up to the minimum wage, phased out at 2 minimum wages (694 000 Ft) \u00B7 available only on \u201Cwages\u201D</i>" + "<div class=\"crrow\"><span>I am eligible for the tax credit</span><div class=\"seg2 crseg\" data-cr=\"claim\" role=\"radiogroup\" aria-label=\"I am eligible for the tax credit\"><button type=\"button\" data-v=\"1\">Yes</button><button type=\"button\" data-v=\"0\">No</button></div>" + inf("claim", 27) + "</div>" + "<div class=\"crrow\" id=\"crLateRow\"><span>When to claim</span><div class=\"seg2 crseg\" data-cr=\"late\" role=\"radiogroup\" aria-label=\"When do you claim the tax credit?\"><button type=\"button\" data-v=\"0\">Monthly, through payroll</button><button type=\"button\" data-v=\"1\">At year-end, in the tax return</button></div>" + inf("late", 27) + "</div></div>";
        $("bx" + y).innerHTML = h;
        var k = document.querySelector("select[data-y=\"" + y + "\"][data-f=\"kids\"]"), d = document.querySelector("select[data-y=\"" + y + "\"][data-f=\"kidsDis\"]");
        var kh = "";
        for (var i = 0; i <= 8; i++)
            kh += "<option value=\"" + i + "\">" + (i ? i + " children" : "no children") + "</option>";
        k.innerHTML = kh;
        fillDis(y);
    }
    function fillDis(y) { var d = document.querySelector("select[data-y=\"" + y + "\"][data-f=\"kidsDis\"]"), n = S[y].kids, h = ""; for (var i = 0; i <= n; i++)
        h += "<option value=\"" + i + "\">" + (i ? "of which " + i + " chronically ill/disabled" : "none has a long-term illness") + "</option>"; d.innerHTML = h; d.value = Math.min(S[y].kidsDis, n); }
    function refreshBoxes() {
        [26, 27].forEach(function (y) {
            var s = S[y];
            document.querySelectorAll(".bx[data-y=\"" + y + "\"][data-k]").forEach(function (el) {
                var k = el.dataset.k, cb = el.querySelector("input"), on = k === "claim" ? s.claim !== false : !!s[k], dis = false;
                if (k === "m3" || k === "m2" || k === "m30")
                    dis = !!(!on && (s.m3 || s.m2 || s.m30));
                if (k === "u25")
                    dis = !!(!on && s.nyug);
                if (k === "nyug")
                    dis = !!(!on && s.u25);
                cb.checked = on;
                cb.disabled = dis;
                el.classList.toggle("on", on);
                el.classList.toggle("dis", dis);
                if (dis)
                    el.title = (k === "u25" || k === "nyug") ? "Under-25 and pensioner status cannot be selected at the same time." : "Only one mothers\u2019 tax relief may be claimed in any given month (42. \u00A7 (5)).";
                else
                    el.title = "";
            });
            var k = document.querySelector("select[data-y=\"" + y + "\"][data-f=\"kids\"]");
            k.value = s.kids;
            fillDis(y);
            if (y === 27) {
                var cl = s.claim !== false;
                document.querySelectorAll(".crseg").forEach(function (g) { var v = g.dataset.cr === "claim" ? (cl ? "1" : "0") : (s.late ? "1" : "0"); g.querySelectorAll("button").forEach(function (b) { b.classList.toggle("on", b.dataset.v === v); b.setAttribute("aria-pressed", b.dataset.v === v); }); });
                var lr = $("crLateRow");
                if (lr) {
                    lr.classList.toggle("dis", !cl);
                    lr.querySelectorAll("button").forEach(function (b) { b.disabled = !cl; });
                }
            }
        });
    }
    function setKey(y, k, v) {
        if (k === "claim") {
            S[27].claim = v;
            return;
        }
        var o = S[y];
        o[k] = v;
        if (y === 26 && !touched[k]) {
            S[27][k] = v;
        }
        if (y === 27)
            touched[k] = true;
    }
    var XK = ["csed", "borr", "fsz", "uzm", "berl", "akm", "akr", "nd", "kd", "eur", "jut", "efm", "efmw", "eft", "eftw", "efa", "efaw", "efs", "efsw", "efsk"], XDEF = { akr: 30, eur: 365 }, WK = ["ej", "mu", "va", "un", "t50", "t100"];
    var G = { 26: 322800, 27: 347000 }, follow = false, OTH = othDef(), wApplying = false, GYMAX = { 26: Math.round(2 * P.y26.mw * .7), 27: Math.round(2 * P.y27.mw * .7) };
    function curNet(y) { return calc(opts(y), G[y], y === 26 ? 2026 : 2027); }
    var MED26 = 615500, MINW = { 26: P.y26.mw, 27: P.y27.mw }, GMAX = 2000000, C26 = "#94b8ac", C27 = "#10b981";
    function cl(y, v) { return Math.max(MINW[y], Math.min(GMAX, Math.round(v))); }
    function pct(x) { return (x > 0 ? "+" : x < 0 ? "\u2212" : "") + Math.abs(x).toFixed(1).replace(".", DECIMAL_SEP) + "%"; }
    function setG(y, v) { if (OTH.W.on && !wApplying)
        wDetach(); G[y] = cl(y, v); if (y === 26 && follow)
        G[27] = cl(27, G[26]); if (y === 27)
        follow = false; }
    function setNet(y, n) { var g = grossFromNet(opts(y), n, y === 26 ? 2026 : 2027); setG(y, g); }
    function upd() { render(); stat(); shareVis(); }
    function BS(id, c) {
        var el = $(id), me = { v: 0, min: 0, max: 1, edit: null };
        el.className = "bsr";
        el.innerHTML = "<div class=\"bsw\"><button type=\"button\" class=\"bst\" data-d=\"-1\" aria-label=\"" + c.aria + " decrease\">\u2212</button><div class=\"bstr\" tabindex=\"0\" role=\"slider\" aria-label=\"" + c.aria + "\"><div class=\"bsfill\"></div>" + (c.zero ? "<div class=\"bszero\"></div>" : "") + "<div class=\"bslock\" hidden></div><div class=\"bsmk\"></div><div class=\"bsgh\"></div><i class=\"bsptr pt\" aria-hidden=\"true\"></i><i class=\"bsptr pb\" aria-hidden=\"true\"></i><div class=\"bsth\"><span class=\"bsv\" data-e=\"v\" title=\"Click to enter the amount\"></span>" + (c.pct ? "<span class=\"bsp\" data-e=\"p\" title=\"Click to enter the percentage\"></span>" : "") + "</div></div><button type=\"button\" class=\"bst\" data-d=\"1\" aria-label=\"" + c.aria + " increase\">+</button></div><div class=\"bsband\" hidden></div><div class=\"bslb\"></div>";
        var tr = el.querySelector(".bstr"), th = el.querySelector(".bsth"), fill = el.querySelector(".bsfill"), zr = el.querySelector(".bszero"), mk = el.querySelector(".bsmk"), gh = el.querySelector(".bsgh"), lb = el.querySelector(".bslb"), sv = el.querySelector(".bsv"), sp = el.querySelector(".bsp"), pts = el.querySelectorAll(".bsptr"), bnd = el.querySelector(".bsband"), lk = el.querySelector(".bslock");
        function t(v) { var u = (v - me.min) / ((me.max - me.min) || 1); u = Math.max(0, Math.min(1, u)); return c.pow ? Math.pow(u, c.pow) : u; }
        function inv(u) { u = Math.max(0, Math.min(1, u)); if (c.pow)
            u = Math.pow(u, 1 / c.pow); return me.min + u * (me.max - me.min); }
        function q(v) { var s = c.step || 1; return Math.round(v / s) * s; }
        function hard(v) { return Math.max(me.hmin != null ? me.hmin : me.min, Math.min(me.hmax != null ? me.hmax : me.max, v)); }
        function place() {
            var W = tr.clientWidth;
            if (!W)
                return;
            var u = t(me.v), x = u * W, tw = th.offsetWidth;
            th.style.left = Math.max(tw / 2, Math.min(W - tw / 2, x)) + "px";
            pts.forEach(function (p) { p.style.left = x + "px"; });
            if (lk) {
                var hm = me.hmin != null ? me.hmin : me.min;
                if (hm > me.min + 1e-9) {
                    lk.hidden = false;
                    lk.style.width = (t(hm) * 100) + "%";
                    lk.setAttribute("title", c.lockTxt || "A lower value is not possible due to the minimum wage.");
                }
                else
                    lk.hidden = true;
            }
            if (c.zero) {
                var z = t(0);
                fill.style.left = (Math.min(z, u) * 100) + "%";
                fill.style.width = (Math.abs(u - z) * 100) + "%";
                fill.className = "bsfill " + (me.v < 0 ? "neg" : "pos");
                zr.style.left = (z * 100) + "%";
            }
            else
                fill.style.width = ((c.linFill ? Math.max(0, Math.min(1, (me.v - me.min) / ((me.max - me.min) || 1))) : u) * 100) + "%";
        }
        function set(v) { v = hard(q(v)); v = Math.max(me.min, Math.min(me.max, v)); if (v !== me.v)
            c.input(v); }
        function fromX(x) { var r = tr.getBoundingClientRect(); return inv((x - r.left) / r.width); }
        var drag = null;
        listen(tr, "pointerdown", function (e) {
            if (e.button > 0 || me.edit)
                return;
            var onTh = th.contains(e.target), r = tr.getBoundingClientRect();
            drag = { id: e.pointerId, x0: e.clientX, y0: e.clientY, mv: false, onTh: onTh, part: e.target.getAttribute && e.target.getAttribute("data-e"), off: onTh ? e.clientX - (r.left + t(me.v) * r.width) : 0, touch: e.pointerType !== "mouse" };
            if (!onTh && !drag.touch)
                set(fromX(e.clientX));
            if (!drag.touch || onTh) {
                try {
                    tr.setPointerCapture(e.pointerId);
                }
                catch (x) { }
            }
            if (!drag.touch) {
                e.preventDefault();
                tr.focus({ preventScroll: true });
            }
        });
        listen(tr, "pointermove", function (e) {
            if (!drag || e.pointerId !== drag.id)
                return;
            var dx = e.clientX - drag.x0, dy = e.clientY - drag.y0;
            if (!drag.mv) {
                if (Math.abs(dx) < 5 && Math.abs(dy) < 5)
                    return;
                if (drag.touch && !drag.onTh && Math.abs(dy) > Math.abs(dx)) {
                    drag = null;
                    return;
                }
                drag.mv = true;
                tr.classList.add("drag");
                try {
                    tr.setPointerCapture(e.pointerId);
                }
                catch (x) { }
            }
            set(fromX(e.clientX - drag.off));
        });
        function up(e) {
            if (!drag || e.pointerId !== drag.id)
                return;
            var d = drag;
            drag = null;
            tr.classList.remove("drag");
            if (e.type === "pointerup" && !d.mv) {
                if (d.onTh)
                    startEdit(d.part === "p" && sp ? "p" : "v");
                else if (d.touch)
                    set(fromX(e.clientX));
            }
        }
        listen(tr, "pointerup", up);
        listen(tr, "pointercancel", up);
        listen(tr, "keydown", function (e) {
            if (me.edit)
                return;
            var s = c.step || 1, b = c.big || s * 10, k = e.key, v = me.v;
            if (k === "ArrowRight" || k === "ArrowUp")
                v += s;
            else if (k === "ArrowLeft" || k === "ArrowDown")
                v -= s;
            else if (k === "PageUp")
                v += b;
            else if (k === "PageDown")
                v -= b;
            else if (k === "Home")
                v = me.min;
            else if (k === "End")
                v = me.max;
            else if (k === "Enter" || k === " ") {
                e.preventDefault();
                startEdit("v");
                return;
            }
            else
                return;
            e.preventDefault();
            set(v);
        });
        el.querySelectorAll(".bst").forEach(function (b) {
            var tm = 0, iv = 0, dir = +b.dataset.d;
            function step() { c.input(hard(q(me.v + dir * (c.step || 1)))); }
            function stop() { clearTimeout(tm); clearInterval(iv); }
            listen(b, "pointerdown", function (e) { if (e.button > 0)
                return; e.preventDefault(); step(); tm = trackTimeout(function () { iv = trackInterval(step, 70); }, 420); });
            listen(b, "pointerup", stop);
            listen(b, "pointerleave", stop);
            listen(b, "pointercancel", stop);
            listen(b, "keydown", function (e) { if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                step();
            } });
        });
        function startEdit(part) {
            if (me.edit)
                return;
            me.edit = part;
            var host = part === "p" ? sp : sv, inp = document.createElement("input");
            inp.type = "text";
            inp.className = "bsin";
            inp.inputMode = part === "p" || c.dec ? "decimal" : "numeric";
            inp.enterKeyHint = "enter";
            inp.value = part === "p" ? c.pctVal().toFixed(1).replace(".", DECIMAL_SEP) : (c.dec ? String(me.v).replace(".", DECIMAL_SEP) : String(Math.round(me.v)));
            inp.setAttribute("aria-label", part === "p" ? c.aria + " \u2013 enter percentage" : c.aria + " \u2013 enter amount");
            host.textContent = "";
            host.appendChild(inp);
            var okb = document.createElement("button");
            okb.type = "button";
            okb.className = "bsok";
            okb.textContent = "OK";
            okb.setAttribute("aria-label", "Use entered value");
            listen(okb, "pointerdown", function (e) { e.preventDefault(); e.stopPropagation(); fin(true); });
            host.appendChild(okb);
            trackTimeout(function () { inp.focus(); inp.select(); }, 0);
            var done = false;
            function fin(ok) {
                if (done)
                    return;
                done = true;
                me.edit = null;
                var raw = inp.value.replace(/[\s ]/g, "").replace(/ft/i, "").replace("%", "").replace("\u2212", "-").replace(",", ".");
                if (ok && raw !== "" && !isNaN(+raw)) {
                    if (part === "p")
                        c.pctSet(+raw);
                    else
                        c.input(hard(+raw));
                }
                else
                    render();
                try {
                    tr.focus({ preventScroll: true });
                }
                catch (x) { }
            }
            listen(inp, "keydown", function (e) { e.stopPropagation(); if (e.key === "Enter") {
                e.preventDefault();
                fin(true);
            }
            else if (e.key === "Escape") {
                e.preventDefault();
                fin(false);
            } });
            listen(inp, "blur", function () { fin(true); });
            listen(inp, "pointerdown", function (e) { e.stopPropagation(); });
        }
        me.update = function (o) {
            if (o.lockTxt)
                c.lockTxt = o.lockTxt;
            me.min = Math.min(o.min, o.v);
            me.lo0 = o.min;
            me.max = Math.max(o.max, o.v);
            me.hmin = o.hmin;
            me.hmax = o.hmax;
            me.v = o.v;
            if (me.edit !== "v")
                sv.textContent = o.txt;
            if (sp && me.edit !== "p")
                sp.textContent = o.ptxt;
            tr.setAttribute("aria-valuemin", Math.round(me.min));
            tr.setAttribute("aria-valuemax", Math.round(me.max));
            tr.setAttribute("aria-valuenow", Math.round(o.v * 10) / 10);
            tr.setAttribute("aria-valuetext", o.txt + (o.ptxt ? ", " + o.ptxt + " compared with 2026" : ""));
            var m = "", l = "<span class=\"e0\">" + (o.l0 || "") + "</span><span class=\"e1\">" + (o.l1 || "") + "</span>", lg = "", W = lb.clientWidth || tr.clientWidth || 300, n = 0, last = [-99, -99];
            (o.marks || []).filter(function (k) { return k[0] > me.min && k[0] < me.max; }).sort(function (x, y) { return x[0] - y[0]; }).forEach(function (k) {
                var p = t(k[0]) * 100, cls = k[2] || "", px = p / 100 * W, lv = (px - last[0] < 22) ? 1 : 0;
                if (lv && px - last[1] < 22)
                    lv = 0;
                last[lv] = px;
                n++;
                m += "<i class=\"" + cls + "\" style=\"left:" + p + "%\" title=\"" + k[1] + "\"></i>";
                l += "<span class=\"pin " + cls + " lv" + lv + "\" style=\"left:" + p + "%\"><b>" + n + "</b></span>";
                lg += "<span class=\"" + cls + "\"><b>" + n + "</b>" + k[1] + "</span>";
            });
            mk.innerHTML = m;
            lb.innerHTML = l + (lg ? "<div class=\"bsleg\">" + lg + "</div>" : "");
            lb.classList.toggle("haspins", !!n);
            lb.classList.toggle("lv1on", l.indexOf(" lv1") >= 0);
            if (bnd) {
                if (o.band && o.band[1] > me.min) {
                    var b0 = t(Math.max(me.min, o.band[0])) * 100, b1 = t(Math.min(me.max, o.band[1])) * 100;
                    bnd.hidden = false;
                    bnd.innerHTML = "<i style=\"left:" + b0 + "%;width:" + (b1 - b0) + "%\"></i><span style=\"left:" + b0 + "%;width:" + (b1 - b0) + "%\">" + (function (w, L, S) { var M = "tax credit " + S; return w >= L.length * 6.6 + 18 ? L : w >= M.length * 6.6 + 18 ? M : S; })((b1 - b0) / 100 * W, o.bandTxt || "", o.bandShort || "") + "</span>";
                }
                else
                    bnd.hidden = true;
            }
            if (o.ghost != null && o.ghost >= me.min && o.ghost <= me.max) {
                gh.style.display = "block";
                gh.style.left = (t(o.ghost) * 100) + "%";
                gh.setAttribute("data-l", o.gl || "2026");
            }
            else
                gh.style.display = "none";
            place();
        };
        me.place = place;
        listen(window, "resize", place);
        if (window.ResizeObserver)
            trackResizeObserver(place).observe(tr);
        return me;
    }
    var SL = {};
    function buildSliders() {
        SL.g26 = BS("bs_g26", { linFill: true, aria: "2026 monthly gross pay", step: 1000, big: 10000, pow: .55, input: function (v) { setG(26, v); upd(); } });
        SL.g27 = BS("bs_g27", { linFill: true, aria: "2027 monthly gross salary", step: 1000, big: 10000, pow: .55, pct: true, pctVal: function () { return (G[27] / G[26] - 1) * 100; }, pctSet: function (p) { setG(27, G[26] * (1 + p / 100)); upd(); }, input: function (v) { setG(27, v); upd(); } });
        SL.n26 = BS("bs_n26", { linFill: true, aria: "2026 monthly net pay", step: 1000, big: 10000, pow: .55, input: function (v) { setNet(26, v); upd(); } });
        SL.n27 = BS("bs_n27", { linFill: true, aria: "2027 monthly net salary", step: 1000, big: 10000, pow: .55, pct: true, pctVal: function () { return (curNet(27).net / curNet(26).net - 1) * 100; }, pctSet: function (p) { setNet(27, curNet(26).net * (1 + p / 100)); upd(); }, input: function (v) { setNet(27, v); upd(); } });
        SL.dF = BS("bs_dF", { aria: "Change in net pay", step: 500, big: 5000, zero: true, pct: true, pctVal: function () { var a = curNet(26).net; return a ? (curNet(27).net / a - 1) * 100 : 0; }, pctSet: function (p) { setNet(27, curNet(26).net * (1 + p / 100)); upd(); }, input: function (v) { setNet(27, curNet(26).net + v); upd(); } });
        SL.rent = BS("bs_rent", { aria: "Monthly property rental receipts", step: 5000, big: 50000, pow: .7, input: function (v) { OTH.rent = v; render(); stat(); shareVis(); } });
        SL.gyed = BS("bs_gyed", { aria: "Monthly GYED (childcare benefit) amount", step: 5000, big: 50000, input: function (v) { OTH.gyed = v; render(); stat(); shareVis(); } });
        SL.dP = BS("bs_dP", { aria: "Percentage change in net pay", step: .1, big: 1, dec: true, zero: true, input: function (p) { setNet(27, curNet(26).net * (1 + p / 100)); upd(); } });
    }
    function rnd(v, s) { return Math.round(v / s) * s; }
    function render() {
        G[26] = cl(26, G[26]);
        G[27] = cl(27, G[27]);
        var a = curNet(26), b = curNet(27), o = { 26: opts(26), 27: opts(27) }, nmin = {}, nmax = {};
        [26, 27].forEach(function (y) { var yr = y === 26 ? 2026 : 2027; nmin[y] = Math.round(calc(o[y], MINW[y], yr).net); nmax[y] = Math.round(calc(o[y], GMAX, yr).net); });
        var dN = b.net - a.net, dG = G[27] - G[26], pG = G[26] ? dG / G[26] * 100 : 0, pN = a.net ? dN / a.net * 100 : 0;
        var mk27 = [[P.y27.gm, "guaranteed minimum wage: " + grp(P.y27.gm)], [2 * P.y27.mw, "the tax credit reaches zero here: " + grp(2 * P.y27.mw)]];
        if (o[27].mom)
            mk27.push([P.momCap, "mothers: 1 M Ft limit"]);
        var mk26 = [[MINW[26], "minimum: " + grp(MINW[26]) + " (minimum wage, 8 hours per day)", "lo"], [P.y26.gm, "guaranteed minimum wage: " + grp(P.y26.gm)], [MED26, "median: " + grp(MED26) + " (KSH, 2026. szept.)", "med"]];
        mk27.unshift([MINW[27], "minimum: " + grp(MINW[27]) + " (minimum wage, 8 hours per day)", "lo"]);
        SL.g26.update({ v: G[26], min: 0, max: GMAX, hmin: MINW[26], hmax: GMAX, lockTxt: "You cannot set a gross salary below the full-time (8 hours a day) minimum wage; you can calculate part-time work in the Part-time work section below.", txt: ft(G[26]), marks: mk26, l0: "0", l1: grp(GMAX) });
        SL.g27.update({ v: G[27], min: 0, max: GMAX, hmin: MINW[27], hmax: GMAX, lockTxt: "You cannot set a gross salary below the full-time (8 hours a day) minimum wage.", txt: ft(G[27]), ptxt: pct(pG), ghost: G[26], marks: mk27, band: (S[27].claim !== false && !o[27].nonwage) ? [P.y27.mw, 2 * P.y27.mw] : null, bandTxt: crTxt(false), bandShort: crTxt(true), l0: "0", l1: grp(GMAX) });
        SL.n26.update({ v: Math.round(a.net), min: 0, max: GMAX, hmin: nmin[26], hmax: nmax[26], txt: ft(a.net), marks: [[nmin[26], "minimum: " + grp(nmin[26]) + " (net minimum wage)", "lo"]], l0: "0", l1: grp(GMAX) });
        SL.n27.update({ v: Math.round(b.net), min: 0, max: GMAX, hmin: nmin[27], hmax: nmax[27], txt: ft(b.net), ptxt: pct(pN), ghost: Math.round(a.net), marks: [[nmin[27], "minimum: " + grp(nmin[27]) + " (net minimum wage)", "lo"]], l0: "0", l1: grp(GMAX) });
        var fLo = nmin[27] - a.net, fHi = nmax[27] - a.net, R1 = Math.max(60000, rnd(a.net * .3, 10000)), R2 = Math.max(120000, rnd(a.net * .5, 10000));
        var vLo = Math.max(fLo, -R1), vHi = 400000, same = calc(o[27], G[26], 2027).net - a.net;
        var mkF = [[same, "at the same gross salary, due solely to rule changes: " + sg(same)]];
        if (fLo > 0 && Math.abs(fLo - same) > 500)
            mkF.push([fLo, "minimum: " + sg(fLo) + " (due to the 2027 minimum wage)", "lo"]);
        SL.dF.update({ v: Math.round(dN), min: Math.min(0, vLo), max: vHi, hmin: fLo, hmax: fHi, txt: sg(dN), ptxt: pct(pN), marks: mkF, l0: vLo > 0 ? "0" : sg(vLo), l1: sg(vHi) });
        var pLo = a.net ? fLo / a.net * 100 : -30, pHi = a.net ? fHi / a.net * 100 : 60, qLo = Math.max(pLo, -30), qHi = a.net ? Math.max(10, Math.round(400000 / a.net * 100)) : 60;
        SL.dP.update({ v: Math.round(pN * 10) / 10, min: Math.min(0, qLo), max: qHi, hmin: pLo, hmax: pHi, txt: pct(pN), marks: [[a.net ? same / a.net * 100 : 0, "rule changes only"]], l0: qLo > 0 ? "0%" : pct(qLo), l1: pct(qHi) });
        $("chgSum").innerHTML = "<span class=\"big " + (dN > 0 ? "up" : dN < 0 ? "dn" : "") + "\">" + sg(dN) + " / month <span style=\"font-size:.6em\">(" + pct(pN) + ")</span></span><small>Net: " + ft(a.net) + " \u2192 " + ft(b.net) + " \u00B7 on an annual basis " + sg(dN * 12) + (lateOn() ? " <b class=\"up\">+ at year-end " + ft(LRnow().total) + "*</b>" : "") + "</small><small>Gross: " + ft(G[26]) + " \u2192 " + ft(G[27]) + " (" + pct(pG) + ")</small>";
        bridge(a, b, o);
        mbar(dN, pN, b);
        other(o);
        qkView(a, b, dN, pN);
        whereView(a, b);
        hzView();
        clearTimeout(SH.t);
        SH.t = trackTimeout(shDraw, 120);
        chart();
        steps();
        annualView();
        partView();
        othExamples();
    }
    var DEC = { z: [-1.2816, -0.8416, 0, 1.2816], v: [347286, 382852, 605364, 1270500] }, INF27 = 3.1;
    function phi(z) { var t = 1 / (1 + 0.2316419 * Math.abs(z)), d = 0.3989423 * Math.exp(-z * z / 2), p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return z > 0 ? 1 - p : p; }
    function pctile(g) {
        var L = Math.log(g), z = DEC.z, v = DEC.v.map(Math.log), i = 0;
        if (L <= v[0])
            i = 0;
        else if (L >= v[3])
            i = 2;
        else {
            for (i = 0; i < 3; i++)
                if (L <= v[i + 1])
                    break;
        }
        var zz = z[i] + (L - v[i]) * (z[i + 1] - z[i]) / (v[i + 1] - v[i]);
        return Math.max(0.5, Math.min(99.5, phi(zz) * 100));
    }
    function whereView(a, b) {
        var e = $("where");
        if (!e)
            return;
        var p = pctile(G[26]), pr = Math.round(p), rr = (b.net / (1 + INF27 / 100)) - a.net, rp = a.net ? ((b.net / a.net) / (1 + INF27 / 100) - 1) * 100 : 0, dec = Math.min(10, Math.floor(p / 10) + 1);
        var ticks = "";
        for (var i = 1; i < 10; i++)
            ticks += "<i style=\"left:" + i * 10 + "%\"></i>";
        e.innerHTML = "<div class=\"wh\"><div class=\"whl\"><b>Where do you stand?</b> Your 2026 gross salary (" + ft(G[26]) + ") indicate that, among full-time employees, approximately <b>" + pr + "%</b> of full-time employees earn less than you \u2013 this is the " + dec + ". decile; your pay relative to the median (" + ft(DEC.v[2]) + ", first half of 2026) <span class=\"nw\">" + Math.round(G[26] / DEC.v[2] * 100) + "%." + inf("hol", 26) + "</span></div>" + "<div class=\"whbar\" role=\"img\" aria-label=\"Your position among earnings deciles: " + pr + "%\">" + ticks + "<span style=\"left:" + p.toFixed(1) + "%\"></span></div><div class=\"whsc\"><span>lowest earners</span><span>median</span><span>highest earners</span></div></div>" + "<div class=\"wh\"><div class=\"whl\"><b>In real terms</b> (assuming the 3,1% inflation expected for 2027), your 2027 monthly take-home pay is <b class=\"" + (rr >= 0 ? "up" : "dn") + "\">" + sg(rr) + "</b> (" + pct(rp) + ") change in purchasing power <span class=\"nw\">compared with 2026." + inf("real", 27) + "</span></div></div>";
    }
    var HZ = { on: false, g26: 0, g27: null, k: "", a27: null };
    function hzOpts() { var o = { kids: 0, kidsDis: 0, u25: HZ.k === "u25", nyug: HZ.k === "nyug", claim: true }; o.mom = /^m/.test(HZ.k) ? HZ.k : ""; return o; }
    function hzCalc(y) { var yr = y === 26 ? 2026 : 2027, gB = y === 26 ? HZ.g26 : (HZ.g27 == null ? HZ.g26 : HZ.g27); if (gB > 0)
        gB = Math.max(gB, 0); return household(opts(y), G[y], hzOpts(), gB, yr, y === 27 ? HZ.a27 : null); }
    function hzView() {
        var bx = $("hzBox");
        if (!bx)
            return;
        var on = $("hzOn");
        if (on)
            on.checked = HZ.on;
        bx.hidden = !HZ.on;
        if (!HZ.on)
            return;
        var ae = document.activeElement;
        if (ae !== $("hzG26"))
            $("hzG26").value = HZ.g26 ? grp(HZ.g26) : "";
        if (ae !== $("hzG27"))
            $("hzG27").value = HZ.g27 == null ? "" : grp(HZ.g27);
        document.querySelectorAll("#hzK button").forEach(function (x) { var o = x.dataset.k === HZ.k; x.classList.toggle("on", o); x.setAttribute("aria-checked", o); });
        var r = { 26: hzCalc(26), 27: hzCalc(27) }, row = function (l, f, cls) { return "<tr" + (cls ? " class=\"" + cls + "\"" : "") + "><td>" + l + "</td><td>" + f(26) + "</td><td>" + f(27) + "</td></tr>"; };
        var bestTxt = function (y) { var x = r[y]; if (!x.D)
            return "\u2013"; if (!(y === 26 ? HZ.g26 : (HZ.g27 == null ? HZ.g26 : HZ.g27)))
            return "nothing to split"; return "te: " + ft(x.best.a) + "<br>your partner: " + ft(x.D - x.best.a); };
        var h = "<div class=\"tblw\"><table class=\"xt\"><thead><tr><th>Monthly</th><th>2026</th><th>2027</th></tr></thead><tbody>" +
            row("Your take-home pay (with the optimal allocation)", function (y) { return ft(r[y].best.A.net); }) + row("Your spouse\u2019s net pay", function (y) { return ft(r[y].best.B.net); }) +
            row("<b>Combined net income</b>", function (y) { return "<b>" + ft(r[y].best.net) + "</b>"; }, "tot") +
            row("Total family tax relief", function (y) { return ft(r[y].D); }) + row("Best allocation", bestTxt) +
            row("Your gain from sharing<br><small>compared with claiming all the relief yourself</small>", function (y) { return r[y].gain > 0 ? "<b class=\"up\">+" + ft(r[y].gain) + "</b>" : "0 Ft"; }) +
            row("Still unused<br><small>not enough tax and contributions</small>", function (y) { return r[y].lostBest > 0 ? "<b class=\"dn\">" + ft(r[y].lostBest) + "</b>" : "0 Ft"; }) + "</tbody></table></div><p class=\"small\">Change in combined net income 2026 \u2192 2027: <b class=\"" + (r[27].best.net >= r[26].best.net ? "up" : "dn") + "\">" + sg(r[27].best.net - r[26].best.net) + "/month</b>. You decide on the allocation in your annual tax return by a joint declaration (using each other's tax identification numbers and allocating the amount or the number of dependants); during the year, you can also request joint application in your tax advance declaration. A shared allowance can also only be deducted from tax on earned income or from your own contributions.</p>";
        $("hzRes").innerHTML = h;
        var sl = $("hzSl"), x = r[27], gB27 = HZ.g27 == null ? HZ.g26 : HZ.g27;
        $("hzSlW").hidden = !(x.D && gB27 > 0);
        sl.max = x.D;
        var a = HZ.a27 == null ? x.best.a : Math.min(HZ.a27, x.D);
        if (ae !== sl)
            sl.value = a;
        var cu = HZ.a27 == null ? x.best : x.cur;
        $("hzSlV").textContent = ft(a) + " / " + ft(x.D - a);
        $("hzSlT").innerHTML = "With this allocation, your combined net pay is: <b>" + ft(cu.net) + "</b>" + (x.best.net - cu.net > 0.5 ? " \u2013 <b class=\"dn\">" + ft(x.best.net - cu.net) + " less</b> than with the best allocation. <button type=\"button\" class=\"lnk\" id=\"hzBest\">best allocation</button>" : " \u2013 <b class=\"up\">this is the best allocation</b>.");
    }
    function hzInit() {
        var on = $("hzOn");
        if (!on)
            return;
        on.onchange = function () { HZ.on = on.checked; try {
            engEv("haz:" + (HZ.on ? 1 : 0));
        }
        catch (e) { } hzView(); };
        var t = 0;
        ["hzG26", "hzG27"].forEach(function (id) { var e = $(id); listen(e, "input", function () { clearTimeout(t); t = trackTimeout(function () { var v = num(e.value); if (id === "hzG26")
            HZ.g26 = v ? Math.min(GMAX, Math.round(v)) : 0;
        else
            HZ.g27 = e.value.trim() === "" ? null : Math.min(GMAX, Math.round(v || 0)); HZ.a27 = null; hzView(); }, 300); }); listen(e, "blur", function () { e.value = id === "hzG26" ? (HZ.g26 ? grp(HZ.g26) : "") : (HZ.g27 == null ? "" : grp(HZ.g27)); }); });
        listen($("hzK"), "click", function (e) { var b = e.target.closest("button"); if (!b)
            return; HZ.k = b.dataset.k; HZ.a27 = null; hzView(); });
        listen($("hzSl"), "input", function () { HZ.a27 = +this.value; hzView(); });
        listen($("hzRes").parentNode, "click", function (e) { if (e.target.id === "hzBest") {
            HZ.a27 = null;
            hzView();
        } });
    }
    var SHK = [["parbaj", "Head-to-head", "percentage only"], ["evente", "What does it mean over a year?", "annual, monthly, daily"], ["napi", "Daily breakdown", "daily, hourly"], ["holallok", "Where do I rank?", "earnings decile"], ["adonap", "Tax Freedom Day", "the date until which you work to pay taxes"], ["berpapir", "Before-and-after payslip", "2026 and 2027 items"], ["foglalkozas", "My occupation", "using the national average salary"], ["megye", "County ranking", "using the county average salary"], ["kviz", "Guessing quiz", "question about the minimum wage"], ["hivas", "Calculate yours too!", "no personal data"]], SH = { k: "parbaj", qr: null };
    var PAGE = location.origin + location.pathname, PAGE_T = "XLNT BI \u00B7 xlntbi.hu";
    function shUrl() { var u = PAGE + "?kartya=" + SH.k; if (SH.k === "parbaj") {
        var a = curNet(26), b = curNet(27);
        u += "&p=" + (a.net ? ((b.net / a.net - 1) * 100).toFixed(1) : "0");
    } return u; }
    function lgLoad(cb) { cb(); }
    function qrLoad(cb) { if (window.qrcode) {
        cb();
        return;
    } var sc = document.createElement("script"); sc.src = "/calculator-assets/netto-ber-2027/qrcode.min.js"; sc.onload = cb; sc.onerror = function () { cb(); }; document.head.appendChild(sc); }
    function adoNap(g, n) { var d = Math.round((g - n) / g * 365), t = new Date(2027, 0, 1); t.setDate(d); return { d: d, t: t }; }
    var HO = ["January", "February", "March", "April", "May", "June", "July", "augusztus", "szeptember", "October", "november", "december"];
    function mgRank() { var M = MAP.data.megye; if (!M)
        return null; var r = M.map(function (f) { var g = f.properties.v, a = calc({ claim: true }, g, 2026).net, b = calc({ claim: true }, g, 2027).net; return { n: f.properties.n, g: g, d: b - a, p: (b / a - 1) * 100 }; }); r.sort(function (x, y) { return y.g - x.g; }); return r; }
    function mgMap(c, x0, y0, w, h, R, sel) {
        var fs = MAP.data.megye;
        if (!fs)
            return;
        var bb = bbox(fs), k = Math.cos(47.2 * Math.PI / 180), sx = (bb[2] - bb[0]) * k, sy = bb[3] - bb[1], sc = Math.min(w / sx, h / sy), ox = x0 + (w - sx * sc) / 2, oy = y0 + (h - sy * sc) / 2, rk = {}, N = R.length;
        var pt = function (p) { return [(p[0] - bb[0]) * k * sc + ox, (bb[3] - p[1]) * sc + oy]; };
        R.forEach(function (z, i) { rk[z.n] = i + 1; });
        function shade(r) { var t = N > 1 ? 1 - (r - 1) / (N - 1) : 1; for (var i = 1; i < STOPS.length; i++)
            if (t <= STOPS[i][0]) {
                var a = STOPS[i - 1], b = STOPS[i];
                return mix(a[1], b[1], (t - a[0]) / (b[0] - a[0]));
            } return STOPS[STOPS.length - 1][1]; }
        function trace(g) { c.beginPath(); var polys = g.type === "Polygon" ? [g.coordinates] : g.coordinates; polys.forEach(function (pl) { pl.forEach(function (r) { r.forEach(function (q, i) { var u = pt(q); if (i)
            c.lineTo(u[0], u[1]);
        else
            c.moveTo(u[0], u[1]); }); c.closePath(); }); }); }
        c.save();
        c.lineJoin = "round";
        fs.forEach(function (f) { trace(f.geometry); c.fillStyle = shade(rk[f.properties.n]); c.fill("evenodd"); c.strokeStyle = "rgba(10,36,27,0.6)"; c.lineWidth = 1.5; c.stroke(); });
        var sf = fs.filter(function (f) { return f.properties.n === R[sel].n; })[0];
        if (sf) {
            trace(sf.geometry);
            c.strokeStyle = "#022c22";
            c.lineWidth = 8;
            c.stroke();
            c.strokeStyle = "#a7f3d0";
            c.lineWidth = 4;
            c.stroke();
        }
        c.textAlign = "center";
        c.textBaseline = "middle";
        fs.forEach(function (f) {
            var n = f.properties.n, q = pt(centroid(f.geometry)), on = f === sf, bp = n === "Budapest";
            if (n === "Pest") {
                q[0] += w * .06;
                q[1] += h * .11;
            }
            c.font = (on ? "800 30px " : "700 " + (bp ? 16 : 21) + "px ") + "Inter, system-ui, sans-serif";
            c.lineWidth = on ? 6 : 4;
            c.strokeStyle = "rgba(255,255,255,0.9)";
            c.strokeText(rk[n], q[0], q[1]);
            c.fillStyle = "#022c22";
            c.fillText(rk[n], q[0], q[1]);
        });
        c.font = "400 20px Inter, system-ui, sans-serif";
        c.fillStyle = "rgba(255,255,255,0.62)";
        c.fillText("colour and number: ranking by average earnings", x0 + w / 2, y0 + h + 22);
        c.restore();
    }
    function kviz() { var a = calc({}, P.y26.mw, 2026).net, b = calc({ claim: true }, P.y27.mw, 2027).net, d = Math.round((b - a) / 100) * 100; return { d: d, o: [Math.round(d * .45 / 1000) * 1000, d, Math.round(d * 1.6 / 1000) * 1000] }; }
    function wrap(c, t, x, y, w, lh) { var ws = String(t).split(" "), l = "", n = 0; for (var i = 0; i < ws.length; i++) {
        var tt = l ? l + " " + ws[i] : ws[i];
        if (c.measureText(tt).width > w && l) {
            c.fillText(l, x, y + n * lh);
            n++;
            l = ws[i];
        }
        else
            l = tt;
    } c.fillText(l, x, y + n * lh); return n + 1; }
    function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
    function shDraw() {
        var cv = $("shCv");
        if (!cv)
            return;
        var c = cv.getContext("2d"), W = 1080, H = 1350, a = curNet(26), b = curNet(27), dN = b.net - a.net, pN = a.net ? (b.net / a.net - 1) * 100 : 0, F = "Inter, system-ui, sans-serif", up = dN >= 0, GR = "#8ef0a8", RD = "#ff9d9d";
        var bg = c.createLinearGradient(0, 0, W, H);
        bg.addColorStop(0, "#047857");
        bg.addColorStop(.55, "#064e3b");
        bg.addColorStop(1, "#022c22");
        c.fillStyle = bg;
        c.fillRect(0, 0, W, H);
        c.globalAlpha = .10;
        c.fillStyle = "#ffffff";
        c.beginPath();
        c.arc(W - 120, 170, 300, 0, 7);
        c.fill();
        c.beginPath();
        c.arc(90, H - 260, 220, 0, 7);
        c.fill();
        c.globalAlpha = 1;
        c.fillStyle = "#6ee7b7";
        c.fillRect(80, 96, 120, 8);
        c.fillStyle = "#ffffff";
        c.textBaseline = "alphabetic";
        c.font = "400 44px Inter, \"Arial Black\", sans-serif";
        c.fillText("HOW MUCH WILL MY PAY", 80, 180);
        c.fillText("CHANGE IN 2027?", 80, 240);
        if (SH.lg && SH.lg.width) {
            var lw = 214, lh = lw * SH.lg.height / SH.lg.width;
            c.save();
            c.shadowColor = "rgba(0,0,0,0.5)";
            c.shadowBlur = 22;
            c.shadowOffsetY = 8;
            c.drawImage(SH.lg, W - 80 - lw, 70, lw, lh);
            c.restore();
        }
        var T = "", S1 = "", S2 = "", big = "", bc = "#ffffff", extra = null, note = "", bigW = W - 160;
        var k = SH.k;
        if (k === "parbaj") {
            big = pct(pN);
            bc = up ? GR : RD;
            T = CALC_LANG === "en" ? "This is how much my net pay " + (up ? "increases" : "changes") + " in 2027." : "Ennyivel " + (up ? "increases" : "changes") + " my net pay in 2027.";
            S1 = "What about yours? Calculate it and send it back!";
        }
        else if (k === "evente") {
            big = sg(dN * 12);
            bc = up ? GR : RD;
            T = "ennyivel " + (up ? "more" : "other") + " net pay over one year in 2027";
            S1 = "per month " + sg(dN) + " \u00B7 per day " + sg(dN * 12 / 365);
        }
        else if (k === "napi") {
            big = sg(dN * 12 / 365);
            bc = up ? GR : RD;
            T = "per day \u2013 this much " + (up ? "more" : "other") + " my net pay in 2027";
            S1 = "per working hour " + sg(dN / 174) + " \u00B7 per month " + sg(dN);
        }
        var own = k === "parbaj" || k === "evente" || k === "napi";
        if (own && Math.abs(dN) < 0.5) {
            big = "\u00B10 Ft";
            bc = "#ffffff";
            T = "My take-home pay will not change in 2027.";
            S1 = "What about yours? Calculate it \u2013 many people will see an increase thanks to the tax credit.";
        }
        if (own) { }
        else if (k === "holallok") {
            var pc = pctile(G[26]);
            big = Math.round(pc) + "%";
            T = "My gross salary is higher than that of this share of full-time employees.";
            S1 = "My salary as a proportion of the median salary (" + ft(DEC.v[2]) + ") " + Math.round(G[26] / DEC.v[2] * 100) + "%.";
            note = "2026 gross pay; KSH decile thresholds, first half of 2026 \u2013 intermediate values are estimates";
            extra = function () { var y = 985; c.fillStyle = "rgba(255,255,255,0.18)"; rr(c, 80, y, W - 160, 26, 13); c.fill(); var gg = c.createLinearGradient(80, 0, W - 80, 0); gg.addColorStop(0, "#c8202f"); gg.addColorStop(.5, "#f3f3f3"); gg.addColorStop(1, "#3fae5f"); c.fillStyle = gg; rr(c, 80, y, W - 160, 26, 13); c.fill(); var x = 80 + (W - 160) * pc / 100; c.fillStyle = "#ffffff"; rr(c, x - 14, y - 14, 28, 54, 10); c.fill(); };
        }
        else if (k === "adonap") {
            var d6 = adoNap(G[26], a.net), d7 = adoNap(G[27], b.net);
            big = HO[d7.t.getMonth()] + " " + d7.t.getDate() + ".";
            T = "In 2027, I work until this date to cover the personal income tax and contributions on my salary.";
            var dd = d6.d - d7.d;
            S1 = "2026-ban: " + HO[d6.t.getMonth()] + " " + (new Date(2026, 0, d6.d)).getDate() + "." + (dd > 0 ? " \u00B7 " + dd + " days earlier" : dd < 0 ? " \u00B7 " + (-dd) + " days later" : "");
            note = "employee tax and contributions as a share of gross pay, expressed over 365 days";
        }
        else if (k === "berpapir") {
            T = "Before and after: my payslip";
            extra = function () {
                var rows = [["Gross", G[26], G[27]], ["Szja", -(a.szja + a.cr), -(b.szja + b.cr)], ["Tax credit", a.cr, b.cr], ["Social security contribution", -a.tb, -b.tb], ["Net", a.net, b.net]], y = 560;
                c.font = "600 34px " + F;
                c.fillStyle = "rgba(255,255,255,0.7)";
                c.textAlign = "right";
                c.fillText("2026", 680, y);
                c.fillText("2027", W - 80, y);
                c.textAlign = "left";
                rows.forEach(function (r, i) { var yy = y + 90 + i * 92, last = i === rows.length - 1; if (last) {
                    c.fillStyle = "rgba(255,255,255,0.25)";
                    c.fillRect(80, yy - 62, W - 160, 3);
                } c.fillStyle = "#ffffff"; c.font = (last ? "800 40px " : "500 36px ") + F; c.fillText(r[0], 80, yy); c.textAlign = "right"; c.font = (last ? "800 40px " : "500 38px ") + F; c.fillText(i === 2 ? (r[1] ? "+" + ft(r[1]) : "\u2013") : ft(r[1]), 680, yy); c.fillStyle = last ? (up ? GR : RD) : "#ffffff"; c.fillText(i === 2 ? (r[2] ? "+" + ft(r[2]) : "\u2013") : ft(r[2]), W - 80, yy); c.textAlign = "left"; });
                c.font = "600 40px " + F;
                c.fillStyle = up ? GR : RD;
                c.fillText("Change: " + sg(dN) + " / month (" + pct(pN) + ")", 80, y + 560);
            };
        }
        else if (k === "foglalkozas") {
            var f = MS.feor;
            if (!f) {
                T = "Select your occupation in the search box above the image.";
            }
            else {
                var g = Math.max(f[2], P.y26.mw), x6 = calc({ claim: true }, g, 2026).net, x7 = calc({ claim: true }, Math.max(g, P.y27.mw), 2027).net;
                var dd = x7 - x6, av = MS.F && MS.F.avg;
                big = ft(f[2]);
                T = f[1];
                S1 = "National average gross earnings for this occupation" + (av ? " \u2013 as a share of the average for all occupations: " + Math.round(f[2] / av * 100) + "%" : "") + ". " + (dd > 0.5 ? "At this salary in 2027, " + sg(dd) + "/month net pay, at the same gross salary." : "No tax credit is available at this pay level: with the same gross salary, net pay will not change in 2027.");
                note = "KSH, 2025, full-time \u00B7 net pay in 2027 " + ft(x7) + ", without allowances \u00B7 FEOR " + f[0];
            }
        }
        else if (k === "megye") {
            var R = mgRank(), m = $("stMegye").value, sm0 = $("shMegye");
            if (sm0 && document.activeElement !== sm0)
                sm0.value = m;
            if (!R) {
                T = "Loading county data\u2026";
            }
            else {
                var ix = -1;
                R.forEach(function (z, i) { if (z.n === m)
                    ix = i; });
                if (ix < 0) {
                    T = "Select your county from the list above the image.";
                }
                else {
                    var z = R[ix];
                    big = (ix + 1) + ". / 20";
                    bigW = 400;
                    extra = function () { mgMap(c, 520, 262, 500, 290, R, ix); };
                    T = z.n + " position in the county ranking of average earnings";
                    S1 = "Average gross earnings: " + ft(z.g) + ". " + (z.d > 0.5 ? "At this salary in 2027, " + sg(z.d) + "/month net pay, at the same gross salary." : "No tax credit is available at this pay level: with the same gross salary, net pay will not change in 2027.");
                    note = "KSH, 2025, by place of residence, full-time; 2027 impact without tax reliefs";
                }
            }
        }
        else if (k === "kviz") {
            var q = kviz();
            T = "Take a guess! How much will monthly net pay on the minimum wage increase in 2027?";
            extra = function () { ["The", "B", "C"].forEach(function (L, i) { var y = 560 + i * 130; c.fillStyle = "rgba(255,255,255,0.14)"; rr(c, 80, y, W - 160, 100, 24); c.fill(); c.fillStyle = "#6ee7b7"; c.font = "800 46px " + F; c.fillText(L, 120, y + 66); c.fillStyle = "#ffffff"; c.font = "700 48px " + F; c.fillText("+" + ft(q.o[i]), 200, y + 66); }); };
            S2 = "Follow the link for the answer \u2013 and to find out about your own salary too.";
        }
        else {
            T = "How much will your own pay change in 2027?";
            S1 = "Gross \u2192 net, including tax reliefs and the tax credit. One minute, no name or registration required.";
            big = "2026 \u2192 2027";
            bc = "#ffffff";
        }
        var y = big ? 440 : 470;
        if (big) {
            c.fillStyle = bc;
            var fs = 150;
            c.font = "800 " + fs + "px " + F;
            while (fs > 70 && c.measureText(big).width > bigW) {
                fs -= 6;
                c.font = "800 " + fs + "px " + F;
            }
            c.fillText(big, 80, y + (fs >= 150 ? 100 : 80));
            y += fs + 80;
        }
        if (bigW < W - 160)
            y = Math.max(y, 660);
        var tf = T.length > 46 ? 42 : 50, tl = tf === 42 ? 54 : 64;
        c.fillStyle = "#ffffff";
        c.font = "600 " + tf + "px " + F;
        var n = T ? wrap(c, T, 80, y, W - 160, tl) : 0;
        y += n * tl + 10;
        if (S1) {
            c.fillStyle = "rgba(255,255,255,0.78)";
            c.font = "400 38px " + F;
            n = wrap(c, S1, 80, y + 20, W - 160, 50);
            y += n * 50 + 20;
        }
        if (extra)
            extra();
        if (S2) {
            c.fillStyle = "rgba(255,255,255,0.85)";
            c.font = "500 38px " + F;
            c.fillText(S2, 80, 1000);
        }
        if (note) {
            c.fillStyle = "rgba(255,255,255,0.5)";
            c.font = "400 26px " + F;
            wrap(c, note, 80, 1060, W - 160, 34);
        }
        var fy = 1130;
        c.fillStyle = "rgba(255,255,255,0.12)";
        c.fillRect(0, fy, W, H - fy);
        var qx = 80, qy = fy + 30, qs = 170;
        c.fillStyle = "#ffffff";
        rr(c, qx, qy, qs, qs, 14);
        c.fill();
        if (window.qrcode) {
            try {
                var qr = qrcode(0, "M");
                qr.addData(shUrl());
                qr.make();
                var m = qr.getModuleCount(), cs = (qs - 20) / m;
                c.fillStyle = "#022c22";
                for (var r = 0; r < m; r++)
                    for (var cc = 0; cc < m; cc++)
                        if (qr.isDark(r, cc))
                            c.fillRect(qx + 10 + cc * cs, qy + 10 + r * cs, Math.ceil(cs), Math.ceil(cs));
            }
            catch (e) { }
        }
        c.fillStyle = "#ffffff";
        c.font = "700 36px " + F;
        c.fillText("Calculate yours:", 290, fy + 80);
        c.fillStyle = "#a7f3d0";
        c.font = "700 40px " + F;
        c.fillText(PAGE_T, 290, fy + 130);
        c.fillStyle = "rgba(255,255,255,0.65)";
        c.font = "400 26px " + F;
        c.fillText("XLNT BI \u00B7  tax expert", 290, fy + 172);
        $("shNote").textContent = SH.k === "parbaj" || SH.k === "hivas" || SH.k === "kviz" ? "This card does not show your salary amount in forints." : "The card contains your figures \u2013 share it only if you wish.";
    }
    function shBlob(cb) { var cv = $("shCv"); if (cv.toBlob)
        cv.toBlob(cb, "image/png");
    else
        cb(null); }
    function shText() { var a = curNet(26), b = curNet(27); return SH.k === "parbaj" ? "My net pay " + pct(a.net ? (b.net / a.net - 1) * 100 : 0) + " change in 2027. What about yours? Calculate it:" : "How much will your pay change in 2027? Calculate it:"; }
    function shFwSet() { var u = shUrl(), t = shText(), e = encodeURIComponent; $("fwFb").href = "https://www.facebook.com/sharer/sharer.php?u=" + e(u); $("fwWa").href = "https://wa.me/?text=" + e(t + " " + u); $("fwVi").href = "viber://forward?text=" + e(t + " " + u); $("fwEm").href = "mailto:?subject=" + e("How much will your pay change in 2027?") + "&body=" + e(t + "\n" + u); }
    function shInit() {
        var t = $("shTiles");
        if (!t)
            return;
        t.innerHTML = SHK.map(function (x) { return "<button type=\"button\" role=\"radio\" data-k=\"" + x[0] + "\"><b>" + x[1] + "</b><small>" + x[2] + "</small></button>"; }).join("");
        var fw = $("shFw"), sh = $("shSh");
        function fwShow(o) { fw.hidden = !o; sh.setAttribute("aria-expanded", o ? "true" : "false"); if (o)
            shFwSet(); }
        function sel(k) { SH.k = k; t.querySelectorAll("button").forEach(function (b) { var o = b.dataset.k === k; b.classList.toggle("on", o); b.setAttribute("aria-checked", o); }); $("shOccW").hidden = k !== "foglalkozas"; $("shMegW").hidden = k !== "megye"; fwShow(false); if (k === "megye" && !MAP.data.megye)
            loadLvl("megye", shDraw); if (k === "foglalkozas")
            occLoad(function () { }); qrLoad(function () { lgLoad(shDraw); }); try {
            engEv("kartya:" + k);
        }
        catch (e) { } }
        listen(t, "click", function (e) { var b = e.target.closest("button"); if (b) {
            sel(b.dataset.k);
            try {
                b.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
            }
            catch (x) { }
        } });
        occWidget("sho", true);
        var sm = $("shMegye"), h = "<option value=\"\">select a county\u2026</option>";
        MEGYEK.forEach(function (m) { h += "<option>" + m + "</option>"; });
        sm.innerHTML = h;
        sm.onchange = function () { var st = $("stMegye"); st.value = sm.value; try {
            st.onchange();
        }
        catch (e) { } if (!MAP.data.megye)
            loadLvl("megye", shDraw);
        else
            shDraw(); };
        $("shDl").onclick = function () { shDraw(); shBlob(function (bl) { if (!bl)
            return; var a = document.createElement("a"); a.href = URL.createObjectURL(bl); a.download = "berem_2027_" + SH.k + ".png"; host.appendChild(a); a.click(); trackTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500); try {
            engEv("kartya-le:" + SH.k);
        }
        catch (e) { } }); };
        sh.onclick = function () {
            shDraw();
            try {
                engEv("kartya-tovabb:" + SH.k);
            }
            catch (e) { }
            var mob = /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent);
            if (!mob || !navigator.share) {
                fwShow(fw.hidden);
                return;
            }
            shBlob(function (bl) {
                var d = { text: shText() + " " + shUrl() };
                try {
                    var f = bl && new File([bl], "berem_2027.png", { type: "image/png" });
                    if (f && navigator.canShare && navigator.canShare({ files: [f] }))
                        d.files = [f];
                }
                catch (e) { }
                navigator.share(d).catch(function (er) { if (!er || er.name !== "AbortError")
                    fwShow(true); });
            });
        };
        listen(fw, "click", function (e) { var a = e.target.closest("a"); if (a) {
            try {
                engEv("tovabbit:" + a.id);
            }
            catch (x) { }
        } });
        $("shLn").onclick = function () { var u = shUrl(); (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(function () { toast("Link copied to clipboard: " + u); }, function () { prompt("Link:", u); }); };
        if (document.fonts && document.fonts.load)
            Promise.all([document.fonts.load("400 40px Inter"), document.fonts.load("800 40px Inter")]).then(shDraw, shDraw);
        sel("parbaj");
    }
    function shLanding() {
        var q = new URLSearchParams(location.search), k = q.get("kartya");
        if (!k)
            return false;
        try {
            engEv("jott:" + k.slice(0, 12));
        }
        catch (e) { }
        if (k === "parbaj") {
            var p = parseFloat(q.get("p"));
            if (isFinite(p) && Math.abs(p) < 200)
                toast("A friend\u2019s net pay " + pct(p) + " change in 2027. Calculate yours!", null, null, 7000);
        }
        else if (k === "kviz") {
            var z = kviz();
            toast("The answer: monthly take-home pay on the minimum wage in 2027 is " + sg(z.d) + " change. Now calculate your own!", null, null, 8000);
        }
        return true;
    }
    var PST = { mw: "planned; the government decree has not yet been published" };
    function aktView() { var e = $("aktual"); if (!e)
        return; e.innerHTML = "<div class=\"pst\"><span><b>Legislative status:</b> 2026. \u00E9vi LXXVII. t\u00F6rv\u00E9ny promulgated (MK 2026/183.) \u00B7 the 2027 minimum wage (" + grp(P.y27.mw) + " Ft) and guaranteed minimum wage (" + grp(P.y27.gm) + " Ft) " + PST.mw + ". The calculator uses the planned amounts; an update will be required when the enacted decree is published.</span></div>"; }
    var QK = { t27: false }, QS = {}, QMAX = 1200000;
    function lsGet(k) { try {
        return localStorage.getItem(k);
    }
    catch (e) {
        return null;
    } }
    function lsSet(k, v) { try {
        localStorage.setItem(k, v);
    }
    catch (e) { } }
    function lsDel(k) { try {
        localStorage.removeItem(k);
    }
    catch (e) { } }
    function pc1(x) { return x.toFixed(1).replace(".", DECIMAL_SEP) + "%"; }
    function qkMom() { var s = S[26]; return s.m3 ? "m3" : s.m2 ? "m2" : s.m30 ? "m30" : s.u25 ? "u25" : s.nyug ? "nyug" : ""; }
    function QSl(id, c) {
        var el = $(id), me = { v: 0, min: 0, max: 1, hmin: null, hmax: null };
        el.innerHTML = "<div class=\"qtop\"><span class=\"qlb\">" + c.label + "</span><button type=\"button\" class=\"qval\" data-go=\"" + c.go + "\" title=\"Open in the detailed calculator\"></button></div>" + "<div class=\"qtrk\" tabindex=\"0\" role=\"slider\" aria-label=\"" + c.aria + "\" title=\"" + (c.zero ? "Drag the slider" : "Drag the slider; the striped area cannot be selected due to the minimum wage") + "\"><div class=\"qfill\"></div><div class=\"qlock\" hidden></div>" + (c.zero ? "<div class=\"qzero\"></div>" : "") + "<div class=\"qth\"></div></div>" +
            (c.zero ? "<div class=\"qsc\"><span class=\"s0\"></span><span class=\"qpc\"></span><span class=\"s1\"></span></div>" : "<div class=\"qpc\"></div>");
        var tr = el.querySelector(".qtrk"), fill = el.querySelector(".qfill"), th = el.querySelector(".qth"), lk = el.querySelector(".qlock"), zr = el.querySelector(".qzero"), val = el.querySelector(".qval"), pc = el.querySelector(".qpc");
        function t(v) { var u = (v - me.min) / ((me.max - me.min) || 1); return Math.max(0, Math.min(1, u)); }
        function inv(u) { u = Math.max(0, Math.min(1, u)); return me.min + u * (me.max - me.min); }
        function q(v) { var st = c.step || 1; return Math.round(v / st) * st; }
        function hard(v) { return Math.max(me.hmin != null ? me.hmin : me.min, Math.min(me.hmax != null ? me.hmax : me.max, v)); }
        function set(v) { var lo = me.hmin != null ? me.hmin : me.min, hi = me.hmax != null ? me.hmax : me.max; v = v <= lo ? lo : v >= hi ? hi : hard(q(v)); if (Math.round(v) !== Math.round(me.v))
            c.input(v); }
        function fromX(x) { var r = tr.getBoundingClientRect(), pad = 13; return inv((x - r.left - pad) / ((r.width - 2 * pad) || 1)); }
        function place() {
            var W = tr.clientWidth;
            if (!W)
                return;
            var u = t(me.v), pad = 13, x = pad + u * (W - 2 * pad);
            th.style.left = x + "px";
            if (c.zero) {
                var z = pad + t(0) * (W - 2 * pad);
                zr.style.left = (z - 1) + "px";
                fill.style.left = Math.min(z, x) + "px";
                fill.style.width = Math.abs(x - z) + "px";
                fill.className = "qfill" + (me.v < 0 ? " neg" : "");
                fill.style.borderRadius = "7px";
            }
            else
                fill.style.width = (x + pad) + "px";
            var hm = me.hmin != null ? me.hmin : me.min;
            if (!c.zero && hm > me.min) {
                lk.hidden = false;
                lk.style.width = Math.max(0, pad + t(hm) * (W - 2 * pad) - 13) + "px";
            }
            else
                lk.hidden = true;
        }
        var drag = null;
        listen(tr, "pointerdown", function (e) {
            if (e.button > 0)
                return;
            drag = { id: e.pointerId, x0: e.clientX, y0: e.clientY, mv: false, touch: e.pointerType !== "mouse" };
            if (!drag.touch) {
                set(fromX(e.clientX));
                drag.mv = true;
                tr.classList.add("drag");
                try {
                    tr.setPointerCapture(e.pointerId);
                }
                catch (x) { }
                e.preventDefault();
                tr.focus({ preventScroll: true });
            }
        });
        listen(tr, "pointermove", function (e) {
            if (!drag || e.pointerId !== drag.id)
                return;
            var dx = e.clientX - drag.x0, dy = e.clientY - drag.y0;
            if (!drag.mv) {
                if (Math.abs(dx) < 5 && Math.abs(dy) < 5)
                    return;
                if (Math.abs(dy) > Math.abs(dx)) {
                    drag = null;
                    return;
                }
                drag.mv = true;
                tr.classList.add("drag");
                try {
                    tr.setPointerCapture(e.pointerId);
                }
                catch (x) { }
            }
            set(fromX(e.clientX));
        });
        function up(e) { if (!drag || e.pointerId !== drag.id)
            return; if (drag.touch && !drag.mv && e.type === "pointerup")
            set(fromX(e.clientX)); drag = null; tr.classList.remove("drag"); }
        listen(tr, "pointerup", up);
        listen(tr, "pointercancel", up);
        listen(tr, "keydown", function (e) {
            var st = (c.step || 1) * (e.shiftKey ? 10 : 1), k = e.key;
            if (k === "ArrowRight" || k === "ArrowUp") {
                set(me.v + st);
                e.preventDefault();
            }
            else if (k === "ArrowLeft" || k === "ArrowDown") {
                set(me.v - st);
                e.preventDefault();
            }
            else if (k === "Home") {
                set(me.hmin != null ? me.hmin : me.min);
                e.preventDefault();
            }
            else if (k === "End") {
                set(me.hmax != null ? me.hmax : me.max);
                e.preventDefault();
            }
        });
        me.update = function (o) {
            for (var k in o)
                me[k] = o[k];
            val.textContent = o.txt;
            val.classList.toggle("neg", !!o.neg);
            pc.innerHTML = o.ptxt || "";
            tr.setAttribute("aria-valuemin", Math.round(me.hmin != null ? me.hmin : me.min));
            tr.setAttribute("aria-valuemax", Math.round(me.hmax != null ? me.hmax : me.max));
            tr.setAttribute("aria-valuenow", Math.round(me.v));
            tr.setAttribute("aria-valuetext", o.txt);
            if (c.zero) {
                el.querySelector(".s0").textContent = o.l0;
                el.querySelector(".s1").textContent = o.l1;
            }
            place();
        };
        me.place = place;
        return me;
    }
    function qkView(a, b, dN, pN) {
        if (!QS.g26)
            return;
        var o = { 26: opts(26), 27: opts(27) }, nmin = {}, nmax = {}, mx = Math.max(G[26], G[27]) > QMAX ? GMAX : QMAX;
        [26, 27].forEach(function (y) { var yr = y === 26 ? 2026 : 2027; nmin[y] = Math.round(calc(o[y], MINW[y], yr).net); nmax[y] = Math.round(calc(o[y], mx, yr).net); });
        var pG = G[26] ? (G[27] / G[26] - 1) * 100 : 0;
        QS.g26.update({ v: G[26], min: 0, max: mx, hmin: MINW[26], hmax: mx, txt: ft(G[26]), ptxt: "the minimum wage <b>" + pc1(G[26] / MINW[26] * 100) + "</b>" });
        QS.n26.update({ v: Math.round(a.net), min: 0, max: mx, hmin: nmin[26], hmax: nmax[26], txt: ft(a.net), ptxt: "the gross <b>" + pc1(a.net / G[26] * 100) + "</b>" });
        QS.g27.update({ v: G[27], min: 0, max: mx, hmin: MINW[27], hmax: mx, txt: ft(G[27]), ptxt: "<b>" + pct(pG) + "</b> compared with 2026 \u00B7 minimum wage <b>" + pc1(G[27] / MINW[27] * 100) + "</b>" });
        QS.n27.update({ v: Math.round(b.net), min: 0, max: mx, hmin: nmin[27], hmax: nmax[27], txt: ft(b.net), ptxt: "<b>" + pct(pN) + "</b> compared with 2026 \u00B7 gross <b>" + pc1(b.net / G[27] * 100) + "</b>" });
        var fLo = nmin[27] - a.net, fHi = nmax[27] - a.net, vLo = -100000, vHi = 300000;
        QS.dF.update({ v: Math.round(dN), min: vLo, max: vHi, hmin: Math.max(vLo, fLo), hmax: Math.min(vHi, fHi), txt: sg(dN) + " \u00B7 " + pct(pN), neg: dN < 0, ptxt: (b.cr > 0.5 && !o[27].mom && !o[27].u25 ? "of which tax credit: <b>" + ft(b.cr) + "</b> \u00B7 " : "") + "annually <b>" + sg(dN * 12) + "</b>", l0: sg(vLo), l1: sg(vHi) });
        var k = $("qkK");
        if (k && document.activeElement !== k)
            k.value = S[26].kids;
        var mk = qkMom();
        document.querySelectorAll("#qkC button").forEach(function (x) { var on = x.dataset.k === mk; x.classList.toggle("on", on); x.setAttribute("aria-checked", on); });
    }
    function qkSecs() {
        var sec = "top";
        Array.prototype.forEach.call($("app").children, function (c) {
            if (c.tagName === "H2" && c.id)
                sec = c.id;
            var id = c.id, cl = c.classList;
            c.dataset.sec = id === "quick" ? "quick" : id === "secMore" ? "more" : id === "secShare" ? "share" : (id === "modeBar" || cl.contains("hrow") || cl.contains("leadrow")) ? "head" : (id === "discl" || id === "totop" || (c.tagName === "P" && c.textContent.indexOf("\u00A9") >= 0)) ? "foot" : sec;
        });
    }
    function setMode(m, save) {
        var sm = m === "s";
        host.classList.toggle("simple", sm);
        document.querySelectorAll("#modeBar button").forEach(function (b) { var on = b.dataset.m === m; b.classList.toggle("on", on); b.setAttribute("aria-selected", on); });
        var sh = $("secShare"), ref = sm ? $("secMore") : $("secPdf");
        if (sh && ref && ref.parentNode) {
            if (sm)
                ref.parentNode.insertBefore(sh, ref);
            else
                ref.parentNode.insertBefore(sh, ref.nextSibling);
        }
        var ak = $("aktual"), h = sm ? $("qkAkt") : document.querySelector(".hrow");
        if (ak && h)
            h.appendChild(ak);
        if (save)
            lsSet("nb27_mode", m);
        try {
            engEv("mod:" + m);
        }
        catch (e) { }
        trackTimeout(function () { try {
            for (var k in QS)
                QS[k].place();
            window.dispatchEvent(new Event("resize"));
            if (!sm)
                drawMap();
            shDraw();
        }
        catch (e) { } }, 60);
    }
    var MORE = [["secKedv", "All tax reliefs", "allowances for mothers, under-25s, newlyweds, personal and family allowances \u2013 separately for each year", "<path d=\"M20 12v8H4v-8M2 7h20v5H2zM12 20V7M12 7H8a2.5 2.5 0 1 1 0-5c3 0 4 5 4 5zM12 7h4a2.5 2.5 0 1 0 0-5c-3 0-4 5-4 5z\"/>"],
        ["secMap", "Average earnings map", "county, district, municipality \u2013 also filterable by your occupation", "<path d=\"M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2zM9 4v14M15 6v14\"/>"],
        ["occ", "My occupation", "how much people in your occupation earn nationally and in your area", "<rect x=\"3\" y=\"7\" width=\"18\" height=\"13\" rx=\"2\"/><path d=\"M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2\"/>"],
        ["secHaz", "Spouses and partners", "combined net pay and the best way to split the family allowance", "<circle cx=\"8\" cy=\"8\" r=\"3\"/><circle cx=\"16\" cy=\"8\" r=\"3\"/><path d=\"M2 20c0-3.3 2.7-6 6-6 1.6 0 3 .6 4 1.6A5.9 5.9 0 0 1 16 14c3.3 0 6 2.7 6 6\"/>"],
        ["secOth", "Other income", "hourly wage, supplements, casual work (EFO), rental income, child care benefit (GYED), infant care benefit (CSED), tips", "<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M12 7v10M8 12h8\"/>"],
        ["secPdf", "PDF summary", "A4 calculation with your own figures, step by step", "<path d=\"M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8zM14 3v5h5M9 13h6M9 17h6\"/>"],
        ["secSteps", "Step-by-step calculation", "personal income tax, contributions, tax credit and total employer cost", "<path d=\"M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01\"/>"],
        ["secYear", "Annual settlement", "sample tax return, year-end tax credit, surprises", "<rect x=\"3\" y=\"5\" width=\"18\" height=\"16\" rx=\"2\"/><path d=\"M3 10h18M8 3v4M16 3v4\"/>"]];
    function goFull(id) { setMode("f", true); try {
        engEv("tovabb:" + id);
    }
    catch (e) { } trackTimeout(function () { var t = id === "occ" ? document.querySelector(".topcard") : $(id); if (!t)
        return; t.scrollIntoView({ behavior: "smooth", block: id === "occ" ? "center" : "start" }); if (id === "occ") {
        var i = $("occIn");
        if (i)
            trackTimeout(function () { try {
                i.focus({ preventScroll: true });
            }
            catch (e) { } }, 600);
    } }, 120); }
    function qkInit() {
        var q = $("quick");
        if (!q)
            return;
        qkSecs();
        var kh = "";
        for (var i = 0; i <= 8; i++)
            kh += "<option value=\"" + i + "\">" + (i ? i + " children" : "no children") + "</option>";
        $("qkK").innerHTML = kh;
        function g26(fn) { return function (v) { if (!QK.t27 && (follow || (G[26] === 322800 && G[27] === 347000)))
            follow = true; fn(v); upd(); }; }
        function g27(fn) { return function (v) { QK.t27 = true; fn(v); upd(); }; }
        QS.g26 = QSl("q_g26", { label: "Gross", aria: "2026 monthly gross pay", step: 1000, go: "secBer", input: g26(function (v) { setG(26, v); }) });
        QS.n26 = QSl("q_n26", { label: "Net", aria: "2026 monthly net pay", step: 1000, go: "secNet", input: g26(function (v) { setNet(26, v); }) });
        QS.g27 = QSl("q_g27", { label: "Gross", aria: "2027 monthly gross salary", step: 1000, go: "secBer", input: g27(function (v) { setG(27, v); }) });
        QS.n27 = QSl("q_n27", { label: "Net", aria: "2027 monthly net salary", step: 1000, go: "secNet", input: g27(function (v) { setNet(27, v); }) });
        QS.dF = QSl("q_dF", { label: "Monthly change in net pay, 2026 \u2192 2027", aria: "Monthly change in net pay", step: 500, zero: true, go: "secRes", input: g27(function (v) { setNet(27, curNet(26).net + v); }) });
        listen(q, "click", function (e) { var b = e.target.closest(".qval"); if (b)
            goFull(b.dataset.go); });
        listen(window, "resize", function () { for (var k in QS)
            QS[k].place(); });
        listen($("modeBar"), "click", function (e) { var b = e.target.closest("button"); if (!b)
            return; setMode(b.dataset.m, true); window.scrollTo({ top: 0, behavior: "smooth" }); });
        var cr0 = document.querySelector(".leadrow .cred"), cr1 = $("qkCred");
        if (cr0 && cr1)
            cr1.textContent = cr0.textContent;
        $("qkFull").onclick = function () { goFull("secKedv"); };
        $("qkReset").onclick = function () { QK.t27 = false; $("reset").click(); };
        $("mrGrid").innerHTML = MORE.map(function (x) { return "<button type=\"button\" data-go=\"" + x[0] + "\"><span class=\"ic\"><svg viewBox=\"0 0 24 24\" aria-hidden=\"true\">" + x[3] + "</svg></span><span><b>" + x[1] + "</b><small>" + x[2] + "</small></span></button>"; }).join("");
        listen($("mrGrid"), "click", function (e) { var b = e.target.closest("button"); if (b)
            goFull(b.dataset.go); });
        listen($("qkK"), "change", function () { var v = +this.value; setKey(26, "kids", v); if (!touched.kids)
            S[27].kidsDis = Math.min(S[27].kidsDis, v); S[26].kidsDis = Math.min(S[26].kidsDis, v); refreshBoxes(); render(); stat(); });
        listen($("qkC"), "click", function (e) { var b = e.target.closest("button"); if (!b)
            return; var k = b.dataset.k; ["m3", "m2", "m30", "u25", "nyug"].forEach(function (z) { setKey(26, z, z === k); }); refreshBoxes(); render(); stat(); });
    }
    function othDef() { var o = { rent: 0, gyed: 0, W: { on: false, mode: "m", ob: 0, hrs: 174, ej: 0, mu: 0, va: 0, un: 0, t50: 0, t100: 0, g0: null } }; XK.forEach(function (k) { o[k] = XDEF[k] || 0; }); return o; }
    function xObj() { var X = { rent: OTH.rent, gyed: OTH.gyed }; XK.forEach(function (k) { X[k] = OTH[k]; }); return X; }
    function xAny() { return OTH.rent || OTH.gyed || XK.some(function (k) { return k !== "akr" && k !== "eur" && k !== "efsk" && OTH[k] > 0; }); }
    function num(v) { v = String(v == null ? "" : v).replace(/[\s ]/g, "").replace(/ft/i, "").replace(",", "."); var x = parseFloat(v); return isFinite(x) && x > 0 ? x : 0; }
    function wageCalc() {
        var W = OTH.W, g0 = W.g0 || [G[26], G[27]], r = {};
        [26, 27].forEach(function (y) {
            var i = y === 26 ? 0 : 1, h, reg;
            if (W.mode === "h") {
                h = y === 26 ? W.ob : Math.round(W.ob * (g0[1] / (g0[0] || 1)));
                reg = h * W.hrs;
            }
            else {
                reg = g0[i];
                h = reg / 174;
            }
            var ej = W.mu > 0 ? 0 : W.ej, pot = h * (0.15 * ej + 0.30 * W.mu + 0.50 * W.va + 1.00 * W.un), tul = h * (1.5 * W.t50 + 2.0 * W.t100), tot = Math.round(reg + pot + tul);
            r[y] = { h: h, reg: reg, pot: pot, tul: tul, tot: tot, low: tot < MINW[y] };
        });
        r.ejIgn = W.mu > 0 && W.ej > 0;
        return r;
    }
    function applyW() { var W = OTH.W; if (!W.on)
        return; if (!W.g0)
        W.g0 = [G[26], G[27]]; var x = wageCalc(); wApplying = true; G[26] = cl(26, x[26].tot); G[27] = cl(27, x[27].tot); follow = false; wApplying = false; }
    function wOff(restore) { var W = OTH.W; if (restore && W.g0) {
        G[26] = W.g0[0];
        G[27] = W.g0[1];
    } W.on = false; W.g0 = null; xSync(true); }
    function wDetach() { wOff(false); toast("You manually changed the gross salary above, so the hourly rate/pay supplement calculation has been disabled. If you enable it again, the new gross salary will be the starting point.", null, null, 5000); }
    function xFmt(k, v) { if (!v)
        return ""; if (k === "akr" || k === "eur" || k === "hrs" || WK.indexOf(k) >= 0)
        return String(v).replace(".", DECIMAL_SEP); return grp(v); }
    function xSync(all) {
        var W = OTH.W, ae = document.activeElement;
        document.querySelectorAll("#secOth input[data-x]").forEach(function (e) { if (all || e !== ae)
            e.value = xFmt(e.dataset.x, OTH[e.dataset.x]); });
        document.querySelectorAll("#secOth input[data-w]").forEach(function (e) { if (all || e !== ae)
            e.value = xFmt(e.dataset.w, W[e.dataset.w]); });
        var ob = $("wOb"), hr = $("wHrs");
        if (ob && (all || ob !== ae))
            ob.value = xFmt("ob", W.ob);
        if (hr && (all || hr !== ae))
            hr.value = xFmt("hrs", W.hrs);
        var sk = $("efsk");
        if (sk)
            sk.checked = !!OTH.efsk;
        efoBand();
        var on = $("wOn");
        if (on)
            on.checked = !!W.on;
        var bd = $("wBody");
        if (bd)
            bd.hidden = !W.on;
        document.querySelectorAll("#wBox .wseg button").forEach(function (b) { var o = b.dataset.m === W.mode; b.classList.toggle("on", o); b.setAttribute("aria-pressed", o); });
        if ($("wObL"))
            $("wObL").hidden = W.mode !== "h";
        if ($("wHrsL"))
            $("wHrsL").hidden = W.mode !== "h";
    }
    function xChanged() { applyW(); render(); stat(); shareVis(); }
    function xInit() {
        var W = OTH.W;
        var sk = $("efsk");
        if (sk)
            listen(sk, "change", function () { OTH.efsk = sk.checked ? 1 : 0; efoBand(); xChanged(); });
        document.querySelectorAll("#secOth input[data-x]").forEach(function (e) {
            listen(e, "input", function () { var k = e.dataset.x, v = num(e.value); if (k === "nd" || k === "kd" || k === "akm" || /^ef[mtas]$/.test(k))
                v = Math.round(v); if (k === "nd" || k === "kd" || /^ef[mtas]$/.test(k))
                v = Math.min(31, v); if (k === "akr" && e.value.trim() === "")
                v = XDEF.akr; if (k === "eur" && !v)
                v = XDEF.eur; OTH[k] = Math.min(v, 1e8); xChanged(); });
            listen(e, "blur", function () { e.value = xFmt(e.dataset.x, OTH[e.dataset.x]); });
        });
        document.querySelectorAll("#secOth input[data-w]").forEach(function (e) {
            listen(e, "input", function () { OTH.W[e.dataset.w] = Math.min(num(e.value), 400); xChanged(); });
            listen(e, "blur", function () { e.value = xFmt(e.dataset.w, OTH.W[e.dataset.w]); });
        });
        listen($("wOb"), "input", function () { OTH.W.ob = Math.min(num($("wOb").value), 100000); xChanged(); });
        listen($("wOb"), "blur", function () { $("wOb").value = xFmt("ob", OTH.W.ob); });
        listen($("wHrs"), "input", function () { var v = num($("wHrs").value); OTH.W.hrs = v ? Math.min(v, 400) : 174; xChanged(); });
        listen($("wHrs"), "blur", function () { $("wHrs").value = xFmt("hrs", OTH.W.hrs); });
        listen($("wOn"), "change", function () { var W = OTH.W; if ($("wOn").checked) {
            W.on = true;
            W.g0 = [G[26], G[27]];
            if (!W.ob)
                W.ob = Math.round(G[26] / 174);
            xSync(true);
            xChanged();
            toast("The gross salary above is now calculated from the hourly rate and hours with pay supplements. The original gross salary (" + ft(W.g0[0]) + " / " + ft(W.g0[1]) + ") was retained.", null, null, 4500);
        }
        else {
            wOff(true);
            render();
            stat();
            shareVis();
        } });
        document.querySelectorAll("#wBox .wseg button").forEach(function (b) { listen(b, "click", function () { var W = OTH.W; W.mode = b.dataset.m; if (W.mode === "h" && !W.ob)
            W.ob = Math.round((W.g0 ? W.g0[0] : G[26]) / 174); xSync(true); xChanged(); }); });
        xSync(true);
    }
    function wView() {
        var W = OTH.W, n = $("wNote"), r = $("wRes");
        if (!W.on) {
            if (n)
                n.hidden = true;
            if (r)
                r.innerHTML = "";
            return;
        }
        var x = wageCalc();
        if (n) {
            n.hidden = false;
            n.innerHTML = "The gross salary is adjusted by the amount entered in the <a href=\"#secOth\">My other income</a> section: " + (W.mode === "h" ? "hourly wage" : "monthly salary") + " and hours attracting supplements: <b>" + ft(G[26]) + "</b> / <b>" + ft(G[27]) + "</b>. Original gross: " + ft(W.g0[0]) + " / " + ft(W.g0[1]) + ". <button type=\"button\" class=\"pill\" id=\"wOffBtn\">restore original</button>";
            $("wOffBtn").onclick = function () { wOff(true); render(); stat(); shareVis(); };
        }
        function rw(l, a, b) { return "<tr><td class=\"tet\">" + l + "</td><td>" + grp(a) + "</td><td>" + grp(b) + "</td></tr>"; }
        var h = "<div class=\"scroll\"><table class=\"t\"><tr><th style=\"text-align:left\">Salary (monthly)</th><th>2026</th><th>2027</th></tr>" +
            rw(W.mode === "h" ? "Hourly wage (supplement basis), Ft/hour" : "Supplement basis: monthly base salary / 174, Ft/hour", x[26].h, x[27].h) +
            rw(W.mode === "h" ? "Regular working hours: " + String(W.hrs).replace(".", DECIMAL_SEP) + " hours \u00D7 hourly rate" : "Monthly base salary (the original gross amount)", x[26].reg, x[27].reg) +
            rw("Pay supplements (night, shift, Sunday, public holiday)", x[26].pot, x[27].pot) + rw("Overtime (base pay + supplement)", x[26].tul, x[27].tul) +
            rw("<b>Monthly gross salary</b>", x[26].tot, x[27].tot) + "</table></div>";
        var m = [];
        if (W.mode === "h")
            m.push(Math.round(x[27].h) === Math.round(x[26].h) ? "In 2027, the hourly rate is unchanged because the two original gross salaries are identical (you can increase it using the 2027 gross salary slider)." : "For 2027, we increased the hourly rate in proportion to the two original gross salaries (" + grp(x[27].h) + " Ft/hour).");
        if (x.ejIgn)
            m.push("Night supplements cannot be claimed together with shift supplements (Mt. 142. \u00A7), so night hours have not been included.");
        if (x[26].low || x[27].low)
            m.push("<b>Note:</b> the calculated salary is below the minimum wage; the calculator assumes full-time employment and therefore uses the minimum wage (for part-time work, see above).");
        m.push("Only the standard rates under the Hungarian Labour Code (Mt. 139\u2013143. \u00A7). Sunday supplements apply only to certain jobs (Mt. 140. \u00A7 (1)); a collective agreement may provide more. Supplements count as wages, so they may also reduce the tax credit in 2027.");
        r.innerHTML = h + "<div class=\"othmsg\">" + m.map(function (z) { return "<p>" + z + "</p>"; }).join("") + "</div>";
    }
    function other(o) {
        wView();
        efoBand();
        SL.rent.update({ v: OTH.rent, min: 0, max: 1000000, txt: ft(OTH.rent), l0: "0", l1: "1 000 000" });
        SL.gyed.update({ v: OTH.gyed, min: 0, max: 500000, txt: ft(OTH.gyed), marks: [[GYMAX[26], "child care benefit (GYED) cap in 2026: " + grp(GYMAX[26])], [GYMAX[27], "2027: " + grp(GYMAX[27]) + " (tervezett)"]], l0: "0", l1: "500 000" });
        var e = $("othRes");
        if (!xAny()) {
            e.innerHTML = "<p class=\"small\" style=\"margin:0\">If you also have other income or expense reimbursements, enter them above: here you can see your <b>total monthly take-home income</b> and how your reliefs are allocated. The tax credit applies only to wages (Szja tv. 33. \u00A7 (3), effective from 2027.01.01); tips, the tax-exempt portion of expense reimbursements, infant care benefit (csed) and childcare benefit (gyed) do not affect it.</p>";
            return;
        }
        var X = xObj(), A = calcX(o[26], G[26], 2026, X), B = calcX(o[27], G[27], 2027, X), d = B.net - A.net, a0 = calc(o[26], G[26], 2026), b0 = calc(o[27], G[27], 2027);
        function r(l, x, y, n) { var dd = y - x; return "<tr><td class=\"tet\">" + l + (n ? "<br><span class=\"n\">" + n + "</span>" : "") + "</td><td>" + grp(x) + "</td><td>" + grp(y) + "</td><td class=\"" + (dd > 0 ? "up" : dd < 0 ? "dn" : "") + "\">" + sg(dd).replace(/[\s\u00a0]Ft/, "") + "</td></tr>"; }
        var h = "<div class=\"othtop\"><div class=\"es\"><small>Your total monthly net income in 2026</small><b>" + ft(A.net) + "</b></div><div class=\"es\"><small>Your total monthly net income in 2027</small><b>" + ft(B.net) + "</b></div><div class=\"es " + (d >= 0 ? "up" : "dn") + "\"><small>Change</small><b>" + sg(d) + "</b><span>" + pct(A.net ? d / A.net * 100 : 0) + (OTH.jut ? "" : " \u00B7 annually " + sg(d * 12)) + "</span></div></div>";
        h += "<div class=\"scroll\"><table class=\"t\"><tr><th style=\"text-align:left\">Item (monthly" + (OTH.jut ? ", in the bonus month" : "") + ")</th><th>2026</th><th>2027</th><th>Change</th></tr>";
        h += r("Net salary (calculation above)", a0.net, b0.net);
        if (A.tax || B.tax) {
            var tl = [OTH.jut ? "jutalom" : "", A.uzmTax ? "portion of fuel savings above 100 000 Ft" : "", A.autoTax ? "Mileage reimbursement above 30 Ft/km" : ""].filter(Boolean).join(", ");
            h += r("Additional pay (gross): " + tl, A.tax, B.tax, "treated as salary: personal income tax 15%, social security 18,5%") + r("Additional pay: net impact", A.taxNet, B.taxNet, B.crB - B.cr > 0.5 ? "In 2027, the tax credit " + ft(B.crB - B.cr) + " lower; its effect on net pay is already included" + (Math.abs(A.taxNet - B.taxNet) < 0.5 ? " (not currently visible because another allowance also reduces personal income tax to zero)" : "") : "");
        }
        if (OTH.rent)
            h += r("Rental income: receipts", OTH.rent, OTH.rent) + r("Rental income: taxable income (90%)", A.rI, B.rI, "10% expense ratio, Szja tv. 17. \u00A7 (2) b); no social contribution tax or contributions") + r("Rental income: 15% personal income tax", A.TR, B.TR);
        if (OTH.gyed)
            h += r("Gyed", OTH.gyed, OTH.gyed, "2026: exempt from personal income tax (2025. \u00E9vi XVI. tv. 1. \u00A7, effective until 2026.12.31); 2027: exempt from personal income tax (Szja tv. 1. sz. mell\u00E9klet 1.8., effective from 2027.01.01)") + r("GYED: 10% pension contribution", 0.1 * OTH.gyed, 0.1 * OTH.gyed, "Tbj. 37. \u00A7 (1)") + r("\u2212 Family contribution allowance against the GYED contribution", A.relG, B.relG);
        if (OTH.csed)
            h += r("Csed", OTH.csed, OTH.csed, "exempt from tax and contributions: 2026: 2025. \u00E9vi XVI. tv. (effective until 2026.12.31); 2027: Szja tv. 1. sz. mell\u00E9klet 1.8. (effective from 2027.01.01)");
        if (OTH.borr)
            h += r("Tips (from guests)", OTH.borr, OTH.borr, "exempt from tax and contributions, Szja tv. 1. sz. mell\u00E9klet 4.21.");
        if (OTH.fsz)
            h += r("Service charge", OTH.fsz, OTH.fsz, "exempt from personal income tax and social contribution tax (Szja tv. 1. sz. mell\u00E9klet 4.21.)") + r("Service charge: 18,5% social security contribution", A.fszJ - A.fszRel, B.fszJ - B.fszRel, "Tbj. 27. \u00A7 (1) a); not reduced by the family contribution allowance (Tbj. 34. \u00A7 (6))");
        if (OTH.uzm)
            h += r("Fuel savings \u2013 tax-exempt portion", A.uzmEx, B.uzmEx, "up to 100 000 Ft per month, Szja tv. 27. \u00A7 (1) b)");
        if (OTH.berl)
            h += r("Commuting: travel passes and tickets", OTH.berl, OTH.berl, "tax-exempt up to the price of the pass or ticket, Szja tv. 25. \u00A7 (2) a)");
        if (OTH.akm)
            h += r("Commuting by private car \u2013 tax-free portion", A.autoEx, B.autoEx, grp(OTH.akm) + " km \u00D7 legfeljebb 30 Ft/km, Szja tv. 25. \u00A7 (2) b)");
        if (OTH.nd)
            h += r("Flat-rate domestic daily allowance (" + OTH.nd + " days \u00D7 9 000 Ft)", A.ndEx, B.ndEx, "deductible without supporting documents, 437/2015. Korm. r. 5. \u00A7; Szja tv. 3. sz. mell\u00E9klet II. 3.");
        if (OTH.kd)
            h += r("International daily allowance (" + OTH.kd + " days \u00D7 85 EUR \u00D7 " + String(OTH.eur).replace(".", DECIMAL_SEP) + " Ft)", A.kdEx, B.kdEx, "deductible without supporting documents, 285/2011. Korm. r. 1. \u00A7; Szja tv. 3. sz. mell\u00E9klet II. 7. a)");
        if (A.ef.inc || B.ef.inc) {
            A.ef.rows.forEach(function (q, i) { var q2 = B.ef.rows[i]; h += r("EFO \u2013 " + q.n + " (" + q.d + " days \u00D7 " + grp(q.w) + " Ft)", q.inc, q2.inc, q.k === "s" ? "teljesen mentes (Efo. tv. 9. \u00A7 (4))" : "tax-exempt up to the threshold (Efo. tv. 9. \u00A7 (2))"); });
            if (A.ef.taxable || B.ef.taxable)
                h += r("EFO: amount above the limit \u2013 15% personal income tax in the annual tax return", A.ef.szja, B.ef.szja, "keret: 2026: " + ft(A.ef.keret) + ", 2027: " + ft(B.ef.keret) + "; taxable: " + ft(A.ef.taxable) + " / " + ft(B.ef.taxable) + " (Efo. tv. 9. \u00A7 (3))");
        }
        h += r("Total family relief used (income tax + contributions)", A.fam + A.relW + A.relG + A.fszRel, B.fam + B.relW + B.relG + B.fszRel, A.lost || B.lost ? "unused portion: 2026: " + ft(A.lost) + ", 2027: " + ft(B.lost) : "");
        h += r("<b>TOTAL MONTHLY NET INCOME</b>", A.net, B.net) + "</table></div>";
        var msg = [];
        if (OTH.rent && (A.fam + A.pers + A.first) > (a0.fam + a0.pers + a0.first) + 1)
            msg.push("<b>Note:</b> in 2026, of the family (personal, first-time married couples\u2019) tax relief, <b>" + ft((A.fam + A.pers + A.first) - (a0.fam + a0.pers + a0.first)) + "</b> also reduces tax on rental income. From 2027, this is no longer possible: the reliefs only reduce tax on earned income (Szja tv. 36. \u00A7 (1), 38\u201343/A. \u00A7, effective from 2027.01.01).");
        if (OTH.jut && o[27].claim !== false && !o[27].nonwage) {
            var gm = G[27] + B.tax - OTH.jut, arr = [], arr0 = [];
            for (var i = 0; i < 12; i++) {
                arr0.push(gm);
                arr.push(i === 11 ? gm + OTH.jut : gm);
            }
            var y0 = annual(o[27], arr0, 2027), y1 = annual(o[27], arr, 2027), mL = calc(o[27], gm, 2027).cr - B.cr, yL = y0.cr - y1.cr;
            msg.push("<b>Bonuses and tax credit (2027):</b> a bonus counts as wages, so in the month of payment the monthly tax credit " + (mL > 0.5 ? "<b>" + ft(mL) + "-tal kisebb</b>" : "unchanged") + " (Szja tv. 49. \u00A7 (2), effective from 2027.01.01). In the annual reconciliation, annual pay is compared with eligible months \u00D7 minimum wage (Szja tv. 33. \u00A7 (4), effective from 2027.01.01): with a bonus equal to one month's pay, the annual tax credit is " + (yL > 0.5 ? "<b>" + ft(yL) + "-tal kisebb</b>" : "does not decrease") + ". The table shows the bonus month; the annual change is therefore not 12 times the monthly difference.");
        }
        if (OTH.uzm > 100000)
            msg.push("The portion of fuel savings above 100 000 Ft per month counts as wages (Szja tv. 25. \u00A7 (1), 27. \u00A7 (1) b)). Tax exemption requires mileage documented by a trip log and savings calculated against the standard fuel consumption allowance (Szja tv. 27. \u00A7 (2)).");
        if (OTH.akm && OTH.akr > 30)
            msg.push("For commuting in your own car, reimbursement above 30 Ft/km counts as wages (Szja tv. 25. \u00A7 (3)).");
        if (OTH.nd || OTH.kd)
            msg.push("The flat-rate daily allowance is available to drivers and cargo attendants in road transport requiring a licence (for domestic assignments lasting more than 6 hours), provided the employer gives no other expense reimbursement for the assignment. In that case, it is an expense deductible without supporting documents, and therefore not income.");
        if (OTH.fsz)
            msg.push("The service charge is tax-exempt but forms part of the contribution base: the payer deducts an 18,5% social security contribution (Tbj. 27. \u00A7 (1) a)). Family contribution relief does not reduce this because it is paid on a tax-exempt contribution base (Tbj. 34. \u00A7 (6)).");
        if (OTH.gyed || OTH.csed)
            msg.push("Infant care benefit (csed) and childcare benefit (gyed) are not \u201Cwages\u201D (tax-exempt from 2027 and therefore not \u201Ctaxable social security benefits\u201D, Szja tv. 3. \u00A7 21. b)), so they <b>do not affect the tax credit</b> and do not create a qualifying month either (Szja tv. 33. \u00A7 (3), effective from 2027.01.01)." + (OTH.gyed ? " Unused family allowance may reduce the 10% pension contribution deducted from child care benefit (gyed) (2026: 2025. \u00E9vi XVI. tv. 1. \u00A7 (4); 2027: Szja tv. 48. \u00A7 (3e), effective from 2027.01.01)." : ""));
        if (B.ef.inc) {
            var W2 = B.ef.warn, bb = B.ef.B, ww = [];
            if (W2.some(function (x) { return /_min$/.test(x); }))
                ww.push("<b>Note:</b> the daily wage entered is below the minimum EFO wage (" + grp(bb.minD) + " Ft/day in 2027; Efo. tv. 4. \u00A7 (1a)) \u2013 employment on these terms is not permitted.");
            if (W2.indexOf("a_15") >= 0)
                ww.push("<b>Note:</b> casual employment with one employer is limited to 15 days per month and 5 consecutive days (Efo. tv. 2. \u00A7 3.).");
            if (W2.indexOf("s_cap") >= 0)
                ww.push("<b>Note:</b> a film extra\u2019s daily net pay cannot exceed " + grp(bb.sCap) + " Ft in 2027 (12% of the minimum wage, Efo. tv. 4. \u00A7 (2)).");
            var dd = (OTH.efm || 0) + (OTH.eft || 0) + (OTH.efa || 0) + (OTH.efs || 0);
            if (dd * 12 > 120)
                ww.push("Simplified employment (EFO) is limited to a total of 120 days per year (plus a further 90 days for agricultural seasonal work) \u2013 the monthly " + dd + " days over 12 months " + dd * 12 + " nap lenne (Efo. tv. 1. \u00A7 (4)\u2013(4a)).");
            ww.push("<b>Employer side (2027):</b> total daily tax charge " + ft(B.ef.kozt) + " per month (Efo. tv. 8. \u00A7 (2)); " + (B.ef.nemEl > 0 ? "of the daily pay, the " + grp(bb.tao) + " Ft excess portion (" + ft(B.ef.nemEl) + "/month) is not a cost incurred in the interests of the business (Tao tv. 3. sz. mell\u00E9klet A) 14.; increases the kiva tax base)." : "the full salary is recognised as an expense (the daily " + grp(bb.tao) + " Ft limit, below which this applies (Tao tv. 3. sz. mell\u00E9klet A) 14.)."));
            ww.push("EFO wages are not \u201Cwages\u201D under 33. \u00A7, so they do not affect the tax credit; no contributions are deducted, and the employee acquires entitlement to pension benefits, accident-related healthcare and jobseeker benefits (Efo. tv. 10. \u00A7 (1)).");
            msg = msg.concat(ww);
        }
        if (OTH.gyed > GYMAX[26])
            msg.push("The monthly childcare benefit (gyed) amount is at the 2026 cap (" + ft(GYMAX[26]) + ") is exceeded \u2013 check the amount.");
        e.innerHTML = h + (msg.length ? "<div class=\"othmsg\">" + msg.map(function (x) { return "<p>" + x + "</p>"; }).join("") + "</div>" : "");
    }
    function partView() {
        var e = $("partc");
        if (!e)
            return;
        var o0 = { kids: 0, kidsDis: 0, claim: true }, rows = "";
        [2, 4, 6, 8].forEach(function (h) {
            var g6 = Math.round(P.y26.mw * h / 8), g7 = Math.round(P.y27.mw * h / 8), a = calc(o0, g6, 2026), b = calc(o0, g7, 2027), d = b.net - a.net;
            rows += "<tr><td class=\"tet\"><b>napi " + h + " hours</b>" + (h === 8 ? " (full-time)" : "") + "</td><td>" + grp(g6) + "</td><td>" + grp(a.net) + "</td><td>" + grp(g7) + "</td><td>" + grp(b.cr) + "</td><td>" + grp(b.net) + "</td><td class=\"" + (d > 0 ? "up" : "dn") + "\">" + sg(d).replace(/ Ft/, "") + " (" + pct(d / a.net * 100) + ")</td></tr>";
        });
        e.innerHTML = "<p>For part-time work, the minimum wage and the guaranteed minimum wage must be <b>prorated</b> according to working hours (2026: 426/2025. (XII. 23.) Korm. rendelet 2. \u00A7 (5) a); the 2027 decree has not yet been published). The tax credit, however, is measured against the <b>full monthly minimum wage</b>: under Szja tv., the minimum wage is \u201Cthe monthly amount of the mandatory minimum wage in force on the first day of the year\u201D (3. \u00A7 77. pont), and the law does not require proration for part-time work; therefore, 6% of wages is available up to the minimum wage even for shorter working hours (Szja tv. 33. \u00A7 (4), 49. \u00A7 (2), effective from 2027.01.01). A part-time employee on the minimum wage thus receives 6% of their pay back, just like a full-time employee.</p>" + "<div class=\"scroll\"><table class=\"t\"><tr><th style=\"text-align:left\">Pro-rated minimum wage, without tax relief</th><th>2026 gross</th><th>2026 net</th><th>2027 gross</th><th>2027 tax credit</th><th>2027 net</th><th>change</th></tr>" + rows + "</table></div>" + "<p class=\"small\">Assumptions: one employer, a monthly salary, full-time work of 8 hours a day, no other reliefs, and a (planned) minimum wage of 347 000 Ft in 2027. With two part-time jobs, both salaries are added together for each qualifying month; both employers may apply the tax credit monthly, but they are counted together in the annual reconciliation (see \u201CTwo employers at the same time\u201D above). If part-time pay exceeds the minimum wage, the tax credit gradually decreases and is exhausted at twice the minimum wage. The contribution base is actual pay (there is no minimum base for the employee\u2019s 18,5% social security contribution).</p>";
    }
    function othExamples() {
        var e = $("othx");
        if (!e)
            return;
        var ex = [["3 children, 420 000 Ft salary + 150 000 Ft rental income", { kids: 3, kidsDis: 0, claim: true }, 420000, 150000, 0],
            ["2 children, 300 000 Ft salary + 150 000 Ft rental income", { kids: 2, kidsDis: 0, claim: true }, 300000, 150000, 0],
            ["1 child, no salary, 400 000 Ft rental income", { kids: 1, kidsDis: 0, claim: true }, 0, 400000, 0],
            ["2 children, child care benefit (gyed) 300 000 Ft + part-time work for 4 hours per day (pro-rated minimum wage)", { kids: 2, kidsDis: 0, claim: true }, null, 0, 300000],
            ["No children, child care benefit (GYED) 300 000 Ft + part-time work for 4 hours a day", { kids: 0, kidsDis: 0, claim: true }, null, 0, 300000]];
        var rows = ex.map(function (x) {
            var g6 = x[2] == null ? Math.round(P.y26.mw / 2) : x[2], g7 = x[2] == null ? Math.round(P.y27.mw / 2) : x[2], A = calcOther(x[1], g6, 2026, x[3], x[4]), B = calcOther(x[1], g7, 2027, x[3], x[4]), d = B.net - A.net;
            return "<tr><td class=\"tet\">" + x[0] + "</td><td>" + grp(A.net) + "</td><td>" + grp(B.net) + "</td><td class=\"" + (d > 0 ? "up" : d < 0 ? "dn" : "") + "\">" + sg(d).replace(/ Ft/, "") + " (" + pct(A.net ? d / A.net * 100 : 0) + ")</td><td class=\"n\" style=\"text-align:left;white-space:normal\">" + (x[3] ? "total personal income tax payable: 2026: " + ft(A.szja) + ", 2027: " + ft(B.szja) + " (rental income " + ft(B.TR) + " tax can no longer be reduced by allowances in 2027)" : "GYED: exempt from personal income tax, 10% pension contribution; tax credit applies only to part-time pay") + "</td></tr>";
        }).join("");
        e.innerHTML = "<p><b>Other income.</b> In 2026, family relief, personal relief and first-marriage relief reduce the tax on the consolidated tax base \u2013 including rental income. From 2027, all reliefs reduce only the tax on <b>income earned from work</b>, after the tax credit (Szja tv. 3. \u00A7 57. pont, 36. \u00A7 (1), 38\u201343/A. \u00A7, effective from 2027.01.01); rental income does not qualify. Childcare benefit (gyed) is exempt from personal income tax in both years (2026: 2025. \u00E9vi XVI. tv., effective until 2026.12.31; 2027: Szja tv. 1. sz. mell\u00E9klet 1.8., effective from 2027.01.01), but is subject to a 10% pension contribution, from which unused family relief can be deducted. Childcare benefit is not wages, so it does not affect the tax credit (Szja tv. 33. \u00A7 (3), effective from 2027.01.01).</p>" + "<div class=\"scroll\"><table class=\"t\"><tr><th style=\"text-align:left\">Example (total monthly net income)</th><th>2026</th><th>2027</th><th>change</th><th style=\"text-align:left\">note</th></tr>" + rows + "</table></div><p class=\"small\">Rental income with a 10% expense ratio; using a (planned) minimum wage of 347 000 Ft for 2027. You can enter your own figures in the \u201CMy other income\u201D section below.</p>";
    }
    function bridge(a, b, o) {
        var c = calc(o[26], G[27], 2026), rows = [], cr = b.cr > 0;
        var diffOpt = JSON.stringify(o[26]) !== JSON.stringify(Object.assign({}, o[27], { claim: o[26].claim, nonwage: o[26].nonwage }));
        var dif = diffOpt ? " (You selected different allowances for 2027 and 2026.)" : "";
        var crowd = " The tax credit reduces tax first, and the allowances combined cannot exceed the total personal income tax, so less of this allowance can be used here.";
        var wage = c.net - a.net, dG = G[27] - G[26];
        if (Math.abs(dG) >= 1)
            rows.push([dG > 0 ? "Pay rise" : "Pay cut", wage, "Your gross salary " + sg(dG) + " (" + pct(G[26] ? dG / G[26] * 100 : 0) + "); this is how much remains in your net pay after deducting personal income tax and the 18,5% social security contribution (still calculated under the 2026 rules)."]);
        var x;
        x = b.cr - c.cr;
        if (Math.abs(x) >= 1) {
            var g = G[27], M = P.y27.mw;
            rows.push(["New tax credit", x, (g <= M ? "6% of wages up to the minimum wage (347 000 Ft)." : "Gradually decreases above 347 000 Ft: 6% \u00D7 (694 000 \u2212 " + grp(g) + ") = " + ft(x) + ".") + " Szja tv. 33. \u00A7 (effective from 2027.01.01)."]);
        }
        x = b.mom - c.mom;
        if (Math.abs(x) >= 1)
            rows.push(["Mothers\u2019 tax relief", x, x < 0 ? (G[27] > P.momCap ? "From 2027, it is available only against tax on salary up to 1 million Ft per month (Szja tv. 42. \u00A7 (1), effective from 2027.01.01)." : crowd.trim()) + dif : "More can be used in 2027." + dif]);
        x = b.u25 - c.u25;
        if (Math.abs(x) >= 1)
            rows.push(["Tax relief for young people under 25", x, x < 0 ? crowd.trim() + dif : "In 2027, the cap is the tax on the higher average earnings figure (745 500 Ft)." + dif]);
        x = b.pers - c.pers;
        if (Math.abs(x) >= 1)
            rows.push(["Personal allowance", x, x < 0 ? crowd.trim() + dif : "In 2027, 5% of the 347 000 Ft minimum wage: 17 400 Ft." + dif]);
        x = b.first - c.first;
        if (Math.abs(x) >= 1)
            rows.push(["First-married couples\u2019 relief", x, (x < 0 ? crowd.trim() : "") + dif]);
        x = b.fam - c.fam;
        var xr = b.tbRel - c.tbRel;
        if (Math.abs(x) >= 1)
            rows.push(["Family relief against personal income tax", x, x < 0 ? "Less can be used against personal income tax because the tax credit reduces the tax first." + (xr < 1 && b.famRem - b.tbRel >= 1 ? " No more can be deducted from contributions either, as that limit has also been reached, so this portion is lost \u2013 the tax credit therefore does not increase your net pay." : "") + dif : "More can be offset against personal income tax." + dif]);
        x = b.tbRel - c.tbRel;
        if (Math.abs(x) >= 1)
            rows.push(["Family contribution relief", x, x > 0 ? "Any family tax relief that cannot be used against personal income tax is deducted from the 18,5% social security contribution, so this portion is not lost." : "Less contribution relief is needed or can be used." + dif]);
        x = -(b.tbFull - c.tbFull);
        if (Math.abs(x) >= 1)
            rows.push(["Social security contribution", x, "Pensioner status is selected differently for the two years."]);
        var sum = b.net - a.net, mx = Math.max(1, Math.abs(sum));
        rows.forEach(function (r) { mx = Math.max(mx, Math.abs(r[1])); });
        bridge.last = { rows: rows, sum: sum, lost: [a.famRem - a.tbRel, b.famRem - b.tbRel] };
        function bar(v) { var w = Math.min(50, Math.abs(v) / mx * 50); return "<div class=\"bb\"><i style=\"left:" + (v >= 0 ? 50 : 50 - w) + "%;width:" + w + "%;background:" + (v >= 0 ? "var(--up)" : "var(--dn)") + "\"></i></div>"; }
        function row(cls, t, s, v, txt) { return "<div class=\"br " + cls + "\"><div class=\"bl\"><b>" + t + "</b>" + (s ? "<small>" + s + "</small>" : "") + "</div>" + (v === null ? "<div></div>" : bar(v)) + "<div class=\"ba" + (v !== null && cls === "" ? (v > 0 ? " up" : v < 0 ? " dn" : "") : "") + "\">" + txt + "</div></div>"; }
        var h = row("ends", "Your 2026 net pay", "", null, ft(a.net));
        rows.forEach(function (r) { h += row("", r[0], r[2], r[1], sg(r[1])); });
        if (!rows.length)
            h += row("info", "No change", "With the same gross salary and the same tax reliefs, net pay is identical in both years.", null, "0 Ft");
        if (lateOn()) {
            var LB = LRnow();
            h += row("info", "Tax credit: at year-end, in the tax return", "It is not deducted during the year, so your monthly net pay is, on average, " + ft(LB.total / 12) + " lower; in a lump sum in the annual tax return, " + ft(LB.total) + " is refundable" + (LB.jk ? (Math.abs(LB.jk - LB.total) < 1 ? " \u2013 entirely as a family contribution allowance difference (Tbj. 81. \u00A7 (2), (4) b))" : " (of which " + ft(LB.jk) + " family contribution allowance difference, Tbj. 81. \u00A7 (2), (4) b))") : "") + ".", null, "+" + grp(LB.total) + " Ft*");
        }
        else if (!cr && o[27].claim === false)
            h += row("info", "Tax credit: not claimed", "The \u201CI am eligible for the tax credit\u201D checkbox is off (e.g. your income is not \u201Cwages\u201D), so we have not included it.", null, "\u2014");
        else if (!cr && G[27] >= 2 * P.y27.mw)
            h += row("info", "Tax credit: you are not eligible", "Your 2027 gross salary reaches 694 000 Ft (2 \u00D7 minimum wage), where the tax credit is exhausted.", null, "0 Ft");
        h += row("tot", "Your 2027 net pay", "Total " + sg(sum) + " / month (" + pct(a.net ? sum / a.net * 100 : 0) + "), on an annual basis " + sg(sum * 12) + ".", null, ft(b.net));
        [[26, a], [27, b]].forEach(function (z) { var lost = z[1].famRem - z[1].tbRel; if (lost >= 1)
            h += row("warn", "\u26A0 Limit reached (" + (z[0] + 2000) + ")", "Of the family relief, the monthly amount of " + ft(lost) + " cannot be offset against either personal income tax or social security contributions, so it is lost. This is already excluded from net pay.", null, "\u2212" + grp(lost) + " Ft"); });
        $("bridge").innerHTML = h;
    }
    var MB = { vis: false };
    function mbar(dN, pN, b) { var e = $("mbar"); if (!e)
        return; e.innerHTML = "<div><small>2027 take-home pay</small><b>" + ft(b.net) + "</b></div><div style=\"text-align:right\"><small>change</small><b class=\"" + (dN > 0 ? "up" : dN < 0 ? "dn" : "") + "\">" + sg(dN) + " (" + pct(pN) + ")</b></div>"; }
    function mbarInit() {
        var e = $("mbar"), chg = $("chgCard"), inView = false;
        function chk() { var mob = window.matchMedia("(max-width:720px)").matches, k = $("secKedv").getBoundingClientRect().top, show = mob && k < 0 && !inView; e.classList.toggle("show", show); host.classList.toggle("hasbar", mob); }
        if ("IntersectionObserver" in window)
            trackIntersectionObserver(function (es) { inView = es[0].isIntersecting; chk(); }).observe(chg);
        listen(window, "scroll", function () { if (!MB.r) {
            MB.r = 1;
            trackFrame(function () { MB.r = 0; chk(); });
        } }, { passive: true });
        listen(window, "resize", chk);
        function go() { $("secRes").scrollIntoView({ behavior: "smooth", block: "start" }); }
        e.onclick = go;
        e.onkeydown = function (x) { if (x.key === "Enter" || x.key === " ") {
            x.preventDefault();
            go();
        } };
        chk();
    }
    function stepInit() {
        var nav = $("stepnav"), lb = document.querySelector(".logobar");
        function lbh() { host.style.setProperty("--lbh", "88px"); }
        lbh();
        listen(window, "resize", lbh);
        if (lb) {
            var im = lb.querySelector("img");
            if (im && !im.complete)
                listen(im, "load", lbh);
        }
        var ids = ["secKedv", "secBer", "secRes", "secPdf"], links = nav.querySelectorAll("a");
        listen(nav, "click", function (e) { var a = e.target.closest("a"); if (!a)
            return; e.preventDefault(); $(a.dataset.s).scrollIntoView({ behavior: "smooth", block: "start" }); });
        function chk() {
            var y = (lb ? lb.getBoundingClientRect().bottom : 0) + nav.offsetHeight + 40, cur = 0;
            ids.forEach(function (id, i) { if ($(id).getBoundingClientRect().top <= y + window.innerHeight * .25)
                cur = i; });
            if (window.innerHeight + window.scrollY >= host.scrollHeight - 4 && $("secPdf").getBoundingClientRect().top < window.innerHeight)
                cur = 3;
            links.forEach(function (l, i) { l.classList.toggle("on", i === cur); l.classList.toggle("done", i < cur); if (i === cur)
                l.setAttribute("aria-current", "step");
            else
                l.removeAttribute("aria-current"); });
        }
        var r = 0;
        listen(window, "scroll", function () { if (!r) {
            r = 1;
            trackFrame(function () { r = 0; chk(); });
        } }, { passive: true });
        chk();
    }
    var TT = 0, TO = null;
    function toastHide() { var e = $("toast"); clearTimeout(TT); if (e.hidden)
        return; var inT = e.contains(document.activeElement); e.hidden = true; if (inT && TO && host.contains(TO)) {
        try {
            TO.focus({ preventScroll: true });
        }
        catch (x) { }
    } }
    function toast(msg, btn, fn, ms) {
        var e = $("toast");
        clearTimeout(TT);
        if (!e.contains(document.activeElement))
            TO = document.activeElement;
        e.innerHTML = "<span>" + msg + "</span>" + (btn ? "<button type=\"button\">" + btn + "</button>" : "");
        e.hidden = false;
        if (btn)
            e.querySelector("button").onclick = function () { toastHide(); fn(); };
        TT = trackTimeout(function hide() { if (e.contains(document.activeElement)) {
            TT = trackTimeout(hide, 1500);
            return;
        } toastHide(); }, ms || 3000);
    }
    listen(document, "keydown", function (e) { if (e.key === "Escape" && !$("toast").hidden)
        toastHide(); });
    function popInit() {
        var pop = $("pop"), cur = null;
        function close() { pop.hidden = true; if (cur)
            cur.setAttribute("aria-expanded", "false"); cur = null; }
        listen(document, "click", function (e) {
            var b = e.target.closest && e.target.closest(".inf");
            if (b) {
                e.preventDefault();
                e.stopPropagation();
                if (cur === b) {
                    close();
                    return;
                }
                close();
                cur = b;
                b.setAttribute("aria-expanded", "true");
                var d = HELP[b.dataset.k], y = +b.dataset.y;
                pop.innerHTML = "<button class=\"x\" type=\"button\" aria-label=\"Close\">\u00D7</button><b>" + d.t + "</b><p>" + d.e + "</p>" + ((y === 26 ? d.r26 : d.r27) ? "<small>" + (y === 26 ? d.r26 : d.r27) + "</small>" : "");
                pop.hidden = false;
                var r = b.getBoundingClientRect(), pw = pop.offsetWidth, left = Math.max(10, Math.min(host.clientWidth - pw - 10, r.right - pw + 10));
                pop.style.left = (left + window.scrollX) + "px";
                pop.style.top = (r.bottom + window.scrollY + 6) + "px";
                pop.setAttribute("aria-label", d.t);
                pop.querySelector(".x").onclick = function () { var o = cur; close(); if (o)
                    o.focus(); };
                return;
            }
            if (cur && !pop.contains(e.target))
                close();
        }, true);
        listen(document, "keydown", function (e) { if (e.key === "Escape" && cur) {
            var b = cur;
            close();
            b.focus();
        } });
    }
    var KK = ["m3", "m2", "m30", "u25", "nyug", "pers", "first"];
    function shareParams() {
        var p = [], d = function (y) { var s = S[y]; return KK.filter(function (k) { return s[k]; }).join("."); };
        var W = OTH.W, g6 = W.on && W.g0 ? W.g0[0] : G[26], g7 = W.on && W.g0 ? W.g0[1] : G[27];
        if (g6 !== 322800)
            p.push("b26=" + g6);
        if (g7 !== (g6 !== 322800 ? g6 : 347000) || follow || W.on)
            p.push("b27=" + g7);
        [26, 27].forEach(function (y) { var k = d(y); if (k)
            p.push("k" + y + "=" + k); if (S[y].kids)
            p.push("gy" + y + "=" + S[y].kids); if (S[y].kidsDis)
            p.push("gyb" + y + "=" + S[y].kidsDis); });
        if (S[27].claim === false)
            p.push("jov=0");
        else if (S[27].late)
            p.push("jov=ev");
        if (OTH.rent)
            p.push("ber=" + OTH.rent);
        if (OTH.gyed)
            p.push("gyed=" + OTH.gyed);
        XK.forEach(function (k) { if (OTH[k] !== (XDEF[k] || 0))
            p.push("x" + k + "=" + OTH[k]); });
        if (W.on) {
            p.push("wm=" + W.mode);
            if (W.mode === "h") {
                p.push("wob=" + W.ob);
                if (W.hrs !== 174)
                    p.push("whrs=" + W.hrs);
            }
            WK.forEach(function (k) { if (W[k])
                p.push("w" + k + "=" + W[k]); });
        }
        if (OCC)
            p.push("f=" + OCC);
        return p.join("&");
    }
    function shareVis() { var b = $("shareBtn"); if (b)
        b.hidden = !shareParams(); }
    function shareInit() {
        $("shareBtn").onclick = function () {
            var url = location.origin + location.pathname + "?" + shareParams();
            function ok() { $("pdfMsg").textContent = "Link copied to the clipboard \u2013 anyone who opens it will see the calculator with your settings (it contains no name or personal data)."; }
            function fb() { $("pdfMsg").innerHTML = "Copy the link: <input type=\"text\" readonly value=\"" + url + "\" style=\"margin-top:4px\" onfocus=\"this.select()\">"; var i = $("pdfMsg").querySelector("input"); i.focus(); i.select(); }
            try {
                if (navigator.clipboard && window.isSecureContext)
                    navigator.clipboard.writeText(url).then(ok, fb);
                else
                    fb();
            }
            catch (e) {
                fb();
            }
        };
    }
    function readParams() {
        var q = new URLSearchParams(location.search), any = false, n = function (k) { var v = parseInt(q.get(k), 10); return isNaN(v) ? null : v; };
        var bb = n("brutto"), b26 = n("b26"), b27 = n("b27");
        if (bb != null) {
            G[26] = G[27] = bb;
            any = true;
        }
        if (b26 != null) {
            G[26] = b26;
            if (b27 == null)
                G[27] = b26;
            any = true;
        }
        if (b27 != null) {
            G[27] = b27;
            follow = false;
            any = true;
        }
        [26, 27].forEach(function (y) {
            var k = q.get("k" + y);
            if (k) {
                k.split(".").forEach(function (z) { if (KK.indexOf(z) >= 0) {
                    S[y][z] = true;
                    if (y === 27)
                        touched[z] = true;
                } });
                any = true;
            }
            var g = n("gy" + y);
            if (g != null) {
                S[y].kids = Math.max(0, Math.min(8, g));
                if (y === 27)
                    touched.kids = true;
                any = true;
            }
            var h = n("gyb" + y);
            if (h != null) {
                S[y].kidsDis = Math.max(0, Math.min(S[y].kids, h));
                any = true;
            }
        });
        if (q.get("jov") === "0") {
            S[27].claim = false;
            any = true;
        }
        if (q.get("jov") === "ev") {
            S[27].late = true;
            any = true;
        }
        var br = n("ber"), gd = n("gyed");
        if (br != null) {
            OTH.rent = Math.max(0, Math.min(1e8, br));
            any = true;
        }
        if (gd != null) {
            OTH.gyed = Math.max(0, Math.min(1e8, gd));
            any = true;
        }
        XK.forEach(function (k) { var v = num(q.get("x" + k)); if (k === "akr" && q.get("xakr") != null) {
            OTH.akr = Math.min(v, 1e8);
            any = true;
            return;
        } if (v) {
            if (k === "nd" || k === "kd")
                v = Math.min(31, Math.round(v));
            OTH[k] = Math.min(v, 1e8);
            any = true;
        } });
        var wm = q.get("wm");
        if (wm === "m" || wm === "h") {
            var W = OTH.W;
            W.mode = wm;
            W.ob = Math.min(num(q.get("wob")), 100000) || Math.round(G[26] / 174);
            W.hrs = Math.min(num(q.get("whrs")), 400) || 174;
            WK.forEach(function (k) { W[k] = Math.min(num(q.get("w" + k)), 400); });
            W.on = true;
            W.g0 = [cl(26, G[26]), cl(27, G[27])];
            applyW();
            any = true;
        }
        var fq = q.get("f");
        if (fq && /^\d{4}$/.test(fq)) {
            window.__occQ = fq;
            any = true;
        }
        if (q.get("gy26") && !q.get("gy27")) {
            S[27].kids = S[26].kids;
            S[27].kidsDis = S[26].kidsDis;
        }
        if (any && q.get("k26") && !q.get("k27"))
            KK.forEach(function (z) { if (S[26][z] && !touched[z])
                S[27][z] = true; });
        return any;
    }
    function nice(span, max) { var st = [1000, 2000, 5000, 10000, 20000, 25000, 50000, 100000, 200000, 500000]; for (var i = 0; i < st.length; i++)
        if (span / st[i] <= max)
            return st[i]; return 1000000; }
    function chart() {
        var R = rng(80, 60), D = R.D, o26 = R.o26, o27 = R.o27, a = R.a, b = R.b, nLo = R.nLo, nHi = R.nHi, gLo = R.gLo, gHi = R.gHi;
        var N = 80, xs = D.xs, y26 = D.y26, y27 = D.y27;
        var W = 1000, L = 88, R = 20, T = 28, X = function (g) { return L + (W - L - R) * (g - gLo) / (gHi - gLo); };
        var ticks = D.gt.map(function (g, i) { return [D.gtn[i], g]; });
        var ev = Math.max(1, Math.ceil(ticks.length / 12));
        function xaxis(yb, H) {
            var s = "";
            ticks.forEach(function (t, i) { var px = X(t[1]); s += "<line x1=\"" + px + "\" x2=\"" + px + "\" y1=\"" + T + "\" y2=\"" + yb + "\" stroke=\"#202e29\"/>"; if (i % ev === 0)
                s += "<text x=\"" + px + "\" y=\"" + (yb + 16) + "\" fill=\"#e4f4ed\" font-size=\"12.5\" font-weight=\"700\" text-anchor=\"middle\">" + grp(t[1]) + "</text><text x=\"" + px + "\" y=\"" + (yb + 31) + "\" fill=\"#94b8ac\" font-size=\"10.5\" text-anchor=\"middle\">" + grp(t[0]) + "</text>"; });
            s += "<text x=\"" + (L - 8) + "\" y=\"" + (yb + 16) + "\" fill=\"#e4f4ed\" font-size=\"11\" font-weight=\"700\" text-anchor=\"end\">gross</text><text x=\"" + (L - 8) + "\" y=\"" + (yb + 31) + "\" fill=\"#94b8ac\" font-size=\"10.5\" text-anchor=\"end\">2026-os netja</text>";
            return s;
        }
        var lo = Math.min.apply(null, y26.concat(y27)), hi = Math.max.apply(null, y26.concat(y27)), st = nice(hi - lo, 8), y0 = Math.floor(lo / st) * st, y1 = Math.ceil(hi / st) * st, H = 420, B = 66;
        if (!(y1 > y0))
            y1 = y0 + st;
        var Y = function (v) { return T + (H - T - B) * (1 - (v - y0) / (y1 - y0)); }, s = "";
        for (var v = y0; v <= y1; v += st)
            s += "<line x1=\"" + L + "\" x2=\"" + (W - R) + "\" y1=\"" + Y(v) + "\" y2=\"" + Y(v) + "\" stroke=\"#2a3a35\"/><text x=\"" + (L - 8) + "\" y=\"" + (Y(v) + 4) + "\" fill=\"#96a8a0\" font-size=\"12\" text-anchor=\"end\">" + grp(v) + "</text>";
        s += xaxis(H - B, H);
        for (var i = 0; i < N; i++) {
            var d1 = y27[i] - y26[i], d2 = y27[i + 1] - y26[i + 1];
            s += "<path d=\"M" + X(xs[i]) + " " + Y(y26[i]) + "L" + X(xs[i + 1]) + " " + Y(y26[i + 1]) + "L" + X(xs[i + 1]) + " " + Y(y27[i + 1]) + "L" + X(xs[i]) + " " + Y(y27[i]) + "Z\" fill=\"" + ((d1 + d2) >= 0 ? "#41c27a" : "#ee5d5d") + "\" opacity=\".35\"/>";
        }
        var p = function (arr) { return arr.map(function (v, i) { return (i ? "L" : "M") + X(xs[i]).toFixed(1) + " " + Y(v).toFixed(1); }).join(""); };
        s += "<path d=\"" + p(y26) + "\" fill=\"none\" stroke=\"" + C26 + "\" stroke-width=\"3\"/><path d=\"" + p(y27) + "\" fill=\"none\" stroke=\"" + C27 + "\" stroke-width=\"3\"/>";
        function dot(g, v, c, lab, dx, an) { if (g < gLo || g > gHi)
            return ""; return "<circle cx=\"" + X(g) + "\" cy=\"" + Y(v) + "\" r=\"8\" fill=\"" + c + "\" stroke=\"#ffffff\" stroke-width=\"2\"/><text x=\"" + (X(g) + dx) + "\" y=\"" + (Y(v) + 5) + "\" fill=\"" + c + "\" font-size=\"14\" font-weight=\"700\" text-anchor=\"" + an + "\">" + lab + "</text>"; }
        s += dot(G[26], a.net, C26, grp(a.net), -15, "end") + dot(G[27], b.net, C27, grp(b.net), 15, "start");
        s += "<g font-size=\"13\"><rect x=\"" + (L + 10) + "\" y=\"" + (T + 6) + "\" width=\"250\" height=\"52\" rx=\"8\" fill=\"#0d1412\" stroke=\"#2a3a35\"/><line x1=\"" + (L + 20) + "\" x2=\"" + (L + 50) + "\" y1=\"" + (T + 22) + "\" y2=\"" + (T + 22) + "\" stroke=\"" + C27 + "\" stroke-width=\"3\"/><text x=\"" + (L + 58) + "\" y=\"" + (T + 26) + "\" fill=\"#e4f4ed\">2027 net</text><line x1=\"" + (L + 20) + "\" x2=\"" + (L + 50) + "\" y1=\"" + (T + 43) + "\" y2=\"" + (T + 43) + "\" stroke=\"" + C26 + "\" stroke-width=\"3\"/><text x=\"" + (L + 58) + "\" y=\"" + (T + 47) + "\" fill=\"#e4f4ed\">2026 net</text></g>";
        s += "<text x=\"14\" y=\"14\" fill=\"#96a8a0\" font-size=\"11\">net, Ft/month</text>";
        $("ch1").setAttribute("viewBox", "0 0 1000 " + H);
        $("ch1").innerHTML = s;
        var M2 = 60, d = [], bx = D.bx;
        for (var i = 0; i < M2; i++)
            d.push(D.q27[i] - D.q26[i]);
        var dmin = Math.min.apply(null, d.concat([0])), dmax = Math.max.apply(null, d.concat([0])), st2 = nice(dmax - dmin, 6), e0 = Math.floor(dmin / st2) * st2, e1 = Math.ceil(dmax / st2) * st2;
        if (e1 === e0)
            e1 = e0 + st2;
        var H2 = 270, B2 = 66, Y2 = function (v) { return T + (H2 - T - B2) * (1 - (v - e0) / (e1 - e0)); }, s2 = "";
        for (var v = e0; v <= e1 + 1e-9; v += st2)
            s2 += "<line x1=\"" + L + "\" x2=\"" + (W - R) + "\" y1=\"" + Y2(v) + "\" y2=\"" + Y2(v) + "\" stroke=\"" + (v === 0 ? "#96a8a0" : "#2a3a35") + "\"/><text x=\"" + (L - 8) + "\" y=\"" + (Y2(v) + 4) + "\" fill=\"#96a8a0\" font-size=\"12\" text-anchor=\"end\">" + (v > 0 ? "+" : v < 0 ? "\u2212" : "") + grp(Math.abs(v)) + "</text>";
        s2 += xaxis(H2 - B2, H2);
        var bw = (W - L - R) / M2;
        for (var i = 0; i < M2; i++) {
            var v = d[i];
            s2 += "<rect x=\"" + (L + bw * i + .6) + "\" width=\"" + (bw - 1.2) + "\" y=\"" + Math.min(Y2(v), Y2(0)) + "\" height=\"" + Math.max(.5, Math.abs(Y2(v) - Y2(0))) + "\" fill=\"" + (v >= 0 ? "#41c27a" : "#ee5d5d") + "\"/>";
        }
        var dm = D.dm;
        if (G[27] >= gLo && G[27] <= gHi)
            s2 += "<line x1=\"" + X(G[27]) + "\" x2=\"" + X(G[27]) + "\" y1=\"" + T + "\" y2=\"" + (H2 - B2) + "\" stroke=\"" + C27 + "\" stroke-dasharray=\"4 4\" stroke-width=\"2\"/><circle cx=\"" + X(G[27]) + "\" cy=\"" + Y2(dm) + "\" r=\"7\" fill=\"" + C27 + "\" stroke=\"#ffffff\" stroke-width=\"2\"/><text x=\"" + Math.min(W - R - 60, Math.max(L + 60, X(G[27]))) + "\" y=\"" + (T - 8) + "\" fill=\"" + C27 + "\" font-size=\"13\" font-weight=\"700\" text-anchor=\"middle\">change in net pay at your gross salary level: " + sg(dm) + " / month</text>";
        s2 += "<text x=\"14\" y=\"14\" fill=\"#96a8a0\" font-size=\"11\">change, Ft/month</text>";
        $("ch2").setAttribute("viewBox", "0 0 1000 " + H2);
        $("ch2").innerHTML = s2;
        $("chcap").innerHTML = "<b>How to read the charts</b> The horizontal axis shows <b>gross salary</b> (top number), with the corresponding 2026 net salary below in orange; the axis runs from 90% of the lower of your two net salaries to 110% of the higher. In the upper chart, the <b style=\"color:" + C26 + "\">orange</b> line represents 2026, and the <b style=\"color:" + C27 + "\">blue</b> shows 2027 net pay at the same gross salaries; the green band indicates where you keep more in 2027, and red where you keep less. Each bar in the lower chart shows how much higher (green) or lower (red) 2027 net pay is than 2026 net pay <i>at the same gross salary</i>. The \u201Cpyramid\u201D shape comes from the new tax credit: the gain is greatest around the minimum wage (347 000 Ft) and disappears at twice the minimum wage (694 000 Ft). The dots represent your selected salaries; calculations use your selected allowances.";
    }
    var EMP = { on: true, t: "szocho", sum: "" };
    function empRate(t, nyug) { return t === "none" || nyug ? 0 : t === "kiva" ? .10 : .13; }
    function thSync() { try {
        if (window.__thSync)
            window.__thSync();
    }
    catch (e) { } }
    var SOR = { wage: "Sheet A, pages 1\u20134.", mom: "23\u201324., 29.", u25: "28.", pers: "30.", first: "31.", fam: "33., 38.", sum: "22.", base: "32., 40.", jk: "35." };
    function steps() {
        var a = curNet(26), b = curNet(27), rows = [];
        function row(sor, l, x, y, note, sum) { rows.push("<tr class=\"" + (sum ? "sum" : "") + "\"><td class=\"sor\">" + (sor || "") + "</td><td class=\"tet\">" + l + (note ? "<br><span class=\"n\">" + note + "</span>" : "") + "</td><td>" + (x === null ? "\u2014" : grp(x)) + "</td><td>" + (y === null ? "\u2014" : grp(y)) + "</td><td class=\"" + (x !== null && y !== null && y - x > 0 ? "up" : y - x < 0 ? "dn" : "") + "\">" + (x !== null && y !== null ? sg(y - x).replace(/[\s\u00a0]Ft/, "") : "") + "</td></tr>"); }
        var any = function (k) { return a[k] || b[k]; };
        row(SOR.wage, "1. Monthly gross pay", a.g, b.g, "", 1);
        row("", "2. Calculated personal income tax (15%)", a.t0, b.t0, "Szja tv. 8. \u00A7");
        row("new", "3. \u2212 Tax credit", 0, b.cr, "Szja tv. 33. \u00A7, 49. \u00A7 (2), effective from 2027.01.01: 6% of pay up to the minimum wage, tapering above it; not available in 2026");
        if (any("mom"))
            row(SOR.mom, "4. \u2212 Tax relief for mothers", a.mom, b.mom, "2027: Szja tv. 39\u201342. \u00A7 (order: 44. \u00A7 (1)), effective from 2027.01.01, tax on earned income up to 1 M Ft per month; 2026: Szja tv. 29/D. \u00A7 (4+ children), 2025. \u00E9vi XV., XIV., XIII. tv. (order: Szja tv. 29/H. \u00A7 (1)), effective until 2026.12.31, without a cap");
        if (any("u25"))
            row(SOR.u25, "5. \u2212 Tax relief for young people under 25", a.u25, b.u25, "2027: Szja tv. 43. \u00A7, effective from 2027.01.01; 2026: Szja tv. 29/F. \u00A7, effective until 2026.12.31 \u2013 up to the tax on average earnings (based on 715 765 Ft in 2026, 745 500 Ft in 2027)");
        if (any("pers"))
            row(SOR.pers, "6. \u2212 Personal tax relief", a.pers, b.pers, "2027: Szja tv. 43/A. \u00A7 (3), effective from 2027.01.01 \u2013 5% of the minimum wage, rounded to 100 Ft; 2026: Szja tv. 29/E. \u00A7, effective until 2026.12.31 \u2013 deducted from the tax base, tax saving of 16 140 Ft");
        if (any("first"))
            row(SOR.first, "7. \u2212 Tax relief for first-time married couples", a.first, b.first, "2027: Szja tv. 38. \u00A7, effective from 2027.01.01; 2026: Szja tv. 29/C. \u00A7, effective until 2026.12.31 \u2013 5 000 Ft/month, for up to 24 months");
        if (a.famD || b.famD)
            row(SOR.fam, "8. \u2212 Family tax relief (portion covered by personal income tax)", a.fam, b.fam, "2027: Szja tv. 36. \u00A7 (2)\u2013(3), 44. \u00A7 (1) h), effective from 2027.01.01: 20/40/66 thousand Ft per dependant, +20 thousand Ft for a chronically ill/disabled child; 2026: Szja tv. 29/A. \u00A7, effective until 2026.12.31, deducted from the tax base");
        row("", "9. Personal income tax payable", a.szja, b.szja, "", 1);
        row("", "10. Employee social security contribution (18,5%)", a.tbFull, b.tbFull, (S[26].nyug || S[27].nyug) ? "not applicable to pensioners" : "");
        if (a.famD || b.famD)
            row(SOR.jk, "11. \u2212 Family contribution allowance", a.tbRel, b.tbRel, "family allowance not used against personal income tax (Szja tv. 49. \u00A7 (3), effective from 2027.01.01; Tbj. 34. \u00A7)");
        row("", "12. Social security contribution payable", a.tb, b.tb, "", 1);
        row("", "13. NET PAY", a.net, b.net, "gross \u2212 personal income tax \u2212 social security contribution", 1);
        if (EMP.on) {
            var er = { szocho: [.13, .13, "Social contribution tax (13%)"], kiva: [.10, .10, "Small business tax on wages (10%)"], none: [0, 0, "Employer tax and contributions (none)"] }[EMP.t], e26 = a.g * empRate(EMP.t, S[26].nyug), e27 = b.g * empRate(EMP.t, S[27].nyug);
            rows.push("<tr class=\"emph\"><td></td><td class=\"tet\" colspan=\"4\"><b>Employer side</b> <span class=\"n\">(2027: the laws promulgated in Magyar K\u00F6zl\u00F6ny 2026/183. do not change the 13% social contribution tax (szocho) rate or the 10% small business tax (kiva) rate)</span></td></tr>");
            row("", "14. " + er[2], e26, e27, EMP.t === "kiva" ? "the small business tax (KIVA) base is personnel payments; we do not include the profit component" + ((S[26].nyug || S[27].nyug) ? "; the salary of an employee receiving a pension in their own right is not subject to contributions under Tbj., so it is not included in the kiva tax base (Katv. 20. \u00A7 (2) a); Tbj. 4. \u00A7 11., 6. \u00A7 (1))" : "") : EMP.t === "none" ? "e.g. exempt employment or employment eligible for relief" : "Szocho tv. 2. \u00A7 (1)" + ((S[26].nyug || S[27].nyug) ? "; the employer does not pay social contribution tax for an employee receiving a pension in their own right (Szocho tv. 5. \u00A7 (1) g))" : ""));
            row("", "15. TOTAL EMPLOYER COST", a.g + e26, b.g + e27, "gross salary + employer public charges", 1);
            row("", "16. STATE TAX AND CONTRIBUTION REVENUE", a.szja + a.tb + e26, b.szja + b.tb + e27, "personal income tax + social security contribution + employer public charges", 1);
            var dC = (b.g + e27) - (a.g + e26), dS = (b.szja + b.tb + e27) - (a.szja + a.tb + e26);
            EMP.sum = "<div class=\"empsum\"><div class=\"es " + (dC > 0 ? "dn" : "up") + "\"><small>Monthly cost to your employer</small><b>" + sg(dC) + "</b><span>" + (a.g + e26 ? pct(dC / (a.g + e26) * 100) : "") + " \u00B7 annually " + sg(dC * 12) + "</span></div><div class=\"es " + (dS >= 0 ? "up" : "dn") + "\"><small>Monthly revenue for the state</small><b>" + sg(dS) + "</b><span>" + (dS < 0 ? "less income" : "more income") + " \u00B7 annually " + sg(dS * 12) + "</span></div><div class=\"es " + (b.net - a.net >= 0 ? "up" : "dn") + "\"><small>Your monthly amount</small><b>" + sg(b.net - a.net) + "</b><span>" + pct(a.net ? (b.net / a.net - 1) * 100 : 0) + " \u00B7 annually " + sg((b.net - a.net) * 12) + "</span></div></div>";
        }
        else
            EMP.sum = "";
        $("empSum").innerHTML = EMP.sum;
        $("steps").innerHTML = "<tr><th class=\"sor\">Line*</th><th style=\"text-align:left\">Item</th><th>2026</th><th>2027</th><th>Change</th></tr>" + rows.join("") + "<tr><td colspan=\"5\" class=\"n\" style=\"text-align:left;white-space:normal;color:var(--mut);font-size:12px\">* Line number on the 25SZJA (2553) return for the 2025 tax year (the 26SZJA form is not yet available). Line numbers and the structure of the form for the 2027 tax year may differ because, under the new rules, reliefs are applied as tax reliefs; \u201Cnew\u201D, \u201C\u2014\u201D and blank entries mean there is no separate or identifiable line in 25SZJA.</td></tr>";
    }
    function annualView() {
        var o = opts(27), o26 = opts(26), g = G[27], LR = LRnow();
        if (LR)
            o.claim = true;
        var A27 = annual(o, Array(12).fill(g), 2027), A26 = annual(o26, Array(12).fill(G[26]), 2026);
        var h = "<table class=\"t\"><tr><th>Annual summary (12 months, unchanged salary)</th><th>2026</th><th>2027</th><th>Change (Ft)</th><th>Change (%)</th></tr>";
        function r(l, x, y) { var c = y - x > 0 ? "up" : y - x < 0 ? "dn" : ""; h += "<tr><td>" + l + "</td><td>" + grp(x) + "</td><td>" + grp(y) + "</td><td class=\"" + c + "\">" + sg(y - x).replace(/ Ft/, "") + "</td><td class=\"" + c + "\">" + (x ? pct((y / x - 1) * 100) : "\u2013") + "</td></tr>"; }
        var n26 = curNet(26), n27 = curNet(27);
        r("Annual gross pay", G[26] * 12, G[27] * 12);
        r("Annual personal income tax", A26.szja, A27.szja);
        r("Annual social security contribution", n26.tb * 12, n27.tb * 12);
        r("Annual net pay" + (LR ? " (monthly payments)" : ""), n26.net * 12, n27.net * 12);
        if (LR) {
            r("+ Year-end refund* (tax credit claimed in the tax return)", 0, LR.total);
            r("Total annual net pay after filing the tax return", n26.net * 12, n27.net * 12 + LR.total);
        }
        h += "</table>";
        if (LR)
            h += "<p class=\"small\">* You claim the tax credit at year-end: of this, " + ft(LR.szja) + " as a personal income tax difference" + (LR.jk ? ", " + ft(LR.jk) + " as a family contribution allowance difference (Tbj. 81. \u00A7 (2), (4) b))" : "") + " is refundable. The refund is paid after the tax return has been processed.</p>";
        var ms = monthlySum(opts(27), Array(12).fill(g), 2027);
        h += "<h3 style=\"margin:16px 0 6px;font-size:15px;color:var(--gold)\">Sample personal income tax return, 2027 tax year <span class=\"small\">(illustrative; not the official form; line numbers refer to the lines of 25SZJA (2553))</span></h3><table class=\"t\"><tr><th class=\"sor\">Line*</th><th style=\"text-align:left\">Item</th><th>Amount (Ft)</th></tr>" +
            [[SOR.wage, "Receipts (income) from employment", A27.W], [SOR.sum, "Total income included in the consolidated tax base", A27.W], ["", "Calculated tax (15%)", A27.t0], ["new", "\u2212 Tax credit", A27.cr], [SOR.mom + " / " + SOR.u25 + " / " + SOR.pers + " / " + SOR.first, "\u2212 Allowances for mothers, under-25s, personal allowance and newlyweds", A27.mom + A27.u25 + A27.pers + A27.first], [SOR.fam, "\u2212 Family allowance (portion usable against personal income tax)", A27.fam], ["", "= Personal income tax payable according to the annual return", A27.szja], ["", "\u2212 Personal income tax advances deducted during the year (monthly settlement)", ms], ["", "= Difference (0 because the monthly salary is unchanged)", A27.szja - ms]].map(function (x) { return "<tr><td class=\"sor\">" + x[0] + "</td><td class=\"tet\">" + x[1] + "</td><td>" + grp(x[2]) + "</td></tr>"; }).join("") + "<tr><td colspan=\"3\" class=\"n\" style=\"text-align:left;white-space:normal;color:var(--mut);font-size:12px\">* Lines of the 25SZJA (2553) return for the 2025 tax year; 26SZJA is not yet available. The lines on the 2027 form may differ (under the new law, reliefs operate as tax reliefs). \u201CNew\u201D and blank entries mean there is no identifiable line.</td></tr></table>";
        $("annual").innerHTML = h;
        scen(o, g);
    }
    function scen(o, g) {
        var m = function (arr) { return monthlySum(o, arr, 2027); };
        function two() { var s = calc(o, g / 2, 2027).szja; var o2 = { claim: o.claim, nonwage: o.nonwage }; s += calc(o2, g / 2, 2027).szja; return s * 12; }
        var items = [];
        var A = annual(o, Array(12).fill(g), 2027);
        items.push(["Two employers at the same time", "From both employers " + ft(g / 2) + "/month is received. Both apply the tax credit and one applies the allowances, but in the annual reconciliation the month counts as one eligible month and the pay amounts are added together.", two(), A.szja]);
        var f = [];
        for (var i = 0; i < 12; i++)
            f.push(i % 2 ? g * 1.4 : g * 0.6);
        var Bf = annual(o, f, 2027);
        items.push(["Variable pay", "In one month " + ft(g * 0.6) + ", in the other " + ft(g * 1.4) + " (average: " + ft(g) + "). Monthly withholding assesses the tax credit against that month's pay; the annual reconciliation uses the annual amount.", m(f), Bf.szja]);
        var c = [0, 0, 0, 0, 0, 0, g, g, g, g, g, g];
        var Cf = annual(o, c, 2027);
        var anyK = !!(o.mom || o.u25 || o.pers || o.first || A.famD > 0);
        items.push(["Starting or ending during the year", "Wages for only 6 months (" + ft(g) + "). For the tax credit, only months for which pay is due count as eligible months, so the annual limit covers 6 months (Szja tv. 33. \u00A7 (3), effective from 2027.01.01)." + (anyK ? " We use 12 eligible months for your selected allowances: any amount that could not be deducted in months without pay is applied against the tax on your 6 months of pay in the annual reconciliation." : ""), m(c), Cf.szja]);
        var d = [];
        for (var i = 0; i < 11; i++)
            d.push(g);
        d.push(g * 3);
        var Df = annual(o, d, 2027);
        var crOn = S[27].claim !== false && !o.nonwage, M2 = 2 * P.y27.mw;
        items.push(["December bonus", "11 months " + ft(g) + ", decemberben " + ft(g * 3) + " (including the bonus). " + (crOn ? "In the monthly withholding for December\u2019s salary, " + (g * 3 >= M2 ? "not eligible" : "lower entitlement") + " tax credit; the annual reconciliation compares it with annual pay, and " + (Df.cr > 0.5 ? ft(Df.cr) + " tax credit is granted." : "no tax credit is available at this annual salary level.") : "Calculated without the tax credit."), m(d), Df.szja]);
        var f2 = [];
        for (var i = 0; i < 12; i++)
            f2.push(i === 5 ? g * 4 : g);
        var Ff = annual(o, f2, 2027);
        items.push(["Summer bonus", "11 months " + ft(g) + ", in June " + ft(g * 4) + ". " + (crOn ? "In the monthly withholding for the bonus month, " + (g * 4 >= M2 ? "none" : "less is") + " tax credit, whereas the annual reconciliation considers the whole year." : "Calculated without the tax credit; the annual reconciliation considers the whole year."), m(f2), Ff.szja]);
        var h2 = [];
        for (var i = 0; i < 12; i++)
            h2.push(i < 3 ? 0 : g);
        var Hf = annual(o, h2, 2027);
        items.push(["Three months without pay", "No wages from January\u2013March (e.g. unpaid leave), then " + ft(g) + ". There are 9 eligible months, so the annual tax credit limit is also lower.", m(h2), Hf.szja]);
        var k2 = [];
        for (var i = 0; i < 12; i++)
            k2.push(i % 3 === 2 ? g * 2.2 : g * 0.4);
        var Kf = annual(o, k2, 2027);
        items.push(["Pay settled quarterly", "For two months " + ft(g * 0.4) + ", in the third " + ft(g * 2.2) + " (e.g. a commission-based role). " + (crOn ? "More in low-pay months, and in high-pay months " + (g * 2.2 >= M2 ? "semmi" : "less") + " tax credit is available each month." : "Calculated without the tax credit."), m(k2), Kf.szja]);
        var jkN = A.famD > 0 && !o.nyug ? "<p class=\"small\">This compares personal income tax only: the annual reconciliation of family contribution relief (Tbj. 81. \u00A7) is not included in this figure, so the actual difference may vary.</p>" : "";
        $("scen").innerHTML = items.map(function (x) { var diff = x[2] - x[3]; var t = Math.abs(diff) < 50 ? "No material difference." : diff > 0 ? "Based on the annual reconciliation, <b class=\"up\">" + ft(diff) + "</b> refundable." : "Based on the annual reconciliation, <b class=\"dn\">" + ft(-diff) + "</b> in additional tax payable."; return "<div class=\"card\"><h4>" + x[0] + "</h4><p>" + x[1] + "</p><p>Total monthly deductions: " + ft(x[2]) + "</p><p>Personal income tax based on annual assessment: " + ft(x[3]) + "</p><p>" + t + "</p>" + jkN + "</div>"; }).join("");
        $("scen").innerHTML += "<div class=\"card warnc\"><h4>\u26A0 Too much tax credit claimed during the year</h4><p>If you receive more tax credit during the year than your annual wages entitle you to (e.g. you claim it from two employers, your salary rises during the year, or it is applied to ineligible income), you must pay the difference in your annual tax return. A shortfall penalty \u2013 12% of the payment shortfall \u2013 is payable if you requested the tax credit in your tax advance declaration without a legal basis despite the circumstances at the time of the declaration, and the resulting payment shortfall exceeds 50 000 Ft (Szja tv. 48. \u00A7 (4) b), effective from 2027.01.01). If unsure, claim it from only one employer during the year, or choose to claim it at year-end.</p></div>";
    }
    function calSvg() {
        var d = new Date(), y = d.getFullYear(), m = d.getMonth(), t = d.getDate(), off = (new Date(y, m, 1).getDay() + 6) % 7, dim = new Date(y, m + 1, 0).getDate(), w = CALC_LANG === "en" ? ["M", "T", "W", "T", "F", "S", "S"] : ["H", "K", "Sz", "Cs", "P", "Sz", "V"], rows = Math.ceil((off + dim) / 7), H = 22 + rows * 13;
        var s = "<svg viewBox=\"0 0 196 " + H + "\" aria-hidden=\"true\" font-family=\"Inter,Arial,sans-serif\"><defs><linearGradient id=\"cal-g\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#9fefd4\" stop-opacity=\".95\"/><stop offset=\".45\" stop-color=\"#4fe0b0\" stop-opacity=\".92\"/><stop offset=\"1\" stop-color=\"#2aae82\" stop-opacity=\".95\"/></linearGradient><linearGradient id=\"cal-h\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#ffffff\" stop-opacity=\".55\"/><stop offset=\"1\" stop-color=\"#ffffff\" stop-opacity=\"0\"/></linearGradient></defs><rect width=\"196\" height=\"" + H + "\" rx=\"12\" fill=\"url(#cal-g)\"/><rect x=\"1\" y=\"1\" width=\"194\" height=\"" + (H / 2) + "\" rx=\"11\" fill=\"url(#cal-h)\"/><rect x=\".5\" y=\".5\" width=\"195\" height=\"" + (H - 1) + "\" rx=\"11.5\" fill=\"none\" stroke=\"#ffffff\" stroke-opacity=\".7\"/>";
        w.forEach(function (l, i) { s += "<text x=\"" + (16 + 27.4 * i) + "\" y=\"14\" text-anchor=\"middle\" font-size=\"10\" font-weight=\"700\" fill=\"" + (i < 5 ? "#ffffff" : "#e7fbf4") + "\" fill-opacity=\"" + (i < 5 ? 1 : .8) + "\">" + l + "</text>"; });
        s += "<path d=\"M7 18H189\" stroke=\"#ffffff\" stroke-opacity=\".55\" stroke-width=\"1\"/>";
        for (var i = 1; i <= dim; i++) {
            var p = off + i - 1, c = p % 7, r = Math.floor(p / 7), x = 16 + 27.4 * c, yy = 30.5 + 13 * r;
            if (i === t)
                s += "<rect x=\"" + (x - 10.5) + "\" y=\"" + (yy - 10) + "\" width=\"21\" height=\"13\" rx=\"4\" fill=\"#ffffff\"/>";
            s += "<text x=\"" + x + "\" y=\"" + yy + "\" text-anchor=\"middle\" font-size=\"10.5\" font-weight=\"" + (i === t ? 800 : 600) + "\" fill=\"" + (i === t ? "#1d9e73" : c === 6 ? "#ffd0d4" : "#ffffff") + "\">" + i + "</text>";
        }
        return s + "</svg>";
    }
    function clockTick() { var d = new Date(), z = function (n) { return ("0" + n).slice(-2); }, t = z(d.getHours()) + ":" + z(d.getMinutes()) + ":" + z(d.getSeconds()); ["clkT", "clkT2"].forEach(function (i) { var e = $(i); if (e)
        e.textContent = t; }); $("clkD").textContent = d.toLocaleDateString("en-GB", { year: "numeric", month: "long", day: "numeric" }); $("clkW").textContent = d.toLocaleDateString("en-GB", { weekday: "long" }); }
    function headInit() {
        var d = new Date();
        $("cc").innerHTML = "<span class=\"calw\" role=\"img\" aria-label=\"Calendar\">" + calSvg() + "</span><div class=\"clk\"><b id=\"clkT\"></b><small id=\"clkD\"></small><small id=\"clkW\"></small></div>";
        var lb = document.querySelector(".logobar .in");
        if (lb && !$("clkT2")) {
            var m = document.createElement("div");
            m.className = "lbclk";
            m.setAttribute("aria-hidden", "true");
            m.innerHTML = "<b id=\"clkT2\"></b>";
            lb.appendChild(m);
            if ("IntersectionObserver" in window)
                trackIntersectionObserver(function (es) { host.classList.toggle("clkup", !es[0].isIntersecting); }, { rootMargin: "-80px 0px 0px 0px" }).observe($("cc"));
        }
        clockTick();
        trackInterval(clockTick, 1000);
        var lastDay = d.getDate();
        trackInterval(function () { var n = new Date(); if (n.getDate() !== lastDay) {
            lastDay = n.getDate();
            $("cc").firstChild.innerHTML = calSvg();
        } }, 60000);
    }
    function snap() { var f = {}; ["nick", "stMegye", "stKer", "stKor", "stNem"].forEach(function (i) { f[i] = $(i).value; }); return JSON.stringify({ S: S, t: touched, G: G, f: follow, v: f, m: [MAP.lvl, MAP.megye, MAP.jaras], x: OTH, o: MS.feor, e: EMP, L: MAP.L }); }
    function restore(j) { var o = JSON.parse(j); S = o.S; if (o.x) {
        OTH = othDef();
        for (var kx in o.x)
            if (kx !== "W")
                OTH[kx] = o.x[kx];
        if (o.x.W)
            for (var kw in o.x.W)
                OTH.W[kw] = o.x.W[kw];
    } xSync(true); touched = o.t; G = o.G; follow = o.f; Object.keys(o.v).forEach(function (i) { $(i).value = o.v[i]; }); MAP.lvl = o.m[0]; MAP.megye = o.m[1]; MAP.jaras = o.m[2]; if (o.e) {
        EMP = o.e;
        empSync();
    } if (o.L) {
        MAP.L = o.L;
        laySync();
    } occSet(o.o || null, true); drawMap(); refreshBoxes(); render(); shareVis(); toast("Previous setting restored.", null, null, 2000); }
    function empSync() { var c = $("empOn"); if (c)
        c.checked = EMP.on; var sg = $("empSeg"); if (sg)
        sg.querySelectorAll("button").forEach(function (x) { x.classList.toggle("on", x.dataset.e === EMP.t); }); try {
        steps();
    }
    catch (e) { } }
    function laySync() { var l = $("layers"); if (l)
        l.querySelectorAll("[data-ly]").forEach(function (c) { c.checked = !!MAP.L[c.dataset.ly]; }); }
    function resetAll() {
        var sn = snap();
        S = { 26: { kids: 0, kidsDis: 0 }, 27: { kids: 0, kidsDis: 0, claim: true } };
        touched = {};
        G = { 26: 322800, 27: 347000 };
        follow = false;
        QK.t27 = false;
        OTH = othDef();
        xSync(true);
        HZ = { on: false, g26: 0, g27: null, k: "", a27: null };
        ["nick", "stMegye", "stKer", "stKor", "stNem"].forEach(function (i) { $(i).value = ""; });
        $("pdfMsg").textContent = "";
        MAP.lvl = 0;
        MAP.megye = null;
        MAP.jaras = null;
        MAP.L = { megye: true, jaras: false, telep: false };
        laySync();
        EMP = { on: true, t: "szocho", sum: "" };
        empSync();
        ["leadMail", "leadN"].forEach(function (i) { var e = $(i); if (e)
            e.value = ""; });
        var lo = $("leadOk");
        if (lo)
            lo.checked = false;
        document.querySelectorAll("details[open]").forEach(function (d) { if (d.id === "secOth")
            d.open = false; });
        try {
            if (location.search)
                history.replaceState(null, "", location.pathname + location.hash);
        }
        catch (e) { }
        window.__occQ = null;
        occSet(null, true);
        drawMap();
        refreshBoxes();
        render();
        shareVis();
        ["bx26", "bx27", "chgCard"].forEach(function (i) { var e = $(i); e.classList.remove("flash"); void e.offsetWidth; e.classList.add("flash"); });
        toast("Default setting restored.", "Undo", function () { restore(sn); }, 3000);
    }
    function init() {
        window.__rerender = function () { render(); };
        headInit();
        try {
            engInit();
        }
        catch (e) { }
        try {
            leadInit();
        }
        catch (e) { }
        buildSliders();
        buildBoxes(26);
        buildBoxes(27);
        var fromUrl = readParams();
        xInit();
        listen(document, "click", function (e) { var b = e.target.closest && e.target.closest(".crseg button"); if (!b || b.disabled)
            return; var g = b.parentNode.dataset.cr, v = b.dataset.v === "1"; if (g === "claim")
            S[27].claim = v;
        else
            S[27].late = v; try {
            engEv("jovairas:" + g + (v ? "1" : "0"));
        }
        catch (x) { } refreshBoxes(); render(); stat(); });
        listen(document, "change", function (e) {
            var t = e.target, bx = t.closest && t.closest(".bx");
            if (t.matches("select[data-f]")) {
                var y = +t.dataset.y, f = t.dataset.f, v = +t.value;
                if (f === "kids") {
                    setKey(y, "kids", v);
                    if (y === 26 && !touched.kids)
                        S[27].kidsDis = Math.min(S[27].kidsDis, v);
                    S[y].kidsDis = Math.min(S[y].kidsDis, v);
                }
                else
                    setKey(y, f, v);
                refreshBoxes();
                render();
                stat();
                return;
            }
            if (bx && bx.dataset.k && t.matches("input[type=checkbox]")) {
                var y = +bx.dataset.y, k = bx.dataset.k, on = t.checked;
                if (k === "claim") {
                    S[27].claim = on;
                }
                else {
                    var grp2 = ["m3", "m2", "m30"];
                    if (on && grp2.indexOf(k) >= 0)
                        grp2.forEach(function (z) { if (z !== k) {
                            S[y][z] = false;
                            if (y === 26 && !touched[z])
                                S[27][z] = false;
                        } });
                    if (on && k === "u25") {
                        S[y].nyug = false;
                        if (y === 26 && !touched.nyug)
                            S[27].nyug = false;
                    }
                    if (on && k === "nyug") {
                        S[y].u25 = false;
                        if (y === 26 && !touched.u25)
                            S[27].u25 = false;
                    }
                    setKey(y, k, on);
                }
                refreshBoxes();
                render();
                stat();
            }
        });
        $("reset").onclick = resetAll;
        $("empOn").onchange = function () { EMP.on = this.checked; steps(); thSync(); };
        $("empSeg").onclick = function (e) { var b = e.target.closest("button"); if (!b)
            return; EMP.t = b.dataset.e; this.querySelectorAll("button").forEach(function (x) { x.classList.toggle("on", x === b); }); if (!EMP.on) {
            EMP.on = true;
            $("empOn").checked = true;
        } steps(); thSync(); };
        $("stOff").onchange = function () { $("stOk").checked = !this.checked; };
        occInit();
        $("pSameG").onclick = function () { if (OTH.W.on)
            wDetach(); follow = true; G[27] = cl(27, G[26]); upd(); };
        $("pSameN").onclick = function () { setNet(27, curNet(26).net); upd(); };
        var mh = "<option value=\"\">select\u2026</option>";
        MEGYEK.forEach(function (m) { mh += "<option>" + m + "</option>"; });
        $("stMegye").innerHTML = mh;
        var kh = "<option value=\"\">district\u2026</option>";
        for (var i = 1; i <= 23; i++)
            kh += "<option>" + ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII", "XVIII", "XIX", "XX", "XXI", "XXII", "XXIII"][i - 1] + ". district</option>";
        $("stKer").innerHTML = kh;
        $("stMegye").onchange = function () { stat(); mapFocus(this.value); };
        $("stKer").onchange = stat;
        $("stKor").onchange = stat;
        $("stNem").onchange = stat;
        hzInit();
        try {
            shInit();
        }
        catch (e) { }
        try {
            aktView();
        }
        catch (e) { }
        qkInit();
        var md = lsGet("nb27_mode");
        setMode(fromUrl ? "f" : (md || (embedded() ? "f" : "s")), false);
        refreshBoxes();
        render();
        texts();
        mapCtlInit();
        mapInit();
        enhance();
        stepInit();
        mbarInit();
        popInit();
        shareInit();
        shareVis();
        listen($("nick"), "input", function () { $("pdfMsg").textContent = ""; });
        var Qp = new URLSearchParams(location.search);
        if (Qp.get("pdfnow") === "1") {
            trackTimeout(pdfNow, 0);
        }
        else if (Qp.get("honnan") === "beagyazas")
            toast("You can continue here on xlntbi.hu with the same settings. The PDF opened in a separate tab.", null, null, 6000);
        else if (shLanding()) { }
        else if (fromUrl)
            toast("The calculator opened with the settings from the link.", "Default settings", resetAll, 5000);
    }
    var MEGYEK = ["B\u00E1cs-Kiskun", "Baranya", "B\u00E9k\u00E9s", "Borsod-Aba\u00FAj-Zempl\u00E9n", "Budapest", "Csongr\u00E1d-Csan\u00E1d", "Fej\u00E9r", "Gy\u0151r-Moson-Sopron", "Hajd\u00FA-Bihar", "Heves", "J\u00E1sz-Nagykun-Szolnok", "Kom\u00E1rom-Esztergom", "N\u00F3gr\u00E1d", "Pest", "Somogy", "Szabolcs-Szatm\u00E1r-Bereg", "Tolna", "Vas", "Veszpr\u00E9m", "Zala"];
    function stat() { }
    function engInit() { }
    function engEv() { }
    function engSend() { }
    function leadInit() { }
    var MAP = { lvl: 0, megye: null, jaras: null, data: {}, L: { megye: true, jaras: false, telep: false }, cur: null, curN: null };
    var STOPS = [[0, "#7a0c1e"], [.17, "#c8202f"], [.34, "#f09a9a"], [.5, "#ffffff"], [.67, "#a8e0b0"], [.84, "#3fae5f"], [1, "#0b6b34"]];
    var MIN = 400000, MAX = 1000000, MS = { feor: null, m26: null, F: null, chg: false };
    var FLOOR = { 2025: { mw: 290800, gm: 348800 }, 2026: { mw: P.y26.mw, gm: P.y26.gm } };
    function scl() { var r = ratio(), lo = Math.max(MIN * r, flo(2025)), hi = Math.max(MAX * r, lo + 100000); return [lo, hi]; }
    function mn() { return MIN; }
    function mx() { return MAX; }
    function ratio() { return MS.feor && MS.F ? MS.feor[2] / MS.F.avg : 1; }
    function flo(yr) { if (!MS.feor)
        return 0; var f = FLOOR[yr]; return MS.feor[0].charAt(0) === "9" ? f.mw : f.gm; }
    function est(v, yr) { if (v == null)
        return null; if (!MS.feor)
        return v; return Math.max(v * ratio(), flo(yr)); }
    function floored(v, yr) { return !!(MS.feor && v != null && v * ratio() < flo(yr)); }
    function v26(p, N) { var M = MS.m26; if (!M)
        return null; if (N === "bp")
        return M.bp[p.k]; if (N === "jaras")
        return M.j[p.n]; if (N === "telep")
        return p.n === "Budapest" ? M.j.Budapest : M.j[p.j]; return null; }
    function v25j(p, N) { var M = MS.m26; if (!M)
        return null; if (N === "jaras")
        return p.v; if (N === "telep") {
        if (!M.j25)
            return null;
        return p.n === "Budapest" ? M.j25.Budapest : M.j25[p.j];
    } return null; }
    function mval(p, N) { return est(p.v, N === "bp" ? 2026 : 2025); }
    function col(v) { if (v == null)
        return "#3a4642"; var S = scl(), lo = S[0], hi = S[1], t = Math.max(0, Math.min(1, (v - lo) / (hi - lo))); for (var i = 1; i < STOPS.length; i++)
        if (t <= STOPS[i][0]) {
            var a = STOPS[i - 1], b = STOPS[i], u = (t - a[0]) / (b[0] - a[0]);
            return mix(a[1], b[1], u);
        } return STOPS[STOPS.length - 1][1]; }
    function mix(a, b, u) { var p = function (h, i) { return parseInt(h.substr(1 + 2 * i, 2), 16); }; var r = "#"; for (var i = 0; i < 3; i++) {
        var v = Math.round(p(a, i) + (p(b, i) - p(a, i)) * u);
        r += ("0" + v.toString(16)).slice(-2);
    } return r; }
    function mapInit() {
        legend();
        var bar = $("lgbar");
        var st = STOPS.map(function (s) { return s[1] + " " + (s[0] * 100) + "%"; }).join(",");
        var dir = window.matchMedia("(max-width:720px)").matches ? "90deg" : "0deg";
        bar.style.background = "linear-gradient(" + dir + "," + st + ")";
        listen($("layers"), "change", function (e) { var n = e.target.dataset.ly; if (!n)
            return; MAP.L[n] = e.target.checked; if (!MAP.L.megye && !MAP.L.jaras && !MAP.L.telep) {
            MAP.L.megye = true;
            this.querySelector("[data-ly=megye]").checked = true;
        } drawMap(); });
        drawMap();
    }
    function legend() { var S = scl(), h = ""; for (var i = 0; i <= 6; i++) {
        var v = Math.round((S[0] + (S[1] - S[0]) * i / 6) / 1000) * 1000;
        h += "<div class=\"lgtick\" style=\"--y:" + ((1 - i / 6) * 100) + "%;--x:" + (i / 6 * 100) + "%\">" + (i === 0 ? "\u2264 " : "") + grp(v) + (i === 6 ? " \u2264" : "") + "</div>";
    } $("lgbar").innerHTML = h; }
    function loadAux(n, cb) { if (window.__T && window.__T[n]) {
        cb(window.__T[n]);
        return;
    } var sc = document.createElement("script"); sc.src = "/calculator-assets/netto-ber-2027/map/" + n + ".js?v=" + TV; sc.onload = function () { cb(window.__T && window.__T[n]); }; sc.onerror = function () { $("mapNote").textContent = "Map data could not be loaded: the local " + n + ".js file is missing from the calculator folder."; cb(null); }; document.head.appendChild(sc); }
    function loadLvl(n, cb) {
        if (MAP.data[n]) {
            cb();
            return;
        }
        function ok() { MAP.data[n] = window.__T[n].features; cb(); }
        if (window.__T && window.__T[n]) {
            ok();
            return;
        }
        var sc = document.createElement("script");
        sc.src = "/calculator-assets/netto-ber-2027/map/" + n + ".js?v=" + TV;
        sc.onload = ok;
        sc.onerror = function () { $("mapNote").textContent = "Map data could not be loaded: the local " + n + ".js file is missing from the calculator folder."; };
        document.head.appendChild(sc);
    }
    function loadMany(a, cb) { var i = 0; (function nx() { if (i >= a.length) {
        cb();
        return;
    } loadLvl(a[i++], nx); })(); }
    function centroid(g) { var x = 0, y = 0, a = 0, polys = g.type === "Polygon" ? [g.coordinates] : g.coordinates; polys.forEach(function (pl) { var r = pl[0]; for (var i = 0, j = r.length - 1; i < r.length; j = i++) {
        var f = r[j][0] * r[i][1] - r[i][0] * r[j][1];
        a += f;
        x += (r[j][0] + r[i][0]) * f;
        y += (r[j][1] + r[i][1]) * f;
    } }); if (!a) {
        var b = bbox([{ geometry: g }]);
        return [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2];
    } return [x / (3 * a), y / (3 * a)]; }
    function bbox(fs) { var x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; fs.forEach(function (f) { walk(f.geometry, function (p) { if (p[0] < x0)
        x0 = p[0]; if (p[0] > x1)
        x1 = p[0]; if (p[1] < y0)
        y0 = p[1]; if (p[1] > y1)
        y1 = p[1]; }); }); return [x0, y0, x1, y1]; }
    function walk(g, fn) { var c = g.coordinates; if (g.type === "Polygon")
        c.forEach(function (r) { r.forEach(fn); });
    else
        c.forEach(function (pl) { pl.forEach(function (r) { r.forEach(fn); }); }); }
    var tok = 0, TV = "3.6";
    function drawMap() {
        var lvl = MAP.lvl, names, fillN, bd = [];
        if (lvl === 0) {
            var ch = ["megye", "jaras", "telep"].filter(function (n) { return MAP.L[n]; });
            names = ch;
            fillN = ch[ch.length - 1];
            bd = ch.slice(0, -1);
        }
        else if (lvl === 1) {
            fillN = MAP.megye === "Budapest" ? "bp" : "jaras";
            names = [fillN];
        }
        else {
            fillN = "telep";
            names = ["telep"];
        }
        var my = ++tok;
        $("mapNote").textContent = fillN === "telep" ? "Loading municipality layer\u2026" : "";
        function go() { loadMany(names, function () { if (my === tok)
            paint(fillN, bd); }); }
        if (MS.chg && lvl <= 1 && !(lvl === 1 && MAP.megye === "Budapest") && names.indexOf("jaras") < 0)
            names = names.concat(["jaras"]);
        if (!MS.m26)
            loadAux("m26", function (d) { MS.m26 = d; go(); });
        else
            go();
    }
    function paint(fillN, bd) {
        var lvl = MAP.lvl, px = fillN === "bp", fs = MAP.data[fillN];
        if (lvl >= 1 && !px)
            fs = fs.filter(function (f) { return f.properties.m === MAP.megye; });
        if (lvl === 2)
            fs = fs.filter(function (f) { return f.properties.j === MAP.jaras; });
        var bb = bbox(fs), k = px ? 1 : Math.cos(47.2 * Math.PI / 180), W = 1000, H = 620, sx = (bb[2] - bb[0]) * k, sy = bb[3] - bb[1], sc = Math.min((W - 20) / sx, (H - 20) / sy), ox = (W - sx * sc) / 2, oy = (H - sy * sc) / 2;
        var pt = px ? function (p) { return ((p[0] - bb[0]) * sc + ox).toFixed(1) + " " + ((p[1] - bb[1]) * sc + oy).toFixed(1); } : function (p) { return ((p[0] - bb[0]) * k * sc + ox).toFixed(1) + " " + ((bb[3] - p[1]) * sc + oy).toFixed(1); };
        var path = function (g) { var d = ""; var rings = g.type === "Polygon" ? [g.coordinates] : g.coordinates; rings.forEach(function (pl) { pl.forEach(function (r) { d += "M" + r.map(pt).join("L") + "Z"; }); }); return d; };
        var h = "";
        fs.forEach(function (f, i) { h += "<path data-i=\"" + i + "\" d=\"" + path(f.geometry) + "\" fill=\"" + col(mval(f.properties, fillN)) + "\"/>"; });
        var bw = { megye: 2.4, jaras: 1.2 };
        bd.forEach(function (n) { var d = ""; MAP.data[n].forEach(function (f) { d += path(f.geometry); }); h += "<path class=\"bd\" d=\"" + d + "\" style=\"stroke-width:" + bw[n] + "\"/>"; });
        if (MS.chg && MS.m26 && lvl <= 1 && !px && MAP.data.jaras) {
            var js = MAP.data.jaras;
            if (lvl === 1)
                js = js.filter(function (f) { return f.properties.m === MAP.megye; });
            h += "<g class=\"chgm\">";
            js.forEach(function (f) {
                var a = f.properties, n26 = MS.m26.j[a.n], n25 = a.v;
                if (n26 == null || !n25)
                    return;
                var xy = pt(centroid(f.geometry)).split(" "), d = (n26 / n25 - 1) * 100, r = lvl === 1 ? 9 : 5.5, cl = d >= 0 ? "#1fc46a" : "#ee5d5d";
                h += "<circle cx=\"" + xy[0] + "\" cy=\"" + xy[1] + "\" r=\"" + r + "\" fill=\"" + cl + "\" stroke=\"#0a0d0c\" stroke-width=\"1.2\"/><text x=\"" + xy[0] + "\" y=\"" + (+xy[1] + (lvl === 1 ? 3.5 : 2.3)) + "\" text-anchor=\"middle\" font-size=\"" + (lvl === 1 ? 10 : 6.5) + "\" font-weight=\"800\" fill=\"#0a0d0c\">" + (d >= 0 ? "\u25B2" : "\u25BC") + "</text>";
                if (lvl === 1)
                    h += "<text x=\"" + (+xy[0] + 12) + "\" y=\"" + (+xy[1] + 4) + "\" font-size=\"12\" font-weight=\"800\" fill=\"#ffffff\" stroke=\"#0a0d0c\" stroke-width=\"3\" paint-order=\"stroke\">" + (d >= 0 ? "+" : "\u2212") + Math.abs(d).toFixed(1).replace(".", DECIMAL_SEP) + "%</text>";
            });
            h += "</g>";
        }
        $("map").innerHTML = h;
        MAP.cur = fs;
        MAP.curN = fillN;
        MAP.v = { x: 0, y: 0, w: 1000, h: 620 };
        setView();
        var lab, L0 = "<span style=\"cursor:pointer\" data-l=\"0\">Hungary</span>";
        if (lvl === 0)
            lab = "Hungary" + ({ megye: " \u2013 counties", jaras: " \u2013 districts", telep: " \u2013 municipalities" }[fillN]);
        else if (lvl === 1)
            lab = px ? "Budapest \u2013 districts" : MAP.megye + " county \u2013 districts";
        else
            lab = MAP.megye + " county, " + MAP.jaras + " District";
        $("maplabel").textContent = lab;
        $("layers").style.display = lvl === 0 ? "" : "none";
        var c = "<button data-l=\"0\">Hungary</button>";
        if (lvl >= 1)
            c += "<button data-l=\"1\">" + (px ? "Budapest" : MAP.megye + " megye") + "</button>";
        if (lvl >= 2)
            c += "<button data-l=\"2\">" + MAP.jaras + " District</button>";
        $("crumb").innerHTML = c;
        mapTexts(px, fillN, lvl);
    }
    function mapTexts(px, N, lvl) {
        var f = MS.feor;
        var cap = px ? "Average gross earnings by place of residence, January\u2013September 2026, Ft/month (KSH Monitor \u2013 no 2025 data available for Budapest districts)" : "Average gross earnings by registered address, 2025, Ft/month (KSH TIMEA)";
        if (f)
            cap = "ESTIMATE \u2013 " + f[1] + " (FEOR " + f[0] + "): estimated average gross earnings, " + (px ? "2026. jan\u2013szept." : "2025") + ", Ft/month";
        $("lgcap").textContent = cap;
        var t = "<b>Colour:</b> average gross earnings of full-time employees by employees\u2019 <b>registered address</b>, <b>2025</b> (KSH TIMEA, TYWN005), at county, district and municipality level \u2013 the latest complete actual data available down to municipality level. No 2025 data is available for Budapest districts; their colours use KSH Monitor data for January\u2013September 2026. " + "<b>2026:</b> the bubble shows KSH Monitor\u2019s January\u2013September 2026 average gross earnings by place of residence at <b>district</b> level (preliminary), and the change from 2025; municipalities use their district\u2019s data. The \u201C2026 change\u201D toggle displays the same change as \u25B2/\u25BC symbols at district centres. <b>Note:</b> the 2026 data excludes December (including December bonuses and 13th-month pay), so the change may underestimate actual wage growth; the two KSH datasets also differ slightly in coverage (2025: TIMEA, by registered address; 2026: Monitor, all employers, preliminary), so the change is indicative only.";
        if (f)
            t += " <b>Occupation filter (estimate):</b> we multiply the area's average by the ratio of the selected occupation's national average earnings in 2025 (KSH STADAT 20.1.1.52, FEOR " + f[0] + ": " + ft(f[2]) + ") and the national average for 2025 (" + ft(MS.F.avg) + ") to the national average (\u00D7" + ratio().toFixed(2).replace(".", DECIMAL_SEP) + "). Lower limit: " + (f[0].charAt(0) === "9" ? "the minimum wage (2025: 290 800, 2026: 322 800 Ft), because this is an elementary occupation requiring no vocational qualifications (FEOR 9)" : "the guaranteed minimum wage (2025: 348 800, 2026: 373 200 Ft), because the occupation typically requires at least secondary education or vocational qualifications") + ". This assumes that the occupation's wage advantage or disadvantage is the same in every area \u2013 in reality it may vary; KSH does not publish earnings broken down by occupation \u00D7 area.";
        t += " Population: 2022 census. " + (lvl === 0 ? "Click/tap an area to enter; click the empty (black) area to go back. Scroll or pinch with two fingers to zoom, drag to pan." : "Click/tap an area to continue; click the empty (black) area to go back. Scroll or pinch to zoom, drag to pan.") + " Grey: no published data.";
        $("mapNote").innerHTML = t;
    }
    function occNorm(x) { return String(x || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, ""); }
    function occLoad(cb) { if (MS.F) {
        cb();
        return;
    } loadAux("feor", function (d) { MS.F = d; cb(); }); }
    function occSearch(v) {
        var q = occNorm(v.trim());
        if (q.length < 2 && !/^\d/.test(q))
            return null;
        var t = q.split(/\s+/);
        return MS.F.rows.map(function (r) { var nm = occNorm(r[0] + " " + r[1]), kw = (r[3] || "").split(";"), sc = t.every(function (w) { return nm.indexOf(w) >= 0; }) ? (r[0].indexOf(t[0]) === 0 || occNorm(r[1]).indexOf(t[0]) === 0 ? 0 : 1) : 9, mk = ""; if (sc > 1) {
            for (var i = 0; i < kw.length; i++) {
                var k = occNorm(kw[i]);
                if (t.every(function (w) { return k.indexOf(w) >= 0; })) {
                    mk = kw[i];
                    sc = k.indexOf(t[0]) === 0 ? 2 : 3;
                    break;
                }
            }
        } return [sc, r, mk]; }).filter(function (x) { return x[0] < 9; }).sort(function (x, y) { return x[0] - y[0]; }).slice(0, 12).map(function (x) { var r = x[1].slice(); r.mk = x[2]; return r; });
    }
    var OCCW = [];
    function occInfoTxt(top) {
        var f = MS.feor;
        if (!f)
            return "";
        return top ? "FEOR " + f[0] + " \u00B7 national average gross earnings (" + MS.F.year + "): <b>" + ft(f[2]) + "</b> \u2013 used for the map estimate; page 2 of the PDF will also include an occupation analysis."
            : "National average (" + MS.F.year + "): <b>" + ft(f[2]) + "</b> \u2013 national average " + Math.round(ratio() * 100) + "%. The map uses this ratio to <b>estimate</b> earnings; lower limit: " + (f[0].charAt(0) === "9" ? "minimum wage" : "guaranteed minimum wage") + ".";
    }
    function occSync() { occTxt(); OCCW.forEach(function (w) { w.inp.value = MS.feor ? (w.top ? MS.feor[1] : MS.feor[0] + " \u2013 " + MS.feor[1]) : ""; w.x.hidden = !MS.feor; w.ls.hidden = true; w.inp.setAttribute("aria-expanded", "false"); w.info.innerHTML = occInfoTxt(w.top); }); }
    function occTxt() {
        var el = $("feorTxt");
        if (!el)
            return;
        var f = MS.feor;
        if (!f) {
            el.innerHTML = "<div class=\"ft0\">Select an occupation to see what determines its pay and why it varies by area.</div>";
            return;
        }
        loadAux("feortxt", function () {
            var T = window.__T && window.__T.feortxt;
            if (!T || MS.feor !== f)
                return;
            var tx = T.O[f[0]] || T.G[f[0].slice(0, 2)] || "", pub = T.P.indexOf(f[0]) >= 0 || T.P.indexOf(f[0].slice(0, 2)) >= 0;
            el.innerHTML = "<div class=\"ft1\">What determines pay? <span>" + f[1] + " \u00B7 FEOR " + f[0] + "</span></div><p>" + tx + "</p>" + (pub ? "<p class=\"ftn\">Occupation with a fixed pay scale: actual regional differences are smaller than the map\u2019s proportional estimate suggests.</p>" : "") + "<p class=\"ftn\">General overview, not data about your workplace. Detailed analysis on page 2 of the PDF.</p>";
        });
    }
    function occSet(r, silent) { MS.feor = r || null; OCC = r ? r[0] : ""; occSync(); try {
        shDraw();
    }
    catch (e) { } try {
        legend();
        drawMap();
    }
    catch (e) { } try {
        shareVis();
    }
    catch (e) { } if (!silent) {
        try {
            stat();
        }
        catch (e) { }
    } }
    function occWidget(id, top) {
        var inp = $(id + "In"), ls = $(id + "List"), x = $(id + "X"), info = $(id + "Info"), hit = [], cur = -1, w = { inp: inp, ls: ls, x: x, info: info, top: top };
        OCCW.push(w);
        function show() {
            var v = inp.value;
            if (MS.feor && v === (top ? MS.feor[1] : MS.feor[0] + " \u2013 " + MS.feor[1])) {
                ls.hidden = true;
                return;
            }
            occLoad(function () {
                if (!MS.F)
                    return;
                var h = occSearch(v);
                if (h === null) {
                    ls.hidden = true;
                    inp.setAttribute("aria-expanded", "false");
                    return;
                }
                hit = h;
                cur = -1;
                ls.innerHTML = hit.length ? hit.map(function (r, i) { return "<div class=\"oi\" role=\"option\" data-i=\"" + i + "\"><b>" + (r.mk ? r.mk : r[1]) + "</b><span>" + (r.mk ? r[1] + " \u00B7 " : "") + "FEOR " + r[0] + " \u00B7 national average " + ft(r[2]) + "</span></div>"; }).join("") : "<div class=\"oi none\">No results \u2013 try a shorter word fragment or enter the FEOR code.</div>";
                ls.hidden = false;
                inp.setAttribute("aria-expanded", "true");
            });
        }
        function pick(r) { occSet(r); inp.blur(); }
        listen(inp, "input", function () { x.hidden = !inp.value && !MS.feor; show(); });
        listen(inp, "focus", function () { occLoad(function () { }); if (MS.feor && inp.value)
            inp.select(); show(); });
        listen(inp, "keydown", function (e) { var it = ls.querySelectorAll(".oi[data-i]"); if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            if (ls.hidden)
                show();
            cur = Math.max(0, Math.min(it.length - 1, cur + (e.key === "ArrowDown" ? 1 : -1)));
            it.forEach(function (z, i) { z.classList.toggle("on", i === cur); });
            if (it[cur])
                it[cur].scrollIntoView({ block: "nearest" });
        }
        else if (e.key === "Enter") {
            e.preventDefault();
            if (!ls.hidden && hit[cur < 0 ? 0 : cur])
                pick(hit[cur < 0 ? 0 : cur]);
        }
        else if (e.key === "Escape") {
            ls.hidden = true;
            occSync();
        } });
        listen(inp, "blur", function () { trackTimeout(function () { if (document.activeElement === inp)
            return; ls.hidden = true; if (!inp.value.trim()) {
            if (MS.feor)
                occSet(null);
        }
        else
            occSync(); }, 150); });
        listen(ls, "pointerdown", function (e) { var o = e.target.closest(".oi[data-i]"); if (o) {
            e.preventDefault();
            pick(hit[+o.dataset.i]);
        } });
        x.onclick = function () { occSet(null); inp.focus(); };
        return w;
    }
    function mapCtlInit() { occWidget("feor", false); if (window.__occQ)
        occLoad(function () { var r = MS.F && MS.F.rows.filter(function (z) { return z[0] === window.__occQ; })[0]; if (r)
            occSet(r, true); }); }
    function occInit() { occWidget("occ", true); }
    var OCC = "";
    function mapFocus(m) { if (!m)
        return; MAP.megye = m; MAP.lvl = 1; drawMap(); }
    listen(document, "click", function (e) {
        var t = e.target, b = t.closest && t.closest("#crumb button,#maplabel [data-l]");
        if (b) {
            MAP.lvl = +b.dataset.l;
            drawMap();
            return;
        }
        if (MAP.moved && t.closest && t.closest("#map")) {
            MAP.moved = false;
            return;
        }
        if (t.id === "map") {
            if (MAP.lvl > 0) {
                MAP.lvl--;
                drawMap();
            }
            return;
        }
        if (t.matches && t.matches("#map path[data-i]") && MAP.cur) {
            var p = MAP.cur[+t.dataset.i].properties, N = MAP.curN;
            if (MAP.lvl === 0) {
                var bpst = (N === "megye" && p.n === "Budapest") || p.m === "Budapest" || (N !== "megye" && p.n === "Budapest");
                if (bpst) {
                    MAP.megye = "Budapest";
                    MAP.lvl = 1;
                    drawMap();
                    return;
                }
                if (N === "megye") {
                    MAP.megye = p.n;
                    MAP.lvl = 1;
                }
                else if (N === "jaras") {
                    MAP.megye = p.m;
                    MAP.jaras = p.n;
                    MAP.lvl = 2;
                }
                else {
                    MAP.megye = p.m;
                    MAP.jaras = p.j;
                    MAP.lvl = 2;
                }
                drawMap();
            }
            else if (MAP.lvl === 1 && N === "jaras") {
                MAP.jaras = p.n;
                MAP.lvl = 2;
                drawMap();
            }
        }
    });
    listen(document, "mousemove", function (e) { var t = e.target, tip = $("tip"); try {
        tipMove(e, t, tip);
    }
    catch (x) {
        tip.style.display = "none";
    } });
    function tipMove(e, t, tip) {
        if (t.matches && t.matches("#map path[data-i]") && MAP.cur) {
            var p = MAP.cur[+t.dataset.i].properties, N = MAP.curN;
            var title = p.n + (N === "jaras" ? " district" : ""), sub = N === "telep" ? (p.j && p.j !== " " ? p.j + " district, " : "") + (p.m && p.m !== " " ? p.m + " megye" : "") : N === "jaras" ? p.m + " megye" : N === "bp" ? "Budapest (2026. jan.\u2013szept.)" : "";
            tip.style.display = "block";
            tip.style.left = Math.min(e.clientX + 12, window.innerWidth - 250) + "px";
            tip.style.top = (e.clientY + 12) + "px";
            var y25 = N === "bp" ? null : p.v, j25 = v25j(p, N), y26 = v26(p, N), jr = N === "telep" ? " (district data)" : "", T2 = "";
            T2 += (y25 != null ? "<br>2025 (KSH, actual): <b>" + ft(y25) + "</b>" : (N === "bp" ? "<br>2025: no district data" : "<br>2025: no published data"));
            if (y26 != null) {
                T2 += "<br>2026. jan\u2013szept." + jr + ": <b>" + ft(y26) + "</b>";
                var base = N === "bp" ? null : (N === "telep" ? j25 : y25);
                if (base)
                    T2 += "<br>change" + (N === "telep" ? " (district)" : "") + ": <b class=\"" + (y26 >= base ? "up" : "dn") + "\">" + (y26 >= base ? "+" : "\u2212") + Math.abs((y26 / base - 1) * 100).toFixed(1).replace(".", DECIMAL_SEP) + "%</b> <span style=\"color:#96a8a0\">(excluding December 2026)</span>";
            }
            else if (N === "megye")
                T2 += "<br><span style=\"color:#96a8a0\">2026: j\u00E1r\u00E1sonk\u00E9nt \u00E9rhet\u0151 el</span>";
            if (MS.feor) {
                var e25 = y25 != null ? est(y25, 2025) : null, e26 = y26 != null ? est(y26, 2026) : null, r1 = function (v) { return "kb. " + ft(Math.round(v / 1000) * 1000); };
                T2 += "<br><b style=\"color:#79e5b3\">becs\u00FClt \u2013 " + MS.feor[1] + ":</b>" + (e25 != null ? "<br>&nbsp;2025: <b style=\"color:#79e5b3\">" + (floored(y25, 2025) ? ft(e25) : r1(e25)) + "</b>" + (floored(y25, 2025) ? " (raised to the lower limit)" : "") : "") + (e26 != null ? "<br>&nbsp;2026. jan\u2013szept." + jr + ": <b style=\"color:#79e5b3\">" + (floored(y26, 2026) ? ft(e26) : r1(e26)) + "</b>" + (floored(y26, 2026) ? " (raised to the lower limit)" : "") : "");
            }
            tip.innerHTML = "<b>" + title + "</b>" + (sub ? "<br>" + sub : "") + T2 + (p.p != null ? "<br>resident population (2022): " + grp(p.p) + " people" : "");
        }
        else
            tip.style.display = "none";
    }
    MAP.v = { x: 0, y: 0, w: 1000, h: 620 };
    MAP.moved = false;
    function setView() { var v = MAP.v, m = $("map"); m.setAttribute("viewBox", v.x.toFixed(1) + " " + v.y.toFixed(1) + " " + v.w.toFixed(1) + " " + v.h.toFixed(1)); m.style.touchAction = v.w < 999 ? "none" : "pan-y"; }
    function svgPt(cx, cy) { var m = $("map"), r = m.getBoundingClientRect(), v = MAP.v; return { x: v.x + (cx - r.left) / r.width * v.w, y: v.y + (cy - r.top) / r.height * v.h }; }
    function clampView() { var v = MAP.v; v.x = Math.max(0, Math.min(1000 - v.w, v.x)); v.y = Math.max(0, Math.min(620 - v.h, v.y)); }
    function zoomAt(pt, f) { var v = MAP.v, nw = Math.max(1000 / 14, Math.min(1000, v.w * f)), k = nw / v.w; v.x = pt.x - (pt.x - v.x) * k; v.y = pt.y - (pt.y - v.y) * k; v.w = nw; v.h = nw * .62; clampView(); setView(); }
    function panBy(dx, dy) { var m = $("map"), r = m.getBoundingClientRect(), v = MAP.v; v.x -= dx / r.width * v.w; v.y -= dy / r.height * v.h; clampView(); setView(); }
    (function () {
        var m = $("map"), drag = null, pin = null;
        listen(m, "wheel", function (e) { e.preventDefault(); zoomAt(svgPt(e.clientX, e.clientY), e.deltaY < 0 ? 1 / 1.2 : 1.2); }, { passive: false });
        listen(m, "mousedown", function (e) { if (e.button !== 0)
            return; drag = { x: e.clientX, y: e.clientY, mv: false }; });
        listen(window, "mousemove", function (e) { if (!drag)
            return; var dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (!drag.mv && Math.abs(dx) + Math.abs(dy) < 5)
            return; if (MAP.v.w >= 999)
            return; drag.mv = true; MAP.moved = true; panBy(dx, dy); drag.x = e.clientX; drag.y = e.clientY; });
        listen(window, "mouseup", function () { drag = null; trackTimeout(function () { MAP.moved = false; }, 0); });
        function d2(t) { var a = t[0], b = t[1]; return Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY); }
        function c2(t) { return { x: (t[0].clientX + t[1].clientX) / 2, y: (t[0].clientY + t[1].clientY) / 2 }; }
        listen(m, "touchstart", function (e) { MAP.moved = false; if (e.touches.length === 2) {
            pin = { d: d2(e.touches), c: c2(e.touches) };
            MAP.moved = true;
        }
        else if (e.touches.length === 1) {
            drag = { x: e.touches[0].clientX, y: e.touches[0].clientY, mv: false, touch: true };
        } }, { passive: true });
        listen(m, "touchmove", function (e) {
            if (e.touches.length === 2 && pin) {
                e.preventDefault();
                var d = d2(e.touches), c = c2(e.touches);
                zoomAt(svgPt(c.x, c.y), pin.d / d);
                panBy(c.x - pin.c.x, c.y - pin.c.y);
                pin = { d: d, c: c };
                MAP.moved = true;
                return;
            }
            if (e.touches.length === 1 && drag && drag.touch && MAP.v.w < 999) {
                var t = e.touches[0], dx = t.clientX - drag.x, dy = t.clientY - drag.y;
                if (!drag.mv && Math.abs(dx) + Math.abs(dy) < 6)
                    return;
                e.preventDefault();
                drag.mv = true;
                MAP.moved = true;
                panBy(dx, dy);
                drag.x = t.clientX;
                drag.y = t.clientY;
            }
        }, { passive: false });
        listen(m, "touchend", function (e) { if (e.touches.length < 2)
            pin = null; if (!e.touches.length) {
            drag = null;
            trackTimeout(function () { MAP.moved = false; }, 350);
        } }, { passive: true });
    })();
    function fitTtl() { var t = byId("ttl"); if (!t)
        return; var s = t.firstChild; s.style.fontSize = "100px"; var w = t.clientWidth - 8, sw = s.getBoundingClientRect().width; if (sw > 0) {
        var f = 100 * w / sw;
        if (f < 12) {
            f = 12;
            t.style.whiteSpace = "normal";
            s.style.display = "inline";
        }
        else {
            t.style.whiteSpace = "nowrap";
            s.style.display = "inline-block";
        }
        s.style.fontSize = f + "px";
    } }
    function globeInit() {
        var w = window, d = document, cv = d.querySelector(".globe canvas");
        if (cv && cv.getContext) {
            var noMotion = false;
            var LAND = "3r4s2v4r4b4r3f4q2i4p3z4p5f4o324o3m4n2q4n464m804m1t4m2e4l3u4l7o4l4e4k3i4j7b4j2l4j424j7v4j1p4j6z4i8f4i294i3p4i7j4i8z4h2t4h494h834h1w4h5q4h764g8n4g3x4g7r4g974g314f0o4f8b4f244f5y4f9r4f7e4f184f8v4f2o4e6i4e454e7y4e1s4e5l4e9f4e0v4e8i4e2c4e9z4d3s4d7m4d1f4d924d6p4d0j4d864d1z4d5t4d9m4c794c134c8q4c2j4c6d4c064c7t4c1n4c5g4c9a4c334c6x4b0q4b4k4b8d4b274b9u4b3o4b7h4b1b4b8y4b6l4b814a1v4a5o4a9i4a754a0y4a8l4a2f4a684a7p4a1i4a5c4a95496s490m49894922495w499p497c4916498t496g497w481q489d4870480t488g482a4863483q487k481d48574790476n470h4784471y475r479l47784711478o476b477s461l465f46984632466v460p468c4625465z467f4619468w466j457z451t4573458j452d4566457n451g452x446q44874420445u447a448r446e447v441o4335436y438f43284362437i431c436m4382421w425p429j4276428m422g4269427q421j425d4230426t428a4123415x417d412n416h417x411r415k419e41384171418i402b4065407l401f402v406p4085401z405s403f4079408p3z2j3z6c3z7t3z1m3z5g3z333z6w3z8d3z263z603z7g3z8x3z2q3y6k3y803y1u3y5n3y3a3y743y4r3y8k3y2e3y673y7o3y1i3y5b3y2y3y6s3y883x223x5v3x7c3x4z3x8s3x2m3x6f3x7w3x1p3x5j3x363x6z3x8g3w293w633w7j3w563w903w2t3w6n3w833w1x3w5q3w773w8n3w2h3w6a3v7r3v1k3v5e3v313v6u3v8b3v243v5y3v7f3v523v8v3v2p3v6i3v7z3u1s3u5m3u723u8j3u2c3u663u7m3u593u2w3u6q3u863u203u5t3u7a3t8q3t2k3t6d3t7u3t1n3t5h3t343t6x3t8e3t273t7h3t543t2r3s6l3s823s1v3s5p3s3c3s753s8m3s2f3s693s7p3s5c3s2z3s6t3s893r233r7d3r503r2n3r6g3r7x3r1q3r5k3r373r703r8h3r2a3r643r7k3q573q2u3q6o3q843q1y3q5r3q783q8p3q2i3q7s3q1m3q6w3p8c3p263p7g3p533p8w3p2q3p6j3p803p1t3p5n3p733p8k3p2d3p673o7n3o2x3o6r3o873o213o7b3o4y3o2l3o7v3o1o3o6z3n8f3n293n7j3n2t3n6m3n833n1w3n763n4t3n2g3n6a3m7q3m1k3m6u3m8a3m243m5x3m7e3m2o3m6h3m7y3m1r3m5l3m713l8i3l2b3l653l7m3l2w3l6p3l863l1z3l5t3l793l4w3l2j3l6d3l7t3k1n3k5g3k6x3k273k603k7h3k2r3k6k3k813k1u3k743k4r3j8l3j2e3j683j7o3j6s3j883j223j5w3j7c3j8t3j2m3j6g3j7w3j1q3j703i2a3i633i7k3i573i2u3i6n3i843i1x3i773i4u3i2h3i6b3i7r3h6v3h253h7f3h523h8v3h2p3h6i3h7z3h1t3h733h2d3g663g7n3g5a3g6q3g873g203g7a3g4x3g2k3g6e3g7u3g6y3f283f613f7i3f553f2s3f6l3f823f1v3f753f4t3f8m3f2g3f693f7q3e5d3e6t3e8a3e233e7d3e503e2n3e6h3e7x3e5k3e713e2b3e643d7l3d583d6o3d853d1y3d5s3d783d4v3d2i3d6c3d7s3d5f3d6w3d8d3c263c603c7g3c533c2q3c6k3c803c5n3c743c4r3c2e3c673c7o3c5b3c6r3b883b213b5v3b7b3b4y3b6f3b7v3b5i3b6z3b293b623b7j3b563b6n3a833a1x3a5q3a773a4u3a6a3a7r3a5e3a6u3a8b3a243a7e3a51396i397y395l3972394p3965397m3959396p3986391z395t397a384x386d387u385h386x38273861387h3854382r3881385o3875374s3768377p375c37893722375w377c374z377x375k3770364n362a3664367k3657362u3684361y365r3678364v366b367s365f3625355z357f3552352p356j357z355m3573354q3567357n355a345u347b344y346e347v345i346y344l34283455336m3382335p3376334t3369337q335d3324335x337e3351336h327y325l3271324o322b3265327l3258325s3279324w322j316c317t315g312631603154316k315o3174314r3168307o305b302y305v304z306f307w305j304m302930562z5r2z772z4u2z2h2z6b2z7r2z5e2z5y2z522y7z2y5m2y722y4p2y2c2y592y5t2y4x2x2k2x6d2x7u2x5h2x4l2x612x552x5p2x752w4s2w692w5c2w5w2w502w2n2w7x2w5k2w4o2v642v582v5s2v782v4v2v5f2v5z2u532u802u5n2u732u4q2u672u5a2u5v2t4y2t6f2t7v2t5i2t4m2t622t562t5q2t762s4t2s6a2s5d2s5x2s512s2o2s7y2s5l2s382s4p2r652r592r5t2r4w2r6d2r5g2r332r602q542q2r2q5o2q3b2q4s2q682q5c2q2z2q5w2q4z2p5j2p362p8g2p632p572p5r2p3e2p4u2o6b2o5f2o322o5z2o5m2o392o662n5a2n2x2n5u2n3h2n4x2n7u2n5h2n342n622m5p2m3c2m692m7q2m5d2m302m5x2m3k2m5k2l372l642l2v2l852l5s2l3f2l5g2k332k602k5n2k3a2k8k2k672j5b2j2y2j882j5v2j3i2j5j2j362j8g2j632j2t2i832i5q2i3d2i5e2i312i5y2i3l2i5m2h392h662h592h2w2h862h5t2h3g2h7u2g5h2g342g612g3o2g2r2g5o2g3b2g5c2f2z2f5w2f3j2f8t2f7x2f5k2f372f642f3r2f2u2e5r2e3e2e5f2e322e8c2e5z2e3m2e8w2e5n2d3a2d3u2d2x2d5u2d3h2d5i2c352c622c3p2c8z2c2t2c5q2c3d2c3x2c5d2b302b5x2b3k2b5l2b382b3s2b922b2v2a5s2a3f2a402a5g2a332a602a3n2a8x2a5o293b293v292y295v293i295j2836288g2863283q285r283e283y285e2831275y273l275m2739273t272x275u263h265h26342661263o268y265p253c253w252z255x253k255k24372464243r245s243f248p246c245f2332235z233m235n233a238k233u232y225v223i228s225i22352262223p228z225q213d218n216a215e2131215y213l218v215l2038208i203s205t203g208q206d205h1z341z3o1z8y1z5o1z3b1z8l1z3v1y5w1y3j1y8t1y5j1y361y8g1y3r1x911x5r1x9l1x3e1x8o1x6b1x5f1x8c1x5z1x3m1x8w1w5m1w391w8j1w3t1w931w871w5u1w3h1w8r1v5i1v351v8f1v3p1v8z1v5p1v3c1u8m1u691u961u8a1u5x1u3k1u8u1u5l1u381t8i1t921t5s1t3f1t8p1t5g1t331s8d1s3n1s8x1s5n1s3a1s8l1s951r881r5v1r3i1r8s1r5j1r361r8g1r901q5q1q3d1q8n1q981q311q8b1q3l1p8v1p5m1p391p8j1p931p5t1o3g1o8q1o341o8e1o8y1o5p1n3c1n8m1n961n891n3j1n8t1n5k1m371m8h1m911m5s1m3f1m321l8c1l8w1l5n1l3a1k941k871k3h1k8r1k351j8z1j3d1j301i381i921h331g8x1g3b1g361e9x1e311d931c341b301a9q1a33182y1631142z10370z";
            var ctx = cv.getContext("2d"), pts = [], RAD = Math.PI / 180, i;
            var xyz = function (lon, lat) { lon *= RAD; lat *= RAD; return [Math.cos(lat) * Math.sin(lon), Math.sin(lat), Math.cos(lat) * Math.cos(lon)]; };
            for (i = 0; i < LAND.length; i += 4)
                pts.push(xyz(parseInt(LAND.substr(i, 2), 36) - 180, parseInt(LAND.substr(i + 2, 2), 36) - 90));
            [[-151.7, -16.5], [-155.5, 19.6], [175, -37.5], [172.5, -42]].forEach(function (q) { pts.push(xyz(q[0], q[1])); });
            var BUD = xyz(19.04, 47.5), grid = [], g, h;
            for (g = -150; g <= 180; g += 30) {
                var m = [];
                for (h = -90; h <= 90; h += 6)
                    m.push(xyz(g, h));
                grid.push(m);
            }
            for (g = -60; g <= 60; g += 30) {
                var q = [];
                for (h = -180; h <= 180; h += 6)
                    q.push(xyz(h, g));
                grid.push(q);
            }
            var caps = [], homeLon = 19.04 * RAD;
            var HOME_PITCH = 0.5, BASE = noMotion ? 0 : Math.PI * 2 / 48000;
            var yaw = -homeLon, pitch = HOME_PITCH, vel = BASE, drag = null, tPrev = 0, cT = 1, sT = 0, S = 0, on = true, raf = 0;
            var ZOOM = 3, big = false, resBig = false;
            var box = cv.parentNode;
            var size = function () { var px = Math.round(cv.clientWidth * Math.min(w.devicePixelRatio || 1, 2) * (resBig ? ZOOM : 1)); if (px && px !== S) {
                S = px;
                cv.width = cv.height = px;
            } };
            var ring = function (p, k, beat, col, a, r0, r1) { ctx.strokeStyle = col.replace("The", ((1 - beat) * a * p[2]).toFixed(2)); ctx.lineWidth = 1.6 * k; ctx.beginPath(); ctx.arc(p[0], p[1], k * (r0 + r1 * beat), 0, 6.2832); ctx.stroke(); };
            var draw = function (now) {
                raf = 0;
                if (!S)
                    size();
                if (!S)
                    return;
                var dt = tPrev ? Math.min(now - tPrev, 60) : 0;
                tPrev = now;
                if (!drag) {
                    yaw += vel * dt;
                    vel += (BASE - vel) * (1 - Math.exp(-dt / 1100));
                    if (!noMotion)
                        pitch += (HOME_PITCH - pitch) * (1 - Math.exp(-dt / 5000));
                }
                var ca = Math.cos(yaw), sa = Math.sin(yaw);
                cT = Math.cos(pitch);
                sT = Math.sin(pitch);
                var R = S / 2 - 1, c = S / 2, k = S / 320;
                var P = function (v) { var x = v[0] * ca + v[2] * sa, z = -v[0] * sa + v[2] * ca; return [c + R * x, c - R * (v[1] * cT - z * sT), v[1] * sT + z * cT]; };
                ctx.clearRect(0, 0, S, S);
                ctx.lineWidth = Math.max(1, k);
                ctx.strokeStyle = "rgba(123,230,180,0.13)";
                grid.forEach(function (line) { var prev = null; ctx.beginPath(); line.forEach(function (v) { var p = P(v); if (p[2] > 0) {
                    if (prev)
                        ctx.lineTo(p[0], p[1]);
                    else
                        ctx.moveTo(p[0], p[1]);
                    prev = p;
                }
                else
                    prev = null; }); ctx.stroke(); });
                pts.forEach(function (v) { var p = P(v); if (p[2] <= 0.02)
                    return; ctx.fillStyle = "rgba(231, 199, 122, " + (0.3 + 0.7 * p[2]).toFixed(2) + ")"; ctx.beginPath(); ctx.arc(p[0], p[1], k * (1.1 + 1.25 * p[2]), 0, 6.2832); ctx.fill(); });
                var beat = noMotion ? 0.5 : (now % 2200) / 2200, hp;
                hp = P(BUD);
                if (hp[2] > 0.05) {
                    ring(hp, k, beat, "rgba(66, 214, 128, A)", 0.85, 5, 14);
                    ctx.fillStyle = "#ffffff";
                    ctx.beginPath();
                    ctx.arc(hp[0], hp[1], k * 4.6, 0, 6.2832);
                    ctx.fill();
                    ctx.fillStyle = "#1fc46a";
                    ctx.beginPath();
                    ctx.arc(hp[0], hp[1], k * 3.1, 0, 6.2832);
                    ctx.fill();
                }
                if (on && !d.hidden && (!noMotion || drag || Math.abs(vel) > 1e-6))
                    raf = trackFrame(draw);
                else
                    tPrev = 0;
            };
            var kick = function () { if (!raf)
                raf = trackFrame(draw); };
            var resTimer = 0;
            var place = function () {
                box.style.setProperty("--gx", "0px");
                box.style.setProperty("--gy", "0px");
                var r = box.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, hh = r.width * ZOOM / 2;
                var navEl = d.querySelector(".logobar");
                var top = (navEl && getComputedStyle(navEl).position === "sticky" ? navEl.getBoundingClientRect().bottom : 0) + 10;
                var vw = d.documentElement.clientWidth, vh = w.innerHeight, m = 10;
                var dx = Math.min(0, vw - m - (cx + hh)) + Math.max(0, m - (cx - hh));
                var dy = Math.min(0, vh - m - (cy + hh)) + Math.max(0, top - (cy - hh));
                box.style.setProperty("--gx", Math.round(dx) + "px");
                box.style.setProperty("--gy", Math.round(dy) + "px");
            };
            var setBig = function (v) {
                if (v === big)
                    return;
                big = v;
                w.clearTimeout(resTimer);
                if (big) {
                    place();
                    resBig = true;
                    size();
                    box.classList.add("is-big");
                }
                else {
                    box.classList.remove("is-big");
                    box.style.setProperty("--gx", "0px");
                    box.style.setProperty("--gy", "0px");
                    resTimer = trackTimeout(function () { resBig = false; size(); kick(); }, 450);
                }
                kick();
            };
            var down = function (e) {
                if (e.button !== undefined && e.button > 0)
                    return;
                drag = { id: e.pointerId, x: e.clientX, y: e.clientY, t: e.timeStamp, v: 0, sx: e.clientX, sy: e.clientY, t0: e.timeStamp, far: false };
                vel = 0;
                box.classList.add("is-drag");
                try {
                    box.setPointerCapture(e.pointerId);
                }
                catch (x) { }
                e.preventDefault();
                kick();
            };
            var move = function (e) {
                if (!drag || e.pointerId !== drag.id)
                    return;
                var r = Math.max(30, box.getBoundingClientRect().width / 2), dx = (e.clientX - drag.x) / r, dy = (e.clientY - drag.y) / r;
                var ms = Math.max(1, e.timeStamp - drag.t);
                if (Math.abs(e.clientX - drag.sx) + Math.abs(e.clientY - drag.sy) > 6)
                    drag.far = true;
                yaw += dx;
                pitch = Math.max(-1.35, Math.min(1.35, pitch + dy));
                drag.v = 0.6 * drag.v + 0.4 * (dx / ms);
                drag.x = e.clientX;
                drag.y = e.clientY;
                drag.t = e.timeStamp;
                e.preventDefault();
                kick();
            };
            var up = function (e) {
                if (!drag || e.pointerId !== drag.id)
                    return;
                var idle = e.timeStamp - drag.t > 120, tap = !drag.far && e.type === "pointerup" && e.timeStamp - drag.t0 < 450;
                vel = noMotion || idle ? BASE : Math.max(-0.02, Math.min(0.02, drag.v));
                drag = null;
                box.classList.remove("is-drag");
                try {
                    box.releasePointerCapture(e.pointerId);
                }
                catch (x) { }
                if (tap) {
                    vel = BASE;
                    setBig(!big);
                }
                kick();
            };
            if (w.PointerEvent) {
                box.classList.add("can-drag");
                listen(box, "pointerdown", down);
                listen(box, "pointermove", move);
                listen(box, "pointerup", up);
                listen(box, "pointercancel", up);
                listen(d, "pointerdown", function (e) { if (big && !box.contains(e.target))
                    setBig(false); });
                listen(d, "keydown", function (e) { if (big && (e.key === "Escape" || e.key === "Esc"))
                    setBig(false); });
            }
            listen(w, "resize", function () { if (big)
                place(); size(); kick(); });
            listen(d, "visibilitychange", kick);
            if ("IntersectionObserver" in w)
                trackIntersectionObserver(function (e) { on = e[0].isIntersecting; if (on)
                    kick(); }).observe(cv);
            kick();
        }
    }
    function enhance() {
        var auto = location.search.indexOf("auto=1") >= 0;
        if (auto)
            host.classList.add("auto");
        if ("IntersectionObserver" in window && location.search.indexOf("noanim") < 0) {
            host.classList.add("js");
            var els = document.querySelectorAll("#app>*");
            els.forEach(function (e) { e.classList.add("rv"); });
            var io = trackIntersectionObserver(function (es) { es.forEach(function (x) { if (x.isIntersecting && (x.intersectionRatio >= .06 || x.intersectionRect.height >= innerHeight * .25)) {
                x.target.classList.add("in");
                io.unobserve(x.target);
            } }); }, { threshold: [0, .02, .06], rootMargin: "0px 0px -4% 0px" });
            els.forEach(function (e) { io.observe(e); });
        }
        $("totop").onclick = function () { if (location.search.indexOf("auto=1") >= 0) {
            $("top").scrollIntoView({ behavior: "smooth", block: "start" });
            try {
                parent.postMessage({ type: "xlnt-salary-top" }, "*");
            }
            catch (e) { }
        }
        else
            window.scrollTo({ top: 0, behavior: "smooth" }); };
        globeInit();
        fitTtl();
        listen(window, "resize", fitTtl);
        if (document.fonts && document.fonts.load) {
            document.fonts.load("20px Inter").then(fitTtl);
            document.fonts.ready.then(fitTtl);
        }
    }
    var NOTES = [
        "<b>Employer side.</b> The \u201CInclude employer data\u201D toggle adds the employer\u2019s tax charge (13% social contribution tax, 10% kiva, or neither), total employer cost and total government tax and contribution revenue to the step-by-step table. Social contribution tax and kiva reliefs (e.g. for labour market entrants or people with reduced work capacity) are not calculated. When \u201CWorking pensioner\u201D is selected, no employer tax charge is calculated: employers do not pay social contribution tax for employees receiving a pension in their own right (Szocho tv. 5. \u00A7 (1) g)). The salary of an employee receiving a pension in their own right is not subject to contributions under Tbj., so it is not included in the kiva tax base (Katv. 20. \u00A7 (2) a); Tbj. 4. \u00A7 11., 6. \u00A7 (1)). The laws promulgated in Magyar K\u00F6zl\u00F6ny 2026/183. do not change the 13% social contribution tax rate or the 10% kiva rate.",
        "<b>Median.</b> The median is the salary with equal numbers of people earning more and less; it is not distorted by unusually high salaries, so it represents \u201Ctypical\u201D earnings better than the average. A grey triangle marks it on the 2026 gross salary slider (KSH, 2026. September: 615 500 Ft).",
        "<b>Employer charges.</b> Under the general rules, employers pay 13% social contribution tax on gross salaries, or 10% kiva if subject to small business tax (kiva), but not in every case: some tax bases are exempt or eligible for relief. The calculator does not account for these.",
        "<b>Tax credit is not available</b> on all income. Szja tv. 33. \u00A7 (effective from 2027.01.01) grants it only on \u201Cwages\u201D as defined in 3. \u00A7 21., so it generally does not apply, for example, to mandate fees paid to a company member (member-manager), remuneration of a member personally contributing to the business, sole trader withdrawals or flat-rate-taxed income, income from primary agricultural production, or income under a mandate contract. Eligibility is defined by Szja tv. 3. \u00A7 21. and 57. (the wording of point 57. effective from 2027.01.01) and related laws; in these cases, turn off the \u201CI am eligible for the tax credit\u201D option in the 2027 column.",
        "<b>Legal basis.</b> 2027: az egyes t\u00F6rv\u00E9nyeknek a csal\u00E1dokat \u00E9rint\u0151 kedvezm\u00E9nyek \u00E1talak\u00EDt\u00E1s\u00E1t \u00E9s az ad\u00F3j\u00F3v\u00E1\u00EDr\u00E1s bevezet\u00E9s\u00E9t \u00E9rint\u0151 m\u00F3dos\u00EDt\u00E1s\u00E1r\u00F3l sz\u00F3l\u00F3 2026. \u00E9vi LXXVII. t\u00F6rv\u00E9ny (Magyar K\u00F6zl\u00F6ny 2026/183., 2026. November 30.; adopted by the Orsz\u00E1ggy\u0171l\u00E9s on 2026. November 24.; enters into force on 2027. January 1., 22. \u00A7), and Szja tv. 33\u201344. \u00A7, 48\u201349. \u00A7 and 116. \u00A7 as established by that Act, effective from 2027.01.01. 2026: the wording of Szja tv. effective until 2026.12.31, and 2025. \u00E9vi XIII., XIV., XV. \u00E9s XVI. t\u00F6rv\u00E9ny (effective until 2026.12.31; repealed by 2026. \u00E9vi LXXVII. t\u00F6rv\u00E9ny 21. \u00A7, but under its 23. \u00A7 still applicable to tax liabilities for 2026). The 2027 minimum wage (347 000 Ft) and guaranteed minimum wage (396 000 Ft) are planned amounts under the wage agreement; no government decree has been issued yet. Average gross earnings used for the under-25 relief cap: 2026: 715 765, 2027: 745 500 Ft.",
        "<b>Not included</b> in the calculation: activity-based (primary agricultural producer) relief, other benefits affecting the tax advance base, tax-exempt or separately taxed income (e.g. cafeteria benefits, dividends), the social security contribution cap, and other deductions (e.g. trade union dues, garnishments).",
        "<b>Map \u2013 data.</b> Colours use KSH TIMEA\u2019s actual 2025 data by registered address, broken down to municipality level. Overlaid are KSH Monitor\u2019s January\u2013September 2026 district-level average gross earnings by place of residence (preliminary) and the change from 2025; the 2026 data excludes December, so the change may underestimate wage growth. The occupation filter is an estimate: the area average is multiplied by the ratio of national average earnings for that occupation in 2025 to the national average (705 008 Ft, KSH STADAT 20.2.1.49), with a floor at the minimum wage (FEOR 9) or the guaranteed minimum wage; KSH does not publish earnings by occupation \u00D7 area, so actual local salaries may differ. Job advertisement salaries are not used: no free official source with district-level data is available. " + "<b>Charts and map.</b> Map colours show KSH TIMEA\u2019s 2025 average gross earnings by place of residence (full-time employees); Budapest districts show KSH Monitor\u2019s January\u2013September 2026 data by place of residence, which covers a different period and is therefore not directly comparable with the national figure. Population figures are the resident population from the 2022 census (2022. October 1.). Earnings data may be missing for small municipalities. Average earnings are an area average, not your salary or the salary at your workplace.",
        "<b>Tax return line numbers.</b> The numbers in the \u201CLine\u201D column refer to lines on the 25SZJA (2553) return for the 2025 tax year, for illustration: 26SZJA is not yet available, and the structure and line numbers of the form for the 2027 tax year may differ because the new rules make the reliefs tax reductions. The sample return is not an official form and does not replace NAV\u2019s draft tax return.",
        "<b>Charts.</b> The charts show a range around your selected salary (from 90% of the lower of your 2026 and 2027 net salaries to 110% of the higher), including the selected tax reliefs; the gross-to-net conversion is a calculated value based on simplified assumptions about deductions."
    ];
    var DISC = "<h2>Important legal disclaimer</h2><p>This calculator is a tool <b>for information and illustration only</b>. It does not constitute tax advice or legal, accounting or payroll services, and is <b>not an official calculation</b>: it does not replace your employer\u2019s payroll calculation, a ruling from NAV or tailored professional advice.</p><p>The calculation is based on simplifying assumptions (e.g. one employment relationship, an unchanged monthly salary and full eligibility for the selected reliefs), and therefore, in certain cases \u2013 particularly where there are multiple types or sources of income, changes in employment relationships during the year, changes in parameters (minimum wage, average earnings, relief amounts), effects from earlier periods, individual circumstances or questions of statutory interpretation \u2013 it <b>may contain errors and/or be incomplete</b>. The 2027 figures are based on the text of 2026. \u00E9vi LXXVII. t\u00F6rv\u00E9ny (Magyar K\u00F6zl\u00F6ny 2026/183., 2026. november 30.) and on planned parameters (e.g. the 2027 minimum wage); the latter may change until the government decree is published. The year-end refund, employer cost, government tax and contribution revenue, and effective rates are estimates; the actual amount is determined by the employer\u2019s payroll calculation and the annual personal income tax return. Data processing is governed by the privacy notice.</p><p>Use of the calculator, use of its results and decisions based on them are solely the user\u2019s responsibility. To the fullest extent permitted by law, Sarinay D\u00E1vid, sole proprietor, <b>excludes all liability</b> for any direct or indirect loss, lost profit, fine, late-payment surcharge or any other detriment arising from the use of, or inability to use, the calculator. This information is neither an offer nor a contractual commitment.</p><p>The data shown on the map and in the sample tax return (KSH gross average earnings, census resident population, 25SZJA line numbers) are for information only; the source data may relate to different periods. Sarinay D\u00E1vid, sole proprietor, accepts no responsibility for their accuracy, completeness or currency; regional averages cannot be applied to an individual salary, and the line numbers cannot be applied to the 2027 form.</p><p>For a calculation tailored to your specific circumstances, please consult a tax expert or your employer\u2019s payroll specialist. Contact: xlntbi.hu.</p>";
    var TIPP = "<div class=\"tipi\" aria-hidden=\"true\">\uD83D\uDCA1</div><div><b>Legal pay, the full increase in take-home pay</b><p>From 2027, the tax credit delivers a noticeable increase in take-home pay mainly for those earning around the minimum wage. This extra amount belongs to the employee. If you have agreed on a net salary, check that the extra amount for 2027 actually appears on your payslip, in your bank account or in your pay envelope. Do not let your employer pocket the relief you are entitled to following the legislative changes.</p><p>All wages must be paid entirely legally. Where part of the pay is paid \u201Cunder the table\u201D, the employee loses out: their pension, sickness benefit, infant care benefit and unemployment benefit will be lower, and obtaining a loan will be harder. It is also important that companies do not use the increase in take-home pay to justify smaller gross pay rises: if pay differentials narrow, performance incentives weaken and the grey economy may grow.</p><p>The employer applies the tax credit through monthly payroll during the year, but you can also choose not to claim it during the year and instead claim it as a lump sum in your annual personal income tax return \u2013 this is your right, and the money is still yours. <span class=\"small\">(Claiming rules: Szja tv. 33. \u00A7, 48\u201349. \u00A7, effective from 2027.01.01; details of the tax return are set out in NAV guidance.)</span></p><p>If you find that your employer is not declaring part of your pay, ask NAV (nav.gov.hu, 1819), the occupational safety and labour authority or the employment supervision authority for information, or consult a tax expert.</p></div>";
    var SRC = [
        ["2026. \u00E9vi LXXVII. t\u00F6rv\u00E9ny egyes t\u00F6rv\u00E9nyeknek a csal\u00E1dokat \u00E9rint\u0151 kedvezm\u00E9nyek \u00E1talak\u00EDt\u00E1s\u00E1t \u00E9s az ad\u00F3j\u00F3v\u00E1\u00EDr\u00E1s bevezet\u00E9s\u00E9t \u00E9rint\u0151 m\u00F3dos\u00EDt\u00E1s\u00E1r\u00F3l \u2013 Magyar K\u00F6zl\u00F6ny 2026/183., 2026. november 30. (pp. 6648\u20136660.); enters into force on 2027. janu\u00E1r 1. \u2013 Nemzeti Jogszab\u00E1lyt\u00E1r", "https://njt.hu/jogszabaly/2026-77-00-00"],
        ["Bill No. T/929. and consolidated proposal T/929/12. adopted on 24 November 2026 (background) \u2013 Orsz\u00E1ggy\u0171l\u00E9s", "https://www.parlament.hu/irom43/00929/00929-0011.pdf"],
        ["1995. \u00E9vi CXVII. t\u00F6rv\u00E9ny a szem\u00E9lyi j\u00F6vedelemad\u00F3r\u00F3l (text effective until 2026.12.31: 3. \u00A7, 29/A\u201329/H. \u00A7; text effective from 2027.01.01: 33\u201344. \u00A7, 48\u201349. \u00A7, 116. \u00A7) \u2013 Nemzeti Jogszab\u00E1lyt\u00E1r", "https://njt.hu/jogszabaly/1995-117-00-00"],
        ["2025. \u00E9vi XIII., XIV., XV. \u00E9s XVI. t\u00F6rv\u00E9ny (allowance for mothers under 30 and mothers raising two or three children; allowance for infant care benefit, child care benefit and adoption benefit), effective until 2026.12.31 \u2013 Nemzeti Jogszab\u00E1lyt\u00E1r", "https://njt.hu"],
        ["Hungarian Labour Code (2012. \u00E9vi I. tv.) 139\u2013143. \u00A7 \u2013 wage supplements; 437/2015. \u00E9s 285/2011. Korm. rendelet \u2013 daily allowances; Tbj. (2019. \u00E9vi CXXII. tv.) 27., 34., 37. \u00A7 \u2013 Nemzeti Jogszab\u00E1lyt\u00E1r", "https://njt.hu"],
        ["NAV: personal income tax, tax reliefs, tax return guide (25SZJA, 2553)", "https://nav.gov.hu/ado/szja"],
        ["KSH TIMEA (TYWN005): average gross earnings by registered address, 2025 \u2013 map colours", "https://www.ksh.hu/teruleti-idosorok"],
        ["KSH Monitor \u2013 Earnings: average gross earnings by district, January\u2013September 2026 (by place of residence, provisional) \u2013 the map\u2019s 2026 layer and Budapest districts", "https://www.ksh.hu/heti-monitor/keresetek.html"],
        ["KSH STADAT 20.1.1.52: average gross earnings of full-time employees by occupation (FEOR-08), 2025 \u2013 occupation filter", "https://www.ksh.hu/stadat_files/mun/hu/mun0208.html"],
        ["KSH STADAT 20.2.1.49: total gross earnings and headcount, quarters I\u2013IV of 2025 (national average: 705 008 Ft) \u2013 occupation filter ratio", "https://www.ksh.hu/stadat_files/mun/hu/mun0201.html"],
        ["KSH first release, Earnings, September 2026: median gross earnings 615 500 Ft \u2013 grey marker on the 2026 gross salary slider", "https://www.ksh.hu/gyorstajekoztatok/ker"],
        ["2018. \u00E9vi LII. t\u00F6rv\u00E9ny a szoci\u00E1lis hozz\u00E1j\u00E1rul\u00E1si ad\u00F3r\u00F3l (13%) \u2013 Nemzeti Jogszab\u00E1lyt\u00E1r", "https://njt.hu/jogszabaly/2018-52-00-00"],
        ["2012. \u00E9vi CXLVII. t\u00F6rv\u00E9ny a kisad\u00F3z\u00F3 v\u00E1llalkoz\u00E1sok t\u00E9teles ad\u00F3j\u00E1r\u00F3l \u00E9s a kisv\u00E1llalati ad\u00F3r\u00F3l (kiva, 10%) \u2013 Nemzeti Jogszab\u00E1lyt\u00E1r", "https://njt.hu/jogszabaly/2012-147-00-00"],
        ["KSH 2022 census: resident population (1 October 2022)", "https://nepszamlalas2022.ksh.hu"],
        ["KSH: average gross earnings (under-25s\u2019 relief cap: 2026: 715 765 Ft, 2027: 745 500 Ft)", "https://www.ksh.hu"],
        ["Calculation and editing: XLNT BI", "https://xlntbi.hu"]
    ];
    function texts() { var tp = $("tipp"); if (tp)
        tp.innerHTML = TIPP; $("srcList").innerHTML = SRC.map(function (x) { return "<li>" + x[0] + " \u2013 <a href=\"" + x[1] + "\" target=\"_blank\" rel=\"noopener\">" + (function (u) { u = u.replace(/^https?:\/\//, ""); return u.length > 48 ? u.split("/")[0] + "/\u2026" : u; })(x[1]) + "</a></li>"; }).join(""); $("notes").innerHTML = NOTES.map(function (n) { return "<p style=\"margin:0 0 8px\">" + n + "</p>"; }).join(""); $("discl").innerHTML = DISC; }
    window.__DISC = function () { return DISC.replace(/<h2>.*?<\/h2>/, "").replace(/<\/p><p>/g, "\n\n").replace(/<[^>]+>/g, ""); };
    function crTxt(sh) { var o = opts(27); o.claim = true; var g = G[27], c = calc(o, g, 2027).cr, p = g ? (c / g * 100).toFixed(2).replace(".", DECIMAL_SEP) : (CALC_LANG === "en" ? "0.00" : "0,00"); return sh ? p + "%" : "tax credit: " + grp(c) + " Ft (of gross pay " + p + "%)"; }
    function lateOn() { return S[27].claim !== false && !!S[27].late; }
    function LRnow() { if (!lateOn())
        return null; var o = opts(27); o.claim = true; return lateRefund(o, G[27]); }
    function effNow(y) { var o = opts(y); if (y === 27 && lateOn())
        o.claim = true; var c = calc(o, G[y], y === 26 ? 2026 : 2027), er = empRate(EMP.on ? EMP.t : "szocho", o.nyug), g = G[y] || 1; return { szja: c.szja / g, emp: (c.szja + c.tb) / g, net: c.net / (g * (1 + er)), er: er }; }
    window.__X33 = { st: function () { return JSON.parse(JSON.stringify({ G: [G[26], G[27]], W: OTH.W, O: OTH })); }, share: function () { return shareParams(); }, setG: function (y, v) { setG(y, v); upd(); } };
    window.__STATE = function () { return { G: G, o26: opts(26), o27: opts(27), a: curNet(26), b: curNet(27), S: S, lr: LRnow(), e26: effNow(26), e27: effNow(27), empT: EMP.on ? EMP.t : "szocho" }; };
    function loadJs(src) { return new Promise(function (res, rej) { var s = document.createElement("script"); s.src = src; s.onload = res; s.onerror = rej; document.head.appendChild(s); }); }
    function rng(N, M2) {
        var o26 = opts(26), o27 = opts(27), D = chartData(o26, o27, G[26], G[27], N || 80, M2 || 60);
        return { o26: o26, o27: o27, a: D.a, b: D.b, nLo: D.nLo, nHi: D.nHi, gLo: D.gLo, gHi: D.gHi, D: D };
    }
    var BAD_SUB = ["kurva", "geci", "picsa", "faszfej", "fasszop", "faszkal", "bazdmeg", "bazmeg", "kibasz", "megbasz", "baszd", "baszod", "baszik", "baszta", "buzi", "buzeran", "kocsog", "szarhazi", "szarjan", "szopjal", "szopj", "szopd", "nyalj", "csicska", "hulye", "agyatlan", "retkes", "rohad", "dogelj", "dogoljon", "anyad", "anyadat", "kurafi", "kurvaanyad", "fuck", "shit", "bitch", "cunt", "nigg", "fagg", "whore", "slut", "pussy", "asshole", "arsehole", "bastard", "dickhead", "motherf", "wanker", "twat", "blowjob", "handjob", "cumshot", "porn", "pedo", "rapist", "nazi", "hitler", "nyilas", "szalasi", "stalin", "sztalin", "heilh", "siegh", "kkk", "isis", "alqaeda", "bongyor", "genyo", "kommunista", "fideszes", "fidesz", "magyarpeter", "jobbik", "mihazank", "mszp", "momentum", "lmp", "sorosz", "soros", "allahu", "dzsihad", "jihad", "antikrisztus", "sataniz", "sotanista", "szentlelek", "kurvaisten", "istenverte"];
    var BAD_TOK = ["fasz", "faszom", "faszt", "faszos", "pina", "pinat", "pinaja", "szar", "szarok", "szart", "szaros", "szarzsak", "geci", "cock", "dick", "cum", "tits", "tit", "rape", "nazi", "tiszas", "dk", "kdnp", "mkkp", "fkgp", "ndk"];
    function norm(s) {
        s = String(s || "").toLowerCase();
        var map = { "0": "o", "1": "i", "3": "e", "4": "a", "5": "s", "7": "t", "8": "b", "9": "g", "@": "a", "$": "s", "!": "i", "|": "i", "\u20AC": "e", "+": "t", "\u00DF": "ss" };
        s = s.replace(/[0134578@$!|€+9ß]/g, function (c) { return map[c] || c; });
        s = s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ő/g, "o").replace(/ű/g, "u");
        return s;
    }
    function badNick(raw) {
        var n = norm(raw);
        if (!n.trim())
            return false;
        var squash = n.replace(/[^a-z]/g, "").replace(/(.)\1+/g, "$1");
        var squash2 = n.replace(/[^a-z]/g, "");
        for (var i = 0; i < BAD_SUB.length; i++) {
            var w = BAD_SUB[i], wc = w.replace(/(.)\1+/g, "$1");
            if (squash2.indexOf(w) >= 0 || (wc.length >= 5 && squash.indexOf(wc) >= 0))
                return true;
        }
        var toks = n.split(/[^a-z]+/).filter(Boolean);
        for (var j = 0; j < toks.length; j++) {
            var t = toks[j], t1 = t.replace(/(.)\1+/g, "$1");
            for (var k = 0; k < BAD_TOK.length; k++) {
                var w2 = BAD_TOK[k];
                if (t === w2 || t1 === w2.replace(/(.)\1+/g, "$1"))
                    return true;
                if (/^(fasz|geci)/.test(w2) && t.indexOf(w2) === 0)
                    return true;
            }
        }
        return false;
    }
    function nickForPdf() { var v = ($("nick").value || "").trim(); return badNick(v) ? "Nickname" : v; }
    function imgData(src) { return new Promise(function (res) { var im = new Image(); im.onload = function () { try {
        var c = document.createElement("canvas");
        c.width = im.naturalWidth;
        c.height = im.naturalHeight;
        var x = c.getContext("2d");
        x.fillStyle = "#ffffff";
        x.fillRect(0, 0, c.width, c.height);
        x.drawImage(im, 0, 0);
        res({ d: c.toDataURL("image/png"), w: c.width, h: c.height });
    }
    catch (e) {
        res(null);
    } }; im.onerror = function () { res(null); }; im.src = src; }); }
    function embedded() { try {
        return window.top !== window.self && !window.top.location.hostname;
    }
    catch (e) {
        return true;
    } }
    function occPdfReady() { if (!OCC && !window.__occQ)
        return Promise.resolve(0); return new Promise(function (res) { occLoad(function () { if (!MS.feor && window.__occQ && MS.F) {
        var r = MS.F.rows.filter(function (z) { return z[0] === window.__occQ; })[0];
        if (r)
            occSet(r, true);
    } loadAux("feortxt", function () { res(0); }); }); }); }
    function occRegion(T) {
        var nm = null, v = null, src = "";
        if (MAP.lvl >= 2 && MAP.jaras && T.j[MAP.jaras]) {
            nm = MAP.jaras + " district (" + T.j[MAP.jaras][0] + " county)";
            v = T.j[MAP.jaras][1];
            src = "the district selected on the map";
        }
        else {
            var mg = MAP.megye || ($("stMegye") && $("stMegye").value) || "";
            if (mg && T.m[mg]) {
                nm = mg === "Budapest" ? "Budapest" : mg + " megye";
                v = T.m[mg];
                src = MAP.megye ? "the area selected on the map" : "your specified county";
            }
        }
        return nm ? { n: nm, v: v, src: src } : null;
    }
    function occAnalysis() {
        var f = MS.feor, T = window.__T && window.__T.feortxt;
        if (!f || !MS.F || !T)
            return null;
        var nat = MS.F.avg, ra = f[2] / nat, fl = f[0].charAt(0) === "9" ? FLOOR[2025].mw : FLOOR[2025].gm, R = occRegion(T), pub = T.P.indexOf(f[0]) >= 0 || T.P.indexOf(f[0].slice(0, 2)) >= 0, e = R && !pub ? Math.max(R.v * ra, fl) : Math.max(f[2], fl), o26 = opts(26), o27 = opts(27), e6 = Math.max(e, MINW[26]), e7 = Math.max(e, MINW[27]), pos = G[26] / e * 100, eN = calc(o27, e7, 2027).net - calc(o26, e6, 2026).net;
        var A = { f: f, nat: nat, ra: ra, R: R, e: e, e6: e6, e7: e7, pos: pos, eN: eN, pub: pub, fl: fl, txt: T.O[f[0]] || T.G[f[0].slice(0, 2)] || "", low: (R && !pub ? R.v * ra : f[2]) < fl };
        A.posTxt = A.low ? "\u2013 because the comparison baseline here is the " + (f[0].charAt(0) === "9" ? "minimum wage" : "guaranteed minimum wage") + " is at its 2025 level \u2013 this mainly indicates that wages in this occupation and area are close to the statutory minimum; for an accurate comparison, check local job advertisements too." : pos < 80 ? "is well below average. This may reflect less experience, a smaller employer, no pay supplements, or simpler duties within the occupation; it is worth comparing with local job advertisements." : pos < 95 ? "is slightly below average \u2013 within the usual range of variation for this occupation." : pos <= 105 ? "is roughly average." : pos <= 125 ? "is slightly above average \u2013 within the usual range of variation for this occupation." : "is well above average (e.g. more experience, a larger employer, managerial or specialist duties, pay supplements).";
        A.regTxt = !R ? "You have not specified an area, so the analysis uses national data. Click a county or district on the map, or select your county, to get a regional estimate too." : R.n === "Budapest" ? "In Budapest, pay levels (all occupations combined) as a share of the national average: " + Math.round(R.v / nat * 100) + "%: corporate headquarters and financial and IT companies are located here, so wages are higher in most occupations, but so is the cost of living."
            : R.v / nat >= 1.05 ? R.n + " area with above-average wages (all occupations combined, as a share of the national average: " + Math.round(R.v / nat * 100) + "%): there tend to be more large industrial or service-sector employers here."
                : R.v / nat >= .95 ? R.n + " wage level (all occupations combined) is close to the national average (" + Math.round(R.v / nat * 100) + "%)."
                    : R.n + " area with below-average wages (all occupations combined, as a share of the national average: " + Math.round(R.v / nat * 100) + "%): there are fewer large, high-paying employers and more small businesses, agricultural and public-sector jobs.";
        if (R && pub)
            A.regTxt += " However, pay in this occupation is largely determined by a national pay scale or salary system, so actual regional differences are small; we therefore used the occupation's national average for comparison (the map's regional estimate shows a larger difference).";
        return A;
    }
    function pdfLibs() { return Promise.all([window.jspdf ? 0 : loadJs("/calculator-assets/netto-ber-2027/jspdf.umd.min.js"), window.__DV ? 0 : loadJs("/calculator-assets/netto-ber-2027/font-dejavu.js"), Promise.resolve(0), Promise.resolve(null), occPdfReady()]); }
    function pdfEmbedded() {
        var base = location.origin + location.pathname, q = shareParams(), nk = ($("nick").value || "").trim().slice(0, 30);
        var full = base + "?" + (q ? q + "&" : "") + "honnan=beagyazas#secPdf", pdf = base + "?" + (q ? q + "&" : "") + "pdfnow=1" + (nk ? "#n=" + encodeURIComponent(nk) : "");
        engEv("pdf:beagyazva");
        try {
            engSend();
        }
        catch (e) { }
        var nav = false;
        try {
            window.top.location.href = full;
            nav = true;
        }
        catch (e) { }
        var w = window.open(pdf, "_blank");
        $("pdfMsg").innerHTML = w ? "The PDF is generated in a new tab." + (nav ? " Meanwhile, the calculator switches to xlntbi.hu with the same settings." : "") : "Your browser blocked the new tab. <a href=\"" + pdf + "\" target=\"_blank\" rel=\"noopener\">Click here for the PDF</a>.";
    }
    function pdfNow() {
        var h = location.hash.match(/(?:^#|&)n=([^&]*)/);
        if (h)
            try {
                $("nick").value = decodeURIComponent(h[1]).slice(0, 30);
            }
            catch (e) { }
        var ov = document.createElement("div");
        ov.className = "pdfov";
        ov.innerHTML = "<div><b>Generating PDF\u2026</b><small>This will take a few seconds, then it will appear here.</small></div>";
        host.appendChild(ov);
        pdfLibs().then(function (r) { return window.calcReady(function () { return makePdf(r[3]); }); }).then(function (doc) { location.replace(doc.output("bloburl")); }).catch(function (e) { ov.innerHTML = "<div><b>The PDF could not be generated.</b><small>" + ((e && e.message) || "") + " \u2013 you can try again using the PDF button at the bottom of the page.</small></div>"; trackTimeout(function () { ov.remove(); }, 6000); });
    }
    $("pdfBtn").onclick = function () {
        if (embedded()) {
            pdfEmbedded();
            return;
        }
        var btn = this, lab0 = "Create PDF (A4, new tab)";
        btn.disabled = true;
        btn.classList.remove("okk");
        btn.textContent = "Preparing\u2026";
        $("pdfMsg").textContent = "Creating PDF\u2026";
        var win = window.open("", "_blank");
        pdfLibs().then(function (r) {
            return window.calcReady(function () { return makePdf(r[3]); }).then(function (doc) {
                var url = doc.output("bloburl");
                if (win)
                    win.location.href = url;
                else
                    window.open(url, "_blank");
                $("pdfMsg").textContent = badNick($("nick").value) ? "Done \u2013 the PDF opened in a new tab (the generic label \u201CNickname\u201D appears instead of your nickname)." : "Done \u2013 the PDF opened in a new tab.";
                btn.disabled = false;
                btn.textContent = "Done \u2713 \u2013 opened in a new tab";
                btn.classList.add("okk");
                trackTimeout(function () { btn.textContent = lab0; btn.classList.remove("okk"); }, 4000);
            });
        }).catch(function (e) { if (win)
            win.close(); $("pdfMsg").textContent = "The PDF could not be generated: " + (e && e.target && e.target.src ? "cannot be loaded: " + e.target.src.split("/").slice(-2).join("/") : (e && e.message) || e); btn.disabled = false; btn.textContent = lab0; });
    };
    window.__makePdf = function (l) { return makePdf(l); };
    window.__badNick = badNick;
    function pdfCal(doc, x, y, w, h) {
        var d = new Date(), yy = d.getFullYear(), m = d.getMonth(), t = d.getDate(), off = (new Date(yy, m, 1).getDay() + 6) % 7, dim = new Date(yy, m + 1, 0).getDate(), wd = CALC_LANG === "en" ? ["M", "T", "W", "T", "F", "S", "S"] : ["H", "K", "Sz", "Cs", "P", "Sz", "V"];
        doc.setFillColor(255, 255, 255);
        doc.setDrawColor(4, 120, 87);
        doc.setLineWidth(.7);
        doc.roundedRect(x, y, w, h, 1.8, 1.8, "FD");
        doc.setFont("DV", "bold");
        doc.setFontSize(5.2);
        doc.setTextColor(0);
        var cw = (w - 4) / 7;
        for (var i = 0; i < 7; i++)
            doc.text(wd[i], x + 2 + cw * (i + .5), y + 3.6, { align: "center" });
        doc.setDrawColor(0);
        doc.setLineWidth(.2);
        doc.line(x + 2, y + 4.6, x + w - 2, y + 4.6);
        var rh = (h - 6.2) / 6;
        doc.setFont("DV", "bold");
        doc.setFontSize(5.4);
        for (var i = 1; i <= dim; i++) {
            var p = off + i - 1, c = p % 7, r = Math.floor(p / 7), cx = x + 2 + cw * (c + .5), cy = y + 5.4 + rh * (r + .5);
            if (i === t) {
                doc.setFillColor(4, 120, 87);
                doc.roundedRect(cx - cw * .42, cy - rh * .5, cw * .84, rh * .95, .7, .7, "F");
                doc.setTextColor(0);
            }
            else
                doc.setTextColor(c >= 5 ? 110 : 0);
            doc.text(String(i), cx, cy + 1.2, { align: "center" });
        }
        doc.setTextColor(0);
    }
    function pdfClock(doc, x, y, w, h) {
        var d = new Date(), z = function (n) { return ("0" + n).slice(-2); };
        doc.setFillColor(236, 253, 245);
        doc.setDrawColor(52, 211, 153);
        doc.setLineWidth(.5);
        doc.roundedRect(x, y, w, h, 1.8, 1.8, "FD");
        doc.setTextColor(6, 78, 59);
        doc.setFont("DV", "bold");
        doc.setFontSize(12.5);
        doc.text(z(d.getHours()) + ":" + z(d.getMinutes()) + ":" + z(d.getSeconds()), x + w / 2, y + h / 2 + 0.6, { align: "center" });
        doc.setFont("DV", "normal");
        doc.setFontSize(5.6);
        doc.setTextColor(6, 78, 59);
        doc.text(d.toLocaleDateString("en-GB", { year: "numeric", month: "long", day: "numeric" }), x + w / 2, y + h - 3.2, { align: "center" });
        doc.text(d.toLocaleDateString("en-GB", { weekday: "long" }), x + w / 2, y + 5.2, { align: "center" });
        doc.setTextColor(0);
    }
    function pdfPage2(doc) {
        doc.addPage();
        var y = 12, W = 190, pg = 2, a = calc(opts(26), G[26], 2026), b = calc(opts(27), G[27], 2027);
        function foot() { doc.setFont("DV", "normal"); doc.setFontSize(6.2); doc.setTextColor(110); doc.text("XLNT BI salary calculator \u00B7 xlntbi.hu \u00B7 " + (CALC_LANG === "en" ? "page " + pg : pg + ". oldal"), 105, 290, { align: "center" }); doc.setTextColor(0); }
        function np() { foot(); doc.addPage(); pg++; y = 12; }
        function h(t) { y += 2; if (y > 255)
            np(); doc.setFont("DV", "bold"); doc.setFontSize(10); doc.setTextColor(0); doc.text(t, 10, y); y += 2; doc.setDrawColor(4, 120, 87); doc.setLineWidth(.5); doc.line(10, y, 200, y); y += 4; }
        function p(t, sz) { sz = sz || 7.4; doc.setFont("DV", "normal"); doc.setFontSize(sz); doc.setTextColor(40); var l = doc.splitTextToSize(t, W), lh = sz * .43; if (y + l.length * lh > 284)
            np(); doc.text(l, 10, y); y += l.length * lh + 1.6; doc.setTextColor(0); }
        function tbl(hd, rows, cw) {
            if (y + 5 + rows.length * 4.6 > 284)
                np();
            doc.setFontSize(7.4);
            doc.setFillColor(4, 120, 87);
            doc.rect(10, y, W, 5, "F");
            doc.setFont("DV", "bold");
            doc.setTextColor(0);
            var xs = [], x = 10;
            cw.forEach(function (c) { xs.push(x); x += c; });
            hd.forEach(function (t, i) { if (i)
                doc.text(t, xs[i] + cw[i] - 1.5, y + 3.5, { align: "right" });
            else
                doc.text(t, xs[i] + 1.5, y + 3.5); });
            y += 5;
            rows.forEach(function (r, k) {
                var bold = r[0].charAt(0) === "*";
                doc.setFont("DV", bold ? "bold" : "normal");
                if (k % 2) {
                    doc.setFillColor(236, 253, 245);
                    doc.rect(10, y, W, 4.6, "F");
                }
                r.forEach(function (v, i) { var t = typeof v === "number" ? grp(v) : String(v); if (i)
                    doc.text(t, xs[i] + cw[i] - 1.5, y + 3.3, { align: "right" });
                else {
                    t = bold ? t.slice(1) : t;
                    var L = doc.splitTextToSize(t, cw[0] - 3);
                    doc.text(L[0] + (L.length > 1 ? "\u2026" : ""), xs[i] + 1.5, y + 3.3);
                } });
                y += 4.6;
            });
            y += 3;
        }
        function d(x, z) { return sg(z - x).replace(/\s?Ft$/, ""); }
        var OA = occAnalysis();
        if (OA) {
            var f = OA.f;
            doc.setFont("DV", "bold");
            doc.setFontSize(12);
            doc.setTextColor(0);
            var tl = doc.splitTextToSize("Your occupation: " + f[1] + " (FEOR " + f[0] + ")", W);
            doc.text(tl, 10, y);
            y += tl.length * 5;
            p("Estimate based on KSH\u2019s 2025 average earnings by occupation and area. General information, not data about your workplace.", 6.8);
            var rw = [["National average gross earnings in this occupation (KSH, 2025)", f[2]], ["National average gross earnings, all occupations (2025)", OA.nat]];
            if (OA.R)
                rw.push(["Average earnings, all occupations \u2013 " + OA.R.n + " (2025)", OA.R.v]);
            if (OA.R && !OA.pub)
                rw.push(["*Estimated average for this occupation \u2013 " + OA.R.n, Math.round(OA.e / 1000) * 1000]);
            else if (OA.R)
                rw.push(["*Comparison basis (occupation with a pay scale): national average", Math.round(OA.e / 1000) * 1000]);
            rw.push(["Your gross salary in 2026", G[26]], ["Your gross salary in 2027", G[27]]);
            tbl(["Item", "Ft/month"], rw, [150, 40]);
            if (OA.R && !OA.pub)
                p("Estimated regional average = regional average \u00D7 (national average for the occupation / national average = " + String(Math.round(OA.ra * 100) / 100).replace(".", DECIMAL_SEP) + ")" + (OA.low ? "; the result uses the 2025 " + (f[0].charAt(0) === "9" ? "minimum wage (" + ft(OA.fl) + ")" : "guaranteed minimum wage (" + ft(OA.fl) + ")") + " would fall below this, so we used that amount" : "") + ". " + (OA.R ? "Area: " + OA.R.src + "." : ""), 6.8);
            h("Where do you rank within your occupation?");
            p("Your 2026 gross salary (" + ft(G[26]) + ") the " + (OA.R && !OA.pub ? "estimated regional average " : "of the national average for the occupation ") + Math.round(OA.pos) + "%" + (OA.low ? " " : ", vagyis ") + OA.posTxt + " The estimate is for 2025; average earnings continued to rise in 2026, so the actual gap may be a few percentage points less favourable.");
            p("2027: if your occupation is " + (OA.R && !OA.pub ? "estimated regional " : "national ") + "average salary (approx. " + ft(Math.round(OA.e / 1000) * 1000) + ") in both years, with your selected allowances your net pay " + (OA.e7 > OA.e6 ? "with the increase in the minimum wage (" + ft(OA.e6) + " \u2192 " + ft(OA.e7) + ") and including the rule change" : "due solely to rule changes") + (Math.abs(OA.eN) < 0.5 ? " would remain unchanged. " : " monthly " + sg(OA.eN) + " would change by this amount. ") + (OA.e7 > OA.e ? "The estimated average is below the minimum wage, so we used at least the minimum wage for both years; this pay level falls within the tax credit range." : OA.e < 2 * P.y27.mw ? "This pay level is within the tax credit range (from the minimum wage to twice that amount, 347 000 \u2013 694 000 Ft in 2027)." : "This pay level is above the tax credit range (up to 694 000 Ft in 2027), so the tax credit provides no additional benefit here."));
            h("What determines pay in this occupation?");
            p(OA.txt);
            h("The region");
            p(OA.regTxt);
            p("Important: KSH data shows average gross earnings of full-time employees; it excludes tax-free benefits (e.g. daily allowances, tips, expense reimbursements) and self-employment income, and does not account for experience, company size or the precise duties of the job. Averages for low-paid occupations may also include public employment scheme workers. The accompanying text is a general description. Sources: KSH STADAT 20.1.1.52 (FEOR-08, 2025), KSH TIMEA 2025 (regional average).", 6.6);
            if (OTH.W.on || xAny())
                y += 3;
        }
        if (OTH.W.on || xAny()) {
            doc.setFont("DV", "bold");
            doc.setFontSize(12);
            doc.setTextColor(0);
            if (y > 250) {
                foot();
                doc.addPage();
                pg++;
                y = 12;
            }
            doc.text("Hourly wage, supplements and other income", 10, y);
            y += 5;
            p((OTH.W.on ? "The gross salary on page 1 is calculated from the hourly rate and hours attracting supplements below. " : "") + (xAny() ? "Page 1 excludes other income and expense reimbursements; the full monthly net total is shown in the table below." : ""));
            if (OTH.W.on) {
                var wx = wageCalc();
                h("Pay based on hourly rate / supplements (monthly, Ft)");
                tbl(["Item", "2026", "2027"], [[OTH.W.mode === "h" ? "Hourly wage, Ft/hour (supplement basis)" : "Supplement basis: monthly base salary / 174, Ft/hour", wx[26].h, wx[27].h], [OTH.W.mode === "h" ? "Regular working hours: " + String(OTH.W.hrs).replace(".", DECIMAL_SEP) + " hours \u00D7 hourly rate" : "Monthly base salary (original gross amount)", wx[26].reg, wx[27].reg], ["Pay supplements (night, shift, Sunday, public holiday)", wx[26].pot, wx[27].pot], ["Overtime (base pay + supplement)", wx[26].tul, wx[27].tul], ["*Monthly gross pay", G[26], G[27]]], [110, 40, 40]);
                var hr = [];
                [["ej", "Night work (+15%)"], ["mu", "Hours with shift supplement (+30%)"], ["va", "Sunday work (+50%)"], ["un", "Work on public holidays (+100%)"], ["t50", "Overtime on a working day (100% + 50%)"], ["t100", "Overtime on a rest day/public holiday (100% + 100%)"]].forEach(function (k) { if (OTH.W[k[0]])
                    hr.push(k[1] + ": " + String(OTH.W[k[0]]).replace(".", DECIMAL_SEP) + " hours"); });
                if (hr.length)
                    p("Hours entered per month: " + hr.join("; ") + "." + (wx.ejIgn ? " Night work supplement is not payable alongside shift supplement (Mt. 142. \u00A7), so night hours were not included." : ""));
                p("Legal basis: Mt. 139. \u00A7 (2)\u2013(3) \u2013 supplements are based on the hourly base wage, or 1/174 of the monthly base salary for monthly-paid employees; Mt. 140\u2013143. \u00A7 \u2013 standard rates under the Hungarian Labour Code (a collective agreement may provide more). Original gross salary: " + ft(OTH.W.g0[0]) + " / " + ft(OTH.W.g0[1]) + "." + (OTH.W.mode === "h" ? (Math.round(wx[27].h) === Math.round(wx[26].h) ? " In 2027, the hourly rate is unchanged (the two original gross salaries are identical)." : " For 2027, we increased the hourly rate in proportion to the two original gross salaries.") : "") + ((wx[26].low || wx[27].low) ? " The calculated pay is below the minimum wage; the calculator assumes full-time employment and therefore used the minimum wage." : ""));
            }
            if (xAny()) {
                var X = xObj(), A = calcX(opts(26), G[26], 2026, X), B = calcX(opts(27), G[27], 2027, X);
                h("My other income (monthly" + (OTH.jut ? ", in the bonus month" : "") + ", Ft)");
                var rr = [["Net salary (page 1)", a.net, b.net, d(a.net, b.net)]];
                if (A.tax || B.tax)
                    rr.push(["Additional pay (bonus, taxable portion of reimbursements) \u2013 gross", A.tax, B.tax, d(A.tax, B.tax)], ["Additional pay \u2013 net impact", A.taxNet, B.taxNet, d(A.taxNet, B.taxNet)]);
                if (OTH.rent)
                    rr.push(["Rental income: receipts", OTH.rent, OTH.rent, d(0, 0)], ["Rental income: 15% personal income tax (on the 90% taxable portion)", A.TR, B.TR, d(A.TR, B.TR)]);
                if (OTH.gyed)
                    rr.push(["Gyed", OTH.gyed, OTH.gyed, d(0, 0)], ["GYED: 10% pension contribution (after family contribution relief)", A.jG, B.jG, d(A.jG, B.jG)]);
                if (OTH.csed)
                    rr.push(["CSED (infant care benefit, tax- and contribution-free)", OTH.csed, OTH.csed, d(0, 0)]);
                if (OTH.borr)
                    rr.push(["Tips (tax-free)", OTH.borr, OTH.borr, d(0, 0)]);
                if (OTH.fsz)
                    rr.push(["Service charge (exempt from personal income tax)", OTH.fsz, OTH.fsz, d(0, 0)], ["Service charge: 18,5% social security contribution", A.fszJ, B.fszJ, d(A.fszJ, B.fszJ)]);
                if (OTH.uzm)
                    rr.push(["Fuel savings \u2013 tax-exempt portion", A.uzmEx, B.uzmEx, d(A.uzmEx, B.uzmEx)]);
                if (OTH.berl)
                    rr.push(["Commuting: travel passes and tickets", OTH.berl, OTH.berl, d(0, 0)]);
                if (OTH.akm)
                    rr.push(["Commuting by private car \u2013 tax-free portion (" + grp(OTH.akm) + " km)", A.autoEx, B.autoEx, d(A.autoEx, B.autoEx)]);
                if (OTH.nd)
                    rr.push(["Flat-rate domestic daily allowance (" + OTH.nd + " days \u00D7 9 000 Ft)", A.ndEx, B.ndEx, d(A.ndEx, B.ndEx)]);
                if (OTH.kd)
                    rr.push(["International daily allowance (" + OTH.kd + " days \u00D7 85 EUR \u00D7 " + String(OTH.eur).replace(".", DECIMAL_SEP) + " Ft)", A.kdEx, B.kdEx, d(A.kdEx, B.kdEx)]);
                if (A.ef.inc || B.ef.inc) {
                    A.ef.rows.forEach(function (q, i) { var q2 = B.ef.rows[i]; rr.push(["EFO \u2013 " + q.n + " (" + q.d + " days \u00D7 " + grp(q.w) + " Ft)", q.inc, q2.inc, d(q.inc, q2.inc)]); });
                    if (A.ef.taxable || B.ef.taxable)
                        rr.push(["EFO: 15% personal income tax on the amount above the limit (in the tax return)", A.ef.szja, B.ef.szja, d(A.ef.szja, B.ef.szja)]);
                }
                rr.push(["Family relief used (income tax + contributions)", A.fam + A.relW + A.relG, B.fam + B.relW + B.relG, d(A.fam + A.relW + A.relG, B.fam + B.relW + B.relG)]);
                rr.push(["*TOTAL MONTHLY NET PAY", A.net, B.net, d(A.net, B.net)]);
                tbl(["Item", "2026", "2027", "Change"], rr, [100, 30, 30, 30]);
                if (A.lost > 0.5 || B.lost > 0.5)
                    p("Unused family relief (cannot be deducted from either tax or contributions): 2026: " + ft(A.lost) + ", 2027: " + ft(B.lost) + ".");
                if (OTH.jut && opts(27).claim !== false && !opts(27).nonwage) {
                    var gm = G[27] + B.tax - OTH.jut, ar = [], ar0 = [];
                    for (var i = 0; i < 12; i++) {
                        ar0.push(gm);
                        ar.push(i === 11 ? gm + OTH.jut : gm);
                    }
                    var y0 = annual(opts(27), ar0, 2027), y1 = annual(opts(27), ar, 2027), mL = calc(opts(27), gm, 2027).cr - B.cr, yL = y0.cr - y1.cr;
                    p("Bonuses and the tax credit (2027): a bonus counts as wages, so in the month it is paid, the monthly tax credit " + (mL > 0.5 ? ft(mL) + "-tal kisebb" : "unchanged") + " (Szja tv. 49. \u00A7 (2), effective from 2027.01.01); in the annual reconciliation, with a bonus equal to one month's pay, the annual tax credit is " + (yL > 0.5 ? ft(yL) + "-tal kisebb" : "does not decrease") + " (Szja tv. 33. \u00A7 (4), effective from 2027.01.01). The table shows the bonus month.");
                }
                h("Jogalapok");
                var J = [];
                if (OTH.rent)
                    J.push("Rental income: 10% flat-rate expense deduction (Szja tv. 17. \u00A7 (2) b)), no social contribution tax or social security contributions; in 2026, family tax relief, personal tax relief and first-married couples\u2019 relief may also reduce tax on rental income; from 2027, reliefs reduce only tax on earned income (Szja tv. 36. \u00A7 (1), 38\u201343/A. \u00A7, effective from 2027.01.01).");
                if (OTH.gyed || OTH.csed)
                    J.push("CSED, GYED: 2026: 2025. \u00E9vi XVI. tv. (effective until 2026.12.31), 2027: Szja tv. 1. sz. mell\u00E9klet 1.8. (effective from 2027.01.01); not wages, so they do not affect the tax credit (Szja tv. 3. \u00A7 21. b), 33. \u00A7 (3)). CSED is not subject to contributions; unused family relief may reduce the 10% pension contribution on GYED (Tbj. 37. \u00A7 (1)) (2026: 2025. \u00E9vi XVI. tv. 1. \u00A7 (4); 2027: Szja tv. 48. \u00A7 (3e)).");
                if (OTH.borr || OTH.fsz)
                    J.push("Tips and service charges: tax-free (Szja tv. 1. sz. mell\u00E9klet 4.21.). Service charges are subject to an 18,5% social security contribution (Tbj. 27. \u00A7 (1) a)), which cannot be reduced by family contribution relief (Tbj. 34. \u00A7 (6)).");
                if (OTH.uzm)
                    J.push("Fuel savings: up to 100 000 Ft per month is not treated as income (Szja tv. 27. \u00A7 (1) b), (2)); the excess is treated as salary.");
                if (OTH.berl || OTH.akm)
                    J.push("Commuting: reimbursement of travel passes and tickets up to the fare, or up to 30 Ft/km for a private car, does not count as income (Szja tv. 25. \u00A7 (2)); the portion above 30 Ft/km counts as wages (Szja tv. 25. \u00A7 (3)).");
                if (OTH.nd || OTH.kd)
                    J.push("Flat-rate daily allowance for drivers and goods escorts in road haulage subject to licensing: 9 000 Ft/day for domestic transport (437/2015. Korm. r. 5. \u00A7; Szja tv. 3. sz. mell\u00E9klet II. 3.), 85 EUR/day for international transport (285/2011. Korm. r. 1. \u00A7; Szja tv. 3. sz. mell\u00E9klet II. 7. a)) \u2013 deductible without supporting documents if the employer provides no other expense reimbursement.");
                if (OTH.efm || OTH.eft || OTH.efa || OTH.efs)
                    J.push("Simplified employment: tax-free up to the exemption limit (days \u00D7 130% of the daily minimum wage, or of the guaranteed minimum wage for jobs requiring qualifications; Efo. tv. 9. \u00A7 (2)); any excess is subject to 15% personal income tax in the tax return (9. \u00A7 (3)); film extras are fully exempt (9. \u00A7 (4)); minimum daily pay is 85% of the minimum wage or 87% of the guaranteed minimum wage (4. \u00A7 (1a)); employer tax under 8. \u00A7 (2); the portion above twice the daily minimum wage is not a deductible expense (Tao tv. 3. sz. mell\u00E9klet A) 14.). 2027: the minimum wage decree has not yet been published.");
                if (OTH.jut)
                    J.push("Bonuses, 13th-month salary, performance bonuses: wages (Szja tv. 3. \u00A7 21. a)); they may also reduce the tax credit in 2027.");
                J.forEach(function (t) { p("\u2022 " + t, 7); });
            }
        }
        foot();
    }
    function makePdf(logo) { var d; for (var c = 0; c <= 4; c++) {
        d = makePdfC(logo, c);
        if (window.__pdfY <= 288)
            break;
    } window.__pdfC = c; if (OTH.W.on || xAny() || occAnalysis())
        pdfPage2(d); return d; }
    function makePdfC(logo, C) {
        var J = window.jspdf.jsPDF, doc = new J({ unit: "mm", format: "a4", orientation: "portrait" });
        var RH = C >= 3 ? 3.75 : 4.25, BL = C >= 1 ? 1 : 2, BH = C >= 1 ? 3.7 : 4.2, TF = C >= 2 ? 5.7 : 6.3, LS = C >= 3 ? .78 : 1, CH = C >= 4 ? 30 : C >= 2 ? 35 : 41;
        doc.addFileToVFS("dv.ttf", window.__DV);
        doc.addFont("dv.ttf", "DV", "normal");
        doc.addFileToVFS("dvb.ttf", window.__DVB);
        doc.addFont("dvb.ttf", "DV", "bold");
        var hasMI = !!window.__MI;
        if (hasMI) {
            doc.addFileToVFS("mi.ttf", window.__MI);
            doc.addFont("mi.ttf", "MI", "normal");
        }
        var a = curNet(26), b = curNet(27), y = 6, nick = nickForPdf();
        if (logo) {
            var lw0 = 190 * LS, lh0 = lw0 * logo.h / logo.w;
            doc.addImage(logo.d, "PNG", 105 - lw0 / 2, y, lw0, lh0);
            doc.link(105 - lw0 / 2, y, lw0, lh0, { url: "https://xlntbi.hu" });
            y += lh0 + 2;
        }
        doc.setDrawColor(4, 120, 87);
        doc.setLineWidth(.8);
        doc.line(10, y, 200, y);
        y += 3;
        doc.setTextColor(0);
        doc.setFont("DV", "bold");
        doc.setFontSize(12.5);
        doc.text("How much will my pay change in 2027?", 10, y + 6);
        doc.setFont("DV", "normal");
        doc.setFontSize(8.5);
        doc.setTextColor(70);
        doc.setFontSize(7.6);
        doc.text("gross and net \u00B7 XLNT BI salary calculator \u00B7 \u00A9 ", 10, y + 11);
        doc.setFontSize(8.5);
        doc.text("Nickname: " + nick, 10, y + 16);
        doc.text("Created: " + new Date().toLocaleDateString("en-GB"), 10, y + 20.5);
        pdfCal(doc, 112, y, 50, 22);
        pdfClock(doc, 165, y, 35, 22);
        y += 27.5;
        doc.setTextColor(0);
        function ln(o, yr) { var r = []; if (o.mom)
            r.push({ m3: "Mother with 3+ children", m2: "Mother under 40 with two children", m30: "Mother under 30" }[o.mom]); if (o.u25)
            r.push("Under 25"); if (o.nyug)
            r.push("working pensioner"); if (o.pers)
            r.push("severe disability"); if (o.first)
            r.push("newlyweds"); if (o.kids)
            r.push(o.kids + " eltartott" + (o.kidsDis ? " (of which " + o.kidsDis + " chronically ill/disabled)" : "")); if (yr === 2027 && o.nonwage)
            r.push("non-wage income"); if (yr === 2027 && o.claim !== false && !o.nonwage)
            r.push("claims a tax credit"); return r.length ? r.join(", ") : "none"; }
        doc.setFont("DV", "bold");
        doc.setFontSize(10);
        doc.text("Selected tax reliefs", 10, y);
        y += 4.6;
        doc.setFont("DV", "normal");
        doc.setFontSize(8.3);
        var t1 = doc.splitTextToSize("2026: " + ln(opts(26), 2026), 190);
        doc.text(t1, 10, y);
        y += t1.length * 3.8;
        var t2 = doc.splitTextToSize("2027: " + ln(opts(27), 2027), 190);
        doc.text(t2, 10, y);
        y += t2.length * 3.8 + 2.5;
        var rows = [["Monthly gross salary", a.g, b.g], ["Calculated personal income tax (15%)", a.t0, b.t0], ["\u2212 Tax credit", 0, b.cr]];
        if (a.mom || b.mom)
            rows.push(["\u2212 Mothers' allowance", a.mom, b.mom]);
        if (a.u25 || b.u25)
            rows.push(["\u2212 Allowance for young people under 25", a.u25, b.u25]);
        if (a.pers || b.pers)
            rows.push(["\u2212 Personal allowance", a.pers, b.pers]);
        if (a.first || b.first)
            rows.push(["\u2212 Newlyweds' allowance", a.first, b.first]);
        if (a.famD || b.famD)
            rows.push(["\u2212 Family allowance (personal income tax)", a.fam, b.fam]);
        rows.push(["Personal income tax payable", a.szja, b.szja]);
        rows.push(["Employee social security contribution (18,5%)", a.tbFull, b.tbFull]);
        if (a.famD || b.famD)
            rows.push(["\u2212 Family contribution allowance", a.tbRel, b.tbRel]);
        rows.push(["Social security contribution payable", a.tb, b.tb]);
        rows.push(["NET SALARY (Ft/month)", a.net, b.net]);
        doc.setFont("DV", "bold");
        doc.setFontSize(10);
        doc.text("Step-by-step calculation (Ft/month)", 10, y);
        y += 2;
        doc.setFillColor(4, 120, 87);
        doc.rect(10, y, 190, 5.6, "F");
        doc.setFontSize(8.3);
        doc.setTextColor(0);
        doc.text("Item", 12, y + 3.9);
        doc.setTextColor(71, 85, 105);
        doc.text("2026", 130, y + 3.9, { align: "right" });
        doc.setTextColor(4, 120, 87);
        doc.text("2027", 160, y + 3.9, { align: "right" });
        doc.setTextColor(0);
        doc.text("Change", 196, y + 3.9, { align: "right" });
        y += 5.6;
        rows.forEach(function (r, i) { var bold = /NETTÓ|Fizetendő|Havi bruttó/.test(r[0]); doc.setFont("DV", bold ? "bold" : "normal"); if (i % 2) {
            doc.setFillColor(236, 253, 245);
            doc.rect(10, y, 190, RH, "F");
        } var ty = y + RH - 1.15; doc.text(r[0], 12, ty); doc.text(grp(r[1]), 130, ty, { align: "right" }); doc.text(grp(r[2]), 160, ty, { align: "right" }); var dd = r[2] - r[1]; doc.text((dd > 0 ? "+" : dd < 0 ? "\u2212" : "") + grp(Math.abs(dd)), 196, ty, { align: "right" }); y += RH; });
        y += 3;
        var dN = b.net - a.net;
        var E6 = effNow(26), E7 = effNow(27), p2 = function (x) { return (x * 100).toFixed(2).replace(".", DECIMAL_SEP) + "%"; };
        doc.setFillColor(236, 253, 245);
        doc.setDrawColor(52, 211, 153);
        doc.setLineWidth(.3);
        doc.roundedRect(10, y, 190, 7, 1.4, 1.4, "FD");
        doc.setFont("DV", "bold");
        doc.setFontSize(7.2);
        doc.setTextColor(6, 78, 59);
        doc.text("Effective personal income tax: " + p2(E6.szja) + " \u2192 " + p2(E7.szja) + "   \u00B7   employee taxes and contributions: " + p2(E6.emp) + " \u2192 " + p2(E7.emp) + "   \u00B7   net pay as a % of total employer cost: " + p2(E6.net) + " \u2192 " + p2(E7.net), 105, y + 4.6, { align: "center" });
        doc.setTextColor(0);
        y += 9.5;
        bridge(a, b, { 26: opts(26), 27: opts(27) });
        var BR = bridge.last || { rows: [] };
        doc.setFont("DV", "bold");
        doc.setFontSize(10);
        doc.setTextColor(0);
        doc.text("What drives the change in net pay?", 10, y + 3);
        y += 5;
        function brow(t, v, s, bold) {
            doc.setFont("DV", bold ? "bold" : "normal");
            doc.setFontSize(7.6);
            doc.setTextColor(0);
            doc.text(t, 12, y + 3);
            if (v !== null) {
                if (v > 0)
                    doc.setTextColor(20, 130, 70);
                else if (v < 0)
                    doc.setTextColor(190, 40, 40);
                else
                    doc.setTextColor(90);
                doc.text((v > 0 ? "+" : v < 0 ? "\u2212" : "") + grp(Math.abs(v)) + " Ft", 74, y + 3, { align: "right" });
                doc.setTextColor(0);
            }
            doc.setFont("DV", "normal");
            doc.setFontSize(6.2);
            doc.setTextColor(70);
            var sl = doc.splitTextToSize(s || "", 120);
            var bl = bold ? 2 : BL;
            if (sl.length > bl) {
                sl = sl.slice(0, bl);
                sl[bl - 1] = sl[bl - 1].replace(/\s*\S*$/, "") + " \u2026";
            }
            doc.text(sl, 78, y + 2.6);
            doc.setTextColor(0);
            y += Math.max(BH, sl.length * 2.6 + 1.4);
        }
        brow("Your 2026 net pay", null, ft(a.net) + " / month", true);
        if (!BR.rows.length)
            brow("No change", 0, "With the same gross salary and the same tax reliefs, net pay is identical in both years.");
        BR.rows.forEach(function (r) { brow(r[0], r[1], r[2]); });
        [[26, BR.lost && BR.lost[0]], [27, BR.lost && BR.lost[1]]].forEach(function (z) { if (z[1] >= 1)
            brow("\u26A0 Elfogyott keret (" + (z[0] + 2000) + ")", null, "Of the family relief, the monthly amount of " + ft(z[1]) + " cannot be offset against either personal income tax or contributions, so it is lost (already excluded from net pay)."); });
        doc.setDrawColor(4, 120, 87);
        doc.setLineWidth(.3);
        doc.line(12, y + .6, 198, y + .6);
        y += .8;
        brow("Your 2027 net pay", dN, ft(b.net) + " / month \u00B7 total " + sg(dN) + " / month (" + pct(a.net ? dN / a.net * 100 : 0) + "), on an annual basis " + sg(dN * 12) + ".", true);
        y += 2.5;
        var R = rng(60, 1), cx = 10, cw = 128, ch = CH, L = 22, gLo = R.gLo, gHi = R.gHi, N = 60, gs = R.D.xs, p26 = R.D.y26, p27 = R.D.y27, lo = 1e18, hi = -1e18;
        for (var i = 0; i <= N; i++) {
            lo = Math.min(lo, p26[i], p27[i]);
            hi = Math.max(hi, p26[i], p27[i]);
        }
        var st = nice(hi - lo, 5), y0 = Math.floor(lo / st) * st, y1 = Math.ceil(hi / st) * st;
        if (!(y1 > y0))
            y1 = y0 + st;
        var top = y, bot = y + ch - 9;
        var X = function (g) { return cx + L + (cw - L - 2) * (g - gLo) / (gHi - gLo); }, Y = function (v) { return top + 2 + (bot - top - 2) * (1 - (v - y0) / (y1 - y0)); };
        doc.setDrawColor(200);
        doc.setLineWidth(.15);
        doc.setFontSize(5.4);
        doc.setFont("DV", "normal");
        doc.setTextColor(90);
        for (var v = y0; v <= y1 + 1e-9; v += st) {
            doc.line(cx + L, Y(v), cx + cw - 2, Y(v));
            doc.text(grp(v), cx + L - 1.2, Y(v) + .8, { align: "right" });
        }
        var tk = R.D.gt.map(function (g, i) { return [R.D.gtn[i], g]; });
        var ev = Math.max(1, Math.ceil(tk.length / 7));
        tk.forEach(function (t, i) { var px = X(t[1]); doc.setDrawColor(228); doc.line(px, top + 2, px, bot); if (i % ev === 0) {
            doc.setTextColor(0);
            doc.text(grp(t[1]), px, bot + 3, { align: "center" });
            doc.setTextColor(71, 85, 105);
            doc.text(grp(t[0]), px, bot + 5.8, { align: "center" });
        } });
        doc.setTextColor(0);
        doc.text("gross", cx + L - 6, bot + 3, { align: "right" });
        doc.setTextColor(71, 85, 105);
        doc.text("2026 net", cx + L - 6, bot + 5.8, { align: "right" });
        doc.setLineWidth(.5);
        doc.setDrawColor(16, 185, 129);
        for (var i = 1; i <= N; i++)
            doc.line(X(gs[i - 1]), Y(p27[i - 1]), X(gs[i]), Y(p27[i]));
        doc.setDrawColor(148, 163, 184);
        for (var i = 1; i <= N; i++)
            doc.line(X(gs[i - 1]), Y(p26[i - 1]), X(gs[i]), Y(p26[i]));
        if (G[26] >= gLo && G[26] <= gHi) {
            doc.setFillColor(148, 163, 184);
            doc.circle(X(G[26]), Y(a.net), 1.1, "F");
        }
        if (G[27] >= gLo && G[27] <= gHi) {
            doc.setFillColor(16, 185, 129);
            doc.circle(X(G[27]), Y(b.net), 1.1, "F");
        }
        doc.setFontSize(6);
        doc.setDrawColor(16, 185, 129);
        doc.setLineWidth(.6);
        doc.line(cx + L + 3, top + 4.2, cx + L + 8, top + 4.2);
        doc.setTextColor(0);
        doc.text("2027 net", cx + L + 9.5, top + 5);
        doc.setDrawColor(148, 163, 184);
        doc.line(cx + L + 3, top + 7.6, cx + L + 8, top + 7.6);
        doc.text("2026 net", cx + L + 9.5, top + 8.4);
        doc.setFontSize(5.2);
        doc.setTextColor(90);
        doc.text(doc.splitTextToSize("Net Ft/month by gross salary; the axis runs from 90% of the lower net amount to 110% of the higher one, as on the page.", cw), cx, top + ch + .5);
        var dcx = 172, dcy = top + ch / 2, rr = C >= 4 ? 17 : C >= 2 ? 19 : 21, cc = dN > 0 ? [20, 134, 74] : dN < 0 ? [198, 47, 47] : [107, 111, 120];
        doc.setFillColor(209, 250, 229);
        doc.circle(dcx + 1.8, dcy + 2.4, rr, "F");
        doc.setFillColor(110, 231, 183);
        doc.circle(dcx + .9, dcy + 1.2, rr, "F");
        for (var k = 0; k < 8; k++) {
            var tt = k / 7;
            doc.setFillColor(Math.round(209 + 46 * tt), Math.round(250 + 5 * tt), Math.round(229 + 26 * tt));
            doc.circle(dcx - tt * 3, dcy - tt * 3.4, rr * (1 - tt * .62), "F");
        }
        doc.setDrawColor(255, 255, 255);
        doc.setLineWidth(.9);
        doc.circle(dcx, dcy, rr - .4, "S");
        doc.setDrawColor(cc[0], cc[1], cc[2]);
        doc.setLineWidth(.35);
        doc.circle(dcx, dcy, rr - 2.6, "S");
        doc.setTextColor(107, 111, 120);
        doc.setFont("DV", "bold");
        doc.setFontSize(6.2);
        doc.text("ANNUAL CHANGE", dcx, dcy - 9, { align: "center" });
        var LRd = LRnow(), dY = dN * 12 + (LRd ? LRd.total : 0);
        doc.setTextColor(cc[0], cc[1], cc[2]);
        doc.setFontSize(Math.abs(dY) >= 1e6 ? 12 : 14);
        doc.text(sg(dY) + (LRd ? "*" : ""), dcx, dcy - 1.5, { align: "center" });
        doc.setFontSize(8.5);
        doc.text(pct(a.net ? dN / a.net * 100 : 0) + " / year", dcx, dcy + 4.6, { align: "center" });
        doc.setFont("DV", "normal");
        doc.setFontSize(6.2);
        doc.setTextColor(90);
        doc.text(LRd ? "of which at year-end " + sg(LRd.total) : "per month " + sg(dN), dcx, dcy + 10, { align: "center" });
        doc.text("with unchanged pay", dcx, dcy + 13.2, { align: "center" });
        doc.setTextColor(0);
        y = top + ch + 3.6;
        var A = annual(opts(27), Array(12).fill(G[27]), 2027);
        doc.setFont("DV", "bold");
        doc.setFontSize(8.6);
        doc.text("Annual summary 2027 (12 months, unchanged pay)", 10, y + 2.6);
        y += 6;
        doc.setFont("DV", "normal");
        doc.setFontSize(7.8);
        var LRp = LRnow();
        doc.text("Annual gross pay: " + grp(G[27] * 12) + " Ft \u00B7 annual personal income tax: " + grp(A.szja) + " Ft \u00B7 annual social security contribution: " + grp(b.tb * 12) + " Ft \u00B7 annual net pay: " + grp(b.net * 12) + " Ft" + (LRp ? " + year-end refund*: " + grp(LRp.total) + " Ft" : ""), 10, y);
        y += 4;
        if (LRp) {
            doc.setFontSize(6.6);
            doc.setTextColor(70);
            doc.text("* Claims the tax credit at year-end in the tax return: " + grp(LRp.szja) + " Ft personal income tax difference" + (LRp.jk ? " + " + grp(LRp.jk) + " Ft family contribution allowance difference (Tbj. 81. \u00A7)" : "") + ". Monthly net pay calculated without the tax credit.", 10, y);
            doc.setTextColor(0);
            y += 3.6;
        }
        var tH = "Lawful pay, full net pay increase", tp = TIPP.replace(/<span class="small">.*?<\/span>/g, "").replace(/<\/p>/g, " ").replace(/<[^>]+>/g, "").replace(/💡/g, "").replace(tH, "").replace(/\s+/g, " ").trim();
        doc.setFontSize(TF);
        var tl = doc.splitTextToSize(tp, 176), th = tl.length * TF * .397 + 6.4;
        doc.setFillColor(236, 253, 245);
        doc.setDrawColor(52, 211, 153);
        doc.setLineWidth(.35);
        doc.roundedRect(10, y, 190, th, 1.6, 1.6, "FD");
        doc.setFillColor(4, 120, 87);
        doc.circle(15.2, y + 4.4, 3, "F");
        doc.setTextColor(255);
        doc.setFont("DV", "bold");
        doc.setFontSize(5.8);
        doc.text("TIP", 15.2, y + 5.1, { align: "center" });
        doc.setTextColor(6, 78, 59);
        doc.setFontSize(7.6);
        doc.text(tH, 20.5, y + 4.6);
        doc.setFont("DV", "normal");
        doc.setFontSize(TF);
        doc.setTextColor(6, 78, 59);
        doc.text(tl, 20.5, y + 7.6, { lineHeightFactor: 1.12 });
        doc.setTextColor(0);
        y += th + 2.5;
        doc.setDrawColor(4, 120, 87);
        doc.setLineWidth(.6);
        doc.line(10, y, 200, y);
        y += 3.6;
        doc.setFont("DV", "bold");
        doc.setFontSize(7.4);
        doc.text("Fontos jogi nyilatkozat", 10, y);
        y += 3;
        doc.setFont("DV", "normal");
        doc.setFontSize(5.5);
        var txt = window.__DISC().replace(/\s*A XLNT BI \(HU[\s\S]*$/, "") + "\n\nEmployer charges: generally 13% social contribution tax (szocho) or 10% small business tax (kiva) on gross pay, but not in all cases (exempt and reduced tax bases). The tax credit is not available, for example, for fees paid to a managing director who is also a member under a service contract, remuneration of a personally contributing member, sole trader withdrawals/flat-rate income, income of primary agricultural producers or income under service contracts. Legislation: 2027: 2026. \u00E9vi LXXVII. t\u00F6rv\u00E9ny (MK 2026/183.), Szja tv. text effective from 2027.01.01; 2026: Szja tv. text effective until 2026.12.31.";
        txt = txt.replace(/\n\n/g, " ");
        if (OTH.W.on && OTH.W.g0)
            txt += " Gross pay was calculated from the hourly rate and hours attracting supplements (Mt. 139\u2013143. \u00A7; original gross pay: " + grp(OTH.W.g0[0]) + " / " + grp(OTH.W.g0[1]) + " Ft).";
        var p2 = [];
        if (occAnalysis())
            p2.push("occupation analysis");
        if (OTH.W.on)
            p2.push("hourly wage, supplements");
        if (xAny())
            p2.push("other income");
        if (p2.length)
            txt += " Details (" + p2.join(", ") + "): 2. oldal.";
        txt += " Note: the 2027 calculation is based on 2026. \u00E9vi LXXVII. t\u00F6rv\u00E9ny (Magyar K\u00F6zl\u00F6ny 2026/183., 2026. november 30.); the 2027 minimum wage decree has not yet been published (planned: 347 000 Ft). The PDF was generated in your browser; we do not store your nickname. Privacy notice: xlntbi.hu/en/privacy-policy";
        var fs2 = 5.5, dl, half, lh;
        for (;;) {
            doc.setFontSize(fs2);
            lh = fs2 * .41;
            dl = doc.splitTextToSize(txt, 92);
            half = Math.ceil(dl.length / 2);
            if (y + half * lh <= 288 || fs2 <= 4.4)
                break;
            fs2 -= .1;
        }
        doc.text(dl.slice(0, half), 10, y, { lineHeightFactor: 1.16 });
        doc.text(dl.slice(half), 108, y, { lineHeightFactor: 1.16 });
        y += half * lh + 1;
        doc.setFontSize(6);
        doc.setTextColor(110);
        doc.textWithLink("xlntbi.hu", 105, 293, { align: "center", url: "https://xlntbi.hu/en/calculators/net-salary" });
        window.__pdfY = y;
        window.__pdfFs = fs2;
        return doc;
    }
    if (location.search.indexOf("auto=1") >= 0) {
        var lastH = 0;
        trackInterval(function () { var h = host.scrollHeight; if (h !== lastH) {
            lastH = h;
            parent.postMessage({ type: "xlnt-salary-height", height: h }, "*");
        } }, 400);
    }
    init();
})();

(function () {
    "use strict";
    var $ = function (i) { return byId(i); }, B = host;
    function grp(n) { n = Math.round(n); return (n < 0 ? "\u2212" : "") + String(Math.abs(n)).replace(/\B(?=(\d{3})+(?!\d))/g, " "); }
    function sg(n) { return (n > 0 ? "+" : n < 0 ? "\u2212" : "\u00B1") + grp(Math.abs(n)).replace("\u2212", "") + " Ft"; }
    function pct(x) { return (x > 0 ? "+" : x < 0 ? "\u2212" : "") + Math.abs(x).toFixed(1).replace(".", ",") + "%"; }
    B.classList.add("th");
    document.querySelectorAll("#app h2").forEach(function (h) {
        var t = h.textContent;
        if (!h.id) {
            if (/^Nettó bér/.test(t))
                h.id = "secNet";
            else if (/^Diagram/.test(t))
                h.id = "secDia";
            else if (/^Átlagkereset/.test(t))
                h.id = "secMap";
            else if (/lépésről/.test(t))
                h.id = "secSteps";
            else if (/^Fontos tudnivalók/.test(t))
                h.id = "secNotes";
            else if (/^Források/.test(t))
                h.id = "secSrc";
        }
    });
    var top = document.querySelector(".chgtop"), sum = $("chgSum");
    var dw = document.createElement("div");
    dw.className = "dscw";
    var EDG = "";
    for (var ei = 1; ei <= 18; ei++)
        EDG += "<i class=\"dse\" style=\"--z:" + ei + "\"></i>";
    dw.innerHTML = "<div class=\"dsw\">" + EDG + "<div class=\"dsc\" id=\"dsc\" role=\"button\" tabindex=\"0\" aria-live=\"polite\"><div class=\"df ff\"><div class=\"yy\">monthly change</div><div class=\"nn\" id=\"dN\"></div><div class=\"pp\" id=\"dP\"></div><div class=\"yr\">2026 \u2192 2027</div></div><div class=\"df fb\"><div class=\"yy\">annual change</div><div class=\"nn\" id=\"dY\"></div><div class=\"pp\" id=\"dYp\"></div><div class=\"yr\">12 months, unchanged salary</div></div></div></div><div class=\"dsch\">tap the card: monthly \u2194 annual</div>";
    top.insertBefore(dw, top.firstChild);
    var mid = document.createElement("div");
    mid.innerHTML = "<div class=\"nt2\"><div class=\"nt\" style=\"--k:var(--g26)\"><small><i></i>2026 \u00B7 net</small><b id=\"n26\"></b><span id=\"b26\"></span></div><div class=\"nt\" style=\"--k:var(--g27)\"><small><i></i>2027 \u00B7 net</small><b id=\"n27\"></b><span id=\"b27\"></span><em class=\"lr\" id=\"lr27\" hidden></em></div></div><div class=\"effb\" id=\"effb\" aria-label=\"Effective tax and contribution rates\"></div>";
    top.insertBefore(mid, sum);
    mid.appendChild(sum);
    var dsc = $("dsc"), lastD = null, spT = 0;
    function spin() { dsc.parentNode.classList.remove("spin"); void dsc.offsetWidth; dsc.parentNode.classList.add("spin"); }
    function flipD() { dsc.classList.toggle("back"); }
    (function () {
        var w = dsc.parentNode, mq = window.matchMedia ? matchMedia("(prefers-reduced-motion: reduce)") : null, vis = true, raf = 0, t0 = performance.now();
        function on() { return !(mq && mq.matches) && vis && !document.hidden; }
        function fr(t) { raf = 0; if (!on()) {
            w.style.transform = "";
            return;
        } var a = -Math.cos(2 * Math.PI * ((t - t0) % 6000) / 6000); w.style.transform = "rotateY(" + (30 * a).toFixed(2) + "deg) rotateX(" + (-6 * a).toFixed(2) + "deg)"; raf = trackFrame(fr); }
        function go() { if (!raf && on())
            raf = trackFrame(fr); }
        w.classList.add("jsw");
        if ("IntersectionObserver" in window)
            trackIntersectionObserver(function (es) { vis = es[0].isIntersecting; go(); }, { rootMargin: "100px" }).observe(w);
        listen(document, "visibilitychange", go);
        if (mq && mq.addEventListener)
            listen(mq, "change", go);
        go();
        window.__wob = function () { return { on: on(), tf: w.style.transform }; };
    })();
    listen(dsc, "click", flipD);
    listen(dsc, "keydown", function (e) { if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        flipD();
    } });
    listen(dsc.parentNode, "animationend", function () { dsc.parentNode.classList.remove("spin"); });
    var I = {
        menu: "<path d=\"M4 7h16M4 12h10M4 17h16\"/>",
        kedv: "<path d=\"M20 12v8H4v-8M2 7h20v5H2zM12 20V7M12 7H8a2.5 2.5 0 1 1 0-5c3 0 4 5 4 5zM12 7h4a2.5 2.5 0 1 0 0-5c-3 0-4 5-4 5z\"/>",
        ber: "<path d=\"M4 7h16M4 12h16M4 17h16\"/><circle cx=\"9\" cy=\"7\" r=\"2\" fill=\"currentColor\"/><circle cx=\"15\" cy=\"12\" r=\"2\" fill=\"currentColor\"/><circle cx=\"7\" cy=\"17\" r=\"2\" fill=\"currentColor\"/>",
        net: "<rect x=\"3\" y=\"6\" width=\"18\" height=\"13\" rx=\"3\"/><path d=\"M3 10h18M16 15h2\"/>",
        res: "<path d=\"M3 17l6-6 4 4 8-8M15 7h6v6\"/>",
        dia: "<path d=\"M4 20V10M10 20V4M16 20v-7M22 20H2\"/>",
        map: "<path d=\"M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2zM9 4v14M15 6v14\"/>",
        pdf: "<path d=\"M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8zM14 3v5h5M9 13h6M9 17h6\"/>",
        stp: "<path d=\"M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01\"/>",
        inf: "<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M12 11v6M12 7.5h.01\"/>",
        haz: "<circle cx=\"8\" cy=\"8\" r=\"3\"/><circle cx=\"16\" cy=\"8\" r=\"3\"/><path d=\"M2 20c0-3.3 2.7-6 6-6 1.6 0 3 .6 4 1.6A5.9 5.9 0 0 1 16 14c3.3 0 6 2.7 6 6\"/>",
        soon: "<path d=\"M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.4 6.7 19.4l1.2-6L3.4 9.3l6-.7z\"/>",
        faq: "<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.7M12 17h.01\"/>",
        yr: "<rect x=\"3\" y=\"5\" width=\"18\" height=\"16\" rx=\"2\"/><path d=\"M3 10h18M8 3v4M16 3v4\"/>",
        warn: "<path d=\"M12 3 2 20h20L12 3zM12 10v4M12 17h.01\"/>",
        oth: "<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M12 7v10M8 12h8\"/>",
        src: "<path d=\"M4 19V5a2 2 0 0 1 2-2h12v16H6a2 2 0 0 0-2 2zM8 7h6\"/>",
        emp: "<rect x=\"3\" y=\"7\" width=\"18\" height=\"13\" rx=\"2\"/><path d=\"M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2\"/>"
    };
    var ITEMS = [["g", "Calculation"], ["secKedv", "Tax reliefs", "kedv"], ["secBer", "Gross salary", "ber"], ["secNet", "Net salary", "net"], ["secRes", "Change", "res"], ["secPdf", "PDF and link", "pdf"],
        ["g", "What's new"], ["secSoon", "Coming soon", "soon"],
        ["g", "Analysis"], ["secHaz", "Spouses and partners", "haz"], ["secDia", "Diagram", "dia"], ["secMap", "Average earnings map", "map"], ["secSteps", "Detailed calculation", "stp"], ["secYear", "Annual summary", "yr"], ["secSurp", "Surprises", "warn"],
        ["g", "Other income"], ["secPart", "Part-time, simplified employment (EFO), other", "oth"],
        ["g", "Useful information"], ["secGyik", "Frequently asked questions", "faq"], ["secNotes", "Important information", "inf"], ["secSrc", "Sources", "src"], ["secEmp", "For employers", "emp"]];
    var NAV = ITEMS.filter(function (it) { return it[0] !== "g"; });
    function ic(k) { return "<span class=\"ic\"><svg viewBox=\"0 0 24 24\">" + I[k] + "</svg></span>"; }
    var R = document.createElement("nav");
    R.className = "rail";
    R.setAttribute("aria-label", "Contents");
    var h = "<button type=\"button\" class=\"ri\" id=\"railTg\" aria-expanded=\"false\" data-l=\"Kinyit\u00E1s\"><span class=\"mtag\">MENU</span>" + ic("menu") + "<span class=\"tx\">Salary calculator 2027</span></button><div class=\"sep\"></div>";
    ITEMS.forEach(function (it) { if (it[0] === "g") {
        h += "<div class=\"rg\">" + it[1] + "</div>";
        return;
    } h += "<a class=\"ri\" href=\"#" + it[0] + "\" data-s=\"" + it[0] + "\" data-l=\"" + it[1] + "\">" + ic(it[2]) + "<span class=\"tx\">" + it[1] + "</span></a>"; });
    h += "<div class=\"grow\"></div><div class=\"sep\"></div><div class=\"lv\" data-l=\"2026 net\"><span class=\"ic\"><i style=\"background:var(--g26);color:var(--g26)\"></i></span><span class=\"tx\">2026 net<b id=\"rv26\"></b></span></div><div class=\"lv\" data-l=\"2027 net\"><span class=\"ic\"><i style=\"background:var(--g27);color:var(--g27)\"></i></span><span class=\"tx\">2027 net<b id=\"rv27\"></b></span></div><div class=\"lv\" data-l=\"Change\"><span class=\"ic\"><i id=\"rvdI\" style=\"background:var(--up);color:var(--up)\"></i></span><span class=\"tx\">Change<b id=\"rvd\"></b></span></div><div class=\"tip\" id=\"railTip\"></div>";
    R.innerHTML = h;
    B.appendChild(R);
    var tip = $("railTip");
    (function () {
        var ol = $("occList"), orow = document.querySelector(".topcard .occrow");
        if (ol && orow)
            orow.appendChild(ol);
        var tb = document.querySelector(".ttlbar");
        function rt() { var lb = null, y = 96; if (tb) {
            var b = tb.getBoundingClientRect().bottom;
            if (b + 12 > y)
                y = b + 12;
        } R.style.top = y + "px"; }
        rt();
        listen(window, "scroll", rt, { passive: true });
        listen(window, "resize", rt);
    })();
    var rcT = 0;
    function rClose() { clearTimeout(rcT); rcT = trackTimeout(function () { if (!R.matches(":hover") && !R.contains(document.activeElement)) {
        R.classList.remove("open");
        $("railTg").setAttribute("aria-expanded", "false");
    } }, 2000); }
    if (window.innerWidth >= 1500) {
        R.classList.add("open");
        $("railTg").setAttribute("aria-expanded", "true");
        rClose();
    }
    listen(R, "mouseleave", function () { if (R.classList.contains("open"))
        rClose(); });
    listen(R, "mouseenter", function () { clearTimeout(rcT); });
    $("railTg").onclick = function () { var o = R.classList.toggle("open"); this.setAttribute("aria-expanded", o); tip.classList.remove("show"); if (o)
        rClose(); };
    listen(R, "click", function (e) { var a = e.target.closest("a.ri"); if (!a)
        return; e.preventDefault(); var t = $(a.dataset.s); if (t)
        t.scrollIntoView({ behavior: "smooth", block: "start" }); });
    listen(R, "mouseover", function (e) { var a = e.target.closest(".ri,.lv"); if (!a || R.classList.contains("open")) {
        tip.classList.remove("show");
        return;
    } var r = a.getBoundingClientRect(), l = a.dataset.l; if (a.classList.contains("lv")) {
        var b = a.querySelector("b");
        l += ": " + (b ? b.textContent : "");
    } tip.textContent = l; tip.style.left = (R.getBoundingClientRect().right + 10) + "px"; tip.style.top = (r.top + r.height / 2 - 13) + "px"; tip.classList.add("show"); });
    listen(R, "mouseleave", function () { tip.classList.remove("show"); });
    var links = R.querySelectorAll("a.ri");
    function act() {
        var y = window.innerHeight * .35, cur = 0, bt = -1e9;
        NAV.forEach(function (it, i) { var e = $(it[0]); if (!e)
            return; var r = e.getBoundingClientRect(); if (!r.width && !r.height)
            return; if (r.top <= y && r.top > bt) {
            bt = r.top;
            cur = i;
        } });
        links.forEach(function (l, i) { var on = i === cur; l.classList.toggle("on", on); if (on)
            l.setAttribute("aria-current", "location");
        else
            l.removeAttribute("aria-current"); });
        var ms = $("mSheet");
        if (ms)
            ms.querySelectorAll("a").forEach(function (l, i) { l.classList.toggle("on", i === cur); });
    }
    (function () {
        var bt = $("snMore"), ms = $("mSheet");
        if (!bt || !ms)
            return;
        var hh = "";
        ITEMS.forEach(function (it) { hh += it[0] === "g" ? "<div class=\"msg\">" + it[1] + "</div>" : "<a href=\"#" + it[0] + "\" data-s=\"" + it[0] + "\">" + ic(it[2]) + "<span>" + it[1] + "</span></a>"; });
        ms.innerHTML = hh;
        function cl() { ms.hidden = true; bt.setAttribute("aria-expanded", "false"); }
        listen(bt, "click", function (e) { e.stopPropagation(); var o = ms.hidden; ms.hidden = !o; bt.setAttribute("aria-expanded", o ? "true" : "false"); if (o) {
            act();
            var a = ms.querySelector("a.on") || ms.querySelector("a");
            if (a)
                a.focus();
        } });
        listen(ms, "click", function (e) { var a = e.target.closest("a"); if (!a)
            return; e.preventDefault(); cl(); var t = $(a.dataset.s); if (t)
            t.scrollIntoView({ behavior: "smooth", block: "start" }); });
        listen(document, "click", function (e) { if (!ms.hidden && !ms.contains(e.target))
            cl(); });
        listen(document, "keydown", function (e) { if (e.key === "Escape" && !ms.hidden) {
            cl();
            bt.focus();
        } });
    })();
    var rq = 0;
    listen(window, "scroll", function () { if (!rq) {
        rq = 1;
        trackFrame(function () { rq = 0; act(); });
    } }, { passive: true });
    act();
    function sync() {
        var s = window.__STATE && window.__STATE();
        if (!s)
            return;
        var a = s.a.net, b = s.b.net, d = Math.round(b - a), p = a ? d / a * 100 : 0;
        $("n26").textContent = grp(a) + " Ft";
        $("n27").textContent = s.lr ? grp(Math.round(b + s.lr.total / 12)) + " Ft*" : grp(b) + " Ft";
        $("b26").textContent = "gross " + grp(s.G[26]) + " Ft";
        $("b27").textContent = "gross " + grp(s.G[27]) + " Ft";
        var L = s.lr, dy = d * 12 + (L ? L.total : 0), dm = L ? Math.round(dy / 12) : d, pm = a ? dm / a * 100 : 0;
        $("dN").textContent = sg(dm) + (L ? "*" : "");
        $("dP").textContent = pct(pm) + " / month" + (L ? " (average)" : "");
        $("dY").textContent = sg(dy) + (L ? "*" : "");
        $("dYp").textContent = pct(a ? dy / (a * 12) * 100 : 0) + " / year";
        var yrB = dsc.querySelector(".fb .yr");
        if (yrB)
            yrB.textContent = L ? "of which at year-end " + sg(L.total) : "12 months, unchanged salary";
        var lr = $("lr27");
        if (lr) {
            lr.hidden = !L;
            if (L)
                lr.textContent = "* monthly average including the year-end refund: monthly take-home pay " + grp(b) + " Ft, at year-end +" + grp(L.total) + " Ft (with all allowances)";
        }
        var P2 = function (x) { return (x * 100).toFixed(2).replace(".", ",") + "%"; }, e6 = s.e26, e7 = s.e27, EF = $("effb");
        if (EF && e6 && e7) {
            var nm = { szocho: "szocho 13%", kiva: "kiva 10%", none: "excluding employer public charges" }[s.empT];
            if (s.empT !== "none" && !(e6.er && e7.er)) {
                var kn = s.empT === "kiva" ? "kiva" : "szocho", kf = nm;
                nm = !e6.er && !e7.er ? "pensioner: " + kn + " without" : e6.er ? "2026: " + kf + ", 2027: pensioner, " + kn + " without" : "2026: pensioner, " + kn + " without, 2027: " + kf;
            }
            function cel(t, x, y, good) { var dd = (y - x) * 100, cl = Math.abs(dd) < 0.005 ? "" : ((dd > 0) === good ? "up" : "dn"); return "<div class=\"efc\"><small>" + t + "</small><div class=\"efv\"><span class=\"e6\">" + P2(x) + "</span><span class=\"ar\">\u2192</span><span class=\"e7\">" + P2(y) + "</span></div><em class=\"" + cl + "\">" + (dd > 0 ? "+" : dd < 0 ? "\u2212" : "\u00B1") + Math.abs(dd).toFixed(2).replace(".", ",") + " %-pont</em></div>"; }
            EF.innerHTML = cel("Effective personal income tax rate", e6.szja, e7.szja, false) + cel("Effective employee tax and contribution burden", e6.emp, e7.emp, false) + cel("Net pay as a % of total employer cost <span>(" + nm + ")</span>", e6.net, e7.net, true);
        }
        var c = d > 0 ? "#14864a" : d < 0 ? "#c62f2f" : "#6b7874", k = d > 0 ? "rgba(65,194,122,0.6)" : d < 0 ? "rgba(238,93,93,0.6)" : "rgba(120,150,140,0.4)";
        dsc.style.setProperty("--dc", c);
        dsc.style.setProperty("--dk", k);
        dsc.setAttribute("aria-label", "Your monthly take-home pay change from 2026 to 2027: " + sg(d) + ", " + pct(p));
        if (lastD !== null && d !== lastD) {
            clearTimeout(spT);
            spT = trackTimeout(spin, 280);
        }
        lastD = d;
        $("rv26").textContent = grp(a);
        $("rv27").textContent = grp(b);
        $("rvd").innerHTML = "<em>" + pct(p) + "</em>" + (d > 0 ? "+" : "") + grp(d);
        $("rvd").style.color = d < 0 ? "var(--dn)" : "#5fe09a";
        var cc = d < 0 ? "var(--dn)" : "var(--up)";
        $("rvdI").style.background = cc;
        $("rvdI").style.color = cc;
    }
    trackInterval(function () { var b = $("shareBtn"), h = $("shareHint"); if (b && h)
        h.hidden = !b.hidden; }, 800);
    trackMutationObserver(sync).observe($("chgSum"), { childList: true, subtree: true, characterData: true });
    sync();
    window.__thSync = sync;
})();

return dispose;
}

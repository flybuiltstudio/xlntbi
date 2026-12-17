/** Generated bilingual calculator; regenerate with scripts/build-net-salary.ts. */
export default function mount(host){
const CALC_LANG="hu",DECIMAL_SEP=CALC_LANG==='en'?'.':',';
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
    var r = {}, k, F = ['rent', 'gyed', 'csed', 'borr', 'fsz', 'uzm', 'berl', 'akm', 'akr', 'nd', 'kd', 'eur', 'jut', 'efm', 'efmw', 'eft', 'eftw', 'efa', 'efaw', 'efs', 'efsw', 'efsk'];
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
    ['efm', 'eft', 'efa', 'efs'].forEach(function (k) { r[k] = Math.min(31, Math.round(r[k])); });
    r.efsk = r.efsk ? 1 : 0;
    return r;
}
var EFO_T = { m: { n: 'Mezőgazdasági idénymunka', r: 0.0075 }, t: { n: 'Turisztikai idénymunka', r: 0.0075 }, a: { n: 'Alkalmi munka', r: 0.015 }, s: { n: 'Filmipari statiszta', r: 0.03 } };
function r100(x) { return Math.round(x / 100) * 100; }
function efoBands(year, skilled) {
    var y = year === 2027 ? P.y27 : P.y26, d = skilled ? y.gmd : y.mwd, h = skilled ? y.gmh : y.mwh, lo = skilled ? 0.87 : 0.85;
    return { minD: Math.ceil(d * lo), minH: Math.ceil(h * lo / 5) * 5, keretD: Math.floor(d * 1.3), recH: Math.floor(h * 1.3 / 5) * 5, recD: Math.floor(h * 1.3 / 5) * 5 * 8, tao: 2 * y.mwd, taoH: Math.floor(2 * y.mwd / 8),
        kozt: { m: r100(y.mw * 0.0075), t: r100(y.mw * 0.0075), a: r100(y.mw * 0.015), s: r100(y.mw * 0.03), m2: r100(y.mw * 0.01125) }, sCap: r100(y.mw * 0.12) };
}
function calcEFO(year, X) {
    var B = efoBands(year, !!X.efsk), inc = 0, keret = 0, kozt = 0, nemEl = 0, sInc = 0, warn = [], rows = [];
    ['m', 't', 'a', 's'].forEach(function (k) {
        var d = X['ef' + k] || 0, w = X['ef' + k + 'w'] || 0;
        if (!d || !w)
            return;
        var i = d * w, kt = B.kozt[k] * d;
        if (k === 's') {
            sInc += i;
            if (w > B.sCap)
                warn.push('s_cap');
        }
        else
            keret += d * B.keretD;
        inc += i;
        kozt += kt;
        nemEl += d * Math.max(0, w - B.tao);
        if (w < B.minD)
            warn.push(k + '_min');
        if (k === 'a' && d > 15)
            warn.push('a_15');
        rows.push({ k: k, n: EFO_T[k].n, d: d, w: w, inc: i, kozt: kt, band: w < B.minD ? 0 : (k === 's' ? 1 : w <= B.keretD ? 1 : w <= B.tao ? 2 : 3) });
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
    'use strict';
    var $ = function (i) { return byId(i); };
    function grp(n) { n = Math.round(n); var s = String(Math.abs(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' '); return (n < 0 ? '−' : '') + s; }
    function ft(n) { return grp(n) + ' Ft'; }
    function sg(n) { return (n > 0 ? '+' : n < 0 ? '−' : '') + grp(Math.abs(n)) + ' Ft'; }
    var KEYS = [
        { k: 'm3', t: '3 vagy több gyermeket nevelő anya', s26: 'Szja tv. 29/D. § (4+ gyermek) és 2025. évi XV. tv. (3 gyermek), 2026.12.31-ig hatályos · szja-mentes, korlát nélkül', s27: 'Szja tv. 39. §, 44. § (1) a), 2027.01.01-től hatályos · szja-mentes havi 1 M Ft-ig', g: 'mom' },
        { k: 'm2', t: '40 év alatti, két gyermeket nevelő anya', s26: '2025. évi XIV. tv., 2026.12.31-ig hatályos · szja-mentes, korlát nélkül', s27: 'Szja tv. 40. §, 44. § (1) b), 2027.01.01-től hatályos · szja-mentes havi 1 M Ft-ig', g: 'mom' },
        { k: 'm30', t: '30 év alatti anya', s26: '2025. évi XIII. tv., 2026.12.31-ig hatályos · szja-mentes, korlát nélkül', s27: 'Szja tv. 41. §, 44. § (1) c), 2027.01.01-től hatályos · szja-mentes havi 1 M Ft-ig', g: 'mom' },
        { k: 'u25', t: '25 év alatti fiatal', s26: 'Szja tv. 29/F. §, 2026.12.31-ig hatályos · az átlagkereset adójáig', s27: 'Szja tv. 43. §, 44. § (1) d), 2027.01.01-től hatályos · az átlagkereset adójáig', g: 'age' },
        { k: 'nyug', t: 'Dolgozó nyugdíjas', s26: 'saját jogú · tb-járulék nélkül', s27: 'saját jogú · tb-járulék nélkül', g: 'age' },
        { k: 'pers', t: 'Súlyosan fogyatékos (személyi kedvezmény)', s26: 'Szja tv. 29/E. §, 2026.12.31-ig hatályos · adóalap-kedvezmény', s27: 'Szja tv. 43/A. §, 44. § (1) e), 2027.01.01-től hatályos' },
        { k: 'first', t: 'Első házasok kedvezménye', s26: 'Szja tv. 29/C. §, 2026.12.31-ig hatályos · 24 hónapig, havi 5 000 Ft', s27: 'Szja tv. 38. §, 44. § (1) f), 2027.01.01-től hatályos · 24 hónapig, havi 5 000 Ft' }
    ];
    var HELP = {
        m3: { e: 'Három vagy több gyermeket nevelő anyaként a munkabéred után nem kell szja-t fizetned.' },
        m2: { e: '40 év alatti, két gyermeket nevelő anyaként a munkabéred után nem kell szja-t fizetned.' },
        m30: { e: '30 év alatti anyaként a munkabéred után nem kell szja-t fizetned.' },
        u25: { e: '25 éves korodig a béred után nem kell szja-t fizetned, legfeljebb az országos bruttó átlagkereset adójáig.' },
        nyug: { e: 'Saját jogú nyugdíjasként a munkabéredből nem vonnak 18,5% tb-járulékot; szja-t igen.' },
        pers: { e: 'Súlyosan fogyatékos személyként havonta adókedvezmény jár, amely az szja-t csökkenti.' },
        first: { e: 'A házasságkötést követően, ha legalább az egyik fél az első házasságát köti, legfeljebb 24 hónapig havi 5 000 Ft adókedvezmény jár.' },
        fam: { t: 'Családi kedvezmény', e: 'Eltartott gyermekenként havi kedvezmény. Ami nem fér el az szja-ban, azt a 18,5% tb-járulékból vonják le; ami ezen felül is marad, elvész (a „Miből jön a változás?” részben jelezzük).', r26: 'Szja tv. 29/A. §, 2026.12.31-ig hatályos', r27: 'Szja tv. 36–37. §, 44. § (1) h), 2027.01.01-től hatályos' },
        late: { t: 'Mikor veszem igénybe az adójóváírást?', e: 'A bér kifizetője (a munkáltatód) az adóelőleg levonásánál havonta figyelembe veszi az adójóváírást (Szja tv. 49. § (2), 2027.01.01-től hatályos); az érvényesítéséről az adóelőleg-nyilatkozatban nyilatkozol (Szja tv. 48. § (2) a), 2027.01.01-től hatályos). Ha év közben nem kéred, a havi nettód kisebb, és az éves szja-bevallásban egy összegben kapod meg. Ha családi kedvezményt is érvényesítesz, a különbözet egy része családi járulékkedvezményként jár vissza, ezt is a bevallásban igényelheted (Tbj. 81. § (2), (4) b)). A kalkulátor csillaggal mutatja, mennyi jár vissza év végén.' },
        claim: { t: 'Adójóváírás (2027-től)', e: 'A bér 6%-a a minimálbérig (347 000 Ft), fölötte fokozatosan csökken, és 694 000 Ft-nál elfogy (havonta legfeljebb 20 820 Ft). Csak „bér” után jár: például tag-ügyvezető megbízási díja, egyéni vállalkozói kivét vagy megbízási díj után nem – ilyenkor vedd ki a pipát.', r27: 'Szja tv. 33. §, 2027.01.01-től hatályos' }
    };
    KEYS.forEach(function (d) { var h = HELP[d.k]; h.t = d.t; h.r26 = d.s26; h.r27 = d.s27; });
    (function () {
        function L(y) {
            var a = efoBands(y, 0), b = efoBands(y, 1);
            return '<b>' + y + (y === 2027 ? ' (tervezett minimálbér: 347 000, garantált bérminimum: 396 000 Ft; rendelet még nincs)' : '') + ':</b> ' +
                'szakképzetlen munkakör: legalább ' + grp(a.minD) + ' Ft/nap (' + grp(a.minH) + ' Ft/óra); adómentes ' + grp(a.keretD) + ' Ft/napig – ajánlott legfeljebb ' + grp(a.recH) + ' Ft/óra = ' + grp(a.recD) + ' Ft/nap · ' +
                'szakképzett munkakör: legalább ' + grp(b.minD) + ' Ft/nap (' + grp(b.minH) + ' Ft/óra); adómentes ' + grp(b.keretD) + ' Ft/napig – ajánlott legfeljebb ' + grp(b.recH) + ' Ft/óra = ' + grp(b.recD) + ' Ft/nap · ' +
                'a cégnél költségként elismert legfeljebb ' + grp(a.tao) + ' Ft/nap · munkáltatói közteher naponta: idénymunka ' + grp(a.kozt.m) + ' (mezőgazdasági a 120. nap után ' + grp(a.kozt.m2) + '), alkalmi ' + grp(a.kozt.a) + ', filmipari statiszta ' + grp(a.kozt.s) + ' Ft (napi nettója legfeljebb ' + grp(a.sCap) + ' Ft)';
        }
        HELP.efo = { t: 'Egyszerűsített foglalkoztatás (EFO)', e: 'Napi bejelentéssel létesített munkaviszony: mezőgazdasági és turisztikai idénymunka, alkalmi munka, filmipari statiszta. A munkavállaló bére adó- és járulékmentes, amíg nem haladja meg a <b>mentesített keretösszeget</b> (napok × a minimálbér napibérének 130%-a; szakképzett munkakörben, ha legalább a garantált bérminimum 87%-a jár, a garantált bérminimum napibérének 130%-a); a felette lévő rész után 15% szja-t az éves bevallásban kell megfizetni. A munkáltató napi közterhet fizet; a napi bérből a minimálbér-napibér kétszerese feletti rész nem a vállalkozás érdekében felmerült költség (társasági adóban és kivában adóalap-növelő). Időkorlát: évente összesen 120 nap (mezőgazdasági idénymunkára további 90 nap); alkalmi munka egy munkáltatónál legfeljebb 5 egymást követő napig és havonta 15 napig.<br><br>' + L(2026) + '<br><br>' + L(2027),
            r26: 'Efo. tv. (2010. évi LXXV. tv.) 1. § (4)–(4a), 2. § 3., 4. § (1a)–(2), 8. § (2), 9. § (2)–(4); Tao tv. 3. sz. melléklet A) 14.; Katv. (kiva-alap: Tao tv. 3. sz. melléklet A) rész)',
            r27: 'ugyanezek; 2027-ben a 2027-es minimálbér és garantált bérminimum napibérével (a rendelet még nem jelent meg)' };
    })();
    HELP.haz = { t: 'Családi kedvezmény megosztása házastárssal, élettárssal', e: 'Ha a családi kedvezmény egy része nálad nem fér el (nincs elég adód és járulékod), a közös háztartásban élő házastársad, élettársad érvényesítheti. Több jogosult közösen is igénybe veheti. A felosztásról az adóbevallásban, közös, egymás adóazonosító jelét feltüntető nyilatkozattal döntötök: az összeg vagy a kedvezményezett eltartottak számának felosztásával. Az adóelőlegnél alkalmazott felosztástól a bevallásban eltérhettek. Nem osztható meg arra a hónapra, amelyre a gyermeket nevelő egyedülálló családi pótlékát veszitek igénybe. A kalkulátor 1 000 Ft-os lépésben keresi a legnagyobb közös nettót; azonos eredménynél azt a felosztást mutatja, amelynél a legkevesebbet kell átadni.', r26: 'Szja tv. 29/B. §, 2026.12.31-ig hatályos', r27: 'Szja tv. 37. § (2)–(5), 2027.01.01-től hatályos (2026-ban: Szja tv. 29/B. §); családi járulékkedvezmény: Szja tv. 49. § (3), Tbj. 34. §, 79. §' };
    HELP.hol = { t: 'Hol állok a keresetek között?', e: 'A KSH a Bankmonitor kérésére közölte a teljes munkaidőben dolgozók bruttó keresetének tizedhatárait 2026 első félévére: az alsó tized felső határa 347 286 Ft, a második tizedé 382 852 Ft, a medián 605 364 Ft, a felső tized 1 270 500 Ft felett kezdődik. A köztes tizedhatárokat lognormális közelítéssel becsüljük, ezért a százalék tájékoztató jellegű. A bérkalkulátor a 2026-os bruttódat veti össze ezzel.', r26: 'KSH-adat (2026. I. félév), Bankmonitor, 2026. október', r27: '' };
    HELP.real = { t: 'Reálbér', e: 'A reálérték azt mutatja, mennyit ér a 2027-es nettód 2026-os árakon: a 2027-es nettót elosztjuk a várt áremelkedéssel (1 + infláció), és összevetjük a 2026-os nettóval. A 2027-es inflációra az MNB 2026. szeptemberi Inflációs jelentésének 3,1%-os éves átlagos előrejelzését használjuk; a decemberi jelentés után frissítjük.', r26: '', r27: 'MNB, Inflációs jelentés, 2026. szeptember' };
    var EFB = ['TILOS', 'JAVASOLT', '+15% SZJA', '+TAO/KIVA'], EFC = ['b0', 'b1', 'b2', 'b3'];
    function efoBand() {
        var e = $('efBand');
        if (!e)
            return;
        var B = efoBands(2027, !!OTH.efsk), mx = B.tao * 1.25, pc = function (v) { return (v / mx * 100).toFixed(2) + '%'; };
        e.innerHTML = '<div class="efbt">2027 · ' + (OTH.efsk ? 'szakképzett munkakör (garantált bérminimum)' : 'szakképzetlen munkakör (minimálbér)') + ' · Ft/nap</div><div class="efbar"><span class="b0" style="width:' + pc(B.minD) + '">TILOS</span><span class="b1" style="width:' + pc(B.keretD - B.minD) + '">JAVASOLT</span><span class="b2" style="width:' + pc(B.tao - B.keretD) + '">+15% SZJA</span><span class="b3" style="flex:1">+TAO/KIVA</span></div>' +
            '<div class="efbl"><span style="left:' + pc(B.minD) + '">' + grp(B.minD) + '</span><span style="left:' + pc(B.keretD) + '">' + grp(B.keretD) + '</span><span style="left:' + pc(B.tao) + '">' + grp(B.tao) + '</span></div>' +
            '<p class="small">Ajánlott napibér 2027-ben: <b>' + grp(B.minD) + ' – ' + grp(B.recD) + ' Ft/nap</b> (' + grp(B.minH) + ' – ' + grp(B.recH) + ' Ft/óra, 8 órával): a munkavállalónak adómentes, a munkáltatót csak a napi közteher terheli (alkalmi munka: ' + grp(B.kozt.a) + ' Ft/nap, idénymunka: ' + grp(B.kozt.m) + ' Ft/nap).</p>';
        ['m', 't', 'a', 's'].forEach(function (k) {
            var c = $('efb_' + k);
            if (!c)
                return;
            var w = OTH['ef' + k + 'w'], d = OTH['ef' + k];
            if (!w) {
                c.textContent = '';
                c.className = 'efb';
                return;
            }
            var b = w < B.minD ? 0 : (k === 's' ? (w > B.sCap ? 3 : 1) : w <= B.keretD ? 1 : w <= B.tao ? 2 : 3);
            c.className = 'efb ' + EFC[b];
            c.textContent = k === 's' && b === 3 ? 'napi max. ' + grp(B.sCap) : EFB[b];
            c.title = b === 2 ? 'A napi bér a napi keret fölött van; a mentesített keret azonban az összes EFO-napra összevontan számít (Efo. tv. 9. § (2)).' : '';
        });
    }
    function inf(k, y) { return '<button type="button" class="inf" data-k="' + k + '" data-y="' + y + '" aria-label="Mit jelent? ' + HELP[k].t + '" aria-expanded="false">i</button>'; }
    var S = { 26: { kids: 0, kidsDis: 0 }, 27: { kids: 0, kidsDis: 0, claim: true } }, touched = {};
    function opts(y) { var s = S[y], o = { kids: s.kids, kidsDis: s.kidsDis, u25: s.u25, pers: s.pers, first: s.first, nyug: s.nyug, nonwage: y === 27 ? s.nonwage : false, claim: s.claim !== false && !(y === 27 && s.late) }; o.mom = s.m3 ? 'm3' : s.m2 ? 'm2' : s.m30 ? 'm30' : ''; return o; }
    function buildBoxes(y) {
        var h = '';
        KEYS.forEach(function (d) {
            if (d.only27 && y !== 27)
                return;
            h += '<label class="bx" data-y="' + y + '" data-k="' + d.k + '"><input type="checkbox"><span><b>' + d.t + '</b><i>' + (y === 26 ? d.s26 : d.s27) + '</i></span>' + inf(d.k, y) + '</label>';
            if (d.k === 'nyug') { }
        });
        h += '<div class="bx wide" data-y="' + y + '"><b>Családi kedvezmény (' + (y === 26 ? 'Szja tv. 29/A. §, 2026.12.31-ig hatályos)' : 'Szja tv. 36. §, 2027.01.01-től hatályos)') + '</b><i>eltartott gyermek után · jogosultsági hónaponként</i>' + inf('fam', y) + '<div class="rowsel"><select data-y="' + y + '" data-f="kids" aria-label="Eltartottak száma"></select><select data-y="' + y + '" data-f="kidsDis" aria-label="Ebből tartósan beteg vagy súlyosan fogyatékos"></select></div></div>';
        if (y === 27)
            h += '<div class="bx wide crbx" data-y="27"><b>Adójóváírás (Szja tv. 33. §, 2027.01.01-től hatályos)</b><i>6% a minimálbérig, 2 minimálbérnél (694 000 Ft) elfogy · csak „bér” után jár</i>' +
                '<div class="crrow"><span>Jogosult vagyok adójóváírásra</span><div class="seg2 crseg" data-cr="claim" role="radiogroup" aria-label="Jogosult vagyok adójóváírásra"><button type="button" data-v="1">Igen</button><button type="button" data-v="0">Nem</button></div>' + inf('claim', 27) + '</div>' +
                '<div class="crrow" id="crLateRow"><span>Mikor veszem igénybe</span><div class="seg2 crseg" data-cr="late" role="radiogroup" aria-label="Mikor veszem igénybe az adójóváírást"><button type="button" data-v="0">Havonta, a bérből</button><button type="button" data-v="1">Év végén, a bevallásban</button></div>' + inf('late', 27) + '</div></div>';
        $('bx' + y).innerHTML = h;
        var k = document.querySelector('select[data-y="' + y + '"][data-f="kids"]'), d = document.querySelector('select[data-y="' + y + '"][data-f="kidsDis"]');
        var kh = '';
        for (var i = 0; i <= 8; i++)
            kh += '<option value="' + i + '">' + (i ? i + ' gyermek' : 'nincs gyermek') + '</option>';
        k.innerHTML = kh;
        fillDis(y);
    }
    function fillDis(y) { var d = document.querySelector('select[data-y="' + y + '"][data-f="kidsDis"]'), n = S[y].kids, h = ''; for (var i = 0; i <= n; i++)
        h += '<option value="' + i + '">' + (i ? 'ebből ' + i + ' tartósan beteg/fogyatékos' : 'egyik sem tartósan beteg') + '</option>'; d.innerHTML = h; d.value = Math.min(S[y].kidsDis, n); }
    function refreshBoxes() {
        [26, 27].forEach(function (y) {
            var s = S[y];
            document.querySelectorAll('.bx[data-y="' + y + '"][data-k]').forEach(function (el) {
                var k = el.dataset.k, cb = el.querySelector('input'), on = k === 'claim' ? s.claim !== false : !!s[k], dis = false;
                if (k === 'm3' || k === 'm2' || k === 'm30')
                    dis = !!(!on && (s.m3 || s.m2 || s.m30));
                if (k === 'u25')
                    dis = !!(!on && s.nyug);
                if (k === 'nyug')
                    dis = !!(!on && s.u25);
                cb.checked = on;
                cb.disabled = dis;
                el.classList.toggle('on', on);
                el.classList.toggle('dis', dis);
                if (dis)
                    el.title = (k === 'u25' || k === 'nyug') ? 'A 25 év alatti és a nyugdíjas jogcím egyszerre nem jelölhető.' : 'Egy hónapban csak egy anyai kedvezmény vehető igénybe (42. § (5)).';
                else
                    el.title = '';
            });
            var k = document.querySelector('select[data-y="' + y + '"][data-f="kids"]');
            k.value = s.kids;
            fillDis(y);
            if (y === 27) {
                var cl = s.claim !== false;
                document.querySelectorAll('.crseg').forEach(function (g) { var v = g.dataset.cr === 'claim' ? (cl ? '1' : '0') : (s.late ? '1' : '0'); g.querySelectorAll('button').forEach(function (b) { b.classList.toggle('on', b.dataset.v === v); b.setAttribute('aria-pressed', b.dataset.v === v); }); });
                var lr = $('crLateRow');
                if (lr) {
                    lr.classList.toggle('dis', !cl);
                    lr.querySelectorAll('button').forEach(function (b) { b.disabled = !cl; });
                }
            }
        });
    }
    function setKey(y, k, v) {
        if (k === 'claim') {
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
    var XK = ['csed', 'borr', 'fsz', 'uzm', 'berl', 'akm', 'akr', 'nd', 'kd', 'eur', 'jut', 'efm', 'efmw', 'eft', 'eftw', 'efa', 'efaw', 'efs', 'efsw', 'efsk'], XDEF = { akr: 30, eur: 365 }, WK = ['ej', 'mu', 'va', 'un', 't50', 't100'];
    var G = { 26: 322800, 27: 347000 }, follow = false, OTH = othDef(), wApplying = false, GYMAX = { 26: Math.round(2 * P.y26.mw * .7), 27: Math.round(2 * P.y27.mw * .7) };
    function curNet(y) { return calc(opts(y), G[y], y === 26 ? 2026 : 2027); }
    var MED26 = 615500, MINW = { 26: P.y26.mw, 27: P.y27.mw }, GMAX = 2000000, C26 = '#94b8ac', C27 = '#10b981';
    function cl(y, v) { return Math.max(MINW[y], Math.min(GMAX, Math.round(v))); }
    function pct(x) { return (x > 0 ? '+' : x < 0 ? '−' : '') + Math.abs(x).toFixed(1).replace('.', DECIMAL_SEP) + '%'; }
    function setG(y, v) { if (OTH.W.on && !wApplying)
        wDetach(); G[y] = cl(y, v); if (y === 26 && follow)
        G[27] = cl(27, G[26]); if (y === 27)
        follow = false; }
    function setNet(y, n) { var g = grossFromNet(opts(y), n, y === 26 ? 2026 : 2027); setG(y, g); }
    function upd() { render(); stat(); shareVis(); }
    function BS(id, c) {
        var el = $(id), me = { v: 0, min: 0, max: 1, edit: null };
        el.className = 'bsr';
        el.innerHTML = '<div class="bsw"><button type="button" class="bst" data-d="-1" aria-label="' + c.aria + ' csökkentése">−</button><div class="bstr" tabindex="0" role="slider" aria-label="' + c.aria + '"><div class="bsfill"></div>' + (c.zero ? '<div class="bszero"></div>' : '') + '<div class="bslock" hidden></div><div class="bsmk"></div><div class="bsgh"></div><i class="bsptr pt" aria-hidden="true"></i><i class="bsptr pb" aria-hidden="true"></i><div class="bsth"><span class="bsv" data-e="v" title="Kattints, és írd be az összeget"></span>' + (c.pct ? '<span class="bsp" data-e="p" title="Kattints, és írd be a százalékot"></span>' : '') + '</div></div><button type="button" class="bst" data-d="1" aria-label="' + c.aria + ' növelése">+</button></div><div class="bsband" hidden></div><div class="bslb"></div>';
        var tr = el.querySelector('.bstr'), th = el.querySelector('.bsth'), fill = el.querySelector('.bsfill'), zr = el.querySelector('.bszero'), mk = el.querySelector('.bsmk'), gh = el.querySelector('.bsgh'), lb = el.querySelector('.bslb'), sv = el.querySelector('.bsv'), sp = el.querySelector('.bsp'), pts = el.querySelectorAll('.bsptr'), bnd = el.querySelector('.bsband'), lk = el.querySelector('.bslock');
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
            th.style.left = Math.max(tw / 2, Math.min(W - tw / 2, x)) + 'px';
            pts.forEach(function (p) { p.style.left = x + 'px'; });
            if (lk) {
                var hm = me.hmin != null ? me.hmin : me.min;
                if (hm > me.min + 1e-9) {
                    lk.hidden = false;
                    lk.style.width = (t(hm) * 100) + '%';
                    lk.setAttribute('title', c.lockTxt || 'Ennél kisebb érték a minimálbér miatt nem lehetséges.');
                }
                else
                    lk.hidden = true;
            }
            if (c.zero) {
                var z = t(0);
                fill.style.left = (Math.min(z, u) * 100) + '%';
                fill.style.width = (Math.abs(u - z) * 100) + '%';
                fill.className = 'bsfill ' + (me.v < 0 ? 'neg' : 'pos');
                zr.style.left = (z * 100) + '%';
            }
            else
                fill.style.width = ((c.linFill ? Math.max(0, Math.min(1, (me.v - me.min) / ((me.max - me.min) || 1))) : u) * 100) + '%';
        }
        function set(v) { v = hard(q(v)); v = Math.max(me.min, Math.min(me.max, v)); if (v !== me.v)
            c.input(v); }
        function fromX(x) { var r = tr.getBoundingClientRect(); return inv((x - r.left) / r.width); }
        var drag = null;
        listen(tr, 'pointerdown', function (e) {
            if (e.button > 0 || me.edit)
                return;
            var onTh = th.contains(e.target), r = tr.getBoundingClientRect();
            drag = { id: e.pointerId, x0: e.clientX, y0: e.clientY, mv: false, onTh: onTh, part: e.target.getAttribute && e.target.getAttribute('data-e'), off: onTh ? e.clientX - (r.left + t(me.v) * r.width) : 0, touch: e.pointerType !== 'mouse' };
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
        listen(tr, 'pointermove', function (e) {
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
                tr.classList.add('drag');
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
            tr.classList.remove('drag');
            if (e.type === 'pointerup' && !d.mv) {
                if (d.onTh)
                    startEdit(d.part === 'p' && sp ? 'p' : 'v');
                else if (d.touch)
                    set(fromX(e.clientX));
            }
        }
        listen(tr, 'pointerup', up);
        listen(tr, 'pointercancel', up);
        listen(tr, 'keydown', function (e) {
            if (me.edit)
                return;
            var s = c.step || 1, b = c.big || s * 10, k = e.key, v = me.v;
            if (k === 'ArrowRight' || k === 'ArrowUp')
                v += s;
            else if (k === 'ArrowLeft' || k === 'ArrowDown')
                v -= s;
            else if (k === 'PageUp')
                v += b;
            else if (k === 'PageDown')
                v -= b;
            else if (k === 'Home')
                v = me.min;
            else if (k === 'End')
                v = me.max;
            else if (k === 'Enter' || k === ' ') {
                e.preventDefault();
                startEdit('v');
                return;
            }
            else
                return;
            e.preventDefault();
            set(v);
        });
        el.querySelectorAll('.bst').forEach(function (b) {
            var tm = 0, iv = 0, dir = +b.dataset.d;
            function step() { c.input(hard(q(me.v + dir * (c.step || 1)))); }
            function stop() { clearTimeout(tm); clearInterval(iv); }
            listen(b, 'pointerdown', function (e) { if (e.button > 0)
                return; e.preventDefault(); step(); tm = trackTimeout(function () { iv = trackInterval(step, 70); }, 420); });
            listen(b, 'pointerup', stop);
            listen(b, 'pointerleave', stop);
            listen(b, 'pointercancel', stop);
            listen(b, 'keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                step();
            } });
        });
        function startEdit(part) {
            if (me.edit)
                return;
            me.edit = part;
            var host = part === 'p' ? sp : sv, inp = document.createElement('input');
            inp.type = 'text';
            inp.className = 'bsin';
            inp.inputMode = part === 'p' || c.dec ? 'decimal' : 'numeric';
            inp.enterKeyHint = 'enter';
            inp.value = part === 'p' ? c.pctVal().toFixed(1).replace('.', DECIMAL_SEP) : (c.dec ? String(me.v).replace('.', DECIMAL_SEP) : String(Math.round(me.v)));
            inp.setAttribute('aria-label', part === 'p' ? c.aria + ' – százalék beírása' : c.aria + ' – összeg beírása');
            host.textContent = '';
            host.appendChild(inp);
            var okb = document.createElement('button');
            okb.type = 'button';
            okb.className = 'bsok';
            okb.textContent = 'OK';
            okb.setAttribute('aria-label', 'Beírt érték elfogadása');
            listen(okb, 'pointerdown', function (e) { e.preventDefault(); e.stopPropagation(); fin(true); });
            host.appendChild(okb);
            trackTimeout(function () { inp.focus(); inp.select(); }, 0);
            var done = false;
            function fin(ok) {
                if (done)
                    return;
                done = true;
                me.edit = null;
                var raw = inp.value.replace(/[\s ]/g, '').replace(/ft/i, '').replace('%', '').replace('−', '-').replace(',', '.');
                if (ok && raw !== '' && !isNaN(+raw)) {
                    if (part === 'p')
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
            listen(inp, 'keydown', function (e) { e.stopPropagation(); if (e.key === 'Enter') {
                e.preventDefault();
                fin(true);
            }
            else if (e.key === 'Escape') {
                e.preventDefault();
                fin(false);
            } });
            listen(inp, 'blur', function () { fin(true); });
            listen(inp, 'pointerdown', function (e) { e.stopPropagation(); });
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
            if (me.edit !== 'v')
                sv.textContent = o.txt;
            if (sp && me.edit !== 'p')
                sp.textContent = o.ptxt;
            tr.setAttribute('aria-valuemin', Math.round(me.min));
            tr.setAttribute('aria-valuemax', Math.round(me.max));
            tr.setAttribute('aria-valuenow', Math.round(o.v * 10) / 10);
            tr.setAttribute('aria-valuetext', o.txt + (o.ptxt ? ', ' + o.ptxt + ' a 2026-oshoz képest' : ''));
            var m = '', l = '<span class="e0">' + (o.l0 || '') + '</span><span class="e1">' + (o.l1 || '') + '</span>', lg = '', W = lb.clientWidth || tr.clientWidth || 300, n = 0, last = [-99, -99];
            (o.marks || []).filter(function (k) { return k[0] > me.min && k[0] < me.max; }).sort(function (x, y) { return x[0] - y[0]; }).forEach(function (k) {
                var p = t(k[0]) * 100, cls = k[2] || '', px = p / 100 * W, lv = (px - last[0] < 22) ? 1 : 0;
                if (lv && px - last[1] < 22)
                    lv = 0;
                last[lv] = px;
                n++;
                m += '<i class="' + cls + '" style="left:' + p + '%" title="' + k[1] + '"></i>';
                l += '<span class="pin ' + cls + ' lv' + lv + '" style="left:' + p + '%"><b>' + n + '</b></span>';
                lg += '<span class="' + cls + '"><b>' + n + '</b>' + k[1] + '</span>';
            });
            mk.innerHTML = m;
            lb.innerHTML = l + (lg ? '<div class="bsleg">' + lg + '</div>' : '');
            lb.classList.toggle('haspins', !!n);
            lb.classList.toggle('lv1on', l.indexOf(' lv1') >= 0);
            if (bnd) {
                if (o.band && o.band[1] > me.min) {
                    var b0 = t(Math.max(me.min, o.band[0])) * 100, b1 = t(Math.min(me.max, o.band[1])) * 100;
                    bnd.hidden = false;
                    bnd.innerHTML = '<i style="left:' + b0 + '%;width:' + (b1 - b0) + '%"></i><span style="left:' + b0 + '%;width:' + (b1 - b0) + '%">' + (function (w, L, S) { var M = 'adójóváírás ' + S; return w >= L.length * 6.6 + 18 ? L : w >= M.length * 6.6 + 18 ? M : S; })((b1 - b0) / 100 * W, o.bandTxt || '', o.bandShort || '') + '</span>';
                }
                else
                    bnd.hidden = true;
            }
            if (o.ghost != null && o.ghost >= me.min && o.ghost <= me.max) {
                gh.style.display = 'block';
                gh.style.left = (t(o.ghost) * 100) + '%';
                gh.setAttribute('data-l', o.gl || '2026');
            }
            else
                gh.style.display = 'none';
            place();
        };
        me.place = place;
        listen(window, 'resize', place);
        if (window.ResizeObserver)
            trackResizeObserver(place).observe(tr);
        return me;
    }
    var SL = {};
    function buildSliders() {
        SL.g26 = BS('bs_g26', { linFill: true, aria: '2026. havi bruttó bér', step: 1000, big: 10000, pow: .55, input: function (v) { setG(26, v); upd(); } });
        SL.g27 = BS('bs_g27', { linFill: true, aria: '2027. havi bruttó bér', step: 1000, big: 10000, pow: .55, pct: true, pctVal: function () { return (G[27] / G[26] - 1) * 100; }, pctSet: function (p) { setG(27, G[26] * (1 + p / 100)); upd(); }, input: function (v) { setG(27, v); upd(); } });
        SL.n26 = BS('bs_n26', { linFill: true, aria: '2026. havi nettó bér', step: 1000, big: 10000, pow: .55, input: function (v) { setNet(26, v); upd(); } });
        SL.n27 = BS('bs_n27', { linFill: true, aria: '2027. havi nettó bér', step: 1000, big: 10000, pow: .55, pct: true, pctVal: function () { return (curNet(27).net / curNet(26).net - 1) * 100; }, pctSet: function (p) { setNet(27, curNet(26).net * (1 + p / 100)); upd(); }, input: function (v) { setNet(27, v); upd(); } });
        SL.dF = BS('bs_dF', { aria: 'Nettó változás', step: 500, big: 5000, zero: true, pct: true, pctVal: function () { var a = curNet(26).net; return a ? (curNet(27).net / a - 1) * 100 : 0; }, pctSet: function (p) { setNet(27, curNet(26).net * (1 + p / 100)); upd(); }, input: function (v) { setNet(27, curNet(26).net + v); upd(); } });
        SL.rent = BS('bs_rent', { aria: 'Ingatlan-bérbeadás havi bevétele', step: 5000, big: 50000, pow: .7, input: function (v) { OTH.rent = v; render(); stat(); shareVis(); } });
        SL.gyed = BS('bs_gyed', { aria: 'Gyed havi összege', step: 5000, big: 50000, input: function (v) { OTH.gyed = v; render(); stat(); shareVis(); } });
        SL.dP = BS('bs_dP', { aria: 'Nettó változás százalékban', step: .1, big: 1, dec: true, zero: true, input: function (p) { setNet(27, curNet(26).net * (1 + p / 100)); upd(); } });
    }
    function rnd(v, s) { return Math.round(v / s) * s; }
    function render() {
        G[26] = cl(26, G[26]);
        G[27] = cl(27, G[27]);
        var a = curNet(26), b = curNet(27), o = { 26: opts(26), 27: opts(27) }, nmin = {}, nmax = {};
        [26, 27].forEach(function (y) { var yr = y === 26 ? 2026 : 2027; nmin[y] = Math.round(calc(o[y], MINW[y], yr).net); nmax[y] = Math.round(calc(o[y], GMAX, yr).net); });
        var dN = b.net - a.net, dG = G[27] - G[26], pG = G[26] ? dG / G[26] * 100 : 0, pN = a.net ? dN / a.net * 100 : 0;
        var mk27 = [[P.y27.gm, 'garantált bérminimum: ' + grp(P.y27.gm)], [2 * P.y27.mw, 'itt fogy el az adójóváírás: ' + grp(2 * P.y27.mw)]];
        if (o[27].mom)
            mk27.push([P.momCap, 'anyák: 1 M Ft-os határ']);
        var mk26 = [[MINW[26], 'legkisebb: ' + grp(MINW[26]) + ' (minimálbér, napi 8 óra)', 'lo'], [P.y26.gm, 'garantált bérminimum: ' + grp(P.y26.gm)], [MED26, 'medián: ' + grp(MED26) + ' (KSH, 2026. szept.)', 'med']];
        mk27.unshift([MINW[27], 'legkisebb: ' + grp(MINW[27]) + ' (minimálbér, napi 8 óra)', 'lo']);
        SL.g26.update({ v: G[26], min: 0, max: GMAX, hmin: MINW[26], hmax: GMAX, lockTxt: 'A teljes munkaidős (napi 8 órás) minimálbérnél kisebb bruttó nem állítható; részmunkaidőt lent, a Részmunkaidő résznél számolhatsz.', txt: ft(G[26]), marks: mk26, l0: '0', l1: grp(GMAX) });
        SL.g27.update({ v: G[27], min: 0, max: GMAX, hmin: MINW[27], hmax: GMAX, lockTxt: 'A teljes munkaidős (napi 8 órás) minimálbérnél kisebb bruttó nem állítható.', txt: ft(G[27]), ptxt: pct(pG), ghost: G[26], marks: mk27, band: (S[27].claim !== false && !o[27].nonwage) ? [P.y27.mw, 2 * P.y27.mw] : null, bandTxt: crTxt(false), bandShort: crTxt(true), l0: '0', l1: grp(GMAX) });
        SL.n26.update({ v: Math.round(a.net), min: 0, max: GMAX, hmin: nmin[26], hmax: nmax[26], txt: ft(a.net), marks: [[nmin[26], 'legkisebb: ' + grp(nmin[26]) + ' (a minimálbér nettója)', 'lo']], l0: '0', l1: grp(GMAX) });
        SL.n27.update({ v: Math.round(b.net), min: 0, max: GMAX, hmin: nmin[27], hmax: nmax[27], txt: ft(b.net), ptxt: pct(pN), ghost: Math.round(a.net), marks: [[nmin[27], 'legkisebb: ' + grp(nmin[27]) + ' (a minimálbér nettója)', 'lo']], l0: '0', l1: grp(GMAX) });
        var fLo = nmin[27] - a.net, fHi = nmax[27] - a.net, R1 = Math.max(60000, rnd(a.net * .3, 10000)), R2 = Math.max(120000, rnd(a.net * .5, 10000));
        var vLo = Math.max(fLo, -R1), vHi = 400000, same = calc(o[27], G[26], 2027).net - a.net;
        var mkF = [[same, 'azonos bruttónál, csak a szabályváltozás miatt: ' + sg(same)]];
        if (fLo > 0 && Math.abs(fLo - same) > 500)
            mkF.push([fLo, 'legkisebb: ' + sg(fLo) + ' (a 2027-es minimálbér miatt)', 'lo']);
        SL.dF.update({ v: Math.round(dN), min: Math.min(0, vLo), max: vHi, hmin: fLo, hmax: fHi, txt: sg(dN), ptxt: pct(pN), marks: mkF, l0: vLo > 0 ? '0' : sg(vLo), l1: sg(vHi) });
        var pLo = a.net ? fLo / a.net * 100 : -30, pHi = a.net ? fHi / a.net * 100 : 60, qLo = Math.max(pLo, -30), qHi = a.net ? Math.max(10, Math.round(400000 / a.net * 100)) : 60;
        SL.dP.update({ v: Math.round(pN * 10) / 10, min: Math.min(0, qLo), max: qHi, hmin: pLo, hmax: pHi, txt: pct(pN), marks: [[a.net ? same / a.net * 100 : 0, 'csak a szabályváltozás']], l0: qLo > 0 ? '0%' : pct(qLo), l1: pct(qHi) });
        $('chgSum').innerHTML = '<span class="big ' + (dN > 0 ? 'up' : dN < 0 ? 'dn' : '') + '">' + sg(dN) + ' / hó <span style="font-size:.6em">(' + pct(pN) + ')</span></span><small>Nettó: ' + ft(a.net) + ' → ' + ft(b.net) + ' · éves szinten ' + sg(dN * 12) + (lateOn() ? ' <b class="up">+ év végén ' + ft(LRnow().total) + '*</b>' : '') + '</small><small>Bruttó: ' + ft(G[26]) + ' → ' + ft(G[27]) + ' (' + pct(pG) + ')</small>';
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
        var e = $('where');
        if (!e)
            return;
        var p = pctile(G[26]), pr = Math.round(p), rr = (b.net / (1 + INF27 / 100)) - a.net, rp = a.net ? ((b.net / a.net) / (1 + INF27 / 100) - 1) * 100 : 0, dec = Math.min(10, Math.floor(p / 10) + 1);
        var ticks = '';
        for (var i = 1; i < 10; i++)
            ticks += '<i style="left:' + i * 10 + '%"></i>';
        e.innerHTML = '<div class="wh"><div class="whl"><b>Hol állsz?</b> A 2026-os bruttód (' + ft(G[26]) + ') alapján a teljes munkaidőben dolgozók kb. <b>' + pr + '%-ánál</b> keresel többet – ez a ' + dec + '. tized; a béred a medián (' + ft(DEC.v[2]) + ', 2026. I. félév) <span class="nw">' + Math.round(G[26] / DEC.v[2] * 100) + '%-a.' + inf('hol', 26) + '</span></div>' +
            '<div class="whbar" role="img" aria-label="Helyed a kereseti tizedek között: ' + pr + '%">' + ticks + '<span style="left:' + p.toFixed(1) + '%"></span></div><div class="whsc"><span>legkevesebbet keresők</span><span>medián</span><span>legtöbbet keresők</span></div></div>' +
            '<div class="wh"><div class="whl"><b>Reálértékben</b> (2027-re várt 3,1% infláció mellett) a 2027-es nettód havi <b class="' + (rr >= 0 ? 'up' : 'dn') + '">' + sg(rr) + '</b> (' + pct(rp) + ') vásárlóerő-változást jelent a 2026-oshoz <span class="nw">képest.' + inf('real', 27) + '</span></div></div>';
    }
    var HZ = { on: false, g26: 0, g27: null, k: '', a27: null };
    function hzOpts() { var o = { kids: 0, kidsDis: 0, u25: HZ.k === 'u25', nyug: HZ.k === 'nyug', claim: true }; o.mom = /^m/.test(HZ.k) ? HZ.k : ''; return o; }
    function hzCalc(y) { var yr = y === 26 ? 2026 : 2027, gB = y === 26 ? HZ.g26 : (HZ.g27 == null ? HZ.g26 : HZ.g27); if (gB > 0)
        gB = Math.max(gB, 0); return household(opts(y), G[y], hzOpts(), gB, yr, y === 27 ? HZ.a27 : null); }
    function hzView() {
        var bx = $('hzBox');
        if (!bx)
            return;
        var on = $('hzOn');
        if (on)
            on.checked = HZ.on;
        bx.hidden = !HZ.on;
        if (!HZ.on)
            return;
        var ae = document.activeElement;
        if (ae !== $('hzG26'))
            $('hzG26').value = HZ.g26 ? grp(HZ.g26) : '';
        if (ae !== $('hzG27'))
            $('hzG27').value = HZ.g27 == null ? '' : grp(HZ.g27);
        document.querySelectorAll('#hzK button').forEach(function (x) { var o = x.dataset.k === HZ.k; x.classList.toggle('on', o); x.setAttribute('aria-checked', o); });
        var r = { 26: hzCalc(26), 27: hzCalc(27) }, row = function (l, f, cls) { return '<tr' + (cls ? ' class="' + cls + '"' : '') + '><td>' + l + '</td><td>' + f(26) + '</td><td>' + f(27) + '</td></tr>'; };
        var bestTxt = function (y) { var x = r[y]; if (!x.D)
            return '–'; if (!(y === 26 ? HZ.g26 : (HZ.g27 == null ? HZ.g26 : HZ.g27)))
            return 'nincs mit megosztani'; return 'te: ' + ft(x.best.a) + '<br>társad: ' + ft(x.D - x.best.a); };
        var h = '<div class="tblw"><table class="xt"><thead><tr><th>Havonta</th><th>2026</th><th>2027</th></tr></thead><tbody>' +
            row('A te nettód (legjobb felosztással)', function (y) { return ft(r[y].best.A.net); }) + row('Házastársad nettója', function (y) { return ft(r[y].best.B.net); }) +
            row('<b>Közös nettó</b>', function (y) { return '<b>' + ft(r[y].best.net) + '</b>'; }, 'tot') +
            row('Családi kedvezmény összesen', function (y) { return ft(r[y].D); }) + row('Legjobb felosztás', bestTxt) +
            row('Ennyit nyertek a megosztással<br><small>ahhoz képest, ha mindent te vennél igénybe</small>', function (y) { return r[y].gain > 0 ? '<b class="up">+' + ft(r[y].gain) + '</b>' : '0 Ft'; }) +
            row('Így is elveszik<br><small>nincs elég adó és járulék</small>', function (y) { return r[y].lostBest > 0 ? '<b class="dn">' + ft(r[y].lostBest) + '</b>' : '0 Ft'; }) +
            '</tbody></table></div><p class="small">Közös nettó változása 2026 → 2027: <b class="' + (r[27].best.net >= r[26].best.net ? 'up' : 'dn') + '">' + sg(r[27].best.net - r[26].best.net) + '/hó</b>. A megosztásról az éves adóbevallásban, közös nyilatkozattal döntötök (egymás adóazonosító jelével, az összeg vagy az eltartottak számának felosztásával); év közben az adóelőleg-nyilatkozatban is kérhetitek a közös érvényesítést. A megosztott kedvezmény is csak munkával szerzett jövedelem adójából, illetve a saját járulékból vonható le.</p>';
        $('hzRes').innerHTML = h;
        var sl = $('hzSl'), x = r[27], gB27 = HZ.g27 == null ? HZ.g26 : HZ.g27;
        $('hzSlW').hidden = !(x.D && gB27 > 0);
        sl.max = x.D;
        var a = HZ.a27 == null ? x.best.a : Math.min(HZ.a27, x.D);
        if (ae !== sl)
            sl.value = a;
        var cu = HZ.a27 == null ? x.best : x.cur;
        $('hzSlV').textContent = ft(a) + ' / ' + ft(x.D - a);
        $('hzSlT').innerHTML = 'Ezzel a felosztással a közös nettó: <b>' + ft(cu.net) + '</b>' + (x.best.net - cu.net > 0.5 ? ' – <b class="dn">' + ft(x.best.net - cu.net) + '-tal kevesebb</b>, mint a legjobb felosztásnál. <button type="button" class="lnk" id="hzBest">legjobb felosztás</button>' : ' – <b class="up">ez a legjobb felosztás</b>.');
    }
    function hzInit() {
        var on = $('hzOn');
        if (!on)
            return;
        on.onchange = function () { HZ.on = on.checked; try {
            engEv('haz:' + (HZ.on ? 1 : 0));
        }
        catch (e) { } hzView(); };
        var t = 0;
        ['hzG26', 'hzG27'].forEach(function (id) { var e = $(id); listen(e, 'input', function () { clearTimeout(t); t = trackTimeout(function () { var v = num(e.value); if (id === 'hzG26')
            HZ.g26 = v ? Math.min(GMAX, Math.round(v)) : 0;
        else
            HZ.g27 = e.value.trim() === '' ? null : Math.min(GMAX, Math.round(v || 0)); HZ.a27 = null; hzView(); }, 300); }); listen(e, 'blur', function () { e.value = id === 'hzG26' ? (HZ.g26 ? grp(HZ.g26) : '') : (HZ.g27 == null ? '' : grp(HZ.g27)); }); });
        listen($('hzK'), 'click', function (e) { var b = e.target.closest('button'); if (!b)
            return; HZ.k = b.dataset.k; HZ.a27 = null; hzView(); });
        listen($('hzSl'), 'input', function () { HZ.a27 = +this.value; hzView(); });
        listen($('hzRes').parentNode, 'click', function (e) { if (e.target.id === 'hzBest') {
            HZ.a27 = null;
            hzView();
        } });
    }
    var SHK = [['parbaj', 'Párbaj', 'csak a százalék'], ['evente', 'Mit hoz egy évben?', 'éves, havi, napi'], ['napi', 'Napi bontás', 'naponta, óránként'], ['holallok', 'Hol állok?', 'kereseti tized'], ['adonap', 'Adószabadság-nap', 'melyik napig dolgozol adóra'], ['berpapir', 'Előtte–utána bérpapír', '2026 és 2027 tételei'], ['foglalkozas', 'Foglalkozásom', 'országos átlagbérrel'], ['megye', 'Megyei rangsor', 'megyei átlagbérrel'], ['kviz', 'Tipp-kvíz', 'kérdés a minimálbérről'], ['hivas', 'Számold ki te is!', 'személyes adat nélkül']], SH = { k: 'parbaj', qr: null };
    var PAGE = location.origin + location.pathname, PAGE_T = 'XLNT BI · xlntbi.hu';
    function shUrl() { var u = PAGE + '?kartya=' + SH.k; if (SH.k === 'parbaj') {
        var a = curNet(26), b = curNet(27);
        u += '&p=' + (a.net ? ((b.net / a.net - 1) * 100).toFixed(1) : '0');
    } return u; }
    function lgLoad(cb) { cb(); }
    function qrLoad(cb) { if (window.qrcode) {
        cb();
        return;
    } var sc = document.createElement('script'); sc.src = '/calculator-assets/netto-ber-2027/qrcode.min.js'; sc.onload = cb; sc.onerror = function () { cb(); }; document.head.appendChild(sc); }
    function adoNap(g, n) { var d = Math.round((g - n) / g * 365), t = new Date(2027, 0, 1); t.setDate(d); return { d: d, t: t }; }
    var HO = ['január', 'február', 'március', 'április', 'május', 'június', 'július', 'augusztus', 'szeptember', 'október', 'november', 'december'];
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
        function trace(g) { c.beginPath(); var polys = g.type === 'Polygon' ? [g.coordinates] : g.coordinates; polys.forEach(function (pl) { pl.forEach(function (r) { r.forEach(function (q, i) { var u = pt(q); if (i)
            c.lineTo(u[0], u[1]);
        else
            c.moveTo(u[0], u[1]); }); c.closePath(); }); }); }
        c.save();
        c.lineJoin = 'round';
        fs.forEach(function (f) { trace(f.geometry); c.fillStyle = shade(rk[f.properties.n]); c.fill('evenodd'); c.strokeStyle = 'rgba(10,36,27,0.6)'; c.lineWidth = 1.5; c.stroke(); });
        var sf = fs.filter(function (f) { return f.properties.n === R[sel].n; })[0];
        if (sf) {
            trace(sf.geometry);
            c.strokeStyle = '#022c22';
            c.lineWidth = 8;
            c.stroke();
            c.strokeStyle = '#a7f3d0';
            c.lineWidth = 4;
            c.stroke();
        }
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        fs.forEach(function (f) {
            var n = f.properties.n, q = pt(centroid(f.geometry)), on = f === sf, bp = n === 'Budapest';
            if (n === 'Pest') {
                q[0] += w * .06;
                q[1] += h * .11;
            }
            c.font = (on ? '800 30px ' : '700 ' + (bp ? 16 : 21) + 'px ') + 'Inter, system-ui, sans-serif';
            c.lineWidth = on ? 6 : 4;
            c.strokeStyle = 'rgba(255,255,255,0.9)';
            c.strokeText(rk[n], q[0], q[1]);
            c.fillStyle = '#022c22';
            c.fillText(rk[n], q[0], q[1]);
        });
        c.font = '400 20px Inter, system-ui, sans-serif';
        c.fillStyle = 'rgba(255,255,255,0.62)';
        c.fillText('szín és szám: helyezés az átlagkereset szerint', x0 + w / 2, y0 + h + 22);
        c.restore();
    }
    function kviz() { var a = calc({}, P.y26.mw, 2026).net, b = calc({ claim: true }, P.y27.mw, 2027).net, d = Math.round((b - a) / 100) * 100; return { d: d, o: [Math.round(d * .45 / 1000) * 1000, d, Math.round(d * 1.6 / 1000) * 1000] }; }
    function wrap(c, t, x, y, w, lh) { var ws = String(t).split(' '), l = '', n = 0; for (var i = 0; i < ws.length; i++) {
        var tt = l ? l + ' ' + ws[i] : ws[i];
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
        var cv = $('shCv');
        if (!cv)
            return;
        var c = cv.getContext('2d'), W = 1080, H = 1350, a = curNet(26), b = curNet(27), dN = b.net - a.net, pN = a.net ? (b.net / a.net - 1) * 100 : 0, F = 'Inter, system-ui, sans-serif', up = dN >= 0, GR = '#8ef0a8', RD = '#ff9d9d';
        var bg = c.createLinearGradient(0, 0, W, H);
        bg.addColorStop(0, '#047857');
        bg.addColorStop(.55, '#064e3b');
        bg.addColorStop(1, '#022c22');
        c.fillStyle = bg;
        c.fillRect(0, 0, W, H);
        c.globalAlpha = .10;
        c.fillStyle = '#ffffff';
        c.beginPath();
        c.arc(W - 120, 170, 300, 0, 7);
        c.fill();
        c.beginPath();
        c.arc(90, H - 260, 220, 0, 7);
        c.fill();
        c.globalAlpha = 1;
        c.fillStyle = '#6ee7b7';
        c.fillRect(80, 96, 120, 8);
        c.fillStyle = '#ffffff';
        c.textBaseline = 'alphabetic';
        c.font = '400 44px Inter, "Arial Black", sans-serif';
        c.fillText('MENNYIT VÁLTOZIK', 80, 180);
        c.fillText('A BÉREM 2027-BEN?', 80, 240);
        if (SH.lg && SH.lg.width) {
            var lw = 214, lh = lw * SH.lg.height / SH.lg.width;
            c.save();
            c.shadowColor = 'rgba(0,0,0,0.5)';
            c.shadowBlur = 22;
            c.shadowOffsetY = 8;
            c.drawImage(SH.lg, W - 80 - lw, 70, lw, lh);
            c.restore();
        }
        var T = '', S1 = '', S2 = '', big = '', bc = '#ffffff', extra = null, note = '', bigW = W - 160;
        var k = SH.k;
        if (k === 'parbaj') {
            big = pct(pN);
            bc = up ? GR : RD;
            T = CALC_LANG === 'en' ? 'This is how much my net pay ' + (up ? 'increases' : 'changes') + ' in 2027.' : 'Ennyivel ' + (up ? 'nő' : 'változik') + ' a nettóm 2027-ben.';
            S1 = 'És a tiéd? Számold ki, és küldd vissza!';
        }
        else if (k === 'evente') {
            big = sg(dN * 12);
            bc = up ? GR : RD;
            T = 'ennyivel ' + (up ? 'több' : 'más') + ' nettó 2027-ben egy év alatt';
            S1 = 'havonta ' + sg(dN) + ' · naponta ' + sg(dN * 12 / 365);
        }
        else if (k === 'napi') {
            big = sg(dN * 12 / 365);
            bc = up ? GR : RD;
            T = 'naponta – ennyivel ' + (up ? 'több' : 'más') + ' a nettóm 2027-ben';
            S1 = 'munkaóránként ' + sg(dN / 174) + ' · havonta ' + sg(dN);
        }
        var own = k === 'parbaj' || k === 'evente' || k === 'napi';
        if (own && Math.abs(dN) < 0.5) {
            big = '±0 Ft';
            bc = '#ffffff';
            T = 'A nettóm 2027-ben nem változik.';
            S1 = 'És a tiéd? Számold ki – sokaknál nő az adójóváírás miatt.';
        }
        if (own) { }
        else if (k === 'holallok') {
            var pc = pctile(G[26]);
            big = Math.round(pc) + '%';
            T = 'A teljes munkaidőben dolgozók ekkora részénél magasabb a bruttó bérem.';
            S1 = 'A bérem a mediánbér (' + ft(DEC.v[2]) + ') ' + Math.round(G[26] / DEC.v[2] * 100) + '%-a.';
            note = '2026-os bruttó bér; KSH-tizedhatárok, 2026. I. félév – a köztes értékek becslések';
            extra = function () { var y = 985; c.fillStyle = 'rgba(255,255,255,0.18)'; rr(c, 80, y, W - 160, 26, 13); c.fill(); var gg = c.createLinearGradient(80, 0, W - 80, 0); gg.addColorStop(0, '#c8202f'); gg.addColorStop(.5, '#f3f3f3'); gg.addColorStop(1, '#3fae5f'); c.fillStyle = gg; rr(c, 80, y, W - 160, 26, 13); c.fill(); var x = 80 + (W - 160) * pc / 100; c.fillStyle = '#ffffff'; rr(c, x - 14, y - 14, 28, 54, 10); c.fill(); };
        }
        else if (k === 'adonap') {
            var d6 = adoNap(G[26], a.net), d7 = adoNap(G[27], b.net);
            big = HO[d7.t.getMonth()] + ' ' + d7.t.getDate() + '.';
            T = '2027-ben eddig a napig dolgozom a bérem szja-jára és járulékára.';
            var dd = d6.d - d7.d;
            S1 = '2026-ban: ' + HO[d6.t.getMonth()] + ' ' + (new Date(2026, 0, d6.d)).getDate() + '.' + (dd > 0 ? ' · ' + dd + ' nappal korábban' : dd < 0 ? ' · ' + (-dd) + ' nappal később' : '');
            note = 'munkavállalói adó és járulék a bruttó arányában, 365 napra vetítve';
        }
        else if (k === 'berpapir') {
            T = 'Előtte–utána: a bérpapírom';
            extra = function () {
                var rows = [['Bruttó', G[26], G[27]], ['Szja', -(a.szja + a.cr), -(b.szja + b.cr)], ['Adójóváírás', a.cr, b.cr], ['Tb-járulék', -a.tb, -b.tb], ['Nettó', a.net, b.net]], y = 560;
                c.font = '600 34px ' + F;
                c.fillStyle = 'rgba(255,255,255,0.7)';
                c.textAlign = 'right';
                c.fillText('2026', 680, y);
                c.fillText('2027', W - 80, y);
                c.textAlign = 'left';
                rows.forEach(function (r, i) { var yy = y + 90 + i * 92, last = i === rows.length - 1; if (last) {
                    c.fillStyle = 'rgba(255,255,255,0.25)';
                    c.fillRect(80, yy - 62, W - 160, 3);
                } c.fillStyle = '#ffffff'; c.font = (last ? '800 40px ' : '500 36px ') + F; c.fillText(r[0], 80, yy); c.textAlign = 'right'; c.font = (last ? '800 40px ' : '500 38px ') + F; c.fillText(i === 2 ? (r[1] ? '+' + ft(r[1]) : '–') : ft(r[1]), 680, yy); c.fillStyle = last ? (up ? GR : RD) : '#ffffff'; c.fillText(i === 2 ? (r[2] ? '+' + ft(r[2]) : '–') : ft(r[2]), W - 80, yy); c.textAlign = 'left'; });
                c.font = '600 40px ' + F;
                c.fillStyle = up ? GR : RD;
                c.fillText('Változás: ' + sg(dN) + ' / hó (' + pct(pN) + ')', 80, y + 560);
            };
        }
        else if (k === 'foglalkozas') {
            var f = MS.feor;
            if (!f) {
                T = 'Válaszd ki a foglalkozásodat a kép fölötti keresőben.';
            }
            else {
                var g = Math.max(f[2], P.y26.mw), x6 = calc({ claim: true }, g, 2026).net, x7 = calc({ claim: true }, Math.max(g, P.y27.mw), 2027).net;
                var dd = x7 - x6, av = MS.F && MS.F.avg;
                big = ft(f[2]);
                T = f[1];
                S1 = 'Ennyi a szakma országos bruttó átlagkeresete' + (av ? ' – az összes foglalkozás átlagának ' + Math.round(f[2] / av * 100) + '%-a' : '') + '. ' + (dd > 0.5 ? 'Ezen a béren 2027-ben ' + sg(dd) + '/hó a nettó, azonos bruttóval.' : 'Ezen a bérszinten már nincs adójóváírás: azonos bruttóval a nettó 2027-ben nem változik.');
                note = 'KSH, 2025, teljes munkaidő · nettója 2027-ben ' + ft(x7) + ', kedvezmények nélkül · FEOR ' + f[0];
            }
        }
        else if (k === 'megye') {
            var R = mgRank(), m = $('stMegye').value, sm0 = $('shMegye');
            if (sm0 && document.activeElement !== sm0)
                sm0.value = m;
            if (!R) {
                T = 'A megyei adatok betöltése…';
            }
            else {
                var ix = -1;
                R.forEach(function (z, i) { if (z.n === m)
                    ix = i; });
                if (ix < 0) {
                    T = 'Válaszd ki a megyédet a kép fölötti listából.';
                }
                else {
                    var z = R[ix];
                    big = (ix + 1) + '. / 20';
                    bigW = 400;
                    extra = function () { mgMap(c, 520, 262, 500, 290, R, ix); };
                    T = z.n + ' helye a megyék átlagkereseti rangsorában';
                    S1 = 'Bruttó átlagkereset: ' + ft(z.g) + '. ' + (z.d > 0.5 ? 'Ezen a béren 2027-ben ' + sg(z.d) + '/hó a nettó, azonos bruttóval.' : 'Ezen a bérszinten már nincs adójóváírás: azonos bruttóval a nettó 2027-ben nem változik.');
                    note = 'KSH, 2025, lakóhely szerint, teljes munkaidő; a 2027-es hatás kedvezmények nélkül';
                }
            }
        }
        else if (k === 'kviz') {
            var q = kviz();
            T = 'Tippelj! Mennyivel nő 2027-ben a minimálbéres nettó havonta?';
            extra = function () { ['A', 'B', 'C'].forEach(function (L, i) { var y = 560 + i * 130; c.fillStyle = 'rgba(255,255,255,0.14)'; rr(c, 80, y, W - 160, 100, 24); c.fill(); c.fillStyle = '#6ee7b7'; c.font = '800 46px ' + F; c.fillText(L, 120, y + 66); c.fillStyle = '#ffffff'; c.font = '700 48px ' + F; c.fillText('+' + ft(q.o[i]), 200, y + 66); }); };
            S2 = 'A megfejtés a linken – és a saját béredé is.';
        }
        else {
            T = 'Mennyit változik a te béred 2027-ben?';
            S1 = 'Bruttó → nettó, kedvezményekkel, adójóváírással. Egy perc, név és regisztráció nélkül.';
            big = '2026 → 2027';
            bc = '#ffffff';
        }
        var y = big ? 440 : 470;
        if (big) {
            c.fillStyle = bc;
            var fs = 150;
            c.font = '800 ' + fs + 'px ' + F;
            while (fs > 70 && c.measureText(big).width > bigW) {
                fs -= 6;
                c.font = '800 ' + fs + 'px ' + F;
            }
            c.fillText(big, 80, y + (fs >= 150 ? 100 : 80));
            y += fs + 80;
        }
        if (bigW < W - 160)
            y = Math.max(y, 660);
        var tf = T.length > 46 ? 42 : 50, tl = tf === 42 ? 54 : 64;
        c.fillStyle = '#ffffff';
        c.font = '600 ' + tf + 'px ' + F;
        var n = T ? wrap(c, T, 80, y, W - 160, tl) : 0;
        y += n * tl + 10;
        if (S1) {
            c.fillStyle = 'rgba(255,255,255,0.78)';
            c.font = '400 38px ' + F;
            n = wrap(c, S1, 80, y + 20, W - 160, 50);
            y += n * 50 + 20;
        }
        if (extra)
            extra();
        if (S2) {
            c.fillStyle = 'rgba(255,255,255,0.85)';
            c.font = '500 38px ' + F;
            c.fillText(S2, 80, 1000);
        }
        if (note) {
            c.fillStyle = 'rgba(255,255,255,0.5)';
            c.font = '400 26px ' + F;
            wrap(c, note, 80, 1060, W - 160, 34);
        }
        var fy = 1130;
        c.fillStyle = 'rgba(255,255,255,0.12)';
        c.fillRect(0, fy, W, H - fy);
        var qx = 80, qy = fy + 30, qs = 170;
        c.fillStyle = '#ffffff';
        rr(c, qx, qy, qs, qs, 14);
        c.fill();
        if (window.qrcode) {
            try {
                var qr = qrcode(0, 'M');
                qr.addData(shUrl());
                qr.make();
                var m = qr.getModuleCount(), cs = (qs - 20) / m;
                c.fillStyle = '#022c22';
                for (var r = 0; r < m; r++)
                    for (var cc = 0; cc < m; cc++)
                        if (qr.isDark(r, cc))
                            c.fillRect(qx + 10 + cc * cs, qy + 10 + r * cs, Math.ceil(cs), Math.ceil(cs));
            }
            catch (e) { }
        }
        c.fillStyle = '#ffffff';
        c.font = '700 36px ' + F;
        c.fillText('Számold ki a sajátodat:', 290, fy + 80);
        c.fillStyle = '#a7f3d0';
        c.font = '700 40px ' + F;
        c.fillText(PAGE_T, 290, fy + 130);
        c.fillStyle = 'rgba(255,255,255,0.65)';
        c.font = '400 26px ' + F;
        c.fillText('XLNT BI ·  adószakértő', 290, fy + 172);
        $('shNote').textContent = SH.k === 'parbaj' || SH.k === 'hivas' || SH.k === 'kviz' ? 'Ezen a kártyán nincs forintösszeg a béredről.' : 'A kártyán a te számaid szerepelnek – csak akkor oszd meg, ha szeretnéd.';
    }
    function shBlob(cb) { var cv = $('shCv'); if (cv.toBlob)
        cv.toBlob(cb, 'image/png');
    else
        cb(null); }
    function shText() { var a = curNet(26), b = curNet(27); return SH.k === 'parbaj' ? 'Az én nettóm ' + pct(a.net ? (b.net / a.net - 1) * 100 : 0) + '-kal változik 2027-ben. És a tiéd? Számold ki:' : 'Mennyit változik a béred 2027-ben? Számold ki:'; }
    function shFwSet() { var u = shUrl(), t = shText(), e = encodeURIComponent; $('fwFb').href = 'https://www.facebook.com/sharer/sharer.php?u=' + e(u); $('fwWa').href = 'https://wa.me/?text=' + e(t + ' ' + u); $('fwVi').href = 'viber://forward?text=' + e(t + ' ' + u); $('fwEm').href = 'mailto:?subject=' + e('Mennyit változik a béred 2027-ben?') + '&body=' + e(t + '\n' + u); }
    function shInit() {
        var t = $('shTiles');
        if (!t)
            return;
        t.innerHTML = SHK.map(function (x) { return '<button type="button" role="radio" data-k="' + x[0] + '"><b>' + x[1] + '</b><small>' + x[2] + '</small></button>'; }).join('');
        var fw = $('shFw'), sh = $('shSh');
        function fwShow(o) { fw.hidden = !o; sh.setAttribute('aria-expanded', o ? 'true' : 'false'); if (o)
            shFwSet(); }
        function sel(k) { SH.k = k; t.querySelectorAll('button').forEach(function (b) { var o = b.dataset.k === k; b.classList.toggle('on', o); b.setAttribute('aria-checked', o); }); $('shOccW').hidden = k !== 'foglalkozas'; $('shMegW').hidden = k !== 'megye'; fwShow(false); if (k === 'megye' && !MAP.data.megye)
            loadLvl('megye', shDraw); if (k === 'foglalkozas')
            occLoad(function () { }); qrLoad(function () { lgLoad(shDraw); }); try {
            engEv('kartya:' + k);
        }
        catch (e) { } }
        listen(t, 'click', function (e) { var b = e.target.closest('button'); if (b) {
            sel(b.dataset.k);
            try {
                b.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
            }
            catch (x) { }
        } });
        occWidget('sho', true);
        var sm = $('shMegye'), h = '<option value="">válassz megyét…</option>';
        MEGYEK.forEach(function (m) { h += '<option>' + m + '</option>'; });
        sm.innerHTML = h;
        sm.onchange = function () { var st = $('stMegye'); st.value = sm.value; try {
            st.onchange();
        }
        catch (e) { } if (!MAP.data.megye)
            loadLvl('megye', shDraw);
        else
            shDraw(); };
        $('shDl').onclick = function () { shDraw(); shBlob(function (bl) { if (!bl)
            return; var a = document.createElement('a'); a.href = URL.createObjectURL(bl); a.download = 'berem_2027_' + SH.k + '.png'; host.appendChild(a); a.click(); trackTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500); try {
            engEv('kartya-le:' + SH.k);
        }
        catch (e) { } }); };
        sh.onclick = function () {
            shDraw();
            try {
                engEv('kartya-tovabb:' + SH.k);
            }
            catch (e) { }
            var mob = /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent);
            if (!mob || !navigator.share) {
                fwShow(fw.hidden);
                return;
            }
            shBlob(function (bl) {
                var d = { text: shText() + ' ' + shUrl() };
                try {
                    var f = bl && new File([bl], 'berem_2027.png', { type: 'image/png' });
                    if (f && navigator.canShare && navigator.canShare({ files: [f] }))
                        d.files = [f];
                }
                catch (e) { }
                navigator.share(d).catch(function (er) { if (!er || er.name !== 'AbortError')
                    fwShow(true); });
            });
        };
        listen(fw, 'click', function (e) { var a = e.target.closest('a'); if (a) {
            try {
                engEv('tovabbit:' + a.id);
            }
            catch (x) { }
        } });
        $('shLn').onclick = function () { var u = shUrl(); (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(function () { toast('Link a vágólapon: ' + u); }, function () { prompt('Link:', u); }); };
        if (document.fonts && document.fonts.load)
            Promise.all([document.fonts.load('400 40px Inter'), document.fonts.load('800 40px Inter')]).then(shDraw, shDraw);
        sel('parbaj');
    }
    function shLanding() {
        var q = new URLSearchParams(location.search), k = q.get('kartya');
        if (!k)
            return false;
        try {
            engEv('jott:' + k.slice(0, 12));
        }
        catch (e) { }
        if (k === 'parbaj') {
            var p = parseFloat(q.get('p'));
            if (isFinite(p) && Math.abs(p) < 200)
                toast('Egy ismerősöd nettója ' + pct(p) + '-kal változik 2027-ben. Számold ki a tiédet!', null, null, 7000);
        }
        else if (k === 'kviz') {
            var z = kviz();
            toast('A megfejtés: a minimálbéres nettó 2027-ben havonta ' + sg(z.d) + '-tal változik. Most számold ki a sajátodat!', null, null, 8000);
        }
        return true;
    }
    var PST = { mw: 'tervezett; a kormányrendelet még nem jelent meg' };
    function aktView() { var e = $('aktual'); if (!e)
        return; e.innerHTML = '<div class="pst"><span><b>Jogszabályi állapot:</b> a 2026. évi LXXVII. törvény kihirdetve (MK 2026/183.) · a 2027-es minimálbér (' + grp(P.y27.mw) + ' Ft) és garantált bérminimum (' + grp(P.y27.gm) + ' Ft) ' + PST.mw + '. A kalkulátor a tervezett összegekkel számol; a kihirdetett rendelet megjelenésekor frissítés szükséges.</span></div>'; }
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
    function pc1(x) { return x.toFixed(1).replace('.', DECIMAL_SEP) + '%'; }
    function qkMom() { var s = S[26]; return s.m3 ? 'm3' : s.m2 ? 'm2' : s.m30 ? 'm30' : s.u25 ? 'u25' : s.nyug ? 'nyug' : ''; }
    function QSl(id, c) {
        var el = $(id), me = { v: 0, min: 0, max: 1, hmin: null, hmax: null };
        el.innerHTML = '<div class="qtop"><span class="qlb">' + c.label + '</span><button type="button" class="qval" data-go="' + c.go + '" title="Megnyitás a részletes kalkulátorban"></button></div>' +
            '<div class="qtrk" tabindex="0" role="slider" aria-label="' + c.aria + '" title="' + (c.zero ? 'Húzd a csúszkát' : 'Húzd a csúszkát; a csíkozott rész a minimálbér miatt nem állítható') + '"><div class="qfill"></div><div class="qlock" hidden></div>' + (c.zero ? '<div class="qzero"></div>' : '') + '<div class="qth"></div></div>' +
            (c.zero ? '<div class="qsc"><span class="s0"></span><span class="qpc"></span><span class="s1"></span></div>' : '<div class="qpc"></div>');
        var tr = el.querySelector('.qtrk'), fill = el.querySelector('.qfill'), th = el.querySelector('.qth'), lk = el.querySelector('.qlock'), zr = el.querySelector('.qzero'), val = el.querySelector('.qval'), pc = el.querySelector('.qpc');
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
            th.style.left = x + 'px';
            if (c.zero) {
                var z = pad + t(0) * (W - 2 * pad);
                zr.style.left = (z - 1) + 'px';
                fill.style.left = Math.min(z, x) + 'px';
                fill.style.width = Math.abs(x - z) + 'px';
                fill.className = 'qfill' + (me.v < 0 ? ' neg' : '');
                fill.style.borderRadius = '7px';
            }
            else
                fill.style.width = (x + pad) + 'px';
            var hm = me.hmin != null ? me.hmin : me.min;
            if (!c.zero && hm > me.min) {
                lk.hidden = false;
                lk.style.width = Math.max(0, pad + t(hm) * (W - 2 * pad) - 13) + 'px';
            }
            else
                lk.hidden = true;
        }
        var drag = null;
        listen(tr, 'pointerdown', function (e) {
            if (e.button > 0)
                return;
            drag = { id: e.pointerId, x0: e.clientX, y0: e.clientY, mv: false, touch: e.pointerType !== 'mouse' };
            if (!drag.touch) {
                set(fromX(e.clientX));
                drag.mv = true;
                tr.classList.add('drag');
                try {
                    tr.setPointerCapture(e.pointerId);
                }
                catch (x) { }
                e.preventDefault();
                tr.focus({ preventScroll: true });
            }
        });
        listen(tr, 'pointermove', function (e) {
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
                tr.classList.add('drag');
                try {
                    tr.setPointerCapture(e.pointerId);
                }
                catch (x) { }
            }
            set(fromX(e.clientX));
        });
        function up(e) { if (!drag || e.pointerId !== drag.id)
            return; if (drag.touch && !drag.mv && e.type === 'pointerup')
            set(fromX(e.clientX)); drag = null; tr.classList.remove('drag'); }
        listen(tr, 'pointerup', up);
        listen(tr, 'pointercancel', up);
        listen(tr, 'keydown', function (e) {
            var st = (c.step || 1) * (e.shiftKey ? 10 : 1), k = e.key;
            if (k === 'ArrowRight' || k === 'ArrowUp') {
                set(me.v + st);
                e.preventDefault();
            }
            else if (k === 'ArrowLeft' || k === 'ArrowDown') {
                set(me.v - st);
                e.preventDefault();
            }
            else if (k === 'Home') {
                set(me.hmin != null ? me.hmin : me.min);
                e.preventDefault();
            }
            else if (k === 'End') {
                set(me.hmax != null ? me.hmax : me.max);
                e.preventDefault();
            }
        });
        me.update = function (o) {
            for (var k in o)
                me[k] = o[k];
            val.textContent = o.txt;
            val.classList.toggle('neg', !!o.neg);
            pc.innerHTML = o.ptxt || '';
            tr.setAttribute('aria-valuemin', Math.round(me.hmin != null ? me.hmin : me.min));
            tr.setAttribute('aria-valuemax', Math.round(me.hmax != null ? me.hmax : me.max));
            tr.setAttribute('aria-valuenow', Math.round(me.v));
            tr.setAttribute('aria-valuetext', o.txt);
            if (c.zero) {
                el.querySelector('.s0').textContent = o.l0;
                el.querySelector('.s1').textContent = o.l1;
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
        QS.g26.update({ v: G[26], min: 0, max: mx, hmin: MINW[26], hmax: mx, txt: ft(G[26]), ptxt: 'a minimálbér <b>' + pc1(G[26] / MINW[26] * 100) + '</b>-a' });
        QS.n26.update({ v: Math.round(a.net), min: 0, max: mx, hmin: nmin[26], hmax: nmax[26], txt: ft(a.net), ptxt: 'a bruttó <b>' + pc1(a.net / G[26] * 100) + '</b>-a' });
        QS.g27.update({ v: G[27], min: 0, max: mx, hmin: MINW[27], hmax: mx, txt: ft(G[27]), ptxt: '<b>' + pct(pG) + '</b> 2026-hoz képest · a minimálbér <b>' + pc1(G[27] / MINW[27] * 100) + '</b>-a' });
        QS.n27.update({ v: Math.round(b.net), min: 0, max: mx, hmin: nmin[27], hmax: nmax[27], txt: ft(b.net), ptxt: '<b>' + pct(pN) + '</b> 2026-hoz képest · a bruttó <b>' + pc1(b.net / G[27] * 100) + '</b>-a' });
        var fLo = nmin[27] - a.net, fHi = nmax[27] - a.net, vLo = -100000, vHi = 300000;
        QS.dF.update({ v: Math.round(dN), min: vLo, max: vHi, hmin: Math.max(vLo, fLo), hmax: Math.min(vHi, fHi), txt: sg(dN) + ' · ' + pct(pN), neg: dN < 0, ptxt: (b.cr > 0.5 && !o[27].mom && !o[27].u25 ? 'ebből adójóváírás: <b>' + ft(b.cr) + '</b> · ' : '') + 'évente <b>' + sg(dN * 12) + '</b>', l0: sg(vLo), l1: sg(vHi) });
        var k = $('qkK');
        if (k && document.activeElement !== k)
            k.value = S[26].kids;
        var mk = qkMom();
        document.querySelectorAll('#qkC button').forEach(function (x) { var on = x.dataset.k === mk; x.classList.toggle('on', on); x.setAttribute('aria-checked', on); });
    }
    function qkSecs() {
        var sec = 'top';
        Array.prototype.forEach.call($('app').children, function (c) {
            if (c.tagName === 'H2' && c.id)
                sec = c.id;
            var id = c.id, cl = c.classList;
            c.dataset.sec = id === 'quick' ? 'quick' : id === 'secMore' ? 'more' : id === 'secShare' ? 'share' : (id === 'modeBar' || cl.contains('hrow') || cl.contains('leadrow')) ? 'head' : (id === 'discl' || id === 'totop' || (c.tagName === 'P' && c.textContent.indexOf('©') >= 0)) ? 'foot' : sec;
        });
    }
    function setMode(m, save) {
        var sm = m === 's';
        host.classList.toggle('simple', sm);
        document.querySelectorAll('#modeBar button').forEach(function (b) { var on = b.dataset.m === m; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); });
        var sh = $('secShare'), ref = sm ? $('secMore') : $('secPdf');
        if (sh && ref && ref.parentNode) {
            if (sm)
                ref.parentNode.insertBefore(sh, ref);
            else
                ref.parentNode.insertBefore(sh, ref.nextSibling);
        }
        var ak = $('aktual'), h = sm ? $('qkAkt') : document.querySelector('.hrow');
        if (ak && h)
            h.appendChild(ak);
        if (save)
            lsSet('nb27_mode', m);
        try {
            engEv('mod:' + m);
        }
        catch (e) { }
        trackTimeout(function () { try {
            for (var k in QS)
                QS[k].place();
            window.dispatchEvent(new Event('resize'));
            if (!sm)
                drawMap();
            shDraw();
        }
        catch (e) { } }, 60);
    }
    var MORE = [['secKedv', 'Minden kedvezmény', 'anyák, 25 év alattiak, első házasok, személyi és családi kedvezmény – évenként külön', '<path d="M20 12v8H4v-8M2 7h20v5H2zM12 20V7M12 7H8a2.5 2.5 0 1 1 0-5c3 0 4 5 4 5zM12 7h4a2.5 2.5 0 1 0 0-5c-3 0-4 5-4 5z"/>'],
        ['secMap', 'Átlagkereset-térkép', 'megye, járás, település – a saját foglalkozásodra szűrve is', '<path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2zM9 4v14M15 6v14"/>'],
        ['occ', 'Foglalkozásom', 'mennyit keresnek a szakmádban országosan és a térségedben', '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>'],
        ['secHaz', 'Házaspár, élettársak', 'közös nettó és a családi kedvezmény legjobb megosztása', '<circle cx="8" cy="8" r="3"/><circle cx="16" cy="8" r="3"/><path d="M2 20c0-3.3 2.7-6 6-6 1.6 0 3 .6 4 1.6A5.9 5.9 0 0 1 16 14c3.3 0 6 2.7 6 6"/>'],
        ['secOth', 'Egyéb jövedelmek', 'órabér, pótlékok, alkalmi munka (EFO), bérbeadás, gyed, csed, borravaló', '<circle cx="12" cy="12" r="9"/><path d="M12 7v10M8 12h8"/>'],
        ['secPdf', 'PDF-összesítő', 'A4-es számítás a saját adataiddal, lépésenként', '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8zM14 3v5h5M9 13h6M9 17h6"/>'],
        ['secSteps', 'Számítás lépésről lépésre', 'szja, járulék, adójóváírás és a munkáltató teljes költsége', '<path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/>'],
        ['secYear', 'Éves elszámolás', 'bevallási minta, év végi adójóváírás, meglepetések', '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>']];
    function goFull(id) { setMode('f', true); try {
        engEv('tovabb:' + id);
    }
    catch (e) { } trackTimeout(function () { var t = id === 'occ' ? document.querySelector('.topcard') : $(id); if (!t)
        return; t.scrollIntoView({ behavior: 'smooth', block: id === 'occ' ? 'center' : 'start' }); if (id === 'occ') {
        var i = $('occIn');
        if (i)
            trackTimeout(function () { try {
                i.focus({ preventScroll: true });
            }
            catch (e) { } }, 600);
    } }, 120); }
    function qkInit() {
        var q = $('quick');
        if (!q)
            return;
        qkSecs();
        var kh = '';
        for (var i = 0; i <= 8; i++)
            kh += '<option value="' + i + '">' + (i ? i + ' gyermek' : 'nincs gyermek') + '</option>';
        $('qkK').innerHTML = kh;
        function g26(fn) { return function (v) { if (!QK.t27 && (follow || (G[26] === 322800 && G[27] === 347000)))
            follow = true; fn(v); upd(); }; }
        function g27(fn) { return function (v) { QK.t27 = true; fn(v); upd(); }; }
        QS.g26 = QSl('q_g26', { label: 'Bruttó', aria: '2026. havi bruttó bér', step: 1000, go: 'secBer', input: g26(function (v) { setG(26, v); }) });
        QS.n26 = QSl('q_n26', { label: 'Nettó', aria: '2026. havi nettó bér', step: 1000, go: 'secNet', input: g26(function (v) { setNet(26, v); }) });
        QS.g27 = QSl('q_g27', { label: 'Bruttó', aria: '2027. havi bruttó bér', step: 1000, go: 'secBer', input: g27(function (v) { setG(27, v); }) });
        QS.n27 = QSl('q_n27', { label: 'Nettó', aria: '2027. havi nettó bér', step: 1000, go: 'secNet', input: g27(function (v) { setNet(27, v); }) });
        QS.dF = QSl('q_dF', { label: 'Nettó változás 2026 → 2027, havonta', aria: 'Nettó változás havonta', step: 500, zero: true, go: 'secRes', input: g27(function (v) { setNet(27, curNet(26).net + v); }) });
        listen(q, 'click', function (e) { var b = e.target.closest('.qval'); if (b)
            goFull(b.dataset.go); });
        listen(window, 'resize', function () { for (var k in QS)
            QS[k].place(); });
        listen($('modeBar'), 'click', function (e) { var b = e.target.closest('button'); if (!b)
            return; setMode(b.dataset.m, true); window.scrollTo({ top: 0, behavior: 'smooth' }); });
        var cr0 = document.querySelector('.leadrow .cred'), cr1 = $('qkCred');
        if (cr0 && cr1)
            cr1.textContent = cr0.textContent;
        $('qkFull').onclick = function () { goFull('secKedv'); };
        $('qkReset').onclick = function () { QK.t27 = false; $('reset').click(); };
        $('mrGrid').innerHTML = MORE.map(function (x) { return '<button type="button" data-go="' + x[0] + '"><span class="ic"><svg viewBox="0 0 24 24" aria-hidden="true">' + x[3] + '</svg></span><span><b>' + x[1] + '</b><small>' + x[2] + '</small></span></button>'; }).join('');
        listen($('mrGrid'), 'click', function (e) { var b = e.target.closest('button'); if (b)
            goFull(b.dataset.go); });
        listen($('qkK'), 'change', function () { var v = +this.value; setKey(26, 'kids', v); if (!touched.kids)
            S[27].kidsDis = Math.min(S[27].kidsDis, v); S[26].kidsDis = Math.min(S[26].kidsDis, v); refreshBoxes(); render(); stat(); });
        listen($('qkC'), 'click', function (e) { var b = e.target.closest('button'); if (!b)
            return; var k = b.dataset.k; ['m3', 'm2', 'm30', 'u25', 'nyug'].forEach(function (z) { setKey(26, z, z === k); }); refreshBoxes(); render(); stat(); });
    }
    function othDef() { var o = { rent: 0, gyed: 0, W: { on: false, mode: 'm', ob: 0, hrs: 174, ej: 0, mu: 0, va: 0, un: 0, t50: 0, t100: 0, g0: null } }; XK.forEach(function (k) { o[k] = XDEF[k] || 0; }); return o; }
    function xObj() { var X = { rent: OTH.rent, gyed: OTH.gyed }; XK.forEach(function (k) { X[k] = OTH[k]; }); return X; }
    function xAny() { return OTH.rent || OTH.gyed || XK.some(function (k) { return k !== 'akr' && k !== 'eur' && k !== 'efsk' && OTH[k] > 0; }); }
    function num(v) { v = String(v == null ? '' : v).replace(/[\s ]/g, '').replace(/ft/i, '').replace(',', '.'); var x = parseFloat(v); return isFinite(x) && x > 0 ? x : 0; }
    function wageCalc() {
        var W = OTH.W, g0 = W.g0 || [G[26], G[27]], r = {};
        [26, 27].forEach(function (y) {
            var i = y === 26 ? 0 : 1, h, reg;
            if (W.mode === 'h') {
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
    function wDetach() { wOff(false); toast('A fenti bruttót kézzel módosítottad, ezért az órabéres/pótlékos számítás kikapcsolt. Ha újra bekapcsolod, az új bruttó lesz a kiindulási alap.', null, null, 5000); }
    function xFmt(k, v) { if (!v)
        return ''; if (k === 'akr' || k === 'eur' || k === 'hrs' || WK.indexOf(k) >= 0)
        return String(v).replace('.', DECIMAL_SEP); return grp(v); }
    function xSync(all) {
        var W = OTH.W, ae = document.activeElement;
        document.querySelectorAll('#secOth input[data-x]').forEach(function (e) { if (all || e !== ae)
            e.value = xFmt(e.dataset.x, OTH[e.dataset.x]); });
        document.querySelectorAll('#secOth input[data-w]').forEach(function (e) { if (all || e !== ae)
            e.value = xFmt(e.dataset.w, W[e.dataset.w]); });
        var ob = $('wOb'), hr = $('wHrs');
        if (ob && (all || ob !== ae))
            ob.value = xFmt('ob', W.ob);
        if (hr && (all || hr !== ae))
            hr.value = xFmt('hrs', W.hrs);
        var sk = $('efsk');
        if (sk)
            sk.checked = !!OTH.efsk;
        efoBand();
        var on = $('wOn');
        if (on)
            on.checked = !!W.on;
        var bd = $('wBody');
        if (bd)
            bd.hidden = !W.on;
        document.querySelectorAll('#wBox .wseg button').forEach(function (b) { var o = b.dataset.m === W.mode; b.classList.toggle('on', o); b.setAttribute('aria-pressed', o); });
        if ($('wObL'))
            $('wObL').hidden = W.mode !== 'h';
        if ($('wHrsL'))
            $('wHrsL').hidden = W.mode !== 'h';
    }
    function xChanged() { applyW(); render(); stat(); shareVis(); }
    function xInit() {
        var W = OTH.W;
        var sk = $('efsk');
        if (sk)
            listen(sk, 'change', function () { OTH.efsk = sk.checked ? 1 : 0; efoBand(); xChanged(); });
        document.querySelectorAll('#secOth input[data-x]').forEach(function (e) {
            listen(e, 'input', function () { var k = e.dataset.x, v = num(e.value); if (k === 'nd' || k === 'kd' || k === 'akm' || /^ef[mtas]$/.test(k))
                v = Math.round(v); if (k === 'nd' || k === 'kd' || /^ef[mtas]$/.test(k))
                v = Math.min(31, v); if (k === 'akr' && e.value.trim() === '')
                v = XDEF.akr; if (k === 'eur' && !v)
                v = XDEF.eur; OTH[k] = Math.min(v, 1e8); xChanged(); });
            listen(e, 'blur', function () { e.value = xFmt(e.dataset.x, OTH[e.dataset.x]); });
        });
        document.querySelectorAll('#secOth input[data-w]').forEach(function (e) {
            listen(e, 'input', function () { OTH.W[e.dataset.w] = Math.min(num(e.value), 400); xChanged(); });
            listen(e, 'blur', function () { e.value = xFmt(e.dataset.w, OTH.W[e.dataset.w]); });
        });
        listen($('wOb'), 'input', function () { OTH.W.ob = Math.min(num($('wOb').value), 100000); xChanged(); });
        listen($('wOb'), 'blur', function () { $('wOb').value = xFmt('ob', OTH.W.ob); });
        listen($('wHrs'), 'input', function () { var v = num($('wHrs').value); OTH.W.hrs = v ? Math.min(v, 400) : 174; xChanged(); });
        listen($('wHrs'), 'blur', function () { $('wHrs').value = xFmt('hrs', OTH.W.hrs); });
        listen($('wOn'), 'change', function () { var W = OTH.W; if ($('wOn').checked) {
            W.on = true;
            W.g0 = [G[26], G[27]];
            if (!W.ob)
                W.ob = Math.round(G[26] / 174);
            xSync(true);
            xChanged();
            toast('A fenti bruttót mostantól az órabér és a pótlékos órák adják. Az eredeti bruttót (' + ft(W.g0[0]) + ' / ' + ft(W.g0[1]) + ') megőriztük.', null, null, 4500);
        }
        else {
            wOff(true);
            render();
            stat();
            shareVis();
        } });
        document.querySelectorAll('#wBox .wseg button').forEach(function (b) { listen(b, 'click', function () { var W = OTH.W; W.mode = b.dataset.m; if (W.mode === 'h' && !W.ob)
            W.ob = Math.round((W.g0 ? W.g0[0] : G[26]) / 174); xSync(true); xChanged(); }); });
        xSync(true);
    }
    function wView() {
        var W = OTH.W, n = $('wNote'), r = $('wRes');
        if (!W.on) {
            if (n)
                n.hidden = true;
            if (r)
                r.innerHTML = '';
            return;
        }
        var x = wageCalc();
        if (n) {
            n.hidden = false;
            n.innerHTML = 'A bruttót az <a href="#secOth">Egyéb jövedelmeim</a> részben megadott ' + (W.mode === 'h' ? 'órabér' : 'havibér') + ' és pótlékos órák adják: <b>' + ft(G[26]) + '</b> / <b>' + ft(G[27]) + '</b>. Eredeti bruttó: ' + ft(W.g0[0]) + ' / ' + ft(W.g0[1]) + '. <button type="button" class="pill" id="wOffBtn">vissza az eredetihez</button>';
            $('wOffBtn').onclick = function () { wOff(true); render(); stat(); shareVis(); };
        }
        function rw(l, a, b) { return '<tr><td class="tet">' + l + '</td><td>' + grp(a) + '</td><td>' + grp(b) + '</td></tr>'; }
        var h = '<div class="scroll"><table class="t"><tr><th style="text-align:left">Bér (havonta)</th><th>2026</th><th>2027</th></tr>' +
            rw(W.mode === 'h' ? 'Órabér (pótlékalap), Ft/óra' : 'Pótlékalap: havi alapbér / 174, Ft/óra', x[26].h, x[27].h) +
            rw(W.mode === 'h' ? 'Rendes munkaidő: ' + String(W.hrs).replace('.', DECIMAL_SEP) + ' óra × órabér' : 'Havi alapbér (az eredeti bruttó)', x[26].reg, x[27].reg) +
            rw('Pótlékok (éjszakai, műszak, vasárnapi, munkaszüneti nap)', x[26].pot, x[27].pot) + rw('Rendkívüli munkaidő (alapbér + pótlék)', x[26].tul, x[27].tul) +
            rw('<b>Havi bruttó bér</b>', x[26].tot, x[27].tot) + '</table></div>';
        var m = [];
        if (W.mode === 'h')
            m.push(Math.round(x[27].h) === Math.round(x[26].h) ? '2027-ben az órabér változatlan, mert a két eredeti bruttó azonos (a 2027-es bruttó csúszkával emelheted).' : '2027-ben az órabért a két eredeti bruttó arányában emeltük (' + grp(x[27].h) + ' Ft/óra).');
        if (x.ejIgn)
            m.push('Műszakpótlék mellett éjszakai pótlék nem jár (Mt. 142. §), ezért az éjszakai órákat nem számoltuk.');
        if (x[26].low || x[27].low)
            m.push('<b>Figyelem:</b> a számított bér a minimálbér alatt van; a kalkulátor teljes munkaidőt feltételez, ezért a minimálbérrel számol (részmunkaidő: lásd fent).');
        m.push('Csak a Munka Törvénykönyve alapértékei (Mt. 139–143. §). Vasárnapi pótlék csak bizonyos munkaköröknél jár (Mt. 140. § (1)); kollektív szerződés ennél többet adhat. A pótlékok bérnek számítanak, ezért 2027-ben az adójóváírást is csökkenthetik.');
        r.innerHTML = h + '<div class="othmsg">' + m.map(function (z) { return '<p>' + z + '</p>'; }).join('') + '</div>';
    }
    function other(o) {
        wView();
        efoBand();
        SL.rent.update({ v: OTH.rent, min: 0, max: 1000000, txt: ft(OTH.rent), l0: '0', l1: '1 000 000' });
        SL.gyed.update({ v: OTH.gyed, min: 0, max: 500000, txt: ft(OTH.gyed), marks: [[GYMAX[26], 'gyed felső határa 2026: ' + grp(GYMAX[26])], [GYMAX[27], '2027: ' + grp(GYMAX[27]) + ' (tervezett)']], l0: '0', l1: '500 000' });
        var e = $('othRes');
        if (!xAny()) {
            e.innerHTML = '<p class="small" style="margin:0">Ha más jövedelmed vagy költségtérítésed is van, add meg fent: itt látod a <b>teljes havi nettódat</b>, és azt, hogyan oszlanak meg a kedvezményeid. Az adójóváírás csak a bérre jár (Szja tv. 33. § (3), 2027.01.01-től hatályos); a borravaló, a költségtérítések adómentes része, a csed és a gyed nem befolyásolja.</p>';
            return;
        }
        var X = xObj(), A = calcX(o[26], G[26], 2026, X), B = calcX(o[27], G[27], 2027, X), d = B.net - A.net, a0 = calc(o[26], G[26], 2026), b0 = calc(o[27], G[27], 2027);
        function r(l, x, y, n) { var dd = y - x; return '<tr><td class="tet">' + l + (n ? '<br><span class="n">' + n + '</span>' : '') + '</td><td>' + grp(x) + '</td><td>' + grp(y) + '</td><td class="' + (dd > 0 ? 'up' : dd < 0 ? 'dn' : '') + '">' + sg(dd).replace(/[\s\u00a0]Ft/, '') + '</td></tr>'; }
        var h = '<div class="othtop"><div class="es"><small>Teljes havi nettód 2026</small><b>' + ft(A.net) + '</b></div><div class="es"><small>Teljes havi nettód 2027</small><b>' + ft(B.net) + '</b></div><div class="es ' + (d >= 0 ? 'up' : 'dn') + '"><small>Változás</small><b>' + sg(d) + '</b><span>' + pct(A.net ? d / A.net * 100 : 0) + (OTH.jut ? '' : ' · évente ' + sg(d * 12)) + '</span></div></div>';
        h += '<div class="scroll"><table class="t"><tr><th style="text-align:left">Tétel (havonta' + (OTH.jut ? ', a jutalom hónapjában' : '') + ')</th><th>2026</th><th>2027</th><th>Változás</th></tr>';
        h += r('Nettó bér (a fenti számítás)', a0.net, b0.net);
        if (A.tax || B.tax) {
            var tl = [OTH.jut ? 'jutalom' : '', A.uzmTax ? 'üzemanyag-megtakarítás 100 000 Ft feletti része' : '', A.autoTax ? '30 Ft/km feletti km-térítés' : ''].filter(Boolean).join(', ');
            h += r('További bér (bruttó): ' + tl, A.tax, B.tax, 'bérnek számít: szja 15%, tb 18,5%') + r('További bér: nettó hatás', A.taxNet, B.taxNet, B.crB - B.cr > 0.5 ? '2027-ben az adójóváírás ' + ft(B.crB - B.cr) + '-tal kisebb; ennek nettóhatása már benne van' + (Math.abs(A.taxNet - B.taxNet) < 0.5 ? ' (most nem látszik, mert az szja-t más kedvezmény is nullára viszi)' : '') : '');
        }
        if (OTH.rent)
            h += r('Bérbeadás: bevétel', OTH.rent, OTH.rent) + r('Bérbeadás: adóköteles jövedelem (90%)', A.rI, B.rI, '10% költséghányad, Szja tv. 17. § (2) b); szocho és járulék nincs') + r('Bérbeadás: 15% szja', A.TR, B.TR);
        if (OTH.gyed)
            h += r('Gyed', OTH.gyed, OTH.gyed, '2026: szja-mentes (2025. évi XVI. tv. 1. §, 2026.12.31-ig hatályos); 2027: szja-mentes (Szja tv. 1. sz. melléklet 1.8., 2027.01.01-től hatályos)') + r('Gyed: 10% nyugdíjjárulék', 0.1 * OTH.gyed, 0.1 * OTH.gyed, 'Tbj. 37. § (1)') + r('− Családi járulékkedvezmény a gyed járulékából', A.relG, B.relG);
        if (OTH.csed)
            h += r('Csed', OTH.csed, OTH.csed, 'adó- és járulékmentes: 2026: 2025. évi XVI. tv. (2026.12.31-ig hatályos); 2027: Szja tv. 1. sz. melléklet 1.8. (2027.01.01-től hatályos)');
        if (OTH.borr)
            h += r('Borravaló (vendégtől)', OTH.borr, OTH.borr, 'adó- és járulékmentes, Szja tv. 1. sz. melléklet 4.21.');
        if (OTH.fsz)
            h += r('Felszolgálási díj', OTH.fsz, OTH.fsz, 'szja- és szochomentes (Szja tv. 1. sz. melléklet 4.21.)') + r('Felszolgálási díj: 18,5% tb-járulék', A.fszJ - A.fszRel, B.fszJ - B.fszRel, 'Tbj. 27. § (1) a); családi járulékkedvezmény nem csökkenti (Tbj. 34. § (6))');
        if (OTH.uzm)
            h += r('Üzemanyag-megtakarítás – adómentes rész', A.uzmEx, B.uzmEx, 'legfeljebb havi 100 000 Ft, Szja tv. 27. § (1) b)');
        if (OTH.berl)
            h += r('Munkába járás: bérlet, jegy', OTH.berl, OTH.berl, 'adómentes a bérlet, jegy áráig, Szja tv. 25. § (2) a)');
        if (OTH.akm)
            h += r('Munkába járás saját autóval – adómentes rész', A.autoEx, B.autoEx, grp(OTH.akm) + ' km × legfeljebb 30 Ft/km, Szja tv. 25. § (2) b)');
        if (OTH.nd)
            h += r('Belföldi napidíj-átalány (' + OTH.nd + ' nap × 9 000 Ft)', A.ndEx, B.ndEx, 'igazolás nélkül elszámolható, 437/2015. Korm. r. 5. §; Szja tv. 3. sz. melléklet II. 3.');
        if (OTH.kd)
            h += r('Nemzetközi napidíj (' + OTH.kd + ' nap × 85 EUR × ' + String(OTH.eur).replace('.', DECIMAL_SEP) + ' Ft)', A.kdEx, B.kdEx, 'igazolás nélkül elszámolható, 285/2011. Korm. r. 1. §; Szja tv. 3. sz. melléklet II. 7. a)');
        if (A.ef.inc || B.ef.inc) {
            A.ef.rows.forEach(function (q, i) { var q2 = B.ef.rows[i]; h += r('EFO – ' + q.n + ' (' + q.d + ' nap × ' + grp(q.w) + ' Ft)', q.inc, q2.inc, q.k === 's' ? 'teljesen mentes (Efo. tv. 9. § (4))' : 'adómentes a keretösszegig (Efo. tv. 9. § (2))'); });
            if (A.ef.taxable || B.ef.taxable)
                h += r('EFO: keret feletti rész – 15% szja az éves bevallásban', A.ef.szja, B.ef.szja, 'keret: 2026: ' + ft(A.ef.keret) + ', 2027: ' + ft(B.ef.keret) + '; adóköteles: ' + ft(A.ef.taxable) + ' / ' + ft(B.ef.taxable) + ' (Efo. tv. 9. § (3))');
        }
        h += r('Családi kedvezményből érvényesült összesen (szja + járulék)', A.fam + A.relW + A.relG + A.fszRel, B.fam + B.relW + B.relG + B.fszRel, A.lost || B.lost ? 'elveszett rész: 2026: ' + ft(A.lost) + ', 2027: ' + ft(B.lost) : '');
        h += r('<b>TELJES HAVI NETTÓ</b>', A.net, B.net) + '</table></div>';
        var msg = [];
        if (OTH.rent && (A.fam + A.pers + A.first) > (a0.fam + a0.pers + a0.first) + 1)
            msg.push('<b>Figyelem:</b> 2026-ban a családi (személyi, első házas) kedvezményből <b>' + ft((A.fam + A.pers + A.first) - (a0.fam + a0.pers + a0.first)) + '</b> a bérbeadás adóját is csökkenti. 2027-től ez nem lehetséges: a kedvezmények csak a munkával szerzett jövedelem adóját csökkentik (Szja tv. 36. § (1), 38–43/A. §, 2027.01.01-től hatályos).');
        if (OTH.jut && o[27].claim !== false && !o[27].nonwage) {
            var gm = G[27] + B.tax - OTH.jut, arr = [], arr0 = [];
            for (var i = 0; i < 12; i++) {
                arr0.push(gm);
                arr.push(i === 11 ? gm + OTH.jut : gm);
            }
            var y0 = annual(o[27], arr0, 2027), y1 = annual(o[27], arr, 2027), mL = calc(o[27], gm, 2027).cr - B.cr, yL = y0.cr - y1.cr;
            msg.push('<b>Jutalom és adójóváírás (2027):</b> a jutalom bér, ezért a kifizetés hónapjában a havi adójóváírás ' + (mL > 0.5 ? '<b>' + ft(mL) + '-tal kisebb</b>' : 'nem változik') + ' (Szja tv. 49. § (2), 2027.01.01-től hatályos). Az éves elszámolásban az éves bért a jogosultsági hónapok × minimálbér értékéhez mérik (Szja tv. 33. § (4), 2027.01.01-től hatályos): egy hónapnyi jutalommal az éves adójóváírás ' + (yL > 0.5 ? '<b>' + ft(yL) + '-tal kisebb</b>' : 'nem csökken') + '. A táblázat a jutalom hónapját mutatja; az éves változás ezért nem a havi különbség 12-szerese.');
        }
        if (OTH.uzm > 100000)
            msg.push('Az üzemanyag-megtakarítás havi 100 000 Ft feletti része bérnek számít (Szja tv. 25. § (1), 27. § (1) b)). Az adómentesség feltétele a menetlevéllel igazolt futásteljesítmény és a fogyasztási norma szerinti megtakarítás (Szja tv. 27. § (2)).');
        if (OTH.akm && OTH.akr > 30)
            msg.push('A saját autós munkába járásnál a 30 Ft/km feletti térítés bérnek számít (Szja tv. 25. § (3)).');
        if (OTH.nd || OTH.kd)
            msg.push('A napidíj-átalány gépkocsivezetőként, illetve árukísérőként, engedélyhez kötött közúti fuvarozásban (belföldön 6 órát meghaladó kiküldetésnél) jár, ha a munkáltató más költségtérítést nem ad a kiküldetésre. Ekkor igazolás nélkül elszámolható költség, tehát nem jövedelem.');
        if (OTH.fsz)
            msg.push('A felszolgálási díj adómentes, de járulékalap: a kifizető 18,5% tb-járulékot von le (Tbj. 27. § (1) a)). Ezt a családi járulékkedvezmény nem csökkenti, mert adómentes járulékalap után fizetik (Tbj. 34. § (6)).');
        if (OTH.gyed || OTH.csed)
            msg.push('A csed és a gyed nem „bér” (2027-től adómentes, ezért nem „adóköteles tb-ellátás”, Szja tv. 3. § 21. b)), így <b>az adójóváírást nem befolyásolja</b>, és jogosultsági hónapot sem keletkeztet (Szja tv. 33. § (3), 2027.01.01-től hatályos).' + (OTH.gyed ? ' A gyedből levont 10% nyugdíjjárulékot a fel nem használt családi kedvezmény csökkentheti (2026: 2025. évi XVI. tv. 1. § (4); 2027: Szja tv. 48. § (3e), 2027.01.01-től hatályos).' : ''));
        if (B.ef.inc) {
            var W2 = B.ef.warn, bb = B.ef.B, ww = [];
            if (W2.some(function (x) { return /_min$/.test(x); }))
                ww.push('<b>Figyelem:</b> a megadott napibér a legkisebb EFO-bér alatt van (' + grp(bb.minD) + ' Ft/nap 2027-ben; Efo. tv. 4. § (1a)) – így nem foglalkoztatható.');
            if (W2.indexOf('a_15') >= 0)
                ww.push('<b>Figyelem:</b> alkalmi munka egy munkáltatónál havonta legfeljebb 15 napig, és legfeljebb 5 egymást követő napig létesíthető (Efo. tv. 2. § 3.).');
            if (W2.indexOf('s_cap') >= 0)
                ww.push('<b>Figyelem:</b> a filmipari statiszta napi nettója legfeljebb ' + grp(bb.sCap) + ' Ft lehet 2027-ben (a minimálbér 12%-a, Efo. tv. 4. § (2)).');
            var dd = (OTH.efm || 0) + (OTH.eft || 0) + (OTH.efa || 0) + (OTH.efs || 0);
            if (dd * 12 > 120)
                ww.push('Évente összesen legfeljebb 120 nap EFO létesíthető (mezőgazdasági idénymunkára további 90 nap) – a havi ' + dd + ' nap 12 hónapra ' + dd * 12 + ' nap lenne (Efo. tv. 1. § (4)–(4a)).');
            ww.push('<b>Munkáltatói oldal (2027):</b> napi közteher összesen ' + ft(B.ef.kozt) + ' havonta (Efo. tv. 8. § (2)); ' + (B.ef.nemEl > 0 ? 'a napi bérből a ' + grp(bb.tao) + ' Ft feletti rész (' + ft(B.ef.nemEl) + '/hó) nem a vállalkozás érdekében felmerült költség (Tao tv. 3. sz. melléklet A) 14.; kivánál adóalap-növelő).' : 'a bér teljes egészében költségként elismert (a napi ' + grp(bb.tao) + ' Ft-os határ alatt, Tao tv. 3. sz. melléklet A) 14.).'));
            ww.push('Az EFO-bér nem a 33. § szerinti „bér”, ezért az adójóváírást nem befolyásolja; járulékot nem vonnak, a munkavállaló nyugellátásra, baleseti egészségügyi szolgáltatásra és álláskeresési ellátásra szerez jogosultságot (Efo. tv. 10. § (1)).');
            msg = msg.concat(ww);
        }
        if (OTH.gyed > GYMAX[26])
            msg.push('A gyed havi összege a 2026-os felső határ (' + ft(GYMAX[26]) + ') fölött van – ellenőrizd az összeget.');
        e.innerHTML = h + (msg.length ? '<div class="othmsg">' + msg.map(function (x) { return '<p>' + x + '</p>'; }).join('') + '</div>' : '');
    }
    function partView() {
        var e = $('partc');
        if (!e)
            return;
        var o0 = { kids: 0, kidsDis: 0, claim: true }, rows = '';
        [2, 4, 6, 8].forEach(function (h) {
            var g6 = Math.round(P.y26.mw * h / 8), g7 = Math.round(P.y27.mw * h / 8), a = calc(o0, g6, 2026), b = calc(o0, g7, 2027), d = b.net - a.net;
            rows += '<tr><td class="tet"><b>napi ' + h + ' óra</b>' + (h === 8 ? ' (teljes munkaidő)' : '') + '</td><td>' + grp(g6) + '</td><td>' + grp(a.net) + '</td><td>' + grp(g7) + '</td><td>' + grp(b.cr) + '</td><td>' + grp(b.net) + '</td><td class="' + (d > 0 ? 'up' : 'dn') + '">' + sg(d).replace(/ Ft/, '') + ' (' + pct(d / a.net * 100) + ')</td></tr>';
        });
        e.innerHTML = '<p>Részmunkaidőben a minimálbért és a garantált bérminimumot a munkaidővel <b>arányosan</b> kell figyelembe venni (2026: 426/2025. (XII. 23.) Korm. rendelet 2. § (5) a); a 2027-es rendelet még nem jelent meg). Az adójóváírás viszont a <b>teljes havi minimálbérhez</b> mér: az Szja tv. szerint a minimálbér „az év első napján érvényes kötelező legkisebb munkabér havi összege” (3. § 77. pont), és a törvény részmunkaidőre nem ír elő arányosítást; ezért a minimálbérig a bér 6%-a jár, akkor is, ha a munkaidő rövidebb (Szja tv. 33. § (4), 49. § (2), 2027.01.01-től hatályos). A részmunkaidős, minimálbéres munkavállaló így a bérének 6%-át kapja vissza, ugyanúgy, mint a teljes munkaidős.</p>' +
            '<div class="scroll"><table class="t"><tr><th style="text-align:left">Arányos minimálbér, kedvezmény nélkül</th><th>2026 bruttó</th><th>2026 nettó</th><th>2027 bruttó</th><th>adójóváírás 2027</th><th>2027 nettó</th><th>változás</th></tr>' + rows + '</table></div>' +
            '<p class="small">Feltételezés: egy munkáltató, havi bér, napi 8 órás teljes munkaidő, nincs más kedvezmény, 2027-ben 347 000 Ft-os (tervezett) minimálbér. Két részmunkaidős állásnál a két bér egy jogosultsági hónapban összeadódik; havonta mindkét munkáltató levonhatja az adójóváírást, de az éves elszámolásban együtt számít (lásd fent: „Két munkáltató egyszerre”). Ha a részmunkaidős bér a minimálbér fölött van, az adójóváírás fokozatosan csökken, és a minimálbér kétszeresénél elfogy. A járulékalap a tényleges bér (a munkavállalói 18,5% tb-járulékra nincs minimum).</p>';
    }
    function othExamples() {
        var e = $('othx');
        if (!e)
            return;
        var ex = [['3 gyermek, 420 000 Ft bér + 150 000 Ft bérbeadás', { kids: 3, kidsDis: 0, claim: true }, 420000, 150000, 0],
            ['2 gyermek, 300 000 Ft bér + 150 000 Ft bérbeadás', { kids: 2, kidsDis: 0, claim: true }, 300000, 150000, 0],
            ['1 gyermek, nincs bér, 400 000 Ft bérbeadás', { kids: 1, kidsDis: 0, claim: true }, 0, 400000, 0],
            ['2 gyermek, gyed 300 000 Ft + napi 4 órás részmunka (arányos minimálbér)', { kids: 2, kidsDis: 0, claim: true }, null, 0, 300000],
            ['Nincs gyermek, gyed 300 000 Ft + napi 4 órás részmunka', { kids: 0, kidsDis: 0, claim: true }, null, 0, 300000]];
        var rows = ex.map(function (x) {
            var g6 = x[2] == null ? Math.round(P.y26.mw / 2) : x[2], g7 = x[2] == null ? Math.round(P.y27.mw / 2) : x[2], A = calcOther(x[1], g6, 2026, x[3], x[4]), B = calcOther(x[1], g7, 2027, x[3], x[4]), d = B.net - A.net;
            return '<tr><td class="tet">' + x[0] + '</td><td>' + grp(A.net) + '</td><td>' + grp(B.net) + '</td><td class="' + (d > 0 ? 'up' : d < 0 ? 'dn' : '') + '">' + sg(d).replace(/ Ft/, '') + ' (' + pct(A.net ? d / A.net * 100 : 0) + ')</td><td class="n" style="text-align:left;white-space:normal">' + (x[3] ? 'fizetendő szja összesen: 2026: ' + ft(A.szja) + ', 2027: ' + ft(B.szja) + ' (a bérbeadás ' + ft(B.TR) + ' adója 2027-ben kedvezménnyel már nem csökkenthető)' : 'gyed: szja-mentes, 10% nyugdíjjárulék; adójóváírás csak a részmunkabérre') + '</td></tr>';
        }).join('');
        e.innerHTML = '<p><b>Egyéb jövedelmek.</b> 2026-ban a családi, a személyi és az első házas kedvezmény az összevont adóalap adóját csökkenti – így a bérbeadásét is. 2027-től minden kedvezmény csak a <b>munkával szerzett jövedelem</b> adóját csökkenti, az adójóváírás után (Szja tv. 3. § 57. pont, 36. § (1), 38–43/A. §, 2027.01.01-től hatályos), a bérbeadás nem ilyen. A gyed mindkét évben szja-mentes (2026: 2025. évi XVI. tv., 2026.12.31-ig hatályos; 2027: Szja tv. 1. sz. melléklet 1.8., 2027.01.01-től hatályos), utána 10% nyugdíjjárulék jár, amelyből a fel nem használt családi kedvezmény levonható. A gyed nem bér, ezért az adójóváírást nem befolyásolja (Szja tv. 33. § (3), 2027.01.01-től hatályos).</p>' +
            '<div class="scroll"><table class="t"><tr><th style="text-align:left">Mintapélda (teljes havi nettó)</th><th>2026</th><th>2027</th><th>változás</th><th style="text-align:left">megjegyzés</th></tr>' + rows + '</table></div><p class="small">Bérbeadás 10% költséghányaddal; 2027-ben 347 000 Ft-os (tervezett) minimálbérrel. A saját számadataidat az alábbi „Egyéb jövedelmeim” résznél állíthatod be.</p>';
    }
    function bridge(a, b, o) {
        var c = calc(o[26], G[27], 2026), rows = [], cr = b.cr > 0;
        var diffOpt = JSON.stringify(o[26]) !== JSON.stringify(Object.assign({}, o[27], { claim: o[26].claim, nonwage: o[26].nonwage }));
        var dif = diffOpt ? ' (2027-re más kedvezményt jelöltél, mint 2026-ra.)' : '';
        var crowd = ' Az adójóváírás előbb csökkenti az adót, és a kedvezmények együtt sem lehetnek többek a teljes szja-nál, ezért ebből most kevesebb érvényesül.';
        var wage = c.net - a.net, dG = G[27] - G[26];
        if (Math.abs(dG) >= 1)
            rows.push([dG > 0 ? 'Béremelés' : 'Bércsökkenés', wage, 'A bruttód ' + sg(dG) + ' (' + pct(G[26] ? dG / G[26] * 100 : 0) + '); ebből az szja és a 18,5% tb-járulék levonása után ennyi marad a nettódban (még a 2026-os szabályokkal számolva).']);
        var x;
        x = b.cr - c.cr;
        if (Math.abs(x) >= 1) {
            var g = G[27], M = P.y27.mw;
            rows.push(['Új adójóváírás', x, (g <= M ? 'A bér 6%-a a minimálbérig (347 000 Ft).' : '347 000 Ft fölött fokozatosan csökken: 6% × (694 000 − ' + grp(g) + ') = ' + ft(x) + '.') + ' Szja tv. 33. § (2027.01.01-től hatályos).']);
        }
        x = b.mom - c.mom;
        if (Math.abs(x) >= 1)
            rows.push(['Anyák kedvezménye', x, x < 0 ? (G[27] > P.momCap ? '2027-től csak a havi 1 millió Ft-ig terjedő bér adójára jár (Szja tv. 42. § (1), 2027.01.01-től hatályos).' : crowd.trim()) + dif : '2027-ben több érvényesül.' + dif]);
        x = b.u25 - c.u25;
        if (Math.abs(x) >= 1)
            rows.push(['25 év alatti fiatalok kedvezménye', x, x < 0 ? crowd.trim() + dif : 'A plafon 2027-ben a magasabb átlagkereset (745 500 Ft) adója.' + dif]);
        x = b.pers - c.pers;
        if (Math.abs(x) >= 1)
            rows.push(['Személyi kedvezmény', x, x < 0 ? crowd.trim() + dif : '2027-ben a 347 000 Ft-os minimálbér 5%-a: 17 400 Ft.' + dif]);
        x = b.first - c.first;
        if (Math.abs(x) >= 1)
            rows.push(['Első házasok kedvezménye', x, (x < 0 ? crowd.trim() : '') + dif]);
        x = b.fam - c.fam;
        var xr = b.tbRel - c.tbRel;
        if (Math.abs(x) >= 1)
            rows.push(['Családi kedvezmény az szja-ból', x, x < 0 ? 'Kevesebb fér el az szja-ban, mert az adójóváírás előbb csökkenti az adót.' + (xr < 1 && b.famRem - b.tbRel >= 1 ? ' A járulékból sem vonható le több, mert ott is elfogyott a keret, ezért ez a rész elvész – az adójóváírás így nálad nem növeli a nettót.' : '') + dif : 'Több fér el az szja-ban.' + dif]);
        x = b.tbRel - c.tbRel;
        if (Math.abs(x) >= 1)
            rows.push(['Családi járulékkedvezmény', x, x > 0 ? 'Az szja-ban el nem férő családi kedvezményt a 18,5% tb-járulékból vonják le, így ez a rész nem vész el.' : 'Kevesebb járulékkedvezmény kell vagy fér el.' + dif]);
        x = -(b.tbFull - c.tbFull);
        if (Math.abs(x) >= 1)
            rows.push(['Tb-járulék', x, 'A nyugdíjas jogállás a két évben eltérően van jelölve.']);
        var sum = b.net - a.net, mx = Math.max(1, Math.abs(sum));
        rows.forEach(function (r) { mx = Math.max(mx, Math.abs(r[1])); });
        bridge.last = { rows: rows, sum: sum, lost: [a.famRem - a.tbRel, b.famRem - b.tbRel] };
        function bar(v) { var w = Math.min(50, Math.abs(v) / mx * 50); return '<div class="bb"><i style="left:' + (v >= 0 ? 50 : 50 - w) + '%;width:' + w + '%;background:' + (v >= 0 ? 'var(--up)' : 'var(--dn)') + '"></i></div>'; }
        function row(cls, t, s, v, txt) { return '<div class="br ' + cls + '"><div class="bl"><b>' + t + '</b>' + (s ? '<small>' + s + '</small>' : '') + '</div>' + (v === null ? '<div></div>' : bar(v)) + '<div class="ba' + (v !== null && cls === '' ? (v > 0 ? ' up' : v < 0 ? ' dn' : '') : '') + '">' + txt + '</div></div>'; }
        var h = row('ends', '2026-os nettó béred', '', null, ft(a.net));
        rows.forEach(function (r) { h += row('', r[0], r[2], r[1], sg(r[1])); });
        if (!rows.length)
            h += row('info', 'Nincs változás', 'Azonos bruttó és azonos kedvezmények mellett a két év nettója megegyezik.', null, '0 Ft');
        if (lateOn()) {
            var LB = LRnow();
            h += row('info', 'Adójóváírás: év végén, a bevallásban', 'Év közben nem vonják le, ezért a havi nettód havonta átlagosan ' + ft(LB.total / 12) + '-tal kisebb; az éves bevallásban egy összegben, ' + ft(LB.total) + ' jár vissza' + (LB.jk ? (Math.abs(LB.jk - LB.total) < 1 ? ' – teljes egészében családi járulékkedvezmény-különbözetként (Tbj. 81. § (2), (4) b))' : ' (ebből ' + ft(LB.jk) + ' családi járulékkedvezmény-különbözet, Tbj. 81. § (2), (4) b))') : '') + '.', null, '+' + grp(LB.total) + ' Ft*');
        }
        else if (!cr && o[27].claim === false)
            h += row('info', 'Adójóváírás: nem igényled', 'A „Jogosult vagyok az adójóváírásra” jelölő ki van kapcsolva (pl. nem „bér” jellegű a jövedelmed), ezért nem számoltunk vele.', null, '—');
        else if (!cr && G[27] >= 2 * P.y27.mw)
            h += row('info', 'Adójóváírás: nálad nem jár', 'A 2027-es bruttód eléri a 694 000 Ft-ot (2 × minimálbér), itt az adójóváírás elfogy.', null, '0 Ft');
        h += row('tot', '2027-es nettó béred', 'Összesen ' + sg(sum) + ' / hó (' + pct(a.net ? sum / a.net * 100 : 0) + '), éves szinten ' + sg(sum * 12) + '.', null, ft(b.net));
        [[26, a], [27, b]].forEach(function (z) { var lost = z[1].famRem - z[1].tbRel; if (lost >= 1)
            h += row('warn', '⚠ Elfogyott a keret (' + (z[0] + 2000) + ')', 'A családi kedvezményből havi ' + ft(lost) + ' sem az szja-ban, sem a tb-járulékban nem fér el, ezért elvész. Ezt a nettó már nem tartalmazza.', null, '−' + grp(lost) + ' Ft'); });
        $('bridge').innerHTML = h;
    }
    var MB = { vis: false };
    function mbar(dN, pN, b) { var e = $('mbar'); if (!e)
        return; e.innerHTML = '<div><small>2027-es nettó</small><b>' + ft(b.net) + '</b></div><div style="text-align:right"><small>változás</small><b class="' + (dN > 0 ? 'up' : dN < 0 ? 'dn' : '') + '">' + sg(dN) + ' (' + pct(pN) + ')</b></div>'; }
    function mbarInit() {
        var e = $('mbar'), chg = $('chgCard'), inView = false;
        function chk() { var mob = window.matchMedia('(max-width:720px)').matches, k = $('secKedv').getBoundingClientRect().top, show = mob && k < 0 && !inView; e.classList.toggle('show', show); host.classList.toggle('hasbar', mob); }
        if ('IntersectionObserver' in window)
            trackIntersectionObserver(function (es) { inView = es[0].isIntersecting; chk(); }).observe(chg);
        listen(window, 'scroll', function () { if (!MB.r) {
            MB.r = 1;
            trackFrame(function () { MB.r = 0; chk(); });
        } }, { passive: true });
        listen(window, 'resize', chk);
        function go() { $('secRes').scrollIntoView({ behavior: 'smooth', block: 'start' }); }
        e.onclick = go;
        e.onkeydown = function (x) { if (x.key === 'Enter' || x.key === ' ') {
            x.preventDefault();
            go();
        } };
        chk();
    }
    function stepInit() {
        var nav = $('stepnav'), lb = document.querySelector('.logobar');
        function lbh() { host.style.setProperty('--lbh', '88px'); }
        lbh();
        listen(window, 'resize', lbh);
        if (lb) {
            var im = lb.querySelector('img');
            if (im && !im.complete)
                listen(im, 'load', lbh);
        }
        var ids = ['secKedv', 'secBer', 'secRes', 'secPdf'], links = nav.querySelectorAll('a');
        listen(nav, 'click', function (e) { var a = e.target.closest('a'); if (!a)
            return; e.preventDefault(); $(a.dataset.s).scrollIntoView({ behavior: 'smooth', block: 'start' }); });
        function chk() {
            var y = (lb ? lb.getBoundingClientRect().bottom : 0) + nav.offsetHeight + 40, cur = 0;
            ids.forEach(function (id, i) { if ($(id).getBoundingClientRect().top <= y + window.innerHeight * .25)
                cur = i; });
            if (window.innerHeight + window.scrollY >= host.scrollHeight - 4 && $('secPdf').getBoundingClientRect().top < window.innerHeight)
                cur = 3;
            links.forEach(function (l, i) { l.classList.toggle('on', i === cur); l.classList.toggle('done', i < cur); if (i === cur)
                l.setAttribute('aria-current', 'step');
            else
                l.removeAttribute('aria-current'); });
        }
        var r = 0;
        listen(window, 'scroll', function () { if (!r) {
            r = 1;
            trackFrame(function () { r = 0; chk(); });
        } }, { passive: true });
        chk();
    }
    var TT = 0, TO = null;
    function toastHide() { var e = $('toast'); clearTimeout(TT); if (e.hidden)
        return; var inT = e.contains(document.activeElement); e.hidden = true; if (inT && TO && host.contains(TO)) {
        try {
            TO.focus({ preventScroll: true });
        }
        catch (x) { }
    } }
    function toast(msg, btn, fn, ms) {
        var e = $('toast');
        clearTimeout(TT);
        if (!e.contains(document.activeElement))
            TO = document.activeElement;
        e.innerHTML = '<span>' + msg + '</span>' + (btn ? '<button type="button">' + btn + '</button>' : '');
        e.hidden = false;
        if (btn)
            e.querySelector('button').onclick = function () { toastHide(); fn(); };
        TT = trackTimeout(function hide() { if (e.contains(document.activeElement)) {
            TT = trackTimeout(hide, 1500);
            return;
        } toastHide(); }, ms || 3000);
    }
    listen(document, 'keydown', function (e) { if (e.key === 'Escape' && !$('toast').hidden)
        toastHide(); });
    function popInit() {
        var pop = $('pop'), cur = null;
        function close() { pop.hidden = true; if (cur)
            cur.setAttribute('aria-expanded', 'false'); cur = null; }
        listen(document, 'click', function (e) {
            var b = e.target.closest && e.target.closest('.inf');
            if (b) {
                e.preventDefault();
                e.stopPropagation();
                if (cur === b) {
                    close();
                    return;
                }
                close();
                cur = b;
                b.setAttribute('aria-expanded', 'true');
                var d = HELP[b.dataset.k], y = +b.dataset.y;
                pop.innerHTML = '<button class="x" type="button" aria-label="Bezárás">×</button><b>' + d.t + '</b><p>' + d.e + '</p>' + ((y === 26 ? d.r26 : d.r27) ? '<small>' + (y === 26 ? d.r26 : d.r27) + '</small>' : '');
                pop.hidden = false;
                var r = b.getBoundingClientRect(), pw = pop.offsetWidth, left = Math.max(10, Math.min(host.clientWidth - pw - 10, r.right - pw + 10));
                pop.style.left = (left + window.scrollX) + 'px';
                pop.style.top = (r.bottom + window.scrollY + 6) + 'px';
                pop.setAttribute('aria-label', d.t);
                pop.querySelector('.x').onclick = function () { var o = cur; close(); if (o)
                    o.focus(); };
                return;
            }
            if (cur && !pop.contains(e.target))
                close();
        }, true);
        listen(document, 'keydown', function (e) { if (e.key === 'Escape' && cur) {
            var b = cur;
            close();
            b.focus();
        } });
    }
    var KK = ['m3', 'm2', 'm30', 'u25', 'nyug', 'pers', 'first'];
    function shareParams() {
        var p = [], d = function (y) { var s = S[y]; return KK.filter(function (k) { return s[k]; }).join('.'); };
        var W = OTH.W, g6 = W.on && W.g0 ? W.g0[0] : G[26], g7 = W.on && W.g0 ? W.g0[1] : G[27];
        if (g6 !== 322800)
            p.push('b26=' + g6);
        if (g7 !== (g6 !== 322800 ? g6 : 347000) || follow || W.on)
            p.push('b27=' + g7);
        [26, 27].forEach(function (y) { var k = d(y); if (k)
            p.push('k' + y + '=' + k); if (S[y].kids)
            p.push('gy' + y + '=' + S[y].kids); if (S[y].kidsDis)
            p.push('gyb' + y + '=' + S[y].kidsDis); });
        if (S[27].claim === false)
            p.push('jov=0');
        else if (S[27].late)
            p.push('jov=ev');
        if (OTH.rent)
            p.push('ber=' + OTH.rent);
        if (OTH.gyed)
            p.push('gyed=' + OTH.gyed);
        XK.forEach(function (k) { if (OTH[k] !== (XDEF[k] || 0))
            p.push('x' + k + '=' + OTH[k]); });
        if (W.on) {
            p.push('wm=' + W.mode);
            if (W.mode === 'h') {
                p.push('wob=' + W.ob);
                if (W.hrs !== 174)
                    p.push('whrs=' + W.hrs);
            }
            WK.forEach(function (k) { if (W[k])
                p.push('w' + k + '=' + W[k]); });
        }
        if (OCC)
            p.push('f=' + OCC);
        return p.join('&');
    }
    function shareVis() { var b = $('shareBtn'); if (b)
        b.hidden = !shareParams(); }
    function shareInit() {
        $('shareBtn').onclick = function () {
            var url = location.origin + location.pathname + '?' + shareParams();
            function ok() { $('pdfMsg').textContent = 'A link a vágólapra került – aki megnyitja, a te beállításaiddal látja a kalkulátort (név és személyes adat nincs benne).'; }
            function fb() { $('pdfMsg').innerHTML = 'Másold ki a linket: <input type="text" readonly value="' + url + '" style="margin-top:4px" onfocus="this.select()">'; var i = $('pdfMsg').querySelector('input'); i.focus(); i.select(); }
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
        var bb = n('brutto'), b26 = n('b26'), b27 = n('b27');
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
            var k = q.get('k' + y);
            if (k) {
                k.split('.').forEach(function (z) { if (KK.indexOf(z) >= 0) {
                    S[y][z] = true;
                    if (y === 27)
                        touched[z] = true;
                } });
                any = true;
            }
            var g = n('gy' + y);
            if (g != null) {
                S[y].kids = Math.max(0, Math.min(8, g));
                if (y === 27)
                    touched.kids = true;
                any = true;
            }
            var h = n('gyb' + y);
            if (h != null) {
                S[y].kidsDis = Math.max(0, Math.min(S[y].kids, h));
                any = true;
            }
        });
        if (q.get('jov') === '0') {
            S[27].claim = false;
            any = true;
        }
        if (q.get('jov') === 'ev') {
            S[27].late = true;
            any = true;
        }
        var br = n('ber'), gd = n('gyed');
        if (br != null) {
            OTH.rent = Math.max(0, Math.min(1e8, br));
            any = true;
        }
        if (gd != null) {
            OTH.gyed = Math.max(0, Math.min(1e8, gd));
            any = true;
        }
        XK.forEach(function (k) { var v = num(q.get('x' + k)); if (k === 'akr' && q.get('xakr') != null) {
            OTH.akr = Math.min(v, 1e8);
            any = true;
            return;
        } if (v) {
            if (k === 'nd' || k === 'kd')
                v = Math.min(31, Math.round(v));
            OTH[k] = Math.min(v, 1e8);
            any = true;
        } });
        var wm = q.get('wm');
        if (wm === 'm' || wm === 'h') {
            var W = OTH.W;
            W.mode = wm;
            W.ob = Math.min(num(q.get('wob')), 100000) || Math.round(G[26] / 174);
            W.hrs = Math.min(num(q.get('whrs')), 400) || 174;
            WK.forEach(function (k) { W[k] = Math.min(num(q.get('w' + k)), 400); });
            W.on = true;
            W.g0 = [cl(26, G[26]), cl(27, G[27])];
            applyW();
            any = true;
        }
        var fq = q.get('f');
        if (fq && /^\d{4}$/.test(fq)) {
            window.__occQ = fq;
            any = true;
        }
        if (q.get('gy26') && !q.get('gy27')) {
            S[27].kids = S[26].kids;
            S[27].kidsDis = S[26].kidsDis;
        }
        if (any && q.get('k26') && !q.get('k27'))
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
            var s = '';
            ticks.forEach(function (t, i) { var px = X(t[1]); s += '<line x1="' + px + '" x2="' + px + '" y1="' + T + '" y2="' + yb + '" stroke="#202e29"/>'; if (i % ev === 0)
                s += '<text x="' + px + '" y="' + (yb + 16) + '" fill="#e4f4ed" font-size="12.5" font-weight="700" text-anchor="middle">' + grp(t[1]) + '</text><text x="' + px + '" y="' + (yb + 31) + '" fill="#94b8ac" font-size="10.5" text-anchor="middle">' + grp(t[0]) + '</text>'; });
            s += '<text x="' + (L - 8) + '" y="' + (yb + 16) + '" fill="#e4f4ed" font-size="11" font-weight="700" text-anchor="end">bruttó</text><text x="' + (L - 8) + '" y="' + (yb + 31) + '" fill="#94b8ac" font-size="10.5" text-anchor="end">2026-os nettója</text>';
            return s;
        }
        var lo = Math.min.apply(null, y26.concat(y27)), hi = Math.max.apply(null, y26.concat(y27)), st = nice(hi - lo, 8), y0 = Math.floor(lo / st) * st, y1 = Math.ceil(hi / st) * st, H = 420, B = 66;
        if (!(y1 > y0))
            y1 = y0 + st;
        var Y = function (v) { return T + (H - T - B) * (1 - (v - y0) / (y1 - y0)); }, s = '';
        for (var v = y0; v <= y1; v += st)
            s += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + Y(v) + '" y2="' + Y(v) + '" stroke="#2a3a35"/><text x="' + (L - 8) + '" y="' + (Y(v) + 4) + '" fill="#96a8a0" font-size="12" text-anchor="end">' + grp(v) + '</text>';
        s += xaxis(H - B, H);
        for (var i = 0; i < N; i++) {
            var d1 = y27[i] - y26[i], d2 = y27[i + 1] - y26[i + 1];
            s += '<path d="M' + X(xs[i]) + ' ' + Y(y26[i]) + 'L' + X(xs[i + 1]) + ' ' + Y(y26[i + 1]) + 'L' + X(xs[i + 1]) + ' ' + Y(y27[i + 1]) + 'L' + X(xs[i]) + ' ' + Y(y27[i]) + 'Z" fill="' + ((d1 + d2) >= 0 ? '#41c27a' : '#ee5d5d') + '" opacity=".35"/>';
        }
        var p = function (arr) { return arr.map(function (v, i) { return (i ? 'L' : 'M') + X(xs[i]).toFixed(1) + ' ' + Y(v).toFixed(1); }).join(''); };
        s += '<path d="' + p(y26) + '" fill="none" stroke="' + C26 + '" stroke-width="3"/><path d="' + p(y27) + '" fill="none" stroke="' + C27 + '" stroke-width="3"/>';
        function dot(g, v, c, lab, dx, an) { if (g < gLo || g > gHi)
            return ''; return '<circle cx="' + X(g) + '" cy="' + Y(v) + '" r="8" fill="' + c + '" stroke="#ffffff" stroke-width="2"/><text x="' + (X(g) + dx) + '" y="' + (Y(v) + 5) + '" fill="' + c + '" font-size="14" font-weight="700" text-anchor="' + an + '">' + lab + '</text>'; }
        s += dot(G[26], a.net, C26, grp(a.net), -15, 'end') + dot(G[27], b.net, C27, grp(b.net), 15, 'start');
        s += '<g font-size="13"><rect x="' + (L + 10) + '" y="' + (T + 6) + '" width="250" height="52" rx="8" fill="#0d1412" stroke="#2a3a35"/><line x1="' + (L + 20) + '" x2="' + (L + 50) + '" y1="' + (T + 22) + '" y2="' + (T + 22) + '" stroke="' + C27 + '" stroke-width="3"/><text x="' + (L + 58) + '" y="' + (T + 26) + '" fill="#e4f4ed">2027 nettó</text><line x1="' + (L + 20) + '" x2="' + (L + 50) + '" y1="' + (T + 43) + '" y2="' + (T + 43) + '" stroke="' + C26 + '" stroke-width="3"/><text x="' + (L + 58) + '" y="' + (T + 47) + '" fill="#e4f4ed">2026 nettó</text></g>';
        s += '<text x="14" y="14" fill="#96a8a0" font-size="11">nettó, Ft/hó</text>';
        $('ch1').setAttribute('viewBox', '0 0 1000 ' + H);
        $('ch1').innerHTML = s;
        var M2 = 60, d = [], bx = D.bx;
        for (var i = 0; i < M2; i++)
            d.push(D.q27[i] - D.q26[i]);
        var dmin = Math.min.apply(null, d.concat([0])), dmax = Math.max.apply(null, d.concat([0])), st2 = nice(dmax - dmin, 6), e0 = Math.floor(dmin / st2) * st2, e1 = Math.ceil(dmax / st2) * st2;
        if (e1 === e0)
            e1 = e0 + st2;
        var H2 = 270, B2 = 66, Y2 = function (v) { return T + (H2 - T - B2) * (1 - (v - e0) / (e1 - e0)); }, s2 = '';
        for (var v = e0; v <= e1 + 1e-9; v += st2)
            s2 += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + Y2(v) + '" y2="' + Y2(v) + '" stroke="' + (v === 0 ? '#96a8a0' : '#2a3a35') + '"/><text x="' + (L - 8) + '" y="' + (Y2(v) + 4) + '" fill="#96a8a0" font-size="12" text-anchor="end">' + (v > 0 ? '+' : v < 0 ? '−' : '') + grp(Math.abs(v)) + '</text>';
        s2 += xaxis(H2 - B2, H2);
        var bw = (W - L - R) / M2;
        for (var i = 0; i < M2; i++) {
            var v = d[i];
            s2 += '<rect x="' + (L + bw * i + .6) + '" width="' + (bw - 1.2) + '" y="' + Math.min(Y2(v), Y2(0)) + '" height="' + Math.max(.5, Math.abs(Y2(v) - Y2(0))) + '" fill="' + (v >= 0 ? '#41c27a' : '#ee5d5d') + '"/>';
        }
        var dm = D.dm;
        if (G[27] >= gLo && G[27] <= gHi)
            s2 += '<line x1="' + X(G[27]) + '" x2="' + X(G[27]) + '" y1="' + T + '" y2="' + (H2 - B2) + '" stroke="' + C27 + '" stroke-dasharray="4 4" stroke-width="2"/><circle cx="' + X(G[27]) + '" cy="' + Y2(dm) + '" r="7" fill="' + C27 + '" stroke="#ffffff" stroke-width="2"/><text x="' + Math.min(W - R - 60, Math.max(L + 60, X(G[27]))) + '" y="' + (T - 8) + '" fill="' + C27 + '" font-size="13" font-weight="700" text-anchor="middle">nettó változás a Te bruttó bérszinteden: ' + sg(dm) + ' / hó</text>';
        s2 += '<text x="14" y="14" fill="#96a8a0" font-size="11">változás, Ft/hó</text>';
        $('ch2').setAttribute('viewBox', '0 0 1000 ' + H2);
        $('ch2').innerHTML = s2;
        $('chcap').innerHTML = '<b>Hogyan olvasd az ábrákat?</b> A vízszintes tengelyen a <b>bruttó bér</b> látszik (felső szám), alatta narancssárgával a hozzá tartozó 2026-os nettó; a tengely a két nettód közül a kisebbik 90%-ától a nagyobbik 110%-áig tart. A felső ábrán a <b style="color:' + C26 + '">narancs</b> vonal a 2026-os, a <b style="color:' + C27 + '">kék</b> a 2027-es nettó bér ugyanazon bruttó béreknél; a zöld sáv jelzi, ahol 2027-ben több, a piros, ahol kevesebb marad. Az alsó ábra egy-egy oszlopa azt mutatja, hogy <i>ugyanazzal a bruttó bérrel</i> mennyivel több (zöld) vagy kevesebb (piros) a 2027-es nettó a 2026-osnál. A „piramis” alak az új adójóváírásból jön: a nyereség a minimálbér (347 000 Ft) körül a legnagyobb, a kétszeres minimálbérnél (694 000 Ft) elfogy. A pontok a te beállított béreid, a számolás a bejelölt kedvezményekkel történik.';
    }
    var EMP = { on: true, t: 'szocho', sum: '' };
    function empRate(t, nyug) { return t === 'none' || nyug ? 0 : t === 'kiva' ? .10 : .13; }
    function thSync() { try {
        if (window.__thSync)
            window.__thSync();
    }
    catch (e) { } }
    var SOR = { wage: 'A lap 1–4.', mom: '23–24., 29.', u25: '28.', pers: '30.', first: '31.', fam: '33., 38.', sum: '22.', base: '32., 40.', jk: '35.' };
    function steps() {
        var a = curNet(26), b = curNet(27), rows = [];
        function row(sor, l, x, y, note, sum) { rows.push('<tr class="' + (sum ? 'sum' : '') + '"><td class="sor">' + (sor || '') + '</td><td class="tet">' + l + (note ? '<br><span class="n">' + note + '</span>' : '') + '</td><td>' + (x === null ? '—' : grp(x)) + '</td><td>' + (y === null ? '—' : grp(y)) + '</td><td class="' + (x !== null && y !== null && y - x > 0 ? 'up' : y - x < 0 ? 'dn' : '') + '">' + (x !== null && y !== null ? sg(y - x).replace(/[\s\u00a0]Ft/, '') : '') + '</td></tr>'); }
        var any = function (k) { return a[k] || b[k]; };
        row(SOR.wage, '1. Havi bruttó bér', a.g, b.g, '', 1);
        row('', '2. Számított szja (15%)', a.t0, b.t0, 'Szja tv. 8. §');
        row('új', '3. − Adójóváírás', 0, b.cr, 'Szja tv. 33. §, 49. § (2), 2027.01.01-től hatályos: a bér 6%-a a minimálbérig, fölötte csökken; 2026-ban nincs');
        if (any('mom'))
            row(SOR.mom, '4. − Anyák kedvezménye', a.mom, b.mom, '2027: Szja tv. 39–42. § (sorrend: 44. § (1)), 2027.01.01-től hatályos, a havi 1 M Ft-ig terjedő munkajövedelem adója; 2026: Szja tv. 29/D. § (4+ gyermek), 2025. évi XV., XIV., XIII. tv. (sorrend: Szja tv. 29/H. § (1)), 2026.12.31-ig hatályos, korlát nélkül');
        if (any('u25'))
            row(SOR.u25, '5. − 25 év alatti fiatalok kedvezménye', a.u25, b.u25, '2027: Szja tv. 43. §, 2027.01.01-től hatályos; 2026: Szja tv. 29/F. §, 2026.12.31-ig hatályos – legfeljebb az átlagkereset adója (2026: 715 765 Ft, 2027: 745 500 Ft alapján)');
        if (any('pers'))
            row(SOR.pers, '6. − Személyi kedvezmény', a.pers, b.pers, '2027: Szja tv. 43/A. § (3), 2027.01.01-től hatályos – a minimálbér 5%-a, 100 Ft-ra kerekítve; 2026: Szja tv. 29/E. §, 2026.12.31-ig hatályos – adóalapból, 16 140 Ft adóhatás');
        if (any('first'))
            row(SOR.first, '7. − Első házasok kedvezménye', a.first, b.first, '2027: Szja tv. 38. §, 2027.01.01-től hatályos; 2026: Szja tv. 29/C. §, 2026.12.31-ig hatályos – 5 000 Ft/hó, legfeljebb 24 hónapig');
        if (a.famD || b.famD)
            row(SOR.fam, '8. − Családi kedvezmény (szja-ba beleférő rész)', a.fam, b.fam, '2027: Szja tv. 36. § (2)–(3), 44. § (1) h), 2027.01.01-től hatályos: 20/40/66 ezer Ft eltartottanként, +20 ezer Ft tartósan beteg/fogyatékos gyermeknél; 2026: Szja tv. 29/A. §, 2026.12.31-ig hatályos, adóalapból');
        row('', '9. Fizetendő szja', a.szja, b.szja, '', 1);
        row('', '10. Munkavállalói tb-járulék (18,5%)', a.tbFull, b.tbFull, (S[26].nyug || S[27].nyug) ? 'nyugdíjasnál nincs' : '');
        if (a.famD || b.famD)
            row(SOR.jk, '11. − Családi járulékkedvezmény', a.tbRel, b.tbRel, 'az szja-ból ki nem használt családi kedvezmény (Szja tv. 49. § (3), 2027.01.01-től hatályos; Tbj. 34. §)');
        row('', '12. Fizetendő tb-járulék', a.tb, b.tb, '', 1);
        row('', '13. NETTÓ BÉR', a.net, b.net, 'bruttó − szja − tb-járulék', 1);
        if (EMP.on) {
            var er = { szocho: [.13, .13, 'Szociális hozzájárulási adó (13%)'], kiva: [.10, .10, 'Kisvállalati adó a bérre (10%)'], none: [0, 0, 'Munkáltatói közteher (nincs)'] }[EMP.t], e26 = a.g * empRate(EMP.t, S[26].nyug), e27 = b.g * empRate(EMP.t, S[27].nyug);
            rows.push('<tr class="emph"><td></td><td class="tet" colspan="4"><b>Munkáltatói oldal</b> <span class="n">(2027: a Magyar Közlöny 2026/183. számában kihirdetett törvények a szocho 13%-os és a kiva 10%-os kulcsát nem módosítják)</span></td></tr>');
            row('', '14. ' + er[2], e26, e27, EMP.t === 'kiva' ? 'a kiva alapja a személyi jellegű kifizetés; a nyereségrészt nem számoljuk' + ((S[26].nyug || S[27].nyug) ? '; a saját jogú nyugdíjas munkavállaló bére nem képez Tbj. szerinti járulékalapot, ezért nem része a kiva alapjának (Katv. 20. § (2) a); Tbj. 4. § 11., 6. § (1))' : '') : EMP.t === 'none' ? 'pl. mentesített vagy kedvezményes foglalkoztatás' : 'Szocho tv. 2. § (1)' + ((S[26].nyug || S[27].nyug) ? '; saját jogú nyugdíjas munkavállaló után a munkáltató nem fizet szochót (Szocho tv. 5. § (1) g))' : ''));
            row('', '15. MUNKÁLTATÓI ÖSSZKÖLTSÉG', a.g + e26, b.g + e27, 'bruttó bér + munkáltatói közteher', 1);
            row('', '16. ÁLLAMI KÖZTEHERBEVÉTEL', a.szja + a.tb + e26, b.szja + b.tb + e27, 'szja + tb-járulék + munkáltatói közteher', 1);
            var dC = (b.g + e27) - (a.g + e26), dS = (b.szja + b.tb + e27) - (a.szja + a.tb + e26);
            EMP.sum = '<div class="empsum"><div class="es ' + (dC > 0 ? 'dn' : 'up') + '"><small>A munkáltatódnak ez havonta</small><b>' + sg(dC) + '</b><span>' + (a.g + e26 ? pct(dC / (a.g + e26) * 100) : '') + ' · évente ' + sg(dC * 12) + '</span></div><div class="es ' + (dS >= 0 ? 'up' : 'dn') + '"><small>Az államnak ez havonta</small><b>' + sg(dS) + '</b><span>' + (dS < 0 ? 'kevesebb bevétel' : 'több bevétel') + ' · évente ' + sg(dS * 12) + '</span></div><div class="es ' + (b.net - a.net >= 0 ? 'up' : 'dn') + '"><small>Neked havonta</small><b>' + sg(b.net - a.net) + '</b><span>' + pct(a.net ? (b.net / a.net - 1) * 100 : 0) + ' · évente ' + sg((b.net - a.net) * 12) + '</span></div></div>';
        }
        else
            EMP.sum = '';
        $('empSum').innerHTML = EMP.sum;
        $('steps').innerHTML = '<tr><th class="sor">Sor*</th><th style="text-align:left">Tétel</th><th>2026</th><th>2027</th><th>Változás</th></tr>' + rows.join('') + '<tr><td colspan="5" class="n" style="text-align:left;white-space:normal;color:var(--mut);font-size:12px">* A 25SZJA (2553) jelű, 2025. adóévi bevallás sorszáma (a 26SZJA nyomtatvány még nem érhető el). A 2027-es adóév nyomtatványának sorszámai és szerkezete eltérhet, mert az új szabályok szerint a kedvezmények adókedvezményként érvényesülnek; az „új”, a „—” és az üres jelölés: a 25SZJA-ban nincs külön sor vagy nem azonosítható.</td></tr>';
    }
    function annualView() {
        var o = opts(27), o26 = opts(26), g = G[27], LR = LRnow();
        if (LR)
            o.claim = true;
        var A27 = annual(o, Array(12).fill(g), 2027), A26 = annual(o26, Array(12).fill(G[26]), 2026);
        var h = '<table class="t"><tr><th>Éves összesítés (12 hónap, változatlan bér)</th><th>2026</th><th>2027</th><th>Változás (Ft)</th><th>Változás (%)</th></tr>';
        function r(l, x, y) { var c = y - x > 0 ? 'up' : y - x < 0 ? 'dn' : ''; h += '<tr><td>' + l + '</td><td>' + grp(x) + '</td><td>' + grp(y) + '</td><td class="' + c + '">' + sg(y - x).replace(/ Ft/, '') + '</td><td class="' + c + '">' + (x ? pct((y / x - 1) * 100) : '–') + '</td></tr>'; }
        var n26 = curNet(26), n27 = curNet(27);
        r('Éves bruttó', G[26] * 12, G[27] * 12);
        r('Éves szja', A26.szja, A27.szja);
        r('Éves tb-járulék', n26.tb * 12, n27.tb * 12);
        r('Éves nettó' + (LR ? ' (havi kifizetések)' : ''), n26.net * 12, n27.net * 12);
        if (LR) {
            r('+ Év végén visszajár* (adójóváírás a bevallásban)', 0, LR.total);
            r('Éves nettó összesen, bevallás után', n26.net * 12, n27.net * 12 + LR.total);
        }
        h += '</table>';
        if (LR)
            h += '<p class="small">* Az adójóváírást év végén kéred: ebből ' + ft(LR.szja) + ' szja-különbözetként' + (LR.jk ? ', ' + ft(LR.jk) + ' családi járulékkedvezmény-különbözetként (Tbj. 81. § (2), (4) b))' : '') + ' jár vissza. A visszatérítés a bevallás feldolgozása után érkezik.</p>';
        var ms = monthlySum(opts(27), Array(12).fill(g), 2027);
        h += '<h3 style="margin:16px 0 6px;font-size:15px;color:var(--gold)">Szja-bevallás minta, 2027-es adóév <span class="small">(szemléltető; nem a hivatalos nyomtatvány; a sorszámok a 25SZJA (2553) sorai)</span></h3><table class="t"><tr><th class="sor">Sor*</th><th style="text-align:left">Tétel</th><th>Összeg (Ft)</th></tr>' +
            [[SOR.wage, 'Munkaviszonyból származó bevétel (jövedelem)', A27.W], [SOR.sum, 'Az összevont adóalapba tartozó jövedelmek összege', A27.W], ['', 'Számított adó (15%)', A27.t0], ['új', '− Adójóváírás', A27.cr], [SOR.mom + ' / ' + SOR.u25 + ' / ' + SOR.pers + ' / ' + SOR.first, '− Anyák, 25 év alattiak, személyi, első házasok kedvezménye', A27.mom + A27.u25 + A27.pers + A27.first], [SOR.fam, '− Családi kedvezmény (szja-ba beleférő rész)', A27.fam], ['', '= Az éves bevallás szerinti fizetendő szja', A27.szja], ['', '− Év közben levont szja-előleg (havi elszámolással)', ms], ['', '= Különbözet (a változatlan havi bér miatt 0)', A27.szja - ms]].map(function (x) { return '<tr><td class="sor">' + x[0] + '</td><td class="tet">' + x[1] + '</td><td>' + grp(x[2]) + '</td></tr>'; }).join('') + '<tr><td colspan="3" class="n" style="text-align:left;white-space:normal;color:var(--mut);font-size:12px">* A 2025. adóévi 25SZJA (2553) bevallás sorai; a 26SZJA még nem érhető el. A 2027-es nyomtatvány sorai eltérhetnek (a kedvezmények az új törvény szerint adókedvezményként működnek). Az „új” és az üres jelölés: nincs azonosítható sor.</td></tr></table>';
        $('annual').innerHTML = h;
        scen(o, g);
    }
    function scen(o, g) {
        var m = function (arr) { return monthlySum(o, arr, 2027); };
        function two() { var s = calc(o, g / 2, 2027).szja; var o2 = { claim: o.claim, nonwage: o.nonwage }; s += calc(o2, g / 2, 2027).szja; return s * 12; }
        var items = [];
        var A = annual(o, Array(12).fill(g), 2027);
        items.push(['Két munkáltató egyszerre', 'Mindkét munkáltatótól ' + ft(g / 2) + '/hó jön. Mindkettő levonja az adójóváírást és az egyik a kedvezményeket, az éves elszámolásban viszont a hónap egy jogosultsági hónap, a bér összeadódik.', two(), A.szja]);
        var f = [];
        for (var i = 0; i < 12; i++)
            f.push(i % 2 ? g * 1.4 : g * 0.6);
        var Bf = annual(o, f, 2027);
        items.push(['Ingadozó bér', 'Egyik hónapban ' + ft(g * 0.6) + ', a másikban ' + ft(g * 1.4) + ' (átlag: ' + ft(g) + '). A havi levonás a hónap bérére nézi az adójóváírást, az éves elszámolás az évi összegre.', m(f), Bf.szja]);
        var c = [0, 0, 0, 0, 0, 0, g, g, g, g, g, g];
        var Cf = annual(o, c, 2027);
        var anyK = !!(o.mom || o.u25 || o.pers || o.first || A.famD > 0);
        items.push(['Évközi kezdés vagy befejezés', 'Csak 6 hónapig van bér (' + ft(g) + '). Az adójóváírásnál csak az a hónap jogosultsági hónap, amelyre bér jár, ezért az éves keret 6 hónapra szól (Szja tv. 33. § (3), 2027.01.01-től hatályos).' + (anyK ? ' A bejelölt kedvezményeidnél 12 jogosultsági hónappal számolunk: amit a bér nélküli hónapokban nem lehetett levonni, azt az éves elszámolás a 6 havi bér adójából érvényesíti.' : ''), m(c), Cf.szja]);
        var d = [];
        for (var i = 0; i < 11; i++)
            d.push(g);
        d.push(g * 3);
        var Df = annual(o, d, 2027);
        var crOn = S[27].claim !== false && !o.nonwage, M2 = 2 * P.y27.mw;
        items.push(['Decemberi bónusz', '11 hónap ' + ft(g) + ', decemberben ' + ft(g * 3) + ' (a bónusszal). ' + (crOn ? 'A decemberi bérre a havi levonásban ' + (g * 3 >= M2 ? 'nem jár' : 'kevesebb jár') + ' adójóváírás; az éves elszámolás az éves bérhez méri, és ' + (Df.cr > 0.5 ? ft(Df.cr) + ' adójóváírást ad.' : 'ekkora éves bérnél már nem ad adójóváírást.') : 'Adójóváírás nélkül számolva.'), m(d), Df.szja]);
        var f2 = [];
        for (var i = 0; i < 12; i++)
            f2.push(i === 5 ? g * 4 : g);
        var Ff = annual(o, f2, 2027);
        items.push(['Nyári prémium', '11 hónap ' + ft(g) + ', júniusban ' + ft(g * 4) + '. ' + (crOn ? 'A prémium hónapjában a havi levonásnál ' + (g * 4 >= M2 ? 'nincs' : 'kevesebb az') + ' adójóváírás, az éves elszámolás viszont az egész évet nézi.' : 'Adójóváírás nélkül számolva; az éves elszámolás az egész évet nézi.'), m(f2), Ff.szja]);
        var h2 = [];
        for (var i = 0; i < 12; i++)
            h2.push(i < 3 ? 0 : g);
        var Hf = annual(o, h2, 2027);
        items.push(['Három hónap fizetés nélkül', 'Január–március között nincs bér (pl. fizetés nélküli szabadság), utána ' + ft(g) + '. A jogosultsági hónapok száma 9, így az éves adójóváírás-keret is kisebb.', m(h2), Hf.szja]);
        var k2 = [];
        for (var i = 0; i < 12; i++)
            k2.push(i % 3 === 2 ? g * 2.2 : g * 0.4);
        var Kf = annual(o, k2, 2027);
        items.push(['Negyedéves elszámolású bér', 'Két hónapig ' + ft(g * 0.4) + ', a harmadikban ' + ft(g * 2.2) + ' (pl. jutalékos munkakör). ' + (crOn ? 'A kis bérű hónapokban több, a nagyokban ' + (g * 2.2 >= M2 ? 'semmi' : 'kevesebb') + ' adójóváírás jár havonta.' : 'Adójóváírás nélkül számolva.'), m(k2), Kf.szja]);
        var jkN = A.famD > 0 && !o.nyug ? '<p class="small">Csak az szja-t veti össze: a családi járulékkedvezmény éves elszámolását (Tbj. 81. §) ez a szám nem tartalmazza, a tényleges különbözet ezért eltérhet.</p>' : '';
        $('scen').innerHTML = items.map(function (x) { var diff = x[2] - x[3]; var t = Math.abs(diff) < 50 ? 'Nincs érdemi eltérés.' : diff > 0 ? 'Az éves elszámolás szerint <b class="up">' + ft(diff) + '</b> jár vissza.' : 'Az éves elszámolás szerint <b class="dn">' + ft(-diff) + '</b> fizetendő pótlólag.'; return '<div class="card"><h4>' + x[0] + '</h4><p>' + x[1] + '</p><p>Havi levonások összege: ' + ft(x[2]) + '</p><p>Éves elszámolás szerinti szja: ' + ft(x[3]) + '</p><p>' + t + '</p>' + jkN + '</div>'; }).join('');
        $('scen').innerHTML += '<div class="card warnc"><h4>⚠ Túl sok adójóváírás év közben</h4><p>Ha év közben több adójóváírást kapsz, mint ami az éves béred alapján jár (pl. két munkáltatónál is kéred, év közben nő a béred, vagy olyan jövedelemre is érvényesítik, amely után nem jár), az éves bevallásban a különbözetet be kell fizetni. Különbözeti bírságot – a befizetési különbözet 12%-át – akkor kell fizetned, ha az adóelőleg-nyilatkozatban az adójóváírást a nyilatkozattételkor fennálló körülmények ellenére, jogalap nélkül kérted, és az emiatt keletkező befizetési különbözet meghaladja az 50 000 Ft-ot (Szja tv. 48. § (4) b), 2027.01.01-től hatályos). Ha bizonytalan vagy, év közben csak egy munkáltatónál kérd, vagy válaszd az év végi igénylést.</p></div>';
    }
    function calSvg() {
        var d = new Date(), y = d.getFullYear(), m = d.getMonth(), t = d.getDate(), off = (new Date(y, m, 1).getDay() + 6) % 7, dim = new Date(y, m + 1, 0).getDate(), w = CALC_LANG === 'en' ? ['M', 'T', 'W', 'T', 'F', 'S', 'S'] : ['H', 'K', 'Sz', 'Cs', 'P', 'Sz', 'V'], rows = Math.ceil((off + dim) / 7), H = 22 + rows * 13;
        var s = '<svg viewBox="0 0 196 ' + H + '" aria-hidden="true" font-family="Inter,Arial,sans-serif"><defs><linearGradient id="cal-g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fefd4" stop-opacity=".95"/><stop offset=".45" stop-color="#4fe0b0" stop-opacity=".92"/><stop offset="1" stop-color="#2aae82" stop-opacity=".95"/></linearGradient><linearGradient id="cal-h" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff" stop-opacity=".55"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></linearGradient></defs><rect width="196" height="' + H + '" rx="12" fill="url(#cal-g)"/><rect x="1" y="1" width="194" height="' + (H / 2) + '" rx="11" fill="url(#cal-h)"/><rect x=".5" y=".5" width="195" height="' + (H - 1) + '" rx="11.5" fill="none" stroke="#ffffff" stroke-opacity=".7"/>';
        w.forEach(function (l, i) { s += '<text x="' + (16 + 27.4 * i) + '" y="14" text-anchor="middle" font-size="10" font-weight="700" fill="' + (i < 5 ? '#ffffff' : '#e7fbf4') + '" fill-opacity="' + (i < 5 ? 1 : .8) + '">' + l + '</text>'; });
        s += '<path d="M7 18H189" stroke="#ffffff" stroke-opacity=".55" stroke-width="1"/>';
        for (var i = 1; i <= dim; i++) {
            var p = off + i - 1, c = p % 7, r = Math.floor(p / 7), x = 16 + 27.4 * c, yy = 30.5 + 13 * r;
            if (i === t)
                s += '<rect x="' + (x - 10.5) + '" y="' + (yy - 10) + '" width="21" height="13" rx="4" fill="#ffffff"/>';
            s += '<text x="' + x + '" y="' + yy + '" text-anchor="middle" font-size="10.5" font-weight="' + (i === t ? 800 : 600) + '" fill="' + (i === t ? '#1d9e73' : c === 6 ? '#ffd0d4' : '#ffffff') + '">' + i + '</text>';
        }
        return s + '</svg>';
    }
    function clockTick() { var d = new Date(), z = function (n) { return ('0' + n).slice(-2); }, t = z(d.getHours()) + ':' + z(d.getMinutes()) + ':' + z(d.getSeconds()); ['clkT', 'clkT2'].forEach(function (i) { var e = $(i); if (e)
        e.textContent = t; }); $('clkD').textContent = d.toLocaleDateString('hu-HU', { year: 'numeric', month: 'long', day: 'numeric' }); $('clkW').textContent = d.toLocaleDateString('hu-HU', { weekday: 'long' }); }
    function headInit() {
        var d = new Date();
        $('cc').innerHTML = '<span class="calw" role="img" aria-label="Naptár">' + calSvg() + '</span><div class="clk"><b id="clkT"></b><small id="clkD"></small><small id="clkW"></small></div>';
        var lb = document.querySelector('.logobar .in');
        if (lb && !$('clkT2')) {
            var m = document.createElement('div');
            m.className = 'lbclk';
            m.setAttribute('aria-hidden', 'true');
            m.innerHTML = '<b id="clkT2"></b>';
            lb.appendChild(m);
            if ('IntersectionObserver' in window)
                trackIntersectionObserver(function (es) { host.classList.toggle('clkup', !es[0].isIntersecting); }, { rootMargin: '-80px 0px 0px 0px' }).observe($('cc'));
        }
        clockTick();
        trackInterval(clockTick, 1000);
        var lastDay = d.getDate();
        trackInterval(function () { var n = new Date(); if (n.getDate() !== lastDay) {
            lastDay = n.getDate();
            $('cc').firstChild.innerHTML = calSvg();
        } }, 60000);
    }
    function snap() { var f = {}; ['nick', 'stMegye', 'stKer', 'stKor', 'stNem'].forEach(function (i) { f[i] = $(i).value; }); return JSON.stringify({ S: S, t: touched, G: G, f: follow, v: f, m: [MAP.lvl, MAP.megye, MAP.jaras], x: OTH, o: MS.feor, e: EMP, L: MAP.L }); }
    function restore(j) { var o = JSON.parse(j); S = o.S; if (o.x) {
        OTH = othDef();
        for (var kx in o.x)
            if (kx !== 'W')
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
    } occSet(o.o || null, true); drawMap(); refreshBoxes(); render(); shareVis(); toast('Visszaállítva a korábbi beállításra.', null, null, 2000); }
    function empSync() { var c = $('empOn'); if (c)
        c.checked = EMP.on; var sg = $('empSeg'); if (sg)
        sg.querySelectorAll('button').forEach(function (x) { x.classList.toggle('on', x.dataset.e === EMP.t); }); try {
        steps();
    }
    catch (e) { } }
    function laySync() { var l = $('layers'); if (l)
        l.querySelectorAll('[data-ly]').forEach(function (c) { c.checked = !!MAP.L[c.dataset.ly]; }); }
    function resetAll() {
        var sn = snap();
        S = { 26: { kids: 0, kidsDis: 0 }, 27: { kids: 0, kidsDis: 0, claim: true } };
        touched = {};
        G = { 26: 322800, 27: 347000 };
        follow = false;
        QK.t27 = false;
        OTH = othDef();
        xSync(true);
        HZ = { on: false, g26: 0, g27: null, k: '', a27: null };
        ['nick', 'stMegye', 'stKer', 'stKor', 'stNem'].forEach(function (i) { $(i).value = ''; });
        $('pdfMsg').textContent = '';
        MAP.lvl = 0;
        MAP.megye = null;
        MAP.jaras = null;
        MAP.L = { megye: true, jaras: false, telep: false };
        laySync();
        EMP = { on: true, t: 'szocho', sum: '' };
        empSync();
        ['leadMail', 'leadN'].forEach(function (i) { var e = $(i); if (e)
            e.value = ''; });
        var lo = $('leadOk');
        if (lo)
            lo.checked = false;
        document.querySelectorAll('details[open]').forEach(function (d) { if (d.id === 'secOth')
            d.open = false; });
        try {
            if (location.search)
                history.replaceState(null, '', location.pathname + location.hash);
        }
        catch (e) { }
        window.__occQ = null;
        occSet(null, true);
        drawMap();
        refreshBoxes();
        render();
        shareVis();
        ['bx26', 'bx27', 'chgCard'].forEach(function (i) { var e = $(i); e.classList.remove('flash'); void e.offsetWidth; e.classList.add('flash'); });
        toast('Visszaállítva az alapbeállításra.', 'Visszavonás', function () { restore(sn); }, 3000);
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
        listen(document, 'click', function (e) { var b = e.target.closest && e.target.closest('.crseg button'); if (!b || b.disabled)
            return; var g = b.parentNode.dataset.cr, v = b.dataset.v === '1'; if (g === 'claim')
            S[27].claim = v;
        else
            S[27].late = v; try {
            engEv('jovairas:' + g + (v ? '1' : '0'));
        }
        catch (x) { } refreshBoxes(); render(); stat(); });
        listen(document, 'change', function (e) {
            var t = e.target, bx = t.closest && t.closest('.bx');
            if (t.matches('select[data-f]')) {
                var y = +t.dataset.y, f = t.dataset.f, v = +t.value;
                if (f === 'kids') {
                    setKey(y, 'kids', v);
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
            if (bx && bx.dataset.k && t.matches('input[type=checkbox]')) {
                var y = +bx.dataset.y, k = bx.dataset.k, on = t.checked;
                if (k === 'claim') {
                    S[27].claim = on;
                }
                else {
                    var grp2 = ['m3', 'm2', 'm30'];
                    if (on && grp2.indexOf(k) >= 0)
                        grp2.forEach(function (z) { if (z !== k) {
                            S[y][z] = false;
                            if (y === 26 && !touched[z])
                                S[27][z] = false;
                        } });
                    if (on && k === 'u25') {
                        S[y].nyug = false;
                        if (y === 26 && !touched.nyug)
                            S[27].nyug = false;
                    }
                    if (on && k === 'nyug') {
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
        $('reset').onclick = resetAll;
        $('empOn').onchange = function () { EMP.on = this.checked; steps(); thSync(); };
        $('empSeg').onclick = function (e) { var b = e.target.closest('button'); if (!b)
            return; EMP.t = b.dataset.e; this.querySelectorAll('button').forEach(function (x) { x.classList.toggle('on', x === b); }); if (!EMP.on) {
            EMP.on = true;
            $('empOn').checked = true;
        } steps(); thSync(); };
        $('stOff').onchange = function () { $('stOk').checked = !this.checked; };
        occInit();
        $('pSameG').onclick = function () { if (OTH.W.on)
            wDetach(); follow = true; G[27] = cl(27, G[26]); upd(); };
        $('pSameN').onclick = function () { setNet(27, curNet(26).net); upd(); };
        var mh = '<option value="">válassz…</option>';
        MEGYEK.forEach(function (m) { mh += '<option>' + m + '</option>'; });
        $('stMegye').innerHTML = mh;
        var kh = '<option value="">kerület…</option>';
        for (var i = 1; i <= 23; i++)
            kh += '<option>' + ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX', 'XXI', 'XXII', 'XXIII'][i - 1] + '. kerület</option>';
        $('stKer').innerHTML = kh;
        $('stMegye').onchange = function () { stat(); mapFocus(this.value); };
        $('stKer').onchange = stat;
        $('stKor').onchange = stat;
        $('stNem').onchange = stat;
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
        var md = lsGet('nb27_mode');
        setMode(fromUrl ? 'f' : (md || (embedded() ? 'f' : 's')), false);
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
        listen($('nick'), 'input', function () { $('pdfMsg').textContent = ''; });
        var Qp = new URLSearchParams(location.search);
        if (Qp.get('pdfnow') === '1') {
            trackTimeout(pdfNow, 0);
        }
        else if (Qp.get('honnan') === 'beagyazas')
            toast('Itt, a xlntbi.hu-n folytathatod ugyanezekkel a beállításokkal. A PDF külön lapon nyílt meg.', null, null, 6000);
        else if (shLanding()) { }
        else if (fromUrl)
            toast('A kalkulátor a linkben kapott beállításokkal nyílt meg.', 'Alapbeállítás', resetAll, 5000);
    }
    var MEGYEK = ['Bács-Kiskun', 'Baranya', 'Békés', 'Borsod-Abaúj-Zemplén', 'Budapest', 'Csongrád-Csanád', 'Fejér', 'Győr-Moson-Sopron', 'Hajdú-Bihar', 'Heves', 'Jász-Nagykun-Szolnok', 'Komárom-Esztergom', 'Nógrád', 'Pest', 'Somogy', 'Szabolcs-Szatmár-Bereg', 'Tolna', 'Vas', 'Veszprém', 'Zala'];
    function stat() { }
    function engInit() { }
    function engEv() { }
    function engSend() { }
    function leadInit() { }
    var MAP = { lvl: 0, megye: null, jaras: null, data: {}, L: { megye: true, jaras: false, telep: false }, cur: null, curN: null };
    var STOPS = [[0, '#7a0c1e'], [.17, '#c8202f'], [.34, '#f09a9a'], [.5, '#ffffff'], [.67, '#a8e0b0'], [.84, '#3fae5f'], [1, '#0b6b34']];
    var MIN = 400000, MAX = 1000000, MS = { feor: null, m26: null, F: null, chg: false };
    var FLOOR = { 2025: { mw: 290800, gm: 348800 }, 2026: { mw: P.y26.mw, gm: P.y26.gm } };
    function scl() { var r = ratio(), lo = Math.max(MIN * r, flo(2025)), hi = Math.max(MAX * r, lo + 100000); return [lo, hi]; }
    function mn() { return MIN; }
    function mx() { return MAX; }
    function ratio() { return MS.feor && MS.F ? MS.feor[2] / MS.F.avg : 1; }
    function flo(yr) { if (!MS.feor)
        return 0; var f = FLOOR[yr]; return MS.feor[0].charAt(0) === '9' ? f.mw : f.gm; }
    function est(v, yr) { if (v == null)
        return null; if (!MS.feor)
        return v; return Math.max(v * ratio(), flo(yr)); }
    function floored(v, yr) { return !!(MS.feor && v != null && v * ratio() < flo(yr)); }
    function v26(p, N) { var M = MS.m26; if (!M)
        return null; if (N === 'bp')
        return M.bp[p.k]; if (N === 'jaras')
        return M.j[p.n]; if (N === 'telep')
        return p.n === 'Budapest' ? M.j.Budapest : M.j[p.j]; return null; }
    function v25j(p, N) { var M = MS.m26; if (!M)
        return null; if (N === 'jaras')
        return p.v; if (N === 'telep') {
        if (!M.j25)
            return null;
        return p.n === 'Budapest' ? M.j25.Budapest : M.j25[p.j];
    } return null; }
    function mval(p, N) { return est(p.v, N === 'bp' ? 2026 : 2025); }
    function col(v) { if (v == null)
        return '#3a4642'; var S = scl(), lo = S[0], hi = S[1], t = Math.max(0, Math.min(1, (v - lo) / (hi - lo))); for (var i = 1; i < STOPS.length; i++)
        if (t <= STOPS[i][0]) {
            var a = STOPS[i - 1], b = STOPS[i], u = (t - a[0]) / (b[0] - a[0]);
            return mix(a[1], b[1], u);
        } return STOPS[STOPS.length - 1][1]; }
    function mix(a, b, u) { var p = function (h, i) { return parseInt(h.substr(1 + 2 * i, 2), 16); }; var r = '#'; for (var i = 0; i < 3; i++) {
        var v = Math.round(p(a, i) + (p(b, i) - p(a, i)) * u);
        r += ('0' + v.toString(16)).slice(-2);
    } return r; }
    function mapInit() {
        legend();
        var bar = $('lgbar');
        var st = STOPS.map(function (s) { return s[1] + ' ' + (s[0] * 100) + '%'; }).join(',');
        var dir = window.matchMedia('(max-width:720px)').matches ? '90deg' : '0deg';
        bar.style.background = 'linear-gradient(' + dir + ',' + st + ')';
        listen($('layers'), 'change', function (e) { var n = e.target.dataset.ly; if (!n)
            return; MAP.L[n] = e.target.checked; if (!MAP.L.megye && !MAP.L.jaras && !MAP.L.telep) {
            MAP.L.megye = true;
            this.querySelector('[data-ly=megye]').checked = true;
        } drawMap(); });
        drawMap();
    }
    function legend() { var S = scl(), h = ''; for (var i = 0; i <= 6; i++) {
        var v = Math.round((S[0] + (S[1] - S[0]) * i / 6) / 1000) * 1000;
        h += '<div class="lgtick" style="--y:' + ((1 - i / 6) * 100) + '%;--x:' + (i / 6 * 100) + '%">' + (i === 0 ? '≤ ' : '') + grp(v) + (i === 6 ? ' ≤' : '') + '</div>';
    } $('lgbar').innerHTML = h; }
    function loadAux(n, cb) { if (window.__T && window.__T[n]) {
        cb(window.__T[n]);
        return;
    } var sc = document.createElement('script'); sc.src = '/calculator-assets/netto-ber-2027/map/' + n + '.js?v=' + TV; sc.onload = function () { cb(window.__T && window.__T[n]); }; sc.onerror = function () { $('mapNote').textContent = 'A térképadat nem tölthető be: a helyi ' + n + '.js fájl hiányzik a kalkulátor mappájából.'; cb(null); }; document.head.appendChild(sc); }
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
        var sc = document.createElement('script');
        sc.src = '/calculator-assets/netto-ber-2027/map/' + n + '.js?v=' + TV;
        sc.onload = ok;
        sc.onerror = function () { $('mapNote').textContent = 'A térképadat nem tölthető be: a helyi ' + n + '.js fájl hiányzik a kalkulátor mappájából.'; };
        document.head.appendChild(sc);
    }
    function loadMany(a, cb) { var i = 0; (function nx() { if (i >= a.length) {
        cb();
        return;
    } loadLvl(a[i++], nx); })(); }
    function centroid(g) { var x = 0, y = 0, a = 0, polys = g.type === 'Polygon' ? [g.coordinates] : g.coordinates; polys.forEach(function (pl) { var r = pl[0]; for (var i = 0, j = r.length - 1; i < r.length; j = i++) {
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
    function walk(g, fn) { var c = g.coordinates; if (g.type === 'Polygon')
        c.forEach(function (r) { r.forEach(fn); });
    else
        c.forEach(function (pl) { pl.forEach(function (r) { r.forEach(fn); }); }); }
    var tok = 0, TV = '3.6';
    function drawMap() {
        var lvl = MAP.lvl, names, fillN, bd = [];
        if (lvl === 0) {
            var ch = ['megye', 'jaras', 'telep'].filter(function (n) { return MAP.L[n]; });
            names = ch;
            fillN = ch[ch.length - 1];
            bd = ch.slice(0, -1);
        }
        else if (lvl === 1) {
            fillN = MAP.megye === 'Budapest' ? 'bp' : 'jaras';
            names = [fillN];
        }
        else {
            fillN = 'telep';
            names = ['telep'];
        }
        var my = ++tok;
        $('mapNote').textContent = fillN === 'telep' ? 'Települési réteg betöltése…' : '';
        function go() { loadMany(names, function () { if (my === tok)
            paint(fillN, bd); }); }
        if (MS.chg && lvl <= 1 && !(lvl === 1 && MAP.megye === 'Budapest') && names.indexOf('jaras') < 0)
            names = names.concat(['jaras']);
        if (!MS.m26)
            loadAux('m26', function (d) { MS.m26 = d; go(); });
        else
            go();
    }
    function paint(fillN, bd) {
        var lvl = MAP.lvl, px = fillN === 'bp', fs = MAP.data[fillN];
        if (lvl >= 1 && !px)
            fs = fs.filter(function (f) { return f.properties.m === MAP.megye; });
        if (lvl === 2)
            fs = fs.filter(function (f) { return f.properties.j === MAP.jaras; });
        var bb = bbox(fs), k = px ? 1 : Math.cos(47.2 * Math.PI / 180), W = 1000, H = 620, sx = (bb[2] - bb[0]) * k, sy = bb[3] - bb[1], sc = Math.min((W - 20) / sx, (H - 20) / sy), ox = (W - sx * sc) / 2, oy = (H - sy * sc) / 2;
        var pt = px ? function (p) { return ((p[0] - bb[0]) * sc + ox).toFixed(1) + ' ' + ((p[1] - bb[1]) * sc + oy).toFixed(1); } : function (p) { return ((p[0] - bb[0]) * k * sc + ox).toFixed(1) + ' ' + ((bb[3] - p[1]) * sc + oy).toFixed(1); };
        var path = function (g) { var d = ''; var rings = g.type === 'Polygon' ? [g.coordinates] : g.coordinates; rings.forEach(function (pl) { pl.forEach(function (r) { d += 'M' + r.map(pt).join('L') + 'Z'; }); }); return d; };
        var h = '';
        fs.forEach(function (f, i) { h += '<path data-i="' + i + '" d="' + path(f.geometry) + '" fill="' + col(mval(f.properties, fillN)) + '"/>'; });
        var bw = { megye: 2.4, jaras: 1.2 };
        bd.forEach(function (n) { var d = ''; MAP.data[n].forEach(function (f) { d += path(f.geometry); }); h += '<path class="bd" d="' + d + '" style="stroke-width:' + bw[n] + '"/>'; });
        if (MS.chg && MS.m26 && lvl <= 1 && !px && MAP.data.jaras) {
            var js = MAP.data.jaras;
            if (lvl === 1)
                js = js.filter(function (f) { return f.properties.m === MAP.megye; });
            h += '<g class="chgm">';
            js.forEach(function (f) {
                var a = f.properties, n26 = MS.m26.j[a.n], n25 = a.v;
                if (n26 == null || !n25)
                    return;
                var xy = pt(centroid(f.geometry)).split(' '), d = (n26 / n25 - 1) * 100, r = lvl === 1 ? 9 : 5.5, cl = d >= 0 ? '#1fc46a' : '#ee5d5d';
                h += '<circle cx="' + xy[0] + '" cy="' + xy[1] + '" r="' + r + '" fill="' + cl + '" stroke="#0a0d0c" stroke-width="1.2"/><text x="' + xy[0] + '" y="' + (+xy[1] + (lvl === 1 ? 3.5 : 2.3)) + '" text-anchor="middle" font-size="' + (lvl === 1 ? 10 : 6.5) + '" font-weight="800" fill="#0a0d0c">' + (d >= 0 ? '▲' : '▼') + '</text>';
                if (lvl === 1)
                    h += '<text x="' + (+xy[0] + 12) + '" y="' + (+xy[1] + 4) + '" font-size="12" font-weight="800" fill="#ffffff" stroke="#0a0d0c" stroke-width="3" paint-order="stroke">' + (d >= 0 ? '+' : '−') + Math.abs(d).toFixed(1).replace('.', DECIMAL_SEP) + '%</text>';
            });
            h += '</g>';
        }
        $('map').innerHTML = h;
        MAP.cur = fs;
        MAP.curN = fillN;
        MAP.v = { x: 0, y: 0, w: 1000, h: 620 };
        setView();
        var lab, L0 = '<span style="cursor:pointer" data-l="0">Magyarország</span>';
        if (lvl === 0)
            lab = 'Magyarország' + ({ megye: ' – megyék', jaras: ' – járások', telep: ' – települések' }[fillN]);
        else if (lvl === 1)
            lab = px ? 'Budapest – kerületek' : MAP.megye + ' megye – járások';
        else
            lab = MAP.megye + ' megye, ' + MAP.jaras + ' Járás';
        $('maplabel').textContent = lab;
        $('layers').style.display = lvl === 0 ? '' : 'none';
        var c = '<button data-l="0">Magyarország</button>';
        if (lvl >= 1)
            c += '<button data-l="1">' + (px ? 'Budapest' : MAP.megye + ' megye') + '</button>';
        if (lvl >= 2)
            c += '<button data-l="2">' + MAP.jaras + ' Járás</button>';
        $('crumb').innerHTML = c;
        mapTexts(px, fillN, lvl);
    }
    function mapTexts(px, N, lvl) {
        var f = MS.feor;
        var cap = px ? 'Bruttó átlagkereset lakóhely szerint, 2026. január–szeptember, Ft/hó (KSH Monitor – a kerületekre 2025-ös adat nincs)' : 'Bruttó átlagkereset lakcím szerint, 2025, Ft/hó (KSH TIMEA)';
        if (f)
            cap = 'BECSLÉS – ' + f[1] + ' (FEOR ' + f[0] + '): becsült bruttó átlagkereset, ' + (px ? '2026. jan–szept.' : '2025') + ', Ft/hó';
        $('lgcap').textContent = cap;
        var t = '<b>Szín:</b> teljes munkaidőben alkalmazásban állók bruttó átlagkeresete a munkavállalók <b>lakcíme</b> szerint, <b>2025</b> (KSH TIMEA, TYWN005), megye, járás és település szinten – ez a legfrissebb teljes, településig lebontott tényadat. A budapesti kerületeknél 2025-ös kerületi adat nincs, ott a KSH Monitor 2026. január–szeptemberi adata színez. ' +
            '<b>2026:</b> a buborékban a KSH Monitor 2026. január–szeptemberi, lakóhely szerinti <b>járási</b> bruttó átlagkeresete (előzetes) és a 2025-höz mért változás látszik; településnél a járás adata. A „2026-os változás” kapcsolóval a járások közepén ▲/▼ jel mutatja ugyanezt. <b>Figyelem:</b> a 2026-os adat december nélküli (nincs benne a decemberi jutalom és 13. havi), ezért a változás alulbecsülheti a tényleges béremelkedést; a két KSH-adat köre is kissé eltér (2025: TIMEA, lakcím szerint; 2026: Monitor, munkáltatók teljes köre, előzetes), ezért a változás tájékoztató jellegű.';
        if (f)
            t += ' <b>Foglalkozásszűrő (becslés):</b> a terület átlagát megszorozzuk a kiválasztott foglalkozás országos 2025-ös átlagkeresetének (KSH STADAT 20.1.1.52, FEOR ' + f[0] + ': ' + ft(f[2]) + ') és az országos 2025-ös átlagnak (' + ft(MS.F.avg) + ') az arányával (×' + ratio().toFixed(2).replace('.', DECIMAL_SEP) + '). Alsó korlát: ' + (f[0].charAt(0) === '9' ? 'a minimálbér (2025: 290 800, 2026: 322 800 Ft), mert egyszerű, szakképzettséget nem igénylő foglalkozás (FEOR 9)' : 'a garantált bérminimum (2025: 348 800, 2026: 373 200 Ft), mert a foglalkozás jellemzően legalább középfokú végzettséget vagy szakképzettséget igényel') + '. Feltételezés, hogy a foglalkozás bérelőnye vagy -hátránya minden területen azonos – a valóságban eltérhet; a KSH foglalkozás × terület bontású keresetet nem közöl.';
        t += ' Népesség: 2022. évi népszámlálás. ' + (lvl === 0 ? 'Kattints/bökj egy területre a belépéshez; az üres (fekete) területre kattintva visszalépsz. Görgetéssel vagy két ujjal csípve nagyíthatsz, húzással mozgathatod.' : 'Kattints/bökj a területre a továbblépéshez; az üres (fekete) területre kattintva visszalépsz. Görgetéssel vagy csípéssel nagyíthatsz, húzással mozgathatod.') + ' Szürke: nincs közölt adat.';
        $('mapNote').innerHTML = t;
    }
    function occNorm(x) { return String(x || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }
    function occLoad(cb) { if (MS.F) {
        cb();
        return;
    } loadAux('feor', function (d) { MS.F = d; cb(); }); }
    function occSearch(v) {
        var q = occNorm(v.trim());
        if (q.length < 2 && !/^\d/.test(q))
            return null;
        var t = q.split(/\s+/);
        return MS.F.rows.map(function (r) { var nm = occNorm(r[0] + ' ' + r[1]), kw = (r[3] || '').split(';'), sc = t.every(function (w) { return nm.indexOf(w) >= 0; }) ? (r[0].indexOf(t[0]) === 0 || occNorm(r[1]).indexOf(t[0]) === 0 ? 0 : 1) : 9, mk = ''; if (sc > 1) {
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
            return '';
        return top ? 'FEOR ' + f[0] + ' · országos bruttó átlag (' + MS.F.year + '): <b>' + ft(f[2]) + '</b> – a térkép ezzel becsül; a PDF 2. oldalán foglalkozás-elemzés is lesz.'
            : 'Országos átlag (' + MS.F.year + '): <b>' + ft(f[2]) + '</b> – az országos átlag ' + Math.round(ratio() * 100) + '%-a. A térkép ezzel az aránnyal <b>becsül</b>; alsó korlát: ' + (f[0].charAt(0) === '9' ? 'minimálbér' : 'garantált bérminimum') + '.';
    }
    function occSync() { occTxt(); OCCW.forEach(function (w) { w.inp.value = MS.feor ? (w.top ? MS.feor[1] : MS.feor[0] + ' – ' + MS.feor[1]) : ''; w.x.hidden = !MS.feor; w.ls.hidden = true; w.inp.setAttribute('aria-expanded', 'false'); w.info.innerHTML = occInfoTxt(w.top); }); }
    function occTxt() {
        var el = $('feorTxt');
        if (!el)
            return;
        var f = MS.feor;
        if (!f) {
            el.innerHTML = '<div class="ft0">Válassz foglalkozást: itt jelenik meg, mitől függ a bér az adott foglalkozásban, és miért tér el területenként.</div>';
            return;
        }
        loadAux('feortxt', function () {
            var T = window.__T && window.__T.feortxt;
            if (!T || MS.feor !== f)
                return;
            var tx = T.O[f[0]] || T.G[f[0].slice(0, 2)] || '', pub = T.P.indexOf(f[0]) >= 0 || T.P.indexOf(f[0].slice(0, 2)) >= 0;
            el.innerHTML = '<div class="ft1">Mitől függ a bér? <span>' + f[1] + ' · FEOR ' + f[0] + '</span></div><p>' + tx + '</p>' + (pub ? '<p class="ftn">Bértáblás foglalkozás: a valós területi különbség kisebb, mint amit a térkép arányos becslése mutat.</p>' : '') + '<p class="ftn">Általános jellemzés, nem a munkahelyed adata. Részletes elemzés a PDF 2. oldalán.</p>';
        });
    }
    function occSet(r, silent) { MS.feor = r || null; OCC = r ? r[0] : ''; occSync(); try {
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
        var inp = $(id + 'In'), ls = $(id + 'List'), x = $(id + 'X'), info = $(id + 'Info'), hit = [], cur = -1, w = { inp: inp, ls: ls, x: x, info: info, top: top };
        OCCW.push(w);
        function show() {
            var v = inp.value;
            if (MS.feor && v === (top ? MS.feor[1] : MS.feor[0] + ' – ' + MS.feor[1])) {
                ls.hidden = true;
                return;
            }
            occLoad(function () {
                if (!MS.F)
                    return;
                var h = occSearch(v);
                if (h === null) {
                    ls.hidden = true;
                    inp.setAttribute('aria-expanded', 'false');
                    return;
                }
                hit = h;
                cur = -1;
                ls.innerHTML = hit.length ? hit.map(function (r, i) { return '<div class="oi" role="option" data-i="' + i + '"><b>' + (r.mk ? r.mk : r[1]) + '</b><span>' + (r.mk ? r[1] + ' · ' : '') + 'FEOR ' + r[0] + ' · országos átlag ' + ft(r[2]) + '</span></div>'; }).join('') : '<div class="oi none">Nincs találat – próbálj rövidebb szórészletet, vagy írd be a FEOR-kódot.</div>';
                ls.hidden = false;
                inp.setAttribute('aria-expanded', 'true');
            });
        }
        function pick(r) { occSet(r); inp.blur(); }
        listen(inp, 'input', function () { x.hidden = !inp.value && !MS.feor; show(); });
        listen(inp, 'focus', function () { occLoad(function () { }); if (MS.feor && inp.value)
            inp.select(); show(); });
        listen(inp, 'keydown', function (e) { var it = ls.querySelectorAll('.oi[data-i]'); if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            e.preventDefault();
            if (ls.hidden)
                show();
            cur = Math.max(0, Math.min(it.length - 1, cur + (e.key === 'ArrowDown' ? 1 : -1)));
            it.forEach(function (z, i) { z.classList.toggle('on', i === cur); });
            if (it[cur])
                it[cur].scrollIntoView({ block: 'nearest' });
        }
        else if (e.key === 'Enter') {
            e.preventDefault();
            if (!ls.hidden && hit[cur < 0 ? 0 : cur])
                pick(hit[cur < 0 ? 0 : cur]);
        }
        else if (e.key === 'Escape') {
            ls.hidden = true;
            occSync();
        } });
        listen(inp, 'blur', function () { trackTimeout(function () { if (document.activeElement === inp)
            return; ls.hidden = true; if (!inp.value.trim()) {
            if (MS.feor)
                occSet(null);
        }
        else
            occSync(); }, 150); });
        listen(ls, 'pointerdown', function (e) { var o = e.target.closest('.oi[data-i]'); if (o) {
            e.preventDefault();
            pick(hit[+o.dataset.i]);
        } });
        x.onclick = function () { occSet(null); inp.focus(); };
        return w;
    }
    function mapCtlInit() { occWidget('feor', false); if (window.__occQ)
        occLoad(function () { var r = MS.F && MS.F.rows.filter(function (z) { return z[0] === window.__occQ; })[0]; if (r)
            occSet(r, true); }); }
    function occInit() { occWidget('occ', true); }
    var OCC = '';
    function mapFocus(m) { if (!m)
        return; MAP.megye = m; MAP.lvl = 1; drawMap(); }
    listen(document, 'click', function (e) {
        var t = e.target, b = t.closest && t.closest('#crumb button,#maplabel [data-l]');
        if (b) {
            MAP.lvl = +b.dataset.l;
            drawMap();
            return;
        }
        if (MAP.moved && t.closest && t.closest('#map')) {
            MAP.moved = false;
            return;
        }
        if (t.id === 'map') {
            if (MAP.lvl > 0) {
                MAP.lvl--;
                drawMap();
            }
            return;
        }
        if (t.matches && t.matches('#map path[data-i]') && MAP.cur) {
            var p = MAP.cur[+t.dataset.i].properties, N = MAP.curN;
            if (MAP.lvl === 0) {
                var bpst = (N === 'megye' && p.n === 'Budapest') || p.m === 'Budapest' || (N !== 'megye' && p.n === 'Budapest');
                if (bpst) {
                    MAP.megye = 'Budapest';
                    MAP.lvl = 1;
                    drawMap();
                    return;
                }
                if (N === 'megye') {
                    MAP.megye = p.n;
                    MAP.lvl = 1;
                }
                else if (N === 'jaras') {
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
            else if (MAP.lvl === 1 && N === 'jaras') {
                MAP.jaras = p.n;
                MAP.lvl = 2;
                drawMap();
            }
        }
    });
    listen(document, 'mousemove', function (e) { var t = e.target, tip = $('tip'); try {
        tipMove(e, t, tip);
    }
    catch (x) {
        tip.style.display = 'none';
    } });
    function tipMove(e, t, tip) {
        if (t.matches && t.matches('#map path[data-i]') && MAP.cur) {
            var p = MAP.cur[+t.dataset.i].properties, N = MAP.curN;
            var title = p.n + (N === 'jaras' ? ' járás' : ''), sub = N === 'telep' ? (p.j && p.j !== ' ' ? p.j + ' járás, ' : '') + (p.m && p.m !== ' ' ? p.m + ' megye' : '') : N === 'jaras' ? p.m + ' megye' : N === 'bp' ? 'Budapest (2026. jan.–szept.)' : '';
            tip.style.display = 'block';
            tip.style.left = Math.min(e.clientX + 12, window.innerWidth - 250) + 'px';
            tip.style.top = (e.clientY + 12) + 'px';
            var y25 = N === 'bp' ? null : p.v, j25 = v25j(p, N), y26 = v26(p, N), jr = N === 'telep' ? ' (járási adat)' : '', T2 = '';
            T2 += (y25 != null ? '<br>2025 (KSH, tény): <b>' + ft(y25) + '</b>' : (N === 'bp' ? '<br>2025: kerületi adat nincs' : '<br>2025: nincs közölt adat'));
            if (y26 != null) {
                T2 += '<br>2026. jan–szept.' + jr + ': <b>' + ft(y26) + '</b>';
                var base = N === 'bp' ? null : (N === 'telep' ? j25 : y25);
                if (base)
                    T2 += '<br>változás' + (N === 'telep' ? ' (járás)' : '') + ': <b class="' + (y26 >= base ? 'up' : 'dn') + '">' + (y26 >= base ? '+' : '−') + Math.abs((y26 / base - 1) * 100).toFixed(1).replace('.', DECIMAL_SEP) + '%</b> <span style="color:#96a8a0">(2026 december nélkül)</span>';
            }
            else if (N === 'megye')
                T2 += '<br><span style="color:#96a8a0">2026: járásonként érhető el</span>';
            if (MS.feor) {
                var e25 = y25 != null ? est(y25, 2025) : null, e26 = y26 != null ? est(y26, 2026) : null, r1 = function (v) { return 'kb. ' + ft(Math.round(v / 1000) * 1000); };
                T2 += '<br><b style="color:#79e5b3">becsült – ' + MS.feor[1] + ':</b>' + (e25 != null ? '<br>&nbsp;2025: <b style="color:#79e5b3">' + (floored(y25, 2025) ? ft(e25) : r1(e25)) + '</b>' + (floored(y25, 2025) ? ' (alsó korlátra emelve)' : '') : '') + (e26 != null ? '<br>&nbsp;2026. jan–szept.' + jr + ': <b style="color:#79e5b3">' + (floored(y26, 2026) ? ft(e26) : r1(e26)) + '</b>' + (floored(y26, 2026) ? ' (alsó korlátra emelve)' : '') : '');
            }
            tip.innerHTML = '<b>' + title + '</b>' + (sub ? '<br>' + sub : '') + T2 + (p.p != null ? '<br>lakónépesség (2022): ' + grp(p.p) + ' fő' : '');
        }
        else
            tip.style.display = 'none';
    }
    MAP.v = { x: 0, y: 0, w: 1000, h: 620 };
    MAP.moved = false;
    function setView() { var v = MAP.v, m = $('map'); m.setAttribute('viewBox', v.x.toFixed(1) + ' ' + v.y.toFixed(1) + ' ' + v.w.toFixed(1) + ' ' + v.h.toFixed(1)); m.style.touchAction = v.w < 999 ? 'none' : 'pan-y'; }
    function svgPt(cx, cy) { var m = $('map'), r = m.getBoundingClientRect(), v = MAP.v; return { x: v.x + (cx - r.left) / r.width * v.w, y: v.y + (cy - r.top) / r.height * v.h }; }
    function clampView() { var v = MAP.v; v.x = Math.max(0, Math.min(1000 - v.w, v.x)); v.y = Math.max(0, Math.min(620 - v.h, v.y)); }
    function zoomAt(pt, f) { var v = MAP.v, nw = Math.max(1000 / 14, Math.min(1000, v.w * f)), k = nw / v.w; v.x = pt.x - (pt.x - v.x) * k; v.y = pt.y - (pt.y - v.y) * k; v.w = nw; v.h = nw * .62; clampView(); setView(); }
    function panBy(dx, dy) { var m = $('map'), r = m.getBoundingClientRect(), v = MAP.v; v.x -= dx / r.width * v.w; v.y -= dy / r.height * v.h; clampView(); setView(); }
    (function () {
        var m = $('map'), drag = null, pin = null;
        listen(m, 'wheel', function (e) { e.preventDefault(); zoomAt(svgPt(e.clientX, e.clientY), e.deltaY < 0 ? 1 / 1.2 : 1.2); }, { passive: false });
        listen(m, 'mousedown', function (e) { if (e.button !== 0)
            return; drag = { x: e.clientX, y: e.clientY, mv: false }; });
        listen(window, 'mousemove', function (e) { if (!drag)
            return; var dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (!drag.mv && Math.abs(dx) + Math.abs(dy) < 5)
            return; if (MAP.v.w >= 999)
            return; drag.mv = true; MAP.moved = true; panBy(dx, dy); drag.x = e.clientX; drag.y = e.clientY; });
        listen(window, 'mouseup', function () { drag = null; trackTimeout(function () { MAP.moved = false; }, 0); });
        function d2(t) { var a = t[0], b = t[1]; return Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY); }
        function c2(t) { return { x: (t[0].clientX + t[1].clientX) / 2, y: (t[0].clientY + t[1].clientY) / 2 }; }
        listen(m, 'touchstart', function (e) { MAP.moved = false; if (e.touches.length === 2) {
            pin = { d: d2(e.touches), c: c2(e.touches) };
            MAP.moved = true;
        }
        else if (e.touches.length === 1) {
            drag = { x: e.touches[0].clientX, y: e.touches[0].clientY, mv: false, touch: true };
        } }, { passive: true });
        listen(m, 'touchmove', function (e) {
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
        listen(m, 'touchend', function (e) { if (e.touches.length < 2)
            pin = null; if (!e.touches.length) {
            drag = null;
            trackTimeout(function () { MAP.moved = false; }, 350);
        } }, { passive: true });
    })();
    function fitTtl() { var t = byId('ttl'); if (!t)
        return; var s = t.firstChild; s.style.fontSize = '100px'; var w = t.clientWidth - 8, sw = s.getBoundingClientRect().width; if (sw > 0) {
        var f = 100 * w / sw;
        if (f < 12) {
            f = 12;
            t.style.whiteSpace = 'normal';
            s.style.display = 'inline';
        }
        else {
            t.style.whiteSpace = 'nowrap';
            s.style.display = 'inline-block';
        }
        s.style.fontSize = f + 'px';
    } }
    function globeInit() {
        var w = window, d = document, cv = d.querySelector('.globe canvas');
        if (cv && cv.getContext) {
            var noMotion = false;
            var LAND = '3r4s2v4r4b4r3f4q2i4p3z4p5f4o324o3m4n2q4n464m804m1t4m2e4l3u4l7o4l4e4k3i4j7b4j2l4j424j7v4j1p4j6z4i8f4i294i3p4i7j4i8z4h2t4h494h834h1w4h5q4h764g8n4g3x4g7r4g974g314f0o4f8b4f244f5y4f9r4f7e4f184f8v4f2o4e6i4e454e7y4e1s4e5l4e9f4e0v4e8i4e2c4e9z4d3s4d7m4d1f4d924d6p4d0j4d864d1z4d5t4d9m4c794c134c8q4c2j4c6d4c064c7t4c1n4c5g4c9a4c334c6x4b0q4b4k4b8d4b274b9u4b3o4b7h4b1b4b8y4b6l4b814a1v4a5o4a9i4a754a0y4a8l4a2f4a684a7p4a1i4a5c4a95496s490m49894922495w499p497c4916498t496g497w481q489d4870480t488g482a4863483q487k481d48574790476n470h4784471y475r479l47784711478o476b477s461l465f46984632466v460p468c4625465z467f4619468w466j457z451t4573458j452d4566457n451g452x446q44874420445u447a448r446e447v441o4335436y438f43284362437i431c436m4382421w425p429j4276428m422g4269427q421j425d4230426t428a4123415x417d412n416h417x411r415k419e41384171418i402b4065407l401f402v406p4085401z405s403f4079408p3z2j3z6c3z7t3z1m3z5g3z333z6w3z8d3z263z603z7g3z8x3z2q3y6k3y803y1u3y5n3y3a3y743y4r3y8k3y2e3y673y7o3y1i3y5b3y2y3y6s3y883x223x5v3x7c3x4z3x8s3x2m3x6f3x7w3x1p3x5j3x363x6z3x8g3w293w633w7j3w563w903w2t3w6n3w833w1x3w5q3w773w8n3w2h3w6a3v7r3v1k3v5e3v313v6u3v8b3v243v5y3v7f3v523v8v3v2p3v6i3v7z3u1s3u5m3u723u8j3u2c3u663u7m3u593u2w3u6q3u863u203u5t3u7a3t8q3t2k3t6d3t7u3t1n3t5h3t343t6x3t8e3t273t7h3t543t2r3s6l3s823s1v3s5p3s3c3s753s8m3s2f3s693s7p3s5c3s2z3s6t3s893r233r7d3r503r2n3r6g3r7x3r1q3r5k3r373r703r8h3r2a3r643r7k3q573q2u3q6o3q843q1y3q5r3q783q8p3q2i3q7s3q1m3q6w3p8c3p263p7g3p533p8w3p2q3p6j3p803p1t3p5n3p733p8k3p2d3p673o7n3o2x3o6r3o873o213o7b3o4y3o2l3o7v3o1o3o6z3n8f3n293n7j3n2t3n6m3n833n1w3n763n4t3n2g3n6a3m7q3m1k3m6u3m8a3m243m5x3m7e3m2o3m6h3m7y3m1r3m5l3m713l8i3l2b3l653l7m3l2w3l6p3l863l1z3l5t3l793l4w3l2j3l6d3l7t3k1n3k5g3k6x3k273k603k7h3k2r3k6k3k813k1u3k743k4r3j8l3j2e3j683j7o3j6s3j883j223j5w3j7c3j8t3j2m3j6g3j7w3j1q3j703i2a3i633i7k3i573i2u3i6n3i843i1x3i773i4u3i2h3i6b3i7r3h6v3h253h7f3h523h8v3h2p3h6i3h7z3h1t3h733h2d3g663g7n3g5a3g6q3g873g203g7a3g4x3g2k3g6e3g7u3g6y3f283f613f7i3f553f2s3f6l3f823f1v3f753f4t3f8m3f2g3f693f7q3e5d3e6t3e8a3e233e7d3e503e2n3e6h3e7x3e5k3e713e2b3e643d7l3d583d6o3d853d1y3d5s3d783d4v3d2i3d6c3d7s3d5f3d6w3d8d3c263c603c7g3c533c2q3c6k3c803c5n3c743c4r3c2e3c673c7o3c5b3c6r3b883b213b5v3b7b3b4y3b6f3b7v3b5i3b6z3b293b623b7j3b563b6n3a833a1x3a5q3a773a4u3a6a3a7r3a5e3a6u3a8b3a243a7e3a51396i397y395l3972394p3965397m3959396p3986391z395t397a384x386d387u385h386x38273861387h3854382r3881385o3875374s3768377p375c37893722375w377c374z377x375k3770364n362a3664367k3657362u3684361y365r3678364v366b367s365f3625355z357f3552352p356j357z355m3573354q3567357n355a345u347b344y346e347v345i346y344l34283455336m3382335p3376334t3369337q335d3324335x337e3351336h327y325l3271324o322b3265327l3258325s3279324w322j316c317t315g312631603154316k315o3174314r3168307o305b302y305v304z306f307w305j304m302930562z5r2z772z4u2z2h2z6b2z7r2z5e2z5y2z522y7z2y5m2y722y4p2y2c2y592y5t2y4x2x2k2x6d2x7u2x5h2x4l2x612x552x5p2x752w4s2w692w5c2w5w2w502w2n2w7x2w5k2w4o2v642v582v5s2v782v4v2v5f2v5z2u532u802u5n2u732u4q2u672u5a2u5v2t4y2t6f2t7v2t5i2t4m2t622t562t5q2t762s4t2s6a2s5d2s5x2s512s2o2s7y2s5l2s382s4p2r652r592r5t2r4w2r6d2r5g2r332r602q542q2r2q5o2q3b2q4s2q682q5c2q2z2q5w2q4z2p5j2p362p8g2p632p572p5r2p3e2p4u2o6b2o5f2o322o5z2o5m2o392o662n5a2n2x2n5u2n3h2n4x2n7u2n5h2n342n622m5p2m3c2m692m7q2m5d2m302m5x2m3k2m5k2l372l642l2v2l852l5s2l3f2l5g2k332k602k5n2k3a2k8k2k672j5b2j2y2j882j5v2j3i2j5j2j362j8g2j632j2t2i832i5q2i3d2i5e2i312i5y2i3l2i5m2h392h662h592h2w2h862h5t2h3g2h7u2g5h2g342g612g3o2g2r2g5o2g3b2g5c2f2z2f5w2f3j2f8t2f7x2f5k2f372f642f3r2f2u2e5r2e3e2e5f2e322e8c2e5z2e3m2e8w2e5n2d3a2d3u2d2x2d5u2d3h2d5i2c352c622c3p2c8z2c2t2c5q2c3d2c3x2c5d2b302b5x2b3k2b5l2b382b3s2b922b2v2a5s2a3f2a402a5g2a332a602a3n2a8x2a5o293b293v292y295v293i295j2836288g2863283q285r283e283y285e2831275y273l275m2739273t272x275u263h265h26342661263o268y265p253c253w252z255x253k255k24372464243r245s243f248p246c245f2332235z233m235n233a238k233u232y225v223i228s225i22352262223p228z225q213d218n216a215e2131215y213l218v215l2038208i203s205t203g208q206d205h1z341z3o1z8y1z5o1z3b1z8l1z3v1y5w1y3j1y8t1y5j1y361y8g1y3r1x911x5r1x9l1x3e1x8o1x6b1x5f1x8c1x5z1x3m1x8w1w5m1w391w8j1w3t1w931w871w5u1w3h1w8r1v5i1v351v8f1v3p1v8z1v5p1v3c1u8m1u691u961u8a1u5x1u3k1u8u1u5l1u381t8i1t921t5s1t3f1t8p1t5g1t331s8d1s3n1s8x1s5n1s3a1s8l1s951r881r5v1r3i1r8s1r5j1r361r8g1r901q5q1q3d1q8n1q981q311q8b1q3l1p8v1p5m1p391p8j1p931p5t1o3g1o8q1o341o8e1o8y1o5p1n3c1n8m1n961n891n3j1n8t1n5k1m371m8h1m911m5s1m3f1m321l8c1l8w1l5n1l3a1k941k871k3h1k8r1k351j8z1j3d1j301i381i921h331g8x1g3b1g361e9x1e311d931c341b301a9q1a33182y1631142z10370z';
            var ctx = cv.getContext('2d'), pts = [], RAD = Math.PI / 180, i;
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
            var ring = function (p, k, beat, col, a, r0, r1) { ctx.strokeStyle = col.replace('A', ((1 - beat) * a * p[2]).toFixed(2)); ctx.lineWidth = 1.6 * k; ctx.beginPath(); ctx.arc(p[0], p[1], k * (r0 + r1 * beat), 0, 6.2832); ctx.stroke(); };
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
                ctx.strokeStyle = 'rgba(123,230,180,0.13)';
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
                    return; ctx.fillStyle = 'rgba(231, 199, 122, ' + (0.3 + 0.7 * p[2]).toFixed(2) + ')'; ctx.beginPath(); ctx.arc(p[0], p[1], k * (1.1 + 1.25 * p[2]), 0, 6.2832); ctx.fill(); });
                var beat = noMotion ? 0.5 : (now % 2200) / 2200, hp;
                hp = P(BUD);
                if (hp[2] > 0.05) {
                    ring(hp, k, beat, 'rgba(66, 214, 128, A)', 0.85, 5, 14);
                    ctx.fillStyle = '#ffffff';
                    ctx.beginPath();
                    ctx.arc(hp[0], hp[1], k * 4.6, 0, 6.2832);
                    ctx.fill();
                    ctx.fillStyle = '#1fc46a';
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
                box.style.setProperty('--gx', '0px');
                box.style.setProperty('--gy', '0px');
                var r = box.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, hh = r.width * ZOOM / 2;
                var navEl = d.querySelector('.logobar');
                var top = (navEl && getComputedStyle(navEl).position === 'sticky' ? navEl.getBoundingClientRect().bottom : 0) + 10;
                var vw = d.documentElement.clientWidth, vh = w.innerHeight, m = 10;
                var dx = Math.min(0, vw - m - (cx + hh)) + Math.max(0, m - (cx - hh));
                var dy = Math.min(0, vh - m - (cy + hh)) + Math.max(0, top - (cy - hh));
                box.style.setProperty('--gx', Math.round(dx) + 'px');
                box.style.setProperty('--gy', Math.round(dy) + 'px');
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
                    box.classList.add('is-big');
                }
                else {
                    box.classList.remove('is-big');
                    box.style.setProperty('--gx', '0px');
                    box.style.setProperty('--gy', '0px');
                    resTimer = trackTimeout(function () { resBig = false; size(); kick(); }, 450);
                }
                kick();
            };
            var down = function (e) {
                if (e.button !== undefined && e.button > 0)
                    return;
                drag = { id: e.pointerId, x: e.clientX, y: e.clientY, t: e.timeStamp, v: 0, sx: e.clientX, sy: e.clientY, t0: e.timeStamp, far: false };
                vel = 0;
                box.classList.add('is-drag');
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
                var idle = e.timeStamp - drag.t > 120, tap = !drag.far && e.type === 'pointerup' && e.timeStamp - drag.t0 < 450;
                vel = noMotion || idle ? BASE : Math.max(-0.02, Math.min(0.02, drag.v));
                drag = null;
                box.classList.remove('is-drag');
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
                box.classList.add('can-drag');
                listen(box, 'pointerdown', down);
                listen(box, 'pointermove', move);
                listen(box, 'pointerup', up);
                listen(box, 'pointercancel', up);
                listen(d, 'pointerdown', function (e) { if (big && !box.contains(e.target))
                    setBig(false); });
                listen(d, 'keydown', function (e) { if (big && (e.key === 'Escape' || e.key === 'Esc'))
                    setBig(false); });
            }
            listen(w, 'resize', function () { if (big)
                place(); size(); kick(); });
            listen(d, 'visibilitychange', kick);
            if ('IntersectionObserver' in w)
                trackIntersectionObserver(function (e) { on = e[0].isIntersecting; if (on)
                    kick(); }).observe(cv);
            kick();
        }
    }
    function enhance() {
        var auto = location.search.indexOf('auto=1') >= 0;
        if (auto)
            host.classList.add('auto');
        if ('IntersectionObserver' in window && location.search.indexOf('noanim') < 0) {
            host.classList.add('js');
            var els = document.querySelectorAll('#app>*');
            els.forEach(function (e) { e.classList.add('rv'); });
            var io = trackIntersectionObserver(function (es) { es.forEach(function (x) { if (x.isIntersecting && (x.intersectionRatio >= .06 || x.intersectionRect.height >= innerHeight * .25)) {
                x.target.classList.add('in');
                io.unobserve(x.target);
            } }); }, { threshold: [0, .02, .06], rootMargin: '0px 0px -4% 0px' });
            els.forEach(function (e) { io.observe(e); });
        }
        $('totop').onclick = function () { if (location.search.indexOf('auto=1') >= 0) {
            $('top').scrollIntoView({ behavior: 'smooth', block: 'start' });
            try {
                parent.postMessage({ type: 'xlnt-salary-top' }, '*');
            }
            catch (e) { }
        }
        else
            window.scrollTo({ top: 0, behavior: 'smooth' }); };
        globeInit();
        fitTtl();
        listen(window, 'resize', fitTtl);
        if (document.fonts && document.fonts.load) {
            document.fonts.load('20px Inter').then(fitTtl);
            document.fonts.ready.then(fitTtl);
        }
    }
    var NOTES = [
        '<b>Munkáltatói oldal.</b> A „Munkáltatói adatokkal együtt” kapcsolóval a lépésenkénti táblában a munkáltató közterhe (13% szociális hozzájárulási adó, 10% kiva vagy egyik sem), a munkáltatói összköltség és az állam teljes közteherbevétele is megjelenik. A szocho- és kivakedvezményeket (pl. munkaerőpiacra lépők, megváltozott munkaképességűek) nem számoljuk. A „Dolgozó nyugdíjas” jelölő mellett munkáltatói közteherrel nem számolunk: saját jogú nyugdíjas munkavállaló után a munkáltató nem fizet szociális hozzájárulási adót (Szocho tv. 5. § (1) g)). A saját jogú nyugdíjas munkavállaló bére nem képez Tbj. szerinti járulékalapot, ezért nem része a kiva alapjának (Katv. 20. § (2) a); Tbj. 4. § 11., 6. § (1)). A Magyar Közlöny 2026/183. számában kihirdetett törvények a 13%-os szocho- és a 10%-os kivakulcsot nem módosítják.',
        '<b>Medián.</b> A medián az a bér, amelynél ugyanannyian keresnek többet, mint kevesebbet; a kiugró fizetések nem torzítják, ezért jobban mutatja az „átlagos” keresetet, mint az átlag. A 2026-os bruttó csúszkán szürke háromszög jelzi (KSH, 2026. szeptember: 615 500 Ft).',
        '<b>Munkáltatói terhek.</b> A bruttó bér után a munkáltató általános szabályok szerint 13% szociális hozzájárulási adót, kisvállalati adó (kiva) hatálya alatt 10% kivát fizet, de nem minden esetben: vannak mentesített és kedvezményes alapok is. Ezeket a kalkulátor nem számolja.',
        '<b>Adójóváírás nem jár</b> minden jövedelem után. Az Szja tv. 33. §-a (2027.01.01-től hatályos) csak a 3. § 21. pont szerinti „bér” után adja, ezért általában nem jár például a társas vállalkozás tagjának (tag-ügyvezető) megbízási díjára, a személyesen közreműködő tag díjára, az egyéni vállalkozó kivétjére vagy átalányadózású jövedelmére, az őstermelői és a megbízási jogviszonyból származó jövedelemre. A kört az Szja tv. 3. § 21. és 57. pontja (az 57. pont 2027.01.01-től hatályos szövege) és a kapcsolódó törvények határozzák meg; ilyenkor a 2027-es oszlopban a „Jogosult vagyok az adójóváírásra” jelölőt kapcsold ki.',
        '<b>Jogszabályi alap.</b> 2027: az egyes törvényeknek a családokat érintő kedvezmények átalakítását és az adójóváírás bevezetését érintő módosításáról szóló 2026. évi LXXVII. törvény (Magyar Közlöny 2026/183., 2026. november 30.; elfogadta az Országgyűlés 2026. november 24-én; hatályba lép 2027. január 1-jén, 22. §), az általa megállapított, 2027.01.01-től hatályos Szja tv. 33–44. §, 48–49. § és 116. §. 2026: az Szja tv. 2026.12.31-ig hatályos szövege, valamint a 2025. évi XIII., XIV., XV. és XVI. törvény (2026.12.31-ig hatályos; a 2026. évi LXXVII. törvény 21. §-a hatályon kívül helyezi, 23. §-a szerint a 2026. évi adókötelezettségre még alkalmazni kell). A 2027-es minimálbér (347 000 Ft) és garantált bérminimum (396 000 Ft) a bérmegállapodás szerinti tervezett érték, kormányrendelet még nincs. A 25 év alatti kedvezmény plafonjához használt bruttó átlagkereset 2026: 715 765, 2027: 745 500 Ft.',
        '<b>Nem szerepel</b> a számításban: tevékenységi (őstermelői) kedvezmény, más adóelőleg-alapot érintő juttatások, adómentes vagy különadózó (pl. cafeteria, osztalék) jövedelmek, a tb-járulék felső korlátja és az egyéb levonások (pl. szakszervezeti tagdíj, letiltás).',
        '<b>Térkép – adatok.</b> A színezés a KSH TIMEA 2025-ös, lakcím szerinti, településig lebontott tényadata. Erre rétegként kerül a KSH Monitor 2026. január–szeptemberi, lakóhely szerinti járási bruttó átlagkeresete (előzetes) és a 2025-höz mért változás; a 2026-os adat december nélküli, ezért a változás alulbecsülheti a béremelkedést. A foglalkozásszűrő becslés: a terület átlagát a foglalkozás országos 2025-ös átlagkeresetének és az országos átlagnak (705 008 Ft, KSH STADAT 20.2.1.49) az arányával szorozzuk, alsó korlátja a minimálbér (FEOR 9) vagy a garantált bérminimum; a KSH foglalkozás × terület bontású keresetet nem közöl, ezért a valós helyi bér ettől eltérhet. Álláshirdetési béreket nem használunk: ingyenes, hivatalos, járási bontású forrás nincs. ' + '<b>Ábrák és térkép.</b> A térkép színe a KSH TIMEA 2025. évi, lakóhely szerinti bruttó átlagkeresete (teljes munkaidőben foglalkoztatottak); a budapesti kerületek a KSH Monitor 2026. január–szeptemberi lakóhely szerinti adatát mutatják, ami más időszak, ezért az országos adattal nem közvetlenül összevethető. A népességszám a 2022. évi népszámlálás (2022. október 1.) lakónépessége. A kis településeknél hiányozhat a keresetadat. Az átlagkereset területi átlag, nem a te vagy a munkahelyed bére.',
        '<b>Bevallási sorszámok.</b> A „Sor” oszlopban szereplő számok a 2025. adóévi 25SZJA (2553) bevallás sorai, szemléltetésként: a 26SZJA még nem érhető el, a 2027-es adóév nyomtatványának szerkezete és sorszámai eltérhetnek, mert az új szabályok szerint a kedvezmények adókedvezményként működnek. A bevallási minta nem hivatalos nyomtatvány, nem helyettesíti a NAV bevallási tervezetét.',
        '<b>Diagramok.</b> A diagramok a beállított béred körüli sávot (a 2026-os és 2027-es nettód közül a kisebbik 90%-ától a nagyobbik 110%-áig) mutatják, a bejelölt kedvezményekkel; a bruttó-nettó átváltás számított érték, a levonások egyszerűsített feltételezésein alapul.'
    ];
    var DISC = '<h2>Fontos jogi nyilatkozat</h2><p>Ez a kalkulátor <b>tájékoztató, szemléltető jellegű</b> eszköz. Nem minősül adótanácsadásnak, jogi, könyvelési vagy bérszámfejtési szolgáltatásnak, és <b>nem hivatalos számítás</b>: nem helyettesíti a munkáltató bérszámfejtését, a NAV állásfoglalását vagy a személyre szabott szakmai tanácsot.</p><p>A számítás egyszerűsítő feltételezéseken alapul (pl. egy jogviszony, havi változatlan bér, a bejelölt kedvezmények teljes körű jogosultsága), ezért meghatározott esetekben – így különösen többféle vagy több helyről származó jövedelem, év közbeni jogviszony-változás, a paraméterek (minimálbér, átlagkereset, kedvezmények összege) változása, korábbi időszaki hatások, egyéni körülmények és jogszabály-értelmezési kérdések miatt – <b>hibákat tartalmazhat és/vagy nem teljes körű</b>. A 2027-es értékek a 2026. évi LXXVII. törvény (Magyar Közlöny 2026/183., 2026. november 30.) szövegén, valamint tervezett paramétereken (pl. a 2027-es minimálbér) alapulnak; ez utóbbiak a kormányrendelet megjelenéséig módosulhatnak. Az év végi visszatérítés, a munkáltatói költség, az állami közteherbevétel és az effektív kulcsok becslések; a tényleges összeget a munkáltató bérszámfejtése és az éves szja-bevallás határozza meg. Az adatkezelésről az adatkezelési tájékoztató rendelkezik.</p><p>A kalkulátor használata, az eredmények felhasználása és az azokra alapozott döntések kizárólag a felhasználó felelőssége. Sarinay Dávid EV a jogszabályok által megengedett legteljesebb körben <b>kizár minden felelősséget</b> a kalkulátor használatából vagy használhatatlanságából eredő, közvetlen vagy közvetett kárért, elmaradt haszonért, bírságért, késedelmi pótlékért vagy bármilyen egyéb hátrányért. A tájékoztatás nem ajánlat és nem szerződéses vállalás.</p><p>A térképen és a bevallási mintában megjelenő adatok (KSH bruttó átlagkereset, népszámlálási lakónépesség, 25SZJA sorszámok) tájékoztató jellegűek, a forrásadatok időszaka eltérő lehet, és az adatok pontosságáért, teljességéért, naprakészségéért Sarinay Dávid EV nem vállal felelősséget; a területi átlagok egyedi bérre, a sorszámok a 2027-es nyomtatványra nem vonatkoztathatók.</p><p>Személyes, a konkrét helyzetre szabott számításért kérjük, fordulj adószakértőhöz vagy a munkáltatód bérszámfejtőjéhez. Kapcsolat: xlntbi.hu.</p>';
    var TIPP = '<div class="tipi" aria-hidden="true">💡</div><div><b>Legális bér, teljes nettó-emelés</b><p>Az adójóváírás 2027-től főként a minimálbér környékén hoz érezhető nettó emelkedést. Ez a többlet a munkavállalót illeti. Ha nettó bérben állapodtál meg, figyeld, hogy a 2027-es többlet valóban megjelenik-e a bérjegyzékeden, a bankszámládon, a borítékodban. Ne hagyd, hogy a Neked járó kedvezményeket esetleg a munkáltató nyelje le a jogszabályi változásokkal.</p><p>Minden bérkifizetésnek teljes egészében legálisan kell történnie. Ahol a bér egy része „zsebbe” megy, ott a munkavállaló jár rosszul: kisebb lesz a nyugdíja, a táppénze, a csecsemőgondozási díja és a munkanélküli-ellátása, és nehezebben kap hitelt. Ez azért is fontos, hogy a cégek ne adjanak kisebb bruttó emelést a nettó növekedésre hivatkozva: ha összenyomódnak a bérkülönbségek, gyengül a teljesítményösztönzés, és nőhet a szürkegazdaság.</p><p>Az adójóváírást év közben a munkáltató a havi bérszámfejtésben érvényesíti, de dönthetsz úgy is, hogy év közben nem kéred, és az éves szja-bevallásban egy összegben veszed igénybe – ez a te jogod, és a pénz így is a tiéd lesz. <span class="small">(Az igénylés szabályai: Szja tv. 33. §, 48–49. §, 2027.01.01-től hatályos; a bevallás részleteit a NAV tájékoztatója rögzíti.)</span></p><p>Ha azt tapasztalod, hogy a munkáltató a bér egy részét nem jelenti be, kérj tájékoztatást a NAV-tól (nav.gov.hu, 1819) vagy a munkavédelmi és munkaügyi hatóságtól, foglalkoztatás-felügyeleti hatóságtól, illetve fordulj adószakértőhöz.</p></div>';
    var SRC = [
        ['2026. évi LXXVII. törvény egyes törvényeknek a családokat érintő kedvezmények átalakítását és az adójóváírás bevezetését érintő módosításáról – Magyar Közlöny 2026/183., 2026. november 30. (6648–6660. o.); hatályba lép 2027. január 1-jén – Nemzeti Jogszabálytár', 'https://njt.hu/jogszabaly/2026-77-00-00'],
        ['T/929. sz. törvényjavaslat és a 2026. november 24-én elfogadott T/929/12. egységes javaslat (előzmény) – Országgyűlés', 'https://www.parlament.hu/irom43/00929/00929-0011.pdf'],
        ['1995. évi CXVII. törvény a személyi jövedelemadóról (2026.12.31-ig hatályos szöveg: 3. §, 29/A–29/H. §; 2027.01.01-től hatályos szöveg: 33–44. §, 48–49. §, 116. §) – Nemzeti Jogszabálytár', 'https://njt.hu/jogszabaly/1995-117-00-00'],
        ['2025. évi XIII., XIV., XV. és XVI. törvény (30 év alatti, két-, illetve három gyermeket nevelő anyák kedvezménye; csed, gyed, örökbefogadói díj kedvezménye), 2026.12.31-ig hatályos – Nemzeti Jogszabálytár', 'https://njt.hu'],
        ['Munka Törvénykönyve (2012. évi I. tv.) 139–143. § – bérpótlékok; 437/2015. és 285/2011. Korm. rendelet – napidíj; Tbj. (2019. évi CXXII. tv.) 27., 34., 37. § – Nemzeti Jogszabálytár', 'https://njt.hu'],
        ['NAV: személyi jövedelemadó, kedvezmények, bevallási útmutató (25SZJA, 2553)', 'https://nav.gov.hu/ado/szja'],
        ['KSH TIMEA (TYWN005): bruttó átlagkereset lakcím szerint, 2025 – a térkép színe', 'https://www.ksh.hu/teruleti-idosorok'],
        ['KSH Monitor – Keresetek: járási szintű bruttó átlagkeresetek, 2026. január–szeptember (lakóhely szerint, előzetes) – a térkép 2026-os rétege és a budapesti kerületek', 'https://www.ksh.hu/heti-monitor/keresetek.html'],
        ['KSH STADAT 20.1.1.52: teljes munkaidőben alkalmazásban állók bruttó átlagkeresete foglalkozások (FEOR-08) szerint, 2025 – a foglalkozásszűrő', 'https://www.ksh.hu/stadat_files/mun/hu/mun0208.html'],
        ['KSH STADAT 20.2.1.49: bruttó keresettömeg és létszám, 2025. I–IV. negyedév (országos átlag: 705 008 Ft) – a foglalkozásszűrő aránya', 'https://www.ksh.hu/stadat_files/mun/hu/mun0201.html'],
        ['KSH gyorstájékoztató, Keresetek, 2026. szeptember: bruttó mediánkereset 615 500 Ft – a 2026-os bruttó csúszka szürke jelölője', 'https://www.ksh.hu/gyorstajekoztatok/ker'],
        ['2018. évi LII. törvény a szociális hozzájárulási adóról (13%) – Nemzeti Jogszabálytár', 'https://njt.hu/jogszabaly/2018-52-00-00'],
        ['2012. évi CXLVII. törvény a kisadózó vállalkozások tételes adójáról és a kisvállalati adóról (kiva, 10%) – Nemzeti Jogszabálytár', 'https://njt.hu/jogszabaly/2012-147-00-00'],
        ['KSH 2022. évi népszámlálás: lakónépesség (2022. október 1.)', 'https://nepszamlalas2022.ksh.hu'],
        ['KSH: bruttó átlagkereset (25 év alatti kedvezmény plafonja: 2026: 715 765 Ft, 2027: 745 500 Ft)', 'https://www.ksh.hu'],
        ['Számítás és szerkesztés: XLNT BI', 'https://xlntbi.hu']
    ];
    function texts() { var tp = $('tipp'); if (tp)
        tp.innerHTML = TIPP; $('srcList').innerHTML = SRC.map(function (x) { return '<li>' + x[0] + ' – <a href="' + x[1] + '" target="_blank" rel="noopener">' + (function (u) { u = u.replace(/^https?:\/\//, ''); return u.length > 48 ? u.split('/')[0] + '/…' : u; })(x[1]) + '</a></li>'; }).join(''); $('notes').innerHTML = NOTES.map(function (n) { return '<p style="margin:0 0 8px">' + n + '</p>'; }).join(''); $('discl').innerHTML = DISC; }
    window.__DISC = function () { return DISC.replace(/<h2>.*?<\/h2>/, '').replace(/<\/p><p>/g, '\n\n').replace(/<[^>]+>/g, ''); };
    function crTxt(sh) { var o = opts(27); o.claim = true; var g = G[27], c = calc(o, g, 2027).cr, p = g ? (c / g * 100).toFixed(2).replace('.', DECIMAL_SEP) : (CALC_LANG === 'en' ? '0.00' : '0,00'); return sh ? p + '%' : 'adójóváírás: ' + grp(c) + ' Ft (a bruttó ' + p + '%-a)'; }
    function lateOn() { return S[27].claim !== false && !!S[27].late; }
    function LRnow() { if (!lateOn())
        return null; var o = opts(27); o.claim = true; return lateRefund(o, G[27]); }
    function effNow(y) { var o = opts(y); if (y === 27 && lateOn())
        o.claim = true; var c = calc(o, G[y], y === 26 ? 2026 : 2027), er = empRate(EMP.on ? EMP.t : 'szocho', o.nyug), g = G[y] || 1; return { szja: c.szja / g, emp: (c.szja + c.tb) / g, net: c.net / (g * (1 + er)), er: er }; }
    window.__X33 = { st: function () { return JSON.parse(JSON.stringify({ G: [G[26], G[27]], W: OTH.W, O: OTH })); }, share: function () { return shareParams(); }, setG: function (y, v) { setG(y, v); upd(); } };
    window.__STATE = function () { return { G: G, o26: opts(26), o27: opts(27), a: curNet(26), b: curNet(27), S: S, lr: LRnow(), e26: effNow(26), e27: effNow(27), empT: EMP.on ? EMP.t : 'szocho' }; };
    function loadJs(src) { return new Promise(function (res, rej) { var s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = rej; document.head.appendChild(s); }); }
    function rng(N, M2) {
        var o26 = opts(26), o27 = opts(27), D = chartData(o26, o27, G[26], G[27], N || 80, M2 || 60);
        return { o26: o26, o27: o27, a: D.a, b: D.b, nLo: D.nLo, nHi: D.nHi, gLo: D.gLo, gHi: D.gHi, D: D };
    }
    var BAD_SUB = ['kurva', 'geci', 'picsa', 'faszfej', 'fasszop', 'faszkal', 'bazdmeg', 'bazmeg', 'kibasz', 'megbasz', 'baszd', 'baszod', 'baszik', 'baszta', 'buzi', 'buzeran', 'kocsog', 'szarhazi', 'szarjan', 'szopjal', 'szopj', 'szopd', 'nyalj', 'csicska', 'hulye', 'agyatlan', 'retkes', 'rohad', 'dogelj', 'dogoljon', 'anyad', 'anyadat', 'kurafi', 'kurvaanyad', 'fuck', 'shit', 'bitch', 'cunt', 'nigg', 'fagg', 'whore', 'slut', 'pussy', 'asshole', 'arsehole', 'bastard', 'dickhead', 'motherf', 'wanker', 'twat', 'blowjob', 'handjob', 'cumshot', 'porn', 'pedo', 'rapist', 'nazi', 'hitler', 'nyilas', 'szalasi', 'stalin', 'sztalin', 'heilh', 'siegh', 'kkk', 'isis', 'alqaeda', 'bongyor', 'genyo', 'kommunista', 'fideszes', 'fidesz', 'magyarpeter', 'jobbik', 'mihazank', 'mszp', 'momentum', 'lmp', 'sorosz', 'soros', 'allahu', 'dzsihad', 'jihad', 'antikrisztus', 'sataniz', 'sotanista', 'szentlelek', 'kurvaisten', 'istenverte'];
    var BAD_TOK = ['fasz', 'faszom', 'faszt', 'faszos', 'pina', 'pinat', 'pinaja', 'szar', 'szarok', 'szart', 'szaros', 'szarzsak', 'geci', 'cock', 'dick', 'cum', 'tits', 'tit', 'rape', 'nazi', 'tiszas', 'dk', 'kdnp', 'mkkp', 'fkgp', 'ndk'];
    function norm(s) {
        s = String(s || '').toLowerCase();
        var map = { '0': 'o', '1': 'i', '3': 'e', '4': 'a', '5': 's', '7': 't', '8': 'b', '9': 'g', '@': 'a', '$': 's', '!': 'i', '|': 'i', '€': 'e', '+': 't', 'ß': 'ss' };
        s = s.replace(/[0134578@$!|€+9ß]/g, function (c) { return map[c] || c; });
        s = s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ő/g, 'o').replace(/ű/g, 'u');
        return s;
    }
    function badNick(raw) {
        var n = norm(raw);
        if (!n.trim())
            return false;
        var squash = n.replace(/[^a-z]/g, '').replace(/(.)\1+/g, '$1');
        var squash2 = n.replace(/[^a-z]/g, '');
        for (var i = 0; i < BAD_SUB.length; i++) {
            var w = BAD_SUB[i], wc = w.replace(/(.)\1+/g, '$1');
            if (squash2.indexOf(w) >= 0 || (wc.length >= 5 && squash.indexOf(wc) >= 0))
                return true;
        }
        var toks = n.split(/[^a-z]+/).filter(Boolean);
        for (var j = 0; j < toks.length; j++) {
            var t = toks[j], t1 = t.replace(/(.)\1+/g, '$1');
            for (var k = 0; k < BAD_TOK.length; k++) {
                var w2 = BAD_TOK[k];
                if (t === w2 || t1 === w2.replace(/(.)\1+/g, '$1'))
                    return true;
                if (/^(fasz|geci)/.test(w2) && t.indexOf(w2) === 0)
                    return true;
            }
        }
        return false;
    }
    function nickForPdf() { var v = ($('nick').value || '').trim(); return badNick(v) ? 'Becenév' : v; }
    function imgData(src) { return new Promise(function (res) { var im = new Image(); im.onload = function () { try {
        var c = document.createElement('canvas');
        c.width = im.naturalWidth;
        c.height = im.naturalHeight;
        var x = c.getContext('2d');
        x.fillStyle = '#ffffff';
        x.fillRect(0, 0, c.width, c.height);
        x.drawImage(im, 0, 0);
        res({ d: c.toDataURL('image/png'), w: c.width, h: c.height });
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
    } loadAux('feortxt', function () { res(0); }); }); }); }
    function occRegion(T) {
        var nm = null, v = null, src = '';
        if (MAP.lvl >= 2 && MAP.jaras && T.j[MAP.jaras]) {
            nm = MAP.jaras + ' járás (' + T.j[MAP.jaras][0] + ' megye)';
            v = T.j[MAP.jaras][1];
            src = 'a térképen kiválasztott járás';
        }
        else {
            var mg = MAP.megye || ($('stMegye') && $('stMegye').value) || '';
            if (mg && T.m[mg]) {
                nm = mg === 'Budapest' ? 'Budapest' : mg + ' megye';
                v = T.m[mg];
                src = MAP.megye ? 'a térképen kiválasztott terület' : 'a megadott megyéd';
            }
        }
        return nm ? { n: nm, v: v, src: src } : null;
    }
    function occAnalysis() {
        var f = MS.feor, T = window.__T && window.__T.feortxt;
        if (!f || !MS.F || !T)
            return null;
        var nat = MS.F.avg, ra = f[2] / nat, fl = f[0].charAt(0) === '9' ? FLOOR[2025].mw : FLOOR[2025].gm, R = occRegion(T), pub = T.P.indexOf(f[0]) >= 0 || T.P.indexOf(f[0].slice(0, 2)) >= 0, e = R && !pub ? Math.max(R.v * ra, fl) : Math.max(f[2], fl), o26 = opts(26), o27 = opts(27), e6 = Math.max(e, MINW[26]), e7 = Math.max(e, MINW[27]), pos = G[26] / e * 100, eN = calc(o27, e7, 2027).net - calc(o26, e6, 2026).net;
        var A = { f: f, nat: nat, ra: ra, R: R, e: e, e6: e6, e7: e7, pos: pos, eN: eN, pub: pub, fl: fl, txt: T.O[f[0]] || T.G[f[0].slice(0, 2)] || '', low: (R && !pub ? R.v * ra : f[2]) < fl };
        A.posTxt = A.low ? '– mivel az összevetési alap itt a ' + (f[0].charAt(0) === '9' ? 'minimálbér' : 'garantált bérminimum') + ' 2025-ös szintjén van – inkább azt mutatja, hogy a bérek ebben a foglalkozásban és térségben a törvényi minimum közelében mozognak; a pontos összevetéshez érdemes a helyi álláshirdetéseket is megnézni.' : pos < 80 ? 'jóval az átlag alatt van. Ennek oka lehet a kevesebb gyakorlati idő, a kisebb munkáltató, a pótlékok hiánya, vagy az, hogy a munkakör a foglalkozáson belül egyszerűbb feladatokat tartalmaz; érdemes összevetni a helyi álláshirdetésekkel.'
            : pos < 95 ? 'valamivel az átlag alatt van – ez a foglalkozáson belüli szóródás szokásos sávja.'
                : pos <= 105 ? 'nagyjából az átlag körül van.'
                    : pos <= 125 ? 'valamivel az átlag felett van – ez a foglalkozáson belüli szóródás szokásos sávja.'
                        : 'jóval az átlag felett van (pl. hosszabb gyakorlat, nagyobb munkáltató, vezetői vagy speciális feladat, pótlékok).';
        A.regTxt = !R ? 'Területet nem adtál meg, ezért az elemzés az országos adatokkal számol. A térképen egy megyére vagy járásra kattintva, vagy a megyéd megadásával területi becslést is kapsz.'
            : R.n === 'Budapest' ? 'Budapesten a bérszint (minden foglalkozás együtt) az országos átlag ' + Math.round(R.v / nat * 100) + '%-a: itt vannak a nagyvállalati központok, a pénzügyi és informatikai cégek, ezért a legtöbb foglalkozásban magasabb a bér, de a megélhetési költség is.'
                : R.v / nat >= 1.05 ? R.n + ' átlag feletti bérszintű térség (minden foglalkozás együtt az országos átlag ' + Math.round(R.v / nat * 100) + '%-a): jellemzően több itt a nagy ipari vagy szolgáltató munkáltató.'
                    : R.v / nat >= .95 ? R.n + ' bérszintje (minden foglalkozás együtt) az országos átlag közelében van (' + Math.round(R.v / nat * 100) + '%).'
                        : R.n + ' átlag alatti bérszintű térség (minden foglalkozás együtt az országos átlag ' + Math.round(R.v / nat * 100) + '%-a): kevesebb a nagy, magasan fizető munkáltató, több a kisvállalkozás, a mezőgazdasági és a közszféra-állás.';
        if (R && pub)
            A.regTxt += ' Ebben a foglalkozásban azonban a bért nagyrészt országos bértábla vagy illetményrendszer határozza meg, ezért a valós területi különbség kicsi; az összevetéshez ezért a foglalkozás országos átlagát használtuk (a térkép területi becslése ennél nagyobb különbséget mutat).';
        return A;
    }
    function pdfLibs() { return Promise.all([window.jspdf ? 0 : loadJs('/calculator-assets/netto-ber-2027/jspdf.umd.min.js'), window.__DV ? 0 : loadJs('/calculator-assets/netto-ber-2027/font-dejavu.js'), Promise.resolve(0), Promise.resolve(null), occPdfReady()]); }
    function pdfEmbedded() {
        var base = location.origin + location.pathname, q = shareParams(), nk = ($('nick').value || '').trim().slice(0, 30);
        var full = base + '?' + (q ? q + '&' : '') + 'honnan=beagyazas#secPdf', pdf = base + '?' + (q ? q + '&' : '') + 'pdfnow=1' + (nk ? '#n=' + encodeURIComponent(nk) : '');
        engEv('pdf:beagyazva');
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
        var w = window.open(pdf, '_blank');
        $('pdfMsg').innerHTML = w ? 'A PDF új lapon készül.' + (nav ? ' Közben a kalkulátor átvált a xlntbi.hu-ra, ugyanezekkel a beállításokkal.' : '') : 'A böngésző letiltotta az új lapot. <a href="' + pdf + '" target="_blank" rel="noopener">Kattints ide a PDF-hez</a>.';
    }
    function pdfNow() {
        var h = location.hash.match(/(?:^#|&)n=([^&]*)/);
        if (h)
            try {
                $('nick').value = decodeURIComponent(h[1]).slice(0, 30);
            }
            catch (e) { }
        var ov = document.createElement('div');
        ov.className = 'pdfov';
        ov.innerHTML = '<div><b>PDF készül…</b><small>Néhány másodperc, utána itt jelenik meg.</small></div>';
        host.appendChild(ov);
        pdfLibs().then(function (r) { return window.calcReady(function () { return makePdf(r[3]); }); }).then(function (doc) { location.replace(doc.output('bloburl')); }).catch(function (e) { ov.innerHTML = '<div><b>A PDF nem készíthető el.</b><small>' + ((e && e.message) || '') + ' – a lap alján a PDF gombbal újrapróbálhatod.</small></div>'; trackTimeout(function () { ov.remove(); }, 6000); });
    }
    $('pdfBtn').onclick = function () {
        if (embedded()) {
            pdfEmbedded();
            return;
        }
        var btn = this, lab0 = 'PDF készítése (A4, új lapon)';
        btn.disabled = true;
        btn.classList.remove('okk');
        btn.textContent = 'Készül…';
        $('pdfMsg').textContent = 'PDF készül…';
        var win = window.open('', '_blank');
        pdfLibs().then(function (r) {
            return window.calcReady(function () { return makePdf(r[3]); }).then(function (doc) {
                var url = doc.output('bloburl');
                if (win)
                    win.location.href = url;
                else
                    window.open(url, '_blank');
                $('pdfMsg').textContent = badNick($('nick').value) ? 'Kész – a PDF új lapon nyílt meg (a becenév helyén az általános „Becenév” felirat szerepel).' : 'Kész – a PDF új lapon nyílt meg.';
                btn.disabled = false;
                btn.textContent = 'Kész ✓ – új lapon megnyílt';
                btn.classList.add('okk');
                trackTimeout(function () { btn.textContent = lab0; btn.classList.remove('okk'); }, 4000);
            });
        }).catch(function (e) { if (win)
            win.close(); $('pdfMsg').textContent = 'A PDF nem készíthető el: ' + (e && e.target && e.target.src ? 'nem tölthető be: ' + e.target.src.split('/').slice(-2).join('/') : (e && e.message) || e); btn.disabled = false; btn.textContent = lab0; });
    };
    window.__makePdf = function (l) { return makePdf(l); };
    window.__badNick = badNick;
    function pdfCal(doc, x, y, w, h) {
        var d = new Date(), yy = d.getFullYear(), m = d.getMonth(), t = d.getDate(), off = (new Date(yy, m, 1).getDay() + 6) % 7, dim = new Date(yy, m + 1, 0).getDate(), wd = CALC_LANG === 'en' ? ['M', 'T', 'W', 'T', 'F', 'S', 'S'] : ['H', 'K', 'Sz', 'Cs', 'P', 'Sz', 'V'];
        doc.setFillColor(255, 255, 255);
        doc.setDrawColor(4, 120, 87);
        doc.setLineWidth(.7);
        doc.roundedRect(x, y, w, h, 1.8, 1.8, 'FD');
        doc.setFont('DV', 'bold');
        doc.setFontSize(5.2);
        doc.setTextColor(0);
        var cw = (w - 4) / 7;
        for (var i = 0; i < 7; i++)
            doc.text(wd[i], x + 2 + cw * (i + .5), y + 3.6, { align: 'center' });
        doc.setDrawColor(0);
        doc.setLineWidth(.2);
        doc.line(x + 2, y + 4.6, x + w - 2, y + 4.6);
        var rh = (h - 6.2) / 6;
        doc.setFont('DV', 'bold');
        doc.setFontSize(5.4);
        for (var i = 1; i <= dim; i++) {
            var p = off + i - 1, c = p % 7, r = Math.floor(p / 7), cx = x + 2 + cw * (c + .5), cy = y + 5.4 + rh * (r + .5);
            if (i === t) {
                doc.setFillColor(4, 120, 87);
                doc.roundedRect(cx - cw * .42, cy - rh * .5, cw * .84, rh * .95, .7, .7, 'F');
                doc.setTextColor(0);
            }
            else
                doc.setTextColor(c >= 5 ? 110 : 0);
            doc.text(String(i), cx, cy + 1.2, { align: 'center' });
        }
        doc.setTextColor(0);
    }
    function pdfClock(doc, x, y, w, h) {
        var d = new Date(), z = function (n) { return ('0' + n).slice(-2); };
        doc.setFillColor(236, 253, 245);
        doc.setDrawColor(52, 211, 153);
        doc.setLineWidth(.5);
        doc.roundedRect(x, y, w, h, 1.8, 1.8, 'FD');
        doc.setTextColor(6, 78, 59);
        doc.setFont('DV', 'bold');
        doc.setFontSize(12.5);
        doc.text(z(d.getHours()) + ':' + z(d.getMinutes()) + ':' + z(d.getSeconds()), x + w / 2, y + h / 2 + 0.6, { align: 'center' });
        doc.setFont('DV', 'normal');
        doc.setFontSize(5.6);
        doc.setTextColor(6, 78, 59);
        doc.text(d.toLocaleDateString('hu-HU', { year: 'numeric', month: 'long', day: 'numeric' }), x + w / 2, y + h - 3.2, { align: 'center' });
        doc.text(d.toLocaleDateString('hu-HU', { weekday: 'long' }), x + w / 2, y + 5.2, { align: 'center' });
        doc.setTextColor(0);
    }
    function pdfPage2(doc) {
        doc.addPage();
        var y = 12, W = 190, pg = 2, a = calc(opts(26), G[26], 2026), b = calc(opts(27), G[27], 2027);
        function foot() { doc.setFont('DV', 'normal'); doc.setFontSize(6.2); doc.setTextColor(110); doc.text('XLNT BI bérkalkulátor · xlntbi.hu · ' + (CALC_LANG === 'en' ? 'page ' + pg : pg + '. oldal'), 105, 290, { align: 'center' }); doc.setTextColor(0); }
        function np() { foot(); doc.addPage(); pg++; y = 12; }
        function h(t) { y += 2; if (y > 255)
            np(); doc.setFont('DV', 'bold'); doc.setFontSize(10); doc.setTextColor(0); doc.text(t, 10, y); y += 2; doc.setDrawColor(4, 120, 87); doc.setLineWidth(.5); doc.line(10, y, 200, y); y += 4; }
        function p(t, sz) { sz = sz || 7.4; doc.setFont('DV', 'normal'); doc.setFontSize(sz); doc.setTextColor(40); var l = doc.splitTextToSize(t, W), lh = sz * .43; if (y + l.length * lh > 284)
            np(); doc.text(l, 10, y); y += l.length * lh + 1.6; doc.setTextColor(0); }
        function tbl(hd, rows, cw) {
            if (y + 5 + rows.length * 4.6 > 284)
                np();
            doc.setFontSize(7.4);
            doc.setFillColor(4, 120, 87);
            doc.rect(10, y, W, 5, 'F');
            doc.setFont('DV', 'bold');
            doc.setTextColor(0);
            var xs = [], x = 10;
            cw.forEach(function (c) { xs.push(x); x += c; });
            hd.forEach(function (t, i) { if (i)
                doc.text(t, xs[i] + cw[i] - 1.5, y + 3.5, { align: 'right' });
            else
                doc.text(t, xs[i] + 1.5, y + 3.5); });
            y += 5;
            rows.forEach(function (r, k) {
                var bold = r[0].charAt(0) === '*';
                doc.setFont('DV', bold ? 'bold' : 'normal');
                if (k % 2) {
                    doc.setFillColor(236, 253, 245);
                    doc.rect(10, y, W, 4.6, 'F');
                }
                r.forEach(function (v, i) { var t = typeof v === 'number' ? grp(v) : String(v); if (i)
                    doc.text(t, xs[i] + cw[i] - 1.5, y + 3.3, { align: 'right' });
                else {
                    t = bold ? t.slice(1) : t;
                    var L = doc.splitTextToSize(t, cw[0] - 3);
                    doc.text(L[0] + (L.length > 1 ? '…' : ''), xs[i] + 1.5, y + 3.3);
                } });
                y += 4.6;
            });
            y += 3;
        }
        function d(x, z) { return sg(z - x).replace(/\s?Ft$/, ''); }
        var OA = occAnalysis();
        if (OA) {
            var f = OA.f;
            doc.setFont('DV', 'bold');
            doc.setFontSize(12);
            doc.setTextColor(0);
            var tl = doc.splitTextToSize('Foglalkozásod: ' + f[1] + ' (FEOR ' + f[0] + ')', W);
            doc.text(tl, 10, y);
            y += tl.length * 5;
            p('Becslés a KSH 2025-ös foglalkozási és területi átlagkeresete alapján. Általános tájékoztatás, nem a munkahelyed adata.', 6.8);
            var rw = [['Országos bruttó átlagkereset ebben a foglalkozásban (KSH, 2025)', f[2]], ['Országos bruttó átlagkereset, minden foglalkozás (2025)', OA.nat]];
            if (OA.R)
                rw.push(['Átlagkereset, minden foglalkozás – ' + OA.R.n + ' (2025)', OA.R.v]);
            if (OA.R && !OA.pub)
                rw.push(['*Becsült átlag ebben a foglalkozásban – ' + OA.R.n, Math.round(OA.e / 1000) * 1000]);
            else if (OA.R)
                rw.push(['*Összevetési alap (bértáblás foglalkozás): az országos átlag', Math.round(OA.e / 1000) * 1000]);
            rw.push(['A te bruttód 2026-ban', G[26]], ['A te bruttód 2027-ben', G[27]]);
            tbl(['Tétel', 'Ft/hó'], rw, [150, 40]);
            if (OA.R && !OA.pub)
                p('A becsült területi átlag = a terület átlaga × (a foglalkozás országos átlaga / az országos átlag = ' + String(Math.round(OA.ra * 100) / 100).replace('.', DECIMAL_SEP) + ')' + (OA.low ? '; az eredmény a 2025-ös ' + (f[0].charAt(0) === '9' ? 'minimálbér (' + ft(OA.fl) + ')' : 'garantált bérminimum (' + ft(OA.fl) + ')') + ' alá esne, ezért azzal számoltunk' : '') + '. ' + (OA.R ? 'Terület: ' + OA.R.src + '.' : ''), 6.8);
            h('Hol állsz a foglalkozásodon belül?');
            p('A 2026-os bruttód (' + ft(G[26]) + ') a ' + (OA.R && !OA.pub ? 'területi becsült átlag ' : 'foglalkozás országos átlagának ') + Math.round(OA.pos) + '%-a' + (OA.low ? ' ' : ', vagyis ') + OA.posTxt + ' A becslés 2025-ös; 2026-ban az átlagkeresetek tovább nőttek, ezért a valós különbség néhány százalékponttal kedvezőtlenebb lehet.');
            p('2027: ha a foglalkozásod ' + (OA.R && !OA.pub ? 'becsült területi ' : 'országos ') + 'átlagbérét (kb. ' + ft(Math.round(OA.e / 1000) * 1000) + ') kapnád mindkét évben, a beállított kedvezményeiddel a nettód ' + (OA.e7 > OA.e6 ? 'a minimálbér emelésével (' + ft(OA.e6) + ' → ' + ft(OA.e7) + ') és a szabályváltozással együtt' : 'csak a szabályváltozás miatt') + (Math.abs(OA.eN) < 0.5 ? ' nem változna. ' : ' havi ' + sg(OA.eN) + ' összeggel változna. ') + (OA.e7 > OA.e ? 'A becsült átlag a minimálbér alatt van, ezért mindkét évben legalább a minimálbérrel számoltunk; ez a bérszint az adójóváírás sávjában van.' : OA.e < 2 * P.y27.mw ? 'Ez a bérszint az adójóváírás sávjában van (a minimálbértől a kétszereséig, 2027-ben 347 000 – 694 000 Ft).' : 'Ez a bérszint az adójóváírás sávja (2027-ben 694 000 Ft-ig) felett van, ezért itt az adójóváírás nem ad többletet.'));
            h('Mitől függ a bér ebben a foglalkozásban?');
            p(OA.txt);
            h('A térség');
            p(OA.regTxt);
            p('Fontos: a KSH-adat a teljes munkaidőben alkalmazásban állók átlagos bruttó keresete; nem tartalmazza az adómentes juttatásokat (pl. napidíj, borravaló, költségtérítés), a vállalkozói jövedelmet, és nem veszi figyelembe a gyakorlati időt, a cégméretet és a munkakör pontos tartalmát. Az alacsony bérű foglalkozásoknál az átlagban a közfoglalkoztatás is megjelenhet. A kísérőszöveg általános jellemzés. Források: KSH STADAT 20.1.1.52 (FEOR-08, 2025), KSH TIMEA 2025 (területi átlag).', 6.6);
            if (OTH.W.on || xAny())
                y += 3;
        }
        if (OTH.W.on || xAny()) {
            doc.setFont('DV', 'bold');
            doc.setFontSize(12);
            doc.setTextColor(0);
            if (y > 250) {
                foot();
                doc.addPage();
                pg++;
                y = 12;
            }
            doc.text('Órabér, pótlékok és egyéb jövedelmek', 10, y);
            y += 5;
            p((OTH.W.on ? 'Az 1. oldalon szereplő bruttó bért az alábbi órabér és pótlékos órák adják. ' : '') + (xAny() ? 'Az egyéb jövedelmeket és költségtérítéseket az 1. oldal nem tartalmazza; a teljes havi nettó az alábbi táblázatban látható.' : ''));
            if (OTH.W.on) {
                var wx = wageCalc();
                h('Bér órabérrel / pótlékokkal (havonta, Ft)');
                tbl(['Tétel', '2026', '2027'], [[OTH.W.mode === 'h' ? 'Órabér, Ft/óra (pótlékalap)' : 'Pótlékalap: havi alapbér / 174, Ft/óra', wx[26].h, wx[27].h], [OTH.W.mode === 'h' ? 'Rendes munkaidő: ' + String(OTH.W.hrs).replace('.', DECIMAL_SEP) + ' óra × órabér' : 'Havi alapbér (eredeti bruttó)', wx[26].reg, wx[27].reg], ['Pótlékok (éjszakai, műszak, vasárnapi, munkaszüneti nap)', wx[26].pot, wx[27].pot], ['Rendkívüli munkaidő (alapbér + pótlék)', wx[26].tul, wx[27].tul], ['*Havi bruttó bér', G[26], G[27]]], [110, 40, 40]);
                var hr = [];
                [['ej', 'Éjszakai munka (+15%)'], ['mu', 'Műszakpótlékos óra (+30%)'], ['va', 'Vasárnapi munka (+50%)'], ['un', 'Munkaszüneti napi munka (+100%)'], ['t50', 'Rendkívüli munkaidő munkanapon (100% + 50%)'], ['t100', 'Rendkívüli munkaidő pihenő-/munkaszüneti napon (100% + 100%)']].forEach(function (k) { if (OTH.W[k[0]])
                    hr.push(k[1] + ': ' + String(OTH.W[k[0]]).replace('.', DECIMAL_SEP) + ' óra'); });
                if (hr.length)
                    p('Megadott órák havonta: ' + hr.join('; ') + '.' + (wx.ejIgn ? ' Műszakpótlék mellett éjszakai pótlék nem jár (Mt. 142. §), ezért az éjszakai órákat nem számoltuk.' : ''));
                p('Jogalap: Mt. 139. § (2)–(3) – a pótlék alapja az egy órára járó alapbér, havibérnél a havi alapbér 174-ed része; Mt. 140–143. § – a Munka Törvénykönyve alapértékei (kollektív szerződés ennél többet adhat). Eredeti bruttó: ' + ft(OTH.W.g0[0]) + ' / ' + ft(OTH.W.g0[1]) + '.' + (OTH.W.mode === 'h' ? (Math.round(wx[27].h) === Math.round(wx[26].h) ? ' 2027-ben az órabér változatlan (a két eredeti bruttó azonos).' : ' 2027-ben az órabért a két eredeti bruttó arányában emeltük.') : '') + ((wx[26].low || wx[27].low) ? ' A számított bér a minimálbér alatt van; a kalkulátor teljes munkaidőt feltételez, ezért a minimálbérrel számolt.' : ''));
            }
            if (xAny()) {
                var X = xObj(), A = calcX(opts(26), G[26], 2026, X), B = calcX(opts(27), G[27], 2027, X);
                h('Egyéb jövedelmeim (havonta' + (OTH.jut ? ', a jutalom hónapjában' : '') + ', Ft)');
                var rr = [['Nettó bér (1. oldal)', a.net, b.net, d(a.net, b.net)]];
                if (A.tax || B.tax)
                    rr.push(['További bér (jutalom, adóköteles térítésrész) – bruttó', A.tax, B.tax, d(A.tax, B.tax)], ['További bér – nettó hatás', A.taxNet, B.taxNet, d(A.taxNet, B.taxNet)]);
                if (OTH.rent)
                    rr.push(['Bérbeadás: bevétel', OTH.rent, OTH.rent, d(0, 0)], ['Bérbeadás: 15% szja (a 90%-os jövedelem után)', A.TR, B.TR, d(A.TR, B.TR)]);
                if (OTH.gyed)
                    rr.push(['Gyed', OTH.gyed, OTH.gyed, d(0, 0)], ['Gyed: 10% nyugdíjjárulék (családi járulékkedvezmény után)', A.jG, B.jG, d(A.jG, B.jG)]);
                if (OTH.csed)
                    rr.push(['Csed (adó- és járulékmentes)', OTH.csed, OTH.csed, d(0, 0)]);
                if (OTH.borr)
                    rr.push(['Borravaló (adómentes)', OTH.borr, OTH.borr, d(0, 0)]);
                if (OTH.fsz)
                    rr.push(['Felszolgálási díj (szja-mentes)', OTH.fsz, OTH.fsz, d(0, 0)], ['Felszolgálási díj: 18,5% tb-járulék', A.fszJ, B.fszJ, d(A.fszJ, B.fszJ)]);
                if (OTH.uzm)
                    rr.push(['Üzemanyag-megtakarítás – adómentes rész', A.uzmEx, B.uzmEx, d(A.uzmEx, B.uzmEx)]);
                if (OTH.berl)
                    rr.push(['Munkába járás: bérlet, jegy', OTH.berl, OTH.berl, d(0, 0)]);
                if (OTH.akm)
                    rr.push(['Munkába járás saját autóval – adómentes rész (' + grp(OTH.akm) + ' km)', A.autoEx, B.autoEx, d(A.autoEx, B.autoEx)]);
                if (OTH.nd)
                    rr.push(['Belföldi napidíj-átalány (' + OTH.nd + ' nap × 9 000 Ft)', A.ndEx, B.ndEx, d(A.ndEx, B.ndEx)]);
                if (OTH.kd)
                    rr.push(['Nemzetközi napidíj (' + OTH.kd + ' nap × 85 EUR × ' + String(OTH.eur).replace('.', DECIMAL_SEP) + ' Ft)', A.kdEx, B.kdEx, d(A.kdEx, B.kdEx)]);
                if (A.ef.inc || B.ef.inc) {
                    A.ef.rows.forEach(function (q, i) { var q2 = B.ef.rows[i]; rr.push(['EFO – ' + q.n + ' (' + q.d + ' nap × ' + grp(q.w) + ' Ft)', q.inc, q2.inc, d(q.inc, q2.inc)]); });
                    if (A.ef.taxable || B.ef.taxable)
                        rr.push(['EFO: keret feletti rész 15% szja (bevallásban)', A.ef.szja, B.ef.szja, d(A.ef.szja, B.ef.szja)]);
                }
                rr.push(['Családi kedvezményből érvényesült (szja + járulék)', A.fam + A.relW + A.relG, B.fam + B.relW + B.relG, d(A.fam + A.relW + A.relG, B.fam + B.relW + B.relG)]);
                rr.push(['*TELJES HAVI NETTÓ', A.net, B.net, d(A.net, B.net)]);
                tbl(['Tétel', '2026', '2027', 'Változás'], rr, [100, 30, 30, 30]);
                if (A.lost > 0.5 || B.lost > 0.5)
                    p('A családi kedvezményből elveszett (sem az adóból, sem a járulékból nem vonható le): 2026: ' + ft(A.lost) + ', 2027: ' + ft(B.lost) + '.');
                if (OTH.jut && opts(27).claim !== false && !opts(27).nonwage) {
                    var gm = G[27] + B.tax - OTH.jut, ar = [], ar0 = [];
                    for (var i = 0; i < 12; i++) {
                        ar0.push(gm);
                        ar.push(i === 11 ? gm + OTH.jut : gm);
                    }
                    var y0 = annual(opts(27), ar0, 2027), y1 = annual(opts(27), ar, 2027), mL = calc(opts(27), gm, 2027).cr - B.cr, yL = y0.cr - y1.cr;
                    p('Jutalom és adójóváírás (2027): a jutalom bér, ezért a kifizetés hónapjában a havi adójóváírás ' + (mL > 0.5 ? ft(mL) + '-tal kisebb' : 'nem változik') + ' (Szja tv. 49. § (2), 2027.01.01-től hatályos); az éves elszámolásban egy hónapnyi jutalommal az éves adójóváírás ' + (yL > 0.5 ? ft(yL) + '-tal kisebb' : 'nem csökken') + ' (Szja tv. 33. § (4), 2027.01.01-től hatályos). A táblázat a jutalom hónapját mutatja.');
                }
                h('Jogalapok');
                var J = [];
                if (OTH.rent)
                    J.push('Bérbeadás: 10% költséghányad (Szja tv. 17. § (2) b)), szocho és járulék nincs; 2026-ban a családi, a személyi és az első házas kedvezmény a bérbeadás adóját is csökkentheti, 2027-től a kedvezmények csak a munkával szerzett jövedelem adóját (Szja tv. 36. § (1), 38–43/A. §, 2027.01.01-től hatályos).');
                if (OTH.gyed || OTH.csed)
                    J.push('Csed, gyed: 2026: 2025. évi XVI. tv. (2026.12.31-ig hatályos), 2027: Szja tv. 1. sz. melléklet 1.8. (2027.01.01-től hatályos); nem bér, az adójóváírást nem befolyásolja (Szja tv. 3. § 21. b), 33. § (3)). Csed után járulék nincs; a gyed 10% nyugdíjjárulékát (Tbj. 37. § (1)) a fel nem használt családi kedvezmény csökkentheti (2026: 2025. évi XVI. tv. 1. § (4); 2027: Szja tv. 48. § (3e)).');
                if (OTH.borr || OTH.fsz)
                    J.push('Borravaló, felszolgálási díj: adómentes (Szja tv. 1. sz. melléklet 4.21.). A felszolgálási díj járulékalap: 18,5% tb-járulék (Tbj. 27. § (1) a)), amelyet a családi járulékkedvezmény nem csökkent (Tbj. 34. § (6)).');
                if (OTH.uzm)
                    J.push('Üzemanyag-megtakarítás: havi 100 000 Ft-ig nem jövedelem (Szja tv. 27. § (1) b), (2)); a felette lévő rész bér.');
                if (OTH.berl || OTH.akm)
                    J.push('Munkába járás: bérlet, jegy a jegyárig, saját autóval legfeljebb 30 Ft/km nem jövedelem (Szja tv. 25. § (2)); a 30 Ft/km feletti rész bér (Szja tv. 25. § (3)).');
                if (OTH.nd || OTH.kd)
                    J.push('Napidíj-átalány engedélyhez kötött közúti fuvarozásban gépkocsivezetőnek, árukísérőnek: belföldön 9 000 Ft/nap (437/2015. Korm. r. 5. §; Szja tv. 3. sz. melléklet II. 3.), nemzetközi fuvarozásban 85 EUR/nap (285/2011. Korm. r. 1. §; Szja tv. 3. sz. melléklet II. 7. a)) – igazolás nélkül elszámolható költség, ha a munkáltató más költségtérítést nem ad.');
                if (OTH.efm || OTH.eft || OTH.efa || OTH.efs)
                    J.push('Egyszerűsített foglalkoztatás: adómentes a mentesített keretösszegig (napok × minimálbér-napibér 130%-a, szakképzett munkakörben a garantált bérminimumé; Efo. tv. 9. § (2)), felette 15% szja a bevallásban (9. § (3)); filmipari statiszta teljesen mentes (9. § (4)); legkisebb napibér a minimálbér 85%-a, ill. a garantált bérminimum 87%-a (4. § (1a)); munkáltatói közteher 8. § (2); a minimálbér-napibér kétszerese feletti rész nem elismert költség (Tao tv. 3. sz. melléklet A) 14.). 2027: a minimálbér-rendelet még nem jelent meg.');
                if (OTH.jut)
                    J.push('Jutalom, 13. havi bér, prémium: bér (Szja tv. 3. § 21. a)); 2027-ben az adójóváírást is csökkentheti.');
                J.forEach(function (t) { p('• ' + t, 7); });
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
        var J = window.jspdf.jsPDF, doc = new J({ unit: 'mm', format: 'a4', orientation: 'portrait' });
        var RH = C >= 3 ? 3.75 : 4.25, BL = C >= 1 ? 1 : 2, BH = C >= 1 ? 3.7 : 4.2, TF = C >= 2 ? 5.7 : 6.3, LS = C >= 3 ? .78 : 1, CH = C >= 4 ? 30 : C >= 2 ? 35 : 41;
        doc.addFileToVFS('dv.ttf', window.__DV);
        doc.addFont('dv.ttf', 'DV', 'normal');
        doc.addFileToVFS('dvb.ttf', window.__DVB);
        doc.addFont('dvb.ttf', 'DV', 'bold');
        var hasMI = !!window.__MI;
        if (hasMI) {
            doc.addFileToVFS('mi.ttf', window.__MI);
            doc.addFont('mi.ttf', 'MI', 'normal');
        }
        var a = curNet(26), b = curNet(27), y = 6, nick = nickForPdf();
        if (logo) {
            var lw0 = 190 * LS, lh0 = lw0 * logo.h / logo.w;
            doc.addImage(logo.d, 'PNG', 105 - lw0 / 2, y, lw0, lh0);
            doc.link(105 - lw0 / 2, y, lw0, lh0, { url: 'https://xlntbi.hu' });
            y += lh0 + 2;
        }
        doc.setDrawColor(4, 120, 87);
        doc.setLineWidth(.8);
        doc.line(10, y, 200, y);
        y += 3;
        doc.setTextColor(0);
        doc.setFont('DV', 'bold');
        doc.setFontSize(12.5);
        doc.text('Mennyit változik a bérem 2027-ben?', 10, y + 6);
        doc.setFont('DV', 'normal');
        doc.setFontSize(8.5);
        doc.setTextColor(70);
        doc.setFontSize(7.6);
        doc.text('bruttó és nettó · XLNT BI bérkalkulátor · © ', 10, y + 11);
        doc.setFontSize(8.5);
        doc.text('Becenév: ' + nick, 10, y + 16);
        doc.text('Készült: ' + new Date().toLocaleDateString('hu-HU'), 10, y + 20.5);
        pdfCal(doc, 112, y, 50, 22);
        pdfClock(doc, 165, y, 35, 22);
        y += 27.5;
        doc.setTextColor(0);
        function ln(o, yr) { var r = []; if (o.mom)
            r.push({ m3: '3+ gyermekes anya', m2: '40 év alatti kétgyermekes anya', m30: '30 év alatti anya' }[o.mom]); if (o.u25)
            r.push('25 év alatti'); if (o.nyug)
            r.push('dolgozó nyugdíjas'); if (o.pers)
            r.push('súlyosan fogyatékos'); if (o.first)
            r.push('első házasok'); if (o.kids)
            r.push(o.kids + ' eltartott' + (o.kidsDis ? ' (ebből ' + o.kidsDis + ' tartósan beteg/fogyatékos)' : '')); if (yr === 2027 && o.nonwage)
            r.push('nem bér jellegű jövedelem'); if (yr === 2027 && o.claim !== false && !o.nonwage)
            r.push('adójóváírást igényel'); return r.length ? r.join(', ') : 'nincs'; }
        doc.setFont('DV', 'bold');
        doc.setFontSize(10);
        doc.text('Beállított kedvezmények', 10, y);
        y += 4.6;
        doc.setFont('DV', 'normal');
        doc.setFontSize(8.3);
        var t1 = doc.splitTextToSize('2026: ' + ln(opts(26), 2026), 190);
        doc.text(t1, 10, y);
        y += t1.length * 3.8;
        var t2 = doc.splitTextToSize('2027: ' + ln(opts(27), 2027), 190);
        doc.text(t2, 10, y);
        y += t2.length * 3.8 + 2.5;
        var rows = [['Havi bruttó bér', a.g, b.g], ['Számított szja (15%)', a.t0, b.t0], ['− Adójóváírás', 0, b.cr]];
        if (a.mom || b.mom)
            rows.push(['− Anyák kedvezménye', a.mom, b.mom]);
        if (a.u25 || b.u25)
            rows.push(['− 25 év alatti fiatalok kedvezménye', a.u25, b.u25]);
        if (a.pers || b.pers)
            rows.push(['− Személyi kedvezmény', a.pers, b.pers]);
        if (a.first || b.first)
            rows.push(['− Első házasok kedvezménye', a.first, b.first]);
        if (a.famD || b.famD)
            rows.push(['− Családi kedvezmény (szja)', a.fam, b.fam]);
        rows.push(['Fizetendő szja', a.szja, b.szja]);
        rows.push(['Munkavállalói tb-járulék (18,5%)', a.tbFull, b.tbFull]);
        if (a.famD || b.famD)
            rows.push(['− Családi járulékkedvezmény', a.tbRel, b.tbRel]);
        rows.push(['Fizetendő tb-járulék', a.tb, b.tb]);
        rows.push(['NETTÓ BÉR (Ft/hó)', a.net, b.net]);
        doc.setFont('DV', 'bold');
        doc.setFontSize(10);
        doc.text('Számítás lépésről lépésre (Ft/hó)', 10, y);
        y += 2;
        doc.setFillColor(4, 120, 87);
        doc.rect(10, y, 190, 5.6, 'F');
        doc.setFontSize(8.3);
        doc.setTextColor(0);
        doc.text('Tétel', 12, y + 3.9);
        doc.setTextColor(71, 85, 105);
        doc.text('2026', 130, y + 3.9, { align: 'right' });
        doc.setTextColor(4, 120, 87);
        doc.text('2027', 160, y + 3.9, { align: 'right' });
        doc.setTextColor(0);
        doc.text('Változás', 196, y + 3.9, { align: 'right' });
        y += 5.6;
        rows.forEach(function (r, i) { var bold = /NETTÓ|Fizetendő|Havi bruttó/.test(r[0]); doc.setFont('DV', bold ? 'bold' : 'normal'); if (i % 2) {
            doc.setFillColor(236, 253, 245);
            doc.rect(10, y, 190, RH, 'F');
        } var ty = y + RH - 1.15; doc.text(r[0], 12, ty); doc.text(grp(r[1]), 130, ty, { align: 'right' }); doc.text(grp(r[2]), 160, ty, { align: 'right' }); var dd = r[2] - r[1]; doc.text((dd > 0 ? '+' : dd < 0 ? '−' : '') + grp(Math.abs(dd)), 196, ty, { align: 'right' }); y += RH; });
        y += 3;
        var dN = b.net - a.net;
        var E6 = effNow(26), E7 = effNow(27), p2 = function (x) { return (x * 100).toFixed(2).replace('.', DECIMAL_SEP) + '%'; };
        doc.setFillColor(236, 253, 245);
        doc.setDrawColor(52, 211, 153);
        doc.setLineWidth(.3);
        doc.roundedRect(10, y, 190, 7, 1.4, 1.4, 'FD');
        doc.setFont('DV', 'bold');
        doc.setFontSize(7.2);
        doc.setTextColor(6, 78, 59);
        doc.text('Effektív szja: ' + p2(E6.szja) + ' → ' + p2(E7.szja) + '   ·   munkavállalói közteher: ' + p2(E6.emp) + ' → ' + p2(E7.emp) + '   ·   nettó a teljes munkáltatói költség %-ában: ' + p2(E6.net) + ' → ' + p2(E7.net), 105, y + 4.6, { align: 'center' });
        doc.setTextColor(0);
        y += 9.5;
        bridge(a, b, { 26: opts(26), 27: opts(27) });
        var BR = bridge.last || { rows: [] };
        doc.setFont('DV', 'bold');
        doc.setFontSize(10);
        doc.setTextColor(0);
        doc.text('Miből jön a nettó változás?', 10, y + 3);
        y += 5;
        function brow(t, v, s, bold) {
            doc.setFont('DV', bold ? 'bold' : 'normal');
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
                doc.text((v > 0 ? '+' : v < 0 ? '−' : '') + grp(Math.abs(v)) + ' Ft', 74, y + 3, { align: 'right' });
                doc.setTextColor(0);
            }
            doc.setFont('DV', 'normal');
            doc.setFontSize(6.2);
            doc.setTextColor(70);
            var sl = doc.splitTextToSize(s || '', 120);
            var bl = bold ? 2 : BL;
            if (sl.length > bl) {
                sl = sl.slice(0, bl);
                sl[bl - 1] = sl[bl - 1].replace(/\s*\S*$/, '') + ' …';
            }
            doc.text(sl, 78, y + 2.6);
            doc.setTextColor(0);
            y += Math.max(BH, sl.length * 2.6 + 1.4);
        }
        brow('2026-os nettó béred', null, ft(a.net) + ' / hó', true);
        if (!BR.rows.length)
            brow('Nincs változás', 0, 'Azonos bruttó és azonos kedvezmények mellett a két év nettója megegyezik.');
        BR.rows.forEach(function (r) { brow(r[0], r[1], r[2]); });
        [[26, BR.lost && BR.lost[0]], [27, BR.lost && BR.lost[1]]].forEach(function (z) { if (z[1] >= 1)
            brow('⚠ Elfogyott keret (' + (z[0] + 2000) + ')', null, 'A családi kedvezményből havi ' + ft(z[1]) + ' sem az szja-ban, sem a járulékban nem fér el, ezért elvész (a nettó már nem tartalmazza).'); });
        doc.setDrawColor(4, 120, 87);
        doc.setLineWidth(.3);
        doc.line(12, y + .6, 198, y + .6);
        y += .8;
        brow('2027-es nettó béred', dN, ft(b.net) + ' / hó · összesen ' + sg(dN) + ' / hó (' + pct(a.net ? dN / a.net * 100 : 0) + '), éves szinten ' + sg(dN * 12) + '.', true);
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
        doc.setFont('DV', 'normal');
        doc.setTextColor(90);
        for (var v = y0; v <= y1 + 1e-9; v += st) {
            doc.line(cx + L, Y(v), cx + cw - 2, Y(v));
            doc.text(grp(v), cx + L - 1.2, Y(v) + .8, { align: 'right' });
        }
        var tk = R.D.gt.map(function (g, i) { return [R.D.gtn[i], g]; });
        var ev = Math.max(1, Math.ceil(tk.length / 7));
        tk.forEach(function (t, i) { var px = X(t[1]); doc.setDrawColor(228); doc.line(px, top + 2, px, bot); if (i % ev === 0) {
            doc.setTextColor(0);
            doc.text(grp(t[1]), px, bot + 3, { align: 'center' });
            doc.setTextColor(71, 85, 105);
            doc.text(grp(t[0]), px, bot + 5.8, { align: 'center' });
        } });
        doc.setTextColor(0);
        doc.text('bruttó', cx + L - 6, bot + 3, { align: 'right' });
        doc.setTextColor(71, 85, 105);
        doc.text('2026 nettó', cx + L - 6, bot + 5.8, { align: 'right' });
        doc.setLineWidth(.5);
        doc.setDrawColor(16, 185, 129);
        for (var i = 1; i <= N; i++)
            doc.line(X(gs[i - 1]), Y(p27[i - 1]), X(gs[i]), Y(p27[i]));
        doc.setDrawColor(148, 163, 184);
        for (var i = 1; i <= N; i++)
            doc.line(X(gs[i - 1]), Y(p26[i - 1]), X(gs[i]), Y(p26[i]));
        if (G[26] >= gLo && G[26] <= gHi) {
            doc.setFillColor(148, 163, 184);
            doc.circle(X(G[26]), Y(a.net), 1.1, 'F');
        }
        if (G[27] >= gLo && G[27] <= gHi) {
            doc.setFillColor(16, 185, 129);
            doc.circle(X(G[27]), Y(b.net), 1.1, 'F');
        }
        doc.setFontSize(6);
        doc.setDrawColor(16, 185, 129);
        doc.setLineWidth(.6);
        doc.line(cx + L + 3, top + 4.2, cx + L + 8, top + 4.2);
        doc.setTextColor(0);
        doc.text('2027 nettó', cx + L + 9.5, top + 5);
        doc.setDrawColor(148, 163, 184);
        doc.line(cx + L + 3, top + 7.6, cx + L + 8, top + 7.6);
        doc.text('2026 nettó', cx + L + 9.5, top + 8.4);
        doc.setFontSize(5.2);
        doc.setTextColor(90);
        doc.text(doc.splitTextToSize('Nettó Ft/hó a bruttó bér függvényében; a tengely a két nettó közül a kisebbik 90%-ától a nagyobbik 110%-áig tart, mint az oldalon.', cw), cx, top + ch + .5);
        var dcx = 172, dcy = top + ch / 2, rr = C >= 4 ? 17 : C >= 2 ? 19 : 21, cc = dN > 0 ? [20, 134, 74] : dN < 0 ? [198, 47, 47] : [107, 111, 120];
        doc.setFillColor(209, 250, 229);
        doc.circle(dcx + 1.8, dcy + 2.4, rr, 'F');
        doc.setFillColor(110, 231, 183);
        doc.circle(dcx + .9, dcy + 1.2, rr, 'F');
        for (var k = 0; k < 8; k++) {
            var tt = k / 7;
            doc.setFillColor(Math.round(209 + 46 * tt), Math.round(250 + 5 * tt), Math.round(229 + 26 * tt));
            doc.circle(dcx - tt * 3, dcy - tt * 3.4, rr * (1 - tt * .62), 'F');
        }
        doc.setDrawColor(255, 255, 255);
        doc.setLineWidth(.9);
        doc.circle(dcx, dcy, rr - .4, 'S');
        doc.setDrawColor(cc[0], cc[1], cc[2]);
        doc.setLineWidth(.35);
        doc.circle(dcx, dcy, rr - 2.6, 'S');
        doc.setTextColor(107, 111, 120);
        doc.setFont('DV', 'bold');
        doc.setFontSize(6.2);
        doc.text('ÉVES VÁLTOZÁS', dcx, dcy - 9, { align: 'center' });
        var LRd = LRnow(), dY = dN * 12 + (LRd ? LRd.total : 0);
        doc.setTextColor(cc[0], cc[1], cc[2]);
        doc.setFontSize(Math.abs(dY) >= 1e6 ? 12 : 14);
        doc.text(sg(dY) + (LRd ? '*' : ''), dcx, dcy - 1.5, { align: 'center' });
        doc.setFontSize(8.5);
        doc.text(pct(a.net ? dN / a.net * 100 : 0) + ' / év', dcx, dcy + 4.6, { align: 'center' });
        doc.setFont('DV', 'normal');
        doc.setFontSize(6.2);
        doc.setTextColor(90);
        doc.text(LRd ? 'ebből év végén ' + sg(LRd.total) : 'havonta ' + sg(dN), dcx, dcy + 10, { align: 'center' });
        doc.text('változatlan bérrel', dcx, dcy + 13.2, { align: 'center' });
        doc.setTextColor(0);
        y = top + ch + 3.6;
        var A = annual(opts(27), Array(12).fill(G[27]), 2027);
        doc.setFont('DV', 'bold');
        doc.setFontSize(8.6);
        doc.text('Éves összesítés 2027 (12 hónap, változatlan bér)', 10, y + 2.6);
        y += 6;
        doc.setFont('DV', 'normal');
        doc.setFontSize(7.8);
        var LRp = LRnow();
        doc.text('Éves bruttó: ' + grp(G[27] * 12) + ' Ft · éves szja: ' + grp(A.szja) + ' Ft · éves tb-járulék: ' + grp(b.tb * 12) + ' Ft · éves nettó: ' + grp(b.net * 12) + ' Ft' + (LRp ? ' + év végén visszajár*: ' + grp(LRp.total) + ' Ft' : ''), 10, y);
        y += 4;
        if (LRp) {
            doc.setFontSize(6.6);
            doc.setTextColor(70);
            doc.text('* Az adójóváírást év végén, a bevallásban kéri: ' + grp(LRp.szja) + ' Ft szja-különbözet' + (LRp.jk ? ' + ' + grp(LRp.jk) + ' Ft családi járulékkedvezmény-különbözet (Tbj. 81. §)' : '') + '. A havi nettó adójóváírás nélkül számolva.', 10, y);
            doc.setTextColor(0);
            y += 3.6;
        }
        var tH = 'Legális bér, teljes nettó-emelés', tp = TIPP.replace(/<span class="small">.*?<\/span>/g, '').replace(/<\/p>/g, ' ').replace(/<[^>]+>/g, '').replace(/💡/g, '').replace(tH, '').replace(/\s+/g, ' ').trim();
        doc.setFontSize(TF);
        var tl = doc.splitTextToSize(tp, 176), th = tl.length * TF * .397 + 6.4;
        doc.setFillColor(236, 253, 245);
        doc.setDrawColor(52, 211, 153);
        doc.setLineWidth(.35);
        doc.roundedRect(10, y, 190, th, 1.6, 1.6, 'FD');
        doc.setFillColor(4, 120, 87);
        doc.circle(15.2, y + 4.4, 3, 'F');
        doc.setTextColor(255);
        doc.setFont('DV', 'bold');
        doc.setFontSize(5.8);
        doc.text('TIPP', 15.2, y + 5.1, { align: 'center' });
        doc.setTextColor(6, 78, 59);
        doc.setFontSize(7.6);
        doc.text(tH, 20.5, y + 4.6);
        doc.setFont('DV', 'normal');
        doc.setFontSize(TF);
        doc.setTextColor(6, 78, 59);
        doc.text(tl, 20.5, y + 7.6, { lineHeightFactor: 1.12 });
        doc.setTextColor(0);
        y += th + 2.5;
        doc.setDrawColor(4, 120, 87);
        doc.setLineWidth(.6);
        doc.line(10, y, 200, y);
        y += 3.6;
        doc.setFont('DV', 'bold');
        doc.setFontSize(7.4);
        doc.text('Fontos jogi nyilatkozat', 10, y);
        y += 3;
        doc.setFont('DV', 'normal');
        doc.setFontSize(5.5);
        var txt = window.__DISC().replace(/\s*A XLNT BI \(HU[\s\S]*$/, '') + '\n\nMunkáltatói teher: általában 13% szocho vagy 10% kiva a bruttó után, de nem minden esetben (mentesített és kedvezményes alapok). Adójóváírás nem jár pl. tag-ügyvezető megbízási díjára, személyesen közreműködő tag díjára, egyéni vállalkozói kivétre/átalányra, őstermelői és megbízási jogviszonyból származó jövedelemre. Jogszabály: 2027: 2026. évi LXXVII. törvény (MK 2026/183.), Szja tv. 2027.01.01-től hatályos szövege; 2026: Szja tv. 2026.12.31-ig hatályos szövege.';
        txt = txt.replace(/\n\n/g, ' ');
        if (OTH.W.on && OTH.W.g0)
            txt += ' A bruttó bért az órabérből és a pótlékos órákból számoltuk (Mt. 139–143. §; eredeti bruttó: ' + grp(OTH.W.g0[0]) + ' / ' + grp(OTH.W.g0[1]) + ' Ft).';
        var p2 = [];
        if (occAnalysis())
            p2.push('foglalkozás-elemzés');
        if (OTH.W.on)
            p2.push('órabér, pótlékok');
        if (xAny())
            p2.push('egyéb jövedelmek');
        if (p2.length)
            txt += ' Részletek (' + p2.join(', ') + '): 2. oldal.';
        txt += ' Megjegyzés: a 2027-es számítás a 2026. évi LXXVII. törvény (Magyar Közlöny 2026/183., 2026. november 30.) szerint készült; a 2027-es minimálbér-rendelet még nem jelent meg (tervezett: 347 000 Ft). A PDF a böngésződben készült, a becenevet nem tároljuk. Adatkezelési tájékoztató: xlntbi.hu/adatvedelmi-tajekoztato';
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
        doc.textWithLink('xlntbi.hu', 105, 293, { align: 'center', url: 'https://xlntbi.hu/kalkulatorok/netto-ber' });
        window.__pdfY = y;
        window.__pdfFs = fs2;
        return doc;
    }
    if (location.search.indexOf('auto=1') >= 0) {
        var lastH = 0;
        trackInterval(function () { var h = host.scrollHeight; if (h !== lastH) {
            lastH = h;
            parent.postMessage({ type: 'xlnt-salary-height', height: h }, '*');
        } }, 400);
    }
    init();
})();

(function () {
    'use strict';
    var $ = function (i) { return byId(i); }, B = host;
    function grp(n) { n = Math.round(n); return (n < 0 ? '−' : '') + String(Math.abs(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' '); }
    function sg(n) { return (n > 0 ? '+' : n < 0 ? '−' : '±') + grp(Math.abs(n)).replace('−', '') + ' Ft'; }
    function pct(x) { return (x > 0 ? '+' : x < 0 ? '−' : '') + Math.abs(x).toFixed(1).replace('.', ',') + '%'; }
    B.classList.add('th');
    document.querySelectorAll('#app h2').forEach(function (h) {
        var t = h.textContent;
        if (!h.id) {
            if (/^Nettó bér/.test(t))
                h.id = 'secNet';
            else if (/^Diagram/.test(t))
                h.id = 'secDia';
            else if (/^Átlagkereset/.test(t))
                h.id = 'secMap';
            else if (/lépésről/.test(t))
                h.id = 'secSteps';
            else if (/^Fontos tudnivalók/.test(t))
                h.id = 'secNotes';
            else if (/^Források/.test(t))
                h.id = 'secSrc';
        }
    });
    var top = document.querySelector('.chgtop'), sum = $('chgSum');
    var dw = document.createElement('div');
    dw.className = 'dscw';
    var EDG = '';
    for (var ei = 1; ei <= 18; ei++)
        EDG += '<i class="dse" style="--z:' + ei + '"></i>';
    dw.innerHTML = '<div class="dsw">' + EDG + '<div class="dsc" id="dsc" role="button" tabindex="0" aria-live="polite"><div class="df ff"><div class="yy">havi változás</div><div class="nn" id="dN"></div><div class="pp" id="dP"></div><div class="yr">2026 → 2027</div></div><div class="df fb"><div class="yy">éves változás</div><div class="nn" id="dY"></div><div class="pp" id="dYp"></div><div class="yr">12 hónap, változatlan bér</div></div></div></div><div class="dsch">koppints a lapra: havi ↔ éves</div>';
    top.insertBefore(dw, top.firstChild);
    var mid = document.createElement('div');
    mid.innerHTML = '<div class="nt2"><div class="nt" style="--k:var(--g26)"><small><i></i>2026 · nettó</small><b id="n26"></b><span id="b26"></span></div><div class="nt" style="--k:var(--g27)"><small><i></i>2027 · nettó</small><b id="n27"></b><span id="b27"></span><em class="lr" id="lr27" hidden></em></div></div><div class="effb" id="effb" aria-label="Effektív adó- és közteherkulcsok"></div>';
    top.insertBefore(mid, sum);
    mid.appendChild(sum);
    var dsc = $('dsc'), lastD = null, spT = 0;
    function spin() { dsc.parentNode.classList.remove('spin'); void dsc.offsetWidth; dsc.parentNode.classList.add('spin'); }
    function flipD() { dsc.classList.toggle('back'); }
    (function () {
        var w = dsc.parentNode, mq = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : null, vis = true, raf = 0, t0 = performance.now();
        function on() { return !(mq && mq.matches) && vis && !document.hidden; }
        function fr(t) { raf = 0; if (!on()) {
            w.style.transform = '';
            return;
        } var a = -Math.cos(2 * Math.PI * ((t - t0) % 6000) / 6000); w.style.transform = 'rotateY(' + (30 * a).toFixed(2) + 'deg) rotateX(' + (-6 * a).toFixed(2) + 'deg)'; raf = trackFrame(fr); }
        function go() { if (!raf && on())
            raf = trackFrame(fr); }
        w.classList.add('jsw');
        if ('IntersectionObserver' in window)
            trackIntersectionObserver(function (es) { vis = es[0].isIntersecting; go(); }, { rootMargin: '100px' }).observe(w);
        listen(document, 'visibilitychange', go);
        if (mq && mq.addEventListener)
            listen(mq, 'change', go);
        go();
        window.__wob = function () { return { on: on(), tf: w.style.transform }; };
    })();
    listen(dsc, 'click', flipD);
    listen(dsc, 'keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        flipD();
    } });
    listen(dsc.parentNode, 'animationend', function () { dsc.parentNode.classList.remove('spin'); });
    var I = {
        menu: '<path d="M4 7h16M4 12h10M4 17h16"/>',
        kedv: '<path d="M20 12v8H4v-8M2 7h20v5H2zM12 20V7M12 7H8a2.5 2.5 0 1 1 0-5c3 0 4 5 4 5zM12 7h4a2.5 2.5 0 1 0 0-5c-3 0-4 5-4 5z"/>',
        ber: '<path d="M4 7h16M4 12h16M4 17h16"/><circle cx="9" cy="7" r="2" fill="currentColor"/><circle cx="15" cy="12" r="2" fill="currentColor"/><circle cx="7" cy="17" r="2" fill="currentColor"/>',
        net: '<rect x="3" y="6" width="18" height="13" rx="3"/><path d="M3 10h18M16 15h2"/>',
        res: '<path d="M3 17l6-6 4 4 8-8M15 7h6v6"/>',
        dia: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
        map: '<path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2zM9 4v14M15 6v14"/>',
        pdf: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8zM14 3v5h5M9 13h6M9 17h6"/>',
        stp: '<path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/>',
        inf: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5h.01"/>',
        haz: '<circle cx="8" cy="8" r="3"/><circle cx="16" cy="8" r="3"/><path d="M2 20c0-3.3 2.7-6 6-6 1.6 0 3 .6 4 1.6A5.9 5.9 0 0 1 16 14c3.3 0 6 2.7 6 6"/>',
        soon: '<path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.4 6.7 19.4l1.2-6L3.4 9.3l6-.7z"/>',
        faq: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.7M12 17h.01"/>',
        yr: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
        warn: '<path d="M12 3 2 20h20L12 3zM12 10v4M12 17h.01"/>',
        oth: '<circle cx="12" cy="12" r="9"/><path d="M12 7v10M8 12h8"/>',
        src: '<path d="M4 19V5a2 2 0 0 1 2-2h12v16H6a2 2 0 0 0-2 2zM8 7h6"/>',
        emp: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>'
    };
    var ITEMS = [['g', 'Számolás'], ['secKedv', 'Kedvezmények', 'kedv'], ['secBer', 'Bruttó bér', 'ber'], ['secNet', 'Nettó bér', 'net'], ['secRes', 'Változás', 'res'], ['secPdf', 'PDF és link', 'pdf'],
        ['g', 'Újdonságok'], ['secSoon', 'Hamarosan érkezik', 'soon'],
        ['g', 'Elemzés'], ['secHaz', 'Házaspár, élettársak', 'haz'], ['secDia', 'Diagram', 'dia'], ['secMap', 'Átlagkereset-térkép', 'map'], ['secSteps', 'Számítás részletesen', 'stp'], ['secYear', 'Éves összesítés', 'yr'], ['secSurp', 'Meglepetések', 'warn'],
        ['g', 'Egyéb jövedelmek'], ['secPart', 'Részmunka, EFO, egyéb', 'oth'],
        ['g', 'Tudnivalók'], ['secGyik', 'Gyakori kérdések', 'faq'], ['secNotes', 'Fontos tudnivalók', 'inf'], ['secSrc', 'Források', 'src'], ['secEmp', 'Munkáltatóknak', 'emp']];
    var NAV = ITEMS.filter(function (it) { return it[0] !== 'g'; });
    function ic(k) { return '<span class="ic"><svg viewBox="0 0 24 24">' + I[k] + '</svg></span>'; }
    var R = document.createElement('nav');
    R.className = 'rail';
    R.setAttribute('aria-label', 'Tartalom');
    var h = '<button type="button" class="ri" id="railTg" aria-expanded="false" data-l="Kinyitás"><span class="mtag">MENÜ</span>' + ic('menu') + '<span class="tx">Bérkalkulátor 2027</span></button><div class="sep"></div>';
    ITEMS.forEach(function (it) { if (it[0] === 'g') {
        h += '<div class="rg">' + it[1] + '</div>';
        return;
    } h += '<a class="ri" href="#' + it[0] + '" data-s="' + it[0] + '" data-l="' + it[1] + '">' + ic(it[2]) + '<span class="tx">' + it[1] + '</span></a>'; });
    h += '<div class="grow"></div><div class="sep"></div><div class="lv" data-l="2026 nettó"><span class="ic"><i style="background:var(--g26);color:var(--g26)"></i></span><span class="tx">2026 nettó<b id="rv26"></b></span></div><div class="lv" data-l="2027 nettó"><span class="ic"><i style="background:var(--g27);color:var(--g27)"></i></span><span class="tx">2027 nettó<b id="rv27"></b></span></div><div class="lv" data-l="Változás"><span class="ic"><i id="rvdI" style="background:var(--up);color:var(--up)"></i></span><span class="tx">Változás<b id="rvd"></b></span></div><div class="tip" id="railTip"></div>';
    R.innerHTML = h;
    B.appendChild(R);
    var tip = $('railTip');
    (function () {
        var ol = $('occList'), orow = document.querySelector('.topcard .occrow');
        if (ol && orow)
            orow.appendChild(ol);
        var tb = document.querySelector('.ttlbar');
        function rt() { var lb = null, y = 96; if (tb) {
            var b = tb.getBoundingClientRect().bottom;
            if (b + 12 > y)
                y = b + 12;
        } R.style.top = y + 'px'; }
        rt();
        listen(window, 'scroll', rt, { passive: true });
        listen(window, 'resize', rt);
    })();
    var rcT = 0;
    function rClose() { clearTimeout(rcT); rcT = trackTimeout(function () { if (!R.matches(':hover') && !R.contains(document.activeElement)) {
        R.classList.remove('open');
        $('railTg').setAttribute('aria-expanded', 'false');
    } }, 2000); }
    if (window.innerWidth >= 1500) {
        R.classList.add('open');
        $('railTg').setAttribute('aria-expanded', 'true');
        rClose();
    }
    listen(R, 'mouseleave', function () { if (R.classList.contains('open'))
        rClose(); });
    listen(R, 'mouseenter', function () { clearTimeout(rcT); });
    $('railTg').onclick = function () { var o = R.classList.toggle('open'); this.setAttribute('aria-expanded', o); tip.classList.remove('show'); if (o)
        rClose(); };
    listen(R, 'click', function (e) { var a = e.target.closest('a.ri'); if (!a)
        return; e.preventDefault(); var t = $(a.dataset.s); if (t)
        t.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
    listen(R, 'mouseover', function (e) { var a = e.target.closest('.ri,.lv'); if (!a || R.classList.contains('open')) {
        tip.classList.remove('show');
        return;
    } var r = a.getBoundingClientRect(), l = a.dataset.l; if (a.classList.contains('lv')) {
        var b = a.querySelector('b');
        l += ': ' + (b ? b.textContent : '');
    } tip.textContent = l; tip.style.left = (R.getBoundingClientRect().right + 10) + 'px'; tip.style.top = (r.top + r.height / 2 - 13) + 'px'; tip.classList.add('show'); });
    listen(R, 'mouseleave', function () { tip.classList.remove('show'); });
    var links = R.querySelectorAll('a.ri');
    function act() {
        var y = window.innerHeight * .35, cur = 0, bt = -1e9;
        NAV.forEach(function (it, i) { var e = $(it[0]); if (!e)
            return; var r = e.getBoundingClientRect(); if (!r.width && !r.height)
            return; if (r.top <= y && r.top > bt) {
            bt = r.top;
            cur = i;
        } });
        links.forEach(function (l, i) { var on = i === cur; l.classList.toggle('on', on); if (on)
            l.setAttribute('aria-current', 'location');
        else
            l.removeAttribute('aria-current'); });
        var ms = $('mSheet');
        if (ms)
            ms.querySelectorAll('a').forEach(function (l, i) { l.classList.toggle('on', i === cur); });
    }
    (function () {
        var bt = $('snMore'), ms = $('mSheet');
        if (!bt || !ms)
            return;
        var hh = '';
        ITEMS.forEach(function (it) { hh += it[0] === 'g' ? '<div class="msg">' + it[1] + '</div>' : '<a href="#' + it[0] + '" data-s="' + it[0] + '">' + ic(it[2]) + '<span>' + it[1] + '</span></a>'; });
        ms.innerHTML = hh;
        function cl() { ms.hidden = true; bt.setAttribute('aria-expanded', 'false'); }
        listen(bt, 'click', function (e) { e.stopPropagation(); var o = ms.hidden; ms.hidden = !o; bt.setAttribute('aria-expanded', o ? 'true' : 'false'); if (o) {
            act();
            var a = ms.querySelector('a.on') || ms.querySelector('a');
            if (a)
                a.focus();
        } });
        listen(ms, 'click', function (e) { var a = e.target.closest('a'); if (!a)
            return; e.preventDefault(); cl(); var t = $(a.dataset.s); if (t)
            t.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
        listen(document, 'click', function (e) { if (!ms.hidden && !ms.contains(e.target))
            cl(); });
        listen(document, 'keydown', function (e) { if (e.key === 'Escape' && !ms.hidden) {
            cl();
            bt.focus();
        } });
    })();
    var rq = 0;
    listen(window, 'scroll', function () { if (!rq) {
        rq = 1;
        trackFrame(function () { rq = 0; act(); });
    } }, { passive: true });
    act();
    function sync() {
        var s = window.__STATE && window.__STATE();
        if (!s)
            return;
        var a = s.a.net, b = s.b.net, d = Math.round(b - a), p = a ? d / a * 100 : 0;
        $('n26').textContent = grp(a) + ' Ft';
        $('n27').textContent = s.lr ? grp(Math.round(b + s.lr.total / 12)) + ' Ft*' : grp(b) + ' Ft';
        $('b26').textContent = 'bruttó ' + grp(s.G[26]) + ' Ft';
        $('b27').textContent = 'bruttó ' + grp(s.G[27]) + ' Ft';
        var L = s.lr, dy = d * 12 + (L ? L.total : 0), dm = L ? Math.round(dy / 12) : d, pm = a ? dm / a * 100 : 0;
        $('dN').textContent = sg(dm) + (L ? '*' : '');
        $('dP').textContent = pct(pm) + ' / hó' + (L ? ' (átlag)' : '');
        $('dY').textContent = sg(dy) + (L ? '*' : '');
        $('dYp').textContent = pct(a ? dy / (a * 12) * 100 : 0) + ' / év';
        var yrB = dsc.querySelector('.fb .yr');
        if (yrB)
            yrB.textContent = L ? 'ebből év végén ' + sg(L.total) : '12 hónap, változatlan bér';
        var lr = $('lr27');
        if (lr) {
            lr.hidden = !L;
            if (L)
                lr.textContent = '* havi átlag az év végi visszatérítéssel együtt: havonta kézhez ' + grp(b) + ' Ft, év végén +' + grp(L.total) + ' Ft (minden kedvezménnyel)';
        }
        var P2 = function (x) { return (x * 100).toFixed(2).replace('.', ',') + '%'; }, e6 = s.e26, e7 = s.e27, EF = $('effb');
        if (EF && e6 && e7) {
            var nm = { szocho: 'szocho 13%', kiva: 'kiva 10%', none: 'munkáltatói közteher nélkül' }[s.empT];
            if (s.empT !== 'none' && !(e6.er && e7.er)) {
                var kn = s.empT === 'kiva' ? 'kiva' : 'szocho', kf = nm;
                nm = !e6.er && !e7.er ? 'nyugdíjas: ' + kn + ' nélkül' : e6.er ? '2026: ' + kf + ', 2027: nyugdíjas, ' + kn + ' nélkül' : '2026: nyugdíjas, ' + kn + ' nélkül, 2027: ' + kf;
            }
            function cel(t, x, y, good) { var dd = (y - x) * 100, cl = Math.abs(dd) < 0.005 ? '' : ((dd > 0) === good ? 'up' : 'dn'); return '<div class="efc"><small>' + t + '</small><div class="efv"><span class="e6">' + P2(x) + '</span><span class="ar">→</span><span class="e7">' + P2(y) + '</span></div><em class="' + cl + '">' + (dd > 0 ? '+' : dd < 0 ? '−' : '±') + Math.abs(dd).toFixed(2).replace('.', ',') + ' %-pont</em></div>'; }
            EF.innerHTML = cel('Effektív szja-kulcs', e6.szja, e7.szja, false) + cel('Effektív munkavállalói közteher', e6.emp, e7.emp, false) + cel('Nettó a teljes munkáltatói költség %-ában <span>(' + nm + ')</span>', e6.net, e7.net, true);
        }
        var c = d > 0 ? '#14864a' : d < 0 ? '#c62f2f' : '#6b7874', k = d > 0 ? 'rgba(65,194,122,0.6)' : d < 0 ? 'rgba(238,93,93,0.6)' : 'rgba(120,150,140,0.4)';
        dsc.style.setProperty('--dc', c);
        dsc.style.setProperty('--dk', k);
        dsc.setAttribute('aria-label', 'A nettó béred havi változása 2026-ról 2027-re: ' + sg(d) + ', ' + pct(p));
        if (lastD !== null && d !== lastD) {
            clearTimeout(spT);
            spT = trackTimeout(spin, 280);
        }
        lastD = d;
        $('rv26').textContent = grp(a);
        $('rv27').textContent = grp(b);
        $('rvd').innerHTML = '<em>' + pct(p) + '</em>' + (d > 0 ? '+' : '') + grp(d);
        $('rvd').style.color = d < 0 ? 'var(--dn)' : '#5fe09a';
        var cc = d < 0 ? 'var(--dn)' : 'var(--up)';
        $('rvdI').style.background = cc;
        $('rvdI').style.color = cc;
    }
    trackInterval(function () { var b = $('shareBtn'), h = $('shareHint'); if (b && h)
        h.hidden = !b.hidden; }, 800);
    trackMutationObserver(sync).observe($('chgSum'), { childList: true, subtree: true, characterData: true });
    sync();
    window.__thSync = sync;
})();

return dispose;
}

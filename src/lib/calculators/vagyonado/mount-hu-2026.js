export default function mount(host){
const cleanup=[],timers=new Set(),recognitions=new Set();let disposed=false;
const listen=(target,type,fn,options)=>{target.addEventListener(type,fn,options);cleanup.push(()=>target.removeEventListener(type,fn,options));};
const trackTimeout=(fn,ms,...args)=>{const id=globalThis.setTimeout(()=>{timers.delete(id);if(!disposed)fn(...args)},ms);timers.add(id);return id;};
const trackRecognition=(SR)=>{const r=new SR();recognitions.add(r);return r;};
const drafts=new Map();const localStorage={getItem:k=>drafts.get(k)??null,setItem:(k,v)=>drafts.set(k,String(v)),removeItem:k=>drafts.delete(k)};
const scope={FCVA:{},FCVA_CONFIG:{"version":"1.4.0","siteUrl":"https://xlntbi.hu/","siteLabel":"xlntbi.hu","portraitUrl":"","dictation":true,"ai":{"enabled":false},"expert":{"name":"XLNT BI","title":"Könyvelés és adótanácsadás","lines":["xlntbi.hu"]},"assets":{"fontRegular":"/calculator-assets/wealth-tax/regular.ttf","fontSemiBold":"/calculator-assets/wealth-tax/semibold.ttf","logo":"","logoPng":""},"legal":{"legalText":"A kalkulátor tájékoztató jellegű becslés a megadott adatok és a 2026. évi LXXV. törvény alapján. Nem helyettesíti az értékbecslést, az adótanácsadást vagy a bevallás szakszerű elkészítését. A külföldi illetőségű és vagyonkezelési adóalanyokat nem kezeli.","privacyText":"A számítás, a szöveg értelmezése és a PDF az eszközödön készül. A beírt adatokat nem küldjük szerverre. A piszkozat csak a megnyitott oldalon marad meg; későbbi folytatáshoz mentsd a PDF-et. Diktálásnál a böngésző beszédfelismerőjének adatkezelési feltételei érvényesek.","privacyUrl":"/adatvedelmi-tajekoztato"}}};
const window=new Proxy(globalThis.window,{get(t,k){if(k in scope)return scope[k];const v=Reflect.get(t,k,t);return typeof v==='function'?v.bind(t):v},set(t,k,v){scope[k]=v;return true}});const self=window;
const dispose=()=>{disposed=true;cleanup.splice(0).forEach(fn=>fn());timers.forEach(id=>clearTimeout(id));recognitions.forEach(r=>{r.onend=null;r.onresult=null;r.onerror=null;try{r.abort()}catch{}});drafts.clear();};

(function (root, factory) {
    var api = factory();
    if (typeof module === "object" && module.exports) {
        module.exports = api;
    }
    root.FCVA = root.FCVA || {};
    root.FCVA.engine = api;
})(typeof self !== "undefined" ? self : this, function () {
    "use strict";
    var C = {
        YEAR: 2026,
        CUTOFF: "2026. december 31.",
        DEADLINE: "2027. augusztus 31.",
        FREE_PART: 1e9,
        BAND1_LIMIT: 99e9,
        RATE1: 0.01,
        RATE2: 0.015,
        CAP_RATE: 0.15,
        SIMPLE_EQUITY_LIMIT: 100e6,
        HIDDEN_RESERVE_LIMIT: 500e6,
        ART_LIMIT: 3e6,
        VEHICLE_LIMIT: 10e6,
        FEE_SHARE: 0.5,
        FEE_CAP: 2e6,
        METHOD_FEE: 100000
    };
    function num(v) {
        if (v === null || v === undefined || v === "")
            return 0;
        if (typeof v === "number")
            return isFinite(v) ? v : 0;
        var s = String(v).replace(/\s| /g, "").replace(",", ".");
        var n = Number(s);
        return isFinite(n) ? n : 0;
    }
    function clamp01(x) { return Math.max(0, Math.min(1, x)); }
    function pct(v) { return clamp01(num(String(v === undefined || v === null ? "" : v).replace("%", "")) / 100); }
    function pos(v) { return Math.max(0, num(v)); }
    function pnum(v) { return num(String(v === undefined || v === null ? "" : v).replace("%", "")); }
    function allocation(o) {
        o = o || {};
        var share = o.share === undefined || o.share === "" ? 1 : pct(o.share);
        var w = [];
        var type = o.ownerType || "sajat";
        var f = share, text;
        var shareTxt = share < 1 ? fmtPct(share * 100) + " tulajdoni h\u00E1nyad" : "";
        if (type === "kozos") {
            var mode = o.kozosMode || "fele";
            var reg = o.registeredTo || "nincs";
            var m = 0.5;
            if (mode === "szerzodes") {
                m = (o.kozosPct === "" || o.kozosPct === undefined || o.kozosPct === null) ? 0.5 : pct(o.kozosPct);
                text = "h\u00E1zast\u00E1rsi k\u00F6z\u00F6s vagyon, vagyonjogi szerz\u0151d\u00E9s szerint " + fmtPct(m * 100);
            }
            else if (mode === "teljes") {
                if (reg !== "en") {
                    w.push("A teljes besz\u00E1m\u00EDt\u00E1s csak az \u00D6n nev\u00E9n nyilv\u00E1ntartott k\u00F6z\u00F6s vagyonelemn\u00E9l v\u00E1laszthat\u00F3 [10. \u00A7 (2) b)]. Felez\u00E9ssel sz\u00E1moltunk.");
                    m = 0.5;
                    text = "h\u00E1zast\u00E1rsi k\u00F6z\u00F6s vagyon, felezve";
                }
                else {
                    m = 1;
                    text = "h\u00E1zast\u00E1rsi k\u00F6z\u00F6s vagyon, teljes \u00E9rt\u00E9k \u00D6nn\u00E9l (egyez\u0151 h\u00E1zast\u00E1rsi nyilatkozat kell)";
                }
            }
            else if (mode === "nulla") {
                if (reg !== "hazastars") {
                    w.push("A k\u00F6z\u00F6s vagyonelem csak akkor hagyhat\u00F3 ki \u00D6nn\u00E9l, ha a h\u00E1zast\u00E1rsa nev\u00E9n van nyilv\u00E1ntartva, \u00E9s \u0151 a teljes besz\u00E1m\u00EDt\u00E1st v\u00E1lasztja. Felez\u00E9ssel sz\u00E1moltunk.");
                    m = 0.5;
                    text = "h\u00E1zast\u00E1rsi k\u00F6z\u00F6s vagyon, felezve";
                }
                else {
                    m = 0;
                    text = "h\u00E1zast\u00E1rsi k\u00F6z\u00F6s vagyon, teljes \u00E9rt\u00E9k a h\u00E1zast\u00E1rsn\u00E1l";
                }
            }
            else {
                text = "h\u00E1zast\u00E1rsi k\u00F6z\u00F6s vagyon, felezve";
            }
            f = share * m;
        }
        else if (type === "gyermek") {
            var g = o.custody === "egyedul" ? 1 : 0.5;
            f = share * g;
            text = "kiskor\u00FA gyermek vagyona, " + (g === 1 ? "teljes \u00E9rt\u00E9k (egyed\u00FCli sz\u00FCl\u0151i fel\u00FCgyelet)" : "fele (k\u00F6z\u00F6s sz\u00FCl\u0151i fel\u00FCgyelet)") + " [10. \u00A7 (5)]";
        }
        else {
            text = "saj\u00E1t vagyon";
        }
        if (shareTxt)
            text = shareTxt + ", " + text;
        return { factor: f, text: text, warnings: w };
    }
    function minorityRate(combinedPct) {
        if (combinedPct < 33)
            return 0.30;
        if (combinedPct < 50)
            return 0.25;
        return 0;
    }
    function annualize(profit, days) {
        var d = num(days) || 365;
        return num(profit) * 365 / d;
    }
    function valueCompany(c) {
        var steps = [], warnings = [], choices = [];
        var share = pct(c.sharePct);
        var label = c.label || "T\u00E1rsas\u00E1gi r\u00E9szesed\u00E9s";
        var method = c.method || "altalanos";
        var value = 0;
        if (c.listed) {
            value = pos(c.marketValue);
            steps.push(["T\u0151zsdei r\u00E9szesed\u00E9s piaci \u00E9rt\u00E9ke", value, "T\u0151zsd\u00E9n jegyzett r\u00E9szv\u00E9nyn\u00E9l a fordul\u00F3napi z\u00E1r\u00F3\u00E1rfolyam, illetve a forgalommal s\u00FAlyozott \u00E1tlag\u00E1r alapj\u00E1n sz\u00E1m\u00EDtott \u00E9rt\u00E9k. T\u00F6rv\u00E9nyhely: 15. \u00A7 (2) bekezd\u00E9s."]);
            return { value: value, steps: steps, warnings: warnings, choices: choices, method: "tozsdei" };
        }
        if (method === "ertekeles") {
            value = pos(c.directValue);
            steps.push(["A r\u00E9szesed\u00E9s \u00E9rt\u00E9ke c\u00E9g\u00E9rt\u00E9kel\u00E9s vagy \u00FCgyleti \u00E1r alapj\u00E1n", value, "F\u00FCggetlen c\u00E9g\u00E9rt\u00E9kel\u0151 \u00E1ltal meg\u00E1llap\u00EDtott \u00E9rt\u00E9k, vagy egy \u00E9ven bel\u00FCli, egym\u00E1st\u00F3l f\u00FCggetlen felek k\u00F6z\u00F6tti, legal\u00E1bb 10 sz\u00E1zal\u00E9kos r\u00E9szesed\u00E9s-\u00E1truh\u00E1z\u00E1s \u00E1ra. T\u00F6rv\u00E9nyhely: 15. \u00A7 (4) bekezd\u00E9s, 1. mell\u00E9klet 5. pont e) alpont."]);
            return { value: value, steps: steps, warnings: warnings, choices: choices, method: method };
        }
        var stRaw = num(c.equity);
        steps.push(["Saj\u00E1t t\u0151ke az utols\u00F3 lez\u00E1rt besz\u00E1mol\u00F3ban", stRaw, "A c\u00E9g m\u00E9rleg\u00E9ben szerepl\u0151 saj\u00E1t t\u0151ke a bevall\u00E1s elk\u00E9sz\u00EDt\u00E9sekor rendelkez\u00E9sre \u00E1ll\u00F3 legutols\u00F3 lez\u00E1rt \u00FCzleti \u00E9vi besz\u00E1mol\u00F3b\u00F3l."]);
        var simpleEligible = stRaw <= C.SIMPLE_EQUITY_LIMIT;
        if (c.simplified100 && !simpleEligible) {
            warnings.push(label + ": a 100 milli\u00F3 forintos egyszer\u0171s\u00EDt\u00E9s nem v\u00E1laszthat\u00F3, mert a besz\u00E1mol\u00F3 szerinti saj\u00E1t t\u0151ke meghaladja a 100 milli\u00F3 forint-ot.");
        }
        if (c.simplified100 && simpleEligible) {
            var st0 = Math.max(0, stRaw);
            value = st0 * share;
            steps.push(["V\u00E1lasztott egyszer\u0171s\u00EDt\u00E9s: saj\u00E1t t\u0151ke \u00D7 tulajdoni h\u00E1nyad", value, "Legfeljebb 100 milli\u00F3 forint saj\u00E1t t\u0151k\u00E9n\u00E9l v\u00E1laszthat\u00F3: a r\u00E9szesed\u00E9s \u00E9rt\u00E9ke a saj\u00E1t t\u0151k\u00E9nek az \u00D6n tulajdoni h\u00E1nyad\u00E1ra jut\u00F3 r\u00E9sze, hozam\u00E9rt\u00E9k \u00E9s kisebbs\u00E9gi cs\u00F6kkent\u00E9s n\u00E9lk\u00FCl. T\u00F6rv\u00E9nyhely: 15. \u00A7 (9) bekezd\u00E9s."]);
            choices.push(label + ": a 15. \u00A7 (9) szerinti, saj\u00E1t t\u0151k\u00E9n alapul\u00F3 \u00E9rt\u00E9kel\u00E9st v\u00E1lasztotta (hozam\u00E9rt\u00E9k \u00E9s kisebbs\u00E9gi cs\u00F6kkent\u00E9s n\u00E9lk\u00FCl).");
            return { value: value, steps: steps, warnings: warnings, choices: choices, method: "egyszerusitett" };
        }
        var st = Math.max(0, stRaw);
        if (stRaw < 0)
            steps.push(["Negat\u00EDv saj\u00E1t t\u0151ke helyett nulla", 0, "Negat\u00EDv saj\u00E1t t\u0151k\u00E9vel a t\u00F6rv\u00E9ny nem sz\u00E1mol, helyette null\u00E1t kell figyelembe venni. T\u00F6rv\u00E9nyhely: 1. mell\u00E9klet 5. pont a) alpont."]);
        var hr = num(c.hiddenReserve);
        if (stRaw > C.HIDDEN_RESERVE_LIMIT) {
            if (!hr && !c.hiddenReserveZeroConfirmed)
                warnings.push(label + ": 500 milli\u00F3 forint feletti saj\u00E1t t\u0151k\u00E9n\u00E9l a rejtett tartal\u00E9kkal korrig\u00E1lni kell [1. mell\u00E9klet 4. a)]. Adja meg az \u00F6sszeg\u00E9t (ha nulla, jel\u00F6lje).");
            st += Math.max(0, hr);
            steps.push(["+ Rejtett tartal\u00E9k", Math.max(0, hr), "A c\u00E9g eszk\u00F6zeinek k\u00F6nyv szerinti \u00E9s piaci \u00E9rt\u00E9ke k\u00F6z\u00F6tti k\u00FCl\u00F6nbs\u00E9g (p\u00E9ld\u00E1ul egy fel\u00E9rt\u00E9kel\u0151d\u00F6tt ingatlan), cs\u00F6kkentve az ezut\u00E1n fizetend\u0151 ad\u00F3val. 500 milli\u00F3 forint feletti saj\u00E1t t\u0151k\u00E9n\u00E9l k\u00F6telez\u0151 figyelembe venni. T\u00F6rv\u00E9nyhely: 1. mell\u00E9klet 4. pont a) alpont."]);
        }
        else if (c.includeHiddenReserve && hr > 0) {
            st += hr;
            steps.push(["+ Rejtett tartal\u00E9k (\u00F6nk\u00E9ntesen figyelembe v\u00E9ve)", hr, "A c\u00E9g eszk\u00F6zeinek k\u00F6nyv szerinti \u00E9s piaci \u00E9rt\u00E9ke k\u00F6z\u00F6tti k\u00FCl\u00F6nbs\u00E9g. 500 milli\u00F3 forint saj\u00E1t t\u0151k\u00E9ig nem k\u00F6telez\u0151, \u00D6n m\u00E9gis figyelembe vette."]);
        }
        else if (hr > 0) {
            choices.push(label + ": a legfeljebb 500 milli\u00F3 forint saj\u00E1t t\u0151ke miatt a rejtett tartal\u00E9k korrekci\u00F3j\u00E1t elhagyta [1. mell\u00E9klet 4. b)].");
        }
        var div = num(c.dividendAfter);
        if (div > 0) {
            st = Math.max(0, st - div);
            steps.push(["\u2212 A besz\u00E1mol\u00F3 fordul\u00F3napja ut\u00E1n j\u00F3v\u00E1hagyott osztal\u00E9k", -div, "Az osztal\u00E9k a j\u00F3v\u00E1hagy\u00E1s ut\u00E1n m\u00E1r nem a c\u00E9g vagyona, ez\u00E9rt a saj\u00E1t t\u0151k\u00E9b\u0151l levonjuk. T\u00F6rv\u00E9nyhely: 1. mell\u00E9klet 4. pont e) alpont."]);
        }
        steps.push(["Figyelembe vett saj\u00E1t t\u0151ke", st, "A besz\u00E1mol\u00F3 szerinti saj\u00E1t t\u0151ke a fenti korrekci\u00F3kkal."]);
        if (method === "holding") {
            value = st * share;
            steps.push(["Holdingt\u00E1rsas\u00E1g: saj\u00E1t t\u0151ke \u00D7 tulajdoni h\u00E1nyad", value, "\u00D6sszevont (konszolid\u00E1lt) besz\u00E1mol\u00F3t nem k\u00E9sz\u00EDt\u0151 holdingt\u00E1rsas\u00E1gn\u00E1l a korrig\u00E1lt saj\u00E1t t\u0151k\u00E9nek az \u00D6n tulajdoni h\u00E1nyad\u00E1ra jut\u00F3 r\u00E9sze. T\u00F6rv\u00E9nyhely: 1. mell\u00E9klet 2. pont."]);
        }
        else {
            var years = (c.years || []).filter(function (y) { return y && (y.profit !== "" && y.profit !== undefined && y.profit !== null); });
            var H = 0, avg = 0;
            if (method === "fiatal" && c.youngZeroYield) {
                H = 0;
                steps.push(["Hozam\u00E9rt\u00E9k: nulla", 0, "Jogel\u0151d n\u00E9lk\u00FCl alap\u00EDtott t\u00E1rsas\u00E1g els\u0151 h\u00E1rom \u00FCzleti \u00E9v\u00E9ben a hozam\u00E9rt\u00E9k null\u00E1nak vehet\u0151. T\u00F6rv\u00E9nyhely: 1. mell\u00E9klet 3. pont."]);
                choices.push(label + ": a fiatal t\u00E1rsas\u00E1gra vonatkoz\u00F3 nulla hozam\u00E9rt\u00E9ket v\u00E1lasztotta [1. mell\u00E9klet 3.].");
            }
            else {
                if (!years.length)
                    warnings.push(label + ": nincs megadva lez\u00E1rt \u00FCzleti \u00E9vi ad\u00F3zott eredm\u00E9ny, a hozam\u00E9rt\u00E9k 0.");
                var sum = 0;
                years.forEach(function (y, i) {
                    var a = annualize(y.profit, y.days);
                    sum += a;
                    var d = num(y.days) || 365;
                    steps.push([(i + 1) + ". lez\u00E1rt \u00FCzleti \u00E9v ad\u00F3zott eredm\u00E9nye" + (d !== 365 ? " (" + d + " napos \u00E9v, teljes \u00E9vre \u00E1tsz\u00E1m\u00EDtva)" : ""), Math.round(a), d !== 365 ? "A 365 napt\u00F3l elt\u00E9r\u0151 hossz\u00FAs\u00E1g\u00FA \u00FCzleti \u00E9v eredm\u00E9ny\u00E9t teljes \u00E9vre ar\u00E1nyos\u00EDtottuk: eredm\u00E9ny \u00D7 365 \u00F7 " + d + "." : ""]);
                });
                avg = years.length ? sum / years.length : 0;
                H = Math.max(0, avg) / C.CAP_RATE;
                steps.push(["\u00C1tlagos ad\u00F3zott eredm\u00E9ny", Math.round(avg), "Az utols\u00F3 legfeljebb h\u00E1rom lez\u00E1rt \u00FCzleti \u00E9v ad\u00F3zott eredm\u00E9ny\u00E9nek sz\u00E1mtani \u00E1tlaga."]);
                steps.push(["Hozam\u00E9rt\u00E9k = \u00E1tlagos ad\u00F3zott eredm\u00E9ny \u00F7 15%", Math.round(H), "A hozam\u00E9rt\u00E9k azt fejezi ki, mennyit \u00E9r a c\u00E9g a nyeres\u00E9gtermel\u0151 k\u00E9pess\u00E9ge alapj\u00E1n: az \u00E1tlagos \u00E9ves ad\u00F3zott eredm\u00E9nyt elosztjuk 0,15-tel (ez k\u00F6r\u00FClbel\u00FCl 6,67-szeres szorz\u00F3). Ha az \u00E1tlag negat\u00EDv, a hozam\u00E9rt\u00E9k nulla."]);
            }
            value = (st + 2 * H) / 3 * share;
            steps.push(["R\u00E9szesed\u00E9s \u00E9rt\u00E9ke = (saj\u00E1t t\u0151ke + 2 \u00D7 hozam\u00E9rt\u00E9k) \u00F7 3 \u00D7 " + fmtPct(share * 100), Math.round(value), "A t\u00F6rv\u00E9ny a saj\u00E1t t\u0151k\u00E9t egyszeres, a hozam\u00E9rt\u00E9ket k\u00E9tszeres s\u00FAllyal veszi figyelembe; ennek a s\u00FAlyozott \u00E1tlagnak az \u00D6n tulajdoni h\u00E1nyad\u00E1ra jut\u00F3 r\u00E9sze a r\u00E9szesed\u00E9s \u00E9rt\u00E9ke. T\u00F6rv\u00E9nyhely: 1. mell\u00E9klet 1. pont."]);
        }
        var combined = pnum(c.sharePct) + pnum(c.relativesPct);
        var mr = minorityRate(combined);
        if (mr > 0 && c.applyMinority !== false) {
            var red = value * mr;
            value -= red;
            steps.push(["\u2212 Kisebbs\u00E9gi cs\u00F6kkent\u00E9s " + fmtPct(mr * 100) + " (\u00D6n \u00E9s k\u00F6zeli hozz\u00E1tartoz\u00F3i egy\u00FCtt: " + fmtPct(combined) + ")", -Math.round(red), "Ha \u00D6n a k\u00F6zeli hozz\u00E1tartoz\u00F3ival egy\u00FCtt sem rendelkezik legal\u00E1bb 50 sz\u00E1zal\u00E9kos r\u00E9szesed\u00E9ssel, nem ir\u00E1ny\u00EDtja a c\u00E9get, ez\u00E9rt a r\u00E9szesed\u00E9s kev\u00E9sb\u00E9 \u00E9rt\u00E9kes: a t\u00F6rv\u00E9ny 33 sz\u00E1zal\u00E9k alatt 30 sz\u00E1zal\u00E9kkal, 33 \u00E9s 50 sz\u00E1zal\u00E9k k\u00F6z\u00F6tt 25 sz\u00E1zal\u00E9kkal cs\u00F6kkenti az \u00E9rt\u00E9k\u00E9t. T\u00F6rv\u00E9nyhely: 1. mell\u00E9klet 5. pont d) alpont."]);
        }
        steps.push(["R\u00E9szesed\u00E9s sz\u00E1m\u00EDtott \u00E9rt\u00E9ke", Math.round(value), ""]);
        return { value: value, steps: steps, warnings: warnings, choices: choices, method: method };
    }
    function movableIncluded(m) {
        var v = pos(m.value);
        var personal = m.personalUse !== false;
        if (!personal)
            return { included: true, reason: "nem szem\u00E9lyes haszn\u00E1lat\u00FA, teljes \u00E9rt\u00E9k [9. \u00A7 (4)]" };
        if (m.kind === "jarmu") {
            return v > C.VEHICLE_LIMIT
                ? { included: true, reason: "10 milli\u00F3 forint feletti j\u00E1rm\u0171, teljes \u00E9rt\u00E9k [9. \u00A7 (3) b)]" }
                : { included: false, reason: "legfeljebb 10 milli\u00F3 forintos, szem\u00E9lyes haszn\u00E1lat\u00FA j\u00E1rm\u0171 \u2013 nem sz\u00E1m\u00EDt bele [9. \u00A7 (3) b)]" };
        }
        if (m.kind === "mutargy" || m.kind === "ekszer" || m.kind === "gyujtemeny") {
            return v > C.ART_LIMIT
                ? { included: true, reason: "3 milli\u00F3 forint feletti t\u00E9tel, teljes \u00E9rt\u00E9k [9. \u00A7 (3) a)]" }
                : { included: false, reason: "legfeljebb 3 milli\u00F3 forintos, szem\u00E9lyes haszn\u00E1lat\u00FA t\u00E9tel \u2013 nem sz\u00E1m\u00EDt bele [9. \u00A7 (3) a)]" };
        }
        return { included: false, reason: "szem\u00E9lyes haszn\u00E1lati / berendez\u00E9si t\u00E1rgy \u2013 nem sz\u00E1m\u00EDt bele [9. \u00A7 (3)]" };
    }
    var CATS = ["realEstate", "companies", "financial", "movables", "other"];
    function calculate(state) {
        state = state || {};
        var items = state.items || {};
        var res = {
            lines: [],
            companies: [],
            debts: [],
            reductions: [],
            warnings: [],
            choices: [],
            byCategory: {},
            totals: {}
        };
        var subj = state.subject || {};
        if (subj.residency === "kulfoldi") {
            res.warnings.push("K\u00FClf\u00F6ldi illet\u0151s\u00E9g\u0171 ad\u00F3alanyn\u00E1l csak a 7. \u00A7 (2) szerinti magyarorsz\u00E1gi vagyon ad\u00F3k\u00F6teles, egyezm\u00E9ny is m\u00F3dos\u00EDthatja. Ezt az esetet a kalkul\u00E1tor nem kezeli: forduljon szak\u00E9rt\u0151h\u00F6z.");
        }
        var gross = 0;
        CATS.forEach(function (cat) { res.byCategory[cat] = 0; });
        var allItems = [].concat.apply([], CATS.map(function (c) { return items[c] || []; })).concat(state.debts || []);
        if (subj.married === false && allItems.some(function (x) { return x && x.ownerType === "kozos"; }))
            res.warnings.push("Van h\u00E1zast\u00E1rsi k\u00F6z\u00F6s vagyonk\u00E9nt jel\u00F6lt t\u00E9tel, de a \u201EH\u00E1zas vagyok\u201D nincs bejel\u00F6lve. Ellen\u0151rizze a t\u00E9telek tulajdoni jelleg\u00E9t.");
        if (subj.hasMinorChild === false && allItems.some(function (x) { return x && x.ownerType === "gyermek"; }))
            res.warnings.push("Van kiskor\u00FA gyermek vagyonak\u00E9nt jel\u00F6lt t\u00E9tel, de ez a lehet\u0151s\u00E9g az ad\u00F3alanyn\u00E1l nincs bejel\u00F6lve. Ellen\u0151rizze a t\u00E9telek tulajdoni jelleg\u00E9t.");
        function addLine(cat, it, total, alloc, included, note, extra) {
            var counted = included ? total * alloc.factor : 0;
            gross += counted;
            res.byCategory[cat] += counted;
            alloc.warnings.forEach(function (w) { res.warnings.push((it.label || "Vagyonelem") + ": " + w); });
            var line = Object.assign({ cat: cat, id: it.id, label: it.label || "", kind: it.kind || "", total: total, factor: alloc.factor, allocText: alloc.text, included: included, counted: counted, note: note || "", verified: it.verified !== false }, extra || {});
            res.lines.push(line);
            if (alloc.factor === 1 && it.ownerType === "kozos" && it.kozosMode === "teljes") {
                res.choices.push((it.label || "K\u00F6z\u00F6s vagyonelem") + ": teljes besz\u00E1m\u00EDt\u00E1s \u00D6nn\u00E9l \u2013 mindk\u00E9t h\u00E1zast\u00E1rs egyez\u0151 nyilatkozata sz\u00FCks\u00E9ges a NAV \u0171rlapj\u00E1n, a bevall\u00E1si hat\u00E1rid\u0151ig [10. \u00A7 (2)\u2013(3)].");
            }
            if (alloc.factor === 0 && it.ownerType === "kozos" && it.kozosMode === "nulla") {
                res.choices.push((it.label || "K\u00F6z\u00F6s vagyonelem") + ": teljes besz\u00E1m\u00EDt\u00E1s a h\u00E1zast\u00E1rsn\u00E1l \u2013 egyez\u0151 nyilatkozat sz\u00FCks\u00E9ges [10. \u00A7 (2)\u2013(3)].");
            }
            return line;
        }
        (items.realEstate || []).forEach(function (it) {
            var a = allocation(it);
            addLine("realEstate", it, pos(it.value), a, true, methodText(it.valueMethod), { localTaxPaid: pos(it.localTaxPaid) });
        });
        (items.companies || []).forEach(function (it) {
            var v = valueCompany(it);
            var a = allocation(Object.assign({}, it, { share: 100 }));
            v.warnings.forEach(function (w) { res.warnings.push(w); });
            v.choices.forEach(function (w) { res.choices.push(w); });
            var line = addLine("companies", it, v.value, a, true, companyMethodText(v.method, it), {});
            res.companies.push({ id: it.id, label: it.label || "T\u00E1rsas\u00E1gi r\u00E9szesed\u00E9s", steps: v.steps, value: v.value, counted: line.counted, allocText: a.text });
        });
        (items.financial || []).forEach(function (it) {
            var a = allocation(it);
            addLine("financial", it, pos(it.value), a, true, financialText(it.kind), {});
        });
        (items.movables || []).forEach(function (it) {
            var a = allocation(it);
            var inc = movableIncluded(it);
            addLine("movables", it, pos(it.value), a, inc.included, inc.reason, { vehicleTaxPaid: pos(it.vehicleTaxPaid) });
        });
        (items.other || []).forEach(function (it) {
            var a = allocation(it);
            addLine("other", it, pos(it.value), a, true, otherText(it.kind), {});
        });
        var debtTotal = 0;
        (state.debts || []).forEach(function (d) {
            var a = allocation(d);
            var amt = pos(d.amount) * a.factor;
            debtTotal += amt;
            a.warnings.forEach(function (w) { res.warnings.push((d.label || "Tartoz\u00E1s") + ": " + w); });
            res.debts.push({ id: d.id, label: d.label || "Tartoz\u00E1s", kind: d.kind || "b", total: pos(d.amount), factor: a.factor, allocText: a.text, counted: amt, note: debtText(d.kind), verified: d.verified !== false });
        });
        var net = gross - debtTotal;
        var base = Math.max(0, net - C.FREE_PART);
        var t1 = Math.min(base, C.BAND1_LIMIT) * C.RATE1;
        var t2 = Math.max(0, base - C.BAND1_LIMIT) * C.RATE2;
        var computed = t1 + t2;
        var red = state.reductions || {};
        var wanted = [];
        var feePaid = pos(red.valuationFeePaid);
        if (feePaid > 0)
            wanted.push(["K\u00F6telez\u0151 \u00E9rt\u00E9kel\u00E9s d\u00EDj\u00E1nak 50%-a, legfeljebb 2 milli\u00F3 forint [12. \u00A7 (2) a)]", Math.min(feePaid * C.FEE_SHARE, C.FEE_CAP)]);
        var lt = 0, vt = 0;
        res.lines.forEach(function (l) {
            if (!l.included || l.counted <= 0)
                return;
            if (l.localTaxPaid)
                lt += l.localTaxPaid;
            if (l.vehicleTaxPaid)
                vt += l.vehicleTaxPaid;
        });
        res.lines.forEach(function (l) {
            if (!l.included && l.vehicleTaxPaid)
                res.warnings.push((l.label || "J\u00E1rm\u0171") + ": a vagyonad\u00F3ba nem sz\u00E1m\u00EDt\u00F3 j\u00E1rm\u0171 g\u00E9pj\u00E1rm\u0171ad\u00F3ja nem vonhat\u00F3 le [12. \u00A7 (2) b)].");
        });
        if (lt > 0)
            wanted.push(["Besz\u00E1m\u00EDtott ingatlan ut\u00E1n megfizetett helyi ad\u00F3 (\u00E9p\u00EDtm\u00E9ny-, telek-, kommun\u00E1lis ad\u00F3) [12. \u00A7 (2) ba)]", lt]);
        if (vt > 0)
            wanted.push(["Besz\u00E1m\u00EDtott j\u00E1rm\u0171 ut\u00E1n megfizetett g\u00E9pj\u00E1rm\u0171ad\u00F3 [12. \u00A7 (2) bb)]", vt]);
        if (red.methodFee)
            wanted.push(["\u00C9rt\u00E9kel\u00E9si m\u00F3dszer egyeztet\u00E9s\u00E9nek d\u00EDja [33. \u00A7 (5)]", C.METHOD_FEE]);
        var left = computed, redTotal = 0;
        wanted.forEach(function (w) {
            var use = Math.min(w[1], left);
            left -= use;
            redTotal += use;
            res.reductions.push({ label: w[0], claimed: w[1], applied: use });
        });
        var payable = Math.max(0, computed - redTotal);
        var rounded = Math.round(payable / 1000) * 1000;
        if (payable > 0 && rounded === 0)
            res.warnings.push("A fizetend\u0151 ad\u00F3 pozit\u00EDv, de ezer forintra kerek\u00EDtve nulla. A bevall\u00E1si k\u00F6telezetts\u00E9get k\u00FCl\u00F6n vizsg\u00E1lni kell [29. \u00A7 (1), (7)].");
        var unverified = res.lines.filter(function (l) { return !l.verified; }).length + res.debts.filter(function (d) { return !d.verified; }).length;
        res.totals = {
            gross: gross,
            debts: debtTotal,
            net: net,
            freePart: Math.min(Math.max(net, 0), C.FREE_PART),
            base: base,
            tax1: t1,
            tax2: t2,
            computed: computed,
            reductions: redTotal,
            payable: payable,
            payableRounded: rounded,
            filingRequired: rounded > 0,
            unverified: unverified
        };
        return res;
    }
    function methodText(m) {
        return ({
            ugyleti: "\u00FCgyleti \u00E9rt\u00E9k (12 h\u00F3napon bel\u00FCli szerz\u00E9s) [19. \u00A7]",
            indexalt: "index\u00E1lt \u00FCgyleti \u00E9rt\u00E9k [19. \u00A7, 21. \u00A7]",
            nav_modell: "NAV t\u00F6meges \u00E9rt\u00E9kel\u00E9si modell [21. \u00A7]",
            ksh: "KSH-\u00E1tlag\u00E1r (term\u0151f\u00F6ld) [21. \u00A7]",
            hirdetes: "hirdet\u00E9si \u00E1rakon alapul\u00F3 \u00E9rt\u00E9k [21. \u00A7]",
            szakertoi: "f\u00FCggetlen szak\u00E9rt\u0151i forgalmi \u00E9rt\u00E9k [21. \u00A7 (7)]",
            kulfoldi: "k\u00FClf\u00F6ldi ingatlan \u00E9rt\u00E9ke [23. \u00A7]"
        })[m] || "\u00E9rt\u00E9kel\u00E9si m\u00F3d megadva a felhaszn\u00E1l\u00F3 \u00E1ltal";
    }
    function companyMethodText(m, c) {
        return ({
            tozsdei: "t\u0151zsdei r\u00E9szesed\u00E9s",
            ertekeles: "c\u00E9g\u00E9rt\u00E9kel\u00E9s / \u00FCgyleti \u00E1r",
            egyszerusitett: "saj\u00E1t t\u0151ke alap\u00FA egyszer\u0171s\u00EDt\u00E9s [15. \u00A7 (9)]",
            holding: "holding \u2013 korrig\u00E1lt saj\u00E1t t\u0151ke [1. mell\u00E9klet 2.]",
            fiatal: "fiatal t\u00E1rsas\u00E1g [1. mell\u00E9klet 3.]",
            altalanos: "\u00E1ltal\u00E1nos k\u00E9plet: (saj\u00E1t t\u0151ke + 2 \u00D7 hozam\u00E9rt\u00E9k) \u00F7 3 [1. mell\u00E9klet 1. pont]"
        })[m] + (c && pnum(c.sharePct) ? ", " + fmtPct(pnum(c.sharePct)) + " r\u00E9szesed\u00E9s" : "");
    }
    var FIN = {
        bank: "banksz\u00E1mla, bet\u00E9t", keszpenz: "k\u00E9szp\u00E9nz", allampapir: "\u00E1llampap\u00EDr, k\u00F6tv\u00E9ny (20 keresked\u00E9si napos \u00E1tlag) [25. \u00A7]",
        ertekpapir: "r\u00E9szv\u00E9ny, egy\u00E9b \u00E9rt\u00E9kpap\u00EDr [25. \u00A7]", befalap: "befektet\u00E9si jegy (nett\u00F3 eszk\u00F6z\u00E9rt\u00E9k) [25. \u00A7 (4)]",
        tbsz: "tart\u00F3s befektet\u00E9si sz\u00E1mla", kripto: "kriptoeszk\u00F6z (fordul\u00F3napi z\u00E1r\u00F3\u00E1rfolyam) [25. \u00A7 (12)]",
        nemesfem: "befektet\u00E9si nemesf\u00E9m, dr\u00E1gak\u0151 [25. \u00A7 (13)]", kovetel: "k\u00F6vetel\u00E9s, k\u00F6lcs\u00F6n, tagi k\u00F6lcs\u00F6n (t\u0151ke\u00F6sszeg) [25. \u00A7 (6)]",
        biztositas: "biztos\u00EDt\u00E1s (visszav\u00E1s\u00E1rl\u00E1si \u00E9rt\u00E9k) [25. \u00A7 (8)\u2013(11)]", egyeb: "egy\u00E9b p\u00E9nz\u00FCgyi vagyon"
    };
    function financialText(k) { return FIN[k] || FIN.egyeb; }
    function otherText(k) {
        return ({ ev: "egy\u00E9ni v\u00E1llalkoz\u00F3i nett\u00F3 vagyon [16. \u00A7]", jog: "vagyoni \u00E9rt\u00E9k\u0171 jog (haszon\u00E9lvezet, haszn\u00E1lati jog) [26. \u00A7]", opcio: "opci\u00F3s \u00E9s hasonl\u00F3 jog [27. \u00A7]", szovetkezet: "tags\u00E1gi jog nem gazdas\u00E1gi t\u00E1rsas\u00E1gban [17. \u00A7]" })[k] || "egy\u00E9b vagyon";
    }
    function debtText(k) {
        return ({ a: "jogszab\u00E1lyon, joger\u0151s b\u00EDr\u00F3s\u00E1gi / v\u00E9gleges hat\u00F3s\u00E1gi d\u00F6nt\u00E9sen alapul\u00F3 [9. \u00A7 (1) a)]", b: "hitel- vagy k\u00F6lcs\u00F6nszerz\u0151d\u00E9s (k\u00F6z- vagy teljes bizony\u00EDt\u00F3 erej\u0171 mag\u00E1nokirat) [9. \u00A7 (1) b)]", c: "r\u00E9szletv\u00E9tel fennmarad\u00F3 v\u00E9tel\u00E1ra [9. \u00A7 (1) c)]" })[k] || "";
    }
    function documentChecklist(state, res) {
        var it = state.items || {};
        var out = [];
        if ((it.realEstate || []).length) {
            out.push("Tulajdoni lapok a 2026. december 31-i \u00E1llapotr\u00F3l, minden ingatlanra.");
            out.push("Szerz\u00E9si okiratok (ad\u00E1sv\u00E9teli, aj\u00E1nd\u00E9koz\u00E1si szerz\u0151d\u00E9s, hagyat\u00E9k\u00E1tad\u00F3 v\u00E9gz\u00E9s) \u00E9s az alkalmazott \u00E9rt\u00E9kel\u00E9si adat forr\u00E1sa.");
            if ((it.realEstate || []).some(function (r) { return r.valueMethod === "szakertoi"; }))
                out.push("F\u00FCggetlen szak\u00E9rt\u0151i \u00E9rt\u00E9kbecsl\u00E9s, a d\u00EDj\u00E1r\u00F3l sz\u00F3l\u00F3 sz\u00E1mla \u00E9s a fizet\u00E9si bizonylat.");
            if ((it.realEstate || []).some(function (r) { return num(r.localTaxPaid) > 0; }))
                out.push("Helyi ad\u00F3 hat\u00E1rozatok \u00E9s a 2026. \u00E9vi befizet\u00E9sek igazol\u00E1sa.");
        }
        if ((it.companies || []).length) {
            out.push("A t\u00E1rsas\u00E1gok utols\u00F3 lez\u00E1rt, elfogadott besz\u00E1mol\u00F3i (m\u00E9rleg, eredm\u00E9nykimutat\u00E1s, kieg\u00E9sz\u00EDt\u0151 mell\u00E9klet) \u2013 az e-besz\u00E1mol\u00F3 port\u00E1lr\u00F3l.");
            out.push("Tagjegyz\u00E9k, l\u00E9tes\u00EDt\u0151 okirat a fordul\u00F3napi tulajdoni h\u00E1nyadhoz; a k\u00F6zeli hozz\u00E1tartoz\u00F3k h\u00E1nyad\u00E1nak igazol\u00E1sa.");
            if ((it.companies || []).some(function (c) { return num(c.equity) > 500e6 || c.includeHiddenReserve; }))
                out.push("Rejtett tartal\u00E9k sz\u00E1m\u00EDt\u00E1sa, piaci \u00E9rt\u00E9kek, k\u00F6nyvvizsg\u00E1l\u00F3i fel\u00FClvizsg\u00E1lat; adatk\u00E9r\u00E9s a t\u00E1rsas\u00E1gt\u00F3l [35. \u00A7].");
            if ((it.companies || []).some(function (c) { return num(c.dividendAfter) > 0; }))
                out.push("Az osztal\u00E9kr\u00F3l sz\u00F3l\u00F3 d\u00F6nt\u00E9s \u00E9s a kifizet\u00E9s bizonylata.");
        }
        if ((it.financial || []).length)
            out.push("Bank-, \u00E9rt\u00E9kpap\u00EDr- \u00E9s TBSZ-sz\u00E1mla igazol\u00E1sok a fordul\u00F3napi egyenlegr\u0151l; biztos\u00EDt\u00F3i igazol\u00E1s a visszav\u00E1s\u00E1rl\u00E1si \u00E9rt\u00E9kr\u0151l; k\u00F6lcs\u00F6nszerz\u0151d\u00E9sek.");
        if ((it.movables || []).some(function (m) { return res.lines.some(function (l) { return l.id === m.id && l.included; }); }))
            out.push("Ing\u00F3s\u00E1gok \u00E9rt\u00E9k\u00E9nek igazol\u00E1sa (v\u00E9teli szerz\u0151d\u00E9s, \u00F6sszehasonl\u00EDt\u00F3 piaci adat, szak\u00E9rt\u0151i v\u00E9lem\u00E9ny); forgalmi enged\u00E9ly, g\u00E9pj\u00E1rm\u0171ad\u00F3 befizet\u00E9se.");
        if ((state.debts || []).length)
            out.push("Tartoz\u00E1sok igazol\u00E1sa: k\u00F6lcs\u00F6nszerz\u0151d\u00E9s, bank fordul\u00F3napi egyenlegk\u00F6zl\u0151je, \u00EDt\u00E9let vagy hat\u00E1rozat.");
        if ((state.reductions || {}).valuationFeePaid)
            out.push("K\u00F6telez\u0151 \u00E9rt\u00E9kel\u00E9s sz\u00E1ml\u00E1ja \u00E9s a bevall\u00E1s beny\u00FAjt\u00E1s\u00E1ig teljes\u00EDtett fizet\u00E9s bizonylata.");
        if (res.choices.some(function (c) { return /nyilatkozat/.test(c); }))
            out.push("H\u00E1zast\u00E1rsak egyez\u0151 nyilatkozata a NAV \u0171rlapj\u00E1n, a bevall\u00E1si hat\u00E1rid\u0151ig.");
        out.push("\u00DCgyleti feljegyz\u00E9s a 2026. \u00E9vi jelent\u0151s vagyoni d\u00F6nt\u00E9sek val\u00F3s gazdas\u00E1gi vagy m\u00E9lt\u00E1nyolhat\u00F3 indok\u00E1r\u00F3l [4. \u00A7 (2)].");
        return out;
    }
    function fmtFt(n, opts) {
        n = Math.round(num(n));
        var neg = n < 0;
        n = Math.abs(n);
        var s = String(n).replace(/\B(?=(\d{3})+(?!\d))/g, "\u00A0");
        return (neg ? "\u2212" : "") + s + (opts && opts.noUnit ? "" : "\u00A0Ft");
    }
    function fmtPct(p) {
        var r = Math.round(num(p) * 100) / 100;
        return String(r).replace(".", ",") + "%";
    }
    return {
        C: C, num: num, allocation: allocation, valueCompany: valueCompany, movableIncluded: movableIncluded,
        minorityRate: minorityRate, annualize: annualize, calculate: calculate, documentChecklist: documentChecklist,
        fmtFt: fmtFt, fmtPct: fmtPct, financialText: financialText, methodText: methodText, otherText: otherText, debtText: debtText
    };
});

(function (root, factory) {
    var api = factory();
    if (typeof module === "object" && module.exports) {
        module.exports = api;
    }
    root.FCVA = root.FCVA || {};
    root.FCVA.pdf = api;
})(typeof self !== "undefined" ? self : this, function () {
    "use strict";
    var enc = new TextEncoder();
    function parseTTF(buf) {
        var u8 = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
        var dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
        var n = dv.getUint16(4), tables = {};
        for (var i = 0; i < n; i++) {
            var o = 12 + i * 16;
            var tag = String.fromCharCode(u8[o], u8[o + 1], u8[o + 2], u8[o + 3]);
            tables[tag] = { off: dv.getUint32(o + 8), len: dv.getUint32(o + 12) };
        }
        var head = tables.head.off, hhea = tables.hhea.off, maxp = tables.maxp.off;
        var f = {
            bytes: u8,
            unitsPerEm: dv.getUint16(head + 18),
            bbox: [dv.getInt16(head + 36), dv.getInt16(head + 38), dv.getInt16(head + 40), dv.getInt16(head + 42)],
            ascender: dv.getInt16(hhea + 4),
            descender: dv.getInt16(hhea + 6),
            numGlyphs: dv.getUint16(maxp + 4),
            capHeight: 700, italicAngle: 0, cmap: new Map(), widths: []
        };
        if (tables["OS/2"] && tables["OS/2"].len >= 90)
            f.capHeight = dv.getInt16(tables["OS/2"].off + 88);
        var nh = dv.getUint16(hhea + 34), hm = tables.hmtx.off, last = 0;
        for (var g = 0; g < f.numGlyphs; g++) {
            if (g < nh)
                last = dv.getUint16(hm + g * 4);
            f.widths[g] = last;
        }
        var cm = tables.cmap.off, nsub = dv.getUint16(cm + 2), sub = -1;
        for (var s = 0; s < nsub; s++) {
            var pid = dv.getUint16(cm + 4 + s * 8), eid = dv.getUint16(cm + 6 + s * 8), so = dv.getUint32(cm + 8 + s * 8);
            if (dv.getUint16(cm + so) === 4 && (pid === 3 || pid === 0)) {
                sub = cm + so;
                if (pid === 3 && eid === 1)
                    break;
            }
        }
        if (sub < 0)
            throw new Error("Nincs 4-es cmap");
        var segX2 = dv.getUint16(sub + 6), segs = segX2 / 2;
        var endO = sub + 14, startO = endO + segX2 + 2, deltaO = startO + segX2, roO = deltaO + segX2;
        for (var k = 0; k < segs; k++) {
            var end = dv.getUint16(endO + k * 2), start = dv.getUint16(startO + k * 2);
            var delta = dv.getInt16(deltaO + k * 2), ro = dv.getUint16(roO + k * 2);
            for (var c = start; c <= end && c !== 0xffff; c++) {
                var gid;
                if (ro === 0)
                    gid = (c + delta) & 0xffff;
                else {
                    var ga = roO + k * 2 + ro + (c - start) * 2;
                    gid = dv.getUint16(ga);
                    if (gid)
                        gid = (gid + delta) & 0xffff;
                }
                if (gid)
                    f.cmap.set(c, gid);
            }
        }
        return f;
    }
    function jpegInfo(u8) {
        var i = 2;
        while (i < u8.length) {
            if (u8[i] !== 0xff) {
                i++;
                continue;
            }
            var m = u8[i + 1], len = (u8[i + 2] << 8) | u8[i + 3];
            if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) {
                return { h: (u8[i + 5] << 8) | u8[i + 6], w: (u8[i + 7] << 8) | u8[i + 8], comps: u8[i + 9] };
            }
            i += 2 + len;
        }
        throw new Error("\u00C9rv\u00E9nytelen JPEG");
    }
    async function deflate(u8) {
        if (typeof CompressionStream === "undefined")
            return null;
        var cs = new CompressionStream("deflate");
        var stream = new Blob([u8]).stream().pipeThrough(cs);
        var ab = await new Response(stream).arrayBuffer();
        return new Uint8Array(ab);
    }
    function hex4(n) { return ("0000" + n.toString(16)).slice(-4).toUpperCase(); }
    function f2(n) { return (Math.round(n * 100) / 100).toString(); }
    function pdfStr(s) {
        var out = "FEFF";
        for (var i = 0; i < s.length; i++)
            out += hex4(s.charCodeAt(i));
        return "<" + out + ">";
    }
    function Font(key, ttf, name) {
        this.key = key;
        this.ttf = ttf;
        this.name = name;
        this.used = new Map();
    }
    Font.prototype.gid = function (cp) {
        var g = this.ttf.cmap.get(cp);
        if (g === undefined) {
            if (cp === 0x202f || cp === 0x2009)
                g = this.ttf.cmap.get(0xa0);
            if (g === undefined)
                g = this.ttf.cmap.get(0x3f) || 0;
        }
        return g;
    };
    Font.prototype.encode = function (str) {
        var out = "";
        for (var ch of str) {
            var cp = ch.codePointAt(0), g = this.gid(cp);
            if (!this.used.has(g))
                this.used.set(g, this.ttf.cmap.has(cp) ? cp : (cp === 0x202f || cp === 0x2009 ? 0x20 : 0x3f));
            out += hex4(g);
        }
        return "<" + out + ">";
    };
    Font.prototype.width = function (str, size) {
        var w = 0;
        for (var ch of str)
            w += this.ttf.widths[this.gid(ch.codePointAt(0))] || 0;
        return w * size / this.ttf.unitsPerEm;
    };
    var A4 = [595.28, 841.89];
    function Doc(opts) {
        opts = opts || {};
        this.size = opts.size || A4;
        this.fonts = {};
        this.images = {};
        this.pages = [];
        this.attachments = [];
        this.info = opts.info || {};
        this.lang = opts.lang || "hu-HU";
    }
    Doc.prototype.addFont = function (key, bytes, name) { this.fonts[key] = new Font(key, parseTTF(bytes), name || key); return this.fonts[key]; };
    Doc.prototype.addJpeg = function (key, bytes) {
        var u8 = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
        var inf = jpegInfo(u8);
        this.images[key] = { bytes: u8, w: inf.w, h: inf.h, comps: inf.comps };
        return this.images[key];
    };
    Doc.prototype.attach = function (name, bytes, mime, desc) { this.attachments.push({ name: name, bytes: bytes, mime: mime, desc: desc || name }); };
    Doc.prototype.addPage = function () { var p = new Page(this); this.pages.push(p); return p; };
    Doc.prototype.font = function (k) { return this.fonts[k]; };
    function Page(doc) { this.doc = doc; this.ops = []; this.W = doc.size[0]; this.H = doc.size[1]; this.usedImages = {}; this.links = []; }
    Page.prototype.Y = function (y) { return this.H - y; };
    Page.prototype.color = function (c, stroke) { c = c || [0, 0, 0]; return f2(c[0] / 255) + " " + f2(c[1] / 255) + " " + f2(c[2] / 255) + (stroke ? " RG" : " rg"); };
    Page.prototype.text = function (x, y, str, o) {
        o = o || {};
        var f = this.doc.fonts[o.font || "R"];
        var size = o.size || 10;
        var tw = f.width(str, size) + (o.charSpace ? o.charSpace * Math.max(0, [...str].length - 1) : 0);
        if (o.align === "right")
            x -= tw;
        else if (o.align === "center")
            x -= tw / 2;
        var cs = f2(o.charSpace || 0) + " Tc ";
        this.ops.push("BT " + this.color(o.color) + " /" + f.key + " " + f2(size) + " Tf " + cs + f2(x) + " " + f2(this.Y(y)) + " Td " + f.encode(str) + " Tj ET");
        return f.width(str, size) + (o.charSpace ? o.charSpace * [...str].length : 0);
    };
    Page.prototype.rect = function (x, y, w, h, o) {
        o = o || {};
        var r = o.radius || 0, ops = [];
        if (o.fill)
            ops.push(this.color(o.fill));
        if (o.stroke)
            ops.push(this.color(o.stroke, true) + " " + f2(o.lw || 0.6) + " w");
        ops.push(r ? roundRectPath(x, this.Y(y + h), w, h, r) : f2(x) + " " + f2(this.Y(y + h)) + " " + f2(w) + " " + f2(h) + " re");
        ops.push(o.fill && o.stroke ? "B" : o.fill ? "f" : "S");
        this.ops.push("q " + ops.join(" ") + " Q");
    };
    Page.prototype.line = function (x1, y1, x2, y2, o) {
        o = o || {};
        this.ops.push("q " + this.color(o.color || [0, 0, 0], true) + " " + f2(o.lw || 0.5) + " w " + (o.dash ? "[" + o.dash.join(" ") + "] 0 d " : "") + f2(x1) + " " + f2(this.Y(y1)) + " m " + f2(x2) + " " + f2(this.Y(y2)) + " l S Q");
    };
    Page.prototype.circle = function (cx, cy, r, o) {
        o = o || {};
        var ops = [];
        if (o.fill)
            ops.push(this.color(o.fill));
        if (o.stroke)
            ops.push(this.color(o.stroke, true) + " " + f2(o.lw || 0.6) + " w");
        ops.push(circlePath(cx, this.Y(cy), r));
        ops.push(o.fill && o.stroke ? "B" : o.fill ? "f" : "S");
        this.ops.push("q " + ops.join(" ") + " Q");
    };
    Page.prototype.image = function (key, x, y, w, h) {
        this.usedImages[key] = true;
        this.ops.push("q " + f2(w) + " 0 0 " + f2(h) + " " + f2(x) + " " + f2(this.Y(y + h)) + " cm /Im_" + key + " Do Q");
    };
    Page.prototype.circleImage = function (key, cx, cy, r) {
        var im = this.doc.images[key];
        this.usedImages[key] = true;
        var s = Math.max((2 * r) / im.w, (2 * r) / im.h), w = im.w * s, h = im.h * s;
        var x = cx - w / 2, y = cy - h / 2;
        this.ops.push("q " + circlePath(cx, this.Y(cy), r) + " W n " + f2(w) + " 0 0 " + f2(h) + " " + f2(x) + " " + f2(this.Y(y + h)) + " cm /Im_" + key + " Do Q");
    };
    Page.prototype.link = function (x, y, w, h, url) { this.links.push({ rect: [x, this.Y(y + h), x + w, this.Y(y)], url: url }); };
    function roundRectPath(x, y, w, h, r) {
        var k = 0.5523 * r;
        return [f2(x + r) + " " + f2(y) + " m", f2(x + w - r) + " " + f2(y) + " l",
            f2(x + w - r + k) + " " + f2(y) + " " + f2(x + w) + " " + f2(y + r - k) + " " + f2(x + w) + " " + f2(y + r) + " c",
            f2(x + w) + " " + f2(y + h - r) + " l",
            f2(x + w) + " " + f2(y + h - r + k) + " " + f2(x + w - r + k) + " " + f2(y + h) + " " + f2(x + w - r) + " " + f2(y + h) + " c",
            f2(x + r) + " " + f2(y + h) + " l",
            f2(x + r - k) + " " + f2(y + h) + " " + f2(x) + " " + f2(y + h - r + k) + " " + f2(x) + " " + f2(y + h - r) + " c",
            f2(x) + " " + f2(y + r) + " l",
            f2(x) + " " + f2(y + r - k) + " " + f2(x + r - k) + " " + f2(y) + " " + f2(x + r) + " " + f2(y) + " c h"].join(" ");
    }
    function circlePath(cx, cy, r) {
        var k = 0.5523 * r;
        return [f2(cx + r) + " " + f2(cy) + " m",
            f2(cx + r) + " " + f2(cy + k) + " " + f2(cx + k) + " " + f2(cy + r) + " " + f2(cx) + " " + f2(cy + r) + " c",
            f2(cx - k) + " " + f2(cy + r) + " " + f2(cx - r) + " " + f2(cy + k) + " " + f2(cx - r) + " " + f2(cy) + " c",
            f2(cx - r) + " " + f2(cy - k) + " " + f2(cx - k) + " " + f2(cy - r) + " " + f2(cx) + " " + f2(cy - r) + " c",
            f2(cx + k) + " " + f2(cy - r) + " " + f2(cx + r) + " " + f2(cy - k) + " " + f2(cx + r) + " " + f2(cy) + " c h"].join(" ");
    }
    Doc.prototype.build = async function () {
        var objs = [];
        function alloc() { objs.push(null); return objs.length; }
        function set(n, dict, streamBytes) {
            var parts = [enc.encode(n + " 0 obj\n" + dict)];
            if (streamBytes) {
                parts.push(enc.encode("\nstream\n"));
                parts.push(streamBytes);
                parts.push(enc.encode("\nendstream"));
            }
            parts.push(enc.encode("\nendobj\n"));
            objs[n - 1] = parts;
        }
        async function stream(n, extraDict, bytes, compress) {
            var data = bytes, filt = "";
            if (compress !== false) {
                var z = await deflate(bytes);
                if (z) {
                    data = z;
                    filt = " /Filter /FlateDecode";
                }
            }
            set(n, "<< /Length " + data.length + filt + (extraDict ? " " + extraDict : "") + " >>", data);
        }
        var catalogN = alloc(), pagesN = alloc(), infoN = alloc();
        var self = this;
        var imgN = {};
        for (var key in this.images) {
            var im = this.images[key], n = alloc();
            imgN[key] = n;
            set(n, "<< /Type /XObject /Subtype /Image /Width " + im.w + " /Height " + im.h + " /ColorSpace " + (im.comps === 1 ? "/DeviceGray" : im.comps === 4 ? "/DeviceCMYK" : "/DeviceRGB") + " /BitsPerComponent 8 /Filter /DCTDecode /Length " + im.bytes.length + " >>", im.bytes);
        }
        var pageNs = [], fontKeys = Object.keys(this.fonts);
        var fontN = {};
        fontKeys.forEach(function (k) { fontN[k] = alloc(); });
        for (var i = 0; i < this.pages.length; i++) {
            var p = this.pages[i], pn = alloc(), cn = alloc();
            pageNs.push(pn);
            await stream(cn, "", enc.encode(p.ops.join("\n")));
            var xo = Object.keys(p.usedImages).map(function (k) { return "/Im_" + k + " " + imgN[k] + " 0 R"; }).join(" ");
            var fr = fontKeys.map(function (k) { return "/" + k + " " + fontN[k] + " 0 R"; }).join(" ");
            var annots = "";
            if (p.links.length) {
                var an = p.links.map(function (l) {
                    var a = alloc();
                    set(a, "<< /Type /Annot /Subtype /Link /Rect [" + l.rect.map(f2).join(" ") + "] /Border [0 0 0] /A << /S /URI /URI (" + l.url.replace(/[()\\]/g, "") + ") >> >>");
                    return a + " 0 R";
                });
                annots = " /Annots [" + an.join(" ") + "]";
            }
            set(pn, "<< /Type /Page /Parent " + pagesN + " 0 R /MediaBox [0 0 " + f2(p.W) + " " + f2(p.H) + "] /Contents " + cn + " 0 R /Resources << /Font << " + fr + " >>" + (xo ? " /XObject << " + xo + " >>" : "") + " >>" + annots + " >>");
        }
        for (var fi = 0; fi < fontKeys.length; fi++) {
            var F = this.fonts[fontKeys[fi]], t = F.ttf, s = 1000 / t.unitsPerEm;
            var cidN = alloc(), descN = alloc(), fileN = alloc(), tuN = alloc();
            var base = "FCVA" + String.fromCharCode(65 + fi) + "+" + F.name.replace(/[^A-Za-z0-9-]/g, "");
            await stream(fileN, "/Length1 " + t.bytes.length, t.bytes);
            set(descN, "<< /Type /FontDescriptor /FontName /" + base + " /Flags 32 /FontBBox [" + t.bbox.map(function (v) { return Math.round(v * s); }).join(" ") + "] /ItalicAngle 0 /Ascent " + Math.round(t.ascender * s) + " /Descent " + Math.round(t.descender * s) + " /CapHeight " + Math.round(t.capHeight * s) + " /StemV 80 /FontFile2 " + fileN + " 0 R >>");
            var gids = Array.from(F.used.keys()).sort(function (a, b) { return a - b; });
            var W = gids.map(function (g) { return g + " [" + Math.round(t.widths[g] * s) + "]"; }).join(" ");
            set(cidN, "<< /Type /Font /Subtype /CIDFontType2 /BaseFont /" + base + " /CIDSystemInfo << /Registry (Adobe) /Ordering (Identity) /Supplement 0 >> /FontDescriptor " + descN + " 0 R /W [" + W + "] /CIDToGIDMap /Identity >>");
            var cmap = ["/CIDInit /ProcSet findresource begin", "12 dict begin", "begincmap", "/CIDSystemInfo << /Registry (Adobe) /Ordering (UCS) /Supplement 0 >> def", "/CMapName /Adobe-Identity-UCS def", "/CMapType 2 def", "1 begincodespacerange", "<0000> <FFFF>", "endcodespacerange"];
            for (var ci = 0; ci < gids.length; ci += 100) {
                var chunk = gids.slice(ci, ci + 100);
                cmap.push(chunk.length + " beginbfchar");
                chunk.forEach(function (g) {
                    var cp = F.used.get(g), u = cp > 0xffff ? hex4(0xd800 + ((cp - 0x10000) >> 10)) + hex4(0xdc00 + ((cp - 0x10000) & 0x3ff)) : hex4(cp);
                    cmap.push("<" + hex4(g) + "> <" + u + ">");
                });
                cmap.push("endbfchar");
            }
            cmap.push("endcmap", "CMapName currentdict /CMap defineresource pop", "end", "end");
            await stream(tuN, "", enc.encode(cmap.join("\n")));
            set(fontN[fontKeys[fi]], "<< /Type /Font /Subtype /Type0 /BaseFont /" + base + " /Encoding /Identity-H /DescendantFonts [" + cidN + " 0 R] /ToUnicode " + tuN + " 0 R >>");
        }
        var names = "";
        if (this.attachments.length) {
            var entries = [];
            for (var ai = 0; ai < this.attachments.length; ai++) {
                var at = this.attachments[ai], efN = alloc(), fsN = alloc();
                var bytes = typeof at.bytes === "string" ? enc.encode(at.bytes) : at.bytes;
                await stream(efN, "/Type /EmbeddedFile /Subtype /" + at.mime.replace("/", "#2F") + " /Params << /Size " + bytes.length + " >>", bytes, false);
                set(fsN, "<< /Type /Filespec /F (" + at.name + ") /UF " + pdfStr(at.name) + " /Desc " + pdfStr(at.desc) + " /AFRelationship /Data /EF << /F " + efN + " 0 R /UF " + efN + " 0 R >> >>");
                entries.push(pdfStr(at.name) + " " + fsN + " 0 R");
            }
            names = " /Names << /EmbeddedFiles << /Names [" + entries.join(" ") + "] >> >>";
        }
        set(pagesN, "<< /Type /Pages /Kids [" + pageNs.map(function (n) { return n + " 0 R"; }).join(" ") + "] /Count " + pageNs.length + " >>");
        set(catalogN, "<< /Type /Catalog /Pages " + pagesN + " 0 R /Lang " + pdfStr(this.lang) + " /ViewerPreferences << /DisplayDocTitle true >>" + names + " >>");
        var d = new Date(), pad = function (x) { return ("0" + x).slice(-2); };
        var ds = "D:" + d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()) + pad(d.getHours()) + pad(d.getMinutes()) + pad(d.getSeconds());
        var info = this.info;
        set(infoN, "<< /Title " + pdfStr(info.title || "") + " /Author " + pdfStr(info.author || "") + " /Subject " + pdfStr(info.subject || "") + " /Creator " + pdfStr(info.creator || "XLNT BI") + " /Producer " + pdfStr("XLNT BI PDF") + " /CreationDate (" + ds + ") >>");
        var header = new Uint8Array([37, 80, 68, 70, 45, 49, 46, 55, 10, 37, 226, 227, 207, 211, 10]);
        var chunks = [header], offset = header.length, xref = [];
        objs.forEach(function (parts) {
            xref.push(offset);
            parts.forEach(function (c) { chunks.push(c); offset += c.length; });
        });
        var x = ["xref", "0 " + (objs.length + 1), "0000000000 65535 f "];
        xref.forEach(function (o) { x.push(("0000000000" + o).slice(-10) + " 00000 n "); });
        x.push("trailer", "<< /Size " + (objs.length + 1) + " /Root " + catalogN + " 0 R /Info " + infoN + " 0 R >>", "startxref", String(offset), "%%EOF");
        chunks.push(enc.encode(x.join("\n") + "\n"));
        var total = chunks.reduce(function (a, c) { return a + c.length; }, 0), out = new Uint8Array(total), pos = 0;
        chunks.forEach(function (c) { out.set(c, pos); pos += c.length; });
        return out;
    };
    function hardSplit(font, w, size, maxW) {
        var out = [], cur = "";
        for (var ch of w) {
            if (cur && font.width(cur + ch, size) > maxW) {
                out.push(cur);
                cur = ch;
            }
            else
                cur += ch;
        }
        if (cur)
            out.push(cur);
        return out;
    }
    function wrap(font, str, size, maxW) {
        var lines = [];
        String(str).split("\n").forEach(function (para) {
            var words = [], cur = "";
            para.split(/ +/).forEach(function (w) { if (font.width(w, size) > maxW)
                words = words.concat(hardSplit(font, w, size, maxW));
            else
                words.push(w); });
            words.forEach(function (w) {
                var t = cur ? cur + " " + w : w;
                if (font.width(t, size) <= maxW || !cur)
                    cur = t;
                else {
                    lines.push(cur);
                    cur = w;
                }
            });
            lines.push(cur);
        });
        return lines;
    }
    return { Doc: Doc, parseTTF: parseTTF, jpegInfo: jpegInfo, wrap: wrap, A4: A4 };
});

(function (root, factory) {
    var api = factory(root);
    if (typeof module === "object" && module.exports) {
        module.exports = api;
    }
    root.FCVA = root.FCVA || {};
    root.FCVA.report = api;
})(typeof self !== "undefined" ? self : this, function (root) {
    "use strict";
    var BLUE = [4, 120, 87], NAVY = [6, 78, 59], INK = [34, 38, 49], MUTED = [104, 112, 130], LINE = [222, 226, 236], SOFT = [244, 246, 251], WARN_BG = [253, 246, 232], WARN = [146, 96, 14], WHITE = [255, 255, 255];
    var CAT_COLORS = [[4, 120, 87], [6, 78, 59], [52, 211, 153], [110, 231, 183], [167, 243, 208]];
    var CAT_LABELS = { realEstate: "Ingatlanok", companies: "T\u00E1rsas\u00E1gi r\u00E9szesed\u00E9sek", financial: "P\u00E9nz\u00FCgyi vagyon", movables: "Ing\u00F3s\u00E1gok", other: "Egy\u00E9b vagyon" };
    var KIND = {
        lakas: "Lak\u00E1s, lak\u00F3h\u00E1z", udulo: "\u00DCd\u00FCl\u0151, nyaral\u00F3", telek: "Telek, \u00E9p\u00EDt\u00E9si telek", termofold: "Term\u0151f\u00F6ld", garazs_uzlet: "Gar\u00E1zs, \u00FCzlet, iroda", ipari: "Ipari, kereskedelmi ingatlan", kulfoldi: "K\u00FClf\u00F6ldi ingatlan", egyeb: "Egy\u00E9b",
        jarmu: "J\u00E1rm\u0171", mutargy: "M\u0171t\u00E1rgy", ekszer: "\u00C9kszer", gyujtemeny: "Gy\u0171jtem\u00E9ny", vallalkozasi: "V\u00E1llalkoz\u00E1si / befektet\u00E9si ing\u00F3s\u00E1g",
        ev: "Egy\u00E9ni v\u00E1llalkoz\u00F3i vagyon", jog: "Vagyoni \u00E9rt\u00E9k\u0171 jog", opcio: "Opci\u00F3s jog", szovetkezet: "Tags\u00E1gi jog"
    };
    function build(state, res, assets) {
        var E = assets.engine || root.FCVA.engine, P = assets.pdf || root.FCVA.pdf;
        var ft = E.fmtFt;
        var doc = new P.Doc({ info: { title: "Vagyonad\u00F3-sz\u00E1m\u00EDt\u00E1s \u2013 2026. t\u00E1rgy\u00E9v", author: "XLNT BI", subject: "Vagyonad\u00F3-becsl\u00E9s a 2026. \u00E9vi LXXV. t\u00F6rv\u00E9ny alapj\u00E1n", creator: "XLNT BI Vagyonad\u00F3-kalkul\u00E1tor" } });
        doc.addFont("R", assets.fontRegular, "SourceSans3-Regular");
        doc.addFont("B", assets.fontSemiBold, "SourceSans3-SemiBold");
        if (assets.logo)
            doc.addJpeg("logo", assets.logo);
        if (assets.portrait)
            doc.addJpeg("portrait", assets.portrait);
        var R = doc.font("R"), B = doc.font("B");
        var W = doc.size[0], H = doc.size[1], M = 48, CW = W - 2 * M, BOTTOM = H - 64;
        var expert = assets.expert || {};
        var t = res.totals;
        var today = assets.date || new Date();
        var dateStr = today.getFullYear() + ". " + ["janu\u00E1r", "febru\u00E1r", "m\u00E1rcius", "\u00E1prilis", "m\u00E1jus", "j\u00FAnius", "j\u00FAlius", "augusztus", "szeptember", "okt\u00F3ber", "november", "december"][today.getMonth()] + " " + today.getDate() + ".";
        var page, y;
        function newPage(first) {
            page = doc.addPage();
            if (first)
                return;
            if (assets.logo) {
                var lw = 78, lh = lw * doc.images.logo.h / doc.images.logo.w;
                page.image("logo", M, 30, lw, lh);
            }
            page.text(W - M, 44, "Vagyonad\u00F3-sz\u00E1m\u00EDt\u00E1s \u00B7 2026. t\u00E1rgy\u00E9v", { size: 8.5, color: MUTED, align: "right" });
            page.line(M, 58, W - M, 58, { color: LINE, lw: 0.6 });
            y = 84;
        }
        function ensure(h) { if (y + h > BOTTOM)
            newPage(false); }
        function heading(txt, sub) {
            ensure(60);
            y += 14;
            page.text(M, y, txt, { font: "B", size: 13.5, color: NAVY });
            page.line(M, y + 7, M + 28, y + 7, { color: BLUE, lw: 1.6 });
            y += 22;
            if (sub) {
                para(sub, { size: 9, color: MUTED });
                y += 8;
            }
        }
        function para(txt, o) {
            o = o || {};
            var size = o.size || 9.5, lh = size * 1.38, x = o.x || M, w = o.w || CW;
            P.wrap(o.font === "B" ? B : R, txt, size, w).forEach(function (ln) {
                ensure(lh);
                page.text(x, y + size, ln, { font: o.font || "R", size: size, color: o.color || INK });
                y += lh;
            });
        }
        function table(cols, rows, o) {
            o = o || {};
            var size = 9, lh = 12.4;
            function header() {
                ensure(22);
                var x = M;
                cols.forEach(function (c) {
                    page.text(c.align === "right" ? x + c.w - 4 : x + (x > M ? 12 : 4), y + 10, c.t.toUpperCase(), { font: "B", size: 7.2, color: MUTED, align: c.align === "right" ? "right" : "left", charSpace: 0.4 });
                    x += c.w;
                });
                y += 16;
                page.line(M, y, M + CW, y, { color: LINE, lw: 0.8 });
                y += 2;
            }
            header();
            rows.forEach(function (r) {
                var wrapped = r.cells.map(function (cell, i) { return P.wrap(r.bold ? B : R, String(cell === undefined ? "" : cell), size, cols[i].w - (i ? 16 : 8)); });
                var subW = r.sub ? r.sub.map(function (s, i) { return s ? P.wrap(R, s, 7.8, cols[i].w - 8) : []; }) : [];
                var nl = 0;
                wrapped.forEach(function (w, i) { nl = Math.max(nl, w.length * lh + (subW[i] ? subW[i].length * 10.2 : 0)); });
                var rh = nl + 8;
                if (y + rh > BOTTOM) {
                    newPage(false);
                    header();
                }
                if (r.shade)
                    page.rect(M, y, CW, rh, { fill: SOFT });
                var x = M;
                wrapped.forEach(function (lines, i) {
                    var c = cols[i], yy = y + 4;
                    lines.forEach(function (ln) {
                        page.text(c.align === "right" ? x + c.w - 4 : x + (i ? 12 : 4), yy + size, ln, { font: r.bold ? "B" : "R", size: size, color: r.muted ? MUTED : INK, align: c.align === "right" ? "right" : "left" });
                        yy += lh;
                    });
                    (subW[i] || []).forEach(function (ln) { page.text(x + 4, yy + 7.8, ln, { size: 7.8, color: MUTED }); yy += 10.2; });
                    x += c.w;
                });
                y += rh;
                page.line(M, y, M + CW, y, { color: LINE, lw: 0.4 });
            });
            y += o.after === undefined ? 12 : o.after;
        }
        function bullets(list, o) {
            o = o || {};
            list.forEach(function (txt) {
                var lines = P.wrap(R, txt, 9.5, CW - 22);
                ensure(lines.length * 13.1 + 4);
                if (o.check)
                    page.rect(M + 2, y + 3, 8.5, 8.5, { stroke: BLUE, lw: 0.8, radius: 1.5 });
                else
                    page.circle(M + 5, y + 6.4, 1.7, { fill: o.color || BLUE });
                lines.forEach(function (ln) { page.text(M + 18, y + 9.5, ln, { size: 9.5, color: INK }); y += 13.1; });
                y += 4;
            });
        }
        newPage(true);
        y = 40;
        if (assets.logo) {
            var lh0 = 34, lw0 = lh0 * doc.images.logo.w / doc.images.logo.h;
            page.image("logo", M - 2, y, lw0, lh0);
        }
        page.text(W - M, 52, "VAGYONAD\u00D3-SZ\u00C1M\u00CDT\u00C1S", { font: "B", size: 8.5, color: MUTED, align: "right", charSpace: 1.3 });
        page.text(W - M, 66, "2026. t\u00E1rgy\u00E9v \u00B7 fordul\u00F3nap: 2026. december 31.", { size: 9, color: MUTED, align: "right" });
        page.line(M, 92, W - M, 92, { color: LINE, lw: 0.7 });
        page.line(M, 92, M + 40, 92, { color: BLUE, lw: 1.6 });
        y = 128;
        page.text(M, y, "Vagyonad\u00F3-sz\u00E1m\u00EDt\u00E1s", { font: "B", size: 22, color: NAVY });
        y += 20;
        var who = (state.subject && state.subject.name) ? String(state.subject.name).trim().slice(0, 120) + " r\u00E9sz\u00E9re \u00B7 " : "";
        var wl0 = P.wrap(R, who + "K\u00E9sz\u00FClt: " + dateStr + " \u00B7 a 2026. \u00E9vi LXXV. t\u00F6rv\u00E9ny alapj\u00E1n", 9.5, CW).slice(0, 2);
        wl0.forEach(function (ln, i) { page.text(M, y + i * 13, ln, { size: 9.5, color: MUTED }); });
        y += (wl0.length - 1) * 13;
        y += 22;
        var cardY = y, cardH = 168;
        page.rect(M, cardY, CW, cardH, { fill: SOFT, radius: 8 });
        var lx = M + 22;
        page.text(lx, cardY + 30, "Fizetend\u0151 vagyonad\u00F3", { size: 9.5, color: MUTED });
        page.text(lx, cardY + 64, ft(t.payableRounded), { font: "B", size: 27, color: BLUE });
        page.text(lx, cardY + 82, "ezer forintra kerek\u00EDtve [29. \u00A7 (7)]", { size: 8, color: MUTED });
        var dl = t.filingRequired ? ["Bevall\u00E1s \u00E9s befizet\u00E9s hat\u00E1rideje:", "2027. augusztus 31."] : ["Fizetend\u0151 ad\u00F3 nincs, ez\u00E9rt", "bevall\u00E1st sem kell beny\u00FAjtani [29. \u00A7 (1)]."];
        page.text(lx, cardY + 118, dl[0], { size: 9.5, color: INK });
        page.text(lx, cardY + 132, dl[1], { font: "B", size: 9.5, color: INK });
        var rx = M + 236, rw = CW - 236 - 20, ry = cardY + 22;
        var rowsK = [
            ["Ad\u00F3k\u00F6teles vagyon", ft(t.gross)],
            ["Levonhat\u00F3 tartoz\u00E1sok", t.debts ? "\u2212" + ft(t.debts) : ft(0)],
            ["Nett\u00F3 ad\u00F3k\u00F6teles vagyon", ft(t.net), true],
            ["Ad\u00F3alapba nem tartoz\u00F3 r\u00E9sz", t.freePart ? "\u2212" + ft(t.freePart) : ft(0)],
            ["Ad\u00F3alap", ft(t.base), true],
            ["Sz\u00E1m\u00EDtott ad\u00F3 (1% / 1,5%)", ft(t.computed)],
            ["Ad\u00F3cs\u00F6kkent\u00E9sek", t.reductions ? "\u2212" + ft(t.reductions) : ft(0)],
            ["Fizetend\u0151 ad\u00F3", ft(t.payableRounded), true]
        ];
        rowsK.forEach(function (r, i) {
            var yy = ry + i * 17.4;
            page.text(rx, yy + 9, r[0], { font: r[2] ? "B" : "R", size: 9.3, color: r[2] ? NAVY : INK });
            page.text(rx + rw, yy + 9, r[1], { font: r[2] ? "B" : "R", size: 9.3, color: r[2] ? NAVY : INK, align: "right" });
            if (i < rowsK.length - 1)
                page.line(rx, yy + 14.4, rx + rw, yy + 14.4, { color: LINE, lw: 0.4 });
        });
        y = cardY + cardH + 28;
        var cats = Object.keys(CAT_LABELS).filter(function (k) { return res.byCategory[k] > 0; });
        if (t.gross > 0 && cats.length) {
            page.text(M, y, "A besz\u00E1m\u00EDtott vagyon \u00F6sszet\u00E9tele", { font: "B", size: 10.5, color: NAVY });
            y += 12;
            var bx = M;
            cats.forEach(function (k, i) {
                var w = CW * res.byCategory[k] / t.gross;
                page.rect(bx, y, Math.max(w - (i < cats.length - 1 ? 1.5 : 0), 0.5), 9, { fill: CAT_COLORS[Object.keys(CAT_LABELS).indexOf(k)] });
                bx += w;
            });
            y += 24;
            cats.forEach(function (k, i) {
                var col = i % 2, xx = M + col * (CW / 2 + 6), ww = CW / 2 - 14;
                page.rect(xx, y - 7.5, 7, 7, { fill: CAT_COLORS[Object.keys(CAT_LABELS).indexOf(k)], radius: 1.5 });
                page.text(xx + 13, y, CAT_LABELS[k], { size: 9.3, color: INK });
                page.text(xx + ww, y, ft(res.byCategory[k]) + "  \u00B7  " + (res.byCategory[k] / t.gross * 100).toFixed(1).replace(".", ",") + "%", { size: 9.3, color: MUTED, align: "right" });
                if (col === 1 || i === cats.length - 1)
                    y += 17;
            });
            y += 10;
        }
        var warn = res.warnings.slice();
        if (t.unverified)
            warn.unshift(t.unverified + " t\u00E9tel ellen\u0151rz\u00E9se nincs j\u00F3v\u00E1hagyva (hangb\u00F3l vagy sz\u00F6vegb\u0151l kit\u00F6ltve).");
        if (warn.length) {
            var wl = [];
            warn.slice(0, 4).forEach(function (w) { wl = wl.concat(P.wrap(R, w, 8.8, CW - 34).map(function (l, i) { return [l, i === 0]; })); });
            var wh = wl.length * 12 + 34 + (warn.length > 4 ? 12 : 0);
            if (y + wh < 650) {
                page.rect(M, y, CW, wh, { fill: WARN_BG, radius: 6 });
                page.text(M + 14, y + 18, "Figyelmeztet\u00E9sek", { font: "B", size: 9.5, color: WARN });
                var wy = y + 32;
                wl.forEach(function (l) { if (l[1])
                    page.circle(M + 17, wy + 5.8, 1.5, { fill: WARN }); page.text(M + 24, wy + 8.8, l[0], { size: 8.8, color: INK }); wy += 12; });
                if (warn.length > 4)
                    page.text(M + 24, wy + 8.8, "Tov\u00E1bbi t\u00E9telek a \u201EV\u00E1laszt\u00E1sok \u00E9s figyelmeztet\u00E9sek\u201D r\u00E9szben.", { size: 8.5, color: MUTED });
                y += wh + 14;
            }
        }
        var ey = BOTTOM - 96;
        P.wrap(R, "T\u00E1j\u00E9koztat\u00F3 becsl\u00E9s, nem min\u0151s\u00FCl ad\u00F3tan\u00E1csad\u00E1snak. A jogi \u00E9s az adatv\u00E9delmi nyilatkozatot az utols\u00F3 oldalon tal\u00E1lja.", 7.8, CW).forEach(function (ln, i) { page.text(M, ey - 22 + i * 10, ln, { size: 7.8, color: MUTED }); });
        page.line(M, ey - 12, W - M, ey - 12, { color: LINE, lw: 0.6 });
        var ex = M;
        if (assets.portrait) {
            page.circleImage("portrait", M + 34, ey + 40, 34);
            page.circle(M + 34, ey + 40, 34, { stroke: LINE, lw: 0.8 });
            ex = M + 84;
        }
        var ny = ey + 22;
        if (!expert.name && !assets.portrait) {
            expert = Object.assign({}, expert, { name: "XLNT BI", title: "K\u00F6nyvel\u00E9s, ad\u00F3tan\u00E1csad\u00E1s, vagyonad\u00F3-bevall\u00E1s", lines: (expert.lines && expert.lines.length) ? expert.lines : [assets.siteLabel || "xlntbi.hu"] });
        }
        if (expert.name) {
            page.text(ex, ny, expert.name, { font: "B", size: 11.5, color: NAVY });
            ny += 15;
        }
        if (expert.title) {
            page.text(ex, ny, expert.title, { size: 9.2, color: MUTED });
            ny += 14;
        }
        (expert.lines || []).slice(0, 3).forEach(function (l) { page.text(ex, ny, l, { size: 9.2, color: INK }); ny += 13; });
        var noteX = W - M - 200;
        P.wrap(R, expert.note || "A sz\u00E1m\u00EDt\u00E1s az \u00D6n \u00E1ltal megadott adatokon alapul. Bevall\u00E1s el\u0151tt ellen\u0151riztesse szak\u00E9rt\u0151vel \u2013 sz\u00EDvesen seg\u00EDt\u00FCnk.", 8.8, 200).forEach(function (ln, i) {
            page.text(noteX, ey + 22 + i * 12, ln, { size: 8.8, color: MUTED });
        });
        newPage(false);
        heading("Hogyan sz\u00E1moltunk?");
        [
            "1. \u00D6sszeadtuk a vagyonelemek 2026. december 31-i (fordul\u00F3napi) \u00E9rt\u00E9k\u00E9t, mindegyikn\u00E9l csak az \u00D6nt illet\u0151 r\u00E9szt (p\u00E9ld\u00E1ul a h\u00E1zast\u00E1rsi k\u00F6z\u00F6s vagyon fel\u00E9t).",
            "2. Levontuk a fordul\u00F3napon fenn\u00E1ll\u00F3, igazolt tartoz\u00E1sokat. \u00CDgy kaptuk a nett\u00F3 ad\u00F3k\u00F6teles vagyont.",
            "3. A nett\u00F3 vagyon els\u0151 1 milli\u00E1rd forintja ut\u00E1n nem kell ad\u00F3t fizetni; a fennmarad\u00F3 r\u00E9sz az ad\u00F3alap.",
            "4. Az ad\u00F3alap 1 sz\u00E1zal\u00E9ka (a 99 milli\u00E1rd forint feletti r\u00E9sz\u00E9nek 1,5 sz\u00E1zal\u00E9ka) a sz\u00E1m\u00EDtott ad\u00F3. Ebb\u0151l levontuk a t\u00F6rv\u00E9ny szerinti ad\u00F3cs\u00F6kkent\u00E9seket.",
            "5. A fizetend\u0151 ad\u00F3t ezer forintra kerek\u00EDtett\u00FCk. A bevall\u00E1s \u00E9s a befizet\u00E9s hat\u00E1rideje 2027. augusztus 31."
        ].forEach(function (tx) { para(tx, { size: 9 }); y += 1; });
        y += 4;
        heading("Vagyonlelt\u00E1r", "Fordul\u00F3nap: 2026. december 31. A \u201ETeljes \u00E9rt\u00E9k\u201D a vagyonelem eg\u00E9sz\u00E9nek (c\u00E9gn\u00E9l: a r\u00E9szesed\u00E9snek) a sz\u00E1m\u00EDtott \u00E9rt\u00E9ke, a \u201EFigyelembe vett\u201D az \u00D6nn\u00E9l besz\u00E1m\u00EDtott r\u00E9sz.");
        para("A \u201EHozz\u00E1rendel\u00E9s\u201D oszlop mutatja, a vagyonelem mekkora r\u00E9sze sz\u00E1m\u00EDt \u00D6nn\u00E9l. Saj\u00E1t vagyonn\u00E1l ez a tulajdoni h\u00E1nyad. H\u00E1zast\u00E1rsi k\u00F6z\u00F6s vagyonn\u00E1l alapesetben a fele; a h\u00E1zast\u00E1rsak egyez\u0151 nyilatkozattal a teljes \u00E9rt\u00E9ket egyik\u00FCkh\u00F6z is rendelhetik, vagy vagyonjogi szerz\u0151d\u00E9s\u00FCk szerinti ar\u00E1nyt alkalmazhatnak. Sz\u00FCl\u0151i fel\u00FCgyelet alatt \u00E1ll\u00F3 kiskor\u00FA gyermek aj\u00E1nd\u00E9kba kapott vagyon\u00E1n\u00E1l k\u00F6z\u00F6s fel\u00FCgyeletkor a fele, egyed\u00FCli fel\u00FCgyeletkor a teljes \u00E9rt\u00E9k sz\u00E1m\u00EDt a sz\u00FCl\u0151n\u00E9l. T\u00F6rv\u00E9nyhely: 10. \u00A7.", { size: 8, color: MUTED });
        y += 6;
        var cols = [{ t: "Vagyonelem", w: CW * 0.40 }, { t: "Teljes \u00E9rt\u00E9k", w: CW * 0.18, align: "right" }, { t: "Hozz\u00E1rendel\u00E9s", w: CW * 0.24 }, { t: "Figyelembe vett", w: CW * 0.18, align: "right" }];
        Object.keys(CAT_LABELS).forEach(function (cat) {
            var ls = res.lines.filter(function (l) { return l.cat === cat; });
            if (!ls.length)
                return;
            ensure(70);
            page.text(M, y + 10, CAT_LABELS[cat], { font: "B", size: 10.5, color: INK });
            y += 18;
            var rows = ls.map(function (l) {
                var name = l.label || KIND[l.kind] || CAT_LABELS[cat];
                var sub = [(l.kind && KIND[l.kind] && l.label ? KIND[l.kind] + " \u00B7 " : "") + (cat === "financial" ? "" : "") + (l.note || ""), "", "", ""];
                if (!l.verified)
                    sub[0] = (sub[0] ? sub[0] + " \u00B7 " : "") + "ellen\u0151rz\u00E9sre v\u00E1r";
                return { cells: [name, ft(l.total), l.allocText, l.included ? ft(l.counted) : "\u2014"], sub: sub, muted: !l.included };
            });
            rows.push({ cells: ["\u00D6sszesen", "", "", ft(res.byCategory[cat])], bold: true, shade: true });
            table(cols, rows);
        });
        if (!res.lines.length)
            para("Nincs megadott vagyonelem.", { color: MUTED });
        if (res.companies.length) {
            heading("T\u00E1rsas\u00E1gi r\u00E9szesed\u00E9sek \u00E9rt\u00E9kel\u00E9se", "Levezet\u00E9s a vagyonad\u00F3r\u00F3l sz\u00F3l\u00F3 t\u00F6rv\u00E9ny 15. \u00A7-a \u00E9s 1. mell\u00E9klete szerint. Az egyes l\u00E9p\u00E9sek alatt kisebb bet\u0171vel a magyar\u00E1zat olvashat\u00F3.");
            res.companies.forEach(function (c) {
                ensure(80);
                para(c.label, { font: "B", size: 10.5 });
                y += 2;
                var rows = c.steps.map(function (s, i) {
                    var last = i === c.steps.length - 1;
                    return { cells: [s[0], ft(s[1])], sub: s[2] ? [s[2], ""] : null, bold: last, shade: last };
                });
                rows.push({ cells: ["\u00D6nn\u00E9l figyelembe vett \u00E9rt\u00E9k (" + c.allocText + ")", ft(c.counted)], sub: [c.counted !== c.value ? "A r\u00E9szesed\u00E9s sz\u00E1m\u00EDtott \u00E9rt\u00E9k\u00E9b\u0151l az \u00D6nt illet\u0151 r\u00E9sz (l\u00E1sd a \u201EHozz\u00E1rendel\u00E9s\u201D magyar\u00E1zat\u00E1t)." : "A r\u00E9szesed\u00E9s teljes sz\u00E1m\u00EDtott \u00E9rt\u00E9ke \u00D6nn\u00E9l sz\u00E1m\u00EDt.", ""], bold: true });
                table([{ t: "Sz\u00E1m\u00EDt\u00E1si l\u00E9p\u00E9s", w: CW * 0.74 }, { t: "\u00D6sszeg", w: CW * 0.26, align: "right" }], rows);
            });
        }
        heading("Tartoz\u00E1sok", "Csak a 9. \u00A7 (1) szerinti, a fordul\u00F3napon fenn\u00E1ll\u00F3 \u00E9s igazolt tartoz\u00E1s vonhat\u00F3 le.");
        if (res.debts.length) {
            var drows = res.debts.map(function (d) {
                return { cells: [d.label, ft(d.total), d.allocText, ft(d.counted)], sub: [d.note + (d.verified ? "" : " \u00B7 ellen\u0151rz\u00E9sre v\u00E1r"), "", "", ""] };
            });
            drows.push({ cells: ["\u00D6sszesen", "", "", ft(t.debts)], bold: true, shade: true });
            table([{ t: "Tartoz\u00E1s", w: CW * 0.40 }, { t: "\u00D6sszeg", w: CW * 0.18, align: "right" }, { t: "Hozz\u00E1rendel\u00E9s", w: CW * 0.24 }, { t: "Levonva", w: CW * 0.18, align: "right" }], drows);
        }
        else {
            para("Nincs megadott levonhat\u00F3 tartoz\u00E1s.", { color: MUTED });
            y += 6;
        }
        heading("Az ad\u00F3 kisz\u00E1m\u00EDt\u00E1sa");
        var X = function (txt) { return [txt, ""]; };
        var crow = [
            { cells: ["Ad\u00F3k\u00F6teles vagyon \u00F6sszesen", ft(t.gross)], sub: X("A vagyonlelt\u00E1rban \u201EFigyelembe vett\u201D \u00F6sszegek egy\u00FCtt.") },
            { cells: ["\u2212 Levonhat\u00F3 tartoz\u00E1sok", "\u2212" + ft(t.debts)], sub: X("A fordul\u00F3napon fenn\u00E1ll\u00F3, okirattal igazolt tartoz\u00E1sok \u00D6nt illet\u0151 r\u00E9sze. T\u00F6rv\u00E9nyhely: 9. \u00A7 (1) bekezd\u00E9s.") },
            { cells: ["Nett\u00F3 ad\u00F3k\u00F6teles vagyon", ft(t.net)], bold: true, sub: X("A vagyon \u00E9s a tartoz\u00E1sok k\u00FCl\u00F6nb\u00F6zete.") },
            { cells: ["\u2212 Ad\u00F3alapba nem tartoz\u00F3 r\u00E9sz (1 milli\u00E1rd forint)", "\u2212" + ft(t.freePart)], sub: X("A nett\u00F3 vagyon els\u0151 1 milli\u00E1rd forintja ut\u00E1n nem kell ad\u00F3t fizetni. T\u00F6rv\u00E9nyhely: 9. \u00A7.") },
            { cells: ["Ad\u00F3alap", ft(t.base)], bold: true, sub: X("Az 1 milli\u00E1rd forint feletti nett\u00F3 vagyon: ez ut\u00E1n kell az ad\u00F3t kisz\u00E1m\u00EDtani.") },
            { cells: ["1% az ad\u00F3alap 99 milli\u00E1rd forintig terjed\u0151 r\u00E9sz\u00E9re", ft(t.tax1)], sub: X("T\u00F6rv\u00E9nyhely: 12. \u00A7 (1) bekezd\u00E9s.") },
            { cells: ["1,5% az ad\u00F3alap 99 milli\u00E1rd forint feletti r\u00E9sz\u00E9re", ft(t.tax2)], sub: X("Csak a 100 milli\u00E1rd forintot meghalad\u00F3 nett\u00F3 vagyonn\u00E1l van ilyen r\u00E9sz.") },
            { cells: ["Sz\u00E1m\u00EDtott ad\u00F3", ft(t.computed)], bold: true, sub: X("A k\u00E9t s\u00E1v ad\u00F3j\u00E1nak \u00F6sszege.") }
        ];
        var REDX = [[/díj/, "A k\u00F6telez\u0151 szak\u00E9rt\u0151i \u00E9rt\u00E9kel\u00E9s megfizetett d\u00EDj\u00E1nak fele, legfeljebb 2 milli\u00F3 forint vonhat\u00F3 le az ad\u00F3b\u00F3l."], [/helyi adó/, "A besz\u00E1m\u00EDtott ingatlanok ut\u00E1n 2026-ban megfizetett, vissza nem j\u00E1r\u00F3 helyi ad\u00F3 levonhat\u00F3 az ad\u00F3b\u00F3l."], [/gépjárműadó/, "A besz\u00E1m\u00EDtott j\u00E1rm\u0171vek ut\u00E1n megfizetett g\u00E9pj\u00E1rm\u0171ad\u00F3 levonhat\u00F3 az ad\u00F3b\u00F3l."], [/egyeztetés/, "A NAV-t\u00F3l k\u00E9rt \u00E9rt\u00E9kel\u00E9si m\u00F3dszer-egyeztet\u00E9s 100 000 forintos d\u00EDja levonhat\u00F3."]];
        res.reductions.forEach(function (r) {
            var ex = (REDX.find(function (x) { return x[0].test(r.label); }) || [0, ""])[1];
            if (r.applied < r.claimed)
                ex += " Az ad\u00F3cs\u00F6kkent\u00E9s legfeljebb a sz\u00E1m\u00EDtott ad\u00F3 \u00F6sszeg\u00E9ig \u00E9rv\u00E9nyes\u00EDthet\u0151 (ig\u00E9nyelt: " + ft(r.claimed) + ").";
            crow.push({ cells: ["\u2212 " + r.label, "\u2212" + ft(r.applied)], sub: X(ex.trim()) });
        });
        crow.push({ cells: ["Fizetend\u0151 ad\u00F3 kerek\u00EDt\u00E9s el\u0151tt", ft(t.payable)], sub: X("A sz\u00E1m\u00EDtott ad\u00F3, cs\u00F6kkentve az ad\u00F3cs\u00F6kkent\u00E9sekkel; nem lehet negat\u00EDv.") });
        crow.push({ cells: ["Fizetend\u0151 ad\u00F3, ezer forintra kerek\u00EDtve", ft(t.payableRounded)], bold: true, shade: true, sub: X("Ezt az \u00F6sszeget kell bevallani \u00E9s megfizetni 2027. augusztus 31-ig. T\u00F6rv\u00E9nyhely: 29. \u00A7 (7) bekezd\u00E9s.") });
        table([{ t: "L\u00E9p\u00E9s", w: CW * 0.74 }, { t: "\u00D6sszeg", w: CW * 0.26, align: "right" }], crow);
        var choices = res.choices.slice(), warnAll = warn;
        if (choices.length || warnAll.length) {
            heading("V\u00E1laszt\u00E1sok \u00E9s figyelmeztet\u00E9sek");
            if (choices.length) {
                page.text(M, y + 9, "R\u00F6gz\u00EDtett v\u00E1laszt\u00E1sok", { font: "B", size: 9.8, color: INK });
                y += 16;
                bullets(choices);
                y += 4;
            }
            if (warnAll.length) {
                ensure(30);
                page.text(M, y + 9, "Figyelmeztet\u00E9sek", { font: "B", size: 9.8, color: WARN });
                y += 16;
                bullets(warnAll, { color: WARN });
            }
        }
        heading("Sz\u00FCks\u00E9ges iratok", "Ezeket \u0151rizze meg az ad\u00F3 meg\u00E1llap\u00EDt\u00E1s\u00E1hoz val\u00F3 jog el\u00E9v\u00FCl\u00E9s\u00E9ig [29. \u00A7 (9)\u2013(10)].");
        bullets(E.documentChecklist(state, res), { check: true });
        heading("Fontos tudnival\u00F3k");
        para("Ez a dokumentum t\u00E1j\u00E9koztat\u00F3 becsl\u00E9s a vagyonad\u00F3r\u00F3l sz\u00F3l\u00F3 2026. \u00E9vi LXXV. t\u00F6rv\u00E9ny alapj\u00E1n, az \u00D6n \u00E1ltal megadott adatokb\u00F3l. Nem min\u0151s\u00FCl ad\u00F3tan\u00E1csad\u00E1snak, szak\u00E9rt\u0151i \u00E9rt\u00E9kel\u00E9snek vagy hat\u00F3s\u00E1gi d\u00F6nt\u00E9snek. Az \u00E9rt\u00E9kel\u00E9si m\u00F3dszereket (p\u00E9ld\u00E1ul ingatlann\u00E1l az \u00FCgyleti \u00E9rt\u00E9k, az index\u00E1l\u00E1s vagy a NAV-modell sorrendj\u00E9t) a t\u00F6rv\u00E9ny k\u00F6telez\u0151 sorrendje szerint kell alkalmazni; a kalkul\u00E1tor a megadott \u00E9rt\u00E9kekkel sz\u00E1mol.", { size: 9 });
        y += 4;
        para("A kalkul\u00E1tor nem kezeli a k\u00FClf\u00F6ldi illet\u0151s\u00E9g\u0171 ad\u00F3alanyokat, a nemzetk\u00F6zi egyezm\u00E9nyeket, a vagyonkezel\u00E9si ad\u00F3alanyokat \u00E9s a kapcsolt vagyonkezel\u00E9si sz\u00E1m\u00EDt\u00E1st. A vagyonad\u00F3-t\u00F6rv\u00E9ny 4. \u00A7-a szerint a t\u00F6rv\u00E9ny \u00E9rt\u00E9kel\u00E9si vagy ad\u00F3alap-meg\u00E1llap\u00EDt\u00E1si szab\u00E1lyainak megker\u00FCl\u00E9s\u00E9re ir\u00E1nyul\u00F3 \u00FCgylet a t\u00F6rv\u00E9ny c\u00E9lj\u00E1val ellent\u00E9tes.", { size: 9 });
        y += 4;
        var LG = assets.legal || {};
        heading("Jogi nyilatkozat");
        String(LG.legalText || "").split(/\n+/).filter(Boolean).forEach(function (tx) { para(tx, { size: 8.3 }); y += 3; });
        heading("Adatv\u00E9delmi nyilatkozat");
        String(LG.privacyText || "").split(/\n+/).filter(Boolean).forEach(function (tx) { para(tx, { size: 8.3 }); y += 3; });
        para("A megadott adatokat ez a PDF mell\u00E9kletk\u00E9nt tartalmazza (vagyonado-adatok.json), \u00EDgy a kalkul\u00E1torba k\u00E9s\u0151bb visszat\u00F6lthet\u0151k. A PDF meg\u0151rz\u00E9s\u00E9r\u0151l \u00E9s tov\u00E1bb\u00EDt\u00E1s\u00E1r\u00F3l \u00D6n d\u00F6nt." + (LG.privacyUrl ? " Adatkezel\u00E9si t\u00E1j\u00E9koztat\u00F3: " + LG.privacyUrl : ""), { size: 8.3, color: MUTED });
        var payload = JSON.stringify({ fcva: 1, app: "xlnt-wealth-tax", version: assets.version || "1.4.0", generated: today.toISOString(), state: state });
        doc.attach("vagyonado-adatok.json", payload, "application/json", "A kalkul\u00E1torba visszat\u00F6lthet\u0151 adatok");
        var n = doc.pages.length;
        doc.pages.forEach(function (p, i) {
            p.line(M, H - 44, W - M, H - 44, { color: LINE, lw: 0.6 });
            p.text(M, H - 30, "XLNT BI \u00B7 Optim\u00E1lisan, t\u00F6rv\u00E9nyesen \u00B7 " + (assets.siteLabel || "xlntbi.hu"), { size: 8, color: MUTED });
            p.link(M, H - 40, 220, 14, assets.siteUrl || "https://xlntbi.hu/");
            p.text(W - M, H - 30, (i + 1) + " / " + n, { size: 8, color: MUTED, align: "right" });
        });
        return doc.build();
    }
    function extractState(bytes) {
        var u8 = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
        var s = new TextDecoder("latin1").decode(u8);
        var i = s.indexOf("{\"fcva\":1");
        if (i < 0)
            return null;
        var j = s.indexOf("\nendstream", i);
        if (j < 0)
            return null;
        var raw = new TextDecoder("utf-8").decode(u8.subarray(i, j));
        try {
            var o = JSON.parse(raw);
            return o && o.state ? o : null;
        }
        catch (e) {
            return null;
        }
    }
    return { build: build, extractState: extractState };
});

(function (root, factory) {
    var api = factory();
    if (typeof module === "object" && module.exports) {
        module.exports = api;
    }
    root.FCVA = root.FCVA || {};
    root.FCVA.speech = api;
})(typeof self !== "undefined" ? self : this, function () {
    "use strict";
    var LT = "a-z0-9\u00E1\u00E9\u00ED\u00F3\u00F6\u0151\u00FA\u00FC\u0171";
    var NB = "(?<![" + LT + "])";
    var LEX = [["milli\u00E1rd", 1e9, "m"], ["milli\u00F3", 1e6, "m"], ["ezer", 1e3, "m"], ["sz\u00E1z", 100, "h"], ["kilencven", 90], ["nyolcvan", 80], ["hetven", 70], ["hatvan", 60],
        ["\u00F6tven", 50], ["negyven", 40], ["harminc", 30], ["huszon", 20], ["h\u00FAsz", 20], ["tizen", 10], ["t\u00EDz", 10], ["kilenc", 9], ["nyolc", 8], ["h\u00E9t", 7], ["hat", 6],
        ["\u00F6t", 5], ["n\u00E9gy", 4], ["h\u00E1rom", 3], ["kett\u0151", 2], ["k\u00E9t", 2], ["egy", 1], ["m\u00E1sf\u00E9l", 1.5], ["f\u00E9l", 0.5]];
    function wordsToNumber(s) {
        s = s.replace(/[\s-]+/g, "");
        var total = 0, cur = 0, k = 0, any = false;
        while (k < s.length) {
            var hit = null;
            for (var i = 0; i < LEX.length; i++)
                if (s.startsWith(LEX[i][0], k)) {
                    hit = LEX[i];
                    break;
                }
            if (!hit)
                return null;
            any = true;
            k += hit[0].length;
            if (hit[2] === "h")
                cur = (cur || 1) * 100;
            else if (hit[2] === "m") {
                total += (cur || 1) * hit[1];
                cur = 0;
            }
            else
                cur += hit[1];
        }
        return any ? total + cur : null;
    }
    var WORD_ALT = LEX.map(function (l) { return l[0]; }).join("|");
    var WORDSEQ = new RegExp("(?<![a-z\u00E1\u00E9\u00ED\u00F3\u00F6\u0151\u00FA\u00FC\u0171])((?:" + WORD_ALT + ")(?:[\\s-]*(?:" + WORD_ALT + "))*)(?![a-z\u00E1\u00E9\u00ED\u00F3\u00F6\u0151\u00FA\u00FC\u0171])", "g");
    function convertWordNumbers(t) {
        return t.replace(WORDSEQ, function (m, g, off, str) {
            var art = g.match(/^(egy|két)[\s-]+(?!milliárd|millió|ezer|száz)(?=\S)/);
            if (art)
                return art[0] + convertWordNumbers(g.slice(art[0].length));
            if (/\d[\s,]*$/.test(str.slice(Math.max(0, off - 4), off)) && /^(milliárd|millió|ezer)$/.test(g.trim()))
                return m;
            var v = wordsToNumber(g);
            if (v == null)
                return m;
            var after = str.slice(off + m.length, off + m.length + 14);
            if (v < 10 && !/^\s*(%|százalék|millió|milliárd|ezer)/.test(after) && !/milliárd|millió|ezer|száz/.test(g))
                return m;
            return String(v).replace(".", ",");
        });
    }
    function normalize(text) {
        var t = " " + String(text || "").toLowerCase().replace(/[  ]/g, " ") + " ";
        t = t.replace(/[„”"“]/g, " ");
        t = t.replace(/(\d)[ .](?=\d{3}(?!\d))/g, "$1").replace(/(\d)[ .](?=\d{3}(?!\d))/g, "$1");
        t = t.replace(/(^|[\s(])(kb|cca|ca|dr|pl|stb|ft|kft|bt|zrt|nyrt|kkt|ev|ill|kül|u|ún|ker)\.(?=[\s,-]|$)/g, "$1$2");
        t = t.replace(/(^|\s)([ivx]{1,5})\.(?=\s*ker)/g, "$1$2");
        t = t.replace(/\bkörülbelül\b|\bnagyjából\b|\bmintegy\b|\bkábé\b|\bkb\b/g, " ");
        t = t.replace(/\bmilla\b|\bmió\b|\bmillio\b/g, "milli\u00F3").replace(/\bmilliárdo/g, "milli\u00E1rd o");
        t = t.replace(/(milliárd|millió|ezer)(s|t|ot|et|nyi|ra|re|ba|be|ból|ből|os|ös|es|ért|val|vel|nál|nél|ig)(?![a-záéíóöőúüű])/g, "$1 ");
        t = convertWordNumbers(t);
        t = t.replace(/(\d+(?:,\d+)?)\s*millió\s+(\d{1,6})(\s*ezer)?(?![\d,])/g, function (m, a, b2, e) {
            var x = Number(b2) * (e ? 1000 : 1);
            if (!e && (x < 1000 || /^(19|20)\d\d$/.test(b2)))
                return m;
            if (x >= 1e6)
                return m;
            return String(Math.round(Number(a.replace(",", ".")) * 1e6 + x));
        });
        t = t.replace(/(\d)\s*m\s*ft\b/g, "$1 milli\u00F3 ft").replace(/(\d)\s*mrd\b/g, "$1 milli\u00E1rd").replace(/(\d)\s*e\s*ft\b/g, "$1 ezer ft");
        return t.replace(/\s+/g, " ");
    }
    var UNIT = { "milli\u00E1rd": 1e9, "milli\u00F3": 1e6, "ezer": 1e3 };
    function tokens(cl) {
        var out = [], m, re = /(\d+(?:,\d+)?)(\s*(?:milliárd|millió|ezer))?(\s*(?:forint|ft))?/g;
        while ((m = re.exec(cl))) {
            var raw = m[1], unit = m[2] ? m[2].trim() : "", cur = !!m[3], s = m.index, e = s + m[0].length;
            var before = cl.slice(Math.max(0, s - 1), s), after = cl.slice(e, e + 16);
            if (/[a-záéíóöőúüű]/.test(before))
                continue;
            var n = Number(raw.replace(",", "."));
            if (!unit && !cur && /^\s*(%|százalék)/.test(after)) {
                out.push({ type: "pct", v: n, pos: s, end: e });
                continue;
            }
            if (!unit && !cur && /^(19|20)\d\d$/.test(raw)) {
                out.push({ type: "year", v: n, pos: s, end: e });
                continue;
            }
            if (!unit && !cur && n <= 31 && /^\s*(\.|-?(je|ji|jé|já|án|én|ig)\b)/.test(after))
                continue;
            if (!unit && !cur && /^\s*(hektár|ha\b|db|darab|négyzetméter|nm|m2|m²|év|hónap|fő|szob|kg|kiló|gramm|uncia|nap|bitcoin|btc|éves)/.test(after))
                continue;
            out.push({ type: "amt", v: n * (UNIT[unit] || 1), raw: n, unit: unit, cur: cur, pos: s, end: e });
        }
        for (var i = out.length - 2; i >= 0; i--) {
            var a = out[i], b = out[i + 1];
            if (a.type !== "amt" || a.unit || a.cur || a.raw >= 1000)
                continue;
            if (b.type !== "amt" || !(b.unit || b.inh))
                continue;
            if (/^[\s,-]*(?:(?:és|meg|illetve|valamint|vagy|majd)\s*)?(?:(?:tavalyelőtt|tavaly|idén|azelőtt|(?:19|20)\d\d-?(?:ban|ben|as|es)?)\s*)?$/.test(cl.slice(a.end, b.pos))) {
                a.inh = b.unit || b.inh;
                a.v = a.raw * UNIT[a.inh];
                a.group = b.group || b;
                b.group = b.group || b;
            }
        }
        return out.filter(function (t) { return t.type !== "amt" || t.unit || t.inh || t.cur || t.raw >= 1000; });
    }
    var ROLE_KW = [
        ["tax", /építményadó|telekadó|kommunális adó|helyi adó|ingatlanadó/g],
        ["vtax", /gépjárműadó|súlyadó|cégautóadó/g],
        ["fee", /értékbecslés|szakértői díj|szakértőnek|értékelés díj|értékelés(e|t)? (\S+ ){0,2}(került|fizettem)/g],
        ["equity", /saját ?tők/g],
        ["hidden", /rejtett tartalék/g],
        ["profit", /nyereség|profit|adózott eredmény|eredmény|hasznot|haszn(a|ot)/g],
        ["dividend", /osztalék/g],
        ["income", /fizetés(em|t)?|\bbér(em|t)?\b|jövedelm|keres(ek|ünk)|bevétel|nyugdíj(am)?\b/g],
        ["value", /(?<![a-záéíóöőúüű])ér(?![a-záéíóöőúüű])|értéke|értékű|érő|értékben|vettem|megér/g]
    ];
    function roleHits(cl) {
        var hits = [];
        ROLE_KW.forEach(function (r) { var m; r[1].lastIndex = 0; while ((m = r[1].exec(cl)))
            hits.push({ role: r[0], pos: m.index, end: m.index + m[0].length }); });
        return hits;
    }
    function assignRoles(cl, toks, defRole) {
        var hits = roleHits(cl);
        var types = {};
        hits.forEach(function (h) { if (h.role !== "value")
            types[h.role] = 1; });
        var only = Object.keys(types).length === 1 ? Object.keys(types)[0] : null;
        toks.forEach(function (t) {
            if (t.type !== "amt")
                return;
            var g = t.group || t, startPos = t.pos, endPos = g.end;
            var best = null, bd = 1e9;
            hits.forEach(function (h) {
                var d = h.end <= startPos ? startPos - h.end : (h.pos >= endPos ? h.pos - endPos : 0);
                var lim = h.end <= startPos ? 32 : 26;
                if (d <= lim && d < bd) {
                    bd = d;
                    best = h;
                }
            });
            t.role = best ? best.role : (defRole === "auto" ? (only || "value") : defRole);
        });
    }
    function E(re, cat, kind, noun, pri) { return { re: new RegExp(NB + "(?:" + re + ")", "g"), cat: cat, kind: kind, noun: noun, pri: pri || 0 }; }
    var ENTRIES = [
        E("nyaral\u00F3", "realEstate", "udulo", "nyaral\u00F3"), E("\u00FCd\u00FCl\u0151", "realEstate", "udulo", "\u00FCd\u00FCl\u0151"), E("h\u00E9tv\u00E9gi h\u00E1z|v\u00EDkendh\u00E1z", "realEstate", "udulo", "h\u00E9tv\u00E9gi h\u00E1z"),
        E("lak\u00F3h\u00E1z", "realEstate", "lakas", "lak\u00F3h\u00E1z"), E("csal\u00E1di h\u00E1z", "realEstate", "lakas", "csal\u00E1di h\u00E1z"), E("lak\u00E1s", "realEstate", "lakas", "lak\u00E1s"),
        E("vill\u00E1|villa(?![a-z])", "realEstate", "lakas", "villa"), E("penthouse", "realEstate", "lakas", "penthouse lak\u00E1s"), E("apartman", "realEstate", "lakas", "apartman"),
        E("sorh\u00E1z", "realEstate", "lakas", "sorh\u00E1z"), E("ikerh\u00E1z", "realEstate", "lakas", "ikerh\u00E1z"),
        E("h\u00E1z(?!as|tart|i(?![a-z\u00E1\u00E9\u00ED\u00F3\u00F6\u0151\u00FA\u00FC\u0171])|hoz|t\u00F3l)", "realEstate", "lakas", "h\u00E1z"),
        E("telek|telk(?=e|\u00FC)", "realEstate", "telek", "telek"), E("sz\u00E1nt\u00F3", "realEstate", "termofold", "sz\u00E1nt\u00F3"), E("term\u0151f\u00F6ld", "realEstate", "termofold", "term\u0151f\u00F6ld"),
        E("f\u00F6ld(?=em|et|ek|jeim|ter\u00FClet|\u00FCnk|(?![a-z\u00E1\u00E9\u00ED\u00F3\u00F6\u0151\u00FA\u00FC\u0171]))", "realEstate", "termofold", "f\u00F6ldter\u00FClet"), E("hekt\u00E1r", "realEstate", "termofold", "f\u00F6ldter\u00FClet", -1),
        E("erd\u0151", "realEstate", "termofold", "erd\u0151"), E("legel\u0151", "realEstate", "termofold", "legel\u0151"), E("gy\u00FCm\u00F6lcs\u00F6s", "realEstate", "termofold", "gy\u00FCm\u00F6lcs\u00F6s"),
        E("sz\u0151l\u0151birtok|sz\u0151l\u0151(?=m|t|nk|(?![a-z\u00E1\u00E9\u00ED\u00F3\u00F6\u0151\u00FA\u00FC\u0171]))", "realEstate", "termofold", "sz\u0151l\u0151"), E("tany(a|\u00E1)", "realEstate", "egyeb", "tanya"),
        E("gar\u00E1zs|teremgar\u00E1zs", "realEstate", "garazs_uzlet", "gar\u00E1zs"), E("parkol\u00F3hely|be\u00E1ll\u00F3", "realEstate", "garazs_uzlet", "parkol\u00F3hely"),
        E("\u00FCzlethelyis\u00E9g", "realEstate", "garazs_uzlet", "\u00FCzlethelyis\u00E9g"), E("irod\u00E1|iroda(?!h\u00E1z)", "realEstate", "garazs_uzlet", "iroda"), E("rendel\u0151", "realEstate", "garazs_uzlet", "rendel\u0151"),
        E("b\u00E9rh\u00E1z", "realEstate", "ipari", "b\u00E9rh\u00E1z"), E("irodah\u00E1z", "realEstate", "ipari", "irodah\u00E1z"), E("csarnok", "realEstate", "ipari", "csarnok"),
        E("rakt\u00E1r", "realEstate", "ipari", "rakt\u00E1r"), E("telephely", "realEstate", "ipari", "telephely"), E("ingatlan", "realEstate", "egyeb", "ingatlan", -1),
        E("bmw", "movables", "jarmu", "BMW", 2), E("mercedes|merci", "movables", "jarmu", "Mercedes", 2), E("audi", "movables", "jarmu", "Audi", 2), E("tesla", "movables", "jarmu", "Tesla", 2),
        E("porsche", "movables", "jarmu", "Porsche", 2), E("volvo", "movables", "jarmu", "Volvo", 2), E("toyota", "movables", "jarmu", "Toyota", 2), E("lexus", "movables", "jarmu", "Lexus", 2),
        E("skod|\u0161kod", "movables", "jarmu", "Skoda", 2), E("volkswagen|vw(?![a-z])", "movables", "jarmu", "Volkswagen", 2), E("range rover", "movables", "jarmu", "Range Rover", 2),
        E("land rover", "movables", "jarmu", "Land Rover", 2), E("ferrari", "movables", "jarmu", "Ferrari", 2), E("lamborghini", "movables", "jarmu", "Lamborghini", 2),
        E("bentley", "movables", "jarmu", "Bentley", 2), E("maserati", "movables", "jarmu", "Maserati", 2), E("jaguar", "movables", "jarmu", "Jaguar", 2), E("ford(?![a-z])", "movables", "jarmu", "Ford", 2),
        E("opel", "movables", "jarmu", "Opel", 2), E("suzuki", "movables", "jarmu", "Suzuki", 2), E("kia(?![a-z])", "movables", "jarmu", "Kia", 2), E("hyundai", "movables", "jarmu", "Hyundai", 2),
        E("mazda", "movables", "jarmu", "Mazda", 2), E("honda", "movables", "jarmu", "Honda", 2), E("nissan", "movables", "jarmu", "Nissan", 2), E("peugeot", "movables", "jarmu", "Peugeot", 2),
        E("renault", "movables", "jarmu", "Renault", 2), E("dacia", "movables", "jarmu", "Dacia", 2), E("cupra|seat(?![a-z])", "movables", "jarmu", "Cupra", 2),
        E("mini(?![a-z\u00E1\u00E9\u00ED\u00F3\u00F6\u0151\u00FA\u00FC\u0171])|minim(?![a-z])|minit(?![a-z])", "movables", "jarmu", "Mini", 2), E("fiat", "movables", "jarmu", "Fiat", 2), E("citro[e\u00EB]n", "movables", "jarmu", "Citro\u00EBn", 2),
        E("alfa romeo", "movables", "jarmu", "Alfa Romeo", 2), E("jeep", "movables", "jarmu", "Jeep", 2), E("rolls.?royce", "movables", "jarmu", "Rolls-Royce", 2), E("aston martin", "movables", "jarmu", "Aston Martin", 2),
        E("mclaren", "movables", "jarmu", "McLaren", 2), E("cadillac", "movables", "jarmu", "Cadillac", 2), E("chevrolet", "movables", "jarmu", "Chevrolet", 2), E("polestar", "movables", "jarmu", "Polestar", 2),
        E("byd(?![a-z])", "movables", "jarmu", "BYD", 2), E("smart(?![a-z])", "movables", "jarmu", "Smart", 2), E("subaru", "movables", "jarmu", "Subaru", 2), E("mitsubishi", "movables", "jarmu", "Mitsubishi", 2), E("harley", "movables", "jarmu", "Harley-Davidson", 2), E("ducati", "movables", "jarmu", "Ducati", 2),
        E("aut\u00F3(?!mat|p\u00E1ly|busz|szerel)", "movables", "jarmu", "aut\u00F3"), E("kocsi", "movables", "jarmu", "aut\u00F3"), E("terepj\u00E1r\u00F3", "movables", "jarmu", "terepj\u00E1r\u00F3"),
        E("motorker\u00E9kp\u00E1r", "movables", "jarmu", "motorker\u00E9kp\u00E1r"), E("motor(?!os|cs\u00F3nak|ja(?![a-z])|ker\u00E9kp\u00E1r)", "movables", "jarmu", "motor"), E("jacht|yacht", "movables", "jarmu", "jacht", 1),
        E("vitorl\u00E1s", "movables", "jarmu", "vitorl\u00E1s", 1), E("motorcs\u00F3nak", "movables", "jarmu", "motorcs\u00F3nak", 1), E("haj\u00F3", "movables", "jarmu", "haj\u00F3"),
        E("rep\u00FCl\u0151g\u00E9p|rep\u00FCl\u0151(?!t\u00E9r)", "movables", "jarmu", "rep\u00FCl\u0151g\u00E9p"), E("helikopter", "movables", "jarmu", "helikopter"), E("lak\u00F3aut\u00F3", "movables", "jarmu", "lak\u00F3aut\u00F3", 1), E("lak\u00F3kocsi", "movables", "jarmu", "lak\u00F3kocsi", 1),
        E("festm\u00E9ny", "movables", "mutargy", "festm\u00E9ny"), E("szobor", "movables", "mutargy", "szobor"), E("m\u0171t\u00E1rgy", "movables", "mutargy", "m\u0171t\u00E1rgy"), E("grafik", "movables", "mutargy", "grafika"),
        E("m\u0171alkot\u00E1s", "movables", "mutargy", "m\u0171alkot\u00E1s"), E("\u00F3ragy\u0171jtem\u00E9ny", "movables", "gyujtemeny", "\u00F3ragy\u0171jtem\u00E9ny", 1), E("borgy\u0171jtem\u00E9ny|bora(im|ink)|borpinc\u00E9", "movables", "gyujtemeny", "borgy\u0171jtem\u00E9ny", 1),
        E("b\u00E9lyeg", "movables", "gyujtemeny", "b\u00E9lyeggy\u0171jtem\u00E9ny"), E("gy\u0171jtem\u00E9ny", "movables", "gyujtemeny", "gy\u0171jtem\u00E9ny"),
        E("\u00E9kszer", "movables", "ekszer", "\u00E9kszer"), E("gy\u0171r\u0171", "movables", "ekszer", "gy\u0171r\u0171"), E("nyakl\u00E1nc", "movables", "ekszer", "nyakl\u00E1nc"), E("kark\u00F6t\u0151", "movables", "ekszer", "kark\u00F6t\u0151"),
        E("f\u00FClbeval\u00F3", "movables", "ekszer", "f\u00FClbeval\u00F3"), E("kar\u00F3r", "movables", "ekszer", "kar\u00F3ra"), E("rolex", "movables", "ekszer", "Rolex \u00F3ra", 1), E("patek", "movables", "ekszer", "Patek Philippe \u00F3ra", 1),
        E("tbsz|tart\u00F3s befektet\u00E9si", "financial", "tbsz", "TBSZ", 2), E("m\u00E1p ?plusz|m\u00E1pplusz|m\u00E1p\\+", "financial", "allampapir", "M\u00C1P Plusz", 2), E("pm\u00E1p", "financial", "allampapir", "PM\u00C1P", 2),
        E("b\u00F3nusz", "financial", "allampapir", "B\u00F3nusz Magyar \u00C1llampap\u00EDr", 2), E("babak\u00F6tv\u00E9ny", "financial", "allampapir", "babak\u00F6tv\u00E9ny", 2), E("\u00E1llampap\u00EDr", "financial", "allampapir", "\u00E1llampap\u00EDr", 1),
        E("kincst\u00E1rjegy", "financial", "allampapir", "kincst\u00E1rjegy", 1), E("k\u00F6tv\u00E9ny", "financial", "allampapir", "k\u00F6tv\u00E9ny"),
        E("befektet\u00E9si jegy|befektet\u00E9si alap|alapjegy", "financial", "befalap", "befektet\u00E9si jegy", 1), E("etf", "financial", "befalap", "ETF", 1),
        E("r\u00E9szv\u00E9ny", "financial", "ertekpapir", "r\u00E9szv\u00E9ny"), E("\u00E9rt\u00E9kpap\u00EDr", "financial", "ertekpapir", "\u00E9rt\u00E9kpap\u00EDr"), E("portf\u00F3li", "financial", "ertekpapir", "\u00E9rt\u00E9kpap\u00EDr-portf\u00F3li\u00F3"),
        E("bitcoin|btc", "financial", "kripto", "bitcoin", 1), E("ethereum", "financial", "kripto", "ethereum", 1), E("kript", "financial", "kripto", "kriptoeszk\u00F6z"),
        E("aranyr\u00FAd|aranyrud|aranyt\u00F6mb|arany\u00E9rm|befektet\u00E9si arany", "financial", "nemesfem", "befektet\u00E9si arany", 1), E("arany(?!\u00E9kszer|gy\u0171r\u0171|l\u00E1nc|\u00F3ra|\u00E9r|os)", "financial", "nemesfem", "arany"),
        E("ez\u00FCstr\u00FAd|ez\u00FCst(?!\u00E9kszer)", "financial", "nemesfem", "ez\u00FCst"), E("nemesf\u00E9m", "financial", "nemesfem", "nemesf\u00E9m"), E("gy\u00E9m\u00E1nt|dr\u00E1gak\u0151", "financial", "nemesfem", "dr\u00E1gak\u0151"),
        E("\u00E9letbiztos\u00EDt\u00E1s", "financial", "biztositas", "\u00E9letbiztos\u00EDt\u00E1s", 1), E("nyugd\u00EDjbiztos\u00EDt\u00E1s", "financial", "biztositas", "nyugd\u00EDjbiztos\u00EDt\u00E1s", 1), E("unit.?linked", "financial", "biztositas", "unit-linked biztos\u00EDt\u00E1s", 1),
        E("biztos\u00EDt\u00E1s", "financial", "biztositas", "biztos\u00EDt\u00E1s"), E("k\u00E9szp\u00E9nz|cash|p\u00E1rnacih", "financial", "keszpenz", "k\u00E9szp\u00E9nz"),
        E("banksz\u00E1mla|banksz\u00E1ml\u00E1|foly\u00F3sz\u00E1mla|foly\u00F3sz\u00E1ml\u00E1", "financial", "bank", "banksz\u00E1mla"), E("sz\u00E1mla|sz\u00E1ml\u00E1", "financial", "bank", "banksz\u00E1mla", -1), E("bet\u00E9t", "financial", "bank", "bet\u00E9t"),
        E("megtakar\u00EDt\u00E1s", "financial", "bank", "megtakar\u00EDt\u00E1s", -1), E("bankban", "financial", "bank", "banksz\u00E1mla", -1),
        E("otp(?!.{0,3}r\u00E9szv\u00E9ny)", "financial", "bank", "OTP-sz\u00E1mla", 2), E("revolut", "financial", "bank", "Revolut-sz\u00E1mla", 2), E("erste", "financial", "bank", "Erste-sz\u00E1mla", 2),
        E("k&h|k \u00E9s h", "financial", "bank", "K&H-sz\u00E1mla", 2), E("unicredit", "financial", "bank", "UniCredit-sz\u00E1mla", 2), E("raiffeisen", "financial", "bank", "Raiffeisen-sz\u00E1mla", 2),
        E("cib", "financial", "bank", "CIB-sz\u00E1mla", 2), E("mbh|takar\u00E9kbank", "financial", "bank", "MBH-sz\u00E1mla", 2), E("gr\u00E1nit", "financial", "bank", "Gr\u00E1nit-sz\u00E1mla", 2),
        E("haszon\u00E9lvezet", "other", "jog", "haszon\u00E9lvezeti jog"), E("haszn\u00E1lati jog", "other", "jog", "haszn\u00E1lati jog"), E("opci\u00F3", "other", "opcio", "opci\u00F3s jog"),
        E("egy\u00E9ni v\u00E1llalkoz", "other", "ev", "egy\u00E9ni v\u00E1llalkoz\u00F3i vagyon")
    ];
    var CO_RE = new RegExp(NB + "(?:kft|bt|zrt|nyrt|kkt)(?![a-z\u00E1\u00E9\u00ED\u00F3\u00F6\u0151\u00FA\u00FC\u0171])|" + NB + "c\u00E9g(?!es)|" + NB + "t\u00E1rsas\u00E1g(om|unk|omban|ban|nak|ot)?(?![a-z\u00E1\u00E9\u00ED\u00F3\u00F6\u0151\u00FA\u00FC\u0171])|\u00FCzletr\u00E9sz|holding|" + NB + "v\u00E1llalkoz\u00E1s(om|unk)", "g");
    var DEBT_RE = new RegExp(NB + "(?:jelz\u00E1log|hitel(?!k\u00E1rtya)|k\u00F6lcs\u00F6n(?!ad|t ad|be ad|\u00F6z)|tartoz(om|unk|ok|\u00E1s|\u00E1som|\u00E1sunk)|l\u00EDzing|r\u00E9szletre|r\u00E9szletfizet\u00E9s|ad\u00F3ss\u00E1g|v\u00E9grehajt)", "");
    var RECV_RE = /kölcsön ?ad(tam|tunk)|ad(tam|tunk) kölcsön|tartozik nekem|tartoznak nekem|követelés|tagi kölcsön|kint van (\S+ ){0,2}kölcsön/;
    var COMPANY_ASSET_RE = /céges (autó|kocsi|ingatlan|lakás|iroda|telek|ház)|cég(em|ünk)? nevén|a cégé(?![a-z])|cég tulajdon|cégnek van|a kft nevén/;
    var REL_RE = /feleség|férj|házastárs|nejem|fiam|fiunk|lányom|lányunk|gyerek|gyermek|testvér|bátyám|öcsém|nővérem|húgom|apám|anyám|szüleim|édesap|édesany|unoká/;
    var FOREIGN_RE = /külföld|horvát|osztrák|ausztri|spanyol|olasz|görög|német(?!h)|francia|dubaj|dubai|amerik|london|bécs|szlovák|román|szerb|svájc|portugál|ciprus|máltá|málta|thaiföld|floridá|isztriá|isztria/;
    var CITIES = { budapest: "Budapest", debrecen: "Debrecen", szeged: "Szeged", "p\u00E9cs": "P\u00E9cs", "gy\u0151r": "Gy\u0151r", miskolc: "Miskolc", balaton: "Balaton", "si\u00F3fok": "Si\u00F3fok", tihany: "Tihany",
        sopron: "Sopron", eger: "Eger", "kecskem\u00E9t": "Kecskem\u00E9t", "sz\u00E9kesfeh\u00E9rv\u00E1r": "Sz\u00E9kesfeh\u00E9rv\u00E1r", "veszpr\u00E9m": "Veszpr\u00E9m", "ny\u00EDregyh\u00E1z": "Ny\u00EDregyh\u00E1za", szentendre: "Szentendre",
        "buda\u00F6rs": "Buda\u00F6rs", "\u00E9rd": "\u00C9rd", "g\u00F6d\u00F6ll\u0151": "G\u00F6d\u00F6ll\u0151", "zam\u00E1rd": "Zam\u00E1rdi", keszthely: "Keszthely", "h\u00E9v\u00EDz": "H\u00E9v\u00EDz", "balatonf\u00FCred": "Balatonf\u00FCred", "fony\u00F3d": "Fony\u00F3d", "szombathely": "Szombathely", "zalaegerszeg": "Zalaegerszeg", "velence": "Velence", "szentendr": "Szentendre" };
    function findEntries(cl) {
        var hits = [];
        ENTRIES.forEach(function (en) {
            var m;
            en.re.lastIndex = 0;
            while ((m = en.re.exec(cl)))
                hits.push({ en: en, pos: m.index, end: m.index + m[0].length, text: m[0] });
        });
        hits.sort(function (a, b) { return a.pos - b.pos || (b.end - b.pos) - (a.end - a.pos); });
        var kept = [];
        hits.forEach(function (h) {
            var o = kept.find(function (k) { return h.pos < k.end && h.end > k.pos; });
            if (!o)
                kept.push(h);
            else if ((h.end - h.pos) > (o.end - o.pos) || h.en.pri > o.en.pri)
                kept[kept.indexOf(o)] = h;
        });
        kept.forEach(function (h) { var w = cl.slice(h.pos).match(/^[a-z0-9áéíóöőúüű&+-]+/); h.word = w ? w[0] : h.text; });
        return kept;
    }
    function cap(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : s; }
    function titleWord(w) { return w.split("-").map(cap).join("-"); }
    var STOP = /^(a|az|egy|van|volt|nekem|enyém|is|meg|és|még|ez|ezt|egyik|másik|kb|plusz|továbbá|valamint|kis|nagy)$/;
    var ADJ_STOP = /^(évi|havi|napi|heti|egyetlen|egyedüli|közös|saját|további|régi|új|kb|mi|ami|ahol|amibe|azt)$/;
    function labelFor(cl, h) {
        var noun = h.en.noun, pre = "";
        if (cl.charAt(h.pos - 1) === "-") {
            var w = cl.slice(0, h.pos - 1).match(/([a-záéíóöőúüű]+)$/);
            if (w)
                pre = titleWord(w[1]) + "-";
        }
        else {
            var words = cl.slice(0, h.pos).trim().split(/\s+/), adj = [];
            for (var i = words.length - 1; i >= 0 && adj.length < 2; i--) {
                var x = words[i];
                if (/^[ivx]{1,5}$/.test(x) && adj.length) {
                    adj.unshift(x.toUpperCase() + ".");
                    continue;
                }
                if (/^[a-záéíóöőúüű-]{3,}i$/.test(x) && !ADJ_STOP.test(x))
                    adj.unshift(x);
                else
                    break;
            }
            if (adj.length)
                pre = adj.join(" ") + " ";
        }
        if (h.en.cat === "movables" && h.en.kind === "jarmu" && /^[A-Z]/.test(noun)) {
            var rest = cl.slice(h.end).replace(/^[a-záéíóöőúüű]{0,3}(?=\s|$)/, "");
            var mm = rest.match(/^\s*([a-z]{0,2}\d{1,3}[a-z]?|octavia|superb|kodiaq|cayenne|panamera|macan|golf|passat|tiguan|touareg|model [3sxy]|rav4|corolla|camry|glc|gle|gls|[gecs]-?class|[gecs] osztály)(?=-|\s|,|$|[a-záéíóöőúüű]{1,4}(?![a-z]))/);
            if (mm)
                noun += " " + (/\d/.test(mm[1]) && mm[1].length <= 5 ? mm[1].toUpperCase() : titleWord(mm[1]));
        }
        var city = "";
        var cm = cl.slice(h.end, h.end + 40).match(/^\s*(?:[a-záéíóöőúüű]+\s+){0,3}?([a-záéíóöőúüű]+)(en|ön|on|ban|ben|n)(?![a-záéíóöőúüű])/);
        if (cm) {
            var stem = cm[1].replace(/é$/, "e").replace(/á$/, "a");
            var key = Object.keys(CITIES).sort(function (x, y) { return y.length - x.length; }).find(function (k) { return stem === k || stem.indexOf(k) === 0; });
            if (key && !pre)
                city = CITIES[key];
        }
        var label = cap((pre + noun).trim());
        if (/^[a-z]/.test(noun) && pre && /^[a-z]/.test(pre))
            label = cap(pre + noun);
        return city ? label + ", " + city : label;
    }
    function companyName(cl) {
        var m = cl.match(/((?:[a-z0-9áéíóöőúüű&+.-]+\s+){0,3})(kft|bt|zrt|nyrt|kkt)(?![a-záéíóöőúüű])/);
        if (!m)
            return null;
        var words = m[1].trim().split(/\s+/).filter(Boolean).filter(function (w) { return !STOP.test(w) || w === "kis" || w === "nagy"; });
        while (words.length && STOP.test(words[0]) && words.length > 1 && !(words[0] === "kis" || words[0] === "nagy"))
            words.shift();
        words = words.filter(function (w) { return !/^(a|az|egy|van|volt|nekem|enyém|is|meg|és|még)$/.test(w); }).slice(-2);
        var suf = { kft: "Kft.", bt: "Bt.", zrt: "Zrt.", nyrt: "Nyrt.", kkt: "Kkt." }[m[2]];
        return { name: words.length ? words.map(titleWord).join(" ") + " " + suf : suf, explicit: words.length > 0 };
    }
    function fractionPct(cl) {
        if (/fele-fele|fele ?fele|felerészben|fél-fél/.test(cl))
            return 50;
        if (/kétharmad/.test(cl))
            return 66.67;
        if (/háromnegyed/.test(cl))
            return 75;
        if (/(?<![a-záéíóöőúüű])fel(e|ét|é)(?![a-záéíóöőúüű])/.test(cl))
            return 50;
        if (/(?<![a-záéíóöőúüű])harmad(a|át|részben)?(?![a-záéíóöőúüű])/.test(cl))
            return 33.33;
        if (/(?<![a-záéíóöőúüű])negyed(e|ét|részben)?(?![a-záéíóöőúüű])/.test(cl))
            return 25;
        if (/egyedüli tulajdonos|egyszemélyes|teljes egészében|100 ?%-ban|egyedül vagyok tulajdonos|egész az enyém|csak az enyém/.test(cl))
            return 100;
        return null;
    }
    function presegment(t) {
        var words = t.trim().split(/\s+/).length, marks = (t.match(/[.,;!?]/g) || []).length;
        if (marks * 25 >= words)
            return t;
        var L = "a-z0-9\u00E1\u00E9\u00ED\u00F3\u00F6\u0151\u00FA\u00FC\u0171";
        return t
            .replace(new RegExp("\\s(van|vannak|volt|lett|\u00F6r\u00F6k\u00F6ltem|vettem|vett\u00FCnk)\\s(?=(?:(?:egy|m\u00E9g|k\u00E9t|h\u00E1rom|n\u00E9gy|\u00F6t|olyan|kb)(?![" + L + "])|\\d))", "g"), " . $1 ")
            .replace(new RegExp("([" + L + "]+(om|em|\u00F6m|am|unk|\u00FCnk|m|nk))\\s(van|vannak)\\s(?=(?:(?:a|az|\u00E9s|egy|plusz|van|meg|valamint|azt\u00E1n|tov\u00E1bb\u00E1|nekem|ezen|emellett)\\s|\\d))", "g"), "$1 $3 . ")
            .replace(new RegExp("\\s(a|az)\\s(?=([" + L + "&-]+\\s){0,2}(kft|bt|zrt|nyrt|kkt)(?![" + L + "]))", "g"), " . $1 ")
            .replace(new RegExp("\\s(a|az)\\s(?=(c\u00E9g|bankban|sz\u00E1ml\u00E1m|feles\u00E9gem nev\u00E9n|f\u00E9rjem nev\u00E9n|fiam|l\u00E1nyom)(?![" + L + "]|em|\u00FCnk))", "g"), " . $1 ")
            .replace(new RegExp("\\s(?=(tov\u00E1bb\u00E1|ezenk\u00EDv\u00FCl|emellett|azt\u00E1n)\\s)", "g"), " . ");
    }
    function splitClauses(t) {
        var re = new RegExp("[.;!?\\n]+|,(?!\\s*(?:\\d|tavaly|id\u00E9n|azel\u0151tt|el\u0151tte|ut\u00E1na))|(?<![a-z\u00E1\u00E9\u00ED\u00F3\u00F6\u0151\u00FA\u00FC\u0171])(?:\u00E9s|valamint|plusz|illetve|tov\u00E1bb\u00E1|ezenk\u00EDv\u00FCl|emellett|azt\u00E1n|ezen k\u00EDv\u00FCl)(?![a-z\u00E1\u00E9\u00ED\u00F3\u00F6\u0151\u00FA\u00FC\u0171])(?!\\s*\\d)", "g");
        return t.split(re).filter(function (s) { return s && s.trim(); }).map(function (s) { return " " + s.trim() + " "; });
    }
    function parse(text) {
        var t = normalize(text);
        var data = { subject: {}, realEstate: [], companies: [], financial: [], movables: [], other: [], debts: [], reductions: {} };
        var notes = [], questions = [];
        var married = /feleség|férj(?!fi)|házas vagyok|házastárs|nejem|házasságban/.test(t);
        if (married)
            data.subject.married = true;
        if (/külföldi (adóügyi )?illetőség|külföldön élek|nem vagyok magyar adó/.test(t))
            data.subject.residency = "kulfoldi";
        var last = null, lastOf = {}, placeholders = [];
        function push(cat, item, clIdx) {
            placeholders = placeholders.filter(function (p) {
                if (p.cat === cat && clIdx - p.cl <= 2 && p.item.value == null && p.item.amount == null && (cat !== "movables" || p.item.kind === item.kind)) {
                    var arr = data[cat];
                    arr.splice(arr.indexOf(p.item), 1);
                    return false;
                }
                return true;
            });
            data[cat].push(item);
            last = { cat: cat, item: item };
            lastOf[cat] = item;
            if (cat === "movables" && item.kind === "jarmu")
                lastOf.vehicle = item;
        }
        function applyOwn(item, cl, h) {
            if (/felügyelet/.test(cl)) {
                if (item.ownerType === "gyermek")
                    item.custody = /egyedül|egyedüli/.test(cl) ? "egyedul" : "kozos";
                return;
            }
            if (/(fi(am|unk)|lány(om|unk)|gyerek(em|ünk|eim)|gyermek(em|ünk)|kiskorú)(\s+\S+){0,2}\s+(nevén|nevére)|(fiam|lányom|gyerekem|gyermekem|fiunk|lányunk)(nak|nek) (ajándékoz|ad(tam|tuk)|írattam)|ajándékoztam (a )?(fiam|lányom|gyerekem)nak/.test(cl)) {
                item.ownerType = "gyermek";
                item.custody = /egyedül|egyedüli/.test(cl) ? "egyedul" : "kozos";
                data.subject.hasMinorChild = true;
                return;
            }
            var plural = h && /(unk|ünk|nk)$/.test(h.word) && married;
            if (/közös(en|ek|ünk|t)?(?![a-záéíóöőúüű])|feleségemmel|férjemmel|házastársammal|nejemmel|feleségem és én|férjem és én|mindkettőnk/.test(cl) || plural) {
                item.ownerType = "kozos";
                data.subject.married = true;
                married = true;
                if (!item.registeredTo)
                    item.registeredTo = "nincs";
            }
            if (/(feleségem|férjem|házastársam|nejem) nevén|(feleségem|férjem|házastársam|nejem) nevére/.test(cl)) {
                item.ownerType = "kozos";
                item.registeredTo = "hazastars";
                data.subject.married = true;
                married = true;
            }
            else if (/(az )?én nevemen|a nevemen|nevemre/.test(cl) && item.ownerType === "kozos")
                item.registeredTo = "en";
            if (item.ownerType !== "kozos" && h && h.cat !== "companies") {
                var fp = fractionPct(cl);
                var pc = tokens(cl).filter(function (x) { return x.type === "pct"; });
                if (pc.length && /ban|ben|részben|arányban|tulajdon/.test(cl))
                    item.share = pc[0].v;
                else if (fp != null && fp < 100 && /testvér|bátyám|öcsém|nővérem|húgom|apám|anyám|szüleim|társtulajdon|üzlettárs|barát|fele-fele|résztulajdon|arányban/.test(cl))
                    item.share = fp;
            }
            if (h && h.cat === "movables" && /befektetés(ként|i cél)|vállalkozási célra|bérbe ad/.test(cl))
                item.personalUse = false;
        }
        var cls = splitClauses(presegment(t));
        var NEG = /(?<![a-záéíóöőúüű])(nincs(en)?|nincsenek|sincs(en)?|sincsenek|nem (vettünk|vettem|tartozom|tartozunk|rendelkez|vagyok adós)|semmi(lyen)?|egyáltalán nincs)(?![a-záéíóöőúüű])/;
        cls.forEach(function (cl, ci) {
            if (NEG.test(cl) && !/(\d|millió|milliárd)/.test(cl))
                return;
            var toks = tokens(cl);
            var amts = toks.filter(function (x) { return x.type === "amt"; });
            var pcts = toks.filter(function (x) { return x.type === "pct"; });
            if (COMPANY_ASSET_RE.test(cl) && !/(kft|bt|zrt|cég)\S*\s+(\d|\S+%)|százalék|%|részesedés|üzletrész/.test(cl) && !RECV_RE.test(cl)) {
                notes.push("A c\u00E9g nev\u00E9n l\u00E9v\u0151 vagyonelemet kihagytam: az a c\u00E9g vagyona, a r\u00E9szesed\u00E9s \u00E9rt\u00E9k\u00E9ben jelenik meg.");
                return;
            }
            if (RECV_RE.test(cl)) {
                assignRoles(cl, toks, "value");
                var va = amts.filter(function (a) { return a.role === "value"; });
                var it = { kind: "kovetel", label: /tagi kölcsön|cég/.test(cl) ? "Tagi k\u00F6lcs\u00F6n (k\u00F6vetel\u00E9s)" : "K\u00F6lcs\u00F6n (k\u00F6vetel\u00E9s)" };
                if (va.length)
                    it.value = va[0].v;
                applyOwn(it, cl, null);
                push("financial", it, ci);
                if (!va.length)
                    placeholders.push({ cat: "financial", item: it, cl: ci });
                return;
            }
            if (DEBT_RE.test(cl)) {
                assignRoles(cl, toks, "value");
                var dv = amts.filter(function (a) { return a.role === "value"; });
                var kind = /részlet/.test(cl) ? "c" : /adótartoz|végrehajt|bíróság|ítélet|határozat|tartásdíj/.test(cl) ? "a" : "b";
                var label = /jelzálog/.test(cl) ? "Jelz\u00E1loghitel" : /lakáshitel/.test(cl) ? "Lak\u00E1shitel" : /személyi kölcsön/.test(cl) ? "Szem\u00E9lyi k\u00F6lcs\u00F6n" : /lízing/.test(cl) ? "L\u00EDzing" :
                    /adótartoz/.test(cl) ? "Ad\u00F3tartoz\u00E1s" : kind === "c" ? "R\u00E9szletv\u00E9tel" : /hitel/.test(cl) ? "Hitel" : /kölcsön/.test(cl) ? "K\u00F6lcs\u00F6n" : "Tartoz\u00E1s";
                var d = { kind: kind, label: label };
                if (dv.length)
                    d.amount = dv[0].v;
                var dh = { cat: "debts", word: (cl.match(/(hitel|kölcsön|tartozás)[a-záéíóöőúüű]*/) || [""])[0] };
                applyOwn(d, cl, dh);
                push("debts", d, ci);
                if (!dv.length)
                    questions.push("Mennyi a(z) " + label.toLowerCase() + " fenn\u00E1ll\u00F3 \u00F6sszege a fordul\u00F3napon?");
                return;
            }
            var hits = findEntries(cl);
            var coHit = CO_RE.test(cl);
            CO_RE.lastIndex = 0;
            var stockHit = hits.some(function (h) { return h.en.kind === "ertekpapir"; });
            if (coHit && !stockHit) {
                assignRoles(cl, toks, "value");
                var cn = companyName(cl);
                var co = null;
                if ((!cn || !cn.explicit) && lastOf.companies)
                    co = lastOf.companies;
                if (cn && cn.explicit && lastOf.companies && lastOf.companies.label === cn.name)
                    co = lastOf.companies;
                if (cn && cn.explicit && lastOf.companies && lastOf.companies.label === "T\u00E1rsas\u00E1gi r\u00E9szesed\u00E9s" && ci - (lastOf.companies._cl || 0) <= 2) {
                    co = lastOf.companies;
                    co.label = cn.name;
                }
                var isNew = !co;
                if (isNew)
                    co = { label: cn ? cn.name : "T\u00E1rsas\u00E1gi r\u00E9szesed\u00E9s" };
                Object.defineProperty(co, "_cl", { value: ci, writable: true, enumerable: false });
                if (/nyrt|tőzsd/.test(cl))
                    co.listed = true;
                if (/holding/.test(cl))
                    notes.push("Holdingt\u00E1rsas\u00E1gn\u00E1l a kalkul\u00E1torban ellen\u0151rizze az \u00E9rt\u00E9kel\u00E9si m\u00F3dot (holding, \u00F6sszevont besz\u00E1mol\u00F3 n\u00E9lk\u00FCl).");
                fillCompany(co, cl, toks);
                if (isNew)
                    push("companies", co, ci);
                else {
                    last = { cat: "companies", item: co };
                }
                hits.filter(function (h) { return h.en.cat !== "realEstate" && h.en.cat !== "movables"; }).length;
                return;
            }
            if (hits.length) {
                assignRoles(cl, toks, "value");
                var groups = [];
                hits.forEach(function (h) {
                    var g = groups.find(function (x) { return x.cat === h.en.cat && x.kind === h.en.kind && (h.en.cat !== "movables" || h.en.kind !== "jarmu" || x.hits.length === 0 || x.hits.every(function (y) { return !/^[A-Z]/.test(y.en.noun) || !/^[A-Z]/.test(h.en.noun); })); });
                    if (g && (h.en.cat === "financial" || h.en.cat === "realEstate" ? g.kind === h.en.kind : true) && !(h.en.cat === "movables" && h.en.kind === "jarmu" && /^[A-Z]/.test(h.en.noun) && g.hits.some(function (y) { return /^[A-Z]/.test(y.en.noun); })))
                        g.hits.push(h);
                    else
                        groups.push({ cat: h.en.cat, kind: h.en.kind, hits: [h] });
                });
                var vals = amts.filter(function (a) { return a.role === "value"; });
                var pairs = [];
                groups.forEach(function (g, gi) {
                    vals.forEach(function (a, ai) {
                        var best = 1e9;
                        g.hits.forEach(function (h) {
                            var d = a.end <= h.pos ? h.pos - a.end : (a.pos >= h.end ? a.pos - h.end : 0);
                            var between = a.end <= h.pos ? cl.slice(a.end, h.pos) : cl.slice(h.end, a.pos);
                            if (/,/.test(between))
                                d += 40;
                            if (a.pos >= h.end)
                                d += 3;
                            best = Math.min(best, d);
                        });
                        pairs.push({ g: gi, a: ai, d: best });
                    });
                });
                pairs.sort(function (x, y) { return x.d - y.d; });
                var gVal = {}, aUsed = {};
                pairs.forEach(function (p) { if (gVal[p.g] == null && !aUsed[p.a]) {
                    gVal[p.g] = vals[p.a].v;
                    aUsed[p.a] = 1;
                } });
                groups.forEach(function (g, gi) {
                    var best = g.hits.slice().sort(function (a, b) { return b.en.pri - a.en.pri; })[0];
                    var item = { kind: g.kind, label: labelFor(cl, best) };
                    if (g.cat === "realEstate") {
                        item.valueMethod = /értékbecsl|szakértő/.test(cl) ? "szakertoi" : "egyeb";
                        if (FOREIGN_RE.test(cl)) {
                            item.kind = "kulfoldi";
                            item.valueMethod = "kulfoldi";
                        }
                    }
                    if (gVal[gi] != null)
                        item.value = gVal[gi];
                    applyOwn(item, cl, { cat: g.cat, word: best.word });
                    push(g.cat, item, ci);
                    if (item.value == null)
                        placeholders.push({ cat: g.cat, item: item, cl: ci });
                });
                amts.forEach(function (a) { modifierAmount(a, cl); });
                return;
            }
            assignRoles(cl, toks, "auto");
            var valAmts = amts.filter(function (a) { return a.role === "value"; });
            if (valAmts.length && last && ["realEstate", "financial", "movables", "other"].indexOf(last.cat) >= 0 && last.item.value != null &&
                /(?<![a-záéíóöőúüű])(a|az) (másik|harmadik|negyedik|második|utolsó)|még egy|meg egy|egy másik/.test(cl)) {
                var clone = { kind: last.item.kind, label: last.item.label.replace(/ \d+$/, "") + " 2", value: valAmts[0].v };
                if (last.item.valueMethod)
                    clone.valueMethod = last.item.valueMethod;
                ["ownerType", "registeredTo", "share", "custody"].forEach(function (k) { if (last.item[k] != null)
                    clone[k] = last.item[k]; });
                if (last.item.label && !/ 1$/.test(last.item.label))
                    last.item.label += " 1";
                clone.label = last.item.label.replace(/ \d+$/, "") + " " + (data[last.cat].filter(function (x) { return x.kind === clone.kind; }).length + 1);
                push(last.cat, clone, ci);
                return;
            }
            if (last)
                applyOwn(last.item, cl, { cat: last.cat, word: "" });
            if (pcts.length && last && last.cat === "companies") {
                if (REL_RE.test(cl))
                    last.item.relativesPct = Math.min(100, (last.item.relativesPct || 0) + pcts[0].v);
                else if (last.item.sharePct == null)
                    last.item.sharePct = pcts[0].v;
            }
            var profitTok = amts.filter(function (a) { return a.role === "profit"; });
            if (profitTok.length && lastOf.companies)
                setYears(lastOf.companies, cl, toks, profitTok);
            amts.forEach(function (a) {
                if (a.role === "equity" && lastOf.companies)
                    lastOf.companies.equity = a.v;
                else if (a.role === "hidden" && lastOf.companies)
                    lastOf.companies.hiddenReserve = a.v;
                else if (a.role === "value" && last && last.cat !== "companies" && last.item.value == null && last.cat !== "debts")
                    last.item.value = a.v;
                else if (a.role === "value" && last && last.cat === "debts" && last.item.amount == null)
                    last.item.amount = a.v;
                else if (a.role === "value" && last && last.cat === "companies" && last.item.directValue == null && last.item.marketValue == null && !/saját|tők|eredmény|nyereség/.test(cl))
                    setCompanyValue(last.item, a.v);
                else
                    modifierAmount(a, cl);
            });
        });
        function modifierAmount(a, cl) {
            if (a.role === "tax") {
                if (lastOf.realEstate)
                    lastOf.realEstate.localTaxPaid = a.v;
                else
                    notes.push("A helyi ad\u00F3t nem tudtam ingatlanhoz k\u00F6tni; adja meg az ingatlann\u00E1l.");
            }
            else if (a.role === "vtax") {
                if (lastOf.vehicle)
                    lastOf.vehicle.vehicleTaxPaid = a.v;
                else
                    notes.push("A g\u00E9pj\u00E1rm\u0171ad\u00F3t nem tudtam j\u00E1rm\u0171h\u00F6z k\u00F6tni; adja meg a j\u00E1rm\u0171n\u00E9l.");
            }
            else if (a.role === "fee")
                data.reductions.valuationFeePaid = a.v;
        }
        function setCompanyValue(co, v) { if (co.listed)
            co.marketValue = v;
        else {
            co.method = "ertekeles";
            co.directValue = v;
        } }
        function setYears(co, cl, toks, profitTok) {
            var years = toks.filter(function (x) { return x.type === "year"; });
            var list = profitTok.map(function (a, i) {
                var y = null;
                years.forEach(function (yt) { if (yt.end <= a.pos && a.pos - yt.end < 25)
                    y = yt.v; });
                if (y == null) {
                    var pre = cl.slice(Math.max(0, a.pos - 25), a.pos), rel = pre.match(/tavalyelőtt|azelőtt|tavaly|idén|idei/g);
                    if (rel) {
                        var w = rel[rel.length - 1];
                        y = w === "tavalyel\u0151tt" ? -2 : w === "azel\u0151tt" ? -3 : w === "tavaly" ? -1 : 0;
                    }
                }
                return { v: a.v, y: y, i: i };
            });
            if (list.every(function (x) { return x.y != null; }))
                list.sort(function (a, b) { return a.y - b.y; });
            co.years = list.slice(-3).map(function (x) { return { profit: x.v, days: 365 }; });
            if (/veszteség|mínusz|negatív/.test(cl) && list.length === 1)
                co.years[0].profit = -co.years[0].profit;
        }
        function fillCompany(co, cl, toks) {
            var pc = toks.filter(function (x) { return x.type === "pct"; });
            pc.forEach(function (p) {
                var near = cl.slice(Math.max(0, p.pos - 30), p.end + 25);
                if (REL_RE.test(near) && !/enyém|nekem|az én/.test(cl.slice(p.end, p.end + 20)))
                    co.relativesPct = Math.min(100, (co.relativesPct || 0) + p.v);
                else if (co.sharePct == null)
                    co.sharePct = p.v;
            });
            if (co.sharePct == null) {
                var fp = fractionPct(cl);
                if (fp != null)
                    co.sharePct = fp;
            }
            var amts = toks.filter(function (x) { return x.type === "amt"; });
            var prof = amts.filter(function (a) { return a.role === "profit"; });
            if (prof.length)
                setYears(co, cl, toks, prof);
            amts.forEach(function (a) {
                if (a.role === "equity")
                    co.equity = a.v;
                else if (a.role === "hidden")
                    co.hiddenReserve = a.v;
                else if (a.role === "value")
                    setCompanyValue(co, a.v);
                else
                    modifierAmount(a, cl);
            });
            if (/(?<![a-záéíóöőúüű])ő(?![a-záéíóöőúüű])|ideje|alapítottuk|alapítottam/.test(cl) && /(1|2|3|egy|két|három) éve|tavaly alapít|idén alapít/.test(cl))
                co.method = "fiatal";
        }
        ["realEstate", "financial", "movables", "other"].forEach(function (k) {
            data[k].forEach(function (it) { if (it.value == null)
                questions.push("Mennyit \u00E9r: " + (it.label || "t\u00E9tel") + "?"); });
        });
        data.companies.forEach(function (c) {
            if (c.listed && c.marketValue == null)
                questions.push("Mennyi a(z) " + c.label + " r\u00E9szesed\u00E9s piaci \u00E9rt\u00E9ke?");
            else if (!c.listed && c.directValue == null && c.equity == null)
                questions.push("Mennyi a(z) " + c.label + " saj\u00E1t t\u0151k\u00E9je az utols\u00F3 lez\u00E1rt besz\u00E1mol\u00F3ban?");
            if (!c.listed && c.directValue == null && !c.years && !(c.equity != null && c.equity <= 100e6))
                questions.push("Mennyi volt a(z) " + c.label + " ad\u00F3zott eredm\u00E9nye az utols\u00F3 1\u20133 lez\u00E1rt \u00E9vben?");
            if (!c.listed && c.directValue == null && c.sharePct == null)
                questions.push("H\u00E1ny sz\u00E1zal\u00E9k a r\u00E9szesed\u00E9se a(z) " + c.label + "-ben?");
        });
        Object.keys(data).forEach(function (k) {
            if (Array.isArray(data[k]) && !data[k].length)
                delete data[k];
            else if (!Array.isArray(data[k]) && !Object.keys(data[k]).length)
                delete data[k];
        });
        return { data: data, questions: questions.slice(0, 5), notes: notes.filter(function (n, i, a) { return a.indexOf(n) === i; }), transcript: String(text || "").trim() };
    }
    function count(r) {
        var d = r.data || {}, n = 0;
        ["realEstate", "companies", "financial", "movables", "other", "debts"].forEach(function (k) { n += (d[k] || []).length; });
        return n;
    }
    function ft(v) { return String(Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g, "\u00A0") + "\u00A0Ft"; }
    function mft(v) { return (Math.round(v / 1e5) / 10).toString().replace(".", ",") + "\u00A0M"; }
    var OWNTXT = function (it) {
        if (it.ownerType === "kozos")
            return "h\u00E1zast\u00E1rsi k\u00F6z\u00F6s vagyon" + (it.registeredTo === "hazastars" ? " (h\u00E1zast\u00E1rs nev\u00E9n)" : "");
        if (it.ownerType === "gyermek")
            return "kiskor\u00FA gyermek vagyona";
        if (it.share != null && it.share < 100)
            return String(it.share).replace(".", ",") + "% tulajdoni h\u00E1nyad";
        return "";
    };
    function describe(r) {
        var d = r.data || {}, rows = [];
        var CAT = { realEstate: "Ingatlan", financial: "P\u00E9nz\u00FCgyi vagyon", movables: "Ing\u00F3s\u00E1g", other: "Egy\u00E9b vagyon" };
        if (d.subject && d.subject.married)
            rows.push(["Csal\u00E1di \u00E1llapot", "h\u00E1zas (van h\u00E1zast\u00E1rsi k\u00F6z\u00F6s vagyon)"]);
        if (d.subject && d.subject.residency === "kulfoldi")
            rows.push(["Illet\u0151s\u00E9g", "k\u00FClf\u00F6ldi \u2013 a kalkul\u00E1tor ezt nem kezeli"]);
        ["realEstate", "financial", "movables", "other"].forEach(function (k) {
            (d[k] || []).forEach(function (it) {
                var extra = [OWNTXT(it), it.localTaxPaid ? "helyi ad\u00F3 " + ft(it.localTaxPaid) : "", it.vehicleTaxPaid ? "g\u00E9pj\u00E1rm\u0171ad\u00F3 " + ft(it.vehicleTaxPaid) : "", it.personalUse === false ? "nem szem\u00E9lyes haszn\u00E1lat\u00FA" : ""].filter(Boolean).join(" \u00B7 ");
                rows.push([CAT[k], it.label + ": " + (it.value != null ? ft(it.value) : "\u00E9rt\u00E9k hi\u00E1nyzik") + (extra ? " \u00B7 " + extra : "")]);
            });
        });
        (d.companies || []).forEach(function (c) {
            var p = [];
            if (c.sharePct != null)
                p.push(String(c.sharePct).replace(".", ",") + "%");
            if (c.relativesPct)
                p.push("hozz\u00E1tartoz\u00F3k: " + c.relativesPct + "%");
            if (c.marketValue != null)
                p.push("piaci \u00E9rt\u00E9k " + ft(c.marketValue));
            if (c.directValue != null)
                p.push("\u00E9rt\u00E9k " + ft(c.directValue));
            if (c.equity != null)
                p.push("saj\u00E1t t\u0151ke " + ft(c.equity));
            if (c.years)
                p.push("eredm\u00E9ny " + c.years.map(function (y) { return mft(y.profit); }).join(" / "));
            if (c.ownerType === "kozos")
                p.push("h\u00E1zast\u00E1rsi k\u00F6z\u00F6s vagyon");
            rows.push(["T\u00E1rsas\u00E1gi r\u00E9szesed\u00E9s", c.label + (p.length ? ": " + p.join(" \u00B7 ") : "")]);
        });
        (d.debts || []).forEach(function (x) { rows.push(["Tartoz\u00E1s", x.label + ": " + (x.amount != null ? ft(x.amount) : "\u00F6sszeg hi\u00E1nyzik") + (OWNTXT(x) ? " \u00B7 " + OWNTXT(x) : "")]); });
        if (d.reductions && d.reductions.valuationFeePaid)
            rows.push(["Szak\u00E9rt\u0151i d\u00EDj", ft(d.reductions.valuationFeePaid)]);
        return rows;
    }
    return { parse: parse, describe: describe, count: count, normalize: normalize, wordsToNumber: wordsToNumber, tokens: tokens, splitClauses: splitClauses };
});
(function () {
    "use strict";
    if (typeof window === "undefined" || typeof document === "undefined")
        return;
    var S = window.FCVA.speech;
    var CFG = window.FCVA_CONFIG || {};
    var AI = CFG.ai || {};
    var CONSENT_KEY = "fcva-ai-consent";
    function el(tag, attrs, kids) {
        var n = document.createElement(tag);
        Object.keys(attrs || {}).forEach(function (k) {
            var v = attrs[k];
            if (v === null || v === undefined || v === false)
                return;
            if (k === "class")
                n.className = v;
            else if (k === "text")
                n.textContent = v;
            else if (k === "html")
                n.innerHTML = v;
            else if (k.slice(0, 2) === "on")
                listen(n, k.slice(2), v);
            else
                n.setAttribute(k, v === true ? "" : v);
        });
        (kids || []).forEach(function (c) { if (c)
            n.appendChild(typeof c === "string" ? document.createTextNode(c) : c); });
        return n;
    }
    var MIC = "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M12 15a3 3 0 0 0 3-3V6a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3z\"/><path d=\"M19 11a7 7 0 0 1-14 0\"/><path d=\"M12 18v3\"/></svg>";
    var STOP = "<svg class=\"is-stop\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><rect x=\"5\" y=\"5\" width=\"14\" height=\"14\" rx=\"2.5\"/></svg>";
    var token = AI.token || "";
    function base() { return (CFG.restUrl || "").replace(/\/$/, ""); }
    function refreshToken() { return Promise.reject(new Error("AI disabled")); }
    function aiExtract() { return Promise.reject(new Error("AI disabled")); }
    function aiConsent() {
        return new Promise(function (resolve) {
            try {
                if (sessionStorage.getItem(CONSENT_KEY) === "1")
                    return resolve(true);
            }
            catch (e) { }
            var dlg = el("div", { class: "fcva-modal", role: "dialog", "aria-modal": "true", "aria-labelledby": "fcva-ai-t" });
            var box = el("div", { class: "fcva-modal__box" }, [
                el("div", { id: "fcva-ai-t", class: "fcva-modal__title", text: "Pontos\u00EDt\u00E1s mesters\u00E9ges intelligenci\u00E1val" }),
                el("p", { text: AI.consentText || "A sz\u00F6veget a XLNT BI szervere egy mesters\u00E9ges intelligencia szolg\u00E1ltat\u00E1snak tov\u00E1bb\u00EDtja \u00E9rtelmez\u00E9sre. A sz\u00F6veget nem t\u00E1roljuk." }),
                AI.privacyUrl ? el("p", {}, [el("a", { href: AI.privacyUrl, target: "_blank", rel: "noopener", text: "Adatkezel\u00E9si t\u00E1j\u00E9koztat\u00F3" })]) : null,
                el("div", { class: "fcva-modal__actions" }, [
                    el("button", { type: "button", text: "M\u00E9gsem", onclick: function () { dlg.remove(); resolve(false); } }),
                    el("button", { type: "button", class: "fcva-btn--primary", text: "Elfogadom", onclick: function () { try {
                            sessionStorage.setItem(CONSENT_KEY, "1");
                        }
                        catch (e) { } dlg.remove(); resolve(true); } })
                ])
            ]);
            dlg.appendChild(box);
            host.appendChild(dlg);
            box.querySelector(".fcva-btn--primary").focus();
        });
    }
    S.mount = function (onApply) {
        var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
        var mobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent || "");
        var IDLE = SR ? "Koppintson a mikrofonra, \u00E9s mondja el a saj\u00E1t szavaival, mije van: ingatlanok, c\u00E9gek, banksz\u00E1ml\u00E1k, aut\u00F3k, hitelek." : "Ebben a b\u00F6ng\u00E9sz\u0151ben nincs be\u00E9p\u00EDtett besz\u00E9dfelismer\u00E9s (p\u00E9ld\u00E1ul Firefoxban). \u00CDrja be a sz\u00F6veget, a kalkul\u00E1tor ugyan\u00FAgy \u00E9rtelmezi.";
        var mic = el("button", { type: "button", class: "fcva-mic", "aria-pressed": "false", "aria-label": "Dikt\u00E1l\u00E1s ind\u00EDt\u00E1sa", html: MIC });
        var title = el("div", { class: "fcva-dict__title", text: "Mondja el, mije van" });
        var status = el("p", { class: "fcva-dict__status", "aria-live": "polite", text: IDLE });
        var typeLink = el("button", { type: "button", class: "fcva-link", text: "Ink\u00E1bb beg\u00E9pelem" });
        var text = el("textarea", { rows: "3", "aria-label": "A dikt\u00E1lt vagy beg\u00E9pelt sz\u00F6veg", placeholder: "P\u00E9ld\u00E1ul: Van egy 420 milli\u00F3s budapesti h\u00E1zunk a feles\u00E9gemmel k\u00F6z\u00F6sen, a Minta Kft. 60 sz\u00E1zal\u00E9ka az eny\u00E9m, a c\u00E9g saj\u00E1t t\u0151k\u00E9je 620 milli\u00F3, a nyeres\u00E9ge az elm\u00FAlt h\u00E1rom \u00E9vben 30, 45 \u00E9s 60 milli\u00F3 volt. A bankban 85 milli\u00F3 van, \u00E9s van egy 60 milli\u00F3 forintos jelz\u00E1loghitel\u00FCnk." });
        var result = el("div", { class: "fcva-dict__result" });
        var apply = el("button", { type: "button", class: "fcva-btn fcva-btn--primary", text: "Felveszem a kalkul\u00E1torba", disabled: true });
        var aiBtn = AI.enabled ? el("button", { type: "button", class: "fcva-btn fcva-btn--ghost", text: "Pontos\u00EDt\u00E1s mesters\u00E9ges intelligenci\u00E1val" }) : null;
        var close = el("button", { type: "button", class: "fcva-link fcva-link--danger", text: "Bez\u00E1r\u00E1s" });
        var panel = el("div", { class: "fcva-dict__panel", hidden: true }, [
            el("label", { class: "fcva-field" }, [el("span", { class: "fcva-field__label", text: "Amit \u00E9rtettem (jav\u00EDthatja, kieg\u00E9sz\u00EDtheti)" }), text]),
            result,
            el("div", { class: "fcva-dict__actions" }, [apply, aiBtn, close]),
            el("p", { class: "fcva-dict__privacy", text: "A besz\u00E9det a b\u00F6ng\u00E9sz\u0151 be\u00E9p\u00EDtett besz\u00E9dfelismer\u0151je alak\u00EDtja sz\u00F6vegg\u00E9 (Chrome-ban \u00E9s Edge-ben ehhez a b\u00F6ng\u00E9sz\u0151 gy\u00E1rt\u00F3j\u00E1nak felh\u0151szolg\u00E1ltat\u00E1s\u00E1t haszn\u00E1lja). A sz\u00F6veget a kalkul\u00E1tor az \u00D6n g\u00E9p\u00E9n \u00E9rtelmezi, nem k\u00FCldi el \u00E9s nem t\u00E1rolja." + (AI.enabled ? " A \u201EPontos\u00EDt\u00E1s\u201D gomb megnyom\u00E1sakor a sz\u00F6veg a XLNT BI szerver\u00E9n kereszt\u00FCl MI-szolg\u00E1ltat\u00E1shoz ker\u00FCl." : "") })
        ]);
        var box = el("div", { class: "fcva-dict" + (SR ? "" : " is-nosr") }, [
            el("div", { class: "fcva-dict__bar" }, [mic, el("div", { class: "fcva-dict__text" }, [title, status, typeLink])]),
            panel
        ]);
        var rec = null, listening = false, baseText = "", pending = null, timer = null, source = "local";
        function setStatus(t, cls) { status.textContent = t; status.className = "fcva-dict__status" + (cls ? " " + cls : ""); }
        function grow() { text.style.height = "auto"; text.style.height = Math.min(260, text.scrollHeight + 2) + "px"; }
        function render(r, origin) {
            result.innerHTML = "";
            var rows = S.describe(r), n = S.count(r) + (r.data && r.data.reductions && r.data.reductions.valuationFeePaid ? 1 : 0);
            pending = n || (r.data && r.data.subject && Object.keys(r.data.subject).length) ? r : null;
            apply.disabled = !pending;
            if (!rows.length) {
                result.appendChild(el("p", { class: "fcva-dict__none", text: "Ebb\u0151l m\u00E9g nem tal\u00E1ltam felvehet\u0151 t\u00E9telt. Mondja p\u00E9ld\u00E1ul: \u201EVan egy 300 milli\u00F3s lak\u00E1som \u00E9s 50 milli\u00F3 forint a banksz\u00E1ml\u00E1mon.\u201D" }));
                return;
            }
            result.appendChild(el("p", { class: "fcva-dict__head", text: (origin === "ai" ? "Az MI ezt \u00E9rtette" : "Ezt \u00E9rtettem") + " \u2013 a \u201EFelveszem\u201D gombbal ker\u00FCl a kalkul\u00E1torba, ott minden t\u00E9telt ellen\u0151rizhet:" }));
            result.appendChild(el("dl", {}, rows.map(function (row) { return el("div", {}, [el("dt", { text: row[0] }), el("dd", { text: row[1] })]); })));
            if (r.questions && r.questions.length) {
                result.appendChild(el("p", { class: "fcva-dict__q", text: "Ezeket m\u00E9g mondja el vagy \u00EDrja hozz\u00E1:" }));
                result.appendChild(el("ul", {}, r.questions.map(function (q) { return el("li", { text: q }); })));
            }
            (r.notes || []).forEach(function (nt) { result.appendChild(el("p", { class: "fcva-warn", text: nt })); });
        }
        function update() {
            grow();
            source = "local";
            var t = text.value.trim();
            if (!t) {
                result.innerHTML = "";
                apply.disabled = true;
                pending = null;
                return;
            }
            render(S.parse(t), "local");
        }
        function ui() {
            mic.setAttribute("aria-pressed", String(listening));
            mic.setAttribute("aria-label", listening ? "Dikt\u00E1l\u00E1s befejez\u00E9se" : "Dikt\u00E1l\u00E1s ind\u00EDt\u00E1sa");
            box.classList.toggle("is-listening", listening);
            mic.innerHTML = listening ? STOP : MIC;
            title.textContent = listening ? "Hallgatom\u2026" : "Mondja el, mije van";
        }
        function open(on, focusText) { panel.hidden = !on; if (on && focusText)
            text.focus(); if (!on && rec) {
            try {
                rec.stop();
            }
            catch (e) { }
        } }
        function startRec() {
            rec = trackRecognition(SR);
            rec.lang = "hu-HU";
            rec.interimResults = true;
            rec.continuous = !mobile;
            rec.maxAlternatives = 1;
            baseText = text.value.trim();
            if (baseText)
                baseText += " ";
            rec.onresult = function (e) {
                var fin = "", interim = "";
                for (var k = 0; k < e.results.length; k++) {
                    var r = e.results[k];
                    if (r.isFinal)
                        fin += r[0].transcript + ". ";
                    else
                        interim += r[0].transcript;
                }
                text.value = (baseText + fin + interim).replace(/\s+/g, " ").replace(/\.\s*\./g, ".").trim();
                clearTimeout(timer);
                timer = trackTimeout(update, 150);
            };
            rec.onerror = function (e) {
                var m = { "not-allowed": "A mikrofon haszn\u00E1lata nincs enged\u00E9lyezve. Enged\u00E9lyezze a b\u00F6ng\u00E9sz\u0151 c\u00EDmsor\u00E1ban, vagy \u00EDrja be a sz\u00F6veget.", "service-not-allowed": "A b\u00F6ng\u00E9sz\u0151 nem engedi a besz\u00E9dfelismer\u00E9st. \u00CDrja be a sz\u00F6veget.", "no-speech": "Nem hallottam semmit. Koppintson \u00FAjra a mikrofonra, \u00E9s besz\u00E9ljen.", "audio-capture": "Nem tal\u00E1lhat\u00F3 mikrofon. \u00CDrja be a sz\u00F6veget.", "network": "A besz\u00E9dfelismer\u00E9shez internetkapcsolat kell. \u00CDrja be a sz\u00F6veget." }[e.error];
                if (m)
                    setStatus(m, "is-warn");
            };
            rec.onend = function () {
                listening = false;
                ui();
                update();
                if (!/is-warn/.test(status.className))
                    setStatus(text.value.trim() ? "K\u00E9sz. N\u00E9zze \u00E1t, mit \u00E9rtettem, majd nyomja meg a \u201EFelveszem\u201D gombot. \u00DAjabb koppint\u00E1ssal folytathatja." : IDLE);
            };
            try {
                rec.start();
                listening = true;
                ui();
                setStatus(mobile ? "Besz\u00E9ljen most. Ha befejezte, egy kis sz\u00FCnet ut\u00E1n mag\u00E1t\u00F3l le\u00E1ll." : "Besz\u00E9ljen most. Ha befejezte, koppintson \u00FAjra a mikrofonra.", "is-on");
            }
            catch (e) {
                setStatus("A besz\u00E9dfelismer\u00E9s nem indult el. \u00CDrja be a sz\u00F6veget.", "is-warn");
            }
        }
        listen(mic, "click", function () {
            if (!SR) {
                open(true, true);
                setStatus(IDLE, "is-warn");
                return;
            }
            if (panel.hidden)
                open(true, false);
            if (listening) {
                try {
                    rec.stop();
                }
                catch (e) { }
            }
            else
                startRec();
        });
        listen(typeLink, "click", function () { open(true, true); });
        listen(close, "click", function () { open(false); mic.focus(); });
        listen(text, "input", function () { clearTimeout(timer); timer = trackTimeout(update, 200); });
        listen(box, "keydown", function (e) { if (e.key === "Escape" && !panel.hidden) {
            open(false);
            mic.focus();
        } });
        if (aiBtn)
            listen(aiBtn, "click", function () {
                var t = text.value.trim();
                if (t.length < 3) {
                    text.focus();
                    return;
                }
                aiConsent().then(function (ok) {
                    if (!ok)
                        return;
                    aiBtn.disabled = true;
                    var old = aiBtn.textContent;
                    aiBtn.textContent = "\u00C9rtelmez\u00E9s\u2026";
                    aiExtract(t).then(function (j) { source = "ai"; render({ data: j.data || {}, questions: j.questions || [], notes: j.notes ? [j.notes] : [], transcript: t }, "ai"); })
                        .catch(function (e) { setStatus("Az MI-pontos\u00EDt\u00E1s nem siker\u00FClt (" + (e && e.message ? e.message : "hiba") + "). A helyi \u00E9rtelmez\u00E9s tov\u00E1bbra is haszn\u00E1lhat\u00F3.", "is-warn"); })
                        .then(function () { aiBtn.disabled = false; aiBtn.textContent = old; });
                });
            });
        listen(apply, "click", function () {
            if (!pending)
                return;
            if (rec && listening) {
                try {
                    rec.stop();
                }
                catch (e) { }
            }
            var n = S.count(pending);
            onApply(pending, source);
            text.value = "";
            grow();
            result.innerHTML = "";
            apply.disabled = true;
            pending = null;
            setStatus("Felvettem " + n + " t\u00E9telt. Lent s\u00E1rg\u00E1n jel\u00F6lve tal\u00E1lja \u0151ket: ellen\u0151rizze, majd jel\u00F6lje \u201ERendben\u201D. Folytathatja a dikt\u00E1l\u00E1st.", "is-ok");
        });
        return box;
    };
})();

(function () {
    "use strict";
    var E = window.FCVA.engine;
    var CFG = window.FCVA_CONFIG || {};
    var DRAFT_KEY = "fcva-draft-v1";
    function el(tag, attrs, kids) {
        var n = document.createElement(tag);
        if (attrs)
            Object.keys(attrs).forEach(function (k) {
                var v = attrs[k];
                if (v === null || v === undefined || v === false)
                    return;
                if (k === "class")
                    n.className = v;
                else if (k === "text")
                    n.textContent = v;
                else if (k === "html")
                    n.innerHTML = v;
                else if (k.slice(0, 2) === "on")
                    listen(n, k.slice(2), v);
                else if (v === true)
                    n.setAttribute(k, "");
                else
                    n.setAttribute(k, v);
            });
        (kids || []).forEach(function (c) { if (c)
            n.appendChild(typeof c === "string" ? document.createTextNode(c) : c); });
        return n;
    }
    function uid() { return "i" + Math.random().toString(36).slice(2, 9); }
    function fmtNum(n) { n = Math.round(E.num(n)); return n ? String(n).replace(/\B(?=(\d{3})+(?!\d))/g, "\u00A0") : ""; }
    function parseMoney(v) {
        if (typeof v === "number")
            return v;
        var s = String(v || "").toLowerCase().replace(/ft|forint/g, "").replace(/ /g, " ").trim();
        if (!s)
            return "";
        var mult = 1;
        if (/(mrd|milliárd|milliard)\s*$/.test(s)) {
            mult = 1e9;
            s = s.replace(/(mrd|milliárd|milliard)\s*$/, "");
        }
        else if (/(m|millió|millio)\s*$/.test(s)) {
            mult = 1e6;
            s = s.replace(/(m|millió|millio)\s*$/, "");
        }
        else if (/(e|ezer|k)\s*$/.test(s)) {
            mult = 1e3;
            s = s.replace(/(e|ezer|k)\s*$/, "");
        }
        s = s.replace(/\s/g, "");
        if (mult > 1)
            s = s.replace(",", ".");
        else
            s = s.replace(/[.,](?=\d{3}\b)/g, "").replace(",", ".");
        var n = Number(s);
        return isFinite(n) ? Math.round(n * mult) : "";
    }
    var ICON_MIC = "<svg viewBox=\"0 0 24 24\" width=\"16\" height=\"16\" aria-hidden=\"true\"><path fill=\"currentColor\" d=\"M12 14a3 3 0 0 0 3-3V5a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3Zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.92V21h2v-3.08A7 7 0 0 0 19 11h-2Z\"/></svg>";
    var ICON_TXT = "<svg viewBox=\"0 0 24 24\" width=\"16\" height=\"16\" aria-hidden=\"true\"><path fill=\"currentColor\" d=\"M4 5h16v2H4zm0 6h16v2H4zm0 6h10v2H4z\"/></svg>";
    function emptyState() {
        return { subject: { name: "", residency: "belfoldi", married: false, hasMinorChild: false },
            items: { realEstate: [], companies: [], financial: [], movables: [], other: [] },
            debts: [], reductions: { valuationFeePaid: "", methodFee: false } };
    }
    var DEFAULT_LEGAL = "A kalkul\u00E1tor t\u00E1j\u00E9koztat\u00F3 jelleg\u0171 becsl\u00E9s a megadott adatok \u00E9s a 2026. \u00E9vi LXXV. t\u00F6rv\u00E9ny alapj\u00E1n. Nem helyettes\u00EDti az \u00E9rt\u00E9kbecsl\u00E9st, az ad\u00F3tan\u00E1csad\u00E1st vagy a bevall\u00E1s szakszer\u0171 elk\u00E9sz\u00EDt\u00E9s\u00E9t. A k\u00FClf\u00F6ldi illet\u0151s\u00E9g\u0171 \u00E9s vagyonkezel\u00E9si ad\u00F3alanyokat nem kezeli.";
    var DEFAULT_PRIVACY = "A sz\u00E1m\u00EDt\u00E1s, a sz\u00F6veg \u00E9rtelmez\u00E9se \u00E9s a PDF az eszk\u00F6z\u00F6d\u00F6n k\u00E9sz\u00FCl. A be\u00EDrt adatokat nem k\u00FCldj\u00FCk szerverre. A piszkozat csak a megnyitott oldalon marad meg; k\u00E9s\u0151bbi folytat\u00E1shoz mentsd a PDF-et. Dikt\u00E1l\u00E1sn\u00E1l a b\u00F6ng\u00E9sz\u0151 besz\u00E9dfelismer\u0151j\u00E9nek adatkezel\u00E9si felt\u00E9telei \u00E9rv\u00E9nyesek.";
    var AI_PRIVACY = "Az opcion\u00E1lis \u201EPontos\u00EDt\u00E1s mesters\u00E9ges intelligenci\u00E1val\u201D funkci\u00F3 haszn\u00E1latakor a be\u00EDrt sz\u00F6veg a XLNT BI szerver\u00E9n kereszt\u00FCl a be\u00E1ll\u00EDtott mesters\u00E9ges intelligencia szolg\u00E1ltat\u00F3hoz ker\u00FCl \u00E9rtelmez\u00E9sre; a sz\u00F6veget nem t\u00E1roljuk \u00E9s nem napl\u00F3zzuk.";
    function legalTexts() {
        var L = CFG.legal || {};
        var priv = (L.privacyText || DEFAULT_PRIVACY) + (CFG.ai && CFG.ai.enabled ? "\n" + AI_PRIVACY : "");
        return { legalText: L.legalText || DEFAULT_LEGAL, privacyText: priv, privacyUrl: L.privacyUrl || "" };
    }
    var state = emptyState();
    var lastVoice = {};
    var OPT = {
        reKind: [["lakas", "Lak\u00E1s, lak\u00F3h\u00E1z"], ["udulo", "\u00DCd\u00FCl\u0151, nyaral\u00F3"], ["telek", "Telek, \u00E9p\u00EDt\u00E9si telek"], ["termofold", "Term\u0151f\u00F6ld"], ["garazs_uzlet", "Gar\u00E1zs, \u00FCzlet, iroda"], ["ipari", "Ipari, kereskedelmi ingatlan"], ["kulfoldi", "K\u00FClf\u00F6ldi ingatlan"], ["egyeb", "Egy\u00E9b ingatlan"]],
        reMethod: [["nav_modell", "NAV t\u00F6meges \u00E9rt\u00E9kel\u00E9si modell"], ["ugyleti", "\u00DCgyleti \u00E9rt\u00E9k (12 h\u00F3napon bel\u00FCli szerz\u00E9s)"], ["indexalt", "Index\u00E1lt \u00FCgyleti \u00E9rt\u00E9k"], ["ksh", "KSH-\u00E1tlag\u00E1r (term\u0151f\u00F6ld)"], ["hirdetes", "Hirdet\u00E9si \u00E1rak alapj\u00E1n"], ["szakertoi", "F\u00FCggetlen szak\u00E9rt\u0151i \u00E9rt\u00E9k"], ["kulfoldi", "K\u00FClf\u00F6ldi ingatlan \u00E9rt\u00E9ke"], ["egyeb", "Egy\u00E9b / nem tudom"]],
        coMethod: [["altalanos", "\u00C1ltal\u00E1nos k\u00E9plet: (saj\u00E1t t\u0151ke + 2 \u00D7 hozam\u00E9rt\u00E9k) \u00F7 3"], ["holding", "Holding (\u00F6sszevont besz\u00E1mol\u00F3 n\u00E9lk\u00FCl)"], ["fiatal", "Jogel\u0151d n\u00E9lk\u00FCli, legfeljebb 3 \u00E9ves t\u00E1rsas\u00E1g"], ["ertekeles", "F\u00FCggetlen c\u00E9g\u00E9rt\u00E9kel\u00E9s / \u00FCgyleti \u00E1r"]],
        finKind: [["bank", "Banksz\u00E1mla, bet\u00E9t"], ["keszpenz", "K\u00E9szp\u00E9nz"], ["allampapir", "\u00C1llampap\u00EDr, k\u00F6tv\u00E9ny"], ["ertekpapir", "R\u00E9szv\u00E9ny, egy\u00E9b \u00E9rt\u00E9kpap\u00EDr"], ["befalap", "Befektet\u00E9si jegy"], ["tbsz", "Tart\u00F3s befektet\u00E9si sz\u00E1mla"], ["kripto", "Kriptoeszk\u00F6z"], ["nemesfem", "Befektet\u00E9si nemesf\u00E9m, dr\u00E1gak\u0151"], ["kovetel", "K\u00F6vetel\u00E9s, k\u00F6lcs\u00F6n, tagi k\u00F6lcs\u00F6n"], ["biztositas", "Biztos\u00EDt\u00E1s (visszav\u00E1s\u00E1rl\u00E1si \u00E9rt\u00E9k)"], ["egyeb", "Egy\u00E9b p\u00E9nz\u00FCgyi vagyon"]],
        movKind: [["jarmu", "J\u00E1rm\u0171 (aut\u00F3, haj\u00F3, rep\u00FCl\u0151)"], ["mutargy", "M\u0171t\u00E1rgy"], ["ekszer", "\u00C9kszer"], ["gyujtemeny", "Gy\u0171jtem\u00E9ny"], ["vallalkozasi", "V\u00E1llalkoz\u00E1si / befektet\u00E9si ing\u00F3s\u00E1g"], ["egyeb", "Egy\u00E9b ing\u00F3s\u00E1g"]],
        othKind: [["ev", "Egy\u00E9ni v\u00E1llalkoz\u00F3i nett\u00F3 vagyon (16. \u00A7)"], ["jog", "Haszon\u00E9lvezet, haszn\u00E1lati jog"], ["opcio", "Opci\u00F3s \u00E9s hasonl\u00F3 jog"], ["szovetkezet", "Tags\u00E1gi jog (sz\u00F6vetkezet, iroda stb.)"], ["egyeb", "Egy\u00E9b vagyon"]],
        debtKind: [["b", "Hitel- vagy k\u00F6lcs\u00F6nszerz\u0151d\u00E9s"], ["a", "Jogszab\u00E1lyon, \u00EDt\u00E9leten, hat\u00E1rozaton alapul\u00F3"], ["c", "R\u00E9szletv\u00E9tel fennmarad\u00F3 v\u00E9tel\u00E1ra"]],
        owner: [["sajat", "Saj\u00E1t vagyon"], ["kozos", "H\u00E1zast\u00E1rsi k\u00F6z\u00F6s vagyon"], ["gyermek", "Kiskor\u00FA gyermekem vagyona"]],
        reg: [["en", "Az \u00E9n nevemen"], ["hazastars", "A h\u00E1zast\u00E1rsam nev\u00E9n"], ["nincs", "Egyik\u00FCnk nev\u00E9n sem / mindkett\u0151nk\u00E9n"]],
        kozos: [["fele", "Fele-fele (alap\u00E9rtelmezett)"], ["teljes", "Teljes \u00E9rt\u00E9k n\u00E1lam"], ["nulla", "Teljes \u00E9rt\u00E9k a h\u00E1zast\u00E1rsamn\u00E1l"], ["szerzodes", "Vagyonjogi szerz\u0151d\u00E9s szerinti ar\u00E1ny"]],
        custody: [["kozos", "K\u00F6z\u00F6s sz\u00FCl\u0151i fel\u00FCgyelet (50%)"], ["egyedul", "Egyed\u00FCli sz\u00FCl\u0151i fel\u00FCgyelet (100%)"]]
    };
    var BASE = {
        realEstate: { lakas: "Lak\u00E1s", udulo: "Nyaral\u00F3", telek: "Telek", termofold: "Term\u0151f\u00F6ld", garazs_uzlet: "Gar\u00E1zs, \u00FCzlet", ipari: "Ipari ingatlan", kulfoldi: "K\u00FClf\u00F6ldi ingatlan", egyeb: "Ingatlan", _: "Ingatlan" },
        companies: { _: "T\u00E1rsas\u00E1g" },
        financial: { bank: "Banksz\u00E1mla", keszpenz: "K\u00E9szp\u00E9nz", allampapir: "\u00C1llampap\u00EDr", ertekpapir: "\u00C9rt\u00E9kpap\u00EDr", befalap: "Befektet\u00E9si jegy", tbsz: "TBSZ-sz\u00E1mla", kripto: "Kriptoeszk\u00F6z", nemesfem: "Nemesf\u00E9m", kovetel: "K\u00F6vetel\u00E9s", biztositas: "Biztos\u00EDt\u00E1s", egyeb: "P\u00E9nz\u00FCgyi vagyon", _: "P\u00E9nz\u00FCgyi vagyon" },
        movables: { jarmu: "J\u00E1rm\u0171", mutargy: "M\u0171t\u00E1rgy", ekszer: "\u00C9kszer", gyujtemeny: "Gy\u0171jtem\u00E9ny", vallalkozasi: "Ing\u00F3s\u00E1g", egyeb: "Ing\u00F3s\u00E1g", _: "Ing\u00F3s\u00E1g" },
        other: { ev: "Egy\u00E9ni v\u00E1llalkoz\u00E1s", jog: "Vagyoni \u00E9rt\u00E9k\u0171 jog", opcio: "Opci\u00F3s jog", szovetkezet: "Tags\u00E1gi jog", egyeb: "Egy\u00E9b vagyon", _: "Egy\u00E9b vagyon" },
        debts: { b: "Hitel", a: "Tartoz\u00E1s", c: "R\u00E9szletv\u00E9tel", _: "Tartoz\u00E1s" }
    };
    var EXAMPLE = {
        realEstate: { lakas: "Budapest, F\u0151 utca 12.", udulo: "Balatonf\u00FCred", telek: "Szentendre, \u00E9p\u00EDt\u00E9si telek", termofold: "Pest megyei sz\u00E1nt\u00F3", garazs_uzlet: "Belv\u00E1rosi iroda", ipari: "Debreceni rakt\u00E1r", kulfoldi: "Isztriai apartman", egyeb: "Tanya" },
        companies: { _: "Minta Kft." },
        financial: { bank: "OTP", keszpenz: "Otthoni sz\u00E9f", allampapir: "M\u00C1P Plusz", ertekpapir: "Richter-r\u00E9szv\u00E9ny", befalap: "OTP alap", tbsz: "Erste TBSZ", kripto: "Bitcoin", nemesfem: "Aranyr\u00FAd", kovetel: "K\u00F6lcs\u00F6n a Minta Kft.-nek", biztositas: "Allianz \u00E9letbiztos\u00EDt\u00E1s", egyeb: "Egy\u00E9b" },
        movables: { jarmu: "BMW X5", mutargy: "Vaszary-festm\u00E9ny", ekszer: "Rolex \u00F3ra", gyujtemeny: "B\u00E9lyeggy\u0171jtem\u00E9ny", vallalkozasi: "Munkag\u00E9p", egyeb: "B\u00FAtor" },
        other: { ev: "Egy\u00E9ni v\u00E1llalkoz\u00E1s", jog: "Haszon\u00E9lvezet a sz\u00FCl\u0151i h\u00E1zon", opcio: "R\u00E9szv\u00E9nyopci\u00F3", szovetkezet: "Sz\u00F6vetkezeti \u00FCzletr\u00E9sz", egyeb: "Egy\u00E9b" },
        debts: { b: "OTP lak\u00E1shitel", a: "Ad\u00F3tartoz\u00E1s", c: "Aut\u00F3 r\u00E9szletre" }
    };
    function suggestLabel(key, it, list) {
        var b = BASE[key] || {}, base = b[it.kind] || b._ || "T\u00E9tel", n = 1;
        while ((list || []).some(function (x) { return x !== it && x.label === base + " " + n; }))
            n++;
        return base + " " + n;
    }
    function exampleFor(key, it) { var e = EXAMPLE[key] || {}; return e[it.kind] || e._ || ""; }
    var DATA_KEYS = ["value", "amount", "equity", "marketValue", "directValue", "hiddenReserve", "dividendAfter", "localTaxPaid", "vehicleTaxPaid"];
    function isPristine(it) {
        if (!it || it.autoLabel !== true)
            return false;
        if (DATA_KEYS.some(function (k) { return it[k] !== "" && it[k] !== undefined && it[k] !== null && E.num(it[k]) !== 0; }))
            return false;
        if ((it.years || []).some(function (y) { return y && y.profit !== "" && y.profit !== undefined && y.profit !== null; }))
            return false;
        return true;
    }
    function cleanState(src) {
        var s = JSON.parse(JSON.stringify(src));
        Object.keys(s.items || {}).forEach(function (k) { s.items[k] = (s.items[k] || []).filter(function (x) { return !isPristine(x); }); });
        s.debts = (s.debts || []).filter(function (x) { return !isPristine(x); });
        return s;
    }
    function F(key, label, type, o) { return Object.assign({ key: key, label: label, type: type }, o || {}); }
    var OWN = [
        F("share", "Tulajdoni h\u00E1nyad", "pct", { def: 100, hint: "Az \u00D6nt (h\u00E1zasp\u00E1rt) illet\u0151 h\u00E1nyad a vagyonelemb\u0151l." }),
        F("ownerType", "Tulajdon jellege", "select", { opts: function (it) { return OPT.owner.filter(function (o) { return o[0] === "sajat" || (o[0] === "kozos" && state.subject.married) || (o[0] === "gyermek" && state.subject.hasMinorChild) || (it && o[0] === it.ownerType); }); }, def: "sajat", hideIf: function (it) { return !state.subject.married && !state.subject.hasMinorChild && (!it || !it.ownerType || it.ownerType === "sajat"); } }),
        F("registeredTo", "Kinek a nev\u00E9n van nyilv\u00E1ntartva?", "select", { opts: OPT.reg, def: "en", showIf: function (it) { return it.ownerType === "kozos"; } }),
        F("kozosMode", "Hozz\u00E1rendel\u00E9s", "select", { opts: OPT.kozos, def: "fele", showIf: function (it) { return it.ownerType === "kozos"; }, hint: "A \u201Eteljes \u00E9rt\u00E9k\u201D v\u00E1laszt\u00E1shoz mindk\u00E9t h\u00E1zast\u00E1rs egyez\u0151 nyilatkozata kell [10. \u00A7 (2)\u2013(3)]." }),
        F("kozosPct", "Az \u00D6nt illet\u0151 ar\u00E1ny", "pct", { def: 50, showIf: function (it) { return it.ownerType === "kozos" && it.kozosMode === "szerzodes"; } }),
        F("custody", "Sz\u00FCl\u0151i fel\u00FCgyelet", "select", { opts: OPT.custody, def: "kozos", showIf: function (it) { return it.ownerType === "gyermek"; }, hint: "Az \u00F6r\u00F6k\u00F6lt vagy saj\u00E1t keresm\u00E9nyb\u0151l szerzett vagyon a gyermekn\u00E9l ad\u00F3zik, azt ne itt adja meg." })
    ];
    var SECTIONS = [
        { key: "subject", title: "Ad\u00F3alany", help: "Kire k\u00E9sz\u00FCl a sz\u00E1m\u00EDt\u00E1s. A n\u00E9v csak a PDF-en jelenik meg.", voice: true },
        { key: "realEstate", title: "Ingatlanok", item: "ingatlan", help: "Minden ingatlan besz\u00E1m\u00EDt, a saj\u00E1t lak\u00E1s is. Adja meg a t\u00F6rv\u00E9ny szerinti \u00E9rt\u00E9kel\u00E9si sorrend alapj\u00E1n kapott \u00E9rt\u00E9ket.", voice: true,
            fields: [F("kind", "T\u00EDpus", "select", { opts: OPT.reKind, def: "lakas" }), F("label", "Megnevez\u00E9s", "text"), F("value", "Az ingatlan teljes \u00E9rt\u00E9ke", "money"), F("valueMethod", "\u00C9rt\u00E9kel\u00E9si m\u00F3d", "select", { opts: OPT.reMethod, def: "nav_modell" })].concat(OWN, [F("localTaxPaid", "Erre 2026-ban \u00D6n \u00E1ltal megfizetett helyi ad\u00F3", "money", { hint: "Az \u00D6n \u00E1ltal megfizetett \u00E9p\u00EDtm\u00E9ny-, telek- vagy kommun\u00E1lis ad\u00F3, ha nem j\u00E1r vissza. K\u00F6z\u00F6s tulajdonn\u00E1l csak az \u00D6n \u00E1ltal fizetett r\u00E9sz [12. \u00A7 (2) ba)]." })]) },
        { key: "companies", title: "T\u00E1rsas\u00E1gi r\u00E9szesed\u00E9sek", item: "r\u00E9szesed\u00E9s", help: "Kft., Bt., Kkt., Zrt., Nyrt. Nem t\u0151zsdei c\u00E9gn\u00E9l a legutols\u00F3 lez\u00E1rt besz\u00E1mol\u00F3 adataival sz\u00E1molunk.", voice: true,
            fields: [
                F("label", "C\u00E9gn\u00E9v", "text"),
                F("listed", "T\u0151zsd\u00E9n jegyzett r\u00E9szv\u00E9ny", "check"),
                F("marketValue", "A r\u00E9szesed\u00E9s piaci \u00E9rt\u00E9ke", "money", { showIf: function (it) { return it.listed; } }),
                F("method", "\u00C9rt\u00E9kel\u00E9si m\u00F3d", "select", { opts: OPT.coMethod, def: "altalanos", showIf: function (it) { return !it.listed; } }),
                F("directValue", "A r\u00E9szesed\u00E9s \u00E9rt\u00E9ke (c\u00E9g\u00E9rt\u00E9kel\u00E9s / \u00FCgyleti \u00E1r)", "money", { showIf: function (it) { return !it.listed && it.method === "ertekeles"; } }),
                F("sharePct", "Saj\u00E1t k\u00F6zvetlen \u00E9s k\u00F6zvetett r\u00E9szesed\u00E9s", "pct", { def: 100, showIf: function (it) { return !it.listed && it.method !== "ertekeles"; } }),
                F("relativesPct", "K\u00F6zeli hozz\u00E1tartoz\u00F3k tov\u00E1bbi r\u00E9szesed\u00E9se", "pct", { def: 0, showIf: function (it) { return !it.listed && it.method !== "ertekeles"; }, hint: "Csak a kisebbs\u00E9gi cs\u00F6kkent\u00E9s vizsg\u00E1lat\u00E1hoz [1. mell\u00E9klet 5. d)]." }),
                F("equity", "Saj\u00E1t t\u0151ke (utols\u00F3 lez\u00E1rt besz\u00E1mol\u00F3)", "money", { structural: true, showIf: function (it) { return !it.listed && it.method !== "ertekeles"; } }),
                F("simplified100", "A 100 milli\u00F3 forintos egyszer\u0171s\u00EDt\u00E9st v\u00E1lasztom: saj\u00E1t t\u0151ke \u00D7 h\u00E1nyad [15. \u00A7 (9)]", "check", { showIf: function (it) { return !it.listed && it.method !== "ertekeles" && E.num(it.equity) <= 100e6 && it.equity !== ""; } }),
                F("years", "Ad\u00F3zott eredm\u00E9ny az utols\u00F3 1\u20133 lez\u00E1rt \u00E9vben", "years", { showIf: function (it) { return !it.listed && (it.method === "altalanos" || it.method === "fiatal") && !(it.simplified100 && E.num(it.equity) <= 100e6); } }),
                F("youngZeroYield", "Nulla hozam\u00E9rt\u00E9ket v\u00E1lasztok (fiatal t\u00E1rsas\u00E1g) [1. mell\u00E9klet 3.]", "check", { showIf: function (it) { return !it.listed && it.method === "fiatal"; } }),
                F("hiddenReserve", "Rejtett tartal\u00E9k (halasztott ad\u00F3val cs\u00F6kkentve)", "money", { structural: true, showIf: function (it) { return !it.listed && it.method !== "ertekeles" && !it.simplified100; }, hint: "500 milli\u00F3 forint feletti saj\u00E1t t\u0151k\u00E9n\u00E9l k\u00F6telez\u0151 [1. mell\u00E9klet 4.]." }),
                F("includeHiddenReserve", "A rejtett tartal\u00E9kot 500 milli\u00F3 forint alatt is figyelembe veszem", "check", { showIf: function (it) { return !it.listed && it.method !== "ertekeles" && !it.simplified100 && E.num(it.equity) <= 500e6 && E.num(it.hiddenReserve) > 0; } }),
                F("dividendAfter", "A besz\u00E1mol\u00F3 fordul\u00F3napja ut\u00E1n j\u00F3v\u00E1hagyott osztal\u00E9k", "money", { showIf: function (it) { return !it.listed && it.method !== "ertekeles" && !it.simplified100; }, hint: "Cs\u00F6kkenti a saj\u00E1t t\u0151k\u00E9t, ha a besz\u00E1mol\u00F3 m\u00E9g tartalmazza [1. mell\u00E9klet 4. e)]." })
            ].concat(OWN.slice(1)) },
        { key: "financial", title: "P\u00E9nz\u00FCgyi vagyon", item: "t\u00E9tel", help: "A fordul\u00F3napi egyenleg, illetve a t\u00F6rv\u00E9ny szerinti \u00E1rfolyam\u00E9rt\u00E9k.", voice: true,
            fields: [F("kind", "Fajta", "select", { opts: OPT.finKind, def: "bank" }), F("label", "Megnevez\u00E9s", "text"), F("value", "\u00C9rt\u00E9k", "money")].concat(OWN) },
        { key: "movables", title: "Ing\u00F3s\u00E1gok", item: "ing\u00F3s\u00E1g", help: "Szem\u00E9lyes haszn\u00E1lat\u00FA j\u00E1rm\u0171 10 milli\u00F3 forint felett, m\u0171t\u00E1rgy, \u00E9kszer, gy\u0171jtem\u00E9ny 3 milli\u00F3 forint felett sz\u00E1m\u00EDt bele \u2013 akkor teljes \u00E9rt\u00E9ken.", voice: true,
            fields: [F("kind", "Fajta", "select", { opts: OPT.movKind, def: "jarmu" }), F("label", "Megnevez\u00E9s", "text"), F("value", "\u00C9rt\u00E9k", "money", { structural: true }), F("personalUse", "Szem\u00E9lyes haszn\u00E1lat\u00FA (nem v\u00E1llalkoz\u00E1si, nem befektet\u00E9si)", "check", { def: true }), F("vehicleTaxPaid", "2026-ban \u00D6n \u00E1ltal megfizetett g\u00E9pj\u00E1rm\u0171ad\u00F3", "money", { showIf: function (it) { return it.kind === "jarmu"; } })].concat(OWN) },
        { key: "other", title: "Egy\u00E9b vagyon", item: "t\u00E9tel", help: "Egy\u00E9ni v\u00E1llalkoz\u00F3i vagyon, haszon\u00E9lvezet, opci\u00F3s jog, egy\u00E9b tags\u00E1gi jog.", voice: true,
            fields: [F("kind", "Fajta", "select", { opts: OPT.othKind, def: "egyeb" }), F("label", "Megnevez\u00E9s", "text"), F("value", "\u00C9rt\u00E9k", "money")].concat(OWN) },
        { key: "debts", title: "Tartoz\u00E1sok", item: "tartoz\u00E1s", help: "Csak a fordul\u00F3napon fenn\u00E1ll\u00F3, okirattal igazolt tartoz\u00E1s vonhat\u00F3 le. A c\u00E9g tartoz\u00E1sa nem az \u00D6n\u00E9.", voice: true,
            fields: [F("kind", "Jogc\u00EDm", "select", { opts: OPT.debtKind, def: "b" }), F("label", "Megnevez\u00E9s", "text"), F("amount", "Fenn\u00E1ll\u00F3 \u00F6sszeg (fordul\u00F3nap)", "money")].concat(OWN) },
        { key: "reductions", title: "Ad\u00F3cs\u00F6kkent\u00E9sek", help: "A helyi ad\u00F3t \u00E9s a g\u00E9pj\u00E1rm\u0171ad\u00F3t az adott ingatlann\u00E1l, illetve j\u00E1rm\u0171n\u00E9l adja meg.", voice: false }
    ];
    function listFor(key) { return key === "debts" ? state.debts : state.items[key]; }
    function newItem(sec) {
        var it = { id: uid(), verified: true };
        sec.fields.forEach(function (f) {
            if (f.type === "years")
                it.years = [{ profit: "", days: 365 }, { profit: "", days: 365 }, { profit: "", days: 365 }];
            else
                it[f.key] = f.def !== undefined ? f.def : (f.type === "check" ? false : "");
        });
        it.autoLabel = true;
        it.label = suggestLabel(sec.key, it, listFor(sec.key));
        return it;
    }
    var autoAdded = {};
    function ensureItem(sec) {
        var list = listFor(sec.key);
        if (sec.fields && !list.length) {
            list.push(newItem(sec));
            return true;
        }
        return false;
    }
    var root, summaryEl, sectionsEl, mbarAmt;
    function result() { return E.calculate(cleanState(state)); }
    function recalc() {
        var r = result();
        renderSummary(r);
        saveDraft();
        return r;
    }
    function renderAll() {
        var open = null;
        if (sectionsEl.children.length) {
            open = {};
            sectionsEl.querySelectorAll(".fcva-sec").forEach(function (n) { open[n.getAttribute("data-sec")] = n.classList.contains("is-open"); });
        }
        sectionsEl.innerHTML = "";
        SECTIONS.forEach(function (sec, i) {
            var willOpen = open && sec.key in open ? open[sec.key] : i < 2;
            if (willOpen && !autoAdded[sec.key] && ensureItem(sec))
                autoAdded[sec.key] = true;
            var n = renderSection(sec, i);
            if (open && sec.key in open) {
                n.classList.toggle("is-open", open[sec.key]);
                n.querySelector(".fcva-sec__head").setAttribute("aria-expanded", open[sec.key] ? "true" : "false");
            }
            sectionsEl.appendChild(n);
        });
        recalc();
    }
    function rerenderSection(key) {
        trackTimeout(function () {
            var a = document.activeElement, itemId = null, fkey = null, yi = null;
            if (a && sectionsEl.contains(a)) {
                var itn = a.closest(".fcva-item");
                itemId = itn ? itn.getAttribute("data-id") : null;
                fkey = a.getAttribute("data-f");
                yi = a.getAttribute("data-y");
            }
            doRerender(key);
            if (itemId && fkey) {
                var sel = ".fcva-item[data-id=\"" + itemId + "\"] [data-f=\"" + fkey + "\"]" + (yi !== null ? "[data-y=\"" + yi + "\"]" : "");
                var n = sectionsEl.querySelector(sel);
                if (n)
                    n.focus();
            }
        }, 0);
    }
    function doRerender(key) {
        var idx = SECTIONS.findIndex(function (s) { return s.key === key; });
        var old = sectionsEl.querySelector("[data-sec=\"" + key + "\"]");
        var open = old && old.classList.contains("is-open");
        var neu = renderSection(SECTIONS[idx], idx);
        if (open)
            neu.classList.add("is-open");
        if (old)
            sectionsEl.replaceChild(neu, old);
        recalc();
    }
    function sectionTotal(key, r) {
        if (key === "subject" || key === "reductions")
            return "";
        if (key === "debts")
            return r.totals.debts ? E.fmtFt(r.totals.debts) : "";
        return r.byCategory[key] ? E.fmtFt(r.byCategory[key]) : "";
    }
    function renderSection(sec, i) {
        var wrap = el("div", { class: "fcva-sec" + (i < 2 ? " is-open" : ""), "data-sec": sec.key });
        var r = result();
        var cnt = sec.fields ? listFor(sec.key).filter(function (x) { return !isPristine(x); }).length : null;
        var head = el("button", { type: "button", class: "fcva-sec__head", "aria-expanded": i < 2 ? "true" : "false", onclick: function () {
                wrap.classList.toggle("is-open");
                head.setAttribute("aria-expanded", wrap.classList.contains("is-open") ? "true" : "false");
                if (wrap.classList.contains("is-open") && ensureItem(sec)) {
                    autoAdded[sec.key] = true;
                    doRerender(sec.key);
                    var first = sectionsEl.querySelector("[data-sec=\"" + sec.key + "\"] .fcva-item [data-f=\"value\"], [data-sec=\"" + sec.key + "\"] .fcva-item [data-f=\"equity\"], [data-sec=\"" + sec.key + "\"] .fcva-item [data-f=\"amount\"]");
                    if (first)
                        first.focus();
                }
            } }, [
            el("span", { class: "fcva-sec__num", text: String(i + 1) }),
            el("span", { class: "fcva-sec__title", text: sec.title }),
            el("span", { class: "fcva-sec__meta", text: (cnt ? cnt + " t\u00E9tel" : "") + (sectionTotal(sec.key, r) ? " \u00B7 " + sectionTotal(sec.key, r) : "") }),
            el("span", { class: "fcva-sec__chev", "aria-hidden": "true" })
        ]);
        wrap.appendChild(head);
        var body = el("div", { class: "fcva-sec__body" });
        body.appendChild(el("p", { class: "fcva-help", text: sec.help }));
        if (lastVoice[sec.key])
            body.appendChild(voiceFeedback(sec.key));
        if (sec.key === "subject")
            body.appendChild(renderSubject());
        else if (sec.key === "reductions")
            body.appendChild(renderReductions());
        else {
            var list = listFor(sec.key);
            list.forEach(function (it, idx) { body.appendChild(renderItem(sec, it, idx)); });
            body.appendChild(el("button", { type: "button", class: "fcva-btn fcva-btn--ghost", text: "+ \u00DAj " + sec.item, onclick: function () {
                    list.push(newItem(sec));
                    doRerender(sec.key);
                    var items = sectionsEl.querySelectorAll("[data-sec=\"" + sec.key + "\"] .fcva-item");
                    var last = items[items.length - 1];
                    if (last) {
                        var inp = last.querySelector("input,select");
                        if (inp)
                            inp.focus();
                    }
                } }));
        }
        wrap.appendChild(body);
        return wrap;
    }
    function labelRow(sec, it, f, onName) {
        var inp = el("input", { type: "text", "data-f": "label", value: it.label || "", autocomplete: "off",
            onfocus: function () { if (it.autoLabel)
                trackTimeout(function () { inp.select(); }, 0); },
            oninput: function () { it.label = inp.value; it.autoLabel = false; onName(); recalc(); },
            onblur: function () { if (!inp.value.trim()) {
                it.autoLabel = true;
                it.label = suggestLabel(sec.key, it, listFor(sec.key));
                inp.value = it.label;
                onName();
                recalc();
            } } });
        var ex = exampleFor(sec.key, it);
        return el("label", { class: "fcva-field fcva-field--wide" }, [
            el("span", { class: "fcva-field__label", text: f.label }),
            el("span", { class: "fcva-name" }, [inp, ex ? el("span", { class: "fcva-name__alt", text: "vagy \u00EDrja be, p\u00E9ld\u00E1ul: " + ex }) : null])
        ]);
    }
    function fieldRow(label, control, hint, wide) {
        return el("label", { class: "fcva-field" + (wide ? " fcva-field--wide" : "") }, [el("span", { class: "fcva-field__label", text: label }), control, hint ? el("span", { class: "fcva-field__hint", text: hint }) : null]);
    }
    function control(f, obj, onChange) {
        var v = obj[f.key];
        if (f.type === "select") {
            var opts = typeof f.opts === "function" ? f.opts(obj) : f.opts;
            var s = el("select", { "data-f": f.key, onchange: function () { obj[f.key] = s.value; onChange(true); } }, opts.map(function (o) { return el("option", { value: o[0], selected: o[0] === v, text: o[1] }); }));
            return s;
        }
        if (f.type === "check") {
            var c = el("input", { type: "checkbox", "data-f": f.key, checked: !!v, onchange: function () { obj[f.key] = c.checked; onChange(true); } });
            return c;
        }
        if (f.type === "money") {
            var m = el("input", { type: "text", "data-f": f.key, inputmode: "decimal", autocomplete: "off", value: fmtNum(v), placeholder: "0", oninput: function () { var mv = parseMoney(m.value.replace(/^\s*[-−]/, "")); obj[f.key] = mv; onChange(false); }, onblur: function () { m.value = fmtNum(obj[f.key]); if (f.structural)
                    onChange(true); } });
            return el("span", { class: "fcva-unit" }, [m, el("span", { class: "fcva-unit__u", text: "Ft" })]);
        }
        if (f.type === "pct") {
            var p = el("input", { type: "text", "data-f": f.key, inputmode: "decimal", value: v === "" || v === undefined || v === null ? (f.def !== undefined ? String(f.def) : "") : String(v).replace(".", ","), oninput: function () { var n = Number(String(p.value).replace(/[%\s]/g, "").replace(",", ".")); obj[f.key] = isFinite(n) ? Math.max(0, Math.min(100, n)) : ""; onChange(false); }, onblur: function () { onChange(true); } });
            return el("span", { class: "fcva-unit fcva-unit--short" }, [p, el("span", { class: "fcva-unit__u", text: "%" })]);
        }
        var t = el("input", { type: "text", "data-f": f.key, value: v || "", placeholder: f.ph || "", oninput: function () { obj[f.key] = t.value; onChange(false); } });
        return t;
    }
    function renderItem(sec, it, idx) {
        var nameEl;
        var box = el("div", { class: "fcva-item" + (it.verified === false ? " is-unverified" : ""), "data-id": it.id });
        var title = el("div", { class: "fcva-item__head" }, [
            nameEl = el("span", { class: "fcva-item__name", text: it.label || (sec.item.charAt(0).toUpperCase() + sec.item.slice(1)) + " " + (idx + 1) }),
            it.verified === false ? el("button", { type: "button", class: "fcva-badge", title: "Hangb\u00F3l vagy sz\u00F6vegb\u0151l kit\u00F6ltve \u2013 ellen\u0151rizze, majd jel\u00F6lje rendben", text: "Ellen\u0151rizze \u00B7 Rendben", onclick: function () { it.verified = true; rerenderSection(sec.key); } }) : null,
            el("button", { type: "button", class: "fcva-link fcva-link--danger", text: "T\u00F6rl\u00E9s", onclick: function () { var l = listFor(sec.key); l.splice(l.indexOf(it), 1); rerenderSection(sec.key); } })
        ]);
        box.appendChild(title);
        var grid = el("div", { class: "fcva-grid" });
        function changed(structural) {
            if (it.verified === false && structural)
                it.verified = true;
            if (structural)
                rerenderSection(sec.key);
            else
                recalc();
        }
        sec.fields.forEach(function (f) {
            if (f.showIf && !f.showIf(it))
                return;
            if (f.hideIf && f.hideIf(it))
                return;
            if (f.type === "years") {
                grid.appendChild(renderYears(it, changed));
                return;
            }
            if (f.type === "check") {
                grid.appendChild(el("label", { class: "fcva-check fcva-field--wide" }, [control(f, it, changed), el("span", { text: f.label })]));
                return;
            }
            if (f.key === "label") {
                grid.appendChild(labelRow(sec, it, f, function () { if (nameEl)
                    nameEl.textContent = it.label || ""; }));
                return;
            }
            if (f.key === "kind") {
                grid.appendChild(fieldRow(f.label, control(f, it, function (st) { if (it.autoLabel)
                    it.label = suggestLabel(sec.key, it, listFor(sec.key)); changed(st); }), f.hint));
                return;
            }
            grid.appendChild(fieldRow(f.label, control(f, it, changed), f.hint));
        });
        box.appendChild(grid);
        if (it.ownerType === "kozos" && !state.subject.married)
            box.appendChild(el("p", { class: "fcva-warn", text: "H\u00E1zast\u00E1rsi k\u00F6z\u00F6s vagyonk\u00E9nt jel\u00F6lte, de a \u201EH\u00E1zas vagyok\u201D nincs bejel\u00F6lve. Jel\u00F6lje be, vagy \u00E1ll\u00EDtsa a tulajdon jelleg\u00E9t saj\u00E1t vagyonra." }));
        if (it.ownerType === "gyermek" && !state.subject.hasMinorChild)
            box.appendChild(el("p", { class: "fcva-warn", text: "Kiskor\u00FA gyermek vagyonak\u00E9nt jel\u00F6lte, de a kiskor\u00FA gyermekre vonatkoz\u00F3 jel\u00F6l\u00E9s nincs bekapcsolva. Jel\u00F6lje be, vagy \u00E1ll\u00EDtsa a tulajdon jelleg\u00E9t saj\u00E1t vagyonra." }));
        if (sec.key === "companies") {
            var v = E.valueCompany(it);
            box.appendChild(el("div", { class: "fcva-item__calc" }, [el("span", { text: "A r\u00E9szesed\u00E9s sz\u00E1m\u00EDtott \u00E9rt\u00E9ke: " }), el("strong", { text: E.fmtFt(v.value) })]));
            v.warnings.forEach(function (w) { box.appendChild(el("p", { class: "fcva-warn", text: w })); });
        }
        if (sec.key === "movables") {
            var inc = E.movableIncluded(it);
            box.appendChild(el("div", { class: "fcva-item__calc" + (inc.included ? "" : " is-muted"), text: inc.included ? "Besz\u00E1m\u00EDt: " + inc.reason : "Nem sz\u00E1m\u00EDt bele: " + inc.reason }));
        }
        return box;
    }
    function renderYears(it, changed) {
        var wrap = el("div", { class: "fcva-years fcva-field--wide" });
        wrap.appendChild(el("span", { class: "fcva-field__label", text: "Ad\u00F3zott eredm\u00E9ny az utols\u00F3 1\u20133 lez\u00E1rt \u00FCzleti \u00E9vben (a legr\u00E9gebbit\u0151l). Az \u00FCres sor kimarad; a 365 napt\u00F3l elt\u00E9r\u0151 \u00E9vet \u00E9ves\u00EDtj\u00FCk." }));
        (it.years || []).forEach(function (y, i) {
            var pr = el("input", { type: "text", "data-f": "profit", "data-y": String(i), inputmode: "decimal", autocomplete: "off", value: y.profit === "" ? "" : (E.num(y.profit) < 0 ? "-" : "") + fmtNum(Math.abs(E.num(y.profit))), placeholder: "pl. 45 M",
                oninput: function () { var neg = /^\s*[-−]/.test(pr.value); var v = parseMoney(pr.value.replace(/^\s*[-−]/, "")); y.profit = v === "" ? "" : (neg ? -v : v); recalc(); },
                onblur: function () { pr.value = y.profit === "" ? "" : (E.num(y.profit) < 0 ? "-" : "") + fmtNum(Math.abs(E.num(y.profit))); } });
            var dy = el("input", { type: "text", "data-f": "days", "data-y": String(i), inputmode: "numeric", value: String(y.days || 365),
                oninput: function () { var n = parseInt(dy.value, 10); y.days = n > 0 ? Math.min(n, 1000) : 365; recalc(); } });
            wrap.appendChild(el("div", { class: "fcva-years__row" }, [
                el("span", { class: "fcva-years__n", text: (i + 1) + ". \u00E9v" }),
                el("span", { class: "fcva-unit" }, [pr, el("span", { class: "fcva-unit__u", text: "Ft" })]),
                el("span", { class: "fcva-unit fcva-unit--short" }, [dy, el("span", { class: "fcva-unit__u", text: "nap" })])
            ]));
        });
        return wrap;
    }
    function renderSubject() {
        var s = state.subject, g = el("div", { class: "fcva-grid" });
        function ch(structural) { if (structural)
            renderAll();
        else
            recalc(); }
        g.appendChild(fieldRow("N\u00E9v (csak a PDF-en jelenik meg)", control(F("name", "", "text", { ph: "nem k\u00F6telez\u0151" }), s, ch), null, true));
        g.appendChild(fieldRow("Ad\u00F3\u00FCgyi illet\u0151s\u00E9g", control(F("residency", "", "select", { opts: [["belfoldi", "Belf\u00F6ldi illet\u0151s\u00E9g\u0171 mag\u00E1nszem\u00E9ly"], ["kulfoldi", "K\u00FClf\u00F6ldi illet\u0151s\u00E9g\u0171 mag\u00E1nszem\u00E9ly"]] }), s, ch)));
        g.appendChild(el("label", { class: "fcva-check fcva-field--wide" }, [control(F("married", "", "check"), s, ch), el("span", { text: "H\u00E1zas vagyok (van h\u00E1zast\u00E1rsi k\u00F6z\u00F6s vagyon)" })]));
        g.appendChild(el("label", { class: "fcva-check fcva-field--wide" }, [control(F("hasMinorChild", "", "check"), s, ch), el("span", { text: "Sz\u00FCl\u0151i fel\u00FCgyeletem alatt \u00E1ll\u00F3 kiskor\u00FA gyermekemnek aj\u00E1nd\u00E9kba kapott vagyona van [10. \u00A7 (5)]" })]));
        if (s.residency === "kulfoldi")
            g.appendChild(el("p", { class: "fcva-warn fcva-field--wide", text: "K\u00FClf\u00F6ldi illet\u0151s\u00E9gn\u00E9l csak a magyarorsz\u00E1gi vagyon ad\u00F3k\u00F6teles, \u00E9s egyezm\u00E9ny is m\u00F3dos\u00EDthatja. Ezt az esetet a kalkul\u00E1tor nem kezeli \u2013 k\u00E9rjen szak\u00E9rt\u0151i seg\u00EDts\u00E9get." }));
        return g;
    }
    function renderReductions() {
        var r = state.reductions, g = el("div", { class: "fcva-grid" });
        function ch() { recalc(); }
        g.appendChild(fieldRow("K\u00F6telez\u0151 \u00E9rt\u00E9kel\u00E9s sz\u00E1ml\u00E1val igazolt, megfizetett d\u00EDja (\u00E1f\u00E1val)", control(F("valuationFeePaid", "", "money"), r, ch), "Az 50%-a, legfeljebb 2 milli\u00F3 forint vonhat\u00F3 le [12. \u00A7 (2) a)]. A v\u00E1lasztott (nem k\u00F6telez\u0151) \u00E9rt\u00E9kel\u00E9s d\u00EDja nem.", true));
        g.appendChild(el("label", { class: "fcva-check fcva-field--wide" }, [control(F("methodFee", "", "check"), r, ch), el("span", { text: "\u00C9rt\u00E9kel\u00E9si m\u00F3dszer egyeztet\u00E9s\u00E9t k\u00E9rtem a NAV-t\u00F3l (100 000 Ft d\u00EDj) [33. \u00A7 (5)]" })]));
        return g;
    }
    function renderSummary(r) {
        var t = r.totals;
        if (mbarAmt)
            mbarAmt.textContent = E.fmtFt(t.payableRounded);
        summaryEl.innerHTML = "";
        var left = el("div", { class: "fcva-sum__main" }), right = el("div", { class: "fcva-sum__side" });
        left.appendChild(el("p", { class: "fcva-sum__label", text: "Fizetend\u0151 vagyonad\u00F3 (2026. t\u00E1rgy\u00E9v)" }));
        left.appendChild(el("p", { class: "fcva-sum__amount", text: E.fmtFt(t.payableRounded) }));
        left.appendChild(el("p", { class: "fcva-sum__sub", text: t.filingRequired ? "Bevall\u00E1s \u00E9s befizet\u00E9s: 2027. augusztus 31." : "Jelenleg nincs fizetend\u0151 ad\u00F3." }));
        if (t.net > 0 && t.net < 1e9) {
            var pctv = Math.min(100, t.net / 1e9 * 100);
            left.appendChild(el("div", { class: "fcva-meter", title: "Nett\u00F3 vagyon az 1 milli\u00E1rdos hat\u00E1rhoz k\u00E9pest" }, [el("span", { style: "width:" + pctv.toFixed(1) + "%" })]));
            left.appendChild(el("p", { class: "fcva-sum__sub", text: "Az 1 milli\u00E1rd Ft-os hat\u00E1rig m\u00E9g " + E.fmtFt(1e9 - t.net) + "." }));
        }
        if (t.unverified)
            left.appendChild(el("p", { class: "fcva-warn", text: t.unverified + " t\u00E9tel ellen\u0151rz\u00E9sre v\u00E1r. N\u00E9zze \u00E1t, majd jel\u00F6lje \u201ERendben\u201D." }));
        var btn = el("button", { type: "button", class: "fcva-btn fcva-btn--primary fcva-sum__pdf", text: "PDF let\u00F6lt\u00E9se", onclick: function () { downloadPdf(btn); } });
        left.appendChild(btn);
        var imp = el("input", { type: "file", accept: "application/pdf,.pdf,.json", class: "fcva-hidden", onchange: function () { importFile(imp.files[0]); imp.value = ""; } });
        left.appendChild(imp);
        left.appendChild(el("div", { class: "fcva-sum__tools" }, [
            el("button", { type: "button", class: "fcva-link", text: "Kor\u00E1bbi PDF bet\u00F6lt\u00E9se", onclick: function () { imp.click(); } }),
            el("button", { type: "button", class: "fcva-link fcva-link--danger", text: "\u00DAj sz\u00E1m\u00EDt\u00E1s", onclick: function () { if (confirm("Minden megadott adat t\u00F6rl\u0151dik. Folytatja?")) {
                    state = emptyState();
                    lastVoice = {};
                    autoAdded = {};
                    clearDraft();
                    sectionsEl.innerHTML = "";
                    renderAll();
                } } })
        ]));
        var dl = el("dl", { class: "fcva-sum__list" });
        [["Ad\u00F3k\u00F6teles vagyon", t.gross], ["Levonhat\u00F3 tartoz\u00E1sok", -t.debts], ["Nett\u00F3 vagyon", t.net, 1], ["Ad\u00F3alap (1 Mrd Ft felett)", t.base, 1], ["Sz\u00E1m\u00EDtott ad\u00F3", t.computed], ["Ad\u00F3cs\u00F6kkent\u00E9sek", -t.reductions], ["Fizetend\u0151 (ezer Ft-ra kerek\u00EDtve)", t.payableRounded, 1]].forEach(function (row) {
            dl.appendChild(el("dt", { class: row[2] ? "is-strong" : "", text: row[0] }));
            dl.appendChild(el("dd", { class: row[2] ? "is-strong" : "", text: E.fmtFt(row[1]) }));
        });
        right.appendChild(dl);
        var draftCb = el("input", { type: "checkbox", checked: isDraftOn(), onchange: function () { setDraftOn(draftCb.checked); } });
        right.appendChild(el("label", { class: "fcva-check fcva-check--small", style: "margin-top:12px" }, [draftCb, el("span", { text: "Piszkozat meg\u0151rz\u00E9se a lap bez\u00E1r\u00E1s\u00E1ig" })]));
        right.appendChild(el("p", { class: "fcva-sum__note", text: "A sz\u00E1m\u00EDt\u00E1s, a dikt\u00E1lt sz\u00F6veg \u00E9rtelmez\u00E9se \u00E9s a PDF az \u00D6n b\u00F6ng\u00E9sz\u0151j\u00E9ben k\u00E9sz\u00FCl; az adatokat nem k\u00FCldj\u00FCk el." + (CFG.ai && CFG.ai.enabled ? " Kiv\u00E9tel: a \u201EPontos\u00EDt\u00E1s mesters\u00E9ges intelligenci\u00E1val\u201D gomb." : "") }));
        summaryEl.appendChild(el("div", { class: "fcva-sum__grid" }, [left, right]));
    }
    var KEYS = ["realEstate", "companies", "financial", "movables", "other", "debts"];
    function onVoiceResult(section, data) {
        var payload = data && data.data ? data.data : {};
        var added = 0;
        if (payload.subject && typeof payload.subject === "object") {
            ["name", "residency", "married", "hasMinorChild"].forEach(function (k) { if (payload.subject[k] !== undefined && payload.subject[k] !== null)
                state.subject[k] = payload.subject[k]; });
        }
        if (payload.reductions && typeof payload.reductions === "object") {
            if (payload.reductions.valuationFeePaid)
                state.reductions.valuationFeePaid = E.num(payload.reductions.valuationFeePaid);
        }
        KEYS.forEach(function (k) {
            var arr = payload[k];
            if (!Array.isArray(arr))
                return;
            var sec = SECTIONS.find(function (s) { return s.key === k; });
            var lst = listFor(k);
            for (var q = lst.length - 1; q >= 0; q--)
                if (isPristine(lst[q]))
                    lst.splice(q, 1);
            arr.forEach(function (src) {
                var it = newItem(sec);
                Object.keys(src || {}).forEach(function (f) {
                    if (f === "id" || f === "verified")
                        return;
                    if (f === "years" && Array.isArray(src.years)) {
                        it.years = src.years.slice(0, 3).map(function (y) { return { profit: E.num(y.profit), days: E.num(y.days) || 365 }; });
                        while (it.years.length < 3)
                            it.years.push({ profit: "", days: 365 });
                    }
                    else if (src[f] !== null && src[f] !== undefined)
                        it[f] = src[f];
                });
                if (src && src.label)
                    it.autoLabel = false;
                else
                    it.label = suggestLabel(k, it, listFor(k));
                if (!it.ownerType || (it.ownerType === "kozos" && !state.subject.married)) {
                    if (it.ownerType === "kozos")
                        state.subject.married = true;
                }
                if (it.ownerType === "gyermek")
                    state.subject.hasMinorChild = true;
                it.verified = false;
                listFor(k).push(it);
                added++;
            });
        });
        if (section !== "all")
            lastVoice[section] = { transcript: data.transcript || "", questions: data.questions || [], added: added, notes: Array.isArray(data.notes) ? data.notes.join(" ") : (data.notes || "") };
        renderAll();
        var target = section === "all" ? null : sectionsEl.querySelector("[data-sec=\"" + section + "\"]");
        if (target)
            target.classList.add("is-open");
        if (section === "all") {
            KEYS.forEach(function (k) { if (Array.isArray(payload[k]) && payload[k].length) {
                var s = sectionsEl.querySelector("[data-sec=\"" + k + "\"]");
                if (s) {
                    s.classList.add("is-open");
                    s.querySelector(".fcva-sec__head").setAttribute("aria-expanded", "true");
                }
            } });
            var firstNew = sectionsEl.querySelector(".fcva-item.is-unverified");
            if (firstNew && firstNew.scrollIntoView)
                trackTimeout(function () { firstNew.scrollIntoView({ behavior: "smooth", block: "center" }); }, 60);
        }
    }
    function voiceFeedback(key) {
        var v = lastVoice[key];
        var box = el("div", { class: "fcva-heard" });
        if (v.transcript)
            box.appendChild(el("p", {}, [el("strong", { text: "Ezt \u00E9rtettem: " }), el("span", { text: "\u201E" + v.transcript + "\u201D" })]));
        box.appendChild(el("p", { text: v.added ? v.added + " \u00FAj t\u00E9telt vettem fel. Ellen\u0151rizze az \u00E9rt\u00E9keket, \u00E9s jel\u00F6lje \u201ERendben\u201D." : "Nem tal\u00E1ltam felvehet\u0151 t\u00E9telt." }));
        if (v.notes)
            box.appendChild(el("p", { class: "fcva-muted", text: v.notes }));
        if (v.questions && v.questions.length) {
            box.appendChild(el("p", { class: "fcva-muted", text: "Hi\u00E1nyz\u00F3 adatok:" }));
            box.appendChild(el("ul", {}, v.questions.map(function (q) { return el("li", { text: q }); })));
        }
        box.appendChild(el("button", { type: "button", class: "fcva-link", text: "Bez\u00E1r\u00E1s", onclick: function () { delete lastVoice[key]; rerenderSection(key); } }));
        return box;
    }
    var assetCache = null;
    function fetchBytes(url) { return fetch(url, { credentials: "same-origin" }).then(function (r) { if (!r.ok)
        throw new Error(url); return r.arrayBuffer(); }).then(function (b) { return new Uint8Array(b); }); }
    function toJpeg(url) {
        return new Promise(function (resolve) {
            if (!url)
                return resolve(null);
            var img = new Image();
            img.crossOrigin = "anonymous";
            img.onload = function () {
                var s = Math.min(1, 600 / Math.max(img.naturalWidth, img.naturalHeight));
                var c = document.createElement("canvas");
                c.width = Math.round(img.naturalWidth * s);
                c.height = Math.round(img.naturalHeight * s);
                var x = c.getContext("2d");
                x.fillStyle = "#fff";
                x.fillRect(0, 0, c.width, c.height);
                x.drawImage(img, 0, 0, c.width, c.height);
                c.toBlob(function (b) { if (!b)
                    return resolve(null); b.arrayBuffer().then(function (ab) { resolve(new Uint8Array(ab)); }); }, "image/jpeg", 0.9);
            };
            img.onerror = function () { resolve(null); };
            img.src = url;
        });
    }
    function loadAssets() {
        if (assetCache)
            return Promise.resolve(assetCache);
        var a = CFG.assets || {};
        return Promise.all([fetchBytes(a.fontRegular), fetchBytes(a.fontSemiBold), a.logo ? fetchBytes(a.logo).catch(function () { return null; }) : Promise.resolve(null), toJpeg(CFG.portraitUrl)]).then(function (r) {
            assetCache = { fontRegular: r[0], fontSemiBold: r[1], logo: r[2], portrait: r[3] };
            return assetCache;
        });
    }
    function downloadPdf(btn) {
        var r = result();
        if (r.totals.unverified && !confirm(r.totals.unverified + " t\u00E9tel ellen\u0151rz\u00E9se nincs j\u00F3v\u00E1hagyva. A PDF ezt jelezni fogja. Folytatja?"))
            return;
        btn.disabled = true;
        var old = btn.textContent;
        btn.textContent = "PDF k\u00E9sz\u00FCl\u2026";
        loadAssets().then(function (a) {
            return window.FCVA.report.build(cleanState(state), r, Object.assign({}, a, { expert: CFG.expert || {}, siteUrl: CFG.siteUrl, siteLabel: CFG.siteLabel, version: CFG.version, legal: legalTexts() }));
        }).then(function (bytes) {
            var blob = new Blob([bytes], { type: "application/pdf" });
            var url = URL.createObjectURL(blob);
            var nm = "vagyonado-szamitas-2026" + (state.subject.name ? "-" + state.subject.name.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") : "") + ".pdf";
            var a = el("a", { href: url, download: nm });
            host.appendChild(a);
            a.click();
            a.remove();
            trackTimeout(function () { URL.revokeObjectURL(url); }, 4000);
        }).catch(function (e) { alert("A PDF elk\u00E9sz\u00EDt\u00E9se nem siker\u00FClt. " + (e && e.message ? e.message : "")); })
            .then(function () { btn.disabled = false; btn.textContent = old; });
    }
    function importFile(file) {
        if (!file)
            return;
        file.arrayBuffer().then(function (ab) {
            var u8 = new Uint8Array(ab), o = null;
            if (/\.json$/i.test(file.name)) {
                try {
                    o = JSON.parse(new TextDecoder().decode(u8));
                }
                catch (e) {
                    o = null;
                }
            }
            else
                o = window.FCVA.report.extractState(u8);
            if (!o || !o.state) {
                alert("Ebben a f\u00E1jlban nincs visszat\u00F6lthet\u0151 kalkul\u00E1toradat.");
                return;
            }
            state = normalize(o.state);
            lastVoice = {};
            autoAdded = {};
            sectionsEl.innerHTML = "";
            renderAll();
        });
    }
    function normalize(s) {
        var e = emptyState();
        e.subject = Object.assign(e.subject, s.subject || {});
        function ids(arr) { return arr.filter(function (x) { return x && typeof x === "object"; }).map(function (x) { if (!x.id)
            x.id = uid(); return x; }); }
        Object.keys(e.items).forEach(function (k) { e.items[k] = ids(Array.isArray(s.items && s.items[k]) ? s.items[k] : []); });
        e.debts = ids(Array.isArray(s.debts) ? s.debts : []);
        e.reductions = Object.assign(e.reductions, s.reductions || {});
        return e;
    }
    function isDraftOn() { try {
        return localStorage.getItem(DRAFT_KEY + ":on") === "1";
    }
    catch (e) {
        return false;
    } }
    function setDraftOn(on) { try {
        if (on) {
            localStorage.setItem(DRAFT_KEY + ":on", "1");
            saveDraft();
        }
        else {
            localStorage.removeItem(DRAFT_KEY + ":on");
            localStorage.removeItem(DRAFT_KEY);
        }
    }
    catch (e) { } }
    function saveDraft() { if (!isDraftOn())
        return; try {
        localStorage.setItem(DRAFT_KEY, JSON.stringify(state));
    }
    catch (e) { } }
    function clearDraft() { try {
        localStorage.removeItem(DRAFT_KEY);
    }
    catch (e) { } }
    function loadDraft() { if (!isDraftOn())
        return; try {
        var s = localStorage.getItem(DRAFT_KEY);
        if (s)
            state = normalize(JSON.parse(s));
    }
    catch (e) { } }
    function mount(node) {
        root = node;
        root.innerHTML = "";
        loadDraft();
        var head = el("div", { class: "fcva-head" }, [
            CFG.assets && CFG.assets.logoPng ? el("img", { class: "fcva-head__logo", src: CFG.assets.logoPng, alt: "XLNT BI" }) : null,
            el("div", {}, [el("div", { class: "fcva-head__title", text: "Vagyonad\u00F3-kalkul\u00E1tor" }), el("div", { class: "fcva-head__sub", text: "2026. t\u00E1rgy\u00E9v \u00B7 fordul\u00F3nap: 2026. december 31. \u00B7 2026. \u00E9vi LXXV. t\u00F6rv\u00E9ny" })])
        ]);
        if (root.getAttribute("data-header") !== "0")
            root.appendChild(head);
        if (window.FCVA.speech && window.FCVA.speech.mount && CFG.dictation !== false) {
            root.appendChild(window.FCVA.speech.mount(function (r) { onVoiceResult("all", r); }));
        }
        var layout = el("div", { class: "fcva-layout" });
        sectionsEl = el("div", { class: "fcva-sections" });
        summaryEl = el("div", { class: "fcva-sum", role: "region", "aria-label": "\u00D6sszes\u00EDt\u00E9s \u00E9s PDF", "aria-live": "polite" });
        mbarAmt = el("span", { class: "fcva-mbar__amt" });
        layout.appendChild(sectionsEl);
        layout.appendChild(el("div", { class: "fcva-mbar" }, [
            el("span", {}, [el("span", { class: "fcva-mbar__lbl", text: "Fizetend\u0151 vagyonad\u00F3" }), mbarAmt]),
            el("button", { type: "button", class: "fcva-btn fcva-btn--primary fcva-btn--sm", text: "\u00D6sszes\u00EDt\u0151 \u00E9s PDF", onclick: function () { summaryEl.scrollIntoView({ behavior: "smooth", block: "start" }); } })
        ]));
        layout.appendChild(summaryEl);
        root.appendChild(layout);
        root.appendChild(el("p", { class: "fcva-foot", text: "T\u00E1j\u00E9koztat\u00F3 becsl\u00E9s, nem ad\u00F3tan\u00E1csad\u00E1s. A kalkul\u00E1tor nem kezeli a k\u00FClf\u00F6ldi illet\u0151s\u00E9g\u0171 ad\u00F3alanyokat, az egyezm\u00E9nyeket \u00E9s a vagyonkezel\u00E9si ad\u00F3alanyokat." }));
        var LT = legalTexts();
        var para = function (t) { return String(t).split(/\n+/).filter(Boolean).map(function (x) { return el("p", { text: x }); }); };
        root.appendChild(el("details", { class: "fcva-legal" }, [el("summary", { text: "Jogi \u00E9s adatv\u00E9delmi nyilatkozat" }), el("p", {}, [el("strong", { text: "Jogi nyilatkozat" })])]
            .concat(para(LT.legalText), [el("p", {}, [el("strong", { text: "Adatv\u00E9delmi nyilatkozat" })])], para(LT.privacyText), LT.privacyUrl ? [el("p", {}, [el("a", { href: LT.privacyUrl, target: "_blank", rel: "noopener", text: "Adatkezel\u00E9si t\u00E1j\u00E9koztat\u00F3" })])] : [])));
        renderAll();
    }
    window.FCVA.app = { mount: mount, parseMoney: parseMoney, getState: function () { return state; }, setState: function (s) { state = normalize(s); renderAll(); } };
    function boot() { host.querySelectorAll("[data-fcva-app]").forEach(function (n) { if (!n.dataset.fcvaMounted) {
        n.dataset.fcvaMounted = "1";
        mount(n);
    } }); }
    if (document.readyState === "loading")
        listen(document, "DOMContentLoaded", boot);
    else
        boot();
})();

return dispose;
}

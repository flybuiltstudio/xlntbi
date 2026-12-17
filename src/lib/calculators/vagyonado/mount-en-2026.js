export default function mount(host){
const cleanup=[],timers=new Set(),recognitions=new Set();let disposed=false;
const listen=(target,type,fn,options)=>{target.addEventListener(type,fn,options);cleanup.push(()=>target.removeEventListener(type,fn,options));};
const trackTimeout=(fn,ms,...args)=>{const id=globalThis.setTimeout(()=>{timers.delete(id);if(!disposed)fn(...args)},ms);timers.add(id);return id;};
const trackRecognition=(SR)=>{const r=new SR();recognitions.add(r);return r;};
const drafts=new Map();const localStorage={getItem:k=>drafts.get(k)??null,setItem:(k,v)=>drafts.set(k,String(v)),removeItem:k=>drafts.delete(k)};
const scope={FCVA:{},FCVA_CONFIG:{"version":"1.4.0","siteUrl":"https://xlntbi.hu/en","siteLabel":"xlntbi.hu","portraitUrl":"","dictation":true,"ai":{"enabled":false},"expert":{"name":"XLNT BI","title":"Bookkeeping and tax advisory","lines":["xlntbi.hu"]},"assets":{"fontRegular":"/calculator-assets/wealth-tax/regular.ttf","fontSemiBold":"/calculator-assets/wealth-tax/semibold.ttf","logo":"","logoPng":""},"legal":{"legalText":"This calculator provides an indicative estimate based on the supplied data and Act LXXV of 2026. It does not replace professional valuation, tax advice or preparation of a tax return. Non-resident taxpayers and asset-management entities are not covered.","privacyText":"Calculations, text interpretation and PDF generation take place on your device. Entered data is not sent to our server. Drafts last only while this page is open; save the PDF to resume later. Dictation is subject to your browser speech-recognition privacy terms.","privacyUrl":"/en/privacy-policy"}}};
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
        CUTOFF: "2026. December 31.",
        DEADLINE: "2027. August 31.",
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
        var shareTxt = share < 1 ? fmtPct(share * 100) + " ownership share" : "";
        if (type === "kozos") {
            var mode = o.kozosMode || "fele";
            var reg = o.registeredTo || "nincs";
            var m = 0.5;
            if (mode === "szerzodes") {
                m = (o.kozosPct === "" || o.kozosPct === undefined || o.kozosPct === null) ? 0.5 : pct(o.kozosPct);
                text = "marital community property, under a marital property agreement " + fmtPct(m * 100);
            }
            else if (mode === "teljes") {
                if (reg !== "en") {
                    w.push("Full allocation can only be selected for community property registered in your name [10. \u00A7 (2) b)]. We have used half the value.");
                    m = 0.5;
                    text = "marital community property, split equally";
                }
                else {
                    m = 1;
                    text = "marital community property, full value allocated to you (matching declarations by both spouses required)";
                }
            }
            else if (mode === "nulla") {
                if (reg !== "hazastars") {
                    w.push("Community property can only be excluded from your assets if it is registered in your spouse's name and they choose full allocation. We have used half the value.");
                    m = 0.5;
                    text = "marital community property, split equally";
                }
                else {
                    m = 0;
                    text = "marital community property, full value allocated to your spouse";
                }
            }
            else {
                text = "marital community property, split equally";
            }
            f = share * m;
        }
        else if (type === "gyermek") {
            var g = o.custody === "egyedul" ? 1 : 0.5;
            f = share * g;
            text = "minor child's assets, " + (g === 1 ? "full value (sole parental responsibility)" : "half (joint parental responsibility)") + " [10. \u00A7 (5)]";
        }
        else {
            text = "separate property";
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
        var label = c.label || "Company interest";
        var method = c.method || "altalanos";
        var value = 0;
        if (c.listed) {
            value = pos(c.marketValue);
            steps.push(["Market value of listed shares", value, "For listed shares, the value calculated using the closing price on the valuation date or the volume-weighted average price. Legal reference: 15. \u00A7 (2)."]);
            return { value: value, steps: steps, warnings: warnings, choices: choices, method: "tozsdei" };
        }
        if (method === "ertekeles") {
            value = pos(c.directValue);
            steps.push(["Value of the interest based on a business valuation or transaction price", value, "Value determined by an independent business valuer, or the price of a transfer of an interest of at least 10 percent between independent parties within one year. Legal reference: 15. \u00A7 (4), 1. mell\u00E9klet 5. pont e)."]);
            return { value: value, steps: steps, warnings: warnings, choices: choices, method: method };
        }
        var stRaw = num(c.equity);
        steps.push(["Equity in the latest completed annual financial statements", stRaw, "Equity shown in the company's balance sheet in the financial statements for the latest completed financial year available when preparing the return."]);
        var simpleEligible = stRaw <= C.SIMPLE_EQUITY_LIMIT;
        if (c.simplified100 && !simpleEligible) {
            warnings.push(label + ": the 100 million HUF simplification is not available because equity in the financial statements exceeds 100 million HUF.");
        }
        if (c.simplified100 && simpleEligible) {
            var st0 = Math.max(0, stRaw);
            value = st0 * share;
            steps.push(["Selected simplification: equity \u00D7 ownership share", value, "Available where equity does not exceed 100 million HUF: the value of the interest is your ownership share of equity, without earnings value or minority discount. Legal reference: 15. \u00A7 (9)."]);
            choices.push(label + ": you selected the equity-based valuation under 15. \u00A7 (9) (without earnings value or minority discount).");
            return { value: value, steps: steps, warnings: warnings, choices: choices, method: "egyszerusitett" };
        }
        var st = Math.max(0, stRaw);
        if (stRaw < 0)
            steps.push(["Zero instead of negative equity", 0, "The law does not allow negative equity; zero must be used instead. Legal reference: 1. mell\u00E9klet 5. pont a)."]);
        var hr = num(c.hiddenReserve);
        if (stRaw > C.HIDDEN_RESERVE_LIMIT) {
            if (!hr && !c.hiddenReserveZeroConfirmed)
                warnings.push(label + ": equity exceeding 500 million HUF must be adjusted for hidden reserves [1. mell\u00E9klet 4. a)]. Enter the amount (if zero, indicate this).");
            st += Math.max(0, hr);
            steps.push(["+ Hidden reserves", Math.max(0, hr), "The difference between the carrying amount and market value of the company's assets (for example, a property that has increased in value), less the tax payable on that difference. Mandatory where equity exceeds 500 million HUF. Legal reference: 1. mell\u00E9klet 4. pont a)."]);
        }
        else if (c.includeHiddenReserve && hr > 0) {
            st += hr;
            steps.push(["+ Hidden reserves (included voluntarily)", hr, "The difference between the carrying amount and market value of the company's assets. Not mandatory for equity up to 500 million HUF, but you have chosen to include it."]);
        }
        else if (hr > 0) {
            choices.push(label + ": you omitted the hidden reserve adjustment because equity does not exceed 500 million HUF [1. mell\u00E9klet 4. b)].");
        }
        var div = num(c.dividendAfter);
        if (div > 0) {
            st = Math.max(0, st - div);
            steps.push(["\u2212 Dividends approved after the balance sheet date", -div, "Once approved, dividends are no longer company assets and are therefore deducted from equity. Legal reference: 1. mell\u00E9klet 4. pont e)."]);
        }
        steps.push(["Equity taken into account", st, "Equity in the financial statements, with the adjustments above."]);
        if (method === "holding") {
            value = st * share;
            steps.push(["Holding company: equity \u00D7 ownership share", value, "Your ownership share of adjusted equity for a holding company that does not prepare consolidated financial statements. Legal reference: 1. mell\u00E9klet 2. pont."]);
        }
        else {
            var years = (c.years || []).filter(function (y) { return y && (y.profit !== "" && y.profit !== undefined && y.profit !== null); });
            var H = 0, avg = 0;
            if (method === "fiatal" && c.youngZeroYield) {
                H = 0;
                steps.push(["Earnings value: zero", 0, "For a company established without a legal predecessor, the earnings value may be taken as zero in its first three financial years. Legal reference: 1. mell\u00E9klet 3. pont."]);
                choices.push(label + ": you selected zero earnings value for a young company [1. mell\u00E9klet 3.].");
            }
            else {
                if (!years.length)
                    warnings.push(label + ": no profit after tax for a completed financial year has been entered; earnings value is 0.");
                var sum = 0;
                years.forEach(function (y, i) {
                    var a = annualize(y.profit, y.days);
                    sum += a;
                    var d = num(y.days) || 365;
                    steps.push([(i + 1) + ". completed financial year's profit after tax" + (d !== 365 ? " (" + d + " day year, annualised)" : ""), Math.round(a), d !== 365 ? "Profit for a financial year other than 365 days has been annualised: profit \u00D7 365 \u00F7 " + d + "." : ""]);
                });
                avg = years.length ? sum / years.length : 0;
                H = Math.max(0, avg) / C.CAP_RATE;
                steps.push(["Average profit after tax", Math.round(avg), "The arithmetic mean of profit after tax for up to the last three completed financial years."]);
                steps.push(["Earnings value = average profit after tax \u00F7 15%", Math.round(H), "Earnings value expresses what the company is worth based on its ability to generate profits: average annual profit after tax is divided by 0,15 (a multiplier of approximately 6,67). If the average is negative, earnings value is zero."]);
            }
            value = (st + 2 * H) / 3 * share;
            steps.push(["Value of interest = (equity + 2 \u00D7 earnings value) \u00F7 3 \u00D7 " + fmtPct(share * 100), Math.round(value), "The law gives equity a single weighting and earnings value a double weighting; your ownership share of this weighted average is the value of your interest. Legal reference: 1. mell\u00E9klet 1. pont."]);
        }
        var combined = pnum(c.sharePct) + pnum(c.relativesPct);
        var mr = minorityRate(combined);
        if (mr > 0 && c.applyMinority !== false) {
            var red = value * mr;
            value -= red;
            steps.push(["\u2212 Minority discount " + fmtPct(mr * 100) + " (you and your close relatives together: " + fmtPct(combined) + ")", -Math.round(red), "If you and your close relatives together hold less than 50 percent, you do not control the company, so the interest is worth less: the law reduces its value by 30 percent below 33 percent ownership, and by 25 percent between 33 and 50 percent. Legal reference: 1. mell\u00E9klet 5. pont d)."]);
        }
        steps.push(["Calculated value of interest", Math.round(value), ""]);
        return { value: value, steps: steps, warnings: warnings, choices: choices, method: method };
    }
    function movableIncluded(m) {
        var v = pos(m.value);
        var personal = m.personalUse !== false;
        if (!personal)
            return { included: true, reason: "not for personal use, full value [9. \u00A7 (4)]" };
        if (m.kind === "jarmu") {
            return v > C.VEHICLE_LIMIT
                ? { included: true, reason: "vehicle worth over 10 million HUF, full value [9. \u00A7 (3) b)]" }
                : { included: false, reason: "personal-use vehicle worth up to 10 million HUF \u2013 excluded [9. \u00A7 (3) b)]" };
        }
        if (m.kind === "mutargy" || m.kind === "ekszer" || m.kind === "gyujtemeny") {
            return v > C.ART_LIMIT
                ? { included: true, reason: "item worth over 3 million HUF, full value [9. \u00A7 (3) a)]" }
                : { included: false, reason: "personal-use item worth up to 3 million HUF \u2013 excluded [9. \u00A7 (3) a)]" };
        }
        return { included: false, reason: "personal-use item / household furnishing \u2013 excluded [9. \u00A7 (3)]" };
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
            res.warnings.push("For non-resident taxpayers, only Hungarian assets under 7. \u00A7 (2) are taxable; a treaty may also modify this. The calculator does not cover this situation: consult an expert.");
        }
        var gross = 0;
        CATS.forEach(function (cat) { res.byCategory[cat] = 0; });
        var allItems = [].concat.apply([], CATS.map(function (c) { return items[c] || []; })).concat(state.debts || []);
        if (subj.married === false && allItems.some(function (x) { return x && x.ownerType === "kozos"; }))
            res.warnings.push("An item is marked as marital community property, but \u201CI am married\u201D is not selected. Check the ownership type of your items.");
        if (subj.hasMinorChild === false && allItems.some(function (x) { return x && x.ownerType === "gyermek"; }))
            res.warnings.push("An item is marked as a minor child's asset, but this option is not selected for the taxpayer. Check the ownership type of your items.");
        function addLine(cat, it, total, alloc, included, note, extra) {
            var counted = included ? total * alloc.factor : 0;
            gross += counted;
            res.byCategory[cat] += counted;
            alloc.warnings.forEach(function (w) { res.warnings.push((it.label || "Asset") + ": " + w); });
            var line = Object.assign({ cat: cat, id: it.id, label: it.label || "", kind: it.kind || "", total: total, factor: alloc.factor, allocText: alloc.text, included: included, counted: counted, note: note || "", verified: it.verified !== false }, extra || {});
            res.lines.push(line);
            if (alloc.factor === 1 && it.ownerType === "kozos" && it.kozosMode === "teljes") {
                res.choices.push((it.label || "Community property asset") + ": full allocation to you \u2013 matching declarations by both spouses are required on the NAV form by the filing deadline [10. \u00A7 (2)\u2013(3)].");
            }
            if (alloc.factor === 0 && it.ownerType === "kozos" && it.kozosMode === "nulla") {
                res.choices.push((it.label || "Community property asset") + ": full allocation to your spouse \u2013 matching declarations required [10. \u00A7 (2)\u2013(3)].");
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
            res.companies.push({ id: it.id, label: it.label || "Company interest", steps: v.steps, value: v.value, counted: line.counted, allocText: a.text });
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
            a.warnings.forEach(function (w) { res.warnings.push((d.label || "Debt") + ": " + w); });
            res.debts.push({ id: d.id, label: d.label || "Debt", kind: d.kind || "b", total: pos(d.amount), factor: a.factor, allocText: a.text, counted: amt, note: debtText(d.kind), verified: d.verified !== false });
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
            wanted.push(["50% of mandatory valuation fees, up to 2 million HUF [12. \u00A7 (2) a)]", Math.min(feePaid * C.FEE_SHARE, C.FEE_CAP)]);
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
                res.warnings.push((l.label || "Vehicle") + ": vehicle tax on a vehicle excluded from wealth tax cannot be deducted [12. \u00A7 (2) b)].");
        });
        if (lt > 0)
            wanted.push(["Local tax paid on included real estate (building, land, communal tax) [12. \u00A7 (2) ba)]", lt]);
        if (vt > 0)
            wanted.push(["Vehicle tax paid on included vehicles [12. \u00A7 (2) bb)]", vt]);
        if (red.methodFee)
            wanted.push(["Fee for agreement on the valuation method [33. \u00A7 (5)]", C.METHOD_FEE]);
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
            res.warnings.push("Tax payable is positive but rounds to zero to the nearest thousand HUF. The filing obligation must be assessed separately [29. \u00A7 (1), (7)].");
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
            ugyleti: "transaction value (acquired within 12 months) [19. \u00A7]",
            indexalt: "indexed transaction value [19. \u00A7, 21. \u00A7]",
            nav_modell: "NAV mass appraisal model [21. \u00A7]",
            ksh: "KSH average price (agricultural land) [21. \u00A7]",
            hirdetes: "value based on advertised prices [21. \u00A7]",
            szakertoi: "market value assessed by an independent expert [21. \u00A7 (7)]",
            kulfoldi: "value of foreign real estate [23. \u00A7]"
        })[m] || "valuation method specified by the user";
    }
    function companyMethodText(m, c) {
        return ({
            tozsdei: "listed shares",
            ertekeles: "business valuation / transaction price",
            egyszerusitett: "equity-based simplification [15. \u00A7 (9)]",
            holding: "holding company \u2013 adjusted equity [1. mell\u00E9klet 2.]",
            fiatal: "young company [1. mell\u00E9klet 3.]",
            altalanos: "general formula: (equity + 2 \u00D7 earnings value) \u00F7 3 [1. mell\u00E9klet 1. pont]"
        })[m] + (c && pnum(c.sharePct) ? ", " + fmtPct(pnum(c.sharePct)) + " interest" : "");
    }
    var FIN = {
        bank: "bank account, deposit", keszpenz: "cash", allampapir: "government security, bond (20-trading-day average) [25. \u00A7]",
        ertekpapir: "share, other security [25. \u00A7]", befalap: "investment fund unit (net asset value) [25. \u00A7 (4)]",
        tbsz: "long-term investment account", kripto: "cryptoasset (closing price on the valuation date) [25. \u00A7 (12)]",
        nemesfem: "investment precious metal, gemstone [25. \u00A7 (13)]", kovetel: "receivable, loan, shareholder loan (principal) [25. \u00A7 (6)]",
        biztositas: "insurance (surrender value) [25. \u00A7 (8)\u2013(11)]", egyeb: "other financial assets"
    };
    function financialText(k) { return FIN[k] || FIN.egyeb; }
    function otherText(k) {
        return ({ ev: "sole trader's net business assets [16. \u00A7]", jog: "right of monetary value (usufruct, right of use) [26. \u00A7]", opcio: "option and similar rights [27. \u00A7]", szovetkezet: "membership rights in an entity other than a business company [17. \u00A7]" })[k] || "other assets";
    }
    function debtText(k) {
        return ({ a: "arising from legislation, a final court judgment / final administrative decision [9. \u00A7 (1) a)]", b: "credit or loan agreement (public instrument or private document with full probative force) [9. \u00A7 (1) b)]", c: "outstanding purchase price under an instalment purchase [9. \u00A7 (1) c)]" })[k] || "";
    }
    function documentChecklist(state, res) {
        var it = state.items || {};
        var out = [];
        if ((it.realEstate || []).length) {
            out.push("Land registry extracts showing the position as at 2026. December 31., for all properties.");
            out.push("Acquisition documents (sale and purchase agreement, gift agreement, probate order) and the source of the valuation data used.");
            if ((it.realEstate || []).some(function (r) { return r.valueMethod === "szakertoi"; }))
                out.push("Independent expert valuation, the fee invoice and proof of payment.");
            if ((it.realEstate || []).some(function (r) { return num(r.localTaxPaid) > 0; }))
                out.push("Local tax assessments and proof of payments for 2026.");
        }
        if ((it.companies || []).length) {
            out.push("The companies' latest completed and approved financial statements (balance sheet, income statement, notes) \u2013 from the e-besz\u00E1mol\u00F3 portal.");
            out.push("Register of members and constitutional document establishing ownership shares on the valuation date; evidence of close relatives' shares.");
            if ((it.companies || []).some(function (c) { return num(c.equity) > 500e6 || c.includeHiddenReserve; }))
                out.push("Calculation of hidden reserves, market values, auditor's review; request for information from the company [35. \u00A7].");
            if ((it.companies || []).some(function (c) { return num(c.dividendAfter) > 0; }))
                out.push("Dividend resolution and proof of payment.");
        }
        if ((it.financial || []).length)
            out.push("Bank, securities and TBSZ account statements showing balances on the valuation date; insurer's certificate of surrender value; loan agreements.");
        if ((it.movables || []).some(function (m) { return res.lines.some(function (l) { return l.id === m.id && l.included; }); }))
            out.push("Evidence of movable asset values (purchase agreement, comparable market data, expert opinion); vehicle registration certificate, proof of vehicle tax payment.");
        if ((state.debts || []).length)
            out.push("Evidence of debts: loan agreement, bank balance confirmation as at the valuation date, judgment or decision.");
        if ((state.reductions || {}).valuationFeePaid)
            out.push("Invoice for the mandatory valuation and proof of payment made by the filing date.");
        if (res.choices.some(function (c) { return /nyilatkozat/.test(c); }))
            out.push("Matching declarations by both spouses on the NAV form, by the filing deadline.");
        out.push("Transaction memorandum explaining the genuine commercial or justifiable reasons for significant asset decisions in 2026 [4. \u00A7 (2)].");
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
        this.lang = opts.lang || "en-GB";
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
    var CAT_LABELS = { realEstate: "Real estate", companies: "Company interests", financial: "Financial assets", movables: "Movable assets", other: "Other assets" };
    var KIND = {
        lakas: "Flat, residential house", udulo: "Holiday home, summer house", telek: "Land, building plot", termofold: "Agricultural land", garazs_uzlet: "Garage, shop, office", ipari: "Industrial, commercial property", kulfoldi: "Foreign real estate", egyeb: "Other",
        jarmu: "Vehicle", mutargy: "Artwork", ekszer: "Jewellery", gyujtemeny: "Collection", vallalkozasi: "Business / investment movable asset",
        ev: "Sole trader's business assets", jog: "Right of monetary value", opcio: "Option right", szovetkezet: "Membership right"
    };
    function build(state, res, assets) {
        var E = assets.engine || root.FCVA.engine, P = assets.pdf || root.FCVA.pdf;
        var ft = E.fmtFt;
        var doc = new P.Doc({ info: { title: "Wealth tax calculation \u2013 2026 tax year", author: "XLNT BI", subject: "Wealth tax estimate under Act LXXV of 2026", creator: "XLNT BI Wealth Tax Calculator" } });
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
        var dateStr = today.getFullYear() + ". " + ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"][today.getMonth()] + " " + today.getDate() + ".";
        var page, y;
        function newPage(first) {
            page = doc.addPage();
            if (first)
                return;
            if (assets.logo) {
                var lw = 78, lh = lw * doc.images.logo.h / doc.images.logo.w;
                page.image("logo", M, 30, lw, lh);
            }
            page.text(W - M, 44, "Wealth tax calculation \u00B7 2026 tax year", { size: 8.5, color: MUTED, align: "right" });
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
        page.text(W - M, 52, "WEALTH TAX CALCULATION", { font: "B", size: 8.5, color: MUTED, align: "right", charSpace: 1.3 });
        page.text(W - M, 66, "2026 tax year \u00B7 valuation date: 2026. December 31.", { size: 9, color: MUTED, align: "right" });
        page.line(M, 92, W - M, 92, { color: LINE, lw: 0.7 });
        page.line(M, 92, M + 40, 92, { color: BLUE, lw: 1.6 });
        y = 128;
        page.text(M, y, "Wealth tax calculation", { font: "B", size: 22, color: NAVY });
        y += 20;
        var who = (state.subject && state.subject.name) ? String(state.subject.name).trim().slice(0, 120) + " prepared for \u00B7 " : "";
        var wl0 = P.wrap(R, who + "Prepared: " + dateStr + " \u00B7 under Act LXXV of 2026", 9.5, CW).slice(0, 2);
        wl0.forEach(function (ln, i) { page.text(M, y + i * 13, ln, { size: 9.5, color: MUTED }); });
        y += (wl0.length - 1) * 13;
        y += 22;
        var cardY = y, cardH = 168;
        page.rect(M, cardY, CW, cardH, { fill: SOFT, radius: 8 });
        var lx = M + 22;
        page.text(lx, cardY + 30, "Wealth tax payable", { size: 9.5, color: MUTED });
        page.text(lx, cardY + 64, ft(t.payableRounded), { font: "B", size: 27, color: BLUE });
        page.text(lx, cardY + 82, "rounded to the nearest thousand HUF [29. \u00A7 (7)]", { size: 8, color: MUTED });
        var dl = t.filingRequired ? ["Filing and payment deadline:", "2027. August 31."] : ["No tax is payable, so", "no return needs to be filed [29. \u00A7 (1)]."];
        page.text(lx, cardY + 118, dl[0], { size: 9.5, color: INK });
        page.text(lx, cardY + 132, dl[1], { font: "B", size: 9.5, color: INK });
        var rx = M + 236, rw = CW - 236 - 20, ry = cardY + 22;
        var rowsK = [
            ["Taxable assets", ft(t.gross)],
            ["Deductible debts", t.debts ? "\u2212" + ft(t.debts) : ft(0)],
            ["Net taxable assets", ft(t.net), true],
            ["Tax-free allowance", t.freePart ? "\u2212" + ft(t.freePart) : ft(0)],
            ["Tax base", ft(t.base), true],
            ["Calculated tax (1% / 1,5%)", ft(t.computed)],
            ["Tax credits", t.reductions ? "\u2212" + ft(t.reductions) : ft(0)],
            ["Tax payable", ft(t.payableRounded), true]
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
            page.text(M, y, "Composition of included assets", { font: "B", size: 10.5, color: NAVY });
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
            warn.unshift(t.unverified + " items have not been verified (entered from speech or text).");
        if (warn.length) {
            var wl = [];
            warn.slice(0, 4).forEach(function (w) { wl = wl.concat(P.wrap(R, w, 8.8, CW - 34).map(function (l, i) { return [l, i === 0]; })); });
            var wh = wl.length * 12 + 34 + (warn.length > 4 ? 12 : 0);
            if (y + wh < 650) {
                page.rect(M, y, CW, wh, { fill: WARN_BG, radius: 6 });
                page.text(M + 14, y + 18, "Warnings", { font: "B", size: 9.5, color: WARN });
                var wy = y + 32;
                wl.forEach(function (l) { if (l[1])
                    page.circle(M + 17, wy + 5.8, 1.5, { fill: WARN }); page.text(M + 24, wy + 8.8, l[0], { size: 8.8, color: INK }); wy += 12; });
                if (warn.length > 4)
                    page.text(M + 24, wy + 8.8, "Further items in the \u201CElections and warnings\u201D section.", { size: 8.5, color: MUTED });
                y += wh + 14;
            }
        }
        var ey = BOTTOM - 96;
        P.wrap(R, "Indicative estimate, not tax advice. The legal and privacy notices are on the last page.", 7.8, CW).forEach(function (ln, i) { page.text(M, ey - 22 + i * 10, ln, { size: 7.8, color: MUTED }); });
        page.line(M, ey - 12, W - M, ey - 12, { color: LINE, lw: 0.6 });
        var ex = M;
        if (assets.portrait) {
            page.circleImage("portrait", M + 34, ey + 40, 34);
            page.circle(M + 34, ey + 40, 34, { stroke: LINE, lw: 0.8 });
            ex = M + 84;
        }
        var ny = ey + 22;
        if (!expert.name && !assets.portrait) {
            expert = Object.assign({}, expert, { name: "XLNT BI", title: "Accounting, tax advice, wealth tax returns", lines: (expert.lines && expert.lines.length) ? expert.lines : [assets.siteLabel || "xlntbi.hu"] });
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
        P.wrap(R, expert.note || "The calculation is based on the data you provided. Have an expert check it before filing \u2013 we are happy to help.", 8.8, 200).forEach(function (ln, i) {
            page.text(noteX, ey + 22 + i * 12, ln, { size: 8.8, color: MUTED });
        });
        newPage(false);
        heading("How did we calculate it?");
        [
            "1. We added up the values of assets as at 2026. December 31. (the valuation date), including only your share of each asset (for example, half of marital community property).",
            "2. We deducted documented debts outstanding on the valuation date. This gave us the net taxable assets.",
            "3. No tax is payable on the first 1 billion HUF of net assets; the remainder is the tax base.",
            "4. The calculated tax is 1 percent of the tax base (1,5 percent on the portion above 99 billion HUF). We deducted the statutory tax credits from this.",
            "5. We rounded the tax payable to the nearest thousand HUF. The filing and payment deadline is 2027. August 31."
        ].forEach(function (tx) { para(tx, { size: 9 }); y += 1; });
        y += 4;
        heading("Asset inventory", "Valuation date: 2026. December 31. \u201CFull value\u201D is the calculated value of the entire asset (for a company: the interest), and \u201CIncluded value\u201D is the portion allocated to you.");
        para("The \u201CAllocation\u201D column shows how much of each asset is attributed to you. For separate property, this is your ownership share. For marital community property, the default is half; with matching declarations, spouses may allocate the full value to either of them, or apply the ratio in their marital property agreement. For assets received as gifts by a minor child under parental responsibility, half is attributed to a parent with joint parental responsibility and the full value to a parent with sole parental responsibility. Legal reference: 10. \u00A7.", { size: 8, color: MUTED });
        y += 6;
        var cols = [{ t: "Asset", w: CW * 0.40 }, { t: "Full value", w: CW * 0.18, align: "right" }, { t: "Allocation", w: CW * 0.24 }, { t: "Included value", w: CW * 0.18, align: "right" }];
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
                    sub[0] = (sub[0] ? sub[0] + " \u00B7 " : "") + "awaiting verification";
                return { cells: [name, ft(l.total), l.allocText, l.included ? ft(l.counted) : "\u2014"], sub: sub, muted: !l.included };
            });
            rows.push({ cells: ["Total", "", "", ft(res.byCategory[cat])], bold: true, shade: true });
            table(cols, rows);
        });
        if (!res.lines.length)
            para("No assets entered.", { color: MUTED });
        if (res.companies.length) {
            heading("Valuation of company interests", "Calculation under 15. \u00A7 and 1. mell\u00E9klet of the Wealth Tax Act. An explanation appears in smaller type below each step.");
            res.companies.forEach(function (c) {
                ensure(80);
                para(c.label, { font: "B", size: 10.5 });
                y += 2;
                var rows = c.steps.map(function (s, i) {
                    var last = i === c.steps.length - 1;
                    return { cells: [s[0], ft(s[1])], sub: s[2] ? [s[2], ""] : null, bold: last, shade: last };
                });
                rows.push({ cells: ["Value included for you (" + c.allocText + ")", ft(c.counted)], sub: [c.counted !== c.value ? "Your share of the calculated value of the interest (see the explanation of \u201CAllocation\u201D)." : "The full calculated value of the interest is allocated to you.", ""], bold: true });
                table([{ t: "Calculation step", w: CW * 0.74 }, { t: "Amount", w: CW * 0.26, align: "right" }], rows);
            });
        }
        heading("Debts", "Only documented debts under 9. \u00A7 (1) outstanding on the valuation date are deductible.");
        if (res.debts.length) {
            var drows = res.debts.map(function (d) {
                return { cells: [d.label, ft(d.total), d.allocText, ft(d.counted)], sub: [d.note + (d.verified ? "" : " \u00B7 awaiting verification"), "", "", ""] };
            });
            drows.push({ cells: ["Total", "", "", ft(t.debts)], bold: true, shade: true });
            table([{ t: "Debt", w: CW * 0.40 }, { t: "Amount", w: CW * 0.18, align: "right" }, { t: "Allocation", w: CW * 0.24 }, { t: "Deducted", w: CW * 0.18, align: "right" }], drows);
        }
        else {
            para("No deductible debts entered.", { color: MUTED });
            y += 6;
        }
        heading("Tax calculation");
        var X = function (txt) { return [txt, ""]; };
        var crow = [
            { cells: ["Total taxable assets", ft(t.gross)], sub: X("The total of the \u201CIncluded value\u201D amounts in the asset inventory.") },
            { cells: ["\u2212 Deductible debts", "\u2212" + ft(t.debts)], sub: X("Your share of documented debts outstanding on the valuation date. Legal reference: 9. \u00A7 (1).") },
            { cells: ["Net taxable assets", ft(t.net)], bold: true, sub: X("The difference between assets and debts.") },
            { cells: ["\u2212 Tax-free allowance (1 billion HUF)", "\u2212" + ft(t.freePart)], sub: X("No tax is payable on the first 1 billion HUF of net assets. Legal reference: 9. \u00A7.") },
            { cells: ["Tax base", ft(t.base)], bold: true, sub: X("Net assets above 1 billion HUF: this is the amount on which tax is calculated.") },
            { cells: ["1% on the portion of the tax base up to 99 billion HUF", ft(t.tax1)], sub: X("Legal reference: 12. \u00A7 (1).") },
            { cells: ["1,5% on the portion of the tax base above 99 billion HUF", ft(t.tax2)], sub: X("This portion only exists where net assets exceed 100 billion HUF.") },
            { cells: ["Calculated tax", ft(t.computed)], bold: true, sub: X("The sum of tax in the two bands.") }
        ];
        var REDX = [[/díj/, "Half of the paid mandatory expert valuation fee, up to 2 million HUF, may be deducted from the tax."], [/helyi adó/, "Non-refundable local tax paid in 2026 on included properties may be deducted from the tax."], [/gépjárműadó/, "Vehicle tax paid on included vehicles may be deducted from the tax."], [/egyeztetés/, "The 100 000 HUF fee for requesting agreement on a valuation method from NAV is deductible."]];
        res.reductions.forEach(function (r) {
            var ex = (REDX.find(function (x) { return x[0].test(r.label); }) || [0, ""])[1];
            if (r.applied < r.claimed)
                ex += " Tax credits cannot exceed the calculated tax (claimed: " + ft(r.claimed) + ").";
            crow.push({ cells: ["\u2212 " + r.label, "\u2212" + ft(r.applied)], sub: X(ex.trim()) });
        });
        crow.push({ cells: ["Tax payable before rounding", ft(t.payable)], sub: X("Calculated tax less tax credits; cannot be negative.") });
        crow.push({ cells: ["Tax payable, rounded to the nearest thousand HUF", ft(t.payableRounded)], bold: true, shade: true, sub: X("This amount must be declared and paid by 2027. August 31. Legal reference: 29. \u00A7 (7).") });
        table([{ t: "Step", w: CW * 0.74 }, { t: "Amount", w: CW * 0.26, align: "right" }], crow);
        var choices = res.choices.slice(), warnAll = warn;
        if (choices.length || warnAll.length) {
            heading("Elections and warnings");
            if (choices.length) {
                page.text(M, y + 9, "Recorded elections", { font: "B", size: 9.8, color: INK });
                y += 16;
                bullets(choices);
                y += 4;
            }
            if (warnAll.length) {
                ensure(30);
                page.text(M, y + 9, "Warnings", { font: "B", size: 9.8, color: WARN });
                y += 16;
                bullets(warnAll, { color: WARN });
            }
        }
        heading("Required documents", "Keep these until the limitation period for tax assessment expires [29. \u00A7 (9)\u2013(10)].");
        bullets(E.documentChecklist(state, res), { check: true });
        heading("Important information");
        para("This document is an indicative estimate under Act LXXV of 2026 on wealth tax, based on the data you provided. It does not constitute tax advice, an expert valuation or an administrative decision. Valuation methods (for example, the order of transaction value, indexation and the NAV model for real estate) must be applied in the mandatory statutory order; the calculator uses the values entered.", { size: 9 });
        y += 4;
        para("The calculator does not cover non-resident taxpayers, international treaties, asset-management taxpayers or related asset-management calculations. Under 4. \u00A7 of the Wealth Tax Act, transactions intended to circumvent the Act's valuation or tax-base determination rules are contrary to the purpose of the Act.", { size: 9 });
        y += 4;
        var LG = assets.legal || {};
        heading("Legal notice");
        String(LG.legalText || "").split(/\n+/).filter(Boolean).forEach(function (tx) { para(tx, { size: 8.3 }); y += 3; });
        heading("Privacy notice");
        String(LG.privacyText || "").split(/\n+/).filter(Boolean).forEach(function (tx) { para(tx, { size: 8.3 }); y += 3; });
        para("This PDF includes the entered data as an attachment (vagyonado-adatok.json), allowing it to be reloaded into the calculator later. You decide how to retain and share the PDF." + (LG.privacyUrl ? " Privacy policy: " + LG.privacyUrl : ""), { size: 8.3, color: MUTED });
        var payload = JSON.stringify({ fcva: 1, app: "xlnt-wealth-tax", version: assets.version || "1.4.0", generated: today.toISOString(), state: state });
        doc.attach("vagyonado-adatok.json", payload, "application/json", "Data that can be reloaded into the calculator");
        var n = doc.pages.length;
        doc.pages.forEach(function (p, i) {
            p.line(M, H - 44, W - M, H - 44, { color: LINE, lw: 0.6 });
            p.text(M, H - 30, "XLNT BI \u00B7 Optimally, lawfully \u00B7 " + (assets.siteLabel || "xlntbi.hu"), { size: 8, color: MUTED });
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
        E("nyaral\u00F3", "realEstate", "udulo", "nyaral\u00F3"), E("\u00FCd\u00FCl\u0151", "realEstate", "udulo", "\u00FCd\u00FCl\u0151"), E("h\u00E9tv\u00E9gi h\u00E1z|v\u00EDkendh\u00E1z", "realEstate", "udulo", "weekend house"),
        E("residential house", "realEstate", "lakas", "residential house"), E("detached house", "realEstate", "lakas", "detached house"), E("flat", "realEstate", "lakas", "flat"),
        E("vill\u00E1|villa(?![a-z])", "realEstate", "lakas", "villa"), E("penthouse", "realEstate", "lakas", "penthouse flat"), E("apartman", "realEstate", "lakas", "apartman"),
        E("terraced house", "realEstate", "lakas", "terraced house"), E("semi-detached house", "realEstate", "lakas", "semi-detached house"),
        E("h\u00E1z(?!as|tart|i(?![a-z\u00E1\u00E9\u00ED\u00F3\u00F6\u0151\u00FA\u00FC\u0171])|hoz|t\u00F3l)", "realEstate", "lakas", "house"),
        E("telek|telk(?=e|\u00FC)", "realEstate", "telek", "telek"), E("arable land", "realEstate", "termofold", "arable land"), E("agricultural land", "realEstate", "termofold", "agricultural land"),
        E("f\u00F6ld(?=em|et|ek|jeim|ter\u00FClet|\u00FCnk|(?![a-z\u00E1\u00E9\u00ED\u00F3\u00F6\u0151\u00FA\u00FC\u0171]))", "realEstate", "termofold", "land"), E("hectare", "realEstate", "termofold", "land", -1),
        E("forest", "realEstate", "termofold", "forest"), E("pasture", "realEstate", "termofold", "pasture"), E("orchard", "realEstate", "termofold", "orchard"),
        E("sz\u0151l\u0151birtok|sz\u0151l\u0151(?=m|t|nk|(?![a-z\u00E1\u00E9\u00ED\u00F3\u00F6\u0151\u00FA\u00FC\u0171]))", "realEstate", "termofold", "vineyard"), E("tany(a|\u00E1)", "realEstate", "egyeb", "tanya"),
        E("gar\u00E1zs|teremgar\u00E1zs", "realEstate", "garazs_uzlet", "garage"), E("parkol\u00F3hely|be\u00E1ll\u00F3", "realEstate", "garazs_uzlet", "parking space"),
        E("shop premises", "realEstate", "garazs_uzlet", "shop premises"), E("irod\u00E1|iroda(?!h\u00E1z)", "realEstate", "garazs_uzlet", "iroda"), E("medical practice premises", "realEstate", "garazs_uzlet", "medical practice premises"),
        E("apartment building", "realEstate", "ipari", "apartment building"), E("office building", "realEstate", "ipari", "office building"), E("csarnok", "realEstate", "ipari", "csarnok"),
        E("warehouse", "realEstate", "ipari", "warehouse"), E("telephely", "realEstate", "ipari", "telephely"), E("property", "realEstate", "egyeb", "property", -1),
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
        E("aut\u00F3(?!mat|p\u00E1ly|busz|szerel)", "movables", "jarmu", "car"), E("kocsi", "movables", "jarmu", "car"), E("SUV", "movables", "jarmu", "SUV"),
        E("motorcycle", "movables", "jarmu", "motorcycle"), E("motor(?!os|cs\u00F3nak|ja(?![a-z])|ker\u00E9kp\u00E1r)", "movables", "jarmu", "motor"), E("jacht|yacht", "movables", "jarmu", "jacht", 1),
        E("sailboat", "movables", "jarmu", "sailboat", 1), E("motorboat", "movables", "jarmu", "motorboat", 1), E("boat", "movables", "jarmu", "boat"),
        E("rep\u00FCl\u0151g\u00E9p|rep\u00FCl\u0151(?!t\u00E9r)", "movables", "jarmu", "aircraft"), E("helikopter", "movables", "jarmu", "helikopter"), E("motorhome", "movables", "jarmu", "motorhome", 1), E("caravan", "movables", "jarmu", "caravan", 1),
        E("painting", "movables", "mutargy", "painting"), E("szobor", "movables", "mutargy", "szobor"), E("artwork", "movables", "mutargy", "artwork"), E("grafik", "movables", "mutargy", "grafika"),
        E("work of art", "movables", "mutargy", "work of art"), E("watch collection", "movables", "gyujtemeny", "watch collection", 1), E("borgy\u0171jtem\u00E9ny|bora(im|ink)|borpinc\u00E9", "movables", "gyujtemeny", "wine collection", 1),
        E("stamp", "movables", "gyujtemeny", "stamp collection"), E("collection", "movables", "gyujtemeny", "collection"),
        E("jewellery", "movables", "ekszer", "jewellery"), E("ring", "movables", "ekszer", "ring"), E("necklace", "movables", "ekszer", "necklace"), E("bracelet", "movables", "ekszer", "bracelet"),
        E("earrings", "movables", "ekszer", "earrings"), E("kar\u00F3r", "movables", "ekszer", "wristwatch"), E("rolex", "movables", "ekszer", "Rolex watch", 1), E("patek", "movables", "ekszer", "Patek Philippe watch", 1),
        E("tbsz|tart\u00F3s befektet\u00E9si", "financial", "tbsz", "TBSZ", 2), E("m\u00E1p ?plusz|m\u00E1pplusz|m\u00E1p\\+", "financial", "allampapir", "M\u00C1P Plusz", 2), E("pm\u00E1p", "financial", "allampapir", "PM\u00C1P", 2),
        E("b\u00F3nusz", "financial", "allampapir", "Bonus Hungarian Government Bond", 2), E("Baby Bond", "financial", "allampapir", "Baby Bond", 2), E("government security", "financial", "allampapir", "government security", 1),
        E("Treasury bill", "financial", "allampapir", "Treasury bill", 1), E("bond", "financial", "allampapir", "bond"),
        E("befektet\u00E9si jegy|befektet\u00E9si alap|alapjegy", "financial", "befalap", "investment fund unit", 1), E("etf", "financial", "befalap", "ETF", 1),
        E("share", "financial", "ertekpapir", "share"), E("security", "financial", "ertekpapir", "security"), E("portf\u00F3li", "financial", "ertekpapir", "securities portfolio"),
        E("bitcoin|btc", "financial", "kripto", "bitcoin", 1), E("ethereum", "financial", "kripto", "ethereum", 1), E("kript", "financial", "kripto", "cryptoasset"),
        E("aranyr\u00FAd|aranyrud|aranyt\u00F6mb|arany\u00E9rm|befektet\u00E9si arany", "financial", "nemesfem", "investment gold", 1), E("arany(?!\u00E9kszer|gy\u0171r\u0171|l\u00E1nc|\u00F3ra|\u00E9r|os)", "financial", "nemesfem", "arany"),
        E("ez\u00FCstr\u00FAd|ez\u00FCst(?!\u00E9kszer)", "financial", "nemesfem", "silver"), E("precious metal", "financial", "nemesfem", "precious metal"), E("gy\u00E9m\u00E1nt|dr\u00E1gak\u0151", "financial", "nemesfem", "gemstone"),
        E("life insurance", "financial", "biztositas", "life insurance", 1), E("pension insurance", "financial", "biztositas", "pension insurance", 1), E("unit.?linked", "financial", "biztositas", "unit-linked insurance", 1),
        E("insurance", "financial", "biztositas", "insurance"), E("k\u00E9szp\u00E9nz|cash|p\u00E1rnacih", "financial", "keszpenz", "cash"),
        E("banksz\u00E1mla|banksz\u00E1ml\u00E1|foly\u00F3sz\u00E1mla|foly\u00F3sz\u00E1ml\u00E1", "financial", "bank", "bank account"), E("sz\u00E1mla|sz\u00E1ml\u00E1", "financial", "bank", "bank account", -1), E("deposit", "financial", "bank", "deposit"),
        E("savings", "financial", "bank", "savings", -1), E("bankban", "financial", "bank", "bank account", -1),
        E("otp(?!.{0,3}r\u00E9szv\u00E9ny)", "financial", "bank", "OTP account", 2), E("revolut", "financial", "bank", "Revolut account", 2), E("erste", "financial", "bank", "Erste account", 2),
        E("k&h|k \u00E9s h", "financial", "bank", "K&H account", 2), E("unicredit", "financial", "bank", "UniCredit account", 2), E("raiffeisen", "financial", "bank", "Raiffeisen account", 2),
        E("cib", "financial", "bank", "CIB account", 2), E("mbh|takar\u00E9kbank", "financial", "bank", "MBH account", 2), E("gr\u00E1nit", "financial", "bank", "Gr\u00E1nit account", 2),
        E("usufruct", "other", "jog", "right of usufruct"), E("right of use", "other", "jog", "right of use"), E("option", "other", "opcio", "option right"),
        E("egy\u00E9ni v\u00E1llalkoz", "other", "ev", "sole trader's business assets")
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
                notes.push("I excluded the asset held in the company's name: it belongs to the company and is reflected in the value of the interest.");
                return;
            }
            if (RECV_RE.test(cl)) {
                assignRoles(cl, toks, "value");
                var va = amts.filter(function (a) { return a.role === "value"; });
                var it = { kind: "kovetel", label: /tagi kölcsön|cég/.test(cl) ? "Shareholder loan (receivable)" : "Loan (receivable)" };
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
                var label = /jelzálog/.test(cl) ? "Mortgage loan" : /lakáshitel/.test(cl) ? "Home loan" : /személyi kölcsön/.test(cl) ? "Personal loan" : /lízing/.test(cl) ? "Lease" :
                    /adótartoz/.test(cl) ? "Tax debt" : kind === "c" ? "Instalment purchase" : /hitel/.test(cl) ? "Loan" : /kölcsön/.test(cl) ? "Loan" : "Debt";
                var d = { kind: kind, label: label };
                if (dv.length)
                    d.amount = dv[0].v;
                var dh = { cat: "debts", word: (cl.match(/(hitel|kölcsön|tartozás)[a-záéíóöőúüű]*/) || [""])[0] };
                applyOwn(d, cl, dh);
                push("debts", d, ci);
                if (!dv.length)
                    questions.push("What is the outstanding balance of " + label.toLowerCase() + " on the valuation date?");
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
                if (cn && cn.explicit && lastOf.companies && lastOf.companies.label === "Company interest" && ci - (lastOf.companies._cl || 0) <= 2) {
                    co = lastOf.companies;
                    co.label = cn.name;
                }
                var isNew = !co;
                if (isNew)
                    co = { label: cn ? cn.name : "Company interest" };
                Object.defineProperty(co, "_cl", { value: ci, writable: true, enumerable: false });
                if (/nyrt|tőzsd/.test(cl))
                    co.listed = true;
                if (/holding/.test(cl))
                    notes.push("For a holding company, check the valuation method in the calculator (holding company without consolidated financial statements).");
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
                    notes.push("I could not link the local tax to a property; enter it under the relevant property.");
            }
            else if (a.role === "vtax") {
                if (lastOf.vehicle)
                    lastOf.vehicle.vehicleTaxPaid = a.v;
                else
                    notes.push("I could not link the vehicle tax to a vehicle; enter it under the relevant vehicle.");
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
                questions.push("What is the value of: " + (it.label || "item") + "?"); });
        });
        data.companies.forEach(function (c) {
            if (c.listed && c.marketValue == null)
                questions.push("What is the outstanding balance of " + c.label + " interest's market value?");
            else if (!c.listed && c.directValue == null && c.equity == null)
                questions.push("What is the outstanding balance of " + c.label + " equity in the latest completed annual financial statements?");
            if (!c.listed && c.directValue == null && !c.years && !(c.equity != null && c.equity <= 100e6))
                questions.push("What was the " + c.label + " profit after tax in the last 1\u20133 completed years?");
            if (!c.listed && c.directValue == null && c.sharePct == null)
                questions.push("What percentage is your interest in " + c.label + "-ben?");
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
            return "marital community property" + (it.registeredTo === "hazastars" ? " (in spouse's name)" : "");
        if (it.ownerType === "gyermek")
            return "minor child's assets";
        if (it.share != null && it.share < 100)
            return String(it.share).replace(".", ",") + "% ownership share";
        return "";
    };
    function describe(r) {
        var d = r.data || {}, rows = [];
        var CAT = { realEstate: "Property", financial: "Financial assets", movables: "Movable asset", other: "Other assets" };
        if (d.subject && d.subject.married)
            rows.push(["Marital status", "married (with marital community property)"]);
        if (d.subject && d.subject.residency === "kulfoldi")
            rows.push(["Tax residence", "non-resident \u2013 not covered by the calculator"]);
        ["realEstate", "financial", "movables", "other"].forEach(function (k) {
            (d[k] || []).forEach(function (it) {
                var extra = [OWNTXT(it), it.localTaxPaid ? "local tax " + ft(it.localTaxPaid) : "", it.vehicleTaxPaid ? "vehicle tax " + ft(it.vehicleTaxPaid) : "", it.personalUse === false ? "not for personal use" : ""].filter(Boolean).join(" \u00B7 ");
                rows.push([CAT[k], it.label + ": " + (it.value != null ? ft(it.value) : "value missing") + (extra ? " \u00B7 " + extra : "")]);
            });
        });
        (d.companies || []).forEach(function (c) {
            var p = [];
            if (c.sharePct != null)
                p.push(String(c.sharePct).replace(".", ",") + "%");
            if (c.relativesPct)
                p.push("relatives: " + c.relativesPct + "%");
            if (c.marketValue != null)
                p.push("market value " + ft(c.marketValue));
            if (c.directValue != null)
                p.push("value " + ft(c.directValue));
            if (c.equity != null)
                p.push("equity " + ft(c.equity));
            if (c.years)
                p.push("profit " + c.years.map(function (y) { return mft(y.profit); }).join(" / "));
            if (c.ownerType === "kozos")
                p.push("marital community property");
            rows.push(["Company interest", c.label + (p.length ? ": " + p.join(" \u00B7 ") : "")]);
        });
        (d.debts || []).forEach(function (x) { rows.push(["Debt", x.label + ": " + (x.amount != null ? ft(x.amount) : "amount missing") + (OWNTXT(x) ? " \u00B7 " + OWNTXT(x) : "")]); });
        if (d.reductions && d.reductions.valuationFeePaid)
            rows.push(["Expert fee", ft(d.reductions.valuationFeePaid)]);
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
                el("div", { id: "fcva-ai-t", class: "fcva-modal__title", text: "Refine with artificial intelligence" }),
                el("p", { text: AI.consentText || "The XLNT BI server forwards the text to an artificial intelligence service for interpretation. We do not store the text." }),
                AI.privacyUrl ? el("p", {}, [el("a", { href: AI.privacyUrl, target: "_blank", rel: "noopener", text: "Privacy policy" })]) : null,
                el("div", { class: "fcva-modal__actions" }, [
                    el("button", { type: "button", text: "Cancel", onclick: function () { dlg.remove(); resolve(false); } }),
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
        var IDLE = SR ? "Tap the microphone and describe what you own in your own words: properties, companies, bank accounts, cars, loans." : "This browser has no built-in speech recognition (for example, Firefox). Type your text; the calculator will interpret it in the same way.";
        var mic = el("button", { type: "button", class: "fcva-mic", "aria-pressed": "false", "aria-label": "Start dictation", html: MIC });
        var title = el("div", { class: "fcva-dict__title", text: "Tell us what you own" });
        var status = el("p", { class: "fcva-dict__status", "aria-live": "polite", text: IDLE });
        var typeLink = el("button", { type: "button", class: "fcva-link", text: "I would rather type" });
        var text = el("textarea", { rows: "3", "aria-label": "Dictated or typed text", placeholder: "For example: My wife and I jointly own a house in Budapest worth 420 million, I own 60 percent of Minta Kft., the company's equity is 620 million and its profit over the last three years was 30, 45 and 60 million. There is 85 million in the bank and we have a mortgage loan of 60 million HUF." });
        var result = el("div", { class: "fcva-dict__result" });
        var apply = el("button", { type: "button", class: "fcva-btn fcva-btn--primary", text: "Add to calculator", disabled: true });
        var aiBtn = AI.enabled ? el("button", { type: "button", class: "fcva-btn fcva-btn--ghost", text: "Refine with artificial intelligence" }) : null;
        var close = el("button", { type: "button", class: "fcva-link fcva-link--danger", text: "Close" });
        var panel = el("div", { class: "fcva-dict__panel", hidden: true }, [
            el("label", { class: "fcva-field" }, [el("span", { class: "fcva-field__label", text: "What I understood (you can correct or add to it)" }), text]),
            result,
            el("div", { class: "fcva-dict__actions" }, [apply, aiBtn, close]),
            el("p", { class: "fcva-dict__privacy", text: "Your browser's built-in speech recognition converts speech to text (in Chrome and Edge, it uses the browser provider's cloud service). The calculator interprets the text on your device; it is not sent or stored." + (AI.enabled ? " When you press \u201CRefine\u201D, the text is sent to an AI service through the XLNT BI server." : "") })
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
                result.appendChild(el("p", { class: "fcva-dict__none", text: "I have not found any items to add yet. Try saying: \u201CI own a flat worth 300 million and have 50 million HUF in my bank account.\u201D" }));
                return;
            }
            result.appendChild(el("p", { class: "fcva-dict__head", text: (origin === "ai" ? "What the AI understood" : "What I understood") + " \u2013 press \u201CAdd\u201D to add these to the calculator, where you can check each item:" }));
            result.appendChild(el("dl", {}, rows.map(function (row) { return el("div", {}, [el("dt", { text: row[0] }), el("dd", { text: row[1] })]); })));
            if (r.questions && r.questions.length) {
                result.appendChild(el("p", { class: "fcva-dict__q", text: "Please also say or type:" }));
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
            mic.setAttribute("aria-label", listening ? "Stop dictation" : "Start dictation");
            box.classList.toggle("is-listening", listening);
            mic.innerHTML = listening ? STOP : MIC;
            title.textContent = listening ? "Hallgatom\u2026" : "Tell us what you own";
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
            rec.lang = "en-GB";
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
                var m = { "not-allowed": "Microphone access is not allowed. Enable it in the browser's address bar, or type the text.", "service-not-allowed": "The browser does not allow speech recognition. Type the text.", "no-speech": "I did not hear anything. Tap the microphone again and speak.", "audio-capture": "No microphone found. Type the text.", "network": "Speech recognition requires an internet connection. Type the text." }[e.error];
                if (m)
                    setStatus(m, "is-warn");
            };
            rec.onend = function () {
                listening = false;
                ui();
                update();
                if (!/is-warn/.test(status.className))
                    setStatus(text.value.trim() ? "Done. Review what I understood, then press \u201CAdd\u201D. Tap again to continue." : IDLE);
            };
            try {
                rec.start();
                listening = true;
                ui();
                setStatus(mobile ? "Speak now. When you finish, it will stop automatically after a short pause." : "Speak now. When you finish, tap the microphone again.", "is-on");
            }
            catch (e) {
                setStatus("Speech recognition did not start. Type the text.", "is-warn");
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
                    aiBtn.textContent = "Interpreting\u2026";
                    aiExtract(t).then(function (j) { source = "ai"; render({ data: j.data || {}, questions: j.questions || [], notes: j.notes ? [j.notes] : [], transcript: t }, "ai"); })
                        .catch(function (e) { setStatus("AI refinement failed (" + (e && e.message ? e.message : "hiba") + "). Local interpretation is still available.", "is-warn"); })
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
            setStatus("Added " + n + " items. They are highlighted in yellow below: check them, then mark them \u201CVerified\u201D. You can continue dictating.", "is-ok");
        });
        return box;
    };
})();

const originalParser=(function(){const self={};(function (root, factory) {
    var api = factory();
    if (typeof module === 'object' && module.exports) {
        module.exports = api;
    }
    root.FCVA = root.FCVA || {};
    root.FCVA.speech = api;
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';
    var LT = 'a-z0-9áéíóöőúüű';
    var NB = '(?<![' + LT + '])';
    var LEX = [['milliárd', 1e9, 'm'], ['millió', 1e6, 'm'], ['ezer', 1e3, 'm'], ['száz', 100, 'h'], ['kilencven', 90], ['nyolcvan', 80], ['hetven', 70], ['hatvan', 60],
        ['ötven', 50], ['negyven', 40], ['harminc', 30], ['huszon', 20], ['húsz', 20], ['tizen', 10], ['tíz', 10], ['kilenc', 9], ['nyolc', 8], ['hét', 7], ['hat', 6],
        ['öt', 5], ['négy', 4], ['három', 3], ['kettő', 2], ['két', 2], ['egy', 1], ['másfél', 1.5], ['fél', 0.5]];
    function wordsToNumber(s) {
        s = s.replace(/[\s-]+/g, '');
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
            if (hit[2] === 'h')
                cur = (cur || 1) * 100;
            else if (hit[2] === 'm') {
                total += (cur || 1) * hit[1];
                cur = 0;
            }
            else
                cur += hit[1];
        }
        return any ? total + cur : null;
    }
    var WORD_ALT = LEX.map(function (l) { return l[0]; }).join('|');
    var WORDSEQ = new RegExp('(?<![a-záéíóöőúüű])((?:' + WORD_ALT + ')(?:[\\s-]*(?:' + WORD_ALT + '))*)(?![a-záéíóöőúüű])', 'g');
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
            return String(v).replace('.', ',');
        });
    }
    function normalize(text) {
        var t = ' ' + String(text || '').toLowerCase().replace(/[  ]/g, ' ') + ' ';
        t = t.replace(/[„”"“]/g, ' ');
        t = t.replace(/(\d)[ .](?=\d{3}(?!\d))/g, '$1').replace(/(\d)[ .](?=\d{3}(?!\d))/g, '$1');
        t = t.replace(/(^|[\s(])(kb|cca|ca|dr|pl|stb|ft|kft|bt|zrt|nyrt|kkt|ev|ill|kül|u|ún|ker)\.(?=[\s,-]|$)/g, '$1$2');
        t = t.replace(/(^|\s)([ivx]{1,5})\.(?=\s*ker)/g, '$1$2');
        t = t.replace(/\bkörülbelül\b|\bnagyjából\b|\bmintegy\b|\bkábé\b|\bkb\b/g, ' ');
        t = t.replace(/\bmilla\b|\bmió\b|\bmillio\b/g, 'millió').replace(/\bmilliárdo/g, 'milliárd o');
        t = t.replace(/(milliárd|millió|ezer)(s|t|ot|et|nyi|ra|re|ba|be|ból|ből|os|ös|es|ért|val|vel|nál|nél|ig)(?![a-záéíóöőúüű])/g, '$1 ');
        t = convertWordNumbers(t);
        t = t.replace(/(\d+(?:,\d+)?)\s*millió\s+(\d{1,6})(\s*ezer)?(?![\d,])/g, function (m, a, b2, e) {
            var x = Number(b2) * (e ? 1000 : 1);
            if (!e && (x < 1000 || /^(19|20)\d\d$/.test(b2)))
                return m;
            if (x >= 1e6)
                return m;
            return String(Math.round(Number(a.replace(',', '.')) * 1e6 + x));
        });
        t = t.replace(/(\d)\s*m\s*ft\b/g, '$1 millió ft').replace(/(\d)\s*mrd\b/g, '$1 milliárd').replace(/(\d)\s*e\s*ft\b/g, '$1 ezer ft');
        return t.replace(/\s+/g, ' ');
    }
    var UNIT = { 'milliárd': 1e9, 'millió': 1e6, 'ezer': 1e3 };
    function tokens(cl) {
        var out = [], m, re = /(\d+(?:,\d+)?)(\s*(?:milliárd|millió|ezer))?(\s*(?:forint|ft))?/g;
        while ((m = re.exec(cl))) {
            var raw = m[1], unit = m[2] ? m[2].trim() : '', cur = !!m[3], s = m.index, e = s + m[0].length;
            var before = cl.slice(Math.max(0, s - 1), s), after = cl.slice(e, e + 16);
            if (/[a-záéíóöőúüű]/.test(before))
                continue;
            var n = Number(raw.replace(',', '.'));
            if (!unit && !cur && /^\s*(%|százalék)/.test(after)) {
                out.push({ type: 'pct', v: n, pos: s, end: e });
                continue;
            }
            if (!unit && !cur && /^(19|20)\d\d$/.test(raw)) {
                out.push({ type: 'year', v: n, pos: s, end: e });
                continue;
            }
            if (!unit && !cur && n <= 31 && /^\s*(\.|-?(je|ji|jé|já|án|én|ig)\b)/.test(after))
                continue;
            if (!unit && !cur && /^\s*(hektár|ha\b|db|darab|négyzetméter|nm|m2|m²|év|hónap|fő|szob|kg|kiló|gramm|uncia|nap|bitcoin|btc|éves)/.test(after))
                continue;
            out.push({ type: 'amt', v: n * (UNIT[unit] || 1), raw: n, unit: unit, cur: cur, pos: s, end: e });
        }
        for (var i = out.length - 2; i >= 0; i--) {
            var a = out[i], b = out[i + 1];
            if (a.type !== 'amt' || a.unit || a.cur || a.raw >= 1000)
                continue;
            if (b.type !== 'amt' || !(b.unit || b.inh))
                continue;
            if (/^[\s,-]*(?:(?:és|meg|illetve|valamint|vagy|majd)\s*)?(?:(?:tavalyelőtt|tavaly|idén|azelőtt|(?:19|20)\d\d-?(?:ban|ben|as|es)?)\s*)?$/.test(cl.slice(a.end, b.pos))) {
                a.inh = b.unit || b.inh;
                a.v = a.raw * UNIT[a.inh];
                a.group = b.group || b;
                b.group = b.group || b;
            }
        }
        return out.filter(function (t) { return t.type !== 'amt' || t.unit || t.inh || t.cur || t.raw >= 1000; });
    }
    var ROLE_KW = [
        ['tax', /építményadó|telekadó|kommunális adó|helyi adó|ingatlanadó/g],
        ['vtax', /gépjárműadó|súlyadó|cégautóadó/g],
        ['fee', /értékbecslés|szakértői díj|szakértőnek|értékelés díj|értékelés(e|t)? (\S+ ){0,2}(került|fizettem)/g],
        ['equity', /saját ?tők/g],
        ['hidden', /rejtett tartalék/g],
        ['profit', /nyereség|profit|adózott eredmény|eredmény|hasznot|haszn(a|ot)/g],
        ['dividend', /osztalék/g],
        ['income', /fizetés(em|t)?|\bbér(em|t)?\b|jövedelm|keres(ek|ünk)|bevétel|nyugdíj(am)?\b/g],
        ['value', /(?<![a-záéíóöőúüű])ér(?![a-záéíóöőúüű])|értéke|értékű|érő|értékben|vettem|megér/g]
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
        hits.forEach(function (h) { if (h.role !== 'value')
            types[h.role] = 1; });
        var only = Object.keys(types).length === 1 ? Object.keys(types)[0] : null;
        toks.forEach(function (t) {
            if (t.type !== 'amt')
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
            t.role = best ? best.role : (defRole === 'auto' ? (only || 'value') : defRole);
        });
    }
    function E(re, cat, kind, noun, pri) { return { re: new RegExp(NB + '(?:' + re + ')', 'g'), cat: cat, kind: kind, noun: noun, pri: pri || 0 }; }
    var ENTRIES = [
        E('nyaraló', 'realEstate', 'udulo', 'nyaraló'), E('üdülő', 'realEstate', 'udulo', 'üdülő'), E('hétvégi ház|víkendház', 'realEstate', 'udulo', 'hétvégi ház'),
        E('lakóház', 'realEstate', 'lakas', 'lakóház'), E('családi ház', 'realEstate', 'lakas', 'családi ház'), E('lakás', 'realEstate', 'lakas', 'lakás'),
        E('villá|villa(?![a-z])', 'realEstate', 'lakas', 'villa'), E('penthouse', 'realEstate', 'lakas', 'penthouse lakás'), E('apartman', 'realEstate', 'lakas', 'apartman'),
        E('sorház', 'realEstate', 'lakas', 'sorház'), E('ikerház', 'realEstate', 'lakas', 'ikerház'),
        E('ház(?!as|tart|i(?![a-záéíóöőúüű])|hoz|tól)', 'realEstate', 'lakas', 'ház'),
        E('telek|telk(?=e|ü)', 'realEstate', 'telek', 'telek'), E('szántó', 'realEstate', 'termofold', 'szántó'), E('termőföld', 'realEstate', 'termofold', 'termőföld'),
        E('föld(?=em|et|ek|jeim|terület|ünk|(?![a-záéíóöőúüű]))', 'realEstate', 'termofold', 'földterület'), E('hektár', 'realEstate', 'termofold', 'földterület', -1),
        E('erdő', 'realEstate', 'termofold', 'erdő'), E('legelő', 'realEstate', 'termofold', 'legelő'), E('gyümölcsös', 'realEstate', 'termofold', 'gyümölcsös'),
        E('szőlőbirtok|szőlő(?=m|t|nk|(?![a-záéíóöőúüű]))', 'realEstate', 'termofold', 'szőlő'), E('tany(a|á)', 'realEstate', 'egyeb', 'tanya'),
        E('garázs|teremgarázs', 'realEstate', 'garazs_uzlet', 'garázs'), E('parkolóhely|beálló', 'realEstate', 'garazs_uzlet', 'parkolóhely'),
        E('üzlethelyiség', 'realEstate', 'garazs_uzlet', 'üzlethelyiség'), E('irodá|iroda(?!ház)', 'realEstate', 'garazs_uzlet', 'iroda'), E('rendelő', 'realEstate', 'garazs_uzlet', 'rendelő'),
        E('bérház', 'realEstate', 'ipari', 'bérház'), E('irodaház', 'realEstate', 'ipari', 'irodaház'), E('csarnok', 'realEstate', 'ipari', 'csarnok'),
        E('raktár', 'realEstate', 'ipari', 'raktár'), E('telephely', 'realEstate', 'ipari', 'telephely'), E('ingatlan', 'realEstate', 'egyeb', 'ingatlan', -1),
        E('bmw', 'movables', 'jarmu', 'BMW', 2), E('mercedes|merci', 'movables', 'jarmu', 'Mercedes', 2), E('audi', 'movables', 'jarmu', 'Audi', 2), E('tesla', 'movables', 'jarmu', 'Tesla', 2),
        E('porsche', 'movables', 'jarmu', 'Porsche', 2), E('volvo', 'movables', 'jarmu', 'Volvo', 2), E('toyota', 'movables', 'jarmu', 'Toyota', 2), E('lexus', 'movables', 'jarmu', 'Lexus', 2),
        E('skod|škod', 'movables', 'jarmu', 'Skoda', 2), E('volkswagen|vw(?![a-z])', 'movables', 'jarmu', 'Volkswagen', 2), E('range rover', 'movables', 'jarmu', 'Range Rover', 2),
        E('land rover', 'movables', 'jarmu', 'Land Rover', 2), E('ferrari', 'movables', 'jarmu', 'Ferrari', 2), E('lamborghini', 'movables', 'jarmu', 'Lamborghini', 2),
        E('bentley', 'movables', 'jarmu', 'Bentley', 2), E('maserati', 'movables', 'jarmu', 'Maserati', 2), E('jaguar', 'movables', 'jarmu', 'Jaguar', 2), E('ford(?![a-z])', 'movables', 'jarmu', 'Ford', 2),
        E('opel', 'movables', 'jarmu', 'Opel', 2), E('suzuki', 'movables', 'jarmu', 'Suzuki', 2), E('kia(?![a-z])', 'movables', 'jarmu', 'Kia', 2), E('hyundai', 'movables', 'jarmu', 'Hyundai', 2),
        E('mazda', 'movables', 'jarmu', 'Mazda', 2), E('honda', 'movables', 'jarmu', 'Honda', 2), E('nissan', 'movables', 'jarmu', 'Nissan', 2), E('peugeot', 'movables', 'jarmu', 'Peugeot', 2),
        E('renault', 'movables', 'jarmu', 'Renault', 2), E('dacia', 'movables', 'jarmu', 'Dacia', 2), E('cupra|seat(?![a-z])', 'movables', 'jarmu', 'Cupra', 2),
        E('mini(?![a-záéíóöőúüű])|minim(?![a-z])|minit(?![a-z])', 'movables', 'jarmu', 'Mini', 2), E('fiat', 'movables', 'jarmu', 'Fiat', 2), E('citro[eë]n', 'movables', 'jarmu', 'Citroën', 2),
        E('alfa romeo', 'movables', 'jarmu', 'Alfa Romeo', 2), E('jeep', 'movables', 'jarmu', 'Jeep', 2), E('rolls.?royce', 'movables', 'jarmu', 'Rolls-Royce', 2), E('aston martin', 'movables', 'jarmu', 'Aston Martin', 2),
        E('mclaren', 'movables', 'jarmu', 'McLaren', 2), E('cadillac', 'movables', 'jarmu', 'Cadillac', 2), E('chevrolet', 'movables', 'jarmu', 'Chevrolet', 2), E('polestar', 'movables', 'jarmu', 'Polestar', 2),
        E('byd(?![a-z])', 'movables', 'jarmu', 'BYD', 2), E('smart(?![a-z])', 'movables', 'jarmu', 'Smart', 2), E('subaru', 'movables', 'jarmu', 'Subaru', 2), E('mitsubishi', 'movables', 'jarmu', 'Mitsubishi', 2), E('harley', 'movables', 'jarmu', 'Harley-Davidson', 2), E('ducati', 'movables', 'jarmu', 'Ducati', 2),
        E('autó(?!mat|pály|busz|szerel)', 'movables', 'jarmu', 'autó'), E('kocsi', 'movables', 'jarmu', 'autó'), E('terepjáró', 'movables', 'jarmu', 'terepjáró'),
        E('motorkerékpár', 'movables', 'jarmu', 'motorkerékpár'), E('motor(?!os|csónak|ja(?![a-z])|kerékpár)', 'movables', 'jarmu', 'motor'), E('jacht|yacht', 'movables', 'jarmu', 'jacht', 1),
        E('vitorlás', 'movables', 'jarmu', 'vitorlás', 1), E('motorcsónak', 'movables', 'jarmu', 'motorcsónak', 1), E('hajó', 'movables', 'jarmu', 'hajó'),
        E('repülőgép|repülő(?!tér)', 'movables', 'jarmu', 'repülőgép'), E('helikopter', 'movables', 'jarmu', 'helikopter'), E('lakóautó', 'movables', 'jarmu', 'lakóautó', 1), E('lakókocsi', 'movables', 'jarmu', 'lakókocsi', 1),
        E('festmény', 'movables', 'mutargy', 'festmény'), E('szobor', 'movables', 'mutargy', 'szobor'), E('műtárgy', 'movables', 'mutargy', 'műtárgy'), E('grafik', 'movables', 'mutargy', 'grafika'),
        E('műalkotás', 'movables', 'mutargy', 'műalkotás'), E('óragyűjtemény', 'movables', 'gyujtemeny', 'óragyűjtemény', 1), E('borgyűjtemény|bora(im|ink)|borpincé', 'movables', 'gyujtemeny', 'borgyűjtemény', 1),
        E('bélyeg', 'movables', 'gyujtemeny', 'bélyeggyűjtemény'), E('gyűjtemény', 'movables', 'gyujtemeny', 'gyűjtemény'),
        E('ékszer', 'movables', 'ekszer', 'ékszer'), E('gyűrű', 'movables', 'ekszer', 'gyűrű'), E('nyaklánc', 'movables', 'ekszer', 'nyaklánc'), E('karkötő', 'movables', 'ekszer', 'karkötő'),
        E('fülbevaló', 'movables', 'ekszer', 'fülbevaló'), E('karór', 'movables', 'ekszer', 'karóra'), E('rolex', 'movables', 'ekszer', 'Rolex óra', 1), E('patek', 'movables', 'ekszer', 'Patek Philippe óra', 1),
        E('tbsz|tartós befektetési', 'financial', 'tbsz', 'TBSZ', 2), E('máp ?plusz|mápplusz|máp\\+', 'financial', 'allampapir', 'MÁP Plusz', 2), E('pmáp', 'financial', 'allampapir', 'PMÁP', 2),
        E('bónusz', 'financial', 'allampapir', 'Bónusz Magyar Állampapír', 2), E('babakötvény', 'financial', 'allampapir', 'babakötvény', 2), E('állampapír', 'financial', 'allampapir', 'állampapír', 1),
        E('kincstárjegy', 'financial', 'allampapir', 'kincstárjegy', 1), E('kötvény', 'financial', 'allampapir', 'kötvény'),
        E('befektetési jegy|befektetési alap|alapjegy', 'financial', 'befalap', 'befektetési jegy', 1), E('etf', 'financial', 'befalap', 'ETF', 1),
        E('részvény', 'financial', 'ertekpapir', 'részvény'), E('értékpapír', 'financial', 'ertekpapir', 'értékpapír'), E('portfóli', 'financial', 'ertekpapir', 'értékpapír-portfólió'),
        E('bitcoin|btc', 'financial', 'kripto', 'bitcoin', 1), E('ethereum', 'financial', 'kripto', 'ethereum', 1), E('kript', 'financial', 'kripto', 'kriptoeszköz'),
        E('aranyrúd|aranyrud|aranytömb|aranyérm|befektetési arany', 'financial', 'nemesfem', 'befektetési arany', 1), E('arany(?!ékszer|gyűrű|lánc|óra|ér|os)', 'financial', 'nemesfem', 'arany'),
        E('ezüstrúd|ezüst(?!ékszer)', 'financial', 'nemesfem', 'ezüst'), E('nemesfém', 'financial', 'nemesfem', 'nemesfém'), E('gyémánt|drágakő', 'financial', 'nemesfem', 'drágakő'),
        E('életbiztosítás', 'financial', 'biztositas', 'életbiztosítás', 1), E('nyugdíjbiztosítás', 'financial', 'biztositas', 'nyugdíjbiztosítás', 1), E('unit.?linked', 'financial', 'biztositas', 'unit-linked biztosítás', 1),
        E('biztosítás', 'financial', 'biztositas', 'biztosítás'), E('készpénz|cash|párnacih', 'financial', 'keszpenz', 'készpénz'),
        E('bankszámla|bankszámlá|folyószámla|folyószámlá', 'financial', 'bank', 'bankszámla'), E('számla|számlá', 'financial', 'bank', 'bankszámla', -1), E('betét', 'financial', 'bank', 'betét'),
        E('megtakarítás', 'financial', 'bank', 'megtakarítás', -1), E('bankban', 'financial', 'bank', 'bankszámla', -1),
        E('otp(?!.{0,3}részvény)', 'financial', 'bank', 'OTP-számla', 2), E('revolut', 'financial', 'bank', 'Revolut-számla', 2), E('erste', 'financial', 'bank', 'Erste-számla', 2),
        E('k&h|k és h', 'financial', 'bank', 'K&H-számla', 2), E('unicredit', 'financial', 'bank', 'UniCredit-számla', 2), E('raiffeisen', 'financial', 'bank', 'Raiffeisen-számla', 2),
        E('cib', 'financial', 'bank', 'CIB-számla', 2), E('mbh|takarékbank', 'financial', 'bank', 'MBH-számla', 2), E('gránit', 'financial', 'bank', 'Gránit-számla', 2),
        E('haszonélvezet', 'other', 'jog', 'haszonélvezeti jog'), E('használati jog', 'other', 'jog', 'használati jog'), E('opció', 'other', 'opcio', 'opciós jog'),
        E('egyéni vállalkoz', 'other', 'ev', 'egyéni vállalkozói vagyon')
    ];
    var CO_RE = new RegExp(NB + '(?:kft|bt|zrt|nyrt|kkt)(?![a-záéíóöőúüű])|' + NB + 'cég(?!es)|' + NB + 'társaság(om|unk|omban|ban|nak|ot)?(?![a-záéíóöőúüű])|üzletrész|holding|' + NB + 'vállalkozás(om|unk)', 'g');
    var DEBT_RE = new RegExp(NB + '(?:jelzálog|hitel(?!kártya)|kölcsön(?!ad|t ad|be ad|öz)|tartoz(om|unk|ok|ás|ásom|ásunk)|lízing|részletre|részletfizetés|adósság|végrehajt)', '');
    var RECV_RE = /kölcsön ?ad(tam|tunk)|ad(tam|tunk) kölcsön|tartozik nekem|tartoznak nekem|követelés|tagi kölcsön|kint van (\S+ ){0,2}kölcsön/;
    var COMPANY_ASSET_RE = /céges (autó|kocsi|ingatlan|lakás|iroda|telek|ház)|cég(em|ünk)? nevén|a cégé(?![a-z])|cég tulajdon|cégnek van|a kft nevén/;
    var REL_RE = /feleség|férj|házastárs|nejem|fiam|fiunk|lányom|lányunk|gyerek|gyermek|testvér|bátyám|öcsém|nővérem|húgom|apám|anyám|szüleim|édesap|édesany|unoká/;
    var FOREIGN_RE = /külföld|horvát|osztrák|ausztri|spanyol|olasz|görög|német(?!h)|francia|dubaj|dubai|amerik|london|bécs|szlovák|román|szerb|svájc|portugál|ciprus|máltá|málta|thaiföld|floridá|isztriá|isztria/;
    var CITIES = { budapest: 'Budapest', debrecen: 'Debrecen', szeged: 'Szeged', 'pécs': 'Pécs', 'győr': 'Győr', miskolc: 'Miskolc', balaton: 'Balaton', 'siófok': 'Siófok', tihany: 'Tihany',
        sopron: 'Sopron', eger: 'Eger', 'kecskemét': 'Kecskemét', 'székesfehérvár': 'Székesfehérvár', 'veszprém': 'Veszprém', 'nyíregyház': 'Nyíregyháza', szentendre: 'Szentendre',
        'budaörs': 'Budaörs', 'érd': 'Érd', 'gödöllő': 'Gödöllő', 'zamárd': 'Zamárdi', keszthely: 'Keszthely', 'hévíz': 'Hévíz', 'balatonfüred': 'Balatonfüred', 'fonyód': 'Fonyód', 'szombathely': 'Szombathely', 'zalaegerszeg': 'Zalaegerszeg', 'velence': 'Velence', 'szentendr': 'Szentendre' };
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
    function titleWord(w) { return w.split('-').map(cap).join('-'); }
    var STOP = /^(a|az|egy|van|volt|nekem|enyém|is|meg|és|még|ez|ezt|egyik|másik|kb|plusz|továbbá|valamint|kis|nagy)$/;
    var ADJ_STOP = /^(évi|havi|napi|heti|egyetlen|egyedüli|közös|saját|további|régi|új|kb|mi|ami|ahol|amibe|azt)$/;
    function labelFor(cl, h) {
        var noun = h.en.noun, pre = '';
        if (cl.charAt(h.pos - 1) === '-') {
            var w = cl.slice(0, h.pos - 1).match(/([a-záéíóöőúüű]+)$/);
            if (w)
                pre = titleWord(w[1]) + '-';
        }
        else {
            var words = cl.slice(0, h.pos).trim().split(/\s+/), adj = [];
            for (var i = words.length - 1; i >= 0 && adj.length < 2; i--) {
                var x = words[i];
                if (/^[ivx]{1,5}$/.test(x) && adj.length) {
                    adj.unshift(x.toUpperCase() + '.');
                    continue;
                }
                if (/^[a-záéíóöőúüű-]{3,}i$/.test(x) && !ADJ_STOP.test(x))
                    adj.unshift(x);
                else
                    break;
            }
            if (adj.length)
                pre = adj.join(' ') + ' ';
        }
        if (h.en.cat === 'movables' && h.en.kind === 'jarmu' && /^[A-Z]/.test(noun)) {
            var rest = cl.slice(h.end).replace(/^[a-záéíóöőúüű]{0,3}(?=\s|$)/, '');
            var mm = rest.match(/^\s*([a-z]{0,2}\d{1,3}[a-z]?|octavia|superb|kodiaq|cayenne|panamera|macan|golf|passat|tiguan|touareg|model [3sxy]|rav4|corolla|camry|glc|gle|gls|[gecs]-?class|[gecs] osztály)(?=-|\s|,|$|[a-záéíóöőúüű]{1,4}(?![a-z]))/);
            if (mm)
                noun += ' ' + (/\d/.test(mm[1]) && mm[1].length <= 5 ? mm[1].toUpperCase() : titleWord(mm[1]));
        }
        var city = '';
        var cm = cl.slice(h.end, h.end + 40).match(/^\s*(?:[a-záéíóöőúüű]+\s+){0,3}?([a-záéíóöőúüű]+)(en|ön|on|ban|ben|n)(?![a-záéíóöőúüű])/);
        if (cm) {
            var stem = cm[1].replace(/é$/, 'e').replace(/á$/, 'a');
            var key = Object.keys(CITIES).sort(function (x, y) { return y.length - x.length; }).find(function (k) { return stem === k || stem.indexOf(k) === 0; });
            if (key && !pre)
                city = CITIES[key];
        }
        var label = cap((pre + noun).trim());
        if (/^[a-z]/.test(noun) && pre && /^[a-z]/.test(pre))
            label = cap(pre + noun);
        return city ? label + ', ' + city : label;
    }
    function companyName(cl) {
        var m = cl.match(/((?:[a-z0-9áéíóöőúüű&+.-]+\s+){0,3})(kft|bt|zrt|nyrt|kkt)(?![a-záéíóöőúüű])/);
        if (!m)
            return null;
        var words = m[1].trim().split(/\s+/).filter(Boolean).filter(function (w) { return !STOP.test(w) || w === 'kis' || w === 'nagy'; });
        while (words.length && STOP.test(words[0]) && words.length > 1 && !(words[0] === 'kis' || words[0] === 'nagy'))
            words.shift();
        words = words.filter(function (w) { return !/^(a|az|egy|van|volt|nekem|enyém|is|meg|és|még)$/.test(w); }).slice(-2);
        var suf = { kft: 'Kft.', bt: 'Bt.', zrt: 'Zrt.', nyrt: 'Nyrt.', kkt: 'Kkt.' }[m[2]];
        return { name: words.length ? words.map(titleWord).join(' ') + ' ' + suf : suf, explicit: words.length > 0 };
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
        var L = 'a-z0-9áéíóöőúüű';
        return t
            .replace(new RegExp('\\s(van|vannak|volt|lett|örököltem|vettem|vettünk)\\s(?=(?:(?:egy|még|két|három|négy|öt|olyan|kb)(?![' + L + '])|\\d))', 'g'), ' . $1 ')
            .replace(new RegExp('([' + L + ']+(om|em|öm|am|unk|ünk|m|nk))\\s(van|vannak)\\s(?=(?:(?:a|az|és|egy|plusz|van|meg|valamint|aztán|továbbá|nekem|ezen|emellett)\\s|\\d))', 'g'), '$1 $3 . ')
            .replace(new RegExp('\\s(a|az)\\s(?=([' + L + '&-]+\\s){0,2}(kft|bt|zrt|nyrt|kkt)(?![' + L + ']))', 'g'), ' . $1 ')
            .replace(new RegExp('\\s(a|az)\\s(?=(cég|bankban|számlám|feleségem nevén|férjem nevén|fiam|lányom)(?![' + L + ']|em|ünk))', 'g'), ' . $1 ')
            .replace(new RegExp('\\s(?=(továbbá|ezenkívül|emellett|aztán)\\s)', 'g'), ' . ');
    }
    function splitClauses(t) {
        var re = new RegExp('[.;!?\\n]+|,(?!\\s*(?:\\d|tavaly|idén|azelőtt|előtte|utána))|(?<![a-záéíóöőúüű])(?:és|valamint|plusz|illetve|továbbá|ezenkívül|emellett|aztán|ezen kívül)(?![a-záéíóöőúüű])(?!\\s*\\d)', 'g');
        return t.split(re).filter(function (s) { return s && s.trim(); }).map(function (s) { return ' ' + s.trim() + ' '; });
    }
    function parse(text) {
        var t = normalize(text);
        var data = { subject: {}, realEstate: [], companies: [], financial: [], movables: [], other: [], debts: [], reductions: {} };
        var notes = [], questions = [];
        var married = /feleség|férj(?!fi)|házas vagyok|házastárs|nejem|házasságban/.test(t);
        if (married)
            data.subject.married = true;
        if (/külföldi (adóügyi )?illetőség|külföldön élek|nem vagyok magyar adó/.test(t))
            data.subject.residency = 'kulfoldi';
        var last = null, lastOf = {}, placeholders = [];
        function push(cat, item, clIdx) {
            placeholders = placeholders.filter(function (p) {
                if (p.cat === cat && clIdx - p.cl <= 2 && p.item.value == null && p.item.amount == null && (cat !== 'movables' || p.item.kind === item.kind)) {
                    var arr = data[cat];
                    arr.splice(arr.indexOf(p.item), 1);
                    return false;
                }
                return true;
            });
            data[cat].push(item);
            last = { cat: cat, item: item };
            lastOf[cat] = item;
            if (cat === 'movables' && item.kind === 'jarmu')
                lastOf.vehicle = item;
        }
        function applyOwn(item, cl, h) {
            if (/felügyelet/.test(cl)) {
                if (item.ownerType === 'gyermek')
                    item.custody = /egyedül|egyedüli/.test(cl) ? 'egyedul' : 'kozos';
                return;
            }
            if (/(fi(am|unk)|lány(om|unk)|gyerek(em|ünk|eim)|gyermek(em|ünk)|kiskorú)(\s+\S+){0,2}\s+(nevén|nevére)|(fiam|lányom|gyerekem|gyermekem|fiunk|lányunk)(nak|nek) (ajándékoz|ad(tam|tuk)|írattam)|ajándékoztam (a )?(fiam|lányom|gyerekem)nak/.test(cl)) {
                item.ownerType = 'gyermek';
                item.custody = /egyedül|egyedüli/.test(cl) ? 'egyedul' : 'kozos';
                data.subject.hasMinorChild = true;
                return;
            }
            var plural = h && /(unk|ünk|nk)$/.test(h.word) && married;
            if (/közös(en|ek|ünk|t)?(?![a-záéíóöőúüű])|feleségemmel|férjemmel|házastársammal|nejemmel|feleségem és én|férjem és én|mindkettőnk/.test(cl) || plural) {
                item.ownerType = 'kozos';
                data.subject.married = true;
                married = true;
                if (!item.registeredTo)
                    item.registeredTo = 'nincs';
            }
            if (/(feleségem|férjem|házastársam|nejem) nevén|(feleségem|férjem|házastársam|nejem) nevére/.test(cl)) {
                item.ownerType = 'kozos';
                item.registeredTo = 'hazastars';
                data.subject.married = true;
                married = true;
            }
            else if (/(az )?én nevemen|a nevemen|nevemre/.test(cl) && item.ownerType === 'kozos')
                item.registeredTo = 'en';
            if (item.ownerType !== 'kozos' && h && h.cat !== 'companies') {
                var fp = fractionPct(cl);
                var pc = tokens(cl).filter(function (x) { return x.type === 'pct'; });
                if (pc.length && /ban|ben|részben|arányban|tulajdon/.test(cl))
                    item.share = pc[0].v;
                else if (fp != null && fp < 100 && /testvér|bátyám|öcsém|nővérem|húgom|apám|anyám|szüleim|társtulajdon|üzlettárs|barát|fele-fele|résztulajdon|arányban/.test(cl))
                    item.share = fp;
            }
            if (h && h.cat === 'movables' && /befektetés(ként|i cél)|vállalkozási célra|bérbe ad/.test(cl))
                item.personalUse = false;
        }
        var cls = splitClauses(presegment(t));
        var NEG = /(?<![a-záéíóöőúüű])(nincs(en)?|nincsenek|sincs(en)?|sincsenek|nem (vettünk|vettem|tartozom|tartozunk|rendelkez|vagyok adós)|semmi(lyen)?|egyáltalán nincs)(?![a-záéíóöőúüű])/;
        cls.forEach(function (cl, ci) {
            if (NEG.test(cl) && !/(\d|millió|milliárd)/.test(cl))
                return;
            var toks = tokens(cl);
            var amts = toks.filter(function (x) { return x.type === 'amt'; });
            var pcts = toks.filter(function (x) { return x.type === 'pct'; });
            if (COMPANY_ASSET_RE.test(cl) && !/(kft|bt|zrt|cég)\S*\s+(\d|\S+%)|százalék|%|részesedés|üzletrész/.test(cl) && !RECV_RE.test(cl)) {
                notes.push('A cég nevén lévő vagyonelemet kihagytam: az a cég vagyona, a részesedés értékében jelenik meg.');
                return;
            }
            if (RECV_RE.test(cl)) {
                assignRoles(cl, toks, 'value');
                var va = amts.filter(function (a) { return a.role === 'value'; });
                var it = { kind: 'kovetel', label: /tagi kölcsön|cég/.test(cl) ? 'Tagi kölcsön (követelés)' : 'Kölcsön (követelés)' };
                if (va.length)
                    it.value = va[0].v;
                applyOwn(it, cl, null);
                push('financial', it, ci);
                if (!va.length)
                    placeholders.push({ cat: 'financial', item: it, cl: ci });
                return;
            }
            if (DEBT_RE.test(cl)) {
                assignRoles(cl, toks, 'value');
                var dv = amts.filter(function (a) { return a.role === 'value'; });
                var kind = /részlet/.test(cl) ? 'c' : /adótartoz|végrehajt|bíróság|ítélet|határozat|tartásdíj/.test(cl) ? 'a' : 'b';
                var label = /jelzálog/.test(cl) ? 'Jelzáloghitel' : /lakáshitel/.test(cl) ? 'Lakáshitel' : /személyi kölcsön/.test(cl) ? 'Személyi kölcsön' : /lízing/.test(cl) ? 'Lízing' :
                    /adótartoz/.test(cl) ? 'Adótartozás' : kind === 'c' ? 'Részletvétel' : /hitel/.test(cl) ? 'Hitel' : /kölcsön/.test(cl) ? 'Kölcsön' : 'Tartozás';
                var d = { kind: kind, label: label };
                if (dv.length)
                    d.amount = dv[0].v;
                var dh = { cat: 'debts', word: (cl.match(/(hitel|kölcsön|tartozás)[a-záéíóöőúüű]*/) || [''])[0] };
                applyOwn(d, cl, dh);
                push('debts', d, ci);
                if (!dv.length)
                    questions.push('Mennyi a(z) ' + label.toLowerCase() + ' fennálló összege a fordulónapon?');
                return;
            }
            var hits = findEntries(cl);
            var coHit = CO_RE.test(cl);
            CO_RE.lastIndex = 0;
            var stockHit = hits.some(function (h) { return h.en.kind === 'ertekpapir'; });
            if (coHit && !stockHit) {
                assignRoles(cl, toks, 'value');
                var cn = companyName(cl);
                var co = null;
                if ((!cn || !cn.explicit) && lastOf.companies)
                    co = lastOf.companies;
                if (cn && cn.explicit && lastOf.companies && lastOf.companies.label === cn.name)
                    co = lastOf.companies;
                if (cn && cn.explicit && lastOf.companies && lastOf.companies.label === 'Társasági részesedés' && ci - (lastOf.companies._cl || 0) <= 2) {
                    co = lastOf.companies;
                    co.label = cn.name;
                }
                var isNew = !co;
                if (isNew)
                    co = { label: cn ? cn.name : 'Társasági részesedés' };
                Object.defineProperty(co, '_cl', { value: ci, writable: true, enumerable: false });
                if (/nyrt|tőzsd/.test(cl))
                    co.listed = true;
                if (/holding/.test(cl))
                    notes.push('Holdingtársaságnál a kalkulátorban ellenőrizze az értékelési módot (holding, összevont beszámoló nélkül).');
                fillCompany(co, cl, toks);
                if (isNew)
                    push('companies', co, ci);
                else {
                    last = { cat: 'companies', item: co };
                }
                hits.filter(function (h) { return h.en.cat !== 'realEstate' && h.en.cat !== 'movables'; }).length;
                return;
            }
            if (hits.length) {
                assignRoles(cl, toks, 'value');
                var groups = [];
                hits.forEach(function (h) {
                    var g = groups.find(function (x) { return x.cat === h.en.cat && x.kind === h.en.kind && (h.en.cat !== 'movables' || h.en.kind !== 'jarmu' || x.hits.length === 0 || x.hits.every(function (y) { return !/^[A-Z]/.test(y.en.noun) || !/^[A-Z]/.test(h.en.noun); })); });
                    if (g && (h.en.cat === 'financial' || h.en.cat === 'realEstate' ? g.kind === h.en.kind : true) && !(h.en.cat === 'movables' && h.en.kind === 'jarmu' && /^[A-Z]/.test(h.en.noun) && g.hits.some(function (y) { return /^[A-Z]/.test(y.en.noun); })))
                        g.hits.push(h);
                    else
                        groups.push({ cat: h.en.cat, kind: h.en.kind, hits: [h] });
                });
                var vals = amts.filter(function (a) { return a.role === 'value'; });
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
                    if (g.cat === 'realEstate') {
                        item.valueMethod = /értékbecsl|szakértő/.test(cl) ? 'szakertoi' : 'egyeb';
                        if (FOREIGN_RE.test(cl)) {
                            item.kind = 'kulfoldi';
                            item.valueMethod = 'kulfoldi';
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
            assignRoles(cl, toks, 'auto');
            var valAmts = amts.filter(function (a) { return a.role === 'value'; });
            if (valAmts.length && last && ['realEstate', 'financial', 'movables', 'other'].indexOf(last.cat) >= 0 && last.item.value != null &&
                /(?<![a-záéíóöőúüű])(a|az) (másik|harmadik|negyedik|második|utolsó)|még egy|meg egy|egy másik/.test(cl)) {
                var clone = { kind: last.item.kind, label: last.item.label.replace(/ \d+$/, '') + ' 2', value: valAmts[0].v };
                if (last.item.valueMethod)
                    clone.valueMethod = last.item.valueMethod;
                ['ownerType', 'registeredTo', 'share', 'custody'].forEach(function (k) { if (last.item[k] != null)
                    clone[k] = last.item[k]; });
                if (last.item.label && !/ 1$/.test(last.item.label))
                    last.item.label += ' 1';
                clone.label = last.item.label.replace(/ \d+$/, '') + ' ' + (data[last.cat].filter(function (x) { return x.kind === clone.kind; }).length + 1);
                push(last.cat, clone, ci);
                return;
            }
            if (last)
                applyOwn(last.item, cl, { cat: last.cat, word: '' });
            if (pcts.length && last && last.cat === 'companies') {
                if (REL_RE.test(cl))
                    last.item.relativesPct = Math.min(100, (last.item.relativesPct || 0) + pcts[0].v);
                else if (last.item.sharePct == null)
                    last.item.sharePct = pcts[0].v;
            }
            var profitTok = amts.filter(function (a) { return a.role === 'profit'; });
            if (profitTok.length && lastOf.companies)
                setYears(lastOf.companies, cl, toks, profitTok);
            amts.forEach(function (a) {
                if (a.role === 'equity' && lastOf.companies)
                    lastOf.companies.equity = a.v;
                else if (a.role === 'hidden' && lastOf.companies)
                    lastOf.companies.hiddenReserve = a.v;
                else if (a.role === 'value' && last && last.cat !== 'companies' && last.item.value == null && last.cat !== 'debts')
                    last.item.value = a.v;
                else if (a.role === 'value' && last && last.cat === 'debts' && last.item.amount == null)
                    last.item.amount = a.v;
                else if (a.role === 'value' && last && last.cat === 'companies' && last.item.directValue == null && last.item.marketValue == null && !/saját|tők|eredmény|nyereség/.test(cl))
                    setCompanyValue(last.item, a.v);
                else
                    modifierAmount(a, cl);
            });
        });
        function modifierAmount(a, cl) {
            if (a.role === 'tax') {
                if (lastOf.realEstate)
                    lastOf.realEstate.localTaxPaid = a.v;
                else
                    notes.push('A helyi adót nem tudtam ingatlanhoz kötni; adja meg az ingatlannál.');
            }
            else if (a.role === 'vtax') {
                if (lastOf.vehicle)
                    lastOf.vehicle.vehicleTaxPaid = a.v;
                else
                    notes.push('A gépjárműadót nem tudtam járműhöz kötni; adja meg a járműnél.');
            }
            else if (a.role === 'fee')
                data.reductions.valuationFeePaid = a.v;
        }
        function setCompanyValue(co, v) { if (co.listed)
            co.marketValue = v;
        else {
            co.method = 'ertekeles';
            co.directValue = v;
        } }
        function setYears(co, cl, toks, profitTok) {
            var years = toks.filter(function (x) { return x.type === 'year'; });
            var list = profitTok.map(function (a, i) {
                var y = null;
                years.forEach(function (yt) { if (yt.end <= a.pos && a.pos - yt.end < 25)
                    y = yt.v; });
                if (y == null) {
                    var pre = cl.slice(Math.max(0, a.pos - 25), a.pos), rel = pre.match(/tavalyelőtt|azelőtt|tavaly|idén|idei/g);
                    if (rel) {
                        var w = rel[rel.length - 1];
                        y = w === 'tavalyelőtt' ? -2 : w === 'azelőtt' ? -3 : w === 'tavaly' ? -1 : 0;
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
            var pc = toks.filter(function (x) { return x.type === 'pct'; });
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
            var amts = toks.filter(function (x) { return x.type === 'amt'; });
            var prof = amts.filter(function (a) { return a.role === 'profit'; });
            if (prof.length)
                setYears(co, cl, toks, prof);
            amts.forEach(function (a) {
                if (a.role === 'equity')
                    co.equity = a.v;
                else if (a.role === 'hidden')
                    co.hiddenReserve = a.v;
                else if (a.role === 'value')
                    setCompanyValue(co, a.v);
                else
                    modifierAmount(a, cl);
            });
            if (/(?<![a-záéíóöőúüű])ő(?![a-záéíóöőúüű])|ideje|alapítottuk|alapítottam/.test(cl) && /(1|2|3|egy|két|három) éve|tavaly alapít|idén alapít/.test(cl))
                co.method = 'fiatal';
        }
        ['realEstate', 'financial', 'movables', 'other'].forEach(function (k) {
            data[k].forEach(function (it) { if (it.value == null)
                questions.push('Mennyit ér: ' + (it.label || 'tétel') + '?'); });
        });
        data.companies.forEach(function (c) {
            if (c.listed && c.marketValue == null)
                questions.push('Mennyi a(z) ' + c.label + ' részesedés piaci értéke?');
            else if (!c.listed && c.directValue == null && c.equity == null)
                questions.push('Mennyi a(z) ' + c.label + ' saját tőkéje az utolsó lezárt beszámolóban?');
            if (!c.listed && c.directValue == null && !c.years && !(c.equity != null && c.equity <= 100e6))
                questions.push('Mennyi volt a(z) ' + c.label + ' adózott eredménye az utolsó 1–3 lezárt évben?');
            if (!c.listed && c.directValue == null && c.sharePct == null)
                questions.push('Hány százalék a részesedése a(z) ' + c.label + '-ben?');
        });
        Object.keys(data).forEach(function (k) {
            if (Array.isArray(data[k]) && !data[k].length)
                delete data[k];
            else if (!Array.isArray(data[k]) && !Object.keys(data[k]).length)
                delete data[k];
        });
        return { data: data, questions: questions.slice(0, 5), notes: notes.filter(function (n, i, a) { return a.indexOf(n) === i; }), transcript: String(text || '').trim() };
    }
    function count(r) {
        var d = r.data || {}, n = 0;
        ['realEstate', 'companies', 'financial', 'movables', 'other', 'debts'].forEach(function (k) { n += (d[k] || []).length; });
        return n;
    }
    function ft(v) { return String(Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' Ft'; }
    function mft(v) { return (Math.round(v / 1e5) / 10).toString().replace('.', ',') + ' M'; }
    var OWNTXT = function (it) {
        if (it.ownerType === 'kozos')
            return 'házastársi közös vagyon' + (it.registeredTo === 'hazastars' ? ' (házastárs nevén)' : '');
        if (it.ownerType === 'gyermek')
            return 'kiskorú gyermek vagyona';
        if (it.share != null && it.share < 100)
            return String(it.share).replace('.', ',') + '% tulajdoni hányad';
        return '';
    };
    function describe(r) {
        var d = r.data || {}, rows = [];
        var CAT = { realEstate: 'Ingatlan', financial: 'Pénzügyi vagyon', movables: 'Ingóság', other: 'Egyéb vagyon' };
        if (d.subject && d.subject.married)
            rows.push(['Családi állapot', 'házas (van házastársi közös vagyon)']);
        if (d.subject && d.subject.residency === 'kulfoldi')
            rows.push(['Illetőség', 'külföldi – a kalkulátor ezt nem kezeli']);
        ['realEstate', 'financial', 'movables', 'other'].forEach(function (k) {
            (d[k] || []).forEach(function (it) {
                var extra = [OWNTXT(it), it.localTaxPaid ? 'helyi adó ' + ft(it.localTaxPaid) : '', it.vehicleTaxPaid ? 'gépjárműadó ' + ft(it.vehicleTaxPaid) : '', it.personalUse === false ? 'nem személyes használatú' : ''].filter(Boolean).join(' · ');
                rows.push([CAT[k], it.label + ': ' + (it.value != null ? ft(it.value) : 'érték hiányzik') + (extra ? ' · ' + extra : '')]);
            });
        });
        (d.companies || []).forEach(function (c) {
            var p = [];
            if (c.sharePct != null)
                p.push(String(c.sharePct).replace('.', ',') + '%');
            if (c.relativesPct)
                p.push('hozzátartozók: ' + c.relativesPct + '%');
            if (c.marketValue != null)
                p.push('piaci érték ' + ft(c.marketValue));
            if (c.directValue != null)
                p.push('érték ' + ft(c.directValue));
            if (c.equity != null)
                p.push('saját tőke ' + ft(c.equity));
            if (c.years)
                p.push('eredmény ' + c.years.map(function (y) { return mft(y.profit); }).join(' / '));
            if (c.ownerType === 'kozos')
                p.push('házastársi közös vagyon');
            rows.push(['Társasági részesedés', c.label + (p.length ? ': ' + p.join(' · ') : '')]);
        });
        (d.debts || []).forEach(function (x) { rows.push(['Tartozás', x.label + ': ' + (x.amount != null ? ft(x.amount) : 'összeg hiányzik') + (OWNTXT(x) ? ' · ' + OWNTXT(x) : '')]); });
        if (d.reductions && d.reductions.valuationFeePaid)
            rows.push(['Szakértői díj', ft(d.reductions.valuationFeePaid)]);
        return rows;
    }
    return { parse: parse, describe: describe, count: count, normalize: normalize, wordsToNumber: wordsToNumber, tokens: tokens, splitClauses: splitClauses };
});
return self.FCVA.speech;})();
const englishWords={"bank account":"bankszámla","company equity":"saját tőke","share capital":"saját tőke","net profit":"adózott eredmény","mortgage loan":"jelzáloghitel","holiday home":"nyaraló","building plot":"telek","agricultural land":"termőföld","real estate":"ingatlan","with my wife":"a feleségemmel közösen","with my husband":"a férjemmel közösen","billion":"milliárd","million":"millió","thousand":"ezer","hundred":"száz","ninety":"kilencven","eighty":"nyolcvan","seventy":"hetven","sixty":"hatvan","fifty":"ötven","forty":"negyven","thirty":"harminc","twenty":"húsz","nineteen":"tizenkilenc","eighteen":"tizennyolc","seventeen":"tizenhét","sixteen":"tizenhat","fifteen":"tizenöt","fourteen":"tizennégy","thirteen":"tizenhárom","twelve":"tizenkettő","eleven":"tizenegy","ten":"tíz","nine":"kilenc","eight":"nyolc","seven":"hét","six":"hat","five":"öt","four":"négy","three":"három","two":"két","one":"egy","house":"ház","flat":"lakás","apartment":"lakás","land":"telek","garage":"garázs","office":"iroda","warehouse":"raktár","car":"autó","vehicle":"jármű","boat":"hajó","jewellery":"ékszer","artwork":"műtárgy","cash":"készpénz","savings":"bankszámla","bank":"bankban","shares":"részvény","crypto":"kripto","gold":"arany","loan":"hitel","debt":"tartozás","company":"kft","percent":"százalék","huf":"forint","forints":"forint","and":"és","worth":"értéke","i own":"van","i have":"van"};
const translateInput=text=>{let t=String(text).toLowerCase();for(const [en,hu] of Object.entries(englishWords))t=t.replace(new RegExp('\\b'+en+'\\b','g'),hu);return t;};
window.FCVA.speech.parse=(text)=>{const r=originalParser.parse(translateInput(text));const labels={"use strict":"use strict","2026. december 31.":"2026. December 31.","2027. augusztus 31.":"2027. August 31."," tulajdoni hányad":" ownership share","házastársi közös vagyon, vagyonjogi szerződés szerint ":"marital community property, under a marital property agreement ","házastársi közös vagyon, felezve":"marital community property, split equally","házastársi közös vagyon, teljes érték a házastársnál":"marital community property, full value allocated to your spouse","kiskorú gyermek vagyona, ":"minor child's assets, ","teljes érték (egyedüli szülői felügyelet)":"full value (sole parental responsibility)","fele (közös szülői felügyelet)":"half (joint parental responsibility)","saját vagyon":"separate property","Társasági részesedés":"Company interest","Tőzsdei részesedés piaci értéke":"Market value of listed shares","A részesedés értéke cégértékelés vagy ügyleti ár alapján":"Value of the interest based on a business valuation or transaction price","Saját tőke az utolsó lezárt beszámolóban":"Equity in the latest completed annual financial statements","Választott egyszerűsítés: saját tőke × tulajdoni hányad":"Selected simplification: equity × ownership share","Negatív saját tőke helyett nulla":"Zero instead of negative equity","+ Rejtett tartalék":"+ Hidden reserves","+ Rejtett tartalék (önkéntesen figyelembe véve)":"+ Hidden reserves (included voluntarily)","− A beszámoló fordulónapja után jóváhagyott osztalék":"− Dividends approved after the balance sheet date","Figyelembe vett saját tőke":"Equity taken into account","A beszámoló szerinti saját tőke a fenti korrekciókkal.":"Equity in the financial statements, with the adjustments above.","Holdingtársaság: saját tőke × tulajdoni hányad":"Holding company: equity × ownership share","Hozamérték: nulla":"Earnings value: zero",". lezárt üzleti év adózott eredménye":". completed financial year's profit after tax"," napos év, teljes évre átszámítva)":" day year, annualised)","Átlagos adózott eredmény":"Average profit after tax","Hozamérték = átlagos adózott eredmény ÷ 15%":"Earnings value = average profit after tax ÷ 15%","Részesedés értéke = (saját tőke + 2 × hozamérték) ÷ 3 × ":"Value of interest = (equity + 2 × earnings value) ÷ 3 × ","− Kisebbségi csökkentés ":"− Minority discount "," (Ön és közeli hozzátartozói együtt: ":" (you and your close relatives together: ","Részesedés számított értéke":"Calculated value of interest","nem személyes használatú, teljes érték [9. § (4)]":"not for personal use, full value [9. § (4)]","10 millió forint feletti jármű, teljes érték [9. § (3) b)]":"vehicle worth over 10 million HUF, full value [9. § (3) b)]","3 millió forint feletti tétel, teljes érték [9. § (3) a)]":"item worth over 3 million HUF, full value [9. § (3) a)]","Közös vagyonelem":"Community property asset","Tartozás":"Debt","Jármű":"Vehicle","Értékelési módszer egyeztetésének díja [33. § (5)]":"Fee for agreement on the valuation method [33. § (5)]","ügyleti érték (12 hónapon belüli szerzés) [19. §]":"transaction value (acquired within 12 months) [19. §]","indexált ügyleti érték [19. §, 21. §]":"indexed transaction value [19. §, 21. §]","NAV tömeges értékelési modell [21. §]":"NAV mass appraisal model [21. §]","KSH-átlagár (termőföld) [21. §]":"KSH average price (agricultural land) [21. §]","hirdetési árakon alapuló érték [21. §]":"value based on advertised prices [21. §]","független szakértői forgalmi érték [21. § (7)]":"market value assessed by an independent expert [21. § (7)]","külföldi ingatlan értéke [23. §]":"value of foreign real estate [23. §]","értékelési mód megadva a felhasználó által":"valuation method specified by the user","tőzsdei részesedés":"listed shares","cégértékelés / ügyleti ár":"business valuation / transaction price","saját tőke alapú egyszerűsítés [15. § (9)]":"equity-based simplification [15. § (9)]","holding – korrigált saját tőke [1. melléklet 2.]":"holding company – adjusted equity [1. melléklet 2.]","fiatal társaság [1. melléklet 3.]":"young company [1. melléklet 3.]"," részesedés":" interest","bankszámla, betét":"bank account, deposit","készpénz":"cash","állampapír, kötvény (20 kereskedési napos átlag) [25. §]":"government security, bond (20-trading-day average) [25. §]","részvény, egyéb értékpapír [25. §]":"share, other security [25. §]","befektetési jegy (nettó eszközérték) [25. § (4)]":"investment fund unit (net asset value) [25. § (4)]","tartós befektetési számla":"long-term investment account","kriptoeszköz (fordulónapi záróárfolyam) [25. § (12)]":"cryptoasset (closing price on the valuation date) [25. § (12)]","befektetési nemesfém, drágakő [25. § (13)]":"investment precious metal, gemstone [25. § (13)]","követelés, kölcsön, tagi kölcsön (tőkeösszeg) [25. § (6)]":"receivable, loan, shareholder loan (principal) [25. § (6)]","biztosítás (visszavásárlási érték) [25. § (8)–(11)]":"insurance (surrender value) [25. § (8)–(11)]","egyéb pénzügyi vagyon":"other financial assets","egyéni vállalkozói nettó vagyon [16. §]":"sole trader's net business assets [16. §]","vagyoni értékű jog (haszonélvezet, használati jog) [26. §]":"right of monetary value (usufruct, right of use) [26. §]","opciós és hasonló jog [27. §]":"option and similar rights [27. §]","tagsági jog nem gazdasági társaságban [17. §]":"membership rights in an entity other than a business company [17. §]","egyéb vagyon":"other assets","részletvétel fennmaradó vételára [9. § (1) c)]":"outstanding purchase price under an instalment purchase [9. § (1) c)]","Helyi adó határozatok és a 2026. évi befizetések igazolása.":"Local tax assessments and proof of payments for 2026.","Az osztalékról szóló döntés és a kifizetés bizonylata.":"Dividend resolution and proof of payment.","Társasági részesedések":"Company interests","Pénzügyi vagyon":"Financial assets","Ingóságok":"Movable assets","Egyéb vagyon":"Other assets","Lakás, lakóház":"Flat, residential house","Üdülő, nyaraló":"Holiday home, summer house","Telek, építési telek":"Land, building plot","Termőföld":"Agricultural land","Garázs, üzlet, iroda":"Garage, shop, office","Ipari, kereskedelmi ingatlan":"Industrial, commercial property","Külföldi ingatlan":"Foreign real estate","Egyéb":"Other","Műtárgy":"Artwork","Ékszer":"Jewellery","Gyűjtemény":"Collection","Vállalkozási / befektetési ingóság":"Business / investment movable asset","Egyéni vállalkozói vagyon":"Sole trader's business assets","Vagyoni értékű jog":"Right of monetary value","Opciós jog":"Option right","Tagsági jog":"Membership right","Vagyonadó-számítás – 2026. tárgyév":"Wealth tax calculation – 2026 tax year","Vagyonadó-becslés a 2026. évi LXXV. törvény alapján":"Wealth tax estimate under Act LXXV of 2026","XLNT BI Vagyonadó-kalkulátor":"XLNT BI Wealth Tax Calculator","január":"January","február":"February","március":"March","április":"April","május":"May","június":"June","július":"July","október":"October","Vagyonadó-számítás · 2026. tárgyév":"Wealth tax calculation · 2026 tax year","VAGYONADÓ-SZÁMÍTÁS":"WEALTH TAX CALCULATION","2026. tárgyév · fordulónap: 2026. december 31.":"2026 tax year · valuation date: 2026. December 31.","Vagyonadó-számítás":"Wealth tax calculation"," részére · ":" prepared for · ","Készült: ":"Prepared: "," · a 2026. évi LXXV. törvény alapján":" · under Act LXXV of 2026","Fizetendő vagyonadó":"Wealth tax payable","ezer forintra kerekítve [29. § (7)]":"rounded to the nearest thousand HUF [29. § (7)]","Bevallás és befizetés határideje:":"Filing and payment deadline:","Fizetendő adó nincs, ezért":"No tax is payable, so","bevallást sem kell benyújtani [29. § (1)].":"no return needs to be filed [29. § (1)].","Adóköteles vagyon":"Taxable assets","Levonható tartozások":"Deductible debts","Nettó adóköteles vagyon":"Net taxable assets","Adóalapba nem tartozó rész":"Tax-free allowance","Adóalap":"Tax base","Számított adó (1% / 1,5%)":"Calculated tax (1% / 1,5%)","Adócsökkentések":"Tax credits","Fizetendő adó":"Tax payable","A beszámított vagyon összetétele":"Composition of included assets","Figyelmeztetések":"Warnings","XLNT BI":"XLNT BI","Könyvelés, adótanácsadás, vagyonadó-bevallás":"Accounting, tax advice, wealth tax returns","Hogyan számoltunk?":"How did we calculate it?","Vagyonleltár":"Asset inventory","Teljes érték":"Full value","Hozzárendelés":"Allocation","Figyelembe vett":"Included value","ellenőrzésre vár":"awaiting verification","Összesen":"Total","Nincs megadott vagyonelem.":"No assets entered.","Társasági részesedések értékelése":"Valuation of company interests","Önnél figyelembe vett érték (":"Value included for you (","A részesedés teljes számított értéke Önnél számít.":"The full calculated value of the interest is allocated to you.","Számítási lépés":"Calculation step","Összeg":"Amount","Tartozások":"Debts"," · ellenőrzésre vár":" · awaiting verification","Nincs megadott levonható tartozás.":"No deductible debts entered.","Az adó kiszámítása":"Tax calculation","Adóköteles vagyon összesen":"Total taxable assets","A vagyonleltárban „Figyelembe vett” összegek együtt.":"The total of the “Included value” amounts in the asset inventory.","− Levonható tartozások":"− Deductible debts","A vagyon és a tartozások különbözete.":"The difference between assets and debts.","− Adóalapba nem tartozó rész (1 milliárd forint)":"− Tax-free allowance (1 billion HUF)","1% az adóalap 99 milliárd forintig terjedő részére":"1% on the portion of the tax base up to 99 billion HUF","Törvényhely: 12. § (1) bekezdés.":"Legal reference: 12. § (1).","1,5% az adóalap 99 milliárd forint feletti részére":"1,5% on the portion of the tax base above 99 billion HUF","Számított adó":"Calculated tax","A két sáv adójának összege.":"The sum of tax in the two bands.","Fizetendő adó kerekítés előtt":"Tax payable before rounding","Fizetendő adó, ezer forintra kerekítve":"Tax payable, rounded to the nearest thousand HUF","Lépés":"Step","Választások és figyelmeztetések":"Elections and warnings","Rögzített választások":"Recorded elections","Szükséges iratok":"Required documents","Fontos tudnivalók":"Important information","Jogi nyilatkozat":"Legal notice","Adatvédelmi nyilatkozat":"Privacy notice"," Adatkezelési tájékoztató: ":" Privacy policy: ","A kalkulátorba visszatölthető adatok":"Data that can be reloaded into the calculator","XLNT BI · Optimálisan, törvényesen · ":"XLNT BI · Optimally, lawfully · ","a-z0-9áéíóöőúüű":"a-z0-9áéíóöőúüű","milliárd":"milliárd","millió":"millió","száz":"száz","ötven":"ötven","húsz":"húsz","tíz":"tíz","hét":"hét","öt":"öt","négy":"négy","három":"három","kettő":"kettő","két":"két","másfél":"másfél","fél":"fél","(?<![a-záéíóöőúüű])((?:":"(?<![a-záéíóöőúüű])((?:","))*)(?![a-záéíóöőúüű])":"))*)(?![a-záéíóöőúüű])","milliárd o":"milliárd o","$1 millió ft":"$1 millió ft","$1 milliárd":"$1 milliárd","$1 ezer ft":"$1 ezer ft","nyaraló":"nyaraló","üdülő":"üdülő","hétvégi ház|víkendház":"hétvégi ház|víkendház","hétvégi ház":"weekend house","lakóház":"residential house","családi ház":"detached house","lakás":"flat","villá|villa(?![a-z])":"villá|villa(?![a-z])","penthouse lakás":"penthouse flat","sorház":"terraced house","ikerház":"semi-detached house","ház(?!as|tart|i(?![a-záéíóöőúüű])|hoz|tól)":"ház(?!as|tart|i(?![a-záéíóöőúüű])|hoz|tól)","ház":"house","telek|telk(?=e|ü)":"telek|telk(?=e|ü)","szántó":"arable land","termőföld":"agricultural land","föld(?=em|et|ek|jeim|terület|ünk|(?![a-záéíóöőúüű]))":"föld(?=em|et|ek|jeim|terület|ünk|(?![a-záéíóöőúüű]))","földterület":"land","hektár":"hectare","erdő":"forest","legelő":"pasture","gyümölcsös":"orchard","szőlőbirtok|szőlő(?=m|t|nk|(?![a-záéíóöőúüű]))":"szőlőbirtok|szőlő(?=m|t|nk|(?![a-záéíóöőúüű]))","szőlő":"vineyard","tany(a|á)":"tany(a|á)","garázs|teremgarázs":"garázs|teremgarázs","garázs":"garage","parkolóhely|beálló":"parkolóhely|beálló","parkolóhely":"parking space","üzlethelyiség":"shop premises","irodá|iroda(?!ház)":"irodá|iroda(?!ház)","rendelő":"medical practice premises","bérház":"apartment building","irodaház":"office building","raktár":"warehouse","range rover":"range rover","Range Rover":"Range Rover","land rover":"land rover","Land Rover":"Land Rover","mini(?![a-záéíóöőúüű])|minim(?![a-z])|minit(?![a-z])":"mini(?![a-záéíóöőúüű])|minim(?![a-z])|minit(?![a-z])","alfa romeo":"alfa romeo","Alfa Romeo":"Alfa Romeo","aston martin":"aston martin","Aston Martin":"Aston Martin","autó(?!mat|pály|busz|szerel)":"autó(?!mat|pály|busz|szerel)","autó":"car","terepjáró":"SUV","motorkerékpár":"motorcycle","motor(?!os|csónak|ja(?![a-z])|kerékpár)":"motor(?!os|csónak|ja(?![a-z])|kerékpár)","vitorlás":"sailboat","motorcsónak":"motorboat","hajó":"boat","repülőgép|repülő(?!tér)":"repülőgép|repülő(?!tér)","repülőgép":"aircraft","lakóautó":"motorhome","lakókocsi":"caravan","festmény":"painting","műtárgy":"artwork","műalkotás":"work of art","óragyűjtemény":"watch collection","borgyűjtemény|bora(im|ink)|borpincé":"borgyűjtemény|bora(im|ink)|borpincé","borgyűjtemény":"wine collection","bélyeg":"stamp","bélyeggyűjtemény":"stamp collection","gyűjtemény":"collection","ékszer":"jewellery","gyűrű":"ring","nyaklánc":"necklace","karkötő":"bracelet","fülbevaló":"earrings","karór":"karór","karóra":"wristwatch","Rolex óra":"Rolex watch","Patek Philippe óra":"Patek Philippe watch","tbsz|tartós befektetési":"tbsz|tartós befektetési","máp ?plusz|mápplusz|máp\\+":"máp ?plusz|mápplusz|máp\\+","MÁP Plusz":"MÁP Plusz","pmáp":"pmáp","PMÁP":"PMÁP","bónusz":"bónusz","Bónusz Magyar Állampapír":"Bonus Hungarian Government Bond","babakötvény":"Baby Bond","állampapír":"government security","kincstárjegy":"Treasury bill","kötvény":"bond","befektetési jegy|befektetési alap|alapjegy":"befektetési jegy|befektetési alap|alapjegy","befektetési jegy":"investment fund unit","részvény":"share","értékpapír":"security","portfóli":"portfóli","értékpapír-portfólió":"securities portfolio","kriptoeszköz":"cryptoasset","aranyrúd|aranyrud|aranytömb|aranyérm|befektetési arany":"aranyrúd|aranyrud|aranytömb|aranyérm|befektetési arany","befektetési arany":"investment gold","arany(?!ékszer|gyűrű|lánc|óra|ér|os)":"arany(?!ékszer|gyűrű|lánc|óra|ér|os)","ezüstrúd|ezüst(?!ékszer)":"ezüstrúd|ezüst(?!ékszer)","ezüst":"silver","nemesfém":"precious metal","gyémánt|drágakő":"gyémánt|drágakő","drágakő":"gemstone","életbiztosítás":"life insurance","nyugdíjbiztosítás":"pension insurance","unit-linked biztosítás":"unit-linked insurance","biztosítás":"insurance","készpénz|cash|párnacih":"készpénz|cash|párnacih","bankszámla|bankszámlá|folyószámla|folyószámlá":"bankszámla|bankszámlá|folyószámla|folyószámlá","bankszámla":"bank account","számla|számlá":"számla|számlá","betét":"deposit","megtakarítás":"savings","otp(?!.{0,3}részvény)":"otp(?!.{0,3}részvény)","OTP-számla":"OTP account","Revolut-számla":"Revolut account","Erste-számla":"Erste account","k&h|k és h":"k&h|k és h","K&H-számla":"K&H account","UniCredit-számla":"UniCredit account","Raiffeisen-számla":"Raiffeisen account","CIB-számla":"CIB account","mbh|takarékbank":"mbh|takarékbank","MBH-számla":"MBH account","gránit":"gránit","Gránit-számla":"Gránit account","haszonélvezet":"usufruct","haszonélvezeti jog":"right of usufruct","használati jog":"right of use","opció":"option","opciós jog":"option right","egyéni vállalkoz":"egyéni vállalkoz","egyéni vállalkozói vagyon":"sole trader's business assets","(?:kft|bt|zrt|nyrt|kkt)(?![a-záéíóöőúüű])|":"(?:kft|bt|zrt|nyrt|kkt)(?![a-záéíóöőúüű])|","cég(?!es)|":"cég(?!es)|","vállalkozás(om|unk)":"vállalkozás(om|unk)","pécs":"pécs","Pécs":"Pécs","győr":"győr","Győr":"Győr","siófok":"siófok","Siófok":"Siófok","kecskemét":"kecskemét","Kecskemét":"Kecskemét","székesfehérvár":"székesfehérvár","Székesfehérvár":"Székesfehérvár","veszprém":"veszprém","Veszprém":"Veszprém","nyíregyház":"nyíregyház","Nyíregyháza":"Nyíregyháza","budaörs":"budaörs","Budaörs":"Budaörs","érd":"érd","Érd":"Érd","gödöllő":"gödöllő","Gödöllő":"Gödöllő","zamárd":"zamárd","Zamárdi":"Zamárdi","hévíz":"hévíz","Hévíz":"Hévíz","balatonfüred":"balatonfüred","Balatonfüred":"Balatonfüred","fonyód":"fonyód","Fonyód":"Fonyód","]|em|ünk))":"]|em|ünk))","\\s(?=(továbbá|ezenkívül|emellett|aztán)\\s)":"\\s(?=(továbbá|ezenkívül|emellett|aztán)\\s)","Tagi kölcsön (követelés)":"Shareholder loan (receivable)","Kölcsön (követelés)":"Loan (receivable)","Jelzáloghitel":"Mortgage loan","Lakáshitel":"Home loan","Személyi kölcsön":"Personal loan","Lízing":"Lease","Adótartozás":"Tax debt","Részletvétel":"Instalment purchase","Kölcsön":"Loan","Mennyi a(z) ":"What is the outstanding balance of "," fennálló összege a fordulónapon?":" on the valuation date?","tavalyelőtt":"tavalyelőtt","azelőtt":"azelőtt","Mennyit ér: ":"What is the value of: ","tétel":"item"," részesedés piaci értéke?":" interest's market value?"," saját tőkéje az utolsó lezárt beszámolóban?":" equity in the latest completed annual financial statements?","Mennyi volt a(z) ":"What was the "," adózott eredménye az utolsó 1–3 lezárt évben?":" profit after tax in the last 1–3 completed years?","Hány százalék a részesedése a(z) ":"What percentage is your interest in ","házastársi közös vagyon":"marital community property"," (házastárs nevén)":" (in spouse's name)","kiskorú gyermek vagyona":"minor child's assets","% tulajdoni hányad":"% ownership share","Ingóság":"Movable asset","Családi állapot":"Marital status","házas (van házastársi közös vagyon)":"married (with marital community property)","Illetőség":"Tax residence","külföldi – a kalkulátor ezt nem kezeli":"non-resident – not covered by the calculator","helyi adó ":"local tax ","gépjárműadó ":"vehicle tax ","nem személyes használatú":"not for personal use","érték hiányzik":"value missing","hozzátartozók: ":"relatives: ","piaci érték ":"market value ","érték ":"value ","saját tőke ":"equity ","eredmény ":"profit ","összeg hiányzik":"amount missing","Szakértői díj":"Expert fee","HTTP ":"HTTP ","Pontosítás mesterséges intelligenciával":"Refine with artificial intelligence","Adatkezelési tájékoztató":"Privacy policy","Mégsem":"Cancel","Diktálás indítása":"Start dictation","Mondja el, mije van":"Tell us what you own","Inkább begépelem":"I would rather type","A diktált vagy begépelt szöveg":"Dictated or typed text","fcva-btn fcva-btn--primary":"fcva-btn fcva-btn--primary","Felveszem a kalkulátorba":"Add to calculator","fcva-btn fcva-btn--ghost":"fcva-btn fcva-btn--ghost","fcva-link fcva-link--danger":"fcva-link fcva-link--danger","Bezárás":"Close","Amit értettem (javíthatja, kiegészítheti)":"What I understood (you can correct or add to it)"," is-nosr":" is-nosr","Az MI ezt értette":"What the AI understood","Ezt értettem":"What I understood","Ezeket még mondja el vagy írja hozzá:":"Please also say or type:","Diktálás befejezése":"Stop dictation","Nem található mikrofon. Írja be a szöveget.":"No microphone found. Type the text.","Beszéljen most. Ha befejezte, koppintson újra a mikrofonra.":"Speak now. When you finish, tap the microphone again.","A beszédfelismerés nem indult el. Írja be a szöveget.":"Speech recognition did not start. Type the text.","Értelmezés…":"Interpreting…","Az MI-pontosítás nem sikerült (":"AI refinement failed (","). A helyi értelmezés továbbra is használható.":"). Local interpretation is still available.","Felvettem ":"Added ","Egyéb ingatlan":"Other real estate","NAV tömeges értékelési modell":"NAV mass appraisal model","Ügyleti érték (12 hónapon belüli szerzés)":"Transaction value (acquired within 12 months)","Indexált ügyleti érték":"Indexed transaction value","KSH-átlagár (termőföld)":"KSH average price (agricultural land)","Hirdetési árak alapján":"Based on advertised prices","Független szakértői érték":"Independent expert valuation","Külföldi ingatlan értéke":"Value of foreign real estate","Egyéb / nem tudom":"Other / not sure","Általános képlet: (saját tőke + 2 × hozamérték) ÷ 3":"General formula: (equity + 2 × earnings value) ÷ 3","Holding (összevont beszámoló nélkül)":"Holding company (without consolidated financial statements)","Jogelőd nélküli, legfeljebb 3 éves társaság":"Company without a legal predecessor, up to 3 years old","Független cégértékelés / ügyleti ár":"Independent business valuation / transaction price","Bankszámla, betét":"Bank account, deposit","Készpénz":"Cash","Állampapír, kötvény":"Government security, bond","Részvény, egyéb értékpapír":"Share, other security","Befektetési jegy":"Investment fund unit","Tartós befektetési számla":"Long-term investment account","Kriptoeszköz":"Cryptoasset","Befektetési nemesfém, drágakő":"Investment precious metal, gemstone","Követelés, kölcsön, tagi kölcsön":"Receivable, loan, shareholder loan","Biztosítás (visszavásárlási érték)":"Insurance (surrender value)","Egyéb pénzügyi vagyon":"Other financial assets","Jármű (autó, hajó, repülő)":"Vehicle (car, boat, aircraft)","Egyéb ingóság":"Other movable asset","Egyéni vállalkozói nettó vagyon (16. §)":"Sole trader's net business assets (16. §)","Haszonélvezet, használati jog":"Usufruct, right of use","Opciós és hasonló jog":"Option and similar rights","Tagsági jog (szövetkezet, iroda stb.)":"Membership right (cooperative, professional partnership, etc.)","Hitel- vagy kölcsönszerződés":"Credit or loan agreement","Jogszabályon, ítéleten, határozaton alapuló":"Arising from legislation, judgment or decision","Részletvétel fennmaradó vételára":"Outstanding purchase price under an instalment purchase","Saját vagyon":"Separate property","Házastársi közös vagyon":"Marital community property","Kiskorú gyermekem vagyona":"My minor child's assets","Az én nevemen":"In my name","A házastársam nevén":"In my spouse's name","Egyikünk nevén sem / mindkettőnkén":"In neither name / in both names","Fele-fele (alapértelmezett)":"Half each (default)","Teljes érték nálam":"Full value allocated to me","Teljes érték a házastársamnál":"Full value allocated to my spouse","Vagyonjogi szerződés szerinti arány":"Ratio under a marital property agreement","Közös szülői felügyelet (50%)":"Joint parental responsibility (50%)","Egyedüli szülői felügyelet (100%)":"Sole parental responsibility (100%)","Lakás":"Flat","Nyaraló":"Holiday home","Garázs, üzlet":"Garage, shop","Ipari ingatlan":"Industrial property","Társaság":"Company","Bankszámla":"Bank account","Állampapír":"Government security","Értékpapír":"Security","TBSZ-számla":"TBSZ account","Nemesfém":"Precious metal","Követelés":"Receivable","Biztosítás":"Insurance","Egyéni vállalkozás":"Sole trader business","Budapest, Fő utca 12.":"Budapest, Fő utca 12.","Szentendre, építési telek":"Szentendre, building plot","Pest megyei szántó":"Arable land in Pest County","Belvárosi iroda":"City-centre office","Debreceni raktár":"Warehouse in Debrecen","Isztriai apartman":"Apartment in Istria","Minta Kft.":"Minta Kft.","Otthoni széf":"Home safe","Richter-részvény":"Richter shares","OTP alap":"OTP fund","Erste TBSZ":"Erste TBSZ","Aranyrúd":"Gold bar","Kölcsön a Minta Kft.-nek":"Loan to Minta Kft.","Allianz életbiztosítás":"Allianz life insurance","BMW X5":"BMW X5","Vaszary-festmény":"Vaszary painting","Bélyeggyűjtemény":"Stamp collection","Munkagép":"Machinery","Bútor":"Furniture","Haszonélvezet a szülői házon":"Usufruct over parents' home","Részvényopció":"Share option","Szövetkezeti üzletrész":"Cooperative interest","OTP lakáshitel":"OTP home loan","Autó részletre":"Car on instalments","Tétel":"Item","Tulajdoni hányad":"Ownership share","Az Önt (házaspárt) illető hányad a vagyonelemből.":"Your (or your and your spouse's) share of the asset.","Tulajdon jellege":"Ownership type","Kinek a nevén van nyilvántartva?":"In whose name is it registered?","Az Önt illető arány":"Your allocated share","Szülői felügyelet":"Parental responsibility","Adóalany":"Taxpayer","Kire készül a számítás. A név csak a PDF-en jelenik meg.":"The person for whom the calculation is prepared. The name appears only in the PDF.","Típus":"Type","Megnevezés":"Description","Az ingatlan teljes értéke":"Full value of the property","Értékelési mód":"Valuation method","Erre 2026-ban Ön által megfizetett helyi adó":"Local tax you paid on this property in 2026","részesedés":"interest","Cégnév":"Company name","Tőzsdén jegyzett részvény":"Listed shares","A részesedés piaci értéke":"Market value of the interest","A részesedés értéke (cégértékelés / ügyleti ár)":"Value of the interest (business valuation / transaction price)","Saját közvetlen és közvetett részesedés":"Your direct and indirect interest","Közeli hozzátartozók további részesedése":"Additional interests held by close relatives","Saját tőke (utolsó lezárt beszámoló)":"Equity (latest completed annual financial statements)","Adózott eredmény az utolsó 1–3 lezárt évben":"Profit after tax in the last 1–3 completed years","Rejtett tartalék (halasztott adóval csökkentve)":"Hidden reserves (net of deferred tax)","A beszámoló fordulónapja után jóváhagyott osztalék":"Dividends approved after the balance sheet date","Érték":"Value","ingóság":"movable asset","Személyes használatú (nem vállalkozási, nem befektetési)":"Personal use (not for business or investment)","2026-ban Ön által megfizetett gépjárműadó":"Vehicle tax you paid in 2026","tartozás":"debt","Jogcím":"Legal basis","Fennálló összeg (fordulónap)":"Outstanding amount (valuation date)","\"] [data-f=\"":"\"] [data-f=\""," is-open":" is-open","\"] .fcva-item [data-f=\"value\"], [data-sec=\"":"\"] .fcva-item [data-f=\"value\"], [data-sec=\"","\"] .fcva-item [data-f=\"equity\"], [data-sec=\"":"\"] .fcva-item [data-f=\"equity\"], [data-sec=\"","\"] .fcva-item [data-f=\"amount\"]":"\"] .fcva-item [data-f=\"amount\"]"," tétel":" items","+ Új ":"+ New ","\"] .fcva-item":"\"] .fcva-item","fcva-field fcva-field--wide":"fcva-field fcva-field--wide","vagy írja be, például: ":"or type, for example: "," fcva-field--wide":" fcva-field--wide","fcva-unit fcva-unit--short":"fcva-unit fcva-unit--short"," is-unverified":" is-unverified","Ellenőrizze · Rendben":"Check · Verified","Törlés":"Delete","fcva-check fcva-field--wide":"fcva-check fcva-field--wide","A részesedés számított értéke: ":"Calculated value of the interest: "," is-muted":" is-muted","Beszámít: ":"Included: ","Nem számít bele: ":"Excluded: ","fcva-years fcva-field--wide":"fcva-years fcva-field--wide","pl. 45 M":"e.g. 45 M",". év":". year","Név (csak a PDF-en jelenik meg)":"Name (appears only in the PDF)","nem kötelező":"optional","Adóügyi illetőség":"Tax residence","Belföldi illetőségű magánszemély":"Resident individual","Külföldi illetőségű magánszemély":"Non-resident individual","Házas vagyok (van házastársi közös vagyon)":"I am married (with marital community property)","fcva-warn fcva-field--wide":"fcva-warn fcva-field--wide","Fizetendő vagyonadó (2026. tárgyév)":"Wealth tax payable (2026 tax year)","Bevallás és befizetés: 2027. augusztus 31.":"Filing and payment: 2027. August 31.","Jelenleg nincs fizetendő adó.":"No tax is currently payable.","Nettó vagyon az 1 milliárdos határhoz képest":"Net assets compared with the 1 billion threshold","Az 1 milliárd Ft-os határig még ":"Remaining before the 1 billion HUF threshold: "," tétel ellenőrzésre vár. Nézze át, majd jelölje „Rendben”.":" items await verification. Review them, then mark them “Verified”.","fcva-btn fcva-btn--primary fcva-sum__pdf":"fcva-btn fcva-btn--primary fcva-sum__pdf","PDF letöltése":"Download PDF","Korábbi PDF betöltése":"Load previous PDF","Új számítás":"New calculation","Minden megadott adat törlődik. Folytatja?":"All entered data will be deleted. Continue?","Nettó vagyon":"Net assets","Adóalap (1 Mrd Ft felett)":"Tax base (above 1 billion HUF)","Fizetendő (ezer Ft-ra kerekítve)":"Payable (rounded to the nearest thousand HUF)","fcva-check fcva-check--small":"fcva-check fcva-check--small","Piszkozat mentése ezen az eszközön":"Save draft on this device"," Kivétel: a „Pontosítás mesterséges intelligenciával” gomb.":" Exception: the “Refine with artificial intelligence” button.","Ezt értettem: ":"What I understood: ","Nem találtam felvehető tételt.":"No items found to add.","Hiányzó adatok:":"Missing data:","PDF készül…":"Generating PDF…","A PDF elkészítése nem sikerült. ":"PDF generation failed. ","Ebben a fájlban nincs visszatölthető kalkulátoradat.":"This file contains no calculator data that can be reloaded.","Vagyonadó-kalkulátor":"Wealth Tax Calculator","Összesítés és PDF":"Summary and PDF","fcva-btn fcva-btn--primary fcva-btn--sm":"fcva-btn fcva-btn--primary fcva-btn--sm","Összesítő és PDF":"Summary and PDF","Jogi és adatvédelmi nyilatkozat":"Legal and privacy notices","Ingatlanok":"Real estate","ingatlan":"property","Fajta":"Category","Telek":"Land","Ingatlan":"Property","Hitel":"Loan","nap":"days","Levonva":"Deducted","Vagyonelem":"Asset","augusztus":"August","szeptember":"September","november":"November","december":"December","Ház":"House","Autó":"Car"};const walk=o=>{if(!o||typeof o!=='object')return;for(const k of Object.keys(o)){if(typeof o[k]==='string'&&k==='label')o[k]=labels[o[k]]??o[k];else walk(o[k])}};walk(r);r.transcript=String(text);return r;};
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
    var DEFAULT_LEGAL = "This calculator provides an indicative estimate based on the supplied data and Act LXXV of 2026. It does not replace professional valuation, tax advice or preparation of a tax return. Non-resident taxpayers and asset-management entities are not covered.";
    var DEFAULT_PRIVACY = "Calculations, text interpretation and PDF generation take place on your device. Entered data is not sent to our server. Drafts last only while this page is open; save the PDF to resume later. Dictation is subject to your browser speech-recognition privacy terms.";
    var AI_PRIVACY = "When you use the optional \u201CRefine with artificial intelligence\u201D feature, the entered text is sent through the XLNT BI server to the configured artificial intelligence provider for interpretation; we do not store or log the text.";
    function legalTexts() {
        var L = CFG.legal || {};
        var priv = (L.privacyText || DEFAULT_PRIVACY) + (CFG.ai && CFG.ai.enabled ? "\n" + AI_PRIVACY : "");
        return { legalText: L.legalText || DEFAULT_LEGAL, privacyText: priv, privacyUrl: L.privacyUrl || "" };
    }
    var state = emptyState();
    var lastVoice = {};
    var OPT = {
        reKind: [["lakas", "Flat, residential house"], ["udulo", "Holiday home, summer house"], ["telek", "Land, building plot"], ["termofold", "Agricultural land"], ["garazs_uzlet", "Garage, shop, office"], ["ipari", "Industrial, commercial property"], ["kulfoldi", "Foreign real estate"], ["egyeb", "Other real estate"]],
        reMethod: [["nav_modell", "NAV mass appraisal model"], ["ugyleti", "Transaction value (acquired within 12 months)"], ["indexalt", "Indexed transaction value"], ["ksh", "KSH average price (agricultural land)"], ["hirdetes", "Based on advertised prices"], ["szakertoi", "Independent expert valuation"], ["kulfoldi", "Value of foreign real estate"], ["egyeb", "Other / not sure"]],
        coMethod: [["altalanos", "General formula: (equity + 2 \u00D7 earnings value) \u00F7 3"], ["holding", "Holding company (without consolidated financial statements)"], ["fiatal", "Company without a legal predecessor, up to 3 years old"], ["ertekeles", "Independent business valuation / transaction price"]],
        finKind: [["bank", "Bank account, deposit"], ["keszpenz", "Cash"], ["allampapir", "Government security, bond"], ["ertekpapir", "Share, other security"], ["befalap", "Investment fund unit"], ["tbsz", "Long-term investment account"], ["kripto", "Cryptoasset"], ["nemesfem", "Investment precious metal, gemstone"], ["kovetel", "Receivable, loan, shareholder loan"], ["biztositas", "Insurance (surrender value)"], ["egyeb", "Other financial assets"]],
        movKind: [["jarmu", "Vehicle (car, boat, aircraft)"], ["mutargy", "Artwork"], ["ekszer", "Jewellery"], ["gyujtemeny", "Collection"], ["vallalkozasi", "Business / investment movable asset"], ["egyeb", "Other movable asset"]],
        othKind: [["ev", "Sole trader's net business assets (16. \u00A7)"], ["jog", "Usufruct, right of use"], ["opcio", "Option and similar rights"], ["szovetkezet", "Membership right (cooperative, professional partnership, etc.)"], ["egyeb", "Other assets"]],
        debtKind: [["b", "Credit or loan agreement"], ["a", "Arising from legislation, judgment or decision"], ["c", "Outstanding purchase price under an instalment purchase"]],
        owner: [["sajat", "Separate property"], ["kozos", "Marital community property"], ["gyermek", "My minor child's assets"]],
        reg: [["en", "In my name"], ["hazastars", "In my spouse's name"], ["nincs", "In neither name / in both names"]],
        kozos: [["fele", "Half each (default)"], ["teljes", "Full value allocated to me"], ["nulla", "Full value allocated to my spouse"], ["szerzodes", "Ratio under a marital property agreement"]],
        custody: [["kozos", "Joint parental responsibility (50%)"], ["egyedul", "Sole parental responsibility (100%)"]]
    };
    var BASE = {
        realEstate: { lakas: "Flat", udulo: "Holiday home", telek: "Land", termofold: "Agricultural land", garazs_uzlet: "Garage, shop", ipari: "Industrial property", kulfoldi: "Foreign real estate", egyeb: "Property", _: "Property" },
        companies: { _: "Company" },
        financial: { bank: "Bank account", keszpenz: "Cash", allampapir: "Government security", ertekpapir: "Security", befalap: "Investment fund unit", tbsz: "TBSZ account", kripto: "Cryptoasset", nemesfem: "Precious metal", kovetel: "Receivable", biztositas: "Insurance", egyeb: "Financial assets", _: "Financial assets" },
        movables: { jarmu: "Vehicle", mutargy: "Artwork", ekszer: "Jewellery", gyujtemeny: "Collection", vallalkozasi: "Movable asset", egyeb: "Movable asset", _: "Movable asset" },
        other: { ev: "Sole trader business", jog: "Right of monetary value", opcio: "Option right", szovetkezet: "Membership right", egyeb: "Other assets", _: "Other assets" },
        debts: { b: "Loan", a: "Debt", c: "Instalment purchase", _: "Debt" }
    };
    var EXAMPLE = {
        realEstate: { lakas: "Budapest, F\u0151 utca 12.", udulo: "Balatonf\u00FCred", telek: "Szentendre, building plot", termofold: "Arable land in Pest County", garazs_uzlet: "City-centre office", ipari: "Warehouse in Debrecen", kulfoldi: "Apartment in Istria", egyeb: "Tanya" },
        companies: { _: "Minta Kft." },
        financial: { bank: "OTP", keszpenz: "Home safe", allampapir: "M\u00C1P Plusz", ertekpapir: "Richter shares", befalap: "OTP fund", tbsz: "Erste TBSZ", kripto: "Bitcoin", nemesfem: "Gold bar", kovetel: "Loan to Minta Kft.", biztositas: "Allianz life insurance", egyeb: "Other" },
        movables: { jarmu: "BMW X5", mutargy: "Vaszary painting", ekszer: "Rolex watch", gyujtemeny: "Stamp collection", vallalkozasi: "Machinery", egyeb: "Furniture" },
        other: { ev: "Sole trader business", jog: "Usufruct over parents' home", opcio: "Share option", szovetkezet: "Cooperative interest", egyeb: "Other" },
        debts: { b: "OTP home loan", a: "Tax debt", c: "Car on instalments" }
    };
    function suggestLabel(key, it, list) {
        var b = BASE[key] || {}, base = b[it.kind] || b._ || "Item", n = 1;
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
        F("share", "Ownership share", "pct", { def: 100, hint: "Your (or your and your spouse's) share of the asset." }),
        F("ownerType", "Ownership type", "select", { opts: function (it) { return OPT.owner.filter(function (o) { return o[0] === "sajat" || (o[0] === "kozos" && state.subject.married) || (o[0] === "gyermek" && state.subject.hasMinorChild) || (it && o[0] === it.ownerType); }); }, def: "sajat", hideIf: function (it) { return !state.subject.married && !state.subject.hasMinorChild && (!it || !it.ownerType || it.ownerType === "sajat"); } }),
        F("registeredTo", "In whose name is it registered?", "select", { opts: OPT.reg, def: "en", showIf: function (it) { return it.ownerType === "kozos"; } }),
        F("kozosMode", "Allocation", "select", { opts: OPT.kozos, def: "fele", showIf: function (it) { return it.ownerType === "kozos"; }, hint: "Choosing \u201Cfull value\u201D requires matching declarations by both spouses [10. \u00A7 (2)\u2013(3)]." }),
        F("kozosPct", "Your allocated share", "pct", { def: 50, showIf: function (it) { return it.ownerType === "kozos" && it.kozosMode === "szerzodes"; } }),
        F("custody", "Parental responsibility", "select", { opts: OPT.custody, def: "kozos", showIf: function (it) { return it.ownerType === "gyermek"; }, hint: "Assets inherited or acquired from the child's own earnings are taxable in the child's own right; do not enter them here." })
    ];
    var SECTIONS = [
        { key: "subject", title: "Taxpayer", help: "The person for whom the calculation is prepared. The name appears only in the PDF.", voice: true },
        { key: "realEstate", title: "Real estate", item: "property", help: "All real estate is included, including your own home. Enter the value determined using the statutory order of valuation methods.", voice: true,
            fields: [F("kind", "Type", "select", { opts: OPT.reKind, def: "lakas" }), F("label", "Description", "text"), F("value", "Full value of the property", "money"), F("valueMethod", "Valuation method", "select", { opts: OPT.reMethod, def: "nav_modell" })].concat(OWN, [F("localTaxPaid", "Local tax you paid on this property in 2026", "money", { hint: "Non-refundable building, land or communal tax you paid. For jointly owned property, only the portion you paid [12. \u00A7 (2) ba)]." })]) },
        { key: "companies", title: "Company interests", item: "interest", help: "Kft., Bt., Kkt., Zrt., Nyrt. For unlisted companies, we use data from the latest completed annual financial statements.", voice: true,
            fields: [
                F("label", "Company name", "text"),
                F("listed", "Listed shares", "check"),
                F("marketValue", "Market value of the interest", "money", { showIf: function (it) { return it.listed; } }),
                F("method", "Valuation method", "select", { opts: OPT.coMethod, def: "altalanos", showIf: function (it) { return !it.listed; } }),
                F("directValue", "Value of the interest (business valuation / transaction price)", "money", { showIf: function (it) { return !it.listed && it.method === "ertekeles"; } }),
                F("sharePct", "Your direct and indirect interest", "pct", { def: 100, showIf: function (it) { return !it.listed && it.method !== "ertekeles"; } }),
                F("relativesPct", "Additional interests held by close relatives", "pct", { def: 0, showIf: function (it) { return !it.listed && it.method !== "ertekeles"; }, hint: "Only for assessing the minority discount [1. mell\u00E9klet 5. d)]." }),
                F("equity", "Equity (latest completed annual financial statements)", "money", { structural: true, showIf: function (it) { return !it.listed && it.method !== "ertekeles"; } }),
                F("simplified100", "I choose the 100 million HUF simplification: equity \u00D7 ownership share [15. \u00A7 (9)]", "check", { showIf: function (it) { return !it.listed && it.method !== "ertekeles" && E.num(it.equity) <= 100e6 && it.equity !== ""; } }),
                F("years", "Profit after tax in the last 1\u20133 completed years", "years", { showIf: function (it) { return !it.listed && (it.method === "altalanos" || it.method === "fiatal") && !(it.simplified100 && E.num(it.equity) <= 100e6); } }),
                F("youngZeroYield", "I choose zero earnings value (young company) [1. mell\u00E9klet 3.]", "check", { showIf: function (it) { return !it.listed && it.method === "fiatal"; } }),
                F("hiddenReserve", "Hidden reserves (net of deferred tax)", "money", { structural: true, showIf: function (it) { return !it.listed && it.method !== "ertekeles" && !it.simplified100; }, hint: "Mandatory where equity exceeds 500 million HUF [1. mell\u00E9klet 4.]." }),
                F("includeHiddenReserve", "I also include hidden reserves below 500 million HUF", "check", { showIf: function (it) { return !it.listed && it.method !== "ertekeles" && !it.simplified100 && E.num(it.equity) <= 500e6 && E.num(it.hiddenReserve) > 0; } }),
                F("dividendAfter", "Dividends approved after the balance sheet date", "money", { showIf: function (it) { return !it.listed && it.method !== "ertekeles" && !it.simplified100; }, hint: "Reduces equity if still included in the financial statements [1. mell\u00E9klet 4. e)]." })
            ].concat(OWN.slice(1)) },
        { key: "financial", title: "Financial assets", item: "item", help: "The balance on the valuation date, or the value at the statutory market price.", voice: true,
            fields: [F("kind", "Category", "select", { opts: OPT.finKind, def: "bank" }), F("label", "Description", "text"), F("value", "Value", "money")].concat(OWN) },
        { key: "movables", title: "Movable assets", item: "movable asset", help: "Personal-use vehicles worth over 10 million HUF, and artworks, jewellery and collections worth over 3 million HUF are included \u2013 at their full value.", voice: true,
            fields: [F("kind", "Category", "select", { opts: OPT.movKind, def: "jarmu" }), F("label", "Description", "text"), F("value", "Value", "money", { structural: true }), F("personalUse", "Personal use (not for business or investment)", "check", { def: true }), F("vehicleTaxPaid", "Vehicle tax you paid in 2026", "money", { showIf: function (it) { return it.kind === "jarmu"; } })].concat(OWN) },
        { key: "other", title: "Other assets", item: "item", help: "Sole trader's business assets, usufruct, option rights, other membership rights.", voice: true,
            fields: [F("kind", "Category", "select", { opts: OPT.othKind, def: "egyeb" }), F("label", "Description", "text"), F("value", "Value", "money")].concat(OWN) },
        { key: "debts", title: "Debts", item: "debt", help: "Only documented debts outstanding on the valuation date are deductible. The company's debts are not yours.", voice: true,
            fields: [F("kind", "Legal basis", "select", { opts: OPT.debtKind, def: "b" }), F("label", "Description", "text"), F("amount", "Outstanding amount (valuation date)", "money")].concat(OWN) },
        { key: "reductions", title: "Tax credits", help: "Enter local tax and vehicle tax under the relevant property or vehicle.", voice: false }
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
            el("span", { class: "fcva-sec__meta", text: (cnt ? cnt + " items" : "") + (sectionTotal(sec.key, r) ? " \u00B7 " + sectionTotal(sec.key, r) : "") }),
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
            body.appendChild(el("button", { type: "button", class: "fcva-btn fcva-btn--ghost", text: "+ New " + sec.item, onclick: function () {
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
            el("span", { class: "fcva-name" }, [inp, ex ? el("span", { class: "fcva-name__alt", text: "or type, for example: " + ex }) : null])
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
            it.verified === false ? el("button", { type: "button", class: "fcva-badge", title: "Entered from speech or text \u2013 check, then mark as verified", text: "Check \u00B7 Verified", onclick: function () { it.verified = true; rerenderSection(sec.key); } }) : null,
            el("button", { type: "button", class: "fcva-link fcva-link--danger", text: "Delete", onclick: function () { var l = listFor(sec.key); l.splice(l.indexOf(it), 1); rerenderSection(sec.key); } })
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
            box.appendChild(el("p", { class: "fcva-warn", text: "You marked this as marital community property, but \u201CI am married\u201D is not selected. Select it, or change the ownership type to separate property." }));
        if (it.ownerType === "gyermek" && !state.subject.hasMinorChild)
            box.appendChild(el("p", { class: "fcva-warn", text: "You marked this as a minor child's asset, but the minor-child option is not enabled. Enable it, or change the ownership type to separate property." }));
        if (sec.key === "companies") {
            var v = E.valueCompany(it);
            box.appendChild(el("div", { class: "fcva-item__calc" }, [el("span", { text: "Calculated value of the interest: " }), el("strong", { text: E.fmtFt(v.value) })]));
            v.warnings.forEach(function (w) { box.appendChild(el("p", { class: "fcva-warn", text: w })); });
        }
        if (sec.key === "movables") {
            var inc = E.movableIncluded(it);
            box.appendChild(el("div", { class: "fcva-item__calc" + (inc.included ? "" : " is-muted"), text: inc.included ? "Included: " + inc.reason : "Excluded: " + inc.reason }));
        }
        return box;
    }
    function renderYears(it, changed) {
        var wrap = el("div", { class: "fcva-years fcva-field--wide" });
        wrap.appendChild(el("span", { class: "fcva-field__label", text: "Profit after tax in the last 1\u20133 completed financial years (oldest first). Blank rows are omitted; years other than 365 days are annualised." }));
        (it.years || []).forEach(function (y, i) {
            var pr = el("input", { type: "text", "data-f": "profit", "data-y": String(i), inputmode: "decimal", autocomplete: "off", value: y.profit === "" ? "" : (E.num(y.profit) < 0 ? "-" : "") + fmtNum(Math.abs(E.num(y.profit))), placeholder: "e.g. 45 M",
                oninput: function () { var neg = /^\s*[-−]/.test(pr.value); var v = parseMoney(pr.value.replace(/^\s*[-−]/, "")); y.profit = v === "" ? "" : (neg ? -v : v); recalc(); },
                onblur: function () { pr.value = y.profit === "" ? "" : (E.num(y.profit) < 0 ? "-" : "") + fmtNum(Math.abs(E.num(y.profit))); } });
            var dy = el("input", { type: "text", "data-f": "days", "data-y": String(i), inputmode: "numeric", value: String(y.days || 365),
                oninput: function () { var n = parseInt(dy.value, 10); y.days = n > 0 ? Math.min(n, 1000) : 365; recalc(); } });
            wrap.appendChild(el("div", { class: "fcva-years__row" }, [
                el("span", { class: "fcva-years__n", text: (i + 1) + ". year" }),
                el("span", { class: "fcva-unit" }, [pr, el("span", { class: "fcva-unit__u", text: "Ft" })]),
                el("span", { class: "fcva-unit fcva-unit--short" }, [dy, el("span", { class: "fcva-unit__u", text: "days" })])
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
        g.appendChild(fieldRow("Name (appears only in the PDF)", control(F("name", "", "text", { ph: "optional" }), s, ch), null, true));
        g.appendChild(fieldRow("Tax residence", control(F("residency", "", "select", { opts: [["belfoldi", "Resident individual"], ["kulfoldi", "Non-resident individual"]] }), s, ch)));
        g.appendChild(el("label", { class: "fcva-check fcva-field--wide" }, [control(F("married", "", "check"), s, ch), el("span", { text: "I am married (with marital community property)" })]));
        g.appendChild(el("label", { class: "fcva-check fcva-field--wide" }, [control(F("hasMinorChild", "", "check"), s, ch), el("span", { text: "My minor child under my parental responsibility has assets received as gifts [10. \u00A7 (5)]" })]));
        if (s.residency === "kulfoldi")
            g.appendChild(el("p", { class: "fcva-warn fcva-field--wide", text: "For non-residents, only Hungarian assets are taxable, and a treaty may modify this. The calculator does not cover this situation \u2013 seek expert advice." }));
        return g;
    }
    function renderReductions() {
        var r = state.reductions, g = el("div", { class: "fcva-grid" });
        function ch() { recalc(); }
        g.appendChild(fieldRow("Paid mandatory valuation fee supported by an invoice (including VAT)", control(F("valuationFeePaid", "", "money"), r, ch), "50%, up to 2 million HUF, is deductible [12. \u00A7 (2) a)]. Fees for optional (non-mandatory) valuations are not.", true));
        g.appendChild(el("label", { class: "fcva-check fcva-field--wide" }, [control(F("methodFee", "", "check"), r, ch), el("span", { text: "I requested agreement on a valuation method from NAV (100 000 HUF fee) [33. \u00A7 (5)]" })]));
        return g;
    }
    function renderSummary(r) {
        var t = r.totals;
        if (mbarAmt)
            mbarAmt.textContent = E.fmtFt(t.payableRounded);
        summaryEl.innerHTML = "";
        var left = el("div", { class: "fcva-sum__main" }), right = el("div", { class: "fcva-sum__side" });
        left.appendChild(el("p", { class: "fcva-sum__label", text: "Wealth tax payable (2026 tax year)" }));
        left.appendChild(el("p", { class: "fcva-sum__amount", text: E.fmtFt(t.payableRounded) }));
        left.appendChild(el("p", { class: "fcva-sum__sub", text: t.filingRequired ? "Filing and payment: 2027. August 31." : "No tax is currently payable." }));
        if (t.net > 0 && t.net < 1e9) {
            var pctv = Math.min(100, t.net / 1e9 * 100);
            left.appendChild(el("div", { class: "fcva-meter", title: "Net assets compared with the 1 billion threshold" }, [el("span", { style: "width:" + pctv.toFixed(1) + "%" })]));
            left.appendChild(el("p", { class: "fcva-sum__sub", text: "Remaining before the 1 billion HUF threshold: " + E.fmtFt(1e9 - t.net) + "." }));
        }
        if (t.unverified)
            left.appendChild(el("p", { class: "fcva-warn", text: t.unverified + " items await verification. Review them, then mark them \u201CVerified\u201D." }));
        var btn = el("button", { type: "button", class: "fcva-btn fcva-btn--primary fcva-sum__pdf", text: "Download PDF", onclick: function () { downloadPdf(btn); } });
        left.appendChild(btn);
        var imp = el("input", { type: "file", accept: "application/pdf,.pdf,.json", class: "fcva-hidden", onchange: function () { importFile(imp.files[0]); imp.value = ""; } });
        left.appendChild(imp);
        left.appendChild(el("div", { class: "fcva-sum__tools" }, [
            el("button", { type: "button", class: "fcva-link", text: "Load previous PDF", onclick: function () { imp.click(); } }),
            el("button", { type: "button", class: "fcva-link fcva-link--danger", text: "New calculation", onclick: function () { if (confirm("All entered data will be deleted. Continue?")) {
                    state = emptyState();
                    lastVoice = {};
                    autoAdded = {};
                    clearDraft();
                    sectionsEl.innerHTML = "";
                    renderAll();
                } } })
        ]));
        var dl = el("dl", { class: "fcva-sum__list" });
        [["Taxable assets", t.gross], ["Deductible debts", -t.debts], ["Net assets", t.net, 1], ["Tax base (above 1 billion HUF)", t.base, 1], ["Calculated tax", t.computed], ["Tax credits", -t.reductions], ["Payable (rounded to the nearest thousand HUF)", t.payableRounded, 1]].forEach(function (row) {
            dl.appendChild(el("dt", { class: row[2] ? "is-strong" : "", text: row[0] }));
            dl.appendChild(el("dd", { class: row[2] ? "is-strong" : "", text: E.fmtFt(row[1]) }));
        });
        right.appendChild(dl);
        var draftCb = el("input", { type: "checkbox", checked: isDraftOn(), onchange: function () { setDraftOn(draftCb.checked); } });
        right.appendChild(el("label", { class: "fcva-check fcva-check--small", style: "margin-top:12px" }, [draftCb, el("span", { text: "Keep draft until this page is closed" })]));
        right.appendChild(el("p", { class: "fcva-sum__note", text: "The calculation, interpretation of dictated text and PDF generation take place in your browser; the data is not sent." + (CFG.ai && CFG.ai.enabled ? " Exception: the \u201CRefine with artificial intelligence\u201D button." : "") }));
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
            box.appendChild(el("p", {}, [el("strong", { text: "What I understood: " }), el("span", { text: "\u201E" + v.transcript + "\u201D" })]));
        box.appendChild(el("p", { text: v.added ? v.added + " new items added. Check the values and mark them \u201CVerified\u201D." : "No items found to add." }));
        if (v.notes)
            box.appendChild(el("p", { class: "fcva-muted", text: v.notes }));
        if (v.questions && v.questions.length) {
            box.appendChild(el("p", { class: "fcva-muted", text: "Missing data:" }));
            box.appendChild(el("ul", {}, v.questions.map(function (q) { return el("li", { text: q }); })));
        }
        box.appendChild(el("button", { type: "button", class: "fcva-link", text: "Close", onclick: function () { delete lastVoice[key]; rerenderSection(key); } }));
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
        if (r.totals.unverified && !confirm(r.totals.unverified + " items have not been verified. The PDF will indicate this. Continue?"))
            return;
        btn.disabled = true;
        var old = btn.textContent;
        btn.textContent = "Generating PDF\u2026";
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
        }).catch(function (e) { alert("PDF generation failed. " + (e && e.message ? e.message : "")); })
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
                alert("This file contains no calculator data that can be reloaded.");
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
            el("div", {}, [el("div", { class: "fcva-head__title", text: "Wealth Tax Calculator" }), el("div", { class: "fcva-head__sub", text: "2026 tax year \u00B7 valuation date: 2026. December 31. \u00B7 Act LXXV of 2026" })])
        ]);
        if (root.getAttribute("data-header") !== "0")
            root.appendChild(head);
        if (window.FCVA.speech && window.FCVA.speech.mount && CFG.dictation !== false) {
            root.appendChild(window.FCVA.speech.mount(function (r) { onVoiceResult("all", r); }));
        }
        var layout = el("div", { class: "fcva-layout" });
        sectionsEl = el("div", { class: "fcva-sections" });
        summaryEl = el("div", { class: "fcva-sum", role: "region", "aria-label": "Summary and PDF", "aria-live": "polite" });
        mbarAmt = el("span", { class: "fcva-mbar__amt" });
        layout.appendChild(sectionsEl);
        layout.appendChild(el("div", { class: "fcva-mbar" }, [
            el("span", {}, [el("span", { class: "fcva-mbar__lbl", text: "Wealth tax payable" }), mbarAmt]),
            el("button", { type: "button", class: "fcva-btn fcva-btn--primary fcva-btn--sm", text: "Summary and PDF", onclick: function () { summaryEl.scrollIntoView({ behavior: "smooth", block: "start" }); } })
        ]));
        layout.appendChild(summaryEl);
        root.appendChild(layout);
        root.appendChild(el("p", { class: "fcva-foot", text: "Indicative estimate, not tax advice. The calculator does not cover non-resident taxpayers, treaties or asset-management taxpayers." }));
        var LT = legalTexts();
        var para = function (t) { return String(t).split(/\n+/).filter(Boolean).map(function (x) { return el("p", { text: x }); }); };
        root.appendChild(el("details", { class: "fcva-legal" }, [el("summary", { text: "Legal and privacy notices" }), el("p", {}, [el("strong", { text: "Legal notice" })])]
            .concat(para(LT.legalText), [el("p", {}, [el("strong", { text: "Privacy notice" })])], para(LT.privacyText), LT.privacyUrl ? [el("p", {}, [el("a", { href: LT.privacyUrl, target: "_blank", rel: "noopener", text: "Privacy policy" })])] : [])));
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

/** Generated bilingual calculator; regenerate with scripts/build-adomatrix.ts. */
export default function mount(host){const cleanup=[];const listen=(target,type,fn,options)=>{target.addEventListener(type,fn,options);cleanup.push(()=>target.removeEventListener(type,fn,options));};const trackObserver=(fn)=>{const observer=new MutationObserver(fn);cleanup.push(()=>observer.disconnect());return observer;};
(function (root) {
    "use strict";
    const P = {
        min: 347000,
        cap: 24 * 347000,
        oldLimit: 18000000,
        newLimit: 22000000,
        credit: .06,
        vat: .27,
        vatLimit: 22000000
    };
    const pos = x => Math.max(0, x), round = x => Math.round(x);
    const HU = n => round(n).toLocaleString("en-GB");
    function taxCredit(wage, months = 12) { const m = P.min * months; return pos(P.credit * Math.min(wage, m) - P.credit * pos(wage - m)); }
    function useDiscount(amount, first, second = 0) { const a = pos(amount || 0), u1 = Math.min(a, pos(first)), u2 = Math.min(a - u1, pos(second)); return [u1, u2]; }
    const DUE = ["12 April 2027", "12 July 2027", "12 October 2027", "12 January 2028"];
    const QN = ["I.", "II.", "III.", "IV."];
    function calculate(i) {
        const r = i.revenue, b = Math.min(r, i.b2bAmount != null ? i.b2bAmount : r * (i.b2b || 0) / 100), dis = i.status === "disabled", main = i.status === "main" || dis, kataMain = i.status === "main", ret = i.status === "retired";
        const mmk = (base, months) => dis ? round(Math.min(pos(base), 2 * P.min * months) * .13) : 0;
        const start = Math.min(12, Math.max(1, Math.round(i.start || 1))), act = 13 - start, frac = act / 12;
        const salary = i.salary * act;
        const dPit = pos(i.discPit || 0), dSoc = pos(i.discSocial || 0), hasDisc = dPit > 0 || dSoc > 0;
        const vatForced = i.vat !== "vat" && r > P.vatLimit, vatOn = i.vat === "vat" || vatForced;
        const inputVat = vatOn ? round(i.costVat * P.vat / (1 + P.vat)) : 0, outputVat = vatOn ? round(r * P.vat) : 0;
        const costVatNet = i.costVat - inputVat, c = i.costFree + costVatNet;
        const vat = { on: vatOn, forced: vatForced, output: outputVat, input: inputVat, payable: outputVat - inputVat };
        const fee = { kata: i.feeKata, atalany: i.feeAtalany, ev: i.feeEv, kft: i.feeKft };
        function hipa(retail = false) {
            const lim = (retail ? 120000000 : 25000000) * frac;
            return round((i.hipamode === "simple" && r <= lim ? (r <= 12000000 * frac ? 2500000 : r <= 18000000 * frac ? 6000000 : 8500000) * frac : pos(r - i.hipaded)) * i.hipa / 100);
        }
        function hipaStep(h, retail = false) {
            const lim = (retail ? 120000000 : 25000000) * frac;
            if (!i.hipa)
                return "HIPA: 0 HUF (0% rate).";
            if (i.hipamode === "simple" && r <= lim) {
                const b = (r <= 12000000 * frac ? 2500000 : r <= 18000000 * frac ? 6000000 : 8500000) * frac;
                return `HIPA: simplified tiered base ${HU(b)} HUF \u00D7 ${String(i.hipa).replace(".", ",")}% = ${HU(h)} HUF.`;
            }
            return `HIPA: (revenue ${HU(r)} \u2212 deductible costs ${HU(i.hipaded)}) \u00D7 ${String(i.hipa).replace(".", ",")}% = ${HU(h)} HUF.`;
        }
        const kHipa = String(i.hipa).replace(".", ",") + "%";
        function hipaF(h, retail = false) {
            const lim = (retail ? 120000000 : 25000000) * frac;
            if (!i.hipa)
                return "0% rate";
            if (i.hipamode === "simple" && r <= lim) {
                const b = (r <= 12000000 * frac ? 2500000 : r <= 18000000 * frac ? 6000000 : 8500000) * frac;
                return `tiered base ${HU(b)} \u00D7 ${kHipa}`;
            }
            return `(${HU(r)} revenue \u2212 ${HU(i.hipaded)} deductible) \u00D7 ${kHipa}`;
        }
        function commonF(o) {
            const f = { costFree: "entered amount",
                costVat: vatOn ? `${HU(i.costVat)} gross \u2212 ${HU(inputVat)} deductible VAT` : `${HU(i.costVat)} gross (VAT is not deductible)`,
                admin: "entered annual fee", hipa: hipaF(o.hipa), tax: "sum of the taxes above", ratio: `${HU(o.tax)} taxes and contributions / ${HU(r)} revenue`,
                net: `${HU(r)} \u2212 ${HU(o.costFree)} \u2212 ${HU(o.costVatNet)} \u2212 ${HU(o.admin)} \u2212 ${HU(o.tax)}`, month: `${HU(o.net)} / ${act} month(s)`,
                vatOut: `${HU(r)} \u00D7 27%`, vatIn: `${HU(i.costVat)} \u00D7 27/127`, vatPay: `${HU(vat.output)} \u2212 ${HU(vat.input)}` };
            if (o.t.disc)
                f.disc = "relief applied from the entered allowance";
            return Object.assign(f, o.f || {});
        }
        function pack(name, kind, t, admin, h, notes, eligible = true, extra = {}) {
            const tax = Object.values(t).reduce((a, v) => a + v, 0) + h;
            const o = Object.assign({ name, kind, t, admin, hipa: h, tax, net: r - c - admin - tax, notes, eligible, costFree: i.costFree, costVatNet, vat, act }, extra);
            o.f = commonF(o);
            if (o.steps)
                o.steps.push(`Net proceeds: revenue ${HU(r)} \u2212 costs ${HU(c)} \u2212 accounting ${HU(admin)} \u2212 total taxes and contributions ${HU(tax)} = ${HU(o.net)} HUF.`);
            return o;
        }
        const tbCapOf = (tb, base, actual) => Math.min(tb, round(Math.min(pos(base), pos(actual)) * .185));
        const capStep = (cap, tb, u1, given) => given > u1 && cap < tb ? [`Social security relief is limited to ${HU(cap)} HUF: family contribution relief reduces only contributions on actual income, not the minimum-base top-up (${HU(tb - cap)} HUF) nem (Tbj. 34. \u00A7 (6)).`] : [];
        const discStep = (u1, u2, lab1, lab2) => (dPit || dSoc) ? [`Entered relief: PIT/TB ${HU(dPit)} HUF, Social contribution/KIVA ${HU(dSoc)} HUF. Applied: ${lab1} ${HU(u1)} HUF${lab2 ? `, ${lab2} ${HU(u2)} HUF` : ""}.`] : [];
        const disc = (pitUsed, socUsed) => ({ applicable: true, given: dPit + dSoc, pit: pitUsed, social: socUsed, used: pitUsed + socUsed, unused: pos(dPit - pitUsed) + pos(dSoc - socUsed) });
        const noDisc = { applicable: false, given: dPit + dSoc, pit: 0, social: 0, used: 0, unused: dPit + dSoc };
        const newLimit = P.newLimit * frac, oldLimit = P.oldLimit * frac;
        const fixed = (kataMain ? 100000 : 50000) * act, special = round(pos(r - newLimit) * .4), extra = round(pos(Math.min(b, pos(newLimit - (r - b))) * .15 - fixed));
        const PROF = { lawyer: ["Sole-practitioner lawyer", "e)", "law firm"], notary: ["Notary", "b)", "notarial firm"], bailiff: ["Independent judicial bailiff", "c)", "bailiff firm"], patent: ["Sole-practitioner patent attorney", "d)", "patent attorney firm"], vet: ["Veterinary practitioner", "f)", null] }[i.profession] || null;
        const profWhy = PROF ? `${PROF[0]} is not eligible: under section 3(17) of the PIT Act, ${PROF[1]} qualifies as a sole trader but not under the Sole Traders Act, as required for KATA (KATA Act, section 2(1)).` : "";
        const oldOK = kataMain && b === 0 && !i.excluded && !PROF;
        const oldWhy = PROF ? profWhy : !kataMain ? "Only full-time taxpayers may use this regime." : b > 0 ? "Not available with business payer revenue." : "Unavailable because of the specified exclusion.";
        const concentration = b > 0 && r > 0 && Math.min(i.largest || 0, b / r * 100) >= 50;
        const rows = [
            pack("Old KATA", "kata", { fixed: 75000 * act, special: round(pos(r - oldLimit) * .4) }, fee.kata, hipa(), oldOK ? "HUF 75,000 monthly, HUF 18 million threshold. Requires existing KATA status on 31 December 2026 (election deadline was 30 November 2026)." : oldWhy, oldOK, { benefit: kataMain ? 161000 : null, disc: noDisc, f: { fixed: `${act} month(s) \u00D7 75 000`, special: r > oldLimit ? `(${HU(r)} \u2212 ${HU(oldLimit)} threshold) \u00D7 40%` : `revenue is within the ${HU(oldLimit)} HUF threshold`, benefit: "fixed amount (KATA Act)" }, steps: [
                    `Fixed tax: ${act} month(s) \u00D7 75 000 = ${HU(75000 * act)} HUF.`,
                    `Threshold: 18 000 000 \u00D7 ${act}/12 = ${HU(oldLimit)} HUF; a revenue above threshold ${HU(pos(r - oldLimit))} HUF \u00D7 40% = ${HU(round(pos(r - oldLimit) * .4))} HUF special tax.`,
                    hipaStep(hipa()), (dPit || dSoc) ? "Reliefs cannot be claimed under KATA." : ""
                ].filter(Boolean) }),
            pack("New KATA", "kata", { fixed, special, extra }, fee.kata, hipa(), PROF ? profWhy : (kataMain ? "" : "Non-full-time taxpayers are not insured under this regime."), !i.excluded && !PROF, Object.assign({ benefit: kataMain ? 317000 : null, disc: noDisc, f: { fixed: `${act} month(s) \u00D7 ${HU(kataMain ? 100000 : 50000)}`, special: r > newLimit ? `(${HU(r)} \u2212 ${HU(newLimit)} threshold) \u00D7 40%` : `revenue is within the ${HU(newLimit)} HUF threshold`, extra: `${HU(Math.min(b, pos(newLimit - (r - b))))} business payer revenue \u00D7 15% \u2212 ${HU(fixed)} fixed tax`, benefit: "fixed amount (KATA Act)" }, steps: [
                    `Fixed tax: ${act} month(s) \u00D7 ${HU(kataMain ? 100000 : 50000)} = ${HU(fixed)} HUF (${kataMain ? "full-time" : "non-full-time"}).`,
                    `Threshold: 22 000 000 \u00D7 ${act}/12 = ${HU(newLimit)} HUF; a revenue above threshold ${HU(pos(r - newLimit))} HUF \u00D7 40% = ${HU(special)} HUF special tax.`,
                    `Additional tax: the business payer revenue within the threshold (private individual receipts of ${HU(r - b)} HUF use the threshold first) ${HU(Math.min(b, pos(newLimit - (r - b))))} HUF \u00D7 15% = ${HU(round(Math.min(b, pos(newLimit - (r - b))) * .15))} HUF, of which levonva a fixed taxt (${HU(fixed)} HUF) = ${HU(extra)} HUF.`,
                    hipaStep(hipa()), (dPit || dSoc) ? "Reliefs cannot be claimed under KATA." : ""
                ].filter(Boolean) }, concentration ? { noWin: true, warn: "At least 50% of revenue comes from one payer: tax status ends at year-end and cannot continue next year." } : {}))
        ];
        const months = Array.isArray(i.months) && i.months.length === 12 ? i.months.map((v, k) => k < start - 1 ? 0 : v) : Array.from({ length: 12 }, (_, k) => k < start - 1 ? 0 : r / act);
        const keep = 1 - i.ratio / 100, income = r * keep, free = P.min * 6, taxable = pos(income - free);
        const quarters = [];
        let base = 0, cumRev = 0, cumPitBase = 0;
        for (let q = 0; q < 4; q++) {
            const rev = months.slice(q * 3, q * 3 + 3).reduce((a, v) => a + v, 0);
            cumRev += rev;
            const activeM = [0, 1, 2].filter(k => q * 3 + k >= start - 1).length;
            const cumIncome = cumRev * keep, cumTaxable = pos(cumIncome - free);
            const own = pos(cumTaxable - base), minBase = main ? i.minimum * activeM : 0;
            const qBase = ret ? 0 : Math.max(minBase, own);
            base += qBase;
            const pitBase = cumTaxable - cumPitBase;
            cumPitBase = cumTaxable;
            quarters.push({ rev, cumIncome, cumTaxable, base: qBase, own, minBase, topUp: ret ? 0 : pos(minBase - own), activeM, mmk: ret ? 0 : mmk(qBase, activeM), pit: round(pitBase * .15), due: DUE[q] });
        }
        const extraBase = pos(base - taxable);
        {
            const mmkA = quarters.reduce((a, q) => a + q.mmk, 0);
            const pit = round(taxable * .15), tb = ret ? 0 : round(base * .185), social = ret ? 0 : round(base * .13) - mmkA;
            const tbCap = tbCapOf(tb, base, income);
            const [uPit, uTb] = useDiscount(dPit, pit, tbCap), [uSoc] = useDiscount(dSoc, social);
            const t = { pit, tb, social };
            if (uPit + uTb + uSoc > 0)
                t.disc = -(uPit + uTb + uSoc);
            const share = (used, tot, part) => tot ? used * part / tot : 0;
            quarters.forEach(q => {
                q.tb = ret ? 0 : round(q.base * .185);
                q.social = ret ? 0 : round(q.base * .13) - q.mmk;
                q.pitPay = round(pos(q.pit - share(uPit, pit, q.pit)));
                q.tbPay = round(pos(q.tb - share(uTb, tb, q.tb)));
                q.socPay = round(pos(q.social - share(uSoc, social, q.social)));
                q.pay = q.pitPay + q.tbPay + q.socPay;
            });
            const warnings = [];
            const qFree = quarters.findIndex(q => q.cumIncome > free);
            if (qFree < 0)
                warnings.push({ level: "info", text: `The exempt allowance (${HU(free)} HUF) is not used up by year-end, so no PIT arises.` });
            else
                warnings.push({ level: "info", text: `The exempt allowance (${HU(free)} HUF) is used up in ${QN[qFree]} quarter; PIT is payable thereafter.` });
            const tops = ret ? [] : quarters.map((q, k) => q.topUp > 0 ? `${QN[k]} (${HU(q.topUp)} HUF)` : null).filter(Boolean);
            if (tops.length) {
                if (extraBase > 0)
                    warnings.push({ level: "warn", text: `The minimum contribution base exceeds income in these quarters: ${tops.join(", ")}. At year-end, ${HU(extraBase)} HUF of additional contribution base remains` + (taxable < quarters.reduce((a, q) => a + q.minBase, 0) ? ", because annual taxable income is below the minimum contribution base." : ", because later quarters' income does not cover it. Spreading revenue more evenly can reduce this.") });
                else
                    warnings.push({ level: "info", text: `The minimum contribution base requires advance contributions in these quarters: ${tops.join(", ")}. These count against later income, so no additional contributions remain at year-end.` });
            }
            if (dis) {
                warnings.push({ level: "info", text: `Disability benefit recipients receive social contribution relief under section 13: monthly at most 2 \u00D7 ${HU(P.min)} HUF base \u00D7 13%. Annual relief: ${HU(mmkA)} HUF.` });
                warnings.push({ level: "warn", text: "Check the disability benefit earnings limit: if earnings exceed 150% of the minimum wage in three consecutive months, benefits may end. The calculator does not assess this." });
            }
            const limit = P.min * 12 * (i.ratio === 90 ? 50 : 10) * frac;
            if (r > limit)
                warnings.push({ level: "warn", text: `Revenue exceeds the flat-rate tax threshold of ${HU(limit)} HUF${act < 12 ? " (in proportion to active months)" : ""}: flat-rate tax is unavailable.` });
            rows.push(pack("Flat-rate tax", "atalany", t, fee.atalany, hipa(i.ratio === 90), `Taxable flat-rate income: ${HU(taxable)} HUF.` + (extraBase > 0 && !ret ? ` Due to the minimum contribution base, ${HU(extraBase)} HUF is added to the contribution base.` : ""), r <= limit, { quarters, base, income, free, months, start, warnings, benefit: ret ? null : base / act, disc: disc(uPit + uTb, uSoc), bases: { inc: income, pitBase: taxable, jb: ret ? null : base }, f: { b_inc: `${HU(r)} \u00D7 (100% \u2212 ${i.ratio}% expense ratio)`, b_pitBase: `${HU(income)} \u2212 ${HU(free)} exempt allowance`, b_jb: quarters.map((q, k) => `${QN[k]} ${HU(q.base)}${q.topUp > 0 ? " (min.)" : ""}`).join(" + "), pit: `(${HU(income)} income \u2212 ${HU(free)} exempt) \u00D7 15%`, tb: `${HU(base)} contribution base \u00D7 18,5%`, social: `${HU(base)} contribution base \u00D7 13%` + (mmkA ? ` \u2212 ${HU(mmkA)} relief (Social contribution tv. 13. \u00A7)` : ""), hipa: hipaF(hipa(i.ratio === 90), i.ratio === 90), benefit: `${HU(base)} contribution base / ${act} month(s)` }, steps: [
                    `Flat-rate assessed income: revenue ${HU(r)} \u00D7 (100% \u2212 ${i.ratio}% expense ratio) = ${HU(income)} HUF.`,
                    `Exempt allowance: half the annual minimum wage, 6 \u00D7 ${HU(P.min)} = ${HU(free)} HUF. No PIT, social security or social contribution applies to this.`,
                    `Taxable income: ${HU(income)} \u2212 ${HU(free)} = ${HU(taxable)} HUF; PIT 15% = ${HU(pit)} HUF.`,
                    ...(ret ? ["Pensioners in their own right pay no social security or social contribution."] : [
                        `Quarterly cumulative contribution base: cumulative taxable income less the base already assessed, ${main ? `but each quarter at least ${HU(i.minimum)} HUF \u00D7 active months (minimum contribution base)` : "without a minimum (non-full-time)"}: ` + quarters.map((q, k) => `${QN[k]} ${HU(q.base)}${q.topUp > 0 ? " (minimum)" : ""}`).join(", ") + ` = ${HU(base)} HUF.`,
                        main ? `The minimum is a floor, not an additional charge: annual contribution base at least ${HU(i.minimum * act)} HUF (monthly ${HU(i.minimum)} HUF \u00D7 31,5% = ${HU(i.minimum * .315)} HUF monthly social security + social contribution). Calculated base: ${HU(base)} HUF${extraBase > 0 ? `, of which ${HU(extraBase)} HUF additional base due to the minimum` : base > i.minimum * act ? ", above the minimum, so no top-up is needed" : ""}.` : "",
                        `Social security contribution: ${HU(base)} \u00D7 18,5% = ${HU(tb)} HUF; Social contribution: ${HU(base)} \u00D7 13% = ${HU(social)} HUF (together per month ${HU((tb + social) / act)} HUF).`
                    ]).filter(Boolean),
                    hipaStep(hipa(i.ratio === 90), i.ratio === 90), ...discStep(uPit + uTb, uSoc, "PIT/TB", "Social contribution"), ...capStep(tbCap, tb, uPit + uTb, dPit)
                ] }));
        }
        function business(kind) {
            const ev = kind === "ev", kiva = kind === "kiva", employee = !ev && i.member === "employee";
            const admin = ev ? fee.ev : fee.kft;
            const sb = employee ? (ret ? salary : Math.max(salary, P.min * act * .3)) : main ? Math.max(salary, i.minimum * act) : salary;
            const credit = employee ? round(Math.min(salary * .15, taxCredit(salary, act))) : 0;
            const pit0 = round(salary * .15) - credit;
            const tb = ret ? 0 : round(sb * .185);
            const mk = ret || kiva || !(ev || employee) ? 0 : mmk(sb, act);
            const employer = ret ? 0 : round(sb * (kiva ? .10 : .13)) - mk;
            const tbCap = tbCapOf(tb, sb, salary);
            const [uPit, uTb] = useDiscount(dPit, pit0, tbCap);
            const uSoc = kiva ? 0 : useDiscount(dSoc, employer)[0];
            const capLeft = pos(P.cap - salary - i.other);
            const pens = i.pensioner || 0, pensPit = pens ? round(pens * .15 - Math.min(pens * .15, taxCredit(pens))) : 0;
            function settle(h) {
                const profit = r - c - admin - h - salary - (employer - uSoc) - pens, base = pos(profit);
                let corporate, dividend;
                if (kiva) {
                    dividend = base / 1.1;
                    corporate = round(base - dividend);
                }
                else {
                    corporate = round(base * .09);
                    dividend = pos(base - corporate);
                }
                return { profit, corporate, dividend };
            }
            let h = hipa(), s = settle(h), hipaNote = "";
            if (kiva) {
                for (let k = 0; k < 4; k++) {
                    const kivaWage = ret ? 0 : sb;
                    const alt = round((kivaWage + s.dividend) * 1.2 * i.hipa / 100);
                    const nh = Math.min(hipa(), alt);
                    if (nh === h)
                        break;
                    h = nh;
                    s = settle(h);
                }
                if (h < hipa())
                    hipaNote = " Local business tax on 1.2 times the KIVA base.";
            }
            let uKiva = 0;
            if (kiva) {
                uKiva = useDiscount(dSoc, s.corporate + employer)[0];
                s.dividend += uKiva;
            }
            const dp = round(s.dividend * .15), ds = round(Math.min(s.dividend, capLeft) * .13);
            const t = { pit: pit0, tb, social: kiva ? 0 : employer, ppit: pensPit, profit: s.corporate + (kiva ? employer : 0), dp, ds };
            const used = uPit + uTb + uSoc + uKiva;
            if (used > 0)
                t.disc = -used;
            const name = ev ? "Entrepreneurial PIT" : kiva ? "KIVA \u2013 Kft." : "TAO \u2013 Kft.";
            let note = s.profit < 0 ? "Drawings and costs exceed revenue." : "All profits distributed as dividends.";
            if (employee)
                note += ` Member in employment; wage tax credit: ${HU(credit)} HUF.`;
            if (pens)
                note += ` Pensioner employee salary: ${HU(pens)} HUF, net salary is included in net proceeds.`;
            const steps = [
                `Drawings / salary: ${act} month(s) \u00D7 ${HU(i.salary)} = ${HU(salary)} HUF; PIT 15% = ${HU(round(salary * .15))} HUF${credit ? ` \u2212 wage tax credit ${HU(credit)} HUF = ${HU(pit0)} HUF` : ""}.`,
                ret ? "Pensioners in their own right pay no social security or social contribution." : `Contribution base: ${employee ? "salary, but at least 30% of the minimum wage" : main ? "drawings, but for full-time taxpayers at least the minimum contribution base" : "a drawings"} = ${HU(sb)} HUF; TB 18,5% = ${HU(tb)} HUF; ${kiva ? "KIVA 10%" : "Social contribution 13%"} = ${HU(employer)} HUF.`,
                ...(pens ? [`Pensioner employee salary: ${HU(pens)} HUF; PIT 15% wage tax creditsal = ${HU(pensPit)} HUF.`] : []),
                `Profit: revenue ${HU(r)} \u2212 costs ${HU(c)} \u2212 accounting ${HU(admin)} \u2212 HIPA ${HU(h)} \u2212 salary ${HU(salary)} \u2212 ${kiva ? "KIVA on salary" : "Social contribution"} ${HU(employer - uSoc)}${pens ? ` \u2212 pensioner salary ${HU(pens)}` : ""} = ${HU(s.profit)} HUF.`,
                kiva ? `KIVA: when distributing all profits, dividends = profit / 1,1 = ${HU(s.dividend - uKiva)} HUF; KIVA = ${HU(s.corporate)} HUF (including salary-related ${HU(employer)} HUF, combined ${HU(s.corporate + employer)} HUF).`
                    : `${ev ? "Entrepreneurial PIT" : "Corporate income tax"}: ${HU(pos(s.profit))} \u00D7 9% = ${HU(s.corporate)} HUF; distributable ${ev ? "entrepreneurial dividend base" : "dividend"}: ${HU(s.dividend)} HUF.`,
                `Dividend PIT: ${HU(s.dividend)} \u00D7 15% = ${HU(dp)} HUF; dividend Social contribution 13% up to 24 \u00D7 minimum wage (${HU(P.cap)} HUF) ceiling, remaining after salary and other income ${HU(capLeft)} HUF: ${HU(ds)} HUF.`,
                hipaStep(hipa()) + (hipaNote ? " For KIVA taxpayers, 1.2 times the KIVA base is lower and is used." : ""),
                ...discStep(uPit + uTb, uSoc + uKiva, "PIT/TB", kiva ? "KIVA" : "Social contribution"), ...capStep(tbCap, tb, uPit + uTb, dPit)
            ];
            const bases = { pitBase: salary, jb: ret ? null : sb, profit: s.profit, dividend: s.dividend };
            const f = { b_pitBase: `${act} month(s) \u00D7 ${HU(i.salary)} drawings / salary`,
                b_jb: employee ? `max(${HU(salary)} salary; ${HU(P.min * act * .3)} = minimum wage 30%-a)` : main ? `max(${HU(salary)} drawings; ${HU(i.minimum * act)} minimum)` : `${HU(salary)} drawings`,
                b_profit: `${HU(r)} \u2212 ${HU(c)} costs \u2212 ${HU(admin)} accounting \u2212 ${HU(h)} HIPA \u2212 ${HU(salary)} salary \u2212 ${HU(employer - uSoc)} ${kiva ? "KIVA" : "Social contribution"}${pens ? ` \u2212 ${HU(pens)} pensioner salary` : ""}`,
                b_dividend: kiva ? `${HU(pos(s.profit))} profit / 1,1${uKiva ? ` + ${HU(uKiva)} KIVA-relief` : ""}` : `${HU(pos(s.profit))} profit \u2212 ${HU(s.corporate)} ${ev ? "entrepreneurial PIT" : "corporate income tax"}`,
                pit: `${HU(salary)} drawings \u00D7 15%` + (credit ? ` \u2212 ${HU(credit)} wage tax credit` : ""), tb: `${HU(sb)} contribution base \u00D7 18,5%`,
                profit: kiva ? `(${HU(pos(s.profit))} \u2212 ${HU(pos(s.profit))} / 1,1) + ${HU(employer)} KIVA on salary` : `${HU(pos(s.profit))} profit \u00D7 9%`,
                dp: `${HU(s.dividend)} ${ev ? "dividend base" : "dividend"} \u00D7 15%`, ds: `min(${HU(s.dividend)}; ${HU(capLeft)} ceiling) \u00D7 13%`,
                benefit: `${HU(sb)} contribution base / ${act} month(s)`, hipa: hipaNote ? `(${HU(ret ? 0 : sb)} + ${HU(s.dividend - uKiva)}) \u00D7 1,2 \u00D7 ${kHipa}` : hipaF(h) };
            if (!kiva)
                f.social = `${HU(sb)} contribution base \u00D7 13%` + (mk ? ` \u2212 ${HU(mk)} relief (Social contribution tv. 13. \u00A7)` : "");
            if (mk)
                steps.splice(2, 0, `Reduced working capacity: ${ev ? "sole trader for themselves" : "payer for the employee"} claims social contribution relief (section 13): monthly at most 2 \u00D7 ${HU(P.min)} HUF \u00D7 13% = ${HU(mk)} HUF.`);
            if (!ev && PROF && PROF[2])
                steps.unshift(`${PROF[0]} t\u00E1rsas form\u00E1ban ${PROF[2]}ban m\u0171k\u00F6dhet (Kft.-ben nem); ${/^[aáeéiíoóöőuúüű]/.test(PROF[2]) ? "az" : "a"} ${PROF[2]} TAO- \u00E9s KIVA-alany is lehet (Katv. 16. \u00A7 (1)), a sz\u00E1m\u00EDt\u00E1s a Kft.-vel azonos.`);
            if (dis && !ev && !employee && !kiva)
                steps.splice(2, 0, "Disability-related social contribution relief is unavailable for entrepreneurial Kft. members, but available in employment (Advanced settings).");
            if (pens)
                f.ppit = `${HU(pens)} \u00D7 15% \u2212 wage tax credit`;
            return pack(name, kind, t, admin, h, note + hipaNote, true, { credit, benefit: ret ? null : sb / act, disc: disc(uPit + uTb, uSoc + uKiva), steps, f, bases });
        }
        rows.push(business("ev"), business("tao"), business("kiva"));
        {
            const employee = i.member === "employee";
            const sb = employee ? (ret ? salary : Math.max(salary, P.min * act * .3)) : main ? Math.max(salary, i.minimum * act) : salary;
            const credit = employee ? round(Math.min(salary * .15, taxCredit(salary, act))) : 0;
            const mkE = ret ? 0 : mmk(sb, act), social = ret ? 0 : round(sb * .13) - mkE, tb = ret ? 0 : round(sb * .185), pit = round(salary * .15) - credit;
            const tbCap = tbCapOf(tb, sb, salary);
            const [uPit, uTb] = useDiscount(dPit, pit, tbCap), [uSoc] = useDiscount(dSoc, social);
            const ekhoBase = pos(r - salary - (social - uSoc)), ekho = round(ekhoBase * (ret ? .095 : .15));
            const limit = 60000000 * Math.min(1, salary / (P.min * 12));
            const ok = i.ekhoOk === "yes" || i.ekhoOk === true, overLimit = ekhoBase > limit;
            const t = { pit, tb, social, ekho };
            const used = uPit + uTb + uSoc;
            if (used > 0)
                t.disc = -used;
            const o = pack("EKHO", "ekho", t, i.feeEkho, 0, PROF ? `${PROF[0]} is not eligible: EKHO applies only to professions listed in section 3 of the EKHO Act (mainly arts, media and sport).` : `EKHO base: ${HU(ekhoBase)} HUF.`, !PROF, { benefit: ret ? null : sb / act, benefitNote: "on salary; the EKHO base counts differently toward benefits", disc: disc(uPit + uTb, uSoc), bases: { pitBase: salary, jb: ret ? null : sb, ekhoBase }, f: { b_pitBase: `${HU(salary)} drawings / salary`, b_jb: main && !employee ? `max(${HU(salary)}; ${HU(i.minimum * act)} minimum)` : `${HU(sb)}`, b_ekhoBase: `${HU(r)} \u2212 ${HU(salary)} drawings \u2212 ${HU(social - uSoc)} Social contribution`, pit: `${HU(salary)} drawings \u00D7 15%` + (credit ? ` \u2212 ${HU(credit)} wage tax credit` : ""), tb: `${HU(sb)} \u00D7 18,5%`, social: `${HU(sb)} \u00D7 13%` + (mkE ? ` \u2212 ${HU(mkE)} relief (Social contribution tv. 13. \u00A7)` : ""), ekho: `(${HU(r)} \u2212 ${HU(salary)} \u2212 ${HU(social - uSoc)}) \u00D7 ${ret ? "9,5%" : "15%"}`, benefit: `${HU(sb)} contribution base / ${act} month(s)`, hipa: "not included under EKHO" }, steps: [
                    `Drawings / salary taxed under general rules: ${HU(salary)} HUF; PIT 15% = ${HU(pit)} HUF${credit ? ` (wage tax creditsal)` : ""}${ret ? "" : `; contribution base ${HU(sb)} HUF: TB 18,5% = ${HU(tb)} HUF, Social contribution 13% = ${HU(social)} HUF`}.`,
                    `EKHO base: revenue ${HU(r)} \u2212 drawings ${HU(salary)} \u2212 Social contribution ${HU(social - uSoc)} = ${HU(ekhoBase)} HUF; EKHO ${ret ? "9,5%" : "15%"} = ${HU(ekho)} HUF (payer EKHO abolished from 1 August 2023).`,
                    `EKHO threshold: HUF 60 million annually, proportionately reduced if ordinary taxable income is below the annual minimum wage: ${HU(limit)} HUF.`,
                    "Costs: only VAT-exempt costs and payroll fees; VAT-bearing costs and local business tax are excluded from this column.",
                    ...discStep(uPit + uTb, uSoc, "PIT/TB", "Social contribution"), ...capStep(tbCap, tb, uPit + uTb, dPit)
                ] });
            o.costVatNet = 0;
            o.vat = { on: false, forced: vat.forced, output: 0, input: 0, payable: 0 };
            o.net = r - i.costFree - i.feeEkho - o.tax;
            o.f.costVat = "not included under EKHO";
            o.f.net = `${HU(r)} \u2212 ${HU(i.costFree)} \u2212 ${HU(i.feeEkho)} payroll \u2212 ${HU(o.tax)}`;
            o.f.month = `${HU(o.net)} / ${act} month(s)`;
            o.f.admin = "payroll fee";
            o.steps[o.steps.length - 1] = `Net proceeds: revenue ${HU(r)} \u2212 VAT-exempt costs ${HU(i.costFree)} \u2212 payroll ${HU(i.feeEkho)} \u2212 total taxes and contributions ${HU(o.tax)} = ${HU(o.net)} HUF.`;
            if (overLimit) {
                o.eligible = false;
                o.notes = `The EKHO base (${HU(ekhoBase)} HUF) exceeds the ${HU(limit)} HUF annual threshold.`;
            }
            else if (!ok) {
                o.noWin = true;
                o.warn = "Available only for activities under the EKHO Act (e.g. artistic or journalistic) \u2013 select eligibility under \u201CAdvanced settings\u201D.";
            }
            rows.push(o);
        }
        {
            const costs = i.costFree, budget = pos(r - costs), rate = ret ? 0 : .13;
            let gross = budget / (1 + rate), uSoc = 0;
            if (rate && dSoc > 0) {
                uSoc = Math.min(dSoc, rate * budget);
                gross = (budget + uSoc) / (1 + rate);
            }
            let mkB = 0;
            if (rate && dis)
                for (let k = 0; k < 6; k++) {
                    mkB = .13 * Math.min(gross, 2 * P.min * act);
                    gross = (budget + uSoc + mkB) / (1 + rate);
                }
            mkB = round(mkB);
            const social = ret ? 0 : round(gross * rate) - mkB, tb = ret ? 0 : round(gross * .185);
            const credit = round(Math.min(gross * .15, taxCredit(gross, act))), pit = round(gross * .15) - credit;
            const [uPit, uTb] = useDiscount(dPit, pit, tb);
            const t = { pit, tb, social };
            const used = uPit + uTb + round(uSoc);
            if (used > 0)
                t.disc = -used;
            const tax = Object.values(t).reduce((a, v) => a + v, 0);
            rows.push({ name: "Employment", kind: "employee", t, admin: 0, hipa: 0, tax, net: r - costs - tax, eligible: true, benchmark: true, benefit: ret ? null : gross / act, act,
                costFree: costs, costVatNet: 0, vat: { on: false, forced: vat.forced, output: 0, input: 0, payable: 0 }, disc: disc(uPit + uTb, round(uSoc)),
                bases: { pitBase: gross, jb: ret ? null : gross },
                f: { b_pitBase: `(${HU(r)} \u2212 ${HU(costs)}${uSoc + mkB ? ` + ${HU(uSoc + mkB)} relief` : ""}) / ${rate ? "1,13" : "1"} = gross salary`, b_jb: "the gross salary", costFree: "entered amount", costVat: "not applicable to employment", admin: "not applicable to employment", hipa: "not applicable to employment",
                    pit: `${HU(gross)} gross \u00D7 15% \u2212 ${HU(credit)} wage tax credit`, tb: `${HU(gross)} gross \u00D7 18,5%`, social: `${HU(gross)} gross \u00D7 13%` + (mkB ? ` \u2212 ${HU(mkB)} relief (Social contribution tv. 13. \u00A7)` : "") + (uSoc ? ` \u2212 relief` : ""),
                    tax: "sum of the taxes above", ratio: `${HU(tax)} / ${HU(r)}`, net: `${HU(r)} \u2212 ${HU(costs)} \u2212 ${HU(tax)}`, month: `${HU(r - costs - tax)} / ${act} month(s)`,
                    benefit: `${HU(gross)} gross / ${act} month(s)`, disc: "relief applied from the entered allowance" },
                notes: `The same total employer wage cost yields monthly gross salary of ${HU(gross / act)} HUF; wage tax credit: ${HU(credit)} HUF.`, steps: [
                    `Total employer wage cost: revenue ${HU(r)} \u2212 VAT-exempt costs ${HU(costs)} = ${HU(budget)} HUF.`,
                    `Gross salary: ${HU(budget)}${rate ? ` / 1,13${uSoc || mkB ? ` (Social contribution-kedvezm\u00E9nnyel: (${HU(budget)} + ${HU(uSoc + mkB)}) / 1,13)` : ""}` : ""} = ${HU(gross)} HUF (monthly ${HU(gross / act)} HUF); Social contribution 13% = ${HU(social)} HUF${mkB ? ` (a Social contribution tv. 13. \u00A7 szerinti ${HU(mkB)} HUF relief ut\u00E1n)` : ""}.`,
                    ret ? "Pensioners in their own right pay no social security or social contribution." : `Social security contribution: ${HU(gross)} \u00D7 18,5% = ${HU(tb)} HUF.`,
                    `PIT: ${HU(gross)} \u00D7 15% = ${HU(round(gross * .15))} HUF \u2212 wage tax credit ${HU(credit)} HUF = ${HU(pit)} HUF. Wage tax credit: 6% of salary up to the minimum wage, reduced by 6% of the portion above it.`,
                    ...discStep(uPit + uTb, round(uSoc), "PIT/TB", "Social contribution"),
                    `Net salary: revenue ${HU(r)} \u2212 VAT-exempt costs ${HU(costs)} \u2212 total taxes and contributions ${HU(tax)} = ${HU(r - costs - tax)} HUF.`
                ] });
        }
        return rows;
    }
    function summarize(rows, shown) {
        const visible = shown ? rows.filter(x => shown.includes(x.name)) : rows;
        const valid = visible.filter(x => x.eligible);
        const forms = valid.filter(x => !x.benchmark && !x.noWin);
        const best = forms.length ? forms.reduce((a, b) => a.net >= b.net ? a : b) : null;
        const katas = valid.filter(x => x.kind === "kata");
        let cols = valid, keptKata = null;
        if (katas.length > 1) {
            keptKata = katas.reduce((a, c) => a.net >= c.net ? a : c);
            cols = valid.filter(x => x.kind !== "kata" || x === keptKata);
        }
        const rank = [...valid].sort((a, b) => (a.benchmark - b.benchmark) || (b.net - a.net)).map(x => ({ row: x, diff: best ? x.net - best.net : 0 }));
        return { visible, valid, best, cols, keptKata, rank, hidden: visible.filter(x => !x.eligible).map(x => x.name) };
    }
    const api = { calculate, summarize, taxCredit, P };
    root.XLNTMatrixEngine = api;
})(typeof window !== "undefined" ? window : globalThis);

const XLNTMatrixEngine=window.XLNTMatrixEngine;
(function (root) {
    "use strict";
    const K = 2.5;
    const FONT = "-apple-system,\"Segoe UI\",Roboto,Helvetica,Arial,sans-serif";
    const C = { fc: "#216346", dark: "#164c35", text: "#164c35", muted: "#54637b", line: "#d4e5da", soft: "#f4f8f5", best: "#edf6f0", total: "#e0f0e5",
        zebra: "#f4f8f5", red: "#d93025", green: "#1d8a4b", greenSoft: "#e6f6ec", amber: "#6b4a0c", amberSoft: "#fff6e5", track: "#d4e5da", na: "#7d4250" };
    const M = 36;
    function page(w, h) {
        const cv = document.createElement("canvas");
        cv.width = Math.round(w * K);
        cv.height = Math.round(h * K);
        const x = cv.getContext("2d");
        x.scale(K, K);
        x.fillStyle = "#fff";
        x.fillRect(0, 0, w, h);
        x.textBaseline = "alphabetic";
        return { cv, x, w, h };
    }
    const font = (x, size, weight) => { x.font = `${weight || 400} ${size}px ${FONT}`; };
    function text(x, s, px, py, o) { o = o || {}; font(x, o.size || 10, o.weight); x.fillStyle = o.color || C.text; x.textAlign = o.align || "left"; x.fillText(s, px, py); x.textAlign = "left"; }
    function wrap(x, s, maxW, size, weight) {
        font(x, size, weight);
        const out = [];
        for (const para of String(s).split("\n")) {
            let line = "";
            for (const w of para.split(/\s+/).filter(Boolean)) {
                const t = line ? line + " " + w : w;
                if (x.measureText(t).width > maxW && line) {
                    out.push(line);
                    line = w;
                }
                else
                    line = t;
            }
            out.push(line);
        }
        return out;
    }
    function rrect(x, px, py, w, h, r, fill, stroke) {
        x.beginPath();
        x.moveTo(px + r, py);
        x.arcTo(px + w, py, px + w, py + h, r);
        x.arcTo(px + w, py + h, px, py + h, r);
        x.arcTo(px, py + h, px, py, r);
        x.arcTo(px, py, px + w, py, r);
        x.closePath();
        if (fill) {
            x.fillStyle = fill;
            x.fill();
        }
        if (stroke) {
            x.strokeStyle = stroke;
            x.lineWidth = .8;
            x.stroke();
        }
    }
    function header(p, doc, logo, sub) {
        const { x, w } = p;
        let lh = 0;
        if (logo) {
            lh = 130 * logo.naturalHeight / logo.naturalWidth;
            x.drawImage(logo, M, 28, 130, lh);
        }
        else
            text(x, "XLNT BI", M, 50, { size: 20, weight: 700, color: C.fc });
        text(x, "XLNT Tax Matrix 2027", w - M, 46, { size: 20, weight: 700, color: C.fc, align: "right" });
        text(x, sub, w - M, 61, { size: 9, color: C.muted, align: "right" });
        text(x, "Prepared: " + doc.date, w - M, 73, { size: 8, color: C.muted, align: "right" });
        text(x, "Legislative snapshot: 1 January 2027", w - M, 84, { size: 8, color: C.muted, align: "right" });
        const y = Math.max(28 + lh, 87) + 10;
        x.fillStyle = C.fc;
        x.fillRect(M, y, w - 2 * M, 2);
        return y + 18;
    }
    function footer(p, n, total, doc) {
        const { x, w, h } = p;
        x.fillStyle = C.line;
        x.fillRect(M, h - 34, w - 2 * M, .8);
        const L = wrap(x, doc.footer, w - 2 * M - 80, 7);
        L.forEach((l, k) => text(x, l, M, h - 22 + (k - (L.length - 1)) * 9 + (L.length > 1 ? 4.5 : 0), { size: 7, color: C.muted }));
        text(x, `xlntbi.hu \u00B7 ${n}/${total}`, w - M, h - 22, { size: 7, color: C.muted, align: "right" });
    }
    function inputsBox(p, y, doc) {
        const { x, w } = p, NC = w > 700 ? 3 : 2, colW = (w - 2 * M - 12 * NC) / NC, rows = Math.ceil(doc.inputs.length / NC), h = 24 + rows * 14 + 6;
        rrect(x, M, y, w - 2 * M, h, 8, C.soft, C.line);
        text(x, "Entered figures", M + 12, y + 16, { size: 9.5, weight: 700, color: C.fc });
        doc.inputs.forEach(([k, v], n) => {
            const col = Math.floor(n / rows), r = n % rows, px = M + 12 + col * (colW + 12), py = y + 32 + r * 14;
            font(x, 8.5);
            const lw = x.measureText(k).width, avail = colW - 12 - lw - 8;
            let sz = 8.5, val = String(v);
            font(x, sz, 650);
            while (sz > 6.6 && x.measureText(val).width > avail) {
                sz -= .3;
                font(x, sz, 650);
            }
            while (val.length > 4 && x.measureText(val).width > avail)
                val = val.slice(0, -2).trimEnd() + "\u2026", font(x, sz, 650);
            text(x, k, px, py, { size: 8.5, color: C.muted });
            text(x, val, px + colW - 12, py, { size: sz, weight: 650, align: "right" });
        });
        return y + h + 12;
    }
    function cardHeight(x, c, cw) {
        let h = 20;
        if (!c.eligible)
            return h + wrap(x, "Not available for these inputs", cw - 20, 8.5).length * 11 + (c.why ? wrap(x, c.why, cw - 20, 7.5).length * 10 + 4 : 0) + 14;
        h += 22 + 10 + 10 + 12 * 3;
        if (c.benefitNote)
            h += wrap(x, c.benefitNote, cw - 20, 7.5).length * 9.5;
        if (c.disc)
            h += wrap(x, c.disc, cw - 20, 7.5).length * 9.5 + 3;
        if (c.diff)
            h += 10;
        if (c.best)
            h += 18;
        if (c.warn)
            h += wrap(x, c.warn, cw - 28, 7.5).length * 9.5 + 12;
        return h + 10;
    }
    function card(p, c, px, py, cw, ch) {
        const { x } = p;
        rrect(x, px, py, cw, ch, 8, c.best ? C.best : "#fff", c.best ? C.fc : C.line);
        if (c.best) {
            x.fillStyle = C.fc;
            x.fillRect(px + 1, py + 8, 3, ch - 16);
        }
        let y = py + 16;
        text(x, c.name, px + 10, y, { size: 10.5, weight: 700, color: C.dark });
        if (!c.eligible) {
            wrap(x, "Not available for these inputs", cw - 20, 8.5).forEach(l => { y += 13; text(x, l, px + 10, y, { size: 8.5, color: C.na }); });
            if (c.why) {
                y += 4;
                wrap(x, c.why, cw - 20, 7.5).forEach(l => { y += 10; text(x, l, px + 10, y, { size: 7.5, color: C.muted }); });
            }
            return;
        }
        y += 21;
        text(x, c.net, px + 10, y, { size: 15, weight: 750, color: C.fc });
        y += 11;
        text(x, "annual net proceeds", px + 10, y, { size: 7.5, color: C.muted });
        if (c.diff) {
            y += 10;
            text(x, c.diff, px + 10, y, { size: 7.5, weight: 650, color: C.text });
        }
        y += 6;
        rrect(x, px + 10, y, cw - 20, 4, 2, C.track);
        rrect(x, px + 10, y, Math.max(4, (cw - 20) * c.bar / 100), 4, 2, C.fc);
        y += 16;
        text(x, "Monthly", px + 10, y, { size: 8.5, color: C.muted });
        text(x, c.month, px + cw - 10, y, { size: 8.5, weight: 650, align: "right" });
        y += 12;
        text(x, "Taxes and contributions", px + 10, y, { size: 8.5, color: C.muted });
        font(x, 8.5, 700);
        const pw = x.measureText(c.pct).width;
        text(x, c.pct, px + cw - 10, y, { size: 8.5, weight: 700, color: C.red, align: "right" });
        text(x, c.tax + "  \u00B7", px + cw - 14 - pw, y, { size: 8.5, weight: 650, align: "right" });
        y += 12;
        text(x, "Benefit base", px + 10, y, { size: 8.5, color: C.muted });
        text(x, c.benefit, px + cw - 10, y, { size: 8.5, weight: 650, align: "right" });
        if (c.benefitNote)
            wrap(x, c.benefitNote, cw - 20, 7.5).forEach(l => { y += 9.5; text(x, l, px + cw - 10, y, { size: 7.5, color: C.muted, align: "right" }); });
        if (c.disc) {
            y += 3;
            wrap(x, c.disc, cw - 20, 7.5).forEach(l => { y += 9.5; text(x, l, px + 10, y, { size: 7.5, weight: 600, color: C.green }); });
        }
        if (c.best) {
            y += 7;
            rrect(x, px + 10, y, cw - 20, 14, 7, C.greenSoft);
            text(x, "Highest calculated net proceeds", px + cw / 2, y + 10, { size: 7.5, weight: 700, color: C.green, align: "center" });
            y += 11;
        }
        if (c.warn) {
            y += 8;
            const L = wrap(x, c.warn, cw - 28, 7.5);
            rrect(x, px + 10, y, cw - 20, L.length * 9.5 + 7, 5, C.amberSoft);
            L.forEach((l, k) => text(x, l, px + 14, y + 10 + k * 9.5, { size: 7.5, color: C.amber }));
        }
    }
    function detailTable(ctx, y, doc) {
        let p = ctx.p;
        const t = doc.table, n = t.head.length, labelW = 158, FS = 6.4, LH = 7.6;
        const colW = (p.w - 2 * M - labelW) / n;
        function head() {
            const { x, w } = p;
            const heads = t.head.map(s => wrap(x, s, colW - 8, 8, 700)), hh = Math.max(...heads.map(l => l.length)) * 10 + 10;
            rrect(x, M, y, w - 2 * M, hh, 6, C.dark);
            text(x, "HUF / year", M + 8, y + hh / 2 + 3, { size: 8, weight: 700, color: "#fff" });
            heads.forEach((L, k) => L.forEach((l, j) => text(x, l, M + labelW + colW * (k + 1) - 6, y + 14 + j * 10 + (hh - 10 - L.length * 10) / 2, { size: 8, weight: 700, color: "#fff", align: "right" })));
            y += hh;
        }
        head();
        t.rows.forEach((r, k) => {
            let { x, w } = p;
            const nameL = wrap(x, r.name, labelW - 12, 8.3, /netrow|total|ratio/.test(r.cls) ? 700 : 400);
            const fxL = r.fx ? r.fx.map(f => f ? wrap(x, f, colW - 8, FS) : []) : [];
            const extra = Math.max(0, ...fxL.map(L => L.length));
            const rh = Math.max(15.5, 4 + nameL.length * 10 + 1.5) + (extra ? extra * LH + 2 : 0);
            if (y + rh > p.h - 48) {
                p = ctx.newPage();
                ({ x, w } = p);
                y = ctx.top;
                head();
            }
            const bg = r.cls === "fcam-netrow" ? C.total : r.cls === "fcam-total" ? C.soft : r.cls === "fcam-baserow" ? "#f1ecfc" : k % 2 ? C.zebra : null;
            if (bg) {
                x.fillStyle = bg;
                x.fillRect(M, y, w - 2 * M, rh);
            }
            const strong = /netrow|total|ratio/.test(r.cls), col = r.cls === "fcam-ratio" ? C.red : r.cls === "fcam-discrow" ? C.green : r.cls === "fcam-netrow" ? C.fc : r.cls === "fcam-vat" ? C.muted : C.text;
            nameL.forEach((l, j) => text(x, l, M + 8, y + 11 + j * 10, { size: 8.3, weight: strong ? 700 : 400, color: r.cls === "fcam-vat" ? C.muted : C.text }));
            r.cells.forEach((v, j) => {
                const cx = M + labelW + colW * (j + 1) - 6;
                text(x, v, cx, y + 11, { size: 8.3, weight: strong ? 700 : 400, color: v === "\u2014" ? C.muted : col, align: "right" });
                (fxL[j] || []).forEach((l, m) => text(x, l, cx, y + 11 + 9 + m * LH, { size: FS, color: C.muted, align: "right" }));
            });
            if (extra) {
                x.fillStyle = C.line;
                x.fillRect(M, y + rh - .4, w - 2 * M, .4);
            }
            y += rh;
        });
        p.x.fillStyle = C.line;
        p.x.fillRect(M, y, p.w - 2 * M, .8);
        ctx.p = p;
        return y + 12;
    }
    function paragraph(p, y, s, o) { o = o || {}; const L = wrap(p.x, s, p.w - 2 * M, o.size || 8, o.weight); L.forEach(l => { text(p.x, l, M, y, { size: o.size || 8, color: o.color || C.muted, weight: o.weight }); y += (o.size || 8) * 1.35; }); return y + 4; }
    async function loadLogo(src) {
        if (!src)
            return null;
        const im = new Image();
        im.src = src;
        try {
            await im.decode();
            return im;
        }
        catch (e) {
            return null;
        }
    }
    function pdf(pages, title) {
        const enc = new TextEncoder(), parts = [], offs = [];
        let len = 0;
        const put = d => { const b = typeof d === "string" ? enc.encode(d) : d; parts.push(b); len += b.length; };
        const obj = (id, body, stream) => { offs[id] = len; put(`${id} 0 obj
${body}
`); if (stream) {
            put("stream\n");
            put(stream);
            put("\nendstream\n");
        } put("endobj\n"); };
        put("%PDF-1.4\n%\u00E2\u00E3\u00CF\u00D3\n");
        const n = pages.length, kids = pages.map((_, k) => `${3 + k * 3} 0 R`).join(" ");
        obj(1, "<< /Type /Catalog /Pages 2 0 R >>");
        obj(2, `<< /Type /Pages /Count ${n} /Kids [${kids}] >>`);
        pages.forEach((pg, k) => {
            const id = 3 + k * 3, w = pg.w.toFixed(2), h = pg.h.toFixed(2), cs = enc.encode(`q ${w} 0 0 ${h} 0 0 cm /Im0 Do Q`);
            obj(id, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${w} ${h}] /Resources << /XObject << /Im0 ${id + 2} 0 R >> >> /Contents ${id + 1} 0 R >>`);
            obj(id + 1, `<< /Length ${cs.length} >>`, cs);
            obj(id + 2, `<< /Type /XObject /Subtype /Image /Width ${pg.pw} /Height ${pg.ph} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${pg.jpg.length} >>`, pg.jpg);
        });
        const info = 3 + n * 3, hex = s => "<FEFF" + [...s].map(c => c.charCodeAt(0).toString(16).padStart(4, "0")).join("").toUpperCase() + ">";
        obj(info, `<< /Title ${hex(title)} /Author ${hex("XLNT BI")} /Creator ${hex("XLNT Tax Matrix 2027")} >>`);
        const xref = len;
        let t = `xref
0 ${info + 1}
0000000000 65535 f 
`;
        for (let k = 1; k <= info; k++)
            t += String(offs[k]).padStart(10, "0") + " 00000 n \n";
        put(t + `trailer
<< /Size ${info + 1} /Root 1 0 R /Info ${info} 0 R >>
startxref
${xref}
%%EOF
`);
        return new Blob(parts, { type: "application/pdf" });
    }
    async function toJpeg(p) {
        const blob = await new Promise(r => p.cv.toBlob(r, "image/jpeg", .9));
        return { w: p.w, h: p.h, pw: p.cv.width, ph: p.cv.height, jpg: new Uint8Array(await blob.arrayBuffer()) };
    }
    async function build(doc) {
        const logo = await loadLogo(doc.logo), pages = [], W = 841.89, H = 595.28;
        const newPage = sub => { const pg = page(W, H); pages.push(pg); return [pg, header(pg, doc, logo, sub)]; };
        let [p, y] = newPage("V\u00E1llalkoz\u00F3i ad\u00F3z\u00E1si form\u00E1k comparisona");
        y = inputsBox(p, y, doc);
        if (doc.vatNote)
            y = paragraph(p, y + 2, doc.vatNote, { size: 8, color: C.amber });
        text(p.x, "Annual comparison", M, y + 8, { size: 13, weight: 700, color: C.dark });
        text(p.x, "nett\u00F3 kihozatal \u00B7 a the red figure is the average tax burden (total taxes and contributions / revenue)", p.w - M, y + 8, { size: 8, color: C.muted, align: "right" });
        y += 20;
        const COLS = 4, GAP = 10, cw = (p.w - 2 * M - GAP * (COLS - 1)) / COLS;
        for (let k = 0; k < doc.cards.length; k += COLS) {
            const row = doc.cards.slice(k, k + COLS), ch = Math.max(...row.map(c => cardHeight(p.x, c, cw)));
            if (y + ch > p.h - 48)
                [p, y] = newPage("Annual comparison (folytat\u00E1s)");
            row.forEach((c, j) => card(p, c, M + j * (cw + GAP), y, cw, ch));
            y += ch + 8;
        }
        if (doc.table && doc.table.head.length) {
            [p, y] = newPage("Detailed breakdown");
            text(p.x, "Detailed breakdown" + (doc.showF ? " \u2013 k\u00E9pletekkel" : ""), M, y, { size: 13, weight: 700, color: C.dark });
            y += 8;
            if (doc.headNote)
                y = paragraph(p, y + 8, doc.headNote);
            else
                y += 8;
            const ctx = { p, top: 0, newPage: () => { const [pg, yy] = newPage("Detailed breakdown (folytat\u00E1s)"); ctx.top = yy; return pg; } };
            y = detailTable(ctx, y, doc);
            p = ctx.p;
            if (y + 30 > p.h - 48)
                [p, y] = newPage("Detailed breakdown");
            y = paragraph(p, y + 4, doc.disclaimer, { size: 7.5 });
        }
        if (doc.derive && doc.derive.length) {
            const sub = "Step-by-step calculation";
            [p, y] = newPage(sub);
            text(p.x, sub, M, y, { size: 13, weight: 700, color: C.dark });
            y += 16;
            const GAPC = 24, colW = (W - 2 * M - GAPC) / 2;
            let col = 0, top = y;
            const X = () => M + col * (colW + GAPC);
            const room = need => { if (y + need <= p.h - 48)
                return; if (col === 0) {
                col = 1;
                y = top;
            }
            else {
                [p, y] = newPage(sub + " (folytat\u00E1s)");
                col = 0;
                top = y;
            } };
            for (const f of doc.derive) {
                const blocks = f.steps.map((t, k) => ({ n: k + 1, L: wrap(p.x, t, colW - 14, 7.4) }));
                room(14 + Math.min(60, blocks.reduce((a, b2) => a + b2.L.length * 9.2 + 2, 0)));
                text(p.x, f.name, X(), y, { size: 9.5, weight: 700, color: C.fc });
                y += 12;
                for (const b2 of blocks) {
                    room(b2.L.length * 9.2);
                    text(p.x, b2.n + ".", X(), y, { size: 7.4, weight: 700, color: C.muted });
                    b2.L.forEach(l => { text(p.x, l, X() + 14, y, { size: 7.4, color: C.text }); y += 9.2; });
                    y += 2;
                }
                y += 8;
            }
        }
        const out = [];
        for (let k = 0; k < pages.length; k++) {
            footer(pages[k], k + 1, pages.length, doc);
            out.push(await toJpeg(pages[k]));
        }
        return pdf(out, doc.title);
    }
    root.XLNTMatrixPDF = { build };
})(typeof window !== "undefined" ? window : this);

const XLNTMatrixPDF=window.XLNTMatrixPDF;
(function (root) {
    'use strict';
    const MONTHS = ['január', 'február', 'március', 'április', 'május', 'június', 'július', 'augusztus', 'szeptember', 'október', 'november', 'december'];
    const MONTH_RE = /(január|február|március|április|május|június|július|augusztus|szeptember|október|november|december)/;
    const LEX = [['milliárd', 1e9, 'm'], ['millió', 1e6, 'm'], ['ezer', 1e3, 'm'], ['száz', 100, 'h'], ['kilencven', 90], ['nyolcvan', 80], ['hetven', 70], ['hatvan', 60],
        ['ötven', 50], ['negyven', 40], ['harminc', 30], ['huszon', 20], ['húsz', 20], ['tizen', 10], ['tíz', 10], ['kilenc', 9], ['nyolc', 8], ['hét', 7], ['hat', 6],
        ['öt', 5], ['négy', 4], ['három', 3], ['kettő', 2], ['két', 2], ['egy', 1], ['másfél', 1.5], ['fél', .5]];
    function wordsToNumber(s) {
        s = s.replace(/[\s-]+/g, '');
        let total = 0, cur = 0, k = 0, any = false;
        while (k < s.length) {
            const hit = LEX.find(([w]) => s.startsWith(w, k));
            if (!hit)
                return null;
            any = true;
            k += hit[0].length;
            const [, v, t] = hit;
            if (t === 'h') {
                cur = (cur || 1) * 100;
            }
            else if (t === 'm') {
                total += (cur || 1) * v;
                cur = 0;
            }
            else
                cur += v;
        }
        return any ? total + cur : null;
    }
    const WORD_ALT = LEX.map(l => l[0]).join('|');
    const WORDSEQ = new RegExp(`(?<![a-zőűáéíóöüú])((?:${WORD_ALT})(?:[\\s-]*(?:${WORD_ALT}))*)(?![a-zőűáéíóöüú])`, 'g');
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
            return String(v).replace('.', ',');
        });
    }
    function normalize(text) {
        let t = ' ' + String(text || '').toLowerCase().replace(/ /g, ' ') + ' ';
        t = t.replace(/(\d)\s+(?=\d{3}(?!\d))/g, '$1').replace(/(\d)\.(?=\d{3}(?!\d))/g, '$1');
        t = t.replace(/(^|[\s(])(kb|cca|ca|kb|dr|pl|stb|ft|kft|bt|zrt|nyrt|ev|ill|kül|vö|sz|u|ún)\.(?=\s|,|$)/g, '$1$2');
        t = t.replace(/\bkörülbelül\b|\bnagyjából\b|\bmintegy\b|\bkábé\b/g, 'kb');
        t = convertWordNumbers(t);
        t = t.replace(/(\d+(?:,\d+)?)\s*millió\s+(\d{1,6})(\s*ezer)?(?![\d,])/g, (m, a, b2, e) => {
            const x = Number(b2) * (e ? 1000 : 1);
            if (!e && (x < 1000 || /^(19|20)\d\d$/.test(b2)))
                return m;
            if (x >= 1e6)
                return m;
            return String(Math.round(Number(a.replace(',', '.')) * 1e6 + x));
        });
        t = t.replace(/\bmilla\b|\bmió\b|\bmillio\b/g, 'millió').replace(/(\d)\s*m\s*ft\b|(\d)\s*m\b/g, (m, a, b) => (a || b) + ' millió').replace(/(\d)\s*e\s*ft\b/g, '$1 ezer');
        t = t.replace(/(\d)\s*k\b/g, '$1 ezer');
        return t;
    }
    const AMOUNT = /(\d+(?:,\d+)?)\s*(milliárd|millió|ezer)?(?:\s*(?:forint|ft))?(?![\d%])/g;
    function amounts(cl) {
        const out = [];
        let m;
        AMOUNT.lastIndex = 0;
        while ((m = AMOUNT.exec(cl))) {
            const after = cl.slice(m.index + m[0].length, m.index + m[0].length + 12);
            if (/^\s*(%|százalék|-?os\b|-?es\b|-?ös\b|-?as\b|-?a\b|-?e\b)/.test(after) && !m[2])
                continue;
            if (/^\s*(\.|-?(je|ji|jé|já|e|a|i)\b)/.test(after) && !m[2] && Number(m[1]) <= 31)
                continue;
            if (/^\s*(hónap|negyedév|év\b|éves|órás|gyerek|fő)/.test(after) && !m[2])
                continue;
            const v = Number(m[1].replace(',', '.')) * ({ milliárd: 1e9, millió: 1e6, ezer: 1e3 }[m[2]] || 1);
            if (!m[2] && v < 1000)
                continue;
            if (!m[2] && /^(19|20)\d\d$/.test(m[1]) && !/^\s*(forint|ft)/.test(cl.slice(m.index + m[1].length, m.index + m[1].length + 8)))
                continue;
            out.push({ v: Math.round(v), pos: m.index });
        }
        return out;
    }
    const FRACTIONS = [[/kétharmad/, 200 / 3], [/háromnegyed/, 75], [/\bfel(e|ét|é)\b|\bfelé(t)?\b/, 50], [/\bharmad(a|át|ában)?\b/, 100 / 3], [/\bnegyed(e|ét|ében)?\b/, 25]];
    function percents(cl) {
        const out = [];
        let m;
        const re = /(\d+(?:,\d+)?)\s*(%|százalék|-?os\b|-?es\b|-?ös\b|-?as\b)/g;
        while ((m = re.exec(cl)))
            out.push({ v: Number(m[1].replace(',', '.')), pos: m.index });
        for (const [r, v] of FRACTIONS) {
            const x = cl.match(r);
            if (x)
                out.push({ v, pos: x.index });
        }
        return out;
    }
    const TOPICS = [
        { key: 'b2bPrivate', re: /magánszemély|lakossági|magánügyfél|magánembe/ },
        { key: 'largest', re: /legnagyobb|fő ?(megbízó|ügyfél|vevő)|egyetlen (cég|megbízó|ügyfél)|egy (cég|megbízó|ügyfél)(től|nek| adja| hozza)|egyik (cég|megbízó|ügyfél)|kapcsolt/ },
        { key: 'b2b', re: /cég(?!es kiadás)|kifizető|vállalkozás(ok)?nak|vállalkozásoktól|szervezet|b2b|cégek/ },
        { key: 'pensioner', re: /nyugdíjas (családtag|rokon|anyá|apá|alkalmazott|feleség|férj)|családtag/ },
        { key: 'other', re: /máshol|munkahely|másik munka|munkaviszonyomból|alkalmazottként keresek|fizetésem van/ },
        { key: 'discPit', re: /családi (kedvezmény|járulék)|anyák kedvezmény|25 év alatt|első házas|személyi kedvezmény|szja.?kedvezmény|tb.?kedvezmény|adókedvezmény/ },
        { key: 'discSocial', re: /szocho.?kedvezmény|kiva.?kedvezmény|szociális hozzájárulási adó.?kedvezmény/ },
        { key: 'salary', re: /kivét|kivenni|kiveszek|kifizetek magamnak|\bbér(t|em|ként)?\b(?!be)|fizetés(t|em)?\b|tagi jövedelem/ },
        { key: 'costFree', re: /áfamentes költség|áfa nélküli költség|útnyilvántartás|kilométer/ },
        { key: 'costVat', re: /áfás költség|bruttó költség|költség|kiadás/ },
        { key: 'hipa', re: /iparűzési|\bhipa\b/ },
        { key: 'ratio', re: /költséghányad/ },
        { key: 'revenue', re: /bevétel|árbevétel|forgalm|számláz|keresek|kereset/ }
    ];
    const PCT_TOPICS = new Set(['b2b', 'b2bPrivate', 'largest', 'hipa', 'ratio']);
    const MONTHLY_DEFAULT = new Set(['salary', 'other']);
    function splitClauses(t) { return t.split(/[.;!?\n]|,(?!\d)|\bés\b|\bde\b|\bvalamint\b|\bplusz\b|\billetve\b/).map(s => ' ' + s.trim() + ' ').filter(s => s.trim()); }
    function parse(text) {
        const t = normalize(text), out = {}, notes = [];
        if (/(nincs|nincsenek|nélkül|nulla|semmi) (költség|kiadás)|költség(ek)? nélkül|költségmentes|nincs költségem/.test(t))
            out.noCost = true;
        if (/alanyi (adó)?mentes|nem vagyok áfás|áfamentes vagyok|nem áfás|áfa nélkül számláz/.test(t))
            out.vat = 'exempt';
        else if (/áfás vagyok|áfakörös|áfa ?alany|áfát (is )?(számolok|számlázok|felszámítok)|áfás számlá|27 ?% áfá/.test(t))
            out.vat = 'vat';
        const pensCtx = /nyugdíjas (családtag|rokon|anyá|apá|alkalmazott|feleség|férj)|nyugdíjas (anyámat|apámat|anyukámat|apukámat)/.test(t);
        if (/(saját jogú )?nyugdíjas (vagyok|vállalkozó)|nyugdíj mellett|nyugdíjasként/.test(t) || (/nyugdíjas/.test(t) && !pensCtx))
            out.status = 'retired';
        else if (/rokkantsági|rokkant (vagyok|nyugdíjas)|megváltozott munkaképesség|komplex minősítés|\bc ?2\b|c2-es|leszázalékol/.test(t))
            out.status = 'disabled';
        else if (/mellékállás|munkaviszony mellett|36 órás|nappali tagozat|egyetemista|diák vagyok|alkalmazott is vagyok|(főállásom|munkahelyem|állásom) (is )?van|főállásban (alkalmazott|dolgozom)/.test(t))
            out.status = 'side';
        else if (/főállás|főfoglalkozás|csak ebből élek|teljes munkaidőben vállalkoz/.test(t))
            out.status = 'main';
        if (/(egyéni )?ügyvéd (vagyok|vagyunk)|egyéni ügyvéd|ügyvédként (dolgozom|működöm|tevékenykedem)|ügyvéd(ként)? egyéni/.test(t))
            out.profession = 'lawyer';
        else if (/közjegyző (vagyok)|közjegyzőként/.test(t))
            out.profession = 'notary';
        else if (/(önálló )?(bírósági )?végrehajtó (vagyok)|önálló bírósági végrehajtó|végrehajtóként/.test(t))
            out.profession = 'bailiff';
        else if (/szabadalmi ügyvivő/.test(t))
            out.profession = 'patent';
        else if (/állatorvos/.test(t))
            out.profession = 'vet';
        if (out.profession && !/minimálbér(t|en)? (\S+ ){0,2}(kivét|kivesz|veszek ki)/.test(t))
            out.minimum = 396000;
        if (/nem (igényel|kell|kíván) (középfok|szakképz|végzettség|érettségi)|szakképzetlen|betanított/.test(t))
            out.minimum = 347000;
        else if (/középfokú|szakképzett|garantált bérminimum|érettségi|diplom|felsőfokú|szakmunk/.test(t))
            out.minimum = 396000;
        if (/munkaviszonyban (vagyok )?a (kft|cég)|(kft|cég)\S* (\S+ )?munkaviszony|alkalmazottként (a|vagyok a) (kft|saját cég)|a kft.{0,20}alkalmaz/.test(t))
            out.member = 'employee';
        else if (/társas vállalkozó|személyesen közreműködő/.test(t))
            out.member = 'tarsas';
        if (/\bekho|művész|újságíró|előadóművész|zenész|fotóriporter|színész|táncos|operatőr/.test(t))
            out.ekhoOk = 'yes';
        if (/(volt|korábbi|jelenlegi|mostani) munkáltató|munkáltatómnak|ingatlan.?(bérbeadás|kiadás|bérbe)|lakáskiadás|kiadom a lakás|airbnb/.test(t))
            out.excluded = true;
        if (/kiskereskedelem|kiskereskedő|boltom van|üzletem van/.test(t))
            out.ratio = 90;
        if (/egy nagy számla|egyszerre|egy összegben|egyetlen számla|egy nagy megbízás/.test(t))
            out.pattern = 'big';
        else if (/év vég|év végén|negyedik negyedév|év második fel|ősszel több|decemberben több/.test(t))
            out.pattern = 'yearend';
        else if (/nyár|szezon/.test(t))
            out.pattern = 'season';
        else if (/egyenletes|minden hónapban ugyanannyi|havonta ugyanannyi/.test(t))
            out.pattern = 'even';
        const sm = t.match(new RegExp(MONTH_RE.source + '\\s*(?:1[-\\s.]*(?:jétől|től|én|jén)|(?:ban|ben)\\s*(?:kezd|indul|nyit|alapít|lesz)|(?:tól|től|-tól|-től))')) || t.match(new RegExp('(?:kezd|indul|nyit|alapít)\\w*\\s+(?:\\w+\\s+){0,2}' + MONTH_RE.source));
        if (sm)
            out.start = MONTHS.indexOf(sm[1]) + 1;
        else if (/év elejétől|egész évben|január elsejétől/.test(t))
            out.start = 1;
        const months = Array(12).fill(null);
        let rest = null;
        for (const cl of splitClauses(t)) {
            if (/kezd|indul|nyit|alapít|tól\b|től\b/.test(cl))
                continue;
            const mm = cl.match(new RegExp(MONTH_RE.source + '(?:ban|ben|i|ra|re)?'));
            const am = amounts(cl);
            if (mm && am.length && !/bevétel|kivét|bér|költség|kedvezmény/.test(cl.replace(mm[0], ''))) {
                months[MONTHS.indexOf(mm[1])] = am[0].v;
                continue;
            }
            if (/többi hónap|maradék hónap|többi hónapban|minden más hónapban/.test(cl) && am.length) {
                rest = am[0].v;
            }
        }
        const givenMonths = months.filter(v => v != null).length;
        if (givenMonths >= 1 && (givenMonths >= 2 || rest != null)) {
            out.months = months.map(v => v != null ? v : (rest != null ? rest : 0));
            out.monthsGiven = givenMonths;
        }
        let monthlyRevenue = false, lastKey = null;
        for (const cl of splitClauses(t)) {
            if (lastKey === 'costVat' && /\bebből\b/.test(cl) && /áfás|áfamentes|áfa nélküli/.test(cl) && !/cég|kifizető|magánszemély/.test(cl)) {
                const am0 = amounts(cl);
                if (am0.length) {
                    const tot = out.costVat, v = Math.min(tot, am0[0].v);
                    if (/áfamentes|áfa nélküli/.test(cl)) {
                        out.costFree = v;
                        out.costVat = tot - v;
                    }
                    else {
                        out.costVat = v;
                        out.costFree = tot - v;
                    }
                    lastKey = null;
                    continue;
                }
            }
            if (out.months && MONTH_RE.test(cl) && !/kezd|indul|tól\b|től\b/.test(cl))
                continue;
            if (out.months && /többi hónap|maradék hónap|minden más hónap/.test(cl))
                continue;
            const kws = [];
            for (const tp of TOPICS) {
                const re = new RegExp(tp.re.source, 'g');
                let m;
                while ((m = re.exec(cl)))
                    kws.push({ key: tp.key, pos: m.index });
            }
            if (/(mindent|mind|minden(t)?|teljes|egész|összes|100 ?%|csak|kizárólag) (\w+ ){0,3}cég|cég(eknek|nek) (\w+ ){0,2}(mindent|minden|kizárólag)/.test(cl) && out.b2bPct == null && out.b2bAmount == null)
                out.b2bPct = 100;
            if (/(csak|kizárólag) (\w+ ){0,2}magánszemély|nem számlázok cégnek|cégnek nem/.test(cl))
                out.b2bPct = 0;
            if (/egyetlen (cég|megbízó|ügyfél)|egy (cég|megbízó|ügyfél)nek (számlázok )?(mindent|minden)|egy cégtől jön minden/.test(cl))
                out.largest = 100;
            const am = amounts(cl), pc = percents(cl);
            const used = new Set();
            const take = (list, pos, ok) => { let best = null; for (const a of list) {
                if (used.has(a))
                    continue;
                if (ok && !ok(a))
                    continue;
                if (!best || Math.abs(a.pos - pos) < Math.abs(best.pos - pos))
                    best = a;
            } if (best)
                used.add(best); return best; };
            const order = [...kws].sort((a, b) => (a.key === 'revenue') - (b.key === 'revenue'));
            const seen = new Set();
            for (const kw of order) {
                if (seen.has(kw.key))
                    continue;
                seen.add(kw.key);
                if (PCT_TOPICS.has(kw.key)) {
                    const p = take(pc, kw.pos);
                    if (p) {
                        if (kw.key === 'b2b')
                            out.b2bPct = p.v;
                        else if (kw.key === 'b2bPrivate')
                            out.b2bPct = 100 - p.v;
                        else if (kw.key === 'largest')
                            out.largest = Math.min(100, p.v);
                        else if (kw.key === 'hipa')
                            out.hipa = Math.min(2, p.v);
                        else if (kw.key === 'ratio')
                            out.ratio = p.v >= 85 ? 90 : p.v >= 60 ? 80 : 45;
                        continue;
                    }
                }
                if (kw.key === 'hipa' || kw.key === 'ratio' || kw.key === 'largest')
                    continue;
                const a = take(am, kw.pos);
                if (!a)
                    continue;
                const before = cl.slice(Math.max(0, a.pos - 22), a.pos), aroundAfter = cl.slice(a.pos, a.pos + 40);
                const monthly = /havi|havonta|egy hónap|hónaponta/.test(before + aroundAfter), yearly = /évi|évente|egy év|éves/.test(before + aroundAfter);
                let v = a.v;
                if (kw.key === 'revenue') {
                    if (monthly) {
                        monthlyRevenue = true;
                        out.revenueMonthly = v;
                    }
                    else
                        out.revenue = v;
                }
                else if (kw.key === 'b2b')
                    out.b2bAmount = monthly ? { monthly: v } : v;
                else if (kw.key === 'b2bPrivate')
                    out.privateAmount = monthly ? { monthly: v } : v;
                else if (MONTHLY_DEFAULT.has(kw.key)) {
                    const mo = monthly || (!yearly && v <= 3000000);
                    out[kw.key] = kw.key === 'salary' ? (mo ? v : Math.round(v / 12)) : (mo ? v * 12 : v);
                }
                else if (kw.key === 'pensioner' || kw.key === 'discPit' || kw.key === 'discSocial' || kw.key === 'costFree' || kw.key === 'costVat')
                    out[kw.key] = monthly ? v * 12 : v;
                lastKey = kw.key;
            }
            if (out.revenue == null && out.revenueMonthly == null && !out.months) {
                const free = am.find(a => !used.has(a));
                if (free && !kws.length) {
                    const ctx = cl.slice(Math.max(0, free.pos - 12), free.pos + 30);
                    if (/havi|havonta/.test(ctx))
                        out.revenueMonthly = free.v;
                    else
                        out.revenue = free.v;
                }
            }
        }
        if (out.salary == null && /minimálbér(t|en)? (\S+ ){0,2}(kivét|kivesz|veszek ki|veszem ki|fizet|bér)|(kivét|kiveszek|bér(em)?|fizetés(em)?) (\w+ ){0,3}minimálbér/.test(t))
            out.salary = /garantált/.test(t) ? 396000 : 347000;
        else if (out.salary == null && /(kivét|kiveszek|bér(em)?) (\w+ ){0,3}garantált bérminimum/.test(t))
            out.salary = 396000;
        if (/nincs (\w+ ){0,2}iparűzési|iparűzési adó nélkül|hipa nélkül/.test(t))
            out.hipa = 0;
        return out;
    }
    function resolve(p, cur) {
        const ch = {}, lab = [];
        const start = p.start || cur.start || 1, act = 13 - start;
        let revenue = p.months ? p.months.reduce((a, v) => a + v, 0) : p.revenue != null ? p.revenue : p.revenueMonthly != null ? p.revenueMonthly * act : null;
        if (revenue != null)
            ch.revenue = revenue;
        const R = revenue != null ? revenue : cur.revenue;
        if (p.b2bAmount != null)
            ch.b2bAmount = Math.min(R, typeof p.b2bAmount === 'object' ? p.b2bAmount.monthly * act : p.b2bAmount);
        else if (p.privateAmount != null)
            ch.b2bAmount = Math.max(0, R - (typeof p.privateAmount === 'object' ? p.privateAmount.monthly * act : p.privateAmount));
        else if (p.b2bPct != null)
            ch.b2bAmount = Math.round(R * Math.min(100, Math.max(0, p.b2bPct)) / 100);
        else if (revenue != null && cur.revenue && cur.b2bAmount === cur.revenue) {
            ch.b2bAmount = revenue;
            ch.b2bKept = true;
        }
        for (const k of ['status', 'profession', 'minimum', 'vat', 'ratio', 'largest', 'excluded', 'member', 'ekhoOk', 'salary', 'other', 'pensioner', 'discPit', 'discSocial', 'costFree', 'costVat', 'hipa', 'start', 'noCost', 'pattern', 'months'])
            if (p[k] != null)
                ch[k] = p[k];
        if (p.costVat != null && p.costFree == null)
            ch.costFree = 0;
        if (p.costFree != null && p.costVat == null)
            ch.costVat = 0;
        if (p.months)
            ch.pattern = 'custom';
        if (p.start != null)
            ch.start = p.start;
        return ch;
    }
    const HU = n => Math.round(n).toLocaleString('hu-HU') + ' Ft';
    function describe(ch, cur) {
        const L = [], R = ch.revenue != null ? ch.revenue : cur.revenue;
        if (ch.revenue != null)
            L.push(['Éves bevétel', HU(ch.revenue) + (ch.months ? ' (a hónapok összege)' : '')]);
        if (ch.b2bAmount != null)
            L.push([ch.b2bKept ? 'Ebből cégtől (nem mondtad, az eddigi 100% marad)' : 'Ebből cégtől, kifizetőtől', HU(ch.b2bAmount) + (R ? ` (${Math.round(ch.b2bAmount / R * 100)}%)` : '')]);
        if (ch.largest != null)
            L.push(['Legnagyobb kifizető aránya', Math.round(ch.largest * 10) / 10 + '%']);
        if (ch.excluded)
            L.push(['Új KATA kizáró ok', 'van']);
        if (ch.profession)
            L.push(['Tevékenység', { ev: 'egyéni vállalkozó', lawyer: 'egyéni ügyvéd – KATA nem választható', notary: 'közjegyző – KATA nem választható', bailiff: 'önálló bírósági végrehajtó – KATA nem választható', patent: 'egyéni szabadalmi ügyvivő – KATA nem választható', vet: 'szolgáltató állatorvos – KATA nem választható' }[ch.profession]]);
        if (ch.status)
            L.push(['Jogállás', { main: 'főfoglalkozású', disabled: 'rokkantsági ellátott', side: 'mellékállású', retired: 'saját jogú nyugdíjas' }[ch.status]]);
        if (ch.minimum)
            L.push(['Járulékminimum', ch.minimum === 396000 ? 'garantált bérminimum' : 'minimálbér']);
        if (ch.discPit != null)
            L.push(['SZJA- és TB-kedvezmény', HU(ch.discPit) + ' / év']);
        if (ch.discSocial != null)
            L.push(['Szocho- / KIVA-kedvezmény', HU(ch.discSocial) + ' / év']);
        if (ch.other != null)
            L.push(['Más szochóköteles jövedelem', HU(ch.other) + ' / év']);
        if (ch.noCost)
            L.push(['Költségek', 'nélkül']);
        if (ch.costFree != null && (ch.costFree || ch.costVat == null))
            L.push(['Áfamentes költség', HU(ch.costFree) + ' / év']);
        if (ch.costVat != null && (ch.costVat || ch.costFree == null))
            L.push([ch.costFree === 0 ? 'Költség összesen (áfás, bruttó)' : 'Áfás költség (bruttó)', HU(ch.costVat) + ' / év']);
        if (ch.vat)
            L.push(['Áfa', ch.vat === 'vat' ? 'áfakörös' : 'alanyi adómentes']);
        if (ch.ratio)
            L.push(['Átalányadó költséghányada', ch.ratio + '%']);
        if (ch.start)
            L.push(['Kezdés hónapja', MONTHS[ch.start - 1]]);
        if (ch.months)
            L.push(['Havi bontás', ch.months.map((v, k) => v ? `${MONTHS[k].slice(0, 3)}. ${Math.round(v / 1e5) / 10} M` : null).filter(Boolean).join(', ')]);
        else if (ch.pattern)
            L.push(['Bevétel eloszlása', { even: 'egyenletes', season: 'nyári szezon', yearend: 'év végi hajrá', big: 'egy nagy számla' }[ch.pattern]]);
        if (ch.salary != null)
            L.push(['Havi bruttó kivét / bér', HU(ch.salary)]);
        if (ch.member)
            L.push(['Kft.-tag jogviszonya', ch.member === 'employee' ? 'munkaviszony' : 'társas vállalkozó']);
        if (ch.pensioner != null)
            L.push(['Nyugdíjas családtag bére', HU(ch.pensioner) + ' / év']);
        if (ch.ekhoOk)
            L.push(['EKHO-ra jogosító tevékenység', 'igen']);
        if (ch.hipa != null)
            L.push(['HIPA kulcsa', String(ch.hipa).replace('.', ',') + '%']);
        return L;
    }
    const api = { parse, resolve, describe, normalize, wordsToNumber };
    root.XLNTMatrixVoice = api;
})(typeof window !== 'undefined' ? window : globalThis);

const xlntDictionary={"A számítás éves alapú. A nettó kihozatal minden bevételt és kiadást figyelembe vesz: a bevételből levonja az összes adót és járulékot, a működési költségeket és a könyvelési díjat is. Az adóterhelés az összes közteher aránya a bevételhez. A nettó kihozatal és az adóterhelés együtt nem ad ki 100%-ot, mert a költségek is a bevételből mennek el. Az ellátási alap azt mutatja, mekkora havi összeg után vagy biztosított (táppénz, nyugdíjszerzés): a KATA-nál fix összeg, a többi formánál a TB-járulék alapja, nyugdíjasnál nincs. A munkaviszony oszlop viszonyítási alap: azt mutatja, mennyi maradna, ha ugyanezt az összeget munkáltatói bérköltségként kapnád. A rangsor nettó kihozatal szerint sorolja a formákat. A piros százalék az átlagos adóterhelés: az összes közteher (adók, járulékok, HIPA) osztva a bevétellel; mellette a különbség a legjobbtól. A részletes elszámolás „Képletek mutatása” gombjával minden szám alatt megjelenik apró betűvel, hogyan jött ki, és látszanak az adóalapok is (átalányjövedelem, SZJA-alap, járulékalap, nyereség, osztalék, EKHO-alap). A „Levezetés lépésenként” rész ugyanezt formánként, sorban mutatja. A kártyákon látszik a megadott kedvezményből érvényesített és a fel nem használt rész is. Év közbeni kezdésnél a havi átlagok és az ellátási alap a működés hónapjaira vonatkoznak. A kártyák jobb felső sarkában lévő zöld pipával egy forma kivehető az összehasonlításból; a kihagyottak a kártyák alatt egy kattintással visszahozhatók. A böngésző megjegyzi a választást.":"The calculation is annual. Net proceeds include all income and expenditure: all taxes, contributions, operating costs and accounting fees are deducted from revenue. Tax burden is total taxes and contributions divided by revenue. Net proceeds and tax burden do not add up to 100%, because costs also reduce revenue. The benefit base is the monthly amount on which you are insured for sickness and pension benefits: a fixed amount under KATA, the social security contribution base under other regimes, and none for pensioners. The employment column is a benchmark showing what would remain if the same amount were your employer's total wage cost. Regimes are ranked by net proceeds. The red percentage is the average tax burden (taxes, contributions and local business tax divided by revenue); the difference from the best option is shown alongside it. “Show formulas” displays the calculation under each figure and reveals tax bases (flat-rate income, PIT base, contribution base, profit, dividends and EKHO base). “Step-by-step calculation” presents the same working for each regime. Cards also show relief used and unused. For a mid-year start, monthly averages and benefit bases refer to active months. Use the green tick in a card's upper-right corner to exclude a regime; restore excluded regimes below the cards. Your browser remembers the choice.","Az új KATA (a kisadózó egyéni vállalkozók tételes adójáról szóló 2026. évi LXXVI. törvény) 2026. december 1-jétől már választható, az adóalanyiság 2027. január 1-jén jön létre. Főfoglalkozásúként havi 100 000 Ft, egyébként (heti 36 órás munkaviszony, nappali tagozat, nyugdíjas) havi 50 000 Ft; a keret 22 millió Ft, a felett 40% különadó jár. A cégtől, kifizetőtől származó bevétel után 15% kiegészítő adót kell fizetni, amelybe a tételes adó beszámít; a keretbe először a magánszemélyektől származó bevétel számít. Ha egy kifizetőtől (kapcsolt vállalkozásaival együtt) az éves bevétel legalább 50%-a származik, az alanyiság az év végén megszűnik; a kalkulátor ilyenkor kiszámolja a tárgyévet, de az új KATA-t nem jelöli legjobbnak, mert a következő évben nem tartható fenn. A jelenlegi munkáltatótól, illetve a volt munkáltatótól a munkaviszony megszűnését követő 24 hónapon belül nem lehet KATA-s bevételt szerezni, és ingatlan-bérbeadásra egyik KATA sem alkalmas. A kalkulátor a régi KATA-t mutatja választhatónak, ha nincs cégtől származó bevétel és a vállalkozó főfoglalkozású; ha mindkét KATA választható, a táblázatban a kedvezőbb szerepel.":"New KATA (Act LXXVI of 2026) may be elected from 1 December 2026, with tax status starting on 1 January 2027. Fixed tax is HUF 100,000 monthly for full-time taxpayers and HUF 50,000 otherwise (36-hour employment, full-time study or pension). The revenue threshold is HUF 22 million, with 40% special tax above it. Business payer revenue attracts 15% additional tax, against which fixed tax is credited; private individual receipts use the threshold first. If one payer and its related businesses account for at least 50% of annual revenue, status ends at year-end. The calculator still calculates that year but does not rank new KATA as best because it cannot continue next year. Revenue from a current employer or a former employer within 24 months of leaving is excluded, and neither KATA supports property rental. Old KATA is shown as eligible for full-time taxpayers without business payer revenue; when both are eligible, the more favourable KATA appears in the table.","A jelenlegi KATA-t (a kisadózó vállalkozók tételes adójáról szóló 2022. évi XIII. törvény) 2026. november 30-ig lehetett választani; az ezt követően beadott bejelentés hatálytalan. Kivétel az év közben, például decemberben induló egyéni vállalkozó, aki a bejelentkezésével egyidejűleg még választhatja. Aki 2026. december 31-én a jelenlegi KATA alanya, 2027-ben és 2028-ban ebben maradhat: havi 75 000 Ft tételes adó, 18 millió Ft-os bevételi keret, 161 000 Ft ellátási alap. Feltétel, hogy főfoglalkozású legyen, és csak magánszemélytől szerezzen bevételt. Ha mégis cégnek, kifizetőnek számláz, a bevétel megszerzését követő 15 napon belül átléphet az új KATA alá. A személytaxi-szolgáltatást nyújtó kisadózónál a kifizetőtől (pl. taxitársaságtól) származó bevétel úgy számít, mintha nem is lenne kifizetői bevétel: taxisként a „cégtől, kifizetőtől származó bevétel” mezőt nullára kell állítani. 2029. január 1-jétől külön bejelentés nélkül az új KATA főfoglalkozású kisadózójává válik, ha 2028. december 31-ig nem jelenti, hogy nem kéri.":"Existing KATA (Act XIII of 2022) could be elected until 30 November 2026; later notifications are ineffective. An exception applies to a sole trader starting mid-year, for example in December, who can elect it on registration. Taxpayers under existing KATA on 31 December 2026 may remain in it in 2027 and 2028: HUF 75,000 monthly fixed tax, HUF 18 million revenue threshold and HUF 161,000 benefit base. They must be full-time and receive revenue only from private individuals. If they receive business payer revenue, they may switch to new KATA within 15 days of receipt. For passenger taxi providers, payer revenue (e.g. from a taxi company) is disregarded for this purpose: enter zero business payer revenue. From 1 January 2029 they automatically become full-time new KATA taxpayers unless they opt out by 31 December 2028.","A „Mondd el az adataidat” gombbal a paramétereket szóban is megadhatod, mobilon és gépen is. A magyar oldalon magyar, az angol oldalon angol beszédet vár. A mikrofonos bevitel böngésző- és eszközfüggő: támogatott Chrome- és Safari-verzióban próbálható, mikrofonengedéllyel és szükség esetén internetkapcsolattal. Ha nem érhető el, a mondatot be kell gépelni. A kalkulátor a mondatból a bevételt, a cégeknek számlázott részt (összegben vagy százalékban, pl. „a fele”), a legnagyobb kifizető arányát, a jogállást, a kezdés hónapját, a bevétel eloszlását vagy konkrét havi összegeit, a kivétet, a költségeket, az áfát, a kedvezményeket, a nyugdíjas családtag bérét és az EKHO-ra jogosító tevékenységet ismeri fel. A felismert adatokat előbb megmutatja, és csak a „Beállítom” gomb után írja be őket; a többi beállítás változatlan marad. A beszédet a böngésző alakítja szöveggé (Chrome-ban a Google, Safariban az Apple szolgáltatása); a kalkulátor a szöveget nem küldi tovább és nem tárolja.":"“Tell us your figures” accepts spoken parameters on phones and computers. The Hungarian page expects Hungarian speech; the English page expects English. Microphone input depends on your browser and device: try a supported Chrome or Safari version with microphone permission and an internet connection when required. If unavailable, type the sentence. It recognises revenue, business receipts (amounts or percentages, e.g. “half”), largest payer share, employment status, starting month, revenue patterns or monthly amounts, drawings, costs, VAT, reliefs, pensioner family member salary and EKHO eligibility. Recognised figures are previewed and only entered after “Apply figures”; other settings stay unchanged. Your browser converts speech to text (Google in Chrome, Apple in Safari). The calculator does not transmit or store the text.","Rokkantsági ellátott, ha az egészségi állapota a komplex minősítés szerint legfeljebb 50% (például C2, D, E kategória), illetve aki 2011. december 31-én I–III. csoportos rokkantsági nyugdíjas volt és ez alakult át rokkantsági vagy rehabilitációs ellátássá: az új KATA-ban nem főfoglalkozású, ezért havi 50 000 Ft a tételes adó, és KATA-sként nem biztosított (Kevta tv. 2. § 2. e)–f)). A régi KATA nem tartható fenn, mert az csak főfoglalkozásúnak jár. A többi formánál viszont biztosított vállalkozó: a rokkantsági ellátás nem nyugdíj, ezért a minimum járulékalap rá is vonatkozik. Cserébe a saját maga után fizetett szochóból havonta legfeljebb a minimálbér kétszerese × 13% kedvezmény jár (Szocho tv. 13. §); munkaviszonyban ezt a kifizető érvényesíti, Kft.-ben társas vállalkozó tagként nem jár. Ha heti 36 órás munkaviszonya is van, a „Heti 36 órás munkaviszony” jogállást válaszd. A rokkantsági ellátás kereseti korlátját (Mmtv.) a kalkulátor nem vizsgálja.":"A disability benefit recipient whose assessed health is at most 50% (e.g. C2, D, E), or whose group I–III disability pension on 31 December 2011 became disability or rehabilitation benefit, is not full-time under new KATA: fixed tax is HUF 50,000 monthly and no KATA insurance applies (KATA Act, section 2(2)(e)–(f)). Old KATA cannot be retained because it is restricted to full-time taxpayers. Under other regimes the person remains an insured entrepreneur: disability benefit is not a pension, so the minimum contribution base applies. Relief on their own social contribution is available up to twice the monthly minimum wage × 13% (Social Contribution Act, section 13); in employment it is claimed by the payer, and is unavailable for a Kft. entrepreneurial member. If also employed for 36 hours weekly, select that status. The calculator does not assess the earnings limit under the Disability Benefits Act.","a KATA-t (régit és újat is) csak az egyéni vállalkozói nyilvántartásban (Evectv.) szereplő egyéni vállalkozó választhatja (Kevta tv. 2. § 1. pont). Az egyéni ügyvéd, a közjegyző, az önálló bírósági végrehajtó, az egyéni szabadalmi ügyvivő és a szolgáltató állatorvos az Szja tv. 3. § 17. pontja szerint egyéni vállalkozó (átalányadót vagy vállalkozói SZJA-t választhat), de nem az Evectv. szerinti, ezért KATA-alany nem lehet. Társas formában az ügyvéd ügyvédi irodában, a közjegyző közjegyzői irodában, a végrehajtó végrehajtói irodában, a szabadalmi ügyvivő szabadalmi ügyvivői irodában működhet; ezek TAO- vagy KIVA-alanyok lehetnek (Katv. 16. § (1)), a kalkulátor a Kft.-vel azonos módon számol velük. Ezek a tevékenységek felsőfokú végzettséghez kötöttek, ezért a kalkulátor a járulékminimumot garantált bérminimumra állítja; EKHO-t sem választhatnak.":"Only sole traders registered under the Sole Traders Act may elect either old or new KATA (KATA Act, section 2(1)). Sole-practitioner lawyers, notaries, independent judicial bailiffs, patent attorneys and veterinary practitioners qualify as sole traders under section 3(17) of the PIT Act and may elect flat-rate tax or entrepreneurial PIT, but are not registered under the Sole Traders Act and cannot elect KATA. In corporate form, lawyers, notaries, bailiffs and patent attorneys may operate through their respective professional firms; these may be TAO or KIVA taxpayers (section 16(1) of the Small Business Tax Act). The calculator treats them like a Kft. These activities require higher education, so the calculator selects the guaranteed minimum wage as the minimum contribution base. They cannot elect EKHO either.","Az egyszerűsített közteherviselési hozzájárulás csak az Ekho tv.-ben felsorolt (például művészeti, újságírói) tevékenységeknél választható. Feltétele, hogy a magánszemélynek legyen legalább az éves minimálbért elérő, általános szabályok szerint adózó jövedelme; ilyenkor évi 60 millió Ft bevételre alkalmazható, kisebb általános jövedelemnél arányosan kevesebbre. Az oszlop a munkavállalói EKHO főszabályát modellezi: a kivét vagy bér a szokásos módon adózik, a fennmaradó rész után 15%, nyugdíjasnál 9,5% EKHO jár. A kifizetőt terhelő 13%-os EKHO 2023. augusztus 1. óta törvényi szinten is megszűnt, ezért ez az oszlop kedvező. Csak az áfamentes költség és a bérszámfejtés díja számít, iparűzési adó nincs. A kalkulátor az EKHO-t csak akkor jelöli legjobbnak, ha a „Haladó beállítások” alatt jelölöd, hogy a tevékenységed jogosít rá.":"The simplified contribution to public revenues (EKHO) is available only for activities listed in the EKHO Act, such as artistic and journalistic activities. The individual must have income taxed under general rules of at least the annual minimum wage; EKHO then covers up to HUF 60 million annual revenue, proportionally less if ordinary income is lower. The column models standard employee EKHO: drawings or salary are taxed normally and the remainder attracts 15% EKHO, or 9.5% for pensioners. The payer's 13% EKHO was also abolished in legislation from 1 August 2023, making this option favourable. Only VAT-exempt costs and payroll fees count; there is no local business tax. The calculator ranks EKHO as best only when eligibility is selected in “Advanced settings”.","A bevételt áfa nélkül kell megadni; a felszámított áfa átfolyó tétel. Az áfa egyenlege viszont a kihozatal része: az áfakörös vállalkozás az áfás költségek áfáját visszaigényli, így ott csak a nettó rész költség, alanyi adómentesnél a bruttó. Az alanyi adómentesség értékhatára 22 millió Ft; e felett a kalkulátor egész éves áfakörös működéssel számol, év közbeni átlépésnél viszont csak az értékhatárt túllépő ügylettől kell áfát felszámítani. A könyvelési díj becslés, nem ajánlat, és áfamentesként szerepel; a KIVA-alanyé a kötelező belföldi bankszámla költségét is tartalmazza. A helyi iparűzési adó egyetlen településre számít, alapértelmezésben 2%-os kulccsal.":"Enter revenue excluding VAT; output VAT is a pass-through item. The VAT balance is included in net proceeds: a VAT-registered business recovers VAT on VAT-bearing costs, so only their net value is a cost, versus gross value for exempt businesses. The exemption threshold is HUF 22 million; above it the calculator assumes VAT registration for the full year, although a mid-year threshold crossing requires VAT only from the transaction exceeding it. Accounting fees are estimates, not quotations, and treated as VAT exempt. The KIVA accounting fee includes the mandatory domestic bank account cost. Local business tax is calculated for a single municipality, at 2% by default.","A költséghányad általában 45%, egyes mezőgazdasági és szolgáltatási tevékenységeknél 80%, kizárólag kiskereskedelemnél 90%. Az átalányadózás az éves minimálbér tízszereséig (2027-ben 41 640 000 Ft), kiskereskedelemben az ötvenszereséig választható. Költséget nem lehet elszámolni, de az összes költségszámlát meg kell őrizni. Az éves minimálbér fele adó- és járulékmentes, és az év elejétől halmozott jövedelemből fogy el. A TB-járulék (18,5%) és a szocho (13%) alapja negyedévente, halmozottan számít, főfoglalkozásúnál havonta legalább a minimálbér vagy a garantált bérminimum; ezért nem mindegy, mikor folyik be a bevétel. Ezt a havi bontásban lehet kipróbálni.":"The expense ratio is generally 45%, 80% for certain agricultural and service activities, and 90% for exclusively retail activities. Flat-rate tax is available up to ten times the annual minimum wage (HUF 41,640,000 in 2027), or fifty times for retail. Actual costs cannot be deducted, but all expense invoices must be retained. Half the annual minimum wage is exempt from tax and contributions and is used against cumulative year-to-date income. Social security (18.5%) and social contribution (13%) bases are calculated cumulatively each quarter; for full-time taxpayers, at least the minimum wage or guaranteed minimum wage per month applies. Receipt timing therefore matters; try different monthly breakdowns.","A Kft. vagy Bt. önálló jogi személy, így a tag-ügyvezető munkaviszonyt köthet a saját cégével: az ezt tiltó 3/2003. PJE határozatot a Kúria 2014-ben hatályon kívül helyezte. Munkaviszonyban nincs társas vállalkozói minimum járulékalap, a bér után azonban legalább a minimálbér 30%-a a járulékalap, és a bérre jár az adójóváírás (a minimálbérig a bér 6%-a, felette fokozatosan csökken). Mellékállású ügyvezetőnek kedvezőbb lehet társas vállalkozóként maradnia. Nyugdíjas családtag bére a költségelszámolásos formáknál a Kúria gyakorlata szerint akkor is elismert költség, ha „felesleges”; csak 15% SZJA terheli (adójóváírással), a nettó bére a kihozatal része.":"A Kft. or Bt. is a separate legal person, so a member-manager may enter employment with their own company: the Supreme Court repealed the prohibiting 3/2003 civil uniformity decision in 2014. Employment has no entrepreneurial member minimum contribution base, but contributions on salary use at least 30% of the minimum wage. Salary receives the wage tax credit (6% up to the minimum wage, gradually reduced above it). A manager employed elsewhere may be better off remaining an entrepreneurial member. Under Supreme Court practice, salary paid to a pensioner family member is deductible under actual-cost regimes even if “unnecessary”; it attracts only 15% PIT, with wage tax credit, and net salary is included in net proceeds.","A vállalkozói SZJA és a társasági adó 9%, a KIVA 10%. Az osztalékot 15% SZJA és – a minimálbér 24-szereséig, amelybe a ténylegesen megszerzett kivét vagy bér is beleszámít, a minimum járulékalap viszont nem – 13% szocho terheli. A társasági modellek teljes eredménykivétet feltételeznek; az osztalék szocho-plafonját 2027-es adatokkal számolják, bár a cég az osztalékot jellemzően a következő évben veszi fel. Egyéni vállalkozó nem lehet KIVA-alany: a KIVA-alany kettős könyvvitelt vezető jogi személy, ezért a könyvelése drágább. KIVA-alanynál a HIPA alapja a KIVA-alap 1,2-szerese is lehet, ami jellemzően kedvezőbb; a kalkulátor a kisebbet veszi.":"Entrepreneurial PIT and corporate income tax are 9%; KIVA is 10%. Dividends attract 15% PIT and 13% social contribution up to 24 times the minimum wage. Actual drawings and salary count toward that ceiling, but the minimum contribution base does not. Corporate models assume full distribution of profits and use 2027 data for the dividend social contribution ceiling, although dividends are usually received the following year. Sole traders cannot elect KIVA: a KIVA taxpayer is a legal person using double-entry bookkeeping, which costs more. For KIVA taxpayers, the local business tax base may be 1.2 times the KIVA base, usually more favourable; the calculator takes the smaller base.","a családi kedvezmény, a családi járulékkedvezmény, az anyák, a 25 év alattiak és az első házasok kedvezménye, a személyi kedvezmény éves összege. Előbb az SZJA-t csökkenti, a maradék a TB-járulékot. Vállalkozónál a TB-járulékból csak a tényleges jövedelemre (kivét, személyes közreműködői díj, átalányban megállapított jövedelem – az adómentes részével együtt) jutó járulék csökkenthető, a minimum járulékalap miatti kiegészítésé nem (Tbj. 34. § (6)). Az adójóváírást ne írd ide: a munkaviszonyos bérnél a kalkulátor magától számolja.":"Enter the annual amount of family tax relief, family contribution relief, relief for mothers, under-25s and newlyweds, and personal relief. It reduces PIT first, then social security contributions. For entrepreneurs, only contributions on actual income (drawings, remuneration for personal involvement, flat-rate income including its exempt portion) can be reduced, not the top-up to the minimum contribution base (Social Security Act, section 34(6)). Do not include the wage tax credit here: the calculator applies it automatically to employment income.","Főfoglalkozású vállalkozónál a TB-járulékot és a szochót havonta legalább a minimálbér (347 000 Ft), középfokú végzettséget igénylő fő tevékenységnél a garantált bérminimum (396 000 Ft) után kell megfizetni. Vállalkozásnál kizárólag a főtevékenység számít. A Kft. vagy Bt. tag-ügyvezetőjénél a vezetést kell tevékenységként vizsgálni, ehhez pedig nem kell középfokú végzettség, így ott elegendő a minimálbér szerinti járulékfizetés.":"Full-time entrepreneurs pay monthly social security and social contribution on at least the minimum wage (HUF 347,000), or the guaranteed minimum wage (HUF 396,000) if their main activity requires secondary qualifications. Only the main activity counts. For a member-manager of a Kft. or Bt., management is the relevant activity and does not require secondary qualifications, so contributions based on the minimum wage are sufficient.","A kedvezmények összegét a kalkulátor nem számolja ki: a „Személyes helyzet és kedvezmények” blokkban megadott éves összeget érvényesíti formánként, legfeljebb a fizetendő adóig. Nincs modellezve a veszteségelhatárolás, valamint a vállalkozói SZJA és a társasági adó jövedelem- (nyereség-) minimuma, amely alacsony nyereségnél vagy veszteségnél adhat eltérő eredményt. A kedvezményekkel számoló részletes bérkalkulátor a":"The calculator does not calculate the amount of relief: it applies the annual amount entered under “Personal circumstances and reliefs” to each regime, up to the tax payable. Loss carry-forward and the income / profit minimum for entrepreneurial PIT and corporate income tax are not modelled and may produce different results at low profit or a loss. The detailed salary calculator with reliefs is available among the","Mellékállásban (legalább heti 36 órás munkaviszony vagy nappali tagozatos tanulmányok mellett) nincs minimum járulékalap: csak a ténylegesen elért jövedelem után kell járulékot fizetni. Ez különösen az átalányadózónak előnyös, és az új KATA tételes adója is a felére csökken. A saját jogú nyugdíjas a vállalkozói jövedelme után nem fizet TB-járulékot és szochót; osztalék után viszont a felső határig szocho terheli.":"Alongside at least 36-hour weekly employment or full-time studies there is no minimum contribution base: contributions are paid on actual income only. This is particularly advantageous for flat-rate taxpayers; fixed new KATA is also halved. Pensioners in their own right pay no social security or social contribution on entrepreneurial income, but dividends attract social contribution up to the ceiling.","Az eredmény tájékoztató jellegű becslés, nem minősül egyedi adótanácsadásnak; a döntés előtt egyeztess könyvelőddel. Jogszabályi állapot: 2027. január 1., a Magyar Közlöny 2026. évi 183. számában kihirdetett törvények és a 818/2026. (XII. 28.) Korm. rendelet alapján.":"The result is an indicative estimate, not individual tax advice; consult your accountant before deciding. Legislative snapshot: 1 January 2027, based on laws published in the Hungarian Official Gazette 2026, issue 183, and Government Decree 818/2026 (XII. 28.).","az osztalék, a vállalkozói osztalékalap és a KIVA-s kivét után csak addig kell szochót fizetni, amíg az év összes szochóköteles jövedelme el nem éri a minimálbér 24-szeresét (8 328 000 Ft). Ha máshol is van munkabéred, az már elhasználja ennek a keretnek egy részét.":"Social contribution on dividends, the entrepreneurial dividend base and KIVA drawings is payable until total income subject to social contribution reaches 24 times the minimum wage (HUF 8,328,000). A salary earned elsewhere already uses part of this ceiling.","A kalkulátor a Magyar Közlöny 2026. évi 183. számában (2026. november 30.) kihirdetett törvényeken alapul, amelyeket az Országgyűlés 2026. november 24-én fogadott el. A kihirdetett szöveg a korábban elfogadott javaslathoz képest a számításban nem hozott változást.":"The calculator is based on laws published in the Hungarian Official Gazette 2026, issue 183 (30 November 2026), adopted by Parliament on 24 November 2026. The published text did not change the calculation compared with the previously adopted proposal.","Az átalányadó SZJA-előlegét, a TB-járulékot és a szochót a negyedévet követő hónap 12. napjáig kell megfizetni és bevallani. A megadott kedvezményeket a negyedéves adók arányában osztja el. A helyi iparűzési adó előlegei és a könyvelési díj nincsenek benne.":"Flat-rate PIT advances, social security and social contribution must be declared and paid by the 12th day of the month following the quarter. Entered reliefs are allocated in proportion to quarterly taxes. Local business tax advances and accounting fees are not included.","A bevételt munkáltatói bérköltségnek tekinti: abból a 13% szocho levonása után adódik a bruttó bér, amelyből 18,5% TB-járulék és 15% SZJA jön le, utóbbit az adójóváírás csökkenti. A munkavállaló áfamentes költségei (pl. munkába járás) itt is levonódnak.":"Revenue is treated as total employer wage cost: after 13% social contribution the gross salary is determined, from which 18.5% social security and 15% PIT are deducted, the latter reduced by the wage tax credit. The employee's VAT-exempt costs, such as commuting, are also deducted.","Az átalányadó járulékait negyedévente, az év elejétől halmozva kell megállapítani, ezért számít, mikor jön be a bevétel. A kezdés hónapja a KATA tételes adóját és keretét, valamint a minimum járulékalapokat is befolyásolja.":"Flat-rate tax contributions are assessed quarterly on a cumulative year-to-date basis, so the timing of receipts matters. The starting month also affects fixed KATA payments, its threshold and minimum contribution bases.","A bevétel meghaladja az alanyi adómentesség 22 millió Ft-os értékhatárát, ezért a kalkulátor egész éves áfakörös működéssel számol. Év közbeni átlépésnél az áfát az értékhatárt túllépő ügylettől kell felszámítani.":"Revenue exceeds the HUF 22 million VAT exemption threshold, so the calculator assumes VAT registration for the full year. If the threshold is crossed mid-year, VAT applies from the transaction exceeding it.","Ellenőrizd a rokkantsági ellátás kereseti korlátját (Mmtv.): ha a keresőtevékenység jövedelme három egymást követő hónapban meghaladja a minimálbér 150%-át, az ellátás megszűnhet. A kalkulátor ezt nem vizsgálja.":"Check the disability benefit earnings limit: if earnings exceed 150% of the minimum wage in three consecutive months, benefits may end. The calculator does not assess this.","a KATA mellett egyik sem érvényesíthető. A Kft.-osztalék SZJA-ját nem csökkenti. A kártyákon látszik, mennyi érvényesült, és mennyi maradt fel nem használva, mert az adónál több nem vehető igénybe.":"Neither relief can be applied under KATA. It does not reduce PIT on Kft. dividends. The cards show the relief used and the unused balance: relief cannot exceed the tax payable.","A beszédet a böngésződ alakítja szöveggé (Chrome-ban a Google, Safariban az Apple szolgáltatása). A kalkulátor csak a kapott szöveget értelmezi, a böngésződben; nem küldi tovább és nem tárolja.":"Your browser converts speech to text (Google in Chrome, Apple in Safari). The calculator interprets the text in your browser; it does not transmit or store it.","A „Költségek nélkül” kapcsoló egyszerre nullázza a működési költségeket, a könyvelési és bérszámfejtési díjakat és a HIPA-ból levonható költséget. Visszakapcsolva a beírt értékek visszaállnak.":"The “No costs” switch sets operating costs, accounting and payroll fees and deductible local business tax costs to zero. Switching it back restores the entered figures.","például a szakképzettséget nem igénylő munkakörben, a munkaerőpiacra lépők vagy a GYED/GYES után visszatérők után járó kedvezmény éves összege. KIVA-s Kft.-nél a KIVA-t csökkenti.":"For example, the annual relief for jobs not requiring qualifications, labour-market entrants or employees returning after GYED/GYES parental benefits. For a KIVA-taxed Kft., it reduces KIVA.","Adójóváírás: 2026. évi LXXVII. törvény, 2027. január 1-jétől. Munkaviszonyból származó bérre jár: a minimálbérig a bér 6%-a, felette a minimálbér feletti rész 6%-ával csökken.":"Wage tax credit: Act LXXVII of 2026, from 1 January 2027. For employment income it is 6% of salary up to the minimum wage, reduced by 6% of the portion above the minimum wage."," Ft kedvezmény érvényesíthető: a családi járulékkedvezmény csak a tényleges jövedelemre jutó járulékot csökkenti, a minimum járulékalap miatti kiegészítését (":" HUF: family contribution relief reduces only contributions on actual income, not the minimum-base top-up (","Havi 75 000 Ft, 18 millió Ft-os keret. Feltétel: 2026. december 31-én fennálló jelenlegi KATA (a választás határideje 2026. november 30. volt).":"HUF 75,000 monthly, HUF 18 million threshold. Requires existing KATA status on 31 December 2026 (election deadline was 30 November 2026).","Például: „Évi 15 millió bevétel, ebből 10 millió cégeknek, főállású vagyok, júliusban kezdek, havi 400 ezer kivét, költségek nélkül.”":"For example: “Annual revenue 15 million, 10 million from businesses, full-time, starting in July, monthly drawings 400 thousand, no costs.”","Járulékalap negyedévente, az év elejétől halmozva: a halmozott adóköteles jövedelemből a korábban már figyelembe vett alap levonva,":"Quarterly cumulative contribution base: cumulative taxable income less the base already assessed,","Átalányadó: a 2027-re tervezett 50%-os költséghányad a 2026. évi LXXX. törvény 126. §-a szerint nem lép hatályba, így a 45% marad.":"Flat-rate tax: under section 126 of Act LXXX of 2026, the planned 50% expense ratio for 2027 does not take effect; 45% remains.","EKHO-keret: évi 60 000 000 Ft, arányosan kisebb, ha az általános szabályok szerint adózó jövedelem nem éri el az éves minimálbért:":"EKHO threshold: HUF 60 million annually, proportionately reduced if ordinary taxable income is below the annual minimum wage:","A bevétel meghaladja az alanyi adómentesség 22 millió Ft-os értékhatárát, ezért a számítás egész éves áfakörös működéssel számol.":"Revenue exceeds the HUF 22 million VAT exemption threshold, so the calculation assumes VAT registration for the full year.","Társas vállalkozó Kft.-tagnál a megváltozott munkaképességű szocho-kedvezmény nem jár; munkaviszonyban (Haladó beállítások) igen.":"Disability-related social contribution relief is unavailable for entrepreneurial Kft. members, but available in employment (Advanced settings).","Ebben a böngészőben nincs beépített beszédfelismerés (például Firefoxban). Gépeld be a mondatot, a kalkulátor ugyanúgy értelmezi.":"This browser has no built-in speech recognition (e.g. Firefox). Type your sentence; the calculator will interpret it.","Koppints a mikrofonra, és sorold: bevétel, mennyi megy cégeknek, főállás vagy mellékállás, mikor kezdesz, mennyit veszel ki.":"Tap the microphone and state your revenue, how much comes from businesses, full-time or alongside employment, when you start and how much you draw.","Egy kifizetőtől származik a bevétel legalább 50%-a: az alanyiság az év végén megszűnik, a következő évben nem tartható fenn.":"At least 50% of revenue comes from one payer: tax status ends at year-end and cannot continue next year.","Ebből még nem találtam beállítható adatot. Mondd például: „Évi 12 millió bevétel, ebből 8 millió cégeknek, főállású vagyok.”":"No figures recognised yet. Try: “Annual revenue 12 million, 8 million from businesses, full-time.”","Csak az Ekho tv. szerinti tevékenységeknél (pl. művészeti, újságírói) választható – a „Haladó beállítások” alatt jelölhető.":"Available only for activities under the EKHO Act (e.g. artistic or journalistic) – select eligibility under “Advanced settings”.","Kamarai hozzájárulás: a 2026. évi LXXXIII. törvény 2027. január 1-jétől megszünteti, ezért a kalkulátor nem számol vele.":"Chamber contribution: Act LXXXIII of 2026 abolishes it from 1 January 2027, so the calculator excludes it.","Költség: csak az áfamentes költség és a bérszámfejtés; az áfás költséget és a HIPA-t ebben az oszlopban nem számolja.":"Costs: only VAT-exempt costs and payroll fees; VAT-bearing costs and local business tax are excluded from this column.","pontja szerint egyéni vállalkozó, de nem az Evectv. szerinti, a KATA pedig csak annak jár (Kevta tv. 2. § 1. pont).":"qualifies as a sole trader but not under the Sole Traders Act, as required for KATA (KATA Act, section 2(1)).","A Facebook / Instagram beépített böngészője gyakran nem engedi a letöltést. Ha nem jön le a PDF, a jobb felső":"The Facebook / Instagram in-app browser often blocks downloads. If the PDF does not download, use the top-right","az EKHO csak az Ekho tv. 3. §-ában felsorolt (főleg művészeti, sajtó- és sport-) foglalkozásokra vonatkozik.":"EKHO applies only to professions listed in section 3 of the EKHO Act (mainly arts, media and sport).","A minimum járulékalap miatt ezekben a negyedévekben a jövedelemnél magasabb alap után fizetsz járulékot:":"The minimum contribution base exceeds income in these quarters:","Rokkantsági ellátottként a szochóból a Szocho tv. 13. § szerinti kedvezmény jár: havonta legfeljebb 2 × ":"Disability benefit recipients receive social contribution relief under section 13: monthly at most 2 × ","A mikrofon használata nincs engedélyezve. Engedélyezd a böngésző címsorában, vagy gépeld be a mondatot.":"Microphone permission is denied. Allow it in your browser's address bar or type the sentence.","Kész. Nézd át lent, mit értettem, majd nyomd meg a „Beállítom” gombot. Újabb koppintással folytathatod.":"Done. Review the recognised figures below, then select “Apply figures”. Tap again to continue.","Bevétel a jelenlegi vagy 24 hónapon belüli volt munkáltatótól, ingatlan-bérbeadás vagy egyéb kizáró ok":"Revenue from your current employer or a former employer within 24 months, property rental or another exclusion"," adatot. Az eredmény lent frissült; ha valamit félreértettem, javítsd a szöveget, és nyomd meg újra.":" figures. Results updated below; correct the transcript and apply again if needed.","Új KATA: 2026. évi LXXVI. törvény; a 2027. január 1-jétől alkalmazandó szabályok alapján számol.":"New KATA: Act LXXVI of 2026; calculations use the rules applicable from 1 January 2027.","KATA mellett a tételes adót havonta, a tárgyhónapot követő hónap 12. napjáig kell fizetni (havi ":"Under KATA, fixed tax is payable monthly by the 12th day of the following month (monthly ","Rangsor nettó kihozatal szerint; a százalék az átlagos adóterhelés: összes közteher / bevétel":"Ranked by net proceeds; percentages show average tax burden: total taxes / revenue","A számítás teljes, 12 hónapos adóévet feltételez; havi bontás nélkül egyenletes bevétellel.":"The calculation assumes a full 12-month tax year, with evenly spread revenue unless a monthly breakdown is specified.",", mert a későbbi negyedévek jövedelme nem fedezi. Egyenletesebb bevétellel ez csökkenthető.":", because later quarters' income does not cover it. Spreading revenue more evenly can reduce this.","Ez a későbbi negyedévek jövedelmébe beszámít, így év végére nem keletkezik többletjárulék.":"These count against later income, so no additional contributions remain at year-end.","A PDF nem készült el ebben a böngészőben. Próbáld a Nyomtatás gombbal („Mentés PDF-be”).":"The PDF could not be generated in this browser. Try Print and choose “Save as PDF”.","a kifizetőtől származó bevételből a keretbe eső rész (a magánszemélytől származó ":"the business payer revenue within the threshold (private individual receipts of ","között található. A kalkulátor tájékoztató becslés, nem egyedi adótanácsadás.":". The calculator provides an indicative estimate, not individual tax advice.","A minimum járulékalap miatt ezekben a negyedévekben előre fizetsz járulékot:":"The minimum contribution base requires advance contributions in these quarters:","Halmozott átalányjövedelem, adómentes keret és járulékalap negyedévenként":"Cumulative flat-rate income, exempt threshold and contribution base by quarter","a minimálbérig a bér 6%-a, a minimálbér feletti rész 6%-ával csökkentve.":"6% of salary up to the minimum wage, reduced by 6% of the portion above it.",", mert az éves adóköteles jövedelem sem éri el a minimum járulékalapot.":", because annual taxable income is below the minimum contribution base.","– a kihirdetett törvények alapján (Magyar Közlöny 2026. évi 183. szám)":"– based on the published laws (Hungarian Official Gazette 2026, issue 183)","szocho-kedvezményt érvényesít (Szocho tv. 13. §): legfeljebb havi 2 × ":"claims social contribution relief (section 13): monthly at most 2 × ","Saját havi bontást adok meg (az éves bevétel a hónapok összege lesz)":"Enter my own monthly breakdown (annual revenue will be the sum of the months)","KIVA-alanyként a KIVA-alap 1,2-szerese a kisebb, ezért azzal számol.":"For KIVA taxpayers, 1.2 times the KIVA base is lower and is used.","A beszédfelismeréshez internetkapcsolat kell. Gépeld be a mondatot.":"Speech recognition requires an internet connection. Type the sentence."," hónapra készült; a havi átlagok a működés hónapjaira vonatkoznak.":" months; monthly averages refer to active months.","A böngésző nem engedi a beszédfelismerést. Gépeld be a mondatot.":"Your browser does not allow speech recognition. Type the sentence.","Beszélj most. Ha befejezted, egy kis szünet után magától leáll.":"Speak now. Recognition stops automatically after a short pause.","Cégtől, kifizetőtől származó bevétel mellett nem alkalmazható.":"Not available with business payer revenue.","Nyugdíjas családtag bruttó bére (a nettója a családnál marad)":"Pensioner family member's gross salary (net pay stays in the family)","Nem hallottam semmit. Koppints újra a mikrofonra, és beszélj.":"No speech detected. Tap the microphone again and speak.","A cégtől származó bevétel nem lehet több az éves bevételnél.":"Revenue from businesses cannot exceed annual revenue.","A minimum alsó határ, nem pótlólagos teher: évente legalább ":"The minimum is a floor, not an additional charge: annual contribution base at least ","a kivét, de főfoglalkozásúnál legalább a minimum járulékalap":"drawings, but for full-time taxpayers at least the minimum contribution base","Más szochóköteles jövedelem az évben (pl. munkabér máshol)":"Other income subject to social contribution this year (e.g. salary elsewhere)","Ezt értettem – a „Beállítom” gombbal kerül a kalkulátorba:":"Recognised figures – select “Apply figures” to enter them in the calculator:","Beszélj most. Ha befejezted, koppints újra a mikrofonra.":"Speak now. Tap the microphone again when finished.","a bér után; az EKHO-alap az ellátásokba eltérően számít":"on salary; the EKHO base counts differently toward benefits","A beszédfelismerés nem indult el. Gépeld be a mondatot.":"Speech recognition could not start. Type the sentence.","Rokkantsági ellátott (komplex minősítés ≤ 50%, pl. C2)":"Disability benefit recipient (assessed health ≤ 50%, e.g. C2)",") az év végéig nem fogy el, ezért SZJA nem keletkezik.":") is not used up by year-end, so no PIT arises.","Elhangzott szöveg – javíthatod, vagy be is gépelheted":"Transcript – you can edit it or type your figures","Egyéni vállalkozó (Evectv. szerinti nyilvántartásban)":"Registered sole trader (under the Sole Traders Act)","; a bevétel a megadott havi bontás szerint folyik be.":"; revenue follows the specified monthly breakdown.","Melyik vállalkozási forma mellett marad több pénzed?":"Which business structure leaves you with more money?","Saját jogú nyugdíjasként TB-járulék és szocho nincs.":"Pensioners in their own right pay no social security or social contribution.","negyedévben elfogy, onnantól SZJA-t is kell fizetni.":"quarter; PIT is payable thereafter.","Heti 36 órás munkaviszony / nappali tagozat mellett":"Alongside 36-hour weekly employment / full-time study","kifizetőt terhelő EKHO 2023. augusztus 1. óta nincs":"payer EKHO abolished from 1 August 2023","Képletek mutatása – miből jött ki az adott szám?":"Show formulas – how was each figure calculated?","A számítás teljes, 12 hónapos adóévet feltételez":"The calculation assumes a full 12-month tax year","Ebből cégtől (nem mondtad, az eddigi 100% marad)":"Business receipts (not specified; previous 100% retained)","Legnagyobb kifizető aránya az összes bevételből":"Largest payer's share of total revenue","Erre sem SZJA, sem járulék, sem szocho nem jár.":"No PIT, social security or social contribution applies to this.","Tájékoztató becslés, nem egyedi adótanácsadás.":"Indicative estimate, not individual tax advice.","A kivét és a költségek meghaladják a bevételt.":"Drawings and costs exceed revenue."," Ft × a működés hónapjai (minimum járulékalap)":" HUF × active months (minimum contribution base)","Általános szabályok szerint adózó kivét / bér:":"Drawings / salary taxed under general rules:","tájékoztató becslés, nem egyedi adótanácsadás":"indicative estimate, not individual tax advice","Nem található mikrofon. Gépeld be a mondatot.":"No microphone found. Type the sentence.","A megadott kizáró ok miatt nem alkalmazható.":"Unavailable because of the specified exclusion."," Ft havi TB + szocho). Itt a számított alap ":" HUF monthly social security + social contribution). Calculated base: ","; havi bontás nélkül egyenletes bevétellel.":"; revenue is evenly spread without a monthly breakdown.","Csak főfoglalkozású kisadózó alkalmazhatja.":"Only full-time taxpayers may use this regime.","Kedvezmény KATA mellett nem érvényesíthető.":"Reliefs cannot be claimed under KATA.","Ugyanekkora munkáltatói bérköltségből havi ":"The same total employer wage cost yields monthly gross salary of ","a megadott kedvezményből érvényesített rész":"relief applied from the entered allowance",", a minimumnál magasabb, ezért nincs pótlás":", above the minimum, so no top-up is needed","a nyereség teljes kifizetésénél az osztalék":"when distributing all profits, dividends","Számítási feltételek és jogszabályi háttér":"Calculation assumptions and legislative background","Fizetési naptár – átalányadó, negyedévente":"Payment calendar – quarterly flat-rate tax","Húzd a csúszkát, vagy írd be az összeget":"Drag the slider or enter the amount","Havi bruttó kivét / tagi jövedelem / bér":"Monthly gross drawings / member remuneration / salary","A táblázatban a kedvezőbb KATA szerepel:":"The table shows the more favourable KATA:","Átlagos adóterhelés (közteher / bevétel)":"Average tax burden (taxes / revenue)","Áfamentes költség (pl. útnyilvántartás)":"VAT-exempt costs (e.g. mileage records)","Nem főfoglalkozásúként nem biztosított.":"Non-full-time taxpayers are not insured under this regime.","Szolgáltató állatorvos (igazolvánnyal)":"Veterinary practitioner (licensed)","Egyenletes elosztás az éves bevételből":"Annual revenue spread evenly","Halmozott járulékalap (negyedév végén)":"Cumulative contribution base (quarter end)","Beszéd indítása: mondd el az adataidat":"Start speaking: tell us your figures","Adómentes keret + minimum járulékalap":"Exempt threshold + minimum contribution base","SZJA-alap (adóköteles jövedelem, bér)":"PIT base (taxable income / salary)","a bér, de legalább a minimálbér 30%-a":"salary, but at least 30% of the minimum wage","Nem választható a megadott adatokkal":"Not available for these inputs","Nyereség – a 9%-os adó / KIVA alapja":"Profit – 9% tax / KIVA base","nélkül (költségek és díjak nullázva)":"none (costs and fees set to zero)","a bér és a más jövedelem után maradó":"remaining after salary and other income","Kifizethető osztalék / osztalékalap":"Distributable dividend / dividend base","A bevétel meghaladja az átalányadó ":"Revenue exceeds the flat-rate tax threshold of ","A tag munkaviszonyban; adójóváírás:":"Member in employment; wage tax credit:","Átalányban megállapított jövedelem:":"Flat-rate assessed income:","minimum nélkül (nem főfoglalkozású)":"without a minimum (non-full-time)","Szocho- / KIVA-kedvezmény összesen":"Total social contribution / KIVA relief","Alanyi adómentes (22 millió Ft-ig)":"VAT exempt (up to HUF 22 million)","Magyar Közlöny 2026. évi 183. szám":"Hungarian Official Gazette 2026, issue 183","Teljes eredménykivét osztalékként.":"All profits distributed as dividends."," (a működés hónapjaival arányosan)":" (in proportion to active months)","Személyes helyzet és kedvezmények":"Personal circumstances and reliefs","Könyvelési díj – vállalkozói SZJA":"Accounting fee – entrepreneurial PIT","Általános – megadott levonásokkal":"General – with specified deductions","Részletes összehasonlító táblázat":"Detailed comparison table","visszavétele az összehasonlításba":"restore to comparison","piros szám az átlagos adóterhelés":"the red figure is the average tax burden","megadott éves bevétel, áfa nélkül":"entered annual revenue, excluding VAT","egyéni vállalkozó saját maga után":"sole trader for themselves","ennek nettója a kihozatal része.":"net salary is included in net proceeds.","HIPA a KIVA-alap 1,2-szereséből.":"Local business tax on 1.2 times the KIVA base.","Középfokú végzettséget igényel?":"Does the activity require secondary qualifications?","SZJA- és TB-kedvezmény összesen":"Total PIT and social security relief","90% – kizárólag kiskereskedelem":"90% – exclusively retail","Igen – pl. művészeti, újságírói":"Yes – e.g. artistic or journalistic","Éves rangsor és összehasonlítás":"Annual ranking and comparison"," Ft-tal magasabb a járulékalap.":" HUF is added to the contribution base.","Időbeli eloszlás és negyedévek":"Timing and quarters","kivétele az összehasonlításból":"exclude from comparison","Legnagyobb számított kihozatal":"Highest calculated net proceeds","Kedvezmény: nem érvényesíthető":"Relief: not applicable","Halmozott adóköteles jövedelem":"Cumulative taxable income","Munkaviszony – adójóváírással":"Employment – with wage tax credit","EKHO-ra jogosító tevékenység?":"Activity qualifying for EKHO?","Vállalkozói SZJA, TAO és KIVA":"Entrepreneurial PIT, TAO and KIVA","Kivétel az összehasonlításból":"Exclude from comparison",": átalányadó nem választható.":": flat-rate tax is unavailable.","Más szochóköteles jövedelem:":"Other income subject to social contribution:","SZJA – nyugdíjas alkalmazott":"PIT – pensioner employee","EKHO-ra jogosító tevékenység":"Activity eligible for EKHO","Adóköteles átalányjövedelem:":"Taxable flat-rate income:","A minimum járulékalap miatt ":"Due to the minimum contribution base, ","Nyugdíjas munkavállaló bére:":"Pensioner employee salary:"," Ft bruttó bér; adójóváírás:":" HUF; wage tax credit:","ebből levonva a tételes adót":"after deducting fixed tax"," Ft a minimum miatti többlet":" HUF additional base due to the minimum","munkavállaló után a kifizető":"payer for the employee","Megváltozott munkaképességű ":"Reduced working capacity: ","Igen – garantált bérminimum":"Yes – guaranteed minimum wage","A Kft. tagjának jogviszonya":"Kft. member's employment relationship","Személyesen közreműködő tag":"Personally involved member","Könyvelési díj – átalányadó":"Accounting fee – flat-rate tax","Egyszerűsített, ha jogosult":"Simplified, if eligible","Hogyan olvasd az eredményt?":"How to read the results","Más szochóköteles jövedelem":"Other income subject to social contribution"," Ft előbb tölti a keretet) ":" HUF use the threshold first) ","A TB-járulékból legfeljebb ":"Social security relief is limited to ","Megváltozott munkaképességű":"Reduced working capacity","Önálló bírósági végrehajtó":"Independent judicial bailiff","Szocho- / KIVA-kedvezmény:":"Social contribution / KIVA relief:","80% – jogosult tevékenység":"80% – qualifying activity","Helyi iparűzési adó kulcsa":"Local business tax rate","HIPA-ból levonható költség":"Costs deductible for local business tax","Kft.-tag társas vállalkozó":"Kft. entrepreneurial member","Halmozott átalányjövedelem":"Cumulative flat-rate income","Legnagyobb kifizető aránya":"Largest payer share"," Ft alap × 13%. Év végéig ":" HUF base × 13%. Annual relief: ","egyszerűsített, sávos alap":"simplified tiered base","Ebből cégtől, kifizetőtől":"Of which from businesses / payers","Egyéni szabadalmi ügyvivő":"Sole-practitioner patent attorney","Átalányadó költséghányada":"Flat-rate expense ratio","Bérszámfejtési díj – EKHO":"Payroll fee – EKHO","Éves bevétel (áfa nélkül)":"Annual revenue (excluding VAT)","Szocho- / KIVA-kedvezmény":"Social contribution / KIVA relief","Részletes összehasonlítás":"Detailed comparison","szabadalmi ügyvivői iroda":"patent attorney firm","a fenti közterhek összege":"sum of the taxes above","de negyedévente legalább ":"but each quarter at least ","Éves bevétel, áfa nélkül":"Annual revenue, excluding VAT","Tevékenység, foglalkozás":"Activity / profession","A kedvezmény formánként:":"Relief by tax regime:","Kihagyott adózási formák":"Excluded tax regimes","Kft.-tag munkaviszonyban":"Kft. member in employment","Járulékalap (TB, szocho)":"Contribution base (social security / contribution)","Érvényesített kedvezmény":"Relief applied","Könyvelés, bérszámfejtés":"Accounting / payroll","Nyugdíjas családtag bére":"Pensioner family member's salary","az éves minimálbér fele,":"half the annual minimum wage,","vállalkozói osztalékalap":"entrepreneurial dividend base","SZJA- és TB-kedvezmény:":"PIT and social security relief:","Kezdés hónapja 2027-ben":"Starting month in 2027","Jogállás és járulékalap":"Employment status and contribution base","Nettó kihozatal szerint":"By net proceeds","Áfa: felszámított (27%)":"VAT: output (27%)","Havi bruttó kivét / bér":"Monthly gross drawings / salary","Munkáltatói bérköltség:":"Total employer wage cost:","SZJA- és TB-kedvezmény":"PIT and social security relief","Szolgáltató állatorvos":"Veterinary practitioner"," Ft járulékalap (havi ":" HUF (monthly ","csak a 24 × minimálbér":"up to 24 × minimum wage","Mondd el az adataidat":"Tell us your figures","Könyvelési díj – KATA":"Accounting fee – KATA","Könyvelési díj – Kft.":"Accounting fee – Kft.","Levezetés lépésenként":"Step-by-step calculation","Megnyitás böngészőben":"Open in browser","15%-os kiegészítő adó":"15% additional tax","kihirdetett törvények":"published laws","áfás költség (bruttó)":"VAT-bearing costs (gross)","a havi bontás összege":"sum of the monthly breakdown","ként nem választható:":" is not eligible:"," Ft többletalap marad":" HUF of additional contribution base remains","fix összeg (Kata tv.)":"fixed amount (KATA Act)","keret feletti bevétel":"revenue above threshold","Adóköteles jövedelem:":"Taxable income:","munkaviszonynál nincs":"not applicable to employment","Jogszabályi állapot:":"Legislative snapshot:","Bevétel és kifizetők":"Revenue and payers","Saját jogú nyugdíjas":"Pensioner in own right","Áfás költség, bruttó":"VAT-bearing costs, gross","(2026. november 30.)":"(30 November 2026)","Éves összehasonlítás":"Annual comparison","Részletes elszámolás":"Detailed breakdown","Eltérés a legjobbtól":"Difference from best","éves nettó kihozatal":"annual net proceeds","Átlagos adóterhelés:":"Average tax burden:","Rokkantsági ellátott":"Disability benefit recipient","Garantált bérminimum":"Guaranteed minimum wage","Ellátási alap (havi)":"Monthly benefit base","csak magánszemélytől":"only from private individuals","az Szja tv. 3. § 17.":"under section 3(17) of the PIT Act,"," Ft-os éves keretet.":" HUF annual threshold."," Ft-os kereten belül":" HUF threshold","EKHO-nál nem számolt":"not included under EKHO","garantált bérminimum":"guaranteed minimum wage","Megadott kedvezmény:":"Entered relief:","Kft.-tag jogviszonya":"Kft. member's status","saját jogú nyugdíjas":"pensioner in own right","rokkantsági ellátott":"disability benefit recipient","teljes kifizetésénél":"when fully distributed","átlagos adóterhelés":"average tax burden","Minimum járulékalap":"Minimum contribution base","jogszabályi állapot":"legislative snapshot","Számítási levezetés":"Calculation working","Átlagos adóterhelés":"Average tax burden","Az adómentes rész (":"The exempt allowance ("," Ft-os értékhatárát":" HUF","(a hónapok összege)":"(sum of the months)","Megadott kedvezmény":"Entered relief","Haladó beállítások":"Advanced settings","HIPA-alap módszere":"Local business tax base method","Régi vagy új KATA?":"Old or new KATA?","letölthető anyagok":"downloadable resources","Képletek elrejtése":"Hide formulas"," 1-jei kezdéssel, ":" starts on day 1, and covers ","Egyedi havi bontás":"Custom monthly breakdown","áfa nem vonható le":"VAT is not deductible","nem főfoglalkozású":"non-full-time","bérszámfejtési díj":"payroll fee","Új KATA kizáró ok":"New KATA exclusion","Január – egész év":"January – full year","Bevétel eloszlása":"Revenue distribution","viszonyítási alap":"benchmark","fel nem használt:":"unused:","(nem választható)":"(not eligible)"," hónapra készült.":" months.","menüben válaszd a":"menu and select","Áfamentes költség":"VAT-exempt costs","áfamentes költség":"VAT-exempt costs","végrehajtói iroda":"bailiff firm","megadott éves díj":"entered annual fee","levonható költség":"deductible costs","kifizetői bevétel":"business payer revenue","társas vállalkozó":"entrepreneurial member","Beszéd befejezése":"Stop speaking","2027. április 12.":"12 April 2027","2027. október 12.":"12 October 2027","Nem – minimálbér":"No – minimum wage","Költségek és áfa":"Costs and VAT","Költségek nélkül":"No costs","Nincs modellezve":"Not modelled","átlagos adóteher":"average tax burden","Alanyi adómentes":"VAT exempt","Vállalkozói SZJA":"Entrepreneurial PIT","Átalányjövedelem":"Flat-rate income","alanyi adómentes":"VAT exempt","költségek nélkül":"no costs","közjegyzői iroda":"notarial firm","Év végére ebből ":"At year-end, ","vállalkozói SZJA":"entrepreneurial PIT","2027. július 12.":"12 July 2027","2028. január 12.":"12 January 2028","2027. január 1.":"1 January 2027","Kifizetői arány":"Business payer share","45% – általános":"45% – general","Egy nagy számla":"One large invoice"," figyelmeztetés":" warning(s)","Adómentes keret":"Exempt threshold","40%-os különadó":"40% special tax","Osztalék szocho":"Dividend social contribution","Összes közteher":"Total taxes and contributions","Nettó kihozatal":"Net proceeds","összehasonlítás":"comparison","Megadott adatok":"Entered figures","nem választható":"not available",") meghaladja a ":") exceeds the ","megadott összeg":"entered amount","Kiegészítő adó:":"Additional tax:","Adómentes rész:":"Exempt allowance:","egy nagy számla":"one large invoice","összes közteher":"total taxes and contributions","vagy gépeld be":"or type them in","Főfoglalkozású":"Full-time self-employed","Áfakörös – 27%":"VAT registered – 27%","Ellátási alap:":"Benefit base:","Éves összesen:":"Annual total:","Áfa: levonható":"VAT: deductible","Áfa: fizetendő":"VAT: payable","Kezdés hónapja":"Starting month","Járulékminimum":"Minimum contribution base","Adózási formák":"Tax regimes","Az EKHO-alap (":"The EKHO base (","főfoglalkozású":"full-time","költ­séghányad":"expense ratio","adómentes rész":"exempt allowance","bér utáni KIVA":"KIVA on salary","nyugdíjas bére":"pensioner salary","együtt havonta":"together per month"," Ft-tal együtt":" HUF, combined","Egyéni ügyvéd":"Sole-practitioner lawyer","Év végi hajrá":"Year-end peak","PDF letöltése":"Download PDF","Adózási forma":"Tax regime","Nem szerepel:":"Not shown:","Társasági adó":"Corporate income tax","Osztalék SZJA":"Dividend PIT","Ellátási alap":"Benefit base","ügyvédi iroda":"law firm","levonható áfa":"deductible VAT","költséghányad":"expense ratio","bérszámfejtés":"payroll","társasági adó":"corporate income tax","év végi hajrá":"year-end peak","Beállítottam ":"Applied ","más jövedelem":"other income","Tevékenység:":"Activity:","Nyári szezon":"Summer season","a legjobbtól":"from the best","lehetőséget.":"option.","Kivét / bér:":"Drawings / salary:","Mellékállású":"Alongside employment","Munkaviszony":"Employment","Tételes KATA":"Fixed KATA tax","Áfás költség":"VAT-bearing costs","éves bevétel":"annual revenue","ebből cégtől":"from businesses","Éves bevétel":"Annual revenue","a bevétel a ":"revenue is within the ","a bruttó bér":"the gross salary","osztalékalap":"dividend base","Érvényesült:":"Applied:","munkaviszony":"employment","nyári szezon":"summer season","mellékállású":"alongside employment","Adójóváírás:":"Wage tax credit:","(a bér utáni":"(including salary-related","Hangbevitel":"Voice input","Mind vissza":"Restore all","viszonyítás":"benchmark","Kedvezmény:":"Relief:","érvényesült":"applied","A számítás ":"The calculation ","PDF készül…":"Preparing PDF…","KIVA – Kft.":"KIVA – Kft.","kedvezmény:":"relief:","Adóterhelés":"Tax burden","Járulékalap":"Contribution base","0%-os kulcs":"0% rate","tételes adó":"fixed tax","Tételes adó":"Fixed tax","járulékalap":"contribution base","adójóváírás":"wage tax credit","kivét / bér":"drawings / salary","Kivét / bér":"drawings / salary","Bruttó bér:":"Gross salary:","Havi bontás":"Monthly breakdown","Hallgatlak…":"Listening…","után maradó":"remaining after","Szeptember":"September","szeptember":"September","Egyenletes":"Evenly spread","feltételes":"conditional","Bemenetek:":"Inputs:","Minimálbér":"Minimum wage","Átalányadó":"Flat-rate tax","TAO – Kft.":"TAO – Kft.","TB-járulék":"Social security contribution","Havi átlag":"Monthly average","sávos alap":"tiered base","kedvezmény":"relief","Nettó bér:":"Net salary:","minimálbér":"minimum wage","egyenletes":"evenly spread","átalányadó":"flat-rate tax","AdóMátrix":"Tax Matrix","Beállítom":"Apply figures","Módosítás":"Edit","Közjegyző":"Notary","Augusztus":"August","augusztus":"August","Nyomtatás":"Print","Kihagyva:":"Excluded:","Adóteher:":"Tax burden:","Nyugdíjas":"Pensioner","Régi KATA":"Old KATA","EKHO-alap":"EKHO base","Költségek":"Costs","áfamentes":"VAT-exempt","levonható":"deductible","könyvelés":"accounting","költségek":"costs","adómentes":"exempt","jövedelem":"income","Nyereség:":"Profit:","bér utáni":"on salary","Jogállás":"Employment status","November":"November","December":"December","november":"November","december":"December","Készült:":"Prepared:","Áfakörös":"VAT registered","Költség:":"Cost:","Negyedév":"Quarter","Határidő":"Due date","Összesen":"Total","Átalány ":"Flat-rate ","áfakörös":"VAT registered","Közteher":"Taxes and contributions","közteher":"taxes and contributions","különadó":"special tax",", ebből ":", of which ","nyereség":"profit","osztalék":"dividend","főállású":"full-time","kivehető":"distributable","plafonig":"ceiling","Bezárás":"Close","Február":"February","Március":"March","Április":"April","Október":"October","február":"February","március":"March","április":"April","október":"October","Forrás:":"Source:","legjobb":"best","Kezdés:":"Start:","Új KATA":"New KATA","Bevétel":"Revenue","kezdés:":"start:","havonta":"monthly","Ft / év":"HUF / year","Havonta":"Monthly",") a(z) ":") is used up in ","költség":"costs","bevétel":"revenue"," Ft-ra:":" HUF:"," hónap)":" months)","Január":"January","Június":"June","Július":"July","január":"January","június":"June","július":"July","Szocho":"Social contribution","szocho":"Social contribution","Keret:":"Threshold:","bruttó":"gross","plafon":"ceiling","nélkül":"none","összes":"total","cégtől":"from businesses","együtt":"combined","csak a":"only up to","Május":"May","május":"May","hónap":"month(s)"," / hó":" / month","Ft/év":"HUF/year","Ft/hó":"HUF/month"," / év":" / year","nincs":"none","keret":"threshold","kivét":"drawings","hu-HU":"en-GB","Havi ":"Monthly ","évben":"in the year","hótól":"from the month","SZJA":"PIT","igen":"yes","n.év":"quarter","Igen":"Yes","adás":"giving","Nem":"No","/hó":"/month"," hó":" month(s)","Áfa":"VAT","van":"yes","bér":"salary","tól":" onwards","től":" onwards","nap":"","Ft":"HUF"};const xlntPattern=new RegExp("A számítás éves alapú\\. A nettó kihozatal minden bevételt és kiadást figyelembe vesz: a bevételből levonja az összes adót és járulékot, a működési költségeket és a könyvelési díjat is\\. Az adóterhelés az összes közteher aránya a bevételhez\\. A nettó kihozatal és az adóterhelés együtt nem ad ki 100%-ot, mert a költségek is a bevételből mennek el\\. Az ellátási alap azt mutatja, mekkora havi összeg után vagy biztosított \\(táppénz, nyugdíjszerzés\\): a KATA-nál fix összeg, a többi formánál a TB-járulék alapja, nyugdíjasnál nincs\\. A munkaviszony oszlop viszonyítási alap: azt mutatja, mennyi maradna, ha ugyanezt az összeget munkáltatói bérköltségként kapnád\\. A rangsor nettó kihozatal szerint sorolja a formákat\\. A piros százalék az átlagos adóterhelés: az összes közteher \\(adók, járulékok, HIPA\\) osztva a bevétellel; mellette a különbség a legjobbtól\\. A részletes elszámolás „Képletek mutatása” gombjával minden szám alatt megjelenik apró betűvel, hogyan jött ki, és látszanak az adóalapok is \\(átalányjövedelem, SZJA-alap, járulékalap, nyereség, osztalék, EKHO-alap\\)\\. A „Levezetés lépésenként” rész ugyanezt formánként, sorban mutatja\\. A kártyákon látszik a megadott kedvezményből érvényesített és a fel nem használt rész is\\. Év közbeni kezdésnél a havi átlagok és az ellátási alap a működés hónapjaira vonatkoznak\\. A kártyák jobb felső sarkában lévő zöld pipával egy forma kivehető az összehasonlításból; a kihagyottak a kártyák alatt egy kattintással visszahozhatók\\. A böngésző megjegyzi a választást\\.|Az új KATA \\(a kisadózó egyéni vállalkozók tételes adójáról szóló 2026\\. évi LXXVI\\. törvény\\) 2026\\. december 1-jétől már választható, az adóalanyiság 2027\\. január 1-jén jön létre\\. Főfoglalkozásúként havi 100 000 Ft, egyébként \\(heti 36 órás munkaviszony, nappali tagozat, nyugdíjas\\) havi 50 000 Ft; a keret 22 millió Ft, a felett 40% különadó jár\\. A cégtől, kifizetőtől származó bevétel után 15% kiegészítő adót kell fizetni, amelybe a tételes adó beszámít; a keretbe először a magánszemélyektől származó bevétel számít\\. Ha egy kifizetőtől \\(kapcsolt vállalkozásaival együtt\\) az éves bevétel legalább 50%-a származik, az alanyiság az év végén megszűnik; a kalkulátor ilyenkor kiszámolja a tárgyévet, de az új KATA-t nem jelöli legjobbnak, mert a következő évben nem tartható fenn\\. A jelenlegi munkáltatótól, illetve a volt munkáltatótól a munkaviszony megszűnését követő 24 hónapon belül nem lehet KATA-s bevételt szerezni, és ingatlan-bérbeadásra egyik KATA sem alkalmas\\. A kalkulátor a régi KATA-t mutatja választhatónak, ha nincs cégtől származó bevétel és a vállalkozó főfoglalkozású; ha mindkét KATA választható, a táblázatban a kedvezőbb szerepel\\.|A jelenlegi KATA-t \\(a kisadózó vállalkozók tételes adójáról szóló 2022\\. évi XIII\\. törvény\\) 2026\\. november 30-ig lehetett választani; az ezt követően beadott bejelentés hatálytalan\\. Kivétel az év közben, például decemberben induló egyéni vállalkozó, aki a bejelentkezésével egyidejűleg még választhatja\\. Aki 2026\\. december 31-én a jelenlegi KATA alanya, 2027-ben és 2028-ban ebben maradhat: havi 75 000 Ft tételes adó, 18 millió Ft-os bevételi keret, 161 000 Ft ellátási alap\\. Feltétel, hogy főfoglalkozású legyen, és csak magánszemélytől szerezzen bevételt\\. Ha mégis cégnek, kifizetőnek számláz, a bevétel megszerzését követő 15 napon belül átléphet az új KATA alá\\. A személytaxi-szolgáltatást nyújtó kisadózónál a kifizetőtől \\(pl\\. taxitársaságtól\\) származó bevétel úgy számít, mintha nem is lenne kifizetői bevétel: taxisként a „cégtől, kifizetőtől származó bevétel” mezőt nullára kell állítani\\. 2029\\. január 1-jétől külön bejelentés nélkül az új KATA főfoglalkozású kisadózójává válik, ha 2028\\. december 31-ig nem jelenti, hogy nem kéri\\.|A „Mondd el az adataidat” gombbal a paramétereket szóban is megadhatod, mobilon és gépen is\\. A magyar oldalon magyar, az angol oldalon angol beszédet vár\\. A mikrofonos bevitel böngésző- és eszközfüggő: támogatott Chrome- és Safari-verzióban próbálható, mikrofonengedéllyel és szükség esetén internetkapcsolattal\\. Ha nem érhető el, a mondatot be kell gépelni\\. A kalkulátor a mondatból a bevételt, a cégeknek számlázott részt \\(összegben vagy százalékban, pl\\. „a fele”\\), a legnagyobb kifizető arányát, a jogállást, a kezdés hónapját, a bevétel eloszlását vagy konkrét havi összegeit, a kivétet, a költségeket, az áfát, a kedvezményeket, a nyugdíjas családtag bérét és az EKHO-ra jogosító tevékenységet ismeri fel\\. A felismert adatokat előbb megmutatja, és csak a „Beállítom” gomb után írja be őket; a többi beállítás változatlan marad\\. A beszédet a böngésző alakítja szöveggé \\(Chrome-ban a Google, Safariban az Apple szolgáltatása\\); a kalkulátor a szöveget nem küldi tovább és nem tárolja\\.|Rokkantsági ellátott, ha az egészségi állapota a komplex minősítés szerint legfeljebb 50% \\(például C2, D, E kategória\\), illetve aki 2011\\. december 31-én I–III\\. csoportos rokkantsági nyugdíjas volt és ez alakult át rokkantsági vagy rehabilitációs ellátássá: az új KATA-ban nem főfoglalkozású, ezért havi 50 000 Ft a tételes adó, és KATA-sként nem biztosított \\(Kevta tv\\. 2\\. § 2\\. e\\)–f\\)\\)\\. A régi KATA nem tartható fenn, mert az csak főfoglalkozásúnak jár\\. A többi formánál viszont biztosított vállalkozó: a rokkantsági ellátás nem nyugdíj, ezért a minimum járulékalap rá is vonatkozik\\. Cserébe a saját maga után fizetett szochóból havonta legfeljebb a minimálbér kétszerese × 13% kedvezmény jár \\(Szocho tv\\. 13\\. §\\); munkaviszonyban ezt a kifizető érvényesíti, Kft\\.-ben társas vállalkozó tagként nem jár\\. Ha heti 36 órás munkaviszonya is van, a „Heti 36 órás munkaviszony” jogállást válaszd\\. A rokkantsági ellátás kereseti korlátját \\(Mmtv\\.\\) a kalkulátor nem vizsgálja\\.|a KATA-t \\(régit és újat is\\) csak az egyéni vállalkozói nyilvántartásban \\(Evectv\\.\\) szereplő egyéni vállalkozó választhatja \\(Kevta tv\\. 2\\. § 1\\. pont\\)\\. Az egyéni ügyvéd, a közjegyző, az önálló bírósági végrehajtó, az egyéni szabadalmi ügyvivő és a szolgáltató állatorvos az Szja tv\\. 3\\. § 17\\. pontja szerint egyéni vállalkozó \\(átalányadót vagy vállalkozói SZJA-t választhat\\), de nem az Evectv\\. szerinti, ezért KATA-alany nem lehet\\. Társas formában az ügyvéd ügyvédi irodában, a közjegyző közjegyzői irodában, a végrehajtó végrehajtói irodában, a szabadalmi ügyvivő szabadalmi ügyvivői irodában működhet; ezek TAO- vagy KIVA-alanyok lehetnek \\(Katv\\. 16\\. § \\(1\\)\\), a kalkulátor a Kft\\.-vel azonos módon számol velük\\. Ezek a tevékenységek felsőfokú végzettséghez kötöttek, ezért a kalkulátor a járulékminimumot garantált bérminimumra állítja; EKHO-t sem választhatnak\\.|Az egyszerűsített közteherviselési hozzájárulás csak az Ekho tv\\.-ben felsorolt \\(például művészeti, újságírói\\) tevékenységeknél választható\\. Feltétele, hogy a magánszemélynek legyen legalább az éves minimálbért elérő, általános szabályok szerint adózó jövedelme; ilyenkor évi 60 millió Ft bevételre alkalmazható, kisebb általános jövedelemnél arányosan kevesebbre\\. Az oszlop a munkavállalói EKHO főszabályát modellezi: a kivét vagy bér a szokásos módon adózik, a fennmaradó rész után 15%, nyugdíjasnál 9,5% EKHO jár\\. A kifizetőt terhelő 13%-os EKHO 2023\\. augusztus 1\\. óta törvényi szinten is megszűnt, ezért ez az oszlop kedvező\\. Csak az áfamentes költség és a bérszámfejtés díja számít, iparűzési adó nincs\\. A kalkulátor az EKHO-t csak akkor jelöli legjobbnak, ha a „Haladó beállítások” alatt jelölöd, hogy a tevékenységed jogosít rá\\.|A bevételt áfa nélkül kell megadni; a felszámított áfa átfolyó tétel\\. Az áfa egyenlege viszont a kihozatal része: az áfakörös vállalkozás az áfás költségek áfáját visszaigényli, így ott csak a nettó rész költség, alanyi adómentesnél a bruttó\\. Az alanyi adómentesség értékhatára 22 millió Ft; e felett a kalkulátor egész éves áfakörös működéssel számol, év közbeni átlépésnél viszont csak az értékhatárt túllépő ügylettől kell áfát felszámítani\\. A könyvelési díj becslés, nem ajánlat, és áfamentesként szerepel; a KIVA-alanyé a kötelező belföldi bankszámla költségét is tartalmazza\\. A helyi iparűzési adó egyetlen településre számít, alapértelmezésben 2%-os kulccsal\\.|A költséghányad általában 45%, egyes mezőgazdasági és szolgáltatási tevékenységeknél 80%, kizárólag kiskereskedelemnél 90%\\. Az átalányadózás az éves minimálbér tízszereséig \\(2027-ben 41 640 000 Ft\\), kiskereskedelemben az ötvenszereséig választható\\. Költséget nem lehet elszámolni, de az összes költségszámlát meg kell őrizni\\. Az éves minimálbér fele adó- és járulékmentes, és az év elejétől halmozott jövedelemből fogy el\\. A TB-járulék \\(18,5%\\) és a szocho \\(13%\\) alapja negyedévente, halmozottan számít, főfoglalkozásúnál havonta legalább a minimálbér vagy a garantált bérminimum; ezért nem mindegy, mikor folyik be a bevétel\\. Ezt a havi bontásban lehet kipróbálni\\.|A Kft\\. vagy Bt\\. önálló jogi személy, így a tag-ügyvezető munkaviszonyt köthet a saját cégével: az ezt tiltó 3\\/2003\\. PJE határozatot a Kúria 2014-ben hatályon kívül helyezte\\. Munkaviszonyban nincs társas vállalkozói minimum járulékalap, a bér után azonban legalább a minimálbér 30%-a a járulékalap, és a bérre jár az adójóváírás \\(a minimálbérig a bér 6%-a, felette fokozatosan csökken\\)\\. Mellékállású ügyvezetőnek kedvezőbb lehet társas vállalkozóként maradnia\\. Nyugdíjas családtag bére a költségelszámolásos formáknál a Kúria gyakorlata szerint akkor is elismert költség, ha „felesleges”; csak 15% SZJA terheli \\(adójóváírással\\), a nettó bére a kihozatal része\\.|A vállalkozói SZJA és a társasági adó 9%, a KIVA 10%\\. Az osztalékot 15% SZJA és – a minimálbér 24-szereséig, amelybe a ténylegesen megszerzett kivét vagy bér is beleszámít, a minimum járulékalap viszont nem – 13% szocho terheli\\. A társasági modellek teljes eredménykivétet feltételeznek; az osztalék szocho-plafonját 2027-es adatokkal számolják, bár a cég az osztalékot jellemzően a következő évben veszi fel\\. Egyéni vállalkozó nem lehet KIVA-alany: a KIVA-alany kettős könyvvitelt vezető jogi személy, ezért a könyvelése drágább\\. KIVA-alanynál a HIPA alapja a KIVA-alap 1,2-szerese is lehet, ami jellemzően kedvezőbb; a kalkulátor a kisebbet veszi\\.|a családi kedvezmény, a családi járulékkedvezmény, az anyák, a 25 év alattiak és az első házasok kedvezménye, a személyi kedvezmény éves összege\\. Előbb az SZJA-t csökkenti, a maradék a TB-járulékot\\. Vállalkozónál a TB-járulékból csak a tényleges jövedelemre \\(kivét, személyes közreműködői díj, átalányban megállapított jövedelem – az adómentes részével együtt\\) jutó járulék csökkenthető, a minimum járulékalap miatti kiegészítésé nem \\(Tbj\\. 34\\. § \\(6\\)\\)\\. Az adójóváírást ne írd ide: a munkaviszonyos bérnél a kalkulátor magától számolja\\.|Főfoglalkozású vállalkozónál a TB-járulékot és a szochót havonta legalább a minimálbér \\(347 000 Ft\\), középfokú végzettséget igénylő fő tevékenységnél a garantált bérminimum \\(396 000 Ft\\) után kell megfizetni\\. Vállalkozásnál kizárólag a főtevékenység számít\\. A Kft\\. vagy Bt\\. tag-ügyvezetőjénél a vezetést kell tevékenységként vizsgálni, ehhez pedig nem kell középfokú végzettség, így ott elegendő a minimálbér szerinti járulékfizetés\\.|A kedvezmények összegét a kalkulátor nem számolja ki: a „Személyes helyzet és kedvezmények” blokkban megadott éves összeget érvényesíti formánként, legfeljebb a fizetendő adóig\\. Nincs modellezve a veszteségelhatárolás, valamint a vállalkozói SZJA és a társasági adó jövedelem- \\(nyereség-\\) minimuma, amely alacsony nyereségnél vagy veszteségnél adhat eltérő eredményt\\. A kedvezményekkel számoló részletes bérkalkulátor a|Mellékállásban \\(legalább heti 36 órás munkaviszony vagy nappali tagozatos tanulmányok mellett\\) nincs minimum járulékalap: csak a ténylegesen elért jövedelem után kell járulékot fizetni\\. Ez különösen az átalányadózónak előnyös, és az új KATA tételes adója is a felére csökken\\. A saját jogú nyugdíjas a vállalkozói jövedelme után nem fizet TB-járulékot és szochót; osztalék után viszont a felső határig szocho terheli\\.|Az eredmény tájékoztató jellegű becslés, nem minősül egyedi adótanácsadásnak; a döntés előtt egyeztess könyvelőddel\\. Jogszabályi állapot: 2027\\. január 1\\., a Magyar Közlöny 2026\\. évi 183\\. számában kihirdetett törvények és a 818\\/2026\\. \\(XII\\. 28\\.\\) Korm\\. rendelet alapján\\.|az osztalék, a vállalkozói osztalékalap és a KIVA-s kivét után csak addig kell szochót fizetni, amíg az év összes szochóköteles jövedelme el nem éri a minimálbér 24-szeresét \\(8 328 000 Ft\\)\\. Ha máshol is van munkabéred, az már elhasználja ennek a keretnek egy részét\\.|A kalkulátor a Magyar Közlöny 2026\\. évi 183\\. számában \\(2026\\. november 30\\.\\) kihirdetett törvényeken alapul, amelyeket az Országgyűlés 2026\\. november 24-én fogadott el\\. A kihirdetett szöveg a korábban elfogadott javaslathoz képest a számításban nem hozott változást\\.|Az átalányadó SZJA-előlegét, a TB-járulékot és a szochót a negyedévet követő hónap 12\\. napjáig kell megfizetni és bevallani\\. A megadott kedvezményeket a negyedéves adók arányában osztja el\\. A helyi iparűzési adó előlegei és a könyvelési díj nincsenek benne\\.|A bevételt munkáltatói bérköltségnek tekinti: abból a 13% szocho levonása után adódik a bruttó bér, amelyből 18,5% TB-járulék és 15% SZJA jön le, utóbbit az adójóváírás csökkenti\\. A munkavállaló áfamentes költségei \\(pl\\. munkába járás\\) itt is levonódnak\\.|Az átalányadó járulékait negyedévente, az év elejétől halmozva kell megállapítani, ezért számít, mikor jön be a bevétel\\. A kezdés hónapja a KATA tételes adóját és keretét, valamint a minimum járulékalapokat is befolyásolja\\.|A bevétel meghaladja az alanyi adómentesség 22 millió Ft-os értékhatárát, ezért a kalkulátor egész éves áfakörös működéssel számol\\. Év közbeni átlépésnél az áfát az értékhatárt túllépő ügylettől kell felszámítani\\.|Ellenőrizd a rokkantsági ellátás kereseti korlátját \\(Mmtv\\.\\): ha a keresőtevékenység jövedelme három egymást követő hónapban meghaladja a minimálbér 150%-át, az ellátás megszűnhet\\. A kalkulátor ezt nem vizsgálja\\.|a KATA mellett egyik sem érvényesíthető\\. A Kft\\.-osztalék SZJA-ját nem csökkenti\\. A kártyákon látszik, mennyi érvényesült, és mennyi maradt fel nem használva, mert az adónál több nem vehető igénybe\\.|A beszédet a böngésződ alakítja szöveggé \\(Chrome-ban a Google, Safariban az Apple szolgáltatása\\)\\. A kalkulátor csak a kapott szöveget értelmezi, a böngésződben; nem küldi tovább és nem tárolja\\.|A „Költségek nélkül” kapcsoló egyszerre nullázza a működési költségeket, a könyvelési és bérszámfejtési díjakat és a HIPA-ból levonható költséget\\. Visszakapcsolva a beírt értékek visszaállnak\\.|például a szakképzettséget nem igénylő munkakörben, a munkaerőpiacra lépők vagy a GYED\\/GYES után visszatérők után járó kedvezmény éves összege\\. KIVA-s Kft\\.-nél a KIVA-t csökkenti\\.|Adójóváírás: 2026\\. évi LXXVII\\. törvény, 2027\\. január 1-jétől\\. Munkaviszonyból származó bérre jár: a minimálbérig a bér 6%-a, felette a minimálbér feletti rész 6%-ával csökken\\.| Ft kedvezmény érvényesíthető: a családi járulékkedvezmény csak a tényleges jövedelemre jutó járulékot csökkenti, a minimum járulékalap miatti kiegészítését \\(|Havi 75 000 Ft, 18 millió Ft-os keret\\. Feltétel: 2026\\. december 31-én fennálló jelenlegi KATA \\(a választás határideje 2026\\. november 30\\. volt\\)\\.|Például: „Évi 15 millió bevétel, ebből 10 millió cégeknek, főállású vagyok, júliusban kezdek, havi 400 ezer kivét, költségek nélkül\\.”|Járulékalap negyedévente, az év elejétől halmozva: a halmozott adóköteles jövedelemből a korábban már figyelembe vett alap levonva,|Átalányadó: a 2027-re tervezett 50%-os költséghányad a 2026\\. évi LXXX\\. törvény 126\\. §-a szerint nem lép hatályba, így a 45% marad\\.|EKHO-keret: évi 60 000 000 Ft, arányosan kisebb, ha az általános szabályok szerint adózó jövedelem nem éri el az éves minimálbért:|A bevétel meghaladja az alanyi adómentesség 22 millió Ft-os értékhatárát, ezért a számítás egész éves áfakörös működéssel számol\\.|Társas vállalkozó Kft\\.-tagnál a megváltozott munkaképességű szocho-kedvezmény nem jár; munkaviszonyban \\(Haladó beállítások\\) igen\\.|Ebben a böngészőben nincs beépített beszédfelismerés \\(például Firefoxban\\)\\. Gépeld be a mondatot, a kalkulátor ugyanúgy értelmezi\\.|Koppints a mikrofonra, és sorold: bevétel, mennyi megy cégeknek, főállás vagy mellékállás, mikor kezdesz, mennyit veszel ki\\.|Egy kifizetőtől származik a bevétel legalább 50%-a: az alanyiság az év végén megszűnik, a következő évben nem tartható fenn\\.|Ebből még nem találtam beállítható adatot\\. Mondd például: „Évi 12 millió bevétel, ebből 8 millió cégeknek, főállású vagyok\\.”|Csak az Ekho tv\\. szerinti tevékenységeknél \\(pl\\. művészeti, újságírói\\) választható – a „Haladó beállítások” alatt jelölhető\\.|Kamarai hozzájárulás: a 2026\\. évi LXXXIII\\. törvény 2027\\. január 1-jétől megszünteti, ezért a kalkulátor nem számol vele\\.|Költség: csak az áfamentes költség és a bérszámfejtés; az áfás költséget és a HIPA-t ebben az oszlopban nem számolja\\.|pontja szerint egyéni vállalkozó, de nem az Evectv\\. szerinti, a KATA pedig csak annak jár \\(Kevta tv\\. 2\\. § 1\\. pont\\)\\.|A Facebook \\/ Instagram beépített böngészője gyakran nem engedi a letöltést\\. Ha nem jön le a PDF, a jobb felső|az EKHO csak az Ekho tv\\. 3\\. §-ában felsorolt \\(főleg művészeti, sajtó- és sport-\\) foglalkozásokra vonatkozik\\.|A minimum járulékalap miatt ezekben a negyedévekben a jövedelemnél magasabb alap után fizetsz járulékot:|Rokkantsági ellátottként a szochóból a Szocho tv\\. 13\\. § szerinti kedvezmény jár: havonta legfeljebb 2 × |A mikrofon használata nincs engedélyezve\\. Engedélyezd a böngésző címsorában, vagy gépeld be a mondatot\\.|Kész\\. Nézd át lent, mit értettem, majd nyomd meg a „Beállítom” gombot\\. Újabb koppintással folytathatod\\.|Bevétel a jelenlegi vagy 24 hónapon belüli volt munkáltatótól, ingatlan-bérbeadás vagy egyéb kizáró ok| adatot\\. Az eredmény lent frissült; ha valamit félreértettem, javítsd a szöveget, és nyomd meg újra\\.|Új KATA: 2026\\. évi LXXVI\\. törvény; a 2027\\. január 1-jétől alkalmazandó szabályok alapján számol\\.|KATA mellett a tételes adót havonta, a tárgyhónapot követő hónap 12\\. napjáig kell fizetni \\(havi |Rangsor nettó kihozatal szerint; a százalék az átlagos adóterhelés: összes közteher \\/ bevétel|A számítás teljes, 12 hónapos adóévet feltételez; havi bontás nélkül egyenletes bevétellel\\.|, mert a későbbi negyedévek jövedelme nem fedezi\\. Egyenletesebb bevétellel ez csökkenthető\\.|Ez a későbbi negyedévek jövedelmébe beszámít, így év végére nem keletkezik többletjárulék\\.|A PDF nem készült el ebben a böngészőben\\. Próbáld a Nyomtatás gombbal \\(„Mentés PDF-be”\\)\\.|a kifizetőtől származó bevételből a keretbe eső rész \\(a magánszemélytől származó |között található\\. A kalkulátor tájékoztató becslés, nem egyedi adótanácsadás\\.|A minimum járulékalap miatt ezekben a negyedévekben előre fizetsz járulékot:|Halmozott átalányjövedelem, adómentes keret és járulékalap negyedévenként|a minimálbérig a bér 6%-a, a minimálbér feletti rész 6%-ával csökkentve\\.|, mert az éves adóköteles jövedelem sem éri el a minimum járulékalapot\\.|– a kihirdetett törvények alapján \\(Magyar Közlöny 2026\\. évi 183\\. szám\\)|szocho-kedvezményt érvényesít \\(Szocho tv\\. 13\\. §\\): legfeljebb havi 2 × |Saját havi bontást adok meg \\(az éves bevétel a hónapok összege lesz\\)|KIVA-alanyként a KIVA-alap 1,2-szerese a kisebb, ezért azzal számol\\.|A beszédfelismeréshez internetkapcsolat kell\\. Gépeld be a mondatot\\.| hónapra készült; a havi átlagok a működés hónapjaira vonatkoznak\\.|A böngésző nem engedi a beszédfelismerést\\. Gépeld be a mondatot\\.|Beszélj most\\. Ha befejezted, egy kis szünet után magától leáll\\.|Cégtől, kifizetőtől származó bevétel mellett nem alkalmazható\\.|Nyugdíjas családtag bruttó bére \\(a nettója a családnál marad\\)|Nem hallottam semmit\\. Koppints újra a mikrofonra, és beszélj\\.|A cégtől származó bevétel nem lehet több az éves bevételnél\\.|A minimum alsó határ, nem pótlólagos teher: évente legalább |a kivét, de főfoglalkozásúnál legalább a minimum járulékalap|Más szochóköteles jövedelem az évben \\(pl\\. munkabér máshol\\)|Ezt értettem – a „Beállítom” gombbal kerül a kalkulátorba:|Beszélj most\\. Ha befejezted, koppints újra a mikrofonra\\.|a bér után; az EKHO-alap az ellátásokba eltérően számít|A beszédfelismerés nem indult el\\. Gépeld be a mondatot\\.|Rokkantsági ellátott \\(komplex minősítés ≤ 50%, pl\\. C2\\)|\\) az év végéig nem fogy el, ezért SZJA nem keletkezik\\.|Elhangzott szöveg – javíthatod, vagy be is gépelheted|Egyéni vállalkozó \\(Evectv\\. szerinti nyilvántartásban\\)|; a bevétel a megadott havi bontás szerint folyik be\\.|Melyik vállalkozási forma mellett marad több pénzed\\?|Saját jogú nyugdíjasként TB-járulék és szocho nincs\\.|negyedévben elfogy, onnantól SZJA-t is kell fizetni\\.|Heti 36 órás munkaviszony \\/ nappali tagozat mellett|kifizetőt terhelő EKHO 2023\\. augusztus 1\\. óta nincs|Képletek mutatása – miből jött ki az adott szám\\?|A számítás teljes, 12 hónapos adóévet feltételez|Ebből cégtől \\(nem mondtad, az eddigi 100% marad\\)|Legnagyobb kifizető aránya az összes bevételből|Erre sem SZJA, sem járulék, sem szocho nem jár\\.|Tájékoztató becslés, nem egyedi adótanácsadás\\.|A kivét és a költségek meghaladják a bevételt\\.| Ft × a működés hónapjai \\(minimum járulékalap\\)|Általános szabályok szerint adózó kivét \\/ bér:|tájékoztató becslés, nem egyedi adótanácsadás|Nem található mikrofon\\. Gépeld be a mondatot\\.|A megadott kizáró ok miatt nem alkalmazható\\.| Ft havi TB \\+ szocho\\)\\. Itt a számított alap |; havi bontás nélkül egyenletes bevétellel\\.|Csak főfoglalkozású kisadózó alkalmazhatja\\.|Kedvezmény KATA mellett nem érvényesíthető\\.|Ugyanekkora munkáltatói bérköltségből havi |a megadott kedvezményből érvényesített rész|, a minimumnál magasabb, ezért nincs pótlás|a nyereség teljes kifizetésénél az osztalék|Számítási feltételek és jogszabályi háttér|Fizetési naptár – átalányadó, negyedévente|Húzd a csúszkát, vagy írd be az összeget|Havi bruttó kivét \\/ tagi jövedelem \\/ bér|A táblázatban a kedvezőbb KATA szerepel:|Átlagos adóterhelés \\(közteher \\/ bevétel\\)|Áfamentes költség \\(pl\\. útnyilvántartás\\)|Nem főfoglalkozásúként nem biztosított\\.|Szolgáltató állatorvos \\(igazolvánnyal\\)|Egyenletes elosztás az éves bevételből|Halmozott járulékalap \\(negyedév végén\\)|Beszéd indítása: mondd el az adataidat|Adómentes keret \\+ minimum járulékalap|SZJA-alap \\(adóköteles jövedelem, bér\\)|a bér, de legalább a minimálbér 30%-a|Nem választható a megadott adatokkal|Nyereség – a 9%-os adó \\/ KIVA alapja|nélkül \\(költségek és díjak nullázva\\)|a bér és a más jövedelem után maradó|Kifizethető osztalék \\/ osztalékalap|A bevétel meghaladja az átalányadó |A tag munkaviszonyban; adójóváírás:|Átalányban megállapított jövedelem:|minimum nélkül \\(nem főfoglalkozású\\)|Szocho- \\/ KIVA-kedvezmény összesen|Alanyi adómentes \\(22 millió Ft-ig\\)|Magyar Közlöny 2026\\. évi 183\\. szám|Teljes eredménykivét osztalékként\\.| \\(a működés hónapjaival arányosan\\)|Személyes helyzet és kedvezmények|Könyvelési díj – vállalkozói SZJA|Általános – megadott levonásokkal|Részletes összehasonlító táblázat|visszavétele az összehasonlításba|piros szám az átlagos adóterhelés|megadott éves bevétel, áfa nélkül|egyéni vállalkozó saját maga után|ennek nettója a kihozatal része\\.|HIPA a KIVA-alap 1,2-szereséből\\.|Középfokú végzettséget igényel\\?|SZJA- és TB-kedvezmény összesen|90% – kizárólag kiskereskedelem|Igen – pl\\. művészeti, újságírói|Éves rangsor és összehasonlítás| Ft-tal magasabb a járulékalap\\.|Időbeli eloszlás és negyedévek|kivétele az összehasonlításból|Legnagyobb számított kihozatal|Kedvezmény: nem érvényesíthető|Halmozott adóköteles jövedelem|Munkaviszony – adójóváírással|EKHO-ra jogosító tevékenység\\?|Vállalkozói SZJA, TAO és KIVA|Kivétel az összehasonlításból|: átalányadó nem választható\\.|Más szochóköteles jövedelem:|SZJA – nyugdíjas alkalmazott|EKHO-ra jogosító tevékenység|Adóköteles átalányjövedelem:|A minimum járulékalap miatt |Nyugdíjas munkavállaló bére:| Ft bruttó bér; adójóváírás:|ebből levonva a tételes adót| Ft a minimum miatti többlet|munkavállaló után a kifizető|Megváltozott munkaképességű |Igen – garantált bérminimum|A Kft\\. tagjának jogviszonya|Személyesen közreműködő tag|Könyvelési díj – átalányadó|Egyszerűsített, ha jogosult|Hogyan olvasd az eredményt\\?|Más szochóköteles jövedelem| Ft előbb tölti a keretet\\) |A TB-járulékból legfeljebb |Megváltozott munkaképességű|Önálló bírósági végrehajtó|Szocho- \\/ KIVA-kedvezmény:|80% – jogosult tevékenység|Helyi iparűzési adó kulcsa|HIPA-ból levonható költség|Kft\\.-tag társas vállalkozó|Halmozott átalányjövedelem|Legnagyobb kifizető aránya| Ft alap × 13%\\. Év végéig |egyszerűsített, sávos alap|Ebből cégtől, kifizetőtől|Egyéni szabadalmi ügyvivő|Átalányadó költséghányada|Bérszámfejtési díj – EKHO|Éves bevétel \\(áfa nélkül\\)|Szocho- \\/ KIVA-kedvezmény|Részletes összehasonlítás|szabadalmi ügyvivői iroda|a fenti közterhek összege|de negyedévente legalább |Éves bevétel, áfa nélkül|Tevékenység, foglalkozás|A kedvezmény formánként:|Kihagyott adózási formák|Kft\\.-tag munkaviszonyban|Járulékalap \\(TB, szocho\\)|Érvényesített kedvezmény|Könyvelés, bérszámfejtés|Nyugdíjas családtag bére|az éves minimálbér fele,|vállalkozói osztalékalap|SZJA- és TB-kedvezmény:|Kezdés hónapja 2027-ben|Jogállás és járulékalap|Nettó kihozatal szerint|Áfa: felszámított \\(27%\\)|Havi bruttó kivét \\/ bér|Munkáltatói bérköltség:|SZJA- és TB-kedvezmény|Szolgáltató állatorvos| Ft járulékalap \\(havi |csak a 24 × minimálbér|Mondd el az adataidat|Könyvelési díj – KATA|Könyvelési díj – Kft\\.|Levezetés lépésenként|Megnyitás böngészőben|15%-os kiegészítő adó|kihirdetett törvények|áfás költség \\(bruttó\\)|a havi bontás összege|ként nem választható:| Ft többletalap marad|fix összeg \\(Kata tv\\.\\)|keret feletti bevétel|Adóköteles jövedelem:|munkaviszonynál nincs|Jogszabályi állapot:|Bevétel és kifizetők|Saját jogú nyugdíjas|Áfás költség, bruttó|\\(2026\\. november 30\\.\\)|Éves összehasonlítás|Részletes elszámolás|Eltérés a legjobbtól|éves nettó kihozatal|Átlagos adóterhelés:|Rokkantsági ellátott|Garantált bérminimum|Ellátási alap \\(havi\\)|csak magánszemélytől|az Szja tv\\. 3\\. § 17\\.| Ft-os éves keretet\\.| Ft-os kereten belül|EKHO-nál nem számolt|garantált bérminimum|Megadott kedvezmény:|Kft\\.-tag jogviszonya|saját jogú nyugdíjas|rokkantsági ellátott|teljes kifizetésénél|átlagos adóterhelés|Minimum járulékalap|jogszabályi állapot|Számítási levezetés|Átlagos adóterhelés|Az adómentes rész \\(| Ft-os értékhatárát|\\(a hónapok összege\\)|Megadott kedvezmény|Haladó beállítások|HIPA-alap módszere|Régi vagy új KATA\\?|letölthető anyagok|Képletek elrejtése| 1-jei kezdéssel, |Egyedi havi bontás|áfa nem vonható le|nem főfoglalkozású|bérszámfejtési díj|Új KATA kizáró ok|Január – egész év|Bevétel eloszlása|viszonyítási alap|fel nem használt:|\\(nem választható\\)| hónapra készült\\.|menüben válaszd a|Áfamentes költség|áfamentes költség|végrehajtói iroda|megadott éves díj|levonható költség|kifizetői bevétel|társas vállalkozó|Beszéd befejezése|2027\\. április 12\\.|2027\\. október 12\\.|Nem – minimálbér|Költségek és áfa|Költségek nélkül|Nincs modellezve|átlagos adóteher|Alanyi adómentes|Vállalkozói SZJA|Átalányjövedelem|alanyi adómentes|költségek nélkül|közjegyzői iroda|Év végére ebből |vállalkozói SZJA|2027\\. július 12\\.|2028\\. január 12\\.|2027\\. január 1\\.|Kifizetői arány|45% – általános|Egy nagy számla| figyelmeztetés|Adómentes keret|40%-os különadó|Osztalék szocho|Összes közteher|Nettó kihozatal|összehasonlítás|Megadott adatok|nem választható|\\) meghaladja a |megadott összeg|Kiegészítő adó:|Adómentes rész:|egy nagy számla|összes közteher|vagy gépeld be|Főfoglalkozású|Áfakörös – 27%|Ellátási alap:|Éves összesen:|Áfa: levonható|Áfa: fizetendő|Kezdés hónapja|Járulékminimum|Adózási formák|Az EKHO-alap \\(|főfoglalkozású|költ­séghányad|adómentes rész|bér utáni KIVA|nyugdíjas bére|együtt havonta| Ft-tal együtt|Egyéni ügyvéd|Év végi hajrá|PDF letöltése|Adózási forma|Nem szerepel:|Társasági adó|Osztalék SZJA|Ellátási alap|ügyvédi iroda|levonható áfa|költséghányad|bérszámfejtés|társasági adó|év végi hajrá|Beállítottam |más jövedelem|Tevékenység:|Nyári szezon|a legjobbtól|lehetőséget\\.|Kivét \\/ bér:|Mellékállású|Munkaviszony|Tételes KATA|Áfás költség|éves bevétel|ebből cégtől|Éves bevétel|a bevétel a |a bruttó bér|osztalékalap|Érvényesült:|munkaviszony|nyári szezon|mellékállású|Adójóváírás:|\\(a bér utáni|Hangbevitel|Mind vissza|viszonyítás|Kedvezmény:|érvényesült|A számítás |PDF készül…|KIVA – Kft\\.|kedvezmény:|Adóterhelés|Járulékalap|0%-os kulcs|tételes adó|Tételes adó|járulékalap|adójóváírás|kivét \\/ bér|Kivét \\/ bér|Bruttó bér:|Havi bontás|Hallgatlak…|után maradó|Szeptember|szeptember|Egyenletes|feltételes|Bemenetek:|Minimálbér|Átalányadó|TAO – Kft\\.|TB-járulék|Havi átlag|sávos alap|kedvezmény|Nettó bér:|minimálbér|egyenletes|átalányadó|AdóMátrix|Beállítom|Módosítás|Közjegyző|Augusztus|augusztus|Nyomtatás|Kihagyva:|Adóteher:|Nyugdíjas|Régi KATA|EKHO-alap|Költségek|áfamentes|levonható|könyvelés|költségek|adómentes|jövedelem|Nyereség:|bér utáni|Jogállás|November|December|november|december|Készült:|Áfakörös|Költség:|Negyedév|Határidő|Összesen|Átalány |áfakörös|Közteher|közteher|különadó|, ebből |nyereség|osztalék|főállású|kivehető|plafonig|Bezárás|Február|Március|Április|Október|február|március|április|október|Forrás:|legjobb|Kezdés:|Új KATA|Bevétel|kezdés:|havonta|Ft \\/ év|Havonta|\\) a\\(z\\) |költség|bevétel| Ft-ra:| hónap\\)|Január|Június|Július|január|június|július|Szocho|szocho|Keret:|bruttó|plafon|nélkül|összes|cégtől|együtt|csak a|Május|május|hónap| \\/ hó|Ft\\/év|Ft\\/hó| \\/ év|nincs|keret|kivét|hu-HU|Havi |évben|hótól|SZJA|igen|n\\.év|Igen|adás|Nem|\\/hó| hó|Áfa|van|bér|tól|től|nap|Ft",'g');const xlntTranslate=text=>text.replace(xlntPattern,value=>xlntDictionary[value] ?? value);
(function(){
 const V=window.XLNTMatrixVoice,parse=V.parse,describe=V.describe;
 function englishInput(text){
  const words={billion:'milliárd',million:'millió',thousand:'ezer',hundred:'száz',ninety:'kilencven',eighty:'nyolcvan',seventy:'hetven',sixty:'hatvan',fifty:'ötven',forty:'negyven',thirty:'harminc',twenty:'húsz',nineteen:'tizenkilenc',eighteen:'tizennyolc',seventeen:'tizenhét',sixteen:'tizenhat',fifteen:'tizenöt',fourteen:'tizennégy',thirteen:'tizenhárom',twelve:'tizenkettő',eleven:'tizenegy',ten:'tíz',nine:'kilenc',eight:'nyolc',seven:'hét',six:'hat',five:'öt',four:'négy',three:'három',two:'kettő',one:'egy',half:'fele',january:'január',february:'február',march:'március',april:'április',may:'május',june:'június',july:'július',august:'augusztus',september:'szeptember',october:'október',november:'november',december:'december'};
  let s=String(text||'').toLowerCase().replace(/(\d),(?=\d{3}(?:\D|$))/g,'$1').replace(/(\d)\.(?=\d)/g,'$1,');
  const phrases=[[/no costs|without costs|zero costs/g,'költségek nélkül'],[/vat[- ]exempt costs/g,'áfamentes költség'],[/vat[- ]bearing costs|gross costs|costs with vat/g,'áfás költség'],[/vat[- ]exempt/g,'alanyi adómentes'],[/vat[- ]registered/g,'áfakörös'],[/alongside (?:employment|work)|part[- ]time|36[- ]hour(?:s)?(?: weekly)?(?: employment)?|full[- ]time (?:study|student)/g,'mellékállású'],[/full[- ]time(?: self[- ]employed)?/g,'főállású'],[/disability benefit(?: recipient)?|disabled/g,'rokkantsági ellátott'],[/pensioner family member(?:'s)?(?: salary)?/g,'nyugdíjas családtag bére'],[/pensioner|retired/g,'nyugdíjas vagyok'],[/largest payer(?: share)?|single payer(?: share)?/g,'legnagyobb kifizető'],[/from businesses|business receipts|business revenue|to businesses|from companies|to companies/g,'cégeknek'],[/private individuals|private receipts/g,'magánszemély'],[/monthly (?:gross )?(?:drawings|salary)|drawings|salary|withdrawal/g,'havi kivét'],[/annual revenue|yearly revenue|revenue|turnover/g,'bevétel'],[/monthly revenue/g,'havi bevétel'],[/pit(?: and social security)? relief|family relief|tax relief/g,'szja kedvezmény'],[/social contribution relief|kiva relief/g,'szocho kedvezmény'],[/other income/g,'máshol jövedelem'],[/expense ratio/g,'költséghányad'],[/local business tax/g,'iparűzési adó'],[/guaranteed minimum wage/g,'garantált bérminimum'],[/minimum wage/g,'minimálbér'],[/summer season/g,'nyári szezon'],[/year[- ]end peak/g,'év végi hajrá'],[/one large invoice/g,'egy nagy számla'],[/evenly spread|even distribution/g,'egyenletes'],[/start(?:ing|s)?(?: in| from)?/g,'kezdek'],[/from (?:my )?(?:current|former) employer/g,'jelenlegi munkáltató'],[/property rent(?:al)?/g,'ingatlan bérbeadás'],[/lawyer/g,'egyéni ügyvéd'],[/notary/g,'közjegyző vagyok'],[/patent attorney/g,'szabadalmi ügyvivő'],[/judicial bailiff/g,'önálló bírósági végrehajtó'],[/veterinar(?:ian|y practitioner)/g,'állatorvos'],[/costs|expenses/g,'költség'],[/monthly|per month/g,'havi'],[/annually|per year|yearly/g,'évi'],[/percent/g,'százalék'],[/huf|forints?/g,'ft'],[/\band\b/g,'és']];
  for(const [pattern,replacement] of phrases)s=s.replace(pattern,replacement);
  return s.replace(/\b[a-z]+\b/g,word=>words[word]||word);
 }
 V.englishInput=englishInput;
 V.parse=text=>parse(englishInput(text));
 V.describe=(...args)=>describe(...args).map(pair=>pair.map(value=>xlntTranslate(String(value))));
})();

(function () {
    "use strict";
    if (typeof window === "undefined" || typeof document === "undefined")
        return;
    const V = window.XLNTMatrixVoice;
    const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;" }[c]));
    V.mount = function (root, app) {
        const box = root.querySelector(".fcam-voice");
        if (!box || box.__mounted)
            return;
        box.__mounted = true;
        const q = s => box.querySelector(s), openBtn = q("[data-vopen]"), panel = q("[data-vpanel]"), mic = q("[data-mic]"), status = q("[data-vstatus]"), title = q("[data-vtitle]"), text = q("[data-vtext]"), result = q("[data-vresult]"), apply = q("[data-vapply]"), close = q("[data-vclose]");
        const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
        const mobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent || "");
        const IDLE = status.textContent;
        const NO_SR = "This browser has no built-in speech recognition (e.g. Firefox). Type your sentence; the calculator will interpret it.";
        if (!SR)
            box.classList.add("fcam-nosr");
        let rec = null, listening = false, base = "", pending = null, timer = null;
        cleanup.push(() => { clearTimeout(timer); if (rec) {
            rec.onend = null;
            rec.onresult = null;
            rec.onerror = null;
            try {
                rec.abort();
            }
            catch (e) { }
        } });
        const setStatus = (t, cls) => { status.textContent = t; status.className = "fcam-vstatus" + (cls ? " " + cls : ""); };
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
            const ch = V.resolve(V.parse(t), app.state()), L = V.describe(ch, app.state());
            pending = L.length ? ch : null;
            apply.disabled = !pending;
            result.innerHTML = L.length ? `<p class="fcam-vhead">Recognised figures \u2013 select \u201CApply figures\u201D to enter them in the calculator:</p><dl>${L.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>`
                : "<p class=\"fcam-vnone\">No figures recognised yet. Try: \u201CAnnual revenue 12 million, 8 million from businesses, full-time.\u201D</p>";
        }
        function ui() {
            mic.setAttribute("aria-pressed", String(listening));
            mic.setAttribute("aria-label", listening ? "Stop speaking" : "Start speaking: tell us your figures");
            box.classList.toggle("fcam-listening", listening);
            title.textContent = listening ? "Listening\u2026" : "Tell us your figures";
        }
        function stop() { if (rec) {
            try {
                rec.stop();
            }
            catch (e) { }
        } }
        function open(on, focusText) { panel.hidden = !on; openBtn.setAttribute("aria-expanded", String(on)); if (on && focusText)
            text.focus(); if (!on)
            stop(); }
        function startRec() {
            rec = new SR();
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
                text.value = (base + fin + int).replace(/\s+/g, " ").trim();
                update();
            };
            rec.onerror = e => {
                const m = { "not-allowed": "Microphone permission is denied. Allow it in your browser's address bar or type the sentence.", "service-not-allowed": "Your browser does not allow speech recognition. Type the sentence.", "no-speech": "No speech detected. Tap the microphone again and speak.", "audio-capture": "No microphone found. Type the sentence.", "network": "Speech recognition requires an internet connection. Type the sentence." }[e.error];
                if (m)
                    setStatus(m, "fcam-vwarn");
            };
            rec.onend = () => { listening = false; ui(); if (!/fcam-vwarn/.test(status.className))
                setStatus(text.value.trim() ? "Done. Review the recognised figures below, then select \u201CApply figures\u201D. Tap again to continue." : IDLE); };
            try {
                rec.start();
                listening = true;
                ui();
                setStatus(mobile ? "Speak now. Recognition stops automatically after a short pause." : "Speak now. Tap the microphone again when finished.", "fcam-von");
            }
            catch (e) {
                setStatus("Speech recognition could not start. Type the sentence.", "fcam-vwarn");
            }
        }
        listen(mic, "click", () => {
            if (!SR) {
                open(true, true);
                setStatus(NO_SR, "fcam-vwarn");
                return;
            }
            if (panel.hidden)
                open(true, false);
            listening ? stop() : startRec();
        });
        listen(openBtn, "click", () => { const on = panel.hidden; open(on, on); if (on && !SR)
            setStatus(NO_SR, "fcam-vwarn"); });
        listen(close, "click", () => { open(false); mic.focus(); });
        listen(text, "input", () => { clearTimeout(timer); timer = setTimeout(update, 200); });
        listen(box, "keydown", e => { if (e.key === "Escape" && !panel.hidden) {
            open(false);
            mic.focus();
        } });
        listen(apply, "click", () => {
            if (!pending)
                return;
            stop();
            const n = V.describe(pending, app.state()).length;
            app.apply(pending);
            setStatus(`Applied ${n} figures. Results updated below; correct the transcript and apply again if needed.`, "fcam-vok");
            apply.disabled = true;
            pending = null;
            const r = root.querySelector(".fcam-results");
            if (r && r.scrollIntoView)
                r.scrollIntoView({ behavior: "smooth", block: "start" });
        });
    };
})();

(function () {
    "use strict";
    const num = n => Math.round(n).toLocaleString("en-GB");
    const fmt = n => num(n) + " HUF";
    const pct = n => n.toLocaleString("en-GB", { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + "%";
    const signed = n => (n > 0 ? "+" : n < 0 ? "\u2212" : "") + fmt(Math.abs(n));
    const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    const labels = { fixed: "Fixed KATA tax", special: "40% special tax", extra: "15% additional tax", pit: "PIT", tb: "Social security contribution", social: "Social contribution", ppit: "PIT \u2013 pensioner employee", ekho: "EKHO (15%)", profit: "Entrepreneurial PIT / TAO / KIVA", dp: "Dividend PIT", ds: "Dividend social contribution", disc: "Relief applied" };
    const profitLabel = { "Entrepreneurial PIT": "Entrepreneurial PIT (9%)", "TAO \u2013 Kft.": "Corporate income tax (9%)", "KIVA \u2013 Kft.": "KIVA (10%)" };
    const PATTERNS = {
        even: () => 1,
        season: k => [.6, .6, .8, 1, 1.2, 1.5, 1.6, 1.5, 1.2, .9, .6, .5][k],
        yearend: k => [.5, .5, .6, .7, .8, .8, .9, 1, 1.1, 1.3, 1.6, 2.2][k]
    };
    const PATTERN_NAMES = { even: "Evenly spread", season: "Summer season", yearend: "Year-end peak", big: "One large invoice", custom: "Custom monthly breakdown" };
    function start(root) {
        const fields = [...root.querySelectorAll("[data-f]")], out = root.querySelector(".fcam-results"), err = root.querySelector(".fcam-error");
        const q = s => root.querySelector(s), f = n => q(`[data-f=${n}]`);
        let selected = null;
        const SHOW_KEY = "fcam-shown-v1";
        let shown = null;
        try {
            const v = JSON.parse(localStorage.getItem(SHOW_KEY) || "null");
            if (Array.isArray(v) && v.length)
                shown = v;
        }
        catch (e) { }
        function saveShown() { try {
            shown ? localStorage.setItem(SHOW_KEY, JSON.stringify(shown)) : localStorage.removeItem(SHOW_KEY);
        }
        catch (e) { } }
        const setHTML = (el, h) => { if (el && el.__fc !== h) {
            el.innerHTML = h;
            el.__fc = h;
        } };
        const revenue = f("revenue"), b2b = f("b2bAmount"), slider = q("[data-b2bpct]"), sliderOut = q("[data-b2bout]"), startSel = f("start");
        const mInputs = [...root.querySelectorAll("[data-m]")], mToggle = q("[data-mtoggle]"), mSum = q("[data-msum]"), quartersBox = q(".fcam-quarters");
        const patternBtns = [...root.querySelectorAll("[data-pattern]")], noCostBtn = q("[data-nocost]"), yearHint = q("[data-yearhint]");
        const startM = () => Math.min(12, Math.max(1, Number(startSel && startSel.value) || 1)), act = () => 13 - startM();
        let pattern = "even";
        const monthly = () => !!(mToggle && mToggle.checked);
        function fill(weightOf) {
            const total = Number(revenue.value) || 0, s = startM() - 1, w = mInputs.map((_, k) => k < s ? 0 : weightOf(k)), sum = w.reduce((a, v) => a + v, 0) || 1;
            let left = total;
            const lastActive = 11;
            mInputs.forEach((m, k) => { if (k < s) {
                m.value = 0;
                return;
            } const v = k === lastActive ? left : Math.round(total * w[k] / sum); m.value = v; left -= v; });
        }
        function weightsFor(p) {
            if (p === "big") {
                const s = startM() - 1, mid = s + Math.floor((12 - s) / 2);
                return k => k === mid ? (12 - s) + 1 : 1;
            }
            return PATTERNS[p] || PATTERNS.even;
        }
        const spreadEvenly = () => fill(PATTERNS.even);
        function syncFromMonths() { revenue.value = mInputs.reduce((a, m) => a + (Number(m.value) || 0), 0); }
        function syncState() {
            const on = monthly(), s = startM() - 1;
            revenue.readOnly = on;
            mInputs.forEach((m, k) => { m.disabled = !on || k < s; if (k < s)
                m.value = 0; m.closest("label")?.classList.toggle("fcam-off", k < s); });
            if (!on)
                spreadEvenly();
            patternBtns.forEach(b => b.setAttribute("aria-pressed", String(b.dataset.pattern === pattern)));
            if (mSum)
                mSum.textContent = on ? `Annual total: ${fmt(Number(revenue.value) || 0)} \u00B7 ${PATTERN_NAMES[pattern]}` : `Annual revenue spread evenly${s ? `, ${MONTHS[s].toLowerCase()} onwards` : ""}`;
        }
        function sliderFromAmount() { const R = Number(revenue.value) || 0, B = Number(b2b.value) || 0, p = R ? Math.round(Math.min(100, B / R * 100)) : 0; if (slider) {
            slider.value = p;
            sliderOut.textContent = p + "%";
        } }
        function amountFromSlider() { const R = Number(revenue.value) || 0, p = Number(slider.value) || 0; b2b.value = p >= 100 ? R : Math.round(R * p / 100); sliderOut.textContent = p + "%"; }
        const costFields = [...root.querySelectorAll("[data-cost]")];
        let memo = null;
        const noCost = () => !!memo;
        function setNoCost(on) {
            if (on && !memo) {
                memo = {};
                costFields.forEach(c => { memo[c.dataset.f] = c.value; c.value = 0; c.readOnly = true; c.closest("label")?.classList.add("fcam-off"); });
            }
            else if (!on && memo) {
                costFields.forEach(c => { c.value = memo[c.dataset.f]; c.readOnly = false; c.closest("label")?.classList.remove("fcam-off"); });
                memo = null;
            }
            noCostBtn?.setAttribute("aria-checked", String(!!memo));
        }
        function numVal(el) {
            let v = el.value === "" ? 0 : Number(el.value);
            if (!Number.isFinite(v))
                v = 0;
            const mn = el.getAttribute("min"), mx = el.getAttribute("max");
            const lo = mn != null && mn !== "" ? Number(mn) : -Infinity, hi = mx != null && mx !== "" ? Number(mx) : Infinity;
            return Math.min(hi, Math.max(lo, v));
        }
        function read() {
            const i = {};
            for (const el of fields) {
                i[el.dataset.f] = el.type === "checkbox" ? el.checked : (el.tagName === "SELECT" && /status|hipamode|member|vat|ekhoOk|profession/.test(el.dataset.f)) ? el.value : numVal(el);
            }
            if (monthly()) {
                i.months = mInputs.map(numVal);
                i.revenue = i.months.reduce((a, v) => a + v, 0);
            }
            else if (pattern !== "even") {
                i.months = mInputs.map(numVal);
            }
            return i;
        }
        function lines(i) {
            return [
                { name: "Revenue", get: () => i.revenue, fx: () => i.months ? "sum of the monthly breakdown" : "entered annual revenue, excluding VAT" },
                { name: "VAT-exempt costs", get: x => x.costFree, fk: "costFree" },
                { name: "VAT-bearing costs", get: x => x.costVatNet, fk: "costVat" },
                { name: "Accounting / payroll", get: x => x.admin, fk: "admin" },
                ...[["inc", "Flat-rate income"], ["pitBase", "PIT base (taxable income / salary)"], ["jb", "Contribution base (social security / contribution)"], ["profit", "Profit \u2013 9% tax / KIVA base"], ["dividend", "Distributable dividend / dividend base"], ["ekhoBase", "EKHO base"]]
                    .map(([k, n]) => ({ name: n, cls: "fcam-baserow", fk: "b_" + k, get: x => x.bases && x.bases[k] != null ? x.bases[k] : null })),
                ...Object.keys(labels).map(k => ({ name: labels[k], key: k, fk: k, cls: k === "disc" ? "fcam-discrow" : "", get: x => k in x.t && !(k === "ppit" && !x.t[k]) ? x.t[k] : null })),
                { name: "HIPA", get: x => x.hipa, fk: "hipa" },
                { name: "Total taxes and contributions", get: x => x.tax, cls: "fcam-total", fk: "tax" },
                { name: "Average tax burden (taxes / revenue)", get: x => i.revenue ? x.tax / i.revenue * 100 : null, pct: true, cls: "fcam-ratio", fk: "ratio" },
                { name: "Net proceeds", get: x => x.net, cls: "fcam-netrow", fk: "net" },
                { name: "Monthly average", get: x => x.net / (x.act || 12), fk: "month" },
                { name: "Monthly benefit base", get: x => x.benefit != null ? x.benefit : null, cls: "fcam-benefitrow", fk: "benefit" },
                { name: "VAT: output (27%)", get: x => x.vat.on ? x.vat.output : null, cls: "fcam-vat", fk: "vatOut" },
                { name: "VAT: deductible", get: x => x.vat.on ? x.vat.input : null, cls: "fcam-vat", fk: "vatIn" },
                { name: "VAT: payable", get: x => x.vat.on ? x.vat.payable : null, cls: "fcam-vat", fk: "vatPay" }
            ];
        }
        const cellText = (l, v) => v === null ? "\u2014" : l.pct ? pct(v) : v < 0 ? "\u2212" + num(-v) : num(v);
        const fxOf = (l, x) => l.get(x) === null ? "" : l.fx ? l.fx(x) : l.fk && x.f && x.f[l.fk] ? x.f[l.fk] : "";
        const fxHTML = (l, x) => { const t = fxOf(l, x); return t ? `<small class="fcam-f">${t}</small>` : ""; };
        function table(i, cols) {
            const L = lines(i);
            return `<div class="fcam-scroll" tabindex="0" role="region" aria-label="Detailed comparison table"><table>
<thead><tr><th scope="col">HUF / year</th>${cols.map(x => `<th scope="col">${x.name}</th>`).join("")}</tr></thead>
<tbody>${L.filter(l => cols.some(x => l.get(x) !== null)).map(l => `<tr class="${l.cls || ""}"><th scope="row">${l.name}</th>${cols.map(x => `<td>${cellText(l, l.get(x))}${fxHTML(l, x)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
        }
        function list(i, cols, best) {
            if (!cols.some(x => x.name === selected))
                selected = best ? best.name : cols[0].name;
            const x = cols.find(c => c.name === selected);
            const L = lines(i).filter(l => l.get(x) !== null && !(l.key && l.get(x) === 0));
            return `<div class="fcam-tabs" role="tablist" aria-label="Tax regime">${cols.map(c => `<button type="button" role="tab" aria-selected="${c === x}" data-sel="${c.name}">${c.name}</button>`).join("")}</div>
<dl class="fcam-list">${L.map(l => { const v = l.get(x); const name = l.key === "profit" ? (profitLabel[x.name] || l.name) : l.name; return `<div class="${l.cls || ""}"><dt>${name}</dt><dd>${l.pct ? pct(v) : v < 0 ? "\u2212" + fmt(-v) : fmt(v)}${fxHTML(l, x)}</dd></div>`; }).join("")}</dl>`;
        }
        function echoes() {
            const val = n => Number(f(n)?.value) || 0, R = val("revenue"), A = act();
            root.querySelectorAll("[data-echo]").forEach(el => {
                const n = el.dataset.echo, v = val(n);
                setHTML(el, n === "revenue" ? `<b>${fmt(v)}</b> \u00B7 monthly ${fmt(v / A)}${A < 12 ? ` (${A} months)` : ""}`
                    : n === "b2bAmount" ? `<b>${fmt(v)}</b>${v === 0 ? " \u00B7 only from private individuals" : ""}`
                        : `<b>${fmt(v)}</b>`);
            });
        }
        function detectDark() {
            let el = root.parentElement, bg = null;
            while (el) {
                const c = getComputedStyle(el).backgroundColor;
                const m = c && c.match(/rgba?\(([^)]+)\)/);
                if (m) {
                    const p = m[1].split(",").map(Number);
                    if (p.length < 4 || p[3] > 0.5) {
                        bg = p;
                        break;
                    }
                }
                el = el.parentElement;
            }
            if (!bg) {
                const d = window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches;
                root.classList.toggle("fcam-dark", d);
                return;
            }
            const lum = (0.2126 * bg[0] + 0.7152 * bg[1] + 0.0722 * bg[2]) / 255;
            root.classList.toggle("fcam-dark", lum < 0.45);
        }
        detectDark();
        try {
            listen(matchMedia('(prefers-color-scheme: dark)'), "change", detectDark);
        }
        catch (e) { }
        try {
            trackObserver(detectDark).observe(document.documentElement, { attributes: true, attributeFilter: ["class", "style", "data-theme"] });
            trackObserver(detectDark).observe(document.body, { attributes: true, attributeFilter: ["class", "style", "data-theme"] });
        }
        catch (e) { }
        const opt = n => { const el = f(n); return el && el.tagName === "SELECT" ? el.options[el.selectedIndex].text : ""; };
        function chips(i, at) {
            const chip = (t, c) => `<span class="fcam-chip ${c}">${t}</span>`;
            const st = { main: "Full-time self-employed", disabled: "Disability benefit recipient", side: "Alongside employment", retired: "Pensioner" }[i.status] || "";
            const disc = (i.discPit || 0) + (i.discSocial || 0);
            const PRO = { lawyer: "Sole-practitioner lawyer", notary: "Notary", bailiff: "V\u00E9grehajt\u00F3", patent: "Szabadalmi \u00FCgyviv\u0151", vet: "\u00C1llatorvos" }[i.profession];
            setHTML(q("[data-chips=b2]"), (PRO ? chip(PRO, "fcam-c2 fcam-strong") : "") + chip(st, "fcam-c2") + chip(i.minimum === 396000 ? "Guaranteed minimum wage" : "Minimum wage", "fcam-c2") + (disc ? chip("Relief: " + fmt(disc), "fcam-c2 fcam-strong") : ""));
            const cost = i.costFree + i.costVat;
            setHTML(q("[data-chips=b3]"), (noCost() ? chip("No costs", "fcam-c3 fcam-strong") : chip("Cost: " + fmt(cost), "fcam-c3")) + chip(i.vat === "vat" ? "VAT registered" : "VAT exempt", "fcam-c3") + chip("Flat-rate " + i.ratio + "%", "fcam-c3"));
            const wn = at ? at.warnings.filter(w => w.level === "warn").length : 0;
            setHTML(q("[data-chips=b4]"), chip("Start: " + MONTHS[startM() - 1].toLowerCase(), "fcam-c4") + chip(monthly() ? PATTERN_NAMES[pattern] : "Evenly spread", "fcam-c4") + (wn ? chip(wn + " warning(s)", "fcam-cwarn") : ""));
            setHTML(q("[data-chips=b5]"), chip("Drawings / salary: " + fmt(i.salary) + "/month", "fcam-c5") + chip(i.member === "employee" ? "Kft. member in employment" : "Kft. entrepreneurial member", "fcam-c5") + chip("HIPA " + String(i.hipa).replace(".", ",") + "%", "fcam-c5"));
        }
        if (quartersBox && !quartersBox.querySelector(".fcam-qtable")) {
            quartersBox.innerHTML = "<div class=\"fcam-qwarn\"></div><div class=\"fcam-qtable\"></div><figure class=\"fcam-chart\"></figure><details class=\"fcam-cal\"><summary>Payment calendar \u2013 quarterly flat-rate tax</summary><div class=\"fcam-caltable\"></div></details>";
        }
        function chart(at, i) {
            const keep = 1 - i.ratio / 100, s = at.start - 1, W = 640, H = 230, L = 58, R = 12, T = 14, B = 30, w = W - L - R, h = H - T - B;
            let c = 0;
            const inc = [0], mins = [0];
            let m = 0;
            at.months.forEach((v, k) => { c += v * keep; inc.push(c); if (k >= s && (i.status === "main" || i.status === "disabled"))
                m += i.minimum; mins.push(m); });
            const base = [0];
            let cb = 0;
            at.quarters.forEach(qq => { cb += qq.base; base.push(cb); });
            const max = Math.max(inc[12], at.free, mins[12], cb, 1) * 1.08;
            const X = k => L + k * w / 12, Y = v => T + h - v / max * h;
            const path = a => a.map((v, k) => `${k ? "L" : "M"}${X(k).toFixed(1)},${Y(v).toFixed(1)}`).join("");
            const step = base.map((v, k) => k ? `L${X(k * 3).toFixed(1)},${Y(base[k - 1]).toFixed(1)}L${X(k * 3).toFixed(1)},${Y(v).toFixed(1)}` : `M${X(0)},${Y(0)}`).join("");
            const ticks = [0, .25, .5, .75, 1].map(t => t * max / 1.08);
            const mft = v => (v / 1e6).toLocaleString("en-GB", { maximumFractionDigits: 1 }) + " M";
            const grid = ticks.map(v => `<line class="fcam-ch-grid" x1="${L}" x2="${W - R}" y1="${Y(v)}" y2="${Y(v)}"/><text class="fcam-ch-ax" x="${L - 6}" y="${Y(v) + 4}" text-anchor="end">${mft(v)}</text>`).join("");
            const qs = [1, 2, 3].map(k => `<line class="fcam-ch-q" x1="${X(k * 3)}" x2="${X(k * 3)}" y1="${T}" y2="${T + h}"/>`).join("") + ["I.", "II.", "III.", "IV."].map((t, k) => `<text class="fcam-ch-ax" x="${X(k * 3 + 1.5)}" y="${H - 10}" text-anchor="middle">${t} quarter</text>`).join("");
            const minLine = (i.status === "main" || i.status === "disabled") ? `<path class="fcam-ch-min" d="${path(mins.map(v => v + at.free))}"/>` : "";
            return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Cumulative flat-rate income, exempt threshold and contribution base by quarter">${grid}${qs}
<line class="fcam-ch-free" x1="${L}" x2="${W - R}" y1="${Y(at.free)}" y2="${Y(at.free)}"/>${minLine}<path class="fcam-ch-base" d="${step}"/><path class="fcam-ch-inc" d="${path(inc)}"/></svg>
<figcaption><span class="fcam-lg fcam-lg-inc">Cumulative flat-rate income</span><span class="fcam-lg fcam-lg-free">Exempt threshold (${fmt(at.free)})</span>${(i.status === "main" || i.status === "disabled") ? "<span class=\"fcam-lg fcam-lg-min\">Exempt threshold + minimum contribution base</span>" : ""}<span class="fcam-lg fcam-lg-base">Cumulative contribution base (quarter end)</span></figcaption>`;
        }
        function quarterly(i, at) {
            if (!quartersBox || !at)
                return;
            const names = ["I.", "II.", "III.", "IV."], ret = i.status === "retired";
            setHTML(quartersBox.querySelector(".fcam-qwarn"), at.warnings.length ? `<ul>${at.warnings.map(w => `<li class="fcam-w-${w.level}">${w.text}</li>`).join("")}</ul>` : "");
            setHTML(quartersBox.querySelector(".fcam-qtable"), `<div class="fcam-scroll"><table><thead><tr><th scope="col">Quarter</th><th scope="col">Revenue</th><th scope="col">Cumulative taxable income</th><th scope="col">Minimum contribution base</th><th scope="col">Contribution base (social security / contribution)</th></tr></thead><tbody>${at.quarters.map((qq, k) => `<tr${qq.topUp > 0 ? " class=\"fcam-topup\"" : ""}><th scope="row">${names[k]}</th><td>${num(qq.rev)}</td><td>${num(qq.cumTaxable)}</td><td>${ret ? "\u2014" : num(qq.minBase)}</td><td>${ret ? "\u2014" : num(qq.base)}</td></tr>`).join("")}<tr class="fcam-total"><th scope="row">Total</th><td>${num(i.revenue)}</td><td>${num(at.quarters[3].cumTaxable)}</td><td>${ret ? "\u2014" : num(at.quarters.reduce((a, qq) => a + qq.minBase, 0))}</td><td>${ret ? "\u2014" : num(at.base)}</td></tr></tbody></table></div>`);
            setHTML(quartersBox.querySelector(".fcam-chart"), chart(at, i));
            const tot = k => at.quarters.reduce((a, qq) => a + qq[k], 0);
            const kata = at.rowKata;
            setHTML(quartersBox.querySelector(".fcam-caltable"), `<div class="fcam-scroll"><table><thead><tr><th scope="col">Quarter</th><th scope="col">Due date</th><th scope="col">PIT</th><th scope="col">Social security contribution</th><th scope="col">Social contribution</th><th scope="col">Total</th></tr></thead><tbody>${at.quarters.map((qq, k) => `<tr><th scope="row">${names[k]}</th><td>${qq.due}</td><td>${num(qq.pitPay)}</td><td>${num(qq.tbPay)}</td><td>${num(qq.socPay)}</td><td><b>${num(qq.pay)}</b></td></tr>`).join("")}<tr class="fcam-total"><th scope="row">Total</th><td></td><td>${num(tot("pitPay"))}</td><td>${num(tot("tbPay"))}</td><td>${num(tot("socPay"))}</td><td>${num(tot("pay"))}</td></tr></tbody></table></div>
<p class="fcam-explain">Flat-rate PIT advances, social security and social contribution must be declared and paid by the 12th day of the month following the quarter. Entered reliefs are allocated in proportion to quarterly taxes. Local business tax advances and accounting fees are not included.${kata ? ` Under KATA, fixed tax is payable monthly by the 12th day of the following month (monthly ${fmt(kata)}).` : ""}</p>`);
        }
        const inApp = /FBAN|FBAV|FB_IAB|FBIOS|Instagram|Messenger/i.test(navigator.userAgent || "");
        let last = null, deriveOpen = false;
        const F_KEY = "fcam-formulas-v1";
        let showF = false;
        try {
            showF = localStorage.getItem(F_KEY) === "1";
        }
        catch (e) { }
        root.classList.toggle("fcam-showf", showF);
        const derive = list => list.length ? `<details class="fcam-derive"${deriveOpen ? " open" : ""}><summary>Step-by-step calculation</summary><div class="fcam-derive-grid">${list.map(x => `<section><h4>${x.name}</h4><ol>${(x.steps || []).map(t => `<li>${t}</li>`).join("")}</ol></section>`).join("")}</div></details>` : "";
        function diffText(x, best) { if (!best || x === best)
            return ""; const d = x.net - best.net; return signed(d); }
        function discLine(x) {
            const d = x.disc;
            if (!d || !d.given)
                return "";
            if (!d.applicable)
                return "<div class=\"fcam-discline fcam-disc-no\">Relief: not applicable</div>";
            return `<div class="fcam-discline">Relief: <strong>${fmt(d.used)}</strong> applied${d.unused > 0 ? `<small> \u00B7 unused: ${fmt(d.unused)}</small>` : ""}</div>`;
        }
        function render() {
            echoes();
            const i = read();
            if (i.b2bAmount > i.revenue) {
                err.textContent = "Revenue from businesses cannot exceed annual revenue.";
                out.replaceChildren();
                out.__fc = null;
                last = null;
                return;
            }
            err.textContent = "";
            const all = XLNTMatrixEngine.calculate(i);
            if (!shown)
                shown = all.map(x => x.name);
            const S = XLNTMatrixEngine.summarize(all, shown), rows = S.visible, best = S.best;
            const at = all.find(x => x.kind === "atalany"), nk = all.find(x => x.name === "New KATA");
            if (at)
                at.rowKata = nk && nk.eligible ? nk.t.fixed / (nk.act || 12) : 0;
            chips(i, at);
            quarterly(i, at);
            const A = act(), sm = startM();
            if (yearHint)
                yearHint.textContent = A < 12 ? `The calculation ${MONTHS[sm - 1].toLowerCase()} starts on day 1, and covers ${A} months; monthly averages refer to active months.` : `The calculation assumes a full 12-month tax year${monthly() ? "; revenue follows the specified monthly breakdown." : "; revenue is evenly spread without a monthly breakdown."}`;
            const maxNet = Math.max(1, ...S.rank.map(r => r.row.net));
            const rank = S.rank.length ? `<div class="fcam-rank-head" aria-hidden="true"><span>Tax regime</span><span>Net proceeds \u00B7 <em>average tax burden</em></span><span>Difference from best</span></div><ol class="fcam-rank" aria-label="Ranked by net proceeds; percentages show average tax burden: total taxes / revenue">${S.rank.map(({ row: x, diff }) => `<li class="${x === best ? "fcam-rk-best" : ""} ${x.benchmark ? "fcam-rk-bench" : ""} ${x.noWin ? "fcam-rk-cond" : ""}"><span class="fcam-rk-name">${x.name}${x === best ? " <b class=\"fcam-badge\">best</b>" : ""}${x.benchmark ? " <small>benchmark</small>" : ""}${x.noWin ? " <small>conditional</small>" : ""}</span><span class="fcam-rk-bar"><i style="width:${Math.max(0, x.net / maxNet * 100).toFixed(1)}%"></i></span><span class="fcam-rk-net">${fmt(x.net)}${i.revenue ? ` \u00B7 <em>${pct(x.tax / i.revenue * 100)}</em>` : ""}</span><span class="fcam-rk-diff">${x === best ? "" : signed(diff)}</span></li>`).join("")}</ol>` : "";
            const off = all.filter(x => !shown.includes(x.name));
            const tray = off.length ? `<div class="fcam-tray" role="group" aria-label="Excluded tax regimes"><span>Excluded:</span>${off.map(x => `<button type="button" class="fcam-restore" data-show="${x.name}" aria-label="${x.name} restore to comparison"><b aria-hidden="true">+</b>${x.name}</button>`).join("")}${off.length > 1 ? "<button type=\"button\" class=\"fcam-reset\" data-reset>Restore all</button>" : ""}</div>` : "";
            const cards = rows.map(x => `<article class="fcam-card ${x === best ? "fcam-best" : ""} ${!x.eligible ? "fcam-disabled" : ""}"><button type="button" class="fcam-toggle" data-show="${x.name}" aria-pressed="true" title="Exclude from comparison" aria-label="${x.name} exclude from comparison"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="fcam-ic-on" d="M6 12.5l4 4 8-9"/><path class="fcam-ic-off" d="M7 7l10 10M17 7L7 17"/></svg></button><div class="fcam-card-title">${x.name}</div>${x.eligible ? `<div class="fcam-net">${fmt(x.net)}</div><small>annual net proceeds${x === best ? "" : x.eligible && best ? ` \u00B7 <span class="fcam-diff">${diffText(x, best)}</span> from the best` : ""}</small><div class="fcam-bar"><span style="width:${Math.max(0, Math.min(100, i.revenue ? x.net / i.revenue * 100 : 0))}%"></span></div><div class="fcam-meta">${fmt(x.net / (x.act || 12))} / month</div><div>Tax burden: <strong>${fmt(x.tax)}</strong></div>${i.revenue ? `<div class="fcam-taxline">Average tax burden: <span class="fcam-taxpct">${pct(x.tax / i.revenue * 100)}</span></div>` : ""}${discLine(x)}<div class="fcam-benefit">Benefit base: <strong>${x.benefit != null ? fmt(x.benefit) + " / month" : "none"}</strong>${x.benefit != null && x.benefitNote ? `<small> \u2013 ${x.benefitNote}</small>` : ""}</div>${x === best ? "<div class=\"fcam-winner\">Highest calculated net proceeds</div>" : ""}${x.warn ? `<div class="fcam-warn">${x.warn}</div>` : ""}` : "<div class=\"fcam-na\">Not available for these inputs</div>"}<p>${x.notes}</p></article>`).join("");
            const hidden = S.hidden, cols = S.cols, katasNote = S.keptKata ? `The table shows the more favourable KATA: ${S.keptKata.name}.` : "";
            const headNote = [hidden.length ? `Not shown: ${hidden.join(", ")} (not eligible).` : "", katasNote].filter(Boolean).join(" ");
            const vatNote = rows.length && rows[0].vat.forced ? "<p class=\"fcam-notice\">Revenue exceeds the HUF 22 million VAT exemption threshold, so the calculator assumes VAT registration for the full year. If the threshold is crossed mid-year, VAT applies from the transaction exceeding it.</p>" : "";
            const printSum = `<div class="fcam-printsum"><strong>Inputs:</strong> annual revenue ${fmt(i.revenue)}, of which from businesses ${fmt(i.b2bAmount)} \u00B7 ${opt("vat")} \u00B7 ${noCost() ? "no costs" : `VAT-exempt costs ${fmt(i.costFree)}, VAT-bearing costs (gross) ${fmt(i.costVat)}`} \u00B7 ${opt("status")} \u00B7 ${opt("minimum")} \u00B7 flat-rate tax ${opt("ratio")}${A < 12 ? ` \u00B7 start: ${MONTHS[sm - 1].toLowerCase()}` : ""}${i.discPit || i.discSocial ? ` \u00B7 relief: PIT/TB ${fmt(i.discPit)}, Social contribution/KIVA ${fmt(i.discSocial)}` : ""}. <span>Prepared: ${new Date().toLocaleDateString("en-GB")} \u2013 xlntbi.hu, XLNT Tax Matrix 2027. Indicative estimate, not individual tax advice.</span></div>`;
            last = { i, rows, best, cols, rank: S.rank, vatNote: rows.length ? rows[0].vat.forced : false, headNote };
            setHTML(out, `${printSum}<div class="fcam-heading"><h3>Annual comparison</h3><span>By net proceeds \u00B7 a <em class="fcam-red">the red figure is the average tax burden</em> (total taxes and contributions / revenue)${noCost() ? " \u00B7 no costs" : ""}</span></div><div class="fcam-actions"><button type="button" class="fcam-print fcam-pdf" data-pdf>Download PDF</button><button type="button" class="fcam-print" data-print>Print</button></div>${inApp ? "<p class=\"fcam-notice fcam-ip\">The Facebook / Instagram in-app browser often blocks downloads. If the PDF does not download, use the top-right <b>\u2022\u2022\u2022</b> menu and select <b>Open in browser</b> option.</p>" : ""}
${vatNote}${rank}<div class="fcam-cards">${cards}</div>${tray}
<div class="fcam-heading fcam-heading-detail"><h3>Detailed breakdown</h3>${headNote ? `<span>${headNote}</span>` : ""}</div><div class="fcam-actions"><button type="button" class="fcam-print fcam-ftoggle" data-ftoggle aria-pressed="${showF}">${showF ? "Hide formulas" : "Show formulas \u2013 how was each figure calculated?"}</button></div>
${cols.length ? `<div class="fcam-wide">${table(i, cols)}${derive(cols)}</div><div class="fcam-narrow">${list(i, cols, cols.includes(best) ? best : cols[0])}${derive(cols.filter(x => x.name === selected))}</div>` : ""}`);
        }
        listen(out, "click", e => { if (!e.target.closest("[data-ftoggle]"))
            return; showF = !showF; root.classList.toggle("fcam-showf", showF); try {
            localStorage.setItem(F_KEY, showF ? "1" : "0");
        }
        catch (x) { } render(); out.querySelector("[data-ftoggle]")?.focus(); });
        listen(out, "toggle", e => { if (e.target.classList && e.target.classList.contains("fcam-derive"))
            deriveOpen = e.target.open; }, true);
        listen(out, "click", e => {
            const b = e.target.closest("[data-sel]");
            if (b) {
                selected = b.dataset.sel;
                render();
                out.querySelector(`[data-sel="${CSS.escape(selected)}"]`)?.focus();
                return;
            }
            if (e.target.closest("[data-reset]")) {
                shown = null;
                saveShown();
                render();
                out.querySelector(".fcam-toggle")?.focus();
                return;
            }
            const c = e.target.closest("[data-show]");
            if (c) {
                const n = c.dataset.show;
                if (shown.includes(n)) {
                    if (shown.length > 1)
                        shown = shown.filter(x => x !== n);
                }
                else
                    shown = [...shown, n];
                saveShown();
                render();
                (out.querySelector(`[data-show="${CSS.escape(n)}"]`) || out.querySelector(".fcam-toggle"))?.focus();
            }
        });
        let lastRevenue = Number(revenue.value) || 0;
        function followRevenue() { const now = Number(revenue.value) || 0; if (b2b && Number(b2b.value) === lastRevenue)
            b2b.value = now;
        else if (slider && lastRevenue !== now && slider.dataset.touched)
            amountFromSlider(); lastRevenue = now; sliderFromAmount(); }
        const reflow = () => { if (monthly() && pattern !== "custom")
            fill(weightsFor(pattern)); };
        fields.forEach(el => {
            listen(el, "input", () => {
                if (el === revenue) {
                    followRevenue();
                    if (!monthly())
                        spreadEvenly();
                }
                if (el === b2b) {
                    if (slider)
                        delete slider.dataset.touched;
                    sliderFromAmount();
                }
                render();
            });
            listen(el, "change", () => {
                if (el === startSel) {
                    if (monthly()) {
                        if (pattern === "custom") {
                            mInputs.forEach((m, k) => { if (k < startM() - 1)
                                m.value = 0; });
                            syncFromMonths();
                            followRevenue();
                        }
                        else
                            reflow();
                    }
                    syncState();
                }
                render();
            });
            listen(el, "keyup", render);
            listen(el, "blur", render);
        });
        if (slider)
            listen(slider, "input", () => { slider.dataset.touched = "1"; amountFromSlider(); render(); });
        mInputs.forEach(m => listen(m, "input", () => { pattern = "custom"; syncFromMonths(); followRevenue(); syncState(); render(); }));
        if (mToggle)
            listen(mToggle, "change", () => { if (monthly()) {
                syncFromMonths();
                if (pattern === "even")
                    pattern = "custom";
            }
            else
                pattern = "even"; followRevenue(); syncState(); render(); });
        patternBtns.forEach(b => listen(b, "click", () => {
            pattern = b.dataset.pattern;
            if (pattern === "even") {
                if (mToggle)
                    mToggle.checked = false;
                spreadEvenly();
            }
            else {
                if (mToggle)
                    mToggle.checked = true;
                fill(weightsFor(pattern));
            }
            syncFromMonths();
            lastRevenue = Number(revenue.value) || 0;
            syncState();
            render();
        }));
        if (noCostBtn)
            listen(noCostBtn, "click", e => { e.preventDefault(); e.stopPropagation(); setNoCost(!noCost()); render(); });
        syncState();
        sliderFromAmount();
        render();
        listen(root, "change", e => { if (e.target && e.target.dataset && e.target.dataset.f === "profession" && e.target.value !== "ev") {
            const m = f("minimum");
            if (m)
                m.value = "396000";
        } }, true);
        function applyVoice(ch) {
            const set = (n, v) => { const el = f(n); if (!el)
                return; if (el.type === "checkbox")
                el.checked = !!v;
            else
                el.value = String(v); };
            if (ch.noCost != null)
                setNoCost(!!ch.noCost);
            if ((ch.costFree != null || ch.costVat != null) && noCost() && !ch.noCost)
                setNoCost(false);
            if (ch.start != null && startSel)
                startSel.value = String(ch.start);
            for (const k of ["status", "profession", "minimum", "vat", "ratio", "member", "ekhoOk"])
                if (ch[k] != null)
                    set(k, ch[k]);
            for (const k of ["largest", "salary", "other", "pensioner", "discPit", "discSocial", "hipa", "costFree", "costVat"])
                if (ch[k] != null)
                    set(k, ch[k]);
            if (ch.excluded != null)
                set("excluded", ch.excluded);
            if (ch.months) {
                if (mToggle)
                    mToggle.checked = true;
                ch.months.forEach((v, k) => { if (mInputs[k])
                    mInputs[k].value = v; });
                pattern = "custom";
                syncFromMonths();
            }
            else {
                if (ch.revenue != null) {
                    if (monthly() && !ch.pattern) {
                        if (mToggle)
                            mToggle.checked = false;
                        pattern = "even";
                    }
                    revenue.value = ch.revenue;
                }
                if (ch.pattern && ch.pattern !== "custom") {
                    pattern = ch.pattern;
                    if (mToggle)
                        mToggle.checked = pattern !== "even";
                    if (pattern !== "even") {
                        fill(weightsFor(pattern));
                        syncFromMonths();
                    }
                }
                else if (monthly() && pattern !== "custom")
                    fill(weightsFor(pattern));
            }
            if (ch.b2bAmount != null)
                b2b.value = Math.min(ch.b2bAmount, Number(revenue.value) || 0);
            if (slider)
                delete slider.dataset.touched;
            lastRevenue = Number(revenue.value) || 0;
            syncState();
            sliderFromAmount();
            render();
        }
        if (window.XLNTMatrixVoice && XLNTMatrixVoice.mount)
            XLNTMatrixVoice.mount(root, { apply: applyVoice, state: () => ({ revenue: Number(revenue.value) || 0, b2bAmount: Number(b2b.value) || 0, start: startM() }) });
        const refresh = () => { lastRevenue = Number(revenue.value) || 0; syncState(); sliderFromAmount(); render(); };
        listen(window, "pageshow", refresh);
        listen(window, "load", () => { refresh(); setTimeout(refresh, 300); });
        listen(document, "visibilitychange", () => { if (!document.hidden)
            refresh(); });
        listen(out, "click", e => { if (e.target.closest("[data-print]")) {
            render();
            window.print();
        } });
        function pdfDoc() {
            const { i, rows, best, cols, rank, vatNote, headNote } = last, o = n => opt(n), A = act();
            const inputs = [["Annual revenue (excluding VAT)", fmt(i.revenue)], ["Of which from businesses / payers", fmt(i.b2bAmount) + (i.revenue ? ` (${pct(i.b2bAmount / i.revenue * 100)})` : "")], ["VAT", vatNote ? "VAT registered \u2013 27% (22 milli\u00F3 HUF felett)" : o("vat")],
                ["Costs", noCost() ? "none (costs and fees set to zero)" : `VAT-exempt ${fmt(i.costFree)}, \u00E1f\u00E1s (gross) ${fmt(i.costVat)}`], ["Employment status", o("status")], ...(i.profession && i.profession !== "ev" ? [["Tev\u00E9kenys\u00E9g", o("profession")]] : []),
                ["Minimum contribution base", o("minimum")], ["Flat-rate expense ratio", o("ratio")], ["Monthly gross drawings / salary", fmt(i.salary)]];
            if (A < 12)
                inputs.push(["Starting month", `${MONTHS[startM() - 1]} (${A} months)`]);
            if (i.months)
                inputs.push(["Revenue distribution", PATTERN_NAMES[pattern]]);
            if (i.discPit)
                inputs.push(["PIT and social security relief", fmt(i.discPit) + " / year"]);
            if (i.discSocial)
                inputs.push(["Social contribution / KIVA relief", fmt(i.discSocial) + " / year"]);
            if (i.largest)
                inputs.push(["Largest payer share", pct(i.largest)]);
            if (i.pensioner)
                inputs.push(["Pensioner family member's salary", fmt(i.pensioner) + " / year"]);
            if (i.other)
                inputs.push(["Other income subject to social contribution", fmt(i.other) + " / year"]);
            if (i.ekhoOk === "yes")
                inputs.push(["Activity eligible for EKHO", "yes"]);
            if (i.excluded)
                inputs.push(["New KATA exclusion", "yes"]);
            const L = lines(i).filter(l => cols.some(x => l.get(x) !== null));
            const discText = x => { const d = x.disc; if (!d || !d.given)
                return ""; if (!d.applicable)
                return "Relief: not applicable"; return `Relief: ${fmt(d.used)} applied` + (d.unused > 0 ? `, unused: ${fmt(d.unused)}` : ""); };
            return { title: "XLNT Tax Matrix 2027 \u2013 comparison", logo: q(".fcam-header img")?.src, date: new Date().toLocaleString("en-GB"), inputs,
                vatNote: vatNote ? "Revenue exceeds the HUF 22 million VAT exemption threshold, so the calculation assumes VAT registration for the full year." : "",
                rank: rank.map(({ row: x, diff }) => ({ name: x.name, net: fmt(x.net), pct: i.revenue ? pct(x.tax / i.revenue * 100) : "", diff: x === best ? "best" : x.benchmark ? "benchmark" : signed(diff), best: x === best, muted: !!(x.benchmark || x.noWin) })),
                cards: rows.map(x => ({ name: x.name, eligible: x.eligible, why: x.eligible ? "" : (x.notes || ""), best: x === best, net: fmt(x.net), month: fmt(x.net / (x.act || 12)) + " / month", tax: fmt(x.tax),
                    pct: i.revenue ? pct(x.tax / i.revenue * 100) : "", benefit: x.benefit != null ? fmt(x.benefit) + " / month" : "none", benefitNote: x.benefit != null && x.benefitNote ? x.benefitNote : "",
                    diff: best && x !== best && x.eligible ? signed(x.net - best.net) + " from the best" : "", disc: discText(x),
                    warn: x.warn ? String(x.warn).replace(/<[^>]+>/g, "") : "", bar: Math.max(0, Math.min(100, i.revenue ? x.net / i.revenue * 100 : 0)) })),
                showF, table: { head: cols.map(x => x.name), rows: L.filter(l => showF || l.cls !== "fcam-baserow").map(l => ({ name: l.name, cls: l.cls || "", cells: cols.map(x => cellText(l, l.get(x))), fx: showF ? cols.map(x => fxOf(l, x)) : null })) },
                derive: cols.map(x => ({ name: x.name, steps: (x.steps || []).map(t => String(t)) })),
                headNote,
                footer: "XLNT Tax Matrix 2027 \u00B7 indicative estimate, not individual tax advice \u00B7 legislative snapshot: 1 January 2027 (published laws)",
                disclaimer: (A < 12 ? `The calculation ${MONTHS[startM() - 1].toLowerCase()} starts on day 1, and covers ${A} months. ` : "The calculation assumes a full 12-month tax year. ") + "The result is an indicative estimate, not individual tax advice; consult your accountant before deciding. Legislative snapshot: 1 January 2027, based on laws published in the Hungarian Official Gazette 2026, issue 183, and Government Decree 818/2026 (XII. 28.)." };
        }
        async function downloadPdf(btn) {
            render();
            if (!last || !window.XLNTMatrixPDF)
                return;
            const label = btn.textContent;
            btn.disabled = true;
            btn.textContent = "Preparing PDF\u2026";
            try {
                const blob = await XLNTMatrixPDF.build(pdfDoc());
                const d = new Date(), name = `XLNT_AdoMatrix2027_${Math.round(last.i.revenue / 1e6 * 10) / 10}M_${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}.pdf`;
                const url = URL.createObjectURL(blob), a = document.createElement("a");
                a.href = url;
                a.download = name;
                a.rel = "noopener";
                document.body.appendChild(a);
                a.click();
                setTimeout(() => { URL.revokeObjectURL(url); a.remove(); }, 60000);
            }
            catch (e) {
                err.textContent = "The PDF could not be generated in this browser. Try Print and choose \u201CSave as PDF\u201D.";
            }
            finally {
                const b = out.querySelector("[data-pdf]");
                if (b) {
                    b.disabled = false;
                    b.textContent = label;
                }
            }
        }
        listen(out, "click", e => { const b = e.target.closest("[data-pdf]"); if (b)
            downloadPdf(b); });
        let wasDark = false;
        listen(window, "beforeprint", () => { wasDark = root.classList.contains("fcam-dark"); root.classList.remove("fcam-dark"); render(); });
        listen(window, "afterprint", () => { if (wasDark)
            root.classList.add("fcam-dark"); });
    }
    host.querySelectorAll(".fcam").forEach(start);
})();

return ()=>cleanup.forEach(fn=>fn());
}
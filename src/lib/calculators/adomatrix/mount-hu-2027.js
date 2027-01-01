/** Generated bilingual calculator; regenerate with scripts/build-adomatrix.ts. */
export default function mount(host){const cleanup=[];const listen=(target,type,fn,options)=>{target.addEventListener(type,fn,options);cleanup.push(()=>target.removeEventListener(type,fn,options));};const trackObserver=(fn)=>{const observer=new MutationObserver(fn);cleanup.push(()=>observer.disconnect());return observer;};
(function (root) {
    'use strict';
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
    const HU = n => round(n).toLocaleString('hu-HU');
    function taxCredit(wage, months = 12) { const m = P.min * months; return pos(P.credit * Math.min(wage, m) - P.credit * pos(wage - m)); }
    function useDiscount(amount, first, second = 0) { const a = pos(amount || 0), u1 = Math.min(a, pos(first)), u2 = Math.min(a - u1, pos(second)); return [u1, u2]; }
    const DUE = ['2027. április 12.', '2027. július 12.', '2027. október 12.', '2028. január 12.'];
    const QN = ['I.', 'II.', 'III.', 'IV.'];
    function calculate(i) {
        const r = i.revenue, b = Math.min(r, i.b2bAmount != null ? i.b2bAmount : r * (i.b2b || 0) / 100), dis = i.status === 'disabled', main = i.status === 'main' || dis, kataMain = i.status === 'main', ret = i.status === 'retired';
        const mmk = (base, months) => dis ? round(Math.min(pos(base), 2 * P.min * months) * .13) : 0;
        const start = Math.min(12, Math.max(1, Math.round(i.start || 1))), act = 13 - start, frac = act / 12;
        const salary = i.salary * act;
        const dPit = pos(i.discPit || 0), dSoc = pos(i.discSocial || 0), hasDisc = dPit > 0 || dSoc > 0;
        const vatForced = i.vat !== 'vat' && r > P.vatLimit, vatOn = i.vat === 'vat' || vatForced;
        const inputVat = vatOn ? round(i.costVat * P.vat / (1 + P.vat)) : 0, outputVat = vatOn ? round(r * P.vat) : 0;
        const costVatNet = i.costVat - inputVat, c = i.costFree + costVatNet;
        const vat = { on: vatOn, forced: vatForced, output: outputVat, input: inputVat, payable: outputVat - inputVat };
        const fee = { kata: i.feeKata, atalany: i.feeAtalany, ev: i.feeEv, kft: i.feeKft };
        function hipa(retail = false) {
            const lim = (retail ? 120000000 : 25000000) * frac;
            return round((i.hipamode === 'simple' && r <= lim ? (r <= 12000000 * frac ? 2500000 : r <= 18000000 * frac ? 6000000 : 8500000) * frac : pos(r - i.hipaded)) * i.hipa / 100);
        }
        function hipaStep(h, retail = false) {
            const lim = (retail ? 120000000 : 25000000) * frac;
            if (!i.hipa)
                return 'HIPA: 0 Ft (0%-os kulcs).';
            if (i.hipamode === 'simple' && r <= lim) {
                const b = (r <= 12000000 * frac ? 2500000 : r <= 18000000 * frac ? 6000000 : 8500000) * frac;
                return `HIPA: egyszerűsített, sávos alap ${HU(b)} Ft × ${String(i.hipa).replace('.', ',')}% = ${HU(h)} Ft.`;
            }
            return `HIPA: (bevétel ${HU(r)} − levonható költség ${HU(i.hipaded)}) × ${String(i.hipa).replace('.', ',')}% = ${HU(h)} Ft.`;
        }
        const kHipa = String(i.hipa).replace('.', ',') + '%';
        function hipaF(h, retail = false) {
            const lim = (retail ? 120000000 : 25000000) * frac;
            if (!i.hipa)
                return '0%-os kulcs';
            if (i.hipamode === 'simple' && r <= lim) {
                const b = (r <= 12000000 * frac ? 2500000 : r <= 18000000 * frac ? 6000000 : 8500000) * frac;
                return `sávos alap ${HU(b)} × ${kHipa}`;
            }
            return `(${HU(r)} bevétel − ${HU(i.hipaded)} levonható) × ${kHipa}`;
        }
        function commonF(o) {
            const f = { costFree: 'megadott összeg',
                costVat: vatOn ? `${HU(i.costVat)} bruttó − ${HU(inputVat)} levonható áfa` : `${HU(i.costVat)} bruttó (áfa nem vonható le)`,
                admin: 'megadott éves díj', hipa: hipaF(o.hipa), tax: 'a fenti közterhek összege', ratio: `${HU(o.tax)} közteher / ${HU(r)} bevétel`,
                net: `${HU(r)} − ${HU(o.costFree)} − ${HU(o.costVatNet)} − ${HU(o.admin)} − ${HU(o.tax)}`, month: `${HU(o.net)} / ${act} hó`,
                vatOut: `${HU(r)} × 27%`, vatIn: `${HU(i.costVat)} × 27/127`, vatPay: `${HU(vat.output)} − ${HU(vat.input)}` };
            if (o.t.disc)
                f.disc = 'a megadott kedvezményből érvényesített rész';
            return Object.assign(f, o.f || {});
        }
        function pack(name, kind, t, admin, h, notes, eligible = true, extra = {}) {
            const tax = Object.values(t).reduce((a, v) => a + v, 0) + h;
            const o = Object.assign({ name, kind, t, admin, hipa: h, tax, net: r - c - admin - tax, notes, eligible, costFree: i.costFree, costVatNet, vat, act }, extra);
            o.f = commonF(o);
            if (o.steps)
                o.steps.push(`Nettó kihozatal: bevétel ${HU(r)} − költségek ${HU(c)} − könyvelés ${HU(admin)} − összes közteher ${HU(tax)} = ${HU(o.net)} Ft.`);
            return o;
        }
        const tbCapOf = (tb, base, actual) => Math.min(tb, round(Math.min(pos(base), pos(actual)) * .185));
        const capStep = (cap, tb, u1, given) => given > u1 && cap < tb ? [`A TB-járulékból legfeljebb ${HU(cap)} Ft kedvezmény érvényesíthető: a családi járulékkedvezmény csak a tényleges jövedelemre jutó járulékot csökkenti, a minimum járulékalap miatti kiegészítését (${HU(tb - cap)} Ft) nem (Tbj. 34. § (6)).`] : [];
        const discStep = (u1, u2, lab1, lab2) => (dPit || dSoc) ? [`Megadott kedvezmény: SZJA/TB ${HU(dPit)} Ft, szocho/KIVA ${HU(dSoc)} Ft. Érvényesült: ${lab1} ${HU(u1)} Ft${lab2 ? `, ${lab2} ${HU(u2)} Ft` : ''}.`] : [];
        const disc = (pitUsed, socUsed) => ({ applicable: true, given: dPit + dSoc, pit: pitUsed, social: socUsed, used: pitUsed + socUsed, unused: pos(dPit - pitUsed) + pos(dSoc - socUsed) });
        const noDisc = { applicable: false, given: dPit + dSoc, pit: 0, social: 0, used: 0, unused: dPit + dSoc };
        const newLimit = P.newLimit * frac, oldLimit = P.oldLimit * frac;
        const fixed = (kataMain ? 100000 : 50000) * act, special = round(pos(r - newLimit) * .4), extra = round(pos(Math.min(b, pos(newLimit - (r - b))) * .15 - fixed));
        const PROF = { lawyer: ['Egyéni ügyvéd', 'e)', 'ügyvédi iroda'], notary: ['Közjegyző', 'b)', 'közjegyzői iroda'], bailiff: ['Önálló bírósági végrehajtó', 'c)', 'végrehajtói iroda'], patent: ['Egyéni szabadalmi ügyvivő', 'd)', 'szabadalmi ügyvivői iroda'], vet: ['Szolgáltató állatorvos', 'f)', null] }[i.profession] || null;
        const profWhy = PROF ? `${PROF[0]}ként nem választható: az Szja tv. 3. § 17. ${PROF[1]} pontja szerint egyéni vállalkozó, de nem az Evectv. szerinti, a KATA pedig csak annak jár (Kevta tv. 2. § 1. pont).` : '';
        const oldOK = kataMain && b === 0 && !i.excluded && !PROF;
        const oldWhy = PROF ? profWhy : !kataMain ? 'Csak főfoglalkozású kisadózó alkalmazhatja.' : b > 0 ? 'Cégtől, kifizetőtől származó bevétel mellett nem alkalmazható.' : 'A megadott kizáró ok miatt nem alkalmazható.';
        const concentration = b > 0 && r > 0 && Math.min(i.largest || 0, b / r * 100) >= 50;
        const rows = [
            pack('Régi KATA', 'kata', { fixed: 75000 * act, special: round(pos(r - oldLimit) * .4) }, fee.kata, hipa(), oldOK ? 'Havi 75 000 Ft, 18 millió Ft-os keret. Feltétel: 2026. december 31-én fennálló jelenlegi KATA (a választás határideje 2026. november 30. volt).' : oldWhy, oldOK, { benefit: kataMain ? 161000 : null, disc: noDisc, f: { fixed: `${act} hó × 75 000`, special: r > oldLimit ? `(${HU(r)} − ${HU(oldLimit)} keret) × 40%` : `a bevétel a ${HU(oldLimit)} Ft-os kereten belül`, benefit: 'fix összeg (Kata tv.)' }, steps: [
                    `Tételes adó: ${act} hónap × 75 000 = ${HU(75000 * act)} Ft.`,
                    `Keret: 18 000 000 × ${act}/12 = ${HU(oldLimit)} Ft; a keret feletti bevétel ${HU(pos(r - oldLimit))} Ft × 40% = ${HU(round(pos(r - oldLimit) * .4))} Ft különadó.`,
                    hipaStep(hipa()), (dPit || dSoc) ? 'Kedvezmény KATA mellett nem érvényesíthető.' : ''
                ].filter(Boolean) }),
            pack('Új KATA', 'kata', { fixed, special, extra }, fee.kata, hipa(), PROF ? profWhy : (kataMain ? '' : 'Nem főfoglalkozásúként nem biztosított.'), !i.excluded && !PROF, Object.assign({ benefit: kataMain ? 317000 : null, disc: noDisc, f: { fixed: `${act} hó × ${HU(kataMain ? 100000 : 50000)}`, special: r > newLimit ? `(${HU(r)} − ${HU(newLimit)} keret) × 40%` : `a bevétel a ${HU(newLimit)} Ft-os kereten belül`, extra: `${HU(Math.min(b, pos(newLimit - (r - b))))} kifizetői bevétel × 15% − ${HU(fixed)} tételes adó`, benefit: 'fix összeg (Kata tv.)' }, steps: [
                    `Tételes adó: ${act} hónap × ${HU(kataMain ? 100000 : 50000)} = ${HU(fixed)} Ft (${kataMain ? 'főfoglalkozású' : 'nem főfoglalkozású'}).`,
                    `Keret: 22 000 000 × ${act}/12 = ${HU(newLimit)} Ft; a keret feletti bevétel ${HU(pos(r - newLimit))} Ft × 40% = ${HU(special)} Ft különadó.`,
                    `Kiegészítő adó: a kifizetőtől származó bevételből a keretbe eső rész (a magánszemélytől származó ${HU(r - b)} Ft előbb tölti a keretet) ${HU(Math.min(b, pos(newLimit - (r - b))))} Ft × 15% = ${HU(round(Math.min(b, pos(newLimit - (r - b))) * .15))} Ft, ebből levonva a tételes adót (${HU(fixed)} Ft) = ${HU(extra)} Ft.`,
                    hipaStep(hipa()), (dPit || dSoc) ? 'Kedvezmény KATA mellett nem érvényesíthető.' : ''
                ].filter(Boolean) }, concentration ? { noWin: true, warn: 'Egy kifizetőtől származik a bevétel legalább 50%-a: az alanyiság az év végén megszűnik, a következő évben nem tartható fenn.' } : {}))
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
                warnings.push({ level: 'info', text: `Az adómentes rész (${HU(free)} Ft) az év végéig nem fogy el, ezért SZJA nem keletkezik.` });
            else
                warnings.push({ level: 'info', text: `Az adómentes rész (${HU(free)} Ft) a(z) ${QN[qFree]} negyedévben elfogy, onnantól SZJA-t is kell fizetni.` });
            const tops = ret ? [] : quarters.map((q, k) => q.topUp > 0 ? `${QN[k]} (${HU(q.topUp)} Ft)` : null).filter(Boolean);
            if (tops.length) {
                if (extraBase > 0)
                    warnings.push({ level: 'warn', text: `A minimum járulékalap miatt ezekben a negyedévekben a jövedelemnél magasabb alap után fizetsz járulékot: ${tops.join(', ')}. Év végére ebből ${HU(extraBase)} Ft többletalap marad` + (taxable < quarters.reduce((a, q) => a + q.minBase, 0) ? ', mert az éves adóköteles jövedelem sem éri el a minimum járulékalapot.' : ', mert a későbbi negyedévek jövedelme nem fedezi. Egyenletesebb bevétellel ez csökkenthető.') });
                else
                    warnings.push({ level: 'info', text: `A minimum járulékalap miatt ezekben a negyedévekben előre fizetsz járulékot: ${tops.join(', ')}. Ez a későbbi negyedévek jövedelmébe beszámít, így év végére nem keletkezik többletjárulék.` });
            }
            if (dis) {
                warnings.push({ level: 'info', text: `Rokkantsági ellátottként a szochóból a Szocho tv. 13. § szerinti kedvezmény jár: havonta legfeljebb 2 × ${HU(P.min)} Ft alap × 13%. Év végéig ${HU(mmkA)} Ft.` });
                warnings.push({ level: 'warn', text: 'Ellenőrizd a rokkantsági ellátás kereseti korlátját (Mmtv.): ha a keresőtevékenység jövedelme három egymást követő hónapban meghaladja a minimálbér 150%-át, az ellátás megszűnhet. A kalkulátor ezt nem vizsgálja.' });
            }
            const limit = P.min * 12 * (i.ratio === 90 ? 50 : 10) * frac;
            if (r > limit)
                warnings.push({ level: 'warn', text: `A bevétel meghaladja az átalányadó ${HU(limit)} Ft-os értékhatárát${act < 12 ? ' (a működés hónapjaival arányosan)' : ''}: átalányadó nem választható.` });
            rows.push(pack('Átalányadó', 'atalany', t, fee.atalany, hipa(i.ratio === 90), `Adóköteles átalányjövedelem: ${HU(taxable)} Ft.` + (extraBase > 0 && !ret ? ` A minimum járulékalap miatt ${HU(extraBase)} Ft-tal magasabb a járulékalap.` : ''), r <= limit, { quarters, base, income, free, months, start, warnings, benefit: ret ? null : base / act, disc: disc(uPit + uTb, uSoc), bases: { inc: income, pitBase: taxable, jb: ret ? null : base }, f: { b_inc: `${HU(r)} × (100% − ${i.ratio}% költséghányad)`, b_pitBase: `${HU(income)} − ${HU(free)} adómentes rész`, b_jb: quarters.map((q, k) => `${QN[k]} ${HU(q.base)}${q.topUp > 0 ? ' (min.)' : ''}`).join(' + '), pit: `(${HU(income)} jövedelem − ${HU(free)} adómentes) × 15%`, tb: `${HU(base)} járulékalap × 18,5%`, social: `${HU(base)} járulékalap × 13%` + (mmkA ? ` − ${HU(mmkA)} kedvezmény (Szocho tv. 13. §)` : ''), hipa: hipaF(hipa(i.ratio === 90), i.ratio === 90), benefit: `${HU(base)} járulékalap / ${act} hó` }, steps: [
                    `Átalányban megállapított jövedelem: bevétel ${HU(r)} × (100% − ${i.ratio}% költséghányad) = ${HU(income)} Ft.`,
                    `Adómentes rész: az éves minimálbér fele, 6 × ${HU(P.min)} = ${HU(free)} Ft. Erre sem SZJA, sem járulék, sem szocho nem jár.`,
                    `Adóköteles jövedelem: ${HU(income)} − ${HU(free)} = ${HU(taxable)} Ft; SZJA 15% = ${HU(pit)} Ft.`,
                    ...(ret ? ['Saját jogú nyugdíjasként TB-járulék és szocho nincs.'] : [
                        `Járulékalap negyedévente, az év elejétől halmozva: a halmozott adóköteles jövedelemből a korábban már figyelembe vett alap levonva, ${main ? `de negyedévente legalább ${HU(i.minimum)} Ft × a működés hónapjai (minimum járulékalap)` : 'minimum nélkül (nem főfoglalkozású)'}: ` + quarters.map((q, k) => `${QN[k]} ${HU(q.base)}${q.topUp > 0 ? ' (minimum)' : ''}`).join(', ') + ` = ${HU(base)} Ft.`,
                        main ? `A minimum alsó határ, nem pótlólagos teher: évente legalább ${HU(i.minimum * act)} Ft járulékalap (havi ${HU(i.minimum)} Ft × 31,5% = ${HU(i.minimum * .315)} Ft havi TB + szocho). Itt a számított alap ${HU(base)} Ft${extraBase > 0 ? `, ebből ${HU(extraBase)} Ft a minimum miatti többlet` : base > i.minimum * act ? ', a minimumnál magasabb, ezért nincs pótlás' : ''}.` : '',
                        `TB-járulék: ${HU(base)} × 18,5% = ${HU(tb)} Ft; szocho: ${HU(base)} × 13% = ${HU(social)} Ft (együtt havonta ${HU((tb + social) / act)} Ft).`
                    ]).filter(Boolean),
                    hipaStep(hipa(i.ratio === 90), i.ratio === 90), ...discStep(uPit + uTb, uSoc, 'SZJA/TB', 'szocho'), ...capStep(tbCap, tb, uPit + uTb, dPit)
                ] }));
        }
        function business(kind) {
            const ev = kind === 'ev', kiva = kind === 'kiva', employee = !ev && i.member === 'employee';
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
            let h = hipa(), s = settle(h), hipaNote = '';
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
                    hipaNote = ' HIPA a KIVA-alap 1,2-szereséből.';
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
            const name = ev ? 'Vállalkozói SZJA' : kiva ? 'KIVA – Kft.' : 'TAO – Kft.';
            let note = s.profit < 0 ? 'A kivét és a költségek meghaladják a bevételt.' : 'Teljes eredménykivét osztalékként.';
            if (employee)
                note += ` A tag munkaviszonyban; adójóváírás: ${HU(credit)} Ft.`;
            if (pens)
                note += ` Nyugdíjas munkavállaló bére: ${HU(pens)} Ft, ennek nettója a kihozatal része.`;
            const steps = [
                `Kivét / bér: ${act} hónap × ${HU(i.salary)} = ${HU(salary)} Ft; SZJA 15% = ${HU(round(salary * .15))} Ft${credit ? ` − adójóváírás ${HU(credit)} Ft = ${HU(pit0)} Ft` : ''}.`,
                ret ? 'Saját jogú nyugdíjasként TB-járulék és szocho nincs.' : `Járulékalap: ${employee ? 'a bér, de legalább a minimálbér 30%-a' : main ? 'a kivét, de főfoglalkozásúnál legalább a minimum járulékalap' : 'a kivét'} = ${HU(sb)} Ft; TB 18,5% = ${HU(tb)} Ft; ${kiva ? 'KIVA 10%' : 'szocho 13%'} = ${HU(employer)} Ft.`,
                ...(pens ? [`Nyugdíjas munkavállaló bére: ${HU(pens)} Ft; SZJA 15% adójóváírással = ${HU(pensPit)} Ft.`] : []),
                `Nyereség: bevétel ${HU(r)} − költségek ${HU(c)} − könyvelés ${HU(admin)} − HIPA ${HU(h)} − bér ${HU(salary)} − ${kiva ? 'bér utáni KIVA' : 'szocho'} ${HU(employer - uSoc)}${pens ? ` − nyugdíjas bére ${HU(pens)}` : ''} = ${HU(s.profit)} Ft.`,
                kiva ? `KIVA: a nyereség teljes kifizetésénél az osztalék = nyereség / 1,1 = ${HU(s.dividend - uKiva)} Ft; KIVA = ${HU(s.corporate)} Ft (a bér utáni ${HU(employer)} Ft-tal együtt ${HU(s.corporate + employer)} Ft).`
                    : `${ev ? 'Vállalkozói SZJA' : 'Társasági adó'}: ${HU(pos(s.profit))} × 9% = ${HU(s.corporate)} Ft; kivehető ${ev ? 'vállalkozói osztalékalap' : 'osztalék'}: ${HU(s.dividend)} Ft.`,
                `Osztalék SZJA: ${HU(s.dividend)} × 15% = ${HU(dp)} Ft; osztalék szocho 13% csak a 24 × minimálbér (${HU(P.cap)} Ft) plafonig, a bér és a más jövedelem után maradó ${HU(capLeft)} Ft-ra: ${HU(ds)} Ft.`,
                hipaStep(hipa()) + (hipaNote ? ' KIVA-alanyként a KIVA-alap 1,2-szerese a kisebb, ezért azzal számol.' : ''),
                ...discStep(uPit + uTb, uSoc + uKiva, 'SZJA/TB', kiva ? 'KIVA' : 'szocho'), ...capStep(tbCap, tb, uPit + uTb, dPit)
            ];
            const bases = { pitBase: salary, jb: ret ? null : sb, profit: s.profit, dividend: s.dividend };
            const f = { b_pitBase: `${act} hó × ${HU(i.salary)} kivét / bér`,
                b_jb: employee ? `max(${HU(salary)} bér; ${HU(P.min * act * .3)} = minimálbér 30%-a)` : main ? `max(${HU(salary)} kivét; ${HU(i.minimum * act)} minimum)` : `${HU(salary)} kivét`,
                b_profit: `${HU(r)} − ${HU(c)} költség − ${HU(admin)} könyvelés − ${HU(h)} HIPA − ${HU(salary)} bér − ${HU(employer - uSoc)} ${kiva ? 'KIVA' : 'szocho'}${pens ? ` − ${HU(pens)} nyugdíjas bére` : ''}`,
                b_dividend: kiva ? `${HU(pos(s.profit))} nyereség / 1,1${uKiva ? ` + ${HU(uKiva)} KIVA-kedvezmény` : ''}` : `${HU(pos(s.profit))} nyereség − ${HU(s.corporate)} ${ev ? 'vállalkozói SZJA' : 'társasági adó'}`,
                pit: `${HU(salary)} kivét × 15%` + (credit ? ` − ${HU(credit)} adójóváírás` : ''), tb: `${HU(sb)} járulékalap × 18,5%`,
                profit: kiva ? `(${HU(pos(s.profit))} − ${HU(pos(s.profit))} / 1,1) + ${HU(employer)} bér utáni KIVA` : `${HU(pos(s.profit))} nyereség × 9%`,
                dp: `${HU(s.dividend)} ${ev ? 'osztalékalap' : 'osztalék'} × 15%`, ds: `min(${HU(s.dividend)}; ${HU(capLeft)} plafon) × 13%`,
                benefit: `${HU(sb)} járulékalap / ${act} hó`, hipa: hipaNote ? `(${HU(ret ? 0 : sb)} + ${HU(s.dividend - uKiva)}) × 1,2 × ${kHipa}` : hipaF(h) };
            if (!kiva)
                f.social = `${HU(sb)} járulékalap × 13%` + (mk ? ` − ${HU(mk)} kedvezmény (Szocho tv. 13. §)` : '');
            if (mk)
                steps.splice(2, 0, `Megváltozott munkaképességű ${ev ? 'egyéni vállalkozó saját maga után' : 'munkavállaló után a kifizető'} szocho-kedvezményt érvényesít (Szocho tv. 13. §): legfeljebb havi 2 × ${HU(P.min)} Ft × 13% = ${HU(mk)} Ft.`);
            if (!ev && PROF && PROF[2])
                steps.unshift(`${PROF[0]} társas formában ${PROF[2]}ban működhet (Kft.-ben nem); ${/^[aáeéiíoóöőuúüű]/.test(PROF[2]) ? 'az' : 'a'} ${PROF[2]} TAO- és KIVA-alany is lehet (Katv. 16. § (1)), a számítás a Kft.-vel azonos.`);
            if (dis && !ev && !employee && !kiva)
                steps.splice(2, 0, 'Társas vállalkozó Kft.-tagnál a megváltozott munkaképességű szocho-kedvezmény nem jár; munkaviszonyban (Haladó beállítások) igen.');
            if (pens)
                f.ppit = `${HU(pens)} × 15% − adójóváírás`;
            return pack(name, kind, t, admin, h, note + hipaNote, true, { credit, benefit: ret ? null : sb / act, disc: disc(uPit + uTb, uSoc + uKiva), steps, f, bases });
        }
        rows.push(business('ev'), business('tao'), business('kiva'));
        {
            const employee = i.member === 'employee';
            const sb = employee ? (ret ? salary : Math.max(salary, P.min * act * .3)) : main ? Math.max(salary, i.minimum * act) : salary;
            const credit = employee ? round(Math.min(salary * .15, taxCredit(salary, act))) : 0;
            const mkE = ret ? 0 : mmk(sb, act), social = ret ? 0 : round(sb * .13) - mkE, tb = ret ? 0 : round(sb * .185), pit = round(salary * .15) - credit;
            const tbCap = tbCapOf(tb, sb, salary);
            const [uPit, uTb] = useDiscount(dPit, pit, tbCap), [uSoc] = useDiscount(dSoc, social);
            const ekhoBase = pos(r - salary - (social - uSoc)), ekho = round(ekhoBase * (ret ? .095 : .15));
            const limit = 60000000 * Math.min(1, salary / (P.min * 12));
            const ok = i.ekhoOk === 'yes' || i.ekhoOk === true, overLimit = ekhoBase > limit;
            const t = { pit, tb, social, ekho };
            const used = uPit + uTb + uSoc;
            if (used > 0)
                t.disc = -used;
            const o = pack('EKHO', 'ekho', t, i.feeEkho, 0, PROF ? `${PROF[0]}ként nem választható: az EKHO csak az Ekho tv. 3. §-ában felsorolt (főleg művészeti, sajtó- és sport-) foglalkozásokra vonatkozik.` : `EKHO-alap: ${HU(ekhoBase)} Ft.`, !PROF, { benefit: ret ? null : sb / act, benefitNote: 'a bér után; az EKHO-alap az ellátásokba eltérően számít', disc: disc(uPit + uTb, uSoc), bases: { pitBase: salary, jb: ret ? null : sb, ekhoBase }, f: { b_pitBase: `${HU(salary)} kivét / bér`, b_jb: main && !employee ? `max(${HU(salary)}; ${HU(i.minimum * act)} minimum)` : `${HU(sb)}`, b_ekhoBase: `${HU(r)} − ${HU(salary)} kivét − ${HU(social - uSoc)} szocho`, pit: `${HU(salary)} kivét × 15%` + (credit ? ` − ${HU(credit)} adójóváírás` : ''), tb: `${HU(sb)} × 18,5%`, social: `${HU(sb)} × 13%` + (mkE ? ` − ${HU(mkE)} kedvezmény (Szocho tv. 13. §)` : ''), ekho: `(${HU(r)} − ${HU(salary)} − ${HU(social - uSoc)}) × ${ret ? '9,5%' : '15%'}`, benefit: `${HU(sb)} járulékalap / ${act} hó`, hipa: 'EKHO-nál nem számolt' }, steps: [
                    `Általános szabályok szerint adózó kivét / bér: ${HU(salary)} Ft; SZJA 15% = ${HU(pit)} Ft${credit ? ` (adójóváírással)` : ''}${ret ? '' : `; járulékalap ${HU(sb)} Ft: TB 18,5% = ${HU(tb)} Ft, szocho 13% = ${HU(social)} Ft`}.`,
                    `EKHO-alap: bevétel ${HU(r)} − kivét ${HU(salary)} − szocho ${HU(social - uSoc)} = ${HU(ekhoBase)} Ft; EKHO ${ret ? '9,5%' : '15%'} = ${HU(ekho)} Ft (kifizetőt terhelő EKHO 2023. augusztus 1. óta nincs).`,
                    `EKHO-keret: évi 60 000 000 Ft, arányosan kisebb, ha az általános szabályok szerint adózó jövedelem nem éri el az éves minimálbért: ${HU(limit)} Ft.`,
                    'Költség: csak az áfamentes költség és a bérszámfejtés; az áfás költséget és a HIPA-t ebben az oszlopban nem számolja.',
                    ...discStep(uPit + uTb, uSoc, 'SZJA/TB', 'szocho'), ...capStep(tbCap, tb, uPit + uTb, dPit)
                ] });
            o.costVatNet = 0;
            o.vat = { on: false, forced: vat.forced, output: 0, input: 0, payable: 0 };
            o.net = r - i.costFree - i.feeEkho - o.tax;
            o.f.costVat = 'EKHO-nál nem számolt';
            o.f.net = `${HU(r)} − ${HU(i.costFree)} − ${HU(i.feeEkho)} bérszámfejtés − ${HU(o.tax)}`;
            o.f.month = `${HU(o.net)} / ${act} hó`;
            o.f.admin = 'bérszámfejtési díj';
            o.steps[o.steps.length - 1] = `Nettó kihozatal: bevétel ${HU(r)} − áfamentes költség ${HU(i.costFree)} − bérszámfejtés ${HU(i.feeEkho)} − összes közteher ${HU(o.tax)} = ${HU(o.net)} Ft.`;
            if (overLimit) {
                o.eligible = false;
                o.notes = `Az EKHO-alap (${HU(ekhoBase)} Ft) meghaladja a ${HU(limit)} Ft-os éves keretet.`;
            }
            else if (!ok) {
                o.noWin = true;
                o.warn = 'Csak az Ekho tv. szerinti tevékenységeknél (pl. művészeti, újságírói) választható – a „Haladó beállítások” alatt jelölhető.';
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
            rows.push({ name: 'Munkaviszony', kind: 'employee', t, admin: 0, hipa: 0, tax, net: r - costs - tax, eligible: true, benchmark: true, benefit: ret ? null : gross / act, act,
                costFree: costs, costVatNet: 0, vat: { on: false, forced: vat.forced, output: 0, input: 0, payable: 0 }, disc: disc(uPit + uTb, round(uSoc)),
                bases: { pitBase: gross, jb: ret ? null : gross },
                f: { b_pitBase: `(${HU(r)} − ${HU(costs)}${uSoc + mkB ? ` + ${HU(uSoc + mkB)} kedvezmény` : ''}) / ${rate ? '1,13' : '1'} = bruttó bér`, b_jb: 'a bruttó bér', costFree: 'megadott összeg', costVat: 'munkaviszonynál nincs', admin: 'munkaviszonynál nincs', hipa: 'munkaviszonynál nincs',
                    pit: `${HU(gross)} bruttó × 15% − ${HU(credit)} adójóváírás`, tb: `${HU(gross)} bruttó × 18,5%`, social: `${HU(gross)} bruttó × 13%` + (mkB ? ` − ${HU(mkB)} kedvezmény (Szocho tv. 13. §)` : '') + (uSoc ? ` − kedvezmény` : ''),
                    tax: 'a fenti közterhek összege', ratio: `${HU(tax)} / ${HU(r)}`, net: `${HU(r)} − ${HU(costs)} − ${HU(tax)}`, month: `${HU(r - costs - tax)} / ${act} hó`,
                    benefit: `${HU(gross)} bruttó / ${act} hó`, disc: 'a megadott kedvezményből érvényesített rész' },
                notes: `Ugyanekkora munkáltatói bérköltségből havi ${HU(gross / act)} Ft bruttó bér; adójóváírás: ${HU(credit)} Ft.`, steps: [
                    `Munkáltatói bérköltség: bevétel ${HU(r)} − áfamentes költség ${HU(costs)} = ${HU(budget)} Ft.`,
                    `Bruttó bér: ${HU(budget)}${rate ? ` / 1,13${uSoc || mkB ? ` (szocho-kedvezménnyel: (${HU(budget)} + ${HU(uSoc + mkB)}) / 1,13)` : ''}` : ''} = ${HU(gross)} Ft (havonta ${HU(gross / act)} Ft); szocho 13% = ${HU(social)} Ft${mkB ? ` (a Szocho tv. 13. § szerinti ${HU(mkB)} Ft kedvezmény után)` : ''}.`,
                    ret ? 'Saját jogú nyugdíjasként TB-járulék és szocho nincs.' : `TB-járulék: ${HU(gross)} × 18,5% = ${HU(tb)} Ft.`,
                    `SZJA: ${HU(gross)} × 15% = ${HU(round(gross * .15))} Ft − adójóváírás ${HU(credit)} Ft = ${HU(pit)} Ft. Adójóváírás: a minimálbérig a bér 6%-a, a minimálbér feletti rész 6%-ával csökkentve.`,
                    ...discStep(uPit + uTb, round(uSoc), 'SZJA/TB', 'szocho'),
                    `Nettó bér: bevétel ${HU(r)} − áfamentes költség ${HU(costs)} − összes közteher ${HU(tax)} = ${HU(r - costs - tax)} Ft.`
                ] });
        }
        return rows;
    }
    function summarize(rows, shown) {
        const visible = shown ? rows.filter(x => shown.includes(x.name)) : rows;
        const valid = visible.filter(x => x.eligible);
        const forms = valid.filter(x => !x.benchmark && !x.noWin);
        const best = forms.length ? forms.reduce((a, b) => a.net >= b.net ? a : b) : null;
        const katas = valid.filter(x => x.kind === 'kata');
        let cols = valid, keptKata = null;
        if (katas.length > 1) {
            keptKata = katas.reduce((a, c) => a.net >= c.net ? a : c);
            cols = valid.filter(x => x.kind !== 'kata' || x === keptKata);
        }
        const rank = [...valid].sort((a, b) => (a.benchmark - b.benchmark) || (b.net - a.net)).map(x => ({ row: x, diff: best ? x.net - best.net : 0 }));
        return { visible, valid, best, cols, keptKata, rank, hidden: visible.filter(x => !x.eligible).map(x => x.name) };
    }
    const api = { calculate, summarize, taxCredit, P };
    root.XLNTMatrixEngine = api;
})(typeof window !== 'undefined' ? window : globalThis);

const XLNTMatrixEngine=window.XLNTMatrixEngine;
(function (root) {
    'use strict';
    const K = 2.5;
    const FONT = '-apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif';
    const C = { fc: '#216346', dark: '#164c35', text: '#164c35', muted: '#54637b', line: '#d4e5da', soft: '#f4f8f5', best: '#edf6f0', total: '#e0f0e5',
        zebra: '#f4f8f5', red: '#d93025', green: '#1d8a4b', greenSoft: '#e6f6ec', amber: '#6b4a0c', amberSoft: '#fff6e5', track: '#d4e5da', na: '#7d4250' };
    const M = 36;
    function page(w, h) {
        const cv = document.createElement('canvas');
        cv.width = Math.round(w * K);
        cv.height = Math.round(h * K);
        const x = cv.getContext('2d');
        x.scale(K, K);
        x.fillStyle = '#fff';
        x.fillRect(0, 0, w, h);
        x.textBaseline = 'alphabetic';
        return { cv, x, w, h };
    }
    const font = (x, size, weight) => { x.font = `${weight || 400} ${size}px ${FONT}`; };
    function text(x, s, px, py, o) { o = o || {}; font(x, o.size || 10, o.weight); x.fillStyle = o.color || C.text; x.textAlign = o.align || 'left'; x.fillText(s, px, py); x.textAlign = 'left'; }
    function wrap(x, s, maxW, size, weight) {
        font(x, size, weight);
        const out = [];
        for (const para of String(s).split('\n')) {
            let line = '';
            for (const w of para.split(/\s+/).filter(Boolean)) {
                const t = line ? line + ' ' + w : w;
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
            text(x, 'XLNT BI', M, 50, { size: 20, weight: 700, color: C.fc });
        text(x, 'XLNT AdóMátrix 2027', w - M, 46, { size: 20, weight: 700, color: C.fc, align: 'right' });
        text(x, sub, w - M, 61, { size: 9, color: C.muted, align: 'right' });
        text(x, 'Készült: ' + doc.date, w - M, 73, { size: 8, color: C.muted, align: 'right' });
        text(x, 'Jogszabályi állapot: 2027. január 1.', w - M, 84, { size: 8, color: C.muted, align: 'right' });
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
        text(x, `xlntbi.hu · ${n}/${total}`, w - M, h - 22, { size: 7, color: C.muted, align: 'right' });
    }
    function inputsBox(p, y, doc) {
        const { x, w } = p, NC = w > 700 ? 3 : 2, colW = (w - 2 * M - 12 * NC) / NC, rows = Math.ceil(doc.inputs.length / NC), h = 24 + rows * 14 + 6;
        rrect(x, M, y, w - 2 * M, h, 8, C.soft, C.line);
        text(x, 'Megadott adatok', M + 12, y + 16, { size: 9.5, weight: 700, color: C.fc });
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
                val = val.slice(0, -2).trimEnd() + '…', font(x, sz, 650);
            text(x, k, px, py, { size: 8.5, color: C.muted });
            text(x, val, px + colW - 12, py, { size: sz, weight: 650, align: 'right' });
        });
        return y + h + 12;
    }
    function cardHeight(x, c, cw) {
        let h = 20;
        if (!c.eligible)
            return h + wrap(x, 'Nem választható a megadott adatokkal', cw - 20, 8.5).length * 11 + (c.why ? wrap(x, c.why, cw - 20, 7.5).length * 10 + 4 : 0) + 14;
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
        rrect(x, px, py, cw, ch, 8, c.best ? C.best : '#fff', c.best ? C.fc : C.line);
        if (c.best) {
            x.fillStyle = C.fc;
            x.fillRect(px + 1, py + 8, 3, ch - 16);
        }
        let y = py + 16;
        text(x, c.name, px + 10, y, { size: 10.5, weight: 700, color: C.dark });
        if (!c.eligible) {
            wrap(x, 'Nem választható a megadott adatokkal', cw - 20, 8.5).forEach(l => { y += 13; text(x, l, px + 10, y, { size: 8.5, color: C.na }); });
            if (c.why) {
                y += 4;
                wrap(x, c.why, cw - 20, 7.5).forEach(l => { y += 10; text(x, l, px + 10, y, { size: 7.5, color: C.muted }); });
            }
            return;
        }
        y += 21;
        text(x, c.net, px + 10, y, { size: 15, weight: 750, color: C.fc });
        y += 11;
        text(x, 'éves nettó kihozatal', px + 10, y, { size: 7.5, color: C.muted });
        if (c.diff) {
            y += 10;
            text(x, c.diff, px + 10, y, { size: 7.5, weight: 650, color: C.text });
        }
        y += 6;
        rrect(x, px + 10, y, cw - 20, 4, 2, C.track);
        rrect(x, px + 10, y, Math.max(4, (cw - 20) * c.bar / 100), 4, 2, C.fc);
        y += 16;
        text(x, 'Havonta', px + 10, y, { size: 8.5, color: C.muted });
        text(x, c.month, px + cw - 10, y, { size: 8.5, weight: 650, align: 'right' });
        y += 12;
        text(x, 'Közteher', px + 10, y, { size: 8.5, color: C.muted });
        font(x, 8.5, 700);
        const pw = x.measureText(c.pct).width;
        text(x, c.pct, px + cw - 10, y, { size: 8.5, weight: 700, color: C.red, align: 'right' });
        text(x, c.tax + '  ·', px + cw - 14 - pw, y, { size: 8.5, weight: 650, align: 'right' });
        y += 12;
        text(x, 'Ellátási alap', px + 10, y, { size: 8.5, color: C.muted });
        text(x, c.benefit, px + cw - 10, y, { size: 8.5, weight: 650, align: 'right' });
        if (c.benefitNote)
            wrap(x, c.benefitNote, cw - 20, 7.5).forEach(l => { y += 9.5; text(x, l, px + cw - 10, y, { size: 7.5, color: C.muted, align: 'right' }); });
        if (c.disc) {
            y += 3;
            wrap(x, c.disc, cw - 20, 7.5).forEach(l => { y += 9.5; text(x, l, px + 10, y, { size: 7.5, weight: 600, color: C.green }); });
        }
        if (c.best) {
            y += 7;
            rrect(x, px + 10, y, cw - 20, 14, 7, C.greenSoft);
            text(x, 'Legnagyobb számított kihozatal', px + cw / 2, y + 10, { size: 7.5, weight: 700, color: C.green, align: 'center' });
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
            text(x, 'Ft / év', M + 8, y + hh / 2 + 3, { size: 8, weight: 700, color: '#fff' });
            heads.forEach((L, k) => L.forEach((l, j) => text(x, l, M + labelW + colW * (k + 1) - 6, y + 14 + j * 10 + (hh - 10 - L.length * 10) / 2, { size: 8, weight: 700, color: '#fff', align: 'right' })));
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
            const bg = r.cls === 'fcam-netrow' ? C.total : r.cls === 'fcam-total' ? C.soft : r.cls === 'fcam-baserow' ? '#f1ecfc' : k % 2 ? C.zebra : null;
            if (bg) {
                x.fillStyle = bg;
                x.fillRect(M, y, w - 2 * M, rh);
            }
            const strong = /netrow|total|ratio/.test(r.cls), col = r.cls === 'fcam-ratio' ? C.red : r.cls === 'fcam-discrow' ? C.green : r.cls === 'fcam-netrow' ? C.fc : r.cls === 'fcam-vat' ? C.muted : C.text;
            nameL.forEach((l, j) => text(x, l, M + 8, y + 11 + j * 10, { size: 8.3, weight: strong ? 700 : 400, color: r.cls === 'fcam-vat' ? C.muted : C.text }));
            r.cells.forEach((v, j) => {
                const cx = M + labelW + colW * (j + 1) - 6;
                text(x, v, cx, y + 11, { size: 8.3, weight: strong ? 700 : 400, color: v === '—' ? C.muted : col, align: 'right' });
                (fxL[j] || []).forEach((l, m) => text(x, l, cx, y + 11 + 9 + m * LH, { size: FS, color: C.muted, align: 'right' }));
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
        const put = d => { const b = typeof d === 'string' ? enc.encode(d) : d; parts.push(b); len += b.length; };
        const obj = (id, body, stream) => { offs[id] = len; put(`${id} 0 obj\n${body}\n`); if (stream) {
            put('stream\n');
            put(stream);
            put('\nendstream\n');
        } put('endobj\n'); };
        put('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');
        const n = pages.length, kids = pages.map((_, k) => `${3 + k * 3} 0 R`).join(' ');
        obj(1, '<< /Type /Catalog /Pages 2 0 R >>');
        obj(2, `<< /Type /Pages /Count ${n} /Kids [${kids}] >>`);
        pages.forEach((pg, k) => {
            const id = 3 + k * 3, w = pg.w.toFixed(2), h = pg.h.toFixed(2), cs = enc.encode(`q ${w} 0 0 ${h} 0 0 cm /Im0 Do Q`);
            obj(id, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${w} ${h}] /Resources << /XObject << /Im0 ${id + 2} 0 R >> >> /Contents ${id + 1} 0 R >>`);
            obj(id + 1, `<< /Length ${cs.length} >>`, cs);
            obj(id + 2, `<< /Type /XObject /Subtype /Image /Width ${pg.pw} /Height ${pg.ph} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${pg.jpg.length} >>`, pg.jpg);
        });
        const info = 3 + n * 3, hex = s => '<FEFF' + [...s].map(c => c.charCodeAt(0).toString(16).padStart(4, '0')).join('').toUpperCase() + '>';
        obj(info, `<< /Title ${hex(title)} /Author ${hex('XLNT BI')} /Creator ${hex('XLNT AdóMátrix 2027')} >>`);
        const xref = len;
        let t = `xref\n0 ${info + 1}\n0000000000 65535 f \n`;
        for (let k = 1; k <= info; k++)
            t += String(offs[k]).padStart(10, '0') + ' 00000 n \n';
        put(t + `trailer\n<< /Size ${info + 1} /Root 1 0 R /Info ${info} 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
        return new Blob(parts, { type: 'application/pdf' });
    }
    async function toJpeg(p) {
        const blob = await new Promise(r => p.cv.toBlob(r, 'image/jpeg', .9));
        return { w: p.w, h: p.h, pw: p.cv.width, ph: p.cv.height, jpg: new Uint8Array(await blob.arrayBuffer()) };
    }
    async function build(doc) {
        const logo = await loadLogo(doc.logo), pages = [], W = 841.89, H = 595.28;
        const newPage = sub => { const pg = page(W, H); pages.push(pg); return [pg, header(pg, doc, logo, sub)]; };
        let [p, y] = newPage('Vállalkozói adózási formák összehasonlítása');
        y = inputsBox(p, y, doc);
        if (doc.vatNote)
            y = paragraph(p, y + 2, doc.vatNote, { size: 8, color: C.amber });
        text(p.x, 'Éves összehasonlítás', M, y + 8, { size: 13, weight: 700, color: C.dark });
        text(p.x, 'nettó kihozatal · a piros szám az átlagos adóterhelés (összes közteher / bevétel)', p.w - M, y + 8, { size: 8, color: C.muted, align: 'right' });
        y += 20;
        const COLS = 4, GAP = 10, cw = (p.w - 2 * M - GAP * (COLS - 1)) / COLS;
        for (let k = 0; k < doc.cards.length; k += COLS) {
            const row = doc.cards.slice(k, k + COLS), ch = Math.max(...row.map(c => cardHeight(p.x, c, cw)));
            if (y + ch > p.h - 48)
                [p, y] = newPage('Éves összehasonlítás (folytatás)');
            row.forEach((c, j) => card(p, c, M + j * (cw + GAP), y, cw, ch));
            y += ch + 8;
        }
        if (doc.table && doc.table.head.length) {
            [p, y] = newPage('Részletes elszámolás');
            text(p.x, 'Részletes elszámolás' + (doc.showF ? ' – képletekkel' : ''), M, y, { size: 13, weight: 700, color: C.dark });
            y += 8;
            if (doc.headNote)
                y = paragraph(p, y + 8, doc.headNote);
            else
                y += 8;
            const ctx = { p, top: 0, newPage: () => { const [pg, yy] = newPage('Részletes elszámolás (folytatás)'); ctx.top = yy; return pg; } };
            y = detailTable(ctx, y, doc);
            p = ctx.p;
            if (y + 30 > p.h - 48)
                [p, y] = newPage('Részletes elszámolás');
            y = paragraph(p, y + 4, doc.disclaimer, { size: 7.5 });
        }
        if (doc.derive && doc.derive.length) {
            const sub = 'Levezetés lépésenként';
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
                [p, y] = newPage(sub + ' (folytatás)');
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
                    text(p.x, b2.n + '.', X(), y, { size: 7.4, weight: 700, color: C.muted });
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
})(typeof window !== 'undefined' ? window : this);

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
(function () {
    'use strict';
    if (typeof window === 'undefined' || typeof document === 'undefined')
        return;
    const V = window.XLNTMatrixVoice;
    const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    V.mount = function (root, app) {
        const box = root.querySelector('.fcam-voice');
        if (!box || box.__mounted)
            return;
        box.__mounted = true;
        const q = s => box.querySelector(s), openBtn = q('[data-vopen]'), panel = q('[data-vpanel]'), mic = q('[data-mic]'), status = q('[data-vstatus]'), title = q('[data-vtitle]'), text = q('[data-vtext]'), result = q('[data-vresult]'), apply = q('[data-vapply]'), close = q('[data-vclose]');
        const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
        const mobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent || '');
        const IDLE = status.textContent;
        const NO_SR = 'Ebben a böngészőben nincs beépített beszédfelismerés (például Firefoxban). Gépeld be a mondatot, a kalkulátor ugyanúgy értelmezi.';
        if (!SR)
            box.classList.add('fcam-nosr');
        let rec = null, listening = false, base = '', pending = null, timer = null;
        cleanup.push(() => { clearTimeout(timer); if (rec) {
            rec.onend = null;
            rec.onresult = null;
            rec.onerror = null;
            try {
                rec.abort();
            }
            catch (e) { }
        } });
        const setStatus = (t, cls) => { status.textContent = t; status.className = 'fcam-vstatus' + (cls ? ' ' + cls : ''); };
        const grow = () => { text.style.height = 'auto'; text.style.height = Math.min(240, text.scrollHeight + 2) + 'px'; };
        function update() {
            grow();
            const t = text.value.trim();
            if (!t) {
                result.innerHTML = '';
                apply.disabled = true;
                pending = null;
                return;
            }
            const ch = V.resolve(V.parse(t), app.state()), L = V.describe(ch, app.state());
            pending = L.length ? ch : null;
            apply.disabled = !pending;
            result.innerHTML = L.length ? `<p class="fcam-vhead">Ezt értettem – a „Beállítom” gombbal kerül a kalkulátorba:</p><dl>${L.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>`
                : '<p class="fcam-vnone">Ebből még nem találtam beállítható adatot. Mondd például: „Évi 12 millió bevétel, ebből 8 millió cégeknek, főállású vagyok.”</p>';
        }
        function ui() {
            mic.setAttribute('aria-pressed', String(listening));
            mic.setAttribute('aria-label', listening ? 'Beszéd befejezése' : 'Beszéd indítása: mondd el az adataidat');
            box.classList.toggle('fcam-listening', listening);
            title.textContent = listening ? 'Hallgatlak…' : 'Mondd el az adataidat';
        }
        function stop() { if (rec) {
            try {
                rec.stop();
            }
            catch (e) { }
        } }
        function open(on, focusText) { panel.hidden = !on; openBtn.setAttribute('aria-expanded', String(on)); if (on && focusText)
            text.focus(); if (!on)
            stop(); }
        function startRec() {
            rec = new SR();
            rec.lang = 'hu-HU';
            rec.interimResults = true;
            rec.continuous = !mobile;
            rec.maxAlternatives = 1;
            base = text.value.trim();
            if (base)
                base += ' ';
            rec.onresult = e => {
                let fin = '', int = '';
                for (let k = 0; k < e.results.length; k++) {
                    const r = e.results[k];
                    if (r.isFinal)
                        fin += r[0].transcript + ' ';
                    else
                        int += r[0].transcript;
                }
                text.value = (base + fin + int).replace(/\s+/g, ' ').trim();
                update();
            };
            rec.onerror = e => {
                const m = { 'not-allowed': 'A mikrofon használata nincs engedélyezve. Engedélyezd a böngésző címsorában, vagy gépeld be a mondatot.', 'service-not-allowed': 'A böngésző nem engedi a beszédfelismerést. Gépeld be a mondatot.', 'no-speech': 'Nem hallottam semmit. Koppints újra a mikrofonra, és beszélj.', 'audio-capture': 'Nem található mikrofon. Gépeld be a mondatot.', 'network': 'A beszédfelismeréshez internetkapcsolat kell. Gépeld be a mondatot.' }[e.error];
                if (m)
                    setStatus(m, 'fcam-vwarn');
            };
            rec.onend = () => { listening = false; ui(); if (!/fcam-vwarn/.test(status.className))
                setStatus(text.value.trim() ? 'Kész. Nézd át lent, mit értettem, majd nyomd meg a „Beállítom” gombot. Újabb koppintással folytathatod.' : IDLE); };
            try {
                rec.start();
                listening = true;
                ui();
                setStatus(mobile ? 'Beszélj most. Ha befejezted, egy kis szünet után magától leáll.' : 'Beszélj most. Ha befejezted, koppints újra a mikrofonra.', 'fcam-von');
            }
            catch (e) {
                setStatus('A beszédfelismerés nem indult el. Gépeld be a mondatot.', 'fcam-vwarn');
            }
        }
        listen(mic, 'click', () => {
            if (!SR) {
                open(true, true);
                setStatus(NO_SR, 'fcam-vwarn');
                return;
            }
            if (panel.hidden)
                open(true, false);
            listening ? stop() : startRec();
        });
        listen(openBtn, 'click', () => { const on = panel.hidden; open(on, on); if (on && !SR)
            setStatus(NO_SR, 'fcam-vwarn'); });
        listen(close, 'click', () => { open(false); mic.focus(); });
        listen(text, 'input', () => { clearTimeout(timer); timer = setTimeout(update, 200); });
        listen(box, 'keydown', e => { if (e.key === 'Escape' && !panel.hidden) {
            open(false);
            mic.focus();
        } });
        listen(apply, 'click', () => {
            if (!pending)
                return;
            stop();
            const n = V.describe(pending, app.state()).length;
            app.apply(pending);
            setStatus(`Beállítottam ${n} adatot. Az eredmény lent frissült; ha valamit félreértettem, javítsd a szöveget, és nyomd meg újra.`, 'fcam-vok');
            apply.disabled = true;
            pending = null;
            const r = root.querySelector('.fcam-results');
            if (r && r.scrollIntoView)
                r.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
    };
})();

(function () {
    'use strict';
    const num = n => Math.round(n).toLocaleString('hu-HU');
    const fmt = n => num(n) + ' Ft';
    const pct = n => n.toLocaleString('hu-HU', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + '%';
    const signed = n => (n > 0 ? '+' : n < 0 ? '−' : '') + fmt(Math.abs(n));
    const MONTHS = ['Január', 'Február', 'Március', 'Április', 'Május', 'Június', 'Július', 'Augusztus', 'Szeptember', 'Október', 'November', 'December'];
    const labels = { fixed: 'Tételes KATA', special: '40%-os különadó', extra: '15%-os kiegészítő adó', pit: 'SZJA', tb: 'TB-járulék', social: 'Szocho', ppit: 'SZJA – nyugdíjas alkalmazott', ekho: 'EKHO (15%)', profit: 'Vállalkozói SZJA / TAO / KIVA', dp: 'Osztalék SZJA', ds: 'Osztalék szocho', disc: 'Érvényesített kedvezmény' };
    const profitLabel = { 'Vállalkozói SZJA': 'Vállalkozói SZJA (9%)', 'TAO – Kft.': 'Társasági adó (9%)', 'KIVA – Kft.': 'KIVA (10%)' };
    const PATTERNS = {
        even: () => 1,
        season: k => [.6, .6, .8, 1, 1.2, 1.5, 1.6, 1.5, 1.2, .9, .6, .5][k],
        yearend: k => [.5, .5, .6, .7, .8, .8, .9, 1, 1.1, 1.3, 1.6, 2.2][k]
    };
    const PATTERN_NAMES = { even: 'Egyenletes', season: 'Nyári szezon', yearend: 'Év végi hajrá', big: 'Egy nagy számla', custom: 'Egyedi havi bontás' };
    function start(root) {
        const fields = [...root.querySelectorAll('[data-f]')], out = root.querySelector('.fcam-results'), err = root.querySelector('.fcam-error');
        const q = s => root.querySelector(s), f = n => q(`[data-f=${n}]`);
        let selected = null;
        const SHOW_KEY = 'fcam-shown-v1';
        let shown = null;
        try {
            const v = JSON.parse(localStorage.getItem(SHOW_KEY) || 'null');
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
        const revenue = f('revenue'), b2b = f('b2bAmount'), slider = q('[data-b2bpct]'), sliderOut = q('[data-b2bout]'), startSel = f('start');
        const mInputs = [...root.querySelectorAll('[data-m]')], mToggle = q('[data-mtoggle]'), mSum = q('[data-msum]'), quartersBox = q('.fcam-quarters');
        const patternBtns = [...root.querySelectorAll('[data-pattern]')], noCostBtn = q('[data-nocost]'), yearHint = q('[data-yearhint]');
        const startM = () => Math.min(12, Math.max(1, Number(startSel && startSel.value) || 1)), act = () => 13 - startM();
        let pattern = 'even';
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
            if (p === 'big') {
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
                m.value = 0; m.closest('label')?.classList.toggle('fcam-off', k < s); });
            if (!on)
                spreadEvenly();
            patternBtns.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.pattern === pattern)));
            if (mSum)
                mSum.textContent = on ? `Éves összesen: ${fmt(Number(revenue.value) || 0)} · ${PATTERN_NAMES[pattern]}` : `Egyenletes elosztás az éves bevételből${s ? `, ${MONTHS[s].toLowerCase()}tól` : ''}`;
        }
        function sliderFromAmount() { const R = Number(revenue.value) || 0, B = Number(b2b.value) || 0, p = R ? Math.round(Math.min(100, B / R * 100)) : 0; if (slider) {
            slider.value = p;
            sliderOut.textContent = p + '%';
        } }
        function amountFromSlider() { const R = Number(revenue.value) || 0, p = Number(slider.value) || 0; b2b.value = p >= 100 ? R : Math.round(R * p / 100); sliderOut.textContent = p + '%'; }
        const costFields = [...root.querySelectorAll('[data-cost]')];
        let memo = null;
        const noCost = () => !!memo;
        function setNoCost(on) {
            if (on && !memo) {
                memo = {};
                costFields.forEach(c => { memo[c.dataset.f] = c.value; c.value = 0; c.readOnly = true; c.closest('label')?.classList.add('fcam-off'); });
            }
            else if (!on && memo) {
                costFields.forEach(c => { c.value = memo[c.dataset.f]; c.readOnly = false; c.closest('label')?.classList.remove('fcam-off'); });
                memo = null;
            }
            noCostBtn?.setAttribute('aria-checked', String(!!memo));
        }
        function numVal(el) {
            let v = el.value === '' ? 0 : Number(el.value);
            if (!Number.isFinite(v))
                v = 0;
            const mn = el.getAttribute('min'), mx = el.getAttribute('max');
            const lo = mn != null && mn !== '' ? Number(mn) : -Infinity, hi = mx != null && mx !== '' ? Number(mx) : Infinity;
            return Math.min(hi, Math.max(lo, v));
        }
        function read() {
            const i = {};
            for (const el of fields) {
                i[el.dataset.f] = el.type === 'checkbox' ? el.checked : (el.tagName === 'SELECT' && /status|hipamode|member|vat|ekhoOk|profession/.test(el.dataset.f)) ? el.value : numVal(el);
            }
            if (monthly()) {
                i.months = mInputs.map(numVal);
                i.revenue = i.months.reduce((a, v) => a + v, 0);
            }
            else if (pattern !== 'even') {
                i.months = mInputs.map(numVal);
            }
            return i;
        }
        function lines(i) {
            return [
                { name: 'Bevétel', get: () => i.revenue, fx: () => i.months ? 'a havi bontás összege' : 'megadott éves bevétel, áfa nélkül' },
                { name: 'Áfamentes költség', get: x => x.costFree, fk: 'costFree' },
                { name: 'Áfás költség', get: x => x.costVatNet, fk: 'costVat' },
                { name: 'Könyvelés, bérszámfejtés', get: x => x.admin, fk: 'admin' },
                ...[['inc', 'Átalányjövedelem'], ['pitBase', 'SZJA-alap (adóköteles jövedelem, bér)'], ['jb', 'Járulékalap (TB, szocho)'], ['profit', 'Nyereség – a 9%-os adó / KIVA alapja'], ['dividend', 'Kifizethető osztalék / osztalékalap'], ['ekhoBase', 'EKHO-alap']]
                    .map(([k, n]) => ({ name: n, cls: 'fcam-baserow', fk: 'b_' + k, get: x => x.bases && x.bases[k] != null ? x.bases[k] : null })),
                ...Object.keys(labels).map(k => ({ name: labels[k], key: k, fk: k, cls: k === 'disc' ? 'fcam-discrow' : '', get: x => k in x.t && !(k === 'ppit' && !x.t[k]) ? x.t[k] : null })),
                { name: 'HIPA', get: x => x.hipa, fk: 'hipa' },
                { name: 'Összes közteher', get: x => x.tax, cls: 'fcam-total', fk: 'tax' },
                { name: 'Átlagos adóterhelés (közteher / bevétel)', get: x => i.revenue ? x.tax / i.revenue * 100 : null, pct: true, cls: 'fcam-ratio', fk: 'ratio' },
                { name: 'Nettó kihozatal', get: x => x.net, cls: 'fcam-netrow', fk: 'net' },
                { name: 'Havi átlag', get: x => x.net / (x.act || 12), fk: 'month' },
                { name: 'Ellátási alap (havi)', get: x => x.benefit != null ? x.benefit : null, cls: 'fcam-benefitrow', fk: 'benefit' },
                { name: 'Áfa: felszámított (27%)', get: x => x.vat.on ? x.vat.output : null, cls: 'fcam-vat', fk: 'vatOut' },
                { name: 'Áfa: levonható', get: x => x.vat.on ? x.vat.input : null, cls: 'fcam-vat', fk: 'vatIn' },
                { name: 'Áfa: fizetendő', get: x => x.vat.on ? x.vat.payable : null, cls: 'fcam-vat', fk: 'vatPay' }
            ];
        }
        const cellText = (l, v) => v === null ? '—' : l.pct ? pct(v) : v < 0 ? '−' + num(-v) : num(v);
        const fxOf = (l, x) => l.get(x) === null ? '' : l.fx ? l.fx(x) : l.fk && x.f && x.f[l.fk] ? x.f[l.fk] : '';
        const fxHTML = (l, x) => { const t = fxOf(l, x); return t ? `<small class="fcam-f">${t}</small>` : ''; };
        function table(i, cols) {
            const L = lines(i);
            return `<div class="fcam-scroll" tabindex="0" role="region" aria-label="Részletes összehasonlító táblázat"><table>
<thead><tr><th scope="col">Ft / év</th>${cols.map(x => `<th scope="col">${x.name}</th>`).join('')}</tr></thead>
<tbody>${L.filter(l => cols.some(x => l.get(x) !== null)).map(l => `<tr class="${l.cls || ''}"><th scope="row">${l.name}</th>${cols.map(x => `<td>${cellText(l, l.get(x))}${fxHTML(l, x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
        }
        function list(i, cols, best) {
            if (!cols.some(x => x.name === selected))
                selected = best ? best.name : cols[0].name;
            const x = cols.find(c => c.name === selected);
            const L = lines(i).filter(l => l.get(x) !== null && !(l.key && l.get(x) === 0));
            return `<div class="fcam-tabs" role="tablist" aria-label="Adózási forma">${cols.map(c => `<button type="button" role="tab" aria-selected="${c === x}" data-sel="${c.name}">${c.name}</button>`).join('')}</div>
<dl class="fcam-list">${L.map(l => { const v = l.get(x); const name = l.key === 'profit' ? (profitLabel[x.name] || l.name) : l.name; return `<div class="${l.cls || ''}"><dt>${name}</dt><dd>${l.pct ? pct(v) : v < 0 ? '−' + fmt(-v) : fmt(v)}${fxHTML(l, x)}</dd></div>`; }).join('')}</dl>`;
        }
        function echoes() {
            const val = n => Number(f(n)?.value) || 0, R = val('revenue'), A = act();
            root.querySelectorAll('[data-echo]').forEach(el => {
                const n = el.dataset.echo, v = val(n);
                setHTML(el, n === 'revenue' ? `<b>${fmt(v)}</b> · havonta ${fmt(v / A)}${A < 12 ? ` (${A} hónap)` : ''}`
                    : n === 'b2bAmount' ? `<b>${fmt(v)}</b>${v === 0 ? ' · csak magánszemélytől' : ''}`
                        : `<b>${fmt(v)}</b>`);
            });
        }
        function detectDark() {
            let el = root.parentElement, bg = null;
            while (el) {
                const c = getComputedStyle(el).backgroundColor;
                const m = c && c.match(/rgba?\(([^)]+)\)/);
                if (m) {
                    const p = m[1].split(',').map(Number);
                    if (p.length < 4 || p[3] > 0.5) {
                        bg = p;
                        break;
                    }
                }
                el = el.parentElement;
            }
            if (!bg) {
                const d = window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches;
                root.classList.toggle('fcam-dark', d);
                return;
            }
            const lum = (0.2126 * bg[0] + 0.7152 * bg[1] + 0.0722 * bg[2]) / 255;
            root.classList.toggle('fcam-dark', lum < 0.45);
        }
        detectDark();
        try {
            listen(matchMedia('(prefers-color-scheme: dark)'), 'change', detectDark);
        }
        catch (e) { }
        try {
            trackObserver(detectDark).observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'style', 'data-theme'] });
            trackObserver(detectDark).observe(document.body, { attributes: true, attributeFilter: ['class', 'style', 'data-theme'] });
        }
        catch (e) { }
        const opt = n => { const el = f(n); return el && el.tagName === 'SELECT' ? el.options[el.selectedIndex].text : ''; };
        function chips(i, at) {
            const chip = (t, c) => `<span class="fcam-chip ${c}">${t}</span>`;
            const st = { main: 'Főfoglalkozású', disabled: 'Rokkantsági ellátott', side: 'Mellékállású', retired: 'Nyugdíjas' }[i.status] || '';
            const disc = (i.discPit || 0) + (i.discSocial || 0);
            const PRO = { lawyer: 'Egyéni ügyvéd', notary: 'Közjegyző', bailiff: 'Végrehajtó', patent: 'Szabadalmi ügyvivő', vet: 'Állatorvos' }[i.profession];
            setHTML(q('[data-chips=b2]'), (PRO ? chip(PRO, 'fcam-c2 fcam-strong') : '') + chip(st, 'fcam-c2') + chip(i.minimum === 396000 ? 'Garantált bérminimum' : 'Minimálbér', 'fcam-c2') + (disc ? chip('Kedvezmény: ' + fmt(disc), 'fcam-c2 fcam-strong') : ''));
            const cost = i.costFree + i.costVat;
            setHTML(q('[data-chips=b3]'), (noCost() ? chip('Költségek nélkül', 'fcam-c3 fcam-strong') : chip('Költség: ' + fmt(cost), 'fcam-c3')) + chip(i.vat === 'vat' ? 'Áfakörös' : 'Alanyi adómentes', 'fcam-c3') + chip('Átalány ' + i.ratio + '%', 'fcam-c3'));
            const wn = at ? at.warnings.filter(w => w.level === 'warn').length : 0;
            setHTML(q('[data-chips=b4]'), chip('Kezdés: ' + MONTHS[startM() - 1].toLowerCase(), 'fcam-c4') + chip(monthly() ? PATTERN_NAMES[pattern] : 'Egyenletes', 'fcam-c4') + (wn ? chip(wn + ' figyelmeztetés', 'fcam-cwarn') : ''));
            setHTML(q('[data-chips=b5]'), chip('Kivét / bér: ' + fmt(i.salary) + '/hó', 'fcam-c5') + chip(i.member === 'employee' ? 'Kft.-tag munkaviszonyban' : 'Kft.-tag társas vállalkozó', 'fcam-c5') + chip('HIPA ' + String(i.hipa).replace('.', ',') + '%', 'fcam-c5'));
        }
        if (quartersBox && !quartersBox.querySelector('.fcam-qtable')) {
            quartersBox.innerHTML = '<div class="fcam-qwarn"></div><div class="fcam-qtable"></div><figure class="fcam-chart"></figure><details class="fcam-cal"><summary>Fizetési naptár – átalányadó, negyedévente</summary><div class="fcam-caltable"></div></details>';
        }
        function chart(at, i) {
            const keep = 1 - i.ratio / 100, s = at.start - 1, W = 640, H = 230, L = 58, R = 12, T = 14, B = 30, w = W - L - R, h = H - T - B;
            let c = 0;
            const inc = [0], mins = [0];
            let m = 0;
            at.months.forEach((v, k) => { c += v * keep; inc.push(c); if (k >= s && (i.status === 'main' || i.status === 'disabled'))
                m += i.minimum; mins.push(m); });
            const base = [0];
            let cb = 0;
            at.quarters.forEach(qq => { cb += qq.base; base.push(cb); });
            const max = Math.max(inc[12], at.free, mins[12], cb, 1) * 1.08;
            const X = k => L + k * w / 12, Y = v => T + h - v / max * h;
            const path = a => a.map((v, k) => `${k ? 'L' : 'M'}${X(k).toFixed(1)},${Y(v).toFixed(1)}`).join('');
            const step = base.map((v, k) => k ? `L${X(k * 3).toFixed(1)},${Y(base[k - 1]).toFixed(1)}L${X(k * 3).toFixed(1)},${Y(v).toFixed(1)}` : `M${X(0)},${Y(0)}`).join('');
            const ticks = [0, .25, .5, .75, 1].map(t => t * max / 1.08);
            const mft = v => (v / 1e6).toLocaleString('hu-HU', { maximumFractionDigits: 1 }) + ' M';
            const grid = ticks.map(v => `<line class="fcam-ch-grid" x1="${L}" x2="${W - R}" y1="${Y(v)}" y2="${Y(v)}"/><text class="fcam-ch-ax" x="${L - 6}" y="${Y(v) + 4}" text-anchor="end">${mft(v)}</text>`).join('');
            const qs = [1, 2, 3].map(k => `<line class="fcam-ch-q" x1="${X(k * 3)}" x2="${X(k * 3)}" y1="${T}" y2="${T + h}"/>`).join('') + ['I.', 'II.', 'III.', 'IV.'].map((t, k) => `<text class="fcam-ch-ax" x="${X(k * 3 + 1.5)}" y="${H - 10}" text-anchor="middle">${t} n.év</text>`).join('');
            const minLine = (i.status === 'main' || i.status === 'disabled') ? `<path class="fcam-ch-min" d="${path(mins.map(v => v + at.free))}"/>` : '';
            return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Halmozott átalányjövedelem, adómentes keret és járulékalap negyedévenként">${grid}${qs}
<line class="fcam-ch-free" x1="${L}" x2="${W - R}" y1="${Y(at.free)}" y2="${Y(at.free)}"/>${minLine}<path class="fcam-ch-base" d="${step}"/><path class="fcam-ch-inc" d="${path(inc)}"/></svg>
<figcaption><span class="fcam-lg fcam-lg-inc">Halmozott átalányjövedelem</span><span class="fcam-lg fcam-lg-free">Adómentes keret (${fmt(at.free)})</span>${(i.status === 'main' || i.status === 'disabled') ? '<span class="fcam-lg fcam-lg-min">Adómentes keret + minimum járulékalap</span>' : ''}<span class="fcam-lg fcam-lg-base">Halmozott járulékalap (negyedév végén)</span></figcaption>`;
        }
        function quarterly(i, at) {
            if (!quartersBox || !at)
                return;
            const names = ['I.', 'II.', 'III.', 'IV.'], ret = i.status === 'retired';
            setHTML(quartersBox.querySelector('.fcam-qwarn'), at.warnings.length ? `<ul>${at.warnings.map(w => `<li class="fcam-w-${w.level}">${w.text}</li>`).join('')}</ul>` : '');
            setHTML(quartersBox.querySelector('.fcam-qtable'), `<div class="fcam-scroll"><table><thead><tr><th scope="col">Negyedév</th><th scope="col">Bevétel</th><th scope="col">Halmozott adóköteles jövedelem</th><th scope="col">Minimum járulékalap</th><th scope="col">Járulékalap (TB, szocho)</th></tr></thead><tbody>${at.quarters.map((qq, k) => `<tr${qq.topUp > 0 ? ' class="fcam-topup"' : ''}><th scope="row">${names[k]}</th><td>${num(qq.rev)}</td><td>${num(qq.cumTaxable)}</td><td>${ret ? '—' : num(qq.minBase)}</td><td>${ret ? '—' : num(qq.base)}</td></tr>`).join('')}<tr class="fcam-total"><th scope="row">Összesen</th><td>${num(i.revenue)}</td><td>${num(at.quarters[3].cumTaxable)}</td><td>${ret ? '—' : num(at.quarters.reduce((a, qq) => a + qq.minBase, 0))}</td><td>${ret ? '—' : num(at.base)}</td></tr></tbody></table></div>`);
            setHTML(quartersBox.querySelector('.fcam-chart'), chart(at, i));
            const tot = k => at.quarters.reduce((a, qq) => a + qq[k], 0);
            const kata = at.rowKata;
            setHTML(quartersBox.querySelector('.fcam-caltable'), `<div class="fcam-scroll"><table><thead><tr><th scope="col">Negyedév</th><th scope="col">Határidő</th><th scope="col">SZJA</th><th scope="col">TB-járulék</th><th scope="col">Szocho</th><th scope="col">Összesen</th></tr></thead><tbody>${at.quarters.map((qq, k) => `<tr><th scope="row">${names[k]}</th><td>${qq.due}</td><td>${num(qq.pitPay)}</td><td>${num(qq.tbPay)}</td><td>${num(qq.socPay)}</td><td><b>${num(qq.pay)}</b></td></tr>`).join('')}<tr class="fcam-total"><th scope="row">Összesen</th><td></td><td>${num(tot('pitPay'))}</td><td>${num(tot('tbPay'))}</td><td>${num(tot('socPay'))}</td><td>${num(tot('pay'))}</td></tr></tbody></table></div>
<p class="fcam-explain">Az átalányadó SZJA-előlegét, a TB-járulékot és a szochót a negyedévet követő hónap 12. napjáig kell megfizetni és bevallani. A megadott kedvezményeket a negyedéves adók arányában osztja el. A helyi iparűzési adó előlegei és a könyvelési díj nincsenek benne.${kata ? ` KATA mellett a tételes adót havonta, a tárgyhónapot követő hónap 12. napjáig kell fizetni (havi ${fmt(kata)}).` : ''}</p>`);
        }
        const inApp = /FBAN|FBAV|FB_IAB|FBIOS|Instagram|Messenger/i.test(navigator.userAgent || '');
        let last = null, deriveOpen = false;
        const F_KEY = 'fcam-formulas-v1';
        let showF = false;
        try {
            showF = localStorage.getItem(F_KEY) === '1';
        }
        catch (e) { }
        root.classList.toggle('fcam-showf', showF);
        const derive = list => list.length ? `<details class="fcam-derive"${deriveOpen ? ' open' : ''}><summary>Levezetés lépésenként</summary><div class="fcam-derive-grid">${list.map(x => `<section><h4>${x.name}</h4><ol>${(x.steps || []).map(t => `<li>${t}</li>`).join('')}</ol></section>`).join('')}</div></details>` : '';
        function diffText(x, best) { if (!best || x === best)
            return ''; const d = x.net - best.net; return signed(d); }
        function discLine(x) {
            const d = x.disc;
            if (!d || !d.given)
                return '';
            if (!d.applicable)
                return '<div class="fcam-discline fcam-disc-no">Kedvezmény: nem érvényesíthető</div>';
            return `<div class="fcam-discline">Kedvezmény: <strong>${fmt(d.used)}</strong> érvényesült${d.unused > 0 ? `<small> · fel nem használt: ${fmt(d.unused)}</small>` : ''}</div>`;
        }
        function render() {
            echoes();
            const i = read();
            if (i.b2bAmount > i.revenue) {
                err.textContent = 'A cégtől származó bevétel nem lehet több az éves bevételnél.';
                out.replaceChildren();
                out.__fc = null;
                last = null;
                return;
            }
            err.textContent = '';
            const all = XLNTMatrixEngine.calculate(i);
            if (!shown)
                shown = all.map(x => x.name);
            const S = XLNTMatrixEngine.summarize(all, shown), rows = S.visible, best = S.best;
            const at = all.find(x => x.kind === 'atalany'), nk = all.find(x => x.name === 'Új KATA');
            if (at)
                at.rowKata = nk && nk.eligible ? nk.t.fixed / (nk.act || 12) : 0;
            chips(i, at);
            quarterly(i, at);
            const A = act(), sm = startM();
            if (yearHint)
                yearHint.textContent = A < 12 ? `A számítás ${MONTHS[sm - 1].toLowerCase()} 1-jei kezdéssel, ${A} hónapra készült; a havi átlagok a működés hónapjaira vonatkoznak.` : `A számítás teljes, 12 hónapos adóévet feltételez${monthly() ? '; a bevétel a megadott havi bontás szerint folyik be.' : '; havi bontás nélkül egyenletes bevétellel.'}`;
            const maxNet = Math.max(1, ...S.rank.map(r => r.row.net));
            const rank = S.rank.length ? `<div class="fcam-rank-head" aria-hidden="true"><span>Adózási forma</span><span>Nettó kihozatal · <em>átlagos adóterhelés</em></span><span>Eltérés a legjobbtól</span></div><ol class="fcam-rank" aria-label="Rangsor nettó kihozatal szerint; a százalék az átlagos adóterhelés: összes közteher / bevétel">${S.rank.map(({ row: x, diff }) => `<li class="${x === best ? 'fcam-rk-best' : ''} ${x.benchmark ? 'fcam-rk-bench' : ''} ${x.noWin ? 'fcam-rk-cond' : ''}"><span class="fcam-rk-name">${x.name}${x === best ? ' <b class="fcam-badge">legjobb</b>' : ''}${x.benchmark ? ' <small>viszonyítási alap</small>' : ''}${x.noWin ? ' <small>feltételes</small>' : ''}</span><span class="fcam-rk-bar"><i style="width:${Math.max(0, x.net / maxNet * 100).toFixed(1)}%"></i></span><span class="fcam-rk-net">${fmt(x.net)}${i.revenue ? ` · <em>${pct(x.tax / i.revenue * 100)}</em>` : ''}</span><span class="fcam-rk-diff">${x === best ? '' : signed(diff)}</span></li>`).join('')}</ol>` : '';
            const off = all.filter(x => !shown.includes(x.name));
            const tray = off.length ? `<div class="fcam-tray" role="group" aria-label="Kihagyott adózási formák"><span>Kihagyva:</span>${off.map(x => `<button type="button" class="fcam-restore" data-show="${x.name}" aria-label="${x.name} visszavétele az összehasonlításba"><b aria-hidden="true">+</b>${x.name}</button>`).join('')}${off.length > 1 ? '<button type="button" class="fcam-reset" data-reset>Mind vissza</button>' : ''}</div>` : '';
            const cards = rows.map(x => `<article class="fcam-card ${x === best ? 'fcam-best' : ''} ${!x.eligible ? 'fcam-disabled' : ''}"><button type="button" class="fcam-toggle" data-show="${x.name}" aria-pressed="true" title="Kivétel az összehasonlításból" aria-label="${x.name} kivétele az összehasonlításból"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="fcam-ic-on" d="M6 12.5l4 4 8-9"/><path class="fcam-ic-off" d="M7 7l10 10M17 7L7 17"/></svg></button><div class="fcam-card-title">${x.name}</div>${x.eligible ? `<div class="fcam-net">${fmt(x.net)}</div><small>éves nettó kihozatal${x === best ? '' : x.eligible && best ? ` · <span class="fcam-diff">${diffText(x, best)}</span> a legjobbtól` : ''}</small><div class="fcam-bar"><span style="width:${Math.max(0, Math.min(100, i.revenue ? x.net / i.revenue * 100 : 0))}%"></span></div><div class="fcam-meta">${fmt(x.net / (x.act || 12))} / hó</div><div>Adóteher: <strong>${fmt(x.tax)}</strong></div>${i.revenue ? `<div class="fcam-taxline">Átlagos adóterhelés: <span class="fcam-taxpct">${pct(x.tax / i.revenue * 100)}</span></div>` : ''}${discLine(x)}<div class="fcam-benefit">Ellátási alap: <strong>${x.benefit != null ? fmt(x.benefit) + ' / hó' : 'nincs'}</strong>${x.benefit != null && x.benefitNote ? `<small> – ${x.benefitNote}</small>` : ''}</div>${x === best ? '<div class="fcam-winner">Legnagyobb számított kihozatal</div>' : ''}${x.warn ? `<div class="fcam-warn">${x.warn}</div>` : ''}` : '<div class="fcam-na">Nem választható a megadott adatokkal</div>'}<p>${x.notes}</p></article>`).join('');
            const hidden = S.hidden, cols = S.cols, katasNote = S.keptKata ? `A táblázatban a kedvezőbb KATA szerepel: ${S.keptKata.name}.` : '';
            const headNote = [hidden.length ? `Nem szerepel: ${hidden.join(', ')} (nem választható).` : '', katasNote].filter(Boolean).join(' ');
            const vatNote = rows.length && rows[0].vat.forced ? '<p class="fcam-notice">A bevétel meghaladja az alanyi adómentesség 22 millió Ft-os értékhatárát, ezért a kalkulátor egész éves áfakörös működéssel számol. Év közbeni átlépésnél az áfát az értékhatárt túllépő ügylettől kell felszámítani.</p>' : '';
            const printSum = `<div class="fcam-printsum"><strong>Bemenetek:</strong> éves bevétel ${fmt(i.revenue)}, ebből cégtől ${fmt(i.b2bAmount)} · ${opt('vat')} · ${noCost() ? 'költségek nélkül' : `áfamentes költség ${fmt(i.costFree)}, áfás költség (bruttó) ${fmt(i.costVat)}`} · ${opt('status')} · ${opt('minimum')} · átalányadó ${opt('ratio')}${A < 12 ? ` · kezdés: ${MONTHS[sm - 1].toLowerCase()}` : ''}${i.discPit || i.discSocial ? ` · kedvezmény: SZJA/TB ${fmt(i.discPit)}, szocho/KIVA ${fmt(i.discSocial)}` : ''}. <span>Készült: ${new Date().toLocaleDateString('hu-HU')} – xlntbi.hu, XLNT AdóMátrix 2027. Tájékoztató becslés, nem egyedi adótanácsadás.</span></div>`;
            last = { i, rows, best, cols, rank: S.rank, vatNote: rows.length ? rows[0].vat.forced : false, headNote };
            setHTML(out, `${printSum}<div class="fcam-heading"><h3>Éves összehasonlítás</h3><span>Nettó kihozatal szerint · a <em class="fcam-red">piros szám az átlagos adóterhelés</em> (összes közteher / bevétel)${noCost() ? ' · költségek nélkül' : ''}</span></div><div class="fcam-actions"><button type="button" class="fcam-print fcam-pdf" data-pdf>PDF letöltése</button><button type="button" class="fcam-print" data-print>Nyomtatás</button></div>${inApp ? '<p class="fcam-notice fcam-inapp">A Facebook / Instagram beépített böngészője gyakran nem engedi a letöltést. Ha nem jön le a PDF, a jobb felső <b>•••</b> menüben válaszd a <b>Megnyitás böngészőben</b> lehetőséget.</p>' : ''}
${vatNote}${rank}<div class="fcam-cards">${cards}</div>${tray}
<div class="fcam-heading fcam-heading-detail"><h3>Részletes elszámolás</h3>${headNote ? `<span>${headNote}</span>` : ''}</div><div class="fcam-actions"><button type="button" class="fcam-print fcam-ftoggle" data-ftoggle aria-pressed="${showF}">${showF ? 'Képletek elrejtése' : 'Képletek mutatása – miből jött ki az adott szám?'}</button></div>
${cols.length ? `<div class="fcam-wide">${table(i, cols)}${derive(cols)}</div><div class="fcam-narrow">${list(i, cols, cols.includes(best) ? best : cols[0])}${derive(cols.filter(x => x.name === selected))}</div>` : ''}`);
        }
        listen(out, 'click', e => { if (!e.target.closest('[data-ftoggle]'))
            return; showF = !showF; root.classList.toggle('fcam-showf', showF); try {
            localStorage.setItem(F_KEY, showF ? '1' : '0');
        }
        catch (x) { } render(); out.querySelector('[data-ftoggle]')?.focus(); });
        listen(out, 'toggle', e => { if (e.target.classList && e.target.classList.contains('fcam-derive'))
            deriveOpen = e.target.open; }, true);
        listen(out, 'click', e => {
            const b = e.target.closest('[data-sel]');
            if (b) {
                selected = b.dataset.sel;
                render();
                out.querySelector(`[data-sel="${CSS.escape(selected)}"]`)?.focus();
                return;
            }
            if (e.target.closest('[data-reset]')) {
                shown = null;
                saveShown();
                render();
                out.querySelector('.fcam-toggle')?.focus();
                return;
            }
            const c = e.target.closest('[data-show]');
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
                (out.querySelector(`[data-show="${CSS.escape(n)}"]`) || out.querySelector('.fcam-toggle'))?.focus();
            }
        });
        let lastRevenue = Number(revenue.value) || 0;
        function followRevenue() { const now = Number(revenue.value) || 0; if (b2b && Number(b2b.value) === lastRevenue)
            b2b.value = now;
        else if (slider && lastRevenue !== now && slider.dataset.touched)
            amountFromSlider(); lastRevenue = now; sliderFromAmount(); }
        const reflow = () => { if (monthly() && pattern !== 'custom')
            fill(weightsFor(pattern)); };
        fields.forEach(el => {
            listen(el, 'input', () => {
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
            listen(el, 'change', () => {
                if (el === startSel) {
                    if (monthly()) {
                        if (pattern === 'custom') {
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
            listen(el, 'keyup', render);
            listen(el, 'blur', render);
        });
        if (slider)
            listen(slider, 'input', () => { slider.dataset.touched = '1'; amountFromSlider(); render(); });
        mInputs.forEach(m => listen(m, 'input', () => { pattern = 'custom'; syncFromMonths(); followRevenue(); syncState(); render(); }));
        if (mToggle)
            listen(mToggle, 'change', () => { if (monthly()) {
                syncFromMonths();
                if (pattern === 'even')
                    pattern = 'custom';
            }
            else
                pattern = 'even'; followRevenue(); syncState(); render(); });
        patternBtns.forEach(b => listen(b, 'click', () => {
            pattern = b.dataset.pattern;
            if (pattern === 'even') {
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
            listen(noCostBtn, 'click', e => { e.preventDefault(); e.stopPropagation(); setNoCost(!noCost()); render(); });
        syncState();
        sliderFromAmount();
        render();
        listen(root, 'change', e => { if (e.target && e.target.dataset && e.target.dataset.f === 'profession' && e.target.value !== 'ev') {
            const m = f('minimum');
            if (m)
                m.value = '396000';
        } }, true);
        function applyVoice(ch) {
            const set = (n, v) => { const el = f(n); if (!el)
                return; if (el.type === 'checkbox')
                el.checked = !!v;
            else
                el.value = String(v); };
            if (ch.noCost != null)
                setNoCost(!!ch.noCost);
            if ((ch.costFree != null || ch.costVat != null) && noCost() && !ch.noCost)
                setNoCost(false);
            if (ch.start != null && startSel)
                startSel.value = String(ch.start);
            for (const k of ['status', 'profession', 'minimum', 'vat', 'ratio', 'member', 'ekhoOk'])
                if (ch[k] != null)
                    set(k, ch[k]);
            for (const k of ['largest', 'salary', 'other', 'pensioner', 'discPit', 'discSocial', 'hipa', 'costFree', 'costVat'])
                if (ch[k] != null)
                    set(k, ch[k]);
            if (ch.excluded != null)
                set('excluded', ch.excluded);
            if (ch.months) {
                if (mToggle)
                    mToggle.checked = true;
                ch.months.forEach((v, k) => { if (mInputs[k])
                    mInputs[k].value = v; });
                pattern = 'custom';
                syncFromMonths();
            }
            else {
                if (ch.revenue != null) {
                    if (monthly() && !ch.pattern) {
                        if (mToggle)
                            mToggle.checked = false;
                        pattern = 'even';
                    }
                    revenue.value = ch.revenue;
                }
                if (ch.pattern && ch.pattern !== 'custom') {
                    pattern = ch.pattern;
                    if (mToggle)
                        mToggle.checked = pattern !== 'even';
                    if (pattern !== 'even') {
                        fill(weightsFor(pattern));
                        syncFromMonths();
                    }
                }
                else if (monthly() && pattern !== 'custom')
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
        listen(window, 'pageshow', refresh);
        listen(window, 'load', () => { refresh(); setTimeout(refresh, 300); });
        listen(document, 'visibilitychange', () => { if (!document.hidden)
            refresh(); });
        listen(out, 'click', e => { if (e.target.closest('[data-print]')) {
            render();
            window.print();
        } });
        function pdfDoc() {
            const { i, rows, best, cols, rank, vatNote, headNote } = last, o = n => opt(n), A = act();
            const inputs = [['Éves bevétel (áfa nélkül)', fmt(i.revenue)], ['Ebből cégtől, kifizetőtől', fmt(i.b2bAmount) + (i.revenue ? ` (${pct(i.b2bAmount / i.revenue * 100)})` : '')], ['Áfa', vatNote ? 'Áfakörös – 27% (22 millió Ft felett)' : o('vat')],
                ['Költségek', noCost() ? 'nélkül (költségek és díjak nullázva)' : `áfamentes ${fmt(i.costFree)}, áfás (bruttó) ${fmt(i.costVat)}`], ['Jogállás', o('status')], ...(i.profession && i.profession !== 'ev' ? [['Tevékenység', o('profession')]] : []),
                ['Járulékminimum', o('minimum')], ['Átalányadó költséghányada', o('ratio')], ['Havi bruttó kivét / bér', fmt(i.salary)]];
            if (A < 12)
                inputs.push(['Kezdés hónapja', `${MONTHS[startM() - 1]} (${A} hónap)`]);
            if (i.months)
                inputs.push(['Bevétel eloszlása', PATTERN_NAMES[pattern]]);
            if (i.discPit)
                inputs.push(['SZJA- és TB-kedvezmény', fmt(i.discPit) + ' / év']);
            if (i.discSocial)
                inputs.push(['Szocho- / KIVA-kedvezmény', fmt(i.discSocial) + ' / év']);
            if (i.largest)
                inputs.push(['Legnagyobb kifizető aránya', pct(i.largest)]);
            if (i.pensioner)
                inputs.push(['Nyugdíjas családtag bére', fmt(i.pensioner) + ' / év']);
            if (i.other)
                inputs.push(['Más szochóköteles jövedelem', fmt(i.other) + ' / év']);
            if (i.ekhoOk === 'yes')
                inputs.push(['EKHO-ra jogosító tevékenység', 'igen']);
            if (i.excluded)
                inputs.push(['Új KATA kizáró ok', 'van']);
            const L = lines(i).filter(l => cols.some(x => l.get(x) !== null));
            const discText = x => { const d = x.disc; if (!d || !d.given)
                return ''; if (!d.applicable)
                return 'Kedvezmény: nem érvényesíthető'; return `Kedvezmény: ${fmt(d.used)} érvényesült` + (d.unused > 0 ? `, fel nem használt: ${fmt(d.unused)}` : ''); };
            return { title: 'XLNT AdóMátrix 2027 – összehasonlítás', logo: q('.fcam-header img')?.src, date: new Date().toLocaleString('hu-HU'), inputs,
                vatNote: vatNote ? 'A bevétel meghaladja az alanyi adómentesség 22 millió Ft-os értékhatárát, ezért a számítás egész éves áfakörös működéssel számol.' : '',
                rank: rank.map(({ row: x, diff }) => ({ name: x.name, net: fmt(x.net), pct: i.revenue ? pct(x.tax / i.revenue * 100) : '', diff: x === best ? 'legjobb' : x.benchmark ? 'viszonyítás' : signed(diff), best: x === best, muted: !!(x.benchmark || x.noWin) })),
                cards: rows.map(x => ({ name: x.name, eligible: x.eligible, why: x.eligible ? '' : (x.notes || ''), best: x === best, net: fmt(x.net), month: fmt(x.net / (x.act || 12)) + ' / hó', tax: fmt(x.tax),
                    pct: i.revenue ? pct(x.tax / i.revenue * 100) : '', benefit: x.benefit != null ? fmt(x.benefit) + ' / hó' : 'nincs', benefitNote: x.benefit != null && x.benefitNote ? x.benefitNote : '',
                    diff: best && x !== best && x.eligible ? signed(x.net - best.net) + ' a legjobbtól' : '', disc: discText(x),
                    warn: x.warn ? String(x.warn).replace(/<[^>]+>/g, '') : '', bar: Math.max(0, Math.min(100, i.revenue ? x.net / i.revenue * 100 : 0)) })),
                showF, table: { head: cols.map(x => x.name), rows: L.filter(l => showF || l.cls !== 'fcam-baserow').map(l => ({ name: l.name, cls: l.cls || '', cells: cols.map(x => cellText(l, l.get(x))), fx: showF ? cols.map(x => fxOf(l, x)) : null })) },
                derive: cols.map(x => ({ name: x.name, steps: (x.steps || []).map(t => String(t)) })),
                headNote,
                footer: 'XLNT AdóMátrix 2027 · tájékoztató becslés, nem egyedi adótanácsadás · jogszabályi állapot: 2027. január 1. (kihirdetett törvények)',
                disclaimer: (A < 12 ? `A számítás ${MONTHS[startM() - 1].toLowerCase()} 1-jei kezdéssel, ${A} hónapra készült. ` : 'A számítás teljes, 12 hónapos adóévet feltételez. ') + 'Az eredmény tájékoztató jellegű becslés, nem minősül egyedi adótanácsadásnak; a döntés előtt egyeztess könyvelőddel. Jogszabályi állapot: 2027. január 1., a Magyar Közlöny 2026. évi 183. számában kihirdetett törvények és a 818/2026. (XII. 28.) Korm. rendelet alapján.' };
        }
        async function downloadPdf(btn) {
            render();
            if (!last || !window.XLNTMatrixPDF)
                return;
            const label = btn.textContent;
            btn.disabled = true;
            btn.textContent = 'PDF készül…';
            try {
                const blob = await XLNTMatrixPDF.build(pdfDoc());
                const d = new Date(), name = `XLNT_AdoMatrix2027_${Math.round(last.i.revenue / 1e6 * 10) / 10}M_${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}.pdf`;
                const url = URL.createObjectURL(blob), a = document.createElement('a');
                a.href = url;
                a.download = name;
                a.rel = 'noopener';
                document.body.appendChild(a);
                a.click();
                setTimeout(() => { URL.revokeObjectURL(url); a.remove(); }, 60000);
            }
            catch (e) {
                err.textContent = 'A PDF nem készült el ebben a böngészőben. Próbáld a Nyomtatás gombbal („Mentés PDF-be”).';
            }
            finally {
                const b = out.querySelector('[data-pdf]');
                if (b) {
                    b.disabled = false;
                    b.textContent = label;
                }
            }
        }
        listen(out, 'click', e => { const b = e.target.closest('[data-pdf]'); if (b)
            downloadPdf(b); });
        let wasDark = false;
        listen(window, 'beforeprint', () => { wasDark = root.classList.contains('fcam-dark'); root.classList.remove('fcam-dark'); render(); });
        listen(window, 'afterprint', () => { if (wasDark)
            root.classList.add('fcam-dark'); });
    }
    host.querySelectorAll('.fcam').forEach(start);
})();

return ()=>cleanup.forEach(fn=>fn());
}
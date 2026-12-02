# KATA–Átalányadó összehasonlító: 45%-os költséghányad és 2027-es bérek

## Változások (magyar és angol változatban is)
1. Költséghányad legördülő: „50% – Általános (2027-es szabályok szerint)” → „45% – Általános (2027-es szabályok szerint)”, a számítás is 45%-kal megy.
2. Alul, az „Átalányadó szabályok 2027-től” blokkból törlöm a „Az általános költséghányad 50%-ra módosul (a korábbi 45% helyett).” sort.
3. Minimálbér és garantált bérminimum: 322 800 Ft / 373 200 Ft helyett 347 000 Ft / 396 000 Ft a legördülőben és a számításban (az adómentes keret is ebből számol).
4. A bevezető szöveg „Mellékállásban 6.454.000 Ft a fordulópont” összegét újraszámolom a kalkulátor saját képletével (45%, 2027-es minimálbér, mellékállás, alapbeállítások), és azt írom be. Más szövegen nem változtatok.

## Technical details
- Fájl: src/lib/calculators/kata-atalanyado-osszehasonlito.ts (htmlHu + EN html): option value 50→45, `minWage`/`annualMinWage` konstansok, a bullet törlése.
- Fordulópont: a beágyazott calculate() logikát Node-ban futtatva bináris kereséssel, ezer Ft-ra kerekítve.
- Ellenőrzés: SSR-ben az új szöveg, böngészőben a legördülő és az eredmény.

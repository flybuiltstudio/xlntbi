# Könyvvizsgálat termékoldal új, áttekinthető elrendezése (vázlat)

## Cél
A Könyvvizsgálat magyar és angol termékoldala a beküldött ajánló felépítését kövesse: képekkel, fejezetekkel, kiemelésekkel, a mostani 93 pontos egybefolyó felsorolás helyett.

## Mit látsz majd az oldalon (az ajánló sorrendjében)
1. **Fejléc** – név, alcím, alatta a „Teljes futtatás" ablak nagy képe képaláírással.
2. **Miért érdemes?** – a hét előny kártyákon (rövid cím + egy-két mondat).
3. **Kiemelt doboz** – „137 jóváhagyás egy lépésben", ahogy az ajánlóban a csillagos keret.
4. **A csomag tartalma** – négy program táblázatban: mi ez, mire jó.
5. **Két változat** – Kiegészítő (most kapható) és Komplett (fejlesztés alatt) egymás mellett.
6. **Programonként külön fejezet** (Könyvvizsgálat v0.65.0, AuditXML-generátor, ES3 olvasó, Excel-segédletek):
   - rövid bevezető, mellette a program képernyőképe;
   - a funkciók **témacsoportokba rendezve**, lenyitható blokkokban; minden funkciónál a félkövér cím látszik, a részletes leírás alatta, kisebb betűvel.
7. **Így néznek ki a munkapapírok** – a négy munkapapír-kép galériában, kattintásra nagyítva, képaláírással.
8. **Árak** – az öt licenc táblázatban (a meglévő, változatlan listaárakkal), mellette a vásárlás gomb.
9. **Rendszerkövetelmények** és **Fejlesztés alatt** – két rövid lista a lap alján.
10. Hosszú oldal miatt **fejezetugró menü** a lap tetején (Előnyök · Programok · Munkapapírok · Árak).

A vásárlás, licencválasztás, letöltés és a GYIK működése nem változik.

## Amit az ajánlóhoz képest én teszek hozzá vagy hagyok el
- Az ajánlóban a fő program funkciói egyetlen hosszú listában állnak. A weboldalon ezeket témák szerint csoportosítom (pl. Előkészítés és anyagbekérés · Egyenlegközlők · Munkapapírok és tételtesztek · NAV és adó · DigitAudit / KK · Minőségellenőrzés · Beállítások). **A csoportok neve tőlem származik** – a funkciók szövege szó szerint marad. A vázlaton látod, és átnevezheted őket.
- A korábbi döntésed szerint az évszám nélküli név és az öt listaár marad.
- Az ajánló logóját és „Kapcsolat" részét nem teszem be (az oldalnak saját fejléce és lábléce van).
- A képernyőképek magyar nyelvű programot mutatnak; az angol oldalon ugyanezek a képek szerepelnek angol képaláírással.

## Vázlat és élesítés
- Az új elrendezés először **csak az előnézetben** jelenik meg; az éles oldal a mostani formájában marad, amíg nem mondod, hogy mehet.
- A vázlatot asztali és mobil nézetben is megnézem, mielőtt megmutatom.

## A többi termék
Ha a vázlat tetszik, a többi terméket kérésre ugyanerre az elrendezésre alakítom.
- **Nem kell mindent újra beküldened:** a korábban feltöltött ajánlók megvannak a projektben. Képet is tartalmaz például a Havi Riport (HU és EN), az Adófolyószámla-egyeztető, az IFRS és a számviteli konszolidáló, az MNB ERA, az Ingatlanalap MNB, a devizabank, a nyitó–vegyes könyvelők (Kulcs, RLB, SUP), a Kulcs-Soft és Novitax import, a telefonszámla-könyvelő, a WiFi jelszó, az AI jelöléskereső, a vállalkozásméret-besoroló, az AuditXML ellenőrző és a cégkivonat-konverter ajánlója.
- **Kép nélküli ajánló** (pl. Univerzális bankátalakító, e-nyugta útmutató): ezekhez az elrendezést meg tudom csinálni, de képernyőképet nem találok ki – vagy kép nélkül készülnek el, vagy küldesz hozzá képeket.
- Amelyik termékhez sosem érkezett ajánló, ott a mostani leírásból dolgozom, képek nélkül.
- Ha egy program azóta változott, a friss ajánlót érdemes újra beküldeni, hogy ne régi képek és szövegek kerüljenek ki.

## Technikai részletek
- Az ajánló 10 képét (logó nélkül) a projekt saját tárolójába töltöm fel, méretezve, `width`/`height` megadásával és lusta betöltéssel.
- Új, újrahasznosítható „gazdag termékoldal" elrendezés: szerkezeti adatok (előnyök, kiemelés, programok, funkciócsoportok, galéria, követelmények, ütemterv) kódban, HU és EN szöveggel, terméknévhez (slug) kötve. Amelyik terméknek van ilyen adata, az új elrendezést kapja; a többi változatlan.
- A funkciószövegek forrása a mostani, adatbázisban tárolt 93–93 pont; a szerkezeti fájl csak a csoportbeosztást és a többi fejezetet adja hozzá, tesztel ellenőrizve, hogy minden pont pontosan egy csoportba kerül.
- A lenyitható blokkok natív `details` elemek: a teljes szöveg benne van a szerver által adott HTML-ben, egy `h1`, a fejezetek `h2`/`h3`.
- Érintett fájlok: `src/components/ProductDetail.tsx`, `src/routes/en.product.$slug.tsx`, új komponens és adatfájl a gazdag elrendezéshez.
- Élesítés: közzététel csak a jóváhagyásod után.

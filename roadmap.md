# Roadmap

- [x] AdóMátrix: külső márkajelzések, verziómagyarázat és külön nyelvváltó törlése; menüs HU/EN váltás, szimulált beszédadatok és gépelési tartalék ellenőrizve asztali/mobil nézetben; 32 teszt sikeres. Valódi mikrofont nem teszteltünk.

- [x] XLNT AdóMátrix: FairConto 2027-es számítás és elrendezés, zöld arculat, magyar/angol oldal, katalógus/menü/nyelvváltás/sitemap, éves időzítés, PDF és mobil ellenőrzés. 32 teszt; HU/EN PDF, háromoldalas fekvő nyomtatás, oda-vissza nyelvváltás és SSR/sitemap ellenőrizve.

- [x] Dashboard generátor: az öt riport egységes fájlbekérése, gombsora, HTML-előnézete és teljes nyomtatása; csak a riportot mutató teljes képernyő HU/EN, mobilon is. 29 teszt; mind az öt HU/EN export és PDF, mobil álló/fekvő nézet, valamint valódi 105 soros CSV, rendezés és mentett szűrés ellenőrizve.

- [x] Mintaadat-gomb a két utolsó Dashboard riporthoz, HU/EN, három kimutatás és HTML-export ellenőrzésével; NAV és átutalás-jóváhagyási lehetőségek részletezése, módosítás nélkül. 13 teszt és böngészős ellenőrzés sikeres.

- [x] 15 kijelölt biztonsági hiba: privát ellenőrző eredmények, kuponnapló és fizetési kapcsolás, exportok, űrlapválaszok, letöltések védelme; 25 teszt, böngészős és adatbázis-ellenőrzés, találatállapotok frissítve.
- [x] NAV előzetes lekérdezés: a tulajdonos döntése szerint marad, a rendelésbeküldési ellenőrzéssel együtt.
- [x] Átutalás-jóváhagyás: a tulajdonos döntése szerint bármelyik admin egyedül igazolhatja.

- [x] Az új AuditXML-minta Kod számlaszámainak támogatása és a HU/EN havi kimutatások, valamint HTML-export ellenőrzése.

- [x] Dashboard generátor: két új modul a lista végére, főkönyvi kivonatból és havi karton/AuditXML adatokból mérleg, eredménykimutatás és cash-flow egyeztetés, HU/EN és önálló HTML-export.
- [x] A csatolt MKVK AuditXML-minta BizID-kapcsolatának, nyitó naplójának, Windows-1250 kódolásának, belső számlaazonosítóinak és könyvelési időszakainak támogatása és ellenőrzése.

- [x] Új XLNT AI-jelölés kereső termék: Egyebek kategória végén, HU/EN leírás, védett programfájl, termékkép és fizetés; jóváhagyott angol névvel és 7 900 / 29 900 Ft-os bevezető árakkal.

- [ ] 2028-ra: a következő adóév kalkulátor-változatait, az XLNT AdóMátrix, a Nettó bér, a Bér-mátrix és a Cégautó adóelőny-kalkulátor HU/EN párjait is, felvenni a src/lib/calculators/yearly.ts-be (addig a 2027-es fut). Vár: a 2028-as szabályok átnézésére.

- [x] A KATA–átalányadó összehasonlító és az Átalányadó kalkulátor 2026-os változatának visszaállítása december 31-ig, HU/EN évváltással és ellenőrzéssel.
- [x] Könyvvizsgálat: a v0.29.1-es programcsomag és a termékajánló-5 alapján hat HU/EN funkciópont frissítve, listaárak megtartva; ZIP-épség, admin méret és éles HU/EN oldal ellenőrizve. Valódi vásárlói letöltés nem történt.
- [x] Nettó bér kalkulátor: a kiválasztott 2026/2027-es bruttó–nettó összehasonlító saját zöld arculattal, HU/EN, éves verzióváltás, térkép, PDF és megosztás; külső márkajelzés, űrlap és statisztikaküldés nélkül. A Nettó bér az első, a Számla dátumok az utolsó mindkét nyelven és mobilon is. 7 új teszt, teljes projekttest és dedikált biztonsági tesztek; HU/EN csúszka, reset, térkép, PDF, menüs váltás, mobil részletes nézet, SSR, sitemap és sorrend ellenőrizve.

- [x] Vagyonadó-kalkulátor: saját zöld HU/EN felület, számítások, PDF-visszatöltés, menüs nyelvváltás és utolsó listahely ellenőrzése.

- [x] Cégautó adóelőny-kalkulátor (a Vagyonadó előtt) és Bér-mátrix (a Jövedelemadó-mátrix előtt): saját zöld HU/EN felület, éves verzió, kihirdetett törvényekre hivatkozva; Számla dátumok a 2. helyen. Számítás, szöveges adatbevitel, nyelvváltás, sorrend és mobil nézet ellenőrizve; valódi mikrofont nem teszteltünk.

- [x] KATA és átalányadó összehasonlító: 2026/2027-es HU/EN alapértékek és kihirdetett KATA-törvény ellenőrizve; kereten felüli kiegészítő adó, régi KATA folytatása, jogosultsági és átalányadó-limit javítva, egyszeri jogszabályi hivatkozással. 19 új számítási teszt; aktív 2026-os HU/EN oldal asztali és mobil próbája sikeres. Egyszerűsített éves modell, egyéni kedvezmények és speciális jogosultságok nélkül; a 2027-es minimálbér-rendelet száma nem igazolt.

- [x] Kapcsolat és Konzultáció: egységes, teljes 13 témás lista HU/EN; mind a négy oldal asztali és mobil böngészős próbája sikeres.
- [x] Könyvelés / EV könyvelés: a könyveléshez.pdf nyolc pontja automatikusan az üzenetbe kerül HU/EN Kapcsolat és Konzultáció oldalakon, a meglévő szöveg megőrzésével. 7 teszt és mind a négy oldal mobil/asztali működési próbája sikeres; valódi beküldés nem történt.

- [x] Katalógus-ellenőrzés: a Könyvvizsgálat Stripe-neve teszt és éles környezetben javítva; az admin-termékek is szerepelnek a Stripe terméknevek listában (73 ár); a heti futás maga javít és figyelmeztetésnél is levelet küld. Mindkét környezetben 43 termék / 74 licenc hibátlan; valódi vásárlás és letöltés nem történt.
- [x] Biztonsági ellenőrzés: az egyszer használatos kóddal hitelesített heti katalógus-feladat téves találata megszűnt, a hívási címből a felesleges érték törölve.
- [x] Tároló-takarítás: a lecserélt régi Könyvvizsgálat-kép törölve; a friss, hivatkozás nélküli fájlokat a lap névvel és törölhetőségi dátummal mutatja.
- [x] Biztonsági ellenőrzés: a „Hitelesítés bekapcsolása” a hitelesítő értéket a kérés fejlécében küldi, a címből a régit is kiveszi; próbafeladaton ellenőrizve, a találat utána megszűnt.

- [x] Könyvvizsgálat: termékajánló-6 alapján kilenc HU/EN funkciópont frissítve, két új pont hozzáadva (66 mindkét nyelven); v0.32.0 és AuditXML-generátor v1.2.0, listaárak megtartva. A 289 687 616 bájtos ZIP feltöltve a meglévő védett helyére, teljes ZIP- és admin épségellenőrzés sikeres; HU/EN éles és előnézeti oldalak, mind az öt Stripe-ár és korábbi letöltési hivatkozások teszt/éles katalógus-ellenőrzése rendben. Valódi vásárlást, vásárlói letöltést és Windows-programindítást nem végeztünk; adminpróba ideiglenes tesztfiókkal.

- [x] Univerzális bankátalakító: új bankkivonat.exe védett feltöltése és épségellenőrzése; kilenc HU/EN funkciópont a csatolt Wordből, 19 900 / 49 900 Ft változatlan. Irodai licenc az ajánló szerint korlátlan gépre, angol alcím és licencmagyarázat fordítva. HU/EN előnézeti és éles szöveg, két Stripe-ár és letöltési kapcsolások teszt/éles ellenőrzése sikeres; az alcím/licencmagyarázat és magyar keresőadatok kódváltozásai közzétételre várnak. Valódi vásárlást, vásárlói letöltést és Windows-programindítást nem végeztünk; adminpróba ideiglenes tesztfiókkal.

- [x] AuditXML Ellenőrző-Javító: csatolt EXE (24 281 943 bájt) védett helyére feltöltve, admin épségellenőrzés rendben; nyolc HU/EN funkciópont és keresőszövegek a Wordből, változatlan 4 990 Ft-os teljes licenc. HU/EN előnézeti és éles oldalak, mobil megjelenés, SSR és teszt/éles Stripe-ár/letöltési kapcsolás ellenőrizve; 11 meglévő teszt sikeres. Az angol alcím/licencfeltételek és magyar strukturált keresőadatok közzétételre várnak. Valódi vásárlás, vásárlói letöltés és Windows-programindítás nem történt; adminellenőrzés ideiglenes tesztfiókkal.

- [x] Cégkivonat konvertáló: WeTransfer cegkivonat.exe (153 783 668 bájt) védett helyére feltöltve; PE/PyInstaller és admin épségellenőrzés rendben. HU/EN termékoldal, változatlan 12 900 Ft-os Stripe-ár és letöltési kapcsolás teszt/éles ellenőrzése sikeres; valódi vásárlás, vásárlói letöltés és Windows-programindítás nem történt. Adminellenőrzés ideiglenes tesztfiókkal.
- [x] Cégkivonat konvertáló HU/EN leírás: cegkivonat_leiras.docx alapján két bevezető, 13 pont (4 ismert dokumentumtípus + 9 funkció), célcsoport és technikai részletek mindkét nyelven; előnézeti és éles oldalak, mobil, SSR ellenőrizve. Angol alcím és magyar keresőadatok közzétételre várnak.
- [x] Cégkivonat konvertáló ára 12 900 → 14 900 Ft: admin árszerkesztőn át, Stripe teszt és éles frissítve, katalógus-ellenőrzés mindkét környezetben rendben; valódi vásárlás nem történt.

- [x] Könyvvizsgálat: termékajánló-8 alapján v0.65.0, 84 → 93 HU/EN funkciópont (9 új és 4 kiegészített); 479 043 172 bájtos, 8 fájlos ZIP védett helyére feltöltve, ZIP- és admin épségellenőrzés rendben. HU/EN előnézeti és éles oldalak, öt változatlan ár, SSR és mobil ellenőrizve; 11 teszt sikeres. A funkciószöveget változatlanul megőrző megjelenítési javítás közzétételre vár. Valódi vásárlói letöltés és Windows-programindítás nem történt; ideiglenes tesztfiók adminjoga eltávolítva.

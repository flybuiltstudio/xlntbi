import szamlaImg from "@/assets/account-assets-audit-bank-bookkeeping-finance-concept.jpg";
import penztargepImg from "@/assets/nav-penztargep-letolto-photo.jpg";
import accountImg from "@/assets/account-assets-audit-bank-bookkeeping-finance-concept.jpg";
import businessImg from "@/assets/135731.jpg";
import controllingImg from "@/assets/controlling.jpg";
import auditImg from "@/assets/cegaudit.jpg";
import biImg from "@/assets/bi.jpg";
import officeImg from "@/assets/konyveloiroda-audit.jpg";
import modernImgAsset from "@/assets/En-modern-konyveloirodaban.webp.asset.json";
const modernImg = modernImgAsset.url;
import closeupImg from "@/assets/close-up-busy-businesswoman.jpg";
import termekekImg from "@/assets/termekek.jpg";
import calcImg from "@/assets/online-kalkulator.jpg";
import utalasiImg from "@/assets/utalasi-csomag-keszito.jpg";
import ifrsImg from "@/assets/ifrs-konszolidalo.jpg";
import pdfExcelImg from "@/assets/pdf-excel-konverter.jpg";
import nyitoVegyesImg from "@/assets/nyito-vegyes-konyvelo.jpg";
import wifiJelszoImg from "@/assets/wifi-jelszo-nezo.jpg";
import auditXmlImg from "@/assets/auditxml-ellenorzo-javito.jpg";
import devizabankImg from "@/assets/devizabank.jpg";
import rlbBankKonverterImg from "@/assets/rlb-bank-konverter.jpg";
import kamatlekerdezoImg from "@/assets/kamatlekerdezo-potlekszamito.jpg";
import navOnlineSzamlaImg from "@/assets/nav-online-szamla-letolto.jpg";
import mnbEraImg from "@/assets/mnb-era-jelentesgenerator.jpg";
import ingatlanalapMnbImg from "@/assets/ingatlanalap-mnb-jelentes-elokeszito.jpg";
import kapcsoltsagEllenorzoImg from "@/assets/kapcsoltsag-ellenorzo.jpg";
import vallalkozasMeretBesoroloImg from "@/assets/vallalkozas-meret-besorolo.jpg";
import kulcsSoftImportImg from "@/assets/kulcs-soft-kulfoldi-import.jpg";
import novitaxImportImg from "@/assets/novitax-kulfoldi-import.jpg";
import ifrsPenzugyiKimutatasokImg from "@/assets/ifrs-penzugyi-kimutatasok.jpg";
import beszamoloImg from "@/assets/beszamolo-photo.jpg";
import cegkivonatExcelImg from "@/assets/cegkivonat-excel-konverter-photo.jpg";
import univerzalisBankkonverterImg from "@/assets/univerzalis-bankkonverter-photo.jpg";
import knowledgeExecutiveImg from "@/assets/knowledge-executive-expenses.jpg";
import knowledgeReceiptImg from "@/assets/knowledge-e-receipt.jpg";
import knowledgeTaxRefundImg from "@/assets/knowledge-tax-refund.jpg";
import knowledgeUnemploymentImg from "@/assets/knowledge-unemployment.jpg";

import { hasXlntPrefix, withXlntPrefix } from "@/lib/product-name";

export type ProductTier = {
  /** Stable, product-scoped tier id used in orders and URLs. */
  id: string;
  label: string;
  price: number;
  note?: string;
  /** Stripe price lookup key (human-readable, stable across test and live). */
  priceId: string;
};

export type ProductDownload = {
  fileName: string;
  /** Object path inside the private `termekfajlok` storage bucket. */
  storagePath: string;
};

export type Product = {
  slug: string;
  /** Stripe price lookup key of the default (first) tier. */
  priceId: string;
  name: string;
  tagline?: string;
  status: "available" | "coming_soon";
  /** Price of the default (first) tier, in HUF. */
  price: number;
  currency: "HUF";
  image: string;
  metaTitle: string;
  metaDescription: string;
  intro: string[];
  features: string[];
  why?: string;
  /** A konszolidálási lépéssor; ha meg van adva, a termékoldalon saját szekcióban jelenik meg. */
  steps?: { title: string; text: string }[];
  tiers: ProductTier[];
  download?: ProductDownload;
};

export const products: Product[] = [
  {
    slug: "nav-online-szamla-letolto",
    priceId: "nav_online_szamla_letolto_onetime",
    name: "XLNT NAV Online Számla letöltő",
    tagline: "NAV Online Számla adatok lekérdezése és Excelbe exportálása, időszakkorlát nélkül",
    status: "available",
    price: 19900,
    currency: "HUF",
    image: navOnlineSzamlaImg,
    metaTitle: "XLNT NAV Online Számla letöltő | EXCELlent",
    metaDescription:
      "Asztali segédprogram a NAV Online Számla adatok lekérdezéséhez és Excelbe exportálásához.",
    intro: [
      "Ez a XLNT NAV Online Számla letöltő egy kényelmes, asztali segédprogram, amellyel néhány kattintással lekérdezhetők és menthetők a NAV Online Számla rendszerből a számlaadatok. A program gyorsabbá teszi a napi adminisztrációt, csökkenti a kézi másolgatást, és segít abban, hogy a letöltött adatok rendezett, Excelben is könnyen használható, akár onnan könyvelőprogramba importálható formában álljanak rendelkezésre.",
    ],
    features: [
      "NAV Online Számla adatok lekérdezése és Excelbe exportálása.",
      "Bejövő és kimenő számlák kezelése, időszak szerinti szűréssel.",
      "A NAV által megszabott max. 35 napos időintervallum-korlát áttörése, így tetszőleges hosszúságú időszak választható ki és dolgozható fel.",
      "Külön munkalap a fejlécadatoknak és külön munkalap a tételsoroknak.",
      "Rögzített fejléc, szűrhető táblázat és automatikusan formázott oszlopok az átlátható használatért.",
      "Használható akár Ügyfél általi ellenőrzésre, hogy összegyűjtött-e minden számlát",
      "Különös hasznos külföldi könyvelőprogramokat (pl. SAP, NAVISION, Business Central, Oracle stb.) használóknak, akár erre épülően importálás is megvalósítható",
    ],
    why: "A program különösen hasznos, ha nagyobb időszakokat kell feldolgozni, vagy ha a NAV korlátja miatt eddig több részletben kellett lekérdezned az adatokat. Ezzel az eszközzel egyetlen kiválasztott időszakból is kényelmesen készíthetsz rendezett, tovább feldolgozható Excel-fájlt.",
    tiers: [
      {
        id: "orokos",
        label: "Örökös licenc",
        price: 19900,
        note: "Egyszeri díj, korlátlan és időbeli korlát nélküli felhasználás.",
        priceId: "nav_online_szamla_letolto_onetime",
      },
    ],
    download: {
      fileName: "nav_online_szamla_letolto.exe",
      storagePath: "nav-online-szamla-letolto/nav_online_szamla_letolto.exe",
    },
  },
  {
    slug: "nav-penztargep-letolto",
    priceId: "nav_penztargep_letolto_onetime",
    name: "XLNT NAV Pénztárgép letöltő",
    tagline: "Hiteles AEE naplóállományok letöltése és könyvelőbarát Excel kimenet",
    status: "available",
    price: 19900,
    currency: "HUF",
    image: penztargepImg,
    metaTitle: "XLNT NAV Pénztárgép letöltő | EXCELlent",
    metaDescription:
      "Asztali segédprogram a pénztárgépes adatok és AEE naplóállományok letöltéséhez, könyvelőbarát Excel kimenettel.",
    intro: [
      "XLNT NAV Pénztárgép letöltő – egy praktikus asztali segédprogram, amellyel gyorsan és átláthatóan lekérhetők és menthetők a pénztárgéphez kapcsolódó adatok. A program úgy készült, hogy a napi adminisztrációt egyszerűbbé tegye, csökkentse a kézi munkát, és rendezett, jól kezelhető kimenetet adjon.",
      "A szoftver fő előnye, hogy egy helyen kezeli a szükséges lekérdezéseket, a mentést és az adatfeldolgozást, így kevesebb kattintással lehet eljutni a használható eredményig. Ez különösen hasznos lehet azoknak, akik rendszeresen dolgoznak pénztárgépes adatokkal, és fontos nekik az áttekinthető, megbízható működés.",
    ],
    features: [
      "Pénztárgépes adatok lekérdezése és letöltése.",
      "Rendezett adatmentés és feldolgozás.",
      "Áttekinthető kezelőfelület a gyors napi használathoz.",
      "A munkafolyamatok egyszerűsítése, kevesebb manuális adatkezeléssel.",
      "NAV Online Pénztárgép (OPG) hiteles AEE naplóállományok letöltése, teszt és éles környezetben egyaránt.",
      "Az aláírt P7B állományokból a tényleges napló-adat automatikus kinyerése és feldolgozása.",
      "Az adatok RLB-szerű, könyvelőbarát Excel munkafüzetbe rendezve: Fejléc, Tétel, Pénztárjelentés, Forgalmi jelentés és Beállítások lapok, valamint Pénztárgép státusz és Naplóállományok.",
      "A pénztárgép AP száma és típusa, valamint a cégnév automatikus kitöltése (a saját adószám alapján).",
      "Időszak szerinti szűrés gyorsgombokkal, vagy egyetlen kattintással az „Összes elérhető” teljes tartomány letöltése.",
      "Profi Excel-formázás: valós dátum + időpont, ezres elválasztós összegek, középszürke rögzített fejléc, automatikus oszlopszélesség.",
    ],
    tiers: [
      {
        id: "orokos",
        label: "Örökös licenc",
        price: 19900,
        note: "Egyszeri díj, korlátlan és időbeli korlát nélküli felhasználás.",
        priceId: "nav_penztargep_letolto_onetime",
      },
    ],
    download: {
      fileName: "nav_online_penztargep_letolto.exe",
      storagePath: "nav-penztargep-letolto/nav_online_penztargep_letolto.exe",
    },
  },
  {
    slug: "afa-ev65-xml-generalo",
    name: "XLNT év65 ÁFA-bevallás ÁNYK XML-generáló",
    tagline: "Automatikus M-lap XML előállítás könyvelőknek — percek alatt, hibák nélkül",
    status: "available",
    priceId: "afa_ev65_xml_generalo_1_ceg",
    price: 34900,
    currency: "HUF",
    image: accountImg,
    metaTitle: "XLNT év65 ÁFA-bevallás ÁNYK XML-generáló | EXCELlent",
    metaDescription: "Automatikus M-lap XML előállítás könyvelőknek — percek alatt, hibák nélkül.",
    intro: [
      "Az xlntbi.hu év65 XML-generáló egy Windows asztali alkalmazás (önálló .exe), amely a könyvelőprogram adataiból — egyetlen kattintással — előállítja a NAV év65-ös ÁFA-bevallás M-lapjaihoz szükséges ÁNYK-kompatibilis XML-fájlt. Nincs több kézi másolás, elírási hiba vagy sorkihagyás az összezítő jelentésben.",
      "Az eszköz mindkét lapot — az alap M-02-t és a korrekciós M-02-K-t — automatikusan kitölti, beleértve az új, 2025 júliustól elérhető f1–f4 és h1–h4 oszlopokat is.",
      "A megvásárolt licenc a megrendelés évére érvényes – a szabályok évi változása miatt évente új verziót kell vásárolni.",
    ],
    features: [
      "Órák helyett percek — 100 partneres bevallás is elvégez 2-3 perc alatt.",
      "Nulla elírási hiba — a gép nem téveszt adószámot, dátumot, összeget.",
      "Mindig naprakész — az adott évi bevalláshoz igazítva, f1–f4 és h1–h4 oszlopokkal.",
      "Nem kell ÁNYK-ismeret — az XML-t csak betölti a könyvelő, nem kézzel szerkeszti.",
      "Próbálja ki kockázatmentesen — 14 napos visszatérítési garancia.",
    ],
    tiers: [
      {
        id: "1_ceg",
        label: "1 cég",
        price: 34900,
        note: "Egyetlen adószám bevallásaihoz. A megvásárolt licenc a megrendelés évére érvényes – a szabályok évi változása miatt évente új verziót kell vásárolni.",
        priceId: "afa_ev65_xml_generalo_1_ceg",
      },
      {
        id: "korlatlan",
        label: "Korlátlan",
        price: 99900,
        note: "Könyvelőirodáknak, korlátlan ügyfélszámmal. A megvásárolt licenc a megrendelés évére érvényes – a szabályok évi változása miatt évente új verziót kell vásárolni.",
        priceId: "afa_ev65_xml_generalo_korlatlan",
      },
    ],
    download: {
      fileName: "2665_XML.xlsm",
      storagePath: "afa-2665-xml-generalo/2665_XML.xlsm",
    },
  },
  {
    slug: "ugyfelkapu-totp-manager",
    name: "XLNT Ügyfélkapu+ TOTP Manager",
    tagline: "Egy helyen kezelheted az összes Ügyfélkapu+ belépési kódodat, közvetlenül Excelből",
    status: "available",
    priceId: "ugyfelkapu_totp_manager_munkahelyi_licenc",
    price: 7990,
    currency: "HUF",
    image: businessImg,
    metaTitle: "XLNT Ügyfélkapu+ TOTP Manager | EXCELlent",
    metaDescription:
      "Egy helyen kezelheted az összes Ügyfélkapu+ belépési kódodat, közvetlenül Excelből.",
    intro: [
      "Ha könyvelőként, könyvvizsgálóként vagy adótanácsadóként több ügyfél Ügyfélkapu+ fiókjához kell rendszeresen belépned, ismered a helyzetet: minden egyes alkalommal elő kell venni a telefont, megnyitni az authenticator appot, megkeresni a megfelelő fiókot, leolvasni a kódot — és imádkozni, hogy ne járjon le, mire átgépeled.",
      "Az XLNT Ügyfélkapu+ TOTP Manager ezt a napi rutint szünteti meg. Egyetlen Excel táblázatban látod az összes ügyfeled belépési adatát és az aktuálisan érvényes kódot — egy kattintással másolhatod a vágólapra.",
    ],
    features: [
      "Valós idejű TOTP kódgenerálás – másodpercenként frissülő, mindig érvényes 6 jegyű kód, nem kell telefonhoz nyúlni.",
      "Egy kattintásos másolás – felhasználónév, jelszó és TOTP kód külön-külön gombbal másolható a vágólapra.",
      "Visszaszámláló jelzőfény – zöld–sárga–piros színezéssel látod, mennyi idő van hátra a kód lejártáig.",
      "Korlátlan fiókszám – egy lapon annyi Ügyfélkapu+ fiókot kezelhetsz, amennyit csak szeretnél.",
      "Helyi adattárolás – minden adat a saját gépeden marad, jelszóval védhető Excel fájlban. Nincs felhő.",
      "Nincs telepítés – egyetlen .xlsm fájl, 32 és 64 bites Excelben is működik.",
    ],
    tiers: [
      {
        id: "munkahelyi_licenc",
        label: "Munkahelyi licenc",
        price: 7990,
        note: "Egyszeri díj, korlátlan használat, ingyenes frissítések.",
        priceId: "ugyfelkapu_totp_manager_munkahelyi_licenc",
      },
    ],
    download: {
      fileName: "UgyfelkapuTOTP.xlsm",
      storagePath: "ugyfelkapu-totp-manager/UgyfelkapuTOTP.xlsm",
    },
  },
  {
    slug: "a60-osszesito-nyilatkozat-xml",
    name: "XLNT évA60 összesítő nyilatkozat XML-generáló",
    tagline: "A60 összesítő nyilatkozat Excelből, ÁNYK-ba tölthető XML-lel és VIES-ellenőrzéssel",
    status: "available",
    priceId: "a60_osszesito_nyilatkozat_xml_1_ceg",
    price: 24900,
    currency: "HUF",
    image: controllingImg,
    metaTitle: "XLNT évA60 összesítő nyilatkozat XML-generáló | EXCELlent",
    metaDescription:
      "A60 összesítő nyilatkozat Excelből, ÁNYK-ba tölthető XML-lel és VIES-ellenőrzéssel.",
    intro: [
      "A közösségi ügyletekről az áfabevallás mellett összesítő nyilatkozatot (A60) is be kell nyújtani – és ezt az eÁFA rendszer sem váltja ki. A nyomtatvány ÁNYK-ban való kitöltése azonban lassú, a partnerek közösségi adószámát külön kellene ellenőrizni, és könnyű elvéteni a helyesbítéseket.",
      "Az évA60 XML ezt a munkát teszi gyorsabbá és biztonságosabbá: a tételeket egy jól átlátható Excel-táblázatba viszi be, a program pedig legenerálja belőle az ÁNYK-ba tölthető nyomtatványt. Nincs kényszer, nincs felesleges kör – csak egy eszköz, amelyik leveszi a válláról a mechanikus részt.",
      "A megvásárolt licenc a megrendelés évére érvényes – a szabályok évi változása miatt évente új verziót kell vásárolni.",
    ],
    features: [
      "Teljes A60 kitöltés a mind a négy laptípushoz (01 termékértékesítés, 02 termékbeszerzés, 03 szolgáltatásnyújtás, 04 szolgáltatás igénybevétele), egyetlen áttekinthető táblázatban.",
      "XML-export közvetlenül az ÁNYK-ba tölthető formátumban – a kézi átgépelés kiváltására.",
      "Beépített VIES-ellenőrzés a partnerek közösségi adószámára: a program visszaadja az érvényességet, a cégnevet és a címet, így a hibás adószámok még beadás előtt kiderülnek.",
      "Helyesbítés-támogatás – eredeti és helyesbítő (T/U) tételek, egyedi jelölés és a helyesbítés okainak kezelése, hogy az utólagos módosítások is szabályosak maradjanak.",
      "65 – A60 egyeztetés a 65-ös áfabevallás és az A60 összevetéséhez, hogy a két adatszolgáltatás konzisztens legyen.",
      "MNB-árfolyamok és teljesítésiidőpont-kalkulátor a határidők és a devizás tételek pontos kezeléséhez.",
      "Könnyű indulás beépített használati útmutatóval és gyakorló változatokkal – a betanulás így néhány perc.",
    ],
    tiers: [
      {
        id: "1_ceg",
        label: "1 cég",
        price: 24900,
        note: "Egyetlen adószám nyilatkozataihoz. A megvásárolt licenc a megrendelés évére érvényes – a szabályok évi változása miatt évente új verziót kell vásárolni.",
        priceId: "a60_osszesito_nyilatkozat_xml_1_ceg",
      },
      {
        id: "konyveloiroda_korlatlan",
        label: "Könyvelőiroda / korlátlan",
        price: 59900,
        note: "Korlátozás nélkül, bármennyi ügyfélre. A megvásárolt licenc a megrendelés évére érvényes – a szabályok évi változása miatt évente új verziót kell vásárolni.",
        priceId: "a60_osszesito_nyilatkozat_xml_konyveloiroda_korlatlan",
      },
    ],
    download: {
      fileName: "26A60_XML.xlsm",
      storagePath: "a60-osszesito-nyilatkozat-xml/26A60_XML.xlsm",
    },
  },
  {
    slug: "adofolyoszamla-egyezteto",
    name: "XLNT Adófolyószámla egyeztető",
    tagline:
      "Excel + VBA eszköz könyvelőknek · a NAV adófolyószámla és a főkönyv percek alatt egyeztetve",
    status: "available",
    priceId: "adofolyoszamla_egyezteto_1_ceg",
    price: 9900,
    currency: "HUF",
    image: auditImg,
    metaTitle: "XLNT Adófolyószámla egyeztető | EXCELlent",
    metaDescription:
      "NAV- és önkormányzati adófolyószámla egyeztetése a főkönyvvel Excelben, XML-, XLSX- és PDF-importtal, fordulónapi korrekcióval, felhő és telepítés nélkül.",
    intro: [
      "A zárás egyik visszatérő, időrabló feladata az adófolyószámla és a főkönyv összevetése. Ez az eszköz beolvassa a NAV kivonatot, kigyűjti a főkönyvi egyenlegeket, és adónemenként megmutatja, hol tér el a kettő – egyetlen Excel munkafüzetben, telepítés és felhő nélkül.",
      "A NAV folyószámla mellett az önkormányzati (helyi iparűzési adó, késedelmi pótlék) egyeztetést is támogatja. Nincs havidíjas platform, nincs adatfeltöltés idegen szerverre: a fájl az Ön gépén marad, a saját könyvelési adataival dolgozik.",
      "A NAV ügyfélportálról vagy az eBEV-ről letöltött adófolyószámla-kivonatot közvetlenül beolvassa: a tételes fszlaKivonat XML-t és a NAV XLSX exportot egyaránt. Automatikusan elkészíti az összesítő, az adónemenkénti és a tételes lapokat, valamint a kódlistát. Új beolvasáskor a korábbi lapok maguktól törlődnek, így nem keverednek az időszakok.",
    ],
    features: [
      "NAV-kivonat beolvasása XML-ből vagy XLSX-ből; automatikus összesítő, adónemenkénti és tételes munkalapokkal.",
      "Rugalmas főkönyvi import bármely könyvelőprogram Excel- vagy CSV-exportjából, oszlopszerepek egyszerű kijelölésével.",
      "Két főkönyvi forrás: a program főkönyvi kivonatból vagy az összes kartonból dolgozik, és üres forrás esetén automatikusan a másikkal próbálkozik.",
      "Pontos vagy számlaszámkezdet szerinti egyezés, például a 473-as számlacsoport 4731 és 4732 alszámláinak összevonásával.",
      "A NAV- és főkönyvi egyenlegek egymás melletti összevetése, a fordulónap utáni befizetések és kiutalások korrekciójával.",
      "A nem nulla eltérések automatikus, piros kiemelése; az egyeztetés akkor is lefut, ha csak az egyik adatforrás áll rendelkezésre.",
      "Gyárilag kitöltött, szabadon módosítható adónem–főkönyvi számla hozzárendelés a követelés- és kötelezettségoldal kezeléséhez.",
      "Önkormányzati egyeztetés a helyi iparűzési adóhoz és a késedelmi pótlékhoz.",
      "Végigvezetett folyamat egyetlen Vezérlő lapon, cégnévvel, fordulónappal, Ft/eFt mértékegységgel, forrás- és egyezésbeállításokkal.",
      "Helyi, nyílt Excel-megoldás: nincs felhő vagy adattovábbítás, a képletek láthatók és a munkafüzet testre szabható.",
      "A fájlválasztás a program mappájából indul, és hálózati (UNC) meghajtón is használható.",
    ],
    why: "Az eszköz egyetlen, ellenőrizhető Excel-folyamatba rendezi a NAV-kivonat, a főkönyv és az önkormányzati adók egyeztetését. Nem kötődik egyetlen könyvelőprogramhoz sem, a saját gépen tartja az adatokat, és a mintaadatokon az adónem-egyenlegek pontosan egyeznek a NAV végösszegével.",
    tiers: [
      {
        id: "1_ceg",
        label: "1 cég",
        price: 9900,
        note: "Egyetlen cég egyeztetéséhez.",
        priceId: "adofolyoszamla_egyezteto_1_ceg",
      },
      {
        id: "konyveloiroda",
        label: "Könyvelőiroda",
        price: 34900,
        note: "Az iroda teljes ügyfélkörére.",
        priceId: "adofolyoszamla_egyezteto_konyveloiroda",
      },
      {
        id: "orokos",
        label: "Örökös",
        price: 79900,
        note: "Időbeli korlát nélkül, korlátlan felhasználással.",
        priceId: "adofolyoszamla_egyezteto_orokos",
      },
    ],
    download: {
      fileName: "XLNT_Adofolyoszamla_egyezteto.xlsm",
      storagePath: "adofolyoszamla-egyezteto/XLNT_Adofolyoszamla_egyezteto.xlsm",
    },
  },
  {
    slug: "nav-torzsszam-partnerellenorzo",
    name: "XLNT NAV Törzsszám- és Partnerellenőrző",
    tagline: "Excel munkafüzet makróval – adószám-ellenőrzés, EU VIES és cégkeresés egy helyen",
    status: "available",
    priceId: "nav_torzsszam_partnerellenorzo_egygepes_licenc",
    price: 19900,
    currency: "HUF",
    image: biImg,
    metaTitle: "XLNT NAV Törzsszám- és Partnerellenőrző | EXCELlent",
    metaDescription:
      "Excel munkafüzet makróval – adószám-ellenőrzés, EU VIES és cégkeresés egy helyen.",
    intro: [
      "Ha könyvelőként vagy vállalkozóként naponta ellenőriz partnereket, ezt a munkát ma jellemzően három különböző weboldalon kattintgatva végzi el. Ez a munkafüzet mindhármat egy Excel-táblába hozza: a NAV Online Számla rendszer hivatalos adószám-ellenőrzését, az Európai Bizottság VIES szolgáltatását, és – opcionálisan – a cégnév alapján történő keresést.",
      "Nem egy újabb havidíjas felhőszolgáltatás. Egyetlen Excel-fájl, amit letölt, kitölt, és onnantól a saját gépén dolgozik vele. Tömegesen is: egy oszlopba beírja a törzsszámokat, elindítja, és megkapja az eredményt.",
    ],
    features: [
      "Megkapja: a törzsszám létezik-e a NAV nyilvántartásában, és érvényes-e az adószám.",
      "a teljes 11 jegyű adószámot, formázva is (pl. 32305964-2-43).",
      "az adózó teljes és rövidített nevét, szervezeti formáját.",
      "az ÁFA-kód jelentését magyarul, a megyekódot, az áfacsoport-tagságot.",
      "a székhelyet, és külön lapon minden telephelyet és fióktelepet.",
      "helyi ellenőrző számjegy (CDV) vizsgálatot – hálózat nélkül is kiszűri az elgépelést.",
      "Megkapja: érvényes-e a közösségi adószám, mi a cég neve és címe.",
      "Megkapja: keresés cégnév, adószám vagy cégjegyzékszám alapján, elírásbarát módban is.",
      "a teljes adatlapot: 11 jegyű adószám, cégforma, bontott cím, cégjegyzékszám, statisztikai számjel, állapot.",
    ],
    tiers: [
      {
        id: "egygepes_licenc",
        label: "Egygépes licenc",
        price: 19900,
        note: "Egyéni könyvelőnek vagy egy vállalkozásnak, egy munkaállomásra.",
        priceId: "nav_torzsszam_partnerellenorzo_egygepes_licenc",
      },
      {
        id: "konyveloirodai_licenc",
        label: "Könyvelőirodai licenc",
        price: 49900,
        note: "Az iroda összes gépére, létszámkorlát nélkül.",
        priceId: "nav_torzsszam_partnerellenorzo_konyveloirodai_licenc",
      },
    ],
    download: {
      fileName: "Adoszam_ellenorzo.xlsm",
      storagePath: "nav-torzsszam-partnerellenorzo/Adoszam_ellenorzo.xlsm",
    },
  },
  {
    slug: "berszamfejto",
    name: "XLNT Bérszámfejtő",
    tagline: "Excel-alapú bérszámfejtés ÁNYK-exporttal – mikro- és kisvállalkozásoknak",
    status: "available",
    priceId: "berszamfejto_alap",
    price: 24900,
    currency: "HUF",
    image: officeImg,
    metaTitle: "XLNT Bérszámfejtő | EXCELlent",
    metaDescription: "Excel-alapú bérszámfejtés ÁNYK-exporttal – mikro- és kisvállalkozásoknak.",
    intro: [
      "Havonta ugyanaz a kör: kiszámolni a bruttót, a kedvezményeket, a járulékokat – aztán kézzel átpötyögni a számokat az ÁNYK 08-as bevallásába. A XLNT Bérszámfejtő mindkét lépést leveszi a válláról: egy ismerős Excel-munkafüzetben számfejt, majd egyetlen gombnyomással előállítja az ÁNYK-ba importálható XML-t.",
      "A havi összesítő lapon egyetlen legördülő menüvel váltja a hónapot, és azonnal ott van minden szám, amit a 08-as bevallás kér – ugyanezekből dolgozik az exportáló makró is.",
    ],
    features: [
      "12 havi számfejtő lap – dolgozónként bruttó bér, SZJA-alap, levont SZJA, TB-járulék, nettó bér és munkáltatói szocho, automatikusan.",
      "Törvény szerinti időarányosítás – hó közbeni be- vagy kilépésnél az Mt. 136. § (3) bekezdése szerint arányosítja a havi alapbért, a munkaszüneti napok figyelembevételével.",
      "Betegszabadság és táppénz – a betegszabadságra automatikusan a távolléti díj 70%-át számolja, követi az éves 15 munkanapos keretet, és helyesen kezeli a kifizetőhelyi táppénz közterheit (SZJA igen, járulék és szocho nem), valamint a munkáltatói 1/3 táppénz-hozzájárulást.",
      "Minden fontos kedvezmény – 25 év alatti fiatalok kedvezménye, első házasok kedvezménye, családi kedvezmény és a családi járulékkedvezmény, az aktuális évi értékhatárokkal.",
      "Béren kívüli és egyes meghatározott juttatások – az Szja tv. 71. §-a szerinti SZÉP-kártya a rekreációs keretfigyeléssel, a keret feletti rész automatikus átsorolásával a 70. § szerinti, 1,18-as szorzós adózásba.",
      "Egygombos ÁNYK-export – a makró a kiválasztott hónapból elkészíti a 2608A főlapot és a dolgozónkénti 2608M lapokat tartalmazó XML-t, akár egyből el is indítja az ÁNYK-t.",
      "Szabadság-nyilvántartás – az éves keretet a Munka törvénykönyve szerint számolja (alapszabadság + életkori és gyermekek utáni pótszabadság, év közbeni belépésnél arányosítva), és követi a maradványt.",
    ],
    tiers: [
      {
        id: "alap",
        label: "Alap",
        price: 24900,
        note: "Egy cég bérszámfejtéséhez. A megvásárolt licenc a megrendelés évére érvényes – a szabályok évi változása miatt évente új verziót kell vásárolni.",
        priceId: "berszamfejto_alap",
      },
      {
        id: "konyveloi",
        label: "Könyvelői",
        price: 74900,
        note: "Könyvelőirodáknak, korlátlan ügyfélszámmal. A megvásárolt licenc a megrendelés évére érvényes – a szabályok évi változása miatt évente új verziót kell vásárolni.",
        priceId: "berszamfejto_tobbceges",
      },
    ],
    download: {
      fileName: "Berszamfejto.xlsm",
      storagePath: "berszamfejto-2026/Berszamfejto_2026.xlsm",
    },
  },
  {
    slug: "utalasi-csomag-keszito",
    name: "XLNT Banki Utalási Csomag Készítő Excelben",
    tagline: "A havi utalásait Excelből, egyetlen gombnyomással – gépelés és elütés nélkül",
    status: "available",
    priceId: "utalasi_csomag_keszito_egygepes_licenc",
    price: 19900,
    currency: "HUF",
    image: utalasiImg,
    metaTitle: "XLNT Banki Utalási Csomag Készítő Excelben | EXCELlent",
    metaDescription:
      "A havi utalásait Excelből, egyetlen gombnyomással – gépelés és elütés nélkül.",
    intro: [
      "Ha havonta több partnernek utal, ismeri az egyhangú munkát: minden tételt egyesével begépelni a netbankba, számlaszámot és összeget figyelve. Ez az Excel-eszköz ezt veszi le a válláról. Ön egy áttekinthető táblázatba viszi a tételeket, a program pedig kész banki importfájlt készít belőle – amit már csak be kell töltenie a netbankba, ellenőriznie és aláírnia.",
      "A sárgával jelölt cellákba írja a tételeket – partnerenként egy sor. A táblázat összesíti a tételszámot és a végösszeget, így export előtt azonnal látja, mit küld.",
      "A megbízó adatait (név, számlaszám, alapértelmezett értéknap) egyszer adja meg a Beállítások lapon – minden későbbi export ezekből dolgozik. A csoportos átutaláshoz szükséges azonosítókat is itt állítja be.",
    ],
    features: [
      "Háromféle szabványos banki formátum: forint átutalás (*.HUF), csoportos átutalás (*.CAT) és MultiCash (*.UNG).",
      "Eseti és napközbeni forint átutalás, tételenkénti VIBER-jelöléssel.",
      "Csoportos átutalási állomány bérutaláshoz, akár több száz tétellel.",
      "Beépített ellenőrzések: számlaszám-hossz és -helyesség (CDV), összeg, értéknap és közlemény – a hibás tételt exportálás előtt jelzi.",
      "Tételszám és végösszeg megerősítése minden fájlkészítés előtt.",
      "16 jegyű számlaszám automatikus kiegészítése, kötőjeles beírás támogatása.",
      "Ékezetes partnernevek helyes kezelése a bankok által várt kódolással.",
    ],
    tiers: [
      {
        id: "egygepes_licenc",
        label: "Egygépes licenc",
        price: 19900,
        note: "Egyszeri díj, egy munkaállomásra.",
        priceId: "utalasi_csomag_keszito_egygepes_licenc",
      },
      {
        id: "irodai_licenc_5_gepig",
        label: "Irodai licenc (5 gépig)",
        price: 34900,
        note: "Egyszeri díj, akár öt gépre.",
        priceId: "utalasi_csomag_keszito_irodai_licenc_5_gepig",
      },
    ],
    download: {
      fileName: "Utalasi_csomag_keszito.xlsm",
      storagePath: "utalasi-csomag-keszito/Utalasi_csomag_keszito.xlsm",
    },
  },
  {
    slug: "beszamolo",
    name: "XLNT Beszámoló",
    tagline:
      "Éves beszámoló, kiegészítő melléklet, OBR-fájl és adóbevallások — egyetlen Excel-fájlban",
    status: "available",
    priceId: "beszamolo_egy_ceg",
    price: 24900,
    currency: "HUF",
    image: beszamoloImg,
    metaTitle: "XLNT Beszámoló | EXCELlent",
    metaDescription:
      "Éves beszámoló, kiegészítő melléklet, OBR-fájl és adóbevallások — egyetlen Excel-fájlban.",
    intro: [
      "A zárási szezonban ritkán a szakmai döntés viszi el az időt. Az idő nagy része az adatok mozgatásával megy el: a főkönyvből a mérlegbe, a mérlegből az adószámításba, onnan a bevallásokba, majd vissza a kiegészítő mellékletbe. És minden egyes átvezetésnél ott a kérdés, hogy tényleg egyezik-e minden mindennel.",
      "Ez a fájl ezt a láncot kapcsolja össze. A főkönyvi kivonatot egyszer tölti fel, a többi — a beszámoló, a kiegészítő melléklet, az OBR-fájl, a társasági adó vagy KIVA bevallás és a helyi iparűzési adó bevallás — ugyanabból az adatállományból készül. Így egymással is, és a főkönyvvel is egyezik.",
      "Nem veszi át a könyvelő szakmai döntéseit, és nem is akarja: minden számítás nyitott, minden cella követhető, minden besorolás felülírható. Azt a munkát veszi le a válláról, ami mechanikus.",
      "A megvásárolt licenc a megrendelés évére érvényes beszámoló-verzióra vonatkozik. Mivel a hatályos szabályok és a beküldési űrlapok évente változhatnak, a programból minden évben frissített változat készül — az új évi beszámoló elkészítéséhez az aktuális évhez tartozó verziót külön meg kell vásárolni.",
    ],
    features: [
      "Főkönyvi kivonat beolvasása külön import lapokra: tárgyév, előző év, és egy harmadik oszlop (például évközi vagy csoportszintű adat).",
      "Automatikus besorolás mérleg- és eredménykimutatás-sorokra, saját mapping-lapok alapján — a besorolás bármikor felülírható, az átsorolás nem igényel képletírást.",
      "Mérlegleltár és Eredménykimutatás leltár: minden beszámolósor mögött ott van a főkönyvi alátámasztás, soronként.",
      "Mérleg és eredménykimutatás nyomtatható, közzétételre kész formában.",
      "Fedlap és üzleti jelentés külön munkalapon.",
      "Teljes szöveges kiegészítő melléklet, a cég adataival automatikusan feltöltve; a szövegtörzs szabadon szerkeszthető.",
    ],
    tiers: [
      {
        id: "egy_ceg",
        label: "Céges licenc",
        price: 24900,
        note: "Egyetlen adószámhoz kötve. A megvásárolt licenc a megrendelés évére érvényes – a szabályok évi változása miatt évente új verziót kell vásárolni.",
        priceId: "beszamolo_egy_ceg",
      },
      {
        id: "konyveloiroda",
        label: "Könyvelőiroda",
        price: 44900,
        note: "Adószám-korlátozás nélkül, korlátlan számú cégre. A megvásárolt licenc a megrendelés évére érvényes – a szabályok évi változása miatt évente új verziót kell vásárolni.",
        priceId: "beszamolo_konyveloiroda",
      },
    ],
    download: {
      fileName: "XLNT_Beszamolo.xlsm",
      storagePath: "beszamolo-2025/XLNT_Beszamolo_2025.xlsm",
    },
  },
  {
    slug: "cegkivonat-excel-konverter",
    name: "XLNT Cégkivonat → Excel konverter",
    tagline: "Cégkivonat, NAV-adatlap és OPTEN-dokumentum – egy kattintással, rendezett Excel-táblázatban",
    status: "available",
    priceId: "cegkivonat_excel_konverter_orokos_licenc",
    price: 14900,
    currency: "HUF",
    image: cegkivonatExcelImg,
    metaTitle: "XLNT Cégkivonat → Excel konverter | EXCELlent",
    metaDescription:
      "Cégkivonat, NAV-adatlap és OPTEN-dokumentum PDF-ből rendezett Excelbe: több fájl egyszerre, DigitAudit-lap, OCR. Önálló Windows-program, feltöltés nélkül.",
    intro: [
      "Ha másoltál már be kézzel egy cégkivonatot Excelbe, tudod, mennyi idő. Ez a program a PDF-ből automatikusan kinyeri az összes adatot, és rendezett, azonnal használható Excel-fájlt készít belőle – akár egyszerre több dokumentumból és több cégről.",
      "Nem kell hozzá internet, fiók vagy feltöltés: a PDF a te gépeden marad, a feldolgozás is ott történik. Ez ügyféladatoknál a titoktartás és a GDPR szempontjából is fontos.",
    ],
    features: [
      "Ismert dokumentum: e-cégjegyzék.hu – Tárolt cégkivonat. Szöveges és szkennelt, képként mentett PDF is: a program szövegfelismeréssel (OCR) olvassa. Ügyvezetők és más képviselők tisztséggel, tagok, tevékenységi körök, bankszámlák, telephelyek, könyvvizsgálók.",
      "Ismert dokumentum: NAV – Szervezet adatai és Szervezet törzsadat-lekérdezés. Adózási adatok, minősítés, tulajdonosok, tevékenységek, címek, számlaszámok, jogelődök, képviselők, könyvvizsgálók, kapcsolt vállalkozások – a több sorra tört cégneveket is egyben.",
      "Ismert dokumentum: OPTEN – cégkivonat és cégadatlap. Alapadatok, tevékenységi körök, tagok, ügyvezetők, és a pénzügyi modul külön Excel-lapon: több év mérleg- és eredménysorai, valamint mutatók (eladósodottság, likviditási gyorsráta, árbevétel-arányos eredmény, ROE).",
      "Ismert dokumentum: OPTEN – cégriport (magyar és angol nyelvű). Állapot és jelzések, kockázati besorolás, hatályos és 2 éven belüli pozitív, negatív és egyéb információk, tulajdonosok a befolyás mértékével, cégjegyzésre jogosultak, kapcsolt vállalkozások, OPTEN gyorsjelentés.",
      "Minden adat egy helyen – cégnév, székhely, adószám, ügyvezetők, tagok, tevékenységi körök, bankszámlák, telephelyek, szekciókra bontva, áttekinthető lapokon.",
      "Több PDF egyszerre, cégenként összefésülve – a tallózóban több fájl is kijelölhető. Ha ugyanarról a cégről több forrás van (például cégkivonat, NAV-adatlap és OPTEN-dokumentum), a program az adószám alapján egy adatsorba fésüli őket, és mezőnként jelzi, melyik adat honnan származik.",
      "DigitAudit „Cégadatok” lap – egy jelölőnégyzettel a munkafüzet elejére kerül a DigitAudit „Cégadatok” ablakának összes mezője, lapról lapra, mezőnként átmásolható formában, forrásjelöléssel.",
      "Javaslat a könyvvizsgálói kockázatfelméréshez – ha OPTEN cégriport is van, a DigitAudit-lap tényszerű, ellenőrizendő megjegyzést javasol a tulajdonosi szerkezetről, a finanszírozásról és a pénzügyi teljesítményről.",
      "Számoláshoz kész Excel – a dátumok valódi dátumként, a pénzügyi összegek ezres tagolással, számként kerülnek a táblába, így azonnal lehet velük szűrni, rendezni és számolni.",
      "Szkennelt PDF is megy – a képként mentett cégkivonatot is kiolvassa magyar nyelvű szövegfelismeréssel. Ha a gépen ehhez hiányzik valami, a program lépésről lépésre leírja, mit kell telepíteni, és az útmutatót fájlba is menti.",
      "Háromféle Excel-tartalom – strukturált adatlapok, a PDF teljes tartalmát oldalhűen megőrző „Teljes szöveg” lap, vagy mindkettő egy fájlban.",
      "Egyszerű kezelés – tallózd ki a PDF-et, a kimeneti fájlnév magától kitöltődik, egy gombnyomás, és kész. Parancssorból egész mappa is feldolgozható egy lépésben.",
      "Egyszeri vásárlás – egyszeri összegért korlátlan számú fájl alakítható át.",
    ],
    why: "Könyvelőknek, könyvvizsgálóknak, ügyvédi irodáknak, cégalapítással és hitelezéssel foglalkozó tanácsadóknak – mindenkinek, aki rendszeresen dolgozik magyar cégkivonatokkal, NAV- és OPTEN-dokumentumokkal, és szeretné megspórolni a kézi adatbevitelt. Ugyanez a feldolgozó motor dolgozik az XLNT Könyvvizsgálat program cégadat-moduljában is. Technikai részletek: önálló Windows-program (.exe), telepítés nélkül futtatható, Pythont vagy más előzetes szoftvert nem igényel. A szöveges PDF-ekhez (e-cégjegyzék, NAV, OPTEN) semmi más nem kell. Szkennelt PDF-hez a programba épített vagy a gépre telepített Tesseract szövegfelismerő szükséges; ennek telepítéséhez a program részletes útmutatót ad. A frissítésekről és az új formátumok támogatásáról értesítjük vásárlóinkat.",
    tiers: [
      {
        id: "orokos_licenc",
        label: "Örökös licenc",
        price: 14900,
        note: "Egyszeri vásárlás, korlátlan, örökös felhasználási jog.",
        priceId: "cegkivonat_excel_konverter_orokos_licenc",
      },
    ],
    download: {
      fileName: "cegkivonat.exe",
      storagePath: "cegkivonat-excel-konverter/cegkivonat.exe",
    },
  },
  {
    slug: "havi-riport",
    name: "XLNT Havi Riport",
    tagline: "Teljes havi pénzügyi riportcsomag könyvelőknek – egyetlen Excelben",
    status: "available",
    priceId: "havi_riport_egyszeri_licenc",
    price: 49900,
    currency: "HUF",
    image: calcImg,
    metaTitle: "XLNT Havi Riport | EXCELlent",
    metaDescription: "Teljes havi pénzügyi riportcsomag könyvelőknek – egyetlen Excelben.",
    intro: [
      "Egy import, több mint 25 kész riportlap. Betöltöd a könyvelőprogram főkönyvi kivonatát vagy kartonját, megnyomsz egy gombot, és a munkafüzet feltölti a mérleget, az eredménykimutatást (éves, egyszerűsített és havi bontásban), a cash flow-t, a vevő- és szállítókorosítást, az ÁFA-összesítőt, a dashboardot és a kiegészítő melléklet részletezőit – mindezt a saját géped Exceljében, adatkapcsolat és havidíj nélkül.",
      "Egyetlen gombbal legenerálja a Magyar Könyvvizsgálói Kamara AuditXML2 (v1.0.23.0) adatexport-fájlját a főkönyvi tételekből. A generátor a kamara hivatalos XSD-sémájához igazítva ellenőrzi az adatokat (adószám, pénznem, dátumok, mezőhosszak), és BOM nélküli UTF-8 fájlt ír – amit a kamarai ellenőrző is hibátlannak fogad el.",
    ],
    features: [
      "Mérleg és eredménykimutatás — éves, egyszerűsített és teljes havi bontásban, külön lapokon – a havi oszlopok összege mindig kiadja az éves zárót.",
      "Cash flow — a számviteli törvény 7. melléklete szerinti szerkezetben, kézi korrekciós lehetőséggel, havi bontással is.",
      "Vevő- és szállítókorosítás — korosztályok szerint, plusz a Top10 legnagyobb és a Top10 legrégebben lejárt tétel kiemelve.",
      "ÁFA-összesítő és tagi kölcsön — külön lapokon, a folyószámlákból.",
      "Pénzügyi elemzés — bevételi és költségstruktúra arányokkal, valamint kulcsmutatók: eredményhányad, költségarány, likviditás, saját tőke arány.",
      "Költség-anomáliák — automatikusan jelzi a kiugró tételeket (átlag + 2 szórás) és a hiányzó hónapokat (elmaradt rendszeres költség), KRITIKUS / FIGYELMEZTETÉS súlyozással – segít elkapni a könyvelési hibákat és a hiányzó bizonylatokat.",
      "Befektetési tükör — immateriális javak és tárgyi eszközök mozgástáblája (nyitó bruttó, növekedés, csökkenés, écs, nettó) a kiegészítő melléklet szerkezetében.",
      "Saját tőke mozgástábla, időbeli elhatárolások, egyéb követelések/kötelezettségek — az utóbbinál külön jelölve, mi került átsorolásra.",
      "Szerkeszthető sorterv — a mérleg- és eredménysorokat a saját számlatükrödhöz igazíthatod – nincs beégetett számlakiosztás.",
      "Nyers import bármely programból — RLB, Kulcs-Soft, Novitax és társai exportját változatlanul beolvashatod, onnan képlettel viszed át.",
    ],
    tiers: [
      {
        id: "egyszeri_licenc",
        label: "Egyszeri licenc",
        price: 49900,
        note: "Örökös használat, 1 munkaállomás.",
        priceId: "havi_riport_egyszeri_licenc",
      },
      {
        id: "eves_licenc",
        label: "Éves licenc",
        price: 29900,
        note: "Éves frissítésekkel, jogszabálykövetéssel.",
        priceId: "havi_riport_eves_licenc",
      },
    ],
    download: {
      fileName: "XLNT_Havi_Riport.xlsm",
      storagePath: "havi-riport/XLNT_Havi_Riport.xlsm",
    },
  },
  {
    slug: "havi-riport-en",
    name: "XLNT Monthly Report (English)",
    tagline: "Complete monthly financial reporting pack for accountants – in a single Excel file",
    status: "available",
    priceId: "monthly_report_en_egyszeri_licenc",
    price: 74900,
    currency: "HUF",
    image: biImg,
    metaTitle: "XLNT Monthly Report (English) | EXCELlent",
    metaDescription:
      "Monthly financial reporting pack for accountants: 24 report sheets, dashboard, cash flow, aging and MKVK AuditXML2 export from one import.",
    intro: [
      "One import, 24 finished report sheets and an audit export. Load the trial balance or itemised general ledger from your accounting software, press a button, and the workbook produces the balance sheet, income statement, cash flow, filterable trial balance, customer and supplier aging, payment behaviour analysis, bank and petty cash reports, VAT summary, member loan statement, financial analysis, cost anomalies, liquidity balance sheets, dashboard and notes-to-the-accounts detail sheets. Everything runs in Excel on your own machine, with no data connection or monthly fee.",
      "The dashboard brings together eight key indicators, monthly domestic and export revenue, and the TOP 5 customers and suppliers. From ledger entries and the company details on the Settings sheet, the workbook also generates the Chamber of Hungarian Auditors' MKVK AuditXML2 (v1.0.23.0) export, validates its fields and writes a UTF-8 file without a BOM.",
    ],
    features: [
      "Dashboard — eight key indicators, domestic and export revenue by month, and TOP 5 customers and suppliers from a single import.",
      "Balance sheet and income statement — Hungarian format A in simplified, annual and monthly versions, with reconciliation checks and unmapped-account warnings.",
      "Cash flow — Annex 7 structure with calculated, manual correction and total columns, plus a monthly breakdown reconciled to the actual change in cash.",
      "Trial balance — filterable account-class and group subtotals with expandable sections and AutoFilter.",
      "Customer and supplier aging — age-bucket summaries, partner matrices, TOP 10 largest and longest-overdue items, and full open-item lists.",
      "Payment behaviour — average delay, on-time payment rate, payment categories and problem-partner ratings for customers and suppliers.",
      "Bank, petty cash and VAT — account balances and monthly movements; negative cash alerts and a monthly VAT position broken down by rate.",
      "Member loans, financial analysis and cost anomalies — itemised loan movements, profit and liquidity ratios, monthly trends, outliers and missing recurring costs.",
      "Liquidity balance sheets — 4-, 5- and 7-level versions together with an automatic assessment and cash, quick and current ratios.",
      "Notes-to-the-accounts schedules — fixed asset roll-forward, equity movement, accruals and deferrals, and other receivables and payables.",
      "Import and customise — xlsx or csv from accounting software, editable row plans and account prefixes on the Settings sheet; a single macro refreshes the reports.",
      "MKVK AuditXML2 export — validated ledger data in UTF-8 format, ready for the Chamber of Hungarian Auditors' checker.",
    ],
    why: "One-time or annual licence – no monthly fee or per-report charge. Work in Excel on your own machine without a cloud connection, keep your data with you, and set up the row plan once for repeat monthly reporting. Office / multiple PCs: ask for a custom quote based on the number of users.",
    tiers: [
      {
        id: "egyszeri_licenc",
        label: "One-time licence",
        price: 74900,
        note: "Perpetual use, 1 workstation.",
        priceId: "monthly_report_en_egyszeri_licenc",
      },
      {
        id: "eves_licenc",
        label: "Annual licence",
        price: 49900,
        note: "With annual updates and legal-compliance upkeep.",
        priceId: "monthly_report_en_eves_licenc",
      },
    ],
    download: {
      fileName: "MonthlyReport-4.xlsm",
      storagePath: "havi-riport-en/XLNT_Monthly_Report_EN.xlsm",
    },
  },
  {
    slug: "kamatlekerdezo-potlekszamito",
    name: "XLNT Kamatlekérdező és Pótlékszámító",
    tagline: "Késedelmi pótlék, önellenőrzési pótlék és kamatszámítás naponkénti kamattáblával",
    status: "available",
    priceId: "kamatlekerdezo_potlekszamito_egy_adoszam",
    price: 7900,
    currency: "HUF",
    image: kamatlekerdezoImg,
    metaTitle: "XLNT Kamatlekérdező és Pótlékszámító | EXCELlent",
    metaDescription:
      "Késedelmi pótlék, önellenőrzési pótlék és kamatszámítás naponkénti kamattáblával.",
    intro: [
      "Ha könyvelőként vagy adótanácsadóként dolgozik, valószínűleg Ön is ismeri a helyzetet: egy késedelmi pótlék vagy önellenőrzési pótlék kiszámításához előbb elő kell keresni az adott időszakban érvényes jegybanki alapkamatot, majd napra pontosan végigszámolni a törvényi képletet. Ez a munkafüzet ezt a lépést veszi le a válláról.",
      "Nem varázslatot ígérünk, hanem egy jól átlátható, ellenőrizhető eszközt: minden érték mögött ott a forrás és a jogszabályi hivatkozás. Nézze meg nyugodtan, és döntse el Ön, hogy beilleszthető-e a munkájába.",
    ],
    features: [
      "Naponkénti kamattábla 2020. január 1-jétől a mai napig (és előre is): az év minden napjára kiolvasható az érvényes kamatláb, nem csak tól–ig időszakokra.",
      "Öt kamat- és pótléktípus egy helyen: MNB jegybanki alapkamat, NAV késedelmi pótlék (napi mértékkel), önellenőrzési pótlék (alap és ismételt), Ptk. szerinti késedelmi kamat, valamint EURIBOR 1/3/6/12 hó.",
      "Külön számoló lapok: elég beírni a tól–ig időszakot és az összeget, és azonnal megkapja az arra az időszakra esedékes kamatot vagy pótlékot.",
      "Jövőbeli időpont is megadható — a jövőre eső napokra a program a jelenlegi (utolsó ismert) kamatlábbal számol.",
      "Jogszabályi pontosság: az Art. 209. § és 212. §, valamint a Ptk. 6:48. § és 6:155. § szerinti számítás, a napi mérték három tizedesjegyre csonkolva, ahogy a törvény előírja.",
      "Egygombos frissítés: az MNB alapkamat és az EURIBOR internetről tölthető — VBA makróval vagy Power Query-vel.",
      "Átlátható forrásmegjelölés: minden naphoz látszik, hogy tény- vagy jövőbeli (a mai napon túli) érték.",
    ],
    tiers: [
      {
        id: "egy_adoszam",
        label: "Egy adószám",
        price: 7900,
        note: "Egyéni vállalkozó vagy egyetlen cég saját könyvelése.",
        priceId: "kamatlekerdezo_potlekszamito_egy_adoszam",
      },
      {
        id: "konyveloiroda",
        label: "Könyvelőiroda",
        price: 24900,
        note: "Egy iroda, korlátlan ügyfél és adószám.",
        priceId: "kamatlekerdezo_potlekszamito_konyveloiroda",
      },
      {
        id: "korlatlan",
        label: "Korlátlan",
        price: 49900,
        note: "Több telephely / hálózat, vagy viszonteladói felhasználás.",
        priceId: "kamatlekerdezo_potlekszamito_korlatlan",
      },
    ],
    download: {
      fileName: "Kamatlekerdezo_2020-2030.xlsm",
      storagePath: "kamatlekerdezo-potlekszamito/Kamatlekerdezo_2020-2030.xlsm",
    },
  },
  {
    slug: "utnyilvantartas-kikuldetesi-rendelveny",
    name: "XLNT Útnyilvántartás és Kiküldetési rendelvény",
    tagline:
      "Saját gépjárműves és kiküldetéses elszámolás a hatályos magyar szabályok szerint, magyarul és angolul",
    status: "available",
    priceId: "utnyilvantartas_kikuldetesi_rendelveny_1_eves_ceges_licenc",
    price: 12900,
    currency: "HUF",
    image: businessImg,
    metaTitle: "XLNT Útnyilvántartás és Kiküldetési rendelvény | EXCELlent",
    metaDescription:
      "Saját gépjárműves és kiküldetéses elszámolás a hatályos magyar szabályok szerint, magyarul és angolul.",
    intro: [
      "Egyetlen, gondosan felépített Excel-fájl, amellyel a saját gépjárműves és a kiküldetéses elszámolásokat a hatályos magyar szabályok szerint készítheti el – magyarul és angolul is. Egy lapon egész havi, akár több úttal; a napokat, az árfolyamot és a könyvelési tételeket a rendszer számítja. Nincs havidíj: letölti, és a következő elszámolásnál már használhatja.",
      "Minden csomag: korlátlan munkatárs és jármű, magyar + angol lapok, RLB-export, PDF-gomb, élő NAV/MNB adatok. A licenc adószámhoz és időtartamhoz köthető.",
    ],
    features: [
      "Havi, több-utas kiküldetési: egy lapon akár 3–5 út, útonkénti és havi összesítéssel.",
      "Automatikus napok-számítás: külföld a 285/2011 Korm. r. szerint (24 órás napok + a tört rész ≥ 8 óra egész nap), belföld 6 órás küszöb.",
      "Automatikus MNB-árfolyam tételenként: a Szja tv. 6.§(4)a szerint a tétel dátumát megelőző hónap 15. napi árfolyamon (hétvégére/ünnepre az utolsó jegyzettel).",
      "Adómentes/adóköteles napidíj: külföld 30% / max. 15 EUR, fuvarozó 85 EUR, belföld szabályai – Jogcím (Általános/Fuvarozó) választással, automatikusan.",
      "Automatikus kontírozás: a költségtípusból a T/K főkönyvi számok maguktól kitöltődnek; taxi, parkolás és autópálya külön (a nem levonható ÁFA jelezve).",
      "Könyvelési összesítő + RLB vegyes CSV export: gombnyomásra RLB-be importálható vegyes tétel, a költségek soronkénti dátummal és árfolyammal.",
      "PDF-mentés gomb mind a 4 főlapon; hónap-legördülő és automatikus elszámolási dátum (a hónap utolsó napja).",
      "Élő adatok: a NAV üzemanyagár és az MNB-árfolyam a beépített lekérdezésekből frissül.",
      "Kétnyelvű: magyar Kiküldetési rendelvény és angol „Travel Expense report”, azonos számítási logikával.",
    ],
    tiers: [
      {
        id: "1_eves_ceges_licenc",
        label: "1 éves céges licenc",
        price: 12900,
        note: "1 adószám · 12 hónapig érvényes.",
        priceId: "utnyilvantartas_kikuldetesi_rendelveny_1_eves_ceges_licenc",
      },
      {
        id: "orokos_ceges_licenc",
        label: "Örökös céges licenc",
        price: 34900,
        note: "1 adószám · időbeli korlát nélkül.",
        priceId: "utnyilvantartas_kikuldetesi_rendelveny_orokos_ceges_licenc",
      },
      {
        id: "konyveloiroda_licenc",
        label: "Könyvelőiroda licenc",
        price: 79900,
        note: "Adószám-kötés nélkül, bármely ügyfél adószámára · örökös.",
        priceId: "utnyilvantartas_kikuldetesi_rendelveny_konyveloiroda_licenc",
      },
    ],
    download: {
      fileName: "Utnyilvantartas_Kikuldetesi_rendelveny.xlsm",
      storagePath:
        "utnyilvantartas-kikuldetesi-rendelveny/Utnyilvantartas_Kikuldetesi_rendelveny.xlsm",
    },
  },
  {
    slug: "szamviteli-konszolidalo",
    name: "XLNT Számviteli Konszolidáló",
    tagline:
      "Összevont (konszolidált) éves beszámoló Excelben — lépésről lépésre, ellenőrzött egyezőségekkel, magyarul és angolul",
    status: "available",
    priceId: "szamviteli_konszolidalo_egy_cegcsoport",
    price: 79900,
    currency: "HUF",
    image: controllingImg,
    metaTitle: "XLNT Számviteli Konszolidáló | EXCELlent",
    metaDescription:
      "Konszolidált éves beszámoló Excelben, mérleggel, eredménykimutatással, cash flow-val, OBR-fájllal és beépített ellenőrzésekkel.",
    intro: [
      "Összevont (konszolidált) éves beszámoló Excelben — lépésről lépésre, ellenőrzött egyezőségekkel, magyarul és angolul.",
      "Eszközök = Források ✓ · Napló: Tartozik = Követel ✓ · Eredmény = Mérleg szerinti eredmény ✓ · Cash flow = Pénzeszközök változása ✓.",
      "A magyar számviteli törvény szerinti mérleg, eredménykimutatás és cash flow szerkezete készen áll. A korrekciók egyetlen naplóba kerülnek, ahonnan a konszolidált munkatábla és a beszámoló automatikusan összeáll.",
    ],
    features: [
      "Törvényi séma: Teljes mérleg, eredmény, cash flow — Mérleg „A” és „B” változat, összköltség és forgalmi költség eljárású eredménykimutatás, cash flow a 7. sz. melléklet szerint – az 1., 2., 3., 6. és 7. melléklet alapján.",
      "Motor: Napló-alapú konszolidáció — A korrekciók egy naplóban, tartozik/követel bontásban. A munkatábla soronként számol: egyedi összeg + kvóta × árfolyam + korrekció = konszolidált érték.",
      "Lépések: Konszolidációs generátorok — Tőkekonszolidáció, adósság-, közbenső eredmény-, bevétel/ráfordítás-konszolidálás, equity (társult) és adókülönbözet – gombnyomásra naplózva.",
      "Deviza: Több pénznem kezelése — Cégenkénti záró- és átlagárfolyam, automatikus átszámítás; az árfolyamkülönbözetet a program az eredménykimutatásban, önálló soron mutatja ki a Szt. 123. § szerint.",
      "Évváltás: Előző évi adatok átvétele — A tárgyévi konszolidált adatok átfordíthatók előző évvé; a kimutatások tárgyév/előző év bontásban állnak.",
      "Ellenőrzés: Beépített egyezőségi próbák — Eszközök = források, napló T = K, eredmény = mérleg szerinti eredmény, cash flow = pénzeszköz-változás – egy helyen, a kezdőlapon is.",
      "Kétnyelvű: Magyar / angol — Egy szerkeszthető szótár hajtja az egész munkafüzetet; a nyelv váltása minden feliratot – a gombokét is – átállít.",
      "Márka: Saját arculat — A könyvelőiroda logója minden fő lapra kerülhet, a saját weboldalára mutató hivatkozással.",
      "OBR: e-beszámoló-fájl generátor — Egy gombnyomással elkészíti a hivatalos OBR-portálra feltölthető .obr fájlt; támogatja a mérleg „A” és „B”, valamint az összköltség és forgalmi költség eljárás mind a négy kombinációját.",
      "Jogszabály: Devizás átszámítás — A külföldi leányvállalatok átszámításából eredő különbözetet a program önálló eredménysoron mutatja ki a Szt. 123. § szerint.",
      "Védelem: Jelszavas lapvédelem — A kitöltendő cellák szerkeszthetők maradnak, miközben a képletek és a munkafüzet szerkezete zárolható.",
    ],
    why: "A konszolidálás nehéz része a szerkezet és az egyezőség. Ezt veszi le a válláról a program: a mérleg, az eredménykimutatás és a cash flow a törvényi mellékletek szerint, készen áll; a korrekciók egyetlen naplóba kerülnek, ahonnan a beszámoló automatikusan összeáll, beépített egyezőség-ellenőrzésekkel.",
    steps: [
      {
        title: "1. Alapbeállítások",
        text: "Anyavállalat adatai, üzleti év, pénznem, adókulcs, nyelv.",
      },
      {
        title: "2. Konszolidációs kör",
        text: "Cégek felvétele, bevonás módja (teljes / kvótás / equity / kivont), tulajdoni hányad.",
      },
      {
        title: "3. Egyedi beszámolók bevitele",
        text: "Cégenkénti, már egységesített mérleg- és eredménykimutatás-adatok.",
      },
      {
        title: "4. Tőkekonszolidáció",
        text: "Részesedés könyv szerinti értéke a megillető saját tőkével szemben; különbözet, külső tagok.",
      },
      {
        title: "5. Adósságkonszolidálás",
        text: "A csoporton belüli követelések és kötelezettségek kiszűrése.",
      },
      {
        title: "6. Közbenső eredmény kiszűrése",
        text: "A záró készletben / eszközben maradt csoporton belüli eredmény kiszűrése.",
      },
      {
        title: "7. Bevételek és ráfordítások konszolidálása",
        text: "Belső árbevétel-ráfordítás párok és a csoporton belüli osztalék kiszűrése.",
      },
      {
        title: "8. Társult vállalkozások (equity)",
        text: "Társult vállalkozások értékelése tőkerészesedési módszerrel.",
      },
      {
        title: "9. Adókülönbözet",
        text: "A konszolidálás miatti eredménykülönbözetre jutó számított társasági adó.",
      },
      {
        title: "10. Konszolidációs napló",
        text: "Minden korrekció egy helyen, tartozik/követel bontásban. Ez hajtja a munkatáblát.",
      },
      {
        title: "11. Konszolidációs munkatábla",
        text: "Egyedi adatok összege + korrekciók = konszolidált érték, soronként.",
      },
      {
        title: "12. Konszolidált mérleg",
        text: "Az összevont (konszolidált) mérleg tárgyév / előző év bontásban.",
      },
      {
        title: "13. Konszolidált eredménykimutatás",
        text: "Összköltség eljárású összevont eredménykimutatás.",
      },
      {
        title: "14. Ellenőrzések",
        text: "Egyezőségi próbák: mérlegfőösszeg, napló T=K, eredményegyezés.",
      },
      {
        title: "15. Sorséma (szerkeszthető)",
        text: "A mérleg- és eredménysorok listája; itt lehet átnevezni vagy bővíteni.",
      },
      {
        title: "16. Súgó és jogszabályi háttér",
        text: "Lépésenkénti útmutató és a vonatkozó törvényhelyek.",
      },
      {
        title: "17. Előző évi (nyitó) adatok",
        text: "Az előző évi konszolidált mérleg és eredménykimutatás – ebből számol a cash flow.",
      },
      {
        title: "18. Konszolidált cash flow-kimutatás",
        text: "A Szt. 7. sz. melléklete szerinti szerkezetben, a konszolidált adatokból levezetve.",
      },
      {
        title: "19. Konszolidált mérleg – „B” változat",
        text: "Ugyanazok az adatok, a „B” változat szerinti tagolásban.",
      },
      {
        title: "20. Eredménykimutatás – összköltséges és forgalmi változat",
        text: "A 3. sz. melléklet szerinti tagolás. A program az eredménykimutatás összköltséges és forgalmi változatát is tudja.",
      },
      {
        title: "21. OBR (e-beszámoló) fájl elkészítése",
        text: "A kész konszolidált mérlegből és eredménykimutatásból egy gombnyomással elkészíti a hivatalos OBR-portálra feltölthető .obr fájlt, a kötelező mellékletekkel (PDF) becsomagolva.",
      },
    ],
    tiers: [
      {
        id: "egy_cegcsoport",
        label: "Egy cégcsoport",
        price: 79900,
        note: "Egy anyavállalat (egy adószám) alatti csoport konszolidálásához.",
        priceId: "szamviteli_konszolidalo_egy_cegcsoport",
      },
      {
        id: "konyveloiroda_korlatlan",
        label: "Könyvelőiroda / korlátlan",
        price: 149900,
        note: "Több ügyfél-cégcsoport konszolidálásához, korlátozás nélkül.",
        priceId: "szamviteli_konszolidalo_konyveloiroda_korlatlan",
      },
    ],
    download: {
      fileName: "XLNT_Konszolidalo_v2.0.xlsm",
      storagePath: "szamviteli-konszolidalo/XLNT_Konszolidalo_v2.0.xlsm",
    },
  },
  {
    slug: "ifrs-konszolidalo",
    name: "XLNT IFRS Konszolidáló",
    tagline:
      "Összevont (konszolidált) IFRS pénzügyi kimutatások Excelben – az IFRS 18 kötelező részösszegeivel, magyarul és angolul",
    status: "available",
    priceId: "ifrs_konszolidalo_egy_cegcsoport",
    price: 149900,
    currency: "HUF",
    image: ifrsImg,
    metaTitle: "XLNT IFRS Konszolidáló | EXCELlent",
    metaDescription:
      "Konszolidált IFRS pénzügyi kimutatások Excelben, IFRS 18 részösszegekkel, goodwill-, deviza-, equity- és cash flow-számítással.",
    intro: [
      "Összevont (konszolidált) IFRS pénzügyi kimutatások Excelben – az IFRS 18 kötelező részösszegeivel, magyarul és angolul. IFRS 10 · IFRS 3 · IAS 28 · IAS 21 · IAS 36 · IAS 7 · IFRS 18.",
      "A munkafüzet az IFRS 18 (Presentation and Disclosure in Financial Statements) szerinti bemutatásra épül. Az IFRS 18 a 2027. január 1-jén vagy azt követően kezdődő időszakokra hatályos (korábbi alkalmazás megengedett), felváltja az IAS 1-et, és az EU 2026 februárjában befogadta. Mivel az áttérés visszamenőleges, a 2026-os összehasonlító adatokat is az új szerkezetben kell bemutatni.",
      "Az eredménykimutatás az IFRS 18 öt kategóriájában és a két kötelező részösszeggel áll elő: üzemi eredmény, valamint finanszírozás és nyereségadók előtti eredmény.",
      "A konszolidációs korrekciók egyetlen tartozik–követel naplóba kerülnek, amely automatikusan vezeti át az értékeket a munkatáblába és a konszolidált kimutatásokba.",
    ],
    features: [
      "IFRS 18 – Öt kategória, két részösszeg: az eredménykimutatás működési, befektetési, finanszírozási, nyereségadó és megszűnt tevékenység kategóriákban, üzemi eredmény és finanszírozás előtti eredmény részösszegekkel; az eredmény anyavállalatra és NCI-re bontva.",
      "IFRS 3 – Akvizíció és goodwill: átadott ellenérték, NCI (valós érték vagy arányos rész – IFRS 3.19), azonosítható nettó eszközök → goodwill automatikusan. Nyereséges vétel esetén azonnal eredménybe.",
      "IAS 36 – Goodwill értékvesztés-teszt: a goodwill nem amortizálható, évente tesztelendő; a program egyezteti a mérleg szerinti goodwillt a számított értékkel és az elszámolt értékvesztéssel.",
      "IAS 21 – Devizaátszámítás: cégenkénti záró- és átlagárfolyam; mérlegtételek záró, eredménytételek átlagárfolyamon; az átszámítási különbözet az egyéb átfogó jövedelemben (OCI).",
      "IAS 28 – Equity módszer: társult és közös vezetésű vállalkozások tőkerészesedési értékelése, az eredményből és az OCI-ból való részesedéssel.",
      "IAS 7 – Cash flow (IFRS 18 után): indirekt módszer az üzemi eredményből kiindulva, „működési cash flow a nyereségadók előtt” részösszeggel; az osztalékfizetés mindig finanszírozási.",
      "IAS 1 – Saját tőke változása: tőkeelemenkénti levezetés nyitótól záróig, a nem ellenőrző részesedésekkel – IFRS szerint kötelező kimutatás.",
      "Ellenőrzés – Nyolc egyezőségi próba: mérlegfőösszeg, napló T=K, tőkekimutatás, cash flow, eredménymegbontás, goodwill-egyeztetés – egy helyen, a kezdőlapon is.",
      "IAS 12 – Halasztott adó: a konszolidációs korrekciók átmeneti különbözeteire jutó halasztott adó kezelése.",
      "Szerkeszthető kétnyelvű séma: a magyar és angol megnevezések szabadon módosíthatók, a kimutatások nyelve pedig a beállításoknál választható.",
      "OBR e-beszámoló-fájl: a pénzügyi helyzet és az átfogó jövedelem kimutatásának PDF-exportja, majd a kötelező mellékletekkel összeállított, validált .obr fájl.",
    ],
    why: "A program a bevitt adatokból számol. Az egyedi beszámolók IFRS-re való átdolgozása, a közzétételi megjegyzések, az IFRS 12 közzétételei és az MPM-bemutatás nem részei a munkafüzetnek. A szakmai megítélést igénylő döntéseket egyeztesd könyvvizsgálóval. A séma az IAS 1.54 minimumára és az IFRS 18 kategóriáira épül, szabadon szerkeszthető keret, nem hivatalos minta. A makrós munkafüzethez Windows és asztali Excel 2010 vagy újabb szükséges; a webes és a Mac Excel a VBA-gombokat nem támogatja teljeskörűen.",
    steps: [
      {
        title: "1. Alapbeállítások",
        text: "Anyavállalat adatai, beszámolási időszak, pénznem, adókulcs, nyelv, bemutatási mód.",
      },
      {
        title: "2. Konszolidációs kör (IFRS 10)",
        text: "Társaságok, ellenőrzés, tulajdoni hányad, NCI értékelése (IFRS 3.19), pénznem és árfolyamok.",
      },
      {
        title: "3. Egyedi pénzügyi kimutatások",
        text: "Társaságonként, IFRS-re már átdolgozott mérleg-, eredmény- és OCI-adatok.",
      },
      {
        title: "4. Akvizíciós elszámolás (IFRS 3)",
        text: "Átadott ellenérték, azonosítható nettó eszközök valós értéke, NCI, goodwill számítása.",
      },
      {
        title: "5. Csoporton belüli egyenlegek (IFRS 10)",
        text: "Csoporton belüli követelések és kötelezettségek teljes kiszűrése.",
      },
      {
        title: "6. Nem realizált eredmény",
        text: "Készletben és eszközökben maradt csoporton belüli nem realizált eredmény kiszűrése.",
      },
      {
        title: "7. Csoporton belüli bevételek és ráfordítások",
        text: "Belső árbevétel-ráfordítás párok és a csoporton belüli osztalék kiszűrése.",
      },
      {
        title: "8. Társult és közös vezetésű vállalkozások (IAS 28)",
        text: "Tőkerészesedési (equity) módszer szerinti értékelés.",
      },
      {
        title: "9. Halasztott adó (IAS 12)",
        text: "A konszolidációs korrekciók átmeneti különbözeteire jutó halasztott adó.",
      },
      {
        title: "10. Goodwill értékvesztés-teszt (IAS 36)",
        text: "A goodwill nem amortizálható; évente értékvesztés-tesztet kell végezni.",
      },
      {
        title: "11. Konszolidációs napló",
        text: "Minden korrekció egy helyen, tartozik/követel bontásban. Ez hajtja a munkatáblát.",
      },
      {
        title: "12. Konszolidációs munkatábla",
        text: "Egyedi adatok összege + korrekciók = konszolidált érték, soronként.",
      },
      {
        title: "13. Konszolidált pénzügyi helyzet kimutatása",
        text: "Az IAS 1.54 szerinti minimum sortételekkel, tárgyév / előző év bontásban.",
      },
      {
        title: "14. Konszolidált eredmény és OCI",
        text: "Az IFRS 18 kategóriái és a két kötelező részösszeg, majd az egyéb átfogó jövedelem.",
      },
      {
        title: "15. Saját tőke változásának kimutatása",
        text: "Tőkeelemenkénti levezetés nyitótól záróig, NCI-vel együtt.",
      },
      {
        title: "16. Konszolidált cash flow (IAS 7)",
        text: "Indirekt módszer – az IFRS 18 módosítása szerint az üzemi eredményből kiindulva.",
      },
      {
        title: "17. Előző évi (nyitó) adatok",
        text: "Az előző évi konszolidált adatok – ebből számol a cash flow és az összehasonlító oszlop.",
      },
      {
        title: "18. Ellenőrzések",
        text: "Egyezőségi próbák: mérlegfőösszeg, napló T=K, tőkekimutatás, cash flow.",
      },
      {
        title: "19. Sorséma (szerkeszthető)",
        text: "Az IFRS nem ír elő kötött formátumot – itt szabadon átnevezhet vagy bővíthet.",
      },
      {
        title: "20. Súgó és standardhivatkozások",
        text: "Lépésenkénti útmutató és a vonatkozó IFRS standardok.",
      },
    ],
    tiers: [
      {
        id: "egy_cegcsoport",
        label: "Egy cégcsoport",
        price: 149900,
        note: "Egy anyavállalat alatti csoport IFRS-konszolidálásához.",
        priceId: "ifrs_konszolidalo_egy_cegcsoport",
      },
      {
        id: "konyveloiroda_korlatlan",
        label: "Könyvelőiroda / korlátlan",
        price: 299900,
        note: "Több ügyfél-cégcsoport konszolidálásához, korlátozás nélkül.",
        priceId: "ifrs_konszolidalo_konyveloiroda_korlatlan",
      },
    ],
    download: {
      fileName: "XLNT_IFRS_Konszolidalo_v1.0.xlsm",
      storagePath: "ifrs-konszolidalo/XLNT_IFRS_Konszolidalo_v1.0.xlsm",
    },
  },
  {
    slug: "kulcs-soft-kulfoldi-szamla-import",
    name: "XLNT Kulcs-Soft Bejövő Külföldi Számla Import",
    tagline: "Excel-alapú importáló eszköz könyvelőirodáknak · EU & harmadik ország",
    status: "available",
    priceId: "kulcs_soft_kulfoldi_szamla_import_egyszeri_licenc_egyetlen_iro",
    price: 12900,
    currency: "HUF",
    image: kulcsSoftImportImg,
    metaTitle: "XLNT Kulcs-Soft Bejövő Külföldi Számla Import | EXCELlent",
    metaDescription:
      "Excel-alapú importáló eszköz könyvelőirodáknak, EU-s és harmadik országbeli bejövő számlákhoz, Kulcs-Soft CSV importtal.",
    intro: [
      "Ha rendszeresen könyvelsz EU-s vagy harmadik országból érkező bejövő számlákat Kulcs-Soft rendszerben, ez az eszköz egyszerűsítheti a munkádat. Az adatokat Excelben rögzíted – egy gombnyomással kész az importálható CSV fájl.",
      "Ügyfél kód beírása után a szállítói adatok automatikusan kitöltődnek – csak a sárga mezőket kell kézzel kitölteni.",
    ],
    features: [
      "Ügyfél Törzs importálás – a Kulcs-Softból exportált ügyfelek beilleszthetők, az Ügyfél kód legördülőből választható (max. 20 karakter, pontosan a Kulcs-Softban szereplő kód).",
      "Szállító Törzs auto-kitöltés – Ügyfél kód kiválasztásával a szállítónév, adószám és EU adószám automatikusan töltődik.",
      "Terméktörzs importálás – a Kulcs-Soft terméktörzs beilleszthető, a terméknév és termékkód legördülőből választható, így nem fordulhat elő elgépelés.",
      "Áfa kulcsok importálása – a Kulcs-Softban lévő pontos Áfa kód szövegek importálhatók és legördülőből választhatók.",
      "Devizakezelés – EUR, USD, CHF, GBP és más devizák, HUF árfolyam megadásával; HUF számlánál 1-et kell megadni.",
      "CSV GENERÁLÁS gombbal – egy kattintás és kész a Kulcs-Soft importáló formátumnak megfelelő fájl.",
      "Helyes tizedes elválasztó – a CSV-ben automatikusan VESSZŐT használ (ahogy a Kulcs-Soft elvárja), nem pontot.",
      "Több tétel egy számlán – azonos bizonylatszámmal több sor adható meg, a Kulcs-Soft egy számlába gyűjti.",
      "Validáció – generáláskor ellenőrzi a kötelező mezőket és figyelmeztet a hiányosságokra.",
      "100 számlasor befogadóképesség egyszerre.",
    ],
    why: "A csomag tartalma: KulcsSoft_Szamla_Import.xlsm 7 munkalappal (Vezérlőpult, Számla Import, Szállító Törzs, Ügyfél Törzs, Terméktörzs, Áfa Kulcsok, VBA Makrók), a KulcsSoft_Makrok.bas importálható VBA modul, valamint előre kitöltött mintaadatok és tipikus Áfa kulcsok. A Vezérlőpult lapon lépésről lépésre útmutató található. A Terméknévnek és az Áfa kulcs szövegének pontosan egyeznie kell a Kulcs-Softban rögzítettel, ezért javasolt a legördülőből választani; HUF számlánál az Árfolyam mezőbe 1-et kell írni. Import menü a Kulcs-Softban: Karbantartás → Adatok importálása → Bejövő számlák importálása. Rendszerkövetelmény: Microsoft Excel 2016 vagy újabb (Windows), Kulcs-Soft Ügyvitel a Bejövő számlaimporter modullal.",
    tiers: [
      {
        id: "egyszeri_licenc_egyetlen_iro",
        label: "Egyszeri licenc – egyetlen iroda",
        price: 12900,
        note: "Korlátlan felhasználás, frissítések 1 évig díjmentesen.",
        priceId: "kulcs_soft_kulfoldi_szamla_import_egyszeri_licenc_egyetlen_iro",
      },
    ],
    download: {
      fileName: "KulcsSoft_Szamla_Import.xlsm",
      storagePath: "kulcs-soft-kulfoldi-szamla-import/KulcsSoft_Szamla_Import.xlsm",
    },
  },
  {
    slug: "novitax-kulfoldi-szamla-import",
    name: "XLNT NOVITAX Bejövő Külföldi Számla Import",
    tagline:
      "Excel-alapú CSV generáló és partner-importáló eszköz könyvelőirodáknak · EU & harmadik ország",
    status: "available",
    priceId: "novitax_kulfoldi_szamla_import_egyszeri_licenc_egyetlen_iro",
    price: 12900,
    currency: "HUF",
    image: novitaxImportImg,
    metaTitle: "XLNT NOVITAX Bejövő Külföldi Számla Import | EXCELlent",
    metaDescription:
      "Novitax NTAX bejövő külföldi számlák Excel-alapú rögzítése és CSV-importja, partnerimporttal.",
    intro: [
      "Ha rendszeresen könyvelsz EU-s vagy harmadik országból érkező bejövő számlákat Novitax NTAX rendszerben, ez az eszköz az adatrögzítés terhét veszi le a válladról. Excelben rögzíted a számlákat – egy gombnyomással kész a Novitax Feladási modulba betölthető szamla.csv fájl, a partnereket pedig közvetlenül a Novitaxból importálod be.",
      "Partnerkód beírásakor a szállítói adatok, naplókód, főkönyvi számok és ÁFA típus automatikusan kitöltődnek a Szállító Törzsből.",
    ],
    features: [
      "Partner import a Novitaxból – az exportált partner CSV egyetlen gombnyomással beolvasható, az oszlopok automatikusan azonosítódnak a fejléc alapján.",
      "Szállító Törzs auto-kitöltés – a partnerkód alapján automatikusan kitöltődik a szállítónév, naplókód, Tartozik/Követel főkönyvi szám, ÁFA típus, pénznem és munkaszám.",
      "Novitax-kompatibilis ÁFA típusok – a Novitax belső ÁFA-kódjai legördülőből választhatók.",
      "A könyvelési hónap automatikusan a számla keltéből számítódik, de felülírható.",
      "Devizakezelés – EUR, USD, CHF és más devizák, külön jelölt devizás mezőkkel és megadható váltóhellyel.",
      "szamla.csv generálása egy kattintással, a Novitax által elvárt 40 mezős struktúrában.",
      "ÁFA Segédlet a Novitax bejövő számlákhoz használható ÁFA-kódokkal.",
      "Validáció – generáláskor ellenőrzi a kötelező mezőket és figyelmeztet a hiányosságokra.",
      "100 számlasor befogadóképesség egyszerre.",
    ],
    why: "A csomag 6 munkalapot tartalmaz: Vezérlőpult, Számla Import, Szállító Törzs, Partner Törzs, ÁFA Segédlet és VBA Makrók. A használathoz Microsoft Excel 2016 vagy újabb Windows-verzió, valamint a Novitax NTAX Kettős könyvvitel Feladási modulja szükséges. A Novitaxban az import útvonala: NTAX → Feladási modul → Számlák bemásolása külső file-ból.",
    tiers: [
      {
        id: "egyszeri_licenc_egyetlen_iro",
        label: "Egyszeri licenc – egyetlen iroda",
        price: 12900,
        note: "Korlátlan felhasználás, frissítések 1 évig díjmentesen.",
        priceId: "novitax_kulfoldi_szamla_import_egyszeri_licenc_egyetlen_iro",
      },
    ],
    download: {
      fileName: "Novitax_Szamla_Import.xlsm",
      storagePath: "novitax-kulfoldi-szamla-import/Novitax_Szamla_Import.xlsm",
    },
  },
  {
    slug: "penzszam-kulfoldi-szamla-import",
    name: "XLNT PÉNZSZÁM Bejövő Külföldi Számla Import",
    tagline:
      "Excel-alapú CSV generáló és partner-importáló eszköz könyvelőirodáknak · EU & harmadik ország",
    status: "available",
    priceId: "penzszam_kulfoldi_szamla_import_egyszeri_licenc_egyetlen_iro",
    price: 12900,
    currency: "HUF",
    image: auditImg,
    metaTitle: "XLNT PÉNZSZÁM Bejövő Külföldi Számla Import | EXCELlent",
    metaDescription:
      "Excel-alapú CSV generáló és partner-importáló eszköz könyvelőirodáknak · EU & harmadik ország.",
    intro: [
      "Ha rendszeresen könyvelsz EU-s vagy harmadik országból érkező bejövő számlákat PÉNZSZÁM rendszerben, ez az eszköz a manuális adatrögzítés terhét veszi le. A partnereket közvetlenül a PÉNZSZÁMBÓL importálod, a számlákat Excelben rögzíted – egy gombnyomással kész a pontosan 84 mezős, kötelező ellenőrző sorral ellátott CSV fájl.",
    ],
    features: [
      "Partner import a PÉNZSZÁMBÓL – az exportált partner CSV egyetlen gombnyomással beolvasható a Partner Törzs lapra; az oszlopok (Psajatkod, Pnev, Pvaros, Padoszam stb.) fejléc alapján automatikusan azonosítódnak.",
      "Szállító Törzs auto-kitöltés – Partner kód (Psajatkod) megadása után a szállítónév, cím, adószám, EU adószám, ország, főkönyvi szám és ÁFA kulcs automatikusan kitöltődik; a partner kód legördülőből választható az importált Partner Törzsből.",
      "84 mezős PÉNZSZÁM struktúra – a Financia Kft. feladás specifikáció szerinti pontos formátum: fejsor (Tetelszam=0) + tételsor(ok) + kötelező ellenőrző sor (Forgtipus=0).",
      "Kötelező ellenőrző sor automatikusan – a CSV végére automatikusan kerül a helyes összesítő ellenőrző sor a nettó összeggel és rekordszámmal.",
      "Könyvelési időszak auto-számítás – ÉÉÉÉHH formátumban automatikusan képződik a számla keltéjéből, felülírható.",
      "Devizakezelés – EUR, USD, CHF és más devizák; árfolyam 6 tizedesjegyig; deviza nettó és ÁFA külön lila mezőkben.",
      "ÁFA kulcs legördülő – numerikus (27, 5, 0) és betűs (TM, AM, ME, EU0) kulcsok egyaránt.",
      "Validáció – generáláskor ellenőrzi a kötelező mezőket és figyelmeztet a hiányosságokra.",
      "100 számlasor befogadóképesség egyszerre.",
    ],
    tiers: [
      {
        id: "egyszeri_licenc_egyetlen_iro",
        label: "Egyszeri licenc – egyetlen iroda",
        price: 12900,
        note: "Korlátlan felhasználás, frissítések 1 évig díjmentesen.",
        priceId: "penzszam_kulfoldi_szamla_import_egyszeri_licenc_egyetlen_iro",
      },
    ],
    download: {
      fileName: "Penzszam_Szamla_Import.xlsm",
      storagePath: "penzszam-kulfoldi-szamla-import/Penzszam_Szamla_Import.xlsm",
    },
  },
  {
    slug: "pdf-excel-konverter",
    name: "XLNT PDF → Excel konverter",
    tagline:
      "Bármilyen PDF tartalma – szöveg, táblázat, kép – egy kattintással Excelbe, az eredeti elrendezést megőrizve",
    status: "available",
    priceId: "pdf_excel_konverter_orokos_licenc",
    price: 12900,
    currency: "HUF",
    image: pdfExcelImg,
    metaTitle: "XLNT PDF → Excel konverter | EXCELlent",
    metaDescription:
      "Bármilyen PDF tartalma – szöveg, táblázat, kép – egy kattintással Excelbe, az eredeti elrendezést megőrizve.",
    intro: [
      "A legtöbb PDF→Excel konverter csak a nyers szöveget önti ki, formázás és rendszer nélkül. Ez a program másképp dolgozik: megtartja a betűméretet, a kiemeléseket, a táblázatok szerkezetét és a beágyazott képeket is – úgy, hogy az Excel fájl tényleg hasonlítson az eredeti dokumentumra.",
      "Akkor is működik, ha a PDF szkennelt vagy fényképként mentett dokumentum – ilyenkor a program beépített karakterfelismeréssel (OCR) olvassa ki a szöveget, magyar és angol nyelven egyaránt.",
    ],
    features: [
      "Formázás-hű átalakítás – a szöveg betűmérete, kiemelései és a táblázatok szerkezete megmarad.",
      "Képek is bekerülnek – logók, ábrák, fényképek automatikusan átkerülnek az Excel fájlba.",
      "Szkennelt PDF is megy – beépített OCR motor, magyar és angol nyelven, nem kell külön program.",
      "Bármilyen dokumentumtípus – szerződés, jelentés, kimutatás, szkennelt papír.",
      "Jól követhető napló – látod, mi történik feldolgozás közben.",
      "Egyszerű, áttekinthető felület – tallózd ki a PDF-et, a kimeneti fájlnév automatikusan képződik.",
      "Önálló program, telepítés nélkül futtatható (.exe), nem igényel Pythont vagy egyéb előzetes szoftvert.",
    ],
    tiers: [
      {
        id: "orokos_licenc",
        label: "Örökös licenc",
        price: 12900,
        note: "Egyszeri vásárlás · korlátlan · örökös felhasználási jog.",
        priceId: "pdf_excel_konverter_orokos_licenc",
      },
    ],
    download: {
      fileName: "pdf2excel.exe",
      storagePath: "pdf-excel-konverter/pdf2excel.exe",
    },
  },
  {
    slug: "rlb-bank-konverter-pro",
    name: "XLNT RLB Bank Konverter PRO",
    tagline:
      "23 bemeneti formátum · kontírozás · Kivonatmágus · PDF automatikus felismerés (OCR-rel)",
    status: "available",
    priceId: "rlb_bank_konverter_pro_pro_egyszeri_licenc",
    price: 29900,
    currency: "HUF",
    image: officeImg,
    metaTitle: "XLNT RLB Bank Konverter PRO | EXCELlent",
    metaDescription:
      "23 bemeneti formátum · kontírozás · Kivonatmágus · PDF automatikus felismerés (OCR-rel).",
    intro: [
      "A PRO verzió az alap konverter tudásán messze túlmegy: nemcsak konvertál, hanem a banki forgalmat a könyvelői logika szerint előkészítve adja át. Felismeri a NAV-befizetéseket, béreket, bankköltségeket, egyezteti a banki és a könyvelési partnerneveket, és minden konvertált kivonathoz egy áttekinthető Excel-kimutatást is generál – mindezt PDF fájlokból is, OCR-támogatással.",
      "A PRO verzió az elektronikus fájlformátumokon felül a legtöbb nagyobb bank PDF kivonatát is feldolgozza – akár szöveges, akár szkennelt (képes) PDF esetén.",
      "Wise CSV/XLSX (3 változat) · K&H XLS · OTP XLS · Erste CSV · Payoneer CSV · MT940 (SWIFT) · Electra STM · camt XML (ISO 20022)",
    ],
    features: [
      "NAV TB, NAV SZJA, NAV ÁFA, munkabér, bankköltség, kamat, cashback – előre beépített szabályokkal.",
      "A lista szabadon bővíthető, típusonként (csak terhelés / csak jóváírás / mindkettő).",
      "A szabályok automatikusan elmentődnek, legközelebb már csak konvertálni kell.",
    ],
    tiers: [
      {
        id: "pro_egyszeri_licenc",
        label: "PRO egyszeri licenc",
        price: 29900,
        note: "1 gépre, élettartam-frissítéssel, ingyenes kisebb verziókkal.",
        priceId: "rlb_bank_konverter_pro_pro_egyszeri_licenc",
      },
      {
        id: "pro_iroda_csomag_3_gep",
        label: "PRO iroda csomag (3 gép)",
        price: 69900,
        note: "Könyvelőirodáknak, kollégánkénti telepítéssel, közös szabálylistával.",
        priceId: "rlb_bank_konverter_pro_pro_iroda_csomag_3_gep",
      },
    ],
    download: {
      fileName: "RLB_Konverter_PRO.exe",
      storagePath: "rlb-bank-konverter-pro/RLB_Konverter_PRO.exe",
    },
  },
  {
    slug: "rlb-bank-konverter",
    name: "XLNT RLB Bank Konverter",
    tagline: "10 banki formátumból RLB-kompatibilis CSV – automatikusan",
    status: "available",
    priceId: "rlb_bank_konverter_egyszeri_licenc",
    price: 14900,
    currency: "HUF",
    image: rlbBankKonverterImg,
    metaTitle: "XLNT RLB Bank Konverter | EXCELlent",
    metaDescription: "10 banki formátumból RLB-kompatibilis CSV – automatikusan.",
    intro: [
      "Az egyre több bankot, pénzügyi szolgáltatót és exportformátumot kezelő könyvelési munkában az egyik legnehézkesebb feladat az egységes, rendezetten importálható banki adat előállítása az RLB-be. Ez az eszköz azt a munkát veszi le a válláról, amit eddig soronként, kézzel kellett elvégezni.",
      "Egyetlen ablakban, egyszerre akár tíz különböző formátumú fájlt tölt be, és egy gombnyomással alakítja át az RLB által beolvasható CSV formátumra.",
    ],
    features: [
      "Nem kell többé kézzel gépelni vagy másolni a banki tételeket az RLB-be – a program elvégzi az átalakítást.",
      "Egyszerre akár tucatnyi fájlt dolgoz fel – akár egy negyedévnyi kivonatot is egylépésben.",
      "Electra .stm fájlokban a több számla / több deviza automatikusan külön fájlokba kerül.",
      "A bankszámlaszám mező fájlonként szerkeszthető, forint 3×8-as és deviza IBAN formátumban egyaránt.",
      "Az eredményfájl neve automatikusan épül fel: tulajdonos – bank – deviza – számlaszám vége – időszak.",
    ],
    tiers: [
      {
        id: "egyszeri_licenc",
        label: "Egyszeri licenc",
        price: 14900,
        note: "1 gépre, élettartam-frissítéssel, ingyenes kisebb verziókkal.",
        priceId: "rlb_bank_konverter_egyszeri_licenc",
      },
      {
        id: "iroda_csomag_3_gep",
        label: "Iroda csomag (3 gép)",
        price: 34900,
        note: "Könyvelőirodáknak, kollégánkénti telepítéssel.",
        priceId: "rlb_bank_konverter_iroda_csomag_3_gep",
      },
    ],
    download: {
      fileName: "RLB_Konverter.exe",
      storagePath: "rlb-bank-konverter/RLB_Konverter.exe",
    },
  },
  {
    slug: "rlb-kulfoldi-szamla-import",
    name: "XLNT RLB Bejövő Külföldi Számla Import",
    tagline: "Excel-alapú, makróvezérelt importáló eszköz könyvelőirodák számára",
    status: "available",
    priceId: "rlb_kulfoldi_szamla_import_egyszeri_licenc_egyetlen_iro",
    price: 9900,
    currency: "HUF",
    image: closeupImg,
    metaTitle: "XLNT RLB Bejövő Külföldi Számla Import | EXCELlent",
    metaDescription: "Excel-alapú, makróvezérelt importáló eszköz könyvelőirodák számára.",
    intro: [
      "EU-s és harmadik országbeli szállítói számlák könyvelése Excelből, közvetlenül az RLB rendszerbe – manuális újrabegépelés nélkül. Ez az eszköz azoknak a könyvelőirodáknak készült, amelyek rendszeresen kezelnek devizás bejövő számlákat, és időt szeretnének megtakarítani az adatrögzítésen.",
    ],
    features: [
      "Szállító Törzs – szállítóid partnerkóddal, főkönyvi számokkal, ÁFA kóddal és bevallási sorral egyszer felviszed, utána minden automatikus.",
      "Automatikus kitöltés – partnerkód beírásával a szállítónév, szállító FK, költség FK, ÁFA kód, bev.sor, pénznem azonnal kitöltődik.",
      "RLB-kompatibilis ÁFA kódok – pontosan az RLB rendszerben szereplő kódok (27%-os, 5%-os, mentes, 0%-os, stb.), legördülő választóból.",
      "Devizakezelés – EUR, USD, CHF, GBP és más devizák, MNB-árfolyam megadásával automatikus HUF átszámítás.",
      "CSV GENERÁLÁS gombbal – egy kattintás, és kész az RLB Automatikus könyvelés csv-ből menüpontjába közvetlenül betölthető fájl.",
      "SF/ST struktúra – fejléc- és tételsorok az RLB V1.1 specifikáció szerint, pontosvesszővel tagolva.",
      "Validáció – a gomb megnyomásakor ellenőrzi a kötelező mezőket és figyelmeztet a hiányosságokra.",
      "100 számlasor befogadóképesség – egy importfájlba akár 100 szállítói számla.",
    ],
    tiers: [
      {
        id: "egyszeri_licenc_egyetlen_iro",
        label: "Egyszeri licenc – egyetlen iroda",
        price: 9900,
        note: "Korlátlan felhasználás, frissítések 1 évig díjmentesen.",
        priceId: "rlb_kulfoldi_szamla_import_egyszeri_licenc_egyetlen_iro",
      },
    ],
    download: {
      fileName: "RLB_Szamla_Import.xlsm",
      storagePath: "rlb-kulfoldi-szamla-import/RLB_Szamla_Import.xlsm",
    },
  },
  {
    slug: "rlb-nyito-vegyes-konyvelo",
    name: "XLNT Nyitó és Vegyes Könyvelő – RLB kiadás",
    tagline: "Töltse fel a főkönyvi adatokat – a program az RLB vegyes importfájlját készen adja",
    status: "available",
    priceId: "rlb_nyito_vegyes_konyvelo_alap_licenc",
    price: 19900,
    currency: "HUF",
    image: nyitoVegyesImg,
    metaTitle: "XLNT Nyitó és Vegyes Könyvelő – RLB kiadás | EXCELlent",
    metaDescription:
      "Nyitó egyenlegek, havi vegyes és bérkönyvelés Excelben, RLB többsoros vegyes importfájllal.",
    intro: [
      "A hónap végi vegyes könyvelés és a nyitás a legidőigényesebb, legtöbb kézi munkát követelő feladatok közé tartozik. Ez az eszköz Excelben, ismerős felületen oldja meg mindezt: Ön beilleszti vagy rögzíti a tételeket, a program pedig előállítja az RLB által beolvasható importfájlt – gépelés, átszámozgatás és tükörsor-párosítás nélkül.",
    ],
    features: [
      "Nyitás: nyitó egyenlegek könyvelése ellenszámlával (491), egyetlen lapon.",
      "Vegyes és bér: havi vegyes tételek és teljes bérkönyvelés, 12 hónap készen előkészítve.",
      "RLB export: az RLB hivatalos többsoros vegyes (CSV, XF/XT) importfájljának automatikus előállítása.",
      "Deviza: MNB-árfolyam lekérdezés és devizás tételek kezelése.",
      "Segédeszközök: teljesítési időpont kalkulátor, munkanap-számítás, számlatükör, kölcsön-nyilvántartás.",
      "Kommunikáció: teljesítés-igazoló e-mail (magyar és angol) kiküldése.",
      "Beolvasás: PDF-beolvasó a bizonylatok gyorsabb rögzítéséhez.",
    ],
    why: "Az RLB kiadás az RLB hivatalos többsoros vegyes import-struktúrája alapján készül; első használatkor egy próba-import ajánlott a visszaigazoláshoz. A program a betöltött adatokból dolgozik; az áfamentes vegyes és nyitó tételeket kezeli. Áfás vagy devizás vegyes tételhez egy rövid egyeztetés után illesztjük a formátumot. Excel (Windows) és engedélyezett makrók szükségesek.",
    tiers: [
      {
        id: "alap_licenc",
        label: "Alap licenc – 1 adószám",
        price: 19900,
        note: "Egy céget könyvelő vállalkozásnak, saját könyveléshez. Éves licenc.",
        priceId: "rlb_nyito_vegyes_konyvelo_alap_licenc",
      },
      {
        id: "iroda_licenc",
        label: "Iroda licenc – korlátlan adószám",
        price: 49900,
        note: "Könyvelőirodának, tetszőleges számú ügyfél könyveléséhez. Éves licenc.",
        priceId: "rlb_nyito_vegyes_konyvelo_iroda_licenc",
      },
    ],
    download: {
      fileName: "RLB_Nyito_Vegyes_Konyvelo.xlsm",
      storagePath: "rlb-nyito-vegyes-konyvelo/RLB_Nyito_Vegyes_Konyvelo.xlsm",
    },
  },
  {
    slug: "kulcs-nyito-vegyes-konyvelo",
    name: "XLNT Nyitó és Vegyes Könyvelő – Kulcs-Soft kiadás",
    tagline:
      "Töltse fel a főkönyvi adatokat – a program a Kulcs-Könyvelés vegyes importfájlját készen adja",
    status: "available",
    priceId: "kulcs_nyito_vegyes_konyvelo_alap_licenc",
    price: 19900,
    currency: "HUF",
    image: nyitoVegyesImg,
    metaTitle: "XLNT Nyitó és Vegyes Könyvelő – Kulcs-Soft kiadás | EXCELlent",
    metaDescription:
      "Nyitó egyenlegek, havi vegyes és bérkönyvelés Excelben, Kulcs-Könyvelés vegyes importfájllal.",
    intro: [
      "A hónap végi vegyes könyvelés és a nyitás a legidőigényesebb, legtöbb kézi munkát követelő feladatok közé tartozik. Ez az eszköz Excelben, ismerős felületen oldja meg mindezt: Ön beilleszti vagy rögzíti a tételeket, a program pedig előállítja a Kulcs-Könyvelés által beolvasható importfájlt – gépelés, átszámozgatás és tükörsor-párosítás nélkül.",
    ],
    features: [
      "Nyitás: nyitó egyenlegek könyvelése ellenszámlával (491), egyetlen lapon.",
      "Vegyes és bér: havi vegyes tételek és teljes bérkönyvelés, 12 hónap készen előkészítve.",
      "Kulcs-Könyvelés export: a Kulcs-Könyvelés hivatalos főkönyvi vegyes (CSV + 001) importfájljának automatikus előállítása.",
      "Deviza: MNB-árfolyam lekérdezés és devizás tételek kezelése.",
      "Segédeszközök: teljesítési időpont kalkulátor, munkanap-számítás, számlatükör, kölcsön-nyilvántartás.",
      "Kommunikáció: teljesítés-igazoló e-mail (magyar és angol) kiküldése.",
      "Beolvasás: PDF-beolvasó a bizonylatok gyorsabb rögzítéséhez.",
    ],
    why: "A Kulcs-Soft kiadás a Kulcs-Könyvelés főkönyvi adatimporterének hivatalos struktúrája szerint készül (két fájl: .csv fejléc és .001 tétel); első használatkor egy próba-import ajánlott a visszaigazoláshoz. A program a betöltött adatokból dolgozik; az áfamentes vegyes és nyitó tételeket kezeli. Áfás vagy devizás vegyes tételhez egy rövid egyeztetés után illesztjük a formátumot. Excel (Windows) és engedélyezett makrók szükségesek; a fájl saját, egyszeri licencű munkafüzet.",
    tiers: [
      {
        id: "alap_licenc",
        label: "Alap licenc – 1 adószám",
        price: 19900,
        note: "Egy céget könyvelő vállalkozásnak, saját könyveléshez. Éves licenc.",
        priceId: "kulcs_nyito_vegyes_konyvelo_alap_licenc",
      },
      {
        id: "iroda_licenc",
        label: "Iroda licenc – korlátlan adószám",
        price: 49900,
        note: "Könyvelőirodának, tetszőleges számú ügyfél könyveléséhez. Éves licenc.",
        priceId: "kulcs_nyito_vegyes_konyvelo_iroda_licenc",
      },
    ],
    download: {
      fileName: "Kulcs_Nyito_Vegyes_Konyvelo.xlsm",
      storagePath: "kulcs-nyito-vegyes-konyvelo/Kulcs_Nyito_Vegyes_Konyvelo.xlsm",
    },
  },
  {
    slug: "sup-nyito-vegyes-konyvelo",
    name: "XLNT Nyitó és Vegyes Könyvelő – SUP kiadás",
    tagline:
      "Töltse fel a főkönyvi adatokat – a program a Qsoft SUP könyvelőprogram vegyes importfájlját készen adja",
    status: "available",
    priceId: "sup_nyito_vegyes_konyvelo_alap_licenc",
    price: 19900,
    currency: "HUF",
    image: nyitoVegyesImg,
    metaTitle: "XLNT Nyitó és Vegyes Könyvelő – SUP kiadás | EXCELlent",
    metaDescription:
      "Nyitó egyenlegek, havi vegyes és bérkönyvelés Excelben, Qsoft SUP vegyes importfájllal.",
    intro: [
      "A hónap végi vegyes könyvelés és a nyitás a legidőigényesebb, legtöbb kézi munkát követelő feladatok közé tartozik. Ez az eszköz Excelben, ismerős felületen oldja meg mindezt: Ön beilleszti vagy rögzíti a tételeket, a program pedig előállítja a Qsoft SUP által beolvasható importfájlt – gépelés, átszámozgatás és tükörsor-párosítás nélkül.",
    ],
    features: [
      "Nyitás: nyitó egyenlegek könyvelése ellenszámlával (491), egyetlen lapon.",
      "Vegyes és bér: havi vegyes tételek és teljes bérkönyvelés, 12 hónap készen előkészítve.",
      "Qsoft SUP export: a Qsoft SUP hivatalos lap-alapú (.xls) importfájljának automatikus előállítása.",
      "Deviza: MNB-árfolyam lekérdezés és devizás tételek kezelése.",
      "Segédeszközök: teljesítési időpont kalkulátor, munkanap-számítás, számlatükör, kölcsön-nyilvántartás.",
      "Kommunikáció: teljesítés-igazoló e-mail (magyar és angol) kiküldése.",
      "Beolvasás: PDF-beolvasó a bizonylatok gyorsabb rögzítéséhez.",
    ],
    why: "A SUP kiadás a Qsoft SUP könyvelőprogram saját beolvasási rendjét követi (a feladott lap kerül a SUP-ba). A program a betöltött adatokból dolgozik; az áfamentes vegyes és nyitó tételeket kezeli. Áfás vagy devizás vegyes tételhez egy rövid egyeztetés után illesztjük a formátumot. Excel (Windows) és engedélyezett makrók szükségesek; a fájl saját, egyszeri licencű munkafüzet.",
    tiers: [
      {
        id: "alap_licenc",
        label: "Alap licenc – 1 adószám",
        price: 19900,
        note: "Egy céget könyvelő vállalkozásnak, saját könyveléshez. Éves licenc.",
        priceId: "sup_nyito_vegyes_konyvelo_alap_licenc",
      },
      {
        id: "iroda_licenc",
        label: "Iroda licenc – korlátlan adószám",
        price: 49900,
        note: "Könyvelőirodának, tetszőleges számú ügyfél könyveléséhez. Éves licenc.",
        priceId: "sup_nyito_vegyes_konyvelo_iroda_licenc",
      },
    ],
    download: {
      fileName: "SUP_Nyito_Vegyes_Konyvelo.xlsm",
      storagePath: "sup-nyito-vegyes-konyvelo/SUP_Nyito_Vegyes_Konyvelo.xlsm",
    },
  },
  {
    slug: "telefonszamla-konyvelo",
    name: "XLNT Telefonszámla Könyvelő",
    tagline: "Telefonszámlából könyvelés – percek alatt, hívószámonként, hibátlan áfával",
    status: "available",
    priceId: "telefonszamla_konyvelo_alap_licenc_1_adoszam",
    price: 14900,
    currency: "HUF",
    image: termekekImg,
    metaTitle: "XLNT Telefonszámla Könyvelő | EXCELlent",
    metaDescription: "Telefonszámlából könyvelés – percek alatt, hívószámonként, hibátlan áfával.",
    intro: [
      "A többtelefonszámos céges számlák könyvelése hónapról hónapra ugyanaz a fárasztó, hibalehetőségekkel teli kézi munka. A Telefonszámla Könyvelő beolvassa a PDF-számlát, hívószámonként szétbontja a tételeket, és egyetlen kattintással a könyvelőprogramjába importálható fájlt készít – helyes áfakulcsokkal és a telefonszolgáltatás magán/céges áfabontásával együtt. A Magyar Telekom (mobil és vezetékes), a Yettel és a One üzleti számláit automatikusan felismeri.",
      "Könyvelőirodáknak és cégeknek, amelyek több hívószámos, üzleti mobilszámlákat könyvelnek (Magyar Telekom – mobil és vezetékes –, Yettel, One), és RLB, Kulcs-Soft, Novitax, Pénzszám vagy MS Dynamics NAV (Navision) rendszert használnak.",
    ],
    features: [
      "Időt spórol: a havi telefonszámla-könyvelés kézi munkája perces feladattá zsugorodik.",
      "Ellenőrzött: a program a bontás összegét hívószámonként összeveti a számla végösszegével, és csak akkor tölti ki, ha egyezik (rekonciliáció). Ha nem, jelzi – nem tippel.",
      "Rugalmas: három szolgáltató automatikus felismerése és négy könyvelőrendszerbe export – nem kell külön eszköz.",
      "Beolvasás: Magyar Telekom mobil ÉS vezetékes, Yettel és One üzleti számla automatikus felismerése (fejléc, hívószámok / szolgáltatás-azonosítók, áfa-összesítő). A régebbi Telekom-elrendezéseket (2018–2022, szkennelt példányokat is) szintén felismeri.",
      "Automatikus bontás: szöveges PDF-nél hívószámonként (vezetékes számlánál szolgáltatásonként) Telefon (27%), Internet/adat (5%), Parkolás és készülékbiztosítás (áfamentes) tételekre bont; a szolgáltatói kedvezményeket is kezeli.",
      "Bontás: hívószámhoz munkaszám rendelhető; a telefontétel bruttójából automatikus magán / céges nem-levonható / céges levonható + áfa sorok (szabadon állítható százalékok és főkönyvi számok).",
      "Kontírozás: kész könyvelési leképezés (költség- és szállító-főkönyvek, áfakódok); a szállító törzsben a Magyar Telekom, a Yettel és a One előre felvéve (adószám, cím, Követel-főkönyv).",
      "SZJA + SZOCHO: a magáncélú 20%-ra – igény szerint, a fő lapon kapcsolható – kiszámolja az SZJA-t és a szochót (egyes meghatározott juttatás), külön vegyes tételként. A kulcsok a hatályos értékek, de átírhatók.",
      "Export: RLB, Kulcs-Soft, Novitax, Pénzszám, MS Dynamics NAV (Navision) – plusz általános CSV. A formátumok a hivatalos importmakrókkal, illetve a Navision esetén a kapott Purchase Header/Line mintával egyeznek.",
    ],
    why: "Szöveges PDF-ből a beolvasás és a hívószámonkénti bontás pontos – a tesztelt hét szövegréteges Telekom- (mobil és vezetékes), Yettel- és One-számlán minden szekció fillérre egyezett a számla végösszegével. Régi, szkennelt (kép-alapú) számlánál a program tűrő mintával olvassa ki a hívószámonkénti végösszegeket, de tételt csak akkor képez, ha azok pontosan kiadják a számla végösszegét: a három tesztelt szkennelt számlából egynél sikerült, kettőnél a program kiírja, mit olvasott ki, és Te viszed fel az összegeket (a magyar OCR-hez a Tesseract magyar nyelvi csomag ajánlott). A telefon-áfabontás százalékai, az SZJA/szocho kulcsai és minden főkönyvi szám a saját számlatükrödhöz, illetve a mindenkori jogszabályhoz igazíthatók a programon belül.",
    tiers: [
      {
        id: "alap_licenc_1_adoszam",
        label: "Alap licenc – 1 adószám",
        price: 14900,
        note: "Egy vállalkozás / adószám részére.",
        priceId: "telefonszamla_konyvelo_alap_licenc_1_adoszam",
      },
      {
        id: "iroda_licenc_korlatlan_adosz",
        label: "Iroda licenc – korlátlan adószám",
        price: 39900,
        note: "Könyvelőirodáknak, tetszőleges ügyfélszámmal.",
        priceId: "telefonszamla_konyvelo_iroda_licenc_korlatlan_adosz",
      },
    ],
    download: {
      fileName: "telefon_konyvelo.exe",
      storagePath: "telefonszamla-konyvelo/telefon_konyvelo.exe",
    },
  },
  {
    slug: "univerzalis-bank-konverter",
    name: "XLNT Univerzális bankkivonat-konverter",
    tagline: "Automatikus bankkivonat-konverter könyvelőknek és vállalkozásoknak",
    status: "available",
    priceId: "univerzalis_bank_konverter_egyszeri_licenc_1_pc",
    price: 19900,
    currency: "HUF",
    image: univerzalisBankkonverterImg,
    metaTitle: "XLNT Univerzális bankkivonat-konverter | EXCELlent",
    metaDescription: "Bankkivonatok PDF, Excel, CSV, XML és képfájlokból Excelbe vagy könyvelőprogram-importba. OCR, egyenlegellenőrzés, RLB, Kulcs-Soft, SAP és Navision / BC.",
    intro: [
      "A könyvelőirodák és vállalkozások egyik legnagyobb időrabló feladata a havi bankkivonatok kézi rögzítése vagy félig manuális másolgatása.",
    ],
    features: [
      "Univerzális és intelligens felismerés: A szoftver automatikusan felismeri a forrást – K&H, OTP, CIB, Erste, MBH, Raiffeisen, Gránit, BinX, Wise, Payoneer, TeslaPay, DHB Bank, Első Fedezetkezelő, Nurol és mások –, a formátumot (PDF, Excel, CSV, MT940, camt XML, Electra STM, kép) és a nyelvet (magyar vagy angol kivonat). Nem kell a felhasználónak kézzel beállítania semmit.",
      "Szkennelt PDF-ek feldolgozása (OCR): Sokan csak kinyomtatott, majd visszaszkennelt bizonylatokat kapnak. A beépített Tesseract OCR segítségével a szkennelt kivonatok is beolvashatók – a régi, rossz minőségű OTP-kivonatoktól az Erste, MBH és Gránit kivonatokig –, a vízjeles, halvány nyomatú oldalaké is.",
      "Többféle kimenet és könyvelőprogram-kompatibilitás: A strukturált Excel és CSV mellett közvetlenül könyvelőprogram-importot is készít: RLB (egysoros vagy többsoros CSV), Kulcs-Soft univerzális banki import, SAP (camt.053 XML vagy MT940), Navision / Business Central (három elterjedt CSV-elrendezésben), de kérhető a kivonat teljes szövege is Excelbe. A könyvelőprogramok így azonnal be tudják fogadni az adatokat.",
      "Beépített matematikai ellenőrzés: A program minden kivonatnál összeveti a nyitó és záró egyenleget a tranzakciók összegével, és jelzi, ha nem egyezik – így az elgépelésből vagy hiányzó oldalakból eredő hiba nem marad rejtve. A terhelések a strukturált kimenetben mindig negatív előjellel, a könyvelőprogram-importban az adott program elvárása szerint szerepelnek.",
      "Fotózott vagy képként kapott kivonatok: Laponként szkennelt vagy telefonnal lefényképezett kivonatok is feldolgozhatók: JPG, PNG, TIFF (többoldalas is), BMP, WEBP és HEIC (iPhone) formátumban. A program a ferde vagy elforgatott fotót kiegyenesíti, a halvány nyomatot is olvassa, egy mappa napi kivonatait számlánként és devizánként egy kivonattá fűzi össze, a kísérőlevelet és a nem bankkivonat lapokat pedig kihagyja. Valódi mintán – 132 telefonos fotó, 103 OTP-kivonat – minden kivonat egyenlege rendben volt.",
      "Extra ellenőrzések képes kivonatnál: A felismert bankszámlaszám ellenőrzőszámát (CDV) és az IBAN-t is ellenőrzi; az OCR által elvesztett mínuszjelet az egyenleg alapján visszaállítja; figyelmeztet, ha két egymást követő kivonat záró és nyitó egyenlege nem egyezik (hiányzó kivonat gyanúja).",
      "Több számla, több nyelv: Ha egy PDF több számla kivonatát tartalmazza (pl. K&H), számlánként külön kivonatot készít. Az angol nyelvű kivonatokat (K&H, Raiffeisen, Wise, Erste NetBank, TeslaPay, DHB Bank) és a devizás számlákat is kezeli; a többoldalas Wise-kivonat minden tételét, a kártyás tételek dátumát és a partner nevét is kiolvassa.",
      "Érthető üzenetek: Jelszóval védett PDF-nél megmondja, mit kell tenni; ha a gépről hiányzik a szövegfelismeréshez szükséges magyar nyelvi adat, kiírja a hiányzó fájl helyét és a pótlás módját.",
      "Rugalmas telepítés és licenc: Választható, hogy a szövegfelismerő (Tesseract OCR) a programba épüljön-e, így a vásárló gépén nem kell külön telepíteni. A program grafikus felülettel és parancssorból (CLI) is futtatható, licencelve is kiadható (időkorlát, adószám-szűrés, gépre kötés).",
    ],
    tiers: [
      {
        id: "egyszeri_licenc_1_pc",
        label: "Egyszeri licenc (1 PC)",
        price: 19900,
        note: "Egyéni könyvelőknek, mikro-vállalkozásoknak. Egy géphez kötve, örökös használat az aktuális verzióra.",
        priceId: "univerzalis_bank_konverter_egyszeri_licenc_1_pc",
      },
      {
        id: "irodai_licenc_multi_pc_cli",
        label: "Irodai licenc (multi-PC, CLI)",
        price: 49900,
        note: "Könyvelőirodáknak: gépre kötés nélkül, korlátlan számú gépen használható. Automatizált CLI script futtatási lehetőséggel, 1 év ingyenes frissítéssel.",
        priceId: "univerzalis_bank_konverter_irodai_licenc_multi_pc_cli",
      },
    ],
    download: {
      fileName: "bankkivonat.exe",
      storagePath: "univerzalis-bank-konverter/bankkivonat.exe",
    },
  },
  {
    slug: "wifi-jelszo-nezo",
    name: "XLNT WiFi Jelszó Néző",
    tagline: "Elfelejtett Wi‑Fi jelszavak – a saját gépén, egy kattintással",
    status: "available",
    priceId: "wifi_jelszo_nezo_egyszeri_licenc",
    price: 2900,
    currency: "HUF",
    image: wifiJelszoImg,
    metaTitle: "XLNT WiFi Jelszó Néző | EXCELlent",
    metaDescription:
      "Az ezen a gépen elmentett Wi-Fi jelszavak egy listában, másolással és CSV-exporttal. Windowsra.",
    intro: [
      "Új telefon, új laptop, vendég az irodában – és a Wi-Fi jelszó rég feledésbe merült. A XLNT WiFi Jelszó Néző összegyűjti és áttekinthető listában megmutatja mindazokat a Wi-Fi jelszavakat, amelyeket ez a számítógép korábban elmentett. Nincs regisztráció, nincs bonyolult telepítés: elindítja, és látja.",
      "Könyvelőirodáknak, rendszergazdáknak, informatikusoknak, ügyfélszolgálatoknak – és mindenkinek, aki több gépet kezel, vagy egyszerűen csak gyorsan szeretné visszakeresni egy korábban beállított hálózat jelszavát, anélkül hogy a routert kellene előkeresnie.",
    ],
    features: [
      "Minden mentett hálózat egy helyen: az összes eltárolt Wi-Fi és a hozzá tartozó jelszó azonnal, egy listában.",
      "Másolás egy kattintással: a „Másol” gombbal a jelszó rögtön a vágólapra kerül.",
      "Összes másolása / CSV-export: az egész lista beilleszthető Excelbe, vagy elmenthető CSV-be (magyar Excellel közvetlenül nyitható, UTF-8 + pontosvessző).",
      "Magyar Windowson is megbízható: a kiolvasás nyelvfüggetlen módszerrel dolgozik, nem a rendszernyelvtől függő szövegből.",
      "Okos felismerés: a nyílt és a vállalati (802.1X) hálózatokat külön, félreértés nélkül jelöli.",
      "Tiszta, modern felület: sötét, jól olvasható kezelőfelület – reklámok és kéretlen kiegészítők nélkül.",
      "Hordozható: egyetlen futtatható program, telepítés nélkül is elindul.",
    ],
    why: "Windows rendszerre készült. Csak az ezen a gépen korábban elmentett, saját hálózatokat mutatja – pontosan azt, amit a Windows Beállítások is elérhetővé tesz, csak egy helyre gyűjtve. A jelszavak megjelenítéséhez rendszergazdai jogosultság kell; a program indításkor felkéri erre.",
    tiers: [
      {
        id: "egyszeri_licenc",
        label: "Egyszeri licenc – 1 eszköz",
        price: 2900,
        note: "Egyszeri licencdíj, egy eszközre.",
        priceId: "wifi_jelszo_nezo_egyszeri_licenc",
      },
    ],
    download: {
      fileName: "XLNT_WiFi_Jelszo.exe",
      storagePath: "wifi-jelszo-nezo/XLNT_WiFi_Jelszo.exe",
    },
  },
  {
    slug: "auditxml-ellenorzo-javito",
    priceId: "auditxml_ellenorzo_javito_teljes_licenc",
    name: "XLNT AuditXML Ellenőrző-Javító",
    tagline: "Egyszerű ellenőrző és javító eszköz MKVK AuditXML és NAV számla adatexport XML-ekhez",
    status: "available",
    price: 4990,
    currency: "HUF",
    image: auditXmlImg,
    metaTitle: "XLNT AuditXML Ellenőrző-Javító | EXCELlent",
    metaDescription: "MKVK AuditXML és NAV számla adatexport XML-ek ellenőrzése és javítása: karakterek, dátumok, fejléc és EU-adószám. Önálló Windows-program.",
    intro: [
      "Egy kis, önálló Windows-segédeszköz, amely gyorsan ellenőrzi az AuditXML és a NAV számla adatexport állományokat, és a leggyakoribb, gépiesen javítható hibákat – külön rákérdezés után – ki is javítja: sérült ékezetek, rossz kódolás, érvénytelen vezérlő- és karakterhivatkozások, túl hosszú mezők, hibás dátum- és tizedesjel-formátum, hiányzó fejlécadatok. Amit nem lehet biztonságosan javítani, azt csak jelzi.",
      "A program áttekinthető, sötét témájú felülete bal oldalon az ellenőrzést, jobb oldalon a részletes naplót mutatja.",
    ],
    features: [
      "Két formátum, egy eszköz: MKVK AuditXML (1.0.1.0, 1.0.23.0 és 1.0.26.0) és NAV számla adatexport XML; a formátumot a gyökérelem alapján automatikusan felismeri.",
      "Séma-ellenőrzés: a beépített hivatalos XSD sémák szerint ellenőriz, internet és külön sémafájl nélkül.",
      "Karakterszintű javítás: sérült ékezetek és kódolás helyreállítása, érvénytelen vezérlőkarakterek és tiltott karakterhivatkozások (pl. &#x1F;) eltávolítása, escapeletlen & javítása.",
      "Formátumjavítás: túl hosszú mezők levágása, hibás dátum- és tizedesjel-formátum igazítása a séma szerinti alakra, érték módosítása nélkül.",
      "Fejléc-pótlás: AuditXML-nél a hiányzó kötelező fejléc (Verzió, Létrehozó program, Létrehozva) pótlása.",
      "Közösségi adószám rendezése: a magyar adószám mezőbe tévedt külföldi (közösségi) adószám áthelyezése a megfelelő EU-adószám mezőbe – ütköző vagy bizonytalan esetben csak jelzéssel.",
      "Napló és biztonság: minden észlelt és javított hibáról tételes napló készül; a javított fájl külön mentődik, az eredeti érintetlen marad.",
      "Öt lépésben dolgozik: beolvasás, karakterjavítás, séma-ellenőrzés, automatikus javítás, kész XML.",
    ],
    why: "Könyvelőirodáknak, könyvvizsgálóknak és vállalati pénzügyeseknek, akik MKVK AuditXML vagy NAV számla adatexport állományokat állítanak elő vagy fogadnak, és biztosra akarnak menni a beküldés előtt. Gyorsabb a hibakeresés és -javítás, mint kézzel; a beadás előtt kiderül, ha valami nem felel meg a sémának. A program nem talál ki és nem ír felül adatot; ami bizonytalan vagy ütköző, azt csak jelzi. Két gombbal használható, nem kell hozzá XML-ismeret. Rendszerkövetelmény: Windows 10 / 11 (64 bit), önálló .exe – nem igényel Python-, Office- vagy internet-hozzáférést a működéshez; az adatok a gépen maradnak.",
    tiers: [
      {
        id: "teljes_licenc",
        label: "Teljes licenc",
        price: 4990,
        note: "Egyszeri díj, korlátlan használat – nincs havi vagy éves költség.",
        priceId: "auditxml_ellenorzo_javito_teljes_licenc",
      },
    ],
    download: {
      fileName: "AuditXML_Ellenorzo_Javito.exe",
      storagePath: "auditxml-ellenorzo-javito/AuditXML_Ellenorzo_Javito.exe",
    },
  },
  {
    slug: "devizabank",
    priceId: "devizabank_egy_devizanem_atlagaras",
    name: "XLNT DEVIZABANK",
    tagline: "Devizás bankszámla nyilvántartó és árfolyam-elszámoló Excel könyvelőirodáknak",
    status: "available",
    price: 19900,
    currency: "HUF",
    image: devizabankImg,
    metaTitle: "XLNT DEVIZABANK – devizás bankszámla nyilvántartó Excel | EXCELlent",
    metaDescription:
      "Devizaszámla nyilvántartás átlagáras és FIFO elszámolással, automatikus MNB árfolyam-lekérdezéssel. EUR, USD, GBP, JPY.",
    intro: [
      "A devizaszámlák csökkenő tételeit a számviteli törvény szerint kizárólag FIFO vagy átlagáras módszerrel szabad elszámolni – ezt a 2022-es „Eszközök” és „Források” könyvvizsgálói kamarai előadások is megerősítették. Az, hogy egy esetleges (akár havi) átértékelés utólag „rendbe teszi” a számokat, nem mentesít a szabály alól.",
      "A gyakorlatban ugyanakkor kevés program – Excel-sablon még kevesebb – kezeli helyesen azt a helyzetet, amikor a devizaszámla egyenlege nullán át fordul, vagy negatívba megy. A fejlesztő a hazai és nemzetközi könyvelőprogramok döntő többségével dolgozott már (RLB-től SAP-ig), és mindegyiknél talált olyan esetet, amit vagy egyáltalán nem, vagy csak tételek szétbontásával lehetett helyesen könyvelni.",
      "A XLNT DEVIZABANK a „Deviza_számla” munkalap fejlécének kitöltésével (cégnév, bank, devizanem, év, elszámolási mód) azonnal használatba vehető. A táblázat zölddel a növekedést, narancssárgával a csökkenést, sárgával a kézzel kitöltendő tétel-árfolyam mezőket jelöli, így első pillantásra látszik, mit kell kitölteni és mit számol a program automatikusan.",
    ],
    features: [
      "A hat speciális eset automatikus felismerése: a „H” és „I” oszlop dönti el, melyik módszer alkalmazandó, a könyvelőnek egyetlen tételt sem kell szétbontania.",
      "Pozitívból kerek 0-ára csökkenő deviza összeg – forintban sem marad egy fillér sem.",
      "Negatívból kerek 0-ára növő deviza összeg – forintban sem marad egy fillér sem.",
      "Pozitívból egy tételben negatívba fordulás – nulláig átlagáron csökken, onnantól MNB-árfolyamon lesz egyre negatívabb.",
      "Negatívból egy tételben pozitívba fordulás – nulláig átlagáron nő, onnantól MNB-árfolyamon nő tovább.",
      "Negatívból még negatívabb egyenleg – MNB-árfolyamon, hiszen ez gyakorlatilag hitelfelvétel; negatívból a nulla felé közelítés – átlagáron, hiszen ez hiteltörlesztés.",
      "Automatikus MNB árfolyam-lekérdezés: a beépített makró letölti és tárolja az MNB napi középárfolyamait, nem kell kézzel másolgatni.",
      "Kész, kitöltendő sablon színkódolt oszlopokkal és „Használati” munkalappal.",
      "„MINTA” munkalap valós szerkezetű, fiktív adatokkal feltöltött havi forgalommal – nulla-átfutással és negatívba fordulással.",
      "Átlagáras és FIFO változat, EUR, USD, GBP és JPY devizanemre; a nagy árfolyamszámok miatt a kerekítés 8 tizedesjegyre növelve, hogy a forintosítás forintra pontos maradjon.",
    ],
    why: "Elsősorban olyan könyvelőirodáknak és pénzügyi szakembereknek, akik devizaszámlával rendelkező ügyfeleket könyvelnek, és akiknek jelenlegi programja vagy Excel-sablonja nem, vagy csak tételek mesterséges szétbontásával kezeli a fenti hat esetet. Korlátok őszintén: a XLNT DEVIZABANK Excel/VBA-alapú munkafüzet, nem önálló adatbázisra épülő könyvelőprogram – a tételeket kézzel (bankkivonatból) kell rögzíteni, automatikus bankkivonat-importot nem tartalmaz. Használatához Microsoft Excel szükséges, makrókat engedélyező beállítással. A program lapvédelemmel és időkorláthoz kötött licenccel védett; a licencidőszak lejárta után a fejlesztőtől kérhető a frissítés.",
    tiers: [
      {
        id: "egy_devizanem_atlagaras",
        label: "Egy devizanem, átlagáras",
        price: 19900,
        note: "Egy választott devizanem (pl. csak EUR), átlagáras elszámolással, céges licenc.",
        priceId: "devizabank_egy_devizanem_atlagaras",
      },
      {
        id: "egy_devizanem_atlag_fifo",
        label: "Egy devizanem, átlagáras + FIFO",
        price: 24900,
        note: "Egy választott devizanem mindkét elszámolási módszerrel, céges licenc.",
        priceId: "devizabank_egy_devizanem_atlag_fifo",
      },
      {
        id: "teljes_csomag",
        label: "Teljes csomag – 4 devizanem, mindkét módszer",
        price: 39900,
        note: "EUR, USD, GBP és JPY változat, átlagáras és FIFO módszerrel együtt.",
        priceId: "devizabank_teljes_csomag",
      },
    ],
    download: {
      fileName: "XLNT DEVIZABANK.zip",
      storagePath: "devizabank/DEVIZABANK.zip",
    },
  },
  {
    slug: "mnb-era-jelentesgenerator",
    priceId: "mnb_era_licenc",
    name: "XLNT MNB ERA Jelentésgenerátor (R09 és R12)",
    tagline:
      "Jegybanki adatszolgáltatások beküldhető XML/CSV fájljának elkészítése Excelből – egyetlen gombnyomással",
    status: "available",
    price: 29900,
    currency: "HUF",
    image: mnbEraImg,
    metaTitle: "XLNT MNB ERA Jelentésgenerátor R09 és R12 | XLNTBI",
    metaDescription:
      "R09 és R12 jegybanki adatszolgáltatások beküldhető XML/CSV fájljának elkészítése Excelből.",
    intro: [
      "Az MNB felé teljesítendő R09 és R12 jegybanki adatszolgáltatások beküldése az ERA/STEFI rendszerben szigorú formátumszabályokhoz kötött: előírt fájlnév, XML-séma vagy sorkódos CSV-szerkezet, pontos dátum- és számformátumok. A kézi összeállítás lassú és hibalehetőségekkel teli – egyetlen elrontott vessző vagy dátumkód a teljes jelentés visszautasítását okozhatja.",
      "Az MNB ERA Jelentésgenerátor két Excel-sablon és a hozzájuk tartozó VBA-makró, amelyek a megszokott táblázatos környezetben kitöltött adatokból a hivatalos STEFI Felhasználói kézikönyv előírásai szerinti, beküldhető R09 és R12 jelentésfájlt állítják elő – helyes fájlnévvel és szerkezettel.",
    ],
    features: [
      "R09 és R12 adatszolgáltatáshoz külön Excel-sablon egyetlen csomagban.",
      "XML és sorkódos statisztikai CSV kimenet a STEFI-be beküldhető formátumban.",
      "Automatikus, előírás szerinti fájlnév a vonatkozási idő és a törzsszám alapján.",
      "Eredeti (E), módosító (M), nemleges teljes jelentés (N), valamint táblánkénti nemleges jelölés kezelése.",
      "Táblánként egy munkalap, az A oszlopban sorkóddal és mellette a cellaadatokkal.",
      "Windows-1250 kódolású CSV CRLF sorvégekkel, automatikus idézőjelezéssel, pontos dátum- és számformátumokkal.",
      "Hiányzó törzsszám, érvénytelen dátum, sorkód nélküli adatsor és hiányzó oszlopszám esetén konkrét magyar hibaüzenet.",
      "A generált fájl beküldés előtt a STEFI „Ellenőrzés” funkciójával validálható.",
    ],
    why: "Microsoft Excel szükséges Windows rendszeren, 32 vagy 64 bites változatban, engedélyezett makrókkal. A tábla- és sorkódokat az MNB aktuális szabálycsomagja határozza meg. Az éles beküldéshez érvényes ERA-regisztráció szükséges; a beküldést és a végső ellenőrzést az MNB STEFI rendszere végzi.",
    tiers: [
      {
        id: "licenc",
        label: "R09 és R12 licenc",
        price: 29900,
        note: "A csomag az R09 és R12 Excel-sablont egyaránt tartalmazza.",
        priceId: "mnb_era_licenc",
      },
    ],
    download: {
      fileName: "MNB_ERA.zip",
      storagePath: "mnb-era-jelentesgenerator/MNB_ERA.zip",
    },
  },
  {
    slug: "ingatlanalap-mnb-jelentes-elokeszito",
    priceId: "ingatlanalap_mnb_licenc",
    name: "XLNT Ingatlanalap MNB Jelentés-előkészítő – NEÉ Számoló és ERA/STEFI Generátor",
    tagline:
      "Nettó eszközérték-számítás, ingatlankitettség-nyilvántartás és beküldhető MNB-jelentés egy Excel-munkafüzetben",
    status: "available",
    price: 39900,
    currency: "HUF",
    image: ingatlanalapMnbImg,
    metaTitle: "XLNT Ingatlanalap MNB Jelentés-előkészítő (NEÉ, 50A, 51M) | XLNTBI",
    metaDescription:
      "NEÉ-számoló, 51M ingatlankitettség és 50A jelentéslap egy Excel-munkafüzetben, beépített ERA/STEFI generátorral.",
    intro: [
      "Az ingatlanalapot kezelő alapkezelőknek negyedévenként számot kell adniuk az alap ingatlankitettségének változásáról (51M jelentés), valamint rendszeresen meg kell állapítaniuk és jelenteniük az alap nettó eszközértékét (50A jelentés). A két jelentés tartalmilag összefügg: az ingatlanok értékének negyedéves változása közvetlenül befolyásolja a NEÉ-t – ezt a kapcsolatot kézzel követni időigényes és hibalehetőségekkel teli.",
      "Az Ingatlanalap MNB Jelentés-előkészítő egyetlen Excel-munkafüzetben köti össze az ingatlannyilvántartást, a NEÉ-számítást és a beküldhető jelentésfájl előállítását: az 51M táblában rögzített ingatlanadatok automatikusan gurulnak át a NEÉ-számolóba, onnan pedig a beépített generátor állítja elő az MNB felé beküldhető fájlt.",
    ],
    features: [
      "NEÉ számoló: eszközök mínusz kötelezettségek, ingatlanalap-specifikus tételbontással (ingatlanfinanszírozási hitelek, ingatlantranzakciós és -hasznosítási kötelezettségek külön sorban).",
      "Sorozatonkénti bontás: az egy jegyre jutó NEÉ automatikusan 6 tizedesjegyre, matematikai kerekítéssel számítódik, az 50A/50W kitöltési előírás szerint.",
      "51M tábla: ingatlanonkénti nyitó-növekedés-csökkenés-záró állomány a hatályos kitöltési előírás szerinti oszlopszerkezettel; a záró állomány képlettel számítódik.",
      "Összekötött lapok: az ingatlanok értéke automatikusan átkerül az 51M záró állományából a NEÉ-számolóba – nincs kétszeres adatbevitel.",
      "50A jelentéslap: a sorozatadatok képlettel töltődnek a NEÉ-számolóból.",
      "Beépített ERA/STEFI generátor: a kész adatokból egy gombnyomással beküldhető XML, sorkódos CSV vagy felügyeleti CSV (FCSV) fájl készül, a hivatalos fájlnév-konvenció szerint.",
      "Beépített ellenőrzések: hiányzó törzsszám, érvénytelen dátum, sorkód nélküli adatsor esetén magyar nyelvű, konkrét hibaüzenet.",
      "A termék tartalmazza az általános MNB ERA Jelentésgenerátor funkcióit is.",
    ],
    why: "Microsoft Excel szükséges Windows rendszeren, 32 vagy 64 bites változatban, engedélyezett makrókkal (.xlsm). Az 51M tábla 1–11. oszlopa a hatályos kitöltési előírás szerinti; a további oszlopok pontos megnevezéseit és a sorkódképzést a mindenkori szabálycsomaggal érdemes egyeztetni beküldés előtt. Az éles beküldéshez érvényes ERA-regisztráció szükséges; a beküldést és a végső ellenőrzést az MNB STEFI rendszere végzi.",
    tiers: [
      {
        id: "licenc",
        label: "Licenc / gép",
        price: 39900,
        priceId: "ingatlanalap_mnb_licenc",
      },
    ],
    download: {
      fileName: "Ingatlanalap_MNB_jelentesek_NEE.xlsm",
      storagePath: "ingatlanalap-mnb-jelentes-elokeszito/Ingatlanalap_MNB_jelentesek_NEE.xlsm",
    },
  },
  {
    slug: "kapcsoltsag-ellenorzo",
    priceId: "kapcsoltsag_ellenorzo_licenc",
    name: "XLNT Kapcsoltság-ellenőrző",
    tagline:
      "Tao. tv., számviteli tv. és KKV tv. szerinti kapcsoltság külön-külön, egyetlen Excel munkafüzetben",
    status: "available",
    price: 5990,
    currency: "HUF",
    image: kapcsoltsagEllenorzoImg,
    metaTitle: "XLNT Kapcsoltság-ellenőrző Excel | XLNTBI",
    metaDescription:
      "Kapcsolt, kapcsolódó és partnervállalkozás vizsgálata a Tao. tv., a számviteli tv. és a KKV tv. szerint, külön eredménysorokban.",
    intro: [
      "A kapcsoltság vizsgálatánál gyakori nehézség, hogy a Tao. törvény, a számviteli törvény és a KKV törvény eltérő fogalmakat és küszöböket használ ugyanarra a tulajdonosi vagy irányítási helyzetre. A Kapcsoltság-ellenőrző a megadott adatok alapján elkülönítve mutatja meg, hogy a vállalkozások kapcsoltak vagy kapcsolódók-e a három törvény logikája szerint.",
      "A munkafüzetben a sárga mezők jelzik a kitöltendő adatokat: tulajdoni részesedés, szavazati jog, többségi befolyás és a KKV-kapcsolat. Az eredményblokk külön sorokban, rövid automatikus indoklással segíti az első értékelést – így a minősítés, a dokumentálás vagy egy belső ellenőrzés gyorsabban és rendezettebben készíthető elő.",
    ],
    features: [
      "Sárga, jól látható kitöltendő bemeneti mezők.",
      "Automatikus eredmények és rövid, érthető indoklás.",
      "Tao. tv. szerinti kapcsolt vállalkozás vizsgálata.",
      "Számviteli tv. szerinti kapcsoltság, jelentős tulajdoni részesedés és egyéb részesedési viszony.",
      "KKV tv. szerinti kapcsolódó vállalkozás és partnervállalkozás.",
      "Magyar és angol nyelvű jogszabályi összefoglaló lap.",
      "Szerkeszthető, újra felhasználható Excel-formátum.",
      "Kinek készült: könyvelőknek, adótanácsadóknak, könyvvizsgálóknak, cégvezetőknek, pályázati és KKV-minősítéshez adatot gyűjtő vállalkozásoknak.",
    ],
    why: "A termék előzetes döntéstámogató előszűrő eszköz, amely nem helyettesíti az egyedi adózási, számviteli vagy jogi tanácsadást. Közvetett tulajdonosi láncok, közeli hozzátartozói kapcsolatok, csoportszintű viszonyok és speciális irányítási jogok esetén szakértői felülvizsgálat szükséges. A jogszabályok változása miatt időszakos frissítés ajánlott. Microsoft Excel szükséges, engedélyezett makrókkal (.xlsm).",
    steps: [
      {
        title: "Bemeneti adatok kitöltése",
        text: "Töltse ki a sárga mezőket a rendelkezésre álló tulajdoni, szavazati, irányítási és KKV-adatokkal.",
      },
      {
        title: "Eredmények áttekintése",
        text: "Nézze meg a külön eredménysorokat: a három törvény eltérő fogalmai nem mosódnak össze.",
      },
      {
        title: "Előszűrés és ellenőrzés",
        text: "Összetett tulajdonosi vagy irányítási struktúra esetén használja a fájlt előszűrésként, majd ellenőrizze a teljes tényállást.",
      },
    ],
    tiers: [
      {
        id: "licenc",
        label: "Alapverzió",
        price: 5990,
        note: "Kapcsoltság-ellenőrző Excel, bemeneti és eredményblokkok, magyar és angol összefoglaló lap.",
        priceId: "kapcsoltsag_ellenorzo_licenc",
      },
    ],
    download: {
      fileName: "Kapcsoltsag_ellenorzo.zip",
      storagePath: "kapcsoltsag-ellenorzo/Kapcsoltsag_ellenorzo.zip",
    },
  },
  {
    slug: "vallalkozas-meret-besorolo",
    priceId: "vallalkozas_meret_besorolo_licenc",
    name: "XLNT Vállalkozásméret-besoroló",
    tagline: "Átlátható segítség a mikro-, kis-, közép- és nagyvállalati besoroláshoz",
    status: "available",
    price: 4990,
    currency: "HUF",
    image: vallalkozasMeretBesoroloImg,
    metaTitle: "XLNT Vállalkozásméret-besoroló Excel | XLNTBI",
    metaDescription:
      "Excel kalkulátor a KKV-besoroláshoz: létszám, árbevétel és mérlegfőösszeg alapján mikro-, kis-, közép- vagy nagyvállalat. Év végi és év eleji lap.",
    intro: [
      "A Vállalkozásméret-besoroló Excel kalkulátor abban segít, hogy a megadott létszám-, árbevétel- és mérlegfőösszeg-adatok alapján gyorsan áttekinthető legyen a vállalkozás várható KKV-besorolása. A munkafüzet külön kezeli az év végi és az év eleji nézőpontot, így praktikus kiindulópont lehet az innovációs járulék, egyes TAO-kedvezmények és a KKV-minősítés vizsgálatához.",
      "A kitöltendő mezők sárga háttérrel vannak kiemelve, a munkafüzet pedig automatikusan kiszámítja az összesített mutatókat, a forintosított küszöbértékeket, majd kiírja a várható kategóriát: mikro-, kis-, közép- vagy nagyvállalat.",
    ],
    features: [
      "Két külön számítási lap: „Év végi besorolás” a lezárt üzleti év adataihoz, „Év eleji besorolás” az üzleti év első napján fennálló minősítéshez.",
      "Egyszerű adatbevitel: a kitöltendő mezők sárga háttérrel kiemelve.",
      "Automatikus eredmény: összesített mutatók, küszöbértékek és a várható kategória.",
      "Külön mezők a partner- és a kapcsolódó vállalkozások figyelembe veendő adataihoz.",
      "EUR/HUF küszöbértékek a megadott MNB középárfolyam alapján, forintban.",
      "KKV-státusz és az innovációs járulékkal kapcsolatos alapvető besorolási jelzés.",
      "Magyar és angol nyelvű háttéranyag külön lapon.",
      "Szerkeszthető munkafüzet: a lapok nincsenek levédve, saját folyamathoz alakítható.",
    ],
    why: "A munkafüzet döntéstámogató segédlet. A végleges adózási, számviteli vagy jogi döntés előtt mindig ellenőrizni kell az aktuális jogszabályokat, az alkalmazandó kétéves szabályt, valamint a partner- és kapcsolódó vállalkozások konkrét adatait. Microsoft Excel szükséges, engedélyezett makrókkal (.xlsm).",
    steps: [
      {
        title: "Adatok megadása",
        text: "Töltse ki a sárga mezőket: létszám (FTE), éves nettó árbevétel, mérlegfőösszeg, MNB EUR/HUF középárfolyam, állami vagy önkormányzati részesedés.",
      },
      {
        title: "Partner- és kapcsolódó adatok",
        text: "Adja meg a partnervállalkozások arányos, a kapcsolódó vállalkozások teljes hozzáadandó adatait.",
      },
      {
        title: "Eredmény áttekintése",
        text: "Nézze meg az automatikus besorolást, a KKV-státuszt és az innovációs járulékhoz kapcsolódó jelzést, majd ellenőrizze a hatályos jogszabályokat.",
      },
    ],
    tiers: [
      {
        id: "licenc",
        label: "Alapverzió",
        price: 4990,
        note: "Vállalkozásméret-besoroló Excel munkafüzet, év végi és év eleji lap, magyar és angol háttéranyag.",
        priceId: "vallalkozas_meret_besorolo_licenc",
      },
    ],
    download: {
      fileName: "Vallalkozas_meret_besorolo.zip",
      storagePath: "vallalkozas-meret-besorolo/Vallalkozas_meret_besorolo.zip",
    },
  },
  {
    slug: "ifrs-penzugyi-kimutatasok",
    priceId: "ifrs_fs_egy_tarsasag",
    name: "XLNT IFRS Beszámoló",
    tagline:
      "Kétnyelvű IFRS 18 pénzügyi kimutatás-sablon Excelben – mérleg, eredménykimutatás, OCI, saját tőke és cash flow, OBR-beadvánnyal",
    status: "available",
    price: 149000,
    currency: "HUF",
    image: ifrsPenzugyiKimutatasokImg,
    metaTitle: "XLNT IFRS Beszámoló – kétnyelvű IFRS 18 sablon Excelben | XLNTBI",
    metaDescription:
      "Főkönyvi kivonatból gombnyomásra IFRS 18 szerinti mérleg, eredménykimutatás, OCI, saját tőke és cash flow – magyarul és angolul, OBR-beadvánnyal.",
    intro: [
      "Főkönyvi kivonatból, gombnyomásra: mérleg, eredménykimutatás, egyéb átfogó jövedelem, saját tőke változásai és cash flow – az IFRS 18 szerinti szerkezetben, magyarul és angolul. A beadványhoz szükséges PDF-eket és az OBR állományt is elkészíti.",
      "Az IASB 2024 áprilisában kiadta az IFRS 18 „Bemutatás és közzététel a pénzügyi kimutatásokban” standardot, amely leváltja az IAS 1-et. A standard a 2027. január 1-jén vagy azt követően kezdődő éves időszakokra kötelező, korábbi alkalmazás megengedett. Mivel az áttérés visszamenőleges, a 2026-os összehasonlító adatokat is az új szerkezetben kell bemutatni.",
    ],
    features: [
      "Egy adatbevitel, öt kimutatás: a főkönyvi kivonat három oszlopban (tárgyév, előző év, nyitó), a számlatükörhöz rendelt sorkód és IFRS 18 kategória alapján a kimutatások automatikusan elkészülnek.",
      "IFRS 18 szerkezet: az eredménykimutatás az öt kategóriával (működési, befektetési, finanszírozási, nyereségadók, megszűnt tevékenységek) és a három kötelező részösszeggel.",
      "Összköltség és forgalmi költség eljárás között egy legördülővel váltható; opcionális EBITDA-szerű részösszeg.",
      "Cash flow az IFRS 18-cal módosított IAS 7 szerint, indirekt módszerrel, a működési eredményből kiindulva.",
      "Vezetés által meghatározott teljesítménymutatók (MPM-ek) az IFRS 18 szabályai szerint, adó- és NCI-hatással.",
      "OBR-beadvány: fedőlap adatai, a mérleg és eredménykimutatás PDF-exportja, az öt csatolmány bekérése és a 20 MB-os méretkorlát ellenőrzése; .obr állomány készítése.",
      "Tíz beépített egyezőségi ellenőrzés: mérlegegyezés, T=K, hozzárendelés teljessége, záró pénzeszköz és egyebek.",
      "Kétnyelvű (magyar/angol) szótár 427 kulccsal, szabadon átírható megnevezésekkel.",
    ],
    why: "Egyszeri díj, nem előfizetés: a megvásárolt verzió korlátlan ideig használható. Rendszerkövetelmény: Windows és asztali Excel 2010 vagy újabb, engedélyezett makrókkal (a négy .bas modult Alt+F11 importálással kell betölteni; a webes és Mac Excel nem támogatja a VBA-gombokat). A program a bevitt adatokból számol, egyedi beszámolóra készült: az IFRS-re átdolgozást (IFRS 1, 9, 15, 16, IAS 12), a konszolidációt és az EPS-számítást nem végzi.",
    steps: [
      {
        title: "1. Beállítások",
        text: "Nyelv, beszámolási időszak, pénznem, kerekítés és IFRS 18 bemutatási választások egyetlen lapon.",
      },
      {
        title: "2. Számlatükör és főkönyvi kivonat",
        text: "Sorkód- és IFRS 18 kategóriahozzárendelés a számlákhoz, majd a háromoszlopos kivonat bevitele.",
      },
      {
        title: "3. Kimutatások",
        text: "Mérleg, eredménykimutatás, OCI, saját tőke változásai és cash flow automatikusan, a beépített ellenőrzésekkel.",
      },
      {
        title: "4. Beadvány",
        text: "A mérleg és eredménykimutatás PDF-exportja és az OBR .obr állomány elkészítése gombnyomásra.",
      },
    ],
    tiers: [
      {
        id: "egy_tarsasag",
        label: "Egygépes / egy társaság",
        price: 149000,
        note: "Egyszeri díj, egy gépen, egy társasághoz.",
        priceId: "ifrs_fs_egy_tarsasag",
      },
      {
        id: "irodai_korlatlan",
        label: "Irodai / korlátlan társaság",
        price: 349000,
        note: "Egyszeri díj, korlátlan számú társasághoz.",
        priceId: "ifrs_fs_irodai_korlatlan",
      },
    ],
    download: {
      fileName: "XLNT_IFRS_FS_v1_1.xlsm",
      storagePath: "ifrs-penzugyi-kimutatasok/XLNT_IFRS_FS_v1_1.xlsm",
    },
  },
  {
    slug: "ugyvezetoi-dijazas-cegkoltsegek",
    priceId: "ugyvezetoi_dijazas_cegkoltsegek_dokumentum",
    name: "XLNT Ügyvezetői díjazás és cégköltségek",
    status: "available", price: 8990, currency: "HUF", image: knowledgeExecutiveImg,
    metaTitle: "Ügyvezetői díjazás és cégköltségek adózási útmutató | XLNT BI",
    metaDescription: "Kétnyelvű magyar–angol útmutató az ügyvezetői díjazás, járulékok, Wise-kártyás kiadások és céges költségek szabályos elszámolásához.",
    intro: [
      "Külföldi vagy magyar ügyvezető áll a céged élén? Ez a teljes egészében kétnyelvű, magyar–angol adózási útmutató választ ad a Kft. ügyvezetők díjazásának és a céges költségek elszámolásának lényeges kérdéseire.",
      "Példákkal mutatja be az ügyvezetői megbízási díj adóterheit, a kötelező minimumalapokat, valamint a céges eszközök, utazások és Wise-kártyás kiadások elszámolását.",
    ],
    features: [
      "Munkabér, megbízási díj és társas vállalkozói biztosítási státusz.",
      "Külföldi ügyvezetők és a kettős adóztatás gyakorlati kérdései.",
      "SZJA-, TB- és szocho-számítás gyakorlati példával.",
      "Repülőjegy, szálloda, telefon, laptop, cégautó és reprezentáció elszámolása.",
      "Wise-kártyás céges kiadások és az Expense Claim Form kötelező elemei.",
      "Az ügyvezetői díj társaságiadó-alapra gyakorolt hatása.",
    ],
    why: "Kétnyelvű, azonnal használható segítség magyar tulajdonosoknak, külföldi cégvezetőknek és könyvelőknek, jogszabályi hivatkozásokkal és gyakorlati példákkal.",
    tiers: [{ id: "dokumentum", label: "Digitális kiadvány", price: 8990, priceId: "ugyvezetoi_dijazas_cegkoltsegek_dokumentum" }],
    download: { fileName: "Ügyvezetői_díjazás_és_cégköltségek.zip", storagePath: "tudastar/ugyvezetoi-dijazas-es-cegkoltsegek.zip" },
  },
  {
    slug: "e-nyugta-e-penztargep-utmutato",
    priceId: "ingyenes_e_nyugta_utmutato",
    name: "XLNT E-nyugta és e-pénztárgép útmutató",
    status: "available", price: 0, currency: "HUF", image: knowledgeReceiptImg,
    metaTitle: "Ingyenes e-nyugta és e-pénztárgép útmutató | XLNT BI",
    metaDescription: "Ingyenes, 12 oldalas gyakorlati útmutató az e-nyugta, e-pénztárgép és adatszolgáltatási kötelezettségekről.",
    intro: [
      "A 12 oldalas, díjmentesen letölthető összefoglaló lépésről lépésre bemutatja a 2026. szeptember 1-jétől alkalmazandó nyugtaadási és adatszolgáltatási szabályokat.",
      "Gyakorlati segítséget ad vállalkozóknak és könyvelőknek a NAV ePénztárgép alkalmazás, az e-nyugta átadása, a módosítás, a sztornó és az offline működés megértéséhez.",
    ],
    features: [
      "Az új adatszolgáltatási kötelezettségek és a 3 napos határidő.",
      "NAV ePénztárgép alkalmazás telefonon, táblagépen vagy laptopon.",
      "E-nyugta átadása QR-kóddal és a papírmásolat kötelező esetei.",
      "Sztornó, módosítás, számlára váltás és internetkimaradás kezelése.",
      "Mulasztási bírságok, üzletlezárás és hatósági ellenőrzés.",
      "Kézi nyugta és e-pénztárgép összehasonlítása, átállási lépésekkel.",
    ],
    why: "Tömör, ingyenes felkészítő anyag a zökkenőmentes átálláshoz és a költséges mulasztások elkerüléséhez.",
    tiers: [{ id: "ingyenes", label: "Ingyenes digitális kiadvány", price: 0, priceId: "ingyenes_e_nyugta_utmutato" }],
    download: { fileName: "E-nyugta_szabályok_Összefoglaló.pdf", storagePath: "tudastar/e-nyugta-es-e-penztargep-utmutato.pdf" },
  },
  {
    slug: "nemet-osztrak-adovisszaterites",
    priceId: "nemet_osztrak_adovisszaterites_dokumentum",
    name: "XLNT Német és osztrák adóvisszatérítési útmutató",
    status: "available", price: 8990, currency: "HUF", image: knowledgeTaxRefundImg,
    metaTitle: "Német és osztrák adóvisszatérítési útmutató | XLNT BI",
    metaDescription: "Gyakorlati digitális útmutató német és osztrák adólevonásokhoz, költségelszámoláshoz és adóvisszatérítéshez.",
    intro: [
      "Külföldön dolgozol vagy vállalkozol Németországban, illetve Ausztriában? A gyakorlati útmutató bemutatja a fontos adókedvezményeket, levonási jogcímeket és a visszatérítés igénylésének folyamatát.",
      "Kifejezetten magyar érintetteknek készült, közérthető példákkal a bizonylatok, határidők és legális megtakarítási lehetőségek áttekintéséhez.",
    ],
    features: [
      "Adóilletőség és kettős adóztatás elkerülése.",
      "Utazási költségek, ingázás és hazautazás elszámolása.",
      "Kettős háztartásvezetés és megélhetési többletköltségek.",
      "Munkaruházat, szerszámok és szakmai kiadások levonása.",
      "Családi kedvezmények és a szükséges igazolások.",
      "A német és osztrák bevallási folyamat gyakorlati lépései.",
    ],
    why: "Segít rendszerezni az év közben gyűjtendő igazolásokat, és áttekinteni a Németországban vagy Ausztriában igénybe vehető törvényes levonásokat.",
    tiers: [{ id: "dokumentum", label: "Digitális kiadvány", price: 8990, priceId: "nemet_osztrak_adovisszaterites_dokumentum" }],
    download: { fileName: "Külföldi_munkavégzés_adózása.pdf", storagePath: "tudastar/nemet-osztrak-adovisszateritesi-utmutato.pdf" },
  },
  {
    slug: "nemet-munkanelkuli-segely",
    priceId: "nemet_munkanelkuli_segely_dokumentum",
    name: "XLNT Német munkanélküli segély útmutató",
    status: "available", price: 6990, currency: "HUF", image: knowledgeUnemploymentImg,
    metaTitle: "Német munkanélküli segély (ALG I) útmutató magyaroknak | XLNT BI",
    metaDescription: "Ötlépéses gyakorlati útmutató magyaroknak a német ALG I jogosultságához, összegéhez, határidejéhez és igényléséhez.",
    intro: [
      "Megszűnt vagy meg fog szűnni a munkaviszonyod Németországban? Ez az 5 oldalas útmutató bemutatja az Arbeitslosengeld I jogosultságát, kiszámítását, határidőit és igénylését.",
      "A kiadvány külön kitér azokra az adminisztratív hibákra és késedelmekre, amelyek kizárási időt vagy alacsonyabb ellátást okozhatnak.",
    ],
    features: [
      "Jogosultsági feltételek és a 30 hónapos keretidő.",
      "Magyar biztosítási idők beszámítása és a PD U1 nyomtatvány.",
      "Az ellátás összegének ötlépéses számítása, gyakorlati példával.",
      "A folyósítás időtartama biztosítási idő és életkor szerint.",
      "Bejelentkezés, regisztráció, dokumentumok és átutalás lépései.",
      "Határidők, kizárási idők és akár 12 hetes szankciók.",
    ],
    why: "Közérthető, lépésről lépésre követhető segítség a német ügyintézéshez és a jogosultság elvesztését okozó hibák elkerüléséhez.",
    tiers: [{ id: "dokumentum", label: "Digitális kiadvány", price: 6990, priceId: "nemet_munkanelkuli_segely_dokumentum" }],
    download: { fileName: "Német_munkanélküli_segély.pdf", storagePath: "tudastar/nemet-munkanelkuli-segely-utmutato.pdf" },
  },
];

// Brand guard: every product name (and meta title) is served with the
// "XLNT " prefix, even if a new entry above forgets it. Idempotent, so an
// already prefixed name stays unchanged.
for (const product of products) {
  product.name = withXlntPrefix(product.name);
  if (!hasXlntPrefix(product.metaTitle)) {
    product.metaTitle = withXlntPrefix(product.metaTitle);
  }
}

export const productSlugs = products.map((p) => p.slug);

/**
 * Old slugs kept alive after the "year removal" renames, so bookmarked links,
 * Google results and orders persisted with the old slug keep working.
 */
export const LEGACY_PRODUCT_SLUGS: Record<string, string> = {
  "berszamfejto-2026": "berszamfejto",
  "beszamolo-2025": "beszamolo",
  "afa-2665-xml-generalo": "afa-ev65-xml-generalo",
  "26a60-osszesito-nyilatkozat-xml": "a60-osszesito-nyilatkozat-xml",
};

/** Canonical slug for a possibly legacy slug. */
export function resolveProductSlug(slug: string): string {
  return LEGACY_PRODUCT_SLUGS[slug] ?? slug;
}

export function getProduct(slug: string): Product | undefined {
  const canonical = resolveProductSlug(slug);
  return products.find((p) => p.slug === canonical);
}

export function getTier(product: Product, tierId?: string | null): ProductTier {
  return product.tiers.find((t) => t.id === tierId) ?? product.tiers[0]!;
}

export function priceFrom(product: Product): number {
  return Math.min(...product.tiers.map((t) => t.price));
}

export function formatPrice(value: number): string {
  return `${value.toLocaleString("hu-HU").replace(/\u00a0/g, " ")} Ft`;
}

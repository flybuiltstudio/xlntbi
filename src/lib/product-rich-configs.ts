import type { RichConfig, RichImageConfig } from "./product-rich";
import teljesFuttatas from "@/assets/products/konyvvizsgalat/teljes-futtatas-v073.png.asset.json";
import felulet1 from "@/assets/products/konyvvizsgalat/felulet-lepesek-0-4-v074.png.asset.json";
import felulet2 from "@/assets/products/konyvvizsgalat/felulet-lepesek-5-9-v074.png.asset.json";
import analitikus from "@/assets/products/konyvvizsgalat/analitikus-attekintes.png.asset.json";
import teteltesztek from "@/assets/products/konyvvizsgalat/teteltesztek-osszesito.png.asset.json";
import navOsszesito from "@/assets/products/konyvvizsgalat/nav-szamla-osszesito.png.asset.json";
import navElteresek from "@/assets/products/konyvvizsgalat/nav-szamla-elteresek.png.asset.json";
import generator from "@/assets/products/konyvvizsgalat/auditxml-generator.png.asset.json";
import es3 from "@/assets/products/konyvvizsgalat/es3-olvaso.png.asset.json";

function img(
  asset: { url: string },
  width: number,
  height: number,
  hu: string,
  en: string,
): RichImageConfig {
  return { src: asset.url, width, height, caption: { hu, en } };
}

const konyvvizsgalat: RichConfig = {
  heroImage: img(
    teljesFuttatas,
    1200,
    760,
    "A „Teljes futtatás…” ablaka: a program felismeri a megbízás mappájában lévő fájlokat, és egymás után lefuttat minden lépést (kitalált cég)",
    "The “Full run…” window: the program recognises the files in the engagement folder and runs every step one after the other (fictional company)",
  ),
  introRoles: ["tagline", "programIntro", "variant", "variant", "priceNote"],
  packagePrefixes: ["XLNT ", "Excel-segédletek"],
  main: {
    images: [
      img(
        felulet1,
        1300,
        900,
        "Az XLNT Könyvvizsgálat felülete: 0–4. lépés (cégadatok, anyagbekérés, egyenlegközlők, előkészítés, AuditXML – az előző, a tárgyévi és a következő évi)",
        "The XLNT Statutory Audit interface: steps 0–4 (company data, request lists, balance confirmations, preparation, AuditXML – prior, current and following year)",
      ),
      img(
        felulet2,
        1300,
        900,
        "5–9. lépés: munkaprogramok, bekérőlista és teendőlista, teljességi kérése, KK kitöltése, kitöltött KK kiegészítése, jóváhagyás, informatikai felmérés beolvasása és – utolsó lépésként – a minőségellenőrzési felkészültség",
        "Steps 5–9: work programmes, request and to-do lists, representation letter request, KK completion, supplementing a completed KK, approval, importing the IT survey and – as the last step – quality control readiness",
      ),
    ],
    groups: [
      {
        title: { hu: "Indítás és előkészítés", en: "Getting started and preparation" },
        keys: [
          "Teljes futtatás",
          "Mi van még hátra",
          "Cégadatok a cégkivonatból",
          "Anyagbekérés",
          "Teljességi nyilatkozat kérése",
          "Lépések és ellenőrzőlista",
          "Éves kiadás",
        ],
      },
      {
        title: { hu: "Egyenlegközlők és visszaigazolások", en: "Balance confirmations" },
        keys: ["Egyenlegközlők kérése", "Egyenlegközlő-válaszok", "Bank-, hitel- és ügyvédi"],
      },
      {
        title: { hu: "Bank és pénztár", en: "Bank and cash" },
        keys: ["Bank és pénztár", "Fordulónap utáni kiegyenlítés", "Bankkivonat-átalakító"],
      },
      {
        title: {
          hu: "AuditXML, főkönyv és lényegesség",
          en: "AuditXML, general ledger and materiality",
        },
        keys: [
          "AuditXML beolvasása",
          "Főkönyvi kivonat és ellenőrzések",
          "Lényegességi javaslat",
          "Analitikus áttekintés",
          "Az AuditXML teljességének",
          "AuditXML-riport",
        ],
      },
      {
        title: { hu: "Tételtesztek és mintavétel", en: "Journal entry tests and sampling" },
        keys: [
          "Könyvelési tételek tesztelése",
          "Naplótételek kockázati rangsora",
          "A kockázatos naplótételek",
          "Szerződések, határozatok",
          "Kontrollok a teljes könyvelésen",
          "Mintavétel",
          "Mintatételek",
          "Újrafuttatható munkapapírok",
        ],
      },
      {
        title: { hu: "Mérleg- és eredménytételek vizsgálata", en: "Balance sheet and P&L areas" },
        keys: [
          "Ügyfél-analitika egyeztetése",
          "Tárgyi eszközök",
          "Fordulónapi elhatárolás",
          "Fordulónapi értékelés",
          "Hitelek, kölcsönök",
          "Rejtett kötelezettségek",
          "Vevői értékvesztés",
          "Saját tőke mozgástábla",
          "Cash-flow kimutatás",
          "Költség-anomáliák",
          "Bérösszesítő egyeztetése",
          "Készletlista és leltár",
        ],
      },
      {
        title: { hu: "NAV-adatok és adók", en: "NAV data and taxes" },
        keys: [
          "NAV számla-adatok",
          "NAV törzsadat",
          "Adófolyószámla-egyeztetés",
          "Bevallás",
          "Adótételek vizsgálata",
          "Az ügyfél adó-analitikájának",
          "Áfa:",
          "Nem a vállalkozás érdekében",
          "Az iparűzési adó megosztása",
          "Adók arányossági tesztje",
        ],
      },
      {
        title: { hu: "DigitAudit, KK és tervezés", en: "DigitAudit, KK and planning" },
        keys: [
          "KK-előtöltés",
          "Munkaprogram-javaslat",
          "Főkönyvi kivonat →",
          "Tervezési munkalapok",
          "A jelzések értékelése",
          "A munkaprogram feladatainak eredménye",
          "Számviteli politika és számlarend",
        ],
      },
      {
        title: {
          hu: "Beszámoló, zárás és minőségellenőrzés",
          en: "Financial statements, completion and quality control",
        },
        keys: [
          "Kiegészítő melléklet checklista",
          "Beszámoló, kiegészítő melléklet",
          "Bemutatás, analitikus nyilvántartás",
          "A vállalkozás folytatásának",
          "Záró munkalapok",
          "Minőségellenőrzési felkészültség",
          "Dokumentációs lista a megbízáshoz",
          "MIR-nyilvántartás",
        ],
      },
      {
        title: { hu: "Beállítások és felület", en: "Settings and interface" },
        keys: ["Beállítások", "Munkapapírok", "Kényelmes felület"],
      },
    ],
    otherGroup: { hu: "További funkciók", en: "More features" },
  },
  programs: [
    {
      id: "auditxml-generator",
      start: /^XLNT AuditXML-generátor\s+v\d/,
      images: [
        img(
          generator,
          980,
          900,
          "Az XLNT AuditXML-generátor egy Business Central-export és partnerlista után (bemutató cég)",
          "The XLNT AuditXML Generator after a Business Central export and partner list (demo company)",
        ),
      ],
    },
    {
      id: "es3-olvaso",
      start: /^XLNT ES3 olvasó\s+v\d/,
      images: [
        img(es3, 1000, 650, "Az XLNT ES3 olvasó felülete", "The XLNT ES3 Reader interface"),
      ],
    },
  ],
  bonus: {
    marker: "(Excel)",
    title: { hu: "Bónusz a csomagban: Excel-segédletek", en: "Bonus in the package: Excel utilities" },
  },
  requirementsKey: "Rendszerkövetelmények",
  roadmapKey: "Fejlesztés alatt",
  roadmapStrip: { hu: "A következő funkciókon dolgozunk:", en: "Upcoming feature:" },
  upcomingKey: "2. csomag",
  gallery: {
    title: { hu: "Így néznek ki a munkapapírok", en: "What the working papers look like" },
    navLabel: { hu: "Munkapapírok", en: "Working papers" },
    note: {
      hu: "A képek egy kitalált bemutató cég („Minta Kereskedelmi Kft.”) adataival készültek.",
      en: "The screenshots use the data of a fictional demo company (“Minta Kereskedelmi Kft.”).",
    },
    images: [
      img(
        analitikus,
        1550,
        900,
        "Analitikus áttekintés: a mérleg beszámolósoronként, tárgyév–előző év, LÉNYEGES jelöléssel",
        "Analytical review: the balance sheet by reporting line, current vs prior year, with material items flagged",
      ),
      img(
        teteltesztek,
        1535,
        552,
        "Tételtesztek összesítője (ISA 240) – a sárga oszlopba kerül a következtetés",
        "Journal entry test summary (ISA 240) – the conclusion goes into the yellow column",
      ),
      img(
        navOsszesito,
        1041,
        798,
        "NAV számla-XML ↔ főkönyv: összesítő és következtetés-javaslat",
        "NAV invoice XML ↔ general ledger: summary and suggested conclusion",
      ),
      img(
        navElteresek,
        1635,
        154,
        "NAV számla-XML ↔ főkönyv: az eltérések listája",
        "NAV invoice XML ↔ general ledger: list of differences",
      ),
    ],
  },
  tiersEn: {
    kiegeszito: {
      label: "Statutory Audit – Add-on (alongside DigitAudit / Metrum)",
      note: "1 year, 1 computer, unlimited number of clients",
    },
    "auditxml-ugyfel": {
      label: "AuditXML Generator – per client",
      note: "1 year, 1 client (the tax number of the processed company)",
    },
    "auditxml-korlatlan": {
      label: "AuditXML Generator – unlimited",
      note: "1 year, 1 computer, unlimited number of clients",
    },
    "es3-olvaso": { label: "ES3 Reader", note: "1 year, 1 computer" },
    "csomag-1": {
      label: "Package 1 – alongside DigitAudit / Metrum",
      note: "Add-on + unlimited AuditXML Generator + ES3 Reader + Excel utilities; 1 year, 1 computer",
    },
  },
};

const RICH_CONFIGS: Record<string, RichConfig> = {
  "konyvvizsgalat-programcsomag": konyvvizsgalat,
};

export function richConfigFor(slug: string): RichConfig | null {
  return RICH_CONFIGS[slug] ?? null;
}

/**
 * Screenshots taken from the owner's product brochures, by product slug.
 * The first image is shown under the intro, the rest in the gallery.
 * Only images the owner supplied belong here; never add invented screenshots.
 */
import type { RichImageConfig } from "./product-rich";
import s_szamviteli_konszolidalo_01 from "@/assets/products/screens/szamviteli-konszolidalo-01.png.asset.json";
import s_szamviteli_konszolidalo_02 from "@/assets/products/screens/szamviteli-konszolidalo-02.png.asset.json";
import s_szamviteli_konszolidalo_03 from "@/assets/products/screens/szamviteli-konszolidalo-03.png.asset.json";
import s_szamviteli_konszolidalo_04 from "@/assets/products/screens/szamviteli-konszolidalo-04.png.asset.json";
import s_szamviteli_konszolidalo_05 from "@/assets/products/screens/szamviteli-konszolidalo-05.png.asset.json";
import s_ifrs_konszolidalo_01 from "@/assets/products/screens/ifrs-konszolidalo-01.png.asset.json";
import s_ifrs_konszolidalo_02 from "@/assets/products/screens/ifrs-konszolidalo-02.png.asset.json";
import s_ifrs_konszolidalo_03 from "@/assets/products/screens/ifrs-konszolidalo-03.png.asset.json";
import s_ifrs_konszolidalo_04 from "@/assets/products/screens/ifrs-konszolidalo-04.png.asset.json";
import s_ifrs_konszolidalo_05 from "@/assets/products/screens/ifrs-konszolidalo-05.png.asset.json";
import s_ifrs_konszolidalo_06 from "@/assets/products/screens/ifrs-konszolidalo-06.png.asset.json";
import s_ifrs_konszolidalo_07 from "@/assets/products/screens/ifrs-konszolidalo-07.png.asset.json";
import s_ifrs_konszolidalo_08 from "@/assets/products/screens/ifrs-konszolidalo-08.png.asset.json";
import s_havi_riport_01 from "@/assets/products/screens/havi-riport-01.png.asset.json";
import s_havi_riport_en_01 from "@/assets/products/screens/havi-riport-en-01.png.asset.json";
import s_havi_riport_02 from "@/assets/products/screens/havi-riport-02.png.asset.json";
import s_havi_riport_en_02 from "@/assets/products/screens/havi-riport-en-02.png.asset.json";
import s_havi_riport_03 from "@/assets/products/screens/havi-riport-03.png.asset.json";
import s_havi_riport_en_03 from "@/assets/products/screens/havi-riport-en-03.png.asset.json";
import s_havi_riport_04 from "@/assets/products/screens/havi-riport-04.png.asset.json";
import s_havi_riport_en_04 from "@/assets/products/screens/havi-riport-en-04.png.asset.json";
import s_havi_riport_05 from "@/assets/products/screens/havi-riport-05.png.asset.json";
import s_havi_riport_en_05 from "@/assets/products/screens/havi-riport-en-05.png.asset.json";
import s_havi_riport_06 from "@/assets/products/screens/havi-riport-06.png.asset.json";
import s_havi_riport_en_06 from "@/assets/products/screens/havi-riport-en-06.png.asset.json";
import s_havi_riport_07 from "@/assets/products/screens/havi-riport-07.png.asset.json";
import s_havi_riport_en_07 from "@/assets/products/screens/havi-riport-en-07.png.asset.json";
import s_havi_riport_08 from "@/assets/products/screens/havi-riport-08.png.asset.json";
import s_havi_riport_en_08 from "@/assets/products/screens/havi-riport-en-08.png.asset.json";
import s_havi_riport_09 from "@/assets/products/screens/havi-riport-09.png.asset.json";
import s_havi_riport_en_09 from "@/assets/products/screens/havi-riport-en-09.png.asset.json";
import s_havi_riport_10 from "@/assets/products/screens/havi-riport-10.png.asset.json";
import s_havi_riport_en_10 from "@/assets/products/screens/havi-riport-en-10.png.asset.json";
import s_havi_riport_11 from "@/assets/products/screens/havi-riport-11.png.asset.json";
import s_havi_riport_en_11 from "@/assets/products/screens/havi-riport-en-11.png.asset.json";
import s_havi_riport_12 from "@/assets/products/screens/havi-riport-12.png.asset.json";
import s_havi_riport_en_12 from "@/assets/products/screens/havi-riport-en-12.png.asset.json";
import s_havi_riport_13 from "@/assets/products/screens/havi-riport-13.png.asset.json";
import s_havi_riport_en_13 from "@/assets/products/screens/havi-riport-en-13.png.asset.json";
import s_havi_riport_14 from "@/assets/products/screens/havi-riport-14.png.asset.json";
import s_havi_riport_en_14 from "@/assets/products/screens/havi-riport-en-14.png.asset.json";
import s_havi_riport_15 from "@/assets/products/screens/havi-riport-15.png.asset.json";
import s_havi_riport_en_15 from "@/assets/products/screens/havi-riport-en-15.png.asset.json";
import s_havi_riport_16 from "@/assets/products/screens/havi-riport-16.png.asset.json";
import s_havi_riport_en_16 from "@/assets/products/screens/havi-riport-en-16.png.asset.json";
import s_havi_riport_17 from "@/assets/products/screens/havi-riport-17.png.asset.json";
import s_havi_riport_en_17 from "@/assets/products/screens/havi-riport-en-17.png.asset.json";
import s_havi_riport_18 from "@/assets/products/screens/havi-riport-18.png.asset.json";
import s_havi_riport_en_18 from "@/assets/products/screens/havi-riport-en-18.png.asset.json";
import s_nyito_vegyes_konyvelo_01 from "@/assets/products/screens/nyito-vegyes-konyvelo-01.png.asset.json";
import s_nyito_vegyes_konyvelo_02 from "@/assets/products/screens/nyito-vegyes-konyvelo-02.png.asset.json";
import s_wifi_jelszo_nezo_01 from "@/assets/products/screens/wifi-jelszo-nezo-01.png.asset.json";
import s_wifi_jelszo_nezo_02 from "@/assets/products/screens/wifi-jelszo-nezo-02.png.asset.json";
import s_auditxml_ellenorzo_javito_01 from "@/assets/products/screens/auditxml-ellenorzo-javito-01.png.asset.json";
import s_auditxml_ellenorzo_javito_02 from "@/assets/products/screens/auditxml-ellenorzo-javito-02.png.asset.json";
import s_devizabank_01 from "@/assets/products/screens/devizabank-01.png.asset.json";
import s_devizabank_02 from "@/assets/products/screens/devizabank-02.png.asset.json";
import s_devizabank_03 from "@/assets/products/screens/devizabank-03.png.asset.json";
import s_mnb_era_jelentesgenerator_01 from "@/assets/products/screens/mnb-era-jelentesgenerator-01.png.asset.json";
import s_mnb_era_jelentesgenerator_02 from "@/assets/products/screens/mnb-era-jelentesgenerator-02.png.asset.json";
import s_ingatlanalap_mnb_jelentes_elokeszito_01 from "@/assets/products/screens/ingatlanalap-mnb-jelentes-elokeszito-01.png.asset.json";
import s_ingatlanalap_mnb_jelentes_elokeszito_02 from "@/assets/products/screens/ingatlanalap-mnb-jelentes-elokeszito-02.png.asset.json";
import s_ingatlanalap_mnb_jelentes_elokeszito_03 from "@/assets/products/screens/ingatlanalap-mnb-jelentes-elokeszito-03.png.asset.json";
import s_kulcs_soft_kulfoldi_szamla_import_01 from "@/assets/products/screens/kulcs-soft-kulfoldi-szamla-import-01.png.asset.json";
import s_kulcs_soft_kulfoldi_szamla_import_02 from "@/assets/products/screens/kulcs-soft-kulfoldi-szamla-import-02.png.asset.json";
import s_novitax_kulfoldi_szamla_import_01 from "@/assets/products/screens/novitax-kulfoldi-szamla-import-01.png.asset.json";
import s_novitax_kulfoldi_szamla_import_02 from "@/assets/products/screens/novitax-kulfoldi-szamla-import-02.png.asset.json";
import s_kapcsoltsag_ellenorzo_01 from "@/assets/products/screens/kapcsoltsag-ellenorzo-01.png.asset.json";
import s_vallalkozas_meret_besorolo_01 from "@/assets/products/screens/vallalkozas-meret-besorolo-01.png.asset.json";
import s_vallalkozas_meret_besorolo_02 from "@/assets/products/screens/vallalkozas-meret-besorolo-02.png.asset.json";
import s_vallalkozas_meret_besorolo_03 from "@/assets/products/screens/vallalkozas-meret-besorolo-03.png.asset.json";
import s_vallalkozas_meret_besorolo_04 from "@/assets/products/screens/vallalkozas-meret-besorolo-04.png.asset.json";
import s_ifrs_penzugyi_kimutatasok_01 from "@/assets/products/screens/ifrs-penzugyi-kimutatasok-01.png.asset.json";
import s_ifrs_penzugyi_kimutatasok_02 from "@/assets/products/screens/ifrs-penzugyi-kimutatasok-02.png.asset.json";
import s_ifrs_penzugyi_kimutatasok_03 from "@/assets/products/screens/ifrs-penzugyi-kimutatasok-03.png.asset.json";
import s_ifrs_penzugyi_kimutatasok_04 from "@/assets/products/screens/ifrs-penzugyi-kimutatasok-04.png.asset.json";
import s_ifrs_penzugyi_kimutatasok_05 from "@/assets/products/screens/ifrs-penzugyi-kimutatasok-05.png.asset.json";
import s_ifrs_penzugyi_kimutatasok_06 from "@/assets/products/screens/ifrs-penzugyi-kimutatasok-06.png.asset.json";
import s_telefonszamla_konyvelo_01 from "@/assets/products/screens/telefonszamla-konyvelo-01.png.asset.json";
import s_adofolyoszamla_egyezteto_01 from "@/assets/products/screens/adofolyoszamla-egyezteto-01.png.asset.json";
import s_adofolyoszamla_egyezteto_02 from "@/assets/products/screens/adofolyoszamla-egyezteto-02.png.asset.json";
import s_adofolyoszamla_egyezteto_03 from "@/assets/products/screens/adofolyoszamla-egyezteto-03.png.asset.json";
import s_adofolyoszamla_egyezteto_04 from "@/assets/products/screens/adofolyoszamla-egyezteto-04.png.asset.json";
import s_adofolyoszamla_egyezteto_05 from "@/assets/products/screens/adofolyoszamla-egyezteto-05.png.asset.json";
import s_adofolyoszamla_egyezteto_06 from "@/assets/products/screens/adofolyoszamla-egyezteto-06.png.asset.json";
import s_adofolyoszamla_egyezteto_07 from "@/assets/products/screens/adofolyoszamla-egyezteto-07.png.asset.json";
import s_adofolyoszamla_egyezteto_08 from "@/assets/products/screens/adofolyoszamla-egyezteto-08.png.asset.json";
import s_ai_jeloles_kereso_01 from "@/assets/products/screens/ai-jeloles-kereso-01.png.asset.json";
import s_ai_jeloles_kereso_02 from "@/assets/products/screens/ai-jeloles-kereso-02.png.asset.json";
import s_ai_jeloles_kereso_03 from "@/assets/products/screens/ai-jeloles-kereso-03.png.asset.json";
import s_cegkivonat_excel_konverter_01 from "@/assets/products/screens/cegkivonat-excel-konverter-01.png.asset.json";

function shot(
  asset: { url: string },
  width: number,
  height: number,
  hu: string,
  en: string,
  enImage?: { src: string; width: number; height: number },
): RichImageConfig {
  return { src: asset.url, width, height, caption: { hu, en }, ...(enImage ? { en: enImage } : {}) };
}

const SCREENSHOTS: Record<string, RichImageConfig[]> = {
  "szamviteli-konszolidalo": [
    shot(s_szamviteli_konszolidalo_01, 1150, 867, "A kezdőlap: a teljes konszolidálási folyamat egy helyen, gombokkal és beépített egyezőség-ellenőrzéssel.", "The start sheet: the whole consolidation process in one place, with buttons and built-in reconciliation checks."),
    shot(s_szamviteli_konszolidalo_02, 1200, 306, "Konszolidációs kör: cégek, bevonás módja, tulajdoni hányad, pénznem és árfolyamok.", "Consolidation scope: companies, method of inclusion, ownership share, currency and exchange rates."),
    shot(s_szamviteli_konszolidalo_03, 1000, 1041, "Konszolidált mérleg a törvényi tagolásban (1. sz. melléklet), a saját arculattal a fejlécben.", "Consolidated balance sheet in the statutory layout (Annex 1), with your own branding in the header."),
    shot(s_szamviteli_konszolidalo_04, 1200, 683, "Konszolidált cash flow a 7. sz. melléklet szerint, automatikus levezetéssel.", "Consolidated cash flow under Annex 7, derived automatically."),
    shot(s_szamviteli_konszolidalo_05, 1150, 683, "Kétnyelvű szótárlap: kulcs, magyar és angol felirat.", "Bilingual dictionary sheet: key, Hungarian and English label."),
  ],
  "ifrs-konszolidalo": [
    shot(s_ifrs_konszolidalo_01, 1150, 743, "A kezdőlap: a teljes IFRS-konszolidálási folyamat egy helyen, gombokkal és beépített egyezőség-ellenőrzéssel.", "The start sheet: the whole IFRS consolidation process in one place, with buttons and built-in reconciliation checks."),
    shot(s_ifrs_konszolidalo_02, 1200, 297, "Konszolidációs kör: társaságok, NCI-értékelés és devizaárfolyamok.", "Consolidation scope: entities, NCI measurement and exchange rates."),
    shot(s_ifrs_konszolidalo_03, 900, 502, "Akvizíciós elszámolás és a goodwill automatikus számítása.", "Acquisition accounting and automatic goodwill calculation."),
    shot(s_ifrs_konszolidalo_04, 1050, 958, "Konszolidált eredménykimutatás az IFRS 18 részösszegeivel.", "Consolidated income statement with the IFRS 18 subtotals."),
    shot(s_ifrs_konszolidalo_05, 1000, 1091, "Konszolidált pénzügyi helyzet kimutatása (IAS 1.54), a saját arculattal a fejlécben.", "Consolidated statement of financial position (IAS 1.54), with your own branding in the header."),
    shot(s_ifrs_konszolidalo_06, 1200, 1058, "Konszolidált cash flow az IFRS 18 utáni IAS 7 szerint.", "Consolidated cash flow under IAS 7 as amended by IFRS 18."),
    shot(s_ifrs_konszolidalo_07, 1200, 371, "A saját tőke változásának kimutatása (SOCIE).", "Statement of changes in equity (SOCIE)."),
    shot(s_ifrs_konszolidalo_08, 1150, 667, "Kétnyelvű szótárlap: kulcs, magyar és angol felirat.", "Bilingual dictionary sheet: key, Hungarian and English label."),
  ],
  "havi-riport": [
    shot(s_havi_riport_01, 1884, 1286, "Dashboard – a demó adatokból, a program saját logikájával generálva", "Dashboard – generated from the demo data with the program's own logic", { src: s_havi_riport_en_01.url, width: 1884, height: 1286 }),
    shot(s_havi_riport_02, 2129, 613, "Eredménykimutatás havi bontásban – minden hónap önálló értéke és a halmozott összesen", "Income statement in monthly breakdown – each month's own value and the cumulative total", { src: s_havi_riport_en_02.url, width: 2129, height: 613 }),
    shot(s_havi_riport_03, 2620, 1160, "Mérleg havi bontásban – hónap végi záró állományok, nyitó oszloppal", "Balance sheet in monthly breakdown – month-end closing balances with an opening column", { src: s_havi_riport_en_03.url, width: 2620, height: 1160 }),
    shot(s_havi_riport_04, 2950, 1076, "Cash flow havi bontásban – a Szt. 7. számú melléklet soraival, egyeztető sorral", "Monthly cash flow – Annex 7 lines with a reconciliation row", { src: s_havi_riport_en_04.url, width: 2950, height: 1076 }),
    shot(s_havi_riport_05, 2610, 1412, "Főkönyvi kivonat – számlaosztály- és számlacsoport-összesítőkkel, lenyitható csoportokkal", "Trial balance – account class and group subtotals with collapsible groups", { src: s_havi_riport_en_05.url, width: 2610, height: 1412 }),
    shot(s_havi_riport_06, 1483, 1317, "Vevő korosítás – korosztályok és a legkockázatosabb tételek", "Customer aging – age buckets and the riskiest items", { src: s_havi_riport_en_06.url, width: 1483, height: 1317 }),
    shot(s_havi_riport_07, 2022, 1244, "Fizetési hajlandóság – átlagos késés, fizetési kategóriák és partnerminősítés", "Payment behaviour – average delay, payment categories and partner rating", { src: s_havi_riport_en_07.url, width: 2022, height: 1244 }),
    shot(s_havi_riport_08, 1759, 782, "Banki egyenlegek – számlánként és havi bontásban", "Bank balances – per account and by month", { src: s_havi_riport_en_08.url, width: 1759, height: 782 }),
    shot(s_havi_riport_09, 1692, 866, "Házipénztár-elemzés – havonta görgetett záró egyenleg", "Petty cash analysis – running month-end balance", { src: s_havi_riport_en_09.url, width: 1692, height: 866 }),
    shot(s_havi_riport_10, 2506, 866, "ÁFA-összesítő – ÁFA-pozíció és havi bontás kulcsonként", "VAT summary – VAT position and monthly breakdown by rate", { src: s_havi_riport_en_10.url, width: 2506, height: 866 }),
    shot(s_havi_riport_11, 2130, 572, "Tagi kölcsön – egyenleg és tételes mozgáslista", "Member loan – balance and itemised movement list", { src: s_havi_riport_en_11.url, width: 2130, height: 572 }),
    shot(s_havi_riport_12, 1305, 1537, "Pénzügyi elemzés – struktúra és mutatószámok egy lapon", "Financial analysis – structure and ratios on a single sheet", { src: s_havi_riport_en_12.url, width: 1305, height: 1537 }),
    shot(s_havi_riport_13, 3165, 965, "Költség-anomáliák – havi mátrix és a kiszűrt eltérések", "Cost anomalies – monthly matrix and the deviations detected", { src: s_havi_riport_en_13.url, width: 3165, height: 965 }),
    shot(s_havi_riport_14, 2728, 1658, "Négyfokozatú likviditási mérleg – fokozatonkénti többlet/hiány, minősítés és likviditási ráták", "Four-level liquidity balance sheet – surplus/deficit per level, assessment and liquidity ratios", { src: s_havi_riport_en_14.url, width: 2728, height: 1658 }),
    shot(s_havi_riport_15, 2728, 1154, "Hétfokozatú likviditási mérleg – 15/30/60/90/120 napos fokozatok, halmozott többlet/hiány", "Seven-level liquidity balance sheet – 15/30/60/90/120-day levels, cumulative surplus/deficit", { src: s_havi_riport_en_15.url, width: 2728, height: 1154 }),
    shot(s_havi_riport_16, 2590, 657, "Befektetési tükör – eszközcsoportonként, összesennel", "Fixed asset roll-forward – by asset group, with a total row", { src: s_havi_riport_en_16.url, width: 2590, height: 657 }),
    shot(s_havi_riport_17, 2625, 1889, "Sorterv – a mérleg felépítése szabadon igazítható a számlatükörhöz", "Row plan – the balance-sheet structure is freely adjustable to the chart of accounts", { src: s_havi_riport_en_17.url, width: 2625, height: 1889 }),
    shot(s_havi_riport_18, 1252, 1273, "Beállítások – a sárga cellák a kitöltendő számlatükör-prefixek", "Settings – the yellow cells are the account prefixes to fill in", { src: s_havi_riport_en_18.url, width: 1640, height: 1916 }),
  ],
  "havi-riport-en": [
    shot(s_havi_riport_en_01, 1884, 1286, "Dashboard – a demó adatokból, a program saját logikájával generálva", "Dashboard – generated from the demo data with the program's own logic"),
    shot(s_havi_riport_en_02, 2129, 613, "Eredménykimutatás havi bontásban – minden hónap önálló értéke és a halmozott összesen", "Income statement in monthly breakdown – each month's own value and the cumulative total"),
    shot(s_havi_riport_en_03, 2620, 1160, "Mérleg havi bontásban – hónap végi záró állományok, nyitó oszloppal", "Balance sheet in monthly breakdown – month-end closing balances with an opening column"),
    shot(s_havi_riport_en_04, 2950, 1076, "Cash flow havi bontásban – a Szt. 7. számú melléklet soraival, egyeztető sorral", "Monthly cash flow – Annex 7 lines with a reconciliation row"),
    shot(s_havi_riport_en_05, 2610, 1412, "Főkönyvi kivonat – számlaosztály- és számlacsoport-összesítőkkel, lenyitható csoportokkal", "Trial balance – account class and group subtotals with collapsible groups"),
    shot(s_havi_riport_en_06, 1483, 1317, "Vevő korosítás – korosztályok és a legkockázatosabb tételek", "Customer aging – age buckets and the riskiest items"),
    shot(s_havi_riport_en_07, 2022, 1244, "Fizetési hajlandóság – átlagos késés, fizetési kategóriák és partnerminősítés", "Payment behaviour – average delay, payment categories and partner rating"),
    shot(s_havi_riport_en_08, 1759, 782, "Banki egyenlegek – számlánként és havi bontásban", "Bank balances – per account and by month"),
    shot(s_havi_riport_en_09, 1692, 866, "Házipénztár-elemzés – havonta görgetett záró egyenleg", "Petty cash analysis – running month-end balance"),
    shot(s_havi_riport_en_10, 2506, 866, "ÁFA-összesítő – ÁFA-pozíció és havi bontás kulcsonként", "VAT summary – VAT position and monthly breakdown by rate"),
    shot(s_havi_riport_en_11, 2130, 572, "Tagi kölcsön – egyenleg és tételes mozgáslista", "Member loan – balance and itemised movement list"),
    shot(s_havi_riport_en_12, 1305, 1537, "Pénzügyi elemzés – struktúra és mutatószámok egy lapon", "Financial analysis – structure and ratios on a single sheet"),
    shot(s_havi_riport_en_13, 3165, 965, "Költség-anomáliák – havi mátrix és a kiszűrt eltérések", "Cost anomalies – monthly matrix and the deviations detected"),
    shot(s_havi_riport_en_14, 2728, 1658, "Négyfokozatú likviditási mérleg – fokozatonkénti többlet/hiány, minősítés és likviditási ráták", "Four-level liquidity balance sheet – surplus/deficit per level, assessment and liquidity ratios"),
    shot(s_havi_riport_en_15, 2728, 1154, "Hétfokozatú likviditási mérleg – 15/30/60/90/120 napos fokozatok, halmozott többlet/hiány", "Seven-level liquidity balance sheet – 15/30/60/90/120-day levels, cumulative surplus/deficit"),
    shot(s_havi_riport_en_16, 2590, 657, "Befektetési tükör – eszközcsoportonként, összesennel", "Fixed asset roll-forward – by asset group, with a total row"),
    shot(s_havi_riport_en_17, 2625, 1889, "Sorterv – a mérleg felépítése szabadon igazítható a számlatükörhöz", "Row plan – the balance-sheet structure is freely adjustable to the chart of accounts"),
    shot(s_havi_riport_en_18, 1640, 1916, "Beállítások – a sárga cellák a kitöltendő számlatükör-prefixek", "Settings – the yellow cells are the account prefixes to fill in"),
  ],
  "rlb-nyito-vegyes-konyvelo": [
    shot(s_nyito_vegyes_konyvelo_01, 1341, 728, "Nyitó egyenlegek – a főkönyvi számok és a nyitó tételek egy lapon, ellenszámlával.", "Opening balances – the general ledger accounts and the opening entries on one sheet, with contra account."),
    shot(s_nyito_vegyes_konyvelo_02, 1351, 419, "Havi bérkönyvelés – munkabér, járulékok, SZOCHO, SZÉP-kártya tételről tételre, készen az exporthoz.", "Monthly payroll posting – wages, contributions, social contribution tax (SZOCHO), SZÉP card item by item, ready for export."),
  ],
  "kulcs-nyito-vegyes-konyvelo": [
    shot(s_nyito_vegyes_konyvelo_01, 1341, 728, "Nyitó egyenlegek – a főkönyvi számok és a nyitó tételek egy lapon, ellenszámlával.", "Opening balances – the general ledger accounts and the opening entries on one sheet, with contra account."),
    shot(s_nyito_vegyes_konyvelo_02, 1351, 419, "Havi bérkönyvelés – munkabér, járulékok, SZOCHO, SZÉP-kártya tételről tételre, készen az exporthoz.", "Monthly payroll posting – wages, contributions, social contribution tax (SZOCHO), SZÉP card item by item, ready for export."),
  ],
  "sup-nyito-vegyes-konyvelo": [
    shot(s_nyito_vegyes_konyvelo_01, 1341, 728, "Nyitó egyenlegek – a főkönyvi számok és a nyitó tételek egy lapon, ellenszámlával.", "Opening balances – the general ledger accounts and the opening entries on one sheet, with contra account."),
    shot(s_nyito_vegyes_konyvelo_02, 1351, 419, "Havi bérkönyvelés – munkabér, járulékok, SZOCHO, SZÉP-kártya tételről tételre, készen az exporthoz.", "Monthly payroll posting – wages, contributions, social contribution tax (SZOCHO), SZÉP card item by item, ready for export."),
  ],
  "wifi-jelszo-nezo": [
    shot(s_wifi_jelszo_nezo_01, 900, 660, "A program fő ablaka (a képen minta‑hálózatnevek és minta‑jelszavak).", "The main window of the program (sample network names and sample passwords in the picture)."),
    shot(s_wifi_jelszo_nezo_02, 650, 227, "Hálózat, jelszó és „Másol” gomb soronként.", "Network, password and a “Copy” button in each row."),
  ],
  "auditxml-ellenorzo-javito": [
    shot(s_auditxml_ellenorzo_javito_01, 1160, 760, "A program sötét témájú felülete – bal oldalon az ellenőrzés, jobb oldalon a részletes napló", "The dark-themed interface of the program – the check on the left, the detailed log on the right"),
    shot(s_auditxml_ellenorzo_javito_02, 1160, 430, "A feldolgozás lépései: beolvasás, karakterjavítás, séma-ellenőrzés, automatikus javítás, kész XML", "The processing steps: reading, character repair, schema validation, automatic repair, finished XML"),
  ],
  "devizabank": [
    shot(s_devizabank_01, 840, 330, "Üres sablon – a fejléc kitöltendő mezői és a szín szerint elkülönített oszlopok", "Empty template – the header fields to fill in and the colour-coded columns"),
    shot(s_devizabank_02, 300, 410, "Automatikusan letöltött, tárolt MNB napi árfolyamok", "Automatically downloaded and stored daily MNB exchange rates"),
    shot(s_devizabank_03, 990, 370, "Valós szerkezetű mintaadatokkal feltöltött kivonat – nulla-átfutás és negatívba fordulás automatikus kezeléssel", "Statement filled with realistically structured sample data – zero crossing and turning negative handled automatically"),
  ],
  "mnb-era-jelentesgenerator": [
    shot(s_mnb_era_jelentesgenerator_01, 751, 515, "Beállítások lap: adatgyűjtés kódja, törzsszám, vonatkozási idő, formátum – minden egy helyen", "Settings sheet: data collection code, registration number, reference period, format – all in one place"),
    shot(s_mnb_era_jelentesgenerator_02, 874, 136, "Táblák lap: az adatgyűjtés tábláinak felvétele a szabálycsomag szerint, nemleges jelöléssel", "Tables sheet: adding the tables of the data collection according to the rule package, with nil-report marking"),
  ],
  "ingatlanalap-mnb-jelentes-elokeszito": [
    shot(s_ingatlanalap_mnb_jelentes_elokeszito_01, 1355, 830, "NEÉ számoló: eszközök, kötelezettségek, nettó eszközérték és sorozatonkénti bontás egy lapon", "NAV calculator: assets, liabilities, net asset value and breakdown by series on one sheet"),
    shot(s_ingatlanalap_mnb_jelentes_elokeszito_02, 1348, 418, "51M tábla: ingatlanonkénti állományváltozás a hitelesített oszlopszerkezettel", "Table 51M: changes in holdings per property with the validated column structure"),
    shot(s_ingatlanalap_mnb_jelentes_elokeszito_03, 1355, 356, "50A jelentéslap: a nettó eszközérték jelentés adatai, a NEÉ-számolóból átvéve", "Report sheet 50A: the data of the net asset value report, taken over from the NAV calculator"),
  ],
  "kulcs-soft-kulfoldi-szamla-import": [
    shot(s_kulcs_soft_kulfoldi_szamla_import_01, 2750, 280, "Ügyfél kód beírása után a szállítói adatok automatikusan kitöltődnek – csak a sárga mezőket kell kézzel kitölteni", "After the customer code is entered, the supplier data is filled in automatically – only the yellow fields need to be completed by hand"),
    shot(s_kulcs_soft_kulfoldi_szamla_import_02, 2750, 340, "A Szállító Törzsben az Ügyfél kód az Ügyfél Törzsből, az Áfa kulcs az Áfa Kulcsok lapból választható legördülővel", "In the Supplier Master, the customer code can be picked from the Customer Master and the VAT rate from the VAT Rates sheet with a drop-down list"),
  ],
  "novitax-kulfoldi-szamla-import": [
    shot(s_novitax_kulfoldi_szamla_import_01, 2640, 290, "Partnerkód beírásakor a szállítói adatok, naplókód, főkönyvi számok és ÁFA típus auto-kitöltődnek a Szállító Törzsből", "When the partner code is entered, the supplier data, journal code, general ledger accounts and VAT type are filled in automatically from the Supplier Master"),
    shot(s_novitax_kulfoldi_szamla_import_02, 2640, 340, "A Partner Törzs lapra a Novitaxból exportált CSV egyetlen gombnyomással beolvasható – nem kell kézzel beírni a partner adatokat", "The CSV exported from Novitax can be loaded into the Partner Master sheet with a single click – no need to type in partner data by hand"),
  ],
  "kapcsoltsag-ellenorzo": [
    shot(s_kapcsoltsag_ellenorzo_01, 1600, 900, "1. ábra – A Kapcsoltság-ellenőrző saját ellenőrző lapjának előnézete.", "Figure 1 – Preview of the Related-Party Checker's own check sheet."),
  ],
  "vallalkozas-meret-besorolo": [
    shot(s_vallalkozas_meret_besorolo_01, 1162, 1642, "1. ábra – Év végi besorolás: sárga adatbeviteli mezők és automatikus eredményblokk.", "Figure 1 – Year-end classification: yellow input fields and an automatic result block."),
    shot(s_vallalkozas_meret_besorolo_02, 1162, 1642, "2. ábra – Év eleji besorolás: az üzleti év első napjához kapcsolódó vizsgálathoz.", "Figure 2 – Start-of-year classification: for the test linked to the first day of the financial year."),
    shot(s_vallalkozas_meret_besorolo_03, 1162, 282, "3. ábra – Magyar szöveg: rövid háttéranyag a használathoz.", "Figure 3 – Hungarian text: short background material for use."),
    shot(s_vallalkozas_meret_besorolo_04, 1162, 282, "4. ábra – English text: angol nyelvű háttéranyag.", "Figure 4 – English text: background material in English."),
  ],
  "ifrs-penzugyi-kimutatasok": [
    shot(s_ifrs_penzugyi_kimutatasok_01, 897, 1088, "Eredménykimutatás az IFRS 18 öt kategóriájával és a három kötelező részösszeggel", "Income statement with the five IFRS 18 categories and the three mandatory subtotals"),
    shot(s_ifrs_penzugyi_kimutatasok_02, 896, 1047, "A Beállítások lap magyar nyelven", "The Settings sheet in Hungarian"),
    shot(s_ifrs_penzugyi_kimutatasok_03, 898, 1228, "Cash flow-kimutatás a működési eredményből indulva", "Statement of cash flows starting from operating profit"),
    shot(s_ifrs_penzugyi_kimutatasok_04, 890, 835, "MPM-levezetés adó- és NCI-hatás oszlopokkal", "MPM reconciliation with tax and NCI effect columns"),
    shot(s_ifrs_penzugyi_kimutatasok_05, 889, 916, "Az OBR fedőlap adatai; a szürke cellákat az IFRS-kombináció rögzíti", "The data of the OBR cover sheet; the grey cells are fixed by the IFRS combination"),
    shot(s_ifrs_penzugyi_kimutatasok_06, 894, 245, "Az ellenőrzések lapja", "The checks sheet"),
  ],
  "telefonszamla-konyvelo": [
    shot(s_telefonszamla_konyvelo_01, 1090, 730, "Felismert One-számla hívószámonként és Telekom vezetékes számla szolgáltatásonként, tételekre bontva – exportra készen.", "A recognised One bill by phone number and a Telekom landline bill by service, broken down into items – ready for export."),
  ],
  "adofolyoszamla-egyezteto": [
    shot(s_adofolyoszamla_egyezteto_01, 1826, 1357, "Automatikusan generált Összesítő lap – adónemenként kötelezettség, befizetés, többlet és tartozás; alul a letétszámlák és a könyvelésre váró tételek (bemutató cég adataival).", "Automatically generated Summary sheet – liability, payment, surplus and debt per tax type; below, the deposit accounts and the items awaiting posting (with demo company data)."),
    shot(s_adofolyoszamla_egyezteto_02, 1783, 556, "Minden adónemhez külön, tételes lap készül – itt a 101 Társasági adó tételei, az esedékesség és a teljesítés dátumával.", "A separate itemised sheet is created for every tax type – here the items of 101 Corporate tax, with due date and payment date."),
    shot(s_adofolyoszamla_egyezteto_03, 1816, 276, "A könyvelésre váró pénzforgalmi tételek külön lapon – az egyeztetés a fordulónapig teljesítetteket beszámítja.", "The cash items awaiting posting on a separate sheet – the reconciliation takes into account those settled up to the balance sheet date."),
    shot(s_adofolyoszamla_egyezteto_04, 1401, 913, "Az egyeztető lap: adónemenként a NAV oldal a fordulónapi korrekciókkal (sárga: következő évre szóló előírás – pl. a következő évi gépjárműadó –, könyvelésre váró befizetés), a könyvelés oldala és az eltérés – az eltérések pirossal; kék: a program által a számlanevekből talált főkönyvi számla (bemutató adatokkal).", "The reconciliation sheet: per tax type, the NAV side with the balance sheet date adjustments (yellow: assessment for the following year – e.g. next year's motor vehicle tax –, payment awaiting posting), the bookkeeping side and the difference – differences in red; blue: the general ledger account the program found from the account names (with demo data)."),
    shot(s_adofolyoszamla_egyezteto_05, 1794, 580, "Adónem–főkönyvi számla hozzárendelés – gyárilag kitöltve, adónemenként a követelés- és kötelezettség-oldali főkönyvi számlákkal.", "Tax type–general ledger account mapping – prefilled, with the receivable-side and liability-side general ledger accounts per tax type."),
    shot(s_adofolyoszamla_egyezteto_06, 1778, 1144, "A Vezérlő lap: beállítások és a hat lépés – import, NAV-beolvasás (XML / XLSX / PDF), egyeztetés, önkormányzati PDF-beolvasás és egyeztetés; a szürke gomb a fordulónapi szabályok leírását nyitja meg.", "The Control sheet: settings and the six steps – import, reading NAV data (XML / XLSX / PDF), reconciliation, reading the municipal PDF and its reconciliation; the grey button opens the description of the balance sheet date rules."),
    shot(s_adofolyoszamla_egyezteto_07, 1800, 247, "Önkormányzati egyeztetés: számlaegyenleg a PDF-ből, főkönyvi T/K, eltérés, a fordulónapra javasolt egyenleg és az attól való eltérés (bemutató adatokkal).", "Municipal reconciliation: account balance from the PDF, general ledger debit/credit, difference, the balance proposed for the balance sheet date and the deviation from it (with demo data)."),
    shot(s_adofolyoszamla_egyezteto_08, 1807, 456, "Az önkormányzati kivonat tételei: előírások és befizetések, adóév, könyvelés dátuma, és hogy a fordulónap után esnek-e.", "The items of the municipal statement: assessments and payments, tax year, posting date, and whether they fall after the balance sheet date."),
  ],
  "ai-jeloles-kereso": [
    shot(s_ai_jeloles_kereso_01, 1000, 760, "1. A felismerés eredménye: a talált jelölések fájlonként, a jelentés neve az állapotsorban (kitalált mintafájlokkal).", "1. The detection result: the labels found per file, the report name in the status bar (with fictional sample files)."),
    shot(s_ai_jeloles_kereso_02, 1000, 760, "2. Eltávolítás a helyadatokkal együtt: mi törlődött, és mit ellenőrzött a program fájlonként.", "2. Removal together with location data: what was deleted and what the program checked per file."),
    shot(s_ai_jeloles_kereso_03, 1461, 429, "3. Az Excel-jelentés „Találatok” lapja: szint, kategória, hely a fájlban, érték, és hogy melyik beállítással törlődik.", "3. The “Findings” sheet of the Excel report: level, category, location in the file, value, and which setting removes it."),
  ],
  "cegkivonat-excel-konverter": [
    shot(s_cegkivonat_excel_konverter_01, 900, 720, "A program felülete – több PDF egyszerre, DigitAudit-lappal", "The program interface – several PDFs at once, with the DigitAudit sheet"),
  ],
  "ugyvezetoi-dijazas-cegkoltsegek": [
  ],
};

export function productScreenshots(slug: string): RichImageConfig[] {
  return SCREENSHOTS[slug] ?? [];
}

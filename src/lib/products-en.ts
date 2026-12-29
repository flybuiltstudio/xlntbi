import featureTranslations from "./product-features-en.json";

/**
 * Default English display names for every bundled product. Administrators can
 * replace these per product without changing the Hungarian catalog name.
 */
export const PRODUCT_NAME_EN: Record<string, string> = {
  "nav-online-szamla-letolto": "XLNT NAV Online Invoice Downloader",
  "nav-penztargep-letolto": "XLNT NAV Cash Register Downloader",
  "afa-ev65-xml-generalo": "XLNT 65 VAT Return ÁNYK XML Generator",
  "ugyfelkapu-totp-manager": "XLNT Client Gateway+ TOTP Manager",
  "a60-osszesito-nyilatkozat-xml": "XLNT A60 Recapitulative Statement XML Generator",
  "adofolyoszamla-egyezteto": "XLNT Tax Account Reconciliation",
  "nav-torzsszam-partnerellenorzo": "XLNT NAV Tax Number and Partner Checker",
  berszamfejto: "XLNT Payroll",
  "utalasi-csomag-keszito": "XLNT Bank Transfer Batch Creator for Excel",
  beszamolo: "XLNT Financial Statements",
  "cegkivonat-excel-konverter": "XLNT Company Extract to Excel Converter",
  "havi-riport": "XLNT Monthly Report",
  "havi-riport-en": "XLNT Monthly Report (English)",
  "kamatlekerdezo-potlekszamito": "XLNT Interest Rate Lookup and Late Payment Interest Calculator",
  "utnyilvantartas-kikuldetesi-rendelveny": "XLNT Mileage Log and Travel Order",
  "szamviteli-konszolidalo": "XLNT Accounting Consolidation",
  "ifrs-konszolidalo": "XLNT IFRS Consolidation",
  "kulcs-soft-kulfoldi-szamla-import": "XLNT Kulcs-Soft Foreign Purchase Invoice Import",
  "novitax-kulfoldi-szamla-import": "XLNT NOVITAX Foreign Purchase Invoice Import",
  "penzszam-kulfoldi-szamla-import": "XLNT PÉNZSZÁM Foreign Purchase Invoice Import",
  "pdf-excel-konverter": "XLNT PDF to Excel Converter",
  "rlb-bank-konverter-pro": "XLNT RLB Bank Converter PRO",
  "rlb-bank-konverter": "XLNT RLB Bank Converter",
  "rlb-kulfoldi-szamla-import": "XLNT RLB Foreign Purchase Invoice Import",
  "rlb-nyito-vegyes-konyvelo": "XLNT Opening Balances and Miscellaneous Postings – RLB Edition",
  "kulcs-nyito-vegyes-konyvelo": "XLNT Opening Balances and Miscellaneous Postings – Kulcs-Soft Edition",
  "sup-nyito-vegyes-konyvelo": "XLNT Opening Balances and Miscellaneous Postings – SUP Edition",
  "telefonszamla-konyvelo": "XLNT Phone Bill Bookkeeping",
  "univerzalis-bank-konverter": "XLNT Universal Bank Statement Converter",
  "wifi-jelszo-nezo": "XLNT Wi-Fi Password Viewer",
  "auditxml-ellenorzo-javito": "XLNT AuditXML Checker and Fixer",
  devizabank: "XLNT Foreign Currency Bank",
  "mnb-era-jelentesgenerator": "XLNT MNB ERA Report Generator (R09 and R12)",
  "ingatlanalap-mnb-jelentes-elokeszito": "XLNT Real Estate Fund MNB Report Preparer – Net Asset Value Calculator and ERA/STEFI Generator",
  "kapcsoltsag-ellenorzo": "XLNT Related-Party Checker",
  "vallalkozas-meret-besorolo": "XLNT Business Size Classifier",
  "ifrs-penzugyi-kimutatasok": "XLNT IFRS Financial Statements",
  "ugyvezetoi-dijazas-cegkoltsegek": "XLNT Managing Director Remuneration and Company Expenses",
  "e-nyugta-e-penztargep-utmutato": "XLNT E-Receipt and E-Cash Register Guide",
  "nemet-osztrak-adovisszaterites": "XLNT German and Austrian Tax Refund Guide",
  "nemet-munkanelkuli-segely": "XLNT German Unemployment Benefit Guide",
};

/**
 * English short summaries for the product cards on the English products page.
 * One faithful, concise translation per product slug, derived from the
 * Hungarian `intro[0]` text in `products.ts`.
 */
export const PRODUCT_SUMMARY_EN: Record<string, string> = {
  "nav-online-szamla-letolto":
    "The XLNT NAV Online Invoice Downloader is a convenient desktop tool that lets you query and save invoice data from the NAV (Hungarian Tax Authority) Online Invoice system in a few clicks, speeding up daily admin and producing a tidy Excel file that can even be imported into your accounting software.",
  "nav-penztargep-letolto":
    "The XLNT NAV Cash Register Downloader is a practical desktop tool that quickly and transparently queries and saves cash-register data, handling the queries, saving and processing in one place for a clean, reliable, and easy-to-use output.",
  "afa-ev65-xml-generalo":
    "The xlntbi.hu ev65 XML generator is a standalone Windows desktop app that, from your accounting software's data, produces with one click the ÁNYK-compatible XML file needed for the M sheets of the NAV ev65 VAT return, eliminating manual copying, typos and skipped rows.",
  "ugyfelkapu-totp-manager":
    "For accountants, auditors and tax advisors who regularly log into several clients' Ügyfélkapu+ (Client Gateway) accounts, the XLNT Ügyfélkapu+ TOTP Manager ends the daily routine of opening an authenticator app: a single Excel sheet shows every client's login data and the currently valid code, copyable to the clipboard in one click.",
  "a60-osszesito-nyilatkozat-xml":
    "Besides the VAT return, EU transactions also require a summary statement (A60), which even the eÁFA system does not replace; filling it in via ÁNYK is slow and partner EU VAT numbers must be checked separately. The A60 XML tool speeds this up: items are entered into a clear Excel table, from which the program generates the ÁNYK-importable form.",
  "adofolyoszamla-egyezteto":
    "Reconcile NAV and municipal tax-account statements with the general ledger in one Excel workbook. Import XML, XLSX or PDF statements (old and new format), apply balance-sheet-date adjustments and flexible Excel/CSV ledger exports, highlight differences by tax type, and keep every accounting record on your own computer without installation or cloud processing.",
  "nav-torzsszam-partnerellenorzo":
    "If you check business partners daily as an accountant or entrepreneur, you normally do this by clicking through three different websites. This workbook brings all three into one Excel table: the official tax-number check from the NAV (Hungarian Tax Authority) Online Invoice system, the European Commission's VIES service, and, optionally, a company-name search.",
  berszamfejto:
    "The same routine every month: calculate gross pay, allowances and contributions, then manually retype the numbers into the ÁNYK 08 return. XLNT Payroll takes both steps off your hands: it does the payroll calculation in a familiar Excel workbook, then produces the ÁNYK-importable XML with a single click.",
  "utalasi-csomag-keszito":
    "If you transfer money to several partners every month, you know the tedious task of typing each item into online banking one by one. This Excel tool takes that off your hands: you list the items in a clear table, and the program creates a ready bank import file that you just load into your online banking, check and sign.",
  beszamolo:
    "During closing season, most of the time is spent moving data between the ledger, the balance sheet, the tax calculation, the tax returns and the notes to the accounts. This file connects that whole chain: you upload the trial balance once, and the financial statements, notes, the OBR file, the corporate tax or KIVA return and the local business tax return are all produced from the same data set.",
  "cegkivonat-excel-konverter":
    "Hungarian company extracts, NAV data sheets and OPTEN documents from PDF into a well-ordered Excel workbook – several files and companies at once, on your own computer, with no upload.",
  "havi-riport":
    "One import, more than 25 finished report sheets. Load the trial balance or the ledger export from your accounting software, press one button, and the workbook fills the balance sheet, the income statement (annual, simplified and monthly), the cash flow, the receivables and payables ageing, the VAT summary, the dashboard and the notes-to-the-accounts detail sheets – all in Excel on your own computer, with no data connection and no monthly fee.",
  "havi-riport-en":
    "One import, 24 finished report sheets and an MKVK AuditXML2 export. Turn a trial balance or itemised general ledger into statements, cash flow, aging, payment behaviour, VAT, liquidity analysis and a dashboard in Excel on your own machine, with no data connection or monthly fee.",
  "kamatlekerdezo-potlekszamito":
    "If you work as an accountant or tax advisor, you likely know the situation: calculating a late-payment or self-revision penalty first requires looking up the central bank base rate valid for the given period, then working through the statutory formula day by day. This workbook takes that step off your hands.",
  "utnyilvantartas-kikuldetesi-rendelveny":
    "A single, carefully built Excel file for preparing own-vehicle and business-trip settlements according to current Hungarian rules, in both Hungarian and English. A whole month fits on one sheet, even with several trips; days, exchange rates and posting entries are calculated automatically. No monthly fee: download it and use it for your next settlement.",
  "szamviteli-konszolidalo":
    "Consolidated annual financial statements in Excel under the Hungarian Accounting Act — step by step, with built-in reconciliation checks, in Hungarian and English. The workbook includes both balance-sheet formats, income statements by nature and by function, a cash flow statement, journal-based consolidation, multicurrency conversion, editable bilingual labels and an OBR e-reporting file generator.",
  "ifrs-konszolidalo":
    "Consolidated IFRS financial statements in Excel, in Hungarian and English. The workbook guides the full process through 20 structured steps, covering the consolidation scope, IFRS 3 acquisition accounting and goodwill, intragroup eliminations, IAS 28 equity accounting, IAS 12 deferred tax, IAS 21 currency translation, IFRS 18 presentation, the statement of changes in equity, IAS 7 cash flow, reconciliation checks and generation of the OBR e-reporting file.",
  "kulcs-soft-kulfoldi-szamla-import":
    "If you regularly book incoming invoices from the EU or third countries in the Kulcs-Soft accounting system, this tool can simplify your work: you record the data in Excel, and one click produces a ready importable CSV file.",
  "novitax-kulfoldi-szamla-import":
    "If you regularly book incoming invoices from the EU or third countries in the Novitax accounting system, this tool takes over the manual data-entry work: you record the invoices in Excel, and one click produces a ready importable CSV file.",
  "penzszam-kulfoldi-szamla-import":
    "If you regularly book incoming invoices from the EU or third countries in the PÉNZSZÁM accounting system, this tool takes over the manual data-entry work. Partners are imported directly from PÉNZSZÁM, invoices are recorded in Excel, and one click produces a CSV file with exactly 84 fields and the required control row.",
  "pdf-excel-konverter":
    "Most PDF-to-Excel converters just dump the raw text, with no formatting or structure. This program works differently: it keeps the font size, highlighting, table structure and embedded images, so the resulting Excel file actually resembles the original document, and it also works on scanned PDFs using built-in OCR in Hungarian and English.",
  "rlb-bank-konverter-pro":
    "The PRO version goes far beyond a basic converter: it does not just convert, it prepares bank transactions according to accounting logic. It recognises NAV (Hungarian Tax Authority) payments, wages and bank charges, reconciles bank and accounting partner names, and generates a clear Excel summary for every converted statement, including from PDF files with OCR support.",
  "rlb-bank-konverter":
    "As accounting work covers more and more banks, financial service providers and export formats, one of the hardest tasks is producing uniform, cleanly importable bank data for RLB. This tool takes over work that used to be done manually, line by line, loading up to ten differently formatted files at once and converting them into RLB-readable CSV with one click.",
  "rlb-kulfoldi-szamla-import":
    "Book EU and third-country supplier invoices from Excel directly into the RLB system, without manual retyping. This tool is built for accounting firms that regularly handle foreign-currency incoming invoices and want to save time on data entry.",
  "rlb-nyito-vegyes-konyvelo":
    "Upload your general ledger data and the program produces the ready RLB miscellaneous import file – month-end miscellaneous postings and opening balances are among the most time-consuming, manual tasks, and this Excel-based tool solves them: you paste or enter the items, and the program creates the RLB-readable import file without typing, renumbering or matching mirror lines.",
  "kulcs-nyito-vegyes-konyvelo":
    "Upload your general ledger data and the program produces the ready Kulcs-Könyvelés miscellaneous import file – month-end miscellaneous postings and opening balances are among the most time-consuming, manual tasks, and this Excel-based tool solves them without typing, renumbering or matching mirror lines.",
  "sup-nyito-vegyes-konyvelo":
    "Upload your general ledger data and the program produces the ready Qsoft SUP miscellaneous import file – month-end miscellaneous postings and opening balances are among the most time-consuming, manual tasks, and this Excel-based tool solves them without typing, renumbering or matching mirror lines.",
  "telefonszamla-konyvelo":
    "Booking company phone bills with several numbers is the same tiring, error-prone manual work month after month. The Phone Bill Bookkeeper reads the PDF invoice, splits the items by phone number (by service on landline invoices), and with one click creates a file importable into your accounting software, with correct VAT rates and the private/business VAT split for phone services. It automatically recognises Magyar Telekom (both mobile and landline), Yettel and One business invoices, including older 2018–2022 Telekom layouts and scanned copies. It can also calculate the personal income tax and social contribution on the private-use share as a separate entry. Every split is reconciled against the invoice total, so items are only created when the amounts match to the last forint; exports are available for RLB, Kulcs-Soft, Novitax, Pénzszám and MS Dynamics NAV (Navision), plus a generic CSV.",
  "univerzalis-bank-konverter":
    "One of the biggest time sinks for accounting firms and businesses is the manual or semi-manual entry of monthly bank statements; this tool automates the conversion of bank statements.",
  "wifi-jelszo-nezo":
    "New phone, new laptop, a guest at the office – and the Wi-Fi password has long been forgotten. The XLNT Wi-Fi Password Viewer collects and displays, in a clear list, all the Wi-Fi passwords this computer has previously saved. No registration, no complicated installation: just run it and see.",
  "auditxml-ellenorzo-javito":
    "A small, standalone Windows helper tool that quickly checks AuditXML and NAV (Hungarian Tax Authority) invoice data-export files and – after separate confirmation – fixes the most common, mechanically fixable errors: broken accented characters, incorrect encoding, invalid control characters and character references, fields that are too long, incorrect date and decimal-separator formats, and missing header data. Anything that cannot be safely fixed is simply flagged.",
  devizabank:
    "Under Hungarian accounting law, decreasing items of a foreign-currency bank account may only be accounted for using the FIFO or average-price method – a rule confirmed by the 2022 Chamber of Auditors' presentations on 'Assets' and 'Liabilities'. In practice, few programs, and even fewer Excel templates, handle correctly the situation when a foreign-currency account balance crosses zero or goes negative; this tool was built by a developer experienced with most Hungarian and international accounting programs.",
  "mnb-era-jelentesgenerator":
    "Submitting the R09 and R12 reports required by the MNB (Hungarian central bank) via the ERA/STEFI system is bound by strict format rules: a prescribed file name, XML schema or row-coded CSV structure, and exact date and number formats. Manual assembly is slow and error-prone – a single misplaced comma or date code can cause the whole report to be rejected. The MNB ERA Report Generator is two Excel templates with matching VBA macros that turn data entered in a familiar spreadsheet into a submittable report following the official STEFI user manual.",
  "ingatlanalap-mnb-jelentes-elokeszito":
    "Fund managers running a real estate fund must report quarterly on changes in the fund's real estate exposure (report 51M) and must also regularly determine and report the fund's net asset value (report 50A). The two reports are linked in content – tracking that link manually is time-consuming and error-prone. The Real Estate Fund MNB Report Preparer combines the real estate register, the net asset value calculation and the submittable report file in a single Excel workbook.",
  "vallalkozas-meret-besorolo":
    "The Business Size Classification Excel calculator helps you see at a glance the likely SME category of a business based on headcount, net revenue and balance sheet total. The workbook handles the year-end and the first-day-of-the-year perspective on separate sheets, so it is a practical starting point for reviewing the innovation contribution, certain corporate tax reliefs and SME status. Yellow input cells, automatic HUF thresholds from the MNB EUR/HUF rate, and Hungarian and English background notes are included.",
  "kapcsoltsag-ellenorzo":
    "Assessing related-party status is often difficult because the Corporate Tax Act, the Accounting Act and the SME Act use different definitions and thresholds for the same ownership or control situation. The Related-Party Checker uses the data you enter to show, separately, whether businesses are related or affiliated according to the logic of each of the three laws.",
  "ifrs-penzugyi-kimutatasok":
    "A bilingual IFRS 18 financial statements template in Excel: from a single trial-balance import, one click produces the balance sheet, income statement, other comprehensive income, changes in equity and cash flow in the IFRS 18 structure, in Hungarian and English. IFRS 18 (Presentation and Disclosures in Financial Statements) is mandatory for periods beginning on or after 1 January 2027 and replaces IAS 1; because the transition is retrospective, 2026 comparatives already need the new layout. Ten built-in reconciliation checks, management-defined performance measures (MPMs), and a one-click OBR submission package with PDF exports are included. One-off price, not a subscription.",
  "ugyvezetoi-dijazas-cegkoltsegek":
    "A bilingual Hungarian–English guide to managing director remuneration, payroll taxes, mandatory contribution bases, Wise card expenses, business travel and company costs, with practical examples and legal references.",
  "e-nyugta-e-penztargep-utmutato":
    "A free 12-page practical guide to Hungary's e-receipt, e-cash-register and data-reporting rules applicable from 1 September 2026, including QR delivery, corrections, cancellations and offline operation.",
  "nemet-osztrak-adovisszaterites":
    "A practical guide for Hungarians working or doing business in Germany or Austria, covering tax residence, deductible travel and accommodation costs, family allowances, required documents and the refund process.",
  "nemet-munkanelkuli-segely":
    "A concise five-page guide for Hungarians covering German unemployment benefit (ALG I) eligibility, calculation, deadlines, application steps, the PD U1 form and possible exclusion periods.",
};

/**
 * Returns the English summary for the given product slug, falling back to
 * the provided text (typically the Hungarian intro) when no translation
 * exists yet.
 */
export function productSummaryEn(slug: string, fallback: string): string {
  return PRODUCT_SUMMARY_EN[slug] ?? fallback;
}

/** Match reviewed translations to the current source, never by array position. */
export function productFeaturesEn(slug: string, source: string[]): string[] | null {
  const translations: Record<string, Record<string, string>> = featureTranslations;
  const product = translations[slug];
  if (!product || !source.length) return null;
  const translated = source.map((feature) => product[feature] ?? "");
  if (translated.some((feature) => !feature)) return null;
  return translated;
}

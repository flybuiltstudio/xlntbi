import type { DataRow } from "./model";
/** Some exporters use Kod as the account number and leave TKod empty. */
export function auditAccountCode(kod: string, tkod: string): string {
  return (tkod.trim() || kod.trim()).replace(/[\s./-]/g, "");
}
/** Browser-only XML parsing; records remain local and field mapping is always editable. */
export function auditXMLRows(xml: string): DataRow[] {
  if (/<!DOCTYPE|<!ENTITY/i.test(xml)) throw new Error("XML DTD / ENTITY");
  const doc = new DOMParser().parseFromString(xml, "application/xml");
  if (doc.getElementsByTagName("parsererror").length) throw new Error("XML");
  const all = Array.from(doc.getElementsByTagName("*"));
  const children = (el: Element, key: string) =>
    Array.from(el.children).filter((c) => c.localName === key);
  const value = (el: Element, key: string) => children(el, key)[0]?.textContent?.trim() ?? "";
  const vouchers = all.filter((e) => e.localName === "Biz" && children(e, "BizID").length);
  const transactions = all.filter((e) => e.localName === "Tet" && children(e, "BizID").length);
  if (vouchers.length && transactions.length) {
    const start = all.find((e) => e.localName === "KezdoDatum")?.textContent?.trim() ?? "";
    const fiscalYear = start.slice(0, 4);
    if (!/^\d{4}$/.test(fiscalYear)) throw new Error("FISCAL_YEAR");
    const vmap = new Map(vouchers.map((v) => [value(v, "BizID"), v]));
    const openingJournals = new Set(
      all
        .filter((e) => e.localName === "Naplo" && value(e, "Nev").toLowerCase().includes("nyit"))
        .map((e) => value(e, "Kod")),
    );
    const accountMap = new Map(
      all
        .filter((e) => e.localName === "Szamlaszam" && children(e, "Kod").length)
        .map((e) => [
          value(e, "Kod"),
          { code: auditAccountCode(value(e, "Kod"), value(e, "TKod")), name: value(e, "Nev") },
        ]),
    );
    const rows: DataRow[] = [];
    for (const tx of transactions) {
      const voucher = vmap.get(value(tx, "BizID"));
      if (!voucher) throw new Error("MISSING_VOUCHER");
      const period = Number(value(voucher, "Idoszak"));
      const opening = period === 0 || openingJournals.has(value(voucher, "Naplo"));
      if (!opening && (!Number.isInteger(period) || period < 1 || period > 12))
        throw new Error("PERIOD");
      const date = `${fiscalYear}-${String(opening ? 1 : period).padStart(2, "0")}-01`;
      const raw = value(tx, "Osszeg");
      if (!raw || !Number.isFinite(Number(raw.replace(",", ".")))) throw new Error("AMOUNT");
      for (const side of ["Tartozik", "Kovetel"]) {
        const id = value(tx, side);
        if (!id || id === "0") continue;
        const mapped = accountMap.get(id);
        const code = (mapped?.code ?? "").replace(/[\s./-]/g, "");
        if (!/^\d+$/.test(code) && Number(raw.replace(",", ".")) === 0) continue;
        if (!/^\d+$/.test(code)) throw new Error("ACCOUNT");
        rows.push({
          Account: code,
          Name: mapped?.name ?? "",
          Date: date,
          Debit: side === "Tartozik" ? raw : 0,
          Credit: side === "Kovetel" ? raw : 0,
          Type: opening ? "opening" : "movement",
        });
      }
    }
    return rows;
  }
  const rows: DataRow[] = [];
  const accountTags =
    /^(accountid|accountcode|accountnumber|szamlaszam|fokonyviszamla|fokonyviszam)$/i;
  const norm = (s: string) =>
    s
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-zA-Z0-9]/g, "");
  const flatten = (el: Element): DataRow => {
    const row: DataRow = {};
    for (const child of Array.from(el.getElementsByTagName("*"))) {
      if (child.children.length) continue;
      const key = child.localName;
      if (row[key] !== undefined && row[key] !== child.textContent?.trim())
        throw new Error("AMBIGUOUS_XML");
      row[key] = child.textContent?.trim() ?? "";
    }
    return row;
  };
  const anchors = Array.from(doc.getElementsByTagName("*")).filter(
    (el) => !el.children.length && accountTags.test(norm(el.localName)),
  );
  const seen = new Set<Element>();
  for (const a of anchors) {
    const parent = a.parentElement;
    if (!parent || seen.has(parent)) continue;
    const row = flatten(parent);
    // Carry a date from a containing journal entry without flattening sibling lines.
    let ancestor = parent.parentElement;
    for (let depth = 0; ancestor && depth < 3; depth++, ancestor = ancestor.parentElement) {
      for (const el of Array.from(ancestor.children)) {
        if (
          !el.children.length &&
          /^(postingdate|transactiondate|date|datum|konyvelesidatum)$/i.test(norm(el.localName))
        )
          row[el.localName] = el.textContent?.trim() ?? "";
      }
    }
    rows.push(row);
    seen.add(parent);
  }
  return rows;
}

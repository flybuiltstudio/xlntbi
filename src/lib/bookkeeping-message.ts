export const BOOKKEEPING_QUESTIONS = {
  hu: `A könyvelési igényem részletei:

1. Cégforma (Kft. / Bt. / egyéni vállalkozó / még csak induló):

2. Tevékenység – 1 mondatban mit csinálunk (pl. webshop, építőipar, tanácsadás):

3. ÁFA és külföld (alanyi mentes / belföldi ÁFA / EU-s vagy harmadik országos ügyletek):

4. Létszám / foglalkoztatás (csak ügyvezető, alkalmazottak, megbízásosok):

5. Havi volumen – kb. hány számla/bizonylat, van-e pénztár/készpénz, raktárkészlet:

6. Mi a váltás vagy keresés oka (új cég, könyvelőváltás, speciális terület, pl. EPR, import, pályázat):

7. Elmaradt könyvelés / rendezetlen időszak – van-e lemaradás, pótlás, önrevízió vagy hiányos anyag, és kb. mióta:

8. Extra / kapcsolódó szolgáltatások (pl. EPR, bérszámfejtés, cash-flow/riporting, pályázat- vagy hitel-előkészítés, tanácsadás):`,
  en: `Details of my bookkeeping requirements:

1. Business structure (limited liability company / limited partnership / sole trader / not yet established):

2. Activity – what we do in one sentence (e.g. webshop, construction, consulting):

3. VAT and international transactions (VAT-exempt / domestic VAT / EU or non-EU transactions):

4. Headcount / employment (managing director only, employees, contractors):

5. Monthly volume – approximate number of invoices/documents; cash register/cash transactions and inventory:

6. Reason for seeking or changing an accountant (new business, change of accountant, specialist area, e.g. EPR, imports, grants):

7. Bookkeeping backlog / unresolved periods – missing entries, catch-up work, self-revisions of tax returns or incomplete documents, and approximately since when:

8. Extra / related services (e.g. EPR, payroll, cash-flow/reporting, grant or loan application preparation, consulting):`,
};

export function hasBookkeepingTopic(topics: string[]) {
  return topics.some((topic) => ["Könyvelés", "EV Könyvelés", "Bookkeeping", "Sole trader bookkeeping"].includes(topic));
}

/** Add prompts once without discarding an existing draft or answered prompts. */
export function addBookkeepingQuestions(message: string, lang: "hu" | "en") {
  const questions = BOOKKEEPING_QUESTIONS[lang];
  const heading = questions.split("\n")[0] ?? "";
  if (message.includes(heading)) return message;
  const closingPattern = lang === "hu" ? /(?:^|\n)Köszönöm[!.]?\s*$/ : /(?:^|\n)Thank you[!.]?\s*$/;
  const closing = message.match(closingPattern)?.[0].trim() ?? (lang === "hu" ? "Köszönöm!" : "Thank you!");
  const draft = message.replace(closingPattern, "").trimEnd();
  return [draft, questions, closing].filter(Boolean).join("\n\n");
}

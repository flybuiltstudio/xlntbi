/**
 * Rich product page layout: turns the flat, admin-managed feature list of a
 * product into the chaptered structure of the owner's product brochure.
 * Texts always come from the published lists; the config only assigns them
 * to chapters by their Hungarian titles, so body edits never break the page.
 */
export type Lang = "hu" | "en";
export type Localized = { hu: string; en: string };

export type RichImageConfig = {
  src: string;
  width: number;
  height: number;
  caption: Localized;
  /** Different picture for the English page (an English-language screenshot). */
  en?: { src: string; width: number; height: number };
};

export type RichConfig = {
  heroImage: RichImageConfig;
  /** Role of each intro paragraph, by position. */
  introRoles: Array<"tagline" | "programIntro" | "variant" | "priceNote">;
  /** Title prefixes of the "what is in the package" rows right after the highlight. */
  packagePrefixes: string[];
  main: {
    images: RichImageConfig[];
    groups: Array<{ title: Localized; keys: string[] }>;
    otherGroup: Localized;
  };
  /** Further programs; each starts at the item whose Hungarian title matches `start`. */
  programs: Array<{ id: string; start: RegExp; images: RichImageConfig[] }>;
  bonus: { marker: string; title: Localized };
  requirementsKey: string;
  roadmapKey: string;
  roadmapStrip: Localized;
  upcomingKey: string;
  gallery: { title: Localized; note: Localized; navLabel: Localized; images: RichImageConfig[] };
  /** English licence labels and notes by tier id. */
  tiersEn: Record<string, { label: string; note: string }>;
};

export type RichImage = { src: string; width: number; height: number; caption: string };
export type RichItem = { title: string; lead: string; rest: string };

export type RichHighlight = { title: string; body: string; checks: string[]; note: string };

export type RichContent = {
  /** Screenshot under the intro; null when the product has no brochure images. */
  heroImage: RichImage | null;
  /** Product illustration beside the intro, used when there is no screenshot. */
  photo: { src: string; alt: string } | null;
  /** Flat feature cards of the simple layout. */
  featureList: RichItem[];
  tagline: string | null;
  programIntro: string | null;
  variants: RichItem[];
  priceNote: string | null;
  extraIntro: string[];
  benefits: RichItem[];
  /** Highlight boxes in the published order. */
  highlights: RichHighlight[];
  packages: Array<{ title: string; body: string; version: string | null }>;
  main: {
    title: string;
    images: RichImage[];
    groups: Array<{ title: string; items: RichItem[] }>;
  } | null;
  programs: Array<{
    id: string;
    title: string;
    intro: string;
    items: RichItem[];
    images: RichImage[];
  }>;
  bonus: { title: string; items: RichItem[] } | null;
  requirements: string[];
  roadmap: string[];
  upcoming: { title: string; body: string } | null;
  gallery: { title: string; note: string; navLabel: string; images: RichImage[] } | null;
};

const SEPARATOR = /\s[–-]\s|\n/;
const VERSION_TAIL = /\s[–-]\s(v\d+(?:\.\d+)+)\s*$/;
const SENTENCE = /^([\s\S]{40,}?[.!?])\s+(?=[A-ZÁÉÍÓÖŐÚÜŰ„“"(])([\s\S]+)$/;

function clean(text: string): string {
  return text.replace(/[ \t]{2,}/g, " ").trim();
}

/** Title is the text before the first separator. */
export function splitTitle(text: string): { title: string; body: string } {
  const match = SEPARATOR.exec(text);
  if (!match) return { title: clean(text), body: "" };
  return {
    title: clean(text.slice(0, match.index)),
    body: text.slice(match.index + match[0].length).trim(),
  };
}

/** Like splitTitle, but a short second segment still belongs to the title. */
export function splitLongTitle(text: string): { title: string; body: string } {
  const first = splitTitle(text);
  const second = SEPARATOR.exec(first.body);
  if (!second || second.index > 45) return first;
  return {
    title: `${first.title} – ${clean(first.body.slice(0, second.index))}`,
    body: first.body.slice(second.index + second[0].length).trim(),
  };
}

function toItem(text: string, long = false): RichItem {
  const { title, body } = long ? splitLongTitle(text) : splitTitle(text);
  const sentence = SENTENCE.exec(body);
  if (!sentence) return { title, lead: body, rest: "" };
  return { title, lead: (sentence[1] ?? "").trim(), rest: (sentence[2] ?? "").trim() };
}

/** A highlight box: a title with a paragraph, or with a ✓ checklist and a closing note. */
function toHighlight(text: string): RichHighlight {
  const lines = text.split("\n").map((line) => line.trim());
  if (lines.some((line) => line.startsWith("✓"))) {
    const rest = lines.slice(1).filter(Boolean);
    return {
      title: (lines[0] ?? "").replace(/^★\s*/, ""),
      body: "",
      checks: rest.filter((line) => line.startsWith("✓")).map((line) => line.replace(/^✓\s*/, "")),
      note: rest.filter((line) => !line.startsWith("✓")).join(" "),
    };
  }
  const parts = splitLongTitle(text);
  let title = parts.title.replace(/^★\s*/, "");
  let body = parts.body;
  if (/^[a-záéíóöőúüű]/.test(body)) {
    const end = body.indexOf(". ");
    if (end > 0) {
      title = `${title} – ${body.slice(0, end)}`;
      body = body.slice(end + 2).trim();
    }
  }
  return { title, body, checks: [], note: "" };
}

function image(config: RichImageConfig, lang: Lang): RichImage {
  const picture = lang === "en" && config.en ? config.en : config;
  return {
    src: picture.src,
    width: picture.width,
    height: picture.height,
    caption: config.caption[lang],
  };
}

const COLON_TITLE = /^([^.:!?]{3,60}):\s+(\S[\s\S]*)$/;

/** Card of the simple layout: a short "Title – text" or "Title: text" head, else plain text. */
export function toSimpleItem(text: string): RichItem {
  const dash = splitTitle(text);
  if (dash.body && dash.title.length <= 80 && !/[.!?]/.test(dash.title)) {
    return { title: dash.title, lead: dash.body, rest: "" };
  }
  const colon = COLON_TITLE.exec(text.trim());
  if (colon) return { title: (colon[1] ?? "").trim(), lead: (colon[2] ?? "").trim(), rest: "" };
  return { title: "", lead: clean(text), rest: "" };
}

const SIMPLE_TEXT = {
  hu: { why: "Miért jó", gallery: "Képernyőképek", nav: "Képek" },
  en: { why: "Why it helps", gallery: "Screenshots", nav: "Screenshots" },
} as const;

/**
 * Layout for products without a chapter config: intro, highlight, screenshot,
 * feature cards and gallery, built only from the published texts.
 */
export function buildSimpleRichContent(input: {
  lang: Lang;
  tagline: string | null;
  intro: readonly string[];
  features: readonly string[];
  why: string | null;
  images: readonly RichImageConfig[];
  photo: { src: string; alt: string };
}): RichContent {
  const text = SIMPLE_TEXT[input.lang];
  const pictures = input.images.map((entry) => image(entry, input.lang));
  const hero = pictures[0] ?? null;
  const rest = pictures.slice(1);
  return {
    heroImage: hero,
    photo: hero ? null : input.photo,
    featureList: input.features.map(toSimpleItem),
    tagline: input.tagline,
    programIntro: input.intro[0] ?? null,
    variants: [],
    priceNote: null,
    extraIntro: input.intro.slice(1),
    benefits: [],
    highlights: input.why ? [{ title: text.why, body: input.why, checks: [], note: "" }] : [],
    packages: [],
    main: null,
    programs: [],
    bonus: null,
    requirements: [],
    roadmap: [],
    upcoming: null,
    gallery: rest.length
      ? { title: text.gallery, note: "", navLabel: text.nav, images: rest }
      : null,
  };
}

/**
 * Returns null whenever the lists do not fit the config, so the page falls
 * back to the plain layout instead of showing features in the wrong chapter.
 */
export function buildRichContent(
  config: RichConfig,
  lang: Lang,
  huFeatures: readonly string[],
  shownFeatures: readonly string[],
  shownIntro: readonly string[],
): RichContent | null {
  if (!huFeatures.length || huFeatures.length !== shownFeatures.length) return null;

  const benefits: RichItem[] = [];
  const highlights: RichHighlight[] = [];
  const packages: RichContent["packages"] = [];
  const groups = config.main.groups.map((group) => ({
    title: group.title[lang],
    items: [] as RichItem[],
  }));
  const other: RichItem[] = [];
  const programs: RichContent["programs"] = [];
  const bonusItems: RichItem[] = [];
  let requirements: string[] = [];
  const roadmap: string[] = [];
  let upcoming: RichContent["upcoming"] = null;

  let phase: "benefits" | "packages" | "main" | "program" | "bonus" | "tail" = "benefits";

  huFeatures.forEach((huText, index) => {
    const shown = shownFeatures[index] ?? "";
    const huTitle = splitTitle(huText).title;

    if (phase === "benefits") {
      if (huTitle.startsWith("★")) {
        highlights.push(toHighlight(shown));
        return;
      }
      if (!highlights.length) {
        benefits.push(toItem(shown));
        return;
      }
      phase = "packages";
    }

    if (phase === "packages") {
      if (config.packagePrefixes.some((prefix) => huTitle.startsWith(prefix))) {
        const version = VERSION_TAIL.exec(shown);
        const text = version ? shown.slice(0, version.index) : shown;
        const parts = splitLongTitle(text);
        packages.push({ title: parts.title, body: parts.body, version: version?.[1] ?? null });
        return;
      }
      phase = "main";
    }

    if (huTitle === config.requirementsKey) {
      requirements = splitTitle(shown)
        .body.split(/;\s+/)
        .map((entry) => entry.replace(/\.$/, "").trim())
        .filter(Boolean);
      phase = "tail";
      return;
    }
    if (huTitle === config.roadmapKey) {
      const body = splitTitle(shown).body;
      const strip = config.roadmapStrip[lang];
      roadmap.push(body.startsWith(strip) ? body.slice(strip.length).trim() : body);
      phase = "tail";
      return;
    }
    if (huTitle.startsWith(config.upcomingKey)) {
      upcoming = splitLongTitle(shown);
      phase = "tail";
      return;
    }

    const started = config.programs.find((program) => program.start.test(huTitle));
    if (started) {
      const parts = splitTitle(shown);
      programs.push({
        id: started.id,
        title: parts.title,
        intro: parts.body,
        items: [],
        images: started.images.map((entry) => image(entry, lang)),
      });
      phase = "program";
      return;
    }

    if (phase === "program" || phase === "bonus") {
      if (huTitle.includes(config.bonus.marker)) {
        bonusItems.push(toItem(shown));
        phase = "bonus";
        return;
      }
      if (phase === "program") {
        programs[programs.length - 1]?.items.push(toItem(shown));
        return;
      }
    }

    const groupIndex = config.main.groups.findIndex((group) =>
      group.keys.some((key) => huTitle.startsWith(key)),
    );
    const target = groupIndex >= 0 ? groups[groupIndex]?.items : undefined;
    (target ?? other).push(toItem(shown));
  });

  const filledGroups = groups.filter((group) => group.items.length > 0);
  if (other.length) filledGroups.push({ title: config.main.otherGroup[lang], items: other });
  if (!highlights.length || !filledGroups.length) return null;

  const roles = shownIntro.length === config.introRoles.length ? config.introRoles : [];
  const byRole = (role: RichConfig["introRoles"][number]) =>
    shownIntro.filter((_, index) => roles[index] === role);

  const mainPackage = packages[0];
  return {
    heroImage: image(config.heroImage, lang),
    photo: null,
    featureList: [],
    tagline: byRole("tagline")[0] ?? null,
    programIntro: byRole("programIntro")[0] ?? null,
    variants: byRole("variant").map((text) => toItem(text, true)),
    priceNote: byRole("priceNote")[0] ?? null,
    extraIntro: roles.length ? [] : [...shownIntro],
    benefits,
    highlights,
    packages,
    main: {
      title: mainPackage
        ? `${mainPackage.title}${mainPackage.version ? ` ${mainPackage.version}` : ""}`
        : "",
      images: config.main.images.map((entry) => image(entry, lang)),
      groups: filledGroups,
    },
    programs,
    bonus: bonusItems.length ? { title: config.bonus.title[lang], items: bonusItems } : null,
    requirements,
    roadmap,
    upcoming,
    gallery: config.gallery.images.length
      ? {
          title: config.gallery.title[lang],
          note: config.gallery.note[lang],
          navLabel: config.gallery.navLabel[lang],
          images: config.gallery.images.map((entry) => image(entry, lang)),
        }
      : null,
  };
}

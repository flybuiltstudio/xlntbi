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
  gallery: { title: Localized; note: Localized; images: RichImageConfig[] };
  /** English licence labels and notes by tier id. */
  tiersEn: Record<string, { label: string; note: string }>;
};

export type RichImage = { src: string; width: number; height: number; caption: string };
export type RichItem = { title: string; lead: string; rest: string };

export type RichHighlight = { title: string; body: string; checks: string[]; note: string };

export type RichContent = {
  heroImage: RichImage;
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
  };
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
  gallery: { title: string; note: string; images: RichImage[] } | null;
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
  return {
    src: config.src,
    width: config.width,
    height: config.height,
    caption: config.caption[lang],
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
          images: config.gallery.images.map((entry) => image(entry, lang)),
        }
      : null,
  };
}

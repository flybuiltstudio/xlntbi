import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Check, ChevronDown, Clock, Star, ZoomIn } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { formatPrice } from "@/lib/products";
import type { Lang, RichContent, RichImage, RichItem } from "@/lib/product-rich";

export type RichTier = { id: string; label: string; price: number; note: string | null };

type Props = {
  lang: Lang;
  slug: string;
  name: string;
  content: RichContent;
  tiers: RichTier[];
  available: boolean;
  price: number;
  priceFrom: number;
  fileName: string | null;
  showDemo: boolean;
  vatNote: string;
  /** Zero-priced product: the order buttons lead to the free download form. */
  free?: boolean;
  /** Short note under the closing order buttons. */
  orderNote?: string;
  /** English page whose description is not translated yet. */
  untranslated?: boolean;
};

const TEXT = {
  hu: {
    nav: { benefits: "Előnyök", contents: "A csomag", programs: "Programok", features: "Funkciók", prices: "Árak" },
    freeOrder: "Ingyenes letöltés",
    why: "Miért érdemes?",
    contents: "A csomag tartalma",
    variants: "Két változat",
    features: "Fő funkciók",
    count: (n: number) => `${n} funkció`,
    more: "Részletek",
    zoom: "Kép nagyítása",
    prices: "Árak",
    choose: "Ezt választom",
    order: "Megrendelem",
    demo: "DEMO verzió kipróbálása",
    from: (p: string) => `${p}-tól`,
    file: "Letölthető fájl:",
    soon: "Hamarosan elérhető – írj, és jelzem, amikor megvásárolható.",
    upcoming: "Fejlesztés alatt",
    requirements: "Rendszerkövetelmények",
    roadmap: "Fejlesztés alatt",
    roadmapLead: "A következő funkciókon dolgozunk:",
    seePrices: "Árak és csomagok",
    all: "Összes termék",
    sections: "Fejezetek",
  },
  en: {
    nav: { benefits: "Benefits", contents: "The package", programs: "Programs", features: "Features", prices: "Prices" },
    freeOrder: "Free download",
    why: "Why choose it?",
    contents: "What is in the package",
    variants: "Two editions",
    features: "Main features",
    count: (n: number) => `${n} features`,
    more: "Details",
    zoom: "Enlarge image",
    prices: "Prices",
    choose: "Choose this",
    order: "Order",
    demo: "Try DEMO version",
    from: (p: string) => `from ${p}`,
    file: "Download file:",
    soon: "Coming soon – get in touch and I will let you know when it is available.",
    upcoming: "Under development",
    requirements: "System requirements",
    roadmap: "Under development",
    roadmapLead: "We are working on the following features:",
    seePrices: "Prices and packages",
    all: "All products",
    sections: "Sections",
  },
} as const;

const ORDER_BUTTON =
  "inline-flex items-center justify-center rounded-md bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-brand-dark";

function OrderLink({ lang, slug, free }: { lang: Lang; slug: string; free: boolean }) {
  if (free) {
    return (
      <Link
        to="/ingyenes-letoltes"
        search={lang === "en" ? { termek: slug, lang: "en" as const } : { termek: slug }}
        className={ORDER_BUTTON}
      >
        {TEXT[lang].freeOrder}
      </Link>
    );
  }
  return (
    <Link to="/megrendeles" search={{ termek: slug }} className={ORDER_BUTTON}>
      {TEXT[lang].order}
    </Link>
  );
}

function ZoomImage({
  image,
  lang,
  priority = false,
}: {
  image: RichImage;
  lang: Lang;
  priority?: boolean;
}) {
  const [open, setOpen] = useState(false);
  return (
    <figure>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={`${TEXT[lang].zoom}: ${image.caption}`}
        className="group/zoom relative block w-full cursor-zoom-in overflow-hidden rounded-xl border border-border bg-card shadow-sm transition-shadow duration-200 hover:shadow-md focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-hidden"
      >
        <img
          src={image.src}
          alt={image.caption}
          width={image.width}
          height={image.height}
          {...(priority ? { fetchPriority: "high" as const } : { loading: "lazy" as const })}
          className="h-auto w-full"
        />
        <span className="absolute right-3 bottom-3 inline-flex items-center gap-1 rounded-md bg-brand-dark/90 px-2 py-1 text-xs font-semibold text-primary-foreground opacity-0 transition-opacity duration-200 group-hover/zoom:opacity-100 group-focus-visible/zoom:opacity-100">
          <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
          {TEXT[lang].zoom}
        </span>
      </button>
      <figcaption className="mt-2 text-xs leading-relaxed text-muted-foreground italic">
        {image.caption}
      </figcaption>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[94vh] max-w-[96vw] overflow-auto p-3 sm:max-w-[min(96vw,1500px)]">
          <DialogTitle className="sr-only">{TEXT[lang].zoom}</DialogTitle>
          <img
            src={image.src}
            alt={image.caption}
            width={image.width}
            height={image.height}
            className="h-auto w-full rounded-md"
          />
          <DialogDescription className="pr-8 text-xs text-muted-foreground">
            {image.caption}
          </DialogDescription>
        </DialogContent>
      </Dialog>
    </figure>
  );
}

function FeatureItem({ item, lang }: { item: RichItem; lang: Lang }) {
  if (!item.title) {
    return (
      <li className="flex items-start gap-3 rounded-lg border border-border bg-card p-4 text-sm leading-relaxed text-foreground">
        <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
        <span className="min-w-0">{item.lead}</span>
      </li>
    );
  }
  const collapsible = Boolean(item.rest) || item.lead.length > 260;
  const head = (
    <>
      <span className="block text-sm font-semibold text-foreground">{item.title}</span>
      {item.lead ? (
        <span
          className={
            collapsible
              ? "mt-1 line-clamp-3 text-sm leading-relaxed text-muted-foreground group-open/f:line-clamp-none"
              : "mt-1 block text-sm leading-relaxed text-muted-foreground"
          }
        >
          {item.lead}
        </span>
      ) : null}
    </>
  );
  if (!collapsible) {
    return <li className="rounded-lg border border-border bg-card p-4">{head}</li>;
  }
  return (
    <li>
      <details className="group/f rounded-lg border border-border bg-card transition-colors open:border-primary/50">
        <summary className="cursor-pointer list-none rounded-lg p-4 focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-hidden">
          {head}
          <span className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-primary">
            {TEXT[lang].more}
            <ChevronDown
              className="h-3.5 w-3.5 transition-transform duration-200 group-open/f:rotate-180 motion-reduce:transition-none"
              aria-hidden="true"
            />
          </span>
        </summary>
        {item.rest ? (
          <p className="border-t border-border px-4 py-4 text-sm leading-relaxed text-muted-foreground">
            {item.rest}
          </p>
        ) : null}
      </details>
    </li>
  );
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return <h2 className="text-2xl font-bold text-foreground md:text-3xl">{children}</h2>;
}

export function RichProductBody(props: Props) {
  const { lang, slug, name, content, tiers, available } = props;
  const t = TEXT[lang];
  const free = props.free ?? false;
  const main = content.main;
  const priceLabel =
    tiers.length > 1 ? t.from(formatPrice(props.priceFrom)) : formatPrice(props.price);
  const sections: Array<[string, string]> = [];
  if (content.benefits.length) sections.push(["elonyok", t.nav.benefits]);
  if (content.packages.length) sections.push(["csomag", t.nav.contents]);
  if (content.main) sections.push(["programok", t.nav.programs]);
  if (content.featureList.length) sections.push(["funkciok", t.nav.features]);
  if (content.gallery) sections.push(["kepek", content.gallery.navLabel]);
  sections.push(["arak", t.nav.prices]);

  return (
    <div>
      <section className="bg-brand-dark py-12 md:py-16">
        <div className="mx-auto max-w-6xl px-4">
          <h1 className="text-3xl font-bold text-primary-foreground md:text-5xl">{name}</h1>
          {content.tagline ? (
            <p className="mt-4 max-w-3xl text-base text-primary-foreground/85 md:text-lg">
              {content.tagline}
            </p>
          ) : null}
          <nav aria-label={t.sections} className="mt-8 flex flex-wrap gap-2">
            {sections.map(([anchor, label]) => (
              <a
                key={anchor}
                href={`#${anchor}`}
                className="rounded-full border border-primary-foreground/30 px-4 py-1.5 text-sm font-medium text-primary-foreground transition-colors duration-200 hover:bg-primary-foreground hover:text-brand-dark"
              >
                {label}
              </a>
            ))}
          </nav>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12 md:py-14">
        <div>
          <div className={content.photo ? "grid items-start gap-10 lg:grid-cols-[1.4fr_1fr]" : ""}>
          <div className={content.photo ? "min-w-0" : "max-w-3xl"}>
            {content.programIntro ? (
              <p className="text-base leading-relaxed text-muted-foreground">
                {content.programIntro}
              </p>
            ) : null}
            {content.extraIntro.map((paragraph) => (
              <p key={paragraph} className="mt-4 text-base leading-relaxed text-muted-foreground">
                {paragraph}
              </p>
            ))}
            <p className="mt-6 text-3xl font-bold text-foreground">{priceLabel}</p>
            <p className="mt-1 text-xs text-muted-foreground">{props.vatNote}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              {available ? <OrderLink lang={lang} slug={slug} free={free} /> : null}
              <a
                href="#arak"
                className="inline-flex items-center justify-center rounded-md border border-border bg-secondary/40 px-6 py-3 text-sm font-semibold text-foreground transition-colors hover:bg-secondary"
              >
                {t.seePrices}
              </a>
            </div>
            {props.untranslated ? (
              <p className="mt-6 text-sm text-muted-foreground">
                Detailed documentation is available in Hungarian:{" "}
                <Link
                  to="/termek/$slug"
                  params={{ slug }}
                  className="text-primary underline hover:no-underline"
                >
                  Hungarian product page
                </Link>
                .
              </p>
            ) : null}
          </div>
          {content.photo ? (
            <img
              src={content.photo.src}
              alt={content.photo.alt}
              fetchPriority="high"
              className="w-full rounded-xl border border-border object-cover shadow-sm"
            />
          ) : null}
          </div>
          {content.highlights.map((highlight) => (
            <div key={highlight.title} className="mt-8 rounded-xl bg-brand-dark p-6 md:p-8">
              <h3 className="flex items-start gap-3 text-xl font-semibold text-primary-foreground">
                <Star className="mt-1 h-5 w-5 shrink-0 fill-current" aria-hidden="true" />
                {highlight.title}
              </h3>
              {highlight.checks.length ? (
                <ul className="mt-4 grid gap-x-8 gap-y-2 md:grid-cols-2">
                  {highlight.checks.map((check) => (
                    <li
                      key={check}
                      className="flex items-start gap-2 text-sm leading-relaxed text-primary-foreground/90"
                    >
                      <Check className="mt-1 h-4 w-4 shrink-0" aria-hidden="true" />
                      {check}
                    </li>
                  ))}
                </ul>
              ) : null}
              {highlight.body ? (
                <p className="mt-3 text-sm leading-relaxed text-primary-foreground/90">
                  {highlight.body}
                </p>
              ) : null}
              {highlight.note ? (
                <p className="mt-4 border-t border-primary-foreground/20 pt-3 text-xs leading-relaxed text-primary-foreground/75">
                  {highlight.note}
                </p>
              ) : null}
            </div>
          ))}
          {content.heroImage ? (
            <div className="mx-auto mt-10 max-w-4xl">
              <ZoomImage image={content.heroImage} lang={lang} priority />
            </div>
          ) : null}
        </div>
      </section>

      {content.benefits.length ? (
      <section id="elonyok" className="scroll-mt-24 border-t border-border bg-secondary/60">
        <div className="mx-auto max-w-6xl px-4 py-12 md:py-14">
          <SectionTitle>{t.why}</SectionTitle>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {content.benefits.map((item) => (
              <li
                key={item.title}
                className="rounded-xl border border-border bg-card p-5 transition-transform duration-200 hover:-translate-y-0.5 motion-reduce:transform-none"
              >
                <h3 className="flex items-start gap-2 text-base font-semibold text-card-foreground">
                  <Check className="mt-1 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {[item.lead, item.rest].filter(Boolean).join(" ")}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>
      ) : null}

      {content.packages.length ? (
      <section id="csomag" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-12 md:py-14">
        <SectionTitle>{t.contents}</SectionTitle>
        <dl className="mt-8 divide-y divide-border overflow-hidden rounded-xl border border-border">
          {content.packages.map((item) => (
            <div
              key={item.title}
              className="grid gap-2 bg-card p-5 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] md:gap-8"
            >
              <dt className="text-sm font-semibold text-card-foreground">
                {item.title}
                {item.version ? (
                  <span className="ml-2 inline-block rounded-full bg-secondary px-2 py-0.5 text-xs font-medium text-muted-foreground">
                    {item.version}
                  </span>
                ) : null}
              </dt>
              <dd className="text-sm leading-relaxed text-muted-foreground">{item.body}</dd>
            </div>
          ))}
        </dl>

        {content.variants.length ? (
          <>
            <h3 className="mt-12 text-xl font-bold text-foreground">{t.variants}</h3>
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              {content.variants.map((item, index) => (
                <div
                  key={item.title}
                  className={
                    index === 0
                      ? "rounded-xl border-2 border-primary bg-card p-6"
                      : "rounded-xl border border-dashed border-border bg-secondary/40 p-6"
                  }
                >
                  <h4 className="text-base font-semibold text-card-foreground">{item.title}</h4>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {[item.lead, item.rest].filter(Boolean).join(" ")}
                  </p>
                </div>
              ))}
            </div>
          </>
        ) : null}
      </section>
      ) : null}

      {main ? (
      <section id="programok" className="scroll-mt-24 border-t border-border bg-secondary/60">
        <div className="mx-auto max-w-6xl px-4 py-12 md:py-14">
          <SectionTitle>{main.title}</SectionTitle>
          {main.images.length ? (
            <div className="mt-8 grid gap-6 md:grid-cols-2">
              {main.images.map((image) => (
                <ZoomImage key={image.src} image={image} lang={lang} />
              ))}
            </div>
          ) : null}
          <h3 className="mt-10 text-xl font-bold text-foreground">{t.features}</h3>
          <div className="mt-6 space-y-3">
            {main.groups.map((group, index) => (
              <details
                key={group.title}
                open={index === 0}
                className="group/g rounded-xl border border-border bg-background"
              >
                <summary className="grid cursor-pointer list-none grid-cols-[minmax(0,1fr)_auto] items-center gap-4 rounded-xl p-5 focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-hidden">
                  <span className="min-w-0">
                    <span className="block text-base font-semibold text-foreground md:text-lg">
                      {group.title}
                    </span>
                    <span className="mt-0.5 block text-xs text-muted-foreground">
                      {t.count(group.items.length)}
                    </span>
                  </span>
                  <ChevronDown
                    className="h-5 w-5 shrink-0 text-primary transition-transform duration-200 group-open/g:rotate-180 motion-reduce:transition-none"
                    aria-hidden="true"
                  />
                </summary>
                <ul className="grid items-start gap-3 border-t border-border p-5 md:grid-cols-2">
                  {group.items.map((item) => (
                    <FeatureItem key={item.title} item={item} lang={lang} />
                  ))}
                </ul>
              </details>
            ))}
          </div>
        </div>
      </section>
      ) : null}

      {content.featureList.length ? (
        <section id="funkciok" className="scroll-mt-24 border-t border-border bg-secondary/60">
          <div className="mx-auto max-w-6xl px-4 py-12 md:py-14">
            <SectionTitle>{t.features}</SectionTitle>
            <ul className="mt-8 grid items-start gap-3 md:grid-cols-2">
              {content.featureList.map((item, index) => (
                <FeatureItem key={`${index}-${item.title}`} item={item} lang={lang} />
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      {content.programs.map((program) => (
        <section key={program.id} className="border-t border-border">
          <div className="mx-auto max-w-6xl px-4 py-12 md:py-14">
            <SectionTitle>{program.title}</SectionTitle>
            <div className="mt-6 grid items-start gap-10 lg:grid-cols-[1.2fr_1fr]">
              <div>
                <p className="text-base leading-relaxed text-muted-foreground">{program.intro}</p>
                <h3 className="mt-8 text-lg font-bold text-foreground">{t.features}</h3>
                <ul className="mt-4 grid gap-3">
                  {program.items.map((item) => (
                    <FeatureItem key={item.title} item={item} lang={lang} />
                  ))}
                </ul>
              </div>
              <div className="grid gap-6">
                {program.images.map((image) => (
                  <ZoomImage key={image.src} image={image} lang={lang} />
                ))}
              </div>
            </div>
          </div>
        </section>
      ))}

      {content.bonus ? (
        <section className="border-t border-border">
          <div className="mx-auto max-w-6xl px-4 py-12 md:py-14">
            <SectionTitle>{content.bonus.title}</SectionTitle>
            <ul className="mt-6 grid items-start gap-3 md:grid-cols-2">
              {content.bonus.items.map((item) => (
                <FeatureItem key={item.title} item={item} lang={lang} />
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      {content.gallery ? (
        <section
          id="kepek"
          className={
            content.featureList.length
              ? "scroll-mt-24 border-t border-border"
              : "scroll-mt-24 border-t border-border bg-secondary/60"
          }
        >
          <div className="mx-auto max-w-6xl px-4 py-12 md:py-14">
            <SectionTitle>{content.gallery.title}</SectionTitle>
            {content.gallery.note ? (
              <p className="mt-3 text-sm text-muted-foreground italic">{content.gallery.note}</p>
            ) : null}
            <div className="mt-8 grid items-start gap-6 md:grid-cols-2">
              {content.gallery.images.map((image) => (
                <ZoomImage key={image.src} image={image} lang={lang} />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <section id="arak" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-12 md:py-14">
        <SectionTitle>{t.prices}</SectionTitle>
        <ul className="mt-8 divide-y divide-border overflow-hidden rounded-xl border border-border">
          {tiers.map((tier) => (
            <li
              key={tier.id}
              className="grid gap-3 bg-card p-5 md:grid-cols-[minmax(0,1fr)_auto_auto] md:items-center md:gap-8"
            >
              <div className="min-w-0">
                <p className="text-base font-semibold text-card-foreground">{tier.label}</p>
                {tier.note ? (
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{tier.note}</p>
                ) : null}
              </div>
              <p className="text-xl font-bold whitespace-nowrap text-foreground">
                {formatPrice(tier.price)}
              </p>
              {available && !free ? (
                <Link
                  to="/megrendeles"
                  search={{ termek: slug, csomag: tier.id }}
                  className="inline-flex items-center justify-center rounded-md bg-primary px-5 py-2.5 text-sm font-semibold whitespace-nowrap text-primary-foreground transition-colors hover:bg-brand-dark"
                >
                  {t.choose}
                </Link>
              ) : null}
            </li>
          ))}
          {content.upcoming ? (
            <li className="bg-secondary/40 p-5">
              <p className="flex flex-wrap items-center gap-2 text-base font-semibold text-foreground">
                {content.upcoming.title}
                <span className="inline-flex items-center gap-1 rounded-full border border-border bg-background px-2 py-0.5 text-xs font-medium text-muted-foreground">
                  <Clock className="h-3 w-3" aria-hidden="true" />
                  {t.upcoming}
                </span>
              </p>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                {content.upcoming.body}
              </p>
            </li>
          ) : null}
        </ul>
        {content.priceNote ? (
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{content.priceNote}</p>
        ) : null}
        {props.fileName ? (
          <p className="mt-2 text-xs text-muted-foreground">
            {t.file} <span className="font-mono">{props.fileName}</span>
          </p>
        ) : null}
        {available ? (
          <div className="mt-6 flex flex-wrap gap-3">
            <OrderLink lang={lang} slug={slug} free={free} />
            {props.showDemo ? (
              <Link
                to="/demo-igenyles"
                search={{ termek: slug }}
                className="inline-flex items-center justify-center rounded-md border border-border bg-secondary/40 px-6 py-3 text-sm font-semibold text-foreground transition-colors hover:bg-secondary"
              >
                {t.demo}
              </Link>
            ) : null}
            {lang === "hu" ? (
              <Link
                to="/termekeim"
                className="inline-flex items-center px-2 py-3 text-sm text-primary underline hover:no-underline"
              >
                {t.all}
              </Link>
            ) : (
              <Link
                to="/en/products"
                className="inline-flex items-center px-2 py-3 text-sm text-primary underline hover:no-underline"
              >
                {t.all}
              </Link>
            )}
          </div>
        ) : (
          <p className="mt-6 rounded-md border border-border bg-secondary/60 px-4 py-3 text-sm font-semibold text-foreground">
            {t.soon}
          </p>
        )}
        {available && props.orderNote ? (
          <p className="mt-4 max-w-2xl text-xs leading-relaxed text-muted-foreground">
            {props.orderNote}
          </p>
        ) : null}
      </section>

      {content.requirements.length || content.roadmap.length ? (
        <section className="border-t border-border bg-secondary/60">
          <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 md:grid-cols-[1fr_1.4fr] md:py-14">
            {content.requirements.length ? (
              <div>
                <h2 className="text-xl font-bold text-foreground">{t.requirements}</h2>
                <ul className="mt-4 space-y-2 text-sm leading-relaxed text-muted-foreground">
                  {content.requirements.map((entry) => (
                    <li key={entry} className="flex items-start gap-2">
                      <Check className="mt-1 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                      {entry}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
            {content.roadmap.length ? (
              <div>
                <h2 className="text-xl font-bold text-foreground">{t.roadmap}</h2>
                <p className="mt-2 text-sm text-muted-foreground">{t.roadmapLead}</p>
                <ul className="mt-4 space-y-2 text-sm leading-relaxed text-muted-foreground">
                  {content.roadmap.map((entry) => (
                    <li key={entry} className="flex items-start gap-2">
                      <Clock className="mt-1 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                      {entry}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        </section>
      ) : null}
    </div>
  );
}

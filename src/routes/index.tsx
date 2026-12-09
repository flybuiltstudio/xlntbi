import { DashboardPromo } from "@/components/dashboard/DashboardPromo";
import { DesktopVideo } from "@/components/DesktopVideo";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { HeroPlanks } from "@/components/HeroPlanks";
import aboutImgAsset from "@/assets/David_weboldal_kep_2.webp.asset.json";
import animacio2 from "@/assets/animacio-2.mp4.asset.json";
import animacio2Poster from "@/assets/animacio-2-poster.webp.asset.json";
import { IntroVideo } from "@/components/IntroVideo";
const aboutImg = aboutImgAsset.url;
import icHatekonysag from "@/assets/icons/hatekonysag.png.asset.json";
import icInnovacio from "@/assets/icons/innovacio.png.asset.json";
import icKomplexitas from "@/assets/icons/komplexitas.png.asset.json";
import icPontossag from "@/assets/icons/pontossag.png.asset.json";
import icAi from "@/assets/icons/ai.png.asset.json";
import aiDevImg from "@/assets/ai-fejlesztes.jpg";
import aiDevVideo from "@/assets/ai-fejlesztes.mp4.asset.json";


const TITLE = "Könyvelés, adótanácsadás, kontrolling, könyvvizsgálat, BI | EXCELlent Business Intelligence";
const DESCRIPTION =
  "Könyvelés, adótanácsadás, kontrolling és audit egy helyen, Excel-alapú digitális eszközökkel, fintech és BI tanácsadással. Kérj konzultációt!";
const CANONICAL = "https://xlntbi.hu/";
const OG_IMAGE = "https://xlntbi.hu/og/En-modern-konyveloirodaban.jpg";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { property: "og:url", content: CANONICAL },
      { property: "og:locale", content: "hu_HU" },
      { property: "og:image", content: OG_IMAGE },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: TITLE },
      { name: "twitter:description", content: DESCRIPTION },
      { name: "twitter:image", content: OG_IMAGE },
    ],
    links: [
      { rel: "canonical", href: CANONICAL },
      { rel: "alternate", hrefLang: "hu", href: "https://xlntbi.hu/" },
      { rel: "alternate", hrefLang: "en", href: "https://xlntbi.hu/en" },
      { rel: "alternate", hrefLang: "x-default", href: "https://xlntbi.hu/" },
    ],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "ProfessionalService",
              "name": "EXCELlent Business Intelligence",
              "legalName": "Sarinay Dávid",
              "description": "Könyvelés, adótanácsadás, kontrolling, könyvvizsgálat és pénzügyi BI tanácsadás vállalkozásoknak.",
              "url": "https://xlntbi.hu/",
              "telephone": "+36209622176",
              "email": "info@xlntbi.hu",
              "image": "https://xlntbi.hu/og/En-modern-konyveloirodaban.jpg",
              "areaServed": "HU",
              "priceRange": "$$",
              "address": {
                      "@type": "PostalAddress",
                      "streetAddress": "Péterfy Sándor u. 9.",
                      "postalCode": "1076",
                      "addressLocality": "Budapest",
                      "addressCountry": "HU"
              }
      }),
      },
    ],
  }),
  component: Index,
});

const pillars = [
  {
    title: "Hatékonyság",
    icon: icHatekonysag.url,
    text: "Modern digitalizációs és automatizációs megoldások könyvelési és kontrolling szakértelemmel, akár komplex makrókkal is.",
  },
  {
    title: "Innováció",
    icon: icInnovacio.url,
    text: "Olyan vállalkozásoknak, könyvelőknek és cégeknek segítek, akik gyorsabb, átláthatóbb és megbízhatóbb működést akarnak modern digitalizációs és automatizációs megoldásokkal, Excel, Power BI, AI és más korszerű technológiák használatával.",
  },
  {
    title: "Komplexitás",
    icon: icKomplexitas.url,
    text: "Könyvelés, adótanácsadás, könyvvizsgálat, BI, kontrolling, kalkulátorok és saját fejlesztésű digitális megoldások egy helyen.",
  },
  {
    title: "Pontosság",
    icon: icPontossag.url,
    text: "Ha fontos neked a szakmai pontosság, a digitális működés és a valóban használható megoldás, jó helyen jársz.",
  },
];

const aiPoints = [
  {
    title: "Gyorsabb fejlesztés",
    text: "A saját eszközeim és letöltőim fejlesztésénél AI-alapú fejlesztői eszközöket is használok, így rövidebb idő alatt készülnek el az új verziók.",
  },
  {
    title: "Folyamatos frissítés",
    text: "A jogszabályi és NAV-oldali változásokat így hamarabb tudom átvezetni a termékeken, és a meglévő felhasználók is megkapják a frissebb verziót.",
  },
  {
    title: "Szakmai kontroll marad",
    text: "Az AI eszköz, nem döntéshozó: minden számítást és riportot könyvelői és kontrolling szemmel ellenőrzök, mielőtt kiadásra kerül.",
  },
];


function Index() {
  return (
    <div>
      <section className="relative isolate overflow-hidden bg-brand-dark">
        <HeroPlanks />
        <div className="absolute inset-0 bg-gradient-to-r from-brand-dark/90 via-brand-dark/75 to-brand-dark/40" />
        <div className="relative mx-auto max-w-6xl px-4 py-6 md:py-8">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary-foreground/80">
            EXCELLENT BUSINESS INTELLIGENCE
          </p>
          <h1 className="mt-4 text-[clamp(1.5rem,3.6vw,2.6rem)] font-bold leading-tight text-primary-foreground">
            <span>Könyvelés, adótanácsadás, kontrolling<br />Auditok &amp; Fintech és BI tanácsadás</span>
          </h1>
          <p className="mt-3 font-serif text-xl italic text-primary-foreground/85 md:text-2xl">
            Perfect Solutions. Automated FUTURE.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Link
              to="/szolgaltatasaim"
              className="inline-flex items-center rounded-md bg-primary-foreground px-6 py-3 text-sm font-semibold text-brand-dark transition-opacity hover:opacity-90"
            >
              Szolgáltatásaim
            </Link>
            <Link
              to="/termekeim"
              className="inline-flex items-center rounded-md bg-primary-foreground px-6 py-3 text-sm font-semibold text-brand-dark transition-opacity hover:opacity-90"
            >
              Termékeim
            </Link>
            <Link
              to="/kapcsolat"
              className="inline-flex items-center rounded-md border border-primary-foreground/60 px-6 py-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-foreground/10"
            >
              Kapcsolat
            </Link>
          </div>
        </div>
      </section>
      <DashboardPromo lang="hu" />

      <section className="mx-auto max-w-6xl px-4 pt-7 pb-8 md:pt-8 md:pb-10">
        <div className="grid items-start gap-10 md:grid-cols-2 md:items-stretch">
          <div className="flex flex-col">
            <h2 className="text-2xl font-bold leading-snug text-foreground md:text-3xl">
              Rend a folyamataidban,
              <br className="hidden sm:block" /> növekedés a vállalkozásodban
            </h2>
          <div className="mt-7 flex min-h-0 flex-1 items-end justify-start gap-4">
            <IntroVideo
              src={animacio2.url}
              poster={animacio2Poster.url}
              label="Sarinay Dávid – Animáció"
              className="h-auto w-full max-w-md min-w-0 rounded-lg md:h-full md:w-auto md:max-w-full md:object-contain md:object-left"
            />
            <Link
              to="/rolam"
              className="inline-flex shrink-0 items-center gap-2 rounded-md bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-brand-dark"
            >
              Rólam
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
          </div>
          <div className="space-y-4">
            <img
              src={aboutImg}
              alt="Sarinay Dávid"
              loading="lazy"
              className="w-full rounded-xl border border-border object-cover shadow-sm"
            />
          </div>
        </div>

        <div className="mt-14 grid gap-6 sm:grid-cols-2">
          {pillars.map((p) => (
            <div key={p.title} className="rounded-xl border border-border bg-card p-6">
              <img
                src={p.icon}
                alt=""
                aria-hidden="true"
                loading="lazy"
                width={512}
                height={512}
                className="h-12 w-12"
              />
              <h3 className="mt-4 text-lg font-semibold text-card-foreground">{p.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{p.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="border-t border-border bg-brand-dark">
        <div className="mx-auto max-w-6xl px-4 pt-4 pb-16 md:pt-5 md:pb-20">
          <div className="grid items-start gap-10 lg:grid-cols-[1fr_1fr]">
            <div>
              <img
                src={icAi.url}
                alt=""
                aria-hidden="true"
                loading="lazy"
                width={512}
                height={512}
                className="-mt-2.5 h-14 w-14 brightness-0 invert"
              />
              <h2 className="mt-4 text-2xl font-bold text-primary-foreground md:text-3xl">
                AI-jal gyorsított fejlesztés, könyvelői kontrollal
              </h2>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-primary-foreground/85">
                A szoftvereim és folyamataim fejlesztéséhez AI-eszközöket is használok. Ez azt
                jelenti, hogy gyorsabban jelennek meg az új verziók, és a változásokat hamarabb
                tudom átvezetni – a szakmai ellenőrzés viszont mindig emberi kézben marad.
              </p>
              <Link
                to="/termekeim"
                className="mt-8 inline-flex items-center gap-2 rounded-md bg-primary-foreground px-6 py-3 text-sm font-semibold text-brand-dark transition-opacity hover:opacity-90"
              >
                Termékek megtekintése
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
            <div className="overflow-hidden rounded-xl border border-primary-foreground/15">
              <DesktopVideo
                src={aiDevVideo.url}
                poster={aiDevImg}
                aria-label="Könyvelő AI-támogatással ellenőrzi a pénzügyi kimutatásokat"
                autoPlay
                muted
                loop
                playsInline
                preload="metadata"
                width={1536}
                height={1024}
                className="block w-full object-cover"
              />
            </div>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {aiPoints.map((point) => (
              <div
                key={point.title}
                className="rounded-xl border border-primary-foreground/15 bg-primary-foreground/5 p-6"
              >
                <h3 className="text-base font-semibold text-primary-foreground">{point.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-primary-foreground/80">
                  {point.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>


    </div>
  );
}

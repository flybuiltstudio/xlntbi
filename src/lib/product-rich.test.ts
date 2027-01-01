import { describe, expect, it } from "vitest";
import {
  buildRichContent,
  buildSimpleRichContent,
  splitLongTitle,
  splitTitle,
  toSimpleItem,
} from "./product-rich";
import { productScreenshots } from "./product-rich-images";
import { richConfigFor } from "./product-rich-configs";
import fixture from "./product-rich.fixture.json";

const config = richConfigFor("konyvvizsgalat-programcsomag");

describe("rich product layout", () => {
  it("splits titles at the first separator and keeps short subtitles", () => {
    expect(splitTitle("Mintavétel – A program kiválasztja a mintát.")).toEqual({
      title: "Mintavétel",
      body: "A program kiválasztja a mintát.",
    });
    expect(splitLongTitle("XLNT ES3 olvasó – ügyfelenként – Hosszabb leírás következik itt.").title).toBe(
      "XLNT ES3 olvasó – ügyfelenként",
    );
  });

  it("places every published feature in exactly one chapter", () => {
    expect(config).not.toBeNull();
    if (!config) return;
    const content = buildRichContent(config, "hu", fixture.hu, fixture.hu, fixture.intro);
    expect(content).not.toBeNull();
    if (!content) return;

    const grouped = (content.main?.groups ?? []).reduce((sum, group) => sum + group.items.length, 0);
    const programItems = content.programs.reduce((sum, program) => sum + 1 + program.items.length, 0);
    const total =
      content.benefits.length +
      content.highlights.length +
      content.packages.length +
      grouped +
      programItems +
      (content.bonus?.items.length ?? 0) +
      (content.requirements.length ? 1 : 0) +
      content.roadmap.length +
      (content.upcoming ? 1 : 0);
    expect(total).toBe(fixture.hu.length);

    expect(content.benefits).toHaveLength(7);
    expect(content.packages).toHaveLength(4);
    expect(grouped).toBe(66);
    expect(content.main?.groups.map((group) => group.title)).not.toContain("További funkciók");
    expect(content.programs.map((program) => program.items.length)).toEqual([5, 4]);
    expect(content.bonus?.items).toHaveLength(2);
    expect(content.requirements).toHaveLength(4);
    expect(content.roadmap).toHaveLength(8);
    expect(content.highlights.map((highlight) => highlight.title)).toEqual([
      "Az érdemi könyvvizsgálói munka 63%-át a program végzi el",
      "137 jóváhagyás egy lépésben – rengeteg időt spórol meg",
    ]);
    expect(content.highlights[0]?.checks).toHaveLength(6);
    expect(content.highlights[0]?.note).toContain("427 feladata");
    expect(content.highlights[1]?.checks).toHaveLength(0);
    expect(content.main?.title).toBe(
      "XLNT Könyvvizsgálat – DigitAudit / Metrum kiegészítő v0.73.0",
    );
    expect(content.variants).toHaveLength(2);
  });

  it("keeps the updated brochure complete in English", () => {
    if (!config) throw new Error("Missing audit config");
    const content = buildRichContent(config, "en", fixture.hu, fixture.en, fixture.intro);
    expect(content?.highlights[0]?.title).toBe("The program does 63% of the substantive audit work");
    expect(content?.highlights[0]?.checks).toHaveLength(6);
    expect(content?.highlights[0]?.note).toContain("135 full, 276 partial");
    expect(content?.main?.groups.map((group) => group.title)).not.toContain("More features");
    expect(content?.main?.groups.flatMap((group) => group.items)).toHaveLength(66);
  });

  it("falls back to the plain layout when the lists do not match", () => {
    if (!config) return;
    expect(buildRichContent(config, "en", fixture.hu, fixture.hu.slice(1), [])).toBeNull();
    expect(buildRichContent(config, "hu", ["Egy – pont"], ["Egy – pont"], [])).toBeNull();
  });

  it("collects features with unknown titles instead of dropping them", () => {
    if (!config) return;
    const hu = [...fixture.hu];
    hu.splice(20, 0, "Vadonatúj funkció – Leírás.");
    const content = buildRichContent(config, "hu", hu, hu, fixture.intro);
    const last = content?.main?.groups.at(-1);
    expect(last?.title).toBe("További funkciók");
    expect(last?.items.map((item) => item.title)).toEqual(["Vadonatúj funkció"]);
  });

  it("gives simple cards a title only for a short head", () => {
    expect(toSimpleItem("Ügyfél Törzs importálás – a Kulcs-Softból exportált ügyfelek beilleszthetők.")).toEqual({
      title: "Ügyfél Törzs importálás",
      lead: "a Kulcs-Softból exportált ügyfelek beilleszthetők.",
      rest: "",
    });
    expect(toSimpleItem("Kimenet: rendezett Excel-fájl.").title).toBe("Kimenet");
    expect(toSimpleItem("Külön munkalap a fejlécadatoknak és külön munkalap a tételsoroknak.")).toEqual({
      title: "",
      lead: "Külön munkalap a fejlécadatoknak és külön munkalap a tételsoroknak.",
      rest: "",
    });
  });

  it("builds the simple layout with every feature and only supplied screenshots", () => {
    const photo = { src: "/photo.jpg", alt: "Termék – illusztráció" };
    const base = { tagline: null, intro: ["Első.", "Második."], features: ["A – b", "C"], why: "Mert jó." };
    const plain = buildSimpleRichContent({ ...base, lang: "hu", images: [], photo });
    expect(plain.featureList).toHaveLength(2);
    expect(plain.heroImage).toBeNull();
    expect(plain.photo).toEqual(photo);
    expect(plain.gallery).toBeNull();
    expect(plain.highlights.map((highlight) => highlight.body)).toEqual(["Mert jó."]);

    const shots = productScreenshots("havi-riport");
    expect(shots).toHaveLength(18);
    const hu = buildSimpleRichContent({ ...base, lang: "hu", images: shots, photo });
    const en = buildSimpleRichContent({ ...base, lang: "en", images: shots, photo });
    expect(hu.photo).toBeNull();
    expect(hu.gallery?.images).toHaveLength(17);
    expect(en.heroImage?.src).not.toBe(hu.heroImage?.src);
    expect(productScreenshots("univerzalis-bank-konverter")).toHaveLength(0);
  });
});

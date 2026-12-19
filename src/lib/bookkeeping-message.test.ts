import { describe, expect, it } from "vitest";
import { addBookkeepingQuestions, BOOKKEEPING_QUESTIONS, hasBookkeepingTopic } from "./bookkeeping-message";

describe("bookkeeping message prompts", () => {
  for (const topic of ["Könyvelés", "EV Könyvelés", "Bookkeeping", "Sole trader bookkeeping"]) {
    it(`activates for ${topic}`, () => expect(hasBookkeepingTopic([topic])).toBe(true));
  }
  it("does not activate for unrelated topics", () => expect(hasBookkeepingTopic(["Kontrolling", "Other"])).toBe(false));
  for (const lang of ["hu", "en"] as const) {
    it(`preserves a written draft and adds the supplied prompts once in ${lang}`, () => {
      const draft = "Saját üzenetem: sürgős könyvelőváltás.";
      const result = addBookkeepingQuestions(draft, lang);
      expect(result.startsWith(draft)).toBe(true);
      expect(result).toContain(BOOKKEEPING_QUESTIONS[lang]);
      expect(addBookkeepingQuestions(result + "\nVálaszom: nincs lemaradás.", lang)).toBe(result + "\nVálaszom: nincs lemaradás.");
    });
  }
});

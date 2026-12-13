import { describe, expect, it } from "vitest";
import { isResumeRange } from "./download.server";

describe("isResumeRange", () => {
  it("counts a fresh download as a new download", () => {
    expect(isResumeRange(null)).toBe(false);
    expect(isResumeRange("bytes=0-")).toBe(false);
    expect(isResumeRange("bytes=-500")).toBe(false);
  });
  it("treats a continuation past byte 0 as a resume", () => {
    expect(isResumeRange("bytes=1048576-")).toBe(true);
    expect(isResumeRange("bytes=500-999")).toBe(true);
  });
});

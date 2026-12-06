import { describe, it, expect } from "vitest";
import { translate, missingKeys, toLocale } from "../src/index";
describe("i18n", () => {
  it("interpolates and falls back", () => {
    expect(translate("en", "home.latestIn", { city: "Chennai" })).toBe("Latest in Chennai");
    expect(translate("ta", "home.latestIn", { city: "சென்னை" })).toContain("சென்னை");
    expect(toLocale("fr")).toBe("en");
  });
  it("Tamil and Hindi cover every English key", () => {
    expect(missingKeys("ta")).toEqual([]);
    expect(missingKeys("hi")).toEqual([]);
  });
});

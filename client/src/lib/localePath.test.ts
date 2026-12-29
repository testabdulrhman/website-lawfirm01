import { describe, expect, it } from "vitest";
import { languageSwitchPath, localePath } from "./localePath";

describe("Arabic-only booking routes", () => {
  it("keeps English booking links on the working Arabic form", () => {
    expect(localePath("/appointments", "en")).toBe("/appointments");
    expect(localePath("/appointments/success", "en")).toBe("/appointments/success");
  });

  it("switches an Arabic booking page to the English contact page, not a 404", () => {
    expect(languageSwitchPath("/appointments", "en")).toBe("/en/contact");
    expect(languageSwitchPath("/appointments/success", "en")).toBe("/en/contact");
  });

  it("preserves language switching for translated routes", () => {
    expect(languageSwitchPath("/contact", "en")).toBe("/en/contact");
    expect(languageSwitchPath("/en/contact", "ar")).toBe("/contact");
    expect(languageSwitchPath("/", "en")).toBe("/en");
    expect(languageSwitchPath("/en", "ar")).toBe("/");
    expect(languageSwitchPath("/premium-residency", "ur")).toBe("/ur/premium-residency");
  });
});

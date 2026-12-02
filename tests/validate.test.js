import { describe, it, expect } from "vitest";
import { validateUrl, validateAlias, isValidCode } from "../lib/validate.js";

describe("validateUrl", () => {
  it("accepts a normal https URL", () => {
    expect(validateUrl("https://example.com/a?b=1")).toEqual({ ok: true, url: "https://example.com/a?b=1" });
  });

  it("adds https:// when the scheme is missing", () => {
    expect(validateUrl("example.com/path")).toEqual({ ok: true, url: "https://example.com/path" });
  });

  it("rejects empty input", () => {
    expect(validateUrl("  ").ok).toBe(false);
  });

  it("rejects non-http schemes", () => {
    expect(validateUrl("javascript:alert(1)").ok).toBe(false);
    expect(validateUrl("ftp://example.com").ok).toBe(false);
  });

  it("rejects hosts without a dot", () => {
    expect(validateUrl("https://nodot").ok).toBe(false);
  });

  it("rejects links that point back to the shortener", () => {
    expect(validateUrl("https://snip.test/abc", "snip.test").ok).toBe(false);
  });

  it("rejects very long URLs", () => {
    expect(validateUrl("https://example.com/" + "a".repeat(3000)).ok).toBe(false);
  });
});

describe("validateAlias", () => {
  it("treats empty alias as no alias", () => {
    expect(validateAlias("")).toEqual({ ok: true, alias: null });
    expect(validateAlias(undefined)).toEqual({ ok: true, alias: null });
  });

  it("accepts letters, numbers and inner dashes", () => {
    expect(validateAlias("my-portfolio-2026")).toEqual({ ok: true, alias: "my-portfolio-2026" });
  });

  it("rejects bad characters, edge dashes and wrong lengths", () => {
    expect(validateAlias("has space").ok).toBe(false);
    expect(validateAlias("-start").ok).toBe(false);
    expect(validateAlias("end-").ok).toBe(false);
    expect(validateAlias("ab").ok).toBe(false);
    expect(validateAlias("a".repeat(40)).ok).toBe(false);
  });

  it("rejects reserved words", () => {
    expect(validateAlias("api").ok).toBe(false);
    expect(validateAlias("Assets").ok).toBe(false);
  });
});

describe("isValidCode", () => {
  it("validates codes", () => {
    expect(isValidCode("aB3xYz")).toBe(true);
    expect(isValidCode("../etc")).toBe(false);
    expect(isValidCode(undefined)).toBe(false);
  });
});

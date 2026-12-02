export const CODE_LENGTH = 6;
export const MAX_URL_LENGTH = 2048;
export const ALIAS_MIN = 3;
export const ALIAS_MAX = 32;

// Paths that the app itself uses and must never become short codes.
export const RESERVED = new Set(["api", "assets", "fonts", "404", "index", "favicon", "robots", "sitemap"]);

const ALIAS_RE = /^[a-zA-Z0-9][a-zA-Z0-9-]*[a-zA-Z0-9]$/;
const CODE_RE = /^[a-zA-Z0-9-]{1,32}$/;

/**
 * Normalises and validates a destination URL.
 * @returns {{ ok: true, url: string } | { ok: false, error: string }}
 */
export function validateUrl(input, ownHost) {
  if (typeof input !== "string" || !input.trim()) {
    return { ok: false, error: "Enter a URL to shorten." };
  }
  let value = input.trim();
  if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(value)) value = `https://${value}`;
  if (value.length > MAX_URL_LENGTH) {
    return { ok: false, error: `URLs can be at most ${MAX_URL_LENGTH} characters.` };
  }

  let url;
  try {
    url = new URL(value);
  } catch {
    return { ok: false, error: "That doesn't look like a valid URL." };
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") {
    return { ok: false, error: "Only http and https links can be shortened." };
  }
  if (!url.hostname.includes(".") && url.hostname !== "localhost") {
    return { ok: false, error: "That doesn't look like a valid URL." };
  }
  if (ownHost && url.host.toLowerCase() === String(ownHost).toLowerCase()) {
    return { ok: false, error: "That's already a short link." };
  }
  return { ok: true, url: url.toString() };
}

/**
 * Validates an optional custom alias.
 * @returns {{ ok: true, alias: string | null } | { ok: false, error: string }}
 */
export function validateAlias(input) {
  if (input === undefined || input === null || String(input).trim() === "") {
    return { ok: true, alias: null };
  }
  const alias = String(input).trim();
  if (alias.length < ALIAS_MIN || alias.length > ALIAS_MAX) {
    return { ok: false, error: `Alias must be ${ALIAS_MIN}–${ALIAS_MAX} characters.` };
  }
  if (!ALIAS_RE.test(alias)) {
    return { ok: false, error: "Alias can use letters, numbers and dashes, and can't start or end with a dash." };
  }
  if (RESERVED.has(alias.toLowerCase())) {
    return { ok: false, error: "That alias is reserved. Try another one." };
  }
  return { ok: true, alias };
}

export function isValidCode(code) {
  return typeof code === "string" && CODE_RE.test(code);
}

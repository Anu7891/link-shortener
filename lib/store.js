// Storage layer.
// - With Upstash env vars (Vercel): Upstash Redis.
// - Without them (local dev): a links.json file in the project root.

import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import { Redis } from "@upstash/redis";
import { CODE_LENGTH, RESERVED, isValidCode } from "./validate.js";

const REDIS_URL = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const REDIS_TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const redis = REDIS_URL && REDIS_TOKEN ? new Redis({ url: REDIS_URL, token: REDIS_TOKEN }) : null;

const key = (code) => `link:${code}`;

// ---------- file storage (local dev only) ----------
const DB_FILE = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "links.json");
const readFile = () => {
  try {
    return JSON.parse(fs.readFileSync(DB_FILE, "utf8"));
  } catch {
    return {};
  }
};
const writeFile = (links) => fs.writeFileSync(DB_FILE, JSON.stringify(links, null, 2));

// ---------- helpers ----------
const ALPHABET = "abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no 0/O, 1/l/I

function randomCode() {
  const bytes = crypto.randomBytes(CODE_LENGTH);
  return Array.from(bytes, (b) => ALPHABET[b % ALPHABET.length]).join("");
}

function normalise(code, raw) {
  if (!raw || !raw.url) return null;
  return {
    code,
    url: raw.url,
    clicks: Number(raw.clicks || 0),
    createdAt: raw.createdAt,
    lastClickedAt: raw.lastClickedAt || null,
  };
}

export class AliasTakenError extends Error {}

/** Atomically reserves `code`. Returns false if it already exists. */
async function insert(code, record) {
  if (redis) {
    // HSETNX on the url field is atomic: only the first writer wins.
    const created = await redis.hsetnx(key(code), "url", record.url);
    if (!created) return false;
    await redis.hset(key(code), { clicks: 0, createdAt: record.createdAt });
    return true;
  }
  const links = readFile();
  if (links[code]) return false;
  links[code] = record;
  writeFile(links);
  return true;
}

// ---------- public API ----------
export async function createLink(url, alias) {
  const record = { url, clicks: 0, createdAt: new Date().toISOString() };

  if (alias) {
    if (!(await insert(alias, record))) throw new AliasTakenError("That alias is already taken.");
    return { code: alias, ...record, lastClickedAt: null };
  }

  for (let attempt = 0; attempt < 6; attempt++) {
    const code = randomCode();
    if (RESERVED.has(code.toLowerCase())) continue;
    if (await insert(code, record)) return { code, ...record, lastClickedAt: null };
  }
  throw new Error("Could not generate a unique code");
}

export async function getLink(code) {
  if (!isValidCode(code)) return null;
  if (redis) return normalise(code, await redis.hgetall(key(code)));
  return normalise(code, readFile()[code]);
}

export async function getLinks(codes) {
  const valid = [...new Set(codes)].filter(isValidCode).slice(0, 50);
  if (!valid.length) return [];
  if (redis) {
    const pipe = redis.pipeline();
    valid.forEach((c) => pipe.hgetall(key(c)));
    const rows = await pipe.exec();
    return valid.map((c, i) => normalise(c, rows[i])).filter(Boolean);
  }
  const links = readFile();
  return valid.map((c) => normalise(c, links[c])).filter(Boolean);
}

export async function recordClick(code) {
  const now = new Date().toISOString();
  if (redis) {
    await redis.pipeline().hincrby(key(code), "clicks", 1).hset(key(code), { lastClickedAt: now }).exec();
    return;
  }
  const links = readFile();
  if (links[code]) {
    links[code].clicks += 1;
    links[code].lastClickedAt = now;
    writeFile(links);
  }
}

// Storage layer.
// - On Vercel (or anywhere with Upstash env vars): uses Upstash Redis.
// - Locally without env vars: uses a links.json file.

const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const REDIS_URL = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const REDIS_TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;

let redis = null;
if (REDIS_URL && REDIS_TOKEN) {
  const { Redis } = require("@upstash/redis");
  redis = new Redis({ url: REDIS_URL, token: REDIS_TOKEN });
}

// ---------- File storage (local dev) ----------
const DB_FILE = path.join(__dirname, "..", "links.json");

function readFile() {
  try {
    return JSON.parse(fs.readFileSync(DB_FILE, "utf8"));
  } catch {
    return {};
  }
}

function writeFile(links) {
  fs.writeFileSync(DB_FILE, JSON.stringify(links, null, 2));
}

// ---------- Helpers ----------
const CHARS = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
const CODE_LENGTH = 6;

function randomCode() {
  const bytes = crypto.randomBytes(CODE_LENGTH);
  return Array.from(bytes, (b) => CHARS[b % CHARS.length]).join("");
}

function isValidUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

function isValidCode(code) {
  return typeof code === "string" && /^[a-zA-Z0-9]{1,32}$/.test(code);
}

// ---------- Public API ----------
async function getLink(code) {
  if (!isValidCode(code)) return null;
  if (redis) {
    const link = await redis.hgetall(`link:${code}`);
    if (!link || !link.url) return null;
    return { url: link.url, clicks: Number(link.clicks || 0), createdAt: link.createdAt };
  }
  return readFile()[code] || null;
}

async function createLink(url) {
  for (let i = 0; i < 5; i++) {
    const code = randomCode();
    const record = { url, clicks: 0, createdAt: new Date().toISOString() };

    if (redis) {
      // hsetnx-style check: only create if the code is unused
      const exists = await redis.exists(`link:${code}`);
      if (exists) continue;
      await redis.hset(`link:${code}`, record);
      return { code, ...record };
    }

    const links = readFile();
    if (links[code]) continue;
    links[code] = record;
    writeFile(links);
    return { code, ...record };
  }
  throw new Error("Could not generate a unique code, please try again");
}

async function addClick(code) {
  if (redis) {
    await redis.hincrby(`link:${code}`, "clicks", 1);
    return;
  }
  const links = readFile();
  if (links[code]) {
    links[code].clicks += 1;
    writeFile(links);
  }
}

module.exports = { getLink, createLink, addClick, isValidUrl, isValidCode };

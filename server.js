const express = require("express");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const app = express();
const PORT = process.env.PORT || 3000;
const DB_FILE = path.join(__dirname, "links.json");

// ---------- Simple JSON file storage ----------
function loadLinks() {
  try {
    return JSON.parse(fs.readFileSync(DB_FILE, "utf8"));
  } catch {
    return {};
  }
}

function saveLinks(links) {
  fs.writeFileSync(DB_FILE, JSON.stringify(links, null, 2));
}

let links = loadLinks();

// ---------- Helpers ----------
const CHARS = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

function generateCode(length = 6) {
  let code;
  do {
    const bytes = crypto.randomBytes(length);
    code = Array.from(bytes, (b) => CHARS[b % CHARS.length]).join("");
  } while (links[code]);
  return code;
}

function isValidUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

// ---------- Middleware ----------
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// ---------- API ----------

// Create a short link
app.post("/api/shorten", (req, res) => {
  const { url } = req.body || {};

  if (!url || !isValidUrl(url)) {
    return res.status(400).json({ error: "Please enter a valid URL (http:// or https://)" });
  }

  const code = generateCode();
  links[code] = {
    url,
    clicks: 0,
    createdAt: new Date().toISOString(),
  };
  saveLinks(links);

  const baseUrl = `${req.protocol}://${req.get("host")}`;
  res.status(201).json({ code, shortUrl: `${baseUrl}/${code}`, url });
});

// Stats for a short link
app.get("/api/stats/:code", (req, res) => {
  const link = links[req.params.code];
  if (!link) return res.status(404).json({ error: "Link not found" });
  res.json({ code: req.params.code, ...link });
});

// ---------- Redirect ----------
app.get("/:code", (req, res) => {
  const link = links[req.params.code];
  if (!link) {
    return res.status(404).sendFile(path.join(__dirname, "public", "404.html"));
  }
  link.clicks += 1;
  saveLinks(links);
  res.redirect(302, link.url);
});

app.listen(PORT, () => {
  console.log(`Link shortener running at http://localhost:${PORT}`);
});

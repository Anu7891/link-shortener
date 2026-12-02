import { getLink, getLinks } from "../lib/store.js";
import { sendJson } from "../lib/http.js";

// GET /api/stats/:code      -> one link
// GET /api/stats?codes=a,b  -> many links (max 50)
export default async function handler(req, res) {
  const query = req.query || Object.fromEntries(new URL(req.url, "http://x").searchParams);

  try {
    if (query.codes) {
      const links = await getLinks(String(query.codes).split(","));
      return sendJson(res, 200, { links });
    }
    const link = await getLink(query.code);
    if (!link) return sendJson(res, 404, { error: "Link not found." });
    return sendJson(res, 200, link);
  } catch (err) {
    console.error("stats failed", err);
    return sendJson(res, 500, { error: "Couldn't load stats." });
  }
}

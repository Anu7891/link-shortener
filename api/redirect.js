import { getLink, recordClick } from "../lib/store.js";

// GET /:code  -> 302 to the destination (rewritten here by vercel.json)
export default async function handler(req, res) {
  const query = req.query || Object.fromEntries(new URL(req.url, "http://x").searchParams);

  try {
    const link = await getLink(query.code);
    if (!link) {
      res.statusCode = 302;
      res.setHeader("Location", "/404.html");
      return res.end();
    }
    await recordClick(link.code);
    res.statusCode = 302;
    res.setHeader("Location", link.url);
    res.setHeader("Cache-Control", "no-store");
    return res.end();
  } catch (err) {
    console.error("redirect failed", err);
    res.statusCode = 500;
    return res.end("Something went wrong.");
  }
}

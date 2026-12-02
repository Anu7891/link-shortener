import { createLink, AliasTakenError } from "../lib/store.js";
import { validateUrl, validateAlias } from "../lib/validate.js";
import { sendJson, readJsonBody, requestHost, requestOrigin } from "../lib/http.js";

// POST /api/shorten  { url: string, alias?: string }
export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return sendJson(res, 405, { error: "Method not allowed." });
  }

  const body = await readJsonBody(req);

  const url = validateUrl(body.url, requestHost(req));
  if (!url.ok) return sendJson(res, 400, { error: url.error, field: "url" });

  const alias = validateAlias(body.alias);
  if (!alias.ok) return sendJson(res, 400, { error: alias.error, field: "alias" });

  try {
    const link = await createLink(url.url, alias.alias);
    return sendJson(res, 201, { ...link, shortUrl: `${requestOrigin(req)}/${link.code}` });
  } catch (err) {
    if (err instanceof AliasTakenError) {
      return sendJson(res, 409, { error: err.message, field: "alias" });
    }
    console.error("shorten failed", err);
    return sendJson(res, 500, { error: "Something went wrong on our side. Try again." });
  }
}

// Small helpers shared by the serverless functions.

export function sendJson(res, status, body) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(body));
}

// Proxies may send comma-separated lists ("https, http"); the first entry is the client-facing one.
const first = (value) => (value ? String(value).split(",")[0].trim() : "");

export function requestHost(req) {
  return first(req.headers["x-forwarded-host"]) || req.headers.host || "";
}

export function requestOrigin(req) {
  const proto = first(req.headers["x-forwarded-proto"]) || req.protocol || "https";
  return `${proto}://${requestHost(req)}`;
}

export async function readJsonBody(req) {
  if (req.body !== undefined) {
    if (typeof req.body === "string") {
      try {
        return JSON.parse(req.body);
      } catch {
        return {};
      }
    }
    return req.body || {};
  }
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  try {
    return JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}");
  } catch {
    return {};
  }
}

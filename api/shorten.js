const { createLink, isValidUrl } = require("../lib/store");

module.exports = async (req, res) => {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  let body = req.body;
  if (typeof body === "string") {
    try { body = JSON.parse(body); } catch { body = {}; }
  }
  const url = body && body.url;

  if (!url || !isValidUrl(url)) {
    return res.status(400).json({ error: "Please enter a valid URL (http:// or https://)" });
  }

  try {
    const link = await createLink(url);
    const proto = req.headers["x-forwarded-proto"] || req.protocol || "https";
    const host = req.headers["x-forwarded-host"] || req.headers.host;
    return res.status(201).json({
      code: link.code,
      shortUrl: `${proto}://${host}/${link.code}`,
      url: link.url,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error, please try again" });
  }
};

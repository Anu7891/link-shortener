const { getLink } = require("../lib/store");

module.exports = async (req, res) => {
  const code = req.query.code;
  try {
    const link = await getLink(code);
    if (!link) return res.status(404).json({ error: "Link not found" });
    return res.status(200).json({ code, ...link });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
};

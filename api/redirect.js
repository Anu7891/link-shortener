const { getLink, addClick } = require("../lib/store");

module.exports = async (req, res) => {
  const code = req.query.code;
  try {
    const link = await getLink(code);
    if (!link) {
      res.statusCode = 302;
      res.setHeader("Location", "/404.html");
      return res.end();
    }
    await addClick(code);
    res.statusCode = 302;
    res.setHeader("Location", link.url);
    res.setHeader("Cache-Control", "no-store");
    return res.end();
  } catch (err) {
    console.error(err);
    res.statusCode = 500;
    return res.end("Server error");
  }
};

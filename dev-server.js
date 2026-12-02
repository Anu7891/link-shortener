// Local development server.
// On Vercel, the files in /api are used instead (see vercel.json).

const express = require("express");
const path = require("path");
const shorten = require("./api/shorten");
const stats = require("./api/stats");
const redirect = require("./api/redirect");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

app.post("/api/shorten", shorten);

app.get("/api/stats/:code", (req, res) => {
  req.query.code = req.params.code;
  return stats(req, res);
});

app.get("/:code", (req, res) => {
  req.query.code = req.params.code;
  return redirect(req, res);
});

app.listen(PORT, () => {
  console.log(`Link shortener running at http://localhost:${PORT}`);
});

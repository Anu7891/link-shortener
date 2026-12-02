// Local API server for development.
// Run `npm run dev` — Vite serves the UI and proxies /api and short codes here.
// On Vercel the files in /api run as serverless functions instead.

import express from "express";
import shorten from "./api/shorten.js";
import stats from "./api/stats.js";
import redirect from "./api/redirect.js";

const app = express();
const PORT = process.env.API_PORT || 3001;

app.use(express.json());

app.post("/api/shorten", shorten);
app.get("/api/stats", stats);
app.get("/api/stats/:code", (req, res) => {
  req.query.code = req.params.code;
  return stats(req, res);
});
app.get("/:code", (req, res) => {
  req.query.code = req.params.code;
  return redirect(req, res);
});

app.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`));

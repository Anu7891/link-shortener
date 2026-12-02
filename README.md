# Snip — Link Shortener

A simple link shortener with a clean UI. Runs locally with Node.js and deploys for free on Vercel.

## Live demo

**[link-shortener-umber-phi.vercel.app](https://link-shortener-umber-phi.vercel.app)**

Tap one of the **Try a demo** buttons on the page to shorten a sample link instantly.

![Snip screenshot](docs/screenshot.png)

## Features

- Paste a long URL and get a short link
- Short link redirects to the original URL
- Click count for each link (`/api/stats/:code`)
- One-click copy button with toast
- "Try a demo" buttons with sample long URLs
- Recent links list (saved in your browser) with live click counts
- Responsive dark UI and custom 404 page

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000. Locally, links are saved in `links.json`.

## Deploy on Vercel (free)

1. Import this repo on [vercel.com/new](https://vercel.com/new) and click **Deploy**.
2. In the Vercel project, open **Storage → Create Database → Upstash (Redis)**, pick the free plan and connect it to the project.
3. Redeploy. Vercel adds `KV_REST_API_URL` and `KV_REST_API_TOKEN` automatically, and links are stored in Redis.

## Project structure

```
api/shorten.js    POST /api/shorten   { "url": "https://..." }
api/stats.js      GET  /api/stats/:code
api/redirect.js   GET  /:code  -> redirects to the original URL
lib/store.js      Storage (Upstash Redis on Vercel, JSON file locally)
public/           UI (index.html, 404.html)
dev-server.js     Local Express server
vercel.json       Routes for Vercel
```

# snip — link shortener

Shorten links, pick your own ending, get a QR code and see how many clicks each link gets.

**Live:** [link-shortener-umber-phi.vercel.app](https://link-shortener-umber-phi.vercel.app)

![snip screenshot](docs/screenshot.png)

<details>
<summary>Dark mode</summary>

![snip dark mode](docs/screenshot-dark.png)

</details>

## Features

- **Short links** with a random 6-character code (no look-alike characters such as `0/O` or `1/l/I`)
- **Custom endings** like `/my-portfolio`, with validation, reserved words and an atomic "already taken" check
- **Click tracking**: total clicks and when the link was last opened
- **QR codes** for every link, downloadable as PNG
- **Your links** list with search, favicons, copy, open and remove (stored in the browser, so no login needed)
- **Light, dark and system theme**, keyboard shortcut <kbd>/</kbd> to focus the input
- **Accessible**: labelled fields, visible focus, `aria-live` toasts, native `<dialog>`, reduced-motion support
- Custom **404 page** for unknown short links

## Tech stack

| Part      | Choice                                                    |
| --------- | --------------------------------------------------------- |
| Frontend  | React 18, TypeScript, Vite, plain CSS with design tokens  |
| Backend   | Vercel serverless functions (Node.js, ES modules)         |
| Database  | Upstash Redis (one hash per link), JSON file in local dev |
| Testing   | Vitest                                                    |
| Hosting   | Vercel, auto-deploys from `main`                          |

## Project structure

```
api/
  shorten.js        POST /api/shorten        { url, alias? }
  stats.js          GET  /api/stats/:code  |  /api/stats?codes=a,b,c
  redirect.js       GET  /:code  → 302 to the destination, counts the click
lib/
  store.js          Redis / file storage, atomic inserts (HSETNX)
  validate.js       URL + alias validation (shared, unit tested)
  http.js           JSON helpers, proxy-aware origin detection
src/
  components/       Header, CreateLinkForm, LinksTable, QrDialog, Icons
  hooks/            useLocalStorage, useTheme, useToast, useCopy
  lib/              API client, formatting helpers
tests/              Vitest unit tests
dev-server.js       Local API server used by `npm run dev`
vercel.json         Build settings and short-code rewrites
```

## Run locally

```bash
npm install
npm run dev      # UI on http://localhost:5173, API on :3001
npm test         # unit tests
npm run build    # type-check + production build
```

Locally, links are saved to `links.json`. Set `KV_REST_API_URL` and `KV_REST_API_TOKEN` to use Redis instead.

## API

```http
POST /api/shorten
Content-Type: application/json

{ "url": "https://example.com/some/long/path", "alias": "my-link" }
```

| Status | Meaning                                       |
| ------ | --------------------------------------------- |
| 201    | Created. Returns `code`, `shortUrl`, `url`, … |
| 400    | Invalid URL or alias (`field` says which)     |
| 409    | Alias already taken                           |

`GET /api/stats?codes=abc123,my-link` returns `{ links: [{ code, url, clicks, createdAt, lastClickedAt }] }` for up to 50 codes.

## Deploy your own

1. Fork this repo and import it on [vercel.com/new](https://vercel.com/new).
2. In the project, go to **Storage → Create Database → Upstash for Redis** (free plan) and connect it with the prefix `KV`.
3. Redeploy. That's it.

## License

MIT

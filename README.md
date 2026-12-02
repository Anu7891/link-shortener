# Link Shortener

A simple link shortener built with Node.js and Express.

## Features

- Paste a long URL and get a short link (e.g. `http://localhost:3000/aB3xY9`)
- Short link redirects to the original URL
- Click count for each link (`/api/stats/:code`)
- One-click copy button

## Run locally

```bash
npm install
npm start
```

Open http://localhost:3000 in your browser.

## API

| Method | Route               | Description                       |
|--------|---------------------|-----------------------------------|
| POST   | `/api/shorten`      | Body: `{ "url": "https://..." }`  |
| GET    | `/api/stats/:code`  | Get original URL and click count  |
| GET    | `/:code`            | Redirect to the original URL      |

## Notes

Links are saved in a `links.json` file. On free hosting like Render, this file
resets when the server restarts. For permanent storage, use a database such as
MongoDB or PostgreSQL.

# Mini Morning Brief — Frontend

Next.js (App Router) + TypeScript + Tailwind CSS dashboard for **Mini Morning Brief**.

## Tech Stack

- Next.js 15 (App Router)
- React 19
- TypeScript
- Tailwind CSS
- Lucide icons

## Environment Variables

Copy `.env.example` to `.env.local`:

| Variable | Description | Example |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | Base URL of the Express backend API | `http://localhost:4000` |

## Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:3000`. Make sure the independent `server/` repository is running on `http://localhost:4000` with `CORS_ORIGIN=http://localhost:3000`.

## Checks & Production Build

```bash
npm run typecheck
npm run lint
npm run build
```

## Vercel Deployment

1. Import this repository into Vercel (Root Directory: `.`, Framework Preset: `Next.js`).
2. Set environment variable `NEXT_PUBLIC_API_URL` to your deployed Render API URL (e.g. `https://mini-morning-brief-api.onrender.com`).
3. Ensure your Render backend sets `CORS_ORIGIN` to your deployed Vercel URL.

*Note: Single-user application without authentication; in a hosted deployment, the watchlist is shared across visitors.*

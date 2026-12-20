# Idea Machine

**Type a song or short-film idea. Get a full YouTube launch pack, laid out as an animated zine.**

Idea Machine is a small studio tool for an AI film and music studio. One brief gives you:

- **8 YouTube titles**, each with a click-appeal score, a one-line reason it works, and a character meter (YouTube cuts titles around 60 characters on phones)
- **A YouTube description** with a hook, credits block (`[placeholders]` highlighted) and timestamps
- **15 hashtags + 15 YouTube tags**, ready to paste into YouTube Studio
- **Thumbnail overlay texts** with a live 16:9 preview, plus a ready-to-paste **Midjourney / Imagen thumbnail prompt** and **cover-art prompt**
- **Shorts / Reels caption** and a **pinned comment**
- **A colour palette** and a generated **release card** (cover art made from the palette)
- **A shareable release page**: cover, YouTube player or trailer embed, credits and links (brief option 1, built in)

## Features

| | |
|---|---|
| One-click copy | A copy button on every section, plus **Copy full YouTube pack** (every field in YouTube Studio order) |
| Regenerate one section | Rewrite only the titles, description, hashtags, thumbnail or extras, without losing the rest |
| History drawer | Every generation is saved in `localStorage`, so the team never loses a draft. Reopen, delete or clear |
| Export | Markdown, JSON, and a 1080×1080 **PNG release card** |
| Release page | `/r#…`: the whole release is compressed into the link, so there is no database to host |
| Demo mode | With no API key, the app still works with templated output (marked "demo") so the live link never breaks |
| Bring your own key | Visitors can paste their own Gemini key in Settings to skip the shared rate limit |
| Model fallback | If a Gemini model is busy or out of quota, the next model in the list is used automatically |
| Rate limit | Simple per-IP limit on the shared key so a public demo can't be drained |
| Keyboard | `Ctrl + Enter` generates, `←` `→` turn pages |

## Running it

```bash
npm install
cp .env.example .env.local   # add your GEMINI_API_KEY
npm run dev
```

Open http://localhost:3000. Without a key the app runs in demo mode.

### Deploy (Vercel)

1. Push this repo to GitHub and import it in Vercel.
2. Add the `GEMINI_API_KEY` environment variable (free key from Google AI Studio).
3. Deploy. No database or other services are needed.

## How it works

- **Next.js 16 (App Router) + Tailwind CSS 4 + Framer Motion** for the UI and animations.
- **`/api/generate`** is a server route that calls **Gemini** (`gemini-3.5-flash-lite` by default, about 5 seconds per pack) through Google's official `@google/genai` SDK with **structured output**: one Zod schema (`src/lib/schema.ts`) is turned into the JSON schema Gemini must follow, and the same schema validates the answer, so the UI never deals with scraped text. The schema is narrowed with `.pick()` to regenerate one section at a time.
- The API key stays on the server. Busy or unavailable models fall back to the next one, and errors map to clear messages (quota, connection, cut-off output, blocked prompt).
- **History** lives in `localStorage`. **Share links** compress the release with `CompressionStream` into the URL hash.
- The **visual design** is a dark studio shell with off-white "paper" pages in a sliding carousel: big vertical type, an orange accent, numbered contents and square page dots.

```
src/
  app/page.tsx            main studio screen
  app/r/page.tsx          public release page
  app/api/generate/       Gemini route (+ rate limit, BYO key)
  lib/schema.ts           Zod schemas for brief and pack
  lib/generate.ts         prompt, Gemini call, model fallback, demo mode
  components/Zine.tsx     page carousel and loading state
  components/Pages.tsx    the 8 pages
```

## What I'd add next

- **Upload a track or trailer** and let the model listen or watch, so titles reflect the actual content
- **A/B title testing**: post two titles and swap automatically based on CTR from the YouTube API
- **Post straight to YouTube** (draft upload with title, description and tags) and to Discord/Telegram (brief option 3)
- **Generate the thumbnail image** directly with an image model from the prompt
- **Team workspace**: shared history and comments instead of per-browser storage
- **Brand voice presets** per artist or channel

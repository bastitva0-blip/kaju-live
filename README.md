# Kaju · Live prototype

A working prototype of **Kaju**, a voice-first assistant for Indians over 40. It books flights, orders food and groceries, books cabs, pays bills and refills medicines through apps the user connects.

Live: https://kaju-live.pages.dev

The AI replies (NVIDIA NIM, Nemotron) and the voice (ElevenLabs Flash for speech, Scribe for listening) are real. **Everything else is mocked**: sign-in, connected apps, payments, flights and prices.

## What's in it

- Onboarding: mock Google, phone or email sign-in, then name and city, then apps one category at a time (pay, food, groceries, cabs, medicines)
- Step-by-step flight booking in chat; generative UI cards (A2UI v1.0 shape, custom `kaju:flight/v1` catalog)
- Food, grocery, cab, bill and medicine orders as an `OrderCard`; nothing is paid until the user taps Confirm
- **Aa** menu: text size, three fonts, and Kaju's language (English, Hinglish, हिन्दी)
- Voice mode: full screen, hands-free; Kaju speaks, listens and sends when you stop talking

## Versions

- `/` — v2, the current build (free exploration, voice, onboarding, everyday tasks). Source in `src/`, built into `public/index.html`.
- `/v1/` — v1, a close copy of Yogin's Figma (V1 Progressive Disclosure, Tasks final flow, Task detail) with his light tokens. Plain files in `public/v1/` (no build step): `core.js` shell and router, `flight.js`, `tasks.js`, `explore.js`, `voice.js`, `v1.css`.

## Layout

```
src/          source: edit these
  c.src.html    page + styles for the conversation version (used for the live build)
  core.js common.js c.base.js c.js   chat, flight flow, A2UI renderer, AI prompt
  live0.js      live-only setup: profile, apps, rules for everyday tasks
  live.js       live-only onboarding + voice mode
  base.css      shared styles (themes, text sizes, fonts)
  a.* b.*       earlier versions A (chat) and B (stages)
  build.py      inlines everything into single HTML files
public/       build output that gets deployed (index.html): don't edit by hand
prototypes/   build output for versions A, B, C (standalone HTML)
functions/api/  Cloudflare Pages Functions: kaju.ts (LLM), tts.ts, stt.ts
```

## Run locally

Needs Python 3 and Node 18+.

```bash
cp .dev.vars.example .dev.vars        # add your NVIDIA + ElevenLabs keys
python src/build.py                   # builds public/index.html
npx wrangler pages dev public --port 8788
```

Open http://localhost:8788. Without keys, the flight flow falls back to a built-in local agent; voice and everyday tasks need the keys.

To start over as a new user, open the ⋯ menu and choose "Sign out and redo setup", or clear localStorage.

## Make a change

1. Edit files in `src/` (or `functions/api/`).
2. Run `python src/build.py`.
3. Test locally, then open a pull request (or push, if you're a collaborator).

## Deploy

```bash
npx wrangler pages deploy public --project-name kaju-live --branch main
```

Keys live only in Cloudflare secrets (`wrangler pages secret put NVIDIA_API_KEY --project-name kaju-live`) and in your local `.dev.vars`. **Never commit keys.**

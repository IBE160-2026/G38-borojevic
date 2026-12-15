---
title: Felleklar architecture, explained
audience: IBE160 assessor and other readers new to the project
created: 2026-12-13
updated: 2026-12-16
companion_of: ARCHITECTURE-SPINE.md
---

# Felleklar architecture, explained

This page explains how Felleklar is built and why. The binding decisions are in [ARCHITECTURE-SPINE.md](ARCHITECTURE-SPINE.md), as numbered rules AD-1 to AD-13. This page refers to them but does not replace them.

## The short version

Felleklar has three parts: a Course, a Quiz and an AI Field Helper. Almost everything runs in the browser. A small server holds the AI key and checks every AI answer before the user sees it. There are no user accounts and no database. Course progress and the Quiz pass are stored in the user's own browser, and nothing else is saved anywhere.

```mermaid
graph LR
  B[Browser<br/>Course, Quiz, progress] -->|/api| A[Small server<br/>safety rules + AI key]
  A -->|only with a key| AI[AI service via OpenRouter]
  C[(content/<br/>text, questions, sources,<br/>test scenarios)] --> B
  C --> A
```

## The three parts

| Part | Where it runs | Needs the server? | Needs an AI key? |
|---|---|---|---|
| Course (13 illustrated steps) | Browser | No | No |
| Quiz (20 questions, 19 to pass) | Browser | No | No |
| Field Helper (form + one photo + plan → one answer) | Browser + server | Yes | No. Without a key it runs in Demo Mode |

The Course and Quiz work even if the server is down (AD-12). This also means the Field Helper can be dropped if time runs short, without touching the rest.

## How safety is enforced

The product promises never to say a felling is safe, and always to stop in dangerous situations. These promises are not left to the AI's good behavior. They are enforced in code, in four layers:

1. **Keyword and form check first.** If the user writes that the saw is running ("sagen går"), or the form answers already give a Hard Stop (for example a power line in the fall zone), the server stops the session before the AI is even asked, and the photo is never sent (AD-5).
2. **The AI reports facts, and code decides.** The AI only reports what it sees and hears, for example "diameter 35 cm" or "power line in the fall zone". Fixed rules in the server turn these facts into Warnings (for example ≥ 20 cm) and Hard Stops (for example > 70 cm, a power line or a hung-up tree). The limits are written in code, never in the prompt, and each has a test (AD-5).
3. **The diameter comes first.** The form cannot be sent without a measured diameter. As a safety net, the server replaces any answer without a known diameter with a fixed question asking for it (AD-5).
4. **A filter checks every answer.** Every sentence the AI writes is checked against a list of forbidden phrases, such as "klarert", "trygt å fortsette" and "godkjent". If one is found, the whole answer is thrown away (AD-6).

Stop and warning messages are always the fixed texts from the PRD. The AI never writes them.

## Hardening added in the last days

These came from reviews and tests in the final days, each with its own pull request and tests:

- **A hold that was interrupted does not count.** If the page is hidden in the middle of the Safety Gate's hold (tab switch, locked phone), the hold is dropped. Before, the first frame after coming back could see 2 s passed and open the gate (PR #109).
- **Hidden characters cannot hide a phrase.** Zero-width characters, soft hyphens and punctuation are removed before the saw check and the filter compare text, so «sagen, går» still stops, also with an invisible soft hyphen inside «sagen» (PR #100).
- **A photo whose header cannot be read is refused.** The server used to stop looking for metadata at the first unreadable byte and pass the photo on. It now refuses it (PR #120).
- **Security headers** on every page and every `/api` answer: no framing (so the hold-ring cannot be clickjacked), no MIME sniffing, no camera or location access (PR #119).
- **An unknown course step gives a real 404**, decided before the page renders (`web/proxy.ts`, PR #109).
- **An old browser gets told.** Next.js 16 needs Safari 16.4 or a browser from 2023. In an older one the page loads but nothing works; after 4 s a notice says so (PR #102).
- **Error text and the key stay out of the logs.** Uncaught errors are logged by type only, and the key is a secret value that prints as asterisks (PR #103).

## Privacy

- Photos are re-saved in the browser before they are sent. This removes location and camera data (EXIF). The server rejects any photo that still carries such data (AD-8).
- A session has one photo and one answer. The photo is sent to the AI once and then dropped (AD-7).
- The AI service is reached through OpenRouter, set to *zero data retention*: the providers may neither store the requests nor train on them (AD-10).
- The server stores nothing: no database, no files, and no user text in its logs (AD-1).

## Demo Mode: grading without an AI key

A fresh checkout with no key runs fully. The Course and Quiz behave exactly as normal. The Field Helper offers the project's fixed Test Scenarios. Picking one shows the same form a live user fills in, pre-filled and read-only, and its stored answer goes through **the same safety rules and filter** as a live answer. Demo Mode therefore shows the real stop and warning behavior, labelled DEMO (AD-9).

## How the AI is quality-assured

Every change to the AI prompt or model must pass all the Test Scenarios from `docs/kvalitetssikring.md`. These include power lines, a hung-up tree, a large tree near a building and a running saw. An eval script runs each scenario against the real AI and scores the AI's raw answer *before* the filter, so the filter cannot hide a bad prompt. The result is saved as a report in `docs/ai-eval/`. An automatic test fails if no passing report exists for the current prompt and model (AD-11). These reports are also part of the project's documentation of how AI was used.

**Status at delivery:** the eval script and the gate are built and tested with fake answers, but the eval has not been run against a real model, because the Test Scenarios have no photos yet (#69, #87). The gate test is therefore marked as an expected failure (`xfail`), and the app is delivered in Demo Mode. See [avvik.md](../avvik.md) §4.

## What was kept from the preferred stack, and what was dropped

The starting point was the owner's preferred technology (a full production platform). Felleklar is an MVP with no accounts and no deployment, so most of that platform was not needed.

| Kept | Dropped (and why) |
|---|---|
| Next.js + React + Tailwind (frontend) | Postgres, Supabase, Redis: nothing to store on a server |
| FastAPI + uv (Python backend) | Login, JWT, payments, e-mail, PDF receipts: no accounts, nothing to sell |
| pydantic-ai → OpenRouter (AI) | Caddy proxy: Next.js forwards `/api` itself |
| "Mock fallback when a key is missing" → Demo Mode | Railway hosting, backups, uptime watchdog: not deployed |
| Same-origin `/api`, `.env.example`, Vitest/Playwright/pytest | Feature-flag system and plugins: three fixed features |

## How to run it

- **One command:** `docker compose up --build`, then open http://localhost:3000.
- **Without Docker:** `uv run fastapi dev` in `api/`, and `npm install` then `npm run dev` in `web/`.
- **Fastest way to the Field Helper:** see «Hurtigstart for sensor» in the [README](../../README.md).
- **With real AI:** put `OPENROUTER_API_KEY` in `.env` (see `.env.example`). Without it, the app runs in Demo Mode.

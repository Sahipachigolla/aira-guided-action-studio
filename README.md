# Aira

**Speak naturally. Get everyday things done.**

A mobile-first, accessible voice and text assistant for people who prefer simple, guided conversations. All five workflows run without an API key, account, or external service.

## Features
- Messaging preparation with Mother, Father and Friend sample contacts, editable previews, and simulated sending.
- General information samples for Indian passports, UPI, bank-account documents, and train booking. No live search.
- Train/bus assistance with journey details, date and passenger validation, sample fares, selection, review and a demo reference.
- Shopping with budget-filtered sample products, selection and simulated checkout.
- Safe payment preparation with recipient and positive amount validation. No real banking integration or credential collection.
- Explicit confirmations, edit, go back, cancel, and new conversation.
- Browser speech recognition with listening, stop, error handling, editable transcripts and text fallback.
- Eight selectable speech languages. Demo follow-up questions are supported in English and Telugu; detailed information samples are English. Other languages fall back to English. Browser language support varies.
- Optional Gemini extraction with server-side validation, timeouts and automatic demo fallback.

## Stack
React 19, TypeScript, TanStack Start, Vite, Tailwind CSS v4, Lucide icons, Zod and Vitest. TanStack Start handles backend calls and serves the application; Express is not needed or used. Hosted builds use the project's managed server runtime. Standalone Docker builds target Node.js through Nitro.

## Local development
Install Bun 1.x and Node.js 22 or newer, then:

```sh
bun install
bun run dev --host 0.0.0.0 --port 3000
```

Open http://localhost:3000. No `.env` file is required. The app holds conversations only in memory for the current page session. Refreshing removes them.

```sh
bun run test --maxWorkers=2
```

For a standalone production build outside Lovable:

```sh
NITRO_PRESET=node-server bun run build
PORT=3000 HOST=0.0.0.0 node .output/server/index.mjs
```

## Docker
Install Docker with Compose, then run:

```sh
docker compose up --build
```

Open http://localhost:3000. Compose works without an `.env` file or Gemini key. Stop with `docker compose down`.

## Optional Gemini
Obtain a Google AI Studio key. Never place it in browser code or commit it. In Lovable, add a secret called `GEMINI_API_KEY` in Project Settings → Secrets. Publish again after changing a hosted secret. For standalone use, export `GEMINI_API_KEY` in your shell before starting Compose, or place it in an ignored `.env` file. Docker does not bake `.env` into the image. Google service terms, quotas and billing apply when a key is configured.

The server reads this key only inside its request handler and calls Gemini 2.5 Flash. Responses are schema-validated. Allowed intent fields are extracted; the deterministic workflow engine owns validation, review and confirmation. An invalid response, timeout, missing key or service failure returns a local demo response. The current response mode appears in the header.

## Backend contract
The application calls the `chat` TanStack Start POST server function through the framework's typed request protocol. Input contains `message`, `task` (intent, slots and stage), and `language`. Output contains `task`, `response`, `missing_fields`, `requires_confirmation`, and `mode`. This replaces the illustrative Express `/api/chat` endpoint from the brief. No external public API or authentication is required. Input is capped at 2,000 characters; malformed input is rejected.

## Privacy and limitations
All messages and task state are in-memory, not saved to a database or browser storage. With Gemini enabled, current message and task data are sent to Google. Browser speech recognition may send audio to the browser vendor's service; microphone permission is optional. Voice typically needs localhost or HTTPS. No voice playback is simulated.

All bookings, payments, messages and checkouts are **simulated**. Prices, availability, product names and booking references are samples, not live inventory. Shopping uses illustrative product icons. Aira does not control other mobile apps, purchase tickets, send real messages, search the internet or transfer money. Never enter a PIN, OTP, password or card security code. Sensitive-keyword input is blocked and discarded before being added to the conversation. Do not paste any secret, even without its label.

Cloud is connected for hosted optional service support but the demo and standalone Docker do not depend on a database, account or Cloud credentials. No signup, analytics, payments or real-service integrations are implemented.

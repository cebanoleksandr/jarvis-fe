# Jarvis — web app

A personal AI assistant in a chat. It knows your goals and notes, works with
Google Calendar, Google Tasks and Trello, asks before changing anything, and
writes morning, evening and weekly briefings on its own schedule.

This repo is the React frontend. The API lives in
[jarvis-be](https://github.com/cebanoleksandr/jarvis-be).

> "Jarvis" is a working title.

## Features

- **Chat** with streamed replies (SSE), collapsible tool calls, a pinned and
  recent chats list, rename and delete, and search across all chats
  (<kbd>/</kbd>).
- **Confirmation cards.** Every action that changes data (create, update or
  delete an event, task or Trello card) shows a card with the details and a
  mini day timeline. Nothing runs until you confirm. Some actions can be
  undone.
- **Today**: schedule with free slots, priorities from Google Tasks and
  Trello (tick them done in place), assistant notes and the evening check-in.
- **Goals**: goals → projects → tasks, progress rings, and an "ask the
  assistant" panel.
- **Memory & settings**: profile, memory notes, connections (Google,
  Trello), briefing schedule, data export and deletion.
- **Briefings** arrive as their own chats, with an in-app notification.
- **Light and dark themes** (or follow the system), five languages (English,
  Ukrainian, Russian, Polish, Spanish), mobile layout.
- **Public privacy policy** at `/privacy`.

## Stack

React 19 · TypeScript · Vite · MUI 9 + Tailwind 4 · TanStack Query 5 ·
Redux Toolkit · React Router · i18next · framer-motion

## Getting started

You need Node.js 22+ and a running backend (see
[jarvis-be](https://github.com/cebanoleksandr/jarvis-be); by default it
listens on `http://localhost:3000`).

```bash
npm ci
cp .env.example .env   # adjust if the API is not on localhost:3000
npm run dev            # http://localhost:5173
```

Sign-in goes through Google on the backend, so the backend's `FRONTEND_URL`
must match the address you open (`http://localhost:5173` by default).

## Scripts

| Command           | What it does                         |
| ----------------- | ------------------------------------ |
| `npm run dev`     | Dev server with hot reload           |
| `npm run build`   | Type-check and build into `dist/`    |
| `npm run preview` | Serve the built `dist/` locally      |
| `npm run lint`    | ESLint                               |

## Environment

Vite inlines these at build time. Rebuild after changing them.

| Variable                 | Default                     | Purpose                                                                 |
| ------------------------ | --------------------------- | ----------------------------------------------------------------------- |
| `VITE_API_URL`           | `http://localhost:3000/api` | API base URL including `/api`. Use `/api` when served by the backend.   |
| `VITE_OPERATOR_NAME`     | —                           | Who runs the service, shown in the privacy policy.                      |
| `VITE_PRIVACY_EMAIL`     | —                           | Contact for data questions, shown in the privacy policy.                |
| `VITE_LLM_PROVIDER_NAME` | `Anthropic`                 | Model provider named in the privacy policy.                             |

While the operator name and email are unset, the policy shows visible
placeholders. Fill them in before letting other people use the app.

## Project structure

```
src/
  pages/          Route pages (chat, today, goals, memory, login, privacy…)
    privacy/      Policy text, one file per language
  components/
    chat/         Messages, composer, tool chips, confirmation cards, search
    today/        Today page columns
    goals/        Goal cards, progress ring, assistant panel
    memory/       Settings tabs
    layouts/      Main and auth layouts, sidebar, header
    business/     App-wide pieces (theme and language switchers, notifier…)
    popups/, ui/  Dialogs and small building blocks
  queries/        TanStack Query hooks
  services/       API client (axios) and the SSE stream reader
  store/          Redux slices (alerts, UI state)
  i18n/locales/   Translations (en, uk, ru, pl, es)
  theme.ts        Design tokens and the MUI theme (light and dark)
```

Colors come from `colors` in `src/theme.ts`. Each one is a CSS variable with a
value per theme, so use them (and `alpha()` from the same file) instead of
hard-coded colors.

## Deployment

In production the backend serves this app from its own origin: its Docker
image downloads `main` of this repo, builds it with `VITE_API_URL=/api` and
serves `dist/`. One origin keeps the session cookie first-party without a
custom domain. After pushing here, redeploy the backend service. See
[Deployment in jarvis-be](https://github.com/cebanoleksandr/jarvis-be#deployment).

To host the frontend separately instead, it must be on the same site as the
API (for example `app.example.com` and `api.example.com`), because the session
cookie is `SameSite=Lax`. Any static host works if it rewrites unknown paths
to `index.html`.

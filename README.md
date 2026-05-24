# Pulse — Task Management for IT Teams

A minimal, animated task manager built for IT operations. Linear-tier polish, designed in one weekend.

## Features

- **List + Kanban + Stats** views on the same data
- **Natural-language quick add** — `bug Fix login tomorrow !! #frontend` parses type, date, priority, and tags
- **Command palette** (`⌘K`) — search, navigate, run actions
- **Focus mode** — one task, 25-min Pomodoro, distractions hidden
- **IT-themed types** — Bug, Incident, Feature, Maintenance
- **Streak tracking** with daily completion ring
- **Keyboard-driven** — press `?` to see all shortcuts
- **Undo on everything** — delete or complete by mistake, undo from the toast

## Stack

- Vite + React 18 + TypeScript
- Tailwind CSS (custom dark theme)
- Zustand + localStorage persistence
- Framer Motion (motion + layout transitions)
- cmdk (command palette), Sonner (toasts), chrono-node (date parsing), @dnd-kit (drag/drop), canvas-confetti

## Run locally

```bash
npm install
npm run dev
```

Open the URL Vite prints (usually http://localhost:5173).

## Deploy to Vercel (one click)

1. Push this repo to GitHub.
2. Go to https://vercel.com/new
3. Import the repo. Defaults are correct (Framework: Vite). Click **Deploy**.
4. You get a live URL in ~60 seconds.

## Keyboard shortcuts

| Key | Action |
|-----|--------|
| `⌘K` / `Ctrl+K` | Command palette |
| `?` | Shortcut cheatsheet |
| `L` / `B` / `S` | List / Board / Stats |
| `C` | Focus quick-add input |
| `F` | Focus mode on next open task |
| `esc` | Close any overlay |

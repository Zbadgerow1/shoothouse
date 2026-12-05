# Shoot House — MVP Prototype

Private, local-first personal management app for recreational firearm owners.

**All data stays on your device.** No accounts, no servers, no tracking.

## Features in this MVP

- **Dashboard** — Overview of firearms, ammo lots, range visits, and total rounds logged
- **My Armory** — Add / edit / delete firearms with photo, make, model, caliber, serial (local only), notes
- **Ammo Vault** — Track ammo lots by brand, caliber, quantity, grain, cost
- **Range Journal** — Log range visits with date, location, firearms used, rounds, expenses, notes
- **Export / Import** — Full JSON backup and restore so you never lose control of your data
- **PWA** — Installable on Android (Add to Home Screen), works offline after first load

## Visual identity

Matte black background, olive green accents, white/light text.

## How to run locally

1. Open the folder in any static file server, or simply open `index.html` in a modern browser (Chrome / Edge recommended for full PWA features).
2. For proper PWA + offline testing, serve over `http://localhost` (e.g. with VS Code Live Server, `npx serve`, or Python `python -m http.server`).

## GitHub Pages

Push this folder to a GitHub repository and enable GitHub Pages (root or `/docs`). The app will be available at `https://<user>.github.io/<repo>/`.

## Privacy notes

- Data is stored only in the browser’s `localStorage`.
- Photos are resized and stored as JPEG data URLs inside the same storage.
- Clearing browser data or using a different device/browser will remove the records unless you Export first.
- No analytics, no third-party scripts, no network calls after the initial page load (except the service worker cache).

## Next steps (after validation)

- Target Journal (photo targets + scores)
- Knowledge Center (static educational content)
- Better multi-select UX for firearms on range sessions
- Optional encrypted export
- IndexedDB migration if storage limits become an issue

## Tech

Plain HTML + CSS + vanilla JavaScript. No frameworks, no build step, $0 cost to host on GitHub Pages.

# Blockverse — notes for Claude

A 2D tile/text sandbox game in the spirit of Minecraft: seed-generated worlds, dig, place, craft.
The owner develops from a phone through Claude Code in the cloud, and tests on the GitHub Pages build.
Reply to the owner in Cantonese (Traditional Chinese).

## Goals (in order)
1. Single-player sandbox in the browser: seed worlds, dig, place, craft, local saves. (v0.1, done)
2. Player-made content: blocks, items and recipes as data, checked by a point budget so they cannot break balance.
3. Multiplayer: one player hosts (game runs in their client), others join over WebRTC; a tiny signalling server only helps them find each other. Also a headless dedicated-server build.
4. Optional AI "director": picks events, NPC behaviour and dialogue from predefined options within a difficulty budget. Paid by the player (own API key or credits). The game must always be fully playable without AI; fall back to random tables.
5. Installable builds: Electron/Tauri (desktop), Capacitor (Android/iOS), web/PWA.

Out of scope: survival, combat, quests (unless the owner asks).

## Architecture rules
- `src/shared/` holds ALL game rules and world generation. Pure TypeScript: no DOM, no storage, no network, no `Math.random` (use the seed helpers in `noise.ts`).
- Every change to game state goes through `Game.apply(action)`, with `Action` as plain JSON. That is what will travel over the network, and what the host validates.
- Same seed must produce the same world on every platform. Do not change `generateTile` or `noise.ts` output without bumping a world-generation version, or old saves change shape.
- Only tiles players changed are saved (`World.edits`).
- Content (`content.ts`) is data. New blocks/items/recipes are added there, not as code paths.
- `src/client/` is the browser UI only. It turns input into Actions and draws state.
- Saves (`SaveData`) are versioned; keep old saves loading.

## Commands
- `npm install` then `npm test` (builds with tsc into `dist/`, then runs `node --test test/`).
- No bundler: imports use `.js` extensions so tsc output runs directly in the browser.
- Every pull request runs tests in GitHub Actions; pushes to `main` deploy `dist/` to GitHub Pages.

## UI
Mobile first (portrait phone), 44px touch targets, works with keyboard on desktop (arrows/WASD, 1 = dig, 2 = place).
UI text is Traditional Chinese (Cantonese wording is fine).

# Blockverse — notes for Claude

A text MUD in the style of classic Chinese wuxia MUDs (侠客行 / XKX as the main model, with
Eastern Stories 2 / ES2 mixed in), on top of a seed-generated sandbox world (dig, place, craft, build).
The owner develops from a phone through Claude Code in the cloud, and tests on the GitHub Pages build.
Reply to the owner in Cantonese (Traditional Chinese).

## Direction (decided)
- Rewrite in TypeScript ("route A"). Do NOT copy code or text from 侠客行 / XKX libs or any MUD without
  a clear licence, and do not use Jin Yong names, sects, characters or plots: the owner may sell the game.
  Re-implement mechanics in our own code; write all world content (sects, skills, places, NPCs) as original wuxia.
- ES2 (github.com/taedlar/es2_mudlib) is MIT: its design can be followed and credited in README.
- Licence of this repo: PolyForm Noncommercial 1.0.0 (see LICENSE.md). Keep it.

## Roadmap
1. v0.1 Sandbox: seed worlds, dig, place, craft, local saves. (done)
2. v0.2 ES2-style character creation (race, gender, 8 attributes, describe), room text for every tile,
   MUD text UI with tap chips, player-built scenes (roomname/roomdesc/detail). (done)
3. XKX core: 精/氣/神 and 內力, 打坐/吐納, combat, death/recovery.
4. Skills: basic + special skills, `enable`, learning from masters, practice.
5. Sects (門派) with masters to apprentice to (all original), NPCs with chat and greetings.
6. Quests, shops, money/bank, time of day and weather, channels and emotes.
7. Player-made content (blocks, items, recipes, scenes) under a point budget so it cannot break balance.
8. Multiplayer: host-in-client over WebRTC + small signalling server; later accounts and cloud saves.
9. Optional AI "director" (player pays): picks from predefined options within a difficulty budget;
   game must always be fully playable without AI.
10. Installable builds: Electron/Tauri, Capacitor, PWA.

## Architecture rules
- `src/shared/` holds ALL game rules, world generation, room text and command parsing. Pure TypeScript:
  no DOM, no storage, no network, no `Math.random` (use seed helpers in `noise.ts`; the client passes
  random numbers in, e.g. the attribute `roll`).
- Every change to game state goes through `Game.apply(action)`, with `Action` as plain JSON. That is what
  will travel over the network, and what the host validates. Views (look, score, inventory) only read state.
- Same seed must produce the same world on every platform. Do not change `generateTile`, `noise.ts` or the
  wild room text pools' order without bumping a world-generation version.
- Only tiles players changed are saved (`World.edits`); scenes are saved by tile key.
- Content is data (`content.ts`, `character.ts` races, `rooms.ts` text pools). Balance rule: race bonuses
  sum to the same total; anything a player can author must be checked by the shared rules.
- `src/client/` is the browser UI only. It turns input into commands/Actions and prints what it reads.
- Saves (`SaveData`) are versioned (now 2); old saves must keep loading.

## Commands
- `npm install` then `npm test` (tsc into `dist/`, then `node --test test/*.test.mjs`).
- No bundler: imports use `.js` extensions so tsc output runs directly in the browser.
- Pull requests run tests in GitHub Actions; pushes to `main` deploy `dist/` to GitHub Pages
  (https://nerv9394.github.io/blockverse/).

## UI
Mobile first: text log, tap chips for common commands, a command input, optional small tile map.
44px touch targets, 16px inputs. UI and game text in Traditional Chinese (Cantonese wording is fine).
Commands accept English (ES2/LPMud habits) and Chinese aliases.

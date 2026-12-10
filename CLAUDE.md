# Blockverse — notes for Claude

A text MUD in the style of classic Chinese wuxia MUDs (侠客行 / XKX as the main model, with
Eastern Stories 2 / ES2 mixed in), on top of a seed-generated sandbox world (dig, place, craft, build).
The owner develops from a phone through Claude Code in the cloud, and tests on the GitHub Pages build.
Reply to the owner in Cantonese (Traditional Chinese).

## Story and world (decided 2026-12-10)
- Main world, systems and story: the owner's own novel 《運天月影》 (private repo nerv9394/yuntianyueying, author
  Terry; owner chose to put ALL of it into the game, characters and plot included). Read its `Worldbuilding/`,
  `Characters/`, `GLOSSARY.md`, `STORY-STATE.md` and the chapter outlines under `Projects/` before writing content.
  Follow its glossary exactly (e.g. 煉氣/築基/結丹…, 30 levels per realm, 品階 colours 灰白黃藍綠紫橙紅黑,
  靈石 rates, five paths 修仙/修體/修魔/修職/改造, 納戒 rules). Novel characters (雷鏃, 林阿木, 墨紫嫣…) appear
  as NPCs; the player is their own character living through the same world and events.
- Public-domain classics mixed in: 《山海經》 (beasts, places), 《蜀山劍俠傳》 (劍仙 legacy arcs; author d. 1961),
  《封神演義》 and 《西遊記》 (ancient war, heaven, demon kings) for high realms. Use the original texts only,
  never modern adaptations (films, TV, rewritten editions such as 紫青雙劍錄).
- Progression: 凡人江湖 (wuxia start) → 測靈大典 / joining a sect → one of the five paths → 劍仙 legacy → 渡劫飛升.
- Never use Jin Yong material or 侠客行/XKX code or text. XKX is the model for mechanics and feel only.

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
2b. v0.4 Starting town 青石鎮 (`town.ts`, world generation 2, protected, spawn on the square; gen-1 worlds keep
   no town), `retire` to abandon a character, compass pad / map-tap / arrow-key walking. (done)
3. XKX core: 精/氣/神 and 內力, 打坐/吐納, combat, death/recovery.
4. Skills: basic + special skills, `enable`, learning from masters, practice.
5. Sects (門派) with masters to apprentice to (all original), NPCs with chat and greetings.
6. Quests, shops, money/bank, time of day and weather, channels and emotes.
7. Player-made content (blocks, items, recipes, scenes) under a point budget so it cannot break balance.
8. Multiplayer, pure web (no database): one player hosts in their browser (`HostSession`), friends join over
   WebRTC via PeerJS's free public broker (`client/net.ts`). Single-player characters may enter a room only
   after replay verification (`journal.ts`: whole-world journal replayed with the shared rules, speed check,
   item caps, one import per journal). Leaving or losing the link returns a guest to their own local world.
   (v0.3, done; live WebRTC not yet tested from the build sandbox). Later: optional always-on server
   reusing `shared/` and `HostSession`, with accounts.
9. Optional AI "director" (player pays): picks from predefined options within a difficulty budget;
   game must always be fully playable without AI.
10. Installable builds: Electron/Tauri, Capacitor, PWA.

## Architecture rules
- `src/shared/` holds ALL game rules, world generation, room text and command parsing. Pure TypeScript:
  no DOM, no storage, no network, no `Math.random` (use seed helpers in `noise.ts`; the client passes
  random numbers in, e.g. the attribute `roll`).
- Every change to game state goes through `Game.apply(action)`, with `Action` as plain JSON. That is what
  will travel over the network, and what the host validates. Views (look, score, inventory) only read state.
- Same seed must produce the same world on every platform. Do not change `generateTile`, `noise.ts`, the town
  layout or the wild room text pools' order without bumping the world-generation version (`CURRENT_GEN` in
  `world.ts`; saves store `gen`, missing = 1). Journals carry `gen` so replay uses the right generator.
- Only tiles players changed are saved (`World.edits`); scenes are saved by tile key.
- Content is data (`content.ts`, `character.ts` races, `rooms.ts` text pools). Balance rule: race bonuses
  sum to the same total; anything a player can author must be checked by the shared rules.
- `src/client/` is the browser UI only. It turns input into commands/Actions and prints what it reads.
- Saves (`SaveData`) are versioned (now 3: adds journal, dig damage, import hashes); old saves must keep loading.
- Replay must stay exact: any state change must come from `Game.apply`, and nothing in `apply` may depend on
  anything outside the game state and the action (no clocks, no randomness).
- The UI talks to a `Session` (`LocalSession`, `HostSession`, `GuestSession` in `protocol.ts`), never to
  `Game.apply` directly, so single-player and multiplayer share one code path.

## Commands
- `npm install` then `npm test` (tsc into `dist/`, then `node --test test/*.test.mjs`).
- No bundler: imports use `.js` extensions so tsc output runs directly in the browser.
- Pull requests run tests in GitHub Actions; pushes to `main` deploy `dist/` to GitHub Pages
  (https://nerv9394.github.io/blockverse/).

## UI
Mobile first: text log, tap chips for common commands, a command input, optional small tile map.
44px touch targets, 16px inputs. UI and game text in Traditional Chinese (Cantonese wording is fine).
Commands accept English (ES2/LPMud habits) and Chinese aliases.

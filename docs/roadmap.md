# Direction, roadmap (with multiplayer) and ES2 parity

Moved out of CLAUDE.md word for word on 2026-12-22; add new notes here, the short rules stay in ../CLAUDE.md.

## Direction (decided)
- Rewrite in TypeScript ("route A"). Do NOT copy code or text from 侠客行 / XKX libs or any MUD without
  a clear licence, and do not use Jin Yong names, sects, characters or plots: the owner may sell the game.
  Re-implement mechanics in our own code; write all world content (sects, skills, places, NPCs) as original wuxia.
- ES2 (github.com/taedlar/es2_mudlib) is MIT: its design can be followed and credited in README.
- Licence of this repo: PolyForm Noncommercial 1.0.0 (see LICENSE.md). Keep it.
- **Late game: explore first, train second** (owner 2026-12-24: 「後期 希望玩家去探索遊戲 練功其次。 所以劇情好重要」). From about 50,000 經驗 the walking, the people and the
  stories should carry one on; killing and drilling are the side road. New late content = places to go and stories without a fight, before new foes. See 遊歷 and 《空白處》 in content.md.

## Roadmap
1. v0.1 Sandbox: seed worlds, dig, place, craft, local saves. (done)
2. v0.2 ES2-style character creation (race, gender, 8 attributes, describe), room text for every tile,
   MUD text UI with tap chips, player-built scenes (roomname/roomdesc/detail). (done)
2c. v0.5 江湖篇 (done): game time and heartbeat (`time.ts`), 精氣神/內力/經驗/等級 and 打坐/吐納
   (`martial.ts`), NPCs (`npcs.ts`: heroes from 《三俠五義》 and Tang 傳奇, original town folk; greet, idle
   chat, `ask`). World generation 3 adds 武館 / 茶館 / 城隍廟 to 青石鎮; in gen-2 towns those NPCs stand on
   the square. Skills (`skills.ts`): basic skills, special skills enabled on them (effective = special + basic/2; each basic has its own, and an art serving several basics may
   be enabled on all at once: `enable <special>` alone does that, owner 2026-12-16; `findSkill` also takes a short name in order, 燕飛 → 燕子飛),
   `learn` (精 + 1 潛能 a lesson, up to the teacher's level and the experience cap), `practice` (氣 + 精; the
   special cannot pass its basic), `apprentice` (one master; 展昭 / 歐陽春 / 虬髯客), 王教頭 teaches basics to all.
   Combat (`combat.ts`): `kill` / `fight`, one blow per fighter per heartbeat (attack power vs dodge, then parry
   at half weight, then damage; 加力, 運氣), experience and 潛能 from hits and kills, faint then death (lose 2%
   exp and carried money, wake in the 城隍廟), NPCs come back after `respawn` ticks. Wild 《山海經》 beasts
   and a bandit live outside the gates (`home: { gate, dist }`). Dice reset each heartbeat (`rolls`), so merged
   ticks replay the same. Money in 文 (`formatMoney`), shops from NPC records (`sells`, `buys` at half price,
   `bank`), items with `price`, `food`, `weapon`, `armor`; wield / wear / eat; practising a weapon skill needs that
   weapon in hand. World generation 4 adds the first sect grounds as places: 官道 east from 青石鎮 to 茉花村
   (丁兆蘭 master, 丁兆蕙; fish and tea), a plank walk over the 蘆葦蕩, and 陷空島 盧家莊 (盧方 and 白玉堂
   masters; 蔣平, 韓彰, 徐慶). NPCs of a place use `home: { room }` and are absent from worlds without it.
   Quests (`quests.ts`, `data/quests.ts`, `C.quests`): several errands in hand at once (`QuestLog.list`, up to `QUEST_MAX` 5;
   old saves' single `active` is read by `actives` and moved on the next change; owner 2026-12-13), each from an NPC (`quest <npc>` or ask about
   任務), goals kill / bring / visit, `report` for rewards (the giver here; a finished one first), `giveup <name>` (chips per quest);
   `QuestDef.against` (對立): doing one fails the other side in hand and closes it for good (`QuestLog.failed`); `needs`, `minExp`, `repeat`; errands whose NPC
   or room a world lacks are not offered there. NPC reactions (`reactions.ts`, `data/reactions.ts`, `C.reactions`,
   owner's wish 2026-12-10: NPCs less rigid, more surprises): by one NPC or by tag (NpcDef.tags: 鎮民, 商人, 俠客,
   師父, 五鼠, 野獸…), on enter / say / emote / fight / death / idle, with conditions (words, night, another NPC
   present, exp, hurt, armed, disciple, money, victim tags, chance, cooldown, once) and effects (attack, spar, heal,
   gift). `say` / `emote` are actions so reactions replay. NPCs may `wander` and may be `night`-only (更夫,
   聶隱娘). Weather (`C.weathers`, data/weathers.ts; `weatherAt(seed, time)` in time.ts: a weighted draw every
   `WEATHER_TICKS` (three 時辰) from the seed and time, so nothing is stored and replay is exact; news when it changes,
   a line in open-air rooms, on the top bar after the 時辰; `ReactionDef.weather`; weather reactions sit first so they win; `WeatherDef.hide`: in fog / storm an aggressive
   beast in the wild springs only with that chance each heartbeat).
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
   (v0.3, done; live WebRTC not yet tested from the build sandbox). 評定 changed (owner 2026-12-21: 「要驗證 total 能夠唔過上限就 ok，
   而且應該有個系數去 check，能力過火 black 好明顯」): `verifyImport` no longer replays the journal (it broke with every update
   and every map upgrade); `claimChecks` sets each capped quantity against its cap for the character's experience (attribute
   total and each attribute, every skill level by level³/10 ≤ exp, 潛能 by `potCap`, 最大內力 / 真元 by `neiliCap` of its best
   內功, 最大精氣神 by base + √exp growth + realm bonuses + 吐納's `shenCap`, 境界 by 最大真元), the worst ratio is the 系數 and over
   `CLAIM_SLACK` 1.1 it is refused, naming what is over; a 修士 needs a done quest with `reward.cultivator`; bad numbers are
   refused. `admit` still caps items and money. The same check guards `hello.mine` (a member's copy is their own file), and
   the room server (`HostSession` `takeCopies` false) takes no copies at all, since it never runs apart. Phones (iPhone above all) suspend a page in the
   background: the host re-registers its room code with the broker when it comes back (`hostRoom` reconnect) and keeps
   the screen awake while hosting (Wake Lock); a guest whose link breaks rejoins the same room by itself (`lostHost`,
   a few tries, waiting until the page is visible; any typed command stops it; the top bar shows 斷線・重連中). The
   host applies `presence` actions when a guest's link breaks or comes back: `Player.away` (斷線) stays in the world,
   cannot be fought, ends its bout, beasts leave it be, shown grey on the map and 斷線中 in the room. Nobody is
   removed: the character waits in the host's world; after `AWAY_FADE` ticks (5 min) it fades from sight (`gone`: not
   shown, not targeted, `who` says 離線) and reappears where it stood when its owner rejoins. Live WebRTC tested by the owner
   (2026-12-14, works). Shared rooms (owner 2026-12-14: "唔想一個 offline 就玩唔到", rooms always hidden with a password):
   `host [密碼]` copies the world you are in into a room world (your character renamed from `local` to your browser's
   `blockverse.uid`, `renameId`), so the room is separate from your own world; `HostSession` takes a password (`hello.pass`,
   wrong → `denied`, no retry) and broadcasts a `roster` (host, then guests by arrival). Every member keeps a copy
   (`client/storage.ts` `saveRoom` / `loadRoom`, key `blockverse.room.<code>`). When the host's link breaks, the next in the
   roster tries to join and, finding nobody, opens the room from its own copy under the same code; the rest join a few
   seconds later (`lostHost`, staggered by roster place). `join` to a room nobody hosts opens it from your copy; a host
   whose code was taken while away (`hostRoom` `onTaken`) joins instead. Branches played apart: `hello.mine` carries the
   member's own character from its copy with `Player.last` (game time of its last own action); if newer, the host applies
   the host-only `restore` action (that character only). World changes of the losing branch are not merged. UI (owner 2026-12-15: worlds and rooms are one kind of thing): the ☰ sheet lists 我的世界（單機） then 多人房間 (`roomRows`):
   開房間 / 自訂密碼… (on the room server), 加入房間… (the form; either kind), each room kept (房間 <code>, （手機直連） for
   phone-hosted ones) with 忘記, and 用手機開房（不經伺服器）; in a room: its code and password, 誰在, 離開房間. 更多 has no
   multiplayer menu.
   Room server (owner 2026-12-15, Cloudflare free plan): `server/worker.js` (plain JS, imports `dist/shared`), one
   SQLite-backed Durable Object `Room` per code (`/room/<code>`, WebSocket): the same `HostSession` with a hidden host
   player `room-server` (moved far off) whose heartbeats move time only while someone is connected; `meta` {pass, seed,
   gen} made on the first visit with `?create=1&pass=&seed=`; the world saved every 150 beats (5 min), within `DIRTY_SAVE` 5 beats (10 s) of anything a player did (owner 2026-12-18: a note was lost on coming back, as a deploy restarts every room), and when the last one leaves (owner 2026-12-15: fewer writes, lean on the free plan lightly),
   without its journal. Tested in Node with fake WebSockets (test/server.test.mjs). Deployed by Cloudflare's own Git build
   (connected to this repo: `npm run build`, then `npx wrangler deploy` reading the root `wrangler.toml`, which also serves
   dist/ as static assets) at https://blockverse.fangcunjianghu.workers.dev; `.github/workflows/server.yml` is a spare way (secrets). Client:
   `online new [密碼]`, `online <code> <密碼>`, `online server <網址>` (`blockverse.server`, else the page's own origin when the room server serves it (`servedByServer`:
   not github.io or localhost; owner 2026-12-17: a link without a user name, so a new address needs no code change), else `ROOM_SERVER_DEFAULT` in
   net.ts); the server's rooms come first in 多人房間 once a server is known; `join` serves both kinds (a code kept as online goes to the server, an unknown code is tried there); rooms are joined and opened by buttons (owner 2026-12-15: a `#joinSheet` form with 房號 and 密碼 fields, `openJoin`); a lost link just reconnects; a guest idle `ONLINE_IDLE_MS` (5 min, not fighting, sitting or in a battle) is let go (`idleOut`) so the server can sleep (Durable Objects bill wall time while a socket is open), and the next tap or command (`run` / `act`) rejoins; characters come in new or by 帶入. Map: other players are the first
   character of their name on their own colour (`playerColor`), with a key; NPCs and beasts are marked by their first character, except on a tile with a sign (a CJK glyph: shops,
   halls), which keeps it and shows a small dot. Later: optional always-on server
   reusing `shared/` and `HostSession`, with accounts.
9. Optional AI "director" (player pays): picks from predefined options within a difficulty budget;
   game must always be fully playable without AI.
10. Installable builds: Electron/Tauri, Capacitor, PWA.

## ES2 parity (owner asked 2026-12-10 for every ES2 feature; compared against taedlar/es2_mudlib cmds/std, cmds/usr)
Rule modules for these live in `src/shared/rules/*.ts` (called from `Game.rules` after the main switch).
- Done: get / drop / put (bags, `ItemDef.container`) / give (items or money, to players or NPCs; NPC reactions
  `on: "give"`), doors players build (`door` / `door_open` tiles; open / close / lock / unlock, any `key` item),
  NPC `drops` on death; things on the ground saved per tile (save v5: `ground`, `locks`).
- Done: 絕招 (`perform`, rules/body.ts): `SkillDef.performs` (level, 內力, several blows, extra hit / damage, stun,
  condition), cooldown `pfCool`; conditions (`C.conditions`: 中毒 poison, 醉酒 drunk; hurt per tick, stop natural
  healing of that pool, drunk staggers walking and lowers hitting; from beast moves, food, drink; cured by
  `food.cure`); flasks (`ItemDef.liquid`, `C.liquids`; `fill` near water or from an NPC with `fills`, drink by eat).
- Done: follow (players; chains walk along), team (both `team with`; the one who asked first leads, members follow),
  guard (a guard may take a blow, `GUARD_CHANCE`), charge (20 氣, first blow +20% hit / damage), wimpy (auto-flee
  below a 氣 percent), estimate (client view from `rules/party.ts`).
- Done: shout (everyone), channels chat / rumor (anonymous) / team, tell (any player), whisper (same room), reply,
  tune and ignore (per screen: events carry `channel` and `from`; rules/talk.ts).
- Done (rules/rogue.ts): backstab (stealth + dex vs the target's dodge; double blow and a stun), berserk (30 神, 10
  ticks: +30% damage, guard ×0.7), sneak (quiet move; `hidden` keeps aggressive NPCs off), steal (money or a
  shop item; caught → a bout), search (wild herbs by tile, `FINDS`, spent per tile for a day), identify (client
  view), study (`ItemDef.book`, needs 讀書識字), heal (醫術: mends injuries, draws poison at 30+; ES2 acupuncture).
  Teachers: 說書先生 (讀書識字, sells books), 磨勒 崑崙奴 (night; 潛蹤術, 妙手).
- Done (rules/society.ts, world generation 6): 青石鎮 gains 回春堂藥舖 (胡大夫: 醫術, medicines) and 通濟當舖
  (當舖朝奉, `NpcDef.pawn`: pays `PAWN_RATE` 60% and resells what was pawned, `Game.stock`, up to `STOCK_MAX`);
  a notice board on the square (`RoomText.board`; post / read, `Game.board`, `BOARD_MAX`); clans (`clan create`
  costs `CLAN_COST`, invite / join / leave / clan say on channel "clan", leader passes on; `Game.clans`); nick, keep /
  unkeep (not sold, not dropped with all), abandon a skill (needs its name to confirm), praise (once per player),
  finger, gain (client view of progress since the last gain). Save fields `stock`, `board`, `clans` are optional.
- 技藝 (owner 2026-12-11: building and making learnt like 武功, and "所有技能都一樣"): every skill outside fighting has
  `SkillDef.art` and sits in a family like 武功: a basic for anyone and advanced ones on it (`basic`), taught by NPCs
  (`teachesAnyone` for basics, `NpcDef.teaches` for advanced ones), raised by use with `useArt` (advanced cannot pass
  its basic, the basic gains too); the level that counts is `artLevel` = advanced + basic/2; never enabled. Families:
  巧技 (磨勒: 潛蹤術, 妙手), 水性 (蔣平, anyone; `SkillDef.swim`: from that artLevel water can be crossed, `SWIM_QI` 氣
  a stroke, trained by swimming), 學問 (說書先生: 讀書識字 → 書法, trained by posting), 醫 (胡大夫: 基本醫術 → 針灸 draws
  poison from `ZHENJIU_DRAW`, 藥理 makes medicine), 工藝 (`dig: true`, digging trains it, from `DIG_HANDY` one blow
  less; 楊老闆 木工, 張鐵匠 鍛造 / 石工, 韓彰 機關: 捕獸夾 `TileDef.trap` holds an NPC that roams onto it). `Recipe.skill` /
  `level`; recipes from `CRAFT_EXP_LEVEL` give 1 exp. 修士 arts (煉器 ← 鍛造, 陣法 ← 機關, 煉丹 ← 藥理, 符籙 ← 書法) are
  records with `cultivator: true` and `requires`; `Martial.cultivator` (仙緣) unlocks them in 修仙篇; 醉道人 teaches them.
- Later: cast / conjure (法術) beyond 符籙 with 修仙篇; ES2 mail (post office) may come with multiplayer accounts.
- Not planned: wizard commands (content is records + git), ES2 classes (commoner / fighter; replaced by 師承).

## What players of such games say (survey 2026-12-23, owner: 「可唔可能你自己做 market research 去改善內容」)
- Praised in a one-man text cultivation game on TapTap: free, no ads, no gacha; prose that reads like a novel; steady updates. Complained of: thousands of taps to
  advance, a night away that brings nothing or does harm, balance, eye strain from bare text, unclear stats for newcomers, too little to find.
- Taken from it: 靜修 (rules/away.ts): while one's own world stands still the character heals and his 最大內力 grows, 5 % of what his 內功 holds an hour, eight hours at
  most (owner: 「靜修 改為升 內力」; no 經驗, no 潛能). Next to look at: the first ten minutes, and whatever is still tapped over and over.
- Where to show it: itch.io takes browser games without review and wants generative AI disclosed. Many communities forbid AI-made work: read each one's rules, never
  hide it. Posting is the owner's to do.

## Agreed or asked for on 2026-12-25
- 難度, step two: riddles without hints and roads against time, after he has tried the fights.
- The map screens (「剛說地圖 ui 上問題都可以改善」): errands marked on the map, ink in place of flat squares, and a map of the whole 江湖. The whole map is given by an errand; without it one's own steps open it;
  some mysterious regions stay vague even then (「全地圖要任務得到，否則要自己開地圖。但某神秘地區還是要不詳盡」).
- The world itself: rivers, ranges, desert, snow and south country in place of even noise, places staying where they are; towns by rank (京城 about 31, 大城 21–25, 縣城 about 13, 村 關 寨 7–11).
  One new generation for both. Draft first: nothing of it is agreed yet.

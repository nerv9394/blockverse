# Rules of the code, worlds, languages, loading, the public world

Moved out of CLAUDE.md word for word on 2026-12-22; add new notes here, the short rules stay in ../CLAUDE.md.

## Architecture rules
- `src/shared/` holds ALL game rules, world generation, room text and command parsing. Pure TypeScript:
  no DOM, no storage, no network, no `Math.random` (use seed helpers in `noise.ts`; the client passes
  random numbers in, e.g. the attribute `roll`).
- Every change to game state goes through `Game.apply(action)`, with `Action` as plain JSON. That is what
  will travel over the network, and what the host validates. Views (look, score, inventory) only read state.
- Same seed must produce the same world on every platform. Do not change `generateTile`, `noise.ts`, a place
  record that old generations use, or the order inside wild room text records without bumping the world-generation version (`CURRENT_GEN` in
  `world.ts`; saves store `gen`, missing = 1). Journals carry `gen` so replay uses the right generator.
- Every saved world moves up to the newest generation when loaded (`Game.upgrade`, owner 2026-12-21: 「只要唔影響武功，可唔直接
  更新」, then 「我唔想留咁多舊 data」): client worlds, kept room copies and the room server (public world too, `meta.gen`
  follows). Characters keep everything; player edits, damage, regrowth, scenes, piles and locks on cells a place or road now
  covers are dropped; anyone on a closed cell moves to the nearest open one; NPCs restart at home (allies go home); the journal
  starts over and the world is marked `upgraded` (評定 no longer needs the journal, so 帶入 still works). Hence place records that
  ended at an older generation are dropped at the end of data/places.ts (older ones stay only as bases the newer copies are
  spread from), and tests build current-generation worlds. A new generation still needs `CURRENT_GEN` bumped.
- 脫困 (`recall`, rules/recall.ts; owner 2026-12-21: 「有無 recall 防止角色卡死後不能動？」): back to the 城隍廟 out of a fight,
  journey or 天劫; free whenever `walledIn` (no open cell beside you), else once per `RECALL_COOL` 1800 beats (`Martial.recallAt`).
  Chips: 更多 → 脫困, and first in the deck when walled in.
- Only tiles players changed are saved (`World.edits`); scenes are saved by tile key.
- 引導劇情 and 天命 (owner 2026-12-11: guided first steps with basic errands, enough to survive; later stories may hint
  by a character's 天命, never required, drawn at random at birth): quests with `guide: n` form the newcomer's chain
  (店小二 → 武館, 王教頭 skill goal `{ skill: { id, level } }`, 楊老闆 wood, 練膽, 錢掌櫃 → 城隍廟); `guide` / 指引 shows the
  next step (or the active quest) with where the giver is, and a 指引 chip until done. `Character.destiny` from
  `drawDestiny(roll, name)` over `C.destinies` (weights; data/destinies.ts: 平凡 俠骨 仙緣 匠心 醫者 商賈 浪子), hidden
  (owner 2026-12-11: never named to the player); its `hints` come unnamed in `guide` after the chain; reactions with `destiny` (once) let people notice it; quests with
  `destiny` are offered only to those born with it. 仙緣 opens 醉道人's early way to become a 修士 (see Progression).
- 打坐 / 吐納 growth (owner 2026-12-14: "打坐內力無加？"): `meditateStep` flows `MEDITATE_PER_TICK` + 內功/2 a heartbeat; the pool
  holds twice its maximum, and what flows in past that is pressed into the maximum at `pressCost` (3 + max/50) a point, up
  to `neiliCap` / `shenCap` (from max(effective 內功, basic 內功): a beginner with only the basic still grows), the pool staying full (XKX dropped it back to the maximum and wasted the overflow); the 瓶頸
  line is told once a sitting. The 內 and 神 bars span twice the maximum with a mark at the maximum (神 too since 2026-12-15: 吐納 seemed to do nothing).
- 神 has uses (owner asked 2026-12-11 "吐納沒用？"): a 絕招 costs `PERFORM_SHEN` 神 besides 內力; blows with 加力 wear 神 down
  and at 0 the target is 心神失守 (stunned a moment, 神 back to a tenth); `stunFor` shortens every stun by one tick per
  `SHEN_STEADY` of 神 max. 吐納 raises 神 max.
- 反震 (owner 2026-12-15): in `strike`, a blow with 加力 that lands on someone whose effective 內功 is more than `REBOUND_GAP`
  (20) levels deeper sends `jiali × min(REBOUND_MAX 1.5, (gap − 20) / REBOUND_SPAN 40)` back into the striker's 氣 (eff too, a
  fifth), the defender paying half of it in 內力 (none left, none thrown); `Blow.rebound`; a striker drained to 0 faints
  (`Game.knockOut`, also checked at the start of each round for 絕招 paths). No 加力, no rebound. Help page 戰鬥 says so.
- No hunger or thirst (owner 2026-12-11): food and drink are restoratives. 飽食加成 instead: `C.meals` (data/meals.ts),
  `ItemDef.food.meal` / `LiquidDef.meal` start one (`Martial.meal`, one at a time, a new one replaces it): regen per tick,
  `learn` % (lessons, practice, books via `mealGain`), `hit` / `dmg` % in `strike`.
- Dug trees and ore veins grow back (`TileDef.regrow` ticks; `Game.regrow`, saved; only where the world made them and the
  spot is still bare dirt with nobody on it), so iron and wood never run out near town (owner 2026-12-11).
- All content is records in registries (owner's wish, 2026-12-10: every kind of data handled the same way,
  addable and removable, nothing hard-coded). `content.ts` holds `C` = { tiles, items, recipes, races, genders,
  skills, npcs, topics, places, roomtexts, shichen, verbs, quests, reactions, socials, traits, conditions, liquids, meals, locales, destinies, weathers, realms }, each a `Registry` (`registry.ts`: add / remove / get / list / find), filled from
  `src/shared/data/*.ts` (plain records). Rules read record fields and never name a record id in code (look a
  thing up by a field, e.g. the basic skill whose `weapon` matches). `checkContent()` lists broken references
  and must stay empty (tested). A world records what it needs from content in its save (e.g. NPC states), and a
  removed record must not crash old saves (skip unknown ids). Places (`places.ts`, `data/places.ts`) are hand-made grids shown in
  worlds whose generation is in `since..until`, each with a `kind` (owner's decision 2026-12-10): `town` (fixed
  position), `sect` (拜師派系 grounds: same layout, but from gen 5 the position comes from the seed via `scatter`,
  so different seeds give different worlds) and `scene` (fixed special places). Each `World` builds a
  `PlaceLayout` (seed + gen): fixed places, then scattered ones (no overlaps), then a road (ROAD_STYLE: 官道,
  bridges over water) from the starting town's nearest gate to each scattered place's `entrance`. Use
  `world.placeAt` / `world.places.findRoom|findTile|spawnSpot|respawnSpot|gateSpot`. 青石鎮 has gen-2 and gen-3
  records; gen-4 sect records are fixed (until 4), gen-5 ones scatter; gen 6 has a third 青石鎮 record (藥舖, 當舖, notice board); gen 7 adds 臥虎溝 (scattered sect grounds); gen 8 adds 霸王莊 (a scattered `scene`: any kind may scatter); gen 9 adds 洞庭湖畔; gen 10 adds 景陽岡 and 靈臺方寸山; gen 11 adds 梁山泊 (an island: only boats, swimming or 開水犀 reach it); gen 12 adds 二仙山 and 隆中; gen 13 adds 汜水關 and 長坂坡; gen 14 adds 崑崙山 and 金鰲島 (an island); gen 15 adds 渭水, 陳塘關 and 許都; gen 16 adds 花果山; gen 17 adds 應天府; gen 18 adds 清平縣 and 祝家莊; gen 19 adds 東京校場 and 西城; gen 20 adds 赤壁; gen 21 adds 高老莊 and 火焰山; gen 22 adds 蘭若寺, 太原王生宅 and 白虎嶺; gen 23 adds 東海之濱 (蓬萊 an island) and 勞山; gen 24 adds 西梁女國 and 西湖; gen 25 adds 襄陽王府; gen 26 adds 誅仙陣; gen 27 adds 長葉林; gen 28 adds 西南山村, 酆都 and 武當山; gen 29 adds 華陰縣; gen 30 adds 海外諸國; gen 31 adds 干將舊宅 and 庸嶺; gen 32 adds 瓜洲渡口; gen 33 adds 滄州; gen 34 adds 宛市; gen 35 adds 華山雲臺峰 and 藍橋驛; gen 36 adds 臨安; gen 37 adds 蘇州閶門 (吉零國 an island) and 秦宮鳳臺; gen 39 adds 靈石礦脈; gen 40 adds 漢陽江口, 長樂村花園 and 青青世界; gen 41 adds 緱氏山, 博望坡 (with 新野) and 鄉市; gen 42 adds 淳于棼宅 and 幫源洞; gen 43 adds 開封府 and 陳州; gen 44 adds 皇城; gen 45 merges 東京校場, 開封府 and 皇城 into 東京 (21×21) and mends unreachable rooms; gen 46 adds the first interiors (大內, 開封府衙, 梁山山寨); gen 47 adds 《西遊記》's road (owner 2026-12-21: 「其實可以加場景，為何要借？」, 「唔怕大，可以慢慢去走」, 「一千格地圖也是很小」): 天宮
  (north), 金山寺 (east), and west along the pilgrimage, each further out (`scatter.angle`, a compass sector): 長安, 五行山, 鷹愁澗,
  黑風山, 流沙河, 林間莊院 (四聖試禪心), 五莊觀, 平頂山, 烏雞國, 火雲洞, 車遲國, 通天河, 金兜山, 盤絲洞, 獅駝嶺, 靈山 (~570 cells
  west); a place with `angle` takes its road from the nearest place already laid, so the stops join into one road and no
  road is laid hundreds of cells long (world building stays near its old time); gen 48 adds 《封神演義》's: 朝歌 (9×9: 九間殿, 壽仙宮, 午門,
  鹿臺, 摘星樓, 比干府, 市集, 炮烙銅柱, 軒轅墳), 女媧宮, 羑里, 冀州, 孟津, 牧野 (east), 絕龍嶺 (north), 西岐 (金臺, 相府, 陣地) and
  岐山 (封神臺) to the west; gen 49 adds 《水滸傳》's (龍虎山, 史家村, 渭州, 五台山, 野豬林, 大名府, 東溪村, 鄆城縣, 黃泥岡,
  陽穀縣, 十字坡, 孟州, 清風寨, 江州, 沂嶺, 高唐州, 青州三山, 曾頭市, 幽州, 蓼兒洼) and 《三俠五義》's (小包村, 金龍寺, 定遠縣, 南清宮);
  gen 50 adds 《三國演義》's (涿郡, 安喜縣, 洛陽, 呂伯奢莊, 徐州, 官渡, 古城, 柴桑, 檀溪, 華容道, 陸口, 落鳳坡, 巴郡, 定軍山, 樊城,
  麥城, 白帝城, 南中, 街亭, 五丈原); 長安 also serves 三國's 連環計, 汜水關 the 五關. Most are small 7×5 scenes made by helpers
  (`small` / `town` in the batch scripts: spots along the top, open ground, a road in from the south). With ~120 places a
  road's `route` marks every place's box once per road instead of asking each place for every cell (the same roads, a
  world built in ~0.3 s instead of ~3 s); then people for them (owner 2026-12-21: 「加」; no new generation, homes in those rooms): 南天門天將,
  太白金星, 唐太宗, 金池長老, 明月, 陳澄 and the night 靈感大王, 盤絲嶺土地 and the 蜘蛛精, 如來; 比干 and the night 軒轅墳老狐, 周武王,
  封神臺守者; 金老 and 鄭屠, 白勝, 武大郎, 孫二娘, 施恩 and 蔣門神, 江州酒保, 晁蓋, 盧俊義, 曾長官; 樓桑村酒保, 呂伯奢, 黃忠 and 夏侯淵,
  姜維, 麥城守卒, 孟獲; errands (askTopic): 拳打鎮關西 (kill 鄭屠, 正 15), 通天河除妖, 盤絲嶺除蛛 (three), 西天取經路 (唐太宗: walk
  to 靈山大雷音寺, minExp 50000), 軒轅墳老狐, 定軍山 (kill 夏侯淵, mortal), 七星燈 (silent night watch in the 中軍帳), 夜守果園
  (silent night watch in the 人參果園, gives a 人參果, a strong food); 定軍山 gives 黃忠的大刀 (blade 42); a second batch gives
  every one of those places someone (山神 and 土地, 法明長老, 漁翁, 銀角大王 (平頂山除妖 from the 山神: kill, three 靈芝), 烏雞國太子,
  苦役僧 and 虎力大仙 (車遲國鬥法), 小鑽風, 莊院主母, 女媧宮廟祝, 羑里獄卒, 蘇護, 孟津艄公, 牧野老兵, 包大嫂, 金龍寺惡僧, 陳琳, 史進,
  智真長老, 公人董超, 李鬼, 高廉, 遼兵, 督郵, 陳宮, 許攸, 嚴顏, 馬謖 and more); each linked from its 話本 chapter (links may now be
  keyed by chapter title); gen 38 adds no place but spreads them out (owner 2026-12-14, the map was too crowded: `SPREAD_GEN`, scattered places keep `PLACE_GAP` 20 cells apart and move further out when crowded, so the farthest stand ~160 cells from 青石鎮). Balance rule: race bonuses sum to the same
  total; anything a player can author must be checked by the shared rules.
- Traits from the description (owner 2026-12-10, reworked 2026-12-11: not a rigid keyword list; special wording may hide
  a trait, never one or two characters): `C.traits` (data/traits.ts), each with weighted regex `cues` and a `need`.
  `readTraits` scores a description (a cue counts at most twice; a cue right after a negation such as 不、沒、不算 does
  not count), shows the strongest traits reaching `need` (one ordinary word is not enough), at most `TRAIT_MAX` = 2,
  each +1 to an attribute (pools grow with them). Hidden traits (`hidden`, never named; the player only hears that they
  feel different) need cues from several `group`s, `HIDDEN_MIN_CHARS` and their `need`; at most one, kept in
  `Character.hidden`, giving a `perk` (% more from lessons, practice, books and use in some skill families or all 武功,
  via `mealGain` / `useArt`); reactions with `trait` let people notice. Decided by the first non-empty description
  (at creation or the first `describe`); later descriptions change the text only.
- Deleting the world you are in (☰, 確定？要重生) ends it with its character: you are reborn in a new world with a new
  random seed and make a character again; it is never saved back (owner 2026-12-11). Other worlds are just deleted.
- `src/client/` is the browser UI only. It turns input into commands/Actions and prints what it reads.
- Saves (`SaveData`) are versioned (now 5; v5 adds `ground` and `locks`; was 4: v3 added journal, dig damage, import hashes; v4 adds `time` and
  `Player.martial`); old saves must keep loading (`client/storage.ts` accepts 1..SAVE_VERSION).
- Time only moves with `tick` actions (heartbeat, `TICK_MS` = 2 s, sent by the single player or the host, never
  by guests). Heartbeat work (recovery, 打坐, NPCs, combat rounds) runs inside `tick`, and any "randomness"
  there comes from `hash2(world seed, game time, …)`. Runs of ticks are merged into one journal entry (`n`).
- What other players should see comes back as `Result.events` (`GameEvent`: `to` one player, `at` a tile, or
  everyone); every copy of the game makes the same events, so they never travel over the network.
- Replay must stay exact: any state change must come from `Game.apply`, and nothing in `apply` may depend on
  anything outside the game state and the action (no clocks, no randomness).
- The UI talks to a `Session` (`LocalSession`, `HostSession`, `GuestSession` in `protocol.ts`), never to
  `Game.apply` directly, so single-player and multiplayer share one code path.

## The country (world generation 54, owner 2026-12-25: 「地圖詳細度有必要改進嗎」, 「還有城鎮的大小、規畫」, then "yes" to all of it in one update)
- **Ground**: `src/shared/land.ts` reads `data/land.ts` (rivers as lines, lakes, ranges, hills, and ten regions: 西域 北地 關中 巴蜀 海濱 河北 齊魯 中原 荊楚 江南) and gives a tile for each cell, from a
  lattice of 4 cells, kept in blocks of 16. The 黃河 and 長江, desert west, snow north, paddies south, sea east. Cells count from 青石鎮's square.
- **Places**: `data/sites.ts` says where each stands (the seed moves it up to 4 cells, 1 for a large one; `PLACE_GAP` 12). Big ones are laid first, and one that finds no room takes the nearest spot.
  Roads join all of them as one net (nearest neighbours, then short cuts), and go round water and rock by cost.
- **Towns**: `data/towns.ts` is laid over data/places.ts by `growTowns`: 京城 31 × 31, 大城 about 19 to 23, 縣城 13 × 11, small places in shapes of their own. A blank in a grid lets the country show.
  Every room that was there is still there.
- **Small sights**: `data/wilds.ts`, 18 kinds (a deserted village, a grave, a ferry, camel bones), in half the blocks of 26 cells, by region; `World.wildAt`. Not protected, nobody lives there.
- **Words** by region: room text ids `tile@region` (data/roomtext.ts). The sky too: `WeatherDef.where` (rain is snow in 北地, and dries up over 西域). Only what is shown: errands ask for the weather itself.
- **Moving up** from before 54: old holes are dropped, whoever was outside the first town and not in a house wakes there, `trod` (one's own steps on 江湖全圖) starts again; arts, things, errands and the
  whole map one was given stay. Tested in test/country.test.mjs.
- Longer roads: a sedan chair goes 9 cells a tick, a horse 24 (rules/travel.ts); four more coach houses (長安, 洛陽, 大名府, 江州).
- 蓬萊 has sea all round it (tested): in some worlds one could have walked there.

## Languages (owner 2026-12-11: support multilingual, only one language for now)
- `src/shared/i18n.ts`: the text as written (zh-Hant, 台灣書面語) is the key. Code lines a player reads go through
  `tr("原文{0}", arg)` (imported as `t as tr`); arguments that are words (directions, channel names, ranks, limbs,
  attribute names) are wrapped too (`tr(d.zh)`). Never call tr() at module load (a const evaluated on import would not
  follow a language change): keep the plain word in the constant and translate where it is shown.
- Languages are records (`C.locales`, data/locales.ts): `strings` (原文 -> translation, same {n} slots) and `records`
  (registry -> id -> fields shown instead), applied by `setLocale` and undone on switching. Help pages are translated
  through `strings` too. `checkLocale` (tested) reports unknown ids and slot mismatches. The client keeps the choice
  (`blockverse.lang`, ☰ 語言) and `translatePage` puts the page's fixed words through tr(). Command words stay
  language-neutral: add a language's words to `C.verbs` / socials. Text never changes game state.
- English (owner 2026-12-17: 「可以做英文版」, all at once, names in pinyin and arts / epithets by meaning): `LocaleDef.dict`
  (原文 -> English) is looked up by `t()` after `strings`, and `setLocale` overlays every record's text fields (`TEXT_PATHS`,
  `mapText`) through it. data/locale_en.ts is generated by `node tools/i18n/merge.mjs en English` from i18n/en.tsv (never
  edit it): tools/i18n/extract.mjs cut the texts into i18n/en.todo chunks, translated into i18n/en.done (n<TAB>text); new
  code lines are found by `node tools/i18n/missing.mjs en` (tr()/t() literals the dictionary lacks) and added to
  en.tsv; i18n/en.glossary.md keeps the names and terms. Names a player types in any language are mapped to this copy's
  language by `localize` (`Game.apply` runs `localizeAction` on target / item / skill / topic / words…), so a Chinese
  name works in an English copy and the other way; a value that is already a record id (sell iron) is left alone
  (`isRecordId`). Directions joined in code are looked up as one word (西北 → north-west); `html[lang]` lets CSS follow.

## Loading
- The English of the plays (親歷, a third of the whole) is a file of its own, data/locale_en_plays.ts, written by the same merge.mjs: the lines only data/plays.ts
  says. `fetchPlays` in main.ts gets it with the plays when a book is opened, and lays it into the dictionary (owner 2026-12-27; 2.8 → 1.9 MB gzipped at the start).
- The English dictionary (1.9 MB gzipped) is not in the start-up modules: `LOCALE_MODULES` in main.ts imports
  data/locale_en.js only when English is chosen (at boot from `blockverse.lang`, or by ☰ 語言), filling `C.locales`'
  empty `dict`. The choice is kept per browser. A language switch redraws the room card, the status bar, the open ☰ sheet and the step of character creation one is at (typed name and roll kept). An open world's `PlaceLayout` holds the records it was laid from, so texts shown are read through `asShown` (places.ts), never from the laid record. A first visit
  with no choice saved follows the browser (`browserLang`; owner 2026-12-21: 「新用家會可按地區預設 default language」): any
  zh-* keeps Chinese, a language we have is used, anything else gets English; not saved until chosen in ☰ 語言.
- Copies that meet other players load every dictionary: server/worker.js imports locale_en.js at start, and the client's
  `loadAllLocales` runs when it hosts or joins a room, so names typed or replayed in English (a guest's commands, a journal
  brought in with 帶入) are understood by a Chinese host and the other way (owner 2026-12-18: 帶入 failed). A failed
  replay says which step and why (`verifyImport`).
- Changing world (owner 2026-12-21: 「換世界時 full screen」): `changeWorld(label, run)` / `curtainUp` / `curtainDown` in main.ts put
  up `#curtain` (the loading page's look, built on first use, styled at the end of style.css) before ☰'s world rows, a new world,
  rebirth and leaving a room, and while joining a room until `guestReady` (or an error / denial; never longer than 15 s);
  it stays at least 450 ms and fades. Connecting is part of it (owner 2026-12-21: 「連線中包括？現在不明顯」): a lost link keeps the
  curtain up (`reconnectCurtain`: 連線中斷，正在重新連線……, the room and the tries left, sticky, with 不等了，回自己的世界) across every
  retry until `guestReady` or the tries run out, instead of showing your own world meanwhile; a guest let go while idle gets a
  tap-to-return curtain (點一下畫面就連回去, or 留在自己的世界); the top bar's world tag reads 重連中… and pulses while rejoining.
- A full-screen loading page (`#splash`, put into index.html by scripts/copy-public.mjs from scripts/splash/: `veil.css`, `hills.svg`, `boot.js`; owner
  2026-12-18: 「長時間離開回來後先出 loading 畫面全 screen，得內容準備好再顯示」; made anew 2026-12-23) covers the page from the first moment: night hills and a
  moon that climbs with `--p`, the name, a bar and a percentage measured by the files that are in (gzipped sizes written in at the build), one of six tips, all in
  the player's language (the same rule as `browserLang`). The stylesheets stand after it in the body, so it shows as soon as the HTML is there. All modules the
  client imports are asked for at once (`modulepreload`, followed from client/main.js; the English words too for an English player). After 8 s it says the line is
  slow; 30 s without a new file, that it seems to have stopped, with 重新載入 (it still goes on if more comes); on an error, what it was, with the button. Once
  main.ts sets `__booted` (its last line) it fades out. `#curtain` has the same look (class `veil`). Build folders `b-*` never change, so `_headers` lets
  phones keep them for good.
- English UI (owner 2026-12-18): CSS under `html[lang="en"]` lets labels wrap, drops the wide letter-spacing and
  capitalises the first letter of labels and lines (not help boxes, where commands are shown as typed); NPC, place and
  quest names are Title Case in en.tsv; the status bars use short labels (`精（量表）` → E, V, S, F / Q). merge.mjs keeps
  what en.tsv says over the old chunks, so hand fixes in the .tsv stay.

## Numbers (owner 2026-12-23: yes to counting)
- https://blockverse.fangcunjianghu.workers.dev/stats: how many browsers came to the public world (site, itch, elsewhere), how far they got, how many came back on a later day, half play longer than how
  many minutes, and the last 14 days (UTC+8). server/counts.js, public world only: one row a browser under a scrambled mark (no name, no address, nothing said), 5,000 at most; the page gives sums only.
  The welcome of the public world says so. Look at it with the daily look at the 意見箱.

## Backup (2026-12-23)
- A save lives in one browser, and an iPhone may clear it (after a week away; sooner for a game inside itch.io's page). ☰ → 設定 → 備份 (`#saveSheet`, client/backup.ts): one line `FCJH1:` + base64 of the
  gzipped save, the places seen and the public world's uid and key, as a file, a phone's share sheet or the clipboard; read back from the same page, asked twice before it covers a world that is there.
  Told once (`remindBackup`), at 40 經驗. A browser that will not store says so (`saveFailed`). Whoever has the code is that player: the page says to give it to no one.

- Inside itch.io's page Safari (and any browser on an iPhone) keeps what is stored only until it is closed (WebKit: third-party storage is partitioned and ephemeral); it is not the update that
  clears it. There (`forgets`) the first page (`#gate`) is one tap anywhere that opens the same page in a new tab, since a browser opens none without a tap inside the frame (still on itch.io's server: its guidelines are against leading players off to another site), and the reminder to back up says so plainly.

- No cloud saves: a store of players' progress on the server, even locked with a code of their own, was built and not taken (owner 2026-12-25: 「我唔太想 save 咁多 private」). A backup goes only where the
  player puts it; the first step of making a character has 讀回備份 for it. itch.io's fullscreen and its SharedArrayBuffer option do not help: the game stays inside a frame.

## 公開世界 and the 意見箱 (owner 2026-12-18)
- One public world on the room server, code `public`, no password (`PUBLIC_*` in server/worker.js): made by itself on the
  first visit, seed `fangcun`, its `gen` fixed when made (the map is never updated), at most `PUBLIC_CAP` 50 people (the
  51st is `denied`). Mainly for talking: ☰ → 多人房間 → 公開世界（聊天・意見箱）runs `online public`; joining shows what it is.
  `Game.public` (saved as `public: true`) marks it. A taken name there gets a number (`Game.freeName`: test → test2, on create
  and admit, told in the reply); other worlds still refuse it. Players are known by their browser's `blockverse.uid`, so
  coming back on the same browser finds the same character under its numbered name. It takes new characters only (owner 2026-12-18):
  `admit` and the host's `import` refuse there, and joining offers only 建立新角色 (chosen when 評定 was a journal replay that
  broke with almost every update; it stays so against strangers' edited saves).
- The box on 青石鎮廣場's banyan (`RoomText.board`) is the 意見箱 in the public world, the only place for bug reports and
  ideas (`boxName` / `boxNote` in rules/society.ts; notes up to 300 characters, `PUBLIC_BOARD_MAX` 500 kept); in every other
  world it is a 留言箱 and says to use the public one. The room card shows the line under the description.
  Taps (owner 2026-12-18: 「意見箱可以有投入 button popup」): the room card has a row 意見箱 / 留言箱： 投字條… 看字條; 投字條… opens
  `#boxSheet` (`openBox`: a title field, a text box, 投進去, 看箱裡的字條, and a hint on what a bug report needs), sent straight as a
  `post` action (through the parser 「，」 and a closing 「。」 were lost). `read` opens `#noteSheet` (`openNotes`; owner:
  「read list 可以直按 popup 睇？」): the notes newest first as rows (number, title, latest status, author), a tap shows the note
  with the developer's answers under it, ‹ 返回列表 and 投字條…; `read <n>` opens that note.
  Kinds (owner 2026-12-18: 「公開意見箱可以揀留言類型：一般、bug、許願」): `NOTE_KINDS` (game.ts), `post.kind` kept on the note when it
  is one of them; the public box's form has three choices (`boxKind`), the list and the note show a coloured tag, and
  /feedback puts it before the title (`[bug] 標題`).
- People who learn (owner 2026-12-23: 「像按與玩家有新互動，作出新的反應，但下次同一個就不一定再經 AI」; 「一段日子可以再 review」; 「呢啲新資料同劇情原設要分開」).
  Something said, done or given to a person that has no written answer is noted (`Game.wonders`, rules/minds.ts); an AI is asked once and its line comes back as an
  `utter` action that every copy applies and keeps in `Game.learned`. The same or a like question then gets it at once; up to three ways of saying it are
  gathered, and after 30 days a line may be thought over. Public world: the room server asks Workers AI (server/minds.js, binding `AI` in wrangler.toml,
  `DAY_MAX` 500 a day inside the free 10,000 neurons, `PLAYER_MAX` 30 each; used up or failing, people say what they always said). A world of one's own:
  the player's Chrome AI, when on. In the public world, when the server's AI has nothing, the asker's own Chrome AI
  answers on his screen alone (`answerMe`); the world never learns it, since it could be made to say anything.
  mindtalk.ts tells the model who he is, from what the game says openly (books, what he knows, what others say of him, his place, a temper for the nameless) and
  checks the answer (`checked`: Traditional Chinese, length, banned names). Kept apart from the story: own store (`learned` in the room's storage,
  `blockverse.learned.<seed>` in the browser), never in a save, never before a written answer, shown with a ✧ AI badge, gives nothing, never fed back as fact.
  The mood (`MOOD`, owner 2026-12-23: 「按機率觸發，可能 10 次先有一次」, 「禁玩家特意觸發，決定咗會維持一段時間」): whether someone has more to say to a player is
  drawn once for the two of them, one in ten, and held half an hour whatever is asked, and good for one answer only (`Game.spent`, saved; 「抽中咗就只有嗰一下，否則會被洗」); otherwise he tells what he learnt
  before, passes the time of day (data/smalltalk.ts: eight everyday matters, a written answer for each of the five kinds of heads), turns to a topic of his own,
  or shrugs (`SHRUGS`, `NO_IDEA`). Nine times in ten this is what a player hears, so it is worth writing well. Nothing on the screen or in the help says who is in the mood or how to bring it on.
  Whoever was spoken to within the last minute does not wander off (`inTalk`).
  No draw for a player's own Chrome AI (owner 2026-12-23: 「如果係 chrome ai，無 10 次才 1 次的限制」): his own world opens with `free` (`Game.mindFree`), and in the
  public world it answers, on his screen alone, whatever only got small talk or a shrug (`Game.shrugged`, events marked `idle`).
  Speed (owner: 「the ai response need long time」): a session that has read its rules waits (`voice` in client/ai.ts) and each question goes to a copy; the question is short
  (`promptSmall`), one language, plain words not JSON (`plainSaid`), and shown as it is written (`glimpse` holds back what may not be said). The first question of all also waits for the model to be loaded, so `aiWarm` asks a word
  beforehand (on waking, and on starting a talk after a minute's rest); 「想了想……」 (`pending`) stays with the seconds until the answer comes. After a reload `wakeAi` tries
  until it answers (every few seconds and at each tap); the switch is the player's wish and only his tap turns it off (a failed start used to be written down as off). Chrome's model is not made for Chinese (en, ja, es, de, fr), so `checked(…, small)` is easier on it, it is asked a second time if the first was quick (`ownThought`), and ☰ → 設定 tells how many answers came
  and why the last one did not (owner: 「好像沒觸發到 chrome ai」); a person's menu offers ✧ 開 Chrome AI while the browser has it and it is off.
  Who knows whom (owner 2026-12-23: 「華佗、關羽好像不認識，有方法連繫人身嗎」): data/ties.ts, 111 pairs by hand, a line each way with its English; `AKA` holds other names. rules/ties.ts:
  `mentioned` finds the person in a sentence, `answerAbout` answers (a tie; else from hearsay, by book and kind of head), `letFall` lets one in five idle lines be of a friend, `tiesFor` tells
  the AI. A person's menu has 問起別人…. Bonds have a kind (`Rel`: sworn, kin, love, master, lord, friend, foe, odd) and may join many (`CIRCLES`: 五鼠, 蜀漢,
  截教, all of 梁山 by tag; `AT_WAR`); `relation(a, b)` takes a tie first, then the closest circle. Word gets round (`spread` in rules/kin.ts): a deed worth 4 or more reaches up to ten bound to him,
  one step, by `SHARE`, an enemy the other way about; hearsay alone stops at 30 and -60, is remembered as `heard`, and the player is told who heard.
  What liking does: a friend (20 up) sells a tenth cheaper and his lessons cost a fifth less 精; a grudge (-20) a fifth dearer; at -40 he will not teach till one makes amends (`priceTo`, `spurned`). A new story person: add his ties there (test/ties.test.mjs checks them).
  Talk (owner 2026-12-23: 「我想要 AI NPC 互動效果，其他無必要」): ⌨ 聊別的 starts a talk (`talkTo`), all that is typed goes to him until one walks off, taps 不聊了
  or gives a plain command. The last three exchanges (`Game.talks`, 5 minutes, never saved) go with the question; one that leans on them (`say:`) is answered for
  that talk alone. The model may let someone standing by put a word in (`by`, only who is there) and says how the words were taken (`mood`): -30 to 15 of
  liking at most. Hear the real model: /learned/try?n=0 to 15 (fixed questions, each asked once a TRY_VERSION; raise it after changing the prompt).
  Review: https://blockverse.fangcunjianghu.workers.dev/learned lists every line as `npc|key`; put bad ones in data/unsaid.ts. A good one may be written into the
  story by hand, only if the owner says so.
- One rule for people and players (owner 2026-12-23: 「npc 要同玩家一樣，玩家離線可以成為 npc」; 「每個 npc 會否有一個獨有的 ai memories，小型就可」), rules/kin.ts.
  `Game.lives` (in the save; C.npcs is never changed): each person's last 8 memories of players, a liking from -100 to 100, up to two arts players taught
  (`teach`, 20 level and 5 潛能) practised daily within what his experience holds; `exam` tries him. A friend and an enemy get learnt answers of their own
  (`@+`, `@-`), and 「你記得我嗎」 is answered from memory (`own:` lines, never kept). Meant to be killed, a person takes his strongest arts, more 加力 and his
  best 絕招 (`lastStand`; 「npc 如有面對殺會組最強招式」): against an equal it costs some 20 to 40 points of the odds, one step stronger still wins.
  Offline players: after AWAY_FADE a player becomes one of the townsfolk (`Player.stand`): talked to, sparred with, given things, never killed, robbed or teamed
  up; 7 days, 20 at once; `news` tells him on coming back; `stand off` fades as before. As ids are seen by all, each browser has a secret (`blockverse.key`,
  `HostSession.keys`, never sent to anyone, stored apart from the save), so nobody can come in as someone offline.
- Which kind of world (owner 2026-12-18: 「公開、私人、offline 畫面有明顯不同」): `body[data-world]` solo | room | public, set in
  `updateStatus`; a tag in the top bar (`#worldTag`: 單機 gold, 房間 <code> blue, 公開世界 jade; tap = the ☰ sheet) and the top
  bar tinted with a coloured line across the top for a room (blue) or the public world (jade); 連線中 left the clock.
- Claude reads it at https://blockverse.fangcunjianghu.workers.dev/feedback (plain text, one note a line: #id, author,
  title, text) on a schedule, fixes what is clear, and answers in src/shared/data/feedback.ts (`FEEDBACK_REPLIES` by note
  number: status 已收到 / 修好了 / 會做 / 考慮中 / 不打算做 / 問清楚, date, text). In the public world `read <n>` shows the replies under
  the note and the list marks each note with its latest status, like comments on an issue.

## Review tools
- `node tools/fuzz.mjs [steps] [seed]`: a monkey at the buttons, two players doing random and nonsensical things anywhere, looking for
  exceptions, broken numbers, unfilled words. It found (2026-12-22) that a hand-made count of "x" left NaN things and money:
  `soundAction` (game.ts) now refuses any action whose numbers are not whole and finite or whose words are not strings
  (or name Object's own). A new numeric or word field of an action must be added to its NUMBERS / WORDS. test/hostile.test.mjs.
- `node tools/playquests.mjs [id prefix…]`: plays errands through the real rules (ask, meet the conditions, do it, report), one fresh world
  each; run it on every new batch. With no argument, all that hide behind a word (~2 min; the four it lists need a family, a destiny
  or a fifth asking, which it does not set up). Sieges are only offered, not fought.
- `node tools/bosses.mjs [id prefix…]`: win rates against the foe of each kill errand by experience, beside its `minExp`; open an errand
  where the odds are about a third to a half.
- English 你: `asYou` (english.ts) puts You / you / your in a line written about $N, with its verbs agreeing (You leap back).

## Commands
- `npm install` then `npm test` (tsc into `dist/`, then `node --test test/*.test.mjs`).
- No bundler: imports use `.js` extensions so tsc output runs directly in the browser.
- Pull requests run tests in GitHub Actions; pushes to `main` deploy `dist/` to GitHub Pages
  (https://nerv9394.github.io/blockverse/, for testing; the public link is https://blockverse.fangcunjianghu.workers.dev, owner 2026-12-17: no user name in it).

## World generation 55 (2026-12-25)
- One seam of iron (`LODE` in data/wilds.ts, placed by `World.lode`) 14 to 30 steps from the first town in every world, on ground one can walk to: in the usual world the nearest was 92 steps off. Tested on 40 seeds.

## World generation 61 (2026-12-29)
- 流沙河心 (data/drifts.ts), an interior behind the east end of the bank of 流沙河. Last in the list, so nothing else moves (tested against 60).

## World generation 60 (2026-12-29)
- 斜谷棧道 (data/planks.ts), an interior behind a new door in the rock of 斜谷. It comes last in the list, so no other place or interior moves (tested against 59).

## World generation 59 (2026-12-25)
- Eight places for the ten shorter books (data/books.ts). `SagaDef.tales` marks those books: listed under the five long ones, and not held to fifty chapters.

## World generation 58 (2026-12-25)
- The 47 places of the later episodes (data/episodes.ts), nine by seven cells each, in three shapes. A chapter written later carries `since`; on moving a save up, `movedOn` (rules/saga.ts) keeps every
  reader at the chapter he had reached. Whoever had finished a book has finished it still, and can open the new chapters in the list.

## World generation 57 (2026-12-25)
- 柳堤村 by the lake south-west of 青石鎮 (data/flood.ts). It is for people of 1,000 經驗, so its spot was chosen in twelve worlds for having no aggressive creature's home within nine steps (tested in tale.test.mjs):
  west of the gate, where it stood at first, 窮奇 (60,000) lived three steps from the ruins.
- Walking by itself (`pathStep`, main.ts) now passes two steps clear of whatever attacks and has more than half one's 經驗, if there is a way round.
- Tests: `--test-force-exit` made a child process leave before all its results were read, and up to 38 of 277 tests were silently not counted. Only test/minds.mjs, whose timers never end, runs with it now.

## World generation 56 (2026-12-25)
- 北海 (snow), 莫賀延磧 (desert), 桃花溪 with 桃花源 behind a door in its hill: data/letters.ts. `PlaceDef.alone`: no road is laid there. 桃花溪 is not on the old man's map and nothing says so (`blank.hidden`).

- `GUEST_ACTIONS` / `HOST_ONLY` (protocol.ts): every action stands in one of the two (tested). Until 2026-12-27 a guest, so everybody in the public world, tapped 話本, 法寶, 僱用, 車馬, 釣魚, 渡船 and the like and nothing came of it.

# The screen: layout, buttons, map, scene card, notices, pictures (later paragraphs replace earlier ones)

Moved out of CLAUDE.md word for word on 2026-12-22; add new notes here, the short rules stay in ../CLAUDE.md.

## UI
Mobile first (reviewed 2026-12-10 on an iPhone: the log must keep most of the screen). Menu layout (owner 2026-12-14: "buttons
should be well organised and redesigned", then "pop up or scroll, too many buttons"): 眼前 is ONE row of chips that
swipes sideways (看, the people here, what can be done right now; `setChips(list, true)`); every other menu opens in the
button area only, never over the text (owner 2026-12-15: 按鍵維持在按鍵區; `placePopup`: fixed over the buttons and the dock,
or over the map while it has their place; it scrolls inside; the ☰ and join sheets take the whole screen,
`placeSheet`, owner 2026-12-17; the ☰ sheet is three cards, worlds / rooms / settings, owner: 「ui 要執一下」: each world a row with its seed and who
lives there or when last played (`whenText`), the current one lit jade; the new-world field in the worlds card; 開房間 and 加入房間 side by side, the rarer ways small under them) (`#popup`: a header with the menu's name as the way back (`menuTitle`, from the chip that opened it) and ✕, then a
3-column grid; a label over six characters spans two; … opens a submenu and shows ›; people green, fighting red); a
one-off command closes it (run → showMain), menus that re-open themselves stay. A fixed dock at the bottom (眼前 / 去 /
武功 / 背包 / 更多: `openTab`, the open tab lit, tapping it again closes its menu; 更多 holds 狀態 氣血 任務 指引 建造… 說明
and the typing bar switch). An empty menu does not pop up. Top (slimmed 2026-12-17, owner: 「header 可以佔少 d 高」: 36px controls, 12px gauges, 30px tabs): menu, name + rank,
時辰, map toggle (清屏 left it, owner 2026-12-17: 「清屏還有必要？history 同聊天分開清？」: the 記錄 and 聊天 pages each have a 清除 on the tab row, `#tabClear`, clearing that page only; `cls` still clears 記錄); a thin 精/氣/神/內力 bar line with the numbers on the bars (tap = hp). Middle: two pages, 江湖 (the text log; people in a room are
tappable lines; 清屏 / cls clears it) and 聊天 (what players say, shout, tell and channels, with times, kept per world
in localStorage, unread badge; never cleared by 清屏; typing there talks on chat, a leading / runs a command). Below
the text one deck, the same height always, with everything in sight at once (owner 2026-12-24: 「地圖同按鍵切換還是很煩，可以同時顯示嗎？方向鍵可以拆開」;
before that the map and the buttons took turns, and a joystick stood by the map): what to do now, under it the four doors, and on the right the arrow keys (`#pad`, laid out as on a keyboard: hold to keep
walking, slide from one to another; a shut way is dimmed, `markWays`). The small map (`#minimap`, 7×5) stands in the upper right corner beside the tabs and the name (「地圖放右上角可行？」), and a tap on it opens the large one. On a phone a drag that begins anywhere on the page walks too, with a ring under the finger (`#ring`; owner 2026-12-24: 「要方向鍵，有無可能好似有 d app，隨意一個地方拉？」): a tap is still a tap,
and where the scene is longer than its place a swipe scrolls and a finger held 170 ms first walks. A fight and the chat need no ways and take
the whole width (`walking()`, `layoutNav`). ☰ 小地圖 puts it away (`blockverse.mapside`); ☰ 方向鍵 does the same for the arrows (`blockverse.pad`). The dock's 地圖 (or `map`) opens the large one (`#bigmap`, 13×9, `bigMap`) as a menu. Tapping a
square walks there by itself (client BFS over walkable tiles, a fresh path before each step, each step a normal move;
any other command stops it; tap yourself = look). Below, at most three rows of chips, then the command input. Chips are the everyday way to play (owner 2026-12-11: typing
only for the unusual): fight, people (one by name, or one 人物×N… chip opening them all, `peopleChips`, owner 2026-12-16), 任務/指引, 撿, a medicine or food when hurt or tired, 打坐 / 吐納 once 內功 is
learnt, 挖… beside something to dig outside town, one ↻ chip (owner 2026-12-16) that opens the last five commands run, newest first (`historyChips`; `history`, `HISTORY_MAX`, kept per
browser in `blockverse.history`; walking and looking left out), then 看 武功… 背包 狀態 建造… 說明. 武功… holds every martial setting by taps (技能, 氣血, 練功… ×5/10/20, 激發… (one chip per basic showing what it uses, opening its own choices with ✓, 全部激發 and 不用; owner 2026-12-16), 打坐, 吐納,
加力…, 運氣, 絕招…, 逃命線…, 停); 背包… lists what you carry (拿著 / 穿著 marked), and each item opens its own chips (吃/敷,
喝, 裝水, 拿在手上/收起, 穿上/脫下, 讀, 放在地上…, 拿出/放進 bags, 給…, 賣給, 放下, 保留, 鑑定) (owner 2026-12-11: items,
equipment and martial settings never only by typing). Getting about by taps (owner's playtest 2026-12-13, birth → a 武功 learnt and a weapon wielded): Newcomers are helped, the rest is for
finding out (owner 2026-12-13): 帶路 and its which-way-how-far only for the 引導 quests; 去… offers only spots you have
been to (`markSeen`, kept per world in `blockverse.seen.<seed>`). 去… lists the
named spots of the nearest place (`PlaceLayout.landmarks`: rooms of few cells; who stands where is not shown) and other places
(their own lists), and walks there; 帶路→X walks to the guide's target (`guideTarget`: the quest's kill / visit target
while unfinished, else the giver; else the next guide giver), and 指引 says which way and how far (`bearing`). Walking by
itself prints one line of room names (小巷 → 武館) and the full room on arrival. Hints, not answers (owner 2026-12-13: finding things out is part of
the game): before any 拜師, 武功… only says masters exist and to ask 王教頭, never who or what they want; an empty
裝備… and the end of 指引 point to 張鐵匠's errands (送鐵 pays a 鐵劍) rather than money; the end of 指引 also says money lies out
of town and 店小二 ~發財 (shown topic) tells of 懸賞, 押鏢, 賣油 and a ship of fruit without saying where (owner 2026-12-16). 裝備… holds weapons and armour. ↻ shows the label of
the chip that ran the line. Every submenu puts ‹ 返回 first; when chips overflow three rows the last row fades (`chipsMore`) to show
there is more to scroll. A person's menu with more than 10 chips folds into 買賣… / 學藝… / 問話… (`npcChips(n, group)`,
the group stays open while you tap in it); 去… lists gates last. A line that is not a command (a riddle's answer, 叩樹三下) offers
說出來 / 做出來 chips (say / emote it); a person's 問話 ends with 問別的… (only where people have no thoughts of their own; else ⌨ 聊別的 alone) (opens the typing bar with 問<name>, for words
heard elsewhere); 任務 lists 江湖奇遇 done and how many more this world holds (never which); counts like 三下 repeat only real commands, never say or emote. The ▾ button tucks the
typing bar away (`blockverse.typing`), giving the strip more height; a ⌨ 打字 chip brings it back. The map fits as many odd rows as hold ~24px squares (five in
the usual strip).
Buttons and menus tidied (owner 2026-12-17: 「button list 我想再執，ui ux 還是太差，menus 也是」, details left to Claude): the deck is a
grid of `DECK_SLOTS` 8 equal buttons (4 × 2): what the moment calls for first (fight, 帶路, 撿, 吃, 打坐 / 吐納, 搜索, 挖…, 釣魚),
then the everyday ones (去…, ↻ recent, 練功…, 狀態, 技能, 看) so it is never half empty; more than fits goes under 其他…. People are
met in the room card only (no 人物 chip; in a fight the foe keeps one); quests moved to the dock. The dock by use: 武功 / 背包 /
任務 / 地圖 / 更多 (去 is in the deck; the 地圖 tab is lit only while the map shows, the others while their menu is open). A menu is a
sheet rising above the dock (`placePopup`: as tall as its choices, at least the button area, at most 65% of the screen; nothing around it is darkened, owner 2026-12-17: 「button mode 嘅 popup 暗」:
a brighter face, a gold top edge and a shadow only), with an optional note line on top (`popNote`, set before `setChips`: money in 背包, the errand's goal in 任務); the notices and the fight panel are lifted above an open sheet (`liftLive`; owner 2026-12-17: 「下面按鍵會擋 promote，click 完唔知發生咩事」). 任務
lists each errand (✓ when done) opening its goal and 放棄, then 全部進度 and 指引. The typing bar is tucked away unless chosen
(`blockverse.typing` = "1"), but always shown while making a character, its ▾ hidden there (owner 2026-12-17: in a new world it could be hidden and never come back); in play 更多 → ⌨ 打字 brings it back.
Buttons with an order to them (owner 2026-12-22: 「button 還是沒有條理，不好用」; this replaces the deck and menus described above). The faults were:
the same button moved about, the same thing stood in two or three menus, looking / doing / setting were mixed. Now `deckChips`
is two rows of `DECK_COLS` 4, each with one job: above, 此刻 (`mainChips`: only what this moment calls for, a red one two places
wide so its words are never cut, overflow under 其他…), its empty places filled with what you just did (↻, `canAgain`: only what
can be done again here); below, four that never change place (`footChips`): 去, 動手 (`handChips`: pick up, search, fish, dig with
what lies each way, make), 休養 (`restChips`: medicine, food, 運氣, with how you stand on top), 練功 (`practiceChips`: 打坐, 吐納,
突破, each art ×5/10/20); in a fight 運氣, 療傷 (the best medicine or food), 加力, 逃走 / 停手; one that can do nothing is dimmed and
says why. No button stands both here and in a dock menu: 武功 = 看 / 設定 / 施展, 背包 by kind, 任務 = 在辦 / 查看, 更多 = 我 / 幫忙 / 遊戲.
Every menu is in titled parts (`sec`, a `.sec` row; nothing when empty); a person's: 找他辦事, 問話, 學藝, 買賣, 其他 (blows last and
apart). A menu opened straight from the dock or deck shows no ‹. When adding a button, put it in the one part it belongs to.
What a tap in a sheet did stands on its note line above the menu's own line, and its notice is then dropped (told once).
Making a character is one card in the room panel, a step at a time (owner 2026-12-17: 「new character ui 怪怪，ui ux 唔好」, and a
screenshot where the last world's buttons lingered under the name question): `wizCard` shows the five steps (名字 種族 性別 天賦
外觀) as a progress line, a question, a hint, an error line (`wizErr`) and the step's own input (`wizField`, with 下一步 / 略過)
or big choices (races with their hints, a 4 × 2 grid of attributes, high green and low red, 重擲 / 就這樣); the typing bar, the
history and the deck are hidden meanwhile (setChips clears the deck while not playing). Lighter (owner 2026-12-17: 「但好像很暗」):
the creation card fills the page over a day landscape (a band like a room's), the controls hidden; the page rows are pinned by
`grid-row` so a hidden status line or controls leave no dead space; the base colours were raised (--bg #1d1813, --panel
#282119, brighter --muted and --line, lighter controls, chips and menu veil).
Playtest 2026-12-17 (owner: 「test 各條成長 path，從 create 人物開始，睇有無 ui ux 問題，仲有遊戲性和平衡度」): arriving where 帶路 led puts
that person on a button of their own in the deck (`{name}…`, the room card's turning name line may be showing someone else);
接任務 and 交差 close the person's menu so the 帶路 they bring shows; lessons read 學基本拳腳 3 and say why they stop (・經驗不足 /
・師已盡, greyed); a person's menu and its 學藝 / 買賣 / 問話 sheets carry the person's name as title. 大蛇 (respawn 900) and 龐昱
(2880) had no respawn and came back every 90 ticks with 1000 / 3000 exp. Balance tools: tools/fights.mjs (`node tools/fights.mjs`, blow-for-blow
win rates by experience tier, the game's own `strike`) and tools/pace.mjs (hours per rank by fighting alone); then the balance pass (owner: 「去到後期慢好正常，但應該係次方級，最後兩段佔大部份時間」, 「應該要 within 一個 total max and min」,
「其他可以按 suggest 收」): a player's pools grow with experience as NPCs' do (`growPools` each heartbeat: 氣 +√exp, 精 and 神 half
of it; `Martial.grown` keeps what was given, so a death takes none back); `pressInto` keeps the leftover short of a point for the
next sitting (it was thrown away, so once a point cost more than one sitting's 氣 or one 靈石, 真元 stuck near 4850); NPCs from
`NPC_MASTERY` (50000) experience fight a plain basic with no art enabled in full (enabled on itself, as a player's special at the
same level), so bosses match their experience while beasts and bandits below keep the half; five 《山海經》 beasts fill 一流 →
宗師 (窮奇 60k w28, 蠱雕 90k s32, 諸懷 120k n36, 猙 180k e40 night, 馬腹 260k n44); realms re-spaced (元嬰 4400, 化神 9500, 渡劫
20000, 飛升 43000) so with growing pools each major realm takes ~3× the one before (≈1, 2, 5, 14, 41, 137 h; 化神 + 渡劫 ≈ 90%);
new characters roll attributes whose total stays in `ATTR_TOTAL_MIN`..`MAX` (120–128 before the race; `create.total`, so older
journals replay their old rolls) and the card shows the sum. Fights by tier and hours per rank after it: 三流 2 h, 二流 3 h, 一流
12 h, 宗師 40 h by fighting alone.
The room card follows what changes where you stand (owner 2026-12-17: 「npc 走了沒更新」): `hereSig` (who is here, other players,
the pile on the ground) is checked after every heartbeat and every action; a change redraws the card quietly (`showRoom(true)`:
no fade, no copy into the history, scroll and an opened people list kept). A tap in an open sheet shows its answer on the sheet's
note line (owner 2026-12-17: 「click 了不知道學了，字看不到」): `out` keeps the last good / err line as `sheetResult` and the sheet,
re-opening itself after the tap, shows it within 4 s (`.popnote.result`, a jade edge that flashes).
The 聊天 page has its own buttons (owner 2026-12-17: 「切了去聊天，button 改聊天專用」): `showMain` shows `chatChips` while the page is
open (閒聊 說話 謠言 隊伍 幫派 喊話, the chosen one ✓, 私訊… a player online, 回覆 the last teller, 頻道開關… toggles each channel,
回江湖); what is typed there goes where `chatTo` says (`chatSay`: channel / say / clan say / shout / tell), the placeholder says
where; the typing bar always shows on that page; a leading / still runs a command.
Start-up (owner 2026-12-17: 「有時 reload page 冇字，只有外殼」): `public/_headers` tells Cloudflare never to let the page, `/` and the
manifest be cached (an old index.html pointed at a build folder that was gone); a watchdog in the page (scripts/copy-public.mjs)
shows 方寸江湖沒有順利載入 with the first error and a 重新載入 button if main.ts has not set `window.__booted` (its last line) in 8 s.
Talk is one plain line (owner 2026-12-17: 「mud 好像有 bug 可以 hack channel」): `oneLine` (game.ts) strips control and format
characters (line breaks, bidi overrides, zero-width) from say, emote, shout, channels, tell, clan talk, nick and the host's
relayed chat (kind only say / emote); fixed tables read by a key from an action go through `own` (channels, travel; a `dir` must be
one of DELTA's), so constructor / __proto__ cannot pass; names refuse brackets, quotes, colons and invisible characters (a name
like 【閒聊】展昭 forged a channel line); a guest action that throws is answered 做不到 instead of bringing the room down.
Doing things from the map (owner 2026-12-17: 「基本動作點地圖自動執行，唔使切」): tapping yourself opens 眼前 as a menu over the
map (`hereMenu`); holding a square `MAP_HOLD` 450ms opens `squareMenu` (走過去, 挖這格 beside you outside town, 看那邊
described by the client). A tap on a square that cannot be reached says so and, if digging would get there, that a second
tap digs the way (owner: 「過不去但再按同一位置可否自動行 dig」): a second tap on the same square within 10s (`digAsk`) starts
`digWalk` (`digOn` in `carryOn`: `pathStep(…, dig)` treats `diggable` ground — outside towns and places, hardness > 0 — as
open; steps where it can, `dig <dir>` where it cannot, up to `DIG_WALK_MAX` actions; any other command or a failure stops it). People are met in the text, not on the map (owner: 「人物在文字那邊已可揀，應更多利用文字欄」):
the scene card's parts are taps (`tapRow`, `.tapword`): people pills, each exit named by where it leads (北・石板路, walks),
things on the ground (撿), details (look).
Scenes apart (owner 2026-12-17: 「場景跟其他輸出更有條理分開」, 「history 分開，場景基本上不會再看」, 「舊場景不應互動」, then 「太多
overlap」): the room you stand in lives in its own panel `#scene` (`.scenebox`, above the log, at most 60% of the text area,
solid, scrolling inside); `showRoom` rebuilds it each time (`sink` makes `out` write into the card), so old rooms never stay
tappable. The painted `.band` is carried from the old card into the new one, and only the words fade in, only on reaching a room of
another name (owner 2026-12-17: 「每行一步場景會閃一下」). Inside (CSS `order`): exits named by where they lead and things on the ground first; then the description
clamped to two lines (tap to open; sky and surroundings show only when opened); people right under the room's name (moved from the foot, owner: 「人物放上面比較好，不易被擋」, so notices never cover
them): one or two as pills, more as one line (`.folkline`, 「此處 5 人：」) with the first two names and 還有 N 人 ▾, standing still since 2026-12-23 (they took turns, and a tap at the turn met the wrong one: 「按華佗但是問的是胡大夫」; tap the name to meet
them, ▾ opens all as pills, tapping those folds back) (owner: 「人物一多就不好看，壓下面像 promote 一行跳，要睇再打開」). Nothing is
painted behind text one reads without a veil: the landscape, sun / moon and weather live in the card's `.band`, now the whole
card's background (owner: 「看不到時間變化圖」, then 「全背景好 d」): sky coloured by the hour (day blue, dawn and dusk orange to
red, night dark with stars), the gold-ink hills spanning its whole width at its foot (`background-size: 100% auto`; owner: 「背景是否沒有 fit？」), under an ink veil (`.band::after`, light at the top, .6 where the words sit; owner: 「還是什麼都沒看到」, then 「字 contrast 有點弱」: lighter grey lines, a firmer text shadow) thinnest at the top where the
sky and the sun or moon show (the old
`.views::before/::after` backdrop and `#fx` are switched off). Tapping the title folds the card (`blockverse.fold`). Three tabs (owner 2026-12-17: 「現場文字只要 popup 剛發生，like message；
show all 或者去新 tab 睇，tab 加 history」): 江湖 = the room panel (taking the whole page: the card fills it, the description, sky and surroundings show whole, the
people line sits at the card's foot; owner: 「為何場景卡不全高？」) with notices floating over its foot (`#live`, `liveMode`; owner: 「不佔位置，
顯示 2 秒後消失，一次最多 3 個，打殺可以更多」): `mirror` copies each new line as a notice that fades after `LIVE_MS` 2s (a long line
up to 5s; ×1.5 in a fight), at most `LIVE_MAX` 3 (`LIVE_MAX_FIGHT` 6 while fighting or in a battle); a table or a long page you
asked for (`.box`, over 120 characters: 狀態, 說明…) stays (`.stay`) until tapped or your next command (`freshLive`); notices sit on one solid tray
(`.live:not(:empty)`) so the room's words never show between them; echoes and walk markers are not shown as notices; in a fight (`fightMode`, `body.fighting`; owner: 「戰鬥一個個 promote 好難跟」) the notices
become one steady 戰況 panel in the lower half (`FIGHT_LINES` 40, no fading, your commands do not clear it), lingering
`FIGHT_LINGER` 4s after the fight before clearing; while it lasts the top bar, the status line (a pulsing red rule), the
clock, the open tab's underline and the room card turn red (owner: 「戰爭接狀態變色」); 記錄 = the whole history `#log` (reached by its tab only; no extra button taking room, owner 2026-12-17); 聊天. Blows are set apart by side (owner 2026-12-17: 「敵我的形容文字打時應該不同，招式、狀態、主要字眼要特顯」): `GameEvent.side` ("me" own blow / "foe" a blow on you, set by `fightText`) → `outBlow`: yours lean left with a gold edge, theirs right with a red edge; inside, the move's name 「…」 bold, the wound (結果…) warm, a dodge or parry jade, the big moments (見骨, 心神失守, 反震…) bold red, and the state left (看起來…) coloured by `healthWord` level. Lines rewritten in place go through `setLine`
so both copies follow. Before a character exists (making one) 江湖 shows the history itself. The history
(`#log`) keeps everything, rooms too (owner: 「記錄可以所有都包入去，連場景」): each room shown is copied in whole as a still card
(`.scene.past`: no band, nothing tappable, full description, all the people listed); plain steps are not echoed. It stays at its end unless the player's own finger or wheel scrolled it up (layout changes never
unpin it). Speech (a plain line with 「 near its start, `.speech`) and NPC lines carry a jade bar; notes stay small. 清屏 clears
the history only.
Look (owner 2026-12-17: 「UI 十分吸引」, 「圖像功夫」): a lamplit scroll at night. style.css ends with a paint-only theme (same
boxes and heights, so `layoutNav` measures the same): serif narration (`--serif`), the rank a cinnabar seal, gold-ink gauges,
lacquered chips, a gold hairline over the trays, the newest line inking in. Pictures are SVG drawn by `tools/make_art.py`
into `public/art.css` (data URIs; edit the script, never the css); art.css goes into the per-build folder like style.css (a phone kept an old copy), and the card picture is written as a plain `background-image` rule, not only through `var(--art-backdrop)` (owner 2026-12-17: nothing showed on his iPhone); each kind of ground has its own landscape (`lands` in make_art.py: mountain, water lake and boat, town roofs and pagoda, hall, temple on a hill, field with willow and hut, cave arch and fire, shop street with lanterns and a porter's pole and baskets (a cart read as a car, owner 2026-12-17), road winding off, and (owner 2026-12-17: 「城的唔同地方同野外唔應該唔同背景？also 山、森」) forest, the town square with its banyan and board, a town street, the city gate); the town pictures (town, street, shop, hall, temple, square, gate) are drawn with real buildings (owner 2026-12-17: 「場景畫太差，似墓多於城，可否成熟 d？」): `building()` gives walls with columns, a door and lattice windows, a hip roof with a straight ridge, concave slopes and corners sweeping up (`roof_path`), ridge ornaments, storeys with a rail, shop signs and lanterns, in three depths (`tone`: far pale, middle, near solid with ink detail); `pagoda`, `wall` (with battlements), `tree`, `ground_line` beside it; then (owner: 「太複雜…水墨風格，簡單線條」) replaced by ink-wash line pictures: `ink()` with pale brush `stroke`s, one soft `wash` (blur) for the land, `house` (one roof stroke with upturned ends, a ridge, two wall strokes), `tower`, `willow`, `pine`, red `lantern` dots; most of the picture left empty. The detailed `building` helpers stay in the script unused. Then (owner: 「還是不行，你可以參考別人畫畫 or 技巧」) all thirteen are painted by `shanshui(kind)` with the painters' techniques: `Pic.brush` (a Catmull-Rom stroke whose width swells and thins like a pressed brush, edges roughened by an feTurbulence / feDisplacementMap `dry` filter), `wash` (graded fill fading downward, 分染, softened by the `wet` filter), `mist` (blurred band), `range_` (rounded overlapping peaks, only the summit brushed so crests never cross, moss dots 點苔), ink tones near-bright to far-pale (`TONE`, 墨分五色 / 三遠), and `roof`, `pagoda`, `pine`, `willow`, `ripples`, `boat`, `figure`, `lantern`, `wall`; most of each picture is left empty (留白). Compositions are off-centre (owner 2026-12-17: 「背景圖唔好太對稱，要配合 UI」): one corner holds the weight (the Southern Song 'one-corner' way), the rest is mist and empty, the middle stays quiet behind the words; mountain, field, road, town, shop, square and gate lean left, the others right (`left`, `X` mirrors x). The city scenes follow the city scrolls (owner 2026-12-17: 「城可以參考城市圖」, after 《清明上河圖》: seen from a little above and to one side, every house turned the same way, 散點透視): `city(kind)` with `oblique` houses (front eave running up the street, ridge behind, both ends upturned, a wall and door), `rainbow_bridge` (虹橋), `person` / `crowd`, `donkey`, `parasol`, `wine_flag` (酒旗); street = a market street climbing from the bottom left with a crowd; town = the river, a 虹橋 and boats, houses on the far bank; gate = the gate tower on the road in, a wall, a string of donkeys; shop = a shop front with its awning on poles, a wine flag, a parasol stall; square = the banyan market. These override every earlier `lands` entry. Roads have kinds of their own (owner 2026-12-17: 「路應該要分類，不止一種背景」, `roads(kind)`): `lane` (a lane tile: town walls each side, washing on poles), `street` (a road inside a town or place), and in the wild by what is around: `pass` (rocks: a cliff and a winding path), `woodpath` (trees: trunks either side), `riverroad` (water: willows on the bank, a sail), `bridge` (a pier outside towns: a stone arch over a stream), `outskirts` (owner 2026-12-17: 「城內城外官道也要不同」: a road within 6 cells of a town or place, checked first: the wall and gate tower ahead, a tea stall under a willow, travellers), else `road` (the 官道 across open country: a broad road running far off, a 長亭 pavilion, a milestone, a rider; `road2`); each has its seal. Snow (owner 2026-12-17: 「雪太密、太一致」) is two random flake tiles from make_art.py (`snow_tile`: near 220px with 9 larger flakes, far 140px with 12 small faint ones) falling at different speeds and drifting (`snowfall`, 22s). The rest follows the same ink (owner 2026-12-17: 「其他都用同一畫風」): the opening banner (`_b`: moon, misty ranges, a crane, the name and a cinnabar 俠 seal), the app icon (`_i`, written to tools/icon.svg by make_art.py, then rendered to public/icons by a headless browser: a brushed frame, moon, ranges, crane and a rough 方寸 seal), the seals beside room names (a rough cinnabar block with the sign in white, `DRY_S` filter, no CSS gradient behind) and the dock icons (the same lines roughened, still masks), chosen by the card's `data-kind` (`artKind(x, y)`: the ground you stand on for water, cave, temple, hall, gate, shops and the square; roads are a street inside a town or place and a road outside; in the wild the 5×5 around you decides, since you never stand on a tree or rock: rocks → mountain, trees → forest, water or sand → water, else field; owner 2026-12-17: 「唔同地方唔同場景可以唔同？」): a gold-ink landscape, a sun / setting sun / moon by the 時辰
(`body[data-sky]` dawn | day | dusk | night, set in `updateStatus`) and the weather (`body[data-weather]`), all in the scene
panel's title band (see Scenes apart), a seal picture beside each room name by its ground
(`artKind(x, y)` → `data-kind`: mountain, forest, water, field, road, outskirts, pass, woodpath, riverroad, bridge, lane, square, street, gate, town, shop, hall, temple, cave), brush icons in the dock, and
an opening banner (`.banner`). All original art; no outside images or fonts.
App name and icon (owner 2026-12-17: 「app icon 同 app 名稱，中文」): the game is called 方寸江湖 on screen (title, home-screen name,
banner, the opening line; the repo and code keep Blockverse). 方寸 is a small square (the world's blocks) and 方寸山 of
《西遊記》; the icon (`tools/icon.svg`, rendered to `public/icons/` at 512, 192, 180 apple-touch and 64 favicon by a headless
Chrome screenshot) is a gold square frame, gold-ink hills and mist, a moon with a crane, and a cinnabar 方寸 seal.
`public/manifest.webmanifest` (standalone, portrait, relative paths for GitHub Pages) makes it installable. Shared links show a picture (owner 2026-12-17: the Facebook
preview was an empty grey box): Open Graph and twitter tags in index.html (title, description, `og:image` the absolute
https://blockverse.fangcunjianghu.workers.dev/og.jpg); `public/og.jpg` is 1200×630, the banner art over the words 文字武俠・手機就玩,
rendered by a headless Chrome screenshot (re-render it if the banner changes).
說明 is paged (`data/help.ts`, HELP_TOPICS: 入門 角色 武功 戰鬥 物品 買賣 任務 技藝 聊天 幫派 建造 多人 設定): `help` lists pages
as chips, `help <頁>` shows one. 44px touch targets, 16px inputs. No double-tap zoom: touch-action manipulation everywhere, and a quick second touchend is
dropped page-wide (a button still gets its click; a swipe, moved over 10px, is left alone so it scrolls). UI and game text in Traditional Chinese, Taiwan written style (台灣書面語; owner's wish
2026-12-11: no Cantonese in game text). Exception (owner 2026-12-16): what an NPC says aloud may carry its own accent or dialect
where its background calls for it (a 蘇州 boatman's 吳語, a 山東 man's 俺, a 廣東 trader's 粵語, a 西域 merchant's broken speech…, no
limit), within its quoted words only; narration, menus, help and system lines stay 書面語. Command words keep both: Mandarin and Cantonese (挖/掘, 撿/執, 看/睇, 說/講);
where a command word is shown (verbs and socials lists, hints), the first non-ASCII word is used, so keep it 書面語.
Commands are free-form (owner's wish 2026-12-10, "唔好咁死"): `C.verbs` holds every word for each command
(data/verbs.ts); Chinese needs no spaces (longest command word at the start wins: 打坐 > 打), "向/同/跟 X <verb>"
puts the person first, counts in Chinese numerals, polite padding stripped, partial names when only one fits.
`parse(line, player, at, { people })` gets the names in the room from the client. Unknown lines return guesses;
choosing one teaches the unknown word (`teachWord`, saved per browser), and `alias` / `unalias` let players add
words and shortcuts themselves, so nobody has to ask a developer for each new word. 打 = fight (a fight with a
beast is always to the death). Optional AI fallback (`client/ai.ts`, owner's choice 2026-12-10): if the browser has Chrome's built-in
AI (Prompt API, `LanguageModel`, on-device Gemini Nano; desktop Chrome with enough GPU/RAM, not iPhone), the ☰
sheet shows an "AI 幫手" switch, off by default. When on, a line the parser cannot handle is sent with what is around
and a list of every command that makes sense here (people's topics, gestures, items, exits, `say <line>`); the
model must pick one of them (`responseConstraint` enum; small models choose far better than they write). The
pick runs as if typed, shown as "AI 理解為"; otherwise the normal guesses appear. Social gestures (`C.socials`:
笑, 拱手, 拍膊頭… with a target, `social` action) and nicknames (`bareName`: 昭哥, 展爺 → 展昭; unique shared
characters) are understood without any AI. No keys, no servers; the game never depends on it.

**Chrome AI again** (2026-12-23, owner: 「用 chrome ai 即可，但之前應該 hints 唔夠，打 cmd 都亂 convert」; 「chrome ai 可以問任何嘢，但 game 優先處理」). The order is
command → 軍師 → the AI picks a command → someone here is asked. A line that starts with a command word never reaches it (a wrong usage used to). `shared/suggest.ts` makes
at most 30 candidates, nearest first, each explained in English (the model takes no Chinese officially), with the place, people and bag; the model gives
`{best, second, sure}` as numbers, with worked examples in client/ai.ts. Only a sure and `safe` pick runs by itself; the rest are buttons. There is no free AI chat (owner 2026-12-23:
「問 AI 額外問題要對 npc 問，再按 npc 性格回應，不是自由 AI chat」): 問問這裡的人 puts it to someone here, who answers in character and only within his
own wits (`wits` in mindtalk.ts). Under what an AI thought up stands small print (`--fine`): 虛構回應，不可作真實參考.

**軍師** (2026-12-23, owner: 「ai 輔助功能 現在完全無用，please improve」): phones have no built-in model, so the switch above never appeared there, and it
answered nothing anyway. `shared/advice.ts` (pure; words and fixed answers in data/advice.ts) needs no model and no network: `advise(game, player, line, ctx)`
reads a question in Mandarin, Cantonese or English, looks at the character and the world, and gives a text and buttons. In 更多 → 問軍師, as `advise`, and by
itself whenever a typed line `isQuestion` (before the parser, which took 「拜師要點做」 for 拜「要點做」). `counsel` lists what is pressing (wounds, errands done,
first steps, skills, 內力, gear). It keeps to the hints rule: people of places not yet visited by town only, no `hiddenSells`, no riddle words, errands as
the log tells them. New question words: add to data/advice.ts, and a line to test/advice.test.mjs.

## Newcomer playtest (2026-12-22: a script that only presses the red button, at phone size, in both languages, from 建立角色 to the storyteller)
- What is said on taking or reporting an errand (`quest`, `report`) is a tale: it stays until tapped. It used to go with the menu, unseen.
- 交差 is red only when the errand is done; until then it reads 交差・還沒辦成, and the lesson that is wanted (王教頭) is the red one.
- Someone an errand asks you to fight has a red 殺; the newcomer's 帶路 also leads to the nearest tree to dig, then offers 挖東・樹.
- 南門 has three dogs, not one (`NpcDef.countsAs`: one of a pack counts for the errand). The newcomer's part takes about two minutes.
- The newcomer's lines name buttons, not typed commands. An errand to a named place gives its 座標 in 任務.
- After the newcomer's part (same day): a defeat's text stays until tapped and, under 1000 經驗, says what to do about it. A person's menu has 估量; 殺 on one
  more than four times as strong (`gapOf`) tells you so first and strikes on the second tap. A menu open when you are set upon, or when you wake
  elsewhere beaten, closes, so 逃走 is there. NPCs' lessons name buttons too. Checked and left alone: 歐陽春 takes anyone from 100 經驗, and one
  or two jobs in town (收柴 120, 採藥 250, 清剿野狗 300) buy the first weapon (300).

## A second look (owner 2026-12-23: 「please review again also improve ui, the loading page」)
- Menus: six columns; `fillRows` gives each chip a third, a half or the whole row by the width of its words and fills every row, so no chip stands alone under three.
- Notices (`wholeLive`): one is shown whole or not at all; the newest too long for the room above a menu scrolls inside; the tabs stay clear; pages (`.box`) are solid.
  English lines count as shorter by two and a half when deciding whether a notice stays, so the first hints fade there as in Chinese.
- Top bar: when all does not fit, the weather goes first, then the rank, never the player's name.
- What people say stays to be read (owner: 「回答跳走太快」): in a talk (`talkTo`) till your next words, else 6 to 20 s by its length; what only happened makes room first.
- Only a line from the typing bar is part of a talk (`typedNow`); a button's command is a command, and opening someone else's menu ends the talk.
- A menu goes once something was done from it (owner: 「popup button menu click 左自動收會好 d」): the chip's `onclick` in `setChips` sees that a command was given (`ranAt`) and
  goes back to the page, where the answer shows; ↻ does it again. Submenus, warnings (殺) and menus a command opened itself stay. This replaces 「sheet re-opens after the tap」 (2026-12-17).
- One thing at a time (owner: 「when menu or other popup click, should close other popped」): an opening menu or sheet sends away older notices (`clearNotices`), a sheet closes the menu and
  the other sheets (`placeSheet`), and a tap on the page beside a menu closes it. A fight and a thought under way stay.

## Being found (owner 2026-12-23: promotion he need not do himself)
Plain pages for searchers and search engines: `public/about.html`, `public/about-en.html` (what the game is, both languages, links to play), `robots.txt`,
`sitemap.xml`, and the title, canonical link and JSON-LD in index.html. Keep their claims true when the game changes.

## Ink on one sheet of paper (2026-12-24; replaces the look described above, not the order of buttons and menus)
- Owner: 「please keep review and improve to 10 … perfect and professional ui and graphic」; two rounds painted on a canvas went live and were judged 「還是不夠細緻 而且不專業」, then
  「要水墨風」, samples, his three pictures (「這才是水墨風」), 「不錯 可出一版」. How the pictures are made, and how a special place gets one of its own: `docs/painting.md`.
- **One paper.** Page, buttons and menus share it (`--paper`), told apart by hairlines and space. Pale by day and at dawn, a deep blue at night (mauve at dusk; never black: owner 2026-12-24, 「晚上黑白太鬼異」), with the game's hours (`body[data-sky]`);
  every colour in style.css and theme.css is a variable that follows. A colour written as a number in new CSS will be unreadable at one of the two.
- **The name** runs down the left edge in a brush face (`--brush`: Yuji Boku, LXGW WenKai TC for what it lacks; `tools/font/make.py`, characters from `tools/font/names.mjs`: run it again
  after new places or people). In English it stands over the picture in the book face.
- **精氣神內** are thin lines with the numbers over them; ochre when low, cinnabar when very low.
- **People** have a small ink picture beside the name (`mark`). Opening somebody's menu, or fighting him, puts his picture and name in the place's stead (`setPerson`); his menu then takes at most
  52 % of the height. Nine seconds after his answer the place comes back.
- The one thing to do now is a full-width button, black by day and lamplight by night; the four doors under it are words between hairlines.
- Rain and snow are drawn in ink by day. The loading page is the same paper with a red sun that climbs.
- Checked at 390 × 740, 320 × 568, sideways and wide, Chinese and English, all four parts of the day: no text under 4.5 : 1.
- **The picture is the ground of the whole page** (owner, with a photo of his phone: 「圖好像太小了其實可以佔全背景」), and **the people come first** (an hour later: 「地方名佔太多位置，而且人物在下方，一入去就被對白擋晒」):
  under the tabs the name on one line, the people, the ways out, and right below them what there is to see (「場景文字為何不靠上？」: never push the words down to show the picture), all on its quiet sky (`--over`); below the last word it is clear (`--top` to `--clear`, set by
  `repaint`; none if there are under 64px for it). What is said (`#live`) may never reach above `headWords()`; the list of everyone folds up before a long word loses a line. A tap on the name shows the picture whole.
  His name in place of the place's only while his menu is open or in a fight. Words on the picture: 4.5 or more. **Look at 393 × 585**: that is what Safari leaves of his iPhone's screen, often with the map open.
  It stays a ground (「它是背景，無必要咁顯眼」): `--open` .6 in the open part, full only when one taps the name. What there is to see is told whole, never folded to make room for the picture. `FOCUS` in sights.ts
  says how far down each picture its subject lies, and `repaint` brings that to the open part (「太低」): a new picture needs a line there.
- **絕招** (`client/flash.ts`, owner 2026-12-24: 「不同的 performance 有不同程度的 popup 動畫」): a stroke of ink for its way (剛 one sweep, 快 a flight of cuts, 巧 a coil) and its name written down the middle of the page in 狂草 (「可能都畫面中間 字可以是草書 or 狂書」; face "Fangcun Grass", Liu Jian Mao Cao, by `tools/font/make.py`: a new move with a character it lacks needs its simplified form in A and B there), stamped
  character by character, in four grades by the 內力 it takes (`gradeOf`): 1 small, 2 larger with a seal, 3 white on a blot with a shake, 4 the whole page for two and a half seconds. The foe's are red.
  The name is written at once and stands 0.9 to 1.8 s after its last stroke (「招名未見到就消失」). The grade is told by size, by how much ink and by the shake; nothing can be tapped by mistake, and 減少動態效果 shows the name alone. Strokes: `tools/ink/moves.py`.
  得心應手 (`easily`, rules/body.ts): now and then one comes of itself (6 to 12 % of rounds), free; measured, it adds 5 to 8 % to the harm done.

## The face of the game (owner 2026-12-24: 「封面 logo loading 都要重畫」)
`tools/ink/share.py` makes them all: the logo (方寸, an inch square drawn in one stroke, hills and a sun in it: 「logo 用甲」), og.jpg, the shop cover, and the loading page's landscape
(public/ink/veil.webp, scripts/splash/name.webp). On the loading page the sun comes up from behind the hills with `--p`; the hills carry the page's paper under them so that it is really hidden.

While somebody's menu is open his picture stands above it (`near`, `spanOf`), and the idle talk of bystanders (`p.say`) is kept off the page: it is in 記錄.
- The large map and the arrows (owner 2026-12-24: 「地圖跳左出黎，都要可以繼續控制方向」): the map opens above the buttons, not over them. The arrows, and a drag on the map
  or beside it, walk with the map open and it follows; a tap on a square still walks there and puts it away. Where there is no height for both (a phone on its side) it covers the
  buttons as before, and the drag still walks. The buttons under it follow what is here (`underMap`); set upon, the map goes.
- Someone's name beside his picture: written down the left edge in Chinese; in English it is broken into short lines in a column of its own (37%), the picture standing to the right of it, so a long name (The woman with the baby) never lies over him.

## Newcomer's walk again (2026-12-25: a script that taps what is red with real taps, 393 × 585, from birth to the storyteller, in both languages: about seven minutes, no dead end)
- Mended: somebody's greeting was told at the top of another's menu as if it were the answer to the tap (`GameEvent.hi`); worn out over a lesson, 吃燒雞 comes red before 學…; an errand from
  the storyteller says at once in which 座標 its place lies (`tellPlace`); a reward says how much 潛能 there was room for, and that it is full; a new disciple is told to come back to his master
  and learn; one topic is not offered twice in a menu; no typed commands in people's words.
- English: the small button beside the red one keeps 62px; "1 tael", commas for 、 (`t` in i18n.ts); the step of one's looks fits the page.

## 江湖全圖 (owner 2026-12-25: 「地圖 ui 上問題都可以改善。全地圖要任務得到，否則要自己開地圖。但某神秘地區還是要不詳盡」)
- 地圖 → 江湖全圖… (`#atlasSheet`, client/atlas.ts; what may be seen: rules/atlas.ts). Painted in ink from the world itself, so it needs no new picture when the world changes: one canvas of the land for a
  world and a sky (2 px a cell), names and marks written over it at each move. Drag, two fingers or ＋ －, ◎ back to oneself; a place tapped tells its 座標, its stories and 去….
- Without the map (走過的江湖) only ground one has walked (`Martial.trod`, squares of 10 cells) and places one has been to; the rest is bare paper. 《描一張圖》 (`dt-0`, 畫地圖的老人, from 1,000 經驗, no fight) gives
  the whole (`Martial.atlas`).
- On the whole map twelve places lie in cloud (`PlaceDef.misty`): no name until one has been there, and never the true spot (up to 16 cells off). The five blanks of 《空白處》 stay blank until their errand (`blank`);
  洞庭湖畔 is simply not there and nothing says so.
- Errands in hand have red flags on it, and on the large and small maps: a red frame on the square, or a tag on the edge with the way and the steps. Only what one has been told or has walked over: a 迷題 is
  never marked, a foe only on ground one knows.
- The large map's 座標 stands in its title now (it lay over the first squares).

## The squares in ink (owner 2026-12-25 chose 乙, 淡彩, of two drafts)
- The small and large maps are one painting under the squares (client/squares.ts): water, roads, sand and rock run together; trees, houses, hills, boards and walls are drawn. Over it only what is read:
  a sign in a frame (客 藥 鐵…, a red dot when somebody is in), a person's first character in a ring (beasts red), oneself a red mark. Squares are pressed and held as before.
- A tile says how it is painted (`TileDef.paint`); a new one without a sign needs it (tested). Colours: `--map-…` in theme.css, one set for day and one for night.
- New grounds (generation 54): snow with drifts, desert, paddy, wheat, bamboo, reeds (`--map-snow` and so on). A tree, bamboo or fence takes the ground of the squares beside it (`ROOTED` in squares.ts), so a tree
  in the snow stands on snow.
- After new place names run `python3 tools/font/make.py` (needs the two brush fonts): 秧 was missing from the brush face.
- **People stand out** (owner 2026-12-25: 「人物太不明顯」): on the map a person is a full disc in `--map-folk`, a beast in `--map-beast`, colours nothing else on it has, and a sign with people in it has a larger dot; in
  the room each has a ground of his own with a jade edge, a darker figure and a larger name, clear of the small map.

## From the newcomer's steps to 1,000 經驗 (walked 2026-12-25 on generation 54, pressing only what is red)
- Found: at 467 the storyteller's first errand (84 steps off) was all that was offered, with 638 潛能 unspent and work a few steps away; 指引 showed two lines, the 座標 not among them; 帶路 weighed its goal anew on
  the tap and went nowhere for minutes; the herb hunt led into 狸力; iron was 92 steps off.
- Now, up to `HOME_EXP` 1,000 and within `HOME_SPAN` 25 steps of the first town, red goes on (`guideTarget`): what is done or can be done near by, gear in the bag, a lesson while there is 精, a master, then the neighbours'
  errands one after another. It leads to no fight past `gapOf` 1.5 or with 氣 under 7 in 10, and to no ground beside a beast that attacks. In a losing fight 逃走 is red (under a quarter of 氣, beginners only).
  Farther errands still give the 座標 only. With nothing else red, 指引 is.
- 指引 is a menu (`guideCard`): a few words, then a button each for lessons, masters, errands and books near by, with the steps to them.

## Choices that lie open while the story goes on (2026-12-26)
A stage with a time limit may pass on while its list of choices is open. The list is shut then (`taleOpen`, `taleGone`, main.ts), and a tap that comes too late says so. Before, the tap chose whatever stood at that number in the new stage.

## Long answers (2026-12-26; owner: 「王教頭問打法 會有一半被擋左」, 「對話想下拉，又變成走路」)
- What stays until it is tapped away (a word of more than 120 characters, a story, a table) rises as far as it needs, up to the name of the place, over the people and the ways out; they are back when it goes. Shorter
  lines still keep below the people. What does not fit even so fades at the foot (`goeson`) until scrolled to its end.
- While it is read, a muttered line of somebody else no longer takes its place, and measuring anew keeps how far it was scrolled.
- A pull at words that go on only scrolls them, also after holding still first. A pull anywhere else walks as before.

## Words that stay, and a crowded room (2026-12-26)
- Owner: 「主動對話還是消失太快」. What others say or do stays 12 to 45 s by its length, counted only while it is in sight (not under a menu, nor behind a newer line, nor with the page in the background). A menu hides it and gives it back.
  A command of yours clears what you asked for, not what somebody said of himself in the last 12 s. On leaving, he and his words stay behind.
- Owner: 「很多地方 scroll 會消失」. A pull that began on a notice walked, and with the place all the words were gone. A pull on a notice never walks now. On a description longer than its room one holds 0.45 s (was 0.17), until the ring shows, to walk.
- Owner: 「人物多，資訊變多，同場太亂，要 review」. One voice at a time: after somebody has spoken the others are silent for eight heartbeats and more (`HUSH`, game.ts), and one greets, not all. People take one row, never two: who has to do with you first
  (`folkBy`), the others under 還有 N 人 in a menu with titled parts (`folkChips`); more than three players likewise. A sliver of the description under a notice is not shown.
- Owner: 「二仙山在那？」, 「山會回話是要去那？」. A 迷題 whose hint names its place gives the 座標 of the near side of it (`openPlace`), and so do the errands of one's own people; 《山會回話》 is at 臥虎溝口 now, a walk of 70 steps and not 300 (二仙山 still answers).
- 2026-12-26: of several notices that wait for a tap the first is shown first (an errand's story was hidden behind the line with its 座標), the next under it if there is room for both, else when the first is tapped away (`leave`). A menu that shuts has the page measured anew.

## 想一想: help with what an errand wants done at a place (2026-12-26)
Owner: 「任務到這就沒有 hints，結果要打到命令，很難中」, 「任務 hints 越困難越少，但要有足夠彈性觸發」, 「初期要比較明顯，甚至要有明確指示，否則很容易卡」. Rules in `rules/riddle.ts`; level by the errand's `minExp`:
- 0, a newcomer (under 1,000) or an errand of one's own people: the black button does it (「試試：喂」); the square is told by its 座標.
- 1, under 3,000: 「想一想…」 has 自己說 first; four ways, one of them right, may be asked for after 10 heartbeats or one try; the square is told.
- 2, under 8,000: the four ways only after 25 heartbeats there or two tries in vain.
- 3, above: after 90 heartbeats or four tries, only how the answer begins.
What is still wanting (night, weather, a thing) is said up to level 2. A word said in vain is always answered: half right, near, or nothing. An answer may be typed as it is, without 說.
The owner at once: 「但小心這樣會把命令功能廢掉」. So words found out of one's own head pay 25% more (`WISE_PAY`), and asking for the hint (`think`) gives that up; the button for a newcomer says what is said (「說「喂」」), so it teaches the command.

## Menus in parts with tabs (2026-12-26)
Owner: 「可以參考其他遊戲怎樣分功能。現在都集中一起，有時會 missing，或者要試 scroll 先知有無其他」. As in the bags of other phone games: a menu whose parts (`sec`) do not all fit becomes tabs by itself (`fitParts`
in main.ts), one part at a time, each tab with how many it holds and a red dot where the thing to do now is. The sheet is as tall as its tallest part, so the tabs stay under the thumb; it opens on the part last
used there, or on the one with the red thing. If all fits, all is shown, without tabs. What is still out of sight is said (「▾ 下面還有 5 樣」), and a tap brings it up. New menus need only `sec`.

## A fight has the whole screen (owner 2026-12-26: 「打鬥還是要全 screen，分清敵我」)
- `client/arena.ts` draws it, `duelTick` in main.ts feeds it after every change, `body.duel` puts everything else away (hour, tabs, map, the scene, the four doors). ⋯ in the middle brings the doors back for a moment.
- You left and jade, he right and red, in everything: seal (我 / 敵), name, 氣, the ground he stands on, the word over the one struck (中 / 避), the blows below (yours from the left on jade, his from the right on red).
- Two still ink pictures, left and right, of the two it is about: a player's by people and sex (`hero` in scene.ts, painted by tools/ink/heroes.py; owner: 「人物圖太隨便，又沒了水墨風」 to a flat coloured one), an NPC's his own.
- Before them one long line, on which souls of wet ink fight (owner 2026-12-26: 「水墨人在打，不會要太有線條」, 「有時會打出水墨」, 「或者考慮兩個魂球在打」, then 「想睇敵我如何變招，最好顯示到武功同裝備在魂，可知道怎麼攻防，最好還是一條線上，才看到飛與地上的分別，還有同時多敵人」). `client/drops.ts` makes the ink once, `client/soul.ts` draws one soul with what he carries (weapon by kind, armour, headgear, boots, belt, wings and tails of his people), `client/arena.ts` moves them:
  the way he fights now is written in him and stamped large as he changes it; 剛 planted, the weapon on the shoulder, charges along the ground; 快 on his toes, three stabs; 巧 off the ground, leaps and strikes from above, often over to the other side. Blocked: the weapon upright, pushed back; dodged: into the air with 輕功, a step back without. The shadow on the line shrinks with height.
  Over the striker stands the move or the art, by the one struck 中, 擋 or 避 with the art he did it by; under the names 攻 守 身, the arts in use. All of it comes from `GameEvent.blow` (combat.ts `Told`), never from reading the text.
- Past five the line is longer than the screen (`L`, `cam`), which goes along with me; those beyond its edge show as drops there. Up to twelve on the line (`One`, worked out in `duelTick`), with name and 氣 under it, a mark over whom I am at; a tap on another turns on him. Sides: `--mine`, `--his`, and `--third` to `--eighth` for a third party (one at odds with both of us) and for the 混戰台; whoever I am at lends his colour to his card. Blows between others are seen on the line and written only in the log.
- Two armies (`drawArmies`) are seen from above (owner: 「兩軍的話就要俯視，同有陣形」): up to 54 drops a side, drawn up in their 陣形, the leader a larger one, the wall of whoever has one, the fallen left as blots. The deck has the four 陣形, each with what it beats; rules in shared/array.ts and rules/army.ts (content.md).
- The thin line under 氣 is 行動力 (combat.ts `paceOf`, `costOf`, `AP_FULL`): it runs up over a heartbeat (2 seconds, `TICK_MS`), and full, one strikes. A 剛 blow takes 1.35, 巧 1, 快 0.72 of it, more for the strong, and its harm goes by the same weight (`heft`); it fills faster for the nimble. At most three blows a heartbeat. A way may be changed at any moment and counts from the next blow.
  player who keeps to one way for 4. Under 8,000 經驗 the button that beats his is ringed in jade.
- The square beside 氣 is the way he fights now (剛 快 巧): filled for the one whose way beats the other's. His is what the ◇ line has told already; his 氣 has no number, only the bar and the word.
- When a 絕招 gathers he glows and 「他要出絕招了！」 stands over the buttons that answer it. His name tapped opens his menu (it was a button before). 
- At the end 勝 or 敗, then the page after four seconds, or at a tap or a step.


### How they move (owner 2026-12-27: 「攻擊不要飄來飄去，應該是慢走位、快攻擊，可以攻到別人身後，要回身，敵人攻才大動作迴避，這才有攻防感」)
- This goes before what is said above of leaping and floating. Between blows they stand on the ground and walk (`range`): slowly, a step nearer, a step back, never drifting; the weapon alone tells the way. A blow is a slow step in, then about a tenth of a second. Where a blow or a dodge ends, there one stays (`settle`): nobody glides back.
- Not blocked, 快 and 巧 often go through and out behind his back (`over`); the other stands with his back to him for a third of a second and then turns (`turn`, `face`). Blocked, one is stopped before him. Only the picture knows of backs, the rules do not.
- Only as it comes at him does one leap clear (`evade`): a somersault back, up over one who rushes through, or, without 輕功, flat aside.
- `GameEvent.blow.far`: the sword of 御劍術 flies by itself, comes round and returns to the hand; a great 絕招 of a weapon sends 劍氣; a great art of an immortal without weapon a ball of ink. `GameEvent.cast`: a 法寶 rises, grows over his head with its last character in it, and falls; a binding one leaves rings round him as long as he is held (`stuck`); one for oneself hangs over one's head; a 符 flies burning.
- Aloft (`aloft` in rules/xian.ts): on the flying sword for one who has learnt the art, on a cloud for one with 筋斗雲 and for immortals, birds on their wings. Those on the ground leap up to them, and they swoop down.
- `NpcDef.mount`: generals the originals set on a horse, 趙公明 on his tiger, 張果老 on his donkey. A rider always rides through. For the picture only.
- 同行 hurt steps out of the fight (he walks off the line; one who is felled bursts), can be called back and sent in again, and struck down is carried off for four times as long, at a cost (rules/ally.ts).

### Swords, feet and gear (owner 2026-12-28: 「中式劍是劈、刺，不是長槍沖」「腳唔好亂踢」「裝備時可唔可以看外形」「不同裝備有不同特效」)
- A sword never runs through the foe: 剛 is a chop (劈), 快 two short points and a thrust from the arm (點、刺), 巧 a cut from below or a wipe
  (撩、抹). A blade makes wide cuts, a spear alone charges. The edge leaves a pale round light behind it (`sweep` in arena.ts).
- The feet stay under him; they stride only when he walks or lunges. Thrown high, he slows below the names and never leaves the picture (`rise`).
- The look follows the gear. `data/looks.ts` gives an item its `fx` (`LOOKS` by id, `LOOKS_BY_NAME` by the weapon's name); `soul.ts` draws it
  (`shine` for weapons; coats, mirror, plume, quick shoes). A graded copy looks as its original does. New special gear: one line in looks.ts.
- **The ways are signs, not words** (owner 2026-12-28: 「快巧剛用圖示，不用寫快破什麼，一只圓圖在左上角表示相剋即可」): `client/ways.ts`, each in a colour of its own (`--way-*`, 「icon 要上色」): 剛 a mountain, 快 three strokes, 巧 a coil, the same on buttons (`Chip.ways`), beside the 氣, on the
  fighter and by the wooden man. The ring at the top left of the fight has an arrow from each to the one it beats, mine and his in our colours; tapped, it says it in words, and on the 裝備 page the words stand by the signs.
- **架式** (「小人還是要擺一下架式，如果不明顯，可能要修改一下小人」): people have arms and legs, points of their own ink pulled out short with the tip of the brush (`limb`; 「手腳太長，用毛筆點拉出一些成手腳」; beasts have none), and a stance for each way (`STANDS` in soul.ts): 剛 馬步 with the weapon at the
  shoulder, 快 弓步 in one line at the foe, 巧 on one leg with the weapon low and a hand overhead. Between two of them he goes over smoothly; as he strikes or guards he goes into the stance for that. The feet never kick about.
- **Whose blow it is** (「出招不太知道是哪一方」, 「多人混戰有很多敵」): everyone in a fight has a colour of his own (`One.tone`, `toneOf`: warm ones against me, cool ones with me, eleven on the 混戰台). The name of a move stands on a tag of that colour
  pointing down at him, his name above lights up while he strikes, and his words have his colour. The great name of a 絕招 is written along the top of the stage in his colour, behind the fighters (「直接擂台上方吧」; `.move.back`),
  with his own name under it where there are more than two. What a weapon lets loose is drawn behind them too.
- **Effects by grade** (owner 2026-12-28: 「夢回武器沒特效？」「色彩要按品給更強特效色彩」「裝備像4隻輪子，而且整體欠水墨味」): along the blade a wash in the colour of its grade (`Gear.pin`, `--bead1`…`8`), wider and deeper the
  higher, sparks from 紫 up, gold in 黑; round him the same for what he wears (`Gear.mail`). As a blow lands `flare.ts` lets loose what the weapon is (`fx`: flames, a dragon, falling swords…) and the dry round strokes of its
  grade; dodged, nothing. All of it with `lay` (wet, soft, fling, sweep) and uneven strokes, never a clean circle, a ruled line or a flat shape; weapons and hats have 飛白 (`dry`, cut out so that it works by night). Armour
  hangs in panels from the waist, not in scales round him.
- **The 裝備 page is the whole screen** (「full screen 吧，沒必要用一半」), the dock stays: `look.ts` has him practise with a wooden man, a plain cross bound with straw (「可以做一些攻擊動作，與木人對練」, 「十字即可」), going through the ways his art holds with the name of
  each move; on an item's page 現在 above and 換上 below. Every 絕招 button says which way it is (・剛 / ・快 / ・巧).
- In a fight each button is a move of the art in hand with its way and what that beats on a second line (`stanceChips`, class `two`); where the art lacks a way stands 換武功…, else that is inside 絕招…. While the foe gathers himself the three answers stand first, and the moves are under 招式… (owner: 「為何有時沒有招式選？」).
- The dream has two rows of its own: the three ways and 醒來 above, the three arts below; it begins with a choice of 劍, 刀 or 槍 (`DREAM_KITS`).

## The language first (owner 2026-12-26: 「新玩一開始可以先選語言？」)
- The questions begin right under the tabs, on the picture made paler; the quarter of the page that stood empty over them is gone (owner 2026-12-26: 「開人物中上的空位沒必要」).
- Over the first question (你叫什麼名字？) stand the languages, each by its own name (`langRow`). The browser's language is still the one it opens in.

## Before one says yes (owner 2026-12-27: 「有一種接不上的感覺，是否看了 npc 對白才接任務，或者要有一些前置，否則一頭霧水，不知是要做什麼」)
An errand whose people say little beforehand has its story in `src/shared/data/before.ts` (167 of them, 2026-12-27), first under 來龍去脈: who they are, what happened, why one is asked; after the original, never the answer. The test in whom.test.mjs asks it of every new errand. What is typed goes through `localizeAction` first, so the page also opens when a name is typed in another language than the screen's.
What a person answers about a matter is written in his `ask`, but asking had always put the errand in one's hands at once, with only its `intro` said: the first half of the story was never heard. Now 問… or 接任務 opens a page (`briefing` in main.ts, `Game.wouldTake`, `storySoFar` in rules/whom.ts): 來龍去脈 (the errand before, his answer, the chapter),
託你 (`intro`), 要做的事 (goal, 座標, whom to ask), 報酬; then 接下, 先讀這一回 or 再想想. The same page is kept under 任務 → the errand → 來龍去脈. An errand one has done before is taken without it. The rules are as they were: `ask` and `quest` still take it, the page stands before them.
`pointers` says straight whom to ask with which word, where a foe, a seller or a digging place is, and which chapter to look up (「就去問誰，或者上網找」).

## People and sex on one page (owner 2026-12-27: 「同時列出應該都夠吧」)
The second step shows all ten peoples in ink, five by two (`askRace`, pictures h-*), over them 男 女 不明, below what the chosen one brings.

- Fight picture (2026-12-27): all the blows of a heartbeat are seen within `BEAT_SHOWN` (1.25 s), so it never falls behind the rules; the two quick strokes before a 快 are feints and throw no ink. Measure with a script that compares the bar with the true 氣.
- 休養 always names the bedroll one has and what is wanting (a fire, open country); it is never used up.

## Sleeves and feet, a trial for newcomers, the Sage (owner 2026-12-28)
- 「手腳太長唔好睇，而且姿勢奇怪」: the little one has no limbs. A sleeve or a foot is one `flick` of the brush out of his ink, gone to a point; the body sits low and is most of him. How he fights is told by where the weapon is and how
  he leans, not by legs set wide. Do not give him hands, knees or joints again. The gear page draws him larger and in the middle.
- 「起始會有簡單版，讓新手試人像效果」: the page 天賦 has him at the wooden man (`trialSheet` in main.ts, `showLook(list, canvas)`): 空手 劍 刀 槍, and 日後 with what a master wears. Only a picture.
- 「敵人要突變改為大聖，而且大聖應有特殊裝束，一看就知」: once 大聖 is there he is the foe on the plate, with a picture of his own (`h-dasheng-m`, heroes.py) and `SAGE` gear in soul.ts: two plumes, gold mail, red cloak, tail. Dressed by
  the words of 《西遊記》 itself, never by any film, drawing or play.
- 「打鬥插入其他人要有通知，最好有一句對白彈出」: whoever comes into a fight already going on is told on the stage for 3 seconds (`joinSeen` in arena.ts), on the side he takes and in his colour, with one line by his sort (`data/joins.ts`), and once in the log.
  Not on the 混戰台, where all are there from the start. No words are put into a player's mouth.
- **Hands and feet are four small souls** (`mote`; 「手腳你當四個細魂處理，當魂是手掌、腳掌，肢節當隱形」): nothing joins them to him. This replaces the `flick` above.
- 「學技可以分類，比較好看，現在好難找」: arts are listed by kind (`familyOf`) at a teacher's (what cannot be learnt now comes last), on the 技能 page, and in 武功 → 哪裡學…, which says who teaches an art and where.
- 黃紙 (`pad.ts`): the sheet lies over the lower part of the page, the fight goes on above. 「符」 on the stage, only for one who has learnt it and has paper; practice and what each is worth in 武功 → 符紋….
- 「背包、武功的裝備重複了」 (2026-12-28): 裝備… stands in 背包 only (first line of 兵器護甲); 武功 has arts, settings and 絕招.
- 「所有任務，如果知位置，都會在地圖標方向」 (2026-12-28): every errand in hand (`leadsOf`: also what is to be dug or searched for, and a foe one has not met), each in a colour of its own (`e0`–`e4`, by its place in the list); on the large map with its name and the steps; several one way stand side by side. A 迷題 keeps its secret.
- 「有掉落物，地圖要顯示」 (2026-12-28): a small bag on the square, coloured by the best thing's grade; within 14 squares but off the map it lies pale on the edge. Both maps.
- 「學技不用分開兩頁，在同頁分類」: lessons are one part (學藝) with small titles in it (`mid`), not a tab for each kind.
- 「小人可以加一點潑墨感」 (2026-12-28): it is in the body itself (`splash` and `pool` in drops.ts): one drop, firm in front, running off behind, dark where the ink settled. Refused: thin flung rays (a hedgehog), blots and a dry sweep behind him (「小人反而更奇怪了」). (Since then he is a ring of ink: docs/painting.md, 'Dashed ink'.)
- 「夢回的裝備太差？外觀不好看」 (2026-12-28): what is worn is drawn as things with a shape of their own (soul.ts): mail in rows of scales that follow the drop, a sash, shoulder guards; an iron cap with a gold rim and a red plume; `trident` for 三叉冠;
  a cloak of bare paper; a dragon with a head; one pendant. No dabs hung about him, no dots or discs flying round him, one dry stroke at most. In the 夢 the great picture wears the kit too (`h-dreamsword/-blade/-spear`, heroes.py).
- 「技能分類可以拆到掌、腳、輕功等，同一行第一個是基本，之後是武功」 (2026-12-28): `KINDS` / `kindRows` in main.ts: a line for each kind (拳 掌 腿 擒拿 摔跤 劍 刀 … 內功 輕功 招架 讀書 醫術 …), the basic skill outlined first, the arts after it. Used at a teacher's, in 技能… and in 哪裡學…. An art of the bare hand that is not a fist says so in its record (`SkillDef.hand`).

## The newcomer's first ten minutes again (2026-12-29, `python3 tools/walk.py zh-TW 170 [port] [folder]`, taps only what is black)
- Found and mended: on the very first screen 看老榕樹 (a mark's button, 2026-12-28) had pushed 帶路 into 其他, while the guide said to tap it. What is `primary` now always stands first (`deckChips`), unless one is busy or in a fight.
- 拜師 is black only before one with a martial art of his own, from 100 經驗, and only for one without a master: a newcomer has one place, and the carpenter would have had it.
- An errand that wants a skill raised, with its teacher here: the lesson itself is the black button (`hereToDo`), no longer 指引 and then the lesson.
- The dream says what to do (choose a weapon; it is a dream; 醒來 skips it); nobody makes small talk to a dreamer; 氣 of five digits fits its bar.
- A narrow button breaks into two lines instead of 「看…」. English: the guide names the button as it looks (`→ Waiter`), not "Lead the way"; the page for one's looks names no typed command.
- From birth to a master takes about five minutes and 140 taps, a third of them in fights that go on by themselves.

## 主線 on the screen (2026-12-29)
- `#mainline`: one line of 44px above the buttons, always there while one walks about (not in a fight, a dream or the chat): the step, and whom to see and which way. A tap opens the page 主線 (`mainPage`): what one is here to do, why this step, where; a second tap closes it.
- First in 任務 and in 指引; an ochre flag on the maps (`em`); the typed word 主線 / mainline. Within the first town and below 3000 經驗 the black button leads there, after what is in hand; farther off it is a place on the great map, not a ride.

- 主線 page (2026-12-30): what to do next (➤) stands first, then what the step is about, then the aim of it all. At the foot it was below the fold on a phone.

- English labels (owner 2026-12-30: 「一個中文字可以代表，但英文一個英文字有時很難明白」): a label says what it does, in words any player of games knows, never a word-for-word rendering (去 Travel, 動手 Gather & make, 休養 Recover, 練功 Train, 任務 Quests; 精氣神內 Stamina, Health, Focus, Qi, whole, above the figures). Where a button needs more than the word, the dictionary has 「word（鈕）」 (`onButton`): Meditate: build qi. The list is in i18n/en.glossary.md; tested.
- The map in English (owner 2026-12-30: 「但人物呢？地圖呢？」): 門 藥 當 錢 are pictures there (client/signs.ts, one for each of the 16 signs; a new sign wants one), people are their own faces instead of the first letter of a name, and under the large map one line says what each is. In Chinese it stays as it was.

- A menu's words never take the room of its buttons (owner 2026-12-30, a photo of 主線 in Safari with the typing line open: 「hard to control」): `placePopup` leaves three rows of buttons, or all, and the words scroll above them. 主線 is now only what to do and whom to go to; the story of the step and the aim are behind 「這一步的由來」. With no room between the tabs and a menu, what is said near by waits in 記錄 instead of lying over the gauges.
- **主線 asks each his own question** (owner 2026-12-31: 「練武的人，找老婆婆做什麼？」, then 「要問的是，花時間去磨針，值得？練了一身倒油技巧，又如何？現在問的都不貼題」): data/worthit.ts has, for every story of the five volumes, a question that fits nobody else and an answer outright, given when the errand is done and kept in 《長生錄》. The first step is called 「練功是為了什麼」, the very words of the old man in the square. **By level** (「我 30 級，一次問完，又打唔贏」): the main line speaks of a person only from `levelOf` on (his `lv`, or what the errand wants, and 1.6 times that where it comes to blows; one to be killed must be no more than half as strong again), and says who is next and from which level; the errands themselves stay open to whoever finds them. Over the buttons of such a person it says how he stands to it: his question, that his errand is in hand, that he has been asked, or that it is too early (`mainWith`); the first, black button asks the very word that hands the errand over (`mainAsk`). A chapter's page says where, then the question, then why (its `say`); the seven chapters of 《後來的人》 are called by whom one meets. `/tmp`-style walk of all 36 steps in a browser (set the state, read bar, page and person) found all of this; do it again after changing the main line.
- **No wait is longer than twenty seconds** (owner 2026-12-31: 「等 20 秒，快轉就 ok」): `WAIT_MAX` in quests.ts caps the `waits` of every errand; the time runs along the foot of the button 「靜靜等著」.

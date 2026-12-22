# Blockverse — notes for Claude

A text MUD in the style of classic Chinese wuxia MUDs (侠客行 / XKX as the main model, with
Eastern Stories 2 / ES2 mixed in), on top of a seed-generated sandbox world (dig, place, craft, build).
The owner develops from a phone through Claude Code in the cloud, and tests on the GitHub Pages build.
Reply to the owner in Cantonese (Traditional Chinese).

## Story and world (decided 2026-12-10, revised 2026-12-13 by the owner: 三國 and 水滸 into the mortal part, 封神 and 西遊 as the 修仙 part; how to mix them left to Claude, 外傳 welcome)
- Main story comes from mature public-domain works, used from the original texts only (never modern films, TV
  or rewritten editions such as 紫青雙劍錄):
  1. 凡人篇 / 江湖篇 (武者): 《三俠五義》, Tang 傳奇 (《聶隱娘》《虬髯客傳》《紅線》《崑崙奴》《柳毅傳》《枕中記》…),
     《水滸傳》 and 《三國演義》. 外傳 welcome: 《水滸後傳》 (陳忱), 《大宋宣和遺事》, 《三國志平話》, 《花關索傳》.
  2. 修仙篇 (修士): 《西遊記》 and 《封神演義》, with their 外傳: 《西遊補》《續西遊記》《後西遊記》, the 四遊記 (《東遊記》
     八仙, 《南遊記》 華光, 《北遊記》 真武), 《武王伐紂平話》. Also 《綠野仙蹤》, 《列仙傳》《神仙傳》, Tang 《杜子春》《裴航》.
  《山海經》 supplies beasts and wild places throughout (seed world spawns).
  副劇 (side stories; owner 2026-12-13): any other Chinese classical novel or short story may come in, and there may be
  many: 唐傳奇, 宋元話本, 三言二拍, 《聊齋志異》, 《閱微草堂筆記》, 《搜神記》, 《太平廣記》, 《儒林外史》, 《鏡花緣》, 《說岳》, 《說唐》…
- How they mix (Claude's design, 2026-12-13): one timeless 江湖, no forced chronology. Each source arrives as scattered
  places (`scene` / `sect`, new world generations) whose own text keeps its era and words; heroes of different books meet
  only as passers-by and in hints, except that side errands may cross over (owner 2026-12-21: 「有分支劇情可以考慮 cross over」;
  first one: 水滸's 孫二娘 ~人參果 長生包子 wants 西遊's 人參果 from 五莊觀's 夜守果園). Stories follow the originals (a famous episode becomes a puzzle: 三碗不過岡 and the
  tiger at night, 三顧茅廬, 祖師's 打三下 riddle). Bridges from 凡人 to 修仙 are the books' own Taoists: 水滸 公孫勝 and
  羅真人 (二仙山), 三國 左慈, 于吉, 南華老仙 (天書), 華佗 (青囊書); 西遊 求道 at 方寸山 makes a 修士 (done). 封神's 闡教
  (玉虛宮, 元始天尊) and 截教 (碧遊宮, 通天教主) are the 修士 sects, with 法寶 as items; 西遊 gives 七十二變 / 筋斗雲.
- 《蜀山劍俠傳》 (還珠樓主, d. 1961) is public domain in Taiwan and China but probably still under copyright in the US
  (URAA restored, 95 years from publication: 1932–49 → 2028–45). What exists (醉道人, 御劍術) stays; add no more 蜀山
  material, take new 修仙 content from 封神 / 西遊 and the classics above.
- 《運天月影》 (owner's own novel, private repo nerv9394/yuntianyueying; author Terry, who is also "Luco" in its
  notes, i.e. the owner) is a secondary part, not
  the main line: add it later as its own region/arc, following its `GLOSSARY.md` when used. Ask the owner before
  putting its unpublished plot into this public repo.
- Never use Jin Yong material or 侠客行/XKX code or text. XKX is the model for mechanics and feel only.

## Progression system (decided by Claude 2026-12-10; the owner left it to us, not tied to the novel)
- Two stages, all names generic genre terms:
  - 武者 (江湖篇): 不入流 → 三流 → 二流 → 一流 → 宗師. Driven by XKX-style combat experience (經驗) and skill
    levels; skills are capped by experience (level³ ≤ exp × 10, like XKX).
  - 修士 (修仙篇 onwards, unlocked by finding a spiritual root / 仙緣 in the story): 煉氣 → 築基 → 金丹 → 元嬰 →
    化神 → 渡劫 → 飛升. Each realm has 初期 / 中期 / 後期 / 大圓滿; breaking into the next realm needs a
    breakthrough (閉關, pills, and from 元嬰 up a 天劫 fight).
- 內力 (wuxia) becomes 真元 once cultivating; 精/氣/神 stay throughout. Martial skills keep working after the
  switch, so a strong 武者 background still matters.
- Built (2026-12-13): realms are records (`C.realms`, data/realms.ts: `need` 最大真元, `pill`, `tribulation`, `bonus` to
  精氣神 max); `Martial.realm` indexes them; `breakthrough` (突破, rules/xian.ts) climbs one step when 真元 is full and
  deep enough, eating the pill (築基丹 for 築基, 凝元丹 for 金丹; made with 煉丹), and from 元嬰 up a 天劫:
  `Martial.tribulation`, `TRIBULATION_STRIKES` strikes over heartbeats (`tribulationTick`), each `TRIBULATION_HIT`% of 氣 max
  growing, lessened by 神 and half-shielded by 真元 (burnt doing it); food and 運氣 between strikes; 氣 to 0 fails it
  (keeps `TRIBULATION_KEEP`% 最大真元). 御劍術 (`cultivator` 武功, sword, 絕招 飛劍取首) from 醉道人.
  符籙 charms (`ItemDef.charm`: `neili`, `stun`, `dmg`, `heal`, `ward` = `Martial.ward` ticks of halved blows) are drawn
  with 黃紙 (說書先生) + 硃砂 (胡大夫) by talisman recipes and burnt with `use` (用, 修士 only; chips in a fight and in the bag).
  陣法: 陣旗 lays a 迷蹤陣 (`TileDef.trap.keep`: holds NPCs who wander in and is not spent); 煉器: 護心鏡 (armour 8)
  and 青鋒飛劍 (sword 50). The 修士 arts are taught by 醉道人; recipes need their mortal roots first (`requires`). `rankOf(exp, m)` names the realm for a 修士;
  each realm widens `neiliCap` by a quarter (so high realms are
  reachable without absurd 內功); the 內 bar becomes 元, hp shows 真元 and the next realm, 武功… has 突破. A quest reward `cultivator: true` makes a
  修士: 醉道人 (峨眉, 《蜀山劍俠傳》; at the 客店; teaches 煉丹 符籙 陣法 煉器 to 修士) gives 醉道人的酒 to those born
  with 仙緣 (3000 exp) and 求道 to anyone (50000 exp), both behind ~仙緣; 說書先生 ~劍仙 points to him.

## 功名 (科舉; owner 2026-12-13: a mortal road of 文武狀元 from the novels, then 官職, troops and sieges; players choose freely
how to play, like GTA, with day-to-day things to do on every road, not only stories)
- `C.degrees` (data/degrees.ts): records with a `track` (文舉 now: 童生 秀才 舉人 進士 狀元; 武舉 to come from 《說岳全傳》
  槍挑小梁王) and `rank`. `Martial.degrees` (track -> id); `holdsDegree` counts higher ranks; quest `reward.degree` grants,
  `reward.strip` takes a whole track (革去功名); `QuestDef.degree` / `ReactionDef.degree` ask for one. score / finger show 功名.
- Built (world generation 17, 應天府 from 《儒林外史》): 周進 (學道, 至公堂): 讀書應考 (讀書識字 20) → 院試 (號舍, silent `waits`) →
  鄉試 (號舍 at night) → 會試 (策問: 蘇軾 was 宋) → 黃門官's 殿試 (午門 at 寅時) → 狀元 and 狀元袍. 范進中舉 (范母; 燒酒 to 胡屠戶
  with 范進 there: the slap, the 老母雞), 兩莖燈草 (嚴監生, 趙氏 ~手指), 王冕 (湖邊, teaches 書法), 馬二先生 (選文, repeatable for
  秀才), 潘三 ~槍手 (槍替: 500 兩, then 革去功名) against 周進 ~槍替 (查辦槍替: hand the 浮票 to the 學道).
- 官職 are degrees too (track 官職: 知縣, 知府; `DegreeDef.pay` 俸祿 into the bank each game day via `Game.payDay`,
  `troops` = men one may lead). Bribes: quest `reward.taint` adds `Martial.taint`; at `TAINT_IMPEACH` (3) the report ends
  with the 御史: every paying post struck off, half the money carried fined. 不問凡事 (owner 2026-12-13): `RealmDef.aloof`
  (金丹 on) closes quests with `QuestDef.mortal` (功名, posts, cases, wars) and `recruit`.
- 兵馬 (rules/army.ts): `NpcDef.recruit` (price a man, `cap` or the posts' troops, `needQuest`); `Martial.army` {men,
  morale}; quest goal `siege` {room, name, men, wall, moveTo}: `siege` (攻城 chip there) starts `Martial.battle`, `armyTick`
  each heartbeat (`BATTLE_RATE`, 兵法 = skills with `SkillDef.command`: 基本兵法 from 兵曹, 孫子兵法 from 諸葛亮 after 三顧;
  morale falls when losing; `ItemDef.grain` 糧草 eaten every `GRAIN_TICKS`; rout below `ROUT_MORALE`), `retreat`, `dismiss`.
- Built (world generation 18): 清平縣衙 (師爺: 上任 for a 進士 → 知縣, repeatable 審理積案; 兵曹: recruit, 剿匪, 基本兵法; 倉官
  sells 糧草; 灰闌記 (張海棠, the chalk circle) against 馬大娘's 收下茶錢 (taint); 梅氏 鬼斷家私 (《喻世明言》 滕大尹: the will in the
  行樂圖's mount); 考績 after 灰闌 → 知府). 祝家莊 (《水滸傳》): 宋江 ~祝家莊 → 鍾離老人's 白楊樹 rule gets you through the 盤陀路
  (moveTo 獨龍岡下) → 三打祝家莊 with 宋江's troops (recruit for 梁山 after 投名狀), 孫立 opens the gate (moveTo 莊內), 祝彪.
- Built (world generation 19): 東京校場 (《說岳全傳》): 宗澤's 武舉 (箭道: carry 長弓 from 牛皋 + 射, secret `minSkill` 拳腳 20 →
  武秀才; 舉+石 with 拳腳 50 → 武舉人; 槍挑小梁王 = kill 柴桂 → 武狀元) against 張邦昌's 讓魁 (認輸: money, taint, 武進士);
  岳飛 teaches 岳家槍法 after it; 從軍 → 統制 (track 武職, 1500 troops, 牛皋 recruits). 西城 (《三國演義》 空城計): 王平 ~司馬懿 →
  open the gate (開+門) → on the 城樓 with the 瑤琴, `noArmy` (secret: no troops led) and `waits` 30 → 羽扇.
- 守城: a `siege` goal with `hold` (and `waves`): `wall` counts for your side, each wave of `men` comes on when one is
  beaten (+10 morale); retreating, leaving or breaking starts the waves over. Chip reads 守城.
- Built (world generation 20): 赤壁 (《三國演義》): 周瑜's 草船借箭 (`within` 1440; on 魯肅's boat at 江心, in `fog`, 擂鼓/吶喊) →
  魯肅 ~東風 借東風 (七星壇 at 三更, silent `waits`) → 周瑜 recruits (needQuest) → 火燒赤壁 (siege of the 曹營水寨, wall 0.3) →
  都督佩劍; 黃蓋 tells of 苦肉計. 梁山: 宋江 ~高俅, 三敗高太尉 (after 祝家莊): hold 金沙灘 in three waves.
- Battle maths are Lanchester-like (losses follow the other side's strength): men count squared, so check new sieges
  with a run (≈ strength × men² on each side).
- Next: more posts and wars (水滸 征方臘, 三國 more battles), 修仙 / 西遊 batches again.

## 正邪 (owner 2026-12-13: quests leaned 正派, add villains and opposed sides; then "正反只是修行方式，沒有絕對", like
the same root of 佛、道、魔: 正 and 邪 are two ways, neither is the bad one)
- `Martial.virtue` (data/virtue.ts): neutral names from 正道領袖 to 魔道巨擘 (`virtueName`, shown in score as 正邪 and in
  finger as 名聲). Moved by quest `reward.virtue` and by killings (`karmaOf`: `NpcDef.karma`, else `TAG_KARMA` by tag:
  killing 鎮民 / 俠客 / 師父 leans 邪, killing 惡霸 / 賊 / 妖怪 leans 正). Gates: `QuestDef.virtue` {min,max},
  `Apprenticeship.virtue` {min,max,refuse}, reactions `virtueMin` / `virtueMax` (folk wary of 邪 or hail 正; 俠客 attack
  a 魔道巨擘, 惡霸 attack a 正道領袖, 惡霸 nod to their own).
- Built: 馬強 ~投靠 燒賬簿 (against 艾虎's 黑賬簿 and 北俠除霸) → repeatable 劫鏢 (kill the 鏢師 on 清平縣's 衙前街); 曹操 ~阿斗
  獻阿斗 (against 單騎救主; then 曹操 recruits) → ~赤壁 赤壁守寨 (hold the 曹營水寨 in three waves, against 火燒赤壁);
  申公豹 at 崑崙's 登天石階: master (family 旁門) for 修士 with virtue ≤ −150: 旁門左道 (force), 飛頭術 (dodge).
- Built (world generation 25): 襄陽王府 (《三俠五義》): 展昭 ~盟書 → 破銅網陣 (secret `minSkill` 機關 30, say 消息/機關 →
  moveTo 沖霄樓; 沈仲元 takes you down) → search the 錦匣 → 盜盟書 (正) against 襄陽王 ~投效 除錦毛鼠 (kill 白玉堂, 邪) → 鄧車
  takes disciples (family 襄陽王府, `virtue.max` −100): 大聖擒拿手 (絕招 神手摘星). 牛魔王 ~護扇: warn 羅剎女 (小心/猴)
  against 二調芭蕉扇 → 大力牛魔拳.
- Built (world generation 26): 誅仙陣 (《封神演義》 第七十七、七十八回): `QuestDef.family` (only disciples of that line): 廣成子
  ~誅仙陣 破誅仙陣 for 闡教 (kill 烏雲仙: 誅仙劍) against 烏雲仙 ~誅仙陣 守誅仙陣 for 截教 (kill 廣成子: 番天印 法寶); no
  正邪 either way (two teachings of one root).
- Built (world generation 27): 長葉林 (《說唐》): 程咬金 ~皇槓 劫皇槓 (kill the 押槓官: 宣花斧, 三板斧 絕招 劈腦袋鬼剔牙掏耳朵,
  邪 15) against 秦瓊 ~皇槓 護皇槓 (silent night watch on the 長葉林官道: 熟銅鐧, 秦家鐧法 絕招 撒手鐧, 正 15).
- 妖怪 sides: 村姑 (白骨夫人) ~土地 堵土地的嘴 (kill the 土地, against 三打白骨精) → 白骨爪; 佳人 ~道士 除道士 (kill the 太原
  道士, against 窺窗 / 除畫皮鬼) → 畫皮術 (修士 disguise art, level 15).
- Built (world generation 28): 西南山村 (〈嬰寧〉: 王子服 ~梅花 lends the flower → say 梅花 / 王子服 in her yard); 酆都 (《南遊記》,
  修士): 華光 ~救母 三下酆都 (free 吉芝陀 in the 地牢: 金磚, 邪 15) against 判官 ~華光 守陰司地牢 (silent watch: 判官筆, 正 15);
  武當山 (《北遊記》): 磨針婆婆 ~鐵杵 鐵杵磨針 (`waits` 72) → 繡花針, 真武 teaches 玄天劍法 (修士; 絕招 龜蛇二將).
- Built (world generation 29): 華陰縣 (〈促織〉): 鬥蟲 (rules/cricket.ts; `ItemDef.cricket` strength, `NpcDef.cricket` {name,
  power, min, max}; your strongest against theirs, odds by strength, `CRICKET_DEATH`; chips on the person; 蟲販 sells 土狗子 /
  青麻頭 and bets, 好事少年 (蟹殼青) and the 縣令 take bigger stakes); 成名 ~促織 → search the 古陵 (青項金翅) → ~小促織: carry the
  little cricket to the 縣衙 and 獻.
- Built (world generation 30): 海外諸國 (《鏡花緣》): 唐敖 ~君子國 好讓不爭 (say 太便宜 / 多給 in the 君子國 market, 正 10);
  大人國: reactions on entering show a cloud by 正邪 (五彩 / 黑 / 灰).
- Built (world generation 31, 《搜神記》): 干將舊宅 (〈三王墓〉): 莫邪 ~雄劍 / 楚王使者 ~千金 both want the 干將劍 (search
  the 堂後石上 pine: 「出戶望南山，松生石上，劍在其背」): 劍歸眉間尺 (莫邪劍, 正 15) against 獻劍楚王 (千金, 邪 20). 庸嶺
  (〈李寄〉): 李寄 ~大蛇 lends 蜜麨 → kill the night 大蛇 at the 蛇穴 (正 20).
- Everyday jobs: 賭坊 (rules/dice.ts, `NpcDef.dice` {min,max}: `gamble` 大/小 with three dice, triples the house's; 莊家 in
  應天府's 秦淮茶樓, chips 押大 / 押小); 押鏢 (威遠鏢局 總鏢頭 on 清平縣's 衙前街: repeatable askTopic quests per route, each
  `gives` a 鏢貨 and `within` a time, a carry secret at the destination; asking again gives the next route). Help page 營生.
- 車馬行 (owner 2026-12-15: a shortcut between towns, paid, at different prices, with a cost; rules/travel.ts): NPCs with
  `NpcDef.travel` (車馬行掌櫃 in 青石鎮 客店, 應天府, 清平縣, 東京, 許都, 臨安, 蘇州, 滄州, 華陰, 南陽); standing in one's room
  remembers it (`Martial.stations`, via `visited`); `travel` {how: jiao | ma, to} (坐轎 / 騎馬 <地方>, chips 坐轎… / 騎馬… on the
  keeper, priced per cell) puts you on the road (`Martial.journey`, heartbeats by speed; nothing else allowed; halt gets off,
  no refund); 轎 5 文 a cell at 3 cells a beat, 馬 2 文 at 8 but costs 氣 (a third of the cells) and 精 (a sixth) on arrival.
  御劍術 now has `fly` 30: a 修士 flies with it like 筋斗雲 but only with a sword in hand (🗡 chips in 去…).
- 青石鎮 everyday errands (owner 2026-12-16: more work so a newcomer is never stuck for money), all repeatable: 胡大夫 採藥
  (three 草藥, 250 文), 張鐵匠 收鐵 (five 鐵 after 送鐵, 400), 王教頭 清剿野狗 (five 野狗 after the first hunt, 300), 錢掌櫃 送信 (to
  茉花村's 丁家莊大廳, minExp 300, 400). The 接任務 chip shows only when a quest within the player's experience is open.
- 主劇情起步點 (owner 2026-12-16: every main story has a starting point, and 青石鎮 leads to each, directly or not, so
  progress joins up bit by bit): 說書先生's shown topic 書目 names the books; asking a book's name (askTopic) gives a visit
  errand to its start and, on report, tells who there carries the story on: 水滸 → 景陽岡 酒店, 三國 → 隆中 草廬前, 西遊 →
  花果山 澗水源頭, 封神 → 渭水 磻溪釣台, 儒林 → 應天府 至公堂, 說岳 → 東京校場, 說唐 → 長葉林官道, 聊齋 → 蘭若寺前, 八仙 →
  東海邊大路 (`story-*`); 三俠五義 starts in town with 展昭 and 說書先生's 茉花村 errand, 唐傳奇 with the night 黑影. Indirect:
  店小二 消息 tells of the 景陽岡 tiger, 應天府's examinations and the storyteller.
- 同行 (owner 2026-12-16: 名、利、權, three ways to bring a strong NPC to fight for you, each dearer than training yourself;
  rules/ally.ts): `NpcDef.ally` {way, virtue | price | degree, ticks}: 名 (`fame`: 正邪 ≥ virtue and it costs that much: 展昭 150,
  武松 200, 秦瓊 150, 歐陽春 300; leaves if you turn 邪), 利 (`money`: 時遷 15000, 程咬金 30000, 鄧車 60000 文), 權 (`power`: an
  office, each call +1 taint: 捕頭 for 知縣, 牛皋 for 統制). `hire` / `unhire` (邀同行 / 僱用 / 調派, 散夥; chips on the person and
  請X回去 in 眼前); one at a time (`Martial.ally` {npc, left, paid}, `NpcState.ally`; owner 2026-12-16: 名 and 權 keep company for a day of play,
  ALLY_TICKS 43200, then go; a 利 hand has no end but asks its `fee` (else a third of its price) every FEE_TICKS 1800, an hour of
  play, and leaves when you cannot pay: 時遷 5000, 程咬金 10000, 鄧車 20000); `allyTick` keeps it at your side
  (no wandering) and joins your fight; its kills count for your quests and 正邪 (in `die`), never your experience; it goes
  home when time is up, when you fall, or when it falls.
- More everyday: 釣魚 (rules/fishing.ts: a rod `ItemDef.rod` beside water, `fish` costs `FISH_JING` 精; catches are items with
  `ItemDef.catch` {weight, level} drawn by weight under the 釣魚 art (`SkillDef.angling`, taught by 茉花村's 老漁翁, who sells
  魚竿); a 釣魚 chip shows by water); 懸賞 (清平縣 捕頭 ~懸賞: repeatable kill notices for 山賊, 野狗, 九尾狐, 狍鴞, 猾褢).
  Registry ids given twice are reported by checkContent (`Registry.dupes`; a second 漁翁 once silently replaced 茉花村's).
- Built (world generation 32): 瓜洲渡口 (《警世通言·杜十娘怒沉百寶箱》): 孫富 ~十娘 說合 (persuade 李甲 to sell: money, 邪 25;
  the original ending) against 杜十娘 ~箱子 一片真心 (say 真心 to 李甲: 夜明珠, 正 20; a kinder ending).
- Built (world generation 33): 滄州 (《閱微草堂筆記》): 河干寺老僧 ~石獸 河中石獸 (the 講學家 says dig in place, the 老河兵
  ~石獸 says 上流: only a search on the 上游河灘 finds it); 書齋主人 ~鬼 亦何足畏 (at night in the 書齋 say 何足畏 / 不怕 to the
  縊鬼, 曹竹虛's laugh).
- Built (world generation 34): 宛市 (宋定伯捉鬼): the night 夜行人 ~誰 → say 我亦鬼 → ~怕 (唯不喜人唾) → ~宛市 → spit (唾) at the
  宛市 → 1500 文. 皮革 (art `pige` on 基本工藝, taught by 景陽岡's 獵戶, who now buys hides): 狗皮 ×4 → 皮甲, 虎皮 + 狗皮 ×2 → 虎皮甲.
- Built (world generation 35, two more bridges to 修士): 華山雲臺峰 (李復言〈杜子春〉): 老道士 ~煉丹 守藥爐 (minExp 20000; sit
  silent 60 heartbeats in the 丹房 while idle reactions throw illusions at you; a word starts over) → 修士. 藍橋驛 (裴鉶〈裴航〉):
  老嫗 ~玉杵臼 (buy it from the 玉器老翁 for 200 兩) → 藍橋搗藥 (silent `waits` 48 by day, `night: false`) → 修士.
- Built (world generation 36): 臨安 (《醒世恆言·賣油郎獨佔花魁》): 朱十老 ~賣油 (repeatable: carry the 油擔 to 昭慶寺 `within` 300);
  秦重 ~花魁 十兩銀子 (carry his savings to 王九媽家) → 一夜守候 (night, silent `waits` 30 in the 花魁繡房, 正 15); 王九媽 ~吳八
  雪中救花魁 (kill 吳八公子 on the 湖船, 正 15) against 吳八公子 ~花魁 替公子請人 (say 公子有請 at 王九媽家 at night, 邪 20).
  賣油翁 (歐陽修) ~射箭 但手熟爾 (say 手熟: 潛能).
- Built (world generation 37): 蘇州閶門 (《初刻拍案驚奇·轉運漢遇巧洞庭紅》): buy 洞庭紅 from the 果販, 張大's ship (ferry) to the
  吉零國市 (an island), 販洞庭紅 (repeatable: ten for 3000 文, a trade run); `search` the 荒島 next door for the 鼉龍殼 → 瑪寶哈 ~鼉龍
  pays 五萬兩. 秦宮鳳臺 (《列仙傳·蕭史》): 蕭史 ~吹簫 (修士) lends the 玉簫 → say 吹簫 on the 鳳臺 at night → 鳳翎 (法寶 heal).
- Other ways through (owner 2026-12-14: simpler routes too, but solved by typing): `NpcDef.hiddenSells` (暗盤: bought only by a
  typed `buy`, never listed or chipped; a `~` topic hints at it: 獵戶 虎皮, 華佗 靈芝/草藥, 胡大夫 草藥, 胡屠戶 老母雞, 當舖朝奉 迷穀);
  `secret.alt` (other conditions that also solve a 迷題, at once: 迷穀 worn through the 盤陀路, 水性 40 + 潛 for 柳毅's letter, a
  ghost's `guise` for 宋定伯). Hints never spell out a riddle's answer.
- 靈石 (owner 2026-12-14: for cultivating, and usable as money; world generation 39): items 下品靈石 (1000 文) and 中品靈石 (a
  hundred 下品; recipes lingshi-he / lingshi-fen both ways) with `ItemDef.spirit`: `use` (吸收 / 煉化, 修士 only, not in a fight)
  pours it into 真元 through `pressInto` (the same pressing as 打坐). `NpcDef.currency`: a shop that asks its prices in that item
  (坊主 in the 坊市: 築基丹 5, 凝元丹 20 下品靈石). 靈石礦脈 (scene): `lingkuang` tiles with `TileDef.cultivator` (only a 修士 digs
  them) and `TileDef.mine` (dug even inside a place; grows back); 兌換商 sells 靈石 for silver and buys them back at half; 礦頭
  tells how. 夜叉, 大蛇 and 烏雲仙 may drop 靈石.
- Built (world generation 40): 漢陽江口 (《警世通言·俞伯牙摔琴謝知音》): 俞伯牙 ~知音 高山流水 (night on his 官船; his idle tune
  climbs a cliff, then pours like a river: say both, 山+水) → ~子期 摔琴謝知音 (鍾公 ~子期 tells of the 江邊新墳; find it → 斷弦).
  長樂村花園 (《醒世恆言·灌園叟晚逢仙女》): 秋先 ~張委 護花 (kill 張委, 正 15: 園中鮮果) against 張委 ~花園 打花 (wreck the garden,
  邪 20); 花神 at night. 青青世界 (董說《西遊補》, 修士): 虛空主人 ~萬鏡樓 走出萬鏡樓: 掃鏡童子 (ferry) pushes you into the
  enclosed 鏡中 (鏡中人 lets you out); say the 鯖魚's true name (~鯖魚: take off the fish, put in a heart) → moveTo 萬鏡樓, 驅山鐸 (法寶 stun).
- Built (world generation 41): 緱氏山 (《列仙傳·王子喬》): 王子喬 (night, 嵩高山) ~家人 山中捎話 (say 七月七… to 桓良 in 緱氏村) →
  桓良 ~子喬 緱氏山頭 (night, silent `waits` 24 on the 緱氏山巔: 白鶴翎, 法寶 heal). 博望坡 with 新野 (《三國演義》 第三十九回):
  劉備 ~夏侯惇 火燒博望 (recruit needs 三顧 `lz-sangu`; siege of 夏侯惇軍 in the valley, 1500 men, wall 0.3, 正 10) against
  夏侯惇 ~新野 探新野 → 取新野 (his troops; siege of the 新野 gate, 500 men, wall 1.5, 邪 10). 鄉市 (《聊齋志異·種梨》): 破衣道士
  ~梨: buy a dear 香梨 from 賣梨的 and bring it → the tree grows on the spot, six pears back.
- Built (world generation 42): 淳于棼宅 (李公佐〈南柯太守傳〉): 淳于棼 (sells 燒酒) ~槐安國 南柯一夢: drunk (new secret field
  `condition`: a C.conditions id) on the 東廡 say/emote 睡 → the dream; the ant nest under the 古槐 told on report. 幫源洞 (《水滸傳》
  征方臘): 宋江 ~方臘 征方臘 (after 三敗高太尉; 梁山 troops, siege 500 men wall 0.6, moveTo the 金殿) against 方臘 ~守洞 守幫源洞
  (his own troops, no gate; hold three waves of 250, wall 1.5, 邪 10). 六和寺 老僧 ~潮信 tells of 魯智深's 「聽潮而圓，見信而寂」.
- Built (world generation 43): the 清官 road (owner 2026-12-16: an honest way up through 官場, but very hard; 《三俠五義》):
  開封府 (包拯 in the 大堂, 公孫策, the 鍘房) and 陳州 (龐昱's 軟紅堂 behind strong aggressive 侯府護衛, the 龐府管家 on the
  street, a blind 瞎眼婆婆 in the 天齊廟破窯). 包拯 ~清官 (shown) 投效開封府: 知府, minExp 50000, 正邪 ≥ 200, then say 為民 /
  百姓 in the 大堂 with clean hands (no taint) → ~陳州 陳州放糧 (正邪 ≥ 250; kill 龐昱, exp 600000 → 巡按御史, rank 3, 俸 2000)
  against the 管家's ~案子 收下 (100000 文, taint 2: the 御史 strikes you down at the next report) → ~狸貓 狸貓換太子 (巡按,
  minExp 300000, 正邪 ≥ 400; `search` the 破窯 for the 金丸, then at night, clean, carrying it, say 娘娘 there → 龍圖閣大學士,
  rank 4, 俸 5000). 師爺 (清平縣) ~清官 / 升官 points to 包公.
- 帝位 (owner 2026-12-16; world generation 44, 皇城: 金鑾殿 with 天子 and 太監總管, 太師府 龐吉, 禁軍大營 討伐大將, 宣德門;
  rules/throne.ts; degree 皇帝 in track 帝位; `Martial.throne` {how, days, tax, unrest, wave}): three ways up. 禪讓 (`shan`,
  quest jl-shanrang from 天子 ~禪讓: after 狸貓換太子, 龍圖閣大學士, minExp 1000000, 正邪 ≥ 800, silent `waits` 48 in the 金鑾殿
  with clean hands; 包拯 ~天子 points there) against 逼宮 (`cuan`, quest jl-mouni from 龐吉 ~謀反: 正邪 ≤ −200, his troops, siege
  the 宣德門 3000 men wall 1.2 → moveTo the 金鑾殿; unrest starts at the revolt mark, so armies come every day); 收買 (`mai`,
  `buythrone` 收買人心 at an NPC with `NpcDef.sellsThrone`: a post and BUY_PRICE 2000000 文; each day BUY_UPKEEP 50000 × (1 +
  days/4), revolt when it cannot be paid). Quest reward `throne`. Each game day (`throneDay` from `payDay`): tax × TAX_UNIT 2000
  into the bank (`tax` 稅率 0–60), unrest + (tax − 20) above TAX_SAFE else −5; at UNREST_REVOLT 100 the `NpcDef.punisher`
  (討伐大將) is sent onto you, skills and pools × (1 + 0.3 × (wave − 1)). Dying loses the throne; `abdicate` 退位.
- Bigger places (owner 2026-12-16: places were too small, most 5×5 or 7×7; XKX sect areas run to dozens of rooms, a scale to aim
  at): world generation 45 makes 東京 (`bianjing`, 21×21, scattered) one walled city in place of 東京校場, 開封府 and 皇城 (their
  records end at 44; the old room keys live on inside it so every NPC and quest still finds its room): six gates, 御街 from
  南薰門 to 宣德門 and the palace, 太師府, 禁軍大營, 校場 in its own walls, 開封府, 樊樓 (酒保 sells), 瓦子 (說話人), 馬行街
  (夜市小販), 大相國寺 (知客僧 ~菜園: 魯智深's willow), 汴河 with 州橋 (牛二 the 潑皮 ~寶刀: 楊志賣刀, done) and 巡街禁軍 who
  wander. 臨安 followed in gen 51, 蘇州 and 應天府 in gen 52; next sect grounds.
- Gen 45 also mends (`mend` in data/places.ts: a copy from 45 with tiles or room keys changed, the old record ending at 44) rooms
  nobody could step into (王九媽家 and 花魁繡房 in 臨安, 鳳臺, 江邊新墳, 嵩高山, 緱氏山巔) and room keys two places shared, where
  `findRoom` sent people to the first (赤壁's 艄公 and 魯肅's boat stood in 長坂坡's river; 宛市, 蘇州閶門). A test checks that
  no NPC stands on an unwalkable tile and no two places of one world share a room key. NPC homes and secret rooms must be
  walkable tiles (house, stone and citywall are not).
- 圖中圖 (owner 2026-12-16: interiors, so a place can be far bigger than its block on the map): `PlaceDef.inside` places are
  laid in a pocket far south (`POCKET_Y` 100000, `POCKET_STEP` apart along x; `inPocket`), never on the map; the rest of the
  pocket is the `void` tile (not walkable, not dug: places are protected). A legend cell with `to` (a room key) is a door:
  a `move` onto it puts you (and those following) on the first cell of that room (`Game` move, `PlaceLayout.doorTarget`).
  Doors go both ways as two records (outer door `to` the arrival room inside, inner door `to` a room outside); land on a plain
  cell with a room key of its own (a siege or secret room must not be a door cell, which you never stand on).
  `PlaceLayout.outside(x, y)` gives the outer cell an interior's door stands at, so the client measures 帶路 / bearings / far
  walks on the world map; the client path-finder (`pathStep`) steps through doors. checkContent: a door's room exists in
  some place of overlapping generations, and an interior's edge is walls or doors.
- Built (world generation 46): 東京's palace block is walls with 宣德門 a door into 大內 (17×13: 金鑾殿, 文德殿, 後宮, 御花園,
  太液池, 政事堂, 樞密院, 殿前司, 御膳房, 太監值房); 宣德門前 (`jl_gate`, the 逼宮 siege room) stands outside it. 開封府 is a door
  on the street into 開封府衙 (13×11: 大堂, 二堂, 書房, 鍘房, 府牢, 校尉班房, 後花園). 梁山泊's island is a mountain with
  金沙灘 and the 第一關 door into 梁山山寨 (19×15: three passes, 聚義廳, 軍師房, 箭樓, 文書房, 藥房, 鐵爐, 斷金亭, 水寨, 後山).
- 一百單八將 (owner 2026-12-16: 梁山 should have its 108), in batches. First batch (gen 46 rooms; those in old rooms show in
  older worlds too): 吳用 (teaches 基本兵法), 李逵, 花榮, 阮小五, 阮小七, 劉唐, 安道全 (醫術, 針灸, 藥理), 蕭讓 (讀書識字, 書法),
  金大堅, 湯隆 (鍛造, sells weapons), 扈三娘, 張清, 秦明, 呼延灼, 關勝; 楊志 on 東京's 州橋 (楊志賣刀: ~牛二 → kill the 潑皮 牛二
  → teaches 楊家刀法, 絕招 吹毛斷髮). With the first ten that makes 26. Next batches: 盧俊義, 晁蓋's men (公孫勝 done, 白勝),
  朱仝, 雷橫, 解珍解寶, 孫二娘 and 張青 (十字坡), 顧大嫂, 樊瑞, 凌振, 徐寧 (鉤鐮槍), 史進, 朱武…, each with a story where the
  book gives one.
- Built (world generation 51, owner 2026-12-22: 「繼續幫我完善，未做的都先做」): 梁山's second batch in rooms already there: 朱仝, 雷橫, 陶宗旺 (石工),
  柴進, 李俊, 張橫, 楊雄, 黃信, 穆弘, 索超, 董平, 朱武 (基本兵法), 凌振, 張青 (十字坡). 登州 (scene, north-east; 第四十九回): 樂和 ~顧大嫂 獄中傳信 →
  顧大嫂 ~劫牢 登州劫牢 (kill 包節級) against 毛太公 ~獵戶 買囑節級 (carry his silver to the jail, 邪 20) → 解珍 ~毛太公 後園的老虎 →
  解氏叉法; 解寶, 孫新, 鄒淵, 鄒潤. 盜甲: 湯隆 ~雁翎甲 → `search` 東京's 殿前司 for the 雁翎鎖子甲 (armour 10: hand it over or keep it) →
  徐寧 (殿前司) teaches 鉤鐮槍法; then 宋江 ~連環馬 大破連環馬 (hold the shore, three waves of 300: 500 men just do it). 芒碭山 (scene,
  south-east): 公孫勝 ~樊瑞 降混世魔王 (修士, silent `waits` 24 in his storm) → 混世流星銅鎚 (法寶). That makes 59 of the 108; next:
  李應, 燕順, 王英, 歐鵬, 蔣敬, 裴宣, 皇甫端, 侯健, 孔明孔亮, 單廷珪魏定國, 楊林鄧飛…
- The greater 臨安 (gen 51, 21×21, in the small record's place in the list so the scatter order holds; after 《夢粱錄》 and 《武林舊事》):
  西湖 outside the west wall, seven gates, 御街 to 和寧門, 北瓦, 清河坊, 豐樂樓, 貢院, 炭橋藥市, 宋五嫂's soup, all the 賣油郎 rooms.
  濟公 (《濟顛語錄》, 《濟公傳》): 監寺 大殿 → 濟公 ~木頭 (three 燒酒) → 運木古井 (say 夠了 at the well) → 伸腿瞪眼丸. 碾玉觀音 (《警世通言·
  崔待詔生死冤家》): 璩秀秀 ~郭排軍 守口如瓶 (正 15: 碾玉觀音) against 郭排軍 ~秀秀 帶秀秀回府 (money, 邪 15). 
- The greater 蘇州 (was 蘇州閶門; the sea and 吉零國 to its north as before) and 應天府 (gen 52, 21×21 each, in their old records' places in the
  list, every old room kept). 蘇州: 十五貫 (朱㿥《十五貫》): 況鍾 ~婁阿鼠 (read 「鼠」 for him in the 東嶽廟, 正 15) against 婁阿鼠 ~十五貫 遮眼錢
  (false witness, 邪 25); 唐寅 ~秋香 書僮華安 (《警世通言·唐解元一笑姻緣》: in 布衣 say 華安 at the 華學士府); 虎丘劍池: swim to the 池中石磯
  and search → 魚腸劍; 書場, 繡坊, 玄妙觀, 滄浪亭, 寒山寺. 應天府 (《儒林外史》): 沈瓊枝 ~鹽商 利涉橋上 (正 15) against 宋家管家 ~沈瓊枝
  捉拿逃妾 (邪 20); 鳳四老爹 ~萬中書 三副夾棍 (拳腳 60) → 鳳四拳 (絕招 八磚齊碎); 杜少卿, 王太, 荊元. Next: sect grounds (峨眉 aside), 揚州.
- `node tools/roomserver.mjs [port]` runs the room server on this machine (its own bare WebSocket, nothing to install); set
  `blockverse.server` in the page to try rooms in a browser. The join, reconnect and idle curtains were tried with it 2026-12-22.
- Next: more opposed pairs wherever a story has two sides.
- 話本 (owner 2026-12-21: 「玩家可以當睇小說咁追蹤整個主劇情發生，去到一個劇情點會有另一個 hints 或座標去下一個劇情點，要簡單容易，
  直到看完整個故事；劇情解謎不影響發展，任務不接不做沒影響」; he chose one line per book, read on arrival, kept to reread):
  `C.sagas` (data/sagas.ts: book `name`, `intro`, `chapters` {room, title, text, way}, told in our own words after the
  originals) for 水滸傳, 三國演義, 西遊記, 封神演義 and 三俠五義. `saga` action (rules/saga.ts) follow / drop: begun only where
  an NPC with `NpcDef.sagas` stands (說書先生); `Martial.sagas` (book -> chapters read). `Game.visited` → `sagaStep`: standing
  in the next chapter's room reads it (an event with `saga` {id, ch}); a chapter whose room the world lacks is passed over
  (`nextChapter`); nothing else changes (no exp, money or quests). Client: `#sagaSheet` (`openSagas`: the books with progress,
  a book's opening and chapters read to reread; `readSaga`: a chapter, then 下一回在<place>・<room>（bearing）, the
  chapter's `way` for islands; see 座標 below); not at the storyteller, the book shows where he is.
  Ways in: 任務 → 話本…, the storyteller's menu 話本…, typed 話本 / saga. checkContent: every chapter room exists, someone tells them.
  The episode itself is offered, never pressed (owner 2026-12-21: 「可以接到任務，亦應該可以互動，不過不是強制參加」): a chapter's
  `quests` and `people` show under it (`sagaLinks`, 想親身走一遭？): each quest with its giver and his 座標 or, standing
  by them, 問<giver>「<first askTopic word>」 / 向<giver>接任務; done ones ✓, ones in hand 在辦, failed ones gone; people with their 座標 or
  見 (their menu). checkContent checks the ids.
  Length (owner 2026-12-21: 「大作最少每部 50 回，否則連劇情都看不出來；其他會散亂形式在四處出現，與任務相關」): each great book gets
  at least 50 chapters, a book at a time (水滸傳 52, from 洪太尉誤走妖魔 to 蓼兒洼; 三國演義 53, from 桃園三結義 to 三分歸晉; 西遊記 57, from 仙石孕猴 to 五聖成真, with
  《西遊補》's 鯖魚夢 told as an aside; 封神演義 51, from 女媧宮題詩 to 武王分封; 三俠五義 54, from 狸貓換太子 to 盜回盟書);
  the lesser stories stay scattered as places and quests. Several chapters may share a room: arriving reads every chapter
  that comes next there (`sagaStep` runs on; one event from the first), and the sheet pages through what was read (‹ 上一回 /
  下一回 ›). Chapters are edited in data/sagas.ts (English added to en.tsv by hand, then merge.mjs). Where a book's place is
  missing from the world, a chapter is told in a stand-in room of a near place (天宮 on 崑崙, 朝歌's palace in 大內, 西岐 in
  許都), its text keeping the book's own place names. Every chapter room must have a cell one can stand on (tested; walls,
  woods and water rooms are not).
  Playable episodes (owner 2026-12-22: 「繼續開發劇情」; 60 of the 267 chapters could be played, now 123): 37 errands in rooms and with
  people already there, each behind a hidden word of its giver and linked under its chapter (`quests`), ids by book: `sh-` 野豬林,
  風雪山神廟 against 火燒草料場, 智取 against 押送生辰綱, 私放晁天王 (`within`), 鬥殺西門慶, 醉打蔣門神 (`condition` drunk), 劫法場 (巳午), 智取玉麒麟
  → 火燒翠雲樓; `sg-` 沽酒未歸 against 寧教我負天下人, 轅門射戟, 火燒烏巢 (siege), 舌戰群儒, 蔣幹盜書, 義釋曹操 against 軍令狀, 七擒孟獲 (seven
  times: 藤甲), 水淹七軍 (in rain); `xy-` 流沙河, 四聖試禪心 against 撞天婚, 井底君王 (水性 20), 號山聖嬰 (火尖槍), 真假美猴王 (六耳), 尋回袈裟
  against 謀財放火; `fs-` 雲中子進劍 against 焚燒木劍, 羑里演易 (六十四), 牧野之戰 (siege; 周武王 recruits); `sx-` 茉花村比劍 (仿湛盧劍), 忠烈祠題詩
  against 御貓守夜, 祭寇珠. New foes: 西門慶, 紅孩兒, 黑熊精; 丁月華. Then 《封神演義》 (41 more `fs-`, 45 of its 51 chapters): 洗去題詩, 冀州城下
  (hold), 炮烙諫臣 against 添炭, 送走兩位殿下, 伯邑考撫琴, 歸途三兔, 肉球, 鬧海 against 水淹陳塘, 一枝震天箭 against 問箭 (石磯 lives), 翠屏山行宮,
  莫回頭 against 道友請留步, 賣麵 (in wind), 諫鹿臺, 文王拉車 (八百), 無心之菜 (比干 lives), 開關 against 閉關, 送藥, 魔家四將 (混元傘), 變 (`guise`),
  冰凍岐山, 搶草人, 破黃河陣 (混元金斗) against 為兄守陣 (縛龍索), 絕龍嶺 (雌雄雙鞭) against 太師遺言, 指地成鋼, 哼哈, 犁鋤之誓, 金臺拜將 (兵法 30), 萬仙陣後,
  白魚, 梅山七怪 (照妖鏡), 散鹿臺之財 (after 牧野), 斬妲己 (do not speak) against 一念之仁, 封神臺點名. New: 敖丙, 石磯, 魔禮青, 雲霄, 聞仲, 袁洪.
  Then 《三俠五義》 (36 more `sx-`, all 54 of its chapters; 162 of the 267 in all): eight opposed pairs: 擊鼓鳴冤 against 攔住告狀人, 燈下的刺客 against
  行刺包公, 陰曹審郭槐 against 給郭槐遞話, 破魘魔法 against 替法臺守燈, 蘆花蕩的界 against 過界撒網, 聽見石子響 against 投石問路, 放走倪太守 against
  替馬強看牢, 喚住白五爺 (he lives) against 張網待鼠; riddles: 六指血印 (木匠), 御札三道 (鍘), 金相公是誰 (錦毛鼠), 八賢王的世子 (第三); 捉花蝴蝶
  (kill 花沖, night, 東京 瓦子). New: 雨墨 (樊樓), 項福 (陳州), 花沖.
  Riddle answers in English: every `secret.words` entry needs a line in en.tsv (test/answers.test.mjs); `said(text, word)` (i18n.ts)
  matches a spoken line in any language and case, and what others hear stays as spoken (`text` is no longer localized).
  A giver with nothing else to talk of shows the word (no `~`), or only a reader of the 話本 would ever ask. Next: the chapters still
  without one in the other four books (list them by `quests` empty).
  座標 and people (owner 2026-12-22: 「說書劇情到的位置沒人物，而且覺得給坐標比帶路好」): every chapter room has someone (116 witnesses,
  `people` on the chapter, each telling the episode in a chat line); chapters are found by coordinates (`coordText` in main.ts: from
  青石鎮廣場 (`spawnSpot`), interiors at their door, 「東 12・北 5」), shown in the sheet, its links and 指引, with your own in the map's
  top-left corner (`.mapcoord`); 帶我去下一回 / 去找 / 去見 walks are gone and `guideTarget` no longer leads to chapters (帶路 stays for
  the newcomer's errands and the storyteller).
  The newcomer's road leads on into them (owner: 「大劇情起點要與新手任務接上」): once the 引導 chain is done, `guideTarget` is the
  storyteller while no book is followed; after that 指引 gives the next chapter's 座標.
  Your own 座標 stand on the room card beside its name (`.coord`, set in `showRoom`; owner 2026-12-22: 「如何知道現在座標」).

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

## Content growth (owner 2026-12-13: add 武功, character stories, 迷題 and 門派 a little at a time)
- Tools for stories and puzzles (all records): an ask topic written `"~…"` is answered but never offered (`npcTopics`), so
  one person's story leads you to ask another; `QuestDef.askTopic` hides a quest until its giver is asked that word (plain
  任務 never gives it, and no 接任務 chip shows); goal `secret` (`room`, `night`, `shichen`, `weather`, `wear`, `wield`, `carry`, `minSkill`, `noArmy`, `guise`, `clean`, `condition`, `words`, `waits`: heartbeats of silence in
  the room, a word or leaving starts over (`active.waited`); checked on
  entering, each heartbeat and on say / emote by `Game.secretCheck`; the quest log shows only `hint`, `text` is the scene
  when it comes true); `NpcDef.teachAfter` (a 奇遇: skills taught once its story is done, no 拜師); `ReactionDef.item` hands the player
  something (a token, a clue); `RoomText.finds` hides an item that `search` in that room turns up once per character
  (`Martial.found`).
- Done: 聶隱娘「一擊不中」 (from 《聶隱娘》: 空空兒 strikes once; 于闐玉 on the neck): 更夫 黑影 → 說書先生 ~聶隱娘 / ~于闐玉
  → 當舖朝奉 ~于闐玉 (sells it) → 聶隱娘 ~于闐玉 gives the quest → at night in the 城隍廟 wearing it → she teaches 蠛蠓身法.
- Done: 展昭「巧取三寶」 (《三俠五義》 ch. 50 / 56: 白玉堂 steals 三寶; 丁二爺 poses as 費七 with a 腰牌): 展昭 ~三寶 gives it →
  丁兆蕙 ~三寶/費七 tells the trick → 莊丁 (陷空島 莊園) gives his 腰牌 for 燒酒 (reaction `item`) → in 通天窟 carrying it,
  say 費七 to 醉李 (goal `carry` + `words`) → 展昭 teaches 燕子飛 (`teachAfter`).
- Done: 紅線「紅線之問」 (袁郊《紅線》: the 金合 from 田承嗣's pillow, 太乙神名 on her brow): 說書先生 ~紅線 tells the tale →
  紅線 (night, 茶館, plays 阮咸) ~金合 asks what was on her brow → say 太乙 there at night → she teaches 龍文匕法 (絕招 金合探囊).
- Done (world generation 7): 臥虎溝 (《三俠五義》 沙龍's valley): 沙龍 鐵面金剛 (master, 體格 16; 金剛掌, 絕招 鐵面金剛),
  智化 黑妖狐 (master, 悟性 16; 黑狐刀 絕招 妖狐回首, 狐蹤步), 艾虎 (repeatable 艾虎的酒); 沙龍 ~山洞 hides 山洞怪聲: the
  《山海經》 狍鴞 (北山經, night only) in the cave.
- Done: 虬髯客「風塵三俠」 (杜光庭《虬髯客傳》: 紅拂 「妾亦姓張，合是妹」): 說書先生 ~虬髯客 → 虬髯客 ~姓張 → say the words in the
  茶館 → he teaches 踏浪步 (`teachAfter`). 《山海經》 招搖之山: 狌狌 may drop 祝餘 (food) and 迷穀 (`ItemDef.steady`: worn, no
  drunken staggering, 「佩之不迷」); 說書先生 ~山海經 tells of them.
- Done (world generation 8): 霸王莊 (惡霸 馬強, aggressive 惡奴 in the yard): 艾虎 ~賬簿 → search the 書房 (sneaking past the
  惡奴 helps) for the 黑賬簿 → back to 艾虎 → 歐陽春 ~馬強 gives 北俠除霸 (kill 馬強) → he teaches 北俠心法.
- Done: 磨勒「三指之謎」 (裴鉶《崑崙奴》: 紅綃 立三指、反三掌、指胸前小鏡子 = 第三院, 十五夜月圓): 說書先生 ~崑崙奴 → 磨勒
  (night, 南大街) ~啞謎 → say both 十五 and 第三院 there (a `words` entry "A+B" needs every part) → 崑崙飛騰. 《山海經》:
  九尾狐 (east, night only, aggressive; 九尾狐肉 cures poison, 「食者不蠱」) and 猼訑 (south; 猼訑皮 armour); 說書先生 ~九尾狐.
- Done (world generation 9): 洞庭湖畔 (李朝威《柳毅傳》): 說書先生 ~柳毅 → 牧羊女 (the dragon's daughter, herding 雨工)
  ~家書 gives 柳毅傳書 and hands the letter (`QuestDef.gives`) → at the 社橘, carrying it, emote knocking three times
  (叩+三) → back to her for the 開水犀 (`ItemDef.wading`: worn, `TileDef.wade` water is walkable; `canStep`, also used by
  the client's path-finding).
- Done: 呂翁「黃粱一夢」 (沈既濟《枕中記》): 說書先生 ~呂翁 → 呂翁 (客店) ~黃粱 lends the 青瓷枕 (`gives`; whatever a quest
  `gives` is taken back on report or giveup) → emote/say 睡 or 枕 in the 客店 carrying it: the whole dream of a life → 清心訣.
- Done: 張別古「烏盆訴冤」→ 展昭「烏盆案」 (《三俠五義》 ch. 5): 張別古 (square) ~冤魂 hands the 烏盆 → at night in the 城隍廟
  carrying it, say something with 冤 → the pot tells of 劉世昌 → report → 展昭 ~趙大 → kill the 窯戶 趙大 (south gate).
  符籙 also has 遁地符 (`charm.recall`: out of a fight to the 城隍廟).
- Done (world generation 10): 景陽岡 (《水滸傳》 第二十三回): 酒家 (三碗不過岡, 透瓶香), the 榜文 at the 山神廟 (巳午未 only),
  獵戶's 景陽岡 errand, the 吊睛白額大蟲 (night, 岡頂; 虎皮) → 武松 teaches 玉環步 and 鴛鴦腳 (絕招 醉打). 靈臺方寸山 斜月三星洞
  (《西遊記》 第一、二回): 樵夫 points the way, 須菩提祖師 answers 術 / 流 / 靜 / 動 with 不能長生 and ~長生 gives 求道方寸山:
  he strikes thrice, hands behind his back, shuts the 中門 → be at the 後門 at 三更 (`secret.shichen: [0]`) → a 修士.
- Done (world generation 11): 梁山泊 (《水滸傳》), an island in the 八百里水泊: 朱貴's tavern on the shore shoots a 響箭 and his boat
  takes you to 金沙灘 (`NpcDef.ferry` + `ferry` action 坐船, chip on the person), 阮小二 rows you back. 宋江 (聚義廳) asks a
  投名狀 (kill 馬強 of 霸王莊); 林沖 (教場; 基本槍法 / 林家槍法, 絕招 豹子頭; 長槍 from 張鐵匠) and 魯智深 (菜園; 羅漢拳, 絕招
  拳打鎮關西) take disciples only after it (`Apprenticeship.needQuest`); 燕青 teaches 燕青撲, 張順 水性 and 浪裡白條 (swim 15),
  時遷 潛蹤 妙手 (and wants 燒雞), 戴宗 tells of 神行 甲馬, 公孫勝 (符籙 陣法 to 修士) ~羅真人 points to 二仙山.
- Done (world generation 12): 二仙山 紫虛觀 (《水滸傳》 第五十三回): 公孫勝 ~羅真人 gives 上二仙山 with his letter → 羅真人 ~修道
  gives 靜坐松鶴軒 (`waits` 48: the patience 李逵 lacked) → a 修士; 羅真人 teaches 五雷天心正法 (修士 內功, 絕招 五雷轟頂),
  符籙, 陣法. 隆中 (《三國演義》 三顧茅廬): 說書先生 ~臥龍 → 童子 ~孔明 three times: leave word (一顧), come back in snow
  (二顧, `weather: ["snow"]`; 雪 added to C.weathers), wait silent in the yard while he sleeps (三顧, `waits` 24) → 諸葛亮
  teaches 八陣步. 華佗 (藥舖) teaches 五禽戲 for eight 草藥 (and 針灸, 藥理).
- Done (world generation 13, 《三國演義》): 汜水關: 關羽 (關公帳, reading 《春秋》) ~華雄 gives 溫酒斬華雄, a timed quest
  (`QuestDef.within` heartbeats from `active.since`, `late` text; `Game.questClock` fails it) → kill 華雄 on the 關樓 before
  the wine cools → 春秋刀法. 長坂坡: 趙雲 ~阿斗 gives 單騎救主 → search the 枯井 (finds 阿斗) past wandering 曹兵 → carry him
  to 張飛 on 長坂橋 (he roars the pursuers back) → back to 趙雲 (`QuestDef.takes` removes 阿斗) → 龍膽槍法. 說書先生 ~關公 /
  ~長坂坡 tell the tales.
- Done (world generation 14, 《封神演義》): the 修士 sects. 崑崙山 玉虛宮 (闡教): 南極仙翁 ~拜師 gives 崑崙求見 (three 靈芝; pays
  a 乾坤圈), then 太乙真人 takes disciples (玉清訣, 火尖槍法 絕招 風火輪); 元始天尊, 姜子牙 (下山, 願者上鉤), 白鶴童子 (申公豹).
  金鰲島 碧遊宮 (截教, an island: 截教道童 at 望鰲崖 flies you over, 金鰲童子 swims you back): 多寶道人 gives 碧遊宮聽講 (`waits`
  24 before 通天教主), then takes disciples (上清訣, 上清劍訣 絕招 誅仙劍氣); 趙公明 trades a 定海珠 for a 虎皮. New rules:
  `Apprenticeship.needCultivator`; a 修士 may leave a mortal master for such a line (never one 仙家 line for another);
  `QuestDef.cultivator`; 法寶 are charms with `keep` (not used up, 真元 each time): 乾坤圈, 定海珠, 混天綾, 打神鞭.
- Done (world generation 15): 渭水 磻溪 (《封神演義》; 姜子牙 moved here from 崑崙: in gen-14 worlds he is gone): his straight
  hook, ~釣什麼 → say 王 and 侯 (「只釣王與侯」) → 打神鞭. 陳塘關: 哪吒 (九灣河, 混天綾), 李靖 (總兵府, 震天箭); the 荷塘 hides
  蓮花 for 太乙真人's ~蓮花 (蓮花化身, 修士) → 混天綾. 許都 (《三國演義》 第六十八回): 曹操's feast, 左慈 ~柑子 / ~天書, a 挑夫
  sells 柑子 → peel one (剝) at the feast carrying it: 曹操's are empty → 擲杯戲曹操 makes a 修士 and opens 遁甲術 (修士 dodge).
- Done (world generation 16): 花果山 (《西遊記》 第一回): the monkeys at the 澗水源頭 promise to crown whoever dares the falls;
  老猴 ~大王 → say/emote 跳 there (`secret.moveTo`: you land in 水簾洞, 「花果山福地，水簾洞洞天」); 小猴 (`ferry.label`
  跳出瀑布) takes you back → 猴兒酒. 通背猿猴 tells of 佛、仙、神聖 and points to 方寸山. After 求道 須菩提 teaches 筋斗雲
  (`SkillDef.fly`: `fly` to any named spot for `FLY_NEILI` 真元; 去… shows ☁ chips) and 七十二變 (`SkillDef.disguise`:
  `transform` hides you from beasts `TRANSFORM_TICKS`; chip in 武功…).
- Done (world generation 21, 《西遊記》): 高老莊: 高太公 ~妖怪 lends 翠蘭的繡衣 → wear it in her 繡房 at night, silent →
  the pig flees → 雲棧洞: say 取經 → 豬剛鬣 kneels (九齒釘鈀) and teaches 九齒釘鈀法 and 天罡三十六變 (修士; a second
  disguise art). 火焰山: 土地 ~芭蕉扇 → 羅剎女 hands a 假芭蕉扇 to anyone who says 借 (reaction) → 一調: fan the 火焰山下, the fire
  flares → 二調 (`cultivator`): in a borrowed shape (secret `guise`: `Martial.guise`, set by `transform`) say/emote 茶 in the
  芭蕉洞 → the real 芭蕉扇 (法寶) → 三調: 牛魔王 ~口訣 lets slip 「呬嘘呵吸嘻吹呼」 → say it at the 火焰山下.
- Done (world generation 22): 蘭若寺 (《聊齋志異·聶小倩》): at night 小倩 ~黃金 offers both sides (one hidden word may hide
  several quests: `topicQuest` gives the first not yet in hand): 非義之物 (say 不要) against 收下黃金 (a 羅剎鬼骨) → 歸葬小倩
  (search under the 白楊, bury: 葬/埋) → 燕赤霞 teaches 燕氏劍訣 (絕招 劍囊白光); night 夜叉. 太原王生宅 (〈畫皮〉): 道士 ~邪氣 →
  peek through the window at night → kill the 佳人 for the 人皮 → 桃木劍. 白虎嶺 (《西遊記》 第二十七回): 土地 ~白骨 → kill
  the 村姑 (白骨夫人, respawns fast) three times.
- Done (world generation 23): 東海之濱 (《東遊記》): 呂洞賓's 八仙過海 = reach the 蓬萊仙島 by any means of your own (swim,
  開水犀, …; no boat), then 鐵拐李的葫蘆 (法寶 heal), 呂洞賓 teaches 純陽劍法 (修士); 張果老's 紙驢 carries you back. 漢鍾離 ~十試
  (minExp 30000): sit silent on the 蓬萊閣 with clean hands (secret `clean`: no `Martial.taint`) → a 修士 (another bridge).
  勞山 (〈勞山道士〉): 砍柴 (ten 木頭) → 剪紙為月 (night, silent) → 穿牆術: say/emote 低頭+衝 in the 道觀 with clean hands
  (moveTo the walled 後院; 道童 lets you out) → 道袍.
- Done (world generation 24): 西梁女國 (《西遊記》 第五十三、五十四回): say 渴 to the 艄婆 for 子母河水 (condition 懷胎) → 驛丞
  ~肚子痛 → kill 如意真仙 (drops 落胎泉水, `food.cure`) → 女王 ~婚事 offers both sides: 招贅為王 (money) against 辭婚西行
  (通關文牒). 西湖 (《警世通言·白娘子永鎮雷峰塔》): 許宣 ~借傘 → in rain on the 斷橋 carrying a 雨傘 (he sells them); 法海 ~白娘子
  lends the 缽盂 (罩 her in the 保安堂: 雷峰塔) against 青青 ~救 (warn her: 快走 → two 靈芝).
- Next, one batch at a time (each: a story, a puzzle, a 武功, or a sect): 封神 (more 法寶), more 聊齋 (嬰寧), 二拍,
  南遊記 / 北遊記, 說唐.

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
- Which kind of world (owner 2026-12-18: 「公開、私人、offline 畫面有明顯不同」): `body[data-world]` solo | room | public, set in
  `updateStatus`; a tag in the top bar (`#worldTag`: 單機 gold, 房間 <code> blue, 公開世界 jade; tap = the ☰ sheet) and the top
  bar tinted with a coloured line across the top for a room (blue) or the public world (jade); 連線中 left the clock.
- Claude reads it at https://blockverse.fangcunjianghu.workers.dev/feedback (plain text, one note a line: #id, author,
  title, text) on a schedule, fixes what is clear, and answers in src/shared/data/feedback.ts (`FEEDBACK_REPLIES` by note
  number: status 已收到 / 修好了 / 會做 / 考慮中 / 不打算做 / 問清楚, date, text). In the public world `read <n>` shows the replies under
  the note and the list marks each note with its latest status, like comments on an issue.

## Loading
- The English dictionary (~1 MB) is not in the start-up modules: `LOCALE_MODULES` in main.ts imports
  data/locale_en.js only when English is chosen (at boot from `blockverse.lang`, or by ☰ 語言), filling `C.locales`'
  empty `dict`. The choice is kept per browser. A language switch redraws the room card and the status bar. A first visit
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
- A full-screen loading page (`#splash`, put into index.html by scripts/copy-public.mjs with its own inline style, since
  style.css may be what is still loading; owner 2026-12-18: 「長時間離開回來後先出 loading 畫面全 screen，得內容準備好再顯示」)
  covers the page from the first moment: the 方寸 seal, the name, a running bar and 載入中; after 8 s it adds that a slow
  line takes longer, on an error or after ~40 s it says the game did not load with a 重新載入 button (a phone back after a
  long break has no cache and a slow line); once main.ts sets `__booted` (its last line) it fades out and is removed.
- English UI (owner 2026-12-18): CSS under `html[lang="en"]` lets labels wrap, drops the wide letter-spacing and
  capitalises the first letter of labels and lines (not help boxes, where commands are shown as typed); NPC, place and
  quest names are Title Case in en.tsv; the status bars use short labels (`精（量表）` → E, V, S, F / Q). merge.mjs keeps
  what en.tsv says over the old chunks, so hand fixes in the .tsv stay.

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
the text one panel (owner 2026-12-15, after trying an overlay: walking by the map needs no buttons, the text must not jump
or be covered, and the bottom row may go too): the buttons (two wrapping rows, `.deck` 100px) with the dock below, OR the map with its joystick in exactly the height
they give up (`layoutNav` measures `.controls` before and after; `mapRows` fits as many odd rows as that holds and
stretches the squares; `mapShown`, `mapFit`; `renderDock` keeps the dock hidden while the map shows; the strip clips (`overflow: hidden`) and
the players' key floats over the map's bottom edge, taking no row: the map never covers the text nor shrinks); the way back is a
按鈕 button under the joystick (`#panelBack` in `.stickcol`, owner 2026-12-15: so the map can show more); the dock's
地圖 tab (just before 更多; first when the joystick is on the left) brings the map; a fight shows the buttons until it ends. (owner's wish 2026-12-11: map and text swapped): the map strip (13×5 tiles, 9×5 beside the joystick). Tapping a
square walks there by itself (client BFS over walkable tiles, a fresh path before each step, each step a normal move;
any other command stops it; tap yourself = look). Beside it a joystick (hold and drag = keep walking, light tap = look),
on the right, left or off from the ☰ sheet (`blockverse.stick`). Bottom: the pad (only when both map and joystick are
off), at most three rows of chips, then the command input. Chips are the everyday way to play (owner 2026-12-11: typing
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
說出來 / 做出來 chips (say / emote it); a person's 問話 ends with 問別的… (opens the typing bar with 問<name>, for words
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
them): one or two as pills, more as one line (`.folkline`, 「此處 5 人：」) turning through their names every 2.2s (`tickerTimer`; tap the name to meet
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

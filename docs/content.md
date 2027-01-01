# Stories, places, errands, posts and arts: what is built and how

Moved out of CLAUDE.md word for word on 2026-12-22; add new notes here, the short rules stay in ../CLAUDE.md.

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
  `Martial.tribulation`, `TRIBULATION_STRIKES` strikes over heartbeats (`tribulationTick`), each `TRIBULATION_HIT`% of 氣 max (`TRIBULATION_MORE` more for each later 天劫; a third of it goes deep)
  growing, halved by a 護身符, lessened by 神 and half-shielded by 真元 (burnt doing it); food and 運氣 between strikes; 氣 to 0 fails it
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
  wander. 臨安 followed in gen 51, 蘇州 and 應天府 in gen 52, 揚州 and the sect grounds in gen 53.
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
  A giver with nothing else to talk of shows the word (no `~`), or only a reader of the 話本 would ever ask.
  座標 and people (owner 2026-12-22: 「說書劇情到的位置沒人物，而且覺得給坐標比帶路好」): every chapter room has someone (116 witnesses,
  `people` on the chapter, each telling the episode in a chat line); chapters are found by coordinates (`coordText` in main.ts: from
  青石鎮廣場 (`spawnSpot`), interiors at their door, 「東 12・北 5」), shown in the sheet, its links and 指引, with your own in the map's
  top-left corner (`.mapcoord`); 帶我去下一回 / 去找 / 去見 walks are gone and `guideTarget` no longer leads to chapters (帶路 stays for
  the newcomer's errands and the storyteller).
  The newcomer's road leads on into them (owner: 「大劇情起點要與新手任務接上」): once the 引導 chain is done, `guideTarget` is the
  storyteller while no book is followed; after that 指引 gives the next chapter's 座標.
  Your own 座標 stand on the room card beside its name (`.coord`, set in `showRoom`; owner 2026-12-22: 「如何知道現在座標」).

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

## Tidying (owner 2026-12-22: 「先整理，剩下可以其他途徑補」)
- Old errands are linked under the chapter they tell (182 of the 267 chapters now have something to do); a book's contents page marks each
  chapter read 可走一遭 / 在辦 / ✓ 走過 (`sagaMark` in main.ts). The other chapters are to be filled in other ways, not by errands for the count.
- 說書先生's doubled topics (聶隱娘, 紅線, 崑崙奴, 虬髯客) are one each and shown; 師爺 考績 and 胡大夫 草藥 are no longer hidden by another topic.
- Two people and two errands no longer share a name (燒紙老人, 學認藥).

## The other chapters, the witnesses and everyday work (owner 2026-12-22: 「yes all 3 can consider」)
- 親手試一試: the 85 chapters without an errand each have `act` {do, words, text} (data/sagas.ts): a small thing done in the chapter's room, by a tap
  on 試試 in the 話本 sheet (`saga` action, op `act`, `ch`) or in words (say / emote, `sagaAct` in rules/saga.ts; any of `words` or `do`, in either
  language). First time +20 潛能, kept in `Martial.acts` by book and title as written. Not an errand: nothing in the log, nothing gated.
  With them every one of the 267 chapters has something to do (tested).
- 46 witnesses who had only one chat line now have a topic: what came before or after, from the side of someone who stood there.
- Repeatable work (`job-*`, no askTopic, so 接任務 shows): 梁山守望 (楊雄), 木牛運糧 (西城老軍 → 街亭), 江東修船 (eight 木頭), 放天馬 (御馬監), 挑麥進城
  (西岐), 開封夜巡 (州橋 at night), 遞送公文 (鍘房衙役 → 定遠縣). Pay is within what other work brings (`node tools/review.mjs pay`). Help page 營生.
- Reviewed from other sides (owner: 「try diff way to review and test」), which found what the tests had not:
  - three chapters stood in rooms only an errand opens (一打 / 三打祝家莊, 沖霄樓), so a reader was stuck: moved to 盤陀路 and the 銅網陣. Every chapter
    must be reachable on foot or by boat (test/reader.test.mjs).
  - 76 errands could not be begun in English: a topic (`~甲|乙`) and its errand's `askTopic` (`甲|乙`) now share one dictionary line, and a topic is
    matched against the person asked (`names` in i18n.ts), not through one global list of words.
  - aggressive ones leave a reader be in the place of the next chapter or the one just read (`sagaGuest`).
  - a story's scene (`GameEvent.scene`: a 迷題 come true, an `act`) stays on the screen until tapped; it used to go after five seconds.

## World generation 53 (owner 2026-12-22: 梁山's other 49, bigger sect grounds and 揚州, more 聊齋 and 二拍, 「試試」 everywhere, 「keep add 劇情 and test」)
- 梁山's 108 are complete. Every one of the 267 chapters has an `act`.
- 揚州 (21×19, rooms `yzc_*`; 《太平廣記》, 《唐詩紀事》, 《齊東野語》, 《陶庵夢憶》): 張老 / 韋義方 舊席帽 (say the thread's colour in the druggist's), 杜牧 with two
  opposed errands (牛僧孺 平安帖 / 李御史 風聞奏事), 瓊花 with two more (老道 守花 / 汪鹽商 移花), 二十四橋, 鑒真, 柳敬亭, coach house, 扛鹽包.
- 聊齋: 濟南府 (`jnf_*`: 偷桃; 席方平 in two steps, opposed by 羊富翁) with 冥府 as an interior behind the 城隍廟 (`mfu_*`); 陵陽 (`lyx_*`: 陸判 in two steps,
  畫壁); 順天 (`stx_*`: 石清虛, 藏石 opposed to 奪石).
- 二拍: 劉東山 (順天 村酒店), 謝小娥 (獨樹浦 `dsp_*`: the twelve words, then 申蘭, open from 120000 where the odds are about half), 懶龍 (蘇州, 一枝梅).
- 說書先生 has a hidden topic for each of these, and names them under 聊齋.
- Sect grounds have an inner part behind a door (interiors): 丁家莊內院 `mhn_*`, 盧家莊內院 `xkn_*`, 沙家莊內寨 `whn_*`, 玉虛宮後山 `kln_*`, 碧遊宮後島 `jan_*`,
  武當山上 `wdn_*`, with 13 people and one repeatable duty each (`duty-*`; `family`, so for disciples only; 武當's is open to anyone).
- A door's letter in a place's legend must be a free one (崑崙's `N` was taken, which hid 南極仙翁's room), and nobody may live in a door's room.

## The other side (2026-12-22, ten errands opposed to ones that had only one side; no new places)
- 水滸: 鄭屠 三千貫文書, 西門慶 十兩銀子的酒, 蔣門神 無三不過望 (water the wine), 牛二 第三件好處. 三國: 孟獲 瀘水夜渡, 曹營老卒 十五里鹿角. 西遊: 精細鬼 叫他一聲,
  車遲國 小道士 隔板猜枚, 濯垢泉村姑 衣架上的衣裳. 封神: 小狐狸 墳裡的小狐. Each is linked to the chapter of the errand it opposes.
- One who attacks on sight cannot give an errand: a small one of his side stands nearby and gives it (精細鬼, 小道士, 老卒, 小狐狸).
- `against` works both ways, so it is written on the newer errand only.

## Well-known people who had nothing to ask (2026-12-22, twelve errands, no new places)
- 林沖 草料場外的信 (東京小巷), 魯智深 聽潮 (錢塘江), 燕青 六六雁行 (樊樓; 36 + 72), 李逵 一口水 (沂嶺), 阮小七 御酒, 武松 遲出早歸, 張飛 二十騎 (長坂坡樹林),
  寧采臣 窗上的劍囊, 白娘子 盜仙草 (崑崙), 王冕 兩幅荷花, 莘瑤琴 油店裡的老夫妻, 嬰寧 不笑的時候 (after 拈花一笑). Those from a 話本 book are linked to its chapter.

## 梁山's clerks and the immortals (2026-12-22, fourteen errands, no new places)
- 梁山: 金大堅 錯刻的圖章 (潯陽樓), 裴宣 改一個字, 花榮 第三隻雁, 扈三娘 清明的客人 (扈成). 陷空島: 盧夫人 補好的白衣.
- 天宮: 太白金星 有官無祿 (花果山), 蟠桃園土地 數桃子, 看爐童子 四十九天 (巽), 瑤池仙女 多寫的一張請帖. 老黿's question is taken to 靈山.
- 崑崙 / 金鰲 / 武當: 黃龍真人 打頭陣的膏藥, 金靈聖母 做不成，就回來 (絕龍嶺), 無當聖母 漏了的名字 (龜靈聖母), 王靈官 第三隻眼 (滴水巖).
- English everyday words ("Do" for 動手, "It" for 結果) no longer answer a riddle (`EVERYDAY` in i18n.ts); test/answers.test.mjs says two ordinary lines to every
  riddle and expects silence. Mind it when choosing `words`: 好 was heard in 你好.

## The middle of the road (2026-12-22, checked with pace, fights and a list of what each errand pays)
- 心得 (`Martial.insight`, `earnQuiet` / `earnExp` in martial.ts): an errand done without a fight pays at once at most a quarter of one's 經驗 (200 at least);
  the rest is kept as 心得 and taken in while fighting, as much again as the fight brings. Before, three riddles made a newcomer 二流. Nothing is
  lost by doing a story early. Kill errands and sieges pay in full.
- 朱厭 (12000, north) and 蜚 (18000, west) fill the thin stretch between 二流 and 一流.
- Attack arts of one level are within 44–61 % of one another; every one has a teacher. 燕青撲 now has its 絕招, 智撲擎天柱.

## 武功 past a hundred (owner 2026-12-22: 「武功現在有多少？」, 「yes 但好像太少」)
- 127 武功 now (59 before), with 27 技藝 beside them. Four new weapon kinds, each a basic skill 王教頭 starts one on: 棍 `staff`, 鞭 `whip`, 錘 `hammer`
  (`SkillDef.blunt`: a hit is told as a blow, not a cut) and 射藝 `archery` (stones, knives, slingshots, bows). 張鐵匠 sells the plain weapons, 湯隆 the good ones.
- 64 arts, each with the one who uses it in its book: 棍 盤龍棍法 盧俊義, 瘋魔杖法 魯智深, 禁軍棒法 史進, 水火棍法 蔡慶, 花棒 李忠, 伏魔禪杖 法海, 鐵拐杖法 鐵拐李,
  通背棍 通背猿猴; 鞭 呼延灼, 孫新, 牧羊女 (雨工), 鄧飛, 王靈官, 聞仲; 錘 湯隆, 秦明, 徐慶, 陶宗旺, 秋葵; 射藝 張清, 丁得孫, 龔旺, 項充, 李袞, 鳳仙, 展昭 袖箭, 白玉堂,
  劉東山, 花榮, 哪吒; and more 刀, 劍, 槍, 拳腳, 輕功, 內功. Every master now has an 內功 of his own to teach.
- Learnt three ways: `teaches` (anyone), `teachAfter` (after his errand), or as his disciple. An art in `skills` does not make an NPC stronger: only `enabled` does.
- Balance (each against three common arts, 20000 and 150000 經驗): all within 41–61 %.

## Fights that differ (2026-12-22, owner: 「think about improve」, 「you can do all」)
- Every basic attack skill `leaves` its mark now and then (ConditionDef `pct`, `attack`, `guard`, `harm`, `wound`): 拳 winded, 劍 opening, 刀 / 槍 bleed, 棍 numb, 鞭 tangled,
  錘 cracked, 射藝 lamed. A 絕招 with no stun or condition of its own leaves its weapon's mark half the time.
- An NPC with an art for the weapon in hand fights with it, at the level of his plain skill (`npcMartial`), so no one grew stronger.
- From 20000 經驗 NPCs use 絕招 (`npcPerform`): two rounds of gathering, told in words that hint, then it lands. The player answers with 招架 / 閃避 / 搶攻
  (`answerOf`: a string of blows, one great blow, a trick); a right answer cancels it and opens him up. Those with no art use the basic skills'
  `performs`, which no player can have. 王教頭 explains under 絕招. Measured: 呼延灼 at 600000: 55 % without answering, 80 % with. test/fight.test.mjs.

## Errands with choices (2026-12-22): `goal.tale`, rules/tale.ts
- Two thirds of the errands were 「go and say a word」 or 「sit still」. A tale is told in stages: clues to find (`clue`, `clues` needed), a road (`walk` steps, then
  something happens), a clock (`within`, `late`), and choices that cost, need or hurt; `to: "=x"` picks one of `endings`, each with its own farewell and
  reward. What can be done here shows as red buttons (`choose <id> <n>`); the errand page keeps the clues.
- 摸鐘 (公孫策, 《夢溪筆談》), 兩頭豬 (師爺, 《折獄龜鑑》, three endings), 七十把鐮刀 (華陰縣令, 《洗冤集錄》), 元宵失子 (宣德門, 《二刻拍案驚奇》, against time, two),
  棄家贖友 (巴郡 → 南中, 《喻世明言》, a road, two), 板橋店 (東京西水門, 《河東記》, four), 中山狼 (太原, 馬中錫, five).
- `node tools/playtales.mjs` takes every way through every tale; `checkContent` finds stages and endings no choice leads to.
- The compiler: data/locale_en.ts must stay one entry a line (on one line its source map took over a minute). New people and errands go in NPCS_MORE / QUESTS_MORE.

## Two players (2026-12-22, two browsers through the room server, one in Chinese and one in English)
- Another player is a pill in the room card; tapping opens 一起走 (邀他組隊, 答應組隊, 跟著他走, 保護他), 交易 (給東西, 賣東西給他, 給錢), 其他. One waiting for an answer is a red button.
  Whoever asks first leads the team, and the other follows.
- 交易: `offer` holds out goods at a price, `deal` takes them up; the deal names the goods and the price that were on the button, so a changed offer is refused.
- A kill counts for the errands of every team-mate there, and gives them 60 % of its 經驗 (`TEAM_SHARE`); before, only the last blow counted.
- A room speaks Chinese; one who plays in English hears it through the dictionary (`hear` in i18n.ts: whole lines, then the patterns they were filled from).

## Open (checked 2026-12-22; none of it blocks anything)
- More opposed pairs where a story has two sides. 《運天月影》 only when the owner says so.
- Not tried on a real phone by Claude: the buttons and menus of 2026-12-22, 親手試一試.
- Every siege is winnable with the men its own lord lends (`node tools/sieges.mjs`); 許攸 and 蘇護 now lend some too.

## 裝備 (owner 2026-12-22: 「you can do all」)
- data/gear.ts holds it all; rules/gear.ts works it. Four places on the body: 身 (`Martial.wear`, as before), 頭 腳 佩 (`Martial.worn`); `ItemDef.slot`.
  What is worn at the belt (迷穀, 羽扇, 開水犀, 護心鏡…) no longer takes the armour's place.
- `ItemDef.gives` (命中 / 閃避 / 招架 in percent, capped at 40 in all), `leaves` (a weapon's own mark, in place of its kind's), `set` → `C.sets`: 鐵甲軍 (smith's
  work), 行者裝束 (孫二娘's errand 行者打扮, 《水滸傳》 第三十一回), 大力王披掛 (left by 牛魔王, 《西遊記》 第六十回), 干將莫邪 (`carry`: one in hand, one on you).
- Grades: every weapon and every armour of 2 or more has three better-made records, `gangdao~1` 精良 … `~3` 絕品 (`withGrades`): plain ids, so trading, saving and
  selling need nothing new. They come from the anvil (skill beyond the recipe), from the fallen (`dropped`) and from 淬煉 (`temper`): 鑌鐵 and a smith
  (`NpcDef.forge`) or one's own 鍛造. A failure costs the ore only. 鑌鐵: a quarter of armed foes past 100000 經驗, or ten 鐵 at 鍛造 40.
  A new weapon or armour needs its three graded names in i18n/en.tsv (Fine / Superior / Peerless).
- Balance (same fighter against himself): plain 鐵甲 set 54–62 %, 行者裝束 61–81 %, the best there is 70–94 % (the high end only at 3000 經驗).
- Found on the way: 翠蘭的繡衣 could not be put on (armour 0 read as none), so 高老莊降妖 could not be finished. Fixed and tested.

## For the seasoned (owner 2026-12-22: 「you can do all」)
- rules/arena.ts. An `arena` person takes many shapes: `NpcState.as` / `arms` and a fresh `m` for each bout; `trial` starts one, `arenaTick` sees how it ended.
- 銅人陣 (陣中銅人, 青石武館): sixty rungs, `towerExp` = 1000 × 1.4^n 經驗, the same for all; weapon kinds in turn. One starts near a quarter of one's own
  經驗. Each new rung pays 潛能, 經驗 / 心得 and 鑌鐵; `TOWER_GIFTS` on the way. At 300000 經驗 one gets to about 19, at 2000000 about 24.
- 門派大比 (監場官, 東京校場): once in seven game days, five bouts of 0.4 to 1.25 times one's own 經驗 (0.5 to 1.5 till 2026-12-23: at 60000 with arts at six tenths of the cap most lost by the third), 30 heartbeats of rest between. In simulation (all arts at
  the cap; most players hold less) champions: 20 in 24 at 6000, 12 at 60000, 8 at 300000; with arts at eight tenths 11, 5 and 2.
- 高手榜 (`rank`; 說書先生 `ranks`): the hundred strongest mortals by 經驗 (`unranked`: gods and buddhas). A player stands just above the strongest he has beaten in
  a 比試 begun alone with the other whole (`Martial.beaten`). A gift once in seven days (`gift`).

## The middle of the road (review 2026-12-22, 「繼續」)
- A simulated newcomer (real actions, basics only) found the stretch from 1000 to 8000 經驗 thin: 山賊 and 鹿蜀, then nothing one could beat. Added outside the
  gates, each beatable at about its own 經驗 with a blade and 皮甲: 長右 1000, 舉父 2200, 剪徑強人 2800, 土螻 3600, 犀渠 8000 (needs nearer 15000), with bounties
  and 犀皮甲 (three 犀皮, 皮革 20).
- Homes outside the gates: an attacker's is at least 5 cells from any other (`wildHomes`), and a beast never walks onto another beast or into a fight. In some
  worlds 九尾狐 had lived on 鹿蜀's own cell and killed whoever hunted it.
- Money: tempering for sale earns little (at most about 1360文 a try on the dearest sword, for ore that is scarce); a 絕品 takes about 25 鑌鐵 on average.
- 捕頭's 懸賞 come by strength (`topicQuest`): the strongest one may hope to beat first, then the next down. Before, always from the top of the list, so the
  later ones (花沖 among them) were out of reach.
- Two at one stage: the second waits; whoever walks off or drops out frees it. A dropped line in the 門派大比 is no defeat.
- A drop could come graded, and 精良虎皮 served neither the hunter's errand nor 虎皮甲: `raw` things have no grades (checked for every recipe's inputs), old
  ones turn plain on loading, and a graded thing counts for `bring` / `carry` / `wield`.

## Better errands (owner 2026-12-23: 「先改善任務」「一流到宗師也要同時增加」)
- A count of all 425: 264 were 迷題 done by one word or by waiting, and only 7 had clues and choices, all for beginners. Rewritten as tales: 十試, 七星燈, 夜守果園,
  真假美猴王 (same ids, so chapters and saves hold). New, for 一流 to 宗師: 還金合 (60000, after 紅線之問), 五十甲士 (100000, after 三指之謎), 單刀赴會 (120000), 十八兄
  (150000, after 別誇口). `node tools/playtales.mjs` plays all fifteen.
- `TaleChoice.fight`: a bout with an NPC marked `tale` (no one sees him otherwise); won, `text` and `to`; lost, `lost`, and one may try again. `night` on a stage;
  `clean` on a choice. By day the deck shows 等天黑.
- `grown` (quests.ts): a story pays at least 1 % of one's own 經驗 (4000 at most) and half that in 潛能, so an old story is worth hearing late. Repeating jobs do not.
- 江湖傳聞 (任務 → 江湖傳聞, rules/rumour.ts): three untold stories that suit one, who, where and (since 2026-12-27) by which word. Asking for what is beyond one says how
  much 經驗 it takes.
- Foes: 響馬 40000 (w), 獨行大盜 110000 (e), 黑衣刺客 210000 (n, by night); bounties for these and for 朱厭 蜚 窮奇 蠱雕 諸懷 猙 馬腹. By fighting alone: 一流 7 h, 宗師 20 h
  (before 8 and 23), bounties and stories not counted.

## The 主線 (owner 2026-12-29: 「任務不怕多，但現在要一條明顯主線帶動所有事」, 「為何主角存在，主角要做什麼」)
- **Why one is here** (owner 2026-12-30: 「主角是一個天才武痴，就差最後一步」; this takes the place of the first idea, a dream of oneself thirty years on): one was a genius, mad for the art, without a rival, and one step short, because he had
  never looked at another person. On 雲臺峰 the old man asks 「你修了一生，到底悟了什麼？悟空悟了，你卻沒有」, he has no answer, falls, and wakes at 青石鎮 young and with nothing. **What one is to do**: walk the whole road again and look at people; then climb up and answer.
- **白衣老人 is 唐僧, after he became a Buddha** (owner 2026-12-30: 「其實老人就是唐僧。最後一戰才提」, 「這是成佛後的唐僧，會跟原本有出入」): old, calm, with a sense of humour, no longer the one who wept at every demon; after the fight he says that the last step is the hardest, for past it one is no longer in this world. **What the step is** (owner: 「踏出最後一步，是最難一步」, 「簡單點：踏出去就超脫了遊戲，已不存在於那世界，何去不用解釋」): one goes beyond the game itself. It is not 飛升 (a realm 修士 reach and play on in), nor becoming a 仙, a god or a Buddha; where one goes is never told. And how to come back (owner: 「至於再怎麼回來，你已是更高階的存在，自己想辦法」): 唐僧 says just that. The page of 是 / 否 still says plainly that the character cannot be restored. Told once, when the fourth comes in: the three bow to someone behind one, he takes off the white robe, and the spear is a nine-ringed staff. He never fought: one had eyes for nothing but fighting, saw a spear, and for thirty years fought oneself. Never say or hint it plainly anywhere before (tested); what may be found looking back: 「悟空悟了，你卻沒有」 is a master speaking of his disciple, 悟空 was made to listen to sutras for three days after sweeping the two of them off (no headache: the band is gone since he became a Buddha, 《西遊記》 ch. 100), 「你連我長什麼樣子都說不出來」. Who is set upon by all at once hears the chanting and does not see who it is. Everybody stops while he tells it (`trial.hush`), until one taps 「聽完了，再打」 or 60 heartbeats have gone: among the blows it was washed away unread. Afterwards the spear by the door has nine rings.
- **More than 40 asked, or all four at once** (owner 2026-12-30: 「玩家要問多過40一生為的是什麼，才可能打贏最後一關，不然最後一戰必會遭合擊，必敗」): `LAST_LIVES` 40 (data/laststep.ts). With fewer the three disciples strike together to the chanting of one unseen (`trial.all`), do not tire, and take 12% of all one's 氣 a heartbeat whatever one's strength: lost for certain, nothing taken, and one is told how many are wanting. The 主線 asks for 41 before the last chapter, and the menu of answers says how many are wanting before one speaks.
- **最後一步** (`meng-zai`, from 1,500,000, the last step of the 主線; data/laststep.ts, rules/laststep.ts): the old man asks again; five answers, or one's own words (60 characters, `Martial.wu`). Then the four pilgrims, 沙悟淨, 豬悟能, 孫悟空, 唐三藏, come in one
  after another (when those before are worn, or after 24 heartbeats); 唐三藏 never strikes, his chanting gives the others their strength back. Everybody one has asked in his last hour gives 1 % of 氣 and 內力 at each arrival, 40 % at most: at the errand's own
  經驗 13 in 100 win who asked nobody, 54 with twelve (`node tools/bouts.mjs meng`). To lose costs nothing. Then the last page: 是 wipes the character away wholly, asked three times and the name written (`Game.erase(p, true)`: nobody in that world remembers
  him); 否 leads back to 青石鎮, and at the old man's side one may be asked again. Neither is losing. One player at a time in a shared world.
- **觀戰** (owner 2026-12-30: 「甲可以」, then 「他們自己打就行，不必玩家控制」; data/watch.ts, client/watch.ts): the 486 dreams are all of one make (three pages, two choices that change nothing, one a servant looking on), and after five or six in a row one can foretell the next. In a chapter that is a famous fight one now stands in the first row and it is fought out on the stage of the fights, the story running under it. Nothing to press: a tap only hurries it, and one may skip to the end. (For an hour one had to say whether the next blow would be 剛, 快 or 巧; he did not want it.) What happens is what happened. Sixty-four: 三英戰呂布, 溫酒斬華雄 (`shade`: only shadows on the cloth of the tent, as in the novel nobody inside sees it, and it ends before one knows), 斬顏良誅文醜, 過五關斬六將, 葭萌關夜戰馬超 (day, evening, torches: `hour`), 景陽岡打虎, 醉打蔣門神, 大戰二郎神 (every change of shape), 槍挑小梁王, 轅門射戟 (one stands beside the halberd), 戰長沙 (two strings without an arrow), 馬超大戰潼關, 高寵挑滑車 (`ball`: what only rolls), 三打白骨精 (`still`: she never strikes back), 哪吒鬧海, 太史慈酣鬥小霸王, 宛城典韋死戰, 棒打洪教頭, 黑旋風鬥浪裡白條, 三霄黃河陣, 梁夫人擂鼓戰金山 (`war`: two fleets from the masthead; `drum`), 官渡之戰 (told by torches), 八陣圖 (the other army is stones), 三打祝家莊, 牧野之戰 (those who turn round change sides on the stage), 蔣平擒白玉堂, 李元霸錘震四平山 (one dot against eighteen armies: a share under a hundredth), 秦王三鞭換兩鐧. Then 火燒赤壁, 七擒孟獲 (seven times in four turns), 連環馬與鉤鐮槍, 三調芭蕉扇 (birds and beasts), 四聖破陣, 茉花村比劍 (the one that ends well). Then 趙雲救阿斗 (one is 趙雲), 定軍山 (one holds the flag), 北京鬥武, 燕青智撲擎天柱, 楊再興誤走小商河 (the first in the snow), 真假美猴王 (both of one name and one picture). Then 張遼威震逍遙津, 沒羽箭張清 (a child on the wall counts the stones), 紅孩兒, 魔家四將, 澠池縣張奎 (seen from the losing side), 水漫金山. Then 據水斷橋, 火燒瓦罐寺, 哼哈二將 (every blow a mirror), 孔宣阻金雞嶺, 玄武門, 八仙過海. Then 水淹七軍, 一打祝家莊 (one is 石秀), 平頂山蓮花洞, 獅駝嶺 (five turns), 十絕陣, 銅網陣 (heard from below). Last 趙雲截江奪阿斗, 大鬧飛雲浦, 車遲國鬥法, 金兜山青牛, 趙公明, 萬仙陣 (seen by a blade of grass): with these the round is done, what is left tells of people more than of blows. 單雄信不降唐 stays a page: it is a parting, not a fight. One module, and each fight a record: who is there (`folk`), and a few turns of a line while they circle, a line as the blow falls, the blows, who falls, who comes in, the hour. Some 60 chapters are fights by their titles.
- **一生** (data/lives.ts, 82 people of eleven books: 43 of 《三國演義》 and 《水滸傳》, 39 (2026-12-30) of 《封神演義》, 《說岳》, 《隋唐》, 《三俠五義》, 唐傳奇, 三言, 《儒林外史》, 《西遊記》; no two live for the same thing, and not everybody is a hero: 龐昱 lived to have fun, 李元霸 to be told he was good): when the deed of a chapter's dream is done, time stands still and whoever dies there may be asked (`lifePage`; action `saga` op `life`, kept in
  `Martial.lives`, 60 潛能 each, a page of their own: 任務 → 一生). How to write one (「你要了解前因後果再去寫」, 「我不想好像記了又好像沒說」): read the chapter and the original first; the answer comes at once and outright (「為的是…」), then what he did that
  shows it. His examples (關羽 for his brother's dream, 呂布 for himself) were only to show the manner, not to be copied (2026-12-30): think each one out from his whole life. 關羽 lives for 義, repays whoever was good to him, and so ruined his brother's cause at 華容道; 呂布 strikes first because he believes nobody will keep him. 宋江 (owner: 「太沒水準吧，最少他是被逼成為山賊，不是怕被人叫賊吧」) speaks as the leader he was: driven up the mountain, for 替天行道, wrong about the emperor and not about his men. Never make a great man smaller than what he did. And no riddling (2026-12-30, of 岳飛's 「國，就是那些頂著香盆的人」: 「有點不知所以言」): he says plainly what he wanted, what he did for it, and whether it was done. 紂王 (「可能你要再研究一下」, then 「以紂王角度，不知背後的手腳，只聽你一言我一語，你會有什麼想法」): list the whole life first, then sit where he sat. He never learns of 女媧 or the foxes; he wanted to be 服, thinks everyone betrayed him, and believes 妲己 alone was true. The player knows better; he must not. Do this for any great man: what did he himself know? All the others were gone through the same way (「其他人亦是如此」): no one speaks the verdict of later people on himself (that belongs in `later`); what he did not know, he does not say, and the player sees it. **One sentence or two, no explaining** (2026-12-30: 「可以簡單一兩句，無用解釋太多」; tested: 60 characters, 70 for what is asked further). The reasons are in the chapter one has just dreamt, and in the further questions. All 82 were read again that night by three questions (「review 一次所有人」): is it understood at the first reading, is it he who speaks, is he as great as he was. Mended: a last line that was a riddle, 「那件事」 without saying which, a question answered by another. The twelve great ones have `more`: two to four hard questions one may put to them (「宋江一個大首領，只一句？」). Some regret, some were wrong, one never had time to think of it. `later` is from the histories, old poems, old critics or what is told, never modern, and may disagree.
- Walked through on 2026-12-30: between the chapters from 長凳 on there was nothing but 經驗 to gather (28,000 up to 272,000 at a time, with 後來的人 the worst). Now a step of asking the dying stands in each such gap and pays most of what the next chapter wants, so that some 20,000-70,000 are left, which the errands round about pay. `until`: a step put in later is passed once the errand after it is done. 33 people can be asked within about 93 chapters if the books are chosen well; the bar and the page lead to the fewest chapters, be it in a book in hand or one to take up at the storyteller's (`lifeWays`; it used to say 91 chapters on in one book while another had somebody in its first).
- The steps that ask for so many of the dying (1, 5, 8, 12, 16, 20, 24, 28, 32, 36, 41) count them, and point to the next chapter where somebody may be asked (`nextLife`).
- data/mainline.ts, seven parts and 36 steps; rules/mainline.ts works out the step from what one has done, so an old character finds his place, in silence and unpaid. A step wants a chapter (《長生問》, `meng-zai`, 《後來的人》), a master, a first
  chapter of any 話本, or so many lines in a volume of 《長生錄》: 習武 4, 求壽 5, 還童 3, 問道 4, 長成 8. **So every story with a line in 《長生錄》 carries the main line on: a new story that touches the theme gets its line there.**
- Between two chapters far apart in 經驗 the page names three people near by whose story leaves a line (`mainWays`), so there is always somebody to go to (tested from 600 to 450,000). 再三年 now opens at 3000 (was 8000), 最後三招 at 10,000 (was 20,000).
- It gates nothing: any chapter may still be found and done by itself.

## The theme: from training to growing up (owner 2026-12-23)
- His words: 「我想把人從習武、求長壽、返老還童，至修仙求道、求長成，作為背後主題，貫串所有劇情」, 「而運天月影的世界設定會穿插其中」. Asked what of the novel may go into this
  public repo he chose: all of the four kinds offered (the stone steps, the rule of 武者 and age, 月影 and the five countries, 大道至簡), 「但要零碎」; its people 「只做傳聞」.
- 《長生問》, the main line: 一口氣 (0), 再三年 (8000), 磨鏡 (50000), 石階 (200000, 崑崙), 歸凡 (300000, 武當), 長成 (500000), ids `cs-*`, each needing the one before.
  Six people, one man: eighty, sixty, forty, seventeen, seven, and a baby. The text never says so; the red thread on the left wrist and half a tune do. He asks 「你練功，
  是為了什麼？」, and the answer given at the start comes back at the end (`QuestLog.ends`, `TaleChoice.ended`). It gives no power that one needs: only 舊紅繩.
- Between the chapters (2026-12-23): 最後三招 (20000, 阿平 in the 武館, remembers how 再三年 ended), 長凳 (100000, 賣茶的婆婆 outside 長安), 一排石頭 (400000, 掃地道人 on 武當). Not needed for
  going on. `THREAD` (data/longlife.ts, `C.thread`) lists all nine with a sign of where the red cord is next seen: 任務 → 長生錄 → 長生問, and one is reminded once when one's 經驗 is enough.
- `NpcDef.after`: another greeting for one who has done that errand. All eight people of the line have one.
- 長生 (to live for ever) and 長成 (to grow up) differ by one word; that is where it all leads.
- 《後來的人》 (2026-12-24, owner chose it over more pictures: a late story without a fight, 「修仙求道 → 長成」), the mirror of 《長生問》: there an
  old man grew younger from chapter to chapter, here one man grows older, from seventeen to past eighty, and it is oneself, unchanged, whom he
  asks 「這樣對不對？」. Seven tales `hl-*`, each `needs` the one before, the first 長成: 半步 (500,000, 青石鎮), 第五塊板子 (600,000, 藍橋), 比田還大 (720,000,
  臨安 and the sea), 黑頭髮 (860,000, 應天府), 門檻外 (1,000,000, 勞山), 來不及的樹 (1,200,000, 滄州), 天亮的時候 (1,500,000, the square). 16 endings; the last
  remembers the first answer (`ended`). Never said outright that the seven are one man; what tells it: the blue bundle with one patch more each
  time, and that he counts 一、二、三、四、六 (why, his mother says in the third). Keepsake 藍布包袱 (`lanbao`). Two more stages in the middle of each (2027-01-01), still without a fight, each its own way of doing: counting to a hundred beside him and a lamp at night; a beam that is not lifted by counting, and two hammers by night; a field and the rain on the road to the sea; the hair dyed once more, and who should lead; to whom the other half went, and a cloth that turns out blue; a tree let grow crooked, and twenty-six twigs; the third move (放下, from 一口氣), and a patch cut from the bundle for the next one.
  In `THREAD` marked `hou`, with a button and a reminder of its own. `NpcDef.comes: <errand>`: nobody sees him before somebody in the world has
  lived through that errand, so newcomers do not meet seven strangers with nothing for them.
- 《長生錄》 (任務 → 長生錄): six volumes, a line for each of 54 stories, noted when it is first reported. Blank pages are counted, never named.
- `RANK_LINES` / `REALM_LINES`: what one notices on rising. A 武者 ages (first white hair at 一流, sore knees at 宗師); a 修士 does not, and those he knew do.
- Scraps of the novel's world: idle lines of 南贍部洲商人 (five countries), 張鐵匠, 坊主 (spirit roots), 醉道人 and the two children (the stone steps), 胡大夫 (武者 and age), 更夫
  (月影), 須菩提 and 羅真人 (one source), 呂洞賓 (five star seas), 華佗 (body cultivation), 公孫勝 (wards and arrays), 礦頭 (spirit stones), 楊老闆 (rings), 茶婆 (speaking jade), 湯隆
  (grades by colour), 南極仙翁 (spirit veins). Do not gather them in one place. Setting, not story: he said 「多世設，文章內容不要扯太多」, so lines about its people were
  taken out again; only 說書先生 names the book.

## Peoples (種族; owner 2026-12-23: 「if we can add more race?」)
- Ten in data/races.ts: 人類, 山民, 林族, and from the old books 羽民 (《山海經》), 鮫人 (《博物志》), 龍伯族 (《列子》), 君子國人 (《鏡花緣》), 青丘狐裔, 九黎族, 不死民裔 (《山海經》). Gifts sum to
  nothing, at most 3 either way; `perk` is 8 % more from lessons, practice and books in one or two skill families, a point at least; `look` is seen with 看 and told to the AI.
- 身世 (2026-12-23): each of the nine peoples other than 人類 has two stories of its own, `shen-*` in data/quests.ts, limited by `race: [id]`. The
  first is near and open from the start, the second (1,500 經驗) further out; the storyteller gives them under 「身世」, or someone who would know
  (唐敖, 張果老, 王子喬, 蝦兵, 君子國 merchant, 樵夫). Each ends in a keepsake with a line of its own (`ItemDef.desc`). tools/playquests.mjs plays them as that people.
- First sight (data/firstsight.ts, 2026-12-23): six people a race greet it with a line of their own (`NpcDef.greets`) instead of `greet`, the first time and again
  after 1,800 ticks; the same line answers 「種族」 or the name of one's people, and is told to the AI. Everyone starts with a line from 店小二.
- Own sights (data/ownsights.ts, `C.sights`, 2026-12-23): five places a people, one of them in 青石鎮, where the scene card has a line only that people sees
  (`ownSight` in rooms.ts). Words only: no gain, and no riddle's answer in them.


## The newcomer's road (walked as a phone user who only taps what is red, 2026-12-23)
- Walked again 2026-12-26 with `tools/walk.py`, up to 1,500 經驗. What was tedious, and what became of it:
  - Learning at a master's took eighty taps (learn, sleep, learn…). 閉門苦練 (此刻 and 練功) does it by itself until the 潛能 is spent; anything else one does stops it. A sleep at one's own master's takes 4 ticks, not 8.
  - Eight herbs took 25 taps of 搜索: one tap now searches until something is found.
  - Red leads to errands first and to 閉門苦練 last; with 200 潛能 unspent and a master, a bout is led to only if it is easy (`gapOf` under 0.67). Errands in hand near by are led to up to 3,000, not 1,000.
  - 指引 lists all that is in hand (手上的事), with the way to each: only the first had been told of, and red went round in circles at the storyteller's.
  - One lost bout took all the money: under 3,000 經驗 half is kept. 逃走 turns red at 35% 氣, not 25%.
  - Walking, learning or taking an errand gets a sleeper out of bed; before, 帶路 pressed in bed did nothing.
- `guide: 1..9` in data/quests.ts: 初到青石鎮 (reported to 王教頭 himself, `reportTo`), 打好根基, 出城挖材料, 練膽, 城隍廟, 躲得開 (輕功 5), 一口氣 (first chapter of 《長生問》), 拳頭硬 (拳腳 8), 北門怪獸; then 說書先生.
  About eight minutes of taps to 500 經驗. Before, it ended at three minutes and 110 經驗 with nothing red to press and the potential unspent.
- Beyond the road the 指引 button stays until 3,000 經驗, and gives the 座標 of a place one was sent to. Out of 精, food that restores it is offered red.
- A greeting is said again only after 90 ticks (`Game.after`).
- From 3,000 to 8,000 (walked 2026-12-27, tapping only what is red, else 指引): the 里正's six cases carry one from 5,500 to 8,300 in a quarter of an hour. Mended: at the place where an errand's herbs or
  iron are, red says 搜索 / 挖 whatever one's 經驗 (`hereToDo`; before, 指引 sent one to and fro for ever); 閉門苦練 stands on 指引 at one's master's (forty taps → two); 歇到天黑 lets the hours go by in a
  world of one's own, where an errand that speaks of the night is waited for by day (`untilNight`, 122 errands; up to five minutes each); 指引 names work in hand and near by up to 20,000, not 8,000; of the
  rumours at one's own strength the dozen nearest come first.
- From 8,000 to 20,000 (2026-12-27; data/midway.ts, `mw-*`): there was no errand with a fight between them, so six were written: `mw-yuan` 一百里的叫聲 (9,500, the tracker at 白帝城; 《世說新語》),
  `mw-wange` 替唱歌的人唱 (10,500, 李娃), `mw-lang` 腳印上的腳印 (12,000, one marked wolf in the western sands), `mw-dou` 第八步 (13,500, 曹植), `mw-xue` 都是公羊 (15,000, one marked snow wolf, 蘇武),
  `mw-bian` 多打的那一鞭 (16,500, 尉遲恭, bare-handed: won 45% at its 經驗, 80% at half as much again). A wolf to be killed is one with a name and a place, not three of a kind: the kind has no fixed home there.
  A foe's strength jumps at 50,000 經驗 (`NPC_MASTERY`): a bout for the middle has its foe well below it, with high skills and much 氣.
- 話本 (owner 2026-12-28): the storyteller tells only the first half of a chapter (`halves`, rules/saga.ts), the place the rest (「故事說書說了，去到又重複就沒意義」); the contents tell 讀過 from 走過 (親歷 or its errand done). Walls with writing are read whole (data/verses.ts, 看題字): the Chinese in brush, and in another language line by line under it. Add a wall there; its lines need English (tested), and `python3 tools/font/make.py` for its characters.
- 閉門苦練 goes on, when the 潛能 is spent, with the enabled arts (`practiceLine`, advice.ts; owner 2026-12-28): the one furthest behind its basic first, never 內功, nor one whose weapon is not in the hand.
- 閉門苦練 in a world of one's own runs the clock (`hurryDrill`): 810 潛能 in 22 seconds instead of some seven minutes; every rule of learning and sleeping is as before. In shared worlds it takes its time.
- From 20,000 to 100,000 (walked 2026-12-27, no new errands: there are 40 to 80 open ones of one's own strength at every step; one was only not led to them). 指引 stopped leading at `SETTLED`, now 50,000,
  and its button stays for good. 傳聞 is a part of 指引 whatever is in hand: each opens the great map with a flag, the 座標, the word to say (`topicOf`; told straight, owner 2026-12-27) and 走過去;
  before the person the button says the word itself. Nobody who sleeps at this hour is named. 帶路 to an island leads to the one with a boat (`boatman`, from the records' `ferry`). A choice of a tale says on its
  button what one lacks (`choiceLacks`), and for a bare-handed bout one tap takes everything off (`bareHands`). A siege in hand shows its place. The ring on the winning way of a fight is under 8,000 again (`RINGED`).
- From 50,000 to 300,000 (counted and walked 2026-12-28): the hours are as wanted (宗師 after 16 by fighting alone) and there is enough to wear; what was wrong was where things opened. Moved to where a third is won:
  懸賞・馬腹 150,000 → 300,000 (and paid better), 猙 → 200,000, 黑衣刺客 and 諸懷 → 120,000, 蠱雕 → 80,000, 靈感大王 and 虎力大仙 → 70,000, 銀角大王 → 100,000. 夏侯淵 fought with his bare hands and lost to anybody: now a great blade,
  30% at 150,000 and 60% at 200,000. A weapon in an NPC's hand tells far more than twenty levels do.
  Three tales with a bout one may leave alone (data/late.ts, `lt-*`) where hardly any were: `lt-pi` 石頭上的虎皮 (185,000, 西遊記 黃風嶺), `lt-ming` 城外叫名字的人 (275,000, 封神 張桂芳), `lt-shi` 第十六顆石子 (340,000, 水滸 張清).
  With five errands in hand 指引 says so, names no new ones, and lists what is in hand at any 經驗. A walk to a person goes on to where he is by then (`follow`), and carries on by itself where the way is long.
- Past 宗師 (measured 2026-12-28; data/wendao.ts): the hunts are won where they should be, but from 1,500,000 on there was only the 夜路 (some 22,000 經驗 a walk at 3,000,000), and 飛升 wants 內功 that 7,700,000 經驗 allow
  (化神 240,000, 渡劫 1,250,000, then 2,360,000 / 3,860,000 / 5,660,000), by a rough reckoning 70 to 80 hours of play. Added:
  - Four beasts for 懸賞, told with their 座標: 夔 (500,000), 相柳 (1,000,000), 檮杌 (2,200,000), 九嬰 (4,500,000); 35 to 60% at their own 經驗, 7,500 to 34,000 經驗, again every hour.
  - 問道, one tale for each step from 渡劫 on (`QuestDef.realm`, the place in `C.realms`; whoever breaks through is told by a crane who is waiting, where, and the word): `wen-shen` 借來的身子 (渡劫初期, 鐵拐李),
    `wen-lv` 一隻耳朵大的紙驢 (中期, 張果老), `wen-ming` 塗掉的名字 (後期, 判官), `wen-zhen` 磨成以後 (大圓滿, 真武), `wen-xi` 空著的那張椅子 (飛升, 南極仙翁). Three endings each; none is better than the others.
  - `lt-jian` 射中了的那一箭 (680,000, anybody; 《崑崙奴》), where there was one errand between 650,000 and 800,000.
- The first half of 修仙 (2026-12-28): 指引 has 修行 (`realmTip`, advice.ts): the next 境界 and the one thing still in the way (真元, 內功 at its limit, the pill with who sells it, his 座標 and the recipe, 真元 not full), with its button.
  天劫 was hardly to be survived: each strike lowered 氣's own limit by all it did, so neither 運氣 nor food gave anything back, and nobody was told. Now one is told before it (`tribulationToll`, `breakThrough` in main.ts), a card
  stays open under it with 運氣, medicine and charms (`stormCard`), and by measurement: with 氣 full and nothing done 元嬰, 化神 and 渡劫 fail and 飛升 passes once in five; with 運氣, or one 護身符 beforehand, all four pass.
  An answer that goes on to say who speaks no longer has the name put before it as well (`say`, game.ts).
- After the road, up to 3,000 經驗 (walked 2026-12-23): red leads once to the nearest one who would take him in (`masters` in advice.ts: never one who would refuse), then to 說書先生. 指引 lists 拜師 /
  練功 / 差事 (`nearWork`) / 故事 with names and 座標; the 軍師 names masters too; the book list says how far off each book begins.
- 狸力 (450, w gate) and 犰狳 (700, e gate) with 王教頭's 翻地的狸力 and 裝睡的犰狳 fill the gap between 狌狌 (200) and 長右 (1000). 南門山賊 is offered from 800 經驗: at 200 it was lost 30 times of 30; at
  1,000 with a sword and arts at 20 it is won about 8 times of 10.
- From 1,000 to 8,000 (lived through by a disciple of 歐陽春 under the real rules, 2026-12-23): about 6 hours by fighting and training alone. What held it back was 精, so one can sleep now: `sleep` (睡一覺, 住店) at
  anyone with `NpcDef.lodge` (店小二 50 文, five 酒保 80), any 車馬行 (60), or free at one's own master's; 8 ticks bring back all of 精 氣 神. Sleeping also answers a riddle that waits for 「睡」 (黃粱一夢).
- `gapOf` (rules/party.ts) now weighs the whole fight: chance to land, harm with the weapon in hand, armour, and how much each can take. 1 is even: `node tools/odds.mjs` fights 900 fights to check (under 0.67 won
  about 9 of 10, 1.5 to 4 one in ten). 估量, the 軍師 and the question before 殺 go by it, and an errand to kill someone past 1.5 says so when it is given (`tooStrong`).
- From 8,000 to 50,000 (same way, 2026-12-23): 16 to 28 hours by fighting alone near 青石鎮; errands and stories are what shortens it. 雁翎刀 (24) and 龍泉劍 (23), 1,800 文 at 張鐵匠 and 湯隆 or made at 鍛造 45: sword and
  blade had nothing to buy past the first iron ones. 指引 goes on to 50,000 with 練功 / 裝備 / 傳聞 (`rumours`, which leaves out fights past `gapOf` 4) / 故事.

## Arms and wear with a story (owner 2026-12-23: 「不同強度的武器，同特有武器，如故事特有」, 「裝備也是」)
- data/storyarms.ts: 39 new ones, each the reward of one story, and a line of its own for the 19 famous ones that were there (`TOLD`). `story: true` puts them in 兵器譜 (背包), kept in `Martial.keeps`.
- What a shop's never does: `against` (more harm to 妖怪 / 野獸 / 鬼 / 賊 / 惡霸 / 修士), `drinks` (part of the harm comes back as 氣), `shuns` (conditions that never take hold), besides `gives` and `leaves`.
- Every kind of weapon now has something at 10-16, 17-26, 27-38 and 39 up (tested). The 40s of staff, hammer and bow have errands of their own: 六十二斤 (魯智深), 賣肉的 (說書先生, 朱亥), 第十支箭 (獵戶, 羿).
- Who did the story before the thing was put in gets it at his next visit to the giver (`Game.oweStory`).
- A new weapon wants its three better-made names in en.tsv too (精良 / 上品 / 絕品): `node tools/review.mjs text` lists what is missing.

## 混戰台 (owner 2026-12-26: 「三方互攻」, 「可以再多到五個」, 「不過連線有可能？」)
rules/melee.ts, data/melee.ts. 老孟 (青石武館) and his son 小孟 (東京校場) keep a stage for three, five or eight, and up to twelve when more players step up before the gong (owner: 「多人後要可以按人數增加」), everyone for himself; under a quarter of 氣 one is out, the last standing wins; paid three times a day by how many went before. With other players about it waits ten heartbeats for them (`Ring` on the host's `NpcState`),
then passers-by fill the seats at 0.62 to 0.88 of the players' 經驗. Harm is a quarter (`MELEE_MILD`) so that it lasts 11 to 19 heartbeats. An NPC goes for whoever goes for him, the nearly beaten, and a little the strongest. `node tools/melee.mjs`: one who chooses the weakest wins 4 to 7 in ten of three, 3 to 4 in ten of five.

## 陣形 (owner 2026-12-26: 「兩軍的話就要俯視，同有陣形」)
shared/array.ts, rules/army.ts. 錐形 beats 方陣, 雁行 beats 錐形, 方陣 beats 雁行: 35% more fall of the worse side. 圓陣 beats none: 55% of the killing on both sides, morale +3 a heartbeat. The foe keeps one 5 to 7 heartbeats (`act.arr`), told by a ◇ line; against one who keeps to
the same way he picks what beats it, nearly half the time. A change in battle costs a heartbeat at 70%, not from 兵法 30 (`DRILLED`), which also shows his next one. One who never changes fares as before (`node tools/sieges.mjs`).

## 剛 快 巧: what beats what (owner 2026-12-23: 「可否招式有相克，不是死板一招最強」)
- shared/forms.ts. Every move goes one way (`formOf`: more harm 剛, surer 快, neither or with a condition 巧; 絕招 by `performForm`, the same three as `answerOf`). 快打剛，剛破巧，巧制快: the better of it is worth 15 % to hit
  and 12 % harm, the worse of it as much less, for both sides.
- A player may keep to one way (`stance`, three buttons in a fight that say what each beats; tapped again: as it comes, which costs nothing). An NPC leans one way for 3 to 5 rounds (`leanOn`) and tells of the change
  in a line with ◇ (never its name). One who thinks (more 經驗, beasts half) turns to what beats a player who has kept to one way for 4 rounds.
- **猜拳 and 招式 are one** (owner 2026-12-28: 「猜拳與招式合拼會不會比較好，玩家要戰前找相克」): the way belongs to the move, never to the art. A player strikes only the ways that the moves of the art in hand
  hold (`movesOf`, `waysOf`; of 89 arts 34 hold three, 49 two, 6 one); 絕招 have ways of their own and can make up what is missing; 招架 輕功 內功 have none. The plain arts hold all three (`Move.way`, `Move.name`), so no
  beginner is without an answer. Another art or weapon may be taken up in a fight for the price of the next blow (`changed` in game.ts, 換武功). Everyone has a habit (`habitOf`; the same for the same NPC):
  估量 tells it of one not above twice your 經驗 or once fought (`Martial.sized`), and whether your art beats it (`sizeUp`).
  The greater the master the more he keeps to his habit (`HABIT`, `SET_WAYS`: 50 to 76 %) and the less he turns on one who repeats himself (`WILY`). It can be found out by asking (rules/ways.ts, 問{0}的路數): whoever sent
  one after him, whoever teaches, and his enemies. The arts of the dream (上清劍訣, 春秋刀法, 火尖槍法) hold all three ways.
  The edge is now 30 % to hit and 25 % harm (`EDGE_HIT`, `EDGE_DMG`); below 2,000 經驗 being beaten counts for 0.4 of it. Measured at an even fight: beating him always 80 to 95 %, beaten always 15 to 40 %,
  as it comes 63 to 78 %, with an art that lacks one way 73 to 95 %. The figures of 15 % and 12 % and those in the lines around are from before.
- The same 絕招 again in one fight is worth 12 points less each time, down to 36 (`Martial.used`).
- Measured (`node tools/forms.mjs`), at an even fight: as it comes 48 to 71 %, any one way 37 to 79 % and which is best changes from foe to foe, reading him 71 to 79 %. 王教頭 teaches it (打法, and at the end of 拳頭硬).
- 絕招 evened out (2026-12-23, `node tools/arts.mjs [fights] [foes]`: every art at the same even fight): with its 絕招 used at once whenever it could be, an art won 68 to 100 %, a string of three blows always. Now a 絕招 takes the
  place of the next ordinary blow (`Martial.spent`) and what each blow does is weighed by how many there are (`weightOf`: one +35 %, with a stun +25, two -15, three -50). Averages: single 76 %, two 79 %, three 78 %, stun 73 %,
  against about 61 % without. A new 絕招 should come out between 65 and 90 there.
- From 50,000 to 300,000 (2026-12-23): a level asks for the square of itself while a lesson always gave the same, so at 100 it took 900 lessons and 55 sleeps. `deeper` (skills.ts): a level now takes about 16 + level/2 lessons (books and
  practice alike), each for 1 + level/25 潛能. Skills keep up with 經驗 again, four fifths of the time no longer goes on sleeping.
- `node tools/ready.mjs [from] [to]`: at what 經驗 each errand to kill can be won 2 times in 5 through the real rules. `minExp` was set to about 0.55 to 0.7 of it for 28 of them; not where it would shut someone in (落胎泉 for one with child, the 武舉) nor for a two-sided one that opened at 0 (one would see only the easy side, and close the other unawares) (some opened at 0 and wanted 90,000 to a million, some opened too late).
- 鄧車 takes a pupil after 除錦毛鼠 or 張網待鼠 (`needQuest.or`): the first alone wanted 400,000 經驗.

## 遊歷 and 《空白處》: the late game (2026-12-24)
- Owner: 「後期 希望玩家去探索遊戲 練功其次。 所以劇情好重要」.
- 遊歷 (rules/roads.ts): the first time in each of the 150 places gives 經驗 (1 % of one's own at the middle distance, 40 to 3,000) and half as much 潛能; nothing within 12 steps of the
  town; `Martial.roads` keeps the names. 任務 → 遊歷錄: how many of all, the three nearest not seen (way and 座標 only, no name), where one has been, where stories are left.
- A story pays at least 1.5 % of one's own 經驗, at most 9,000 (was 1 %, 4,000).
- 指引 from 50,000 (`LATE`, advice.ts): a story and the nearest unseen place come before training; hurts and errands ready to report still come first.
- 《空白處》 (`dt-1..6`, 50k 80k 120k 170k 230k 300k): 畫地圖的老人 (`huitu`, 清風茶館) has five blanks on his map: 登州, 通天河, 幽州, 南中, 靈山. His wife went to see them for him
  and left a drawn lamp in each. The sixth is by 洞庭湖, near the town: home. Where places lie differs from world to world, so the texts name no direction but
  east for 登州 and west for 通天河 and 靈山 (true of every seed), and no distance. No fight in it; what one tells him decides what he draws. Gives the charm 沒畫完的地圖 (`bantu`).

## 潛能 over the cap (owner 2026-12-25: 「可」)
- `potCap` (200 + 經驗/10) holds back what can be done again: fighting, repeatable errands, the arena, roads, chapters' small things (`gainPot`: adds what there is room for, never takes away).
  An errand done once gives all of its 潛能, kept over the cap. A room's check of a character allows for it (`storiesPot` in journal.ts: the errands he has done). Skills stay held by 經驗.

## 平 險 絕 (owner 2026-12-25: 「我想有不同難度任務，加強挑戰性，但回報亦好」)
- Measured first: a kill errand went from hopeless to certain within a short span, and nobody could ask for more. So each of them (not a newcomer's lesson, not `plain`) has three ways, chosen
  before its giver (`dare`, rules/dare.ts) and made easier anywhere. 平 is what it always was, so no story waits on a hard fight.
- 險: the foe is brought up to the hero (`gapOf` 1.8), one thing agreed to, 2× 經驗 and 潛能, half the time one 鑌鐵. 絕: 3.2, two things (限時, 不吃藥), 4×, two 鑌鐵 the first time, a title by
  how many errands were done so (`DARE_TITLES`), and for twelve 懸賞 a thing found nowhere else (`QuestDef.prize`, on repeatable errands only, so that those who did the stories long ago are not shut out).
- He is never made weaker than his record. He keeps up when a better sword is drawn half-way. With several to beat, only the last one is met so. Alone: a companion or a passer-by makes it not count.
- Lost: no 經驗, no money gone; again the next day of the game.
- `node tools/dares.mjs [rounds] [plain|usual|good]`: usual player 險 43–62%, 絕 13–30%; a good one 81–93% and 46–63%; one who only looks on far less. The odds in the menu (`ODDS`) are the usual player's.
- Still to come (he said ok to both steps): the same for riddles and roads.
- Mended on the way: a creature of the night knocked down after dawn vanished before the last blow (`about`).

## 《描一張圖》 (`dt-0`, 2026-12-25)
- 畫地圖的老人 ~描圖 / 全圖: count the steps to 景陽岡's wine shop and to 茉花村's ferry, then say how to draw them. Two endings, no fight, 江湖全圖 either way. It comes before 《空白處》 and hints at her.

## The people and beasts of the new country (world generation 54, 2026-12-25)
- `data/countryfolk.ts`: 22 townsfolk who only talk (each with two idle lines and one topic of their own; no errands: 「not written to fill a count」), four coach houses, and ten beasts at home in one region
  (`home: { near: [x, y] }`): 野駱駝 and 黃沙狼 in 西域, 雪狼, 大羆 and 駮 in 北地, 貘 and 白猿 in 巴蜀, 兕 and 豬婆龍 in 荊楚, 老玳瑁 on the coast. 駮 and 兕 are from 《山海經》.
- `node tools/review.mjs reach`: all 267 chapters can be walked to in three seeds. Not reached by design: 祝家莊's three (after the siege), 沖霄樓, 蓬萊, and two rooms behind doors.

## Lessons for beginners (owner 2026-12-25: "ok" to lighter ones)
- A lesson took 8 to 27 精 whatever one's rank, so at 1,049 經驗 1,084 潛能 lay unspent. `lessonCost(attrs, exp)`: three tenths up to 1,000 經驗, the whole from 8,000, a straight line between; books too.
- The red button says 專心學… and goes on until the 精 is gone (about 24 lessons), up to 3,000 經驗, then offers sleep at one's master's. It stops where one's arts are three quarters of what one's 經驗 allows.

## 夜路 (owner 2026-12-26: 「現在還是欠一種特久的玩法」, then 「不要太複雜，但會幫到玩家，但難度高」)
- rules/nightroad.ts, data/nightroad.ts. 提燈的人 at 青石鎮's north gate gives one lamp a day (of the game). A bout at every mile; after it one of three things for the rest of the road, or back with all of it. Who falls keeps half.
- The foe is measured against the hero as he is without the road's gifts (`gapOf` 0.3 × 1.2 a mile), so it is as hard at 2,000 經驗 as at 2,000,000, and the farthest can be compared. 內力 is the oil: it does not come back out there, and one may not eat. Bouts go on
  to the end (`NIGHT_END`): at half of one's 氣, as in a friendly one, looking on got as far as fighting well.
- What it gives: 經驗, 潛能, money, 鑌鐵 every third mile; for every two miles of one's record attack, dodge and parry +1% everywhere, up to 10%; and the story of the man with the lamps, a piece every two miles up to sixteen (`LAMP_TALES`).
- `node tools/nightroad.mjs [walks] [plain|usual|good]`: median 5 to 7 miles for the usual player, 6 to 8 for a good one, best 12.
- A house or a sect of one's own (開宗立派) was proposed first; he wanted something simpler.

## 補註: five hunts (2026-12-26; data/beastnotes.ts, `bz-1..5`)
- 補註的書生 (陽穀縣 縣前客店) writes notes to the 《山海經》 and has seen none of its beasts. In a row, 12,000 to 20,000 經驗: 食鐵 (貘, 巴郡城外), 鳴如鼓 (豬婆龍, 江州城外), 其皮可為甲 (老兕, 桃花溪), 掩鼻 (白狼, 翠屏山, by night), 最後一條 (駁, 牧野; he comes along).
  Each beast can be fought (65, 60, 55, 50, 40 in 100 at the errand's own 經驗) or met another way, for which one must have looked first; then one says what the note should be, and that is its ending. The last gives the 補註本 (charm, 招架 6).
- The beasts are older and stronger ones than those of the same kinds in the wild (data/countryfolk.ts), and have their moves.

## Four for the middle years (2026-12-26; data/days.ts, `ep-*`)
- Between 12,000 and 20,000 經驗 there were four errands in all. `ep-chui` 矮三寸的拳 (7,000; 水滸 武大郎), `ep-zhong` 第一百零九下 (11,000; 寒山寺, after 張繼's poem; a riddle answered aloud), `ep-zhuang` 燒莊那一晚 (13,000; 水滸 史進: one thing
  out of the fire, against the clock; empty hands are an ending too), `ep-ling` 巡山的鈴 (16,000; 西遊記 小鑽風 gives notice, and may go to 武大郎 or to 寒山寺). Three bouts, each may be left: about 80, 45 and 45 in 100 (the ruffian is hungry).
- At these levels a tale's foe needs far more skill and a heavier weapon than the tables of the later ones suggest (skill 74 at 13,000): heroes have their 絕招 already and he has none.

## Four on banks and in streets (2026-12-26; data/banks.ts, `ep-*`)
- `ep-liu` 明天有人來 (3,000; 聊齋 王六郎: who comes to take the ghost's place), `ep-xian` 鬆了的紅線 (18,000; 唐人傳奇 定婚店; a riddle answered aloud: who has the other end?), `ep-qin` 少聽了一個音 (28,000; 儒林外史 荊元 and his one listener, who has gone
  deaf; no fight, no riddle), `ep-duan` 最後走的人 (95,000; 說岳 十二道金牌: the last pot out of 朱仙鎮; 追來的千戶 33 in 100, or two ways round him). 許漁夫 is new at 滄州's lower bank.
- The origin errands of 羽民, 鮫人, 青丘 and 山民 lie some 70 to 90 steps from the square now (緱氏山巔, 茉花村渡口, 嵩高山, 臥虎溝口); their old places still answer (`alt`). 龍伯's stone has no other place, and pays for the walk.

## Two riddles and two roads (2026-12-26; data/roads.ts, `ep-*`; the second step of the difficulties)
- `ep-kou` 簾子後頭 (9,000; 聊齋 口技: how many are behind the curtain?), `ep-yun` 紅綾底下 (40,000; 鏡花緣 大人國: who leaves the rice?): the answer is on no button, it is said aloud (`says`, `wrong`). Clues can be had, none of them tells it, and none is needed.
- `ep-li` 一日色變 (35,000; 荔枝 from 巴郡 to 長安: field or hill, fever or palace; too late is an ending too, 白居易's 一日色變 二日香變 三日味變), `ep-sao` 二十把掃帚 (70,000; 空城計 as the sweepers saw it: eight things to
  do about the town and time for some, two of them foolish; late there is another way out, equally paid but for one).
- 限時 stands beside the 座標 for whatever is held against the clock, older errands too. `playtales.mjs` answers riddles and lets the time run out.

## Four more (2026-12-26; data/deeds.ts, `ep-*`)
- `ep-feng` 想家的山 (6,000; 濟公傳), `ep-zhen` 石陣裡的人 (25,000; 三國 八陣圖: three rings of doors, to be read from what lies before them, a wrong one leads back), `ep-xiong` 第三十七碗 (45,000; 隋唐 單雄信),
  `ep-shui` 山下的人 (110,000; 白蛇傳 水漫金山: a village to be cleared against the clock, then stop 青青, or 法海, or stand between them). Three endings each; no bout is needed for all of them.
- The four older bouts (外宅男頭領, 帳後刀斧手, 甲士頭領, 黃衫少年) were over in three or four heartbeats and too easy; they have the long breath of the new ones now, 33 to 48 in 100 at the errand's own 經驗. 鐵柱 of 《大水那年》 stays easy, for beginners.

## Four with a hard fight (2026-12-26; data/feats.ts, `ep-*`)
- `ep-che` 第十二輛 (40,000; 高寵挑滑車), `ep-huai` 樹上的槍眼 (60,000; 馬超大戰潼關), `ep-pu` 第三年的花紅 (90,000; 燕青智撲擎天柱), `ep-kong` 五色光裡 (150,000; 孔宣阻金雞嶺). Three endings each; every one can be ended
  without the hard bout (but 鐵塔 must be thrown), and whoever wins it is paid half as much again or more. 孔宣 gives the 五色翎 (`kongqueling`).
- Two new things a tale can do: `bare` (the bout is fought with neither weapon nor armour, 鐵塔, 貨郎, 孔宣), and a stage held against the clock that begins again when one is too slow (`within`, `late` to itself: the eleven carts).
- `node tools/bouts.mjs [prefix]` measures all tale bouts. The foes have a long breath (`qi`) and moderate skill, so that a bout lasts seven or eight heartbeats and one can answer; about 25 to 45 in 100 at the errand's own 經驗, 65 to 75 at
  half as much again.

## Four errands beside the new episodes (2026-12-26; data/asides.ts, `ep-*`)
- `ep-shan` 那把扇子 (4,000; 三俠五義 顏查散蒙冤), `ep-ju` 兩棵橘子樹 (12,000; 說岳 風波亭), `ep-lu` 第一千一百一十二個 (20,000; 西遊記 比丘國), `ep-gui` 當歸 (30,000; 三國 姜維一計害三賢). Three endings each, no fights.
- The rule they follow: what the original tells is not changed. 岳飛 is dead, 姜維's plan fails, the children are saved already. The errand is what is left to do beside it, for somebody small: a warder's son, an old woman with herbs, a fawn who waits for its father.
- Two lines in 《長生錄》 (壽: `ep-lu`, 長成: `ep-gui`).

## Ten more books (2026-12-25)
- 109 chapters in data/books.ts: 唐人傳奇 15, 聊齋誌異 17, 三言二拍 15, 儒林外史 11, 說岳全傳 12, 隋唐演義 8, 白蛇傳 6, 濟公傳 8, 東遊記 8, 鏡花緣 9. Their errands and people had long been in the world, each by itself;
  the chapters gather them in order and link them, and tell what had been missing. 說岳 and 隋唐 had almost nothing beyond the examination ground and the robbery: 湯陰, 黃天蕩, 牛頭山, 朱仙鎮, 風波亭, 二賢莊, 瓦崗寨 are new, and 宋城 for 月下老人.
- What is still thin: most of the new episodes have only their small `act`. Which of them deserve an errand with choices is the next question (not one for each: see Never in CLAUDE.md on filling counts).

## The episodes the five books lacked (2026-12-25; owner: 「please keep continuing add story until 所有書的劇情都寫入」)
- 110 chapters more, 377 in all: 水滸傳 74, 三國演義 100, 西遊記 80, 封神演義 62, 三俠五義 61. All in data/episodes.ts as `[book, the chapter it follows, the chapter]`; sagas.ts puts them in.
- Each has its room, a small thing to do (`act`), and in the 47 new places somebody who was there: not the hero as a rule, but the barber, the cook, the stationmaster, who saw it and has an opinion.
- With these every well-known episode of the five is told. Left out on purpose: 田虎 and 王慶 (only in the 120-chapter 水滸, by a later hand).
- Told in our own words. The act never repeats the chapter: it is what is left of it for one who comes by now.

## 《大水那年》 (2026-12-25; owner: 「先發展故事」, 「繼續」): six tales round the first town, all in data/flood.ts
- For 1,000 to 3,000 經驗, where hardly anything was to be done near 青石鎮: `ld-1..6` at 1,100 / 1,400 / 1,800 / 2,200 / 2,600 / 2,900. Giver 柳堤村的里正 at the west gate, who carries the register of 41 households.
- Everyone thinks the flood was his own fault: 阿土 cut the boat loose with six seats empty; 何嬸 went back for the children's shoes; 鐵柱, nine years old, saw men dig and ran; the 老河工 dug, by order, to save the county
  town; and the bell that should have warned them had no clapper, because the headman had had it made into nails for the dyke. What each hands over is forged into a new clapper.
- Three endings each. The last chapter shows who came and how, by the endings of chapters 2 to 5 (`ended`), and 桂花 comes if `xin-1` was done: she is the nineteenth house.
- One bout, 鐵柱 (1,500 經驗; about even at the right strength), which may also be left out by sitting down. Losing costs nothing. Keepsake 打鐘舌剩下的鐵 (`zhongtie`). Two lines in 《長生錄》.
- `node tools/playtales.mjs ld-6` takes six minutes: it plays the last day in each of three pasts.

## 《寄不到的信》 (2026-12-25; owner: 「先發展故事」): six tales, no fight, places, people and words all in data/letters.ts
- 老驛卒 at 青石鎮's east gate has six letters left that he could not deliver. `xin-1..6`, 900 / 3,000 / 8,000 / 16,000 / 30,000 / 50,000 經驗, so they also bridge the stretch after the newcomer's road
  (red leads to the first). Three endings each. They send one into each part of the new country:
  桂花 (清平市集; 《古詩十九首》), 雁 (長安, then 北海; 蘇武, 《漢書》), 馬 (莫賀延磧; 玄奘, 《大慈恩寺三藏法師傳》), 桃枝 (桃花源記), 鳥 (東海; 精衛, 《山海經》), 門 (蘇州; our own).
- He knows the letters by the pictures in their corners because he cannot read. The sixth says so; before that one sees him hold a letter upside down. His own letters to his daughter were blank sheets, and she read
  them all. The shepherd and the monk are never named.
- The first is tied to the wild sight 荒村, whose wall says 「往南去了，桂花別等」.
- Keepsake 老驛卒的皮袋 (`youdai`). Six lines in 《長生錄》..

## 群英圖 (2026-12-26)
The owner asked for something to play for long, by chance and by collecting, out of the novels (「一些機率性的、收集性的」, 「用人物及之間聯繫」, 「或者是神獸，再交錯組合」, 「玩家亦會有動力打分支、刷獎品」).
- Data: `data/gallery.ts`: 212 people of the old novels in five grades with what each is good at, 25 beasts (grade, gift, the one kind of bond each likes, a line that hints at it), 33 known pictures (28 with a
  riddle for the people and one for the beast, 5 told of nowhere). Rules: `rules/gallery.ts`. The bonds are those of `data/ties.ts`: a new tie there makes new pictures possible by itself.
- A likeness's own page says what it is for, what is still wanting, and starts a picture with it (owner 2026-12-28: 「小像是手上有的？怎樣用？」); those bound to who is on the picture stand first.
- A picture = one beast + two or three people, nobody standing alone. One is carried at a time (`Martial.picture`); making one uses the pieces up; strangers make none and nothing is lost.
  sworn / foe: attack; kin: armour; love: dodge; lord: parry; master: both; friend: 氣 back; odd: luck. The people's own gifts count as much as the bond.
- Found: a worthy kill 10–12% (the one killed and his friends more than others), an errand 40% (repeated 8%), a tale always one, a mile of the 夜路 45% (90% with the coin). Grade by strength: 3,000 / 15,000 / 60,000.
- 重走舊事: a tale already done, again from its giver once a day: no experience or money, only pieces. An ending not seen before brings three. Everyone has two endings of tales where he is at home (`homesOf`, by
  a number made of both names, so a new tale moves only a few).
- What a picture is worth depends on the way of whoever carries it (owner: 「要對不同道都有好處，但對邪道一定有 trade off」; `ofTheWay`, 正邪 by `virtue`, three depths at 30 / 150 / 500): 正 parry, armour, 氣 back; between the two
  dodge and more pieces; 邪 much more attack and 氣 drawn, always paid with parry, armour and luck, the deeper the more of both. A 修士 besides: 妖怪 and 鬼 +6%. Shown on the 群英圖 page (`wayText`).
- `node tools/gallery.mjs [經驗] [pieces]`: how soon each picture comes and what it is worth. At 60,000 with 300 pieces: 賣油郎 and 三笑 three times in four, 桃園結義 or 萬仙陣 one in fifty.

## Four for 宗師 (2026-12-26; data/leftover.ts, `ep-*`; owner: 「繼續」)
- What the great days left behind: `ep-yige` 一個對一個 (350,000; 三國 虎牢關: a horse without a rider, and one who only ever lost to three; its name may be called), `ep-xiaomiao` 後面有旗竿的廟 (450,000; 西遊記: a small monkey
  who was told not to move is still a temple), `ep-bangwai` 榜上沒有的人 (600,000; 封神: the dead who are not among the 365), `ep-shen` 海有多深 (800,000; 西遊記: since the iron is gone nobody can measure the sea; said aloud).
  Three endings and one bout each, none of them needed; 27 to 43 in 100 at the errand's own 經驗. Two lines in 《長生錄》 (悟, 長成).

## Four for 130,000 to 250,000 (2026-12-26; data/sleeves.ts, `ep-*`; owner: 「先繼續」)
- `ep-xiuzi` 空袖子 (130,000; 水滸 六和寺: 武松 boxes at night and leaves the place of the lost fist empty), `ep-yishang` 大一號的衣裳 (170,000; 西遊記: 羅剎女 sews her son a garment an inch longer each year, and he doesn't
  grow), `ep-wan` 第一百個碗 (200,000; 封神 雷震子, who won't come down to supper), `ep-disanjian` 沒有壞的弓 (250,000; 三國 黃忠: what is broken is to be said aloud to the bowmaker). Three endings each, one bout each,
  none of them needed; 30 to 45 in 100 at the errand's own 經驗. All of them are about a body that is not as it was, or never changes. Two lines in 《長生錄》 (長成).

## Four more for the middle years (2026-12-26; data/doors.ts, `ep-*`; owner: 「繼續故事」)
- `ep-ershi` 第二十一騎 (14,000; 三國 長坂橋: Zhang Fei has twenty riders in the wood, and there are twenty-one trails of dust), `ep-hulu` 裝過天的葫蘆 (16,000; 西遊記 平頂山: 精細鬼 still believes that it held the sky),
  `ep-men` 後門 (18,000; 西遊記 魏徵夢斬龍: what does the headless one at the back gate want? said aloud), `ep-dao` 門板上的刀痕 (20,000; 水滸傳: thirty-nine cuts in 李逵's door; who, or what is being counted? said aloud).
- Three endings each, a bout in each (30 to 43 in 100 at the errand's own 經驗) that is never needed. What the novel tells stays as it is: 扈三娘 eats at one table with 李逵 and never speaks of it.

## Four for 25,000 to 38,000 (2026-12-26; data/cups.ts, `ep-*`; owner: 「繼續」)
- `ep-jiu` 那杯酒 (25,000; 三國 溫酒斬華雄: the orderly warmed it three times), `ep-shige` 第十個 (28,000; 西遊記 流沙河: nine skulls with the same chipped tooth; said aloud), `ep-yaodai` 一條腰帶 (33,000; 封神演義 哪吒鬧海: 敖丙
  wants his sinew back, 李靖 never told the child that it is well sewn), `ep-jianming` 箭上的名字 (38,000; 水滸傳 曾頭市: why a name on the arrow? a poor man's arrows have to be picked up again; said aloud).
- Three endings each, a bout in each that is never needed. Clues count only within their stage (`checkTale` says so): what a later stage asks for must be found in it.

## 夢 (2026-12-26; data/dream.ts, rules/dream.ts)
- It is 齊天大聖 (《西遊記》) who ends it (owner 2026-12-28: 「夢回跌下來，是因為大聖突然入來搞局，把兩人都打傷」): at the 24th heartbeat, or when one of the two is nearly beaten, he bursts in (`spoilt`, `mengsheng-1` to `4`), fells the old
  man, then the dreamer, and knocks a hole in the cloud one falls through; the old man still shouts his promise. Meanwhile neither of the two strikes. Whoever adds words here: `SAGE_SAYS`, `SAGE_BLOWS`.
Owner: 「新建人物會不會有個夢回兩個宗師大戰，然後再開始」, 「可以 demo 後期玩法」.
- The first character made in a browser begins with it (`blockverse.dreamt`); anybody may have it again from 更多 → 幫忙 「夢回那一戰」. 「醒來」 is always there.
- Face to face with 白衣老人 on 雲臺峰; a bout of at most 26 heartbeats in a master's body with three 絕招 (one each of a string, a trick, thunder); three times he gathers himself, once for each of the answers; then
  three sights on the way down (兵, 天宮, 龍椅), each with a line in brackets on what it takes; then the square.
- What one is and has is laid aside (`Player.dream`) and put back whole on waking. A save holds the waking self; `verifyImport` believes nobody what he dreams. Four may dream at once (`mengren-1..4`); if none is free
  one simply begins.
- (Until 2026-12-30; now see 最後一步 under 主線.) His last words were 「下一回，你得自己走上來」, and he kept them: `meng-zai` 沒有打完的那一場 (data/dreamagain.ts, a 宗師 of 300,000). 白衣老人 sits at the door of the 丹房 on 雲臺峰; whoever comes too early is told when. The bout is
  37 in 100 at 300,000, and need not be fought. Endings: stand in for him for a night and be the old man of a beginner's dream (paid best), take him down for a bowl of noodles, or ask whose hands those were (one's own,
  thirty years on). Keepsake 不化的雪 (`buhuaxue`). The line for a new 宗師 names the peak, and so does waking from 「夢回那一戰」 for one who is able to walk up.


## A chapter lived through (owner 2026-12-27: 「如果是想親歷就要詳細一點，要先拜訪過相關人物，有個背景，才觸發主劇，最好說書先生有簡介，在那發生什麼事，再去」)
- 已讀, 夢過, 完成 (owner 2026-12-29: 「每一回都有相關任務，完成話本才會標完整完成，否則只是已讀」): `chapterMark` (rules/saga.ts) counts the errands of a chapter one has done or may still do (not lost, not closed by its opposite, not another
  race's, fate's or school's); all done, it is 「✓ 完成」. Until a chapter has its errand, a dream completes it. Chapters without one: `node tools/noerrand.mjs`.
- It is a dream (owner 2026-12-29: 「沒有說是哪個 npc」「用夢回過去解釋會不會好一點」「突然成了別的角色很奇怪」): the teller's voice grows distant, one falls asleep, and is told whom one will be (`dreamIn`: 「夢裡，你是…」, from `Play.as`)
  before it begins; that stays at the top of every page (`.saga-as`, sticky); at the end one wakes, oneself again, where one stood (`.saga-wake`). A new play needs an `as` that reads after 「你是」 and says who and where.
- Three steps on the page of a chapter (`sagaLinks` in main.ts): beforehand the storyteller says what the next is about, where, and whom to see (`sagaNextLine`); there, one listens to someone of `people` (`op: "hear"`, or any ordinary question to him), who tells the one thing nearest to the chapter, after the question put to him (`witnessSays`; where he has nothing on it, data/witness.ts); then 親歷這一回 (`playPage`), and at its end the small deed `act`. Reading never needs any of it, and the deed said in words is taken as before.
- `src/shared/data/plays.ts`: who one is, how it came to this, two scenes with two ways each and a third that ends in the deed. All 486 chapters of the fifteen books have one (owner 2026-12-27; tested in test/plays.test.mjs, so a new chapter needs its play); the way to add a batch: a Python table of zh and en, see any commit that touches plays.ts. A chapter without one is told by its own text. One is somebody who was there (a farm hand, an orderly, 陳宮, 曹操 himself); the ways change what one sees, never the story. After the original, in our own words.
- `src/shared/data/keepers.ts`: a keeper for each of the 68 inns, teahouses, smithies, druggists and stores that stood empty (owner: 「所有客棧店都應該有 npc」); a table, one row each. Tested: no shop without anybody.

## 御獸 (owner 2026-12-27, yes to: catch a strange beast, raise it, ride it, let it fight for one)
- `data/mates.ts`: the eleven kinds that can be won over (dogs, 狌狌, 鹿蜀, 駱駝, 白猿, 雪狼, 大蟲, 兕, 羆, 駁, 猙; never one that eats men), which have a seat, and 養獸的阿木 outside the east gate who sells 獸糧 and tells how. `rules/beasts.ts`: `tame` below 40% of its 氣, surer the wearier it is and the stronger one is; who carries 獸糧 holds back before the last blow (`holdBack`), unless an errand wants it dead. Three at most.
- Called, it takes the place of a 同行 (`Martial.ally.mate`): a hidden body `mate-<kind>-<n>`, four of a kind in one world, seen only while it is with somebody. It grows to level 10 by the foes that fall before the two of them and by feeding, never past 0.6 of its master's experience. Struck down it heals for 900 heartbeats, less when fed; it never dies.
- Ridden (`Martial.ride`): attack and dodge, drawn under one in the fight, and no hire at a 車馬行. One may ride one and lead another.
- A new kind: a beast with `moves` and `defend`, a line in MATES, and if it has a seat of a new shape its picture in `drawUnder` (client/arena.ts).

## Learnt where it is needed (owner 2026-12-27: 「八仙過海如何過」「那就順便在同一地方學」)
An errand that takes an art names its teacher in `QuestDef.seek`; the teacher should live at the spot, not across the world. 八仙過海: 珠娘 on the beach under 蓬萊閣 teaches 水性 to anyone (20 levels cost about 220 potential); then straight north from the sand, 3 氣 a stroke.

## 露宿 (owner 2026-12-27: 「合成可合睡袋，在野外可以睡覺，但要生火」)
`rules/camp.ts`: 睡袋 (`ItemDef.bedroll`; two 狗皮, no craft needed, not used up) and 營火 (`ItemDef.campfire`, two 木頭; 「火要製營火」), lit with `campfire` (生火) on open ground: burns 72 heartbeats, half in rain (`Game.fires`, saved). With both, `sleep` works as at an inn, for nothing. Beasts do not spring at one beside a fire.

## 沿路拾野、歇腳處、材料 (owner 2026-12-29: 「沒關係，讓玩家行。如果遊戲完全自動，就沒有玩家可以玩」, 「可考慮有中轉，或行唔中間可以搵野，因為合成材料現在也很初步，也沒有太大用途」)
No ride to the next chapter: the player walks. `data/forage.ts`, `rules/forage.ts`, tested in test/forage.test.mjs. No new world generation: nothing of the ground is changed.
- 23 wild things: a common and a rare one in each of the ten regions, and three by the hour (花露 at dawn, 夜光苔 by night, 雨菇 in the rain). Where they lie comes from the seed and the turn (`FIND_TURN`, three days), about one in fifteen steps; `search` picks up what lies within two steps, for nothing; what was taken is in `Game.searched` as `w:x,y`. A leaf on the map, a line in the room (「路邊有」).
- 歇腳處: ten of the small sights (data/wilds.ts) have a roof and a stove (`RESTS`): one sleeps there for nothing, cooks, and always finds something. On a way of 120 steps or more the errand and the 話本 name one that lies on it (`restOnWay`); 遊歷錄 walks to the nearest.
- 16 recipes, some `fire: true` (one's own fire or a stove). `ItemDef.oil`: rubbed on the weapon before a fight, more harm to 妖怪 / 野獸 / 鬼 / 賊 and 惡霸 for 150 heartbeats (`Martial.oil`, one at a time). The best want several regions (山河佩: five). A recipe is thought of only when all its wild things have been met (`knows`); 山野圖誌 (`Martial.wild`, in 遊歷錄) keeps them, the first of each gives 經驗.
- What is made sells for less than twice what goes into it (tested). New wild things: one more line in WILD_ITEMS, a region or an hour, and a use.

### 同宿的人 (2026-12-29)
`data/guests.ts`, `rules/guests.ts`, tested in test/guests.test.mjs: at a place to rest there is somebody by the fire six times in ten, by the seed, the place and the turn; twenty of them, our own stories, some only where they belong (`at`). One answers in one of two ways, neither the right one. The first meeting gives a little 經驗 and 潛能, and some leave a wild thing, 正氣 or word of what a region is short of (`news`). Nobody comes twice; but nine more follow on some of them (`after`: the boy who waits for his father, the woman with the jar, the two beacons, the umbrellas, the blank letter, the one who walks before): two turns later at the least, in another place, with a line of how one answered then (`since`, `Martial.met`). Their threads meet in the new village. 同宿錄 (`Martial.guests`, in 遊歷錄) keeps a line of each. A new one: one more record, and its seven English lines.

## 獸穴: beasts all over the country (owner 2026-12-27: 「狗出現的地方太少？其他也是」)
`data/dens.ts` (kinds by region, near the first town by distance) and `rules/dens.ts`: blocks of 8 cells, 55 in 100 of them a kind's ground by the seed. Bodies (`den-<kind>-<n>`, `NpcDef.den`) enter `Game.npcs` only near a player and leave after him; one killed or tamed leaves its place empty 240 heartbeats. They never attack first, teach 40% of the one of the book, drop the same, count for errands (`countsAs`) and can be tamed (`kindOf`).

## 品階 and hides (owner 2026-12-27)
`data/pin.ts`: the nine grades of his novel (灰 白 黃 藍 綠 紫 橙 紅 黑) on one scale for things (`pinOfItem`: damage, armour, else price; story things at least 藍) and people and beasts (`pinOfNpc`, by 經驗). Only names and order are used, never explained. The page colours names by `data-pin` (theme.css). Six hides, 粗皮 to 異皮, are the first six grades: every beast always leaves one (`withHides`), its grade by luck around the beast's own (`HIDE_LUCK`). In a recipe a better hide does for a poorer one (`rules/craft.ts`) and makes a fine piece likelier; thick and spirit hide make better bedrolls.

## The fight picture: the blow first, then what it did (owner 2026-12-27: 「攻擊好像死了才攻擊」)
In `client/arena.ts` bars, falls, the words of a blow and the end wait until the blow for them has landed (`owed`, `tell`, `afterBlows`, `ending`).

## 後人怎麼說 (data/lore.ts, rules/lore.ts; owner 2026-12-27)
What later ages made of a chapter, 1-2 pieces each, always under its own label: 史書記載 (what the histories have), 民間傳說 (what the people of
the place tell), 後人的話 (what readers and critics say). Told by whoever lives where it happened and is in no book himself (someone passing by where
nobody lives), from the chapter's page or by asking 「這裡的傳說」; the storyteller tells those of chapters read. First hearing: potential +10 a piece.
Only what is truly so of the histories may stand under 史; when in doubt, 說. Test: test/lore.test.mjs.

Plays (data/plays.ts): all 486 chapters of the fifteen books (2026-12-27).
Everyone of the stories (owner 2026-12-27: 「自補完所有故事 npc」, read as: complete them all yourself): each of the 486 chapters has at least one of its own `people`
(tested in test/plays.test.mjs). 112 had none: 70 people were added at the end of npcs.ts (王進, 高俅, 孫堅, 董承, 禰衡, 于吉, 龐統, 小喬, 張松, 孫夫人, 曹植, 曹皇后, 陸遜, 曹髦, 劉諶, 鍾會, 劉禪, 李娃,
太上皇, 京娘, 蔣興哥, 王佐, 尉遲恭, 許仕林, 藍采和, 韓湘子, 唐小山 …; where the hero cannot stand there, someone who saw it), and 42 who stood there already tell of it (data/witness.ts). 18 ties join them to
the others (data/ties.ts).

## 經商 (2026-12-28; owner: 「加入經商，可以講價。凡人無武功越有行，越強越被壓價」)
- Data `data/trade.ts`: 14 goods, each made in one town, and 16 dealers (people who were there already) with what each town wants. Rules `rules/trade.ts`. A dealer sells only what is made in his town and buys everything else, so nothing
  can be turned over on the spot. The price: 0.68 where it is made, else 0.86 plus the distance and 0.2 if wanted, up or down 10 % with the day; each load bought or sold moves it till the next day (`Trade.press`).
- 行當 (0 to 60, `Trade.xp`) grows by the root of what a sale makes, never by 經驗: a trader stays weak, which is the point. It lets one carry more (12 to 84 loads) and buy dearer goods, and names him 小販 … 富甲一方.
- The stronger, the worse the price, in every shop and both ways (`squeeze`: 5 % at 10,000 經驗, 10 at 100,000, 18 at most, less one for every eight levels of 行當); below 3,000 經驗 (`isPlain`) one haggles better and learns half as fast again.
- 講價, once a day with each who trades: 慢慢磨, 攔腰砍, 轉身就走, 亮兵器 (works for the strong, costs his liking and 正邪); what is agreed holds for that day for everything bought from or sold to him (`forHim`). About 6 to 9 % for a plain
  trader, 2 to 5 % for a master. The dice are of the day, the dealer and the word, so that they cannot be thrown again by reloading.
- Page: a dealer's menu → 行商… (進貨, 出貨, 講價…, 行情簿 with today's prices in the towns one has dealt in).

### 材料行情 (2026-12-29; owner: 「是否與行商有關？相關店會收材料，一般都可接。但會影響物價，商人可以從中取利」)
`rules/stuff.ts`, tested in test/stuff.test.mjs. No list of orders: it is all in the trade.
- Who takes what goes by what a shop sells (`kindsOf`): drug shops herbs, inns food, smithies and pawnshops the rest, the 16 dealers everything. Shops pay 0.7 of the fair price, dealers 0.8, and dealers sell at 1.3.
- One market for each region and thing, shared by all players of a world (`Game.market`, saved): a piece sold lowers the price for the next (common things by a hundredth, rare ones by a thirtieth), a piece bought raises it, and a fifth of it is gone each day. Half price where it grows, up to 1.6 far away; each region is short of two things for five days (another 1.6), told in the 行商 page and the 行情簿.
- Dealers sell what grows about them and what they have been flooded with. A run of 200 to 500 steps brings 100 to 800 文 on one kind; rare things want 行當 5. Too many herbs make medicine up to a tenth cheaper there, too few a sixth dearer (`wareRate`; the same with food and arms).
- The three far regions have a dealer each (2026-12-29), with a good of his own and two errands, a tale with three endings and a thing to bring from another of the three: 巴清 at 巴郡 (丹砂; 《史記・貨殖列傳》's 巴寡婦清: `hsa-dansha`, `hsa-ruxiang`),
  康薩寶 at 寶象國 (胡毯; a caravan master with letters never delivered, our own story: `hsa-xin`, `hsa-shacong`), 張世平 at 樓桑村 (鞍具; 《三國演義》 ch. 1, the fifty horses: `hsa-zhang`, `hsa-chuanbei`). An errand that wants a wild thing says where it grows (`wayTo`).

## 符紋 (2026-12-28; data/sigils.ts, rules/sigil.ts, client/pad.ts)
Owner: 「可以玩附加屬性，用符，但什麼屬性要自己畫，畫出來可以加成，但怎麼畫要在世界探索，基本只有火、水、風，但不是寫中文」, 「但要學符，同要看等級加成」. This is what the game has and others have not: do not turn it into a menu of buttons.
- The action carries the drawing (`path`, two digits a coordinate); the shared rule reads it, so host and guest read alike. One stroke = 火 (three tongues) 水 (a wave) 風 (a line that curls up). `LIKE_MIN` 0.66: measured on shaky drawings, 98-100 % read, never as another mark.
- The art is `fuwen` (符紋, any mortal; 說書先生 teaches to 50, 公孫勝 to 120), apart from `talisman`, which is for 修士. Worth: 8 to 40 % by level, 0.6 to 1 by likeness, and by the weather under the open sky. 30 heartbeats, one 黃紙; a failure costs nothing.
- Two alike at level 15, two different at 30 (燎原 fire + wind, 寒霜 water + wind, 既濟 fire + water). Which goes with which is hinted at in three places (`clue`), never said.
- In the 夢 one has nine sheets, level 100 and all three marks (「夢回都加入符」); nothing of it stays.
- The marks are seen at 鐵匠鋪, 茉花村渡口, 蘆葦蕩 (「細看…」), where one may practise at once without paper. Someone who already knows how it goes may draw it without having been there.
- **Places that answer** (`ANSWERS`, 2026-12-28): ten rooms where something is wrong and the right mark sets it right, once for each player (城隍廟 lamp, 廣場 kite, 濟南 spring, 劍爐, 炮烙銅柱, 誅仙陣 fog, 七星壇, 曹營水寨 = 燎原, 岐山坡 = 寒霜, 八景丹房 = 既濟).
  What is wrong is told (「看…」), never which mark. No errand hangs on them. A new one: a line in ANSWERS and its English.
- **Foes draw back**: 修士 and 妖怪 from 10,000 經驗, only against one who has a mark on his weapon, six times in ten the one that beats it. 水剋火, 火剋風, 風剋水: 20 % more, 15 % less. Whoever draws none fights as before (so the odds of errands stand).

## The order of the books, and the walls (2026-12-28)
- **Order** (owner: 「話本玩落還是很亂，劇情好像跳來跳去」): chapters were written over many days and stood where they had been put; `data/sagaorder.ts` now gives 封神 its whole order and a
  passage between every two chapters (`SagaChapter.link`: what happened in between, shown by the storyteller with the next chapter and at the head of the chapter when read again), and moves a few chapters of 水滸, 三國,
  三俠五義 and 說岳 (`AFTER`). `SagaDef.was` keeps where each stood, and `booksNow` (rules/saga.ts) puts an old reader at the first chapter he has not read (`Martial.ordered`). A new chapter of 封神 must be given its
  place and its link there. The other books that run on (four long, six short) have their passages in `LINKS`; every
  chapter of the eleven must have one (tested). The four gatherings of separate tales (唐人, 聊齋, 三言, 儒林) have none.
- **Seams in the lived chapters**: `node tools/seams.mjs [least score] [book]` lists where the next passage takes for granted something told in the answer to only one of the two choices. 42 were mended by saying it
  in the passage itself. When writing a play, whatever the next beat needs must stand in a beat, never only in an answer.
- **Lived chapters** grow on one page: what was read stays above, then what one did, what came of it, and the next thing (before, each choice replaced the page, and the tale seemed to jump).
- **Walls** (owner: 「看牆上的字要用 cmd，沒 hints，玩家不打就不知道那詩」「當一種 quest」): no button, no map mark and no line says that a wall can be read; one types 看牆 / 看詩 (or look at the wall, read the poem…, `WALL` in
  commands.ts). The first look at each of the nine gives 60 潛能, the last 600; those found are kept under 任務 → 看過的牆 (`Martial.walls`). Do not add hints.
- **One line through a chapter** (walked as a phone reader, 2026-12-28): arriving told the end first, then a witness told it again, then the play began from the start, and after it the page shut. Now: what the storyteller
  said → a witness → the day itself → how it ended → the next chapter (`sagaCome`, `sagaEnd` in main.ts); 不走了，直接讀完 for whoever would only read.
- **Witnesses**: without words of their own (data/witness.ts) the nearest of their usual answers is taken, and it was often about another chapter (監斬官 told of 妲己's death in chapter 4). `node tools/witness.mjs [book]`
  lists the doubtful ones; 48 were given their own words. They tell what led up to it, never the end.
- **All 486 chapters walked** by the rules (`node tools/walkbooks.mjs [seed] [far]`, a test): a witness who lives elsewhere in the same place is asked over (`canCome`); one in another place cannot be, so each chapter
  needs somebody of its own place. `far` lists the chapters more than 400 squares from the one before (35).
- **Read word by word** (owner 2026-12-28: 「你最少要親身按頭10回，逐字睇內容有無問題」): 封神 (all 62), 水滸 (all 74) and 三國 (all 100) and 西遊 (all 80) and 三俠五義 (all 61) and the ten short books (all 109) read with both choices of every page (`since` where only one of them told what the next page needs) and tapped through in a browser, and each of them has its opening words; nobody who is in a chapter tells what later ages made of it; all 62 of 封神 have their opening words (`WITNESS`), and who opened a chapter has his say afterwards as well. What it changed: only those with words in `WITNESS` are heard before the
  day itself (`heralds`); all others look back, and come afterwards (`LATER`, or their usual answers). A line that only one of two choices told is given to whoever took the other (`since` of a beat), and to nobody twice.
  The storyteller tells less than half. After the day: the small deed and what comes of it, then the book's own few lines. The deed is still done by the one whose part it is (often years later), so nobody may speak to him as to a visitor, and nobody who died in the chapter may answer. When a chapter's text or play is changed, tap it through again.
- **An errand for every chapter** (owner 2026-12-29), 三國 part one: seventeen (`sgb-…`): 三炷香 (桃園), 三把鑰匙 (督郵: write the true count, or the false one), 螢火 (十常侍: night, wait), 還有誰不答應 (溫明園: say no),
  試馬 (獻刀: out of Luoyang against time), 二十個饅頭 (十八路), 畫一條街 (火燒洛陽: ask the city what stood there), 井裡的人 (玉璽: who she was), 兩份請帖 (連環計: which goes first), 道士手裡的布 (a riddle of writing),
  兩盆粥 (where the rice was lost), 推得剛剛好 (讓徐州, comic), 喝一聲 (孫策: 內功 20), 立竿見影 (太史慈: noon, wait), 八十斤 (典韋: drunk), 老母在許都 (陳宮), 那一箭是誰的 (許田: name both, with a bow).
  `tools/batch.py` writes topics to people of npcs.ts and episodes.ts alike, a keeper's or countryman's to data/asked.ts, and links chapters of either file.
- 三國 parts two and three (`sgc-…` 29, `sgd-…` 22): every one of its 100 chapters has an errand. None shares its idea with another: read them in data/quests.ts before writing one more. 守夜的老兵 (葭萌關) spars by torchlight.
- 封神 and 水滸 complete in the same way (`fsa-…` 27, `shb-…` 14): 洪教頭 spars on the 滄州 road (the bout ends in three words); 燕青's load of gold may be given or kept (正 / 邪).
- 西遊 complete (`xya-…` 20, `xyb-…` 18): 坑裡的老山貓 may be fought or fed; 六賊 are called by name, not struck; the ferryman asks what one could do without.
- The twelve other books complete (`smm-…` 13, `smn-…` 19, `smo-…` 22): **every one of the 486 chapters has an errand** (`node tools/noerrand.mjs` prints nothing but 0; a test keeps it so). `ASKED` (data/asked.ts) holds what people made from rows or books are asked besides.
- A reader is never attacked on entering a chapter's place: `sagaGuest` holds for reactions with `spar` / `attack` too (展昭's pupils met 白玉堂's sword at 第 30 回).
- **正邪 said beforehand** (owner 2026-12-29: 「任務有影響正邪，先標明」): `sway(q)` (rules/sway.ts) is the least and the most an errand may move it (pay, endings, choices, those one must kill); said under 【正邪】 where an errand is taken, on
  its row in the 話本, and on each choice that moves it; with it, the errand that stands against this one (`facing`).

## Looked over again (2026-12-29)
- A cell with a way through (`to`) cannot be stood on: people and stages belong on the cell before it (test/doorways.test.mjs). The teleporting play tools do not notice; `review.mjs reach` does: read its list of people.
- Those it still lists are behind something on purpose: 祝家莊 (the siege), 蓬萊 (the crossing), 勞山 (the wall), 沖霄樓 (the net).
- Repeatable work pays about 20,000 to 35,000 文 an hour by `review.mjs pay`; 木牛運糧, 押鏢・東京 and 賣油 were brought down to that, their roads having grown shorter with the new country.

## 特別場境: 黃風嶺的大風 (2026-12-29, data/gusts.ts, rules/gust.ts)
- Within 18 squares of 黃風洞 a wind comes by the clock: 13 heartbeats quiet, 3 of warning, 9 of wind (50 seconds in all). It blows away from the cave on every side. Worked out from seed and time; nothing is saved.
- Only a step of one's own is answered: against it or across it one is pushed back, with it one is carried a step farther. Whoever stands, talks, reads or fights is left alone, so no story is ever disturbed. A solid
  square between oneself and the cave shelters, one's own stone too. 內功 helps one to hold; 風稜石墜 (`ItemDef.grounds`) always does. Walking by itself waits until it is over.
- While it blows the maps show only the squares one could touch. When it drops two things lie uncovered near the ridge until the next: 風稜石, or (three in ten) 琉璃片.
- Errands: `hf-deng` 沙裡的琉璃 (three 琉璃片, 15,000) and after it `hf-qi` 那一口氣 (22,000, three endings), both on the chapter 黃風嶺; a line in 《長生錄》.
- Another such place: a record in `GUSTS`, its two finds in data/forage.ts, and its label in `wildChips` and advice.ts.

## 特別場境: 斜谷棧道 (2026-12-29, data/planks.ts, rules/planks.ts)
- Two stretches of five by five planks, a ledge between them with a 石龕, 棧閣 at the far end, a 溜索 back down to the valley. Which planks hold changes with the turn of three days (`FIND_TURN`), always with a way through.
- Every plank next to one shows a mark, in the row where the way is named. The rule, never told outright: what people have used holds (worn, cracked, muddy, hoofprints), what looks fine but unused breaks (new, oiled, mossy,
  leaves, a spider's web). The old mender hints at it (「去問走過的人」). By night the marks are dark but for a light (`ItemDef.glows`: 夜光佩).
- A bad one breaks: a leap back by 輕功, else a fall (12 % of 氣) to the sand and a climb back. Gaps and footprints stay for the turn, in `Game.searched` (`kb:`, `kt:`, `kc:`), so in a shared world those behind may follow.
- Walking by itself stops at the near end and never tries a plank nobody has trodden; a held arrow stops too: each untried plank wants a tap of its own. Crossing pays once a turn (`roadWorth`).
- Errands of the old mender: `xz-ban` 斷了的板 (2,500), `xz-tou` 棧道的另一頭 (8,000, three endings; a line in 《長生錄》). Stories of their own, on no chapter.

## 特別場境: 流沙河 (2026-12-29, data/drifts.ts, rules/drift.ts)
- Six rows of water, three on each side of a ridge of rock. Nothing floats; patches of sand go east or west by the clock (one square in one or two heartbeats), the same for everybody. One rides on them.
- A patch bears one six heartbeats (a warning after three); shifting about in the same row gains nothing. Sinking, stepping on water, or being carried against the rock costs 10 % of 氣: from the near half the
  fisherman's net pulls one back to the bank, from the far half one gets hold of the ridge. A test looks for a way over from many times and seeds, with at most two steps a heartbeat.
- By night whoever carries the 溫熱的骷髏 (`ItemDef.rafts`, from the errand 流沙河收悟淨) walks over on nine skulls, as in the book. Only the fisherman hints at it.
- The three places ask three things: 黃風嶺 to stand still, 斜谷 to look, 流沙河 not to stop. A fourth should ask yet another.
- The tile `ruoshui` is water one may step on. `footing` and `wary` in main.ts serve this and the planks. From the far bank 河源 leads back.
- Errands of the fisherman: `ls-wang` 下過水的網 (18,000), `ls-jian` 沒有人叫它停 (26,000, three endings; a line in 《長生錄》). On no chapter.

## 拜師學藝 (2026-12-29, data/schools.ts, rules/school.ts; owner: 「各有所長的 npc 都可拜師，會打的都可以拜師學藝」)
- Some 300 people take disciples (`takesPupils`): anyone with 40 levels in something, but for beasts, those of tales and arenas, those who attack on sight, and the few marked `solitary`. The fourteen with a story keep their own terms
  (`NpcDef.master`). For the rest: 經驗 of 2 % of his own (at most 50,000), and for some kinds 正邪 within bounds. What they say goes by kind (`MANNERS`), the famous in their own words (`OWN_WORDS`).
- Several masters at once: as many as one's rank (1 to 5). `Martial.master` is one's own school (one with a story, if any), `tutors` the rest, `grads` those one is 出師 with: his own arts at 80 % of his level (at most 120); he teaches on and
  takes no place. 辭別 (`farewell`) costs a tenth of the 潛能. One 仙家 never for another. Use `isPupil`, `teachersOf`, `ofFamily`, never `m.master ===`.
- 拜師試煉: ten of the famous try those who come (`OWN_WORDS[id].trial`, errands `tl-*`, topic 試煉|收徒), each in another way: a shout, a sack carried in time, standing still, walking drunk, telling the truth, a temptation, no sound by
  night, a word left open, a meal, whom to see first. Done, a fifth of the 經驗 is enough. The refusal and the 拜師 page name it.
- `teachAfter` stands: an errand done opens his arts without 拜師 and without a place.
- Screens: 「拜師…」 under 學藝 opens a page first (what he teaches, what he wants); 武功 → 「師父」; 「哪裡學…」 lists those who would have one first.

## 等級 (owner 2026-12-31: 「任務太早出現，對只有 30 級的玩家沒意義」, then 「沒有跟順序的必要，甚至一出生去挑戰最後都可以，但要提醒差距太大」)
Two halves: what is **put before** one suits his level; what he **goes for himself** is never refused, only warned of (rules/level.ts).
- `minExp` locks nothing any more: it says whom an errand suits. `gapWarn(player, quest)` tells how far beyond him it is (from 5 levels on; 20 is 「差得太遠」), on the page before one says yes, in the person's menu and when it is taken by command.
- One thing keeps its threshold: an errand that makes one somebody else (a 修士, an office, the throne: `wants`). That is standing, not order; without it a birth with 仙緣 (3,000 instead of 50,000) would be worth nothing. The refusal says how much is wanted.
- A step of the main line has `lv` (練功是為了什麼 45, 再三年 50 … 問修道的人 110). Before that its page says so, names what suits one, and offers 「現在就去」 and 「直接去最後一步」. A new step needs its `lv`, never lower than the one before (tested).
- The chapters of 《長生問》 may be lived in any order (`questOpen`); 《後來的人》 is one man growing old and keeps its order; errands of several parts (`needs`) keep theirs. The last fight still goes one by one only for who has asked 41 of the dying, and that is told beforehand.
- `fitLevel(quest)`: 江湖傳聞, 附近有事 and the main line meanwhile speak only of what suits one; a book has its own `lv` (西遊, 封神, 東遊 50, 白蛇 45).
- Errands without a fight pay at once no more than a quarter of what one has (`earnQuiet`), so going early makes nobody a master.

## 立業 (owner 2026-12-31: 材料、合成、經商 first, and 「有無可能俾玩家自己起自己的地方 or 改變地形，當然要在城外特定距離」)
`data/home.ts`, `rules/home.ts`, the page `homePage` in client/main.ts (動手 → 自己的地方), tested in test/home.test.mjs. It is what the materials are for: what is gathered in ten regions builds the house, the house grows and makes, the caravan buys.
- One home to a character (`Game.homes`, saved, by player id), on open ground 12 steps or more from any place with a name (`FAR_OFF`), off the roads, 14 from the next home. All of it is tiles over the seed's ground, so no new world generation; if a later one puts a place there, its owner gets everything back (`homesMoved`).
- 茅屋 (wood and stone, for anybody) → 瓦房 (江南's 桐子, 齊魯's 松脂) → 大宅 (雲母, 赭石, 古錢): the ground 5, 7, 9 cells a side. On it nobody else digs or builds; anyone may walk in, sleep in the house, use the stove.
- 作 (`WORKS`): 灶 cook, 藥圃 sow, 水井 all beds count as watered, 倉房 a store (loads too), 練功場 practice +15 %, 工坊 finer pieces, 暖房 things of other regions grow in their own time, 貨棧 a caravan every other day.
- 藥圃 (`CROPS`): a day (ten minutes) for common herbs, five for 靈芝 and 雪蓮; twice that out of their own region; water within two steps gives half as much again. No bed earns more than 250 文 a day (tested).
- The caravan wants two wild things and one thing made of them (1.5 and 1.3 of the price, 12 and 3 pieces), and brings what grows where it comes from. It is there only that day and its goods are taken by hand: nothing is sold while one is away.
- 改地 (`SHAPES`): one cell beside one at a time, 10 精 and a little material. Trees and bamboo planted there grow back when cut (`Home.grown`).
- 楊老闆's errand `yang-home` 一塊自己的地 (eight planks) gives a newcomer the makings of his first hut.
- A new thing to build: a line in WORKS, its tile in HOME_TILES, and what it does where the rule is.

### 鄰里 (2026-12-31; `data/neighbours.ts`, `rules/neighbours.ts`, tested in test/home.test.mjs)
From the 瓦房 on somebody stands at the fence: eight people, our own stories, two households at a 瓦房 and four at a 大宅. No bodies and no NPC records: they live in `Home.folk`, so every home of a shared world has its own, and any number of homes may have the same.
- `seeks`: what one looks for on the ground (bamboo, water, trees, grass, a 井, 倉房, 灶, 練功場), which is what the shaping of the land is for; the page tells what people say of two who found nothing yet.
- Four parts each, a day or two apart, one of them with a thing asked for (`wants`); two answers, neither the wrong one, some remembered in a later part (`was`). At the last, one answer lets him go on his way (his place is free for another), the other keeps him. A gift at the door every two days. 鄰里錄 keeps a line of each.
- `TOGETHER`: two particular ones side by side are seen together once.
- What they are about: each has carried something so long that he takes it for the rule (the height of a handle, the second watch, a debt), and learns that he may put it down. Keep that, and never say it in so many words. A new one: a record with its four parts, and its English lines.

## 一世人: a whole life by machine (2026-12-31, `tools/life.mjs`)
`node tools/life.mjs [seed] [hours] [v]` lives one character from the first morning to the last step through the real rules, does what the page says (newcomer's steps, main line, what is spoken of meanwhile), learns, sleeps, fights, and counts the time a person would need. Run it with two or three seeds after changing rewards, levels, learning or the main line.
- What it found: whoever followed the main line stood on 雲臺峰 after 15 hours at level 249 with arts of 63 (`artLevel4`), and lost to the first of the four every time. 經驗 comes quickly from stories and roads; lessons did not follow, and 潛能 lay in heaps.
- So `catchUp` (skills.ts): up to eight times the points for a lesson or a round of practice while an art is below half of what 經驗 allows, nothing extra from nine tenths on; it takes more 潛能 too. `lagWord` tells one whose arts are below 0.7 of his level (0.85 before a fight). One of the three things heard of is a fight that can be won.
- Now: 16 to 17 hours to 雲臺峰, hardly ever 45 minutes without something new. The last fight: just arrived 0 in 20; taught all that lesser masters know, 6 in 20; with masters of the first rank (關羽, 真武, 趙雲, 玉鼎真人…) 17 in 20, if one uses 絕招 and 運氣. That is meant: the end of the road asks for a better master.
- Of the time, 40 % goes in walking, a quarter in reading, a quarter in learning, and a hundredth in fighting (beasts met on the road are not counted).

## 故人 and 從前的你 (2026-12-31)
Owner: 「重點係劇情都係得個睇，未好快……會唔會主劇情上做多d？唔好咁直接就過」, 「其實話本結合會唔會好d」.
- **故人** (data/oldfoes.ts, `gr-*`): in his first life the one who plays beat everybody and looked at nobody. One tale in each part of the main line brings him to somebody he beat: 許三 (第三招, lv 47), 沈鐵山 (七分力, 62), 方無咎 (天下第一在此, 86), 了塵 (二百一十二個名字, 130),
  葉停雲 (沒有打的那一場, 154), 賀蘭歸 (忘了刀的人, 209). Five or six stages over several rooms: find out, say a word, a fight (or another way round it), and at last a proper bout, or an ending without it. Bouts: about 40 to 85 % at the errand's own 經驗. Their steps have `until`, so an older character is not called back.
- **話本 joined to the main line** (data/oldself.ts, `lifeShut` in rules/saga.ts): whoever dies at the end of a dream answers one who has done an errand of that chapter. A passer-by finds 「從前的你」 in the way (`saga` op `past`, trial kind `past`, `Martial.past`) and must beat him; he is fitted to one's 經驗 and to the arts one really has,
  so nobody is stuck. What he says changes (under 3, 10, 20, 30 asked), and from 30 on he steps aside and listens. Whoever was asked before this stays asked.
- Measured (tools/life.mjs): a whole life is now 18 to 23 hours to 雲臺峰 (16 to 17 before), and of about 41 people asked, some 26 were reached by doing an errand of their chapter.
- **Six chapters of 長生問 made longer** (2027-01-01): 再三年, 最後三招, 磨鏡, 長凳, 石階, 歸凡 each got two more stages in the middle: something to find out in several places, or a riddle, and somebody in the way, whom one may fight or win over otherwise (`zs-*` in data/oldfoes.ts). Later that day the three that were still thin: 一口氣 (three moves with names: push the door, hold the child, put it down; somebody laughs), 一排石頭 (the pebbles gone at 州橋, a man of fifty-one who takes them for a manual, putting them back) and 長成 (a night of fever, where those of 再三年 and 磨鏡 come back according to how one ended them; a tree; a challenger with one's own old eyes). The third move comes back in 長成.
  The new stages stand at the end of `stages` and are entered by `to`, so that a tale begun before keeps its place. 《後來的人》 stays without a fight.
  A part of a story with several places names those that are left, with 座標, on the errand page and the map (`taleRooms`, rules/tale.ts).

## 路上遇人 (2027-01-01; data/wayfarers.ts, rules/wayfarers.ts)
Owner: 「路上遇人 如果路想打會變得好煩」, then 「可以」 to this:
- Twenty people by the road. A walk is never stopped and nobody attacks: a line above the buttons (`#wayside`) says who is there, for 40 steps, and 「停下來」 opens his page; who walks on loses nothing and may meet him again later. 「繼續趕路」 takes up the walk where it was broken off.
- Two or three answers each, neither the wrong one, one of them always free and without a fight. Four would like a friendly bout (trial kind `way`, to half of one's 氣, fitted to one's arts), and take a no.
- Counted in steps of open country: the first after 150 to 210, then 250 and more, longer with each one met (`WAY_*`). Once each. Two days later or more he may be met in some town and remembers how he was answered.
- 遊歷錄 → 路人錄 keeps a line of each. State: `Martial.wayside`.

## 也可以打 (2027-01-01; data/alsobouts.ts, `ad-*`)
Below level 60 hardly a tale had a fight in it. Seventeen of them, where somebody stood in the way already, have one more way: to fight him (the other ways stay as they were, and a bout lost may be tried again). They are laid over the errands by `alsoBout` in content.ts, after the choices written there, so a tale begun before keeps its place.
Bouts: 35 to 80 % at the errand's own 經驗 (`node tools/bouts.mjs`); the four for newcomers are easy. To add another: one record in `ALSO`, one fighter in `ALSO_FOES`, and the English.
What is said after a bout of a story (won or lost) has a page of its own until it is put away (`GameEvent.told`): it used to be lost between the blows.

## 迷題改寫 (2027-01-01; data/reworked.ts)
Nearly half of all errands were 「go there and say the word」 (379 of 793), and in 《三俠五義》 one chapter after another. Sixteen of its `sx-*` errands are now tales, each its own idea: who stands where, which of the carpenters, what three old women say, the drum beaten for him or by him, which wooden figure, a boundary pole moved by a flood, a child who asks, a cat's mew, what to write on the pillar, three ways the lanterns run, what to do with a lamp, a boat that leaks, whom the Five Rats hurt, a dog and a lock, clean hands.
Giver, words of thanks and pay stay as they were; `rework` lays the new goal over the record in data/quests.ts. Words that are the point of a scene are left to be said (寇珠, 威武, 鍘, 站住, 費七). `zx-*` are their fighters. Second part: fifteen `fs-*` of 《封神演義》 (data/reworkedfs.ts, fighters `fz-*`): a line that will not wash off, which of four is the demon, three fire doors, footprints as big as basins, what laughs inside the ball, three who will not leave, a day of selling flour on which everything goes wrong, what the workers want said, three pieces of road to add up, to be quicker than one sentence, a commander who sleeps, one charm and three holes, slabs in the black sand, one fish for eight hundred, people who do not dare to take. Third part: nine of 三言二拍 and nine of 《聊齋誌異》 (data/reworkedsy.ts, fighters `sy-*`): what a weak man is afraid of, flowers wrecked only for the ears behind the wall (ending `jia`), three pieces of music to see, a word read for a guilty man, a false witness who must know the truth first (and may take it back: the errand is lost, the heart gains), a man who must tell it all once, a shadow too few, tea over a picture, three strokes and no more, where the sun falls, a cat that mews for one, what makes her stop laughing, how to wake a cricket, kindness that is a trap, a plaint read before those it names, the right moment to knock, a hand on the shoulder, a second thief. Left as words: 瑤琴, 華安, 八十九, 手熟, 低頭而入, and 小倩's gold. Fourth part: three of 唐人傳奇 and fifteen of 《水滸傳》 (data/reworkedsh.ts, fighters `sh-*`): a secret told too loud, a whole life in five nights (`bed`: lying down to sleep at the inn starts it too), a governor among ants, when to step out, a fire and who is behind the door, selling by not selling, what ants show, a warning before a stranger, feet wide apart and a few bowls first, water upon water, two horses' breath, a father's seal, the third stroke of the gong, one mouthful for a pupil's sake, a fortune not told, a tower emptied before it burns, a horse that will not be led, a face to remember. Left: 三指, 十二字, 太乙, 亦姓張, 比翼連理, 白楊 (a maze one walks), 水來了, 七十二, 故, 我錯了, 一百單八. Fifth part: sixteen of 《三國演義》 (data/reworkedsg.ts, fighters `sg-*`): a shout from the belly and who answers it, both sides to agree before the shot, half a cup of wine, whose three wet marks, three scholars to answer, straw men and a fog (it comes in the story; the weather outside no longer matters), what has not been repaid, a shorn beard one sees only once, the one person to tell, two names in one breath, the people at the mouth before the water, a gate all the way open, a toast before a message, dust that lasts, the vine in the middle, a name short enough to remember. Left: 呂布 on the cloth, 還有誰不答應, 橋, 歇腳, 二弟三弟, 天子+丞相, 第三件事, 孫策 in the mirror, 分久必合. Counting: of the 312 `secret` goals left before this part only 173 had words to find; the others wait for an hour, a weather, a thing one carries. Sixth part: sixteen of 《西遊記》 (data/reworkedxy.ts, fighters `xj-*`): a leap with the eyes shut (`moveTo`: a choice may take one to another room), a card on the right stool, the side where the fire breathes, an old monk before a mirror, whom the creature with the rake is waiting for, why nine skulls float, a shirt of ropes, what makes the King lose his temper, a false name that counts, what is left in the chest, two evenings with a Queen, a fan that is not dry yet, getting out of a belly (`guise`: only in a borrowed shape), how a husband knocks, a question for someone else. Left: 齊天大聖, 吃了什麼, 叭咪吽, 回聲, 對不起, the spell of the fan, 情. Last part (2027-01-02): fourteen that stand in no book (data/reworkedot.ts): an examination of three questions, the ring of lime, silver put on the table, a mother who holds on to herself, a ghost that runs out of ideas, another that can be talked to, a sheep that hums, three tunes, a message word for word, silver for the wrong man, a red hair-string, a name not called, a sound that stops when one moves, a sleeve in the mirror. A tale lost with `!` takes back what was lent for it. What is left with words (about 127) is left on purpose.
Next where they stand thick: 三言二拍, 《聊齋誌異》.

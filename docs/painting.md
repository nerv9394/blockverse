# The ink pictures (水墨)

Owner, 2026-12-24: 「這才是水墨風」 (three pictures: a wet ring of ink with an erhu, a red plum on a scraped trunk, a word in flung ink), 「字是結構 畫是細節」,
「最代表性的地方用少量色彩」, 「無必要畫表情」, 「還是要有日夜交換」, 「之後不同的特別場地會有特有的畫」.

## What makes a picture right
1. **Ink, not lines.** Big wet masses, bristles running dry (飛白), rims that pool, drops, mist. An outline drawing with hatching was refused twice.
2. **Five tones (墨分五色).** One stroke goes from black to water. A page of one even black looks like a road.
3. **White paper does half the work.** Keep the edges empty; the page feathers them.
4. **The word is the bones.** Each picture stands on the stroke of its word or on one big flourish: three peaks for 山, a bend for 江, a ring for a monk.
   It need not be readable (「不要清晰的字」).
5. **One touch of colour, where it tells most**: 石綠 on the main peak, 赭黃 on the gourd, cinnabar on a tassel, a lantern, a seal. Everything else is ink.
6. **People are a flourish and one thing painted finely**, never a body or a face: a sword in its scabbard with a straw hat (展昭: 「收劍、休閑、俠風」), beads, a gourd,
   an umbrella. A drawn sword is for those one fights.
7. **Nothing ruled, mirrored or counted out** (owner, the same day: 「同 some part 還是太生硬」). A roof is one sweep of a wide dry brush whose hairs leave the tiles, not lines side by side;
   a house stands a little aslant and shows its gable; a wall has stones only here and there; things on a table lie aslant, and the table is one dry stroke without legs.
   What is far or low is lost in mist. Vary the gap, the length and the wetness of anything that comes more than twice.
8. **Original.** Never copy a painting, a template or a photograph; the three pictures above were for the manner only.

## Where things are
- `tools/ink/ink.py`: the brush and the water. A `Sheet` holds ink depth `D`, cinnabar `R`, and pigment `K`/`Q`.
  `pull` is a stroke (points `[x, y, pressure]`, width; `dry` 0 wet to 1 bare, one number or a function; `water`, `side`, `thin` let the ink run pale), `ln` the same in short,
  `wash` a wet patch, `hill` + `ridge` a hill in one sweep, `flung` drops, `tint` a thin pigment, `lift` clears the paper under a thing, `cloud` / `mistfoot` mist.
  Made of strokes: `roof`, `house`, `hut`, `lantern`, `pine`, `bamboo`, `tree`, `willow`, `boulder`, `reeds`, `ripples`, `flag`, `walker`, `fish`, `crane`, `boat`, `moon`, `box`.
- `tools/ink/mo.py`: **the manner of the places since 2026-12-24** (「像小朋友作畫」 → true perspective; 「直線太搶」 → ink first, lines pale, bowed and broken). Buildings stand in a little world seen through `Cam`: `bh` a hall,
  `roof3`, `arch`, `stair`, `bridge_m`; rooms: `chamber`, `slab`, `legs`, `person`, `vignette`; trees that fork: `tree` (`arbor`, `grow`, `crown`); water: `water`, `reflect`, `boat_m`; `sky` first, `end` last.
  People and lanterns small, so that the place is large. Nothing drawn edge by edge that a wash can say.
- `tools/ink/loose.py`: the free hand, and what the pictures should use: `roof`, `house`, `steps`, `pine`, `tree`, `blots`, `walker`, `flag`, `billow` (cloud), `ledge`, `jar`, `bowl`. They replace those of the
  same name in ink.py.
- `tools/ink/pictures.py`, `places.py` (46 places), `people.py` (28 people): one function a picture, on a sheet of 1120 × 1200. The name of the place stands at the left of the
  picture in Chinese, so the weight may lie to the right.
- `tools/ink/export.py`: all of them → `public/ink/*.webp` and `src/client/ink.ts`. One file holds the colour on its left half and the cover (alpha) on its right, about 30 KB:
  a WebP's own transparency trebled the size. `people.webp` is one sheet of the small ones beside the names.
- `src/client/sights.ts`: which picture a place (`pictureOf`) and a person (`whoOf`) gets, read off the Chinese record. `src/client/scene.ts` puts the halves together, turns
  the ink pale from dusk to dawn (colours stay), and changes pictures softly. Half the places hang theirs the other way round; those with writing never.

## A new picture for a special place
1. Write `def name():` in `places.py` (start from the nearest one), add the name to `ALL`.
2. Look: `cd tools/ink && INK_OUT=/tmp/ink python3 places.py name`, open `/tmp/ink/k-name.png`. At phone size too: it is shown about 250 px high.
3. `python3 export.py name` (the others are kept from `/tmp/ink-pictures`, or painted again, about five minutes).
4. In `sights.ts` put it in `OWN`: `"靈鷲峰": "name"`, or `"地方|房間": "name"` where the room's name is common.
5. A person: the same in `people.py` (`WHO`), then a line in `WHO` of `sights.ts`. A new one changes the small sheet, so export all.
Writing in a picture uses Yuji Boku (SIL OFL) from a clone of google/fonts; needs Python with numpy, scipy, OpenCV and Pillow.

## Night
Ink is dark at any hour. By night (`mount(…, "night")` in scene.ts) the ground turns blue, the ink stays a dark silhouette on it, and whatever is amber in the picture
throws a soft light round itself, so paint lamps, windows and fires amber, not red. People stand on a round of pale paper. It used to turn the ink white, like a photograph's negative
(owner 2026-12-24: 「晚上黑白太鬼異」). The strokes of a 絕招 are black at night too; only its name is light. In ordinary places the red is hushed (`HUSH` in export.py: 「一般景用紅色好似太搶」).

## Two rules for every picture (owner 2026-12-24)
- 「太陽一定是山後」: `sun` and `moon` stand behind the hills painted before them (`behind` in ink.py finds the place and hides the rest), so call them after the hills.
- 「船改純黑白」: boats are ink alone (`boat_m`), no colour on the mat roof.

## The people (owner 2026-12-24, to the draft of four: 「yes」)
`tools/ink/folk.py`: 28 kinds, each a landscape or a room with one small person in it, about two fifths of the picture high. A person is a few pieces of `cloth` (wet ink in a loose silhouette, light on one side, dark on the other, no outlines: boneless, 沒骨,
an edge firm here and lost there; owner 2026-12-24: 「人物可以唔駛咁明確線條」), `sleeve`, `body`, `head`; he is turned away and has no face. Each person's clothes are thinly dyed with a colour of his own (`Man(…, col, a, sash)`), out of the painter's whole box: azurite, malachite, indigo, rouge, violet, ochre, straw (owner 2026-12-24: 「好多色可以用」); red only where the thing itself is red (「其實點解一定有紅色？」).
Nothing stands in a picture without saying something: the general had three banners and now has the tents of his camp (「咁多旗，我有d不明所以」).
`shou` stands for every beast, so one sees only eyes in a thicket and tracks. Where head and feet stand is told by `SPAN` in sights.ts: scene.ts (`near`) brings that part to the room above his menu or above the blows.
The small marks beside the names are the same people, half length, cut from these pictures (`BOX`), on the sheet people.webp; before 2026-12-24 they were the things alone (`people.py`, now only a box of tools).
At night only yellow of the gamboge kind glows (lamps, fires, eyes); ochre is wood and thatch and does not.

## The last wash (owner 2026-12-24)
Every place gets `soften` (ink.py, called by export.py) after it is painted, and so do the snake, the bird and the boatman (`soften_end`): thin hard lines give way more than masses, and an edge is firm in one place and runs along the fibres in
another. Do not blur more to get it softer: past `lost` 2 or so it looks like a photograph out of focus, not like ink. In 2026-12-24 the red flags of street, ferry and road and the suns of ferry, palace, tower, terrace and abyss were taken out: they said nothing.

## Clouds, fire, and the great scenes (owner 2026-12-24)
- Clouds (`cloudsea`) are bare paper; only the air behind their heads is washed grey (烘雲托月). Never draw rings.
- Fire (`flames`) is one wet red that climbs and tears, straw-yellow at its foot.
- 聚義廳 (`juyi`), 赤壁 (`chibi`), 斜月三星洞 (`lingtai`) have a picture of their own, made after the room's words; `OWN` in sights.ts says which room shows it. To add one: a function in places.py, its name in `ALL`, a line in `OWN`, its height in `FOCUS`.
- Writing that must stay legible after the last wash goes into `s.words`.

## Living faces, and the eight of 2026-12-24
- Owner, to a photo of 抱孩子的婦人: 「有點鬼異」. She had no child (the picture was the general woman with the umbrella in the rain) and a face left as bare white paper. Now:
  no features still, but the cheek, neck and ear are skin (`Man.head`, the monk's own head too), hair is one soft mass round them. Never leave a face white.
- A person whose name says what he does or holds must be seen doing it: `mu` (抱孩子的婦人) in the shade of a tree, the child asleep in her arms.
- `hl1`–`hl7`: the one man of 《後來的人》, seventeen to past eighty. What ties them is the blue bundle (`bundle(s,x,y,z,n)`, n patches, one more each chapter; in the last it is
  the blanket on his knees, and far off a young man stands as he once stood).
- The sheet of small pictures grows by rows; its size on the page comes from `ACROSS`/`DOWN` (`--sheet`), never a number in the CSS. Names → pictures: `WHO` in sights.ts.

## Six more places of their own (2026-12-25, tools/ink/story.py)
- Chosen by counting: the rooms most errands lead to that still shared a general picture. 蓬萊閣 `penglai` (sun half under the sea's edge), 五莊觀人參果園 `renshen` (fruit like small children, without faces),
  五丈原中軍帳 `wuzhang` (the seven lamps, one just gone out), 隆中草廬前 and 柴門 `caolu`, 崑崙登天石階 `tianjie`, 應天府貢院號舍 `haoshe`. 朝歌炮烙銅柱 is shown as a palace: the torture itself is not painted.
- A long stair drawn as two strings and rungs is a railway: let it wind up a mountain, broken by cloud, its sides left without a line.

## Sun, moon, dawn and dusk (owner 2026-12-25: 「是不是沒有了黎明、黃昏、日月出落」)
They were lost when the pictures became ink (24 December). `heavens` in scene.ts paints them on a sheet of their own under the picture, which is cut out of it (「太陽一定是山後」): the sun rises on the right (the map's east)
at 5, stands pale and high at noon and goes down red on the left at 19, with light along the hills; the moon has its phases (thirty days, full on the fifteenth); stars on clear nights. Weather veils them (`VEIL`);
rooms, caves and pictures with a sky of their own have none (`NO_SKY`). It moves every half hour of the game; then only the sky changes (`turnSky`), not the picture. So **no place has a sun or moon painted in**: export.py (`unlit`) takes them out again.

## 北海, 莫賀延磧, 桃花源 (2026-12-25, tools/ink/letters.py; drafts shown, 「ok」)
`beihai` the envoy with his bare staff, facing the ice (the only blue is the thread on it); `moheyan` hoofprints that bend to a spring, the old red horse and the monk; `taoyuan` the valley seen out of the dark gap. A patchwork of fields
with hard edges looked like a child's: long low banks one behind another instead.
- `export.py name` touches only that picture. Until this day it wrote all of them from /tmp/ink-pictures, and an old cache brought back old people.
- Photographs of the page in a test browser need a real second after the clock has been moved on, or the soft change is caught half way and everything looks washed out.

## The player's own picture (2026-12-26, tools/ink/heroes.py)
Ten peoples, two sexes, in the manner of folk.py but one great figure without a landscape: a pale sweep of the wide brush behind, a dry one under the feet, cloth in wet patches, what tells the people done with many fine strokes (feathers, fox tails, leaves). `python3 heroes.py human yumin` paints only those and renews the number in ink.ts.

## The light of the hour (owner 2026-12-27: 「時間場景要漸變」)
`client/daylight.ts`: the light holds still at dawn, by day, at evening, at dusk and by night (`HOLDS`) and goes from one to the next in four seconds (`FADE`; owner 2026-12-28: 「景色漸變可以快點，數秒內」), through all the colours of PAPER between; the ink turns pale or black at the moment when the paper is halfway, and there the picture melts into its night one in three (`.melting`). The sky with sun and moon changes every quarter of an hour, over two and a half. No CSS transitions on the colours themselves: they restyle the whole page at every frame. Tested: no step of more than 24, and ink and paper always far enough apart to read.

## Dashed ink (owner 2026-12-28, with two pictures: ink dashed on paper, and a wet ring of ink with one thing painted finely: 「裝備可以多啲呢類感覺，人物都係」)
- The great figures (`heroes.py`): `dashed` flings one black stroke round behind him, torn and dry, with blots where it struck and drops along its way; he himself stays in thin washes. The figure is quiet, the ink is loud.
- The little one (`soul.ts`, plates in `drops.ts`): he is one turn of a full brush (`enso`), black where the ink settled and grey as water between, and the sign of his way stands on the paper left bare in it. A few drops behind him (`spray`), more as he strikes.
- What is worn is filled by `washed` (clouds and hairs of the brush, darker towards the rim, **never an outline**: with one it looks like a comic); blades have a light side and a bound grip. Red and gold only on plume, tassel, trim.
- By night he stays black (`sumi`) with moonlight behind; only lines and blades turn pale.
- Owner, the same afternoon: gear should be exaggerated (`scaleOf`: the greater the weapon the further it outgrows him; plume, crown, cloak, shoulders). Armour has **its own outline and not the round of him** (「戰甲無必要圓」): straight breastplate, sash in his side's colour (that is how one tells sides), a wide skirt of plates; leather and cane by `hide`, cloth is a `robe`, a tiger's hide a striped mantle.
- He keeps his feet; only hurrying forward does he trail a stroke of ink (`haste`). The sign of his way stands over his head (`crest`), never on his body. A row of scales on the bare ball looked like a mouth, and the sign in it like an eye: a monster.
- **The ball is his head** (owner: 「小人個波當頭，尾節當係尾 or 翼 or 下身都可以」): under it a short gown of ink; 羽民 wings, 青丘 a fox's brush, 鮫人 a fish's tail for feet, 山民 a cape of straw, 龍伯 broad and tall, 君子國 robe and cap, 不死民 long white hair (`PEOPLE` in soul.ts).
- **Each weapon its own form** (owner: 「請細查武器，青龍刀是長柄刀」): `MAKES` in data/looks.ts gives it by name (長柄大刀, 斧, 鐧 and 鋼鞭 as iron rods, 戟, 鈀, 叉, 鉤鐮, 蛇矛, 錫杖, 禪杖, 旄, 麈尾, 套索, 狼牙棒 ...). A new weapon that is not of its kind's plain form needs a line there.
- **The weapon stays clean**: what it has in it (dragon, fire, snow, thunder ...) is one faint print behind it (`aura`), never wound over it (owner: 「畫在武器上，不如武器背後有一淡淡圖案」).
- 誅仙劍 is one in the hand and five that hang behind him (`drawFlock`, `flock`): from afar they fly out one after another and come back; from near all strike together.
- **The little one is one dab of the brush** (owner, late on 2026-12-28, with a brushed dot and a bent dry stroke: 「小人可以似呢個，同上面一排最後的混之」): a head of settled ink and a pull away behind him whose hairs part and let go one by one (`daub` in drops.ts); the ring of ink before it is gone.
- Blows leave **blots** (`blot`, twelve, grown from their numbers). His pictures come from picture libraries (「小心 copyright」): look at the manner, never trace, load or copy a shape.
- **Each people its own ink** (owner: 「不同族可以不同色？」): `ink` in `PEOPLE` (soul.ts). His side is told by band, sash, hands, bar, name and blots; people of the world who are of no such people keep the colour of their side.
- 火尖槍 has a head that is a flame (`flame`), and no print behind it.
- **Nothing is set on him** (owner: 「尾收尾是圓筆，不是裝組件咁合上去」, 「翼可以係向後潑墨」): ears, brush, horns, leaves, fish's tail, shag and long hair are pulls of the same ink on the same plate (`daub` and its forms);  wings are ink dashed backwards (`splash`).
- **The prints behind weapons are words** (龍, 蛇, 火, 雪, 雷, 光, 風, 山, 水, 血, 絲), a calligrapher's wild grass script (Liu Jian Mao Cao, OFL) written again as wet ink by `tools/ink/words.py`: hairs along the stroke, pooled and thinned ink, water crept out, drops. The same word is stamped where the blow lands (flare.ts). An exact dragon, a dragon in a few strokes and a dragon in one great stroke were all put together by program and all refused: 「龍 個類圖都唔得 太初學者」. **Do not compose pictures of creatures stroke by stroke in code**; start from a real hand with a free licence.
- **How a stroke ends**: dry, its hairs parting, each letting go at its own place (`dry` of a `Pull`). A clean point and a round end were both tried on 2026-12-28; he circled this one: 「一般收尾，我比較中意呢種」.

## The men of the old books (owner 2026-12-30, tools/ink/greats.py and cloak.py)
- 呂布, 關羽, 張飛, 趙雲, 哪吒, 孫悟空, 秦瓊, 尉遲恭, 典韋, 馬超, 岳飛, 武松, 林沖, 二郎神, 黃忠, 孫策, 太史慈, 牛魔王, 白玉堂, 張遼, 楊再興, 楊志, 燕青, 張清, 紅孩兒, 白娘子, 小青, 法海, 觀音, 黃飛虎, 魯智深, 呂洞賓, 鐵拐李, 孔宣, 豬八戒, 李逵, 宋江, 孫夫人, 趙公明, 獨角兕大王, 通天教主, 太上老君, 虎力大仙 have a great picture each for the two sides of a fight (`GREAT` in sights.ts, by the Chinese name; the one on the right is turned round, `.pic.foe.own`). Until then all generals shared one.
- Tried in one evening and put away: plates and blades in relief under a light (「裝備要似裝備」), folds by the rules of drapery, the draft written over as splashed ink, eyes as in a comic (then 「人物樣貌沒必要細畫，依靠裝備」), small black shades with a great cloak.
  Then: 「人物畫法外形，最初的比較好」. So **the man is the manner of heroes.py**: a coat of pale wet ink, a row of small scales, no face, at his ease, and one thing that is his (feathers and halberd, beard and crescent blade, the child, the wheels).
- What stayed of it is **the cloak**: it is the large thing in the picture. Held at the neck it is cloth, its folds open, and it ends in torn ink, scraped paper and drops (`cloak`); a scarf is a sheet that turns over (`silk`). One colour a man. No ring of ink behind him then: the cloak has that place.
- His pictures came from picture libraries, with watermarks: look at the manner, never trace, load or copy a pose.
- White hair: lift the paper in the shape of the beard, tint it pale, and draw thin half-dry hairs in it from the chin; `b(col=white)` only makes black strokes grey.
- A new one: a function with `@hero` in greats.py, his way in `WAY`, his name in `MEN` and in `GREAT`.
- **The lake they stand by** (tools/ink/stage.py, public/ink/stage-dawn|day|dusk|night.webp, 3 to 8 KB each): from his picture of a lake at evening, far rocks sinking into mist, still water. One lake at four hours, behind every watched fight but an army's (seen from above) and a shadow on a tent. The page is pale at dawn and by day, dark at dusk and at night, and its lake with it, or the names cannot be read. The middle is kept quiet for the fighters, the moon hangs in the gap between the two names, the sun is always behind the hills. A pale halo stands behind each man, or his washes let the hills through.
- **Five more grounds** (2026-12-31, the same file): `snow` (white hills, bare trees, a river nobody can see, for 小商河), `ridge` (pines on a hill crest), `gate` (a wall across the pass, the sun beside its tower), `camp` (tents, two pennons), `yard` (a white wall and its roofed gate standing open, willow and bamboo; a round garden door was tried and read as a ring of ink: 「院子那個圈很怪」). A watched fight names its own in `at` (data/watch.ts); without one it is the lake. Everything on them is laid in the colour of the hour, never as black as the men, and by day the picture is multiplied with the page, which grows warm in the afternoon. A new one: a function in stage.py, its name in `PLACES`, four lines in theme.css.
- A stylesheet's picture is written `url("ink/….webp")`; copy-public.mjs turns it to `../ink/` for the build folder and adds its length as a version.

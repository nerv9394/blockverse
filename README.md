# Blockverse

文字武俠 MUD，加上用 seed 生成嘅沙盒世界：建立角色、睇房間描述、掘、合成、放方塊，仲可以起自己嘅場景。

試玩：https://nerv9394.github.io/blockverse/

## 玩法
- 第一次入世界會建立角色：名稱、種族、性別、天賦（可以重擲）、外觀描述。
- 新世界會喺「青石鎮」廣場出世，鎮上有客店、錢莊、雜貨鋪同鐵匠鋪，出咗城門先係可以掘同起嘢嘅荒野。
- 行路：撳左下角嘅指南針（撳住會一直行），或者撳小地圖上面嘅格仔，電腦可以用方向鍵。
- 唔想要呢個角色，可以打 `retire 角色名` 歸隱，身上嘅嘢會全部消失，然後重新建立角色。
- 打指令或者撳下面嘅掣。打 `help` 睇全部指令，例如：
  - `n` `s` `e` `w`（北 南 東 西）行路，`look` 睇周圍，`look 阿明` 睇人
  - `dig e` 掘東面，`craft 木板` 合成，`place 木板 n` 放方塊
  - `i` 背包、`score` 狀態、`describe` 寫自己外觀
- 江湖（v0.5）：
  - `hp` 睇精氣神同內力，`score` 睇等級（不入流 → 三流 → 二流 → 一流 → 宗師）、經驗、潛能同錢，`time` 睇時辰
  - 武館王教頭教基本功夫：`learn 王教頭 基本拳腳 10`
  - 拜師學上乘武功：`apprentice 展昭`、`learn 展昭 南俠劍法`、`enable sword 南俠劍法`、`practice sword 10`
  - 學識內功之後可以 `dazuo 30` 打坐練內力、`tuna 30` 吐納練神
  - 向人打聽：`ask 說書先生 about 五鼠`
  - 出城打野獸賺經驗：`kill 野狗`；同人切磋：`fight 王教頭`。可以 `jiali` 加力、`exert` 運氣
  - 客店、雜貨鋪、鐵匠鋪 `list` / `buy` / `sell`，錢莊 `deposit` / `withdraw`，`wield` 兵器、`wear` 衣甲、`eat` 食物
  - 死咗會喺城隍廟醒返，但會失去身上啲錢同 2% 經驗；存喺錢莊嘅錢唔會冇
- 起場景：鋪好木地板，企喺上面打 `roomname`、`roomdesc`、`detail` 寫名、描述同細節。
- 「世界」可以用唔同 seed 開新世界，同一個 seed 一定生成同一個世界，進度儲存喺瀏覽器。

## 同朋友玩（唔使伺服器）
- 一個人打 `host`，會得到 6 個字母嘅房號；朋友打 `join 房號` 加入。開房嘅人要開住網頁，房先會繼續開住。
- 朋友入到嚟可以建立新角色，或者打 `bring` 申請帶自己嘅單機角色入嚟。房主部機會由頭重播佢嘅行動紀錄，
  對得上先通過「評定」，物品每樣最多帶 64 件，同一個角色唔可以帶入兩次。
- 斷線或者打 `leave`，會自動返去你自己嘅世界。
- 連線用 WebRTC，PeerJS 嘅免費公共服務只負責幫兩部機搵到對方，遊戲資料直接喺兩部機之間傳送。

## 開發
```
npm install
npm test        # build + 測試
npm run serve   # http://localhost:8080
```
架構、路線圖同規則見 `CLAUDE.md`。所有遊戲資料（地形、物品、配方、種族、武功、NPC）都係 `src/shared/data/` 入面嘅 record，
經 `C`（`src/shared/content.ts`）嘅 registry 讀取，可以加、減、換，`checkContent()` 會檢查引用。

## 鳴謝
介面同角色創建流程參考咗《東方故事2》（ES2）mudlib 嘅設計，ES2 由 Annihilator 開發，以 MIT 授權發佈：
https://github.com/taedlar/es2_mudlib 。Blockverse 冇使用 ES2 嘅程式碼或者文字。

## 世界觀同故事來源
- 主線取材自公有領域古典作品（只用原著）：《三俠五義》、唐傳奇、還珠樓主《蜀山劍俠傳》、《封神演義》、《西遊記》、《山海經》。
- 支線：作者 Terry 嘅原創小說《運天月影》，經作者同意使用，版權同授權條款以佢自己嘅 LICENSE 為準。

## License
[PolyForm Noncommercial 1.0.0](LICENSE.md)：可以自由玩、學習、改同分享，但只限非商業用途。商業用途要先得到作者書面同意。

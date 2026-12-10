# Blockverse

文字武俠 MUD，加上用 seed 生成嘅沙盒世界：建立角色、睇房間描述、掘、合成、放方塊，仲可以起自己嘅場景。

試玩：https://nerv9394.github.io/blockverse/

## 玩法
- 第一次入世界會建立角色：名稱、種族、性別、天賦（可以重擲）、外觀描述。
- 打指令或者撳下面嘅掣。打 `help` 睇全部指令，例如：
  - `n` `s` `e` `w`（北 南 東 西）行路，`look` 睇周圍，`look 阿明` 睇人
  - `dig e` 掘東面，`craft 木板` 合成，`place 木板 n` 放方塊
  - `i` 背包、`score` 狀態、`describe` 寫自己外觀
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
架構、路線圖同規則見 `CLAUDE.md`。

## 鳴謝
介面同角色創建流程參考咗《東方故事2》（ES2）mudlib 嘅設計，ES2 由 Annihilator 開發，以 MIT 授權發佈：
https://github.com/taedlar/es2_mudlib 。Blockverse 冇使用 ES2 嘅程式碼或者文字。

## License
[PolyForm Noncommercial 1.0.0](LICENSE.md)：可以自由玩、學習、改同分享，但只限非商業用途。商業用途要先得到作者書面同意。

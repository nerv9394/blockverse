# Blockverse

2D 格仔沙盒遊戲：輸入 seed 生成世界，掘、放方塊、合成。

## 玩法
- 方向掣（或者鍵盤方向鍵 / WASD）行路，撳遠處都會向嗰邊行一步。
- 「掘」模式：撳框入面嘅樹、石、礦，硬嘅要撳多幾下。
- 「放」模式：喺物品欄揀方塊，撳框入面嘅空地放低。
- 「合成」：木頭 → 木板 → 木地板；石頭 → 石磚；沙 + 鐵 → 玻璃。
- 「世界」：用唔同 seed 開新世界，同一個 seed 一定生成同一個世界，進度自動儲存喺瀏覽器。

## 開發
```
npm install
npm test        # build + 測試
npm run serve   # http://localhost:8080
```
架構同規則見 `CLAUDE.md`。

## License
[PolyForm Noncommercial 1.0.0](LICENSE.md)：可以自由玩、學習、改同分享，但只限非商業用途。商業用途要先得到作者書面同意。

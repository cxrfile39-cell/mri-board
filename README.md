# MRI 原理互動教室

用可以操作的模擬器學 MRI 原理：13 章、42 題測驗（含 13 個案例）、40 個名詞；對象為放射科住院醫師。純靜態網站，不需建置。

- `physics.js`：物理與影像計算（假體、訊號公式、FFT、Bloch、假影、序列軌跡），可用 node 單獨測試
- `labs.js`：各章互動實驗
- `lessons.js`：各章正文與案例；`refs.js`：內文引用；`content.js`：章節清單、測驗、名詞表
- `app.js`、`app.css`、`index.html`：畫面與導覽
- 改版時把 `sw.js` 的 `CACHE` 版號加一

模擬影像由程式產生，非真實病人影像；內容僅供教學。

製作者：JHC · Claude Opus 5.6

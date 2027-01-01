# MRI 原理互動教室

用可以操作的模擬器學 MRI 原理：19 章、60 題測驗（含 19 個案例）、55 個名詞；對象為放射科住院醫師。純靜態網站，不需建置。

- `physics.js`：物理與影像計算（假體、訊號公式、FFT、Bloch、假影、序列軌跡），可用 node 單獨測試
- `cites.js`：補充引用（x＝編者整理，頁面顯示「編」）
- `gloss.js`：名詞表內文（定義、白話、用在哪裡）與入門基本詞
- `scan.js`：截圖解讀（瀏覽器內文字辨識＋序列名稱規則）；`ocr/`：Tesseract.js 7.0.0 與英文字型資料（Apache-2.0）
- `tree.js`：序列關係圖（家族樹、組合表、附加 pulse 或 gradient）
- `find.js`：全站搜尋（索引由現有資料自動產生）
- `terms.js`：名詞英文（新增名詞時，GL 與 GEN 都要加）
- `labs2.js`、`physics2.js`：進階檢查與平行造影
- `vendors.js`：各廠牌序列名稱對照
- `labs.js`：各章互動實驗
- `lessons.js`：各章正文與案例；`refs.js`：內文引用；`content.js`：章節清單、測驗、名詞表
- `app.js`、`app.css`、`index.html`：畫面與導覽
- 改版時把 `sw.js` 的 `CACHE` 版號加一

模擬影像由程式產生，非真實病人影像；內容僅供教學。

製作者：JHC · Claude Opus 5.6

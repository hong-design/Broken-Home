# 破碎之家｜Broken Home

一款以家庭暴力與創傷復原為主題的繁體中文 2D 心理恐怖遊戲。阿澄深夜返家，母親傳來的最後一則訊息只有「走」。書架旁那張折過的合照，還留著她們在隧道裡用過的暗號。

## 遊玩

建議用 Chrome 開啟 `BrokenHome.html`。遊戲與所有素材都在檔案內，不用網路、伺服器或另外安裝套件。Windows x64 另有單檔免安裝版 `BrokenHome-1.0.0-x64.exe`。這份 EXE 未簽署，驗收電腦的應用程式控制原則阻止執行，請在這台電腦使用 HTML 版。建議從低音量開始，可在遊戲設定中減少晃動與閃光。內容含家庭暴力、威脅、追逐與創傷記憶。

| 場景 | 操作 |
| --- | --- |
| 選單和調查 | 點擊光點，或方向鍵切換再按 E 確認。金色通往其他房間，藍色可躲藏 |
| 對話 | 點畫面、E、Enter 或空白鍵，先顯示完整句子，再翻頁 |
| 第一章 | 腳步逼近時選取藏身處按 E，走遠後再按 E |
| 第二章 | Q 深呼吸，B 查看線索。抽屜可用數字鍵或滑鼠 |
| 第三章 | WASD 或方向鍵移動，Shift 跑，F 閃光，在「藏」或「椅」按 E。可穿過「隙」 |
| 通用 | Esc 暫停或返回，B 開關線索，F11 全螢幕，M 靜音 |

進度儲存在目前裝置的 localStorage。開發版、不同瀏覽器和 EXE 使用各自的存檔。遊戲在進房、完成調查與決策後自動存檔，未完對話會從該事件起點重讀。追逐讀檔從迷宮入口重試，保留同行決定。結局後可從「重返章節」改變先前選擇，開始新遊戲會更新當前進度，保留已解鎖的結局。

## 開發與打包

已使用 Windows x64、Node.js 24、npm 11 驗證。專案固定依賴版本於 `package-lock.json`。在專案目錄執行以下指令。

```powershell
npm ci
npm run dev -- --host 127.0.0.1 --port 5183
```

瀏覽器開啟 <http://127.0.0.1:5183/>。在第二個終端機執行測試或建置。

```powershell
npm test
npm run test:play
npm run build
npm run build:offline
node tests/offline.mjs
npm run dist:win
```

`test:play` 需要本機 Chrome 和上述伺服器，使用獨立測試瀏覽器，會輸出截圖與紀錄至 `output/`。可指定單一路線，例如 `npm run test:play -- shadow`。`build:offline` 輸出 `release/BrokenHome.html`，`tests/offline.mjs` 會在斷網模式驗證離線檔和載入的素材。`build` 輸出 `dist/`，請用 `npm run preview` 供應網頁。`dist:win` 會重建前端並在 `release/` 產生 x64 免安裝 EXE。第一次安裝與打包需連線取得工具。

## 檔案位置

- `docs/SOURCE_SCRIPT.md` 保留提供的劇本原文。
- `src/recovered.json` 保存從舊版 Windows 程式取回的第一、二章對話。
- `src/story.js` 管理場景、調查點、線索與結局條件。`src/finale.js` 負責候車亭、選擇和後日談。
- `src/main.js` 串接 Phaser 場景、輸入、對話、解謎、存檔與介面。
- `src/maze.js` 實作追逐規則和尋路，`src/paint.js` 負責 Canvas 畫面，`src/sound.js` 管理音效。
- `public/` 放入遊戲實際載入的圖像和音訊。原倉庫的壓縮包和企劃保留在 Git 歷史及專案根目錄，未打入 EXE。
- [專案報告](BrokenHome_Project_Report.md) 和 [通關與結局條件，含劇透](docs/ROUTES.md)。

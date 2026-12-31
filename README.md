# 破碎之家｜Broken Home

一款以家庭暴力與創傷復原為主題的繁體中文 2D 心理恐怖遊戲。小安深夜返家，母親傳來的最後一則訊息只有「走」。書架旁那張折過的合照，還留著她們在隧道裡用過的暗號。

![八年後的小安，手裡握著諮商中心的信](docs/images/xiao-an.jpg)

## 遊玩

收到離線檔後，建議用 Chrome 開啟 `BrokenHome-1.2.html`。若從 GitHub 下載原始碼，請依下方「開發與打包」執行 `npm ci` 及 `npm run build:offline`，再開啟 `release/BrokenHome.html`。遊戲與所有素材都在檔案內，不用網路、伺服器或另外安裝套件。Windows x64 另有單檔免安裝版 `BrokenHome-1.2.0-x64.exe`。這份 EXE 未簽署。本機已確認能啟動主選單和設定。四條完整路線以 Chrome 驗證。建議從低音量開始，可在遊戲設定中減少晃動與閃光。內容含家庭暴力、威脅、追逐與創傷記憶。

| 場景 | 操作 |
| --- | --- |
| 選單和調查 | WASD 或方向鍵移動，走近按 E。點光點或按 Tab 選取後按 E 會自動走近。金色通往其他房間，藍色可躲藏 |
| 對話 | 點畫面、E、Enter 或空白鍵，先顯示完整句子，再翻頁 |
| 第一章 | 腳步逼近時走到藍色藏身處按 E，走遠後再按 E。避開玻璃，以免發出聲響 |
| 第二章 | Q 深呼吸，B 查看線索或重播記憶。抽屜可用數字鍵或滑鼠 |
| 第三章 | WASD 或方向鍵移動，Shift 跑，F 閃光，在「藏」或「椅」按 E。可穿過「隙」。陰影裡慢行比較安全。拿鑰匙後能走後門或氣窗 |
| 通用 | Esc 暫停或返回，B 開關線索，F11 全螢幕，M 靜音 |

1.2 版將主角定名為小安。故事從她十六歲的雨夜展開，穿插九歲的出遊、十歲的生日，最後回到二十四歲的她。家中有實際移動與父親巡邏，記憶會影響恐懼、焦慮、抑鬱。第三章選擇扶媽媽一起走，她會緊跟在小安身後。第四章可以同時尋求法律扶助和報案，諮商場景有朋友與母親兩種陪伴選擇。

### 如何查看隱藏結局條件

主選單可從「結局回望」開啟「隱藏結局提示」。遊玩中按 B，選「隱藏結局進度」，即可檢查當前存檔的五項條件。細節與其他結局在 [通關說明](docs/ROUTES.md)。

進度儲存在目前裝置的 localStorage。開發版、不同瀏覽器和 EXE 使用各自的存檔。遊戲在進房、完成調查與決策後自動存檔，未完對話會從該事件起點重讀。追逐讀檔從迷宮入口重試，保留同行決定。結局後可從「重返章節」改變先前選擇，開始新遊戲會更新當前進度，保留已解鎖的結局。

## 開發與打包

已使用 Windows x64、Node.js 24、npm 11 驗證。專案固定依賴版本於 `package-lock.json`。在專案目錄執行以下指令。

```powershell
npm ci
npm run dev -- --host 127.0.0.1 --port 5185
```

瀏覽器開啟 <http://127.0.0.1:5185/>。在第二個終端機執行測試或建置。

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
- `src/story.js` 管理場景、調查點、線索與結局條件。`src/finale.js` 負責候車亭、選擇和後日談。`src/counseling.js` 負責成年後的諮商、陪伴與回信。
- `src/main.js` 串接 Phaser 場景、輸入、對話、解謎、存檔與介面。
- `src/house.js` 負責一般場景步行、家具避讓與屋內搜索。
- `src/maze.js` 實作追逐規則和尋路，`src/paint.js` 負責 Canvas 畫面，`src/sound.js` 管理音效。
- `art-source/xiaoan-adult.svg` 和 `art-source/xiaoan-relief.svg` 為成年小安的可編輯立繪。遊戲載入 `public/art/adult.png` 和 `public/art/relief.png`。原本提供的小安、媽媽、爸爸圖像保留於 `public/art/`。
- `public/` 放入遊戲實際載入的圖像和音訊。原倉庫的壓縮包和企劃保留在 Git 歷史及專案根目錄，未打入 EXE。
- [專案報告](BrokenHome_Project_Report.md) 和 [通關與結局條件，含劇透](docs/ROUTES.md)。

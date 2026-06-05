# Broken Home

《破碎之家 Broken Home》是一款以家庭暴力、心理創傷與逃離困境為主題的 2D 互動劇情遊戲。

## 專案結構

```txt
src/
  data/       劇情、物品、音效與部署路徑資料
  scenes/     Phaser 場景：選單、章節、placeholder、結局
  systems/    背景、對話、背包、角色、音效、旗標系統
public/
  assets/     遊戲圖片、角色與音效素材
```

## 開發

```bash
npm install
npm run dev
```

本機預覽：

```txt
http://localhost:5173/
```

## 建置

```bash
npm run build
```

## Windows EXE

```bash
npm run dist:win
```

輸出位置：

```txt
release/BrokenHome-0.0.0-x64.exe
```

## 部署

此專案已包含 GitHub Pages workflow：

```txt
.github/workflows/deploy.yml
```

推送到 `main` 後，GitHub Actions 會執行 `npm ci`、`npm run build`，並將 `dist/` 部署到 GitHub Pages。

如果 GitHub Pages 設定選擇 branch source，也可以使用已推送的 `gh-pages` 靜態分支作為備援。

預期 Pages 網址：

```txt
https://hong-design.github.io/geme/
```

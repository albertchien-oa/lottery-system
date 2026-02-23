# 🍊🍎 橘子蘋果兒童程式學苑 · 企業級活動抽獎系統 (Lucky Draw System)

專為教育機構、企業尾牙與實體活動打造的現代化、高質感且具備極高穩定性的網頁端抽獎工具。

🌐 **線上體驗：** [https://albertchien-oa.github.io/lottery-system/](https://albertchien-oa.github.io/lottery-system/)

---

## 📖 專案簡介 (Overview)

這是一個基於純前端技術（Vanilla JavaScript）開發的「本地端高安全抽獎系統」。系統無須連結外部資料庫，所有抽獎名單與進度皆透過瀏覽器本機儲存（LocalStorage）技術進行加密保存，確保了企業活動名單的最高隱私性，同時具備「防呆機制」，即使活動現場發生斷網或誤觸重新整理，抽獎資料也絕不遺失。

---

## ✨ 核心功能 (Key Features)

- 📂 **智慧名單匯入 (Smart Import)**
  - 支援 `.csv` 與 `.txt` 格式的快速匯入。
  - 系統會自動過濾空白行與「重複姓名」，確保抽獎公平性。

- 🎰 **靈活的抽獎控制台 (Flexible Draw Engine)**
  - 支援自訂「獎項名稱」與「抽出人數」（可一次抽出多位）。
  - 即時動態數據顯示：掌握「剩餘可抽人數」與「累計得獎人數」。

- 🎉 **電視級聲光視覺特效 (Event Atmosphere)**
  - 抽獎時具備名單快速滾動（Rolling）的跑馬燈緊張特效。
  - 開獎瞬間自動施放全螢幕、符合品牌配色的「紙吹雪（Confetti）」特效。

- 🛡 **現場突發狀況防呆機制 (Failsafe & Void)**
  - 中獎名單自動從總池中移除，保證不重複中獎。
  - 具備「不在場作廢與遞補重抽」機制，主持人可隨時作廢特定中獎者並將名額加回系統。

- 📊 **一鍵報表產出 (One-Click Export)**
  - 活動結束後，HR 或福委會可一鍵點擊「匯出中獎名單」，系統將自動生成 `.csv` 報表下載至電腦，大幅節省行政作業時間。

---

## 🛠 使用技術 (Built With)

- **核心語言：** Semantic HTML5, CSS3, ES6 JavaScript
- **架構設計：** 模組化開發（切分 `app.js`, `ui.js`, `lottery.js`, `storage.js`）
- **視覺設計：** CSS Grid / Flexbox 佈局、現代化毛玻璃特效（Glassmorphism）
- **字體排版：** Google Fonts (Noto Sans TC 思源黑體、Nunito)
- **外部套件 (CDN)：**
  - `PapaParse (v5.4.1)` - 業界標準的 CSV 疾速解析工具。
  - `Canvas-Confetti (v1.9.3)` - 高效能的 2D 粒子紙吹雪特效引擎。

---

## 🎨 品牌視覺設計 (Design System)

本系統嚴格遵循「橘子蘋果」的企業識別系統（CIS），採用明亮、活潑且充滿現代科技感的介面設計：

| 色彩 | HEX | 用途 |
|------|-----|------|
| 活力亮橘色 | `#ffa300` | 主視覺與核心抽獎按鈕 |
| 珊瑚粉紅色 | `#ff5859` | 強調色與作廢提示 |
| 科技青綠色 | `#00c4b3` | 成功提示與裝飾性點綴 |

背景與質感：乾淨純白背景搭配高通透度的毛玻璃容器，營造雲端科技工具的專業感。

---

## 📁 檔案目錄結構 (Folder Structure)

```
lottery-system/
├── index.html        # 系統主體架構
├── css/
│   └── style.css     # 品牌視覺與動畫樣式
└── js/
    ├── app.js        # 主程式入口與事件綁定
    ├── ui.js         # 畫面渲染與動畫控制
    ├── lottery.js    # 核心抽獎邏輯演算法
    └── storage.js    # 瀏覽器 LocalStorage 存取與防呆機制
```

---

## 🚀 快速開始 (Getting Started)

1. 無須繁瑣的伺服器架設，將此資料夾下載至任何電腦。
2. 使用 Google Chrome 或 Microsoft Edge 瀏覽器，雙擊打開 `index.html`。
3. 準備一份包含參加者姓名的 `.txt` 或 `.csv` 檔案，拖曳至左側匯入區塊即可立即開始您的抽獎活動！

---

*Generated and developed by Orange Apple Coding Academy & AI Assistant.*

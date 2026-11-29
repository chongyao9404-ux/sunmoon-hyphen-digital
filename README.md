# 日月數位行銷 SunMoon Digital 官方網站

繁體中文官方網站，主打 **GEO 與 AI 搜尋曝光**。核心定位：

> 我們不只是幫您製作廣告，而是站在經營者的角度，透過市場調查、品牌設計與 AI 搜尋曝光，協助找出經營與行銷問題，讓更多潛在客戶認識、找到您，並增加消費機會。

技術：Next.js 16（App Router，全站靜態產生）、TypeScript、zod；無資料庫會員系統。

## 網站架構

```
/                    品牌首頁（定位、GEO 主打、八大服務、流程、對象、免費品牌健檢表單、FAQ）
├─ 八大核心服務
│  ├─ /geo-ai-search    GEO 與 AI 搜尋曝光（主打）
│  ├─ /consulting       網路行銷顧問
│  ├─ /market-research  市場調查與競品分析
│  ├─ /brand-design     品牌形象設計
│  ├─ /ad-design        廣告設計（海報、DM、活動宣傳）
│  ├─ /short-video      短影音行銷
│  ├─ /social-ads       社群廣告投放
│  └─ /performance      成效分析
├─ /cases            客戶案例（佔位，noindex，需客戶同意後公開）
├─ /faq              常見問題
├─ /contact          聯絡我們 + LINE 諮詢 + 表單
├─ /brand-check      免費品牌健檢
└─ /privacy          隱私權政策（個資法告知事項初稿）

/api/brand-check     表單收件 API
/robots.txt /sitemap.xml /llms.txt /manifest.webmanifest
```

## 重要檔案

| 位置 | 內容 |
| --- | --- |
| `src/lib/site.ts` | 品牌名稱、電話、LINE 連結、網址、功能開關（`FEATURES`） |
| `src/lib/content.ts` | 全站文案：服務內容、FAQ、流程、適用對象、資料基礎說明 |
| `src/lib/brand-check/` | 表單驗證、加密、儲存、限流 |
| `src/components/LocalSearchSlot.tsx` | **預留**：Google 地圖／在地搜尋說明（目前關閉） |
| `public/brand/` | 由原始 Logo 去背的標誌、字標、完整 Logo，以及社群分享圖 |
| `brand-source/` | Logo 原始檔與去背腳本（不會公開於網站） |

## Logo 使用

所有 Logo 圖檔都取自官方 Logo 原始檔（`brand-source/logo-original.png`），只做去背與裁切，未重新繪製：

- `logo-emblem.png`：金色太陽 + 銀色月亮（導覽列、頁尾、網站圖示）
- `logo-wordmark.png`：「日月數位行銷 SUNMOON DIGITAL」字標
- `logo-full.png`：完整直式 Logo（含標語，首頁主視覺）
- `src/app/favicon.ico`、`icon.png`、`apple-icon.png`：瀏覽器與手機圖示

去背版本是為深藍背景設計，請勿放在白色背景上使用（月亮為白銀色）。若日後取得設計師提供的向量原始檔（AI/SVG），建議替換成向量版本。

## 免費品牌健檢表單：資料如何保存

1. 伺服器端驗證欄位（長度限制、清除控制字元），並檢查來源網域。
2. 防機器人陷阱欄位 + 限流（同一來源每小時 5 次、每日 12 次；全站每日 500 次）。
3. 以 **AES-256-GCM 加密**後才儲存；儲存服務只看得到密文，也不儲存原始 IP。
4. 正式環境存放於 **Upstash Redis**；本機開發則寫入 `.data/`（不會提交到 Git）。
5. 正式環境若未設定金鑰或儲存服務，表單頁面會**直接顯示「線上申請功能尚未開通」**並停用送出按鈕，請訪客改用電話／LINE；API 也會拒絕收件，不會默默遺失資料。
6. 最多保留 5,000 筆，超過時自動刪除最舊資料；可依當事人請求用 `npm run submissions:delete` 刪除單筆（見 docs/DEPLOYMENT.md）。
7. 表單狀態在**建置時**判斷：在 Vercel 新增或修改環境變數後，需要重新部署（Redeploy）才會生效。

**查看表單資料**（在自己的電腦執行，會輸出可用 Excel 開啟的 CSV）：

```bash
BRAND_CHECK_ENCRYPTION_KEY=... UPSTASH_REDIS_REST_URL=... UPSTASH_REDIS_REST_TOKEN=... \
  npm run submissions:export > 品牌健檢.csv
```

## 開發與部署

```bash
npm install
cp .env.example .env.local
npm run dev          # http://localhost:3000
npm test             # 表單安全測試
npm run lint && npm run typecheck && npm run build
```

部署、環境變數與上線前驗收請見：

- [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md)：GitHub 獨立儲存庫移轉、Vercel 專案設定、環境變數、Upstash、管理者資料作業
- [`docs/LAUNCH-CHECKLIST.md`](docs/LAUNCH-CHECKLIST.md)：上線前驗收清單

重要開關：`SITE_INDEXING=on` 才允許搜尋引擎收錄（驗收通過前不要設定）；LINE 連結可用 `NEXT_PUBLIC_LINE_URL` 替換，確認為官方帳號後才設定 `NEXT_PUBLIC_LINE_OFFICIAL=1`。

## 移轉為獨立儲存庫

目前程式放在 `chongyao9404-ux/smartbite` 的 `sunmoon-digital/` 資料夾。要移到獨立儲存庫 `sunmoon-digital`（保留歷史、不影響原儲存庫）：

1. 在 GitHub 建立**空白**儲存庫 `sunmoon-digital`（不要勾選 README／.gitignore／License）。
2. 在 smartbite 儲存庫根目錄執行：

```bash
bash sunmoon-digital/scripts/export-standalone.sh https://github.com/chongyao9404-ux/sunmoon-digital.git
```

腳本只會在暫存資料夾操作，不會修改 smartbite 的任何分支。移轉後在 Vercel 匯入新儲存庫時，**Root Directory 留空（使用根目錄）**。

## 文案原則

- 不出現保證排名、保證曝光或保證營收等文字。
- 在首頁、服務頁、FAQ 與健檢區說明「以公開資料與客戶提供資訊為基礎提供建議」（`DATA_BASIS_NOTE`）。
- 不公開價格、不放 Google 地圖與未確認的營業地址。
- 尚未開通的功能（線上表單）在畫面上明確標示「尚未開通」；LINE 未確認為官方帳號前只標示「LINE 諮詢」。
- Google 地圖相關內容先不主動強調，版位已預留（`FEATURES.localSearch`）。

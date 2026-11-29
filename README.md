# 日月數位行銷 SunMoon Digital 官網（GEO 優化版）

純靜態網站（HTML／CSS／少量 JavaScript），不需要建置，可直接放到任何主機：Vercel、Netlify、GitHub Pages 或一般虛擬主機。

## 檔案

| 檔案 | 用途 |
| --- | --- |
| `index.html` | 單頁官網：首頁、品牌定義、服務、什麼是 GEO、適用對象、合作流程、常見問題、聯絡 |
| `styles.css` / `main.js` | 樣式（手機優先）與選單、捲動淡入效果 |
| `assets/` | 品牌圖、社群分享圖（`og-image.jpg`，1200×630）、網站圖示 |
| `robots.txt` | 允許 Google 與 GPTBot、ClaudeBot、PerplexityBot 等 AI 爬蟲讀取 |
| `sitemap.xml` | 網站地圖 |
| `llms.txt` | 給 AI 讀的品牌摘要（GEO 新標準） |

## 網站有哪些 GEO 設計

1. **答案優先**：首頁一開始就用一段話回答「日月數位行銷是什麼？」，方便 AI 直接引用。
2. **結構化資料（JSON-LD）**：`Organization`＋`ProfessionalService`、`WebSite`、四項 `Service`、`FAQPage`，內容和畫面文字一致。
3. **問答式內容**：6 題常見問題，同時寫在畫面與 `FAQPage` 標記裡。
4. **名稱與電話一致**：品牌名稱與兩支電話在頁首、內文、頁尾、JSON-LD、llms.txt 完全相同。
5. **歡迎 AI 爬蟲**：`robots.txt` 明確允許各家 AI 搜尋爬蟲，並提供 `llms.txt`。
6. **標示更新日期**：頁尾與 llms.txt 都有「最後更新」日期。

## 上線前必做（目前是佔位內容）

- [ ] **網域**：把所有檔案中的 `https://www.example.com` 換成正式網址
      （`grep -rl "www.example.com" . | xargs sed -i 's#https://www.example.com#https://你的網域#g'`）。
- [ ] **LINE**：把 `@your-line-id` 換成官方帳號 ID，並將 QR Code 圖檔放到 `assets/`，取代 `index.html` 中的 `.qr-slot` 區塊。
- [ ] **地址／營業時間**（如有實體據點）：補到頁尾與 JSON-LD（`address`、`openingHours`），並與 Google 商家檔案一致。
- [ ] **社群連結**：在 JSON-LD 加上 `sameAs`（FB 粉專、IG、Google 商家檔案網址），可大幅提升 AI 辨識品牌。
- [ ] 更新內容時，記得同步修改 `index.html` 可見文字、JSON-LD、`llms.txt` 與「最後更新」日期。
- [ ] 上線後用 [Rich Results Test](https://search.google.com/test/rich-results) 檢查結構化資料，並在 Google Search Console 提交 `sitemap.xml`。

## 本機預覽

```bash
cd sunmoon-digital
python3 -m http.server 8000   # 開啟 http://localhost:8000
```

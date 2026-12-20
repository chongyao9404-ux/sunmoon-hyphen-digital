# 部署設定說明（GitHub 獨立儲存庫 + Vercel）

> 本文件列出所有需要的設定值。標示「👤 本人操作」的步驟需要帳號擁有者登入操作。

## 一、建立獨立 GitHub 儲存庫

1. 👤 在 GitHub（帳號 `chongyao9404-ux`）建立新儲存庫：
   - Repository name：`sunmoon-digital`
   - 建議設為 **Private**
   - **不要**勾選 Add a README、.gitignore、license（必須是空白儲存庫）
2. 👤 讓 Claude 可以存取：在 claude.ai 的 GitHub 連線設定，允許存取 `chongyao9404-ux/sunmoon-digital`。
3. 移轉（Claude 或本人皆可執行；在 smartbite 儲存庫根目錄）：

   ```bash
   bash sunmoon-digital/scripts/export-standalone.sh https://github.com/chongyao9404-ux/sunmoon-digital.git
   ```

   - 只複製 `sunmoon-digital/` 資料夾與其提交歷史，推送到新儲存庫的 `main` 分支。
   - 不會修改 smartbite 儲存庫的任何分支。
   - 已在本機以測試儲存庫驗證：移轉後可獨立安裝、測試與建置。

## 二、Vercel 專案設定

### 前置條件
👤 用 **chongyao9404@gmail.com** 登入 Vercel（帳號 `chongyao9404-6015`），在 **Settings → Authentication** 連結 GitHub。
目前此帳號尚未連結，API 回覆：「You need to add a Login Connection to your GitHub account first」。

### 建立專案（獨立，不影響既有 smartbite 專案）

| 設定 | 值 |
| --- | --- |
| Project Name | `sunmoon-digital` |
| Git Repository | `chongyao9404-ux/sunmoon-digital`（移轉後） |
| Framework Preset | Next.js |
| Root Directory | **留空**（移轉後程式在儲存庫根目錄）。若暫時沿用 smartbite 儲存庫，則為 `sunmoon-digital` |
| Production Branch | `main`（沿用 smartbite 儲存庫時為 `claude/geo-website-design-lvsjfl`） |
| Install Command | 預設（`npm install`，會依 package-lock.json 安裝） |
| Build Command | 預設（`next build`） |
| Output Directory | 預設 |
| Node.js Version | 22.x 或 24.x（package.json 要求 ≥ 20.9） |
| Function Region（選填） | Tokyo（hnd1），離台灣較近；Upstash 建議選同區 |

### 環境變數（Settings → Environment Variables）

| 變數 | Production | Preview | 說明 |
| --- | --- | --- | --- |
| `SITE_URL` | 正式網址（例如 `https://sunmoon-digital.vercel.app` 或自有網域） | 同 Production | canonical、sitemap、結構化資料 |
| `SITE_INDEXING` | **驗收通過前不設定**；正式上線時設 `on` | 不設定 | 預覽部署一律不收錄 |
| `NEXT_PUBLIC_LINE_URL` | 選填（預設暫用連結） | 同 | 只接受 line.me / lin.ee |
| `NEXT_PUBLIC_LINE_OFFICIAL` | 確認為官方帳號後設 `1` | 同 | 未設定時顯示「LINE 諮詢」 |
| `AI_TRAINING` | 選填：預設不允許訓練爬蟲；設 `on` 才開放 | — | 不影響 AI 搜尋曝光（搜尋爬蟲一律允許） |
| `BRAND_CHECK_ENCRYPTION_KEY` | 🔒 Sensitive，`npm run keygen` 產生 | 建議另一組 | 遺失後無法解密 |
| `UPSTASH_REDIS_REST_URL` | 🔒 | 建議另一個資料庫 | 必須 https |
| `UPSTASH_REDIS_REST_TOKEN` | 🔒 Sensitive | 同上 | 網站使用可寫入 Token |

- 金鑰與 Token 請選擇 **Sensitive** 類型，不要提交到 GitHub，也不要貼到聊天室。
- 修改環境變數後必須 **Redeploy** 才會生效（表單開通狀態在建置時判斷）。

### Upstash（免費品牌健檢資料儲存）
1. 👤 在 upstash.com 建立 Redis 資料庫（建議區域：Tokyo / ap-northeast-1，啟用 TLS）。
2. 網站使用 **REST URL** 與 **一般 Token**（可寫入）。
3. 管理者匯出資料時，使用 **Read-Only Token** 即可；刪除資料才需要一般 Token。

### 部署保護與防火牆
- 預覽部署可維持 Vercel Authentication（只有登入者可看），方便驗收。
- 正式上線前，確認 **Deployment Protection** 不會擋住正式網址的一般訪客。
- 若啟用 Vercel Firewall 的 Bot 防護，請確認不會阻擋 OAI-SearchBot、Claude-SearchBot、PerplexityBot、Googlebot、Bingbot、Applebot 等搜尋爬蟲（robots.txt 允許但防火牆阻擋，一樣無法被收錄）。

## 三、管理者資料作業（在自己的電腦執行）

```bash
# 匯出（可用 Read-Only Token）
BRAND_CHECK_ENCRYPTION_KEY=... UPSTASH_REDIS_REST_URL=... UPSTASH_REDIS_REST_TOKEN=<唯讀> \
  npm run submissions:export > 品牌健檢.csv

# 依當事人請求刪除單筆（需可寫入 Token；資料編號在 CSV 第一欄）
UPSTASH_REDIS_REST_URL=... UPSTASH_REDIS_REST_TOKEN=<可寫入> npm run submissions:delete -- <資料編號>
```

匯出的 CSV 含個人資料，請存放在安全位置，使用完畢後刪除。

### 新申請 Email 提醒

先確認 Upstash 與表單加密金鑰都已設定，在受保護的預覽送一筆假資料驗收。提醒另需 Resend 發信憑證、已驗證寄件地址與站主指定的單一收件 Gmail；填入 Vercel 的環境變數，不把真實值寫進程式。不必提供 Gmail 帳號密碼。核對寄件人與信件內容，再以測試資料實際寄給站主；確認收件紀錄可讀、Gmail 已收到後才公開表單。

- 開關：`BRAND_CHECK_NOTIFY_EMAIL=on`；其餘欄位見 `.env.example`。
- 只寄固定提醒正文。寄送服務不會收到客戶姓名、聯絡方式、留言或 IP。
- 先保存申請，再嘗試通知；如果通知失敗，申請維持成功，不要求訪客重送。站主仍可匯出收件紀錄。第一版沒有自動補寄；發信服務接受不等於 Gmail 已收件。

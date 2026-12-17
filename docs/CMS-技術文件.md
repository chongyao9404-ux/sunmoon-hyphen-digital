# 日月數位行銷 CMS 技術文件

## 1. 架構與選型理由
| 層 | 採用 | 理由 |
|---|---|---|
| 前後台 | 既有 Next.js 16 App Router + TypeScript（同一個專案） | 沿用官網與品牌元件；後台在 `/admin`，不需另一套服務 |
| 資料庫 | Supabase PostgreSQL（**本專案專用的新專案**），資料放在獨立 `cms` schema | 免費方案足夠；`cms` schema 不對 Supabase Data API 公開，所有存取都經過伺服器端 |
| 驗證 | 自建管理員帳號（scrypt 雜湊 + 資料庫 session + httpOnly Cookie） | 不依賴 Supabase Auth 的公開 API，權限檢查全在伺服器端，帳號表與 RLS 一起鎖在 `cms` schema |
| 檔案 | Supabase Storage（`cms-media` 公開、`cms-backups` 私有），透過 service role 從伺服器上傳 | 免費 1GB；瀏覽器不持有任何金鑰 |
| 部署 | Vercel（既有專案） | 發布時以 `revalidatePath` 重新產生頁面（ISR 60 秒），不需重新部署 |
| 排程 | Vercel Cron（每日 19:00 UTC＝台灣 03:00 自動備份） | 免費方案即可 |
| 寄信 | Resend（選用，忘記密碼信） | 免費每月 3,000 封；未設定時由最高管理員重設密碼 |

沒有資料庫（`DATABASE_URL` 未設定）或資料庫是空的時，官網使用程式內建內容照常運作；後台會顯示尚未設定。

## 2. 資料庫結構（`db/migrations/0001_cms_core.sql`）
| 資料表 | 用途 |
|---|---|
| `cms.admins` | 管理員（email 唯一、角色 owner/admin/editor/viewer、停用、失敗次數與鎖定時間） |
| `cms.sessions` | 登入 session（只存 token 的 SHA-256；12 小時滑動到期） |
| `cms.login_attempts` | 登入嘗試（IP 雜湊）供頻率限制 |
| `cms.password_resets` | 重設密碼 token（雜湊、60 分鐘、單次使用） |
| `cms.singletons` | 單頁內容（首頁、關於、聯絡、社群、選單、網站設定、維運、SEO、GEO…）；`data`=草稿、`published_data`=已發布、`published_at`、`version` |
| `cms.entries` | 多筆內容（service、post、case、faq、banner、announcement）；草稿／發布／排程（未來的 `published_at`）、排序、`version` 樂觀鎖、`deleted_at` 回收筒 |
| `cms.revisions` | 每次儲存／發布／還原的完整快照 |
| `cms.media` | 媒體庫（路徑、網址、類型、尺寸、ALT） |
| `cms.audit_logs` | 操作紀錄（觸發器禁止 UPDATE／DELETE） |
| `cms.backups` | 備份清單（檔案在 Storage；未設定 Storage 時存在 `payload`） |
| `cms.schema_migrations` | 已套用的 migration |

所有表啟用 RLS 且不建立任何 policy，並 `revoke all` from `anon`、`authenticated`、`public`；只有伺服器端的資料庫連線可存取。

Migration：`npm run build` 會先執行 `scripts/cms-migrate.mjs`（有 `DATABASE_URL` 才執行，advisory lock 防止並行，已套用的略過）。

## 3. 環境變數（Vercel → Settings → Environment Variables，全部設為 Sensitive）
| 變數 | 必要 | 說明 |
|---|---|---|
| `DATABASE_URL` | ✔ | Supabase Transaction pooler（port 6543） |
| `SUPABASE_URL`、`SUPABASE_SERVICE_ROLE_KEY` | ✔ | Storage 上傳與備份 |
| `CMS_SETUP_TOKEN` | 首次 | ≥16 字元；建立第一位最高管理員後可刪除 |
| `CRON_SECRET` | 建議 | ≥16 字元；每日自動備份 |
| `CMS_IP_PEPPER` | 建議 | IP 雜湊用隨機字串 |
| `RESEND_API_KEY`、`CMS_MAIL_FROM`、`CMS_PUBLIC_URL` | 選用 | 忘記密碼信 |
| `SITE_INDEXING`、`AI_TRAINING` | 上線決定 | 與後台開關「雙重確認」才會開放收錄／AI 訓練 |

## 4. 資安檢查
| 項目 | 做法 | 驗證 |
|---|---|---|
| 資料庫權限隔離／RLS | 獨立 `cms` schema、全表 RLS、撤銷 anon/authenticated 權限；不使用其他專案的資料庫 | 整合測試「RLS：所有 cms 資料表都啟用」 |
| 伺服器端權限驗證 | 每個 Server Action／API 路由都呼叫 `requireAdmin(能力)`；前端隱藏按鈕只是輔助 | 端對端：檢視者進不了管理員／備份頁、上傳回 403 |
| 管理員身分驗證 | scrypt（N=65536）雜湊、session token 只存雜湊、`__Host-` httpOnly Secure SameSite=Lax Cookie、重設密碼後全部登出 | 單元測試 |
| 登入頻率限制 | 帳號 5 次失敗鎖 15 分鐘、同 IP 15 分鐘 10 次、帳號不存在也做同樣耗時運算 | 端對端「連續輸錯後鎖定」「鎖定期間正確密碼也無法登入」 |
| 檔案上傳 | 4MB 上限、以檔案內容判斷格式（拒絕 SVG/HTML/執行檔）、圖片以 sharp 重新編碼 WebP 並移除 EXIF、隨機檔名 | 端對端「偽裝成圖片的 HTML 被拒絕」、單元測試 |
| XSS | React 自動跳脫；富文本以 sanitize-html 白名單清理；連結只允許 http(s)/mailto/tel/站內；影片只允許 YouTube/Vimeo/本站；CSP | 端對端 FAQ 注入、單元測試 |
| CSRF | Server Actions 內建 Origin 檢查；API 路由 `sameOrigin` 檢查；SameSite Cookie；預覽結束只接受 POST | 端對端「跨站請求被拒」 |
| SQL Injection | 全部使用 `postgres` 參數化查詢，無字串拼接 SQL | 程式審查 |
| 金鑰保護 | 金鑰只在伺服器環境變數；`.env*` 已 gitignore；service role 不出現在瀏覽器 | 提交前掃描 |
| 備份與復原 | 每日自動＋手動備份、下載、還原前自動備份、單一交易還原 | 整合測試「備份與還原」、端對端 |
| 操作紀錄 | 所有寫入動作記錄，觸發器禁止修改刪除，IP 只存雜湊 | 整合測試 |
| 收錄保護 | 環境變數＋後台雙重開關；預覽部署一律 noindex；`/admin`、`/api` 永遠 noindex | 端對端 robots/meta |

## 5. 測試
- `npm run typecheck`、`npm run lint`、`npm run build`：通過。
- `npm test`：56 項（原有 34 項＋CMS 單元 13 項＋資料庫整合 9 項；整合測試需 `TEST_DATABASE_URL` 指向空的測試資料庫）。
- 端對端（真實 Chrome，桌機 1366px 與手機 390px）：35/35 通過，涵蓋首次設定、登入、發布即時生效、草稿隔離、預覽、文章建立發布、媒體上傳、惡意檔案、備份與 cron、帳號權限、CSRF、登入鎖定、XSS、手機版面、無 JS 錯誤。

## 6. 每月維運成本（2026 年 12 月官方價格頁：supabase.com/pricing、vercel.com/docs/plans/hobby）
| 項目 | 方案 | 月費 |
|---|---|---|
| Vercel | 沿用目前方案（Hobby 免費）；若升級 Pro，每位開發者 US$20／月 | US$0（或 US$20） |
| Supabase | Free（500MB 資料庫、1GB 檔案、無自動備份；閒置 1 週會暫停） | US$0 |
| Supabase（建議正式營運） | Pro（8GB、100GB 檔案、每日備份 7 天、不暫停） | US$25 |
| Resend | Free | US$0 |
| 合計 | 最低 | **US$0**；建議正式營運 **US$25–45** |

注意：Supabase 免費專案一週沒有任何請求會被暫停；本系統每日自動備份會連線資料庫，可避免暫停，但仍建議正式營運使用 Pro。

## 7. 備份及還原
1. 後台「備份與還原」：手動備份、下載 JSON、選擇任一備份還原（輸入「還原」確認）、上傳備份檔還原。
2. 每日自動備份（Vercel Cron），保留 30 份；還原前自動建立「還原前備份」。
3. 資料庫層：Supabase Pro 每日備份（Free 方案請依賴第 1、2 點並每月下載一份）。
4. 程式碼：GitHub。圖片檔：Supabase Storage（內容還原不會刪除圖片檔）。

## 8. 正式上線流程
1. 在 Supabase 建立本專案專用的新專案，取得連線字串與 service role key。
2. Vercel 設定第 3 節的環境變數（Production 與 Preview）。
3. 在 Preview 網址完成首次設定（`/admin/setup`）、驗收內容。
4. 合併 `claude/cms` 到 `main`（需網站擁有者同意）→ Vercel 自動部署正式站。
5. 正式站登入後台確認內容；設定每日備份 `CRON_SECRET`。
6. 若要開放搜尋引擎收錄：後台 SEO 勾選＋確認 `SITE_INDEXING=on`（需網站擁有者確認）。
7. 刪除 `CMS_SETUP_TOKEN`。

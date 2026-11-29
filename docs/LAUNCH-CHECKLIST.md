# 上線前驗收清單

狀態說明：✅ 已實際驗證　⏳ 等待帳號授權／本人提供　👤 需本人驗收

最後更新：2026-11-29（以本機正式版建置與測試為準；線上網址尚未部署）

## A. 品牌與內容
| 項目 | 狀態 | 驗證方式 |
| --- | --- | --- |
| Logo 取自官方原始檔，未重新設計；導覽列、首頁、頁尾皆使用 | ✅ | `brand-source/` 原始檔＋去背腳本 |
| 品牌名稱「日月數位行銷／SunMoon Digital」、標語「讓品牌發光・讓世界看見」全站一致 | ✅ | 全站搜尋 |
| 深藍、金、白配色一致 | ✅ | 截圖檢查 |
| 八大服務皆有獨立頁面與完整內容 | ✅ | 連結爬蟲 14 頁 200 |
| 無保證排名、保證營收文字；有「以公開資料與客戶提供資訊為基礎」說明 | ✅ | 全文搜尋 |
| 不公開價格、不放 Google 地圖與未確認地址 | ✅ | 全文搜尋 |
| 客戶案例為佔位且不被收錄，無捏造案例或成果 | ✅ | noindex 檢查 |
| 無簡體字混用 | ✅ | 字元掃描 |
| 文案最終確認 | 👤 | 本人閱讀全站 |

## B. 聯絡方式
| 項目 | 狀態 |
| --- | --- |
| 電話 0909-589-030、0988-698-230（tel: 連結 +886909589030、+886988698230） | ✅ |
| LINE 使用暫用連結 https://line.me/ti/p/tjZq5Y4nw6，標示為「LINE 諮詢」（未標示官方帳號），QR Code 由連結自動產生 | ✅ |
| 實機掃描 QR Code、點擊 LINE 按鈕確認可加入 | 👤 |
| 確認 LINE 官方帳號後設定 `NEXT_PUBLIC_LINE_OFFICIAL=1` | ⏳ |

## C. 功能與表單
| 項目 | 狀態 |
| --- | --- |
| 表單欄位驗證、同源檢查、防機器人、限流（每來源每小時 5 次） | ✅ 自動化測試＋正式模式實測 |
| AES-256-GCM 加密後儲存；儲存服務中無明文、無原始 IP | ✅ 正式模式實測 |
| 匯出（需金鑰）、錯誤金鑰無法解密、錯誤 Token 被拒絕、單筆刪除 | ✅ 正式模式實測 |
| 未設定儲存時表單顯示「尚未開通」並停用送出 | ✅ |
| 建立 Upstash、設定金鑰並在預覽部署實際送出一筆 | ⏳ |

## D. SEO／GEO
| 項目 | 狀態 |
| --- | --- |
| 每頁獨立 title、description、canonical | ✅ |
| canonical、sitemap、robots、JSON-LD 使用 `SITE_URL` 網域 | ✅ 以測試網域實測 |
| robots.txt：搜尋爬蟲（OAI-SearchBot、Claude-SearchBot、PerplexityBot、Googlebot、Bingbot、Applebot）允許 | ✅ |
| 上線前與預覽部署全面 noindex（robots、meta、X-Robots-Tag） | ✅ |
| 結構化資料：Organization、WebSite、Service、FAQPage、BreadcrumbList、ContactPage | ✅ |
| llms.txt、manifest | ✅ |
| AI 訓練爬蟲（GPTBot、ClaudeBot、Google-Extended、Applebot-Extended、CCBot）預設不允許；日後可設 `AI_TRAINING=on` 開放 | ✅ |
| 上線後：Google Search Console、Bing Webmaster Tools 驗證網域並提交 sitemap | ⏳ |
| 上線後：用 Rich Results Test 檢查結構化資料 | ⏳ |

## E. 版面與效能
| 項目 | 狀態 |
| --- | --- |
| 手機 390px、平板 820px、電腦 1366px 無溢出、無破圖、無主控台錯誤 | ✅ |
| 全站靜態產生、系統字型、圖片自動轉 AVIF/WebP | ✅ |
| 實機（iPhone／Android）瀏覽 | 👤 |

## F. 安全
| 項目 | 狀態 |
| --- | --- |
| 無金鑰、密碼提交至 Git；`.env*` 已忽略 | ✅ |
| npm audit 0 漏洞 | ✅ |
| CSP、HSTS、X-Frame-Options、nosniff、Referrer-Policy、Permissions-Policy | ✅ |
| 隱私權政策由法律專業人士審閱、補上正式公司名稱 | 👤 |

## G. 部署（等待授權）
| 步驟 | 狀態 |
| --- | --- |
| 建立空白 GitHub 儲存庫 `sunmoon-digital` | ⏳ 👤 |
| 執行移轉腳本並驗證 | ⏳ |
| Vercel 帳號連結 GitHub | ⏳ 👤 |
| 建立 Vercel 專案 `sunmoon-digital`、設定環境變數 | ⏳ |
| 預覽部署狀態 Ready、提供預覽網址 | ⏳ |
| 👤 驗收預覽網址 | ⏳ |
| 設定 `SITE_URL`、`SITE_INDEXING=on`，正式上線 | ⏳ 需本人同意 |

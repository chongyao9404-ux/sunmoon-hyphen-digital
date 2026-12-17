import Link from "next/link";
import { requireAdmin } from "@/lib/cms/auth";
import { getSingleton } from "@/lib/cms/repo";

const VERCEL_ANALYTICS = "https://vercel.com/dashboard";

export default async function AnalyticsPage() {
  await requireAdmin("content.read");
  const row = await getSingleton("operations");
  const a = ((row?.published_data ?? row?.data)?.analytics ?? {}) as { vercel?: boolean; ga4?: string };
  const ga4 = typeof a.ga4 === "string" && /^G-[A-Z0-9]{4,15}$/.test(a.ga4) ? a.ga4 : "";
  return (
    <>
      <h1>網站流量分析</h1>
      <p className="adm-muted" style={{ marginBottom: 14 }}>
        後台負責「開啟／關閉」追蹤碼；實際的流量報表在各服務的官方後台查看（資料不會經過或儲存在本 CMS）。
      </p>
      <div className="adm-grid">
        <div className="adm-card">
          <h2>Vercel Web Analytics</h2>
          <p style={{ margin: "8px 0" }}>
            狀態：{a.vercel ? <span className="adm-ok">已在官網啟用</span> : <span className="adm-muted">未啟用</span>}
          </p>
          <p className="adm-muted">不使用 Cookie、不需要同意橫幅，可看瀏覽量、熱門頁面、來源與裝置。免費方案每月 50,000 次事件。</p>
          <p className="adm-muted" style={{ marginTop: 6 }}>
            第一次使用需由網站擁有者在 Vercel 專案的 Analytics 分頁按「Enable」。
          </p>
          <div className="adm-row" style={{ marginTop: 10 }}>
            <a className="adm-btn adm-btn-sm" href={VERCEL_ANALYTICS} target="_blank" rel="noreferrer">
              開啟 Vercel 報表
            </a>
          </div>
        </div>
        <div className="adm-card">
          <h2>Google Analytics 4</h2>
          <p style={{ margin: "8px 0" }}>
            狀態：{ga4 ? <span className="adm-ok">已在官網啟用（{ga4}）</span> : <span className="adm-muted">未設定</span>}
          </p>
          <p className="adm-muted">適合需要轉換追蹤、廣告串接的情況。GA4 會使用 Cookie，正式開放後請同步更新隱私權政策。</p>
          <div className="adm-row" style={{ marginTop: 10 }}>
            <a className="adm-btn adm-btn-sm" href="https://analytics.google.com/" target="_blank" rel="noreferrer">
              開啟 Google Analytics
            </a>
          </div>
        </div>
      </div>
      <p style={{ marginTop: 14 }}>
        <Link href="/admin/pages/operations">到「維護模式與功能開關」設定追蹤 →</Link>
      </p>
    </>
  );
}

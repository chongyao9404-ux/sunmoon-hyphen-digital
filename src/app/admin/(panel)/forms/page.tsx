import Link from "next/link";
import { audit } from "@/lib/cms/audit";
import { requireAdmin } from "@/lib/cms/auth";
import { readSubmissions } from "@/lib/cms/forms";
import { getSingleton } from "@/lib/cms/repo";

export default async function FormsPage() {
  const admin = await requireAdmin("forms.read");
  const ops = (await getSingleton("operations"))?.data as { forms?: { adminEnabled?: boolean } } | undefined;
  const enabled = ops?.forms?.adminEnabled === true;
  if (!enabled) {
    return (
      <>
        <h1>客戶諮詢及表單管理</h1>
        <div className="adm-alert adm-alert-info">
          <p>
            <strong>目前為停用狀態（預設）。</strong>
          </p>
          <p style={{ marginTop: 6 }}>
            「免費品牌健檢」表單的資料含個人資料，為了降低外洩風險，後台預設不顯示。官網表單本身是否收件，仍由原本的加密儲存設定決定，與此開關無關。
          </p>
          <p style={{ marginTop: 6 }}>
            如需在後台查看，請由有網站設定權限的管理員到 <Link href="/admin/pages/operations">維護模式與功能開關</Link> 開啟「在後台啟用客戶諮詢管理」並儲存。每次查看都會記錄在操作紀錄中。
          </p>
        </div>
      </>
    );
  }
  const { status, rows, failed } = await readSubmissions(100);
  await audit(admin, "forms.view", { type: "forms", summary: `查看 ${rows.length} 筆表單資料` });
  return (
    <>
      <h1>客戶諮詢及表單管理</h1>
      <p className="adm-muted" style={{ marginBottom: 14 }}>
        顯示最新 100 筆「免費品牌健檢」資料（唯讀）。完整匯出或刪除個資，請依《表單資料管理》說明在自己的電腦執行 npm run submissions:export／submissions:delete。
      </p>
      {status === "no-key" ? <div className="adm-alert adm-alert-error">尚未設定表單加密金鑰（BRAND_CHECK_ENCRYPTION_KEY），無法讀取。</div> : null}
      {status === "no-store" ? <div className="adm-alert adm-alert-info">尚未設定表單儲存服務（Upstash），目前沒有線上收件資料。</div> : null}
      {status === "error" ? <div className="adm-alert adm-alert-error">讀取表單資料時發生錯誤，請稍後再試。</div> : null}
      {failed ? <div className="adm-alert adm-alert-error">有 {failed} 筆資料無法解密（可能是金鑰已更換）。</div> : null}
      <div className="adm-card adm-scroll">
        <table className="adm-table">
          <thead>
            <tr>
              <th>送出時間</th>
              <th>姓名</th>
              <th>店家／品牌</th>
              <th>聯絡方式</th>
              <th>想了解的服務</th>
              <th>需求</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <td style={{ whiteSpace: "nowrap" }}>{new Date(r.createdAt).toLocaleString("zh-TW", { timeZone: "Asia/Taipei", hour12: false })}</td>
                <td>{r.name}</td>
                <td>{r.storeName}</td>
                <td>{r.contact}</td>
                <td>{r.interests?.join("、")}</td>
                <td style={{ whiteSpace: "pre-wrap", minWidth: 220 }}>
                  {r.needs}
                  {r.links ? `\n${r.links}` : ""}
                </td>
              </tr>
            ))}
            {!rows.length && status === "ok" ? (
              <tr>
                <td colSpan={6} className="adm-muted">
                  目前沒有資料
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </>
  );
}

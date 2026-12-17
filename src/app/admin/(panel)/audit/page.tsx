import Link from "next/link";
import { requireAdmin } from "@/lib/cms/auth";
import { ACTION_LABEL } from "@/lib/cms/audit";
import { sql } from "@/lib/cms/db";

const PAGE = 50;

export default async function AuditPage({ searchParams }: PageProps<"/admin/audit">) {
  await requireAdmin("audit.read");
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page ?? 1) || 1);
  const action = typeof sp.action === "string" && /^[a-z_.]+$/.test(sp.action) ? sp.action : null;
  const rows = await sql()<{ id: string; action: string; admin_email: string | null; target_type: string | null; summary: string | null; created_at: Date }[]>`
    select id::text, action, admin_email, target_type, summary, created_at from cms.audit_logs
    ${action ? sql()`where action = ${action}` : sql()``}
    order by id desc limit ${PAGE + 1} offset ${(page - 1) * PAGE}`;
  const more = rows.length > PAGE;
  return (
    <>
      <h1>操作紀錄</h1>
      <p className="adm-muted" style={{ marginBottom: 14 }}>
        記錄所有登入、內容修改、發布、刪除與設定變更。紀錄無法被修改或刪除。IP 只保存加密雜湊值。
      </p>
      <form className="adm-row" style={{ marginBottom: 12 }}>
        <select name="action" defaultValue={action ?? ""} className="adm-select" style={{ maxWidth: 260 }}>
          <option value="">全部操作</option>
          {Object.entries(ACTION_LABEL).map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        </select>
        <button className="adm-btn adm-btn-sm" type="submit">
          篩選
        </button>
      </form>
      <div className="adm-card adm-scroll">
        <table className="adm-table">
          <thead>
            <tr>
              <th>時間</th>
              <th>管理員</th>
              <th>操作</th>
              <th>內容</th>
            </tr>
          </thead>
          <tbody>
            {rows.slice(0, PAGE).map((r) => (
              <tr key={r.id}>
                <td style={{ whiteSpace: "nowrap" }}>{r.created_at.toLocaleString("zh-TW", { timeZone: "Asia/Taipei", hour12: false })}</td>
                <td>{r.admin_email ?? "系統"}</td>
                <td>{ACTION_LABEL[r.action] ?? r.action}</td>
                <td>{r.summary}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="adm-row" style={{ marginTop: 12 }}>
        {page > 1 ? (
          <Link className="adm-btn adm-btn-sm" href={`/admin/audit?page=${page - 1}${action ? `&action=${action}` : ""}`}>
            ← 較新
          </Link>
        ) : null}
        {more ? (
          <Link className="adm-btn adm-btn-sm" href={`/admin/audit?page=${page + 1}${action ? `&action=${action}` : ""}`}>
            較舊 →
          </Link>
        ) : null}
      </div>
    </>
  );
}

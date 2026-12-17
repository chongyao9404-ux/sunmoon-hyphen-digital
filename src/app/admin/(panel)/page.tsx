import Link from "next/link";
import { requireAdmin } from "@/lib/cms/auth";
import { ACTION_LABEL } from "@/lib/cms/audit";
import { sql } from "@/lib/cms/db";
import { COLLECTIONS } from "@/lib/cms/fields";
import { can } from "@/lib/cms/roles";
import { resolveIndexable } from "@/lib/site";
import { storageMode } from "@/lib/cms/storage";
import { isEmailConfigured } from "@/lib/cms/email";

export default async function Dashboard({ searchParams }: PageProps<"/admin">) {
  const admin = await requireAdmin("content.read");
  const welcome = (await searchParams).welcome === "1";
  const db = sql();
  const counts = await db<{ collection: string; total: number; published: number; scheduled: number; changed: number }[]>`
    select collection,
      count(*)::int as total,
      count(*) filter (where published_data is not null and published_at <= now())::int as published,
      count(*) filter (where published_data is not null and published_at > now())::int as scheduled,
      count(*) filter (where published_data is not null and data::text <> published_data::text)::int as changed
    from cms.entries where deleted_at is null group by collection`;
  const [{ media }] = await db<{ media: number }[]>`select count(*)::int as media from cms.media where deleted_at is null`;
  const scheduled = await db<{ id: string; collection: string; title: string; published_at: Date }[]>`
    select id, collection, title, published_at from cms.entries where deleted_at is null and published_at > now() order by published_at limit 5`;
  const recent = can(admin.role, "audit.read")
    ? await db<{ id: string; action: string; admin_email: string | null; summary: string | null; created_at: Date }[]>`
        select id::text, action, admin_email, summary, created_at from cms.audit_logs order by id desc limit 8`
    : [];
  const [lastBackup] = await db<{ created_at: Date }[]>`select created_at from cms.backups order by created_at desc limit 1`;
  const [ops] = await db<{ data: { maintenance?: { enabled?: boolean } } }[]>`select published_data as data from cms.singletons where key = 'operations'`;
  const c = (k: string) => counts.find((x) => x.collection === k);
  const fmt = (d: Date) => d.toLocaleString("zh-TW", { timeZone: "Asia/Taipei", hour12: false });

  return (
    <>
      <h1>儀表板</h1>
      <p className="adm-muted" style={{ marginBottom: 16 }}>
        {admin.name} 您好，這裡是日月數位行銷官網的內容管理後台。
      </p>
      {welcome ? <p className="adm-alert adm-alert-ok">首次設定完成！原網站的內容已全部匯入，可以開始編輯了。</p> : null}
      {ops?.data?.maintenance?.enabled ? (
        <p className="adm-alert adm-alert-error">
          網站目前為<strong>維護模式</strong>，訪客只會看到維護頁。<Link href="/admin/pages/operations">前往關閉</Link>
        </p>
      ) : null}

      <div className="adm-grid" style={{ marginBottom: 18 }}>
        {COLLECTIONS.map((col) => {
          const n = c(col.key);
          return (
            <Link key={col.key} href={`/admin/content/${col.key}`} className="adm-stat">
              <strong>{n?.published ?? 0}</strong>
              <span>
                {col.label}已發布
                {n ? `・共 ${n.total} 筆` : ""}
                {n?.scheduled ? `・${n.scheduled} 筆排程中` : ""}
                {n?.changed ? `・${n.changed} 筆有未發布變更` : ""}
              </span>
            </Link>
          );
        })}
        <Link href="/admin/media" className="adm-stat">
          <strong>{media}</strong>
          <span>媒體檔案</span>
        </Link>
      </div>

      <div className="adm-grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))" }}>
        <section className="adm-card">
          <h2>系統狀態</h2>
          <dl className="adm-kv">
            <dt>搜尋引擎收錄</dt>
            <dd>{resolveIndexable() ? "環境已允許（仍需後台 SEO 設定開啟）" : "禁止收錄（上線前保護中）"}</dd>
            <dt>檔案儲存</dt>
            <dd>{storageMode() === "supabase" ? "Supabase Storage" : storageMode() === "local" ? "本機（開發用）" : "尚未設定"}</dd>
            <dt>忘記密碼寄信</dt>
            <dd>{isEmailConfigured() ? "已設定" : "尚未設定（由最高管理員協助重設）"}</dd>
            <dt>最近一次備份</dt>
            <dd>{lastBackup ? fmt(lastBackup.created_at) : "尚未備份"}</dd>
          </dl>
        </section>
        <section className="adm-card">
          <h2>排程發布</h2>
          {scheduled.length ? (
            <ul className="adm-list">
              {scheduled.map((s) => (
                <li key={s.id}>
                  <Link href={`/admin/content/${s.collection}/${s.id}`}>{s.title}</Link>
                  <span className="adm-muted">・{fmt(s.published_at)}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="adm-muted">目前沒有排程中的內容。</p>
          )}
        </section>
        {recent.length ? (
          <section className="adm-card">
            <h2>最近操作</h2>
            <ul className="adm-list">
              {recent.map((r) => (
                <li key={r.id} style={{ fontSize: "0.88rem" }}>
                  {ACTION_LABEL[r.action] ?? r.action}
                  {r.summary ? `：${r.summary}` : ""}
                  <br />
                  <span className="adm-muted">
                    {fmt(r.created_at)}・{r.admin_email ?? "系統"}
                  </span>
                </li>
              ))}
            </ul>
            <p style={{ marginTop: 8 }}>
              <Link href="/admin/audit">查看全部操作紀錄 →</Link>
            </p>
          </section>
        ) : null}
      </div>
    </>
  );
}

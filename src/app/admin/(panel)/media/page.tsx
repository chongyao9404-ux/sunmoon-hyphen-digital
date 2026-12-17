import Link from "next/link";
import { MediaLibrary } from "@/components/admin/MediaLibrary";
import type { MediaItem } from "@/components/admin/upload";
import { requireAdmin } from "@/lib/cms/auth";
import { listMedia } from "@/lib/cms/media";
import { can } from "@/lib/cms/roles";
import { storageMode } from "@/lib/cms/storage";

const PAGE = 60;

export default async function MediaPage({ searchParams }: PageProps<"/admin/media">) {
  const admin = await requireAdmin("content.read");
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page ?? 1) || 1);
  const q = typeof sp.q === "string" ? sp.q.slice(0, 80) : "";
  const kind = sp.kind === "image" || sp.kind === "video" || sp.kind === "file" ? sp.kind : undefined;
  const { rows, total } = await listMedia({ q: q || undefined, kind, limit: PAGE, offset: (page - 1) * PAGE });
  const items: MediaItem[] = rows.map((r) => ({ ...r, created_at: r.created_at.toISOString() }));
  const mode = storageMode();
  const qs = (p: number) => `/admin/media?page=${p}${q ? `&q=${encodeURIComponent(q)}` : ""}${kind ? `&kind=${kind}` : ""}`;
  return (
    <>
      <h1>圖片與影片媒體庫</h1>
      <p className="adm-muted" style={{ marginBottom: 14 }}>
        共 {total} 個檔案。點選檔案可編輯替代文字（ALT）、複製網址或刪除。
      </p>
      {mode === "none" ? <div className="adm-alert adm-alert-error">尚未設定檔案儲存空間（Supabase Storage），目前無法上傳。</div> : null}
      <form className="adm-row" style={{ marginBottom: 14 }}>
        <input name="q" defaultValue={q} className="adm-input" placeholder="搜尋檔名或替代文字" style={{ maxWidth: 280 }} />
        <select name="kind" defaultValue={kind ?? ""} className="adm-select" style={{ maxWidth: 160 }}>
          <option value="">全部類型</option>
          <option value="image">圖片</option>
          <option value="video">影片</option>
          <option value="file">文件</option>
        </select>
        <button className="adm-btn adm-btn-sm" type="submit">
          搜尋
        </button>
      </form>
      <MediaLibrary items={items} canUpload={can(admin.role, "media.upload") && mode !== "none"} canDelete={can(admin.role, "media.delete")} />
      <div className="adm-row" style={{ marginTop: 14 }}>
        {page > 1 ? (
          <Link className="adm-btn adm-btn-sm" href={qs(page - 1)}>
            ← 上一頁
          </Link>
        ) : null}
        {page * PAGE < total ? (
          <Link className="adm-btn adm-btn-sm" href={qs(page + 1)}>
            下一頁 →
          </Link>
        ) : null}
      </div>
    </>
  );
}

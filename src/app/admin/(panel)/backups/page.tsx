import { Backups, type BackupItem } from "@/components/admin/Backups";
import { requireAdmin } from "@/lib/cms/auth";
import { listBackups } from "@/lib/cms/backup";
import { COLLECTIONS } from "@/lib/cms/fields";
import { storageMode } from "@/lib/cms/storage";

export default async function BackupsPage() {
  await requireAdmin("backup.manage");
  const rows = await listBackups();
  const items: BackupItem[] = rows.map((b) => ({
    id: b.id,
    kind: b.kind,
    size: `${Math.max(1, Math.round(b.size_bytes / 1024))} KB`,
    summary: [
      ...COLLECTIONS.filter((c) => b.summary?.[c.key]).map((c) => `${c.label} ${b.summary[c.key]}`),
      b.summary?.media ? `媒體 ${b.summary.media}` : "",
    ]
      .filter(Boolean)
      .join("、"),
    createdAt: b.created_at.toLocaleString("zh-TW", { timeZone: "Asia/Taipei", hour12: false }),
    by: b.created_by_name ?? "系統",
  }));
  const cron = Boolean(process.env.CRON_SECRET && process.env.CRON_SECRET.length >= 16);
  return (
    <>
      <h1>資料備份及還原</h1>
      <div className="adm-alert adm-alert-info" style={{ marginBottom: 14 }}>
        <p>備份內容：所有頁面、服務、文章、案例、FAQ、Banner、公告、網站設定與媒體清單（含草稿與版本號）。</p>
        <p style={{ marginTop: 4 }}>
          每日自動備份：{cron ? "已啟用（每天凌晨，保留最近 30 份）" : "尚未啟用（需設定 CRON_SECRET）"}。資料庫本身另有 Supabase 每日備份。
          {storageMode() === "none" ? " 目前未設定檔案儲存，備份存放於資料庫中。" : ""}
        </p>
        <p style={{ marginTop: 4 }}>圖片檔案本身存放在 Supabase Storage，不會因為還原內容而被刪除。建議每月下載一份備份檔存放在自己的電腦或雲端硬碟。</p>
      </div>
      <Backups items={items} />
    </>
  );
}

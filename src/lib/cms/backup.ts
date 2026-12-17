import "server-only";
import { audit } from "./audit";
import type { Admin } from "./auth";
import { sql } from "./db";
import { COLLECTIONS, SINGLETONS } from "./fields";
import { refreshSite } from "./repo";
import { BACKUP_BUCKET, deleteObject, getObject, putObject, storageMode } from "./storage";
import { validateContent } from "./validate";

/**
 * 內容備份與還原。
 * 備份內容：所有頁面內容（含草稿、已發布版本、回收筒）、媒體庫資料（檔案本身保留在檔案儲存中）。
 * 不包含：管理員密碼、登入紀錄（安全考量）。
 * 還原前會自動建立一份「還原前備份」，還原錯了可以再還原回來。
 */

export const BACKUP_FORMAT = "sunmoon-cms-backup";
export const BACKUP_VERSION = 1;
const KEEP_AUTO = 30;

export interface BackupFile {
  format: typeof BACKUP_FORMAT;
  version: number;
  createdAt: string;
  singletons: { key: string; data: unknown; published_data: unknown; published_at: string | null; version: number }[];
  entries: {
    id: string; collection: string; slug: string | null; title: string; data: unknown; published_data: unknown;
    published_at: string | null; sort_order: number; version: number; deleted_at: string | null; created_at: string;
  }[];
  media: { id: string; storage_path: string; url: string; kind: string; mime: string; size_bytes: number; width: number | null; height: number | null; original_name: string | null; alt: string; title: string; created_at: string }[];
}

export interface BackupRow {
  id: string;
  kind: string;
  size_bytes: number;
  summary: Record<string, number>;
  created_at: Date;
  created_by_name: string | null;
}

export async function exportContent(): Promise<BackupFile> {
  const db = sql();
  const singletons = await db`select key, data, published_data, published_at::text, version from cms.singletons order by key`;
  const entries = await db`
    select id, collection, slug, title, data, published_data, published_at::text, sort_order, version, deleted_at::text, created_at::text
    from cms.entries order by collection, sort_order`;
  const media = await db`
    select id, storage_path, url, kind, mime, size_bytes, width, height, original_name, alt, title, created_at::text
    from cms.media where deleted_at is null order by created_at`;
  return {
    format: BACKUP_FORMAT,
    version: BACKUP_VERSION,
    createdAt: new Date().toISOString(),
    singletons: singletons as unknown as BackupFile["singletons"],
    entries: entries as unknown as BackupFile["entries"],
    media: media as unknown as BackupFile["media"],
  };
}

function summarize(b: BackupFile): Record<string, number> {
  const out: Record<string, number> = { singletons: b.singletons.length, media: b.media.length };
  for (const c of COLLECTIONS) out[c.key] = b.entries.filter((e) => e.collection === c.key && !e.deleted_at).length;
  return out;
}

export async function createBackup(kind: "manual" | "auto" | "pre-restore", admin: Admin | null): Promise<string> {
  const file = await exportContent();
  const json = JSON.stringify(file);
  const buf = Buffer.from(json, "utf8");
  const stamp = file.createdAt.replace(/[:.]/g, "-");
  let storagePath: string | null = null;
  let payload: unknown = null;
  if (storageMode() !== "none") {
    storagePath = `${kind}/${stamp}.json`;
    await putObject(BACKUP_BUCKET, storagePath, buf, "application/json");
  } else {
    payload = file;
  }
  const [row] = await sql()<{ id: string }[]>`
    insert into cms.backups (kind, storage_path, size_bytes, summary, payload, created_by)
    values (${kind}, ${storagePath}, ${buf.length}, ${sql().json(summarize(file) as never)}, ${payload ? sql().json(payload as never) : null}, ${admin?.id ?? null})
    returning id`;
  await audit(admin, "backup.create", { type: "backup", id: row.id, summary: kind });
  if (kind === "auto") await pruneAutoBackups();
  return row.id;
}

async function pruneAutoBackups() {
  const old = await sql()<{ id: string; storage_path: string | null }[]>`
    select id, storage_path from cms.backups where kind = 'auto' order by created_at desc offset ${KEEP_AUTO}`;
  for (const b of old) {
    if (b.storage_path) await deleteObject(BACKUP_BUCKET, b.storage_path).catch(() => {});
    await sql()`delete from cms.backups where id = ${b.id}`;
  }
}

export async function listBackups(): Promise<BackupRow[]> {
  return sql()<BackupRow[]>`
    select b.id, b.kind, b.size_bytes, b.summary, b.created_at, a.name as created_by_name
    from cms.backups b left join cms.admins a on a.id = b.created_by order by b.created_at desc limit 100`;
}

export async function readBackup(id: string): Promise<BackupFile> {
  const [row] = await sql()<{ storage_path: string | null; payload: BackupFile | null }[]>`
    select storage_path, payload from cms.backups where id = ${id}`;
  if (!row) throw new Error("找不到備份");
  if (row.payload) return row.payload;
  if (!row.storage_path) throw new Error("備份檔案不存在");
  return parseBackup((await getObject(BACKUP_BUCKET, row.storage_path)).toString("utf8"));
}

export function parseBackup(text: string): BackupFile {
  let obj: BackupFile;
  try {
    obj = JSON.parse(text);
  } catch {
    throw new Error("備份檔不是有效的 JSON");
  }
  if (obj?.format !== BACKUP_FORMAT || typeof obj.version !== "number") throw new Error("這不是日月 CMS 的備份檔");
  if (obj.version > BACKUP_VERSION) throw new Error("備份檔版本較新，請先更新系統");
  if (!Array.isArray(obj.singletons) || !Array.isArray(obj.entries) || !Array.isArray(obj.media)) throw new Error("備份檔內容不完整");
  return obj;
}

/** 還原：先建立還原前備份，再於單一交易中替換所有內容；任何一筆驗證失敗都不會變更資料 */
export async function restoreBackup(file: BackupFile, admin: Admin): Promise<void> {
  // 先驗證全部內容（富文本清理、網址檢查）
  const singletons = file.singletons
    .filter((s) => SINGLETONS.some((d) => d.key === s.key))
    .map((s) => {
      const def = SINGLETONS.find((d) => d.key === s.key)!;
      return {
        ...s,
        data: validateContent(def.fields, s.data),
        published_data: s.published_data ? validateContent(def.fields, s.published_data) : null,
      };
    });
  const entries = file.entries
    .filter((e) => COLLECTIONS.some((c) => c.key === e.collection))
    .map((e) => {
      const def = COLLECTIONS.find((c) => c.key === e.collection)!;
      if (!/^[0-9a-f-]{36}$/i.test(e.id)) throw new Error("備份檔內容格式不正確");
      return {
        ...e,
        data: validateContent(def.fields, e.data),
        published_data: e.published_data ? validateContent(def.fields, e.published_data) : null,
      };
    });

  await createBackup("pre-restore", admin);

  await sql().begin(async (tx) => {
    await tx`delete from cms.entries`;
    await tx`delete from cms.singletons`;
    for (const s of singletons) {
      await tx`insert into cms.singletons (key, data, published_data, published_at, version, updated_by)
        values (${s.key}, ${tx.json(s.data as never)}, ${s.published_data ? tx.json(s.published_data as never) : null}, ${s.published_at}, ${s.version}, ${admin.id})`;
    }
    for (const e of entries) {
      await tx`insert into cms.entries (id, collection, slug, title, data, published_data, published_at, sort_order, version, deleted_at, created_at, updated_by)
        values (${e.id}, ${e.collection}, ${e.slug}, ${e.title.slice(0, 200)}, ${tx.json(e.data as never)},
          ${e.published_data ? tx.json(e.published_data as never) : null}, ${e.published_at}, ${e.sort_order}, ${e.version},
          ${e.deleted_at}, ${e.created_at}, ${admin.id})`;
    }
    for (const m of file.media) {
      if (!/^[0-9a-f-]{36}$/i.test(m.id)) continue;
      await tx`insert into cms.media (id, storage_path, url, kind, mime, size_bytes, width, height, original_name, alt, title, created_at)
        values (${m.id}, ${m.storage_path}, ${m.url}, ${m.kind}, ${m.mime}, ${m.size_bytes}, ${m.width}, ${m.height}, ${m.original_name}, ${m.alt}, ${m.title}, ${m.created_at})
        on conflict (id) do update set alt = excluded.alt, title = excluded.title, deleted_at = null`;
    }
  });
  await audit(admin, "backup.restore", { type: "backup", summary: `${file.createdAt}（${entries.length} 筆內容）` });
  refreshSite();
}

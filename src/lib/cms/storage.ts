import "server-only";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";

/**
 * 檔案儲存：
 * - 正式環境：Supabase Storage（媒體使用公開 bucket，備份使用私有 bucket）。
 * - 本機開發：未設定 Supabase 時寫入 public/uploads 與 .data/backups（不提交到 Git）。
 */

export const MEDIA_BUCKET = process.env.CMS_MEDIA_BUCKET?.trim() || "cms-media";
export const BACKUP_BUCKET = process.env.CMS_BACKUP_BUCKET?.trim() || "cms-backups";

function supabase(): { url: string; key: string } | null {
  const url = process.env.SUPABASE_URL?.trim().replace(/\/+$/, "");
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !key) return null;
  return { url, key };
}

export function storageMode(): "supabase" | "local" | "none" {
  if (supabase()) return "supabase";
  if (process.env.NODE_ENV !== "production" || process.env.CMS_LOCAL_STORAGE === "1") return "local";
  return "none";
}

/** 公開媒體網址的來源（CSP 與圖片網址檢查使用） */
export function mediaOrigin(): string | null {
  const s = supabase();
  return s ? new URL(s.url).origin : null;
}

function assertSafePath(p: string) {
  if (!/^[a-z0-9][a-z0-9/_.-]*$/i.test(p) || p.includes("..")) throw new Error("檔案路徑不正確");
}

export async function putObject(bucket: string, objectPath: string, body: Buffer, contentType: string): Promise<string> {
  assertSafePath(objectPath);
  const s = supabase();
  if (s) {
    const res = await fetch(`${s.url}/storage/v1/object/${bucket}/${objectPath}`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${s.key}`,
        apikey: s.key,
        "Content-Type": contentType,
        "x-upsert": "false",
        "cache-control": "max-age=31536000",
      },
      body: new Uint8Array(body),
    });
    if (!res.ok) throw new Error(`檔案上傳失敗（${res.status}）：${(await res.text()).slice(0, 200)}`);
    return bucket === MEDIA_BUCKET ? `${s.url}/storage/v1/object/public/${bucket}/${objectPath}` : objectPath;
  }
  if (storageMode() === "local") {
    const base = bucket === MEDIA_BUCKET ? path.join(process.cwd(), "public", "uploads") : path.join(process.cwd(), ".data", bucket);
    const file = path.join(base, objectPath);
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, body);
    return bucket === MEDIA_BUCKET ? `/uploads/${objectPath}` : objectPath;
  }
  throw new Error("尚未設定檔案儲存服務（SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY）");
}

export async function getObject(bucket: string, objectPath: string): Promise<Buffer> {
  assertSafePath(objectPath);
  const s = supabase();
  if (s) {
    const res = await fetch(`${s.url}/storage/v1/object/${bucket}/${objectPath}`, {
      headers: { Authorization: `Bearer ${s.key}`, apikey: s.key },
    });
    if (!res.ok) throw new Error(`檔案讀取失敗（${res.status}）`);
    return Buffer.from(await res.arrayBuffer());
  }
  const base = bucket === MEDIA_BUCKET ? path.join(process.cwd(), "public", "uploads") : path.join(process.cwd(), ".data", bucket);
  return readFile(path.join(base, objectPath));
}

export async function deleteObject(bucket: string, objectPath: string): Promise<void> {
  assertSafePath(objectPath);
  const s = supabase();
  if (s) {
    const res = await fetch(`${s.url}/storage/v1/object/${bucket}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${s.key}`, apikey: s.key, "Content-Type": "application/json" },
      body: JSON.stringify({ prefixes: [objectPath] }),
    });
    if (!res.ok) throw new Error(`檔案刪除失敗（${res.status}）`);
    return;
  }
  const base = bucket === MEDIA_BUCKET ? path.join(process.cwd(), "public", "uploads") : path.join(process.cwd(), ".data", bucket);
  await rm(path.join(base, objectPath), { force: true });
}

/** 建立 bucket（初始化腳本使用；已存在時略過） */
export async function ensureBuckets(): Promise<string[]> {
  const s = supabase();
  if (!s) return [];
  const out: string[] = [];
  for (const [id, isPublic, limit, mimes] of [
    [MEDIA_BUCKET, true, 10 * 1024 * 1024, ["image/webp", "image/jpeg", "image/png", "image/gif", "image/avif", "video/mp4", "video/webm", "application/pdf"]],
    [BACKUP_BUCKET, false, 50 * 1024 * 1024, ["application/json"]],
  ] as const) {
    const res = await fetch(`${s.url}/storage/v1/bucket`, {
      method: "POST",
      headers: { Authorization: `Bearer ${s.key}`, apikey: s.key, "Content-Type": "application/json" },
      body: JSON.stringify({ id, name: id, public: isPublic, file_size_limit: limit, allowed_mime_types: mimes }),
    });
    const text = await res.text();
    out.push(`${id}: ${res.ok ? "已建立" : /already exists|Duplicate/i.test(text) ? "已存在" : `失敗 ${res.status} ${text.slice(0, 120)}`}`);
  }
  return out;
}

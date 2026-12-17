import "server-only";
import { randomUUID } from "node:crypto";
import sharp from "sharp";
import { audit } from "./audit";
import type { Admin } from "./auth";
import { sql } from "./db";
import { deleteObject, MEDIA_BUCKET, putObject } from "./storage";

export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024; // Vercel 函式請求上限約 4.5MB
const MAX_IMAGE_EDGE = 2400;

export interface MediaRow {
  id: string;
  storage_path: string;
  url: string;
  kind: "image" | "video" | "file";
  mime: string;
  size_bytes: number;
  width: number | null;
  height: number | null;
  original_name: string | null;
  alt: string;
  title: string;
  created_at: Date;
}

/** 以檔案內容（magic bytes）判斷真實格式，不相信副檔名與瀏覽器提供的類型 */
export function sniff(buf: Buffer): { kind: MediaRow["kind"]; mime: string; ext: string } | null {
  const b = buf;
  const ascii = (start: number, len: number) => b.subarray(start, start + len).toString("latin1");
  if (b.length < 12) return null;
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return { kind: "image", mime: "image/jpeg", ext: "jpg" };
  if (b[0] === 0x89 && ascii(1, 3) === "PNG") return { kind: "image", mime: "image/png", ext: "png" };
  if (ascii(0, 4) === "RIFF" && ascii(8, 4) === "WEBP") return { kind: "image", mime: "image/webp", ext: "webp" };
  if (ascii(0, 6) === "GIF87a" || ascii(0, 6) === "GIF89a") return { kind: "image", mime: "image/gif", ext: "gif" };
  if (ascii(4, 4) === "ftyp") {
    const brand = ascii(8, 4);
    if (brand === "avif" || brand === "avis") return { kind: "image", mime: "image/avif", ext: "avif" };
    if (["heic", "heix", "mif1"].includes(brand)) return { kind: "image", mime: "image/heic", ext: "heic" };
    return { kind: "video", mime: "video/mp4", ext: "mp4" };
  }
  if (b[0] === 0x1a && b[1] === 0x45 && b[2] === 0xdf && b[3] === 0xa3) return { kind: "video", mime: "video/webm", ext: "webm" };
  if (ascii(0, 5) === "%PDF-") return { kind: "file", mime: "application/pdf", ext: "pdf" };
  return null;
}

/**
 * 上傳流程：檢查大小 → 判斷真實格式（拒絕 SVG、HTML、執行檔等）→ 圖片重新編碼為 WebP
 * （自動轉正、限制最長邊 2400px、移除 EXIF／GPS 等中繼資料）→ 存入檔案儲存 → 寫入媒體庫。
 */
export async function uploadMedia(file: File, admin: Admin, alt = ""): Promise<MediaRow> {
  if (file.size === 0) throw new Error("檔案是空的");
  if (file.size > MAX_UPLOAD_BYTES) throw new Error("檔案超過 4MB。圖片請先縮小，影片建議上傳到 YouTube 後貼上網址。");
  const input = Buffer.from(await file.arrayBuffer());
  const type = sniff(input);
  if (!type) throw new Error("不支援的檔案格式。可上傳 JPG、PNG、WebP、GIF、AVIF、HEIC 圖片，MP4／WebM 影片或 PDF。");

  const month = new Date().toISOString().slice(0, 7);
  const id = randomUUID();
  let body = input;
  let mime = type.mime;
  let ext = type.ext;
  let width: number | null = null;
  let height: number | null = null;

  if (type.kind === "image") {
    const animated = type.mime === "image/gif";
    try {
      const img = sharp(input, { animated, limitInputPixels: 80_000_000 }).rotate();
      const out = await img
        .resize({ width: MAX_IMAGE_EDGE, height: MAX_IMAGE_EDGE, fit: "inside", withoutEnlargement: true })
        .webp({ quality: 82, effort: 4 })
        .toBuffer({ resolveWithObject: true });
      body = out.data;
      width = out.info.width;
      height = animated && out.info.pageHeight ? out.info.pageHeight : out.info.height;
      mime = "image/webp";
      ext = "webp";
    } catch {
      throw new Error("圖片無法讀取，檔案可能已損毀");
    }
  }

  const objectPath = `${month}/${id}.${ext}`;
  const url = await putObject(MEDIA_BUCKET, objectPath, body, mime);
  const name = file.name.replace(/[^\p{L}\p{N}._ -]/gu, "").slice(0, 120);
  const [row] = await sql()<MediaRow[]>`
    insert into cms.media (id, storage_path, url, kind, mime, size_bytes, width, height, original_name, alt, created_by)
    values (${id}, ${objectPath}, ${url}, ${type.kind}, ${mime}, ${body.length}, ${width}, ${height}, ${name}, ${alt.slice(0, 200)}, ${admin.id})
    returning *`;
  await audit(admin, "media.upload", {
    type: "media",
    id,
    summary: `${name}（${Math.round(file.size / 1024)}KB → ${Math.round(body.length / 1024)}KB）`,
  });
  return row;
}

export async function listMedia(opts: { kind?: string; q?: string; limit?: number; offset?: number } = {}): Promise<{ rows: MediaRow[]; total: number }> {
  const kind = opts.kind && ["image", "video", "file"].includes(opts.kind) ? opts.kind : null;
  const q = opts.q?.trim().slice(0, 100) || null;
  const where = sql()`
    deleted_at is null
    ${kind ? sql()`and kind = ${kind}` : sql()``}
    ${q ? sql()`and (original_name ilike ${"%" + q + "%"} or alt ilike ${"%" + q + "%"} or title ilike ${"%" + q + "%"})` : sql()``}`;
  const rows = await sql()<MediaRow[]>`
    select * from cms.media where ${where} order by created_at desc limit ${opts.limit ?? 60} offset ${opts.offset ?? 0}`;
  const [{ total }] = await sql()<{ total: number }[]>`select count(*)::int as total from cms.media where ${where}`;
  return { rows, total };
}

export async function updateMedia(id: string, alt: string, title: string, admin: Admin): Promise<void> {
  await sql()`update cms.media set alt = ${alt.trim().slice(0, 200)}, title = ${title.trim().slice(0, 120)} where id = ${id}`;
  await audit(admin, "media.update", { type: "media", id, summary: alt.slice(0, 80) });
}

/** 找出仍在使用這個媒體的內容，避免誤刪 */
export async function mediaUsage(url: string): Promise<string[]> {
  const like = `%${url.replace(/[%_\\]/g, "\\$&")}%`;
  const entries = await sql()<{ title: string }[]>`
    select title from cms.entries where deleted_at is null and (data::text like ${like} or coalesce(published_data::text, '') like ${like}) limit 10`;
  const singles = await sql()<{ key: string }[]>`
    select key from cms.singletons where data::text like ${like} or coalesce(published_data::text, '') like ${like}`;
  return [...entries.map((e) => e.title), ...singles.map((s) => s.key)];
}

export async function deleteMedia(id: string, admin: Admin, force = false): Promise<{ ok: boolean; usedBy?: string[] }> {
  const [row] = await sql()<MediaRow[]>`select * from cms.media where id = ${id} and deleted_at is null`;
  if (!row) return { ok: true };
  const used = await mediaUsage(row.url);
  if (used.length && !force) return { ok: false, usedBy: used };
  await deleteObject(MEDIA_BUCKET, row.storage_path);
  await sql()`update cms.media set deleted_at = now() where id = ${id}`;
  await audit(admin, "media.delete", { type: "media", id, summary: row.original_name ?? row.storage_path });
  return { ok: true };
}

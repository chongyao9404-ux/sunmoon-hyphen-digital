import "server-only";
import { revalidatePath } from "next/cache";
import { audit } from "./audit";
import type { Admin } from "./auth";
import { sql } from "./db";
import { COLLECTIONS, getCollection, getSingletonDef, RESERVED_SLUGS, SLUG_RE } from "./fields";
import { validateContent, ValidationError } from "./validate";

/** 內容資料存取（後台使用）。所有寫入都會留下版本紀錄與操作紀錄，並通知官網更新。 */

export type Json = Record<string, unknown>;

export interface EntryRow {
  id: string;
  collection: string;
  slug: string | null;
  title: string;
  data: Json;
  published_data: Json | null;
  published_at: Date | null;
  sort_order: number;
  version: number;
  deleted_at: Date | null;
  updated_at: Date;
  updated_by_name: string | null;
}

export interface SingletonRow {
  key: string;
  data: Json;
  published_data: Json | null;
  published_at: Date | null;
  version: number;
  updated_at: Date;
  updated_by_name: string | null;
}

export type PublishState = "draft" | "scheduled" | "published";

export function publishState(row: { published_data: Json | null; published_at: Date | null }): PublishState {
  if (!row.published_data || !row.published_at) return "draft";
  return row.published_at > new Date() ? "scheduled" : "published";
}

export function hasUnpublishedChanges(row: { data: Json; published_data: Json | null }): boolean {
  if (!row.published_data) return false;
  return stableStringify(row.data) !== stableStringify(row.published_data);
}

function stableStringify(v: unknown): string {
  if (Array.isArray(v)) return `[${v.map(stableStringify).join(",")}]`;
  if (v && typeof v === "object") {
    return `{${Object.keys(v as Json)
      .sort()
      .map((k) => `${JSON.stringify(k)}:${stableStringify((v as Json)[k])}`)
      .join(",")}}`;
  }
  return JSON.stringify(v);
}

export class ConflictError extends Error {
  constructor() {
    super("這份內容已被其他人更新，請重新整理後再編輯（您的修改尚未儲存）。");
  }
}

export class NotFoundError extends Error {
  constructor() {
    super("找不到這筆內容");
  }
}

/** 通知官網重新產生頁面（不需重新部署） */
export function refreshSite(): void {
  try {
    revalidatePath("/", "layout");
  } catch {
    /* 非請求情境（測試、腳本）略過 */
  }
}


// ── 列表型內容 ─────────────────────────────────────────────

export async function listEntries(collection: string, opts: { trash?: boolean } = {}): Promise<EntryRow[]> {
  return sql()<EntryRow[]>`
    select e.id, e.collection, e.slug, e.title, e.data, e.published_data, e.published_at, e.sort_order, e.version,
           e.deleted_at, e.updated_at, a.name as updated_by_name
    from cms.entries e left join cms.admins a on a.id = e.updated_by
    where e.collection = ${collection} and ${opts.trash ? sql()`e.deleted_at is not null` : sql()`e.deleted_at is null`}
    order by e.sort_order asc, e.created_at asc
  `;
}

export async function getEntry(id: string): Promise<EntryRow> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) throw new NotFoundError();
  const rows = await sql()<EntryRow[]>`
    select e.id, e.collection, e.slug, e.title, e.data, e.published_data, e.published_at, e.sort_order, e.version,
           e.deleted_at, e.updated_at, a.name as updated_by_name
    from cms.entries e left join cms.admins a on a.id = e.updated_by where e.id = ${id}
  `;
  if (!rows[0]) throw new NotFoundError();
  return rows[0];
}

function checkSlug(collection: string, slug: string | null): string | null {
  const def = getCollection(collection);
  if (!def?.hasSlug) return null;
  const s = (slug ?? "").trim().toLowerCase();
  if (!SLUG_RE.test(s) || s.length > 80) throw new ValidationError(["網址代稱只能使用小寫英文、數字與連字號（例如 brand-design）"]);
  if (collection === "service" && RESERVED_SLUGS.has(s)) throw new ValidationError([`「${s}」是系統保留網址，請換一個`]);
  return s;
}

async function assertSlugFree(collection: string, slug: string | null, exceptId?: string) {
  if (!slug) return;
  const rows = await sql()`
    select 1 from cms.entries where collection = ${collection} and slug = ${slug} and deleted_at is null
    ${exceptId ? sql()`and id <> ${exceptId}` : sql()``}`;
  if (rows.length) throw new ValidationError([`網址代稱「${slug}」已被使用`]);
}

function titleOf(collection: string, data: Json): string {
  const def = getCollection(collection)!;
  const t = String(data[def.titleField] ?? "").trim();
  return t.slice(0, 200) || "（未命名）";
}

async function addRevision(type: "entry" | "singleton", id: string, version: number, action: string, title: string | null, data: Json, admin: Admin) {
  await sql()`
    insert into cms.revisions (target_type, target_id, version, action, title, data, created_by)
    values (${type}, ${id}, ${version}, ${action}, ${title}, ${sql().json(data as never)}, ${admin.id})
  `;
}

export async function createEntry(collection: string, rawData: unknown, slugRaw: string | null, admin: Admin): Promise<string> {
  const def = getCollection(collection);
  if (!def) throw new NotFoundError();
  const data = validateContent(def.fields, rawData);
  const slug = checkSlug(collection, slugRaw);
  await assertSlugFree(collection, slug);
  const title = titleOf(collection, data);
  const [{ max }] = await sql()<{ max: number }[]>`select coalesce(max(sort_order), -1)::int as max from cms.entries where collection = ${collection}`;
  const [row] = await sql()<{ id: string }[]>`
    insert into cms.entries (collection, slug, title, data, sort_order, created_by, updated_by)
    values (${collection}, ${slug}, ${title}, ${sql().json(data as never)}, ${max + 1}, ${admin.id}, ${admin.id})
    returning id
  `;
  await addRevision("entry", row.id, 1, "create", title, data, admin);
  await audit(admin, "content.create", { type: collection, id: row.id, summary: title });
  return row.id;
}

export async function saveEntry(id: string, rawData: unknown, slugRaw: string | null, expectedVersion: number, admin: Admin): Promise<EntryRow> {
  const current = await getEntry(id);
  const def = getCollection(current.collection)!;
  if (current.version !== expectedVersion) throw new ConflictError();
  const data = validateContent(def.fields, rawData);
  const slug = checkSlug(current.collection, slugRaw);
  // 已發布頁面變更網址前先確認不衝突
  await assertSlugFree(current.collection, slug, id);
  const title = titleOf(current.collection, data);
  const rows = await sql()<{ version: number }[]>`
    update cms.entries set data = ${sql().json(data as never)}, slug = ${slug}, title = ${title},
      version = version + 1, updated_by = ${admin.id}, updated_at = now()
    where id = ${id} and version = ${expectedVersion}
    returning version
  `;
  if (!rows[0]) throw new ConflictError();
  await addRevision("entry", id, rows[0].version, "save", title, data, admin);
  await audit(admin, "content.save", { type: current.collection, id, summary: title });
  // 網址代稱變更會影響已發布頁面的網址
  if (current.published_data && slug !== current.slug) refreshSite();
  return getEntry(id);
}

export async function publishEntry(id: string, admin: Admin, at?: Date | null): Promise<void> {
  const e = await getEntry(id);
  if (e.deleted_at) throw new ValidationError(["回收筒中的內容無法發布"]);
  const def = getCollection(e.collection)!;
  // 發布前再驗證一次（例如必填欄位、案例同意）
  validateContent(def.fields, e.data);
  const problem = def.publishCheck?.(e.data);
  if (problem) throw new ValidationError([problem]);
  const when = at ?? new Date();
  await sql()`
    update cms.entries set published_data = data, published_at = ${when}, updated_by = ${admin.id}, updated_at = now()
    where id = ${id}`;
  const scheduled = when > new Date();
  await addRevision("entry", id, e.version, scheduled ? "schedule" : "publish", e.title, e.data, admin);
  await audit(admin, scheduled ? "content.schedule" : "content.publish", {
    type: e.collection,
    id,
    summary: scheduled ? `${e.title}（排程：${when.toISOString()}）` : e.title,
  });
  refreshSite();
}

export async function unpublishEntry(id: string, admin: Admin): Promise<void> {
  const e = await getEntry(id);
  await sql()`update cms.entries set published_data = null, published_at = null, updated_by = ${admin.id}, updated_at = now() where id = ${id}`;
  await audit(admin, "content.unpublish", { type: e.collection, id, summary: e.title });
  refreshSite();
}

export async function discardEntryChanges(id: string, admin: Admin): Promise<void> {
  const e = await getEntry(id);
  if (!e.published_data) throw new ValidationError(["尚未發布的內容沒有可還原的已發布版本"]);
  const rows = await sql()<{ version: number }[]>`
    update cms.entries set data = published_data, version = version + 1, updated_by = ${admin.id}, updated_at = now()
    where id = ${id} returning version`;
  await addRevision("entry", id, rows[0].version, "discard", e.title, e.published_data, admin);
  await audit(admin, "content.discard", { type: e.collection, id, summary: e.title });
}

export async function trashEntry(id: string, admin: Admin): Promise<void> {
  const e = await getEntry(id);
  await sql()`update cms.entries set deleted_at = now(), updated_by = ${admin.id} where id = ${id}`;
  await audit(admin, "content.trash", { type: e.collection, id, summary: e.title });
  if (e.published_data) refreshSite();
}

export async function restoreEntry(id: string, admin: Admin): Promise<void> {
  const e = await getEntry(id);
  await assertSlugFree(e.collection, e.slug, id);
  await sql()`update cms.entries set deleted_at = null, updated_by = ${admin.id} where id = ${id}`;
  await audit(admin, "content.restore", { type: e.collection, id, summary: e.title });
  if (e.published_data) refreshSite();
}

/** 永久刪除（只能刪除回收筒中的內容；版本紀錄一併刪除） */
export async function purgeEntry(id: string, admin: Admin): Promise<void> {
  const e = await getEntry(id);
  if (!e.deleted_at) throw new ValidationError(["只能永久刪除回收筒中的內容"]);
  await sql().begin(async (tx) => {
    await tx`delete from cms.revisions where target_type = 'entry' and target_id = ${id}`;
    await tx`delete from cms.entries where id = ${id}`;
  });
  await audit(admin, "content.purge", { type: e.collection, id, summary: e.title });
}

export async function reorderEntries(collection: string, ids: string[], admin: Admin): Promise<void> {
  if (!COLLECTIONS.some((c) => c.key === collection)) throw new NotFoundError();
  const clean = ids.filter((id) => /^[0-9a-f-]{36}$/i.test(id)).slice(0, 500);
  await sql().begin(async (tx) => {
    for (let i = 0; i < clean.length; i++) {
      await tx`update cms.entries set sort_order = ${i} where id = ${clean[i]} and collection = ${collection}`;
    }
  });
  await audit(admin, "content.reorder", { type: collection, summary: `${clean.length} 筆` });
  refreshSite();
}

// ── 單一頁面型內容 ─────────────────────────────────────────

export async function getSingleton(key: string): Promise<SingletonRow | null> {
  const rows = await sql()<SingletonRow[]>`
    select s.key, s.data, s.published_data, s.published_at, s.version, s.updated_at, a.name as updated_by_name
    from cms.singletons s left join cms.admins a on a.id = s.updated_by where s.key = ${key}`;
  return rows[0] ?? null;
}

export async function saveSingleton(key: string, rawData: unknown, expectedVersion: number, admin: Admin): Promise<SingletonRow> {
  const def = getSingletonDef(key);
  if (!def) throw new NotFoundError();
  const data = validateContent(def.fields, rawData);
  const current = await getSingleton(key);
  let version: number;
  if (!current) {
    await sql()`insert into cms.singletons (key, data, updated_by) values (${key}, ${sql().json(data as never)}, ${admin.id})`;
    version = 1;
  } else {
    if (current.version !== expectedVersion) throw new ConflictError();
    const rows = await sql()<{ version: number }[]>`
      update cms.singletons set data = ${sql().json(data as never)}, version = version + 1, updated_by = ${admin.id}, updated_at = now()
      where key = ${key} and version = ${expectedVersion} returning version`;
    if (!rows[0]) throw new ConflictError();
    version = rows[0].version;
  }
  await addRevision("singleton", key, version, "save", def.label, data, admin);
  await audit(admin, "content.save", { type: "singleton", id: key, summary: def.label });
  return (await getSingleton(key))!;
}

export async function publishSingleton(key: string, admin: Admin, at?: Date | null): Promise<void> {
  const def = getSingletonDef(key);
  const s = await getSingleton(key);
  if (!def || !s) throw new NotFoundError();
  validateContent(def.fields, s.data);
  const when = at ?? new Date();
  await sql()`update cms.singletons set published_data = data, published_at = ${when}, updated_by = ${admin.id}, updated_at = now() where key = ${key}`;
  const scheduled = when > new Date();
  await addRevision("singleton", key, s.version, scheduled ? "schedule" : "publish", def.label, s.data, admin);
  await audit(admin, scheduled ? "content.schedule" : "content.publish", { type: "singleton", id: key, summary: def.label });
  refreshSite();
}

export async function unpublishSingleton(key: string, admin: Admin): Promise<void> {
  const def = getSingletonDef(key);
  if (!def) throw new NotFoundError();
  // 只有「關於我們」這類獨立頁面可以下架；網站設定類內容不能取消發布
  if (key !== "about") throw new ValidationError(["這個項目不能取消發布"]);
  await sql()`update cms.singletons set published_data = null, published_at = null, updated_by = ${admin.id}, updated_at = now() where key = ${key}`;
  await audit(admin, "content.unpublish", { type: "singleton", id: key, summary: def.label });
  refreshSite();
}

export async function discardSingletonChanges(key: string, admin: Admin): Promise<void> {
  const s = await getSingleton(key);
  if (!s?.published_data) throw new ValidationError(["沒有已發布的版本可還原"]);
  const rows = await sql()<{ version: number }[]>`
    update cms.singletons set data = published_data, version = version + 1, updated_by = ${admin.id}, updated_at = now()
    where key = ${key} returning version`;
  await addRevision("singleton", key, rows[0].version, "discard", getSingletonDef(key)?.label ?? key, s.published_data, admin);
  await audit(admin, "content.discard", { type: "singleton", id: key });
}

// ── 版本紀錄 ─────────────────────────────────────────────

export interface RevisionRow {
  id: string;
  version: number;
  action: string;
  title: string | null;
  created_at: Date;
  created_by_name: string | null;
}

export async function listRevisions(type: "entry" | "singleton", id: string, limit = 50): Promise<RevisionRow[]> {
  return sql()<RevisionRow[]>`
    select r.id::text, r.version, r.action, r.title, r.created_at, a.name as created_by_name
    from cms.revisions r left join cms.admins a on a.id = r.created_by
    where r.target_type = ${type} and r.target_id = ${id}
    order by r.id desc limit ${limit}`;
}

/** 把某個版本的內容載入為目前草稿（不會直接發布，發布前可預覽） */
export async function revertToRevision(revisionId: string, admin: Admin): Promise<{ type: string; id: string }> {
  if (!/^\d+$/.test(revisionId)) throw new NotFoundError();
  const rows = await sql()<{ target_type: "entry" | "singleton"; target_id: string; data: Json; version: number }[]>`
    select target_type, target_id, data, version from cms.revisions where id = ${revisionId}`;
  const rev = rows[0];
  if (!rev) throw new NotFoundError();
  if (rev.target_type === "entry") {
    const e = await getEntry(rev.target_id);
    const def = getCollection(e.collection)!;
    const data = validateContent(def.fields, rev.data);
    const up = await sql()<{ version: number }[]>`
      update cms.entries set data = ${sql().json(data as never)}, title = ${titleOf(e.collection, data)}, version = version + 1,
        updated_by = ${admin.id}, updated_at = now() where id = ${e.id} returning version`;
    await addRevision("entry", e.id, up[0].version, "revert", e.title, data, admin);
    await audit(admin, "content.revert", { type: e.collection, id: e.id, summary: `${e.title}（還原至 v${rev.version}）` });
  } else {
    const def = getSingletonDef(rev.target_id)!;
    const data = validateContent(def.fields, rev.data);
    const up = await sql()<{ version: number }[]>`
      update cms.singletons set data = ${sql().json(data as never)}, version = version + 1, updated_by = ${admin.id}, updated_at = now()
      where key = ${rev.target_id} returning version`;
    await addRevision("singleton", rev.target_id, up[0].version, "revert", def.label, data, admin);
    await audit(admin, "content.revert", { type: "singleton", id: rev.target_id, summary: `${def.label}（還原至 v${rev.version}）` });
  }
  return { type: rev.target_type, id: rev.target_id };
}

export async function getRevisionData(revisionId: string): Promise<Json | null> {
  if (!/^\d+$/.test(revisionId)) return null;
  const rows = await sql()<{ data: Json }[]>`select data from cms.revisions where id = ${revisionId}`;
  return rows[0]?.data ?? null;
}

import "server-only";
import { timingSafeEqual } from "node:crypto";
import { audit } from "./audit";
import { createSession, type Admin } from "./auth";
import { hashPassword, passwordProblem, sha256 } from "./crypto";
import { sql } from "./db";
import { defaultEntries, defaultSingletons } from "./defaults";
import { ensureBuckets } from "./storage";

/** 首次設定：沒有任何管理員時，憑 CMS_SETUP_TOKEN 建立最高管理員，並把原網站內容匯入 CMS。 */

export async function adminCount(): Promise<number> {
  const [{ n }] = await sql()<{ n: number }[]>`select count(*)::int as n from cms.admins`;
  return n;
}

export function setupTokenConfigured(): boolean {
  return (process.env.CMS_SETUP_TOKEN?.trim().length ?? 0) >= 16;
}

function tokenMatches(input: string): boolean {
  const expected = process.env.CMS_SETUP_TOKEN?.trim() ?? "";
  if (expected.length < 16) return false;
  const a = Buffer.from(sha256(input.trim()));
  const b = Buffer.from(sha256(expected));
  return timingSafeEqual(a, b);
}

export async function seedContentIfEmpty(admin: Admin | null): Promise<{ singletons: number; entries: number }> {
  const db = sql();
  const [{ n }] = await db<{ n: number }[]>`select (select count(*) from cms.singletons) + (select count(*) from cms.entries) as n`;
  if (Number(n) > 0) return { singletons: 0, entries: 0 };
  const singletons = defaultSingletons();
  const entries = defaultEntries();
  await db.begin(async (tx) => {
    for (const [key, v] of Object.entries(singletons)) {
      await tx`insert into cms.singletons (key, data, published_data, published_at, updated_by)
        values (${key}, ${tx.json(v.data as never)}, ${v.published ? tx.json(v.data as never) : null}, ${v.published ? new Date() : null}, ${admin?.id ?? null})`;
      await tx`insert into cms.revisions (target_type, target_id, version, action, title, data, created_by)
        values ('singleton', ${key}, 1, 'import', '匯入原網站內容', ${tx.json(v.data as never)}, ${admin?.id ?? null})`;
    }
    let order = 0;
    let lastCollection = "";
    for (const e of entries) {
      if (e.collection !== lastCollection) {
        order = 0;
        lastCollection = e.collection;
      }
      const [row] = await tx<{ id: string }[]>`
        insert into cms.entries (collection, slug, title, data, published_data, published_at, sort_order, created_by, updated_by)
        values (${e.collection}, ${e.slug}, ${e.title}, ${tx.json(e.data as never)}, ${e.published ? tx.json(e.data as never) : null},
          ${e.published ? new Date() : null}, ${order++}, ${admin?.id ?? null}, ${admin?.id ?? null})
        returning id`;
      await tx`insert into cms.revisions (target_type, target_id, version, action, title, data, created_by)
        values ('entry', ${row.id}, 1, 'import', ${e.title}, ${tx.json(e.data as never)}, ${admin?.id ?? null})`;
    }
  });
  return { singletons: Object.keys(singletons).length, entries: entries.length };
}

export async function runFirstSetup(input: { token: string; name: string; email: string; password: string }): Promise<{ ok: boolean; error?: string }> {
  if (!setupTokenConfigured()) return { ok: false, error: "尚未設定 CMS_SETUP_TOKEN，無法進行首次設定" };
  if (!tokenMatches(input.token)) return { ok: false, error: "設定代碼不正確" };
  const name = input.name.trim().slice(0, 60);
  const email = input.email.trim().toLowerCase().slice(0, 200);
  if (!name) return { ok: false, error: "請輸入姓名" };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: false, error: "Email 格式不正確" };
  const problem = passwordProblem(input.password);
  if (problem) return { ok: false, error: problem };

  const hash = await hashPassword(input.password);
  // 交易內再次確認沒有管理員，避免同時送出建立兩個最高管理員
  const created = await sql().begin(async (tx) => {
    await tx`lock table cms.admins in exclusive mode`;
    const [{ n }] = await tx<{ n: number }[]>`select count(*)::int as n from cms.admins`;
    if (n > 0) return null;
    const [row] = await tx<Admin[]>`
      insert into cms.admins (email, name, password_hash, role) values (${email}, ${name}, ${hash}, 'owner')
      returning id, email, name, role`;
    return row;
  });
  if (!created) return { ok: false, error: "系統已完成首次設定，請直接登入" };
  await audit(created, "admin.create", { type: "admin", id: created.id, summary: "首次設定：建立最高管理員" });
  await seedContentIfEmpty(created);
  await ensureBuckets().catch(() => []);
  await createSession(created.id);
  return { ok: true };
}

/**
 * CMS 資料庫整合測試：需要一個「空的、專用的」PostgreSQL（例如本機 docker／Postgres）。
 *   TEST_DATABASE_URL=postgres://postgres@localhost:54329/sunmoon_cms_test npm test
 * 未設定時自動略過。切勿指向正式資料庫。
 */
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

vi.mock("next/cache", () => ({ revalidatePath: () => {}, revalidateTag: () => {}, unstable_cache: (fn: unknown) => fn }));
vi.mock("next/headers", () => ({
  headers: async () => {
    throw new Error("no request");
  },
  cookies: async () => {
    throw new Error("no request");
  },
  draftMode: async () => ({ isEnabled: false }),
}));

const URL_ = process.env.TEST_DATABASE_URL;
const d = URL_ ? describe : describe.skip;

d("CMS 資料庫流程", () => {
  type Admin = { id: string; email: string; name: string; role: "owner" };
  let admin: Admin;
  let repo: typeof import("@/lib/cms/repo");
  let sql: typeof import("@/lib/cms/db").sql;

  beforeAll(async () => {
    process.env.DATABASE_URL = URL_;
    const { execFileSync } = await import("node:child_process");
    execFileSync("node", ["scripts/cms-migrate.mjs"], { env: { ...process.env, DATABASE_URL: URL_ } });
    sql = (await import("@/lib/cms/db")).sql;
    repo = await import("@/lib/cms/repo");
    const db = sql();
    await db`delete from cms.revisions`;
    await db`delete from cms.entries`;
    await db`delete from cms.singletons`;
    await db`delete from cms.backups`;
    const { hashPassword } = await import("@/lib/cms/crypto");
    const [row] = await db<{ id: string }[]>`
      insert into cms.admins (email, name, password_hash, role) values (${`t${Date.now()}@example.com`}, '測試', ${await hashPassword("Test12345678")}, 'owner') returning id`;
    admin = { id: row.id, email: "test@example.com", name: "測試", role: "owner" };
    const { seedContentIfEmpty } = await import("@/lib/cms/setup");
    await seedContentIfEmpty(admin as never);
  });

  afterAll(async () => {
    await sql?.().end();
  });

  it("首次匯入：8 新服務已發布、4 舊服務為草稿", async () => {
    const all = await repo.listEntries("service");
    expect(all.filter((e) => e.published_data).length).toBe(8);
    expect(all.filter((e) => !e.published_data).length).toBe(4);
  });

  it("草稿 → 發布 → 版本還原", async () => {
    const id = await repo.createEntry("faq", { q: "測試問題", a: "第一版" }, null, admin as never);
    let e = await repo.getEntry(id);
    expect(e.published_data).toBeNull();
    await repo.publishEntry(id, admin as never);
    e = await repo.saveEntry(id, { q: "測試問題", a: "第二版" }, null, (await repo.getEntry(id)).version, admin as never);
    expect((e.published_data as { a: string }).a).toBe("第一版");
    expect(repo.hasUnpublishedChanges(e)).toBe(true);
    const revs = await repo.listRevisions("entry", id);
    const first = revs.find((r) => (r as unknown as { version: number }).version === 1)!;
    await repo.revertToRevision(first.id, admin as never);
    expect(((await repo.getEntry(id)).data as { a: string }).a).toBe("第一版");
  });

  it("版本衝突保護（兩人同時編輯）", async () => {
    const id = await repo.createEntry("faq", { q: "衝突", a: "a" }, null, admin as never);
    const v = (await repo.getEntry(id)).version;
    await repo.saveEntry(id, { q: "衝突", a: "b" }, null, v, admin as never);
    await expect(repo.saveEntry(id, { q: "衝突", a: "c" }, null, v, admin as never)).rejects.toThrow(/其他人/);
  });

  it("排程發布：未到時間為 scheduled", async () => {
    const id = await repo.createEntry("faq", { q: "排程", a: "x" }, null, admin as never);
    await repo.publishEntry(id, admin as never, new Date(Date.now() + 3600_000));
    expect(repo.publishState(await repo.getEntry(id))).toBe("scheduled");
  });

  it("垃圾桶：刪除可復原，永久刪除只限垃圾桶內", async () => {
    const id = await repo.createEntry("faq", { q: "刪除", a: "x" }, null, admin as never);
    await expect(repo.purgeEntry(id, admin as never)).rejects.toThrow();
    await repo.trashEntry(id, admin as never);
    expect((await repo.listEntries("faq", { trash: true })).some((e) => e.id === id)).toBe(true);
    await repo.restoreEntry(id, admin as never);
    expect((await repo.listEntries("faq")).some((e) => e.id === id)).toBe(true);
  });

  it("網址代稱重複與保留字被拒", async () => {
    const svc = (await repo.listEntries("service"))[0];
    await expect(repo.createEntry("service", svc.data, "admin", admin as never)).rejects.toThrow();
    await expect(repo.createEntry("service", svc.data, "Bad Slug!", admin as never)).rejects.toThrow();
    await repo.createEntry("post", { title: "x", body: "<p>x</p>", category: "news" }, "dup-slug", admin as never);
    await expect(repo.createEntry("post", { title: "y", body: "<p>y</p>", category: "news" }, "dup-slug", admin as never)).rejects.toThrow();
  });

  it("備份與還原（往返一致，還原前自動備份）", async () => {
    const backup = await import("@/lib/cms/backup");
    const before = await backup.exportContent();
    const bid = await backup.createBackup("manual", admin as never);
    const id = await repo.createEntry("faq", { q: "備份後新增", a: "x" }, null, admin as never);
    await backup.restoreBackup(await backup.readBackup(bid), admin as never);
    const after = await backup.exportContent();
    expect(after.entries.some((e) => e.id === id)).toBe(false);
    expect(after.entries.length).toBe(before.entries.length);
    expect((await backup.listBackups()).some((b) => b.kind === "pre-restore")).toBe(true);
  });

  it("操作紀錄不可修改或刪除", async () => {
    await expect(sql()`delete from cms.audit_logs`).rejects.toThrow(/不可修改/);
    await expect(sql()`update cms.audit_logs set action = 'x'`).rejects.toThrow(/不可修改/);
  });

  it("RLS：所有 cms 資料表都啟用", async () => {
    const rows = await sql()<{ relname: string; relrowsecurity: boolean }[]>`
      select c.relname, c.relrowsecurity from pg_class c join pg_namespace n on n.oid = c.relnamespace
      where n.nspname = 'cms' and c.relkind = 'r'`;
    expect(rows.length).toBeGreaterThanOrEqual(10);
    for (const r of rows) expect(r.relrowsecurity, r.relname).toBe(true);
  });
});

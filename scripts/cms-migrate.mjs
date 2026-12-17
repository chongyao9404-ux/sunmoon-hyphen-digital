#!/usr/bin/env node
/**
 * 套用 CMS 資料庫結構（db/migrations/*.sql，依檔名順序，已套用的會略過）。
 * - 本機：DATABASE_URL=... npm run cms:migrate
 * - Vercel：建置前自動執行（未設定 DATABASE_URL 時略過，不影響建置）。
 * 只會建立／修改 cms schema，不會動到資料庫中的其他資料。
 */
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import postgres from "postgres";

const url = process.env.DATABASE_URL?.trim();
if (!url) {
  console.log("[cms:migrate] 未設定 DATABASE_URL，略過資料庫結構更新");
  process.exit(0);
}

const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "db", "migrations");
const local = /@(localhost|127\.0\.0\.1)(:|\/)/.test(url);
const sql = postgres(url, { prepare: false, max: 1, ssl: local ? false : "require", onnotice: () => {} });

try {
  await sql`create schema if not exists cms`;
  await sql`create table if not exists cms.schema_migrations (name text primary key, applied_at timestamptz not null default now())`;
  await sql`alter table cms.schema_migrations enable row level security`;
  // 避免多個建置同時執行
  await sql`select pg_advisory_lock(84210531)`;
  const done = new Set((await sql`select name from cms.schema_migrations`).map((r) => r.name));
  const files = (await readdir(dir)).filter((f) => /^\d+_.+\.sql$/.test(f)).sort();
  let applied = 0;
  for (const f of files) {
    if (done.has(f)) continue;
    const body = await readFile(path.join(dir, f), "utf8");
    await sql.begin(async (tx) => {
      await tx.unsafe(body);
      await tx`insert into cms.schema_migrations (name) values (${f})`;
    });
    console.log(`[cms:migrate] 已套用 ${f}`);
    applied++;
  }
  console.log(`[cms:migrate] 完成（新套用 ${applied} 個，共 ${files.length} 個）`);
} catch (err) {
  console.error("[cms:migrate] 失敗：", err.message);
  process.exitCode = 1;
} finally {
  await sql`select pg_advisory_unlock(84210531)`.catch(() => {});
  await sql.end();
}

import "server-only";
import postgres from "postgres";

/**
 * 資料庫連線（僅限伺服器端）。
 * 正式環境使用 Supabase 的 Transaction pooler 連線字串（DATABASE_URL），因此關閉 prepared statements。
 * 未設定 DATABASE_URL 時，CMS 視為未啟用，官網改用程式內建的預設內容（與原網站相同）。
 */

type Sql = postgres.Sql<Record<string, unknown>>;

const globalForDb = globalThis as unknown as { __cmsSql?: Sql };

export function isCmsConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL?.trim());
}

export function sql(): Sql {
  if (!globalForDb.__cmsSql) {
    const url = process.env.DATABASE_URL?.trim();
    if (!url) throw new Error("CMS 資料庫尚未設定（DATABASE_URL）");
    const local = /@(localhost|127\.0\.0\.1)(:|\/)/.test(url);
    globalForDb.__cmsSql = postgres(url, {
      prepare: false,
      max: Number(process.env.DATABASE_POOL_MAX ?? 3),
      idle_timeout: 20,
      connect_timeout: 10,
      ssl: local ? false : "require",
      types: {},
      onnotice: () => {},
    });
  }
  return globalForDb.__cmsSql;
}

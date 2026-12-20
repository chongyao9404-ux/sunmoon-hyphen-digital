import "server-only";
import { appendFile, mkdir } from "node:fs/promises";
import path from "node:path";

/**
 * 表單資料儲存。
 * - 正式環境（production 或任何 Vercel 部署）：Upstash Redis（REST API，僅儲存加密後的密文）。
 * - 本機開發且未設定 Upstash：寫入專案內 .data/brand-check.jsonl（已加入 .gitignore）。
 * - 正式環境未設定儲存服務：回傳 null，API 會拒絕收件並請使用者改用電話／LINE（不會默默遺失資料）。
 */
export interface StoredRecord {
  id: string;
  createdAt: string;
  /** AES-256-GCM 密文 */
  enc: string;
}

export interface SubmissionStore {
  kind: "upstash" | "file";
  save(record: StoredRecord): Promise<void>;
  /** 固定時間窗計數；回傳本次是否允許 */
  hit(key: string, limit: number, windowSec: number): Promise<boolean>;
}

export const LIST_KEY = "sunmoon:brand-check:submissions";
/** 最多保留的筆數（超過時自動刪除最舊的資料，避免無限累積個資） */
export const MAX_RECORDS = 5000;

type Env = Record<string, string | undefined>;

export function isProductionLike(env: Env = process.env): boolean {
  return env.NODE_ENV === "production" || Boolean(env.VERCEL);
}

export function hasUpstash(env: Env = process.env): boolean {
  return upstashConfig(env) !== null;
}

function upstashConfig(env: Env): { url: string; token: string } | null {
  const url = (env.UPSTASH_REDIS_REST_URL || env.KV_REST_API_URL)?.trim();
  const token = (env.UPSTASH_REDIS_REST_TOKEN || env.KV_REST_API_TOKEN)?.trim();
  if (!url || !token || !url.startsWith("https://")) return null;
  return { url: url.replace(/\/+$/, ""), token };
}

function upstashStore(cfg: { url: string; token: string }, fetchImpl: typeof fetch = fetch): SubmissionStore {
  async function pipeline(commands: (string | number)[][]): Promise<{ result?: unknown; error?: string }[]> {
    const res = await fetchImpl(`${cfg.url}/pipeline`, {
      method: "POST",
      headers: { Authorization: `Bearer ${cfg.token}`, "Content-Type": "application/json" },
      body: JSON.stringify(commands),
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) throw new Error(`Upstash HTTP ${res.status}`);
    const out = (await res.json()) as { result?: unknown; error?: string }[];
    const failed = out.find((r) => r.error);
    if (failed) throw new Error(`Upstash error: ${failed.error}`);
    return out;
  }
  return {
    kind: "upstash",
    async save(record) {
      await pipeline([
        ["LPUSH", LIST_KEY, JSON.stringify(record)],
        ["LTRIM", LIST_KEY, 0, MAX_RECORDS - 1],
      ]);
    },
    async hit(key, limit, windowSec) {
      const k = `sunmoon:rl:${key}`;
      const [incr] = await pipeline([
        ["INCR", k],
        ["EXPIRE", k, windowSec, "NX"],
      ]);
      return Number(incr.result) <= limit;
    },
  };
}

const memoryHits = new Map<string, { count: number; resetAt: number }>();

function fileStore(dir: string): SubmissionStore {
  return {
    kind: "file",
    async save(record) {
      await mkdir(dir, { recursive: true });
      await appendFile(path.join(dir, "brand-check.jsonl"), `${JSON.stringify(record)}\n`, { mode: 0o600 });
    },
    async hit(key, limit, windowSec) {
      const now = Date.now();
      const cur = memoryHits.get(key);
      if (!cur || cur.resetAt <= now) {
        memoryHits.set(key, { count: 1, resetAt: now + windowSec * 1000 });
        return true;
      }
      cur.count += 1;
      return cur.count <= limit;
    },
  };
}

export function getStore(env: Env = process.env, fetchImpl?: typeof fetch): SubmissionStore | null {
  const up = upstashConfig(env);
  if (up) return upstashStore(up, fetchImpl);
  if (!isProductionLike(env)) return fileStore(path.join(process.cwd(), ".data"));
  return null;
}

/** Server-only bounded read. The caller must authenticate before invoking it. */
export async function listStoredInquiries(offset: number, count: number, env: Env = process.env): Promise<StoredRecord[]> {
  const cfg = upstashConfig(env);
  const start = Math.max(0, Math.min(MAX_RECORDS - 1, offset));
  const end = Math.min(MAX_RECORDS - 1, start + Math.max(1, Math.min(40, count)) - 1);
  let rows: string[];
  if (cfg) {
    const res = await fetch(cfg.url, {
      method: "POST",
      headers: { Authorization: `Bearer ${cfg.token}`, "Content-Type": "application/json" },
      body: JSON.stringify(["LRANGE", LIST_KEY, start, end]),
      cache: "no-store",
      signal: AbortSignal.timeout(4500),
    });
    if (!res.ok) throw new Error("Inquiry storage read failed");
    const out = await res.json() as { result?: unknown };
    if (!Array.isArray(out.result)) throw new Error("Invalid inquiry storage response");
    rows = out.result.filter((row): row is string => typeof row === "string");
  } else if (isProductionLike(env)) {
    throw new Error("Inquiry storage is not configured");
  } else {
    try {
      const { readFile } = await import("node:fs/promises");
      rows = (await readFile(path.join(process.cwd(), ".data", "brand-check.jsonl"), "utf8"))
        .split("\n").filter(Boolean).reverse().slice(start, end + 1);
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === "ENOENT") return [];
      throw error;
    }
  }
  return rows.flatMap((row) => {
    try {
      const item = JSON.parse(row) as StoredRecord;
      return typeof item?.id === "string" && typeof item.createdAt === "string" && typeof item.enc === "string" ? [item] : [];
    } catch { return []; }
  });
}

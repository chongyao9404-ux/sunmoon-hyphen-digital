import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { decryptJson, loadKey } from "@/lib/brand-check/crypto";
import { isProductionLike, LIST_KEY, type StoredRecord } from "@/lib/brand-check/store";

export interface Submission {
  id: string;
  createdAt: string;
  name?: string;
  storeName?: string;
  contact?: string;
  links?: string;
  needs?: string;
  interests?: string[];
}

type Env = Record<string, string | undefined>;

/**
 * 讀取「免費品牌健檢」表單資料（唯讀；資料仍加密存放於 Upstash，只在伺服器端解密顯示）。
 * 回傳 status 說明為何讀不到，不會丟出例外。
 */
export async function readSubmissions(limit = 100, env: Env = process.env): Promise<{ status: "ok" | "no-key" | "no-store" | "error"; rows: Submission[]; failed: number }> {
  const key = loadKey(env.BRAND_CHECK_ENCRYPTION_KEY) ?? (isProductionLike(env) ? null : Buffer.alloc(32, 7));
  if (!key) return { status: "no-key", rows: [], failed: 0 };
  const url = (env.UPSTASH_REDIS_REST_URL || env.KV_REST_API_URL)?.trim()?.replace(/\/+$/, "");
  const token = (env.UPSTASH_REDIS_REST_TOKEN || env.KV_REST_API_TOKEN)?.trim();
  let lines: string[];
  try {
    if (url?.startsWith("https://") && token) {
      const res = await fetch(`${url}/lrange/${encodeURIComponent(LIST_KEY)}/0/${limit - 1}`, {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
        signal: AbortSignal.timeout(8000),
      });
      if (!res.ok) return { status: "error", rows: [], failed: 0 };
      lines = ((await res.json()) as { result?: string[] }).result ?? [];
    } else if (!isProductionLike(env)) {
      const text = await readFile(path.join(process.cwd(), ".data", "brand-check.jsonl"), "utf8").catch(() => "");
      lines = text.split("\n").filter(Boolean).reverse().slice(0, limit);
    } else return { status: "no-store", rows: [], failed: 0 };
  } catch {
    return { status: "error", rows: [], failed: 0 };
  }
  const rows: Submission[] = [];
  let failed = 0;
  for (const line of lines) {
    try {
      const rec = JSON.parse(line) as StoredRecord;
      rows.push({ ...decryptJson<Omit<Submission, "id" | "createdAt">>(rec.enc, key), id: rec.id, createdAt: rec.createdAt });
    } catch {
      failed++;
    }
  }
  return { status: "ok", rows, failed };
}

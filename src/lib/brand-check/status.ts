import "server-only";
import { loadKey } from "./crypto";
import { hasUpstash, isProductionLike } from "./store";

type Env = Record<string, string | undefined>;

/**
 * 線上表單是否可以實際收件（於建置時判斷）。
 * - 本機開發：一律可用（寫入 .data/）。
 * - 正式環境：必須同時設定加密金鑰與 Upstash，否則表單會明確顯示「尚未開通」。
 */
export function isBrandCheckOnline(env: Env = process.env): boolean {
  if (!isProductionLike(env)) return true;
  if (env.VERCEL_ENV === "production" && env.BRAND_CHECK_PUBLIC_ENABLED !== "on") return false;
  return Boolean(loadKey(env.BRAND_CHECK_ENCRYPTION_KEY)) && hasUpstash(env);
}

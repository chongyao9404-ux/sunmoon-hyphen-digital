import "server-only";
import { headers } from "next/headers";

/** 取得用戶端 IP（Vercel 會設定 x-forwarded-for 第一段為真實 IP） */
export async function clientIp(): Promise<string | null> {
  const h = await headers();
  const xff = h.get("x-forwarded-for");
  if (xff) return xff.split(",")[0]!.trim();
  return h.get("x-real-ip");
}

export async function userAgent(): Promise<string> {
  const h = await headers();
  return (h.get("user-agent") ?? "").slice(0, 300);
}

/** 檢查請求來源與本站一致（Route Handler 的 CSRF 防護；Server Actions 由 Next.js 內建檢查） */
export function sameOrigin(req: Request): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return false;
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

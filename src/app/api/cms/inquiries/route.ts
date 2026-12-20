import { type NextRequest, NextResponse } from "next/server";
import { decryptJson, loadKey } from "@/lib/brand-check/crypto";
import { isProductionLike, listStoredInquiries } from "@/lib/brand-check/store";
import { SESSION, validSession } from "@/lib/cms/session";

export const runtime = "nodejs";
const HEADERS = { "Cache-Control":"private, no-store", "X-Robots-Tag":"noindex, nofollow", "Vary":"Cookie" };
const reply = (data: unknown, status = 200) => NextResponse.json(data,{ status, headers:HEADERS });

export async function GET(req: NextRequest) {
  const secret = process.env.CMS_ADMIN_TOKEN;
  if (process.env.CMS_ENABLED !== "on" || !secret || !/^[a-f0-9]{64}$/i.test(secret)) return reply({error:"收件清單尚未啟用。"},503);
  if (!validSession(req.cookies.get(SESSION)?.value ?? "",secret)) return reply({error:"請先登入 CMS。"},401);
  const key = loadKey(process.env.BRAND_CHECK_ENCRYPTION_KEY) ?? (isProductionLike() ? null : Buffer.alloc(32,7));
  if (!key) return reply({error:"申請資料的解密設定尚未完成。"},503);
  const value = Number(req.nextUrl.searchParams.get("offset") ?? 0);
  const start = Number.isSafeInteger(value) && value >= 0 && value < 5000 ? value : 0;
  try {
    const records = await listStoredInquiries(start,26);
    let unreadable = 0;
    const items = records.slice(0,25).flatMap((r) => {
      try {
        const data = decryptJson<Record<string,unknown>>(r.enc,key);
        const plain = (field: string) => typeof data[field] === "string" ? data[field] : "";
        return [{ id:r.id, createdAt:r.createdAt, name:plain("name"), storeName:plain("storeName"), contact:plain("contact"), links:plain("links"), needs:plain("needs"), interests:Array.isArray(data.interests) ? data.interests.filter((v):v is string=>typeof v==="string") : [] }];
      } catch { unreadable += 1; return []; }
    });
    return reply({ items, unreadable, hasMore:records.length > 25 });
  } catch { return reply({error:"暫時無法讀取收件資料，請稍後再試。"},503); }
}

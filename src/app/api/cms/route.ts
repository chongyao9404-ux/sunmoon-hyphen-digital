import { type NextRequest, NextResponse } from "next/server";
import { contentSchema } from "@/lib/cms/model";
import { getCmsStore } from "@/lib/cms/store";
import { MAX_AGE, SESSION, newSession, secureEqual, validSession } from "@/lib/cms/session";

export const runtime = "nodejs";
const headers = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow" };
const answer = (data: unknown, status = 200) => NextResponse.json(data, { headers, status });
function secret() { const s = process.env.CMS_ADMIN_TOKEN; return s && /^[a-f0-9]{64}$/i.test(s) ? s : null; }
function signedIn(req: NextRequest, key: string) { return validSession(req.cookies.get(SESSION)?.value ?? "", key); }

export async function GET(req: NextRequest) {
  const key = secret(), store = getCmsStore();
  if (!key || !store) return answer({ error: "後台尚未啟用。" }, 503);
  if (!signedIn(req, key)) return answer({ error: "請先登入。" }, 401);
  try { return answer((await store.read()).data); } catch { return answer({ error: "目前無法讀取資料，請稍後再試。" }, 503); }
}

export async function POST(req: NextRequest) {
  const key = secret(), store = getCmsStore();
  if (!key || !store) return answer({ error: "後台尚未啟用。" }, 503);
  const from = req.headers.get("origin");
  const host = req.headers.get("host");
  const proto = process.env.NODE_ENV === "development" && !process.env.VERCEL ? req.nextUrl.protocol : "https:";
  if (!from || from !== proto + "//" + host) return answer({ error: "來源不符。" }, 403);
  if (!req.headers.get("content-type")?.startsWith("application/json")) return answer({ error:"格式不符。" }, 415);
  try {
    const reader = req.body?.getReader();
    if (!reader) return answer({ error:"沒有內容。" }, 400);
    const decoder = new TextDecoder(); let text = "", bytes = 0;
    for (;;) {
      const chunk = await reader.read(); if (chunk.done) break;
      bytes += chunk.value.byteLength;
      if (bytes > 180_000) { await reader.cancel(); return answer({ error: "內容過大。" }, 413); }
      text += decoder.decode(chunk.value, {stream: true});
    }
    const input = JSON.parse(text + decoder.decode());
    if (input.action === "login") {
      if (typeof input.token !== "string" || input.token.length !== 64 || !secureEqual(input.token, key)) return answer({ error:"登入碼不正確。" }, 401);
      const res = answer({ ok: true });
      res.cookies.set(SESSION, newSession(key), { httpOnly: true, secure: proto === "https:", sameSite:"strict", path: "/", maxAge: MAX_AGE });
      return res;
    }
    if (input.action === "logout") {
      const res = answer({ ok: true });
      res.cookies.set(SESSION, "", { httpOnly: true, secure: proto === "https:", sameSite:"strict", path:"/", maxAge:0 });
      return res;
    }
    if (!signedIn(req, key)) return answer({ error: "請先登入。" }, 401);
    const parsed = contentSchema.safeParse(input.content);
    if (!parsed.success || !["draft","publish"].includes(input.action) || !Number.isSafeInteger(input.revision)) return answer({ error:"請檢查文章文字、圖片網址和欄位長度。" }, 400);
    const { raw, data } = await store.read();
    if (data.revision !== input.revision) return answer({ error:"內容已在另一個視窗更新，請重新載入。" }, 409);
    const next = { revision: data.revision + 1, draft: parsed.data, published: input.action === "publish" ? parsed.data : data.published };
    if (!await store.write(raw, next)) return answer({ error:"內容已在另一個視窗更新，請重新載入。" }, 409);
    return answer(next);
  } catch (error) {
    if (error instanceof SyntaxError) return answer({ error: "格式不符。" }, 400);
    return answer({ error:"未儲存成功，請稍後再試。" }, 503);
  }
}

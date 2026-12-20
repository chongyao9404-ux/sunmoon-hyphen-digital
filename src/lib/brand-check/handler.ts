import "server-only";
import { randomUUID } from "node:crypto";
import { inquiryTitle } from "./interests";
import { getInquiryNotifier } from "./notify";
import { encryptJson, hashIdentifier, loadKey } from "./crypto";
import { parseBrandCheck, type FieldErrors } from "./schema";
import { getStore, isProductionLike, type SubmissionStore } from "./store";

export type BrandCheckResponse =
  | { ok: true }
  | { ok: false; code: "INVALID"; message: string; errors: FieldErrors }
  | { ok: false; code: "RATE_LIMITED" | "FORBIDDEN" | "UNAVAILABLE" | "BAD_REQUEST"; message: string };

const MAX_BODY_BYTES = 16 * 1024;
const RATE = { perIpHour: 5, perIpDay: 12, globalDay: 500 };

/** 開發環境沒有設定金鑰時使用的固定金鑰（僅限本機，正式環境不會使用） */
const DEV_KEY = Buffer.alloc(32, 7);

const FALLBACK = "表單暫時無法送出，請直接來電或透過 LINE 與我們聯繫。";

type Env = Record<string, string | undefined>;

interface Deps {
  env?: Env;
  store?: SubmissionStore | null;
  now?: () => Date;
  notify?: ((submissionId: string) => Promise<void>) | null;
}

function json(body: BrandCheckResponse, status: number): Response {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

function clientIp(req: Request): string {
  // Vercel 會覆寫 x-real-ip / x-vercel-forwarded-for，使用者無法偽造
  const h = req.headers;
  return (
    h.get("x-vercel-forwarded-for")?.split(",")[0]?.trim() ||
    h.get("x-real-ip")?.trim() ||
    h.get("x-forwarded-for")?.split(",").at(-1)?.trim() ||
    "unknown"
  );
}

function sameOrigin(req: Request): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return false;
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

export async function handleBrandCheck(req: Request, deps: Deps = {}): Promise<Response> {
  const env = deps.env ?? process.env;
  const now = deps.now ?? (() => new Date());
  if (env.VERCEL_ENV === "production" && env.BRAND_CHECK_PUBLIC_ENABLED !== "on") {
    return json({ ok: false, code: "UNAVAILABLE", message: FALLBACK }, 503);
  }

  if (!sameOrigin(req)) return json({ ok: false, code: "FORBIDDEN", message: "請從本網站表單送出。" }, 403);

  const ctype = req.headers.get("content-type") ?? "";
  if (!ctype.includes("application/json")) {
    return json({ ok: false, code: "BAD_REQUEST", message: "資料格式錯誤。" }, 415);
  }
  const len = Number(req.headers.get("content-length") ?? "0");
  if (len > MAX_BODY_BYTES) return json({ ok: false, code: "BAD_REQUEST", message: "資料過長。" }, 413);

  let raw: string;
  try {
    raw = await req.text();
  } catch {
    return json({ ok: false, code: "BAD_REQUEST", message: "資料格式錯誤。" }, 400);
  }
  if (Buffer.byteLength(raw) > MAX_BODY_BYTES) {
    return json({ ok: false, code: "BAD_REQUEST", message: "資料過長。" }, 413);
  }
  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return json({ ok: false, code: "BAD_REQUEST", message: "資料格式錯誤。" }, 400);
  }

  const parsed = parseBrandCheck(body);
  if (!parsed.ok) {
    return json({ ok: false, code: "INVALID", message: "請確認標示的欄位。", errors: parsed.errors }, 422);
  }
  // 機器人填了陷阱欄位：回覆成功但不儲存
  if (parsed.bot) return json({ ok: true }, 200);

  const key = loadKey(env.BRAND_CHECK_ENCRYPTION_KEY) ?? (isProductionLike(env) ? null : DEV_KEY);
  const store = deps.store !== undefined ? deps.store : getStore(env);
  if (!key || !store) {
    console.error("[brand-check] 未設定加密金鑰或儲存服務，拒絕收件");
    return json({ ok: false, code: "UNAVAILABLE", message: FALLBACK }, 503);
  }

  const submissionId = randomUUID();
  try {
    const ipKey = hashIdentifier(clientIp(req), key);
    const day = now().toISOString().slice(0, 10);
    const allowed =
      (await store.hit(`ip:h:${ipKey}`, RATE.perIpHour, 3600)) &&
      (await store.hit(`ip:d:${ipKey}:${day}`, RATE.perIpDay, 86400)) &&
      (await store.hit(`all:d:${day}`, RATE.globalDay, 86400));
    if (!allowed) {
      return json(
        { ok: false, code: "RATE_LIMITED", message: "送出次數過多，請稍後再試，或直接來電／LINE 聯繫我們。" },
        429,
      );
    }

    const createdAt = now().toISOString();
    const record = {
      ...parsed.data,
      // 匯出時直接顯示服務名稱
      interests: parsed.data.interests.map(inquiryTitle),
      createdAt,
    };
    await store.save({ id: submissionId, createdAt, enc: encryptJson(record, key) });
  } catch (err) {
    // 不記錄任何個人資料，只記錄錯誤類型
    console.error("[brand-check] 儲存失敗", err instanceof Error ? err.message : "unknown");
    return json({ ok: false, code: "UNAVAILABLE", message: FALLBACK }, 503);
  }

  const notify = deps.notify === undefined ? getInquiryNotifier(env) : deps.notify;
  if (notify) {
    try { await notify(submissionId); }
    catch { console.error("[brand-check] 收件已保存；新申請通知未確認送出"); }
  } else if (env.BRAND_CHECK_NOTIFY_EMAIL === "on") {
    console.error("[brand-check] 收件已保存；新申請通知設定不完整");
  }
  return json({ ok: true }, 200);
}

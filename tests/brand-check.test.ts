import { describe, expect, it } from "vitest";
import { decryptJson, encryptJson, loadKey } from "@/lib/brand-check/crypto";
import { handleBrandCheck } from "@/lib/brand-check/handler";
import { parseBrandCheck } from "@/lib/brand-check/schema";
import type { StoredRecord, SubmissionStore } from "@/lib/brand-check/store";
import { getStore } from "@/lib/brand-check/store";

const KEY_B64 = Buffer.alloc(32, 1).toString("base64");
const KEY = loadKey(KEY_B64)!;

const valid = {
  name: "王小明",
  storeName: "日月咖啡",
  contact: "0912-345-678",
  links: "https://example.com",
  needs: "想讓更多人認識我們的店",
  consent: true,
  website: "",
};

function memStore(): SubmissionStore & { saved: StoredRecord[]; counts: Map<string, number> } {
  const saved: StoredRecord[] = [];
  const counts = new Map<string, number>();
  return {
    kind: "file",
    saved,
    counts,
    async save(r) {
      saved.push(r);
    },
    async hit(key, limit) {
      const n = (counts.get(key) ?? 0) + 1;
      counts.set(key, n);
      return n <= limit;
    },
  };
}

function req(body: unknown, headers: Record<string, string> = {}) {
  return new Request("https://sunmoon.test/api/brand-check", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      origin: "https://sunmoon.test",
      host: "sunmoon.test",
      "x-real-ip": "203.0.113.9",
      ...headers,
    },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

const prodEnv = { NODE_ENV: "production", BRAND_CHECK_ENCRYPTION_KEY: KEY_B64 };

describe("表單驗證", () => {
  it("接受合法資料並清除控制字元", () => {
    const r = parseBrandCheck({ ...valid, name: "  王小明\u0000  " });
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.data.name).toBe("王小明");
      expect(r.bot).toBe(false);
      expect(r.data).not.toHaveProperty("website");
    }
  });
  it("缺少必填欄位與未同意時回傳中文錯誤", () => {
    const r = parseBrandCheck({ ...valid, name: "", needs: "短", consent: false });
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.errors.name).toContain("姓名");
      expect(r.errors.needs).toContain("至少");
      expect(r.errors.consent).toBeTruthy();
    }
  });
  it("超過長度上限會被拒絕", () => {
    const r = parseBrandCheck({ ...valid, needs: "字".repeat(1501) });
    expect(r.ok).toBe(false);
  });
  it("想了解的服務只接受既有項目並去除重複", () => {
    const ok = parseBrandCheck({ ...valid, interests: ["geo", "geo", "video"] });
    expect(ok.ok && ok.data.interests).toEqual(["geo", "video"]);
    const bad = parseBrandCheck({ ...valid, interests: ["hack"] });
    expect(bad.ok).toBe(false);
    if (!bad.ok) expect(bad.errors.interests).toBeTruthy();
    const none = parseBrandCheck(valid);
    expect(none.ok && none.data.interests).toEqual([]);
  });
  it("陷阱欄位有值時標記為機器人", () => {
    const r = parseBrandCheck({ ...valid, website: "spam" });
    expect(r.ok && r.bot).toBe(true);
  });
});

describe("加密", () => {
  it("可加解密，且密文不含明文", () => {
    const enc = encryptJson(valid, KEY);
    expect(enc).not.toContain("王小明");
    expect(decryptJson(enc, KEY)).toEqual(valid);
  });
  it("金鑰錯誤無法解密", () => {
    const enc = encryptJson(valid, KEY);
    expect(() => decryptJson(enc, Buffer.alloc(32, 2))).toThrow();
  });
  it("金鑰長度不對視為未設定", () => {
    expect(loadKey(Buffer.alloc(16).toString("base64"))).toBeNull();
    expect(loadKey(undefined)).toBeNull();
  });
});

describe("收件 API", () => {
  it("正式環境沒有明確開通時不收件，即使金鑰和儲存已就緒", async () => {
    const store = memStore();
    expect((await handleBrandCheck(req(valid), {env:{...prodEnv,VERCEL_ENV:"production"},store})).status).toBe(503);
    expect(store.saved).toHaveLength(0);
    expect((await handleBrandCheck(req(valid), {env:{...prodEnv,VERCEL_ENV:"production",BRAND_CHECK_PUBLIC_ENABLED:"on"},store})).status).toBe(200);
    expect(store.saved).toHaveLength(1);
  });

  it("只有確認儲存成功才提醒；提醒失敗不影響已儲存的申請", async () => {
    const store = memStore();
    const attempts: string[] = [];
    const notify = async (id: string) => {
      expect(store.saved.map((record) => record.id)).toContain(id);
      attempts.push(id);
      throw Error("mock mail provider unavailable");
    };
    const deps = {env:prodEnv, store, notify};
    expect((await handleBrandCheck(req({ ...valid, consent:false }), deps)).status).toBe(422);
    expect((await handleBrandCheck(req({ ...valid, website:"bot" }), deps)).status).toBe(200);
    expect(attempts).toHaveLength(0);
    expect((await handleBrandCheck(req(valid), { ...deps, store:{ ...store, save:async()=>{throw Error("mock storage unavailable");} } })).status).toBe(503);
    expect(attempts).toHaveLength(0);
    expect((await handleBrandCheck(req(valid), deps)).status).toBe(200);
    expect(attempts).toHaveLength(1);
    expect(store.saved).toHaveLength(1);
  });

  it("合法送出：只儲存密文", async () => {
    const store = memStore();
    const res = await handleBrandCheck(req(valid), { env: prodEnv, store });
    expect(res.status).toBe(200);
    expect(store.saved).toHaveLength(1);
    const rec = store.saved[0];
    expect(JSON.stringify(rec)).not.toContain("王小明");
    expect(JSON.stringify(rec)).not.toContain("203.0.113.9");
    expect(decryptJson<typeof valid>(rec.enc, KEY).storeName).toBe("日月咖啡");
  });
  it("儲存時把服務代碼轉成名稱", async () => {
    const store = memStore();
    await handleBrandCheck(req({ ...valid, interests: ["geo", "social", "website-production"] }), { env: prodEnv, store });
    expect(decryptJson<{ interests: string[] }>(store.saved[0].enc, KEY).interests).toEqual([
      "GEO 與 AI 搜尋曝光",
      "社群廣告投放",
      "網頁製作",
    ]);
  });
  it("跨站送出被拒絕", async () => {
    const store = memStore();
    const res = await handleBrandCheck(req(valid, { origin: "https://evil.test" }), { env: prodEnv, store });
    expect(res.status).toBe(403);
    expect(store.saved).toHaveLength(0);
  });
  it("驗證失敗回傳 422 與欄位錯誤", async () => {
    const res = await handleBrandCheck(req({ ...valid, contact: "" }), { env: prodEnv, store: memStore() });
    expect(res.status).toBe(422);
    const body = await res.json();
    expect(body.errors.contact).toBeTruthy();
  });
  it("機器人回覆成功但不儲存", async () => {
    const store = memStore();
    const res = await handleBrandCheck(req({ ...valid, website: "x" }), { env: prodEnv, store });
    expect(res.status).toBe(200);
    expect(store.saved).toHaveLength(0);
  });
  it("同一來源每小時超過 5 次被限流", async () => {
    const store = memStore();
    const codes: number[] = [];
    for (let i = 0; i < 6; i++) codes.push((await handleBrandCheck(req(valid), { env: prodEnv, store })).status);
    expect(codes.slice(0, 5).every((c) => c === 200)).toBe(true);
    expect(codes[5]).toBe(429);
    expect(store.saved).toHaveLength(5);
  });
  it("正式環境缺少金鑰時拒絕收件（不會默默遺失）", async () => {
    const store = memStore();
    const res = await handleBrandCheck(req(valid), { env: { NODE_ENV: "production" }, store });
    expect(res.status).toBe(503);
    expect(store.saved).toHaveLength(0);
  });
  it("正式環境缺少儲存服務時拒絕收件", async () => {
    const res = await handleBrandCheck(req(valid), { env: prodEnv });
    expect(res.status).toBe(503);
  });
  it("儲存失敗回傳 503", async () => {
    const store = memStore();
    store.save = async () => {
      throw new Error("down");
    };
    const res = await handleBrandCheck(req(valid), { env: prodEnv, store });
    expect(res.status).toBe(503);
  });
  it("非 JSON 與過大內容被拒絕", async () => {
    const store = memStore();
    expect((await handleBrandCheck(req("not json"), { env: prodEnv, store })).status).toBe(400);
    expect((await handleBrandCheck(req("x".repeat(20000)), { env: prodEnv, store })).status).toBe(413);
  });
});

describe("表單開通狀態", () => {
  it("本機開發一律可用；正式環境需金鑰與 Upstash", async () => {
    const { isBrandCheckOnline } = await import("@/lib/brand-check/status");
    expect(isBrandCheckOnline({ NODE_ENV: "development" })).toBe(true);
    expect(isBrandCheckOnline({ NODE_ENV: "production" })).toBe(false);
    expect(isBrandCheckOnline({ VERCEL: "1", BRAND_CHECK_ENCRYPTION_KEY: KEY_B64 })).toBe(false);
    expect(
      isBrandCheckOnline({
        VERCEL: "1",
        BRAND_CHECK_ENCRYPTION_KEY: KEY_B64,
        UPSTASH_REDIS_REST_URL: "https://x.upstash.io",
        UPSTASH_REDIS_REST_TOKEN: "t",
      }),
    ).toBe(true);
  });
});

describe("儲存服務選擇", () => {
  it("正式環境未設定 Upstash 時不使用本機檔案", () => {
    expect(getStore({ NODE_ENV: "production" })).toBeNull();
    expect(getStore({ VERCEL: "1" })).toBeNull();
  });
  it("Upstash 必須是 https", () => {
    expect(getStore({ NODE_ENV: "production", UPSTASH_REDIS_REST_URL: "http://x", UPSTASH_REDIS_REST_TOKEN: "t" })).toBeNull();
    expect(getStore({ NODE_ENV: "production", KV_REST_API_URL: "https://x.upstash.io", KV_REST_API_TOKEN: "t" })?.kind).toBe("upstash");
  });
  it("Upstash 以 pipeline 寫入密文並計數", async () => {
    const calls: unknown[] = [];
    const fakeFetch = (async (_url: string, init: RequestInit) => {
      const cmds = JSON.parse(String(init.body)) as unknown[][];
      calls.push(cmds);
      return Response.json(cmds.map((c) => ({ result: c[0] === "INCR" ? 3 : 1 })));
    }) as unknown as typeof fetch;
    const s = getStore({ UPSTASH_REDIS_REST_URL: "https://x.upstash.io", UPSTASH_REDIS_REST_TOKEN: "t" }, fakeFetch)!;
    expect(await s.hit("k", 5, 60)).toBe(true);
    expect(await s.hit("k", 2, 60)).toBe(false);
    await s.save({ id: "1", createdAt: "now", enc: "v1.a.b.c" });
    expect(JSON.stringify(calls.at(-1))).toContain("LPUSH");
  });
});

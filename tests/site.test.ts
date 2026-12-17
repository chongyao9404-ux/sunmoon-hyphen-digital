import { describe, expect, it } from "vitest";
import { buildRobots, SEARCH_BOTS, TRAINING_BOTS } from "@/lib/crawlers";
import { DEFAULT_LINE_URL, resolveIndexable, resolveLine, resolveSiteUrl } from "@/lib/site";

describe("正式網址", () => {
  it("優先使用 SITE_URL，並去除路徑與結尾斜線", () => {
    expect(resolveSiteUrl({ SITE_URL: "https://www.sunmoon.example/abc/" })).toBe("https://www.sunmoon.example");
  });
  it("SITE_URL 不是 https 時改用 Vercel 正式網域", () => {
    expect(resolveSiteUrl({ SITE_URL: "http://bad.example", VERCEL_PROJECT_PRODUCTION_URL: "sunmoon-digital.vercel.app" })).toBe(
      "https://sunmoon-digital.vercel.app",
    );
  });
  it("都沒有設定時為本機網址", () => {
    expect(resolveSiteUrl({})).toBe("http://localhost:3000");
  });
});

describe("搜尋引擎收錄開關", () => {
  it("預設不收錄，正式環境設定 SITE_INDEXING=on 才收錄", () => {
    expect(resolveIndexable({})).toBe(false);
    expect(resolveIndexable({ SITE_INDEXING: "on" })).toBe(true);
    expect(resolveIndexable({ SITE_INDEXING: "on", VERCEL_ENV: "production" })).toBe(true);
  });
  it("預覽部署即使設定 on 也不收錄", () => {
    expect(resolveIndexable({ SITE_INDEXING: "on", VERCEL_ENV: "preview" })).toBe(false);
  });
});

describe("robots.txt", () => {
  it("上線前全面禁止", () => {
    const r = buildRobots({});
    expect(r.rules).toEqual([{ userAgent: "*", disallow: "/" }]);
  });
  it("上線後允許搜尋爬蟲（含 OAI-SearchBot），並指向正確網域的 sitemap", () => {
    const r = buildRobots({ SITE_INDEXING: "on", SITE_URL: "https://www.sunmoon.example" });
    const rules = Array.isArray(r.rules) ? r.rules : [r.rules];
    const search = rules.find((x) => Array.isArray(x.userAgent) && x.userAgent.includes("OAI-SearchBot"));
    expect(search?.allow).toBe("/");
    expect(SEARCH_BOTS).toEqual(expect.arrayContaining(["OAI-SearchBot", "Claude-SearchBot", "PerplexityBot", "Googlebot", "Bingbot", "Applebot"]));
    expect(r.sitemap).toBe("https://www.sunmoon.example/sitemap.xml");
  });
  it("預設封鎖訓練爬蟲，但不影響搜尋爬蟲", () => {
    const r = buildRobots({ SITE_INDEXING: "on" });
    const rules = Array.isArray(r.rules) ? r.rules : [r.rules];
    const training = rules.find((x) => Array.isArray(x.userAgent) && x.userAgent.includes("GPTBot"));
    const search = rules.find((x) => Array.isArray(x.userAgent) && x.userAgent.includes("OAI-SearchBot"));
    expect(training?.disallow).toBe("/");
    expect(search?.allow).toBe("/");
    expect(TRAINING_BOTS).not.toContain("OAI-SearchBot");
  });
});

describe("訓練爬蟲開關", () => {
  it("設定 AI_TRAINING=on 才允許訓練爬蟲", () => {
    const r = buildRobots({ SITE_INDEXING: "on", AI_TRAINING: "on" });
    const rules = Array.isArray(r.rules) ? r.rules : [r.rules];
    const training = rules.find((x) => Array.isArray(x.userAgent) && x.userAgent.includes("GPTBot"));
    expect(training?.allow).toBe("/");
    expect(training?.disallow).toEqual(["/api/", "/admin"]);
  });
});

describe("LINE 聯絡資訊", () => {
  it("預設使用暫用連結，且不標示為官方帳號", () => {
    const l = resolveLine({});
    expect(l?.url).toBe(DEFAULT_LINE_URL);
    expect(l?.official).toBe(false);
    expect(l?.label).toBe("LINE 諮詢");
    expect(l?.cta).not.toContain("官方帳號");
  });
  it("可用環境變數替換，確認後才標示為官方帳號", () => {
    const l = resolveLine({ NEXT_PUBLIC_LINE_URL: "https://lin.ee/abc123", NEXT_PUBLIC_LINE_OFFICIAL: "1" });
    expect(l?.url).toBe("https://lin.ee/abc123");
    expect(l?.label).toBe("LINE 官方帳號");
  });
  it("非 LINE 網域或非 https 的連結一律拒絕", () => {
    expect(resolveLine({ NEXT_PUBLIC_LINE_URL: "https://evil.example/line" })).toBeNull();
    expect(resolveLine({ NEXT_PUBLIC_LINE_URL: "http://line.me/ti/p/x" })).toBeNull();
    expect(resolveLine({ NEXT_PUBLIC_LINE_URL: "javascript:alert(1)" })).toBeNull();
  });
});

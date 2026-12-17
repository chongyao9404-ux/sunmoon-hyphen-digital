import { describe, expect, it } from "vitest";
import { hashPassword, passwordProblem, verifyPassword } from "@/lib/cms/crypto";
import { defaultEntries, defaultSingletons } from "@/lib/cms/defaults";
import { COLLECTIONS, SINGLETONS } from "@/lib/cms/fields";
import { fmtTaipei } from "@/lib/cms/format";
import { sniff } from "@/lib/cms/media";
import { isSafeLink, isSafeMediaUrl, isSafeVideoUrl, sanitizeRichText, validateContent } from "@/lib/cms/validate";

describe("富文本清理（XSS 防護）", () => {
  it("移除 script、事件屬性與 javascript: 連結", () => {
    const out = sanitizeRichText(`<p onclick="x()">嗨<script>alert(1)</script><a href="javascript:alert(1)">連結</a><img src=x onerror=alert(1)></p>`);
    expect(out).not.toMatch(/script|onclick|onerror|javascript:/i);
    expect(out).toContain("嗨");
  });
  it("外部連結自動加上 noopener", () => {
    expect(sanitizeRichText(`<a href="https://example.com">x</a>`)).toMatch(/rel="noopener noreferrer"/);
  });
  it("保留基本格式", () => {
    expect(sanitizeRichText("<h2>標題</h2><ul><li><strong>重點</strong></li></ul>")).toBe("<h2>標題</h2><ul><li><strong>重點</strong></li></ul>");
  });
});

describe("網址安全檢查", () => {
  it("連結", () => {
    expect(isSafeLink("/contact")).toBe(true);
    expect(isSafeLink("https://line.me/ti/p/x")).toBe(true);
    expect(isSafeLink("tel:+886909589030")).toBe(true);
    expect(isSafeLink("javascript:alert(1)")).toBe(false);
    expect(isSafeLink("//evil.example")).toBe(false);
    expect(isSafeLink("data:text/html,x")).toBe(false);
  });
  it("媒體與影片", () => {
    expect(isSafeMediaUrl("/brand/og-image.jpg")).toBe(true);
    expect(isSafeMediaUrl("javascript:x")).toBe(false);
    expect(isSafeVideoUrl("https://www.youtube.com/watch?v=dQw4w9WgXcQ")).toBe(true);
    expect(isSafeVideoUrl("https://evil.example/v.mp4")).toBe(false);
  });
});

describe("內容驗證", () => {
  const service = COLLECTIONS.find((c) => c.key === "service")!;
  it("必填欄位缺少時拒絕", () => {
    expect(() => validateContent(service.fields, { title: "" })).toThrow();
  });
  it("所有內建內容都能通過驗證（內容移轉）", () => {
    for (const e of defaultEntries()) {
      const def = COLLECTIONS.find((c) => c.key === e.collection)!;
      expect(() => validateContent(def.fields, e.data), `${e.collection}/${e.slug}`).not.toThrow();
    }
    for (const [key, s] of Object.entries(defaultSingletons())) {
      const def = SINGLETONS.find((d) => d.key === key)!;
      expect(() => validateContent(def.fields, s.data), key).not.toThrow();
    }
  });
  it("八大服務為使用者指定的新清單", () => {
    const titles = defaultEntries()
      .filter((e) => e.collection === "service" && e.published)
      .map((e) => e.title);
    expect(titles).toEqual(["市場分析", "品牌設計", "網路推廣", "AI 搜尋優化", "GEO 生成式引擎優化", "廣告投放", "網站設計", "AI 顧問"]);
  });
  it("預設維持禁止收錄與停用表單管理", () => {
    const s = Object.fromEntries(Object.entries(defaultSingletons()).map(([k, x]) => [k, x.data])) as Record<string, Record<string, unknown>>;
    expect(s.seo.indexingRequested).toBe(false);
    expect(s.geo.aiTrainingRequested).toBe(false);
    expect((s.operations.forms as { adminEnabled: boolean }).adminEnabled).toBe(false);
  });
});

describe("密碼", () => {
  it("雜湊與驗證", async () => {
    const h = await hashPassword("Abcdefg12345");
    expect(h).not.toContain("Abcdefg12345");
    expect(await verifyPassword("Abcdefg12345", h)).toBe(true);
    expect(await verifyPassword("wrong", h)).toBe(false);
  });
  it("強度規則", () => {
    expect(passwordProblem("short1")).toBeTruthy();
    expect(passwordProblem("onlyletterslong")).toBeTruthy();
    expect(passwordProblem("Letters12345")).toBeNull();
  });
});

describe("上傳檔案格式判斷（不信任副檔名）", () => {
  it("辨識 PNG／JPEG，拒絕 HTML 與 SVG", () => {
    expect(sniff(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]))?.mime).toBe("image/png");
    expect(sniff(Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0, 0, 0, 0, 0]))?.mime).toBe("image/jpeg");
    expect(sniff(Buffer.from("<html><script>alert(1)</script></html>"))).toBeNull();
    expect(sniff(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"><script/></svg>'))).toBeNull();
  });
});

describe("時間格式", () => {
  it("固定輸出台灣時間", () => {
    expect(fmtTaipei("2026-12-17T15:04:00Z")).toBe("2026/12/17 23:04");
  });
});

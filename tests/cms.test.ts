import { describe, expect, it } from "vitest";
import { contentSchema, emptyContent } from "@/lib/cms/model";
import { MAX_AGE, newSession, secureEqual, validSession } from "@/lib/cms/session";

describe("CMS", () => {
  it("expires sessions and rejects a different signing secret", () => {
    const key = "a".repeat(64), now = 1_800_000_000_000;
    const session = newSession(key, now);
    expect(validSession(session, key, now)).toBe(true);
    expect(validSession(session, "b".repeat(64), now)).toBe(false);
    expect(validSession(session, key, now + MAX_AGE * 1000)).toBe(false);
    expect(validSession(session + "x", key, now)).toBe(false);
    expect(secureEqual("short", key)).toBe(false);
  });
  it("accepts HTTPS images and rejects executable URLs and embedded credentials", () => {
    expect(contentSchema.safeParse({...emptyContent,imageUrl:"https://example.com/photo.png"}).success).toBe(true);
    for (const imageUrl of ["javascript:alert(1)","http://example.com/pic","https://u:p@example.com/pic","data:image/svg+xml,test"]) {
      expect(contentSchema.safeParse({...emptyContent,imageUrl}).success).toBe(false);
    }
  });
  it("limits article count and requires both fields", () => {
    const article = {title:"一篇文章",body:"內文",imageUrl:"",imageAlt:""};
    expect(contentSchema.safeParse({...emptyContent,articles:[article]}).success).toBe(true);
    expect(contentSchema.safeParse({...emptyContent,articles:[{...article,body:"  "}]}).success).toBe(false);
    expect(contentSchema.safeParse({...emptyContent,articles:Array(13).fill(article)}).success).toBe(false);
  });
});

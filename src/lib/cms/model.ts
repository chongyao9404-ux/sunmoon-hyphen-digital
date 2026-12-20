import { z } from "zod";

const plain = (max: number) => z.string().trim().max(max);
const imageUrl = plain(500).refine((value) => {
  if (!value) return true;
  try { const u = new URL(value); return u.protocol === "https:" && !u.username && !u.password; } catch { return false; }
}, "圖片請填公開的 HTTPS 網址");

export const contentSchema = z.object({
  title: plain(96),
  lead: plain(360),
  imageUrl,
  imageAlt: plain(100),
  services: z.tuple([plain(220), plain(220), plain(220)]),
  articles: z.array(z.object({ title: plain(96).min(1), body: plain(3500).min(1), imageUrl, imageAlt: plain(100) })).max(12),
});

export type Content = z.infer<typeof contentSchema>;
export const emptyContent: Content = { title: "", lead: "", imageUrl: "", imageAlt: "", services: ["", "", ""], articles: [] };
export const snapshotSchema = z.object({ revision: z.number().int().nonnegative(), draft: contentSchema, published: contentSchema });
export type Snapshot = z.infer<typeof snapshotSchema>;
export const initialSnapshot: Snapshot = { revision: 0, draft: emptyContent, published: emptyContent };

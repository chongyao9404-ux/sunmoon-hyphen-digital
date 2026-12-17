import "server-only";
import type { Metadata } from "next";
import { Fragment, type ReactNode } from "react";
import { absoluteUrl, resolveIndexable, resolveLine, type LineContact } from "../site";
import type { Seo, SiteData } from "./site-data";

/**
 * 把文字中的 **重點** 轉成強調樣式（後台說明：用兩個星號包住要強調的文字）。
 * mode="gold"：金色漸層（標題）；mode="strong"：粗體（內文）。不使用 HTML，避免 XSS。
 */
export function marks(text: string, mode: "gold" | "strong" = "gold"): ReactNode {
  const parts = text.split(/\*\*(.+?)\*\*/g);
  if (parts.length === 1) return text;
  return parts.map((p, i) =>
    i % 2 === 1 ? (
      mode === "gold" ? (
        <span key={i} className="gold-grad">
          {p}
        </span>
      ) : (
        <strong key={i}>{p}</strong>
      )
    ) : (
      <Fragment key={i}>{p}</Fragment>
    ),
  );
}

/** 標題中指定的文字以金色顯示（例如服務名稱中的「AI 搜尋曝光」） */
export function highlight(title: string, hl: string): ReactNode {
  if (!hl || !title.includes(hl)) return title;
  const i = title.indexOf(hl);
  return (
    <>
      {title.slice(0, i)}
      <span className="gold-grad">{hl}</span>
      {title.slice(i + hl.length)}
    </>
  );
}

export function lineContact(data: SiteData): LineContact | null {
  return resolveLine({ NEXT_PUBLIC_LINE_URL: data.contact.lineUrl, NEXT_PUBLIC_LINE_OFFICIAL: data.contact.lineOfficial ? "1" : "" });
}

export function lineHref(data: SiteData): string {
  return lineContact(data)?.url ?? "/contact#line";
}

export function sameAs(data: SiteData): string[] {
  return data.social.links.filter((l) => l.sameAs && /^https:\/\//.test(l.url)).map((l) => l.url);
}

/**
 * 是否允許搜尋引擎收錄：必須「正式環境 + SITE_INDEXING=on（網站擁有者在 Vercel 設定）」
 * 且「後台申請開放收錄」兩者同時成立。任一方未開啟都維持 noindex。
 */
export function indexable(data: SiteData): boolean {
  return resolveIndexable() && data.seo.indexingRequested === true;
}

/** 各頁 metadata：後台 SEO 設定優先，未填時使用頁面預設值 */
export function pageMeta(
  data: SiteData,
  path: string,
  title: string,
  description: string,
  seo?: Partial<Seo> | null,
  opts: { noindex?: boolean; type?: "website" | "article" } = {},
): Metadata {
  const t = seo?.title?.trim() || title;
  const d = seo?.description?.trim() || description || data.seo.description;
  const img = seo?.ogImage ?? data.seo.ogImage;
  const canonical = seo?.canonical?.trim() || path;
  const noindex = opts.noindex || seo?.noindex === true;
  return {
    title: t,
    description: d,
    alternates: { canonical },
    openGraph: {
      type: opts.type ?? "website",
      locale: "zh_TW",
      siteName: `${data.site.name} ${data.site.nameEn}`,
      title: `${seo?.ogTitle?.trim() || t}｜${data.site.name}`,
      description: d,
      url: path,
      ...(img ? { images: [{ url: img.url, ...(img.width ? { width: img.width } : {}), ...(img.height ? { height: img.height } : {}), alt: img.alt || data.site.name }] } : {}),
    },
    ...(noindex ? { robots: { index: false, follow: true } } : {}),
  };
}

export { absoluteUrl };

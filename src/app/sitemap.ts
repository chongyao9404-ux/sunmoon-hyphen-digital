import type { MetadataRoute } from "next";
import { getPosts, getSiteData } from "@/lib/cms/site-data";
import { absoluteUrl } from "@/lib/site";

export const revalidate = 300;

/** sitemap.xml：只列出已發布、允許收錄的頁面（後台 SEO 設定可關閉個別頁面或整份 sitemap） */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const data = await getSiteData();
  if (!data.seo.includeSitemap) return [];
  const last = data.site.lastUpdated;
  const pages = data.pages as Record<string, { seo?: { noindex?: boolean } }>;
  const posts = await getPosts();
  const realCases = data.cases.filter((c) => !c.placeholder && !c.seo.noindex);
  const out: MetadataRoute.Sitemap = [
    { url: absoluteUrl("/"), lastModified: last, priority: 1 },
    ...(data.about && !(data.about.seo as { noindex?: boolean })?.noindex ? [{ url: absoluteUrl("/about"), lastModified: last, priority: 0.7 }] : []),
    ...data.services.filter((s) => !s.seo.noindex).map((s) => ({ url: absoluteUrl(s.path), lastModified: s.updatedAt.slice(0, 10), priority: s.featured ? 0.9 : 0.8 })),
    ...(!pages.brandCheck?.seo?.noindex ? [{ url: absoluteUrl("/brand-check"), lastModified: last, priority: 0.8 }] : []),
    ...(realCases.length && !pages.cases?.seo?.noindex ? [{ url: absoluteUrl("/cases"), lastModified: last, priority: 0.7 }] : []),
    ...realCases.map((c) => ({ url: absoluteUrl(`/cases/${c.slug}`), lastModified: c.updatedAt.slice(0, 10), priority: 0.6 })),
    ...(posts.length && !pages.news?.seo?.noindex ? [{ url: absoluteUrl("/news"), lastModified: posts[0].publishedAt.slice(0, 10), priority: 0.7 }] : []),
    ...posts.filter((p) => !p.seo.noindex).map((p) => ({ url: absoluteUrl(`/news/${p.slug}`), lastModified: p.updatedAt.slice(0, 10), priority: 0.6 })),
    ...(!pages.faq?.seo?.noindex ? [{ url: absoluteUrl("/faq"), lastModified: last, priority: 0.7 }] : []),
    ...(!pages.contact?.seo?.noindex ? [{ url: absoluteUrl("/contact"), lastModified: last, priority: 0.7 }] : []),
    { url: absoluteUrl("/privacy"), lastModified: last, priority: 0.3 },
  ];
  return out;
}

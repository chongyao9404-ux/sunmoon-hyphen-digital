import type { Metadata } from "next";
import Link from "next/link";
import { CmsImage, CtaBand, JsonLd, PageHero, breadcrumbLd } from "@/components/ui";
import { getPosts, getSiteData } from "@/lib/cms/site-data";
import { pageMeta } from "@/lib/cms/view";

export const revalidate = 60;

type Head = { kicker: string; title: string; lead: string; seo: Parameters<typeof pageMeta>[4] };
import { CATEGORY_LABEL } from "@/lib/cms/labels";

export async function generateMetadata(): Promise<Metadata> {
  const data = await getSiteData();
  const p = data.pages.news as Head;
  const posts = await getPosts();
  return pageMeta(data, "/news", p.title, p.lead, p.seo, { noindex: posts.length === 0 });
}

function fmt(d: string) {
  return new Date(d).toLocaleDateString("zh-TW", { year: "numeric", month: "2-digit", day: "2-digit", timeZone: "Asia/Taipei" });
}

export default async function NewsPage() {
  const data = await getSiteData();
  const p = data.pages.news as Head;
  const posts = await getPosts();
  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: p.title, path: "/news" }])} />
      <PageHero kicker={p.kicker} title={p.title} lead={p.lead} crumbs={[{ name: p.title, path: "/news" }]} />
      <section className="section">
        <div className="container">
          {posts.length ? (
            <ul className="post-grid">
              {posts.map((post) => (
                <li key={post.id} className="card post-card">
                  <Link href={`/news/${post.slug}`} className="post-link">
                    {post.cover ? (
                      <CmsImage image={post.cover} className="post-thumb" sizes="(max-width: 900px) 100vw, 380px" />
                    ) : (
                      <div className="post-thumb post-thumb-empty" aria-hidden="true">
                        SUNMOON
                      </div>
                    )}
                    <div className="post-body">
                      <p className="post-meta">
                        <span className="case-tag">{CATEGORY_LABEL[post.category] ?? "最新消息"}</span>
                        <time dateTime={post.publishedAt}>{fmt(post.publishedAt)}</time>
                      </p>
                      <h2 className="h3">{post.title}</h2>
                      {post.excerpt ? <p>{post.excerpt}</p> : null}
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="notice" role="note">
              <span>目前還沒有最新消息，歡迎稍後再回來看看。</span>
            </p>
          )}
        </div>
      </section>
      <CtaBand />
    </>
  );
}

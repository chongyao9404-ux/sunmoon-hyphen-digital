import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CmsImage, CtaBand, JsonLd, PageHero, RichText, breadcrumbLd } from "@/components/ui";
import { getPost, getPosts, getSiteData } from "@/lib/cms/site-data";
import { absoluteUrl, pageMeta } from "@/lib/cms/view";
import { CATEGORY_LABEL } from "@/lib/cms/labels";

export const revalidate = 60;
export const dynamicParams = true;

export async function generateStaticParams() {
  return (await getPosts()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/news/[slug]">): Promise<Metadata> {
  const post = await getPost((await params).slug);
  if (!post) return {};
  const data = await getSiteData();
  return pageMeta(data, `/news/${post.slug}`, post.title, post.excerpt, { ...post.seo, ogImage: post.seo.ogImage ?? post.cover }, { type: "article" });
}

export default async function PostPage({ params }: PageProps<"/news/[slug]">) {
  const post = await getPost((await params).slug);
  if (!post) notFound();
  const data = await getSiteData();
  const newsTitle = String((data.pages.news as { title?: string }).title ?? "最新消息");
  const date = new Date(post.publishedAt);
  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: newsTitle, path: "/news" }, { name: post.title, path: `/news/${post.slug}` }])} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": post.category === "article" ? "Article" : "NewsArticle",
          headline: post.title,
          description: post.excerpt,
          datePublished: post.publishedAt,
          dateModified: post.updatedAt,
          url: absoluteUrl(`/news/${post.slug}`),
          ...(post.cover ? { image: [post.cover.url] } : {}),
          author: post.author ? { "@type": "Person", name: post.author } : { "@id": absoluteUrl("/#org") },
          publisher: { "@id": absoluteUrl("/#org") },
        }}
      />
      <PageHero
        kicker={CATEGORY_LABEL[post.category] ?? "NEWS"}
        title={post.title}
        lead={
          <>
            <time dateTime={post.publishedAt}>{date.toLocaleDateString("zh-TW", { year: "numeric", month: "long", day: "numeric", timeZone: "Asia/Taipei" })}</time>
            {post.author ? `・${post.author}` : ""}
          </>
        }
        crumbs={[
          { name: newsTitle, path: "/news" },
          { name: post.title, path: `/news/${post.slug}` },
        ]}
      />
      <section className="section">
        <article className="container narrow article">
          <CmsImage image={post.cover} className="article-cover" priority sizes="(max-width: 900px) 100vw, 860px" />
          {post.excerpt ? <p className="article-lead">{post.excerpt}</p> : null}
          <RichText html={post.body} />
          <p className="mt">
            <Link href="/news" className="text-link">
              ← 回到{newsTitle}
            </Link>
          </p>
        </article>
      </section>
      <CtaBand />
    </>
  );
}

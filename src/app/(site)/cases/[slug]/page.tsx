import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CheckList, CmsImage, CtaBand, JsonLd, PageHero, RichText, SectionHead, VideoEmbed, breadcrumbLd } from "@/components/ui";
import { getSiteData } from "@/lib/cms/site-data";
import { absoluteUrl, pageMeta } from "@/lib/cms/view";

export const revalidate = 60;
export const dynamicParams = true;

export async function generateStaticParams() {
  return (await getSiteData()).cases.filter((c) => !c.placeholder && c.slug).map((c) => ({ slug: c.slug }));
}

async function find(slug: string) {
  const data = await getSiteData();
  const c = data.cases.find((x) => x.slug === slug && !x.placeholder);
  return { data, c };
}

export async function generateMetadata({ params }: PageProps<"/cases/[slug]">): Promise<Metadata> {
  const { data, c } = await find((await params).slug);
  if (!c) return {};
  return pageMeta(data, `/cases/${c.slug}`, c.title, c.summary, { ...c.seo, ogImage: c.seo.ogImage ?? c.cover }, { type: "article" });
}

export default async function CasePage({ params }: PageProps<"/cases/[slug]">) {
  const { data, c } = await find((await params).slug);
  if (!c) notFound();
  const casesTitle = String((data.pages.cases as { title?: string }).title ?? "客戶案例");
  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: casesTitle, path: "/cases" }, { name: c.title, path: `/cases/${c.slug}` }])} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CreativeWork",
          name: c.title,
          description: c.summary,
          url: absoluteUrl(`/cases/${c.slug}`),
          creator: { "@id": absoluteUrl("/#org") },
          ...(c.cover ? { image: c.cover.url } : {}),
        }}
      />
      <PageHero
        kicker={c.industry || "CASE STUDY"}
        title={c.title}
        lead={c.summary}
        crumbs={[
          { name: casesTitle, path: "/cases" },
          { name: c.title, path: `/cases/${c.slug}` },
        ]}
      />
      <section className="section">
        <div className="container narrow article">
          <CmsImage image={c.cover} className="article-cover" priority sizes="(max-width: 900px) 100vw, 860px" />
          <VideoEmbed video={c.video} />
          <RichText html={c.body} />
          {c.results.length ? (
            <div className="mt">
              <SectionHead kicker="RESULTS" title="成果重點" />
              <CheckList items={c.results} />
              <p className="field-hint mt">成果依個案實際狀況呈現，不代表其他品牌可獲得相同結果。</p>
            </div>
          ) : null}
          {c.gallery.length ? (
            <ul className="gallery">
              {c.gallery.map((g, i) =>
                g.image ? (
                  <li key={i}>
                    <figure>
                      <CmsImage image={g.image} sizes="(max-width: 900px) 100vw, 420px" />
                      {g.caption ? <figcaption>{g.caption}</figcaption> : null}
                    </figure>
                  </li>
                ) : null,
              )}
            </ul>
          ) : null}
        </div>
      </section>
      <CtaBand title="想了解我們能為您做什麼？" />
    </>
  );
}

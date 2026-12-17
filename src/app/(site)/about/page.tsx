import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Icon } from "@/components/Icon";
import { serviceIcon } from "@/components/ServicePage";
import { CmsImage, CtaBand, JsonLd, PageHero, RichText, SectionHead, VideoEmbed, breadcrumbLd } from "@/components/ui";
import { getSiteData, type Seo } from "@/lib/cms/site-data";
import type { ImageValue, VideoValue } from "@/lib/cms/fields";
import { absoluteUrl, pageMeta } from "@/lib/cms/view";

export const revalidate = 60;

type About = { kicker: string; title: string; lead: string; image: ImageValue | null; body: string; values: { icon: string; title: string; text: string }[]; video: VideoValue | null; seo: Seo };

export async function generateMetadata(): Promise<Metadata> {
  const data = await getSiteData();
  if (!data.about) return {};
  const a = data.about as unknown as About;
  return pageMeta(data, "/about", a.title, a.lead, a.seo);
}

export default async function AboutPage() {
  const data = await getSiteData();
  if (!data.about) notFound();
  const a = data.about as unknown as About;
  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: a.title, path: "/about" }])} />
      <JsonLd data={{ "@context": "https://schema.org", "@type": "AboutPage", name: a.title, url: absoluteUrl("/about"), about: { "@id": absoluteUrl("/#org") } }} />
      <PageHero kicker={a.kicker} title={a.title} lead={a.lead} crumbs={[{ name: a.title, path: "/about" }]} />
      <section className="section">
        <div className="container narrow article">
          <CmsImage image={a.image} className="article-cover" priority sizes="(max-width: 900px) 100vw, 860px" />
          <RichText html={a.body} />
          <VideoEmbed video={a.video} />
        </div>
      </section>
      {a.values.length ? (
        <section className="section section-alt" aria-labelledby="values-title">
          <div className="container">
            <SectionHead kicker="OUR VALUES" title="我們的理念" id="values-title" />
            <ul className="why-grid">
              {a.values.map((v) => (
                <li key={v.title} className="why-card">
                  <span className="icon-ring">
                    <Icon name={serviceIcon(v.icon)} />
                  </span>
                  <h3>{v.title}</h3>
                  <p>{v.text}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}
      <CtaBand />
    </>
  );
}

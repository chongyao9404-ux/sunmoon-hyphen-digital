import type { Metadata } from "next";
import { CtaBand, DataBasisNote, FaqList, JsonLd, PageHero, breadcrumbLd, faqLd } from "@/components/ui";
import { getSiteData } from "@/lib/cms/site-data";
import { pageMeta } from "@/lib/cms/view";

export const revalidate = 60;

type Head = { kicker: string; title: string; lead: string; seo?: never };

export async function generateMetadata(): Promise<Metadata> {
  const data = await getSiteData();
  const p = data.pages.faq as Head & { seo: Parameters<typeof pageMeta>[4] };
  return pageMeta(data, "/faq", p.title, p.lead, p.seo);
}

export default async function FaqPage() {
  const data = await getSiteData();
  const p = data.pages.faq as Head;
  return (
    <>
      {data.faqs.length ? <JsonLd data={faqLd(data.faqs)} /> : null}
      <JsonLd data={breadcrumbLd([{ name: p.title, path: "/faq" }])} />
      <PageHero kicker={p.kicker} title={p.title} lead={p.lead} crumbs={[{ name: p.title, path: "/faq" }]} />
      <section className="section">
        <div className="container narrow">
          <FaqList faqs={data.faqs} openFirst />
          <DataBasisNote className="mt" />
        </div>
      </section>
      <CtaBand />
    </>
  );
}

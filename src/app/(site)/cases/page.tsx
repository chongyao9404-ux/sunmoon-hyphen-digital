import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/Icon";
import { CmsImage, CtaBand, JsonLd, PageHero, breadcrumbLd } from "@/components/ui";
import { getSiteData } from "@/lib/cms/site-data";
import { pageMeta } from "@/lib/cms/view";

export const revalidate = 60;

type Head = { kicker: string; title: string; lead: string; notice: string; seo: Parameters<typeof pageMeta>[4] };

export async function generateMetadata(): Promise<Metadata> {
  const data = await getSiteData();
  const p = data.pages.cases as Head;
  // 尚未有任何正式案例時，不讓搜尋引擎收錄佔位內容
  const hasReal = data.cases.some((c) => !c.placeholder);
  return pageMeta(data, "/cases", p.title, p.lead, p.seo, { noindex: !hasReal });
}

export default async function CasesPage() {
  const data = await getSiteData();
  const p = data.pages.cases as Head;
  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: p.title, path: "/cases" }])} />
      <PageHero kicker={p.kicker} title={p.title} lead={p.lead} crumbs={[{ name: p.title, path: "/cases" }]} />
      <section className="section">
        <div className="container">
          {p.notice ? (
            <p className="notice" role="note">
              <Icon name="shield" />
              <span>{p.notice}</span>
            </p>
          ) : null}
          <ul className="case-grid">
            {data.cases.map((c) => (
              <li key={c.id} className="card case-card">
                {c.cover && !c.placeholder ? (
                  <CmsImage image={c.cover} className="case-thumb case-thumb-img" sizes="(max-width: 900px) 100vw, 380px" />
                ) : (
                  <div className="case-thumb" aria-hidden="true">
                    COMING SOON
                  </div>
                )}
                <div className="case-body">
                  {c.industry ? <span className="case-tag">{c.industry}</span> : null}
                  <h2 className="h3">{c.placeholder ? c.title : <Link href={`/cases/${c.slug}`}>{c.title}</Link>}</h2>
                  <p>{c.summary}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <CtaBand title="想了解我們能為您做什麼？" />
    </>
  );
}

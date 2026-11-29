import Link from "next/link";
import type { ReactNode } from "react";
import { SERVICES, SERVICE_ORDER, type ServiceDetail } from "@/lib/content";
import { absoluteUrl, SITE } from "@/lib/site";
import { Icon, type IconName } from "./Icon";
import { breadcrumbLd, CheckList, CtaBand, DataBasisNote, JsonLd, PageHero, SectionHead } from "./ui";

const ICON_BY_SLUG: Record<string, IconName> = {
  "/geo-ai-search": "ai",
  "/consulting": "consulting",
  "/market-research": "research",
  "/ad-design": "design",
  "/performance": "performance",
};

/** 服務頁共用版型：痛點 → 做法 → 交付內容 → 資料基礎說明 → 其他服務 → CTA */
export function ServicePage({
  service,
  kicker,
  heroTitle,
  before,
  after,
}: {
  service: ServiceDetail;
  kicker: string;
  heroTitle?: ReactNode;
  before?: ReactNode;
  after?: ReactNode;
}) {
  const others = SERVICE_ORDER.map((k) => SERVICES[k]).filter((s) => s.slug !== service.slug);
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Service",
          name: service.title,
          description: service.lead,
          url: absoluteUrl(service.slug),
          provider: { "@id": absoluteUrl("/#org") },
          areaServed: SITE.areaServed,
        }}
      />
      <JsonLd data={breadcrumbLd([{ name: service.title, path: service.slug }])} />

      <PageHero kicker={kicker} title={heroTitle ?? service.title} lead={service.lead} crumbs={[{ name: service.title, path: service.slug }]}>
        <div className="btn-row">
          <Link href="/brand-check" className="btn btn-gold">
            申請免費品牌健檢
          </Link>
          <Link href="/contact" className="btn btn-ghost">
            立即諮詢
          </Link>
        </div>
      </PageHero>

      {before}

      <section className="section" aria-labelledby="pains-title">
        <div className="container">
          <SectionHead kicker="CHALLENGES" title="您是否也遇到這些狀況？" id="pains-title" />
          <ul className="pain-grid">
            {service.pains.map((p) => (
              <li key={p}>
                <span className="pain-mark" aria-hidden="true">?</span>
                {p}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section section-alt" aria-labelledby="approach-title">
        <div className="container">
          <SectionHead kicker="OUR APPROACH" title="我們的做法" id="approach-title" />
          <ol className="approach-grid">
            {service.approach.map((a, i) => (
              <li key={a.title} className="card">
                <span className="approach-no">{String(i + 1).padStart(2, "0")}</span>
                <h3>{a.title}</h3>
                <p>{a.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section" aria-labelledby="deliver-title">
        <div className="container split">
          <div>
            <SectionHead kicker="DELIVERABLES" title="您會得到" id="deliver-title" />
            <CheckList items={service.deliverables} />
          </div>
          <DataBasisNote />
        </div>
      </section>

      {after}

      <section className="section section-alt" aria-labelledby="others-title">
        <div className="container">
          <SectionHead kicker="MORE SERVICES" title="其他服務" id="others-title" />
          <div className="service-grid compact">
            {others.map((s) => (
              <Link key={s.slug} href={s.slug} className="service-card">
                <span className="icon-ring">
                  <Icon name={ICON_BY_SLUG[s.slug]} />
                </span>
                <span className="service-card-title">{s.title}</span>
                <span className="service-card-text">{s.short}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <CtaBand />
    </>
  );
}

export { ICON_BY_SLUG };

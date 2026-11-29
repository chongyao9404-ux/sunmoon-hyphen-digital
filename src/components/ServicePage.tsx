import Link from "next/link";
import type { ReactNode } from "react";
import { SERVICES, SERVICE_ORDER, type Faq, type ServiceDetail, type ServiceKey } from "@/lib/content";
import { absoluteUrl, SITE } from "@/lib/site";
import { Icon, type IconName } from "./Icon";
import { breadcrumbLd, CheckList, CtaBand, DataBasisNote, faqLd, FaqList, JsonLd, PageHero, SectionHead } from "./ui";

export const SERVICE_ICON: Record<ServiceKey, IconName> = {
  geo: "ai",
  consulting: "consulting",
  research: "research",
  brand: "brand",
  design: "design",
  video: "video",
  social: "social",
  performance: "performance",
};

/** 服務頁共用版型：痛點 → 做法 → 交付內容 → 資料基礎說明 → 常見問題 → 其他服務 → CTA */
export function ServicePage({
  service,
  kicker,
  heroTitle,
  before,
  after,
  extraFaqs = [],
}: {
  service: ServiceDetail;
  kicker: string;
  heroTitle?: ReactNode;
  before?: ReactNode;
  after?: ReactNode;
  /** 附加在服務專屬問答之後的共用問答 */
  extraFaqs?: Faq[];
}) {
  const others = SERVICE_ORDER.map((k) => SERVICES[k]).filter((s) => s.slug !== service.slug);
  const faqs = [...(service.faqs ?? []), ...extraFaqs];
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
      {faqs.length ? <JsonLd data={faqLd(faqs)} /> : null}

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

      {faqs.length ? (
        <section className="section" aria-labelledby="svc-faq-title">
          <div className="container narrow">
            <SectionHead kicker="FAQ" title={`${service.title}常見問題`} id="svc-faq-title" />
            <FaqList faqs={faqs} />
          </div>
        </section>
      ) : null}

      <section className="section section-alt" aria-labelledby="others-title">
        <div className="container">
          <SectionHead kicker="MORE SERVICES" title="其他服務" id="others-title" />
          <div className="service-grid compact">
            {others.map((s) => (
              <Link key={s.slug} href={s.slug} className="service-card">
                <span className="icon-ring">
                  <Icon name={SERVICE_ICON[s.key]} />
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

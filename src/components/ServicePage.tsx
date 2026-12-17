import Link from "next/link";
import type { SiteData, ServiceView } from "@/lib/cms/site-data";
import { highlight } from "@/lib/cms/view";
import { absoluteUrl } from "@/lib/site";
import { Icon, type IconName } from "./Icon";
import { LocalSearchSlot } from "./LocalSearchSlot";
import { ServiceSpecialSection } from "./ServiceSpecialSection";
import { breadcrumbLd, CheckList, CmsImage, CtaBand, DataBasisNote, faqLd, FaqList, JsonLd, PageHero, RichText, SectionHead, VideoEmbed } from "./ui";

const ICONS = new Set<string>(["ai", "consulting", "research", "brand", "design", "video", "social", "performance", "store", "temple", "wellness", "studio", "company", "shield", "chat", "phone", "pin"]);

export function serviceIcon(name: string): IconName {
  return (ICONS.has(name) ? name : "ai") as IconName;
}

/** 服務頁共用版型：介紹 → 專屬區塊 → 痛點 → 做法 → 交付內容 → 方案 → 常見問題 → 其他服務 → CTA */
export function ServicePage({ service, data }: { service: ServiceView; data: SiteData }) {
  const others = data.services.filter((s) => s.slug !== service.slug);
  const faqs = service.faqs;
  const plans = service.showPlans ? service.plans : [];
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Service",
          name: service.title,
          description: service.lead,
          url: absoluteUrl(service.path),
          provider: { "@id": absoluteUrl("/#org") },
          areaServed: data.contact.areaServed,
          ...(service.image ? { image: service.image.url } : {}),
          ...(plans.length
            ? {
                offers: plans.map((p) => ({
                  "@type": "Offer",
                  name: p.name,
                  description: p.description || undefined,
                  ...(/\d/.test(p.price) ? { priceSpecification: { "@type": "PriceSpecification", priceCurrency: "TWD", description: `${p.price}${p.unit}` } } : {}),
                })),
              }
            : {}),
        }}
      />
      <JsonLd data={breadcrumbLd([{ name: service.title, path: service.path }])} />
      {faqs.length ? <JsonLd data={faqLd(faqs)} /> : null}

      <PageHero kicker={service.kicker} title={highlight(service.title, service.heroHighlight)} lead={service.lead} crumbs={[{ name: service.title, path: service.path }]}>
        <div className="btn-row">
          {service.cta.primary.label && service.cta.primary.href ? (
            <Link href={service.cta.primary.href} className="btn btn-gold">
              {service.cta.primary.label}
            </Link>
          ) : null}
          {service.cta.secondary.label && service.cta.secondary.href ? (
            <Link href={service.cta.secondary.href} className="btn btn-ghost">
              {service.cta.secondary.label}
            </Link>
          ) : null}
        </div>
      </PageHero>

      {service.image || service.video || service.body ? (
        <section className="section" aria-label={`${service.title}介紹`}>
          <div className="container narrow service-media">
            <CmsImage image={service.image} className="service-image" sizes="(max-width: 900px) 100vw, 860px" />
            <VideoEmbed video={service.video} />
            <RichText html={service.body} />
          </div>
        </section>
      ) : null}

      <ServiceSpecialSection service={service} />

      {service.pains.length ? (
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
      ) : null}

      {service.approach.length ? (
        <section className="section section-alt" aria-labelledby="approach-title">
          <div className="container">
            <SectionHead kicker="OUR APPROACH" title="我們的做法" id="approach-title" />
            <ol className="approach-grid">
              {service.approach.map((a, i) => (
                <li key={`${a.title}-${i}`} className="card">
                  <span className="approach-no">{String(i + 1).padStart(2, "0")}</span>
                  <h3>{a.title}</h3>
                  <p>{a.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      ) : null}

      <section className="section" aria-labelledby="deliver-title">
        <div className="container split">
          <div>
            {service.deliverables.length ? (
              <>
                <SectionHead kicker="DELIVERABLES" title="您會得到" id="deliver-title" />
                <CheckList items={service.deliverables} />
              </>
            ) : null}
          </div>
          <DataBasisNote />
        </div>
      </section>

      {plans.length ? (
        <section className="section section-alt" aria-labelledby="plans-title">
          <div className="container">
            <SectionHead kicker="PLANS" title="方案與價格" id="plans-title" />
            <ul className="plan-grid">
              {plans.map((p, i) => (
                <li key={`${p.name}-${i}`} className={`plan-card${p.highlighted ? " plan-featured" : ""}`}>
                  {p.highlighted ? <span className="featured-badge">推薦方案</span> : null}
                  <h3>{p.name}</h3>
                  <p className="plan-price">
                    {p.price}
                    {p.unit ? <span className="plan-unit">{p.unit}</span> : null}
                  </p>
                  {p.description ? <p className="plan-desc">{p.description}</p> : null}
                  {p.features.length ? <CheckList items={p.features} /> : null}
                  {p.ctaLabel && p.ctaHref ? (
                    <Link href={p.ctaHref} className={`btn btn-sm ${p.highlighted ? "btn-gold" : "btn-ghost"}`}>
                      {p.ctaLabel}
                    </Link>
                  ) : null}
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      {service.specialSection === "geo-intro" ? <LocalSearchSlot /> : null}

      {faqs.length ? (
        <section className="section" aria-labelledby="svc-faq-title">
          <div className="container narrow">
            <SectionHead kicker="FAQ" title={`${service.title}常見問題`} id="svc-faq-title" />
            <FaqList faqs={faqs} />
          </div>
        </section>
      ) : null}

      {others.length ? (
        <section className="section section-alt" aria-labelledby="others-title">
          <div className="container">
            <SectionHead kicker="MORE SERVICES" title="其他服務" id="others-title" />
            <div className="service-grid compact">
              {others.map((s) => (
                <Link key={s.slug} href={s.path} className="service-card">
                  <span className="icon-ring">
                    <Icon name={serviceIcon(s.icon)} />
                  </span>
                  <span className="service-card-title">{s.title}</span>
                  <span className="service-card-text">{s.short}</span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <CtaBand />
    </>
  );
}

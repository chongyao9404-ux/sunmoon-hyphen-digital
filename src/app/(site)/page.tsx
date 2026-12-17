import type { Metadata } from "next";
import Link from "next/link";
import { BrandCheckForm } from "@/components/BrandCheckForm";
import { HeroCarousel } from "@/components/HeroCarousel";
import { Icon, LineGlyph, type IconName } from "@/components/Icon";
import { LogoFull } from "@/components/Logo";
import { serviceIcon } from "@/components/ServicePage";
import { CheckList, CmsImage, ContactButtons, CtaBand, DataBasisNote, FaqList, JsonLd, SectionHead, faqLd } from "@/components/ui";
import { getSiteData, type BannerView, type SiteData } from "@/lib/cms/site-data";
import { lineContact, marks, pageMeta } from "@/lib/cms/view";

export const revalidate = 60;

type Head = { kicker?: string; title?: string; lead?: string };
type Home = {
  trustPoints: string[];
  about: { title: string; text: string; pillars: { icon: string; title: string; text: string }[] };
  journey: Head & { items: { step: string; text: string }[] };
  geo: { kicker: string; titleLine1: string; titleLine2: string; lead: string; checklist: string[]; cta: { label: string; href: string } };
  services: Head;
  why: Head & { items: { icon: string; title: string; text: string }[] };
  process: Head & { items: { title: string; text: string }[] };
  audiences: Head & { items: { icon: string; title: string; text: string }[] };
  start: Head;
  brandCheck: Head & { checklist: string[] };
  faq: { title: string };
  seo: SiteData["seo"] & { title?: string; canonical?: string; noindex?: boolean; ogTitle?: string };
};

export async function generateMetadata(): Promise<Metadata> {
  const data = await getSiteData();
  const home = data.home as unknown as Home;
  const meta = pageMeta(data, "/", data.seo.titleDefault, data.seo.description, home.seo);
  // 首頁標題使用完整標題，不套用「%s｜品牌」格式
  return { ...meta, title: { absolute: home.seo?.title?.trim() || data.seo.titleDefault } };
}

function Hero({ banner, data, trustPoints }: { banner: BannerView; data: SiteData; trustPoints: string[] }) {
  const line = lineContact(data);
  return (
    <div className="container hero-grid">
      <div>
        {banner.eyebrow ? <p className="eyebrow">{banner.eyebrow}</p> : null}
        <h1 id="hero-title">
          {banner.title}
          {banner.titleHighlight ? (
            <>
              <br />
              <span className="gold-grad">{banner.titleHighlight}</span>
            </>
          ) : null}
        </h1>
        {banner.lead ? <p className="hero-lead">{marks(banner.lead, "strong")}</p> : null}
        <div className="btn-row">
          {banner.primary.label && banner.primary.href ? (
            <Link href={banner.primary.href} className="btn btn-gold">
              {banner.primary.label}
              <Icon name="arrow" className="btn-icon" />
            </Link>
          ) : null}
          {banner.showLine && line ? (
            <a href={line.url} className="btn btn-white" target="_blank" rel="noopener noreferrer">
              <LineGlyph className="btn-line-glyph" />
              {line.cta}
            </a>
          ) : null}
        </div>
        {banner.showTrustPoints && trustPoints.length ? (
          <ul className="trust-points" aria-label="服務承諾">
            {trustPoints.map((t) => (
              <li key={t}>
                <Icon name="check" />
                {t}
              </li>
            ))}
          </ul>
        ) : null}
      </div>
      <div className="hero-visual">{banner.image ? <CmsImage image={banner.image} className="hero-image" priority /> : <LogoFull className="hero-logo" />}</div>
    </div>
  );
}

export default async function HomePage() {
  const data = await getSiteData();
  const home = data.home as unknown as Home;
  const homeFaqs = data.faqs.filter((f) => f.showOnHome);
  const featured = data.services.find((s) => s.featured);
  const rest = data.services.filter((s) => s !== featured);
  const geoTitle = home.geo.titleLine1 || home.geo.titleLine2;

  return (
    <>
      {homeFaqs.length ? <JsonLd data={faqLd(homeFaqs)} /> : null}

      {/* ── 主視覺（後台「首頁 Banner 輪播」）── */}
      {data.banners.length ? (
        <section className="hero" aria-labelledby="hero-title">
          {data.banners.length === 1 ? (
            <Hero banner={data.banners[0]} data={data} trustPoints={home.trustPoints} />
          ) : (
            <HeroCarousel labels={data.banners.map((b) => b.title)}>
              {data.banners.map((b) => (
                <Hero key={b.id} banner={b} data={data} trustPoints={home.trustPoints} />
              ))}
            </HeroCarousel>
          )}
        </section>
      ) : (
        <section className="hero" aria-labelledby="hero-title">
          <div className="container hero-grid">
            <div>
              <p className="eyebrow">{data.site.slogan}</p>
              <h1 id="hero-title">{data.site.name}</h1>
              <p className="hero-lead">{data.site.positioning}</p>
              <ContactButtons />
            </div>
            <div className="hero-visual">
              <LogoFull className="hero-logo" />
            </div>
          </div>
        </section>
      )}

      {/* ── 核心定位 ── */}
      {home.about.text ? (
        <section className="statement" aria-labelledby="about-title">
          <div className="container">
            <div className="statement-card">
              <h2 id="about-title">{home.about.title}</h2>
              <blockquote>{home.about.text}</blockquote>
              {home.about.pillars.length ? (
                <ul className="pillars">
                  {home.about.pillars.map((p) => (
                    <li key={p.title} className="pillar">
                      <p className="pillar-head">
                        <Icon name={serviceIcon(p.icon)} />
                        {p.title}
                      </p>
                      <p>{p.text}</p>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          </div>
        </section>
      ) : null}

      {/* ── 認識 → 找到 → 消費 ── */}
      {home.journey.items.length ? (
        <section className="section" aria-labelledby="journey-title">
          <div className="container">
            <SectionHead kicker={home.journey.kicker ?? ""} title={home.journey.title} lead={home.journey.lead} id="journey-title" />
            <ol className="journey">
              {home.journey.items.map((j) => (
                <li key={j.step}>
                  <p className="journey-step gold-grad">{j.step}</p>
                  <p>{j.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      ) : null}

      {/* ── GEO 主打 ── */}
      {geoTitle ? (
        <section className="section section-alt" aria-labelledby="geo-title">
          <div className="container ai-block">
            <div>
              <SectionHead
                kicker={home.geo.kicker}
                title={
                  <>
                    {marks(home.geo.titleLine1)}
                    {home.geo.titleLine2 ? (
                      <>
                        <br />
                        {marks(home.geo.titleLine2)}
                      </>
                    ) : null}
                  </>
                }
                id="geo-title"
              />
              <p className="section-lead">{home.geo.lead}</p>
              <CheckList items={home.geo.checklist} />
              {home.geo.cta.label && home.geo.cta.href ? (
                <div className="btn-row">
                  <Link href={home.geo.cta.href} className="btn btn-gold">
                    {home.geo.cta.label}
                    <Icon name="arrow" className="btn-icon" />
                  </Link>
                </div>
              ) : null}
            </div>
            <div className="ai-mock" aria-label="示意：顧客向 AI 搜尋工具提問">
              <div className="ai-mock-bar" aria-hidden="true">
                <span />
                <span />
                <span />
              </div>
              <p className="bubble bubble-user">附近有推薦的手作課程工作室嗎？</p>
              <div className="bubble bubble-ai">
                <p>AI 會整理網路上的公開資訊來回答，通常會參考：</p>
                <ul>
                  <li>
                    <Icon name="check" />
                    品牌名稱、服務與聯絡資訊是否清楚一致
                  </li>
                  <li>
                    <Icon name="check" />
                    官網與社群內容是否容易理解
                  </li>
                  <li>
                    <Icon name="check" />
                    是否有可信的評價與第三方資訊
                  </li>
                </ul>
              </div>
              <p className="ai-mock-note">示意畫面，實際回答依各 AI 平台而定</p>
            </div>
          </div>
        </section>
      ) : null}

      {/* ── 服務項目 ── */}
      {data.services.length ? (
        <section className="section" id="services" aria-labelledby="services-title">
          <div className="container">
            <SectionHead kicker={home.services.kicker ?? ""} title={home.services.title} lead={home.services.lead} id="services-title" />
            <div className="service-grid">
              {featured ? (
                <Link href={featured.path} className="service-card featured">
                  <span className="featured-badge">主打服務</span>
                  <span className="icon-ring">
                    <Icon name={serviceIcon(featured.icon)} />
                  </span>
                  <span className="service-card-title">{featured.title}</span>
                  <span className="service-card-text">{featured.short}</span>
                  <ul className="featured-list">
                    {featured.approach.slice(0, 4).map((a) => (
                      <li key={a.title}>・{a.title}</li>
                    ))}
                  </ul>
                  <span className="service-card-more">了解更多 →</span>
                </Link>
              ) : null}
              {rest.map((s) => (
                <Link key={s.slug} href={s.path} className="service-card">
                  <span className="icon-ring">
                    <Icon name={serviceIcon(s.icon)} />
                  </span>
                  <span className="service-card-title">{s.title}</span>
                  <span className="service-card-text">{s.short}</span>
                  <span className="service-card-more">了解更多 →</span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* ── 為什麼選擇日月 ── */}
      {home.why.items.length ? (
        <section className="section section-alt" aria-labelledby="why-title">
          <div className="container">
            <SectionHead kicker={home.why.kicker ?? ""} title={home.why.title} lead={home.why.lead} id="why-title" />
            <ul className="why-grid">
              {home.why.items.map((w) => (
                <li key={w.title} className="why-card">
                  <span className="icon-ring">
                    <Icon name={serviceIcon(w.icon)} />
                  </span>
                  <h3>{w.title}</h3>
                  <p>{w.text}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      {/* ── 合作流程 ── */}
      {home.process.items.length ? (
        <section className="section" aria-labelledby="process-title">
          <div className="container">
            <SectionHead kicker={home.process.kicker ?? ""} title={home.process.title} lead={home.process.lead} id="process-title" />
            <ol className="process">
              {home.process.items.map((p, i) => (
                <li key={p.title}>
                  <span className="process-no">{String(i + 1).padStart(2, "0")}</span>
                  <h3>{p.title}</h3>
                  <p>{p.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      ) : null}

      {/* ── 適用對象 ── */}
      {home.audiences.items.length ? (
        <section className="section section-alt" aria-labelledby="audience-title">
          <div className="container">
            <SectionHead kicker={home.audiences.kicker ?? ""} title={home.audiences.title} lead={home.audiences.lead} id="audience-title" />
            <ul className="audience">
              {home.audiences.items.map((a) => (
                <li key={a.title}>
                  <span className="icon-ring">
                    <Icon name={serviceIcon(a.icon) as IconName} />
                  </span>
                  <h3>{a.title}</h3>
                  <p>{a.text}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      {/* ── 諮詢入口 ── */}
      <section className="section" aria-labelledby="start-title">
        <div className="container">
          <SectionHead kicker={home.start.kicker ?? ""} title={home.start.title} lead={home.start.lead} id="start-title" />
          <ul className="start-grid">
            <li className="start-card featured-start">
              <span className="start-tag">推薦</span>
              <h3>免費品牌健檢</h3>
              <p>留下店家名稱與網址，我們先檢視您在網路與 AI 搜尋中的呈現，整理初步觀察。</p>
              <Link href="#brand-check" className="btn btn-gold btn-sm">
                填寫健檢申請
              </Link>
            </li>
            <li className="start-card">
              <h3>電話諮詢</h3>
              <p>直接來電，和我們聊聊目前遇到的狀況。</p>
              <div className="start-phones">
                {data.contact.phones.map((p) => (
                  <a key={p.tel} href={`tel:${p.tel}`} className="start-phone">
                    <Icon name="phone" />
                    {p.display}
                  </a>
                ))}
              </div>
            </li>
            <li className="start-card">
              <h3>LINE 線上諮詢</h3>
              <p>傳訊息告訴我們店家名稱與需求，方便又快速。</p>
              <a href={lineContact(data)?.url ?? "/contact#line"} className="btn btn-white btn-sm" target="_blank" rel="noopener noreferrer">
                {lineContact(data)?.cta ?? "LINE 線上諮詢"}
              </a>
            </li>
          </ul>
        </div>
      </section>

      {/* ── 免費品牌健檢 ── */}
      <section className="section section-alt" id="brand-check" aria-labelledby="check-title">
        <div className="container form-panel">
          <div className="form-intro">
            <SectionHead kicker={home.brandCheck.kicker ?? ""} title={home.brandCheck.title} lead={home.brandCheck.lead} id="check-title" />
            <CheckList items={home.brandCheck.checklist} />
            <DataBasisNote className="mt" />
          </div>
          <div className="form-card">
            <p className="form-card-title">申請免費品牌健檢</p>
            <p className="form-card-sub">不收費、無合作義務，約 2 分鐘完成填寫。</p>
            <BrandCheckForm />
          </div>
        </div>
      </section>

      {/* ── 常見問題 ── */}
      {homeFaqs.length ? (
        <section className="section" aria-labelledby="faq-title">
          <div className="container narrow">
            <SectionHead kicker="FAQ" title={home.faq.title} id="faq-title" />
            <FaqList faqs={homeFaqs} />
            <div className="btn-row center">
              <Link href="/faq" className="btn btn-ghost">
                查看全部常見問題
              </Link>
            </div>
          </div>
        </section>
      ) : null}

      <CtaBand />
    </>
  );
}

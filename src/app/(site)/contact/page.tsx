import type { Metadata } from "next";
import Link from "next/link";
import { BrandCheckForm } from "@/components/BrandCheckForm";
import { Icon, LineGlyph } from "@/components/Icon";
import { JsonLd, PageHero, breadcrumbLd } from "@/components/ui";
import { LineQr } from "@/components/LineQr";
import { getSiteData } from "@/lib/cms/site-data";
import { absoluteUrl, lineContact, marks, pageMeta } from "@/lib/cms/view";

export const revalidate = 60;

type Head = { kicker: string; title: string; lead: string; seo: Parameters<typeof pageMeta>[4] };

export async function generateMetadata(): Promise<Metadata> {
  const data = await getSiteData();
  const p = data.pages.contact as Head;
  return pageMeta(data, "/contact", p.title.replace(/\*\*/g, ""), p.lead, p.seo);
}

export default async function ContactPage() {
  const data = await getSiteData();
  const p = data.pages.contact as Head;
  const line = lineContact(data);
  const SITE = { phones: data.contact.phones, line };
  const plainTitle = p.title.replace(/\*\*/g, "");
  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: "聯絡我們", path: "/contact" }])} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ContactPage",
          name: "聯絡日月數位行銷",
          about: { "@id": absoluteUrl("/#org") },
        }}
      />
      <PageHero
        kicker={p.kicker}
        title={marks(p.title)}
        lead={p.lead}
        crumbs={[{ name: plainTitle, path: "/contact" }]}
      />

      <section className="section">
        <div className="container contact-grid">
          <div className="card contact-card">
            <span className="icon-ring">
              <Icon name="phone" />
            </span>
            <h2>電話諮詢</h2>
            <p>直接來電，與我們聊聊您的需求。</p>
            {SITE.phones.map((ph) => (
              <a key={ph.tel} href={`tel:${ph.tel}`} className="phone-link">
                <Icon name="phone" />
                {ph.display}
              </a>
            ))}
            {data.contact.email ? (
              <a href={`mailto:${data.contact.email}`} className="phone-link">
                {data.contact.email}
              </a>
            ) : null}
            {data.contact.hours ? <p className="field-hint">服務時間：{data.contact.hours}</p> : null}
          </div>

          <div className="card contact-card" id="line">
            <span className="icon-ring">
              <Icon name="chat" />
            </span>
            <h2>{line?.label ?? "LINE 諮詢"}</h2>
            {SITE.line ? (
              <>
                <p>掃描 QR Code 或點下方按鈕，直接傳訊息詢問。</p>
                <LineQr url={SITE.line.url} label={SITE.line.label} />
                <a href={SITE.line.url} className="btn btn-white btn-sm" target="_blank" rel="noopener noreferrer">
                  <LineGlyph className="btn-line-glyph" />
                  {SITE.line.cta}
                </a>
              </>
            ) : (
              <p className="field-hint">LINE 諮詢連結設定中，目前請先來電或填寫表單。</p>
            )}
          </div>

          <div className="card contact-card">
            <span className="icon-ring">
              <Icon name="brand" />
            </span>
            <h2>免費品牌健檢</h2>
            <p>填寫下方表單，我們會檢視您公開可查到的品牌資訊，整理初步觀察與建議。</p>
            <Link href="#form" className="btn btn-gold btn-sm">
              前往填寫表單
            </Link>
          </div>
        </div>
      </section>

      <section className="section section-alt" id="form" aria-labelledby="form-title">
        <div className="container narrow">
          <div className="form-card">
            <h2 className="form-card-title" id="form-title">
              申請免費品牌健檢／諮詢需求
            </h2>
            <p className="form-card-sub">不收費、無合作義務。我們收到後會盡快與您聯繫。</p>
            <BrandCheckForm />
          </div>
        </div>
      </section>
    </>
  );
}

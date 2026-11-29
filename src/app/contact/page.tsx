import type { Metadata } from "next";
import Link from "next/link";
import { BrandCheckForm } from "@/components/BrandCheckForm";
import { Icon, LineGlyph } from "@/components/Icon";
import { JsonLd, PageHero, breadcrumbLd } from "@/components/ui";
import { AREA_TEXT, pageMeta, SITE } from "@/lib/site";

export const metadata: Metadata = pageMeta(
  "/contact",
  "聯絡我們與 LINE 諮詢",
  "來電、加入 LINE 官方帳號或填寫免費品牌健檢表單，與日月數位行銷聯繫，規劃專屬行銷方案。",
);

export default function ContactPage() {
  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: "聯絡我們", path: "/contact" }])} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ContactPage",
          name: "聯絡日月數位行銷",
          about: { "@id": `${SITE.url}/#org` },
        }}
      />
      <PageHero
        kicker="CONTACT"
        title={
          <>
            立即諮詢・<span className="gold-grad">立即聯繫我們</span>
          </>
        }
        lead="不確定從哪裡開始也沒關係。告訴我們您的店家狀況與想解決的問題，我們會先了解，再提出建議。"
        crumbs={[{ name: "聯絡我們", path: "/contact" }]}
      />

      <section className="section">
        <div className="container contact-grid">
          <div className="card contact-card">
            <span className="icon-ring">
              <Icon name="phone" />
            </span>
            <h2>電話諮詢</h2>
            <p>直接來電，與我們聊聊您的需求。</p>
            <p>服務地區：{AREA_TEXT}</p>
            {SITE.phones.map((p) => (
              <a key={p.tel} href={`tel:${p.tel}`} className="phone-link">
                <Icon name="phone" />
                {p.display}
              </a>
            ))}
          </div>

          <div className="card contact-card" id="line">
            <span className="icon-ring">
              <Icon name="chat" />
            </span>
            <h2>LINE 官方帳號</h2>
            <p>加入好友，隨時傳訊息詢問。</p>
            {/* TODO：替換為官方 LINE QR Code 圖檔 */}
            <div className="qr-slot" role="img" aria-label="LINE 官方帳號 QR Code（準備中）">
              QR Code
              <br />
              準備中
            </div>
            {SITE.lineUrl ? (
              <a href={SITE.lineUrl} className="btn btn-white btn-sm" target="_blank" rel="noopener">
                <LineGlyph className="btn-line-glyph" />
                立即加入 LINE 官方帳號
              </a>
            ) : (
              <p className="field-hint">LINE 官方帳號即將開通，目前請先來電或填寫表單。</p>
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

import Link from "next/link";
import type { ReactNode } from "react";
import { DATA_BASIS_NOTE, type Faq } from "@/lib/content";
import { absoluteUrl, LINE_HREF, SITE } from "@/lib/site";
import { Icon, LineGlyph } from "./Icon";

/** JSON-LD 結構化資料（跳脫 < 避免 XSS） */
export function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}

export function breadcrumbLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [{ name: "首頁", path: "/" }, ...items].map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      item: absoluteUrl(it.path),
    })),
  };
}

export function faqLd(faqs: Faq[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
}

export function PageHero({
  kicker,
  title,
  lead,
  crumbs,
  children,
}: {
  kicker: string;
  title: ReactNode;
  lead: ReactNode;
  crumbs: { name: string; path: string }[];
  children?: ReactNode;
}) {
  return (
    <section className="page-hero">
      <div className="hero-deco" aria-hidden="true" />
      <div className="container">
        <nav aria-label="麵包屑" className="crumbs">
          <ol>
            <li>
              <Link href="/">首頁</Link>
            </li>
            {crumbs.map((c, i) => (
              <li key={c.path}>
                {i === crumbs.length - 1 ? <span aria-current="page">{c.name}</span> : <Link href={c.path}>{c.name}</Link>}
              </li>
            ))}
          </ol>
        </nav>
        <p className="kicker">{kicker}</p>
        <h1>{title}</h1>
        <p className="page-lead">{lead}</p>
        {children}
      </div>
    </section>
  );
}

export function SectionHead({ kicker, title, lead, id }: { kicker: string; title: ReactNode; lead?: ReactNode; id?: string }) {
  return (
    <header className="section-head">
      <p className="kicker">{kicker}</p>
      <h2 id={id}>{title}</h2>
      {lead ? <p className="section-lead">{lead}</p> : null}
    </header>
  );
}

export function ContactButtons({ center = false }: { center?: boolean }) {
  return (
    <div className={`btn-row${center ? " center" : ""}`}>
      <Link href="/contact" className="btn btn-gold">
        立即諮詢・立即聯繫我們
        <Icon name="arrow" className="btn-icon" />
      </Link>
      <a href={LINE_HREF} className="btn btn-white" {...(SITE.lineUrl ? { rel: "noopener", target: "_blank" } : {})}>
        <LineGlyph className="btn-line-glyph" />
        立即加入 LINE 官方帳號
        {SITE.lineUrl ? null : <span className="btn-soon">準備中</span>}
      </a>
    </div>
  );
}

export function CtaBand({ title = "讓更多潛在客戶認識您、找到您", text }: { title?: string; text?: string }) {
  return (
    <section className="cta-band" aria-labelledby="cta-title">
      <div className="container cta-inner">
        <div>
          <h2 id="cta-title">{title}</h2>
          <p>
            {text ??
              "先從了解您的經營現況開始。歡迎來電、加入 LINE 官方帳號，或申請免費品牌健檢，我們會以公開資料與您提供的資訊，整理初步觀察與建議。"}
          </p>
          <p className="cta-phones">
            {SITE.phones.map((p) => (
              <a key={p.tel} href={`tel:${p.tel}`}>
                <Icon name="phone" />
                {p.display}
              </a>
            ))}
          </p>
        </div>
        <div className="cta-actions">
          <ContactButtons />
          <Link href="/brand-check" className="text-link">
            申請免費品牌健檢 →
          </Link>
        </div>
      </div>
    </section>
  );
}

export function DataBasisNote({ className = "" }: { className?: string }) {
  return (
    <aside className={`data-note ${className}`} aria-label="服務說明">
      <Icon name="shield" className="data-note-icon" />
      <p>{DATA_BASIS_NOTE}</p>
    </aside>
  );
}

export function FaqList({ faqs, openFirst = false }: { faqs: Faq[]; openFirst?: boolean }) {
  return (
    <div className="faq">
      {faqs.map((f, i) => (
        <details key={f.q} open={openFirst && i === 0}>
          <summary>{f.q}</summary>
          <p>{f.a}</p>
        </details>
      ))}
    </div>
  );
}

export function CheckList({ items }: { items: string[] }) {
  return (
    <ul className="check-list">
      {items.map((t) => (
        <li key={t}>
          <Icon name="check" />
          <span>{t}</span>
        </li>
      ))}
    </ul>
  );
}

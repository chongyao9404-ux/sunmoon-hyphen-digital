import Link from "next/link";
import type { ReactNode } from "react";
import { getSiteData } from "@/lib/cms/site-data";
import { lineContact } from "@/lib/cms/view";
import { absoluteUrl } from "@/lib/site";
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

/** 後台富文本（已在儲存時以白名單清理） */
export function RichText({ html, className = "" }: { html: string; className?: string }) {
  if (!html) return null;
  return <div className={`rich-text ${className}`} dangerouslySetInnerHTML={{ __html: html }} />;
}

/** CMS 圖片（已在上傳時壓縮為 WebP 並記錄尺寸） */
export function CmsImage({ image, className = "", sizes, priority = false }: { image: { url: string; alt: string; width?: number; height?: number } | null; className?: string; sizes?: string; priority?: boolean }) {
  if (!image?.url) return null;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={image.url}
      alt={image.alt ?? ""}
      width={image.width}
      height={image.height}
      className={className}
      sizes={sizes}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
    />
  );
}

/** 影片：YouTube／Vimeo 以隱私加強模式嵌入；mp4／webm 直接播放 */
export function VideoEmbed({ video }: { video: { url: string; title: string } | null }) {
  if (!video?.url) return null;
  let src: string | null = null;
  try {
    const u = new URL(video.url, "https://example.invalid");
    if (u.hostname.endsWith("youtube.com") || u.hostname === "youtu.be") {
      const id = u.hostname === "youtu.be" ? u.pathname.slice(1) : u.searchParams.get("v") ?? u.pathname.split("/").pop();
      if (id && /^[\w-]{6,20}$/.test(id)) src = `https://www.youtube-nocookie.com/embed/${id}`;
    } else if (u.hostname.endsWith("vimeo.com")) {
      const id = u.pathname.split("/").filter(Boolean).pop();
      if (id && /^\d+$/.test(id)) src = `https://player.vimeo.com/video/${id}?dnt=1`;
    }
  } catch {
    return null;
  }
  return (
    <div className="video-frame">
      {src ? (
        <iframe src={src} title={video.title || "影片"} loading="lazy" allow="encrypted-media; picture-in-picture; fullscreen" referrerPolicy="strict-origin-when-cross-origin" />
      ) : (
        <video src={video.url} controls preload="metadata" playsInline aria-label={video.title || "影片"} />
      )}
    </div>
  );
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

export interface Faq {
  q: string;
  a: string;
}

export async function ContactButtons({ center = false }: { center?: boolean }) {
  const line = lineContact(await getSiteData());
  return (
    <div className={`btn-row${center ? " center" : ""}`}>
      <Link href="/contact" className="btn btn-gold">
        立即諮詢・立即聯繫我們
        <Icon name="arrow" className="btn-icon" />
      </Link>
      <a href={line?.url ?? "/contact#line"} className="btn btn-white" {...(line ? { rel: "noopener noreferrer", target: "_blank" } : {})}>
        <LineGlyph className="btn-line-glyph" />
        {line?.cta ?? "LINE 線上諮詢"}
      </a>
    </div>
  );
}

export async function CtaBand({ title, text }: { title?: string; text?: string }) {
  const data = await getSiteData();
  const cta = (data.pages.cta ?? {}) as { title?: string; text?: string };
  return (
    <section className="cta-band" aria-labelledby="cta-title">
      <div className="container cta-inner">
        <div>
          <h2 id="cta-title">{title ?? cta.title}</h2>
          <p>{text ?? cta.text}</p>
          <p className="cta-phones">
            {data.contact.phones.map((p) => (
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

export async function DataBasisNote({ className = "" }: { className?: string }) {
  const note = String((await getSiteData()).pages.dataBasisNote ?? "");
  if (!note) return null;
  return (
    <aside className={`data-note ${className}`} aria-label="服務說明">
      <Icon name="shield" className="data-note-icon" />
      <p>{note}</p>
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

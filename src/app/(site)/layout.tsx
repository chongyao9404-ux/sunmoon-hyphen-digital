import type { Metadata } from "next";
import Link from "next/link";
import { draftMode } from "next/headers";
import { Analytics } from "@vercel/analytics/next";
import { LineGlyph, Icon } from "@/components/Icon";
import { LogoHorizontal } from "@/components/Logo";
import { AnnouncementBar } from "@/components/AnnouncementBar";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { JsonLd } from "@/components/ui";
import { getSiteData } from "@/lib/cms/site-data";
import { absoluteUrl, indexable, lineHref, sameAs } from "@/lib/cms/view";

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  const data = await getSiteData();
  const { site, seo } = data;
  const index = indexable(data);
  return {
    title: { default: seo.titleDefault, template: seo.titleTemplate.includes("%s") ? seo.titleTemplate : `%s｜${site.name}` },
    description: seo.description,
    openGraph: {
      type: "website",
      locale: "zh_TW",
      siteName: `${site.name} ${site.nameEn}`,
      title: `${site.name}｜${site.slogan}`,
      description: seo.description,
      ...(seo.ogImage ? { images: [{ url: seo.ogImage.url, width: seo.ogImage.width ?? 1200, height: seo.ogImage.height ?? 630, alt: seo.ogImage.alt }] } : {}),
    },
    twitter: { card: "summary_large_image" },
    // 上線前與預覽部署不允許收錄（需 SITE_INDEXING=on 且後台申請開放）
    robots: index
      ? { index: true, follow: true, googleBot: { index: true, follow: true, "max-snippet": -1, "max-image-preview": "large" } }
      : { index: false, follow: false },
  };
}

function safeJson(text: string): object | null {
  try {
    const v = JSON.parse(text);
    return v && typeof v === "object" ? v : null;
  } catch {
    return null;
  }
}

export default async function SiteLayout({ children }: LayoutProps<"/">) {
  const data = await getSiteData();
  const { site, contact, geo, navigation } = data;
  const preview = (await draftMode()).isEnabled;
  const maintenance = data.operations.maintenance.enabled && !preview;

  const orgLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["Organization", "ProfessionalService"],
        "@id": absoluteUrl("/#org"),
        name: site.name,
        alternateName: geo.alternateNames,
        slogan: site.slogan,
        description: site.positioning,
        url: absoluteUrl("/"),
        logo: absoluteUrl("/icon.png"),
        image: absoluteUrl("/brand/og-image.jpg"),
        telephone: contact.phones.map((p) => p.tel),
        ...(contact.email ? { email: contact.email } : {}),
        ...(contact.address ? { address: contact.address } : {}),
        areaServed: { "@type": "Country", name: contact.areaServed },
        knowsAbout: geo.knowsAbout,
        ...(sameAs(data).length ? { sameAs: sameAs(data) } : {}),
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: "服務項目",
          itemListElement: data.services.map((s) => ({
            "@type": "Offer",
            itemOffered: { "@type": "Service", name: s.title, url: absoluteUrl(s.path) },
          })),
        },
      },
      {
        "@type": "WebSite",
        "@id": absoluteUrl("/#website"),
        url: absoluteUrl("/"),
        name: `${site.name} ${site.nameEn}`,
        inLanguage: "zh-Hant-TW",
        publisher: { "@id": absoluteUrl("/#org") },
      },
    ],
  };
  const extra = geo.extraSchema.map((x) => safeJson(x.json)).filter((x): x is object => Boolean(x));

  return (
    <>
      <a className="skip-link" href="#main">
        跳到主要內容
      </a>
      <JsonLd data={orgLd} />
      {extra.map((x, i) => (
        <JsonLd key={i} data={x} />
      ))}
      {preview ? (
        <div className="preview-bar" role="status">
          <span>預覽模式：您看到的是尚未發布的草稿內容，訪客看不到。</span>
          <form action="/api/preview/exit" method="post">
            <button type="submit">結束預覽</button>
          </form>
        </div>
      ) : null}
      {maintenance ? (
        <main id="main" className="maintenance">
          <div className="container narrow maintenance-inner">
            <LogoHorizontal className="maintenance-logo" priority />
            <h1>{data.operations.maintenance.title || "網站維護中"}</h1>
            <p>{data.operations.maintenance.message}</p>
            <p className="maintenance-contact">
              {contact.phones.map((p) => (
                <a key={p.tel} href={`tel:${p.tel}`}>
                  <Icon name="phone" />
                  {p.display}
                </a>
              ))}
            </p>
          </div>
        </main>
      ) : (
        <>
          <AnnouncementBar items={data.announcements} />
          <SiteHeader
            logo={<LogoHorizontal priority />}
            services={navigation.showServicesMenu ? data.services.map((s) => ({ href: s.path, label: s.title, desc: s.short })) : []}
            main={[...(data.about ? [{ href: "/about", label: "關於我們" }] : []), ...navigation.main.filter((n) => n.href !== "/about")]}
            cta={navigation.cta}
          />
          <main id="main">{children}</main>
          <SiteFooter />
          <nav className="mobile-bar" aria-label="快速聯絡">
            {contact.phones[0] ? (
              <a href={`tel:${contact.phones[0].tel}`}>
                <Icon name="phone" />
                來電諮詢
              </a>
            ) : null}
            <a href={lineHref(data)} target="_blank" rel="noopener noreferrer">
              <LineGlyph />
              LINE 諮詢
            </a>
            <Link href="/brand-check" className="mb-primary">
              免費健檢
            </Link>
          </nav>
        </>
      )}
      {data.operations.analytics.vercel ? <Analytics /> : null}
      {/^G-[A-Z0-9]{4,15}$/.test(data.operations.analytics.ga4) ? <GoogleAnalytics id={data.operations.analytics.ga4} /> : null}
    </>
  );
}

function GoogleAnalytics({ id }: { id: string }) {
  return (
    <>
      <script async src={`https://www.googletagmanager.com/gtag/js?id=${id}`} />
      <script
        dangerouslySetInnerHTML={{
          __html: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config',${JSON.stringify(id)});`,
        }}
      />
    </>
  );
}

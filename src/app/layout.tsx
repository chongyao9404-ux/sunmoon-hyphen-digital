import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { LineGlyph, Icon } from "@/components/Icon";
import { LogoHorizontal } from "@/components/Logo";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { JsonLd } from "@/components/ui";
import { SERVICES, SERVICE_ORDER } from "@/lib/content";
import { absoluteUrl, LINE_HREF, SITE } from "@/lib/site";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: `${SITE.name} ${SITE.nameEn}｜高雄旗山 Google 與 AI 搜尋健檢`,
    template: `%s｜${SITE.name}`,
  },
  description: SITE.description,
  applicationName: SITE.name,
  openGraph: {
    type: "website",
    locale: "zh_TW",
    siteName: `${SITE.name} ${SITE.nameEn}`,
    title: `${SITE.name}｜${SITE.slogan}`,
    description: SITE.description,
    images: [{ url: "/brand/og-image.jpg", width: 1200, height: 630, alt: `${SITE.name} 品牌標誌` }],
  },
  twitter: { card: "summary_large_image" },
  formatDetection: { telephone: false },
  // 上線前與預覽部署不允許收錄（正式上線時設定 SITE_INDEXING=on）
  robots: SITE.indexable
    ? { index: true, follow: true, googleBot: { index: true, follow: true, "max-snippet": -1, "max-image-preview": "large" } }
    : { index: false, follow: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#050d24",
};

const orgLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": ["Organization", "ProfessionalService"],
      "@id": absoluteUrl("/#org"),
      name: SITE.name,
      alternateName: [SITE.nameEn, SITE.shortName, "日月數位"],
      slogan: SITE.slogan,
      description: SITE.positioning,
      url: absoluteUrl("/"),
      logo: absoluteUrl("/icon.png"),
      image: absoluteUrl("/brand/og-image.jpg"),
      telephone: SITE.phones.map((p) => p.tel),
      areaServed: { "@type": "Country", name: SITE.areaServed },
      knowsAbout: ["生成式引擎優化（GEO）", "AI 搜尋曝光", "網路行銷顧問", "市場調查", "競品分析", "廣告設計", "短影音", "品牌形象", "成效分析"],
      ...(SITE.sameAs.length ? { sameAs: SITE.sameAs } : {}),
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: "服務項目",
        itemListElement: SERVICE_ORDER.map((k) => ({
          "@type": "Offer",
          itemOffered: { "@type": "Service", name: SERVICES[k].title, url: absoluteUrl(SERVICES[k].slug) },
        })),
      },
    },
    {
      "@type": "WebSite",
      "@id": absoluteUrl("/#website"),
      url: absoluteUrl("/"),
      name: SITE.name,
      alternateName: [SITE.nameEn, SITE.shortName],
      inLanguage: SITE.locale,
      publisher: { "@id": absoluteUrl("/#org") },
    },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang={SITE.locale}>
      <body>
        <a className="skip-link" href="#main">
          跳到主要內容
        </a>
        <JsonLd data={orgLd} />
        <SiteHeader logo={<LogoHorizontal priority />} />
        <main id="main">{children}</main>
        <SiteFooter />
        <nav className="mobile-bar" aria-label="快速聯絡">
          <a href={`tel:${SITE.phones[0].tel}`}>
            <Icon name="phone" />
            來電諮詢
          </a>
          <a href={LINE_HREF} target="_blank" rel="noopener noreferrer">
            <LineGlyph />
            LINE 諮詢
          </a>
          <Link href="/brand-check" className="mb-primary">
            免費健檢
          </Link>
        </nav>
      </body>
    </html>
  );
}

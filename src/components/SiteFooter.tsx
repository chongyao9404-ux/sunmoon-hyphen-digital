import Link from "next/link";
import { getSiteData } from "@/lib/cms/site-data";
import { lineContact } from "@/lib/cms/view";
import { LogoHorizontal } from "./Logo";

const SOCIAL_LABEL: Record<string, string> = {
  facebook: "Facebook",
  instagram: "Instagram",
  line: "LINE",
  youtube: "YouTube",
  threads: "Threads",
  tiktok: "TikTok",
  google: "Google 商家檔案",
  other: "社群",
};

export async function SiteFooter() {
  const data = await getSiteData();
  const line = lineContact(data);
  const { site, contact, navigation } = data;
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div className="footer-brand">
          <LogoHorizontal className="footer-logo" />
          <p className="footer-slogan">{site.slogan}</p>
          <p className="footer-desc">{navigation.footerDesc}</p>
          {data.social.links.length ? (
            <ul className="footer-social" aria-label="社群連結">
              {data.social.links.map((l) => (
                <li key={l.url}>
                  <a href={l.url} target="_blank" rel="noopener noreferrer">
                    {l.label || SOCIAL_LABEL[l.platform] || "社群"}
                  </a>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
        {data.services.length ? (
          <nav aria-label="服務項目" className="footer-col">
            <p className="footer-title">服務項目</p>
            <ul>
              {data.services.map((s) => (
                <li key={s.path}>
                  <Link href={s.path}>{s.title}</Link>
                </li>
              ))}
            </ul>
          </nav>
        ) : null}
        <nav aria-label="網站導覽" className="footer-col">
          <p className="footer-title">網站導覽</p>
          <ul>
            {navigation.footerLinks.map((n) => (
              <li key={`${n.href}-${n.label}`}>
                <Link href={n.href}>{n.label}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="footer-col">
          <p className="footer-title">聯絡我們</p>
          <address>
            {contact.phones.map((p) => (
              <a key={p.tel} href={`tel:${p.tel}`}>
                {p.display}
              </a>
            ))}
            {line ? (
              <a href={line.url} target="_blank" rel="noopener noreferrer">
                {line.label}
              </a>
            ) : null}
            {contact.email ? <a href={`mailto:${contact.email}`}>{contact.email}</a> : null}
            {contact.address ? <span>{contact.address}</span> : null}
            {contact.hours ? <span>服務時間：{contact.hours}</span> : null}
            <span>服務地區：{contact.areaServed}</span>
          </address>
        </div>
      </div>
      <div className="container footer-bottom">
        <p>
          © {new Date(site.lastUpdated).getFullYear() || new Date().getFullYear()} {site.name} {site.nameEn}
        </p>
        <p>
          最後更新：<time dateTime={site.lastUpdated}>{site.lastUpdated}</time>
        </p>
      </div>
    </footer>
  );
}

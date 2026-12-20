import Link from "next/link";
import { LINE_HREF, LINE_LABEL, MAIN_NAV, SERVICE_NAV, SITE } from "@/lib/site";
import { LogoHorizontal } from "./Logo";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div className="footer-brand">
          <LogoHorizontal className="footer-logo" />
          <p className="footer-slogan">{SITE.slogan}</p>
          <p className="footer-desc">站在經營者角度，透過市場調查、品牌設計與 AI 搜尋曝光，讓更多潛在客戶認識、找到您。</p>
        </div>
        <nav aria-label="服務項目" className="footer-col">
          <p className="footer-title">服務項目</p>
          <ul>
            {SERVICE_NAV.map((s) => (
              <li key={s.href}>
                <Link href={s.href}>{s.label}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label="網站導覽" className="footer-col">
          <p className="footer-title">網站導覽</p>
          <ul>
            <li>
              <Link href="/brand-check">免費品牌健檢</Link>
            </li>
            {MAIN_NAV.map((n) => (
              <li key={n.href}>
                <Link href={n.href}>{n.label}</Link>
              </li>
            ))}
            <li>
              <Link href="/privacy">隱私權政策</Link>
            </li>
          </ul>
        </nav>
        <div className="footer-col">
          <p className="footer-title">聯絡我們</p>
          <address>
            <span>高雄市旗山區（個人工作室）</span>
            {SITE.phones.map((p) => (
              <a key={p.tel} href={`tel:${p.tel}`}>
                {p.display}
              </a>
            ))}
            <a href={LINE_HREF} target="_blank" rel="noopener noreferrer">
              {LINE_LABEL}
            </a>
            <span>服務地區：{SITE.areaServed}</span>
          </address>
        </div>
      </div>
      <div className="container footer-bottom">
        <p>
          © {new Date(SITE.lastUpdated).getFullYear()} {SITE.name} {SITE.nameEn}
        </p>
        <p>
          最後更新：<time dateTime={SITE.lastUpdated}>{SITE.lastUpdated}</time>
        </p>
      </div>
    </footer>
  );
}

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";

export interface NavItem {
  href: string;
  label: string;
  desc?: string;
}

/** 導覽列（手機版可展開）。Logo 由伺服器端元件傳入，避免圖片進入用戶端 bundle。 */
export function SiteHeader({
  logo,
  services: SERVICE_NAV,
  main: MAIN_NAV,
  cta,
}: {
  logo: ReactNode;
  services: NavItem[];
  main: NavItem[];
  cta: { label: string; href: string };
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [openedAt, setOpenedAt] = useState(pathname);

  // 換頁時自動收合選單
  if (open && openedAt !== pathname) {
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.body.classList.add("nav-open");
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.classList.remove("nav-open");
    };
  }, [open]);

  const isActive = (href: string) => pathname === href;
  const serviceActive = SERVICE_NAV.some((s) => pathname === s.href);

  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link href="/" className="brand-link" aria-label="日月數位行銷 首頁">
          {logo}
        </Link>

        <button
          type="button"
          className="nav-toggle"
          aria-expanded={open}
          aria-controls="site-nav"
          onClick={() => {
            setOpenedAt(pathname);
            setOpen((v) => !v);
          }}
        >
          <span className="sr-only">{open ? "關閉選單" : "開啟選單"}</span>
          <span className="bar" />
          <span className="bar" />
          <span className="bar" />
        </button>

        <nav id="site-nav" className={`site-nav${open ? " open" : ""}`} aria-label="主要選單">
          <ul className="nav-list">
            {SERVICE_NAV.length ? (
            <li className={`nav-group${serviceActive ? " active" : ""}`}>
              <span className="nav-group-label">服務項目</span>
              <ul className="nav-sub">
                {SERVICE_NAV.map((s) => (
                  <li key={s.href}>
                    <Link href={s.href} aria-current={isActive(s.href) ? "page" : undefined}>
                      <span className="nav-sub-title">{s.label}</span>
                      {s.desc ? <span className="nav-sub-desc">{s.desc}</span> : null}
                    </Link>
                  </li>
                ))}
              </ul>
            </li>
            ) : null}
            {MAIN_NAV.map((n) => (
              <li key={n.href}>
                <Link href={n.href} className="nav-link" aria-current={isActive(n.href) ? "page" : undefined}>
                  {n.label}
                </Link>
              </li>
            ))}
            {cta.label && cta.href ? (
              <li className="nav-cta">
                <Link href={cta.href} className="btn btn-gold btn-sm">
                  {cta.label}
                </Link>
              </li>
            ) : null}
          </ul>
        </nav>
      </div>
    </header>
  );
}

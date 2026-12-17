"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import emblem from "../../../public/brand/logo-emblem.png";

export interface NavSection {
  title: string;
  items: { href: string; label: string }[];
}

export function Shell({ nav, user, children, logout }: { nav: NavSection[]; user: ReactNode; children: ReactNode; logout: ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const active = (href: string) => (href === "/admin" ? pathname === "/admin" : pathname === href || pathname.startsWith(`${href}/`));
  return (
    <div className={`adm-shell${open ? " nav-open" : ""}`}>
      <aside className="adm-side" aria-label="後台選單" onClick={(e) => (e.target as HTMLElement).closest("a") && setOpen(false)}>
        <Link href="/admin" className="adm-brand">
          <Image src={emblem} alt="" height={34} />
          <div>
            日月數位行銷
            <small>CMS 後台</small>
          </div>
        </Link>
        <nav className="adm-nav">
          {nav.map((s) => (
            <div key={s.title}>
              <p className="adm-nav-title">{s.title}</p>
              {s.items.map((i) => (
                <Link key={i.href} href={i.href} aria-current={active(i.href) ? "page" : undefined}>
                  {i.label}
                </Link>
              ))}
            </div>
          ))}
        </nav>
      </aside>
      <div className="adm-main">
        <div className="adm-top">
          <button type="button" className="adm-btn adm-btn-sm adm-menu-btn" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
            ☰ 選單
          </button>
          <div className="adm-spacer" />
          <a href="/" target="_blank" rel="noopener" className="adm-btn adm-btn-sm adm-btn-ghost">
            查看官網 ↗
          </a>
          <div className="adm-user">{user}</div>
          {logout}
        </div>
        {children}
      </div>
    </div>
  );
}

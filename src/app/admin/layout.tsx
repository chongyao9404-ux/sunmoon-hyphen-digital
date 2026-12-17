import type { Metadata } from "next";
import "./admin.css";

export const metadata: Metadata = {
  title: { default: "日月數位行銷 CMS", template: "%s｜日月 CMS" },
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default function AdminRootLayout({ children }: LayoutProps<"/admin">) {
  return <div className="adm">{children}</div>;
}

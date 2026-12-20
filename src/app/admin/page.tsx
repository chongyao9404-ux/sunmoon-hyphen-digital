import type { Metadata } from "next";
import Link from "next/link";
import Editor from "./Editor";

export const metadata: Metadata = { title: "內容管理", robots: { index:false, follow:false } };
export default function AdminPage() {
  return <section className="section"><div className="container"><p className="eyebrow">SUNMOON DIGITAL</p><h1>日月官網內容管理</h1><p><Link href="/admin/inquiries">查看申請收件清單</Link></p><Editor /></div></section>;
}

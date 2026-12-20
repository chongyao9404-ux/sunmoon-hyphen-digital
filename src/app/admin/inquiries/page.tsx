import type { Metadata } from "next";
import Link from "next/link";
import Inbox from "./Inbox";

export const metadata: Metadata = { title:"申請收件清單", robots:{index:false,follow:false} };

export default function Page() {
  return <section className="section"><div className="container"><p className="eyebrow">SUNMOON DIGITAL</p><h1>申請收件清單</h1><p>僅管理者使用。請勿把客戶資料分享給無關的人。</p><Link href="/admin">回內容管理／登入</Link><Inbox /></div></section>;
}

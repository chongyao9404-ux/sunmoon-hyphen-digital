import Link from "next/link";
import { LINE_HREF, SITE, pageMeta } from "@/lib/site";

export const metadata = pageMeta("/website-promotion", "網站與推廣", "網站先說清楚你做什麼、在哪裡、怎麼聯絡；推廣再把有需求的人帶到對的頁面。");

export default function OverviewPage() {
  return (
    <div className="sun-home">
      <header className="page-hero">
        <div className="container">
          <p className="eyebrow">日月數位行銷・高雄旗山</p>
          <h1>網站與推廣</h1>
          <p className="section-lead">網站先說清楚你做什麼、在哪裡、怎麼聯絡；推廣再把有需求的人帶到對的頁面。</p>
        </div>
      </header>
      <section className="section" aria-label="服務介紹">
        <div className="container">
          <div className="sun-cards">
            <article className="sun-card"><h2>網頁設計與網站製作</h2><p>規劃並製作官網，檢查手機版、服務說明與聯絡按鈕。優先讓客人不用翻找，就能查到資訊並用 LINE 詢問。</p><Link href="/consulting">了解相關服務</Link></article>
            <article className="sun-card"><h2>CMS 內容管理</h2><p>依更新需求規劃內容管理後台，讓你自行修改網站文字、替換照片和發布新文章。</p></article>
            <article className="sun-card"><h2>Google 與 AI 搜尋</h2><p>核對品牌資訊和搜尋結果，整理官網內容，讓搜尋工具容易讀到正確答案。</p><Link href="/geo-ai-search">了解相關服務</Link></article>
            <article className="sun-card"><h2>社群推廣與廣告投放</h2><p>依目標選素材與平台，把客人帶到對應頁面；再看有沒有帶來點擊和詢問，不只看曝光。</p><Link href="/social-ads">了解相關服務</Link></article>
          </div>
          <div className="btn-row" style={{ marginTop: "2rem" }}>
            <a className="btn btn-gold" href={LINE_HREF} target={SITE.line ? "_blank" : undefined} rel={SITE.line ? "noopener noreferrer" : undefined}>LINE 詢問服務</a>
            <Link href="/#services">回到服務總覽</Link>
          </div>
        </div>
      </section>
    </div>
  );
}

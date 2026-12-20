import Link from "next/link";
import { LINE_HREF, SITE, pageMeta } from "@/lib/site";

export const metadata = pageMeta("/brand-content", "品牌與內容", "先說清楚你的特色，再把同一個訊息做成廣告、貼文和短片。讓客人第一次看到就知道你在做什麼。");

export default function OverviewPage() {
  return (
    <div className="sun-home">
      <header className="page-hero">
        <div className="container">
          <p className="eyebrow">日月數位行銷・高雄旗山</p>
          <h1>品牌與內容</h1>
          <p className="section-lead">先說清楚你的特色，再把同一個訊息做成廣告、貼文和短片。讓客人第一次看到就知道你在做什麼。</p>
        </div>
      </header>
      <section className="section" aria-label="服務介紹">
        <div className="container">
          <div className="sun-cards">
            <article className="sun-card"><h2>品牌設計</h2><p>釐清你的客人是誰、你跟同類店家差在哪裡，再整理文字和視覺方向。</p><Link href="/brand-design">了解相關服務</Link></article>
            <article className="sun-card"><h2>廣告設計與貼文</h2><p>按實際使用的平台排版，講清楚服務、活動或優惠，並放一個明確的下一步。</p><Link href="/ad-design">了解相關服務</Link></article>
            <article className="sun-card"><h2>短影音製作</h2><p>用實拍素材規劃腳本、畫面和字幕，把看得見的商品或服務特色說清楚。</p><Link href="/short-video">了解相關服務</Link></article>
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

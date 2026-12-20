/* eslint-disable @next/next/no-img-element -- CMS accepts plain HTTPS images without proxying them. */
import type { Metadata } from "next";
import Link from "next/link";
import { getPublished } from "@/lib/cms/store";
import { LogoFull } from "@/components/Logo";
import { LINE_HREF, SITE } from "@/lib/site";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

const services = [
  { name: "搜尋健檢", href: "/geo-ai-search", text: "分開測試品牌名稱與顧客常問的問題，核對答案和引用來源，列出優先改善項目。" },
  { name: "品牌與內容", href: "/brand-content", text: "廣告設計、品牌內容和短影音製作，讓顧客一眼看懂你的特色。" },
  { name: "網站與推廣", href: "/website-promotion", text: "網頁設計、網站製作、CMS 內容管理與廣告投放，讓顧客找到對的頁面。" },
];

export default async function HomePage() {
  const cms = await getPublished();
  return (
    <div className="sun-home">
      <section className="hero" aria-labelledby="hero-title">
        <div className="container hero-grid">
          <div>
            <p className="eyebrow">高雄旗山・AEO 與 GEO 搜尋優化</p>
            <h1 id="hero-title">{cms.title || <>把品牌做好，<br /><span className="gold-grad">也讓客人找得到。</span></>}</h1>
            <p className="hero-lead">{cms.lead || "日月數位行銷（SunMoon Digital，簡稱日月行銷）從高雄旗山出發，協助在地店家整理品牌資訊，透過 AEO 把常見問題的答案寫清楚，再用 GEO 檢查 AI 找不找得到、會不會提到你的品牌。"}</p>
            <div className="btn-row">
              <a className="btn btn-gold" href={LINE_HREF} target={SITE.line ? "_blank" : undefined} rel={SITE.line ? "noopener noreferrer" : undefined}>LINE 詢問搜尋健檢</a>
            </div>
          </div>
          <div className="hero-visual">{cms.imageUrl ? <img className="hero-logo cms-hero-image" src={cms.imageUrl} alt={cms.imageAlt} referrerPolicy="no-referrer" /> : <LogoFull className="hero-logo" />}</div>
        </div>
      </section>

      <section className="section" id="services" aria-labelledby="services-title">
        <div className="container">
          <p className="eyebrow">SERVICES</p>
          <h2 id="services-title">你想先解決什麼？</h2>
          <div className="sun-cards">
            {services.map((service, index) => (
              <Link key={service.href} href={service.href} className="sun-card">
                <p className="eyebrow">0{index + 1}</p>
                <h3>{service.name}</h3>
                <p>{cms.services[index] || service.text}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-alt" aria-labelledby="sample-title">
        <div className="container">
          <p className="eyebrow">REPORT SAMPLE</p>
          <h2 id="sample-title">搜尋健檢報告，會看到什麼？</h2>
          <p className="section-lead">看得見問了什麼、哪些答案有來源，也看得見哪些平台尚未測試。先分清問題，再決定要改什麼。</p>
          <Link className="btn btn-white" href="/geo-ai-search#report-sample">看示範報告</Link>
        </div>
      </section>

      {cms.articles.length > 0 && <section className="section section-alt"><div className="container"><h2>日月行銷文章</h2><Link href="/articles">閱讀最新文章</Link></div></section>}

      <section className="section" aria-labelledby="questions-title">
        <div className="container sun-questions">
          <p className="eyebrow">FAQ</p>
          <h2 id="questions-title">搜尋健檢常見問題</h2>
          <details><summary>日月數位行銷在哪裡？</summary><p>日月數位行銷從高雄旗山出發，協助店家處理品牌、網路行銷與搜尋曝光。</p></details>
          <details><summary>健檢會幫我直接改網站嗎？</summary><p>健檢先確認現況並整理改善建議；如果需要代改網站或社群，可另行討論範圍。</p></details>
          <details><summary>做完能保證 Google 排第一或 AI 推薦嗎？</summary><p>不能。健檢提供可複查的結果和建議，不保證排名或推薦。改善後可用同一組問題重測。</p></details>
        </div>
      </section>
    </div>
  );
}

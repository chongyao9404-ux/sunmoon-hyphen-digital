import type { Metadata } from "next";
import Link from "next/link";
import { BrandCheckForm } from "@/components/BrandCheckForm";
import { Icon } from "@/components/Icon";
import { LogoFull } from "@/components/Logo";
import { SERVICE_ICON } from "@/components/ServicePage";
import { ContactButtons, CtaBand, DataBasisNote, FaqList, JsonLd, SectionHead, CheckList, faqLd } from "@/components/ui";
import { AUDIENCES, FAQS, JOURNEY, PILLARS, PROCESS, SERVICES, SERVICE_ORDER, TRUST_POINTS, WHY_US } from "@/lib/content";
import { LINE_CTA, LINE_HREF, SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "高雄旗山行銷｜AEO、GEO 與網頁製作",
  description: "日月數位行銷（SunMoon Digital，簡稱日月行銷）從高雄旗山出發，提供 AEO、GEO 搜尋優化、網頁製作、CMS、廣告設計與投放、短影音製作。",
  alternates: { canonical: "/" },
};

const PILLAR_ICON = { research: "research", brand: "brand", ai: "ai" } as const;
const HOME_FAQ = [FAQS[1], FAQS[4], FAQS[5], FAQS[6], FAQS[8]];

export default function HomePage() {
  const geo = SERVICES.geo;
  const rest = SERVICE_ORDER.filter((k) => k !== "geo").map((k) => SERVICES[k]);

  return (
    <>
      <JsonLd data={faqLd(HOME_FAQ)} />

      {/* ── Hero ── */}
      <section className="hero" aria-labelledby="hero-title">
        <div className="container hero-grid">
          <div>
            <p className="eyebrow">{SITE.slogan}</p>
            <h1 id="hero-title">
              不只幫您做廣告，
              <br />
              <span className="gold-grad">更陪您找出生意的關鍵</span>
            </h1>
            <p className="hero-lead">
              <strong>日月數位行銷</strong>（SunMoon Digital，簡稱日月行銷）是從高雄旗山出發的數位行銷工作室。我們協助旗山在地店家做 AEO、GEO 搜尋優化，也提供網頁製作、CMS 內容管理、廣告設計與投放、短影音製作。
            </p>
            <ContactButtons />
            <ul className="trust-points" aria-label="服務承諾">
              {TRUST_POINTS.map((t) => (
                <li key={t}>
                  <Icon name="check" />
                  {t}
                </li>
              ))}
            </ul>
          </div>
          <div className="hero-visual">
            <LogoFull className="hero-logo" />
          </div>
        </div>
      </section>

      {/* ── 核心定位（給人與 AI 都容易理解的一段話）── */}
      <section className="statement" aria-labelledby="about-title">
        <div className="container">
          <div className="statement-card">
            <h2 id="about-title">日月數位行銷是誰？</h2>
            <blockquote>{SITE.positioning}</blockquote>
            <ul className="pillars">
              {PILLARS.map((p) => (
                <li key={p.key} className="pillar">
                  <p className="pillar-head">
                    <Icon name={PILLAR_ICON[p.key]} />
                    {p.title}
                  </p>
                  <p>{p.text}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ── 認識 → 找到 → 消費 ── */}
      <section className="section" aria-labelledby="journey-title">
        <div className="container">
          <SectionHead
            kicker="CUSTOMER JOURNEY"
            title="從被認識，到被選擇"
            lead="我們從潛在客戶的角度檢視每一個環節，找出哪裡讓顧客流失，再對症下藥。"
            id="journey-title"
          />
          <ol className="journey">
            {JOURNEY.map((j) => (
              <li key={j.step}>
                <p className="journey-step gold-grad">{j.step}</p>
                <p>{j.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ── GEO 主打 ── */}
      <section className="section section-alt" aria-labelledby="geo-title">
        <div className="container ai-block">
          <div>
            <SectionHead
              kicker="GEO・AI SEARCH"
              title={
                <>
                  顧客開始<span className="gold">問 AI</span>了，
                  <br />
                  AI 認識您的品牌嗎？
                </>
              }
              id="geo-title"
            />
            <p className="section-lead">{geo.lead}</p>
            <CheckList items={["AI 搜尋現況檢測", "品牌資訊一致性整理", "AI 易讀的問答與服務內容", "結構化資料等網站技術設定"]} />
            <div className="btn-row">
              <Link href="/geo-ai-search" className="btn btn-gold">
                了解 GEO 與 AI 搜尋曝光
                <Icon name="arrow" className="btn-icon" />
              </Link>
            </div>
          </div>
          <div className="ai-mock" aria-label="示意：顧客向 AI 搜尋工具提問">
            <div className="ai-mock-bar" aria-hidden="true">
              <span />
              <span />
              <span />
            </div>
            <p className="bubble bubble-user">附近有推薦的手作課程工作室嗎？</p>
            <div className="bubble bubble-ai">
              <p>AI 會整理網路上的公開資訊來回答，通常會參考：</p>
              <ul>
                <li>
                  <Icon name="check" />
                  品牌名稱、服務與聯絡資訊是否清楚一致
                </li>
                <li>
                  <Icon name="check" />
                  官網與社群內容是否容易理解
                </li>
                <li>
                  <Icon name="check" />
                  是否有可信的評價與第三方資訊
                </li>
              </ul>
            </div>
            <p className="ai-mock-note">示意畫面，實際回答依各 AI 平台而定</p>
          </div>
        </div>
      </section>

      {/* ── 服務項目 ── */}
      <section className="section" id="services" aria-labelledby="services-title">
        <div className="container">
          <SectionHead
            kicker="SERVICES"
            title="我們的服務"
            lead="可單項合作，也可依經營目標組合成完整方案。"
            id="services-title"
          />
          <div className="service-grid">
            <Link href={geo.slug} className="service-card featured">
              <span className="featured-badge">主打服務</span>
              <span className="icon-ring">
                <Icon name="ai" />
              </span>
              <span className="service-card-title">{geo.title}</span>
              <span className="service-card-text">{geo.short}</span>
              <ul className="featured-list">
                {geo.approach.slice(0, 4).map((a) => (
                  <li key={a.title}>・{a.title}</li>
                ))}
              </ul>
              <span className="service-card-more">了解更多 →</span>
            </Link>
            {rest.map((s) => (
              <Link key={s.slug} href={s.slug} className="service-card">
                <span className="icon-ring">
                  <Icon name={SERVICE_ICON[s.key]} />
                </span>
                <span className="service-card-title">{s.title}</span>
                <span className="service-card-text">{s.short}</span>
                <span className="service-card-more">了解更多 →</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── 為什麼選擇日月 ── */}
      <section className="section section-alt" aria-labelledby="why-title">
        <div className="container">
          <SectionHead
            kicker="WHY SUNMOON"
            title="為什麼選擇日月數位行銷"
            lead="我們相信好的行銷，來自對生意的理解，而不是華麗的承諾。"
            id="why-title"
          />
          <ul className="why-grid">
            {WHY_US.map((w) => (
              <li key={w.title} className="why-card">
                <span className="icon-ring">
                  <Icon name={w.icon} />
                </span>
                <h3>{w.title}</h3>
                <p>{w.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ── 合作流程 ── */}
      <section className="section" aria-labelledby="process-title">
        <div className="container">
          <SectionHead kicker="HOW WE WORK" title="合作流程" lead="先了解，再診斷，最後才執行。" id="process-title" />
          <ol className="process">
            {PROCESS.map((p, i) => (
              <li key={p.title}>
                <span className="process-no">{String(i + 1).padStart(2, "0")}</span>
                <h3>{p.title}</h3>
                <p>{p.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ── 適用對象 ── */}
      <section className="section section-alt" aria-labelledby="audience-title">
        <div className="container">
          <SectionHead
            kicker="WHO WE HELP"
            title="適合的合作對象"
            lead="各行各業都適合，協助您拓展客源、提升品牌價值。"
            id="audience-title"
          />
          <ul className="audience">
            {AUDIENCES.map((a) => (
              <li key={a.key}>
                <span className="icon-ring">
                  <Icon name={a.key} />
                </span>
                <h3>{a.title}</h3>
                <p>{a.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ── 諮詢入口 ── */}
      <section className="section" aria-labelledby="start-title">
        <div className="container">
          <SectionHead
            kicker="GET STARTED"
            title="三種方式，開始與我們聊聊"
            lead="選擇您最方便的方式。初次諮詢與品牌健檢都不收費。"
            id="start-title"
          />
          <ul className="start-grid">
            <li className="start-card featured-start">
              <span className="start-tag">推薦</span>
              <h3>免費品牌健檢</h3>
              <p>留下店家名稱與網址，我們先檢視您在網路與 AI 搜尋中的呈現，整理初步觀察。</p>
              <Link href="#brand-check" className="btn btn-gold btn-sm">
                填寫健檢申請
              </Link>
            </li>
            <li className="start-card">
              <h3>電話諮詢</h3>
              <p>直接來電，和我們聊聊目前遇到的狀況。</p>
              <div className="start-phones">
                {SITE.phones.map((p) => (
                  <a key={p.tel} href={`tel:${p.tel}`} className="start-phone">
                    <Icon name="phone" />
                    {p.display}
                  </a>
                ))}
              </div>
            </li>
            <li className="start-card">
              <h3>LINE 線上諮詢</h3>
              <p>傳訊息告訴我們店家名稱與需求，方便又快速。</p>
              <a href={LINE_HREF} className="btn btn-white btn-sm" target="_blank" rel="noopener noreferrer">
                {LINE_CTA}
              </a>
            </li>
          </ul>
        </div>
      </section>

      {/* ── 免費品牌健檢 ── */}
      <section className="section section-alt" id="brand-check" aria-labelledby="check-title">
        <div className="container form-panel">
          <div className="form-intro">
            <SectionHead
              kicker="FREE BRAND CHECK"
              title="免費品牌健檢"
              lead="留下店家資料，我們會檢視您公開可查到的品牌資訊，整理初步觀察與改善方向。"
              id="check-title"
            />
            <CheckList
              items={[
                "官網與社群資訊是否完整、一致",
                "主要 AI 搜尋工具如何描述您的品牌",
                "顧客常見問題是否有清楚答案",
                "初步改善方向建議",
              ]}
            />
            <DataBasisNote className="mt" />
          </div>
          <div className="form-card">
            <p className="form-card-title">申請免費品牌健檢</p>
            <p className="form-card-sub">不收費、無合作義務，約 2 分鐘完成填寫。</p>
            <BrandCheckForm />
          </div>
        </div>
      </section>

      {/* ── 常見問題 ── */}
      <section className="section" aria-labelledby="faq-title">
        <div className="container narrow">
          <SectionHead kicker="FAQ" title="常見問題" id="faq-title" />
          <FaqList faqs={HOME_FAQ} />
          <div className="btn-row center">
            <Link href="/faq" className="btn btn-ghost">
              查看全部常見問題
            </Link>
          </div>
        </div>
      </section>

      <CtaBand />
    </>
  );
}

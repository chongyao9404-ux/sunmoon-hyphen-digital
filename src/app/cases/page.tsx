import type { Metadata } from "next";
import { Icon } from "@/components/Icon";
import { CtaBand, JsonLd, PageHero, breadcrumbLd } from "@/components/ui";
import { FEATURES, pageMeta } from "@/lib/site";

export const metadata: Metadata = {
  ...pageMeta("/cases", "客戶案例", "日月數位行銷客戶案例。所有案例皆在取得客戶同意後才會公開。"),
  // 案例尚未公開前，不讓搜尋引擎收錄佔位內容
  ...(FEATURES.casesPublished ? {} : { robots: { index: false, follow: true } }),
};

/**
 * 客戶案例（佔位內容）。
 * TODO：取得客戶書面同意後，替換為真實案例（產業、挑戰、做法、可公開的成果），並將 FEATURES.casesPublished 改為 true。
 * 成果描述請據實呈現，避免暗示保證效果。
 */
const PLACEHOLDERS = [
  { tag: "餐飲店家", title: "案例整理中", text: "將分享品牌資訊整理、AI 搜尋現況檢測與社群素材規劃的過程。" },
  { tag: "宮廟團體", title: "案例整理中", text: "將分享活動、法會與點燈宣傳的素材設計與資訊整理經驗。" },
  { tag: "個人工作室", title: "案例整理中", text: "將分享課程型品牌的定位梳理、內容規劃與成效追蹤方式。" },
];

export default function CasesPage() {
  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: "客戶案例", path: "/cases" }])} />
      <PageHero
        kicker="CASE STUDIES"
        title="客戶案例"
        lead="每個品牌的起點與目標都不同。我們重視客戶隱私，所有案例都會在取得客戶同意後才公開。"
        crumbs={[{ name: "客戶案例", path: "/cases" }]}
      />
      <section className="section">
        <div className="container">
          <p className="notice" role="note">
            <Icon name="shield" />
            <span>案例內容整理中。為保護客戶權益，案例須經客戶同意後才會公開；公開的成果將據實呈現，不代表其他品牌可獲得相同結果。</span>
          </p>
          <ul className="case-grid">
            {PLACEHOLDERS.map((c, i) => (
              <li key={i} className="card case-card">
                <div className="case-thumb" aria-hidden="true">
                  COMING SOON
                </div>
                <div className="case-body">
                  <span className="case-tag">{c.tag}</span>
                  <h2 className="h3">{c.title}</h2>
                  <p>{c.text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <CtaBand title="想了解我們能為您做什麼？" />
    </>
  );
}

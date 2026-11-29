import type { Metadata } from "next";
import { BrandCheckForm } from "@/components/BrandCheckForm";
import { CheckList, DataBasisNote, JsonLd, PageHero, SectionHead, breadcrumbLd } from "@/components/ui";
import { PROCESS } from "@/lib/content";
import { pageMeta } from "@/lib/site";

export const metadata: Metadata = pageMeta(
  "/brand-check",
  "免費品牌健檢",
  "免費檢視您公開可查到的品牌資訊：官網與社群一致性、AI 搜尋中的品牌描述與常見問題，整理初步觀察與改善方向。",
);

export default function BrandCheckPage() {
  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: "免費品牌健檢", path: "/brand-check" }])} />
      <PageHero
        kicker="FREE BRAND CHECK"
        title={
          <>
            免費<span className="gold-grad">品牌健檢</span>
          </>
        }
        lead="了解您的品牌在網路與 AI 搜尋中呈現的樣子，是改善的第一步。填寫表單後，我們會依公開資料與您提供的資訊，整理初步觀察與建議。"
        crumbs={[{ name: "免費品牌健檢", path: "/brand-check" }]}
      />
      <section className="section">
        <div className="container form-panel">
          <div className="form-intro">
            <SectionHead kicker="WHAT WE CHECK" title="健檢會看哪些地方？" />
            <CheckList
              items={[
                "官網、社群與各平台的品牌資訊是否完整一致",
                "主要 AI 搜尋工具如何描述您的品牌",
                "品牌特色與服務是否說得清楚",
                "顧客常見問題是否有明確答案",
                "初步改善方向與優先順序建議",
              ]}
            />
            <h2 className="mini-title">申請後的流程</h2>
            <ol className="mini-steps">
              {PROCESS.slice(0, 2).map((p, i) => (
                <li key={p.title}>
                  <strong>
                    {i + 1}. {p.title}
                  </strong>
                  ：{p.text}
                </li>
              ))}
            </ol>
            <DataBasisNote className="mt" />
          </div>
          <div className="form-card">
            <p className="form-card-title">填寫申請資料</p>
            <p className="form-card-sub">不收費、無合作義務，約 2 分鐘完成填寫。</p>
            <BrandCheckForm />
          </div>
        </div>
      </section>
    </>
  );
}

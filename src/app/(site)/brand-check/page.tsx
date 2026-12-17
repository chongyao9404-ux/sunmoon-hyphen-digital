import type { Metadata } from "next";
import { BrandCheckForm } from "@/components/BrandCheckForm";
import { CheckList, DataBasisNote, JsonLd, PageHero, SectionHead, breadcrumbLd } from "@/components/ui";
import { getSiteData } from "@/lib/cms/site-data";
import { marks, pageMeta } from "@/lib/cms/view";

export const revalidate = 60;

type Head = { kicker: string; title: string; lead: string; seo: Parameters<typeof pageMeta>[4] };

export async function generateMetadata(): Promise<Metadata> {
  const data = await getSiteData();
  const p = data.pages.brandCheck as Head;
  return pageMeta(data, "/brand-check", p.title.replace(/\*\*/g, ""), p.lead, p.seo);
}

export default async function BrandCheckPage() {
  const data = await getSiteData();
  const p = data.pages.brandCheck as Head;
  const PROCESS = ((data.home.process as { items?: { title: string; text: string }[] })?.items ?? []);
  const plainTitle = p.title.replace(/\*\*/g, "");
  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: plainTitle, path: "/brand-check" }])} />
      <PageHero kicker={p.kicker} title={marks(p.title)} lead={p.lead} crumbs={[{ name: plainTitle, path: "/brand-check" }]} />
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

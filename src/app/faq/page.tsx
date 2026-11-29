import type { Metadata } from "next";
import { CtaBand, DataBasisNote, FaqList, JsonLd, PageHero, breadcrumbLd, faqLd } from "@/components/ui";
import { FAQS } from "@/lib/content";
import { pageMeta } from "@/lib/site";

export const metadata: Metadata = pageMeta(
  "/faq",
  "常見問題",
  "關於 GEO 與 AI 搜尋曝光、免費品牌健檢、服務內容、費用與資料處理的常見問題。",
);

export default function FaqPage() {
  return (
    <>
      <JsonLd data={faqLd(FAQS)} />
      <JsonLd data={breadcrumbLd([{ name: "常見問題", path: "/faq" }])} />
      <PageHero
        kicker="FAQ"
        title="常見問題"
        lead="整理客戶最常詢問的問題。如果沒有找到您想知道的答案，歡迎直接來電或透過 LINE 詢問。"
        crumbs={[{ name: "常見問題", path: "/faq" }]}
      />
      <section className="section">
        <div className="container narrow">
          <FaqList faqs={FAQS} openFirst />
          <DataBasisNote className="mt" />
        </div>
      </section>
      <CtaBand />
    </>
  );
}

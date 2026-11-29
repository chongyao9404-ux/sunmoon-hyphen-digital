import type { Metadata } from "next";
import { LocalSearchSlot } from "@/components/LocalSearchSlot";
import { ServicePage } from "@/components/ServicePage";
import { FaqList, JsonLd, SectionHead, faqLd } from "@/components/ui";
import { FAQS, SERVICES } from "@/lib/content";
import { pageMeta } from "@/lib/site";

const s = SERVICES.geo;

export const metadata: Metadata = pageMeta(
  s.slug,
  "GEO 與 AI 搜尋曝光",
  "什麼是 GEO（生成式引擎優化）？日月數位行銷協助品牌整理資訊、建立 AI 易讀內容與結構化資料，讓 ChatGPT、Gemini、Perplexity 等 AI 搜尋工具正確認識並介紹您的品牌。",
);

const GEO_FAQ = [FAQS[1], FAQS[2], FAQS[7]];

export default function GeoPage() {
  return (
    <>
      <JsonLd data={faqLd(GEO_FAQ)} />
      <ServicePage
        service={s}
        kicker="GEO・AI SEARCH VISIBILITY"
        heroTitle={
          <>
            GEO 與 <span className="gold-grad">AI 搜尋曝光</span>
          </>
        }
        before={
          <section className="section" aria-labelledby="what-title">
            <div className="container">
              <SectionHead
                kicker="WHAT IS GEO"
                title="什麼是 GEO？"
                lead="GEO（Generative Engine Optimization，生成式引擎優化）是讓 AI 搜尋工具在回答問題時，能正確理解、描述並引用您品牌的一系列做法。"
                id="what-title"
              />
              <div className="compare" role="region" aria-label="傳統 SEO 與 GEO 比較" tabIndex={0}>
                <table>
                  <thead>
                    <tr>
                      <th scope="col">比較項目</th>
                      <th scope="col">傳統 SEO</th>
                      <th scope="col" className="hl">
                        GEO（AI 搜尋曝光）
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <th scope="row">顧客怎麼找</th>
                      <td>輸入關鍵字，點選搜尋結果連結</td>
                      <td className="hl">直接用一句話詢問 AI，閱讀 AI 整理的答案</td>
                    </tr>
                    <tr>
                      <th scope="row">目標</th>
                      <td>網頁在搜尋結果中排名靠前</td>
                      <td className="hl">品牌在 AI 回答中被正確提及與引用</td>
                    </tr>
                    <tr>
                      <th scope="row">重點工作</th>
                      <td>關鍵字、網頁結構、外部連結</td>
                      <td className="hl">清楚一致的品牌資訊、問答式內容、結構化資料、可信的第三方資訊</td>
                    </tr>
                    <tr>
                      <th scope="row">兩者關係</th>
                      <td colSpan={2} className="hl">
                        相輔相成：良好的網站基礎有助於 AI 理解，GEO 則讓品牌在新的搜尋方式中被看見。
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <ul className="platforms" aria-label="常見的 AI 搜尋工具">
                <li>ChatGPT</li>
                <li>Gemini</li>
                <li>Perplexity</li>
                <li>Google AI 摘要</li>
                <li>Microsoft Copilot</li>
              </ul>
            </div>
          </section>
        }
        after={
          <>
            <LocalSearchSlot />
            <section className="section" aria-labelledby="geo-faq-title">
              <div className="container narrow">
                <SectionHead kicker="FAQ" title="GEO 常見問題" id="geo-faq-title" />
                <FaqList faqs={GEO_FAQ} />
              </div>
            </section>
          </>
        }
      />
    </>
  );
}

import type { Metadata } from "next";
import { LocalSearchSlot } from "@/components/LocalSearchSlot";
import { ServicePage } from "@/components/ServicePage";
import { SectionHead } from "@/components/ui";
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
                title="AEO 與 GEO 有什麼差別？"
                lead="AEO（答案引擎最佳化）是把顧客常問的問題寫成清楚的答案；GEO（生成式引擎最佳化）是改善生成式 AI 找到、理解和引用品牌資訊的機會。兩者可以用同一份網站內容一起做。"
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
              <h3 className="mini-title center">GEO 適合哪些品牌？</h3>
              <ul className="geo-fit">
                <li>顧客會先上網或問 AI 比較再決定的行業，例如課程、美容、餐飲與專業服務。</li>
                <li>品牌資訊散落在官網、社群與各平台，說法不一致的店家。</li>
                <li>已經有好口碑，但在網路上不容易被找到的在地品牌。</li>
                <li>準備推出新服務，希望一開始就把資訊整理清楚的團隊。</li>
              </ul>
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
            <section className="section section-alt" id="report-sample" aria-labelledby="report-sample-title">
              <div className="container">
                <SectionHead kicker="SAMPLE REPORT" title="搜尋健檢報告示範" lead="以下為虛構的旗山花店情境，僅示範報告寫法，不是實際客戶、搜尋結果或成效。" id="report-sample-title" />
                <div className="compare" role="region" aria-label="示範報告檢測明細" tabIndex={0}>
                  <table>
                    <thead><tr><th scope="col">檢查項目</th><th scope="col">怎麼記錄</th><th scope="col">下一步</th></tr></thead>
                    <tbody>
                      <tr><th scope="row">品牌名稱搜尋</th><td>記錄搜尋詞、測試時間、是否出現官網及來源。</td><td>核對名稱、網址與營業資訊是否一致。</td></tr>
                      <tr><th scope="row">旗山哪裡可以訂花？</th><td>另外記錄不帶店名時有沒有被提到、引用哪一頁。</td><td>讓服務頁清楚交代訂購方式、取貨地點與聯絡方式。</td></tr>
                      <tr><th scope="row">平台未測到</th><td>標示「未測試」或實際原因，不填零分或當成沒被推薦。</td><td>等能測試時補上原始回答和來源。</td></tr>
                    </tbody>
                  </table>
                </div>
                <p className="section-lead">這份健檢會提供觀察結果和改善順序，不承諾排名、推薦或客流。</p>
              </div>
            </section>
            <LocalSearchSlot />
          </>
        }
        extraFaqs={GEO_FAQ}
      />
    </>
  );
}

import type { ServiceView } from "@/lib/cms/site-data";
import { CheckList, SectionHead } from "./ui";

/** 原網站為特定服務設計的專屬區塊（後台「專屬內容區塊」選擇） */
export function ServiceSpecialSection({ service }: { service: ServiceView }) {
  if (service.specialSection === "owner-questions" && service.ownerQuestions.length) {
    return (
      <section className="section" aria-labelledby="owner-title">
        <div className="container split">
          <div>
            <SectionHead
              kicker="OWNER'S VIEW"
              title="從經營者的角度出發"
              lead="我們不會一開始就推薦工具或方案，而是先和您一起回答這些經營問題，再決定要做什麼、先做什麼。"
              id="owner-title"
            />
          </div>
          <CheckList items={service.ownerQuestions} />
        </div>
      </section>
    );
  }
  if (service.specialSection === "geo-intro") {
    return (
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
                    GEO（生成式引擎優化）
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
    );
  }
  return null;
}

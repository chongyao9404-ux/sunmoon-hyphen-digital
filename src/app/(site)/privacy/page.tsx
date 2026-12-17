import type { Metadata } from "next";
import { JsonLd, PageHero, breadcrumbLd } from "@/components/ui";
import { getSiteData } from "@/lib/cms/site-data";
import { pageMeta } from "@/lib/cms/view";

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  return pageMeta(await getSiteData(),
  "/privacy",
  "隱私權政策",
  "日月數位行銷如何蒐集、使用與保護您在網站表單中提供的個人資料。",
  );
}

/**
 * 依《個人資料保護法》第 8 條告知事項撰寫之初稿。
 * TODO：正式上線前請確認公司／負責人名稱等資訊，並視需要請法律專業人士審閱。
 */
export default async function PrivacyPage() {
  const data = await getSiteData();
  const SITE = { ...data.site, phones: data.contact.phones };
  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: "隱私權政策", path: "/privacy" }])} />
      <PageHero
        kicker="PRIVACY"
        title="隱私權政策"
        lead="我們重視您的個人資料。以下說明您在本網站填寫表單時，我們如何蒐集、使用與保護這些資料。"
        crumbs={[{ name: "隱私權政策", path: "/privacy" }]}
      />
      <section className="section">
        <div className="container narrow prose">
          <h2>一、蒐集者</h2>
          <p>{SITE.name}（{SITE.nameEn}，以下稱「我們」）。</p>

          <h2>二、蒐集目的</h2>
          <p>回覆您的諮詢、提供免費品牌健檢與行銷顧問服務，以及與您聯繫相關事宜。</p>

          <h2>三、蒐集的個人資料類別</h2>
          <ul>
            <li>姓名、聯絡方式（電話、Email 或 LINE ID 等您選擇提供的方式）</li>
            <li>店家／品牌名稱、網址或社群連結</li>
            <li>您填寫的需求說明內容</li>
          </ul>
          <p>為防止濫用，系統會以不可還原的方式處理連線位址以限制送出頻率，不會儲存原始 IP 位址。</p>

          <h2>四、利用期間、地區、對象及方式</h2>
          <ul>
            <li>期間：自您送出表單起，至蒐集目的完成或您要求刪除為止。</li>
            <li>地區：資料儲存於我們委託之雲端服務，可能位於中華民國境外。</li>
            <li>對象：僅限我們內部為提供服務之人員使用，不會出售或提供給無關的第三方。</li>
            <li>方式：以加密方式儲存，僅於聯繫與提供服務時解密使用。</li>
          </ul>

          <h2>五、您的權利</h2>
          <p>
            您可以隨時請求查詢、閱覽、製給複製本、補充或更正、停止蒐集處理或利用，以及刪除您的個人資料。請來電
            {SITE.phones.map((p, i) => (
              <span key={p.tel}>
                {i > 0 ? "或" : " "}
                <a href={`tel:${p.tel}`}>{p.display}</a>
              </span>
            ))}
            ，或透過 LINE 與我們聯繫。
          </p>

          <h2>六、不提供資料的影響</h2>
          <p>您可以自由選擇是否填寫表單；若未提供必要欄位，我們將無法透過表單回覆您，但您仍可直接來電或透過 LINE 聯繫我們。</p>

          <h2>七、政策更新</h2>
          <p>
            本政策如有修訂，將公布於本頁面。最後更新日期：<time dateTime={SITE.lastUpdated}>{SITE.lastUpdated}</time>。
          </p>
        </div>
      </section>
    </>
  );
}

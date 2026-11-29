import { FEATURES } from "@/lib/site";
import { Icon } from "./Icon";
import { SectionHead } from "./ui";

/**
 * 【預留版位】Google 地圖／在地搜尋優化說明。
 * 第一版不主動強調：FEATURES.localSearch 為 false 時不顯示任何內容。
 * 未來開放時，將 src/lib/site.ts 的 FEATURES.localSearch 改為 true，並視需要調整以下文案。
 */
export function LocalSearchSlot() {
  if (!FEATURES.localSearch) return null;
  return (
    <section className="section" id="local-search" aria-labelledby="local-title">
      <div className="container narrow">
        <SectionHead
          kicker="LOCAL SEARCH"
          title="在地搜尋與 Google 地圖"
          lead="除了 AI 搜尋，顧客也常透過地圖尋找附近的店家。我們可以協助整理商家檔案與在地資訊，讓顧客更容易找到您。"
          id="local-title"
        />
        <div className="data-note">
          <Icon name="pin" className="data-note-icon" />
          <p>商家檔案資訊完整度檢視、營業資訊與服務項目整理、評論回覆建議。實際呈現由平台決定，我們不保證特定排名。</p>
        </div>
      </div>
    </section>
  );
}

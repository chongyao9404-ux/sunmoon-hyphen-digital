import type { Metadata } from "next";
import { ServicePage } from "@/components/ServicePage";
import { CheckList, SectionHead } from "@/components/ui";
import { SERVICES } from "@/lib/content";
import { pageMeta } from "@/lib/site";

const s = SERVICES.consulting;

export const metadata: Metadata = pageMeta(
  s.slug,
  s.title,
  "日月數位行銷的網路行銷顧問服務，站在經營者角度盤點現況、診斷問題，依目標與預算提出可執行的行動計畫，並定期陪跑檢討。",
);

/** 經營者視角的檢視問題（顧問診斷時會一起討論） */
const OWNER_QUESTIONS = [
  "主要營收來自哪些產品或服務？哪些最值得推廣？",
  "目前的顧客從哪裡知道我們？哪個管道帶來最多詢問？",
  "潛在顧客在「認識 → 找到 → 消費」哪一步流失最多？",
  "和同業相比，顧客選擇我們的理由是什麼？",
  "每月可投入的行銷時間、人力與預算有多少？",
  "接下來三到六個月，最想達成的經營目標是什麼？",
];

export default function ConsultingPage() {
  return (
    <ServicePage
      service={s}
      kicker="MARKETING CONSULTING"
      before={
        <section className="section" aria-labelledby="owner-title">
          <div className="container split">
            <div>
              <SectionHead
                kicker="OWNER'S VIEW"
                title="從經營者的角度出發"
                lead="我們不會一開始就推薦廣告或工具，而是先和您一起回答這些經營問題，再決定行銷要做什麼、先做什麼。"
                id="owner-title"
              />
            </div>
            <CheckList items={OWNER_QUESTIONS} />
          </div>
        </section>
      }
    />
  );
}

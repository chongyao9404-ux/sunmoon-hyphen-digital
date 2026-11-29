import type { Metadata } from "next";
import { ServicePage } from "@/components/ServicePage";
import { SERVICES } from "@/lib/content";
import { pageMeta } from "@/lib/site";

const s = SERVICES.research;

export const metadata: Metadata = pageMeta(s.slug, s.title, "以公開資料與客戶提供資訊為基礎，整理目標顧客輪廓、市場趨勢與競爭對手做法，協助品牌找出差異化與機會點。");

export default function MarketResearchPage() {
  return <ServicePage service={s} kicker="MARKET RESEARCH" />;
}

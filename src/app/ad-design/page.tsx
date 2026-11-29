import type { Metadata } from "next";
import { ServicePage } from "@/components/ServicePage";
import { SERVICES } from "@/lib/content";
import { pageMeta } from "@/lib/site";

const s = SERVICES.design;

export const metadata: Metadata = pageMeta(s.slug, s.title, "海報、DM、活動宣傳與社群廣告素材設計，依品牌規範與行銷目標製作，讓訊息清楚、風格一致。");

export default function AdDesignPage() {
  return <ServicePage service={s} kicker="AD DESIGN" />;
}

import type { Metadata } from "next";
import { ServicePage } from "@/components/ServicePage";
import { SERVICES } from "@/lib/content";
import { pageMeta } from "@/lib/site";

const s = SERVICES.social;

export const metadata: Metadata = pageMeta(s.slug, s.title, "Facebook、Instagram 社群廣告投放規劃：受眾設定、素材與文案測試、預算安排與數據優化。");

export default function SocialAdsPage() {
  return <ServicePage service={s} kicker="SOCIAL ADS" />;
}

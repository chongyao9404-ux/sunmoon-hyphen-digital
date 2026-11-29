import type { Metadata } from "next";
import { ServicePage } from "@/components/ServicePage";
import { SERVICES } from "@/lib/content";
import { pageMeta } from "@/lib/site";

const s = SERVICES.design;

export const metadata: Metadata = pageMeta(s.slug, s.title, "海報、DM、短影音與品牌形象設計，依市場與品牌診斷結果製作，讓品牌形象一致、訊息清楚。");

export default function AdDesignPage() {
  return <ServicePage service={s} kicker="AD DESIGN" />;
}

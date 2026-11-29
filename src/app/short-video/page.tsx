import type { Metadata } from "next";
import { ServicePage } from "@/components/ServicePage";
import { SERVICES } from "@/lib/content";
import { pageMeta } from "@/lib/site";

const s = SERVICES.video;

export const metadata: Metadata = pageMeta(s.slug, s.title, "短影音主題企劃、腳本撰寫、拍攝建議與剪輯，製作適合 Reels、Shorts 等平台的品牌短影音。");

export default function ShortVideoPage() {
  return <ServicePage service={s} kicker="SHORT VIDEO" />;
}

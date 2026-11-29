import type { Metadata } from "next";
import { ServicePage } from "@/components/ServicePage";
import { SERVICES } from "@/lib/content";
import { pageMeta } from "@/lib/site";

const s = SERVICES.performance;

export const metadata: Metadata = pageMeta(s.slug, s.title, "整理廣告、社群、網站與 AI 搜尋的相關數據，用看得懂的方式說明成果，並提出下一階段調整建議。");

export default function PerformancePage() {
  return <ServicePage service={s} kicker="PERFORMANCE ANALYSIS" />;
}

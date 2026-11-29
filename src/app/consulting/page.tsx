import type { Metadata } from "next";
import { ServicePage } from "@/components/ServicePage";
import { SERVICES } from "@/lib/content";
import { pageMeta } from "@/lib/site";

const s = SERVICES.consulting;

export const metadata: Metadata = pageMeta(s.slug, s.title, "日月數位行銷的網路行銷顧問服務，站在經營者角度盤點現況、診斷問題，依目標與預算提出可執行的行動計畫，並定期陪跑檢討。");

export default function ConsultingPage() {
  return <ServicePage service={s} kicker="MARKETING CONSULTING" />;
}

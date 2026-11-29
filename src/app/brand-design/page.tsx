import type { Metadata } from "next";
import { ServicePage } from "@/components/ServicePage";
import { SERVICES } from "@/lib/content";
import { pageMeta } from "@/lib/site";

const s = SERVICES.brand;

export const metadata: Metadata = pageMeta(s.slug, s.title, "依市場與顧客調查整理品牌定位、核心訊息與視覺規範，讓官網、社群、印刷品與店面呈現一致的品牌形象。");

export default function BrandDesignPage() {
  return <ServicePage service={s} kicker="BRAND IDENTITY" />;
}

import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${SITE.name} ${SITE.nameEn}`,
    short_name: SITE.name,
    description: "站在經營者角度的數位行銷顧問：市場分析、品牌設計、網路推廣、AI 搜尋優化、GEO、廣告投放、網站設計與 AI 顧問。",
    lang: "zh-Hant-TW",
    start_url: "/",
    display: "standalone",
    background_color: "#040a1d",
    theme_color: "#050d24",
    icons: [{ src: "/icon.png", sizes: "512x512", type: "image/png" }],
  };
}

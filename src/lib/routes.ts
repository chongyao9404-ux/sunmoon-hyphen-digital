import { FEATURES } from "./site";

/** 可公開收錄的頁面（sitemap 與 llms.txt 共用） */
export const PUBLIC_ROUTES: { path: string; title: string; priority: number }[] = [
  { path: "/", title: "首頁", priority: 1 },
  { path: "/geo-ai-search", title: "GEO 與 AI 搜尋曝光", priority: 0.9 },
  { path: "/consulting", title: "網路行銷顧問", priority: 0.8 },
  { path: "/market-research", title: "市場調查與競品分析", priority: 0.8 },
  { path: "/brand-content", title: "品牌與內容", priority: 0.8 },
  { path: "/website-promotion", title: "網站與推廣", priority: 0.8 },
  { path: "/brand-design", title: "品牌形象設計", priority: 0.8 },
  { path: "/ad-design", title: "廣告設計", priority: 0.8 },
  { path: "/short-video", title: "短影音行銷", priority: 0.8 },
  { path: "/social-ads", title: "社群廣告投放", priority: 0.8 },
  { path: "/performance", title: "成效分析", priority: 0.8 },
  { path: "/brand-check", title: "免費品牌健檢", priority: 0.8 },
  ...(FEATURES.casesPublished ? [{ path: "/cases", title: "客戶案例", priority: 0.7 }] : []),
  { path: "/faq", title: "常見問題", priority: 0.7 },
  { path: "/contact", title: "聯絡我們", priority: 0.7 },
  { path: "/privacy", title: "隱私權政策", priority: 0.3 },
];

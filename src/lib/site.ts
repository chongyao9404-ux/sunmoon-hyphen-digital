/**
 * 全站共用設定（品牌資訊、聯絡方式、選單、功能開關）。
 * 頁面文字、結構化資料（JSON-LD）、sitemap 與 llms.txt 都從這裡讀取，避免資訊不一致。
 */

function resolveSiteUrl(): string {
  const explicit = process.env.SITE_URL?.trim();
  if (explicit) return explicit.replace(/\/+$/, "");
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (vercel) return `https://${vercel}`;
  return "http://localhost:3000";
}

export const SITE = {
  name: "日月數位行銷",
  nameEn: "SunMoon Digital",
  slogan: "讓品牌發光・讓世界看見",
  url: resolveSiteUrl(),
  locale: "zh-Hant-TW",
  /** 核心定位（首頁與結構化資料使用） */
  positioning:
    "我們不只是幫您製作廣告，而是站在經營者的角度，透過市場調查、品牌設計與 AI 搜尋曝光，協助找出經營與行銷問題，讓更多潛在客戶認識、找到您，並增加消費機會。",
  description:
    "日月數位行銷（SunMoon Digital）是站在經營者角度的數位行銷顧問團隊，提供 GEO 與 AI 搜尋曝光、網路行銷顧問、市場調查與競品分析、廣告設計與成效分析服務。",
  phones: [
    { display: "0909-589-030", tel: "+886909589030" },
    { display: "0988-698-230", tel: "+886988698230" },
  ],
  /**
   * LINE 官方帳號加好友連結。
   * TODO：開通後填入，例如 "https://line.me/R/ti/p/@xxxxxxx"；未設定時按鈕會導向聯絡頁的 LINE 區塊。
   */
  lineUrl: (process.env.NEXT_PUBLIC_LINE_URL?.trim() || null) as string | null,
  /** 社群與商家檔案網址（填入後會自動加入 JSON-LD 的 sameAs，協助 AI 辨識品牌） */
  sameAs: [] as string[],
  /** 服務地區（頁面、結構化資料與 llms.txt 共用） */
  areaServed: ["高雄市", "台中市"] as string[],
  lastUpdated: "2026-11-29",
} as const;

/** 功能開關 */
export const FEATURES = {
  /**
   * Google 地圖／在地搜尋優化說明（預留版位）。
   * 第一版不主動強調；改為 true 後會出現在 GEO 頁面與服務列表中。
   */
  localSearch: false,
  /** 客戶案例：取得客戶書面同意並填入真實內容前，維持 false（頁面顯示整理中，且不被搜尋引擎收錄） */
  casesPublished: false,
} as const;

export const AREA_TEXT = SITE.areaServed.join("、");

/** 結構化資料用的服務地區 */
export const AREA_LD = SITE.areaServed.map((name) => ({ "@type": "City", name, containedInPlace: { "@type": "Country", name: "台灣" } }));

export const LINE_HREF = SITE.lineUrl ?? "/contact#line";

export interface NavItem {
  href: string;
  label: string;
  desc?: string;
}

export const SERVICE_NAV: NavItem[] = [
  { href: "/geo-ai-search", label: "GEO 與 AI 搜尋曝光", desc: "讓 AI 搜尋認識、引用並推薦您的品牌" },
  { href: "/consulting", label: "網路行銷顧問", desc: "站在經營者角度，找出問題與方向" },
  { href: "/market-research", label: "市場調查與競品分析", desc: "了解市場、顧客與競爭對手" },
  { href: "/ad-design", label: "廣告設計", desc: "海報、DM、短影音、品牌形象" },
  { href: "/performance", label: "成效分析", desc: "用數據檢視成果、調整策略" },
];

export const MAIN_NAV: NavItem[] = [
  { href: "/cases", label: "客戶案例" },
  { href: "/faq", label: "常見問題" },
  { href: "/contact", label: "聯絡我們" },
];

export function absoluteUrl(path = "/"): string {
  return `${SITE.url}${path.startsWith("/") ? path : `/${path}`}`;
}

/** 各頁 metadata：標題、描述與 canonical（避免所有頁面都指向首頁） */
export function pageMeta(path: string, title: string, description: string) {
  return {
    title,
    description,
    alternates: { canonical: path },
    // openGraph 在子頁會整組覆蓋上層設定，因此重新帶入共用欄位
    openGraph: {
      type: "website" as const,
      locale: "zh_TW",
      siteName: `${SITE.name} ${SITE.nameEn}`,
      title: `${title}｜${SITE.name}`,
      description,
      url: path,
      images: [{ url: "/brand/og-image.jpg", width: 1200, height: 630, alt: `${SITE.name} 品牌標誌` }],
    },
  };
}

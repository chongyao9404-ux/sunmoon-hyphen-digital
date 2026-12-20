import { SERVICES, SERVICE_ORDER } from "./content";

/**
 * 全站共用設定（品牌資訊、聯絡方式、選單、功能開關）。
 * 頁面文字、結構化資料（JSON-LD）、sitemap 與 llms.txt 都從這裡讀取，避免資訊不一致。
 */

type Env = Record<string, string | undefined>;

/**
 * 正式網址（canonical、sitemap、結構化資料使用）。
 * 優先順序：SITE_URL → Vercel 正式網域（VERCEL_PROJECT_PRODUCTION_URL）→ 本機。
 * 預覽部署也會指向正式網域，避免搜尋引擎把預覽網址當成正本。
 */
export function resolveSiteUrl(env: Env = process.env): string {
  const explicit = env.SITE_URL?.trim();
  if (explicit) {
    try {
      const u = new URL(explicit);
      if (u.protocol === "https:" || u.hostname === "localhost") return u.origin;
    } catch {
      /* 格式錯誤時改用下一個來源 */
    }
  }
  const vercel = env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (vercel) return `https://${vercel.replace(/^https?:\/\//, "").replace(/\/+$/, "")}`;
  return "http://localhost:3000";
}

/**
 * 是否允許搜尋引擎收錄。
 * 上線前保護：必須在「正式環境」明確設定 SITE_INDEXING=on 才開放收錄；
 * 預覽部署（VERCEL_ENV=preview）一律不收錄。
 */
export function resolveIndexable(env: Env = process.env): boolean {
  if (env.VERCEL_ENV && env.VERCEL_ENV !== "production") return false;
  return env.SITE_INDEXING?.trim().toLowerCase() === "on";
}

export interface LineContact {
  url: string;
  /** 是否為已確認的 LINE 官方帳號（未確認前不得標示為官方帳號） */
  official: boolean;
  /** 一般稱呼，例如頁尾、聯絡頁標題 */
  label: string;
  /** 行動按鈕文字 */
  cta: string;
}

/** 目前使用中的暫用 LINE 諮詢連結（可用 NEXT_PUBLIC_LINE_URL 替換） */
export const DEFAULT_LINE_URL = "https://line.me/ti/p/tjZq5Y4nw6";
const LINE_HOSTS = new Set(["line.me", "lin.ee", "page.line.me"]);

export function resolveLine(env: Env = process.env): LineContact | null {
  const raw = env.NEXT_PUBLIC_LINE_URL?.trim() || DEFAULT_LINE_URL;
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return null;
  }
  if (url.protocol !== "https:" || !LINE_HOSTS.has(url.hostname)) return null;
  const official = env.NEXT_PUBLIC_LINE_OFFICIAL?.trim() === "1";
  return {
    url: url.toString(),
    official,
    label: official ? "LINE 官方帳號" : "LINE 諮詢",
    cta: official ? "立即加入 LINE 官方帳號" : "LINE 線上諮詢",
  };
}

export const SITE = {
  name: "日月數位行銷",
  nameEn: "SunMoon Digital",
  shortName: "日月行銷",
  slogan: "讓品牌發光・讓世界看見",
  url: resolveSiteUrl(),
  indexable: resolveIndexable(),
  locale: "zh-Hant-TW",
  /** 核心定位（首頁與結構化資料使用） */
  positioning:
    "我們不只是幫您製作廣告，而是站在經營者的角度，透過市場調查、品牌設計與 AI 搜尋曝光，協助找出經營與行銷問題，讓更多潛在客戶認識、找到您，並增加消費機會。",
  description:
    "高雄旗山的日月數位行銷（SunMoon Digital，簡稱日月行銷），提供 Google 與 AI 搜尋健檢、GEO、品牌設計、廣告與短影音行銷。查看健檢內容與示範報告，透過 LINE 聯絡。",
  phones: [
    { display: "0909-589-030", tel: "+886909589030" },
    { display: "0988-698-230", tel: "+886988698230" },
  ],
  line: resolveLine(),
  /** 已確認的官方社群與商家檔案網址（填入後會自動加入 JSON-LD 的 sameAs，協助 AI 辨識品牌） */
  sameAs: [] as string[],
  areaServed: "台灣",
  lastUpdated: "2026-12-20",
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

export const LINE_HREF = SITE.line?.url ?? "/contact#line";
export const LINE_LABEL = SITE.line?.label ?? "LINE 諮詢";
export const LINE_CTA = SITE.line?.cta ?? "LINE 線上諮詢";

export interface NavItem {
  href: string;
  label: string;
  desc?: string;
}

export const SERVICE_NAV: NavItem[] = SERVICE_ORDER.map((k) => ({
  href: SERVICES[k].slug,
  label: SERVICES[k].title,
  desc: SERVICES[k].short,
}));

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

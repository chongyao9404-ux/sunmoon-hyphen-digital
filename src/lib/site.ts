/**
 * 網址、收錄與 LINE 連結的判斷規則（依環境變數與 CMS 設定）。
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

/** 環境相關的固定設定（品牌文字、聯絡方式、選單等內容改由 CMS 管理，見 src/lib/cms） */
export const SITE = {
  name: "日月數位行銷",
  nameEn: "SunMoon Digital",
  url: resolveSiteUrl(),
  locale: "zh-Hant-TW",
} as const;

export function absoluteUrl(path = "/"): string {
  return `${SITE.url}${path.startsWith("/") ? path : `/${path}`}`;
}

import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV !== "production";
// 與 src/lib/site.ts 的 resolveIndexable 相同規則：正式環境且 SITE_INDEXING=on 才允許收錄
const indexable =
  (!process.env.VERCEL_ENV || process.env.VERCEL_ENV === "production") &&
  process.env.SITE_INDEXING?.trim().toLowerCase() === "on";

// CMS 媒體檔存放於 Supabase Storage（公開 bucket），需加入圖片／影片來源
let mediaOrigin = "";
try {
  if (process.env.SUPABASE_URL) mediaOrigin = new URL(process.env.SUPABASE_URL).origin;
} catch {
  mediaOrigin = "";
}
const ga = "https://www.googletagmanager.com";
const gaConnect = "https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com";

const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""} ${ga} https://va.vercel-scripts.com`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: blob: ${mediaOrigin} https://*.google-analytics.com https://*.googletagmanager.com https://i.ytimg.com`.trim(),
  `media-src 'self' blob: ${mediaOrigin}`.trim(),
  "frame-src https://www.youtube-nocookie.com https://player.vimeo.com",
  "font-src 'self'",
  `connect-src 'self' ${gaConnect}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
  { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" },
  ...(indexable ? [] : [{ key: "X-Robots-Tag", value: "noindex, nofollow" }]),
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  experimental: {
    // 後台表單（如上傳備份檔還原）上限 4MB；媒體上傳走 API 路由，另有 4MB 檢查
    serverActions: { bodySizeLimit: "4mb" },
  },
  images: {
    formats: ["image/avif", "image/webp"],
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      // 後台與 API 一律禁止收錄、禁止快取
      { source: "/admin/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }, { key: "Cache-Control", value: "no-store" }] },
      {
        source: "/brand/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=2592000, stale-while-revalidate=86400" }],
      },
    ];
  },
};

export default nextConfig;

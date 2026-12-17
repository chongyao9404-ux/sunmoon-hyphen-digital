import type { MetadataRoute } from "next";
import { resolveIndexable, resolveSiteUrl } from "./site";

type Env = Record<string, string | undefined>;

/**
 * 搜尋引擎與 AI 平台爬蟲設定（依各家官方文件，2026-11 查核）：
 *
 * 搜尋／回答引用用途（GEO 的關鍵，正式上線後一律允許）：
 * - OAI-SearchBot：ChatGPT 搜尋。封鎖後不會出現在 ChatGPT 搜尋答案中（OpenAI：developers.openai.com/api/docs/bots）。
 *   robots.txt 變更約 24 小時生效。
 * - Claude-SearchBot：Claude 搜尋結果索引（Anthropic 支援文件 8896518）。
 * - PerplexityBot：Perplexity 搜尋結果，不用於訓練模型（docs.perplexity.ai）。
 * - Googlebot：Google 搜尋，含 AI 摘要（AI Overviews）與 AI 模式；須可被索引且可顯示摘要。
 * - Bingbot：Bing 搜尋（Microsoft Copilot 的網路搜尋使用 Bing 索引）。
 * - Applebot：Siri、Spotlight、Safari 搜尋（support.apple.com/119829）。
 *
 * 模型訓練用途（與搜尋曝光無關，屬於品牌方的選擇；預設不允許，設定 AI_TRAINING=on 才開放）：
 * - GPTBot（OpenAI）、ClaudeBot（Anthropic）、
 * - Google-Extended（robots.txt 產品標記，不是獨立爬蟲，不影響 Google 搜尋排名與收錄）、
 * - Applebot-Extended（不爬網頁，只決定 Applebot 抓到的資料能否用於訓練，不影響搜尋）、
 * - CCBot（Common Crawl，許多模型的訓練資料來源）。
 *
 * 使用者主動觸發的擷取（ChatGPT-User、Claude-User、Perplexity-User）依官方說明可能不受 robots.txt 約束，
 * 也不決定是否出現在搜尋結果，因此不另外列出。
 */
export const SEARCH_BOTS = ["OAI-SearchBot", "Claude-SearchBot", "PerplexityBot", "Googlebot", "Bingbot", "Applebot"];
export const TRAINING_BOTS = ["GPTBot", "ClaudeBot", "Google-Extended", "Applebot-Extended", "CCBot"];

/** 訓練用途爬蟲預設不允許；明確設定 AI_TRAINING=on 才開放 */
export function aiTrainingAllowed(env: Env = process.env): boolean {
  return env.AI_TRAINING?.trim().toLowerCase() === "on";
}

/**
 * cms：後台設定（申請開放收錄、申請允許訓練爬蟲）。必須「環境變數」與「後台設定」同時開啟才生效。
 */
export function buildRobots(
  env: Env = process.env,
  cms: { indexingRequested: boolean; aiTrainingRequested: boolean } = { indexingRequested: true, aiTrainingRequested: true },
): MetadataRoute.Robots {
  const siteUrl = resolveSiteUrl(env);
  const sitemap = `${siteUrl}/sitemap.xml`;

  // 上線前、預覽部署：全面禁止收錄
  if (!resolveIndexable(env) || !cms.indexingRequested) {
    return { rules: [{ userAgent: "*", disallow: "/" }], sitemap };
  }

  const rules: MetadataRoute.Robots["rules"] = [
    { userAgent: "*", allow: "/", disallow: ["/api/", "/admin"] },
    { userAgent: SEARCH_BOTS, allow: "/", disallow: ["/api/", "/admin"] },
    aiTrainingAllowed(env) && cms.aiTrainingRequested
      ? { userAgent: TRAINING_BOTS, allow: "/", disallow: ["/api/", "/admin"] }
      : { userAgent: TRAINING_BOTS, disallow: "/" },
  ];
  return { rules, sitemap };
}

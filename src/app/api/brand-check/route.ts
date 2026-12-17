import { handleBrandCheck } from "@/lib/brand-check/handler";
import { getSiteData } from "@/lib/cms/site-data";

/** 免費品牌健檢表單收件 API（資料驗證 → 限流 → 加密 → 儲存） */
export async function POST(req: Request) {
  let serviceTitles: Record<string, string> = {};
  try {
    serviceTitles = Object.fromEntries((await getSiteData()).services.map((s) => [s.slug, s.title]));
  } catch {
    /* 讀不到服務名稱時保留代稱 */
  }
  return handleBrandCheck(req, { serviceTitles });
}

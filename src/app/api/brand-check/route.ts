import { handleBrandCheck } from "@/lib/brand-check/handler";

/** 免費品牌健檢表單收件 API（資料驗證 → 限流 → 加密 → 儲存） */
export async function POST(req: Request) {
  return handleBrandCheck(req);
}

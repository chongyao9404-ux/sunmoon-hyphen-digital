import { isBrandCheckOnline } from "@/lib/brand-check/status";
import { INQUIRY_KEYS, inquiryTitle } from "@/lib/brand-check/interests";
import { LINE_HREF, SITE } from "@/lib/site";
import { BrandCheckFormClient } from "./BrandCheckFormClient";

/** 免費品牌健檢表單（伺服器端判斷是否已開通，並提供服務選項） */
export function BrandCheckForm({ compact = false }: { compact?: boolean }) {
  return (
    <BrandCheckFormClient
      compact={compact}
      online={isBrandCheckOnline()}
      services={INQUIRY_KEYS.map((key) => ({ key, title: inquiryTitle(key) }))}
      phones={SITE.phones.map((p) => ({ display: p.display, tel: p.tel }))}
      lineHref={LINE_HREF}
    />
  );
}

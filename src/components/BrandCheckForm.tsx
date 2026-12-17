import { isBrandCheckOnline } from "@/lib/brand-check/status";
import { getSiteData } from "@/lib/cms/site-data";
import { lineHref } from "@/lib/cms/view";
import { BrandCheckFormClient } from "./BrandCheckFormClient";

/** 免費品牌健檢表單（伺服器端判斷是否已開通，並提供服務選項） */
export async function BrandCheckForm({ compact = false }: { compact?: boolean }) {
  const data = await getSiteData();
  return (
    <BrandCheckFormClient
      compact={compact}
      online={isBrandCheckOnline()}
      services={data.services.map((s) => ({ key: s.slug, title: s.title }))}
      phones={data.contact.phones.map((p) => ({ display: p.display, tel: p.tel }))}
      lineHref={lineHref(data)}
    />
  );
}

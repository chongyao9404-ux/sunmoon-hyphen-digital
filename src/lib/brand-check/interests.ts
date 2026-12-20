import { SERVICES, SERVICE_ORDER } from "../content";

/** Additional inquiry types do not create a new home-page service card. */
export const INQUIRY_KEYS = [...SERVICE_ORDER, "website-production"] as const;
export type InquiryKey = (typeof INQUIRY_KEYS)[number];

export function inquiryTitle(key: InquiryKey): string {
  return key === "website-production" ? "網頁製作" : SERVICES[key].title;
}

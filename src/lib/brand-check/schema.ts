import { z } from "zod";
import { SERVICE_ORDER } from "../content";
import { LIMITS, type FieldErrors } from "./limits";

export { LIMITS, type FieldErrors };

/** 移除控制字元並修剪空白（保留換行） */
function clean(s: string): string {
  return s
    .normalize("NFKC")
    .replace(/[\u0000-\u0009\u000B\u000C\u000E-\u001F\u007F\u200B-\u200F\u2028-\u202E\u2060-\u206F\uFEFF]/g, "")
    .trim();
}

const text = (label: string, max: number, min = 1) =>
  z
    .string({ error: `請填寫${label}` })
    .transform(clean)
    .pipe(
      z
        .string()
        .min(1, `請填寫${label}`)
        .min(min, `${label}至少需要 ${min} 個字`)
        .max(max, `${label}最多 ${max} 個字`),
    );

export const brandCheckSchema = z.object({
  name: text("姓名", LIMITS.name),
  storeName: text("店家／品牌名稱", LIMITS.storeName),
  contact: text("聯絡方式", LIMITS.contact, 4),
  links: z
    .string()
    .optional()
    .default("")
    .transform(clean)
    .pipe(z.string().max(LIMITS.links, `網址或社群連結最多 ${LIMITS.links} 個字`)),
  needs: text("需求說明", LIMITS.needs, 5),
  /** 想了解的服務（選填，可複選） */
  interests: z
    .array(z.enum(SERVICE_ORDER, { error: "服務項目不正確" }))
    .max(SERVICE_ORDER.length)
    .optional()
    .default([])
    .transform((v) => Array.from(new Set(v))),
  consent: z.literal(true, { error: "請勾選同意個人資料蒐集與使用說明" }),
  /** 防機器人陷阱欄位：真人看不到，必須留空 */
  website: z.string().optional().default(""),
});

export type BrandCheckInput = z.input<typeof brandCheckSchema>;
export type BrandCheckData = Omit<z.output<typeof brandCheckSchema>, "website" | "consent">;

export function parseBrandCheck(
  input: unknown,
): { ok: true; data: BrandCheckData; bot: boolean } | { ok: false; errors: FieldErrors } {
  const r = brandCheckSchema.safeParse(input);
  if (!r.success) {
    const errors: FieldErrors = {};
    for (const issue of r.error.issues) {
      const key = issue.path[0] as keyof FieldErrors | undefined;
      if (key && key !== ("website" as never) && !errors[key]) errors[key] = issue.message;
    }
    return { ok: false, errors };
  }
  const { website, consent: _consent, ...data } = r.data;
  void _consent;
  return { ok: true, data, bot: website.trim() !== "" };
}

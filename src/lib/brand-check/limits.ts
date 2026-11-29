/** 免費品牌健檢表單欄位長度限制（前後端共用；此檔不可引入 zod，避免增加前端載入量） */
export const LIMITS = {
  name: 50,
  storeName: 100,
  contact: 120,
  links: 500,
  needs: 1500,
} as const;

export type FieldKey = "name" | "storeName" | "contact" | "links" | "needs" | "interests" | "consent";
export type FieldErrors = Partial<Record<FieldKey, string>>;

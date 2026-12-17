import "server-only";

/**
 * 寄信（忘記密碼）。使用 Resend API：需要在環境變數設定 RESEND_API_KEY 與 CMS_MAIL_FROM。
 * 未設定時 isEmailConfigured() 為 false，忘記密碼頁會提示請最高管理員協助重設。
 */
export function isEmailConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY?.trim() && process.env.CMS_MAIL_FROM?.trim());
}

export async function sendEmail(to: string, subject: string, text: string, html: string): Promise<void> {
  if (!isEmailConfigured()) throw new Error("尚未設定寄信服務");
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: process.env.CMS_MAIL_FROM, to: [to], subject, text, html }),
  });
  if (!res.ok) throw new Error(`寄信失敗（${res.status}）`);
}

/** 後台網址（重設密碼連結使用固定網址，不信任請求的 Host 標頭） */
export function adminBaseUrl(): string {
  const explicit = process.env.CMS_PUBLIC_URL?.trim() || process.env.SITE_URL?.trim();
  if (explicit && /^https:\/\//.test(explicit)) return explicit.replace(/\/+$/, "");
  if (process.env.VERCEL_ENV === "preview" && process.env.VERCEL_BRANCH_URL) return `https://${process.env.VERCEL_BRANCH_URL}`;
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  return "http://localhost:3000";
}

import "server-only";

type Env = Record<string, string | undefined>;
export const INQUIRY_SUBJECT = "日月數位行銷｜有新申請";
export const INQUIRY_MESSAGE = "日月官網收到一筆新申請。請查看官網的申請收件紀錄。";

export function getInquiryNotifier(env: Env = process.env, fetchImpl: typeof fetch = fetch) {
  if (env.BRAND_CHECK_NOTIFY_EMAIL !== "on") return null;
  const from = env.BRAND_CHECK_EMAIL_FROM?.trim();
  const to = env.BRAND_CHECK_EMAIL_TO?.trim();
  const apiKey = env.BRAND_CHECK_RESEND_API_KEY?.trim();
  const email = /^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/;
  if (!from || !to || !apiKey || !email.test(from) || !email.test(to)) return null;
  return async (submissionId: string) => {
    const result = await fetchImpl("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json", "Idempotency-Key": `sunmoon/new-inquiry/${submissionId}` },
      body: JSON.stringify({ from, to: [to], subject: INQUIRY_SUBJECT, text: INQUIRY_MESSAGE }),
      cache: "no-store",
      signal: AbortSignal.timeout(3500),
    });
    if (!result.ok) throw new Error("Email provider did not accept the request");
  };
}

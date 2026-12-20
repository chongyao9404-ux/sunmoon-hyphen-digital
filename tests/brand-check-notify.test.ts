import { describe, expect, it, vi } from "vitest";
import { getInquiryNotifier } from "@/lib/brand-check/notify";

const config = {
  BRAND_CHECK_NOTIFY_EMAIL:"on",
  BRAND_CHECK_EMAIL_FROM:"site@example.com",
  BRAND_CHECK_EMAIL_TO:"inbox@example.net",
  BRAND_CHECK_RESEND_API_KEY:"test-not-a-real-key",
};
describe("新申請提醒", () => {
  it("預設關閉，且缺少設定時不會寄信", () => {
    expect(getInquiryNotifier({ ...config, BRAND_CHECK_NOTIFY_EMAIL:"" })).toBeNull();
    expect(getInquiryNotifier({ ...config, BRAND_CHECK_EMAIL_TO:"" })).toBeNull();
  });
  it("只送固定文字到指定信箱，不帶申請人的任何欄位", async () => {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(new Response(null,{status:200}));
    await getInquiryNotifier(config, fetchMock)?.("fake-submission-id");
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, req] = fetchMock.mock.calls[0];
    expect(url).toBe("https://api.resend.com/emails");
    expect(new Headers(req?.headers).get("Idempotency-Key")).toBe("sunmoon/new-inquiry/fake-submission-id");
    expect(JSON.parse(String(req?.body))).toEqual({
      from:"site@example.com",
      to:["inbox@example.net"],
      subject:"日月數位行銷｜有新申請",
      text:"日月官網收到一筆新申請。請查看官網的申請收件紀錄。",
    });
  });
});

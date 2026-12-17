import "server-only";
import { audit } from "./audit";
import { revokeSessions } from "./auth";
import { hashIp, hashPassword, passwordProblem, randomToken, sha256 } from "./crypto";
import { sql } from "./db";
import { adminBaseUrl, isEmailConfigured, sendEmail } from "./email";
import { clientIp } from "./request";

const RESET_MINUTES = 60;

/** 申請重設密碼。無論 Email 是否存在都回傳相同結果，避免被用來猜測帳號。 */
export async function requestPasswordReset(emailRaw: string): Promise<void> {
  const email = emailRaw.trim().toLowerCase().slice(0, 200);
  const key = `reset:${hashIp(await clientIp()) ?? "unknown"}`;
  const [{ n }] = await sql()<{ n: number }[]>`
    select count(*)::int as n from cms.login_attempts where key = ${key} and created_at > now() - interval '1 hour'`;
  await sql()`insert into cms.login_attempts (key, success) values (${key}, false)`;
  if (n >= 5 || !isEmailConfigured()) return;
  const [admin] = await sql()<{ id: string; email: string; name: string }[]>`
    select id, email, name from cms.admins where lower(email) = ${email} and is_active = true`;
  if (!admin) return;
  const token = randomToken();
  await sql()`delete from cms.password_resets where admin_id = ${admin.id}`;
  await sql()`insert into cms.password_resets (id, admin_id, expires_at) values (${sha256(token)}, ${admin.id}, now() + make_interval(mins => ${RESET_MINUTES}))`;
  const link = `${adminBaseUrl()}/admin/reset-password?token=${encodeURIComponent(token)}`;
  await sendEmail(
    admin.email,
    "日月數位行銷 CMS：重設密碼",
    `${admin.name} 您好：\n\n請在 ${RESET_MINUTES} 分鐘內開啟以下連結重設密碼：\n${link}\n\n如果不是您本人申請，請忽略這封信，您的密碼不會改變。`,
    `<p>${admin.name} 您好：</p><p>請在 ${RESET_MINUTES} 分鐘內點選下方連結重設密碼：</p><p><a href="${link}">重設密碼</a></p><p>如果不是您本人申請，請忽略這封信，您的密碼不會改變。</p>`,
  );
  await audit({ id: admin.id, email: admin.email }, "auth.password_reset_requested");
}

export async function resetPasswordWithToken(token: string, password: string): Promise<{ ok: boolean; error?: string }> {
  const problem = passwordProblem(password);
  if (problem) return { ok: false, error: problem };
  if (!token || token.length > 100) return { ok: false, error: "連結無效或已過期" };
  const id = sha256(token);
  const [row] = await sql()<{ admin_id: string; email: string }[]>`
    select r.admin_id, a.email from cms.password_resets r join cms.admins a on a.id = r.admin_id
    where r.id = ${id} and r.used_at is null and r.expires_at > now() and a.is_active = true`;
  if (!row) return { ok: false, error: "連結無效或已過期，請重新申請" };
  await sql()`update cms.password_resets set used_at = now() where id = ${id}`;
  await sql()`update cms.admins set password_hash = ${await hashPassword(password)}, password_changed_at = now(),
    failed_logins = 0, locked_until = null where id = ${row.admin_id}`;
  await revokeSessions(row.admin_id);
  await audit({ id: row.admin_id, email: row.email }, "auth.password_reset");
  return { ok: true };
}

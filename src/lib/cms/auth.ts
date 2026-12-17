import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { audit } from "./audit";
import { getDummyHash, hashIp, randomToken, sha256, verifyPassword } from "./crypto";
import { isCmsConfigured, sql } from "./db";
import { clientIp, userAgent } from "./request";
import { can, type Capability, type Role } from "./roles";

export const SESSION_HOURS = 12;
const IP_WINDOW_MIN = 15;
const IP_MAX_FAILS = 10;
const ACCOUNT_MAX_FAILS = 5;
const LOCK_MINUTES = 15;

export const SESSION_COOKIE = process.env.NODE_ENV === "production" ? "__Host-sm_admin" : "sm_admin";

export interface Admin {
  id: string;
  email: string;
  name: string;
  role: Role;
}

export type LoginResult = { ok: true; admin: Admin } | { ok: false; error: string };

const GENERIC_FAIL = "Email 或密碼不正確";

export async function login(emailRaw: string, password: string): Promise<LoginResult> {
  if (!isCmsConfigured()) return { ok: false, error: "CMS 資料庫尚未設定，暫時無法登入" };
  const email = emailRaw.trim().toLowerCase().slice(0, 200);
  const ip = await clientIp();
  const ipKey = `ip:${hashIp(ip) ?? "unknown"}`;
  const db = sql();

  // 1) 同一來源 IP 的失敗次數限制
  const [{ fails }] = await db<{ fails: number }[]>`
    select count(*)::int as fails from cms.login_attempts
    where key = ${ipKey} and success = false and created_at > now() - make_interval(mins => ${IP_WINDOW_MIN})
  `;
  if (fails >= IP_MAX_FAILS) {
    return { ok: false, error: `嘗試次數過多，請 ${IP_WINDOW_MIN} 分鐘後再試` };
  }

  const rows = await db<
    { id: string; email: string; name: string; role: Role; password_hash: string; is_active: boolean; locked_until: Date | null; failed_logins: number }[]
  >`select id, email, name, role, password_hash, is_active, locked_until, failed_logins from cms.admins where lower(email) = ${email}`;
  const admin = rows[0];

  // 2) 帳號鎖定
  if (admin?.locked_until && admin.locked_until > new Date()) {
    await db`insert into cms.login_attempts (key, success) values (${ipKey}, false)`;
    return { ok: false, error: "此帳號因多次登入失敗已暫時鎖定，請稍後再試或使用忘記密碼" };
  }

  const valid = await verifyPassword(password, admin?.password_hash ?? (await getDummyHash()));
  if (!admin || !valid || !admin.is_active) {
    await db`insert into cms.login_attempts (key, success) values (${ipKey}, false)`;
    if (admin) {
      const failed = admin.failed_logins + 1;
      const lock = failed >= ACCOUNT_MAX_FAILS;
      await db`
        update cms.admins set failed_logins = ${lock ? 0 : failed},
          locked_until = ${lock ? new Date(Date.now() + LOCK_MINUTES * 60_000) : null}
        where id = ${admin.id}`;
      await audit({ id: admin.id, email: admin.email }, lock ? "auth.locked" : "auth.login_failed");
    }
    return { ok: false, error: GENERIC_FAIL };
  }

  await db`update cms.admins set failed_logins = 0, locked_until = null, last_login_at = now() where id = ${admin.id}`;
  await db`insert into cms.login_attempts (key, success) values (${ipKey}, true)`;
  await createSession(admin.id);
  const a: Admin = { id: admin.id, email: admin.email, name: admin.name, role: admin.role };
  await audit(a, "auth.login");
  return { ok: true, admin: a };
}

export async function createSession(adminId: string): Promise<void> {
  const token = randomToken();
  const expires = new Date(Date.now() + SESSION_HOURS * 3600_000);
  await sql()`
    insert into cms.sessions (id, admin_id, expires_at, ip_hash, user_agent)
    values (${sha256(token)}, ${adminId}, ${expires}, ${hashIp(await clientIp())}, ${await userAgent()})
  `;
  // 順便清除過期資料
  await sql()`delete from cms.sessions where expires_at < now()`;
  await sql()`delete from cms.login_attempts where created_at < now() - interval '30 days'`;
  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires,
  });
}

export async function logout(): Promise<void> {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token && isCmsConfigured()) {
    const admin = await currentAdmin();
    await sql()`delete from cms.sessions where id = ${sha256(token)}`;
    if (admin) await audit(admin, "auth.logout");
  }
  jar.delete(SESSION_COOKIE);
}

/** 讀取目前登入的管理員（無登入時回傳 null）。每次都向資料庫確認帳號仍有效。 */
export async function currentAdmin(): Promise<Admin | null> {
  if (!isCmsConfigured()) return null;
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (!token || token.length > 100) return null;
  const rows = await sql()<(Admin & { expires_at: Date })[]>`
    select a.id, a.email, a.name, a.role, s.expires_at
    from cms.sessions s join cms.admins a on a.id = s.admin_id
    where s.id = ${sha256(token)} and s.expires_at > now() and a.is_active = true
  `;
  const row = rows[0];
  if (!row) return null;
  // 活動中自動延長（剩餘不到一半時）
  if (row.expires_at.getTime() - Date.now() < (SESSION_HOURS * 3600_000) / 2) {
    await sql()`update cms.sessions set expires_at = now() + make_interval(hours => ${SESSION_HOURS}), last_seen_at = now() where id = ${sha256(token)}`;
  }
  return { id: row.id, email: row.email, name: row.name, role: row.role };
}

/** 頁面與 Server Action 使用：未登入導向登入頁；權限不足拋出錯誤 */
export async function requireAdmin(cap: Capability = "content.read"): Promise<Admin> {
  const admin = await currentAdmin();
  if (!admin) redirect("/admin/login");
  if (!can(admin.role, cap)) throw new ForbiddenError();
  return admin;
}

export class ForbiddenError extends Error {
  constructor() {
    super("您沒有執行這個操作的權限");
  }
}

/** 撤銷某位管理員的所有登入（改密碼、停用帳號時使用） */
export async function revokeSessions(adminId: string, exceptCurrent = false): Promise<void> {
  if (exceptCurrent) {
    const token = (await cookies()).get(SESSION_COOKIE)?.value;
    await sql()`delete from cms.sessions where admin_id = ${adminId} and id <> ${token ? sha256(token) : ""}`;
  } else {
    await sql()`delete from cms.sessions where admin_id = ${adminId}`;
  }
}

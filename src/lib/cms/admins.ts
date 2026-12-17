import "server-only";
import { audit } from "./audit";
import { revokeSessions, type Admin } from "./auth";
import { hashPassword, passwordProblem, verifyPassword } from "./crypto";
import { sql } from "./db";
import { ROLES, type Role } from "./roles";

export interface AdminRow {
  id: string;
  email: string;
  name: string;
  role: Role;
  is_active: boolean;
  last_login_at: Date | null;
  locked_until: Date | null;
  created_at: Date;
}

export async function listAdmins(): Promise<AdminRow[]> {
  return sql()<AdminRow[]>`
    select id, email, name, role, is_active, last_login_at, locked_until, created_at from cms.admins order by created_at`;
}

/** 只有最高管理員可以指派或管理最高管理員 */
function assertCanManage(actor: Admin, targetRole: Role) {
  if (targetRole === "owner" && actor.role !== "owner") throw new Error("只有最高管理員可以管理最高管理員帳號");
}

export async function createAdmin(actor: Admin, input: { name: string; email: string; role: string; password: string }): Promise<void> {
  const role = ROLES.includes(input.role as Role) ? (input.role as Role) : "editor";
  assertCanManage(actor, role);
  const email = input.email.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("Email 格式不正確");
  const problem = passwordProblem(input.password);
  if (problem) throw new Error(problem);
  const exists = await sql()`select 1 from cms.admins where lower(email) = ${email}`;
  if (exists.length) throw new Error("這個 Email 已經有帳號");
  const [row] = await sql()<{ id: string }[]>`
    insert into cms.admins (email, name, password_hash, role) values (${email}, ${input.name.trim().slice(0, 60)}, ${await hashPassword(input.password)}, ${role})
    returning id`;
  await audit(actor, "admin.create", { type: "admin", id: row.id, summary: `${email}（${role}）` });
}

export async function updateAdmin(actor: Admin, id: string, input: { name: string; role: string; isActive: boolean }): Promise<void> {
  const [target] = await sql()<AdminRow[]>`select * from cms.admins where id = ${id}`;
  if (!target) throw new Error("找不到帳號");
  const role = ROLES.includes(input.role as Role) ? (input.role as Role) : target.role;
  assertCanManage(actor, target.role);
  assertCanManage(actor, role);
  if (target.id === actor.id && (role !== actor.role || !input.isActive)) throw new Error("不能變更自己的角色或停用自己的帳號");
  if (target.role === "owner" && (role !== "owner" || !input.isActive)) {
    const [{ n }] = await sql()<{ n: number }[]>`select count(*)::int as n from cms.admins where role = 'owner' and is_active = true`;
    if (n <= 1) throw new Error("至少要保留一位啟用中的最高管理員");
  }
  await sql()`update cms.admins set name = ${input.name.trim().slice(0, 60) || target.name}, role = ${role},
    is_active = ${input.isActive}, updated_at = now() where id = ${id}`;
  if (!input.isActive) await revokeSessions(id);
  await audit(actor, input.isActive ? "admin.update" : "admin.disable", { type: "admin", id, summary: `${target.email}（${role}）` });
}

export async function adminResetPassword(actor: Admin, id: string, password: string): Promise<void> {
  const [target] = await sql()<AdminRow[]>`select * from cms.admins where id = ${id}`;
  if (!target) throw new Error("找不到帳號");
  assertCanManage(actor, target.role);
  const problem = passwordProblem(password);
  if (problem) throw new Error(problem);
  await sql()`update cms.admins set password_hash = ${await hashPassword(password)}, password_changed_at = now(), failed_logins = 0, locked_until = null where id = ${id}`;
  await revokeSessions(id);
  await audit(actor, "admin.reset_password", { type: "admin", id, summary: target.email });
}

export async function changeOwnPassword(actor: Admin, current: string, next: string): Promise<void> {
  const [row] = await sql()<{ password_hash: string }[]>`select password_hash from cms.admins where id = ${actor.id}`;
  if (!row || !(await verifyPassword(current, row.password_hash))) throw new Error("目前的密碼不正確");
  const problem = passwordProblem(next);
  if (problem) throw new Error(problem);
  await sql()`update cms.admins set password_hash = ${await hashPassword(next)}, password_changed_at = now() where id = ${actor.id}`;
  await revokeSessions(actor.id, true);
  await audit(actor, "auth.password_changed");
}

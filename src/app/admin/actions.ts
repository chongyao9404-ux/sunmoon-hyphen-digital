"use server";

import { redirect } from "next/navigation";
import { adminResetPassword, changeOwnPassword, createAdmin, updateAdmin } from "@/lib/cms/admins";
import { ForbiddenError, login, logout, requireAdmin } from "@/lib/cms/auth";
import { createBackup, parseBackup, readBackup, restoreBackup } from "@/lib/cms/backup";
import { deleteMedia, updateMedia } from "@/lib/cms/media";
import { requestPasswordReset, resetPasswordWithToken } from "@/lib/cms/password-reset";
import * as repo from "@/lib/cms/repo";
import { runFirstSetup } from "@/lib/cms/setup";
import { ValidationError } from "@/lib/cms/validate";

export type ActionResult<T = undefined> = { ok: true; data?: T; message?: string } | { ok: false; error: string };

function fail(err: unknown): { ok: false; error: string } {
  if (err instanceof ValidationError) return { ok: false, error: err.issues.join("\n") };
  if (err instanceof ForbiddenError || err instanceof repo.ConflictError || err instanceof repo.NotFoundError) return { ok: false, error: err.message };
  // redirect() 需要往外拋
  if (err && typeof err === "object" && "digest" in err && String((err as { digest: unknown }).digest).startsWith("NEXT_REDIRECT")) throw err;
  if (err instanceof Error && /[\u4e00-\u9fff]/.test(err.message)) return { ok: false, error: err.message };
  console.error("[cms] action error", err);
  return { ok: false, error: "發生錯誤，請稍後再試" };
}

function parseDate(v: string | null | undefined): Date | null {
  if (!v) return null;
  const d = new Date(v);
  if (Number.isNaN(d.getTime())) throw new ValidationError(["排程時間格式不正確"]);
  return d;
}

// ── 登入 ─────────────────────────────────────────────────

export async function loginAction(_prev: ActionResult | null, form: FormData): Promise<ActionResult> {
  const res = await login(String(form.get("email") ?? ""), String(form.get("password") ?? ""));
  if (!res.ok) return { ok: false, error: res.error };
  const next = String(form.get("next") ?? "");
  redirect(next.startsWith("/admin") && !next.startsWith("//") ? next : "/admin");
}

export async function logoutAction(): Promise<void> {
  await logout();
  redirect("/admin/login");
}

export async function forgotPasswordAction(_prev: ActionResult | null, form: FormData): Promise<ActionResult> {
  try {
    await requestPasswordReset(String(form.get("email") ?? ""));
  } catch (err) {
    console.error("[cms] reset mail", err instanceof Error ? err.message : err);
  }
  return { ok: true, message: "如果這個 Email 有管理員帳號，我們已寄出重設密碼連結（60 分鐘內有效）。" };
}

export async function resetPasswordAction(_prev: ActionResult | null, form: FormData): Promise<ActionResult> {
  const pw = String(form.get("password") ?? "");
  if (pw !== String(form.get("confirm") ?? "")) return { ok: false, error: "兩次輸入的密碼不一致" };
  const res = await resetPasswordWithToken(String(form.get("token") ?? ""), pw);
  if (!res.ok) return { ok: false, error: res.error ?? "重設失敗" };
  return { ok: true, message: "密碼已更新，請使用新密碼登入。" };
}

export async function setupAction(_prev: ActionResult | null, form: FormData): Promise<ActionResult> {
  const pw = String(form.get("password") ?? "");
  if (pw !== String(form.get("confirm") ?? "")) return { ok: false, error: "兩次輸入的密碼不一致" };
  const res = await runFirstSetup({
    token: String(form.get("token") ?? ""),
    name: String(form.get("name") ?? ""),
    email: String(form.get("email") ?? ""),
    password: pw,
  });
  if (!res.ok) return { ok: false, error: res.error ?? "設定失敗" };
  redirect("/admin?welcome=1");
}

export async function changePasswordAction(_prev: ActionResult | null, form: FormData): Promise<ActionResult> {
  try {
    const admin = await requireAdmin("content.read");
    const next = String(form.get("next") ?? "");
    if (next !== String(form.get("confirm") ?? "")) return { ok: false, error: "兩次輸入的新密碼不一致" };
    await changeOwnPassword(admin, String(form.get("current") ?? ""), next);
    return { ok: true, message: "密碼已更新，其他裝置的登入已自動登出。" };
  } catch (err) {
    return fail(err);
  }
}

// ── 列表型內容 ───────────────────────────────────────────

export async function createEntryAction(collection: string, data: unknown, slug: string | null): Promise<ActionResult<{ id: string }>> {
  try {
    const admin = await requireAdmin("content.edit");
    const id = await repo.createEntry(collection, data, slug, admin);
    return { ok: true, data: { id } };
  } catch (err) {
    return fail(err);
  }
}

export async function saveEntryAction(id: string, data: unknown, slug: string | null, version: number): Promise<ActionResult<{ version: number }>> {
  try {
    const admin = await requireAdmin("content.edit");
    const row = await repo.saveEntry(id, data, slug, version, admin);
    return { ok: true, data: { version: row.version }, message: "草稿已儲存" };
  } catch (err) {
    return fail(err);
  }
}

export async function publishEntryAction(id: string, at: string | null): Promise<ActionResult> {
  try {
    const admin = await requireAdmin("content.publish");
    const when = parseDate(at);
    await repo.publishEntry(id, admin, when);
    return { ok: true, message: when && when > new Date() ? "已排程發布" : "已發布，官網將在數秒內更新" };
  } catch (err) {
    return fail(err);
  }
}

export async function unpublishEntryAction(id: string): Promise<ActionResult> {
  try {
    await repo.unpublishEntry(id, await requireAdmin("content.publish"));
    return { ok: true, message: "已下架（官網不再顯示）" };
  } catch (err) {
    return fail(err);
  }
}

export async function discardEntryAction(id: string): Promise<ActionResult> {
  try {
    await repo.discardEntryChanges(id, await requireAdmin("content.edit"));
    return { ok: true, message: "已捨棄未發布的變更" };
  } catch (err) {
    return fail(err);
  }
}

export async function trashEntryAction(id: string): Promise<ActionResult> {
  try {
    await repo.trashEntry(id, await requireAdmin("content.delete"));
    return { ok: true, message: "已移至回收筒" };
  } catch (err) {
    return fail(err);
  }
}

export async function restoreEntryAction(id: string): Promise<ActionResult> {
  try {
    await repo.restoreEntry(id, await requireAdmin("content.delete"));
    return { ok: true, message: "已從回收筒還原" };
  } catch (err) {
    return fail(err);
  }
}

export async function purgeEntryAction(id: string): Promise<ActionResult> {
  try {
    await repo.purgeEntry(id, await requireAdmin("content.delete"));
    return { ok: true, message: "已永久刪除" };
  } catch (err) {
    return fail(err);
  }
}

export async function reorderAction(collection: string, ids: string[]): Promise<ActionResult> {
  try {
    await repo.reorderEntries(collection, ids, await requireAdmin("content.edit"));
    return { ok: true, message: "排序已更新" };
  } catch (err) {
    return fail(err);
  }
}

export async function revertAction(revisionId: string): Promise<ActionResult> {
  try {
    await repo.revertToRevision(revisionId, await requireAdmin("content.edit"));
    return { ok: true, message: "已載入這個版本為草稿，確認後請按「發布」" };
  } catch (err) {
    return fail(err);
  }
}

export async function revisionDataAction(revisionId: string): Promise<ActionResult<unknown>> {
  try {
    await requireAdmin("content.read");
    return { ok: true, data: await repo.getRevisionData(revisionId) };
  } catch (err) {
    return fail(err);
  }
}

// ── 單一頁面型內容 ───────────────────────────────────────

const SETTINGS_KEYS = new Set(["contact", "social", "navigation", "site", "operations"]);
const SEO_KEYS = new Set(["seo", "geo"]);

function capFor(key: string) {
  if (SETTINGS_KEYS.has(key)) return "settings.edit" as const;
  if (SEO_KEYS.has(key)) return "seo.edit" as const;
  return "content.edit" as const;
}

export async function saveSingletonAction(key: string, data: unknown, version: number): Promise<ActionResult<{ version: number }>> {
  try {
    const admin = await requireAdmin(capFor(key));
    const row = await repo.saveSingleton(key, data, version, admin);
    return { ok: true, data: { version: row.version }, message: "草稿已儲存" };
  } catch (err) {
    return fail(err);
  }
}

export async function publishSingletonAction(key: string, at: string | null): Promise<ActionResult> {
  try {
    const admin = await requireAdmin(capFor(key) === "content.edit" ? "content.publish" : capFor(key));
    const when = parseDate(at);
    await repo.publishSingleton(key, admin, when);
    return { ok: true, message: when && when > new Date() ? "已排程發布" : "已發布，官網將在數秒內更新" };
  } catch (err) {
    return fail(err);
  }
}

export async function unpublishSingletonAction(key: string): Promise<ActionResult> {
  try {
    await repo.unpublishSingleton(key, await requireAdmin("content.publish"));
    return { ok: true, message: "已下架" };
  } catch (err) {
    return fail(err);
  }
}

export async function discardSingletonAction(key: string): Promise<ActionResult> {
  try {
    await repo.discardSingletonChanges(key, await requireAdmin(capFor(key)));
    return { ok: true, message: "已捨棄未發布的變更" };
  } catch (err) {
    return fail(err);
  }
}

// ── 媒體 ─────────────────────────────────────────────────

export async function updateMediaAction(id: string, alt: string, title: string): Promise<ActionResult> {
  try {
    await updateMedia(id, alt, title, await requireAdmin("media.upload"));
    return { ok: true, message: "已更新" };
  } catch (err) {
    return fail(err);
  }
}

export async function deleteMediaAction(id: string, force: boolean): Promise<ActionResult<{ usedBy?: string[] }>> {
  try {
    const res = await deleteMedia(id, await requireAdmin("media.delete"), force);
    if (!res.ok) return { ok: false, error: `這個檔案仍被使用中：${res.usedBy?.join("、")}` };
    return { ok: true, message: "已刪除" };
  } catch (err) {
    return fail(err);
  }
}

// ── 管理員 ───────────────────────────────────────────────

export async function createAdminAction(_prev: ActionResult | null, form: FormData): Promise<ActionResult> {
  try {
    const admin = await requireAdmin("admins.manage");
    await createAdmin(admin, {
      name: String(form.get("name") ?? ""),
      email: String(form.get("email") ?? ""),
      role: String(form.get("role") ?? "editor"),
      password: String(form.get("password") ?? ""),
    });
    return { ok: true, message: "帳號已建立，請把 Email 與初始密碼交給對方，並請對方登入後立即變更密碼。" };
  } catch (err) {
    return fail(err);
  }
}

export async function updateAdminAction(id: string, name: string, role: string, isActive: boolean): Promise<ActionResult> {
  try {
    await updateAdmin(await requireAdmin("admins.manage"), id, { name, role, isActive });
    return { ok: true, message: "已更新" };
  } catch (err) {
    return fail(err);
  }
}

export async function resetAdminPasswordAction(id: string, password: string): Promise<ActionResult> {
  try {
    await adminResetPassword(await requireAdmin("admins.manage"), id, password);
    return { ok: true, message: "密碼已重設，該帳號的登入已全部登出。" };
  } catch (err) {
    return fail(err);
  }
}

// ── 備份 ─────────────────────────────────────────────────

export async function createBackupAction(): Promise<ActionResult> {
  try {
    await createBackup("manual", await requireAdmin("backup.manage"));
    return { ok: true, message: "備份已建立" };
  } catch (err) {
    return fail(err);
  }
}

export async function restoreBackupAction(id: string): Promise<ActionResult> {
  try {
    const admin = await requireAdmin("backup.manage");
    await restoreBackup(await readBackup(id), admin);
    return { ok: true, message: "已還原。還原前的內容已自動備份。" };
  } catch (err) {
    return fail(err);
  }
}

export async function restoreUploadedBackupAction(_prev: ActionResult | null, form: FormData): Promise<ActionResult> {
  try {
    const admin = await requireAdmin("backup.manage");
    const file = form.get("file");
    if (!(file instanceof File) || file.size === 0) return { ok: false, error: "請選擇備份檔" };
    if (file.size > 4 * 1024 * 1024) return { ok: false, error: "備份檔超過 4MB，請改用後台備份清單中的「還原」" };
    if (String(form.get("confirm") ?? "") !== "還原") return { ok: false, error: "請在確認欄輸入「還原」" };
    await restoreBackup(parseBackup(await file.text()), admin);
    return { ok: true, message: "已從上傳的備份檔還原。還原前的內容已自動備份。" };
  } catch (err) {
    return fail(err);
  }
}

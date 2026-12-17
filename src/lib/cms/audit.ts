import "server-only";
import { hashIp } from "./crypto";
import { sql } from "./db";
import { clientIp } from "./request";

export interface AuditActor {
  id: string;
  email: string;
}

export async function audit(
  actor: AuditActor | null,
  action: string,
  target: { type?: string; id?: string; summary?: string } = {},
): Promise<void> {
  let ip: string | null = null;
  try {
    ip = await clientIp();
  } catch {
    /* 非請求情境（例如排程）沒有 IP */
  }
  await sql()`
    insert into cms.audit_logs (admin_id, admin_email, action, target_type, target_id, summary, ip_hash)
    values (${actor?.id ?? null}, ${actor?.email ?? null}, ${action}, ${target.type ?? null}, ${target.id ?? null},
            ${target.summary?.slice(0, 500) ?? null}, ${hashIp(ip)})
  `;
}

export const ACTION_LABEL: Record<string, string> = {
  "auth.login": "登入",
  "auth.login_failed": "登入失敗",
  "auth.logout": "登出",
  "auth.locked": "帳號暫時鎖定",
  "auth.password_reset_requested": "申請重設密碼",
  "auth.password_reset": "重設密碼",
  "auth.password_changed": "變更密碼",
  "admin.create": "新增管理員",
  "admin.update": "修改管理員",
  "admin.disable": "停用管理員",
  "admin.reset_password": "重設管理員密碼",
  "content.create": "新增內容",
  "content.save": "儲存草稿",
  "content.publish": "發布",
  "content.schedule": "排程發布",
  "content.unpublish": "取消發布",
  "content.trash": "移至回收筒",
  "content.restore": "從回收筒還原",
  "content.purge": "永久刪除",
  "content.reorder": "調整排序",
  "content.revert": "還原版本",
  "content.discard": "捨棄草稿變更",
  "media.upload": "上傳媒體",
  "media.update": "修改媒體資訊",
  "media.delete": "刪除媒體",
  "backup.create": "建立備份",
  "backup.restore": "還原備份",
  "backup.download": "下載備份",
  "preview.enable": "開啟預覽",
  "forms.view": "查看客戶諮詢",
  "forms.export": "匯出客戶諮詢",
};

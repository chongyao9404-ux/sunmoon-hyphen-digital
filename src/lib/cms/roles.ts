/** 角色與權限（前後端共用） */
export type Role = "owner" | "admin" | "editor" | "viewer";

export const ROLE_LABEL: Record<Role, string> = {
  owner: "最高管理員",
  admin: "管理員",
  editor: "編輯",
  viewer: "檢視者",
};

export const ROLE_DESC: Record<Role, string> = {
  owner: "所有權限，包含管理其他最高管理員、備份還原",
  admin: "管理內容、發布、網站設定與管理員帳號（不含最高管理員）",
  editor: "編輯內容、上傳媒體、預覽與發布內容",
  viewer: "只能檢視後台內容，不能修改",
};

export type Capability =
  | "content.read"
  | "content.edit"
  | "content.publish"
  | "content.delete"
  | "media.upload"
  | "media.delete"
  | "settings.edit"
  | "seo.edit"
  | "admins.manage"
  | "audit.read"
  | "backup.manage"
  | "forms.read";

const CAPS: Record<Role, Capability[]> = {
  owner: [
    "content.read", "content.edit", "content.publish", "content.delete", "media.upload", "media.delete",
    "settings.edit", "seo.edit", "admins.manage", "audit.read", "backup.manage", "forms.read",
  ],
  admin: [
    "content.read", "content.edit", "content.publish", "content.delete", "media.upload", "media.delete",
    "settings.edit", "seo.edit", "admins.manage", "audit.read", "forms.read",
  ],
  editor: ["content.read", "content.edit", "content.publish", "media.upload"],
  viewer: ["content.read"],
};

export function can(role: Role, cap: Capability): boolean {
  return CAPS[role]?.includes(cap) ?? false;
}

export const ROLES: Role[] = ["owner", "admin", "editor", "viewer"];

import { AdminUsers, type AdminUserItem } from "@/components/admin/AdminUsers";
import { listAdmins } from "@/lib/cms/admins";
import { requireAdmin } from "@/lib/cms/auth";

const fmt = (d: Date | null) => (d ? d.toLocaleString("zh-TW", { timeZone: "Asia/Taipei", hour12: false }) : null);

export default async function AdminsPage() {
  const admin = await requireAdmin("admins.manage");
  const users: AdminUserItem[] = (await listAdmins()).map((u) => ({
    id: u.id,
    email: u.email,
    name: u.name,
    role: u.role,
    isActive: u.is_active,
    lastLogin: fmt(u.last_login_at),
    locked: Boolean(u.locked_until && u.locked_until > new Date()),
  }));
  return (
    <>
      <h1>管理員帳號及權限</h1>
      <p className="adm-muted" style={{ marginBottom: 14 }}>
        帳號不會被刪除，只能停用，以保留操作紀錄的完整性。停用或重設密碼後，該帳號會立即被登出。
      </p>
      <AdminUsers users={users} meId={admin.id} actorRole={admin.role} />
    </>
  );
}

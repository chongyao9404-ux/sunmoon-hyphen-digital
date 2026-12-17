import { ChangePasswordForm } from "@/components/admin/AuthForms";
import { requireAdmin } from "@/lib/cms/auth";
import { ROLE_DESC, ROLE_LABEL } from "@/lib/cms/roles";
import { changePasswordAction } from "../../actions";

export default async function AccountPage() {
  const admin = await requireAdmin("content.read");
  return (
    <>
      <h1>我的帳號</h1>
      <div className="adm-card">
        <dl className="adm-kv">
          <dt>姓名</dt>
          <dd>{admin.name}</dd>
          <dt>Email</dt>
          <dd>{admin.email}</dd>
          <dt>角色</dt>
          <dd>
            {ROLE_LABEL[admin.role]}（{ROLE_DESC[admin.role]}）
          </dd>
        </dl>
      </div>
      <div className="adm-card">
        <h2>變更密碼</h2>
        <ChangePasswordForm action={changePasswordAction} />
      </div>
    </>
  );
}

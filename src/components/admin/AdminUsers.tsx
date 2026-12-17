"use client";

import { keepValues } from "./submit";
import { useRouter } from "next/navigation";
import { useActionState, useRef, useState } from "react";
import { createAdminAction, resetAdminPasswordAction, updateAdminAction, type ActionResult } from "@/app/admin/actions";
import { ROLE_DESC, ROLE_LABEL, ROLES, type Role } from "@/lib/cms/roles";
import { ConfirmButton } from "./Confirm";
import { useToast } from "./Toast";

export interface AdminUserItem {
  id: string;
  email: string;
  name: string;
  role: Role;
  isActive: boolean;
  lastLogin: string | null;
  locked: boolean;
}

function RoleSelect({ value, onChange, allowOwner, id }: { value: Role; onChange?: (r: Role) => void; allowOwner: boolean; id?: string }) {
  return (
    <select id={id} name="role" className="adm-select" value={onChange ? value : undefined} defaultValue={onChange ? undefined : value} onChange={(e) => onChange?.(e.target.value as Role)}>
      {ROLES.filter((r) => allowOwner || r !== "owner").map((r) => (
        <option key={r} value={r}>
          {ROLE_LABEL[r]}
        </option>
      ))}
    </select>
  );
}

function Row({ u, me, actorRole }: { u: AdminUserItem; me: boolean; actorRole: Role }) {
  const router = useRouter();
  const toast = useToast();
  const [name, setName] = useState(u.name);
  const [role, setRole] = useState<Role>(u.role);
  const [pw, setPw] = useState("");
  const locked = u.role === "owner" && actorRole !== "owner";
  const done = (r: ActionResult) => {
    toast(r.ok ? { kind: "ok", text: r.message ?? "已更新" } : { kind: "error", text: r.error });
    if (r.ok) router.refresh();
  };
  return (
    <div className="adm-card" style={{ marginBottom: 10 }}>
      <div className="adm-row">
        <strong>{u.email}</strong>
        {me ? <span className="adm-badge">我</span> : null}
        {!u.isActive ? <span className="adm-badge adm-badge-draft">已停用</span> : null}
        {u.locked ? <span className="adm-badge adm-badge-changed">暫時鎖定（密碼錯誤過多）</span> : null}
        <div className="adm-spacer" />
        <span className="adm-muted">最後登入：{u.lastLogin ?? "尚未登入"}</span>
      </div>
      {locked ? (
        <p className="adm-muted" style={{ marginTop: 8 }}>
          {u.name}・{ROLE_LABEL[u.role]}（只有最高管理員可以修改）
        </p>
      ) : (
        <div className="adm-row" style={{ marginTop: 10, alignItems: "flex-end" }}>
          <div className="adm-field" style={{ margin: 0, minWidth: 160 }}>
            <label className="adm-label" htmlFor={`n-${u.id}`}>
              名稱
            </label>
            <input id={`n-${u.id}`} className="adm-input" value={name} onChange={(e) => setName(e.target.value)} maxLength={60} />
          </div>
          <div className="adm-field" style={{ margin: 0, minWidth: 140 }}>
            <label className="adm-label" htmlFor={`r-${u.id}`}>
              角色
            </label>
            {me ? <input className="adm-input" value={ROLE_LABEL[u.role]} disabled /> : <RoleSelect id={`r-${u.id}`} value={role} onChange={setRole} allowOwner={actorRole === "owner"} />}
          </div>
          <button type="button" className="adm-btn adm-btn-sm adm-btn-gold" onClick={async () => done(await updateAdminAction(u.id, name, role, u.isActive))}>
            儲存
          </button>
          {!me ? (
            <ConfirmButton
              danger={u.isActive}
              title={u.isActive ? "停用這個帳號？" : "重新啟用這個帳號？"}
              message={u.isActive ? `${u.email} 將立即被登出，且無法再登入。之後可以重新啟用。` : `${u.email} 將可以再次登入。`}
              confirmLabel={u.isActive ? "停用" : "啟用"}
              onConfirm={async () => done(await updateAdminAction(u.id, name, role, !u.isActive))}
            >
              {u.isActive ? "停用" : "啟用"}
            </ConfirmButton>
          ) : null}
          {!me ? (
            <ConfirmButton
              title="重設這個帳號的密碼"
              message={
                <>
                  <span>設定新的密碼後，對方所有裝置都會被登出。請用安全的方式（當面或電話）告知新密碼。</span>
                  <input
                    className="adm-input"
                    style={{ marginTop: 10 }}
                    type="text"
                    autoComplete="new-password"
                    placeholder="新密碼（至少 10 字，含英文與數字）"
                    value={pw}
                    onChange={(e) => setPw(e.target.value)}
                  />
                </>
              }
              confirmLabel="重設密碼"
              onConfirm={async () => {
                done(await resetAdminPasswordAction(u.id, pw));
                setPw("");
              }}
            >
              重設密碼
            </ConfirmButton>
          ) : null}
        </div>
      )}
    </div>
  );
}

export function AdminUsers({ users, meId, actorRole }: { users: AdminUserItem[]; meId: string; actorRole: Role }) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [state, action, pending] = useActionState(async (prev: ActionResult | null, form: FormData) => {
    const r = await createAdminAction(prev, form);
    if (r.ok) {
      formRef.current?.reset();
      router.refresh();
    }
    return r;
  }, null);
  return (
    <>
      {users.map((u) => (
        <Row key={u.id} u={u} me={u.id === meId} actorRole={actorRole} />
      ))}
      <div className="adm-card" style={{ marginTop: 20 }}>
        <h2>新增管理員</h2>
        <form ref={formRef} onSubmit={keepValues(action)} className="adm-grid" style={{ marginTop: 10 }}>
          <div className="adm-field">
            <label className="adm-label" htmlFor="new-name">
              名稱
            </label>
            <input id="new-name" name="name" className="adm-input" required maxLength={60} />
          </div>
          <div className="adm-field">
            <label className="adm-label" htmlFor="new-email">
              Email（登入帳號）
            </label>
            <input id="new-email" name="email" type="email" className="adm-input" required autoComplete="off" />
          </div>
          <div className="adm-field">
            <label className="adm-label" htmlFor="new-role">
              角色
            </label>
            <RoleSelect id="new-role" value="editor" allowOwner={actorRole === "owner"} />
          </div>
          <div className="adm-field">
            <label className="adm-label" htmlFor="new-pw">
              初始密碼
            </label>
            <input id="new-pw" name="password" type="text" className="adm-input" required minLength={10} autoComplete="new-password" />
            <p className="adm-help">至少 10 字，含英文與數字。請對方登入後到「我的帳號」變更。</p>
          </div>
          <div>
            <button className="adm-btn adm-btn-gold" type="submit" disabled={pending}>
              {pending ? "建立中…" : "建立帳號"}
            </button>
          </div>
        </form>
        {state ? <div className={`adm-alert ${state.ok ? "adm-alert-ok" : "adm-alert-error"}`}>{state.ok ? state.message : state.error}</div> : null}
        <div className="adm-kv" style={{ marginTop: 14 }}>
          {ROLES.map((r) => (
            <p key={r}>
              <strong>{ROLE_LABEL[r]}</strong>：{ROLE_DESC[r]}
            </p>
          ))}
        </div>
      </div>
    </>
  );
}

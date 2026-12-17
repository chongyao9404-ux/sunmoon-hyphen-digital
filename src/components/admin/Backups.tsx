"use client";

import { keepValues } from "./submit";
import { useRouter } from "next/navigation";
import { useActionState, useState } from "react";
import { createBackupAction, restoreBackupAction, restoreUploadedBackupAction, type ActionResult } from "@/app/admin/actions";
import { ConfirmButton } from "./Confirm";
import { useToast } from "./Toast";

export interface BackupItem {
  id: string;
  kind: string;
  size: string;
  summary: string;
  createdAt: string;
  by: string;
}

const KIND: Record<string, string> = { manual: "手動", auto: "每日自動", "pre-restore": "還原前自動" };

export function Backups({ items }: { items: BackupItem[] }) {
  const router = useRouter();
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const [state, action, pending] = useActionState(async (prev: ActionResult | null, form: FormData) => {
    const r = await restoreUploadedBackupAction(prev, form);
    if (r.ok) router.refresh();
    return r;
  }, null);
  const done = (r: ActionResult) => {
    toast(r.ok ? { kind: "ok", text: r.message ?? "完成" } : { kind: "error", text: r.error });
    if (r.ok) router.refresh();
  };
  return (
    <>
      <div className="adm-row" style={{ marginBottom: 14 }}>
        <button
          type="button"
          className="adm-btn adm-btn-gold"
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            done(await createBackupAction());
            setBusy(false);
          }}
        >
          {busy ? "備份中…" : "立即建立備份"}
        </button>
      </div>
      <div className="adm-card adm-scroll">
        <table className="adm-table">
          <thead>
            <tr>
              <th>時間</th>
              <th>類型</th>
              <th>內容</th>
              <th>大小</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            {items.map((b) => (
              <tr key={b.id}>
                <td style={{ whiteSpace: "nowrap" }}>
                  {b.createdAt}
                  <br />
                  <span className="adm-muted">{b.by}</span>
                </td>
                <td>{KIND[b.kind] ?? b.kind}</td>
                <td>{b.summary}</td>
                <td>{b.size}</td>
                <td>
                  <div className="adm-row">
                    <a className="adm-btn adm-btn-sm" href={`/api/admin/backups/${b.id}`}>
                      下載
                    </a>
                    <ConfirmButton
                      danger
                      title="還原到這份備份？"
                      message={`網站所有內容（頁面、服務、文章、案例、FAQ、設定）會回到 ${b.createdAt} 的狀態，並立即更新官網。\n還原前系統會自動備份目前內容，必要時可再還原回來。\n管理員帳號與操作紀錄不受影響。`}
                      requireText="還原"
                      confirmLabel="確定還原"
                      onConfirm={async () => done(await restoreBackupAction(b.id))}
                    >
                      還原
                    </ConfirmButton>
                  </div>
                </td>
              </tr>
            ))}
            {!items.length ? (
              <tr>
                <td colSpan={5} className="adm-muted">
                  尚無備份
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
      <div className="adm-card" style={{ marginTop: 20 }}>
        <h2>從備份檔還原</h2>
        <p className="adm-muted" style={{ margin: "6px 0 10px" }}>
          上傳之前下載的備份檔（.json，4MB 以內）。還原前會自動備份目前內容。
        </p>
        <form onSubmit={keepValues(action)}>
          <div className="adm-field">
            <input type="file" name="file" accept="application/json,.json" required />
          </div>
          <div className="adm-field">
            <label className="adm-label" htmlFor="restore-confirm">
              請輸入「還原」確認
            </label>
            <input id="restore-confirm" name="confirm" className="adm-input" style={{ maxWidth: 200 }} autoComplete="off" required />
          </div>
          <button className="adm-btn adm-btn-danger" type="submit" disabled={pending}>
            {pending ? "還原中…" : "上傳並還原"}
          </button>
        </form>
        {state ? <div className={`adm-alert ${state.ok ? "adm-alert-ok" : "adm-alert-error"}`}>{state.ok ? state.message : state.error}</div> : null}
      </div>
    </>
  );
}

"use client";

import { keepValues } from "./submit";
import Link from "next/link";
import { useActionState } from "react";
import type { ActionResult } from "@/app/admin/actions";

type Action = (prev: ActionResult | null, form: FormData) => Promise<ActionResult>;

function Result({ state }: { state: ActionResult | null }) {
  if (!state) return null;
  return state.ok ? (
    state.message ? <p className="adm-alert adm-alert-ok" role="status">{state.message}</p> : null
  ) : (
    <p className="adm-alert adm-alert-error" role="alert">{state.error}</p>
  );
}

export function LoginForm({ action, next }: { action: Action; next?: string }) {
  const [state, run, pending] = useActionState(action, null);
  return (
    <form onSubmit={keepValues(run)}>
      <Result state={state} />
      <input type="hidden" name="next" value={next ?? ""} />
      <div className="adm-field">
        <label htmlFor="email">Email</label>
        <input id="email" name="email" type="email" autoComplete="username" required className="adm-input" />
      </div>
      <div className="adm-field">
        <label htmlFor="password">密碼</label>
        <input id="password" name="password" type="password" autoComplete="current-password" required className="adm-input" />
      </div>
      <button type="submit" className="adm-btn adm-btn-gold" style={{ width: "100%" }} disabled={pending}>
        {pending ? "登入中…" : "登入"}
      </button>
      <p className="adm-muted" style={{ marginTop: 14, textAlign: "center" }}>
        <Link href="/admin/forgot-password">忘記密碼？</Link>
      </p>
    </form>
  );
}

export function ForgotForm({ action, emailReady }: { action: Action; emailReady: boolean }) {
  const [state, run, pending] = useActionState(action, null);
  if (!emailReady) {
    return (
      <p className="adm-alert adm-alert-info">
        系統尚未設定寄信服務。請聯絡最高管理員，在後台「管理員帳號」為您重設密碼。
      </p>
    );
  }
  return (
    <form onSubmit={keepValues(run)}>
      <Result state={state} />
      <div className="adm-field">
        <label htmlFor="email">管理員 Email</label>
        <input id="email" name="email" type="email" autoComplete="username" required className="adm-input" />
      </div>
      <button type="submit" className="adm-btn adm-btn-gold" style={{ width: "100%" }} disabled={pending}>
        {pending ? "送出中…" : "寄送重設密碼連結"}
      </button>
    </form>
  );
}

const PW_HINT = "至少 10 個字元，需包含英文字母與數字";

export function ResetForm({ action, token }: { action: Action; token: string }) {
  const [state, run, pending] = useActionState(action, null);
  if (state?.ok) {
    return (
      <>
        <Result state={state} />
        <Link href="/admin/login" className="adm-btn adm-btn-gold" style={{ width: "100%" }}>
          前往登入
        </Link>
      </>
    );
  }
  return (
    <form onSubmit={keepValues(run)}>
      <Result state={state} />
      <input type="hidden" name="token" value={token} />
      <div className="adm-field">
        <label htmlFor="password">新密碼</label>
        <input id="password" name="password" type="password" autoComplete="new-password" required minLength={10} className="adm-input" />
        <span className="adm-help">{PW_HINT}</span>
      </div>
      <div className="adm-field">
        <label htmlFor="confirm">再次輸入新密碼</label>
        <input id="confirm" name="confirm" type="password" autoComplete="new-password" required className="adm-input" />
      </div>
      <button type="submit" className="adm-btn adm-btn-gold" style={{ width: "100%" }} disabled={pending}>
        更新密碼
      </button>
    </form>
  );
}

export function SetupForm({ action }: { action: Action }) {
  const [state, run, pending] = useActionState(action, null);
  return (
    <form onSubmit={keepValues(run)}>
      <Result state={state} />
      <div className="adm-field">
        <label htmlFor="token">設定代碼</label>
        <input id="token" name="token" type="password" required className="adm-input" autoComplete="off" />
        <span className="adm-help">環境變數 CMS_SETUP_TOKEN 的值（只在第一次設定時使用）</span>
      </div>
      <div className="adm-field">
        <label htmlFor="name">您的姓名</label>
        <input id="name" name="name" required className="adm-input" />
      </div>
      <div className="adm-field">
        <label htmlFor="email">Email（登入帳號）</label>
        <input id="email" name="email" type="email" autoComplete="username" required className="adm-input" />
      </div>
      <div className="adm-field">
        <label htmlFor="password">密碼</label>
        <input id="password" name="password" type="password" autoComplete="new-password" required minLength={10} className="adm-input" />
        <span className="adm-help">{PW_HINT}</span>
      </div>
      <div className="adm-field">
        <label htmlFor="confirm">再次輸入密碼</label>
        <input id="confirm" name="confirm" type="password" autoComplete="new-password" required className="adm-input" />
      </div>
      <button type="submit" className="adm-btn adm-btn-gold" style={{ width: "100%" }} disabled={pending}>
        {pending ? "設定中…" : "建立最高管理員並匯入網站內容"}
      </button>
    </form>
  );
}

export function ChangePasswordForm({ action }: { action: Action }) {
  const [state, run, pending] = useActionState(action, null);
  return (
    <form onSubmit={keepValues(run)} style={{ maxWidth: 420 }}>
      <Result state={state} />
      <div className="adm-field">
        <label htmlFor="current">目前的密碼</label>
        <input id="current" name="current" type="password" autoComplete="current-password" required className="adm-input" />
      </div>
      <div className="adm-field">
        <label htmlFor="next">新密碼</label>
        <input id="next" name="next" type="password" autoComplete="new-password" required minLength={10} className="adm-input" />
        <span className="adm-help">{PW_HINT}</span>
      </div>
      <div className="adm-field">
        <label htmlFor="confirm">再次輸入新密碼</label>
        <input id="confirm" name="confirm" type="password" autoComplete="new-password" required className="adm-input" />
      </div>
      <button type="submit" className="adm-btn adm-btn-gold" disabled={pending}>
        更新密碼
      </button>
    </form>
  );
}

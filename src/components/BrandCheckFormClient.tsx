"use client";

import Link from "next/link";
import { useId, useRef, useState } from "react";
import { LIMITS, type FieldErrors } from "@/lib/brand-check/limits";

type Status = "idle" | "sending" | "done" | "error";

const FIELDS = [
  { name: "name", label: "姓名", required: true, max: LIMITS.name, autoComplete: "name", placeholder: "王小明" },
  { name: "storeName", label: "店家／品牌名稱", required: true, max: LIMITS.storeName, autoComplete: "organization", placeholder: "日月咖啡" },
  {
    name: "contact",
    label: "聯絡方式",
    required: true,
    max: LIMITS.contact,
    autoComplete: "tel",
    placeholder: "手機、Email 或 LINE ID",
    hint: "請留下方便我們聯繫您的方式",
  },
  {
    name: "links",
    label: "網址或社群連結",
    required: false,
    max: LIMITS.links,
    autoComplete: "url",
    placeholder: "官網、Facebook、Instagram 等連結（選填）",
  },
] as const;

export interface BrandCheckFormProps {
  compact?: boolean;
  /** 正式環境是否已設定好加密金鑰與儲存服務 */
  online: boolean;
  services: { key: string; title: string }[];
  phones: { display: string; tel: string }[];
  lineHref: string;
}

/** 免費品牌健檢申請表單（用戶端） */
export function BrandCheckFormClient({ compact = false, online, services, phones, lineHref }: BrandCheckFormProps) {
  const uid = useId();
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const formRef = useRef<HTMLFormElement>(null);
  const statusRef = useRef<HTMLDivElement>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!online || status === "sending") return;
    const fd = new FormData(e.currentTarget);
    const payload = {
      name: String(fd.get("name") ?? ""),
      storeName: String(fd.get("storeName") ?? ""),
      contact: String(fd.get("contact") ?? ""),
      links: String(fd.get("links") ?? ""),
      needs: String(fd.get("needs") ?? ""),
      interests: fd.getAll("interests").map(String),
      consent: fd.get("consent") === "on",
      website: String(fd.get("website") ?? ""),
    };
    setStatus("sending");
    setErrors({});
    setMessage("");
    try {
      const res = await fetch("/api/brand-check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json().catch(() => null)) as
        | { ok: true }
        | { ok: false; message: string; errors?: FieldErrors }
        | null;
      if (data?.ok) {
        setStatus("done");
        formRef.current?.reset();
      } else {
        setStatus("error");
        setMessage(data?.message ?? "送出失敗，請稍後再試，或直接來電／LINE 聯繫我們。");
        if (data && "errors" in data && data.errors) {
          setErrors(data.errors);
          const first = Object.keys(data.errors)[0];
          if (first) formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
          return;
        }
      }
    } catch {
      setStatus("error");
      setMessage("網路連線異常，請稍後再試，或直接來電／LINE 聯繫我們。");
    }
    requestAnimationFrame(() => statusRef.current?.focus());
  }

  if (status === "done") {
    return (
      <div className="form-success" role="status" tabIndex={-1} ref={statusRef}>
        <p className="form-success-title">已收到您的品牌健檢申請，謝謝！</p>
        <p>我們會依您提供的資料整理初步觀察，並盡快與您聯繫。若有急事，歡迎直接來電或透過 LINE 與我們聯絡。</p>
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => setStatus("idle")}>
          再填一份
        </button>
      </div>
    );
  }

  const err = (k: keyof FieldErrors) =>
    errors[k] ? (
      <p className="field-error" id={`${uid}-${k}-err`}>
        {errors[k]}
      </p>
    ) : null;

  return (
    <form
      ref={formRef}
      className={`brand-form${compact ? " compact" : ""}`}
      onSubmit={onSubmit}
      noValidate
      aria-describedby={online ? undefined : `${uid}-offline`}
    >
      {!online ? (
        <div className="form-offline" id={`${uid}-offline`} role="note">
          <p className="form-offline-title">線上申請功能尚未開通</p>
          <p>
            目前表單還不能線上送出。歡迎直接來電
            {phones.map((p, i) => (
              <span key={p.tel}>
                {i > 0 ? "、" : " "}
                <a href={`tel:${p.tel}`}>{p.display}</a>
              </span>
            ))}
            ，或透過 <a href={lineHref}>LINE</a> 告訴我們店家名稱與需求，我們一樣提供免費品牌健檢。
          </p>
        </div>
      ) : null}

      <fieldset className="form-fieldset" disabled={!online}>
        <legend className="sr-only">品牌健檢申請資料</legend>
        <div className="form-grid">
          {FIELDS.map((f) => (
            <div className="field" key={f.name}>
              <label htmlFor={`${uid}-${f.name}`}>
                {f.label}
                {f.required ? <span className="req">必填</span> : <span className="opt">選填</span>}
              </label>
              <input
                id={`${uid}-${f.name}`}
                name={f.name}
                type="text"
                required={f.required}
                maxLength={f.max}
                autoComplete={f.autoComplete}
                placeholder={f.placeholder}
                aria-invalid={errors[f.name] ? true : undefined}
                aria-describedby={errors[f.name] ? `${uid}-${f.name}-err` : undefined}
              />
              {"hint" in f && !errors[f.name] ? <p className="field-hint">{f.hint}</p> : null}
              {err(f.name)}
            </div>
          ))}
        </div>

        <fieldset className="field interests" aria-describedby={errors.interests ? `${uid}-interests-err` : undefined}>
          <legend>
            想了解的服務<span className="opt">選填・可複選</span>
          </legend>
          <div className="interest-grid">
            {services.map((s) => (
              <label key={s.key} className="chip-check">
                <input type="checkbox" name="interests" value={s.key} />
                <span>{s.title}</span>
              </label>
            ))}
          </div>
          {err("interests")}
        </fieldset>

        <div className="field">
          <label htmlFor={`${uid}-needs`}>
            需求說明<span className="req">必填</span>
          </label>
          <textarea
            id={`${uid}-needs`}
            name="needs"
            required
            rows={compact ? 4 : 5}
            maxLength={LIMITS.needs}
            placeholder="例如：想讓更多人認識我們的店、想了解 AI 搜尋怎麼介紹我們、活動需要宣傳素材……"
            aria-invalid={errors.needs ? true : undefined}
            aria-describedby={errors.needs ? `${uid}-needs-err` : undefined}
          />
          {err("needs")}
        </div>

        {/* 防機器人欄位：真人不會看到 */}
        <div className="hp" aria-hidden="true">
          <label htmlFor={`${uid}-website`}>請勿填寫此欄位</label>
          <input id={`${uid}-website`} name="website" type="text" tabIndex={-1} autoComplete="off" />
        </div>

        <div className="field consent">
          <label className="checkbox">
            <input
              type="checkbox"
              name="consent"
              required
              aria-invalid={errors.consent ? true : undefined}
              aria-describedby={errors.consent ? `${uid}-consent-err` : undefined}
            />
            <span>
              我同意日月數位行銷依
              <Link href="/privacy" target="_blank">
                隱私權政策
              </Link>
              蒐集並使用上述資料，用於聯繫與提供品牌健檢服務。
            </span>
          </label>
          {err("consent")}
        </div>

        <div className="form-actions">
          <button type="submit" className="btn btn-gold btn-block" disabled={!online || status === "sending"}>
            {!online ? "線上申請尚未開通" : status === "sending" ? "送出中…" : "送出免費品牌健檢申請"}
          </button>
          <p className="form-note">資料以加密方式儲存，僅用於聯繫與品牌健檢，不會提供給無關第三方。</p>
        </div>
      </fieldset>

      <div className="form-status" role="alert" tabIndex={-1} ref={statusRef}>
        {status === "error" && message ? <p className="form-error">{message}</p> : null}
      </div>
    </form>
  );
}

"use client";

import { useRef, useState, type ReactNode } from "react";

/** 重要操作的確認視窗（可要求輸入確認文字） */
export function ConfirmButton({
  children,
  title,
  message,
  confirmLabel = "確定",
  danger = false,
  requireText,
  onConfirm,
  className = "adm-btn adm-btn-sm",
  disabled,
}: {
  children: ReactNode;
  title: string;
  message: ReactNode;
  confirmLabel?: string;
  danger?: boolean;
  requireText?: string;
  onConfirm: () => void | Promise<void>;
  className?: string;
  disabled?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <>
      <button type="button" className={`${className}${danger ? " adm-btn-danger" : ""}`} disabled={disabled} onClick={() => ref.current?.showModal()}>
        {children}
      </button>
      <dialog ref={ref} className="adm-modal" onClose={() => setText("")}>
        <h2>{title}</h2>
        <div className="adm-muted" style={{ marginBottom: 14, whiteSpace: "pre-line" }}>
          {message}
        </div>
        {requireText ? (
          <div className="adm-field">
            <label htmlFor="confirm-text">請輸入「{requireText}」確認</label>
            <input id="confirm-text" className="adm-input" value={text} onChange={(e) => setText(e.target.value)} autoComplete="off" />
          </div>
        ) : null}
        <div className="adm-row" style={{ justifyContent: "flex-end" }}>
          <button type="button" className="adm-btn" onClick={() => ref.current?.close()}>
            取消
          </button>
          <button
            type="button"
            className={`adm-btn ${danger ? "adm-btn-danger" : "adm-btn-gold"}`}
            disabled={busy || (requireText ? text.trim() !== requireText : false)}
            onClick={async () => {
              setBusy(true);
              try {
                await onConfirm();
              } finally {
                setBusy(false);
                ref.current?.close();
              }
            }}
          >
            {busy ? "處理中…" : confirmLabel}
          </button>
        </div>
      </dialog>
    </>
  );
}

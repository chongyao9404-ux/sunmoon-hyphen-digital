"use client";

import { fmtTaipei } from "@/lib/cms/format";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { deleteMediaAction, updateMediaAction } from "@/app/admin/actions";
import { ConfirmButton } from "./Confirm";
import { useToast } from "./Toast";
import { uploadFile, type MediaItem } from "./upload";

function size(n: number) {
  return n > 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`;
}

/** 媒體庫：拖曳上傳、編輯替代文字（ALT）、複製網址、刪除（使用中會提醒） */
export function MediaLibrary({ items, canUpload, canDelete }: { items: MediaItem[]; canUpload: boolean; canDelete: boolean }) {
  const router = useRouter();
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const [over, setOver] = useState(false);
  const [sel, setSel] = useState<MediaItem | null>(null);
  const [alt, setAlt] = useState("");
  const [title, setTitle] = useState("");

  async function upload(files: FileList | File[]) {
    setBusy(true);
    let n = 0;
    for (const f of Array.from(files)) {
      try {
        await uploadFile(f);
        n++;
      } catch (e) {
        toast({ kind: "error", text: e instanceof Error ? e.message : "上傳失敗" });
      }
    }
    setBusy(false);
    if (n) toast({ kind: "ok", text: `已上傳 ${n} 個檔案` });
    router.refresh();
  }

  function pick(m: MediaItem) {
    setSel(m);
    setAlt(m.alt);
    setTitle(m.title);
  }

  return (
    <>
      {canUpload ? (
        <div
          className={`adm-drop${over ? " is-over" : ""}`}
          style={{ marginBottom: 16 }}
          onDragOver={(e) => {
            e.preventDefault();
            setOver(true);
          }}
          onDragLeave={() => setOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setOver(false);
            void upload(e.dataTransfer.files);
          }}
        >
          <p>{busy ? "上傳中，請稍候…" : "把圖片或短影片拖曳到這裡，或"}</p>
          <label className="adm-btn adm-btn-sm adm-btn-gold" style={{ marginTop: 8 }}>
            選擇檔案上傳
            <input type="file" className="sr-only" accept="image/*,video/mp4,video/webm,application/pdf" multiple onChange={(e) => e.target.files && upload(e.target.files)} />
          </label>
          <p className="adm-help" style={{ marginTop: 6 }}>
            圖片會自動壓縮成 WebP（最長邊 2400px）並移除拍攝位置等個人資訊。單檔 4MB 以內；較長的影片請上傳到 YouTube，再把網址貼到內容的「影片」欄位。
          </p>
        </div>
      ) : null}

      <div className="adm-media-grid">
        {items.map((m) => (
          <button key={m.id} type="button" className={`adm-media-tile${sel?.id === m.id ? " is-selected" : ""}`} onClick={() => pick(m)}>
            {m.kind === "image" ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={m.url} alt={m.alt} loading="lazy" />
            ) : (
              <span className="adm-media-thumb">{m.kind === "video" ? "🎬 影片" : "📄 檔案"}</span>
            )}
            <p>
              {m.alt ? m.alt : <span className="adm-warn">尚未填替代文字</span>}
            </p>
          </button>
        ))}
        {!items.length ? <p className="adm-muted">還沒有檔案。</p> : null}
      </div>

      {sel ? (
        <div className="adm-card" style={{ marginTop: 16 }}>
          <div className="adm-row" style={{ alignItems: "flex-start", gap: 16 }}>
            {sel.kind === "image" ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={sel.url} alt={sel.alt} style={{ width: 200, maxWidth: "100%", borderRadius: 8 }} />
            ) : null}
            <div style={{ flex: 1, minWidth: 240 }}>
              <p className="adm-muted" style={{ marginBottom: 8 }}>
                {sel.original_name}・{size(sel.size_bytes)}
                {sel.width ? `・${sel.width}×${sel.height}` : ""}・上傳於 {fmtTaipei(sel.created_at)}
              </p>
              <div className="adm-field">
                <label className="adm-label" htmlFor="m-alt">
                  替代文字（ALT）
                </label>
                <input id="m-alt" className="adm-input" value={alt} onChange={(e) => setAlt(e.target.value)} disabled={!canUpload} maxLength={200} />
                <p className="adm-help">描述圖片內容，讓視障者、搜尋引擎與 AI 看得懂，例如「台南餐廳老闆與團隊討論菜單」。</p>
              </div>
              <div className="adm-field">
                <label className="adm-label" htmlFor="m-title">
                  標題（後台辨識用）
                </label>
                <input id="m-title" className="adm-input" value={title} onChange={(e) => setTitle(e.target.value)} disabled={!canUpload} maxLength={200} />
              </div>
              <div className="adm-row">
                {canUpload ? (
                  <button
                    type="button"
                    className="adm-btn adm-btn-gold adm-btn-sm"
                    onClick={async () => {
                      const r = await updateMediaAction(sel.id, alt, title);
                      toast(r.ok ? { kind: "ok", text: "已儲存" } : { kind: "error", text: r.error });
                      if (r.ok) router.refresh();
                    }}
                  >
                    儲存
                  </button>
                ) : null}
                <button
                  type="button"
                  className="adm-btn adm-btn-sm"
                  onClick={async () => {
                    await navigator.clipboard.writeText(sel.url).catch(() => {});
                    toast({ kind: "info", text: "已複製網址" });
                  }}
                >
                  複製網址
                </button>
                <a className="adm-btn adm-btn-sm" href={sel.url} target="_blank" rel="noreferrer">
                  開啟原檔
                </a>
                <div className="adm-spacer" />
                {canDelete ? (
                  <ConfirmButton
                    danger
                    title="刪除這個檔案？"
                    message={"刪除後無法復原。\n若網站內容仍在使用這個檔案，系統會阻止刪除並列出使用位置。"}
                    confirmLabel="刪除"
                    onConfirm={async () => {
                      const r = await deleteMediaAction(sel.id, false);
                      toast(r.ok ? { kind: "ok", text: "已刪除" } : { kind: "error", text: r.error });
                      if (r.ok) {
                        setSel(null);
                        router.refresh();
                      }
                    }}
                  >
                    刪除
                  </ConfirmButton>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}

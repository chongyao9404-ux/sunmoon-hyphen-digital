"use client";

import { useEffect, useRef, useState } from "react";
import { useToast } from "./Toast";
import { uploadFile, type MediaItem } from "./upload";

/** 媒體選擇視窗：可搜尋、拖曳上傳，選擇後回傳檔案 */
export function MediaPicker({
  open,
  kind = "image",
  onClose,
  onPick,
}: {
  open: boolean;
  kind?: "image" | "video";
  onClose: () => void;
  onPick: (m: MediaItem) => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [items, setItems] = useState<MediaItem[]>([]);
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState(false);
  const [over, setOver] = useState(false);
  const toast = useToast();

  useEffect(() => {
    if (!open) {
      ref.current?.close();
      return;
    }
    if (!ref.current?.open) ref.current?.showModal();
    const ctrl = new AbortController();
    fetch(`/api/admin/media?kind=${kind}&q=${encodeURIComponent(q)}`, { signal: ctrl.signal })
      .then((res) => (res.ok ? res.json() : { rows: [] }))
      .then((j: { rows: MediaItem[] }) => setItems(j.rows))
      .catch(() => {});
    return () => ctrl.abort();
  }, [open, kind, q]);

  async function upload(files: FileList | File[]) {
    setBusy(true);
    try {
      for (const f of Array.from(files)) {
        const row = await uploadFile(f);
        setItems((xs) => [row, ...xs]);
        toast({ kind: "ok", text: `已上傳：${f.name}` });
      }
    } catch (e) {
      toast({ kind: "error", text: e instanceof Error ? e.message : "上傳失敗" });
    } finally {
      setBusy(false);
    }
  }

  return (
    <dialog ref={ref} className="adm-modal adm-modal-wide" onClose={onClose} aria-label="選擇媒體">
      <div className="adm-row" style={{ marginBottom: 12 }}>
        <h2 style={{ margin: 0 }}>{kind === "video" ? "選擇影片" : "選擇圖片"}</h2>
        <div className="adm-spacer" />
        <button type="button" className="adm-btn adm-btn-sm" onClick={onClose}>
          關閉
        </button>
      </div>
      <div
        className={`adm-drop${over ? " is-over" : ""}`}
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
        <p>{busy ? "上傳中…" : "把檔案拖曳到這裡，或"}</p>
        <label className="adm-btn adm-btn-sm" style={{ marginTop: 8 }}>
          選擇檔案上傳
          <input
            type="file"
            className="sr-only"
            accept={kind === "video" ? "video/mp4,video/webm" : "image/*"}
            multiple
            onChange={(e) => e.target.files && upload(e.target.files)}
          />
        </label>
        <p className="adm-help" style={{ marginTop: 6 }}>
          {kind === "video" ? "MP4／WebM，4MB 以內。較長的影片請上傳到 YouTube 後貼上網址。" : "JPG、PNG、WebP、HEIC 等，自動壓縮為 WebP 並移除拍攝位置等資訊。"}
        </p>
      </div>
      <div className="adm-row" style={{ margin: "14px 0" }}>
        <input className="adm-input" placeholder="搜尋檔名或替代文字" value={q} onChange={(e) => setQ(e.target.value)} style={{ maxWidth: 320 }} />
      </div>
      <div className="adm-media-grid" style={{ maxHeight: "48vh", overflowY: "auto" }}>
        {items.map((m) => (
          <button key={m.id} type="button" className="adm-media-tile" onClick={() => onPick(m)}>
            {m.kind === "image" ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={m.url} alt={m.alt} loading="lazy" />
            ) : (
              <span className="adm-media-thumb">🎬 影片</span>
            )}
            <p>{m.alt || m.original_name}</p>
          </button>
        ))}
        {!items.length ? <p className="adm-muted">還沒有檔案</p> : null}
      </div>
    </dialog>
  );
}

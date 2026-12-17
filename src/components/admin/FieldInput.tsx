"use client";

import { useId, useState } from "react";
import { emptyData, emptyValue, type Field, type ImageValue, type VideoValue } from "@/lib/cms/fields";
import { MediaPicker } from "./MediaPicker";
import { RichTextEditor } from "./RichTextEditor";
import { SortableList } from "./Sortable";

type Obj = Record<string, unknown>;

/** 依欄位定義產生整組表單 */
export function FieldsForm({ fields, value, onChange }: { fields: Field[]; value: Obj; onChange: (v: Obj) => void }) {
  return (
    <>
      {fields.map((f) => (
        <FieldInput key={f.name} field={f} value={value[f.name]} onChange={(v) => onChange({ ...value, [f.name]: v })} />
      ))}
    </>
  );
}

function Help({ text }: { text?: string }) {
  return text ? <span className="adm-help">{text}</span> : null;
}

function toLocalInput(iso: string): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function FieldInput({ field, value, onChange }: { field: Field; value: unknown; onChange: (v: unknown) => void }) {
  const id = useId();
  switch (field.type) {
    case "text":
    case "url": {
      const v = typeof value === "string" ? value : "";
      const max = "max" in field ? field.max : undefined;
      return (
        <div className="adm-field">
          <label htmlFor={id}>
            {field.label}
            {field.required ? " *" : ""}
          </label>
          <input
            id={id}
            className="adm-input"
            type={field.type === "url" ? "url" : "text"}
            value={v}
            maxLength={max}
            placeholder={"placeholder" in field ? field.placeholder : undefined}
            onChange={(e) => onChange(e.target.value)}
          />
          <Help text={[field.help, max && v.length > max * 0.8 ? `${v.length}/${max}` : ""].filter(Boolean).join("　")} />
        </div>
      );
    }
    case "textarea": {
      const v = typeof value === "string" ? value : "";
      return (
        <div className="adm-field">
          <label htmlFor={id}>
            {field.label}
            {field.required ? " *" : ""}
          </label>
          <textarea id={id} className="adm-textarea" rows={field.rows ?? 4} value={v} maxLength={field.max} onChange={(e) => onChange(e.target.value)} />
          <Help text={[field.help, field.max ? `${v.length}/${field.max} 字` : ""].filter(Boolean).join("　")} />
        </div>
      );
    }
    case "richtext":
      return (
        <div className="adm-field">
          <span className="adm-label">
            {field.label}
            {field.required ? " *" : ""}
          </span>
          <RichTextEditor value={typeof value === "string" ? value : ""} onChange={onChange} label={field.label} />
          <Help text={field.help} />
        </div>
      );
    case "number":
      return (
        <div className="adm-field">
          <label htmlFor={id}>{field.label}</label>
          <input id={id} className="adm-input" type="number" value={value === null || value === undefined ? "" : String(value)} min={field.min} max={field.max} onChange={(e) => onChange(e.target.value === "" ? null : Number(e.target.value))} />
          <Help text={field.help} />
        </div>
      );
    case "boolean":
      return (
        <div className="adm-field">
          <label className="adm-check">
            <input type="checkbox" checked={value === true} onChange={(e) => onChange(e.target.checked)} />
            <span>
              {field.label}
              {field.help ? (
                <>
                  <br />
                  <span className="adm-help">{field.help}</span>
                </>
              ) : null}
            </span>
          </label>
        </div>
      );
    case "select":
      return (
        <div className="adm-field">
          <label htmlFor={id}>{field.label}</label>
          <select id={id} className="adm-select" value={typeof value === "string" ? value : ""} onChange={(e) => onChange(e.target.value)}>
            {field.options.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
          <Help text={field.help} />
        </div>
      );
    case "datetime":
      return (
        <div className="adm-field">
          <label htmlFor={id}>{field.label}</label>
          <input id={id} className="adm-input" type="datetime-local" value={toLocalInput(typeof value === "string" ? value : "")} onChange={(e) => onChange(e.target.value ? new Date(e.target.value).toISOString() : "")} />
          <Help text={field.help ?? "以台灣時間設定"} />
        </div>
      );
    case "image":
      return <ImageInput field={field} value={(value as ImageValue | null) ?? null} onChange={onChange} />;
    case "video":
      return <VideoInput field={field} value={(value as VideoValue | null) ?? null} onChange={onChange} />;
    case "list":
      return <ListInput field={field} value={Array.isArray(value) ? (value as string[]) : []} onChange={onChange} />;
    case "group":
      return (
        <details className="adm-group" open>
          <summary>{field.label}</summary>
          <Help text={field.help} />
          <FieldsForm fields={field.fields} value={(value as Obj) ?? (emptyValue(field) as Obj)} onChange={onChange} />
        </details>
      );
    case "array":
      return <ArrayInput field={field} value={Array.isArray(value) ? (value as Obj[]) : []} onChange={onChange} />;
  }
}

function ImageInput({ field, value, onChange }: { field: Extract<Field, { type: "image" }>; value: ImageValue | null; onChange: (v: unknown) => void }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <div className="adm-field">
      <span className="adm-label">{field.label}</span>
      <div className="adm-image-field">
        {value?.url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={value.url} alt={value.alt} />
        ) : (
          <span className="adm-media-thumb" style={{ width: 160, height: 110, borderRadius: 10 }}>
            尚未選擇
          </span>
        )}
        <div style={{ flex: 1, minWidth: 200 }}>
          <div className="adm-row" style={{ marginBottom: 8 }}>
            <button type="button" className="adm-btn adm-btn-sm" onClick={() => setOpen(true)}>
              {value?.url ? "更換圖片" : "選擇／上傳圖片"}
            </button>
            {value?.url ? (
              <button type="button" className="adm-btn adm-btn-sm adm-btn-danger" onClick={() => onChange(null)}>
                移除
              </button>
            ) : null}
          </div>
          {value?.url ? (
            <>
              <label htmlFor={id} className="adm-help">
                圖片替代文字（ALT，給視障者與搜尋引擎）
              </label>
              <input id={id} className="adm-input" value={value.alt} maxLength={200} onChange={(e) => onChange({ ...value, alt: e.target.value })} placeholder="例如：日月數位行銷團隊討論品牌策略" />
            </>
          ) : null}
        </div>
      </div>
      <Help text={field.help} />
      <MediaPicker
        open={open}
        onClose={() => setOpen(false)}
        onPick={(m) => {
          setOpen(false);
          onChange({ url: m.url, alt: m.alt || value?.alt || "", mediaId: m.id, ...(m.width ? { width: m.width } : {}), ...(m.height ? { height: m.height } : {}) });
        }}
      />
    </div>
  );
}

function VideoInput({ field, value, onChange }: { field: Extract<Field, { type: "video" }>; value: VideoValue | null; onChange: (v: unknown) => void }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <div className="adm-field">
      <label htmlFor={id}>{field.label}</label>
      <div className="adm-row">
        <input id={id} className="adm-input" style={{ flex: 1, minWidth: 220 }} placeholder="https://www.youtube.com/watch?v=…" value={value?.url ?? ""} onChange={(e) => onChange(e.target.value ? { url: e.target.value, title: value?.title ?? "" } : null)} />
        <button type="button" className="adm-btn adm-btn-sm" onClick={() => setOpen(true)}>
          從媒體庫選擇
        </button>
      </div>
      {value?.url ? (
        <input className="adm-input" style={{ marginTop: 6 }} placeholder="影片標題（無障礙用）" value={value.title} maxLength={120} onChange={(e) => onChange({ ...value, title: e.target.value })} />
      ) : null}
      <Help text={field.help} />
      <MediaPicker
        open={open}
        kind="video"
        onClose={() => setOpen(false)}
        onPick={(m) => {
          setOpen(false);
          onChange({ url: m.url, title: m.title || m.original_name || "" });
        }}
      />
    </div>
  );
}

// 清單項目的穩定 key（拖曳排序時保持輸入框狀態）
let keySeq = 0;
const newKey = () => `k${++keySeq}`;

function useKeys(n: number) {
  const [keys, setKeys] = useState<string[]>(() => Array.from({ length: n }, newKey));
  // 外部資料數量改變（例如還原版本）時補齊或截斷 key
  if (keys.length !== n) {
    const next = keys.slice(0, n);
    while (next.length < n) next.push(newKey());
    setKeys(next);
    return { keys: next, setKeys, nextKey: newKey };
  }
  return { keys, setKeys, nextKey: newKey };
}

function ListInput({ field, value, onChange }: { field: Extract<Field, { type: "list" }>; value: string[]; onChange: (v: unknown) => void }) {
  const { keys, setKeys, nextKey } = useKeys(value.length);
  const pairs = value.map((v, i) => ({ v, k: keys[i] }));
  const update = (next: { v: string; k: string }[]) => {
    setKeys(next.map((p) => p.k));
    onChange(next.map((p) => p.v));
  };
  return (
    <div className="adm-field">
      <span className="adm-label">{field.label}</span>
      <SortableList
        items={pairs}
        getId={(p) => p.k}
        onReorder={update}
        render={(p, i, handle) => (
          <div className="adm-row" style={{ marginBottom: 6, flexWrap: "nowrap" }}>
            {handle}
            <input className="adm-input" value={p.v} aria-label={`${field.label}第 ${i + 1} 項`} onChange={(e) => update(pairs.map((x, j) => (j === i ? { ...x, v: e.target.value } : x)))} />
            <button type="button" className="adm-btn adm-btn-sm adm-btn-danger" aria-label={`刪除第 ${i + 1} 項`} onClick={() => update(pairs.filter((_, j) => j !== i))}>
              ✕
            </button>
          </div>
        )}
      />
      {!field.max || value.length < field.max ? (
        <div>
          <button type="button" className="adm-btn adm-btn-sm" onClick={() => update([...pairs, { v: "", k: nextKey() }])}>
            ＋ 新增{field.itemLabel ?? "項目"}
          </button>
        </div>
      ) : null}
      <Help text={field.help} />
    </div>
  );
}

function ArrayInput({ field, value, onChange }: { field: Extract<Field, { type: "array" }>; value: Obj[]; onChange: (v: unknown) => void }) {
  const { keys, setKeys, nextKey } = useKeys(value.length);
  const pairs = value.map((v, i) => ({ v, k: keys[i] }));
  const update = (next: { v: Obj; k: string }[]) => {
    setKeys(next.map((p) => p.k));
    onChange(next.map((p) => p.v));
  };
  return (
    <details className="adm-group" open>
      <summary>
        {field.label}（{value.length}）
      </summary>
      <Help text={field.help} />
      <SortableList
        items={pairs}
        getId={(p) => p.k}
        onReorder={update}
        render={(p, i, handle) => (
          <div className="adm-array-item">
            <div className="adm-array-head">
              {handle}
              <strong style={{ flex: 1, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                {(field.titleField && String(p.v[field.titleField] ?? "")) || `${field.itemLabel ?? "項目"} ${i + 1}`}
              </strong>
              <button type="button" className="adm-btn adm-btn-sm" disabled={i === 0} aria-label="上移" onClick={() => update(pairs.map((x, j) => (j === i - 1 ? pairs[i] : j === i ? pairs[i - 1] : x)))}>
                ↑
              </button>
              <button type="button" className="adm-btn adm-btn-sm" disabled={i === pairs.length - 1} aria-label="下移" onClick={() => update(pairs.map((x, j) => (j === i + 1 ? pairs[i] : j === i ? pairs[i + 1] : x)))}>
                ↓
              </button>
              <button
                type="button"
                className="adm-btn adm-btn-sm adm-btn-danger"
                onClick={() => {
                  if (window.confirm(`確定要刪除這個${field.itemLabel ?? "項目"}嗎？（儲存前都可以按「捨棄變更」或重新整理還原）`)) update(pairs.filter((_, j) => j !== i));
                }}
              >
                刪除
              </button>
            </div>
            <FieldsForm fields={field.fields} value={p.v} onChange={(nv) => update(pairs.map((x, j) => (j === i ? { ...x, v: nv } : x)))} />
          </div>
        )}
      />
      {!field.max || value.length < field.max ? (
        <button type="button" className="adm-btn adm-btn-sm" onClick={() => update([...pairs, { v: emptyData(field.fields), k: nextKey() }])}>
          ＋ 新增{field.itemLabel ?? "項目"}
        </button>
      ) : null}
    </details>
  );
}

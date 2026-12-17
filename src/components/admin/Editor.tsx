"use client";

import { fmtTaipei } from "@/lib/cms/format";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, useTransition } from "react";
import {
  createEntryAction,
  discardEntryAction,
  discardSingletonAction,
  publishEntryAction,
  publishSingletonAction,
  revertAction,
  saveEntryAction,
  saveSingletonAction,
  trashEntryAction,
  unpublishEntryAction,
  unpublishSingletonAction,
  type ActionResult,
} from "@/app/admin/actions";
import { COLLECTIONS, SINGLETONS, type Field } from "@/lib/cms/fields";
import { ConfirmButton } from "./Confirm";
import { FieldsForm } from "./FieldInput";
import { useToast } from "./Toast";

type Obj = Record<string, unknown>;

export interface RevisionItem {
  id: string;
  version: number;
  action: string;
  created_at: string;
  created_by_name: string | null;
}

const ACTION_TEXT: Record<string, string> = {
  create: "建立",
  save: "儲存草稿",
  publish: "發布",
  schedule: "排程發布",
  revert: "還原版本",
  discard: "捨棄變更",
  import: "匯入原網站內容",
};

export interface EditorProps {
  mode: "entry" | "singleton";
  /** entry：collection key；singleton：singleton key */
  defKey: string;
  id?: string;
  initial: Obj;
  initialSlug?: string | null;
  version: number;
  state: "draft" | "scheduled" | "published";
  publishedAt: string | null;
  changed: boolean;
  previewPath?: string | null;
  revisions: RevisionItem[];
  canPublish: boolean;
  canDelete: boolean;
  updatedInfo?: string;
}

function fmt(iso: string) {
  return fmtTaipei(iso);
}

export function Editor(props: EditorProps) {
  const router = useRouter();
  const toast = useToast();
  const def = props.mode === "entry" ? COLLECTIONS.find((c) => c.key === props.defKey) : SINGLETONS.find((s) => s.key === props.defKey);
  const fields: Field[] = def?.fields ?? [];
  const hasSlug = props.mode === "entry" && (def as (typeof COLLECTIONS)[number]).hasSlug;
  const urlPrefix = props.mode === "entry" ? (def as (typeof COLLECTIONS)[number]).urlPrefix : undefined;

  const [data, setData] = useState<Obj>(props.initial);
  const [slug, setSlug] = useState(props.initialSlug ?? "");
  const [version, setVersion] = useState(props.version);
  const [baseline, setBaseline] = useState(() => JSON.stringify([props.initial, props.initialSlug ?? ""]));
  const [error, setError] = useState<string | null>(null);
  const [scheduleAt, setScheduleAt] = useState("");
  const [pending, start] = useTransition();
  const dirty = useMemo(() => JSON.stringify([data, slug]) !== baseline, [data, slug, baseline]);
  const isNew = props.mode === "entry" && !props.id;

  // 伺服器資料更新（例如還原版本後）時同步（React 建議的「依 props 調整 state」寫法）
  const serverKey = JSON.stringify([props.initial, props.initialSlug ?? "", props.version]);
  const [seenKey, setSeenKey] = useState(serverKey);
  if (seenKey !== serverKey) {
    setSeenKey(serverKey);
    setData(props.initial);
    setSlug(props.initialSlug ?? "");
    setVersion(props.version);
    setBaseline(JSON.stringify([props.initial, props.initialSlug ?? ""]));
  }

  useEffect(() => {
    if (!dirty) return;
    const h = (e: BeforeUnloadEvent) => {
      e.preventDefault();
    };
    window.addEventListener("beforeunload", h);
    return () => window.removeEventListener("beforeunload", h);
  }, [dirty]);

  function report(res: ActionResult<unknown>) {
    if (res.ok) {
      setError(null);
      if (res.message) toast({ kind: "ok", text: res.message });
    } else {
      setError(res.error);
      toast({ kind: "error", text: "未完成，請查看頁面上方的說明" });
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
    return res.ok;
  }

  async function save(): Promise<boolean> {
    if (isNew) {
      const res = await createEntryAction(props.defKey, data, hasSlug ? slug : null);
      if (!report(res)) return false;
      if (res.ok && res.data) {
        setBaseline(JSON.stringify([data, slug]));
        toast({ kind: "ok", text: "已建立草稿" });
        router.replace(`/admin/content/${props.defKey}/${res.data.id}`);
      }
      return false; // 新建立後跳轉到編輯頁，再進行發布
    }
    const res =
      props.mode === "entry"
        ? await saveEntryAction(props.id!, data, hasSlug ? slug : null, version)
        : await saveSingletonAction(props.defKey, data, version);
    if (!report(res)) return false;
    if (res.ok && res.data) setVersion(res.data.version);
    setBaseline(JSON.stringify([data, slug]));
    router.refresh();
    return true;
  }

  const run = (fn: () => Promise<unknown>) => start(async () => void (await fn()));

  async function publish(at: string | null) {
    if (dirty && !(await save())) return;
    const res = props.mode === "entry" ? await publishEntryAction(props.id!, at) : await publishSingletonAction(props.defKey, at);
    report(res);
    router.refresh();
  }

  async function preview() {
    if (dirty && !(await save())) return;
    const path = props.previewPath ?? "/";
    window.open(`/api/preview/enter?path=${encodeURIComponent(path)}`, "_blank", "noopener");
  }

  const stateBadge =
    props.state === "published" ? (
      <span className="adm-badge adm-badge-published">已發布</span>
    ) : props.state === "scheduled" ? (
      <span className="adm-badge adm-badge-scheduled">已排程</span>
    ) : (
      <span className="adm-badge adm-badge-draft">草稿（未發布）</span>
    );

  return (
    <div className="adm-editor-layout">
      <div>
        {error ? (
          <div className="adm-alert adm-alert-error" role="alert">
            {error}
          </div>
        ) : null}
        <div className="adm-card">
          {hasSlug ? (
            <div className="adm-field">
              <label htmlFor="slug">網址代稱 *</label>
              <div className="adm-row" style={{ flexWrap: "nowrap" }}>
                <span className="adm-muted">{urlPrefix}</span>
                <input id="slug" className="adm-input" value={slug} onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"))} placeholder="例如 brand-design" />
              </div>
              <span className="adm-help">只能使用小寫英文、數字與連字號。已發布後修改會改變網址。</span>
            </div>
          ) : null}
          <FieldsForm fields={fields} value={data} onChange={setData} />
        </div>
        <div className="adm-savebar">
          <button type="button" className="adm-btn" disabled={pending || (!dirty && !isNew)} onClick={() => run(save)}>
            {pending ? "處理中…" : isNew ? "建立草稿" : "儲存草稿"}
          </button>
          {!isNew && props.canPublish ? (
            <button type="button" className="adm-btn adm-btn-gold" disabled={pending} onClick={() => run(() => publish(null))}>
              {dirty ? "儲存並發布" : "發布"}
            </button>
          ) : null}
          {!isNew && props.previewPath ? (
            <button type="button" className="adm-btn" disabled={pending} onClick={() => run(preview)}>
              預覽
            </button>
          ) : null}
          {dirty ? <span className="adm-badge adm-badge-changed">有尚未儲存的修改</span> : null}
          {dirty && !isNew ? (
            <button
              type="button"
              className="adm-btn adm-btn-ghost adm-btn-sm"
              onClick={() => {
                setData(props.initial);
                setSlug(props.initialSlug ?? "");
              }}
            >
              復原本次修改
            </button>
          ) : null}
        </div>
      </div>

      <aside className="adm-editor-side">
        <div className="adm-card">
          <h3>發布狀態</h3>
          <p style={{ marginBottom: 8 }}>
            {stateBadge} {props.changed && !dirty ? <span className="adm-badge adm-badge-changed">草稿有未發布的變更</span> : null}
          </p>
          {props.publishedAt ? <p className="adm-muted">{props.state === "scheduled" ? "預定發布：" : "發布時間："}{fmt(props.publishedAt)}</p> : null}
          {props.updatedInfo ? <p className="adm-muted">{props.updatedInfo}</p> : null}
          {!isNew && props.canPublish ? (
            <>
              <div className="adm-field" style={{ marginTop: 12 }}>
                <label htmlFor="schedule">排程發布時間</label>
                <input id="schedule" type="datetime-local" className="adm-input" value={scheduleAt} onChange={(e) => setScheduleAt(e.target.value)} />
              </div>
              <button type="button" className="adm-btn adm-btn-sm" disabled={pending || !scheduleAt} onClick={() => run(() => publish(new Date(scheduleAt).toISOString()))}>
                排程發布
              </button>
              <div className="adm-row" style={{ marginTop: 12 }}>
                {props.changed ? (
                  <ConfirmButton
                    title="捨棄未發布的變更？"
                    message="草稿會回到目前官網上的版本。捨棄前的內容仍保存在版本紀錄中，可以再還原。"
                    onConfirm={() => run(async () => {
                      const res = props.mode === "entry" ? await discardEntryAction(props.id!) : await discardSingletonAction(props.defKey);
                      report(res);
                      router.refresh();
                    })}
                  >
                    捨棄未發布變更
                  </ConfirmButton>
                ) : null}
                {props.state !== "draft" && (props.mode === "entry" || props.defKey === "about") ? (
                  <ConfirmButton
                    title="下架這筆內容？"
                    message="官網將不再顯示這筆內容，草稿與版本紀錄都會保留，可以隨時重新發布。"
                    onConfirm={() => run(async () => {
                      const res = props.mode === "entry" ? await unpublishEntryAction(props.id!) : await unpublishSingletonAction(props.defKey);
                      report(res);
                      router.refresh();
                    })}
                  >
                    下架
                  </ConfirmButton>
                ) : null}
              </div>
            </>
          ) : null}
          {!isNew && props.mode === "entry" && props.canDelete ? (
            <div style={{ marginTop: 12 }}>
              <ConfirmButton
                danger
                title="移至回收筒？"
                message="這筆內容會從官網移除並放進回收筒，之後可以在列表頁的「回收筒」還原。"
                confirmLabel="移至回收筒"
                onConfirm={() => run(async () => {
                  const res = await trashEntryAction(props.id!);
                  if (report(res)) router.push(`/admin/content/${props.defKey}`);
                })}
              >
                移至回收筒
              </ConfirmButton>
            </div>
          ) : null}
        </div>

        {!isNew ? (
          <div className="adm-card">
            <h3>版本紀錄</h3>
            <p className="adm-help" style={{ marginBottom: 8 }}>每次儲存、發布都會保存一份完整內容。載入舊版本後需再按「發布」才會更新官網。</p>
            <ul className="adm-list" style={{ maxHeight: 360, overflowY: "auto" }}>
              {props.revisions.map((r) => (
                <li key={r.id} style={{ display: "flex", gap: 8, alignItems: "center", fontSize: "0.85rem" }}>
                  <span style={{ flex: 1 }}>
                    v{r.version}・{ACTION_TEXT[r.action] ?? r.action}
                    <br />
                    <span className="adm-muted">
                      {fmt(r.created_at)}
                      {r.created_by_name ? `・${r.created_by_name}` : ""}
                    </span>
                  </span>
                  <ConfirmButton
                    title={`載入 v${r.version} 的內容？`}
                    message="目前的草稿會被這個版本取代（目前內容也會保存在版本紀錄中）。官網不會立即改變，確認後請按「發布」。"
                    confirmLabel="載入此版本"
                    onConfirm={() => run(async () => {
                      report(await revertAction(r.id));
                      router.refresh();
                    })}
                  >
                    載入
                  </ConfirmButton>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </aside>
    </div>
  );
}

"use client";

import { fmtTaipei } from "@/lib/cms/format";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { purgeEntryAction, reorderAction, restoreEntryAction, trashEntryAction } from "@/app/admin/actions";
import { ConfirmButton } from "./Confirm";
import { SortableList } from "./Sortable";
import { useToast } from "./Toast";

export interface ListItem {
  id: string;
  title: string;
  slug: string | null;
  state: "draft" | "scheduled" | "published";
  changed: boolean;
  publishedAt: string | null;
  updatedAt: string;
  updatedBy: string | null;
  subtitle?: string;
}

const BADGE = {
  published: <span className="adm-badge adm-badge-published">已發布</span>,
  scheduled: <span className="adm-badge adm-badge-scheduled">已排程</span>,
  draft: <span className="adm-badge adm-badge-draft">草稿</span>,
};

export function EntryList({ collection, items, trash, urlPrefix, canEdit, canDelete }: { collection: string; items: ListItem[]; trash: boolean; urlPrefix?: string; canEdit: boolean; canDelete: boolean }) {
  const [list, setList] = useState(items);
  const [pending, start] = useTransition();
  const router = useRouter();
  const toast = useToast();
  const [prevItems, setPrevItems] = useState(items);
  if (items !== prevItems) {
    setPrevItems(items);
    setList(items);
  }

  const reorder = (next: ListItem[]) => {
    const before = list;
    setList(next);
    start(async () => {
      const res = await reorderAction(collection, next.map((i) => i.id));
      if (!res.ok) {
        setList(before);
        toast({ kind: "error", text: res.error });
      } else toast({ kind: "ok", text: "排序已更新，官網同步顯示新順序" });
    });
  };

  if (!list.length) return <p className="adm-card adm-muted">{trash ? "回收筒是空的。" : "目前沒有內容，按右上角「新增」開始建立。"}</p>;

  const row = (it: ListItem, i: number, handle: React.ReactNode) => (
    <div className="adm-list-item" style={{ marginBottom: 8 }}>
      {!trash && canEdit ? handle : null}
      <div className="adm-list-main">
        {trash ? (
          <span className="adm-title">{it.title}</span>
        ) : (
          <Link className="adm-title" href={`/admin/content/${collection}/${it.id}`}>
            {it.title}
          </Link>
        )}
        <p className="adm-muted">
          {it.subtitle ? `${it.subtitle}・` : ""}
          {it.slug && urlPrefix ? `${urlPrefix}${it.slug}・` : ""}
          更新：{fmtTaipei(it.updatedAt)}
          {it.updatedBy ? `（${it.updatedBy}）` : ""}
        </p>
      </div>
      <div className="adm-row">
        {BADGE[it.state]}
        {it.changed ? <span className="adm-badge adm-badge-changed">有未發布變更</span> : null}
        {!trash && canEdit ? (
          <>
            <button type="button" className="adm-btn adm-btn-sm adm-hide-sm" disabled={i === 0 || pending} aria-label="上移" onClick={() => reorder(list.map((x, j) => (j === i - 1 ? list[i] : j === i ? list[i - 1] : x)))}>
              ↑
            </button>
            <button type="button" className="adm-btn adm-btn-sm adm-hide-sm" disabled={i === list.length - 1 || pending} aria-label="下移" onClick={() => reorder(list.map((x, j) => (j === i + 1 ? list[i] : j === i ? list[i + 1] : x)))}>
              ↓
            </button>
          </>
        ) : null}
        {!trash && canDelete ? (
          <ConfirmButton
            danger
            title={`把「${it.title}」移至回收筒？`}
            message="官網會立即移除這筆內容。之後可以在回收筒還原。"
            confirmLabel="移至回收筒"
            onConfirm={async () => {
              const res = await trashEntryAction(it.id);
              if (res.ok) {
                toast({
                  kind: "ok",
                  text: "已移至回收筒",
                  action: {
                    label: "復原",
                    run: async () => {
                      const r = await restoreEntryAction(it.id);
                      toast(r.ok ? { kind: "ok", text: "已復原" } : { kind: "error", text: r.error });
                      router.refresh();
                    },
                  },
                });
              } else toast({ kind: "error", text: res.error });
              router.refresh();
            }}
          >
            刪除
          </ConfirmButton>
        ) : null}
        {trash && canDelete ? (
          <>
            <button
              type="button"
              className="adm-btn adm-btn-sm"
              onClick={async () => {
                const res = await restoreEntryAction(it.id);
                toast(res.ok ? { kind: "ok", text: "已還原（狀態維持原本的發布設定）" } : { kind: "error", text: res.error });
                router.refresh();
              }}
            >
              還原
            </button>
            <ConfirmButton
              danger
              title="永久刪除？"
              message={`「${it.title}」與它的所有版本紀錄將被永久刪除，無法復原。\n（每日自動備份與手動備份中仍保有刪除前的資料）`}
              requireText="永久刪除"
              confirmLabel="永久刪除"
              onConfirm={async () => {
                const res = await purgeEntryAction(it.id);
                toast(res.ok ? { kind: "ok", text: "已永久刪除" } : { kind: "error", text: res.error });
                router.refresh();
              }}
            >
              永久刪除
            </ConfirmButton>
          </>
        ) : null}
      </div>
    </div>
  );

  return trash || !canEdit ? <div>{list.map((it, i) => <div key={it.id}>{row(it, i, null)}</div>)}</div> : <SortableList items={list} getId={(x) => x.id} onReorder={reorder} render={row} />;
}

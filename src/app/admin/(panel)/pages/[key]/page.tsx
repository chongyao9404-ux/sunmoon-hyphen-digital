import { notFound } from "next/navigation";
import { Editor } from "@/components/admin/Editor";
import { requireAdmin } from "@/lib/cms/auth";
import { defaultSingletons } from "@/lib/cms/defaults";
import { emptyData, getSingletonDef } from "@/lib/cms/fields";
import { can } from "@/lib/cms/roles";
import { getSingleton, hasUnpublishedChanges, listRevisions, publishState } from "@/lib/cms/repo";

export default async function SingletonPage({ params }: PageProps<"/admin/pages/[key]">) {
  const { key } = await params;
  const def = getSingletonDef(key);
  if (!def) notFound();
  const editCap = def.group === "site" ? "settings.edit" : def.group === "seo" ? "seo.edit" : "content.edit";
  const admin = await requireAdmin("content.read");
  const row = await getSingleton(key);
  const initial = row?.data ?? defaultSingletons()[key]?.data ?? emptyData(def.fields);
  const revisions = row ? await listRevisions("singleton", key) : [];
  const editable = can(admin.role, editCap);
  return (
    <>
      <h1>{def.label}</h1>
      <p className="adm-muted" style={{ marginBottom: 14 }}>
        {def.description}
      </p>
      {!editable ? <p className="adm-alert adm-alert-info">您的帳號只能檢視這個項目。</p> : null}
      <Editor
        mode="singleton"
        defKey={key}
        initial={initial}
        version={row?.version ?? 0}
        state={row ? publishState(row) : "draft"}
        publishedAt={row?.published_at?.toISOString() ?? null}
        changed={row ? hasUnpublishedChanges(row) : false}
        previewPath={def.previewPath ?? (def.group === "content" ? "/" : null)}
        revisions={revisions.map((r) => ({ ...r, created_at: r.created_at.toISOString() }))}
        canPublish={editable && (editCap !== "content.edit" || can(admin.role, "content.publish"))}
        canDelete={false}
        updatedInfo={row ? `最後修改：${row.updated_at.toLocaleString("zh-TW", { timeZone: "Asia/Taipei", hour12: false })}${row.updated_by_name ? `（${row.updated_by_name}）` : ""}` : undefined}
      />
    </>
  );
}

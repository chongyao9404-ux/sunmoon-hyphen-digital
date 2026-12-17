import Link from "next/link";
import { notFound } from "next/navigation";
import { Editor } from "@/components/admin/Editor";
import { requireAdmin } from "@/lib/cms/auth";
import { getCollection } from "@/lib/cms/fields";
import { can } from "@/lib/cms/roles";
import { getEntry, hasUnpublishedChanges, listRevisions, NotFoundError, publishState } from "@/lib/cms/repo";

function previewPath(collection: string, slug: string | null): string | null {
  if (collection === "service" && slug) return `/${slug}`;
  if (collection === "post" && slug) return `/news/${slug}`;
  if (collection === "case" && slug) return `/cases/${slug}`;
  if (collection === "faq") return "/faq";
  if (collection === "banner" || collection === "announcement") return "/";
  return null;
}

export default async function EditEntryPage({ params }: PageProps<"/admin/content/[collection]/[id]">) {
  const { collection, id } = await params;
  const def = getCollection(collection);
  if (!def) notFound();
  const admin = await requireAdmin("content.read");
  let entry;
  try {
    entry = await getEntry(id);
  } catch (e) {
    if (e instanceof NotFoundError) notFound();
    throw e;
  }
  if (entry.collection !== collection) notFound();
  const revisions = await listRevisions("entry", id);
  return (
    <>
      <p className="adm-muted">
        <Link href={`/admin/content/${collection}`}>← {def.label}</Link>
      </p>
      <h1 style={{ marginBottom: 14 }}>{entry.title}</h1>
      {entry.deleted_at ? <p className="adm-alert adm-alert-info">這筆內容在回收筒中，請先到列表頁的「回收筒」還原。</p> : null}
      <Editor
        mode="entry"
        defKey={collection}
        id={id}
        initial={entry.data}
        initialSlug={entry.slug}
        version={entry.version}
        state={publishState(entry)}
        publishedAt={entry.published_at?.toISOString() ?? null}
        changed={hasUnpublishedChanges(entry)}
        previewPath={previewPath(collection, entry.slug)}
        revisions={revisions.map((r) => ({ ...r, created_at: r.created_at.toISOString() }))}
        canPublish={can(admin.role, "content.publish") && !entry.deleted_at}
        canDelete={can(admin.role, "content.delete")}
        updatedInfo={`最後修改：${entry.updated_at.toLocaleString("zh-TW", { timeZone: "Asia/Taipei", hour12: false })}${entry.updated_by_name ? `（${entry.updated_by_name}）` : ""}`}
      />
    </>
  );
}

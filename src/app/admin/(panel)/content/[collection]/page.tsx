import Link from "next/link";
import { notFound } from "next/navigation";
import { EntryList, type ListItem } from "@/components/admin/EntryList";
import { requireAdmin } from "@/lib/cms/auth";
import { getCollection } from "@/lib/cms/fields";
import { can } from "@/lib/cms/roles";
import { hasUnpublishedChanges, listEntries, publishState } from "@/lib/cms/repo";

export default async function CollectionPage({ params, searchParams }: PageProps<"/admin/content/[collection]">) {
  const { collection } = await params;
  const def = getCollection(collection);
  if (!def) notFound();
  const admin = await requireAdmin("content.read");
  const trash = (await searchParams).trash === "1";
  const rows = await listEntries(collection, { trash });
  const items: ListItem[] = rows.map((r) => ({
    id: r.id,
    title: r.title,
    slug: r.slug,
    state: publishState(r),
    changed: hasUnpublishedChanges(r),
    publishedAt: r.published_at?.toISOString() ?? null,
    updatedAt: r.updated_at.toISOString(),
    updatedBy: r.updated_by_name,
    subtitle:
      collection === "faq" && r.data.showOnHome
        ? "顯示在首頁"
        : collection === "case"
          ? String(r.data.industry ?? "")
          : collection === "service" && r.data.featured
            ? "首頁主打"
            : undefined,
  }));
  return (
    <>
      <div className="adm-row" style={{ marginBottom: 6 }}>
        <h1>{def.label}</h1>
        <div className="adm-spacer" />
        {can(admin.role, "content.edit") && !trash ? (
          <Link href={`/admin/content/${collection}/new`} className="adm-btn adm-btn-gold">
            ＋ 新增{def.singular}
          </Link>
        ) : null}
      </div>
      <p className="adm-muted" style={{ marginBottom: 14 }}>
        {def.description}
        {!trash ? "　拖曳「⋮⋮」或使用 ↑↓ 調整顯示順序。" : ""}
      </p>
      <nav className="adm-tabs" aria-label="檢視">
        <Link href={`/admin/content/${collection}`} aria-current={!trash ? "page" : undefined}>
          全部
        </Link>
        <Link href={`/admin/content/${collection}?trash=1`} aria-current={trash ? "page" : undefined}>
          回收筒
        </Link>
      </nav>
      <EntryList collection={collection} items={items} trash={trash} urlPrefix={def.urlPrefix} canEdit={can(admin.role, "content.edit")} canDelete={can(admin.role, "content.delete")} />
    </>
  );
}

import Link from "next/link";
import { notFound } from "next/navigation";
import { Editor } from "@/components/admin/Editor";
import { requireAdmin } from "@/lib/cms/auth";
import { emptyData, getCollection } from "@/lib/cms/fields";
import { can } from "@/lib/cms/roles";

export default async function NewEntryPage({ params }: PageProps<"/admin/content/[collection]/new">) {
  const { collection } = await params;
  const def = getCollection(collection);
  if (!def) notFound();
  const admin = await requireAdmin("content.edit");
  const initial = emptyData(def.fields);
  if (collection === "service") {
    initial.cta = { primary: { label: "申請免費品牌健檢", href: "/brand-check" }, secondary: { label: "立即諮詢", href: "/contact" } };
    initial.icon = "ai";
  }
  if (collection === "banner") initial.primary = { label: "立即諮詢・立即聯繫我們", href: "/contact" };
  const stamp = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  return (
    <>
      <p className="adm-muted">
        <Link href={`/admin/content/${collection}`}>← {def.label}</Link>
      </p>
      <h1 style={{ marginBottom: 14 }}>新增{def.singular}</h1>
      <Editor
        mode="entry"
        defKey={collection}
        initial={initial}
        initialSlug={def.hasSlug ? (collection === "post" ? `post-${stamp}` : "") : null}
        version={0}
        state="draft"
        publishedAt={null}
        changed={false}
        revisions={[]}
        canPublish={can(admin.role, "content.publish")}
        canDelete={false}
      />
    </>
  );
}

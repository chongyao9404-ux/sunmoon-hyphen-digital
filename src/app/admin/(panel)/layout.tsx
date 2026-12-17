import { Shell, type NavSection } from "@/components/admin/Shell";
import { ToastProvider } from "@/components/admin/Toast";
import { requireAdmin } from "@/lib/cms/auth";
import { COLLECTIONS, SINGLETONS } from "@/lib/cms/fields";
import { can, ROLE_LABEL } from "@/lib/cms/roles";
import { getSingleton } from "@/lib/cms/repo";
import { logoutAction } from "../actions";

export default async function PanelLayout({ children }: LayoutProps<"/admin">) {
  const admin = await requireAdmin("content.read");
  const formsOn = ((await getSingleton("operations"))?.data?.forms as { adminEnabled?: boolean } | undefined)?.adminEnabled === true;
  const col = (k: string) => {
    const c = COLLECTIONS.find((x) => x.key === k)!;
    return { href: `/admin/content/${c.key}`, label: c.label };
  };
  const single = (k: string) => ({ href: `/admin/pages/${k}`, label: SINGLETONS.find((s) => s.key === k)!.label });
  const nav: NavSection[] = [
    { title: "總覽", items: [{ href: "/admin", label: "儀表板" }] },
    {
      title: "網站內容",
      items: [single("home"), col("banner"), single("about"), col("service"), col("post"), col("case"), col("faq"), col("announcement"), single("pages")],
    },
    { title: "媒體", items: [{ href: "/admin/media", label: "圖片與影片媒體庫" }] },
    ...(can(admin.role, "settings.edit") || can(admin.role, "seo.edit")
      ? [
          {
            title: "網站設定",
            items: [single("contact"), single("social"), single("navigation"), single("site"), single("operations"), single("seo"), single("geo")],
          },
        ]
      : []),
    {
      title: "系統",
      items: [
        { href: "/admin/analytics", label: "流量分析" },
        ...(can(admin.role, "forms.read") ? [{ href: "/admin/forms", label: formsOn ? "客戶諮詢" : "客戶諮詢（停用中）" }] : []),
        ...(can(admin.role, "admins.manage") ? [{ href: "/admin/admins", label: "管理員帳號" }] : []),
        ...(can(admin.role, "audit.read") ? [{ href: "/admin/audit", label: "操作紀錄" }] : []),
        ...(can(admin.role, "backup.manage") ? [{ href: "/admin/backups", label: "備份與還原" }] : []),
        { href: "/admin/account", label: "我的帳號" },
      ],
    },
  ];
  return (
    <ToastProvider>
      <Shell
        nav={nav}
        user={
          <span>
            {admin.name}・{ROLE_LABEL[admin.role]}
          </span>
        }
        logout={
          <form action={logoutAction}>
            <button type="submit" className="adm-btn adm-btn-sm">
              登出
            </button>
          </form>
        }
      >
        {children}
      </Shell>
    </ToastProvider>
  );
}

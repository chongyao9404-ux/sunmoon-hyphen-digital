import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/admin/AuthShell";
import { LoginForm } from "@/components/admin/AuthForms";
import { currentAdmin } from "@/lib/cms/auth";
import { isCmsConfigured } from "@/lib/cms/db";
import { adminCount } from "@/lib/cms/setup";
import { loginAction } from "../actions";

export const metadata: Metadata = { title: "登入" };

export default async function LoginPage({ searchParams }: PageProps<"/admin/login">) {
  if (!isCmsConfigured()) {
    return (
      <AuthShell title="CMS 尚未啟用">
        <p className="adm-alert adm-alert-info">尚未設定 CMS 資料庫（DATABASE_URL）。請依操作手冊完成 Supabase 設定。</p>
      </AuthShell>
    );
  }
  if ((await adminCount()) === 0) redirect("/admin/setup");
  if (await currentAdmin()) redirect("/admin");
  const next = (await searchParams).next;
  return (
    <AuthShell title="管理員登入">
      <LoginForm action={loginAction} next={typeof next === "string" ? next : undefined} />
    </AuthShell>
  );
}

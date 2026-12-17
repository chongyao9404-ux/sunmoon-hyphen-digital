import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/admin/AuthShell";
import { SetupForm } from "@/components/admin/AuthForms";
import { isCmsConfigured } from "@/lib/cms/db";
import { adminCount, setupTokenConfigured } from "@/lib/cms/setup";
import { setupAction } from "../actions";

export const metadata: Metadata = { title: "首次設定" };

export default async function SetupPage() {
  if (!isCmsConfigured()) redirect("/admin/login");
  if ((await adminCount()) > 0) redirect("/admin/login");
  return (
    <AuthShell title="首次設定">
      {setupTokenConfigured() ? (
        <>
          <p className="adm-muted" style={{ marginBottom: 16 }}>
            建立第一位最高管理員。完成後，系統會自動把目前官網的所有內容匯入 CMS。
          </p>
          <SetupForm action={setupAction} />
        </>
      ) : (
        <p className="adm-alert adm-alert-info">請先在 Vercel 設定環境變數 CMS_SETUP_TOKEN（至少 16 個字元），重新部署後再開啟此頁。</p>
      )}
    </AuthShell>
  );
}

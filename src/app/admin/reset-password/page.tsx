import type { Metadata } from "next";
import { AuthShell } from "@/components/admin/AuthShell";
import { ResetForm } from "@/components/admin/AuthForms";
import { resetPasswordAction } from "../actions";

export const metadata: Metadata = { title: "重設密碼", referrer: "no-referrer" };

export default async function ResetPage({ searchParams }: PageProps<"/admin/reset-password">) {
  const token = (await searchParams).token;
  return (
    <AuthShell title="設定新密碼">
      <ResetForm action={resetPasswordAction} token={typeof token === "string" ? token : ""} />
    </AuthShell>
  );
}

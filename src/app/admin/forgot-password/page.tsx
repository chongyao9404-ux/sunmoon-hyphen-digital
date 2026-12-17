import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell } from "@/components/admin/AuthShell";
import { ForgotForm } from "@/components/admin/AuthForms";
import { isEmailConfigured } from "@/lib/cms/email";
import { forgotPasswordAction } from "../actions";

export const metadata: Metadata = { title: "忘記密碼" };

export default function ForgotPage() {
  return (
    <AuthShell title="忘記密碼">
      <ForgotForm action={forgotPasswordAction} emailReady={isEmailConfigured()} />
      <p className="adm-muted" style={{ marginTop: 14, textAlign: "center" }}>
        <Link href="/admin/login">回到登入</Link>
      </p>
    </AuthShell>
  );
}

import { draftMode } from "next/headers";
import { NextResponse } from "next/server";
import { audit } from "@/lib/cms/audit";
import { currentAdmin } from "@/lib/cms/auth";

/** 開啟預覽模式：必須是已登入的管理員；只允許導向站內路徑（避免開放重新導向） */
export async function GET(req: Request) {
  const admin = await currentAdmin();
  if (!admin) return NextResponse.redirect(new URL("/admin/login", req.url), 303);
  const raw = new URL(req.url).searchParams.get("path") ?? "/";
  const path = raw.startsWith("/") && !raw.startsWith("//") && !raw.includes("\\") ? raw : "/";
  (await draftMode()).enable();
  await audit(admin, "preview.enable", { summary: path });
  return NextResponse.redirect(new URL(path, req.url), 303);
}

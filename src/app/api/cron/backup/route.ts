import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { createBackup } from "@/lib/cms/backup";
import { isCmsConfigured } from "@/lib/cms/db";

export const dynamic = "force-dynamic";

function authorized(req: Request): boolean {
  const secret = process.env.CRON_SECRET?.trim();
  if (!secret || secret.length < 16) return false;
  const got = Buffer.from(req.headers.get("authorization") ?? "");
  const want = Buffer.from(`Bearer ${secret}`);
  return got.length === want.length && timingSafeEqual(got, want);
}

/** 每日自動備份（Vercel Cron 呼叫，需 CRON_SECRET）；保留最近 30 份 */
export async function GET(req: Request) {
  if (!authorized(req)) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  if (!isCmsConfigured()) return NextResponse.json({ skipped: "CMS 資料庫未設定" });
  const id = await createBackup("auto", null);
  return NextResponse.json({ ok: true, id });
}

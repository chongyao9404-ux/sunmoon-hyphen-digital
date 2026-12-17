import { NextResponse } from "next/server";
import { currentAdmin } from "@/lib/cms/auth";
import { listMedia, uploadMedia } from "@/lib/cms/media";
import { sameOrigin } from "@/lib/cms/request";
import { can } from "@/lib/cms/roles";

const noStore = { "Cache-Control": "no-store" };

/** 媒體庫清單（後台媒體選擇器使用） */
export async function GET(req: Request) {
  const admin = await currentAdmin();
  if (!admin) return NextResponse.json({ error: "請先登入" }, { status: 401, headers: noStore });
  const u = new URL(req.url);
  const { rows, total } = await listMedia({
    kind: u.searchParams.get("kind") ?? undefined,
    q: u.searchParams.get("q") ?? undefined,
    limit: Math.min(Number(u.searchParams.get("limit") ?? 60) || 60, 200),
    offset: Math.max(Number(u.searchParams.get("offset") ?? 0) || 0, 0),
  });
  return NextResponse.json({ rows, total }, { headers: noStore });
}

/** 上傳（multipart/form-data，欄位 file 與 alt） */
export async function POST(req: Request) {
  if (!sameOrigin(req)) return NextResponse.json({ error: "來源不正確" }, { status: 403, headers: noStore });
  const admin = await currentAdmin();
  if (!admin) return NextResponse.json({ error: "請先登入" }, { status: 401, headers: noStore });
  if (!can(admin.role, "media.upload")) return NextResponse.json({ error: "您沒有上傳權限" }, { status: 403, headers: noStore });
  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return NextResponse.json({ error: "上傳資料格式不正確或檔案過大" }, { status: 400, headers: noStore });
  }
  const file = form.get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: "沒有收到檔案" }, { status: 400, headers: noStore });
  try {
    const row = await uploadMedia(file, admin, String(form.get("alt") ?? ""));
    return NextResponse.json({ row }, { headers: noStore });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "上傳失敗" }, { status: 400, headers: noStore });
  }
}

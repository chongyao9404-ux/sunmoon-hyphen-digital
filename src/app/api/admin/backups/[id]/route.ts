import { NextResponse } from "next/server";
import { audit } from "@/lib/cms/audit";
import { currentAdmin } from "@/lib/cms/auth";
import { readBackup } from "@/lib/cms/backup";
import { can } from "@/lib/cms/roles";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** 下載備份檔（JSON） */
export async function GET(_req: Request, ctx: RouteContext<"/api/admin/backups/[id]">) {
  const admin = await currentAdmin();
  if (!admin) return NextResponse.json({ error: "請先登入" }, { status: 401 });
  if (!can(admin.role, "backup.manage")) return NextResponse.json({ error: "沒有權限" }, { status: 403 });
  const { id } = await ctx.params;
  if (!UUID.test(id)) return NextResponse.json({ error: "找不到備份" }, { status: 404 });
  try {
    const file = await readBackup(id);
    await audit(admin, "backup.download", { type: "backup", id });
    const name = `sunmoon-cms-backup-${file.createdAt.slice(0, 10)}.json`;
    return new NextResponse(JSON.stringify(file, null, 1), {
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Content-Disposition": `attachment; filename="${name}"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "讀取失敗" }, { status: 404 });
  }
}

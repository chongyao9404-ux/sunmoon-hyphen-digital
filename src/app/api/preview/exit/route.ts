import { draftMode } from "next/headers";
import { NextResponse } from "next/server";

/** 結束預覽模式（POST，避免被連結觸發） */
export async function POST(req: Request) {
  (await draftMode()).disable();
  return NextResponse.redirect(new URL("/", req.url), 303);
}

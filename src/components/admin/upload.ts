"use client";

export interface MediaItem {
  id: string;
  url: string;
  kind: "image" | "video" | "file";
  mime: string;
  size_bytes: number;
  width: number | null;
  height: number | null;
  original_name: string | null;
  alt: string;
  title: string;
  created_at: string;
}

const LIMIT = 4 * 1024 * 1024;

/** 大於 3.5MB 的照片先在瀏覽器縮小（最長邊 2400px），伺服器再壓縮為 WebP */
async function shrink(file: File): Promise<File> {
  if (!file.type.startsWith("image/") || file.type === "image/gif" || file.size <= 3.5 * 1024 * 1024) return file;
  try {
    const bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
    const scale = Math.min(1, 2400 / Math.max(bmp.width, bmp.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bmp.width * scale);
    canvas.height = Math.round(bmp.height * scale);
    canvas.getContext("2d")!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", 0.9));
    if (!blob) return file;
    return new File([blob], file.name.replace(/\.\w+$/, "") + ".jpg", { type: "image/jpeg" });
  } catch {
    return file;
  }
}

export async function uploadFile(file: File, alt = ""): Promise<MediaItem> {
  const f = await shrink(file);
  if (f.size > LIMIT) throw new Error(`「${file.name}」超過 4MB。影片建議上傳到 YouTube 後貼上網址。`);
  const fd = new FormData();
  fd.append("file", f);
  fd.append("alt", alt);
  const res = await fetch("/api/admin/media", { method: "POST", body: fd });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.error ?? `上傳失敗（${res.status}）`);
  return json.row as MediaItem;
}

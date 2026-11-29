// 匯出「免費品牌健檢」表單資料為 CSV（在自己的電腦執行，需要加密金鑰）。
// 用法：
//   BRAND_CHECK_ENCRYPTION_KEY=... UPSTASH_REDIS_REST_URL=... UPSTASH_REDIS_REST_TOKEN=... \
//     npm run submissions:export > 品牌健檢.csv
// 未設定 Upstash 時改讀本機開發資料 .data/brand-check.jsonl
import { createDecipheriv } from "node:crypto";
import { readFile } from "node:fs/promises";

const LIST_KEY = "sunmoon:brand-check:submissions";
const env = process.env;
const DEV_KEY = Buffer.alloc(32, 7);

const rawKey = env.BRAND_CHECK_ENCRYPTION_KEY?.trim();
const key = rawKey ? Buffer.from(rawKey, "base64") : null;
const url = (env.UPSTASH_REDIS_REST_URL || env.KV_REST_API_URL)?.trim()?.replace(/\/+$/, "");
const token = (env.UPSTASH_REDIS_REST_TOKEN || env.KV_REST_API_TOKEN)?.trim();

if (key && key.length !== 32) {
  console.error("BRAND_CHECK_ENCRYPTION_KEY 格式錯誤（需為 32 bytes 的 base64）");
  process.exit(1);
}
if (!key && url) {
  console.error("請設定 BRAND_CHECK_ENCRYPTION_KEY");
  process.exit(1);
}

function decrypt(payload, k) {
  const [version, iv, tag, body] = payload.split(".");
  if (version !== "v1") throw new Error("不支援的密文格式");
  const d = createDecipheriv("aes-256-gcm", k, Buffer.from(iv, "base64"));
  d.setAuthTag(Buffer.from(tag, "base64"));
  return JSON.parse(Buffer.concat([d.update(Buffer.from(body, "base64")), d.final()]).toString("utf8"));
}

let lines;
if (url && token) {
  const res = await fetch(`${url}/lrange/${encodeURIComponent(LIST_KEY)}/0/-1`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) {
    console.error(`讀取 Upstash 失敗：HTTP ${res.status}`);
    process.exit(1);
  }
  lines = (await res.json()).result ?? [];
} else {
  lines = (await readFile(".data/brand-check.jsonl", "utf8").catch(() => "")).split("\n").filter(Boolean).reverse();
}

const cols = ["id", "createdAt", "name", "storeName", "contact", "links", "interests", "needs"];
const header = ["資料編號", "送出時間", "姓名", "店家／品牌名稱", "聯絡方式", "網址或社群連結", "想了解的服務", "需求說明"];
const esc = (v) => {
  let s = String(v ?? "");
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`; // 防止試算表公式注入
  return `"${s.replace(/"/g, '""')}"`;
};
const out = [String.fromCharCode(0xfeff) + header.map(esc).join(",")];
let failed = 0;
for (const line of lines) {
  try {
    const rec = JSON.parse(line);
    const data = { id: rec.id, ...decrypt(rec.enc, key ?? DEV_KEY) };
    out.push(cols.map((c) => esc(Array.isArray(data[c]) ? data[c].join("、") : data[c])).join(","));
  } catch {
    failed += 1;
  }
}
process.stdout.write(out.join("\r\n") + "\r\n");
console.error(`共匯出 ${out.length - 1} 筆${failed ? `，${failed} 筆無法解密` : ""}`);

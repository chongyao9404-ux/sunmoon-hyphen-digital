// 依個資法當事人請求，刪除指定的「免費品牌健檢」表單資料。
// 先用 `npm run submissions:export` 找到要刪除的資料（CSV 第一欄為資料編號），再執行：
//   UPSTASH_REDIS_REST_URL=... UPSTASH_REDIS_REST_TOKEN=... npm run submissions:delete -- <資料編號>
// 注意：刪除需要「可寫入」的 Upstash Token；匯出可使用唯讀 Token。
const LIST_KEY = "sunmoon:brand-check:submissions";
const id = process.argv[2]?.trim();
const env = process.env;
const url = (env.UPSTASH_REDIS_REST_URL || env.KV_REST_API_URL)?.trim()?.replace(/\/+$/, "");
const token = (env.UPSTASH_REDIS_REST_TOKEN || env.KV_REST_API_TOKEN)?.trim();

if (!id || !/^[0-9a-f-]{36}$/i.test(id)) {
  console.error("請提供要刪除的資料編號（UUID 格式）");
  process.exit(1);
}
if (!url || !token) {
  console.error("請設定 UPSTASH_REDIS_REST_URL 與 UPSTASH_REDIS_REST_TOKEN");
  process.exit(1);
}

async function pipeline(commands) {
  const res = await fetch(`${url}/pipeline`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify(commands),
  });
  if (!res.ok) throw new Error(`Upstash HTTP ${res.status}`);
  const out = await res.json();
  const failed = out.find((r) => r.error);
  if (failed) throw new Error(failed.error);
  return out;
}

const [{ result: rows }] = await pipeline([["LRANGE", LIST_KEY, 0, -1]]);
const match = (rows ?? []).find((line) => {
  try {
    return JSON.parse(line).id === id;
  } catch {
    return false;
  }
});
if (!match) {
  console.error("找不到這筆資料，可能已被刪除");
  process.exit(1);
}
const [{ result: removed }] = await pipeline([["LREM", LIST_KEY, 0, match]]);
console.error(removed > 0 ? `已刪除資料 ${id}` : "刪除失敗，請稍後再試");
process.exit(removed > 0 ? 0 : 1);

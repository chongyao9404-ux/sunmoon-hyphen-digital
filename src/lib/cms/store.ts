import "server-only";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import path from "node:path";
import { initialSnapshot, snapshotSchema, type Snapshot } from "./model";

type Store = { read(): Promise<{ raw: string | null; data: Snapshot }>; write(raw: string | null, data: Snapshot): Promise<boolean> };
function decode(raw: string | null) { return { raw, data: raw === null ? initialSnapshot : snapshotSchema.parse(JSON.parse(raw)) }; }
let pending: Promise<unknown> = Promise.resolve();

export function getCmsStore(): Store | null {
  if (process.env.CMS_ENABLED !== "on") return null;
  const url = (process.env.CMS_REDIS_REST_URL || process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL || "").replace(/\/+$/, "");
  const token = process.env.CMS_REDIS_REST_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
  const branch = (process.env.VERCEL_GIT_COMMIT_REF || "default").replace(/[^a-zA-Z0-9/_-]/g, "_").slice(0, 120);
  const workspace = process.env.VERCEL_ENV === "production" ? "production" : process.env.VERCEL ? "preview:" + branch : "development";
  const key = "sunmoon:cms:v1:" + workspace;
  if (url.startsWith("https://") && token) {
    async function command(args: (string | number)[]) {
      const r = await fetch(url, { method:"POST", headers:{ Authorization:"Bearer " + token, "Content-Type":"application/json" }, body:JSON.stringify(args), cache:"no-store", signal:AbortSignal.timeout(2200) });
      const response = await r.json() as { result?: unknown; error?: string };
      if (!r.ok || response.error) throw new Error("CMS storage unavailable");
      return response.result;
    }
    return {
      async read() { const val = await command(["GET", key]); return decode(typeof val === "string" ? val : null); },
      async write(raw, data) {
        const script = "local old=redis.call('GET', KEYS[1]); if (ARGV[1]=='0' and not old) or (ARGV[1]=='1' and old==ARGV[2]) then redis.call('SET',KEYS[1],ARGV[3]); return 1 else return 0 end";
        return (await command(["EVAL", script, 1, key, raw === null ? "0" : "1", raw ?? "", JSON.stringify(data)])) === 1;
      },
    };
  }
  if (process.env.VERCEL || process.env.NODE_ENV !== "development" || process.env.CMS_DEV_FILE !== "on") return null;
  const dir = path.join(process.cwd(), ".data"); const file = path.join(dir, "cms-local.json");
  async function get() {
    try { return await readFile(file, "utf-8"); }
    catch (error) { if ((error as NodeJS.ErrnoException).code === "ENOENT") return null; throw error; }
  }
  return {
    async read() { return decode(await get()); },
    write(raw, data) {
      const result = pending.then(async () => {
        if (await get() !== raw) return false;
        await mkdir(dir, { recursive: true });
        const temp = path.join(dir, randomUUID());
        await writeFile(temp, JSON.stringify(data), { mode: 0o600 });
        await rename(temp, file);
        return true;
      });
      pending = result.catch(() => {});
      return result;
    },
  };
}

export async function getPublished() {
  try { return (await getCmsStore()?.read())?.data.published ?? initialSnapshot.published; }
  catch { return initialSnapshot.published; }
}

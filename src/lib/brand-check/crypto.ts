import { createCipheriv, createDecipheriv, createHmac, randomBytes } from "node:crypto";

/**
 * 表單資料加密：AES-256-GCM。
 * 金鑰來自環境變數 BRAND_CHECK_ENCRYPTION_KEY（32 bytes，base64 編碼；可用 `npm run keygen` 產生）。
 * 儲存服務只會看到密文；即使資料庫外洩，沒有金鑰也無法讀取個人資料。
 */
const VERSION = "v1";

export function loadKey(raw: string | undefined): Buffer | null {
  if (!raw) return null;
  try {
    const key = Buffer.from(raw.trim(), "base64");
    return key.length === 32 ? key : null;
  } catch {
    return null;
  }
}

export function encryptJson(value: unknown, key: Buffer): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  const body = Buffer.concat([cipher.update(JSON.stringify(value), "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return [VERSION, iv.toString("base64"), tag.toString("base64"), body.toString("base64")].join(".");
}

export function decryptJson<T = unknown>(payload: string, key: Buffer): T {
  const [version, iv, tag, body] = payload.split(".");
  if (version !== VERSION || !iv || !tag || !body) throw new Error("不支援的密文格式");
  const decipher = createDecipheriv("aes-256-gcm", key, Buffer.from(iv, "base64"));
  decipher.setAuthTag(Buffer.from(tag, "base64"));
  const out = Buffer.concat([decipher.update(Buffer.from(body, "base64")), decipher.final()]);
  return JSON.parse(out.toString("utf8")) as T;
}

/** 限流用：以金鑰對 IP 做 HMAC，不儲存原始 IP */
export function hashIdentifier(value: string, key: Buffer): string {
  return createHmac("sha256", key).update(value).digest("base64url").slice(0, 32);
}

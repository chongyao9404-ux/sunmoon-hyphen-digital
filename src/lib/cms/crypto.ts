import "server-only";
import { createHash, randomBytes, scrypt as scryptCb, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const scrypt = promisify(scryptCb) as (pw: string, salt: Buffer, keylen: number, opts: object) => Promise<Buffer>;

/** scrypt 參數（N=2^16, r=8, p=1，約 64MB 記憶體）；格式：scrypt$N$r$p$salt$hash */
const N = 65536;
const R = 8;
const P = 1;
const KEYLEN = 64;
const MAXMEM = 256 * 1024 * 1024;

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const hash = await scrypt(password.normalize("NFKC"), salt, KEYLEN, { N, r: R, p: P, maxmem: MAXMEM });
  return `scrypt$${N}$${R}$${P}$${salt.toString("base64")}$${hash.toString("base64")}`;
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const parts = stored.split("$");
  if (parts.length !== 6 || parts[0] !== "scrypt") return false;
  const [, n, r, p, saltB64, hashB64] = parts;
  const expected = Buffer.from(hashB64, "base64");
  const actual = await scrypt(password.normalize("NFKC"), Buffer.from(saltB64, "base64"), expected.length, {
    N: Number(n),
    r: Number(r),
    p: Number(p),
    maxmem: MAXMEM,
  });
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

/** 用於比對時間一致：帳號不存在時也執行一次雜湊，避免以回應時間猜測帳號 */
let dummyHash: Promise<string> | null = null;
export function getDummyHash(): Promise<string> {
  dummyHash ??= hashPassword(randomBytes(12).toString("hex"));
  return dummyHash;
}

export function randomToken(bytes = 32): string {
  return randomBytes(bytes).toString("base64url");
}

export function sha256(s: string): string {
  return createHash("sha256").update(s).digest("hex");
}

/** IP 只保存雜湊（加上伺服器端 pepper），不保存原始 IP */
export function hashIp(ip: string | null | undefined): string | null {
  if (!ip) return null;
  const pepper = process.env.CMS_IP_PEPPER ?? process.env.DATABASE_URL ?? "";
  return sha256(`${pepper}|${ip}`).slice(0, 32);
}

/** 密碼強度：至少 10 字元，且包含英文字母與數字 */
export function passwordProblem(pw: string): string | null {
  if (pw.length < 10) return "密碼至少需要 10 個字元";
  if (pw.length > 200) return "密碼過長";
  if (!/[A-Za-z]/.test(pw) || !/[0-9]/.test(pw)) return "密碼需同時包含英文字母與數字";
  return null;
}

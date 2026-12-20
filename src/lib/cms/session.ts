import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";

export const SESSION = "sunmoon_cms";
export const MAX_AGE = 60 * 60 * 4;
export function secureEqual(a: string, b: string) {
  const left = Buffer.from(a); const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}
function sign(payload: string, secret: string) { return createHmac("sha256", secret).update("sunmoon-cms-v1:" + payload).digest("base64url"); }
export function newSession(secret: string, now = Date.now()) {
  const payload = `${now + MAX_AGE * 1000}.${randomBytes(18).toString("base64url")}`;
  return payload + "." + sign(payload, secret);
}
export function validSession(value: string, secret: string, now = Date.now()) {
  const match = /^(\d{13})\.([\w-]{24})\.([\w-]{43})$/.exec(value);
  if (!match || Number(match[1]) <= now) return false;
  return secureEqual(match[3], sign(match[1] + "." + match[2], secret));
}

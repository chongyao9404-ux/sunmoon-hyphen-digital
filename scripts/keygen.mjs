// 產生 BRAND_CHECK_ENCRYPTION_KEY（32 bytes，base64）。請妥善保存：遺失後已收到的表單將無法解密。
import { randomBytes } from "node:crypto";
console.log(randomBytes(32).toString("base64"));

import sanitizeHtml from "sanitize-html";
import type { Field } from "./fields";

/**
 * 伺服器端內容驗證與清理：依欄位定義檢查型別、長度與網址安全性，
 * 並以白名單清理富文本（防止 XSS）。任何未定義的欄位都會被丟棄。
 */

export class ValidationError extends Error {
  constructor(public issues: string[]) {
    super(issues.join("\n"));
  }
}

const RICH_TEXT_OPTIONS: sanitizeHtml.IOptions = {
  allowedTags: [
    "p", "br", "strong", "b", "em", "i", "u", "s", "a", "ul", "ol", "li", "h2", "h3", "h4", "blockquote", "hr", "img", "figure", "figcaption", "code", "pre",
  ],
  allowedAttributes: {
    a: ["href", "target", "rel"],
    img: ["src", "alt", "width", "height", "loading"],
  },
  allowedSchemes: ["http", "https", "mailto", "tel"],
  allowedSchemesByTag: { img: ["https"] },
  allowProtocolRelative: false,
  transformTags: {
    a: (tagName, attribs) => {
      const href = attribs.href ?? "#";
      const external = /^https?:\/\//i.test(href);
      const out: sanitizeHtml.Attributes = external ? { href, target: "_blank", rel: "noopener noreferrer" } : { href };
      return { tagName, attribs: out };
    },
    img: (tagName, attribs) => ({ tagName, attribs: { ...attribs, loading: "lazy" } }),
  },
};

export function sanitizeRichText(html: string): string {
  return sanitizeHtml(html, RICH_TEXT_OPTIONS).trim();
}

/** 清除控制字元（保留換行與 tab） */
function cleanText(s: string): string {
  return s.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim();
}

/** 允許的連結：站內路徑（/、#）、https、http、mailto、tel；禁止 javascript: 等 */
export function isSafeLink(href: string): boolean {
  if (!href) return true;
  if (href.startsWith("/") && !href.startsWith("//")) return true;
  if (href.startsWith("#")) return true;
  try {
    const u = new URL(href);
    return ["https:", "http:", "mailto:", "tel:"].includes(u.protocol);
  } catch {
    return false;
  }
}

/** 圖片／媒體網址：站內路徑或 https */
export function isSafeMediaUrl(url: string): boolean {
  if (url.startsWith("/") && !url.startsWith("//")) return true;
  try {
    return new URL(url).protocol === "https:";
  } catch {
    return false;
  }
}

const VIDEO_HOSTS = ["youtube.com", "www.youtube.com", "youtu.be", "m.youtube.com", "vimeo.com", "player.vimeo.com"];

export function isSafeVideoUrl(url: string): boolean {
  // 直接播放的影片檔只允許本站或本站的 Supabase Storage（與 CSP media-src 一致）
  if (/\.(mp4|webm)(\?|$)/i.test(url)) {
    if (url.startsWith("/") && !url.startsWith("//")) return true;
    try {
      const origin = process.env.SUPABASE_URL ? new URL(process.env.SUPABASE_URL).origin : null;
      return Boolean(origin) && new URL(url).origin === origin;
    } catch {
      return false;
    }
  }
  try {
    const u = new URL(url);
    return u.protocol === "https:" && VIDEO_HOSTS.includes(u.hostname);
  } catch {
    return false;
  }
}

function cleanField(field: Field, value: unknown, path: string, issues: string[]): unknown {
  const label = path ? `${path}「${field.label}」` : `「${field.label}」`;
  switch (field.type) {
    case "text":
    case "textarea":
    case "url": {
      const s = typeof value === "string" ? cleanText(value) : "";
      if (field.required && !s) issues.push(`${label}為必填`);
      const max = "max" in field && field.max ? field.max : field.type === "url" ? 500 : 5000;
      if (s.length > max) issues.push(`${label}超過 ${max} 字`);
      if ((field.type === "url" || /href$/i.test(field.name)) && s && !isSafeLink(s)) issues.push(`${label}的連結格式不正確`);
      return s;
    }
    case "richtext": {
      const raw = typeof value === "string" ? value : "";
      if (raw.length > 200_000) issues.push(`${label}內容過長`);
      const html = sanitizeRichText(raw);
      if (field.required && !html.replace(/<[^>]+>/g, "").trim()) issues.push(`${label}為必填`);
      return html;
    }
    case "number": {
      if (value === null || value === "" || value === undefined) return null;
      const n = Number(value);
      if (!Number.isFinite(n)) {
        issues.push(`${label}必須是數字`);
        return null;
      }
      return n;
    }
    case "boolean":
      return value === true;
    case "select": {
      const s = typeof value === "string" ? value : "";
      return field.options.some((o) => o.value === s) ? s : (field.options[0]?.value ?? "");
    }
    case "datetime": {
      if (!value) return "";
      const d = new Date(String(value));
      if (Number.isNaN(d.getTime())) {
        issues.push(`${label}時間格式不正確`);
        return "";
      }
      return d.toISOString();
    }
    case "image": {
      if (!value || typeof value !== "object") return null;
      const v = value as Record<string, unknown>;
      const url = typeof v.url === "string" ? v.url.trim() : "";
      if (!url) return null;
      if (!isSafeMediaUrl(url)) {
        issues.push(`${label}的圖片網址不正確`);
        return null;
      }
      return {
        url,
        alt: typeof v.alt === "string" ? cleanText(v.alt).slice(0, 200) : "",
        ...(typeof v.mediaId === "string" ? { mediaId: v.mediaId } : {}),
        ...(Number.isFinite(v.width) ? { width: Number(v.width) } : {}),
        ...(Number.isFinite(v.height) ? { height: Number(v.height) } : {}),
      };
    }
    case "video": {
      if (!value || typeof value !== "object") return null;
      const v = value as Record<string, unknown>;
      const url = typeof v.url === "string" ? v.url.trim() : "";
      if (!url) return null;
      if (!isSafeVideoUrl(url)) {
        issues.push(`${label}只接受 YouTube、Vimeo 或 mp4／webm 影片網址`);
        return null;
      }
      return { url, title: typeof v.title === "string" ? cleanText(v.title).slice(0, 120) : "" };
    }
    case "list": {
      const arr = Array.isArray(value) ? value : [];
      const out = arr.map((x) => (typeof x === "string" ? cleanText(x) : "")).filter(Boolean);
      if (out.some((s) => s.length > 1000)) issues.push(`${label}的項目過長`);
      if (field.max && out.length > field.max) issues.push(`${label}最多 ${field.max} 項`);
      return out;
    }
    case "group": {
      const obj = value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : {};
      return cleanFields(field.fields, obj, `${label}`, issues);
    }
    case "array": {
      const arr = Array.isArray(value) ? value : [];
      if (field.max && arr.length > field.max) issues.push(`${label}最多 ${field.max} 項`);
      return arr.slice(0, field.max ?? 100).map((item, i) => {
        const obj = item && typeof item === "object" ? (item as Record<string, unknown>) : {};
        return cleanFields(field.fields, obj, `${label}第 ${i + 1} 項`, issues);
      });
    }
  }
}

export function cleanFields(fields: Field[], data: Record<string, unknown>, path: string, issues: string[]): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const f of fields) out[f.name] = cleanField(f, data[f.name], path, issues);
  return out;
}

/** 驗證並清理整份內容；有錯誤時拋出 ValidationError */
export function validateContent(fields: Field[], data: unknown): Record<string, unknown> {
  const issues: string[] = [];
  const obj = data && typeof data === "object" && !Array.isArray(data) ? (data as Record<string, unknown>) : {};
  const out = cleanFields(fields, obj, "", issues);
  if (issues.length) throw new ValidationError(issues);
  return out;
}

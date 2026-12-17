import "server-only";
import { unstable_cache } from "next/cache";
import { draftMode } from "next/headers";
import { cache } from "react";
import { isCmsConfigured, sql } from "./db";
import { defaultEntries, defaultSingletons } from "./defaults";
import type { ImageValue, VideoValue } from "./fields";

/**
 * 官網讀取內容的唯一入口。
 * - 一般訪客：讀取「已發布」且發布時間已到的內容（排程發布自動生效），結果快取 60 秒，發布時立即更新。
 * - 預覽模式（管理員按「預覽」）：讀取最新草稿，不使用快取。
 * - 未設定資料庫：使用原網站的內建內容，外觀與內容不變。
 */

export type Json = Record<string, unknown>;

export interface Cta { label: string; href: string }
export interface Seo { title: string; description: string; ogImage: ImageValue | null; ogTitle: string; canonical: string; noindex: boolean }
export interface QA { q: string; a: string }

export interface ServiceView {
  id: string;
  slug: string;
  path: string;
  title: string;
  short: string;
  kicker: string;
  heroHighlight: string;
  icon: string;
  featured: boolean;
  lead: string;
  image: ImageValue | null;
  video: VideoValue | null;
  body: string;
  pains: string[];
  approach: { title: string; text: string }[];
  deliverables: string[];
  showPlans: boolean;
  plans: { name: string; price: string; unit: string; description: string; features: string[]; highlighted: boolean; ctaLabel: string; ctaHref: string }[];
  faqs: QA[];
  cta: { primary: Cta; secondary: Cta };
  specialSection: string;
  ownerQuestions: string[];
  seo: Seo;
  updatedAt: string;
}

export interface CaseView {
  id: string; slug: string; title: string; industry: string; summary: string; cover: ImageValue | null;
  gallery: { image: ImageValue | null; caption: string }[]; video: VideoValue | null; body: string; results: string[];
  placeholder: boolean; seo: Seo; updatedAt: string;
}

export interface PostView {
  id: string; slug: string; title: string; category: string; excerpt: string; cover: ImageValue | null;
  body: string; author: string; seo: Seo; publishedAt: string; updatedAt: string;
}

export interface BannerView {
  id: string; eyebrow: string; title: string; titleHighlight: string; lead: string; image: ImageValue | null;
  primary: Cta; showLine: boolean; showTrustPoints: boolean;
}

export interface AnnouncementView { id: string; text: string; linkLabel: string; href: string; tone: string }

export interface SiteData {
  preview: boolean;
  fromDatabase: boolean;
  site: { name: string; nameEn: string; slogan: string; positioning: string; description: string; lastUpdated: string };
  contact: { phones: { display: string; tel: string }[]; lineUrl: string; lineOfficial: boolean; email: string; address: string; hours: string; areaServed: string };
  social: { links: { platform: string; label: string; url: string; sameAs: boolean }[] };
  navigation: { showServicesMenu: boolean; main: Cta[]; cta: Cta; footerDesc: string; footerLinks: Cta[] };
  operations: { maintenance: { enabled: boolean; title: string; message: string }; analytics: { vercel: boolean; ga4: string }; forms: { adminEnabled: boolean }; localSearch: boolean };
  seo: { titleDefault: string; titleTemplate: string; description: string; ogImage: ImageValue | null; indexingRequested: boolean; includeSitemap: boolean };
  geo: { knowsAbout: string[]; alternateNames: string[]; llmsIntro: string; principles: string[]; aiTrainingRequested: boolean; extraSchema: { name: string; json: string }[] };
  home: Json;
  pages: Json;
  about: Json | null;
  services: ServiceView[];
  faqs: (QA & { showOnHome: boolean })[];
  cases: CaseView[];
  banners: BannerView[];
  announcements: AnnouncementView[];
}

interface RawEntry { id: string; collection: string; slug: string | null; data: Json; published_at: string | null; updated_at: string }
interface RawSingleton { key: string; data: Json; published_at: string | null }
interface RawContent { singletons: RawSingleton[]; entries: RawEntry[] }

const DEFAULT_SINGLETONS = defaultSingletons();

/** 以預設值補齊缺少的欄位（新版本新增欄位時，舊資料也能正常顯示） */
function withDefaults<T>(base: unknown, value: unknown): T {
  if (value === undefined || value === null) return base as T;
  if (Array.isArray(base) || Array.isArray(value)) return (Array.isArray(value) ? value : base) as T;
  if (base && typeof base === "object" && typeof value === "object") {
    const out: Json = { ...(base as Json) };
    for (const [k, v] of Object.entries(value as Json)) out[k] = withDefaults((base as Json)[k], v);
    return out as T;
  }
  return value as T;
}

async function loadFromDb(preview: boolean): Promise<RawContent> {
  const db = sql();
  if (preview) {
    const singletons = await db<RawSingleton[]>`select key, data, published_at::text from cms.singletons`;
    const entries = await db<RawEntry[]>`
      select id, collection, slug, data, coalesce(published_at, updated_at)::text as published_at, updated_at::text
      from cms.entries where deleted_at is null order by sort_order, created_at`;
    return { singletons, entries };
  }
  const singletons = await db<RawSingleton[]>`
    select key, published_data as data, published_at::text from cms.singletons
    where published_data is not null and published_at <= now()`;
  const entries = await db<RawEntry[]>`
    select id, collection, slug, published_data as data, published_at::text, updated_at::text
    from cms.entries
    where deleted_at is null and published_data is not null and published_at <= now()
      and collection in ('service', 'faq', 'case', 'banner', 'announcement')
    order by sort_order, created_at`;
  return { singletons, entries };
}

function defaultsRaw(): RawContent {
  const now = new Date().toISOString();
  return {
    singletons: Object.entries(DEFAULT_SINGLETONS)
      .filter(([, v]) => v.published)
      .map(([key, v]) => ({ key, data: v.data, published_at: now })),
    entries: defaultEntries()
      .filter((e) => e.published)
      .map((e, i) => ({ id: `default-${e.collection}-${i}`, collection: e.collection, slug: e.slug, data: e.data, published_at: now, updated_at: now })),
  };
}

const loadPublished = unstable_cache(async () => loadFromDb(false), ["cms-published-v1"], { tags: ["cms"], revalidate: 60 });

function inWindow(d: Json, now: number): boolean {
  const start = d.startAt ? Date.parse(String(d.startAt)) : NaN;
  const end = d.endAt ? Date.parse(String(d.endAt)) : NaN;
  if (!Number.isNaN(start) && start > now) return false;
  if (!Number.isNaN(end) && end <= now) return false;
  return true;
}

function toService(e: RawEntry): ServiceView {
  const d = e.data as Json;
  const slug = e.slug ?? "";
  const seo = withDefaults<Seo>({ title: "", description: "", ogImage: null, ogTitle: "", canonical: "", noindex: false }, d.seo);
  return {
    id: e.id,
    slug,
    path: `/${slug}`,
    title: String(d.title ?? ""),
    short: String(d.short ?? ""),
    kicker: String(d.kicker ?? ""),
    heroHighlight: String(d.heroHighlight ?? ""),
    icon: String(d.icon ?? "ai"),
    featured: d.featured === true,
    lead: String(d.lead ?? ""),
    image: (d.image as ImageValue) ?? null,
    video: (d.video as VideoValue) ?? null,
    body: String(d.body ?? ""),
    pains: (d.pains as string[]) ?? [],
    approach: (d.approach as ServiceView["approach"]) ?? [],
    deliverables: (d.deliverables as string[]) ?? [],
    showPlans: d.showPlans === true,
    plans: (d.plans as ServiceView["plans"]) ?? [],
    faqs: (d.faqs as QA[]) ?? [],
    cta: withDefaults({ primary: { label: "申請免費品牌健檢", href: "/brand-check" }, secondary: { label: "立即諮詢", href: "/contact" } }, d.cta),
    specialSection: String(d.specialSection ?? ""),
    ownerQuestions: (d.ownerQuestions as string[]) ?? [],
    seo,
    updatedAt: e.updated_at,
  };
}

const EMPTY_SEO: Seo = { title: "", description: "", ogImage: null, ogTitle: "", canonical: "", noindex: false };

function build(raw: RawContent, preview: boolean, fromDatabase: boolean): SiteData {
  const now = Date.now();
  const s = (key: string) => {
    const row = raw.singletons.find((x) => x.key === key);
    return withDefaults<Json>(DEFAULT_SINGLETONS[key]?.data ?? {}, row?.data);
  };
  const entries = (c: string) => raw.entries.filter((e) => e.collection === c);
  const aboutRow = raw.singletons.find((x) => x.key === "about");
  const lastPublished = [...raw.entries, ...raw.singletons]
    .map((x) => (x.published_at ? Date.parse(x.published_at) : 0))
    .filter((t) => t && t <= now)
    .sort((a, b) => b - a)[0];
  const site = s("site") as SiteData["site"];
  return {
    preview,
    fromDatabase,
    site: {
      ...site,
      lastUpdated: site.lastUpdated || (lastPublished ? new Date(lastPublished).toISOString().slice(0, 10) : "2026-11-29"),
    },
    contact: s("contact") as SiteData["contact"],
    social: s("social") as SiteData["social"],
    navigation: s("navigation") as SiteData["navigation"],
    operations: s("operations") as SiteData["operations"],
    seo: s("seo") as SiteData["seo"],
    geo: s("geo") as SiteData["geo"],
    home: s("home"),
    pages: s("pages"),
    about: aboutRow ? withDefaults<Json>(DEFAULT_SINGLETONS.about.data, aboutRow.data) : null,
    services: entries("service").filter((e) => e.slug).map(toService),
    faqs: entries("faq").map((e) => ({ q: String(e.data.q ?? ""), a: String(e.data.a ?? ""), showOnHome: e.data.showOnHome === true })),
    cases: entries("case").map((e) => ({
      id: e.id,
      slug: e.slug ?? "",
      title: String(e.data.title ?? ""),
      industry: String(e.data.industry ?? ""),
      summary: String(e.data.summary ?? ""),
      cover: (e.data.cover as ImageValue) ?? null,
      gallery: (e.data.gallery as CaseView["gallery"]) ?? [],
      video: (e.data.video as VideoValue) ?? null,
      body: String(e.data.body ?? ""),
      results: (e.data.results as string[]) ?? [],
      placeholder: e.data.placeholder === true,
      seo: withDefaults<Seo>(EMPTY_SEO, e.data.seo),
      updatedAt: e.updated_at,
    })),
    banners: entries("banner")
      .filter((e) => preview || inWindow(e.data, now))
      .map((e) => ({
        id: e.id,
        eyebrow: String(e.data.eyebrow ?? ""),
        title: String(e.data.title ?? ""),
        titleHighlight: String(e.data.titleHighlight ?? ""),
        lead: String(e.data.lead ?? ""),
        image: (e.data.image as ImageValue) ?? null,
        primary: withDefaults<Cta>({ label: "", href: "" }, e.data.primary),
        showLine: e.data.showLine === true,
        showTrustPoints: e.data.showTrustPoints === true,
      })),
    announcements: entries("announcement")
      .filter((e) => inWindow(e.data, now))
      .map((e) => ({
        id: e.id,
        text: String(e.data.text ?? ""),
        linkLabel: String(e.data.linkLabel ?? ""),
        href: String(e.data.href ?? ""),
        tone: String(e.data.tone ?? "gold"),
      })),
  };
}

async function isPreview(): Promise<boolean> {
  try {
    return (await draftMode()).isEnabled;
  } catch {
    return false;
  }
}

/** 取得整站內容（同一次請求內只查詢一次） */
export const getSiteData = cache(async (): Promise<SiteData> => {
  if (!isCmsConfigured()) return build(defaultsRaw(), false, false);
  const preview = await isPreview();
  try {
    const raw = preview ? await loadFromDb(true) : await loadPublished();
    // 資料庫已設定但尚未初始化時，暫時使用內建內容
    if (!raw.singletons.length && !raw.entries.length) return build(defaultsRaw(), preview, false);
    return build(raw, preview, true);
  } catch (err) {
    // 建置階段無法連線資料庫時使用內建內容；執行階段拋出錯誤，讓 Next.js 繼續提供上一份快取頁面
    if (process.env.NEXT_PHASE === "phase-production-build") {
      console.error("[cms] 建置時無法讀取資料庫，使用內建內容", err);
      return build(defaultsRaw(), false, false);
    }
    throw err;
  }
});

export async function getService(slug: string): Promise<ServiceView | null> {
  const data = await getSiteData();
  return data.services.find((s) => s.slug === slug) ?? null;
}

// ── 文章 ───────────────────────────────────────────────────

function toPost(e: RawEntry): PostView {
  const d = e.data;
  return {
    id: e.id,
    slug: e.slug ?? "",
    title: String(d.title ?? ""),
    category: String(d.category ?? "news"),
    excerpt: String(d.excerpt ?? ""),
    cover: (d.cover as ImageValue) ?? null,
    body: String(d.body ?? ""),
    author: String(d.author ?? ""),
    seo: withDefaults<Seo>(EMPTY_SEO, d.seo),
    publishedAt: e.published_at ?? e.updated_at,
    updatedAt: e.updated_at,
  };
}

const loadPublishedPosts = unstable_cache(
  async () =>
    sql()<RawEntry[]>`
      select id, collection, slug, published_data as data, published_at::text, updated_at::text
      from cms.entries
      where collection = 'post' and deleted_at is null and published_data is not null and published_at <= now()
      order by published_at desc limit 500`,
  ["cms-posts-v1"],
  { tags: ["cms"], revalidate: 60 },
);

export const getPosts = cache(async (): Promise<PostView[]> => {
  if (!isCmsConfigured()) return [];
  if (await isPreview()) {
    const rows = await sql()<RawEntry[]>`
      select id, collection, slug, data, coalesce(published_at, updated_at)::text as published_at, updated_at::text
      from cms.entries where collection = 'post' and deleted_at is null order by coalesce(published_at, updated_at) desc limit 500`;
    return rows.map(toPost);
  }
  try {
    return (await loadPublishedPosts()).map(toPost);
  } catch (err) {
    if (process.env.NEXT_PHASE === "phase-production-build") return [];
    throw err;
  }
});

export async function getPost(slug: string): Promise<PostView | null> {
  return (await getPosts()).find((p) => p.slug === slug) ?? null;
}

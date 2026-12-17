/**
 * CMS 欄位定義系統：同一份定義同時產生「後台表單」與「伺服器端驗證」。
 * 此檔案不含任何伺服器專用程式，可同時給瀏覽器端（表單）與伺服器端（驗證）使用。
 */

export type Field =
  | { type: "text"; name: string; label: string; help?: string; required?: boolean; max?: number; placeholder?: string }
  | { type: "textarea"; name: string; label: string; help?: string; required?: boolean; max?: number; rows?: number }
  | { type: "richtext"; name: string; label: string; help?: string; required?: boolean }
  | { type: "url"; name: string; label: string; help?: string; required?: boolean; placeholder?: string }
  | { type: "number"; name: string; label: string; help?: string; min?: number; max?: number }
  | { type: "boolean"; name: string; label: string; help?: string }
  | { type: "select"; name: string; label: string; help?: string; options: { value: string; label: string }[] }
  | { type: "datetime"; name: string; label: string; help?: string }
  | { type: "image"; name: string; label: string; help?: string }
  | { type: "video"; name: string; label: string; help?: string }
  | { type: "list"; name: string; label: string; help?: string; max?: number; itemLabel?: string }
  | { type: "group"; name: string; label: string; help?: string; fields: Field[] }
  | { type: "array"; name: string; label: string; help?: string; fields: Field[]; itemLabel?: string; titleField?: string; max?: number };

export interface ImageValue {
  url: string;
  alt: string;
  mediaId?: string;
  width?: number;
  height?: number;
}

export interface VideoValue {
  /** YouTube / Vimeo 網址，或媒體庫影片網址 */
  url: string;
  title: string;
}

export const ICON_OPTIONS = [
  { value: "ai", label: "AI 星芒" },
  { value: "consulting", label: "顧問" },
  { value: "research", label: "放大鏡" },
  { value: "brand", label: "星星" },
  { value: "design", label: "設計" },
  { value: "video", label: "影片" },
  { value: "social", label: "社群" },
  { value: "performance", label: "圖表" },
  { value: "store", label: "店家" },
  { value: "temple", label: "宮廟" },
  { value: "wellness", label: "養生" },
  { value: "studio", label: "工作室" },
  { value: "company", label: "企業" },
  { value: "shield", label: "盾牌" },
  { value: "chat", label: "對話" },
  { value: "phone", label: "電話" },
  { value: "pin", label: "地標" },
];

/** 每個頁面共用的 SEO 欄位 */
export const SEO_FIELD: Field = {
  type: "group",
  name: "seo",
  label: "SEO 與社群分享",
  help: "留空時會自動使用標題與摘要。",
  fields: [
    { type: "text", name: "title", label: "SEO Title（搜尋結果標題）", max: 70, help: "建議 30 字以內" },
    { type: "textarea", name: "description", label: "Meta Description（搜尋結果摘要）", max: 200, rows: 3, help: "建議 80–120 字" },
    { type: "image", name: "ogImage", label: "社群分享圖片（Open Graph）", help: "建議 1200×630" },
    { type: "text", name: "ogTitle", label: "社群分享標題（選填）", max: 90 },
    { type: "url", name: "canonical", label: "Canonical URL（選填）", help: "通常留空，系統會自動使用本頁網址" },
    { type: "boolean", name: "noindex", label: "這一頁不要被搜尋引擎收錄" },
  ],
};

const CTA_FIELDS: Field[] = [
  { type: "text", name: "label", label: "按鈕文字", max: 40 },
  { type: "text", name: "href", label: "連結（例如 /contact 或 https://…）", max: 300 },
];

/** 依欄位定義建立空白值 */
export function emptyValue(field: Field): unknown {
  switch (field.type) {
    case "boolean":
      return false;
    case "number":
      return null;
    case "list":
    case "array":
      return [];
    case "group":
      return Object.fromEntries(field.fields.map((f) => [f.name, emptyValue(f)]));
    case "image":
    case "video":
      return null;
    default:
      return "";
  }
}

export function emptyData(fields: Field[]): Record<string, unknown> {
  return Object.fromEntries(fields.map((f) => [f.name, emptyValue(f)]));
}

// ════════════════════════════════════════════════════════════
// 列表型內容（collections）
// ════════════════════════════════════════════════════════════

export interface CollectionDef {
  key: string;
  label: string;
  singular: string;
  description: string;
  /** 使用網址代稱（slug） */
  hasSlug: boolean;
  /** slug 對應的公開網址前綴，例如 "/news/"；服務頁為 "/" */
  urlPrefix?: string;
  /** 第一個欄位即標題（存入 entries.title） */
  titleField: string;
  fields: Field[];
  /** 發布前的額外檢查（回傳錯誤訊息） */
  publishCheck?: (data: Record<string, unknown>) => string | null;
}

export const COLLECTIONS: CollectionDef[] = [
  {
    key: "service",
    label: "服務項目",
    singular: "服務",
    description: "官網的服務頁。可新增、修改、排序與上下架；每項服務可管理價格方案、常見問題與行動按鈕。",
    hasSlug: true,
    urlPrefix: "/",
    titleField: "title",
    fields: [
      { type: "text", name: "title", label: "服務名稱", required: true, max: 40 },
      { type: "text", name: "short", label: "一句話簡介（選單與卡片使用）", required: true, max: 80 },
      { type: "text", name: "kicker", label: "頁首英文小標", max: 60, placeholder: "例如 AD DESIGN" },
      { type: "text", name: "heroHighlight", label: "標題金色強調文字（選填）", max: 40, help: "標題中要以金色漸層顯示的部分，例如「AI 搜尋曝光」" },
      { type: "select", name: "icon", label: "圖示", options: ICON_OPTIONS },
      { type: "boolean", name: "featured", label: "首頁主打服務（大卡片）" },
      { type: "textarea", name: "lead", label: "服務介紹", required: true, max: 600, rows: 4 },
      { type: "image", name: "image", label: "服務圖片（選填）" },
      { type: "video", name: "video", label: "介紹影片（選填）", help: "貼上 YouTube 或 Vimeo 網址，或從媒體庫選擇影片" },
      { type: "richtext", name: "body", label: "補充說明（選填，會顯示在介紹下方）" },
      { type: "list", name: "pains", label: "您是否也遇到這些狀況？", itemLabel: "狀況", max: 12 },
      {
        type: "array",
        name: "approach",
        label: "我們的做法",
        itemLabel: "做法",
        titleField: "title",
        max: 12,
        fields: [
          { type: "text", name: "title", label: "標題", required: true, max: 40 },
          { type: "textarea", name: "text", label: "說明", max: 300, rows: 3 },
        ],
      },
      { type: "list", name: "deliverables", label: "您會得到", itemLabel: "交付內容", max: 12 },
      { type: "boolean", name: "showPlans", label: "在服務頁顯示價格方案", help: "目前官網採「需求確認後報價」，預設不顯示" },
      {
        type: "array",
        name: "plans",
        label: "價格與方案",
        itemLabel: "方案",
        titleField: "name",
        max: 6,
        fields: [
          { type: "text", name: "name", label: "方案名稱", required: true, max: 40 },
          { type: "text", name: "price", label: "價格（例如 NT$ 12,000 起、依需求報價）", max: 40 },
          { type: "text", name: "unit", label: "計價單位（例如 / 月、/ 次）", max: 20 },
          { type: "textarea", name: "description", label: "方案說明", max: 300, rows: 2 },
          { type: "list", name: "features", label: "方案內容", itemLabel: "項目", max: 15 },
          { type: "boolean", name: "highlighted", label: "推薦方案（醒目顯示）" },
          { type: "text", name: "ctaLabel", label: "按鈕文字", max: 30 },
          { type: "text", name: "ctaHref", label: "按鈕連結", max: 300 },
        ],
      },
      {
        type: "array",
        name: "faqs",
        label: "服務常見問題",
        itemLabel: "問答",
        titleField: "q",
        max: 20,
        fields: [
          { type: "text", name: "q", label: "問題", required: true, max: 120 },
          { type: "textarea", name: "a", label: "回答", required: true, max: 1500, rows: 4 },
        ],
      },
      {
        type: "group",
        name: "cta",
        label: "頁首行動按鈕",
        fields: [
          { type: "group", name: "primary", label: "主要按鈕", fields: CTA_FIELDS },
          { type: "group", name: "secondary", label: "次要按鈕", fields: CTA_FIELDS },
        ],
      },
      {
        type: "select",
        name: "specialSection",
        label: "專屬內容區塊",
        help: "保留原網站為特定服務設計的版面",
        options: [
          { value: "", label: "無" },
          { value: "geo-intro", label: "GEO 說明與 SEO 比較表" },
          { value: "owner-questions", label: "經營者視角問題清單" },
        ],
      },
      { type: "list", name: "ownerQuestions", label: "經營者視角問題（選擇「經營者視角問題清單」時顯示）", itemLabel: "問題", max: 12 },
      SEO_FIELD,
    ],
  },
  {
    key: "post",
    label: "最新消息與文章",
    singular: "文章",
    description: "最新消息、專欄文章與活動公告。發布後出現在 /news。",
    hasSlug: true,
    urlPrefix: "/news/",
    titleField: "title",
    fields: [
      { type: "text", name: "title", label: "標題", required: true, max: 100 },
      {
        type: "select",
        name: "category",
        label: "分類",
        options: [
          { value: "news", label: "最新消息" },
          { value: "article", label: "專欄文章" },
          { value: "event", label: "活動" },
        ],
      },
      { type: "textarea", name: "excerpt", label: "摘要", max: 300, rows: 3 },
      { type: "image", name: "cover", label: "封面圖片" },
      { type: "richtext", name: "body", label: "內文", required: true },
      { type: "text", name: "author", label: "作者（選填）", max: 40 },
      SEO_FIELD,
    ],
  },
  {
    key: "case",
    label: "成功案例與作品集",
    singular: "案例",
    description: "必須勾選「已取得客戶同意」才能發布。成果請據實呈現。",
    hasSlug: true,
    urlPrefix: "/cases/",
    titleField: "title",
    fields: [
      { type: "text", name: "title", label: "案例標題", required: true, max: 100 },
      { type: "text", name: "industry", label: "產業標籤（例如 餐飲店家）", max: 30 },
      { type: "textarea", name: "summary", label: "摘要", max: 300, rows: 3 },
      { type: "image", name: "cover", label: "封面圖片" },
      {
        type: "array",
        name: "gallery",
        label: "作品圖片",
        itemLabel: "圖片",
        max: 20,
        fields: [
          { type: "image", name: "image", label: "圖片" },
          { type: "text", name: "caption", label: "說明", max: 120 },
        ],
      },
      { type: "video", name: "video", label: "案例影片（選填）" },
      { type: "richtext", name: "body", label: "案例內容（挑戰、做法、成果）" },
      { type: "list", name: "results", label: "可公開的成果重點", itemLabel: "成果", max: 10 },
      { type: "boolean", name: "consent", label: "已取得客戶書面同意公開", help: "未勾選無法發布" },
      { type: "boolean", name: "placeholder", label: "整理中（顯示為 COMING SOON 卡片，不開放內頁）" },
      SEO_FIELD,
    ],
    publishCheck: (d) => (d.consent === true || d.placeholder === true ? null : "案例必須勾選「已取得客戶書面同意公開」才能發布。"),
  },
  {
    key: "faq",
    label: "常見問題 FAQ",
    singular: "問答",
    description: "常見問題頁的問答。勾選「顯示在首頁」會出現在首頁 FAQ 區塊，並自動產生 FAQ 結構化資料。",
    hasSlug: false,
    titleField: "q",
    fields: [
      { type: "text", name: "q", label: "問題", required: true, max: 120 },
      { type: "textarea", name: "a", label: "回答", required: true, max: 2000, rows: 5 },
      { type: "boolean", name: "showOnHome", label: "顯示在首頁" },
    ],
  },
  {
    key: "banner",
    label: "首頁 Banner 輪播",
    singular: "Banner",
    description: "首頁最上方的主視覺。只有一則時為固定主視覺；兩則以上會自動輪播。",
    hasSlug: false,
    titleField: "title",
    fields: [
      { type: "text", name: "eyebrow", label: "小標", max: 40 },
      { type: "text", name: "title", label: "標題第一行", required: true, max: 40 },
      { type: "text", name: "titleHighlight", label: "標題第二行（金色）", max: 40 },
      { type: "textarea", name: "lead", label: "說明文字", max: 300, rows: 3 },
      { type: "image", name: "image", label: "右側圖片（留空時顯示品牌 Logo）" },
      { type: "group", name: "primary", label: "主要按鈕", fields: CTA_FIELDS },
      { type: "boolean", name: "showLine", label: "顯示 LINE 諮詢按鈕" },
      { type: "boolean", name: "showTrustPoints", label: "顯示服務承諾清單" },
      { type: "datetime", name: "startAt", label: "開始顯示時間（選填）" },
      { type: "datetime", name: "endAt", label: "結束顯示時間（選填）" },
    ],
  },
  {
    key: "announcement",
    label: "網站公告",
    singular: "公告",
    description: "顯示在網站最上方的公告列，例如假期營業時間、活動消息。",
    hasSlug: false,
    titleField: "text",
    fields: [
      { type: "text", name: "text", label: "公告內容", required: true, max: 120 },
      { type: "text", name: "linkLabel", label: "連結文字（選填）", max: 20 },
      { type: "text", name: "href", label: "連結（選填）", max: 300 },
      {
        type: "select",
        name: "tone",
        label: "樣式",
        options: [
          { value: "gold", label: "金色（一般）" },
          { value: "info", label: "藍色（資訊）" },
          { value: "alert", label: "紅色（重要）" },
        ],
      },
      { type: "datetime", name: "startAt", label: "開始顯示時間（選填）" },
      { type: "datetime", name: "endAt", label: "結束顯示時間（選填）" },
    ],
  },
];

// ════════════════════════════════════════════════════════════
// 單一頁面型內容（singletons）
// ════════════════════════════════════════════════════════════

export interface SingletonDef {
  key: string;
  label: string;
  description: string;
  group: "content" | "site" | "seo";
  /** 預覽時開啟的頁面 */
  previewPath?: string;
  fields: Field[];
}

const SECTION_HEAD: Field[] = [
  { type: "text", name: "kicker", label: "英文小標", max: 40 },
  { type: "text", name: "title", label: "標題", max: 60 },
  { type: "textarea", name: "lead", label: "說明", max: 300, rows: 2 },
];

export const SINGLETONS: SingletonDef[] = [
  {
    key: "home",
    label: "首頁內容",
    description: "首頁各區塊的標題與內容。主視覺請到「首頁 Banner 輪播」，服務卡片來自「服務項目」，FAQ 來自「常見問題」。",
    group: "content",
    previewPath: "/",
    fields: [
      { type: "list", name: "trustPoints", label: "服務承諾（主視覺下方）", itemLabel: "承諾", max: 6 },
      {
        type: "group",
        name: "about",
        label: "「日月數位行銷是誰？」區塊",
        fields: [
          { type: "text", name: "title", label: "標題", max: 40 },
          { type: "textarea", name: "text", label: "核心定位", max: 400, rows: 3 },
          {
            type: "array",
            name: "pillars",
            label: "三大核心",
            titleField: "title",
            max: 6,
            fields: [
              { type: "select", name: "icon", label: "圖示", options: ICON_OPTIONS },
              { type: "text", name: "title", label: "標題", max: 20 },
              { type: "textarea", name: "text", label: "說明", max: 200, rows: 2 },
            ],
          },
        ],
      },
      {
        type: "group",
        name: "journey",
        label: "顧客旅程區塊",
        fields: [
          ...SECTION_HEAD,
          {
            type: "array",
            name: "items",
            label: "步驟",
            titleField: "step",
            max: 6,
            fields: [
              { type: "text", name: "step", label: "步驟名稱", max: 10 },
              { type: "textarea", name: "text", label: "說明", max: 200, rows: 2 },
            ],
          },
        ],
      },
      {
        type: "group",
        name: "geo",
        label: "GEO 主打區塊",
        fields: [
          { type: "text", name: "kicker", label: "英文小標", max: 40 },
          { type: "text", name: "titleLine1", label: "標題第一行", max: 40 },
          { type: "text", name: "titleLine2", label: "標題第二行", max: 40 },
          { type: "textarea", name: "lead", label: "說明", max: 500, rows: 3 },
          { type: "list", name: "checklist", label: "重點清單", max: 8 },
          { type: "group", name: "cta", label: "按鈕", fields: CTA_FIELDS },
        ],
      },
      { type: "group", name: "services", label: "服務項目區塊", fields: SECTION_HEAD },
      {
        type: "group",
        name: "why",
        label: "為什麼選擇我們",
        fields: [
          ...SECTION_HEAD,
          {
            type: "array",
            name: "items",
            label: "理由",
            titleField: "title",
            max: 8,
            fields: [
              { type: "select", name: "icon", label: "圖示", options: ICON_OPTIONS },
              { type: "text", name: "title", label: "標題", max: 30 },
              { type: "textarea", name: "text", label: "說明", max: 200, rows: 2 },
            ],
          },
        ],
      },
      {
        type: "group",
        name: "process",
        label: "合作流程",
        fields: [
          ...SECTION_HEAD,
          {
            type: "array",
            name: "items",
            label: "流程步驟",
            titleField: "title",
            max: 8,
            fields: [
              { type: "text", name: "title", label: "標題", max: 30 },
              { type: "textarea", name: "text", label: "說明", max: 200, rows: 2 },
            ],
          },
        ],
      },
      {
        type: "group",
        name: "audiences",
        label: "適合的合作對象",
        fields: [
          ...SECTION_HEAD,
          {
            type: "array",
            name: "items",
            label: "對象",
            titleField: "title",
            max: 10,
            fields: [
              { type: "select", name: "icon", label: "圖示", options: ICON_OPTIONS },
              { type: "text", name: "title", label: "標題", max: 20 },
              { type: "text", name: "text", label: "說明", max: 60 },
            ],
          },
        ],
      },
      { type: "group", name: "start", label: "「開始與我們聊聊」區塊", fields: SECTION_HEAD },
      {
        type: "group",
        name: "brandCheck",
        label: "免費品牌健檢區塊",
        fields: [...SECTION_HEAD, { type: "list", name: "checklist", label: "健檢內容", max: 8 }],
      },
      { type: "group", name: "faq", label: "常見問題區塊", fields: [{ type: "text", name: "title", label: "標題", max: 40 }] },
      SEO_FIELD,
    ],
  },
  {
    key: "about",
    label: "關於我們",
    description: "「關於我們」頁面（/about）。發布後才會出現在網站與選單中。",
    group: "content",
    previewPath: "/about",
    fields: [
      { type: "text", name: "kicker", label: "英文小標", max: 40 },
      { type: "text", name: "title", label: "頁面標題", max: 40 },
      { type: "textarea", name: "lead", label: "引言", max: 400, rows: 3 },
      { type: "image", name: "image", label: "主圖（選填）" },
      { type: "richtext", name: "body", label: "內文" },
      {
        type: "array",
        name: "values",
        label: "理念／特色",
        titleField: "title",
        max: 8,
        fields: [
          { type: "select", name: "icon", label: "圖示", options: ICON_OPTIONS },
          { type: "text", name: "title", label: "標題", max: 30 },
          { type: "textarea", name: "text", label: "說明", max: 300, rows: 2 },
        ],
      },
      { type: "video", name: "video", label: "介紹影片（選填）" },
      SEO_FIELD,
    ],
  },
  {
    key: "pages",
    label: "其他頁面文字",
    description: "常見問題、客戶案例、最新消息、聯絡我們等頁面的頁首文字。",
    group: "content",
    fields: [
      { type: "group", name: "faq", label: "常見問題頁", fields: [...SECTION_HEAD, SEO_FIELD] },
      { type: "group", name: "cases", label: "客戶案例頁", fields: [...SECTION_HEAD, { type: "textarea", name: "notice", label: "提醒文字", max: 300, rows: 2 }, SEO_FIELD] },
      { type: "group", name: "news", label: "最新消息頁", fields: [...SECTION_HEAD, SEO_FIELD] },
      { type: "group", name: "contact", label: "聯絡我們頁", fields: [...SECTION_HEAD, SEO_FIELD] },
      { type: "group", name: "brandCheck", label: "免費品牌健檢頁", fields: [...SECTION_HEAD, SEO_FIELD] },
      {
        type: "group",
        name: "cta",
        label: "頁尾行動區塊（每頁下方）",
        fields: [
          { type: "text", name: "title", label: "標題", max: 40 },
          { type: "textarea", name: "text", label: "說明", max: 300, rows: 3 },
        ],
      },
      { type: "textarea", name: "dataBasisNote", label: "服務說明（資料依據與不保證聲明）", max: 600, rows: 4 },
    ],
  },
  {
    key: "contact",
    label: "聯絡資訊",
    description: "電話、LINE、Email 與地址。會同步更新到頁首、頁尾、聯絡頁與結構化資料。",
    group: "site",
    previewPath: "/contact",
    fields: [
      {
        type: "array",
        name: "phones",
        label: "電話",
        titleField: "display",
        max: 5,
        fields: [
          { type: "text", name: "display", label: "顯示文字（例如 0909-589-030）", required: true, max: 20 },
          { type: "text", name: "tel", label: "撥號格式（例如 +886909589030）", required: true, max: 20 },
        ],
      },
      { type: "url", name: "lineUrl", label: "LINE 連結", help: "只接受 line.me 或 lin.ee 的 https 連結" },
      { type: "boolean", name: "lineOfficial", label: "這是已確認的 LINE 官方帳號", help: "未確認前請勿勾選" },
      { type: "text", name: "email", label: "Email（選填）", max: 120 },
      { type: "text", name: "address", label: "地址（選填）", max: 200 },
      { type: "text", name: "hours", label: "服務時間（選填）", max: 100 },
      { type: "text", name: "areaServed", label: "服務地區", max: 40 },
    ],
  },
  {
    key: "social",
    label: "社群連結",
    description: "LINE、Facebook、Instagram、YouTube 等官方社群連結。會顯示在頁尾，並加入結構化資料（sameAs），協助 AI 辨識品牌。",
    group: "site",
    fields: [
      {
        type: "array",
        name: "links",
        label: "社群連結",
        titleField: "label",
        max: 12,
        fields: [
          {
            type: "select",
            name: "platform",
            label: "平台",
            options: [
              { value: "facebook", label: "Facebook" },
              { value: "instagram", label: "Instagram" },
              { value: "line", label: "LINE" },
              { value: "youtube", label: "YouTube" },
              { value: "threads", label: "Threads" },
              { value: "tiktok", label: "TikTok" },
              { value: "google", label: "Google 商家檔案" },
              { value: "other", label: "其他" },
            ],
          },
          { type: "text", name: "label", label: "顯示名稱", max: 30 },
          { type: "url", name: "url", label: "網址", required: true },
          { type: "boolean", name: "sameAs", label: "加入結構化資料（官方帳號才勾選）" },
        ],
      },
    ],
  },
  {
    key: "navigation",
    label: "選單與頁尾",
    description: "上方選單與頁尾的連結。服務項目選單會自動列出已發布的服務。",
    group: "site",
    fields: [
      { type: "boolean", name: "showServicesMenu", label: "顯示「服務項目」下拉選單" },
      {
        type: "array",
        name: "main",
        label: "上方選單連結",
        titleField: "label",
        max: 8,
        fields: [
          { type: "text", name: "label", label: "文字", required: true, max: 20 },
          { type: "text", name: "href", label: "連結", required: true, max: 300 },
        ],
      },
      { type: "group", name: "cta", label: "選單右側按鈕", fields: CTA_FIELDS },
      { type: "textarea", name: "footerDesc", label: "頁尾品牌介紹", max: 200, rows: 2 },
      {
        type: "array",
        name: "footerLinks",
        label: "頁尾「網站導覽」連結",
        titleField: "label",
        max: 12,
        fields: [
          { type: "text", name: "label", label: "文字", required: true, max: 20 },
          { type: "text", name: "href", label: "連結", required: true, max: 300 },
        ],
      },
    ],
  },
  {
    key: "site",
    label: "網站基本設定",
    description: "品牌名稱、標語與網站描述。",
    group: "site",
    fields: [
      { type: "text", name: "name", label: "品牌名稱", required: true, max: 30 },
      { type: "text", name: "nameEn", label: "英文名稱", max: 40 },
      { type: "text", name: "slogan", label: "標語", max: 40 },
      { type: "textarea", name: "positioning", label: "核心定位（給人與 AI 讀的一段話）", max: 400, rows: 3 },
      { type: "textarea", name: "description", label: "網站描述（預設 Meta Description）", max: 300, rows: 3 },
      { type: "text", name: "lastUpdated", label: "網站最後更新日期（YYYY-MM-DD，留空自動使用最近發布日期）", max: 10 },
    ],
  },
  {
    key: "operations",
    label: "維護模式與功能開關",
    description: "網站維護模式、流量分析與表單功能。",
    group: "site",
    fields: [
      {
        type: "group",
        name: "maintenance",
        label: "網站維護模式",
        fields: [
          { type: "boolean", name: "enabled", label: "啟用維護模式（訪客只會看到維護頁；管理員可用後台的「預覽」查看完整網站）" },
          { type: "text", name: "title", label: "維護頁標題", max: 40 },
          { type: "textarea", name: "message", label: "維護頁說明", max: 300, rows: 3 },
        ],
      },
      {
        type: "group",
        name: "analytics",
        label: "網站流量分析",
        fields: [
          { type: "boolean", name: "vercel", label: "啟用 Vercel Web Analytics（不使用 Cookie）" },
          { type: "text", name: "ga4", label: "Google Analytics 4 評估 ID（例如 G-XXXXXXX，選填）", max: 20 },
        ],
      },
      {
        type: "group",
        name: "forms",
        label: "客戶諮詢表單",
        fields: [{ type: "boolean", name: "adminEnabled", label: "在後台啟用「客戶諮詢」管理（預設停用）" }],
      },
      { type: "boolean", name: "localSearch", label: "顯示 Google 地圖／在地搜尋說明（GEO 頁）" },
    ],
  },
  {
    key: "seo",
    label: "SEO 搜尋引擎設定",
    description: "全站預設 SEO、社群分享圖片與搜尋引擎收錄設定。",
    group: "seo",
    fields: [
      { type: "text", name: "titleDefault", label: "首頁與預設標題", max: 80 },
      { type: "text", name: "titleTemplate", label: "子頁標題格式（%s 代表頁面標題）", max: 60 },
      { type: "textarea", name: "description", label: "預設 Meta Description", max: 300, rows: 3 },
      { type: "image", name: "ogImage", label: "預設社群分享圖片", help: "建議 1200×630" },
      {
        type: "boolean",
        name: "indexingRequested",
        label: "申請開放搜尋引擎收錄",
        help: "安全保護：必須同時由網站擁有者在 Vercel 設定 SITE_INDEXING=on 才會真正生效。目前維持禁止收錄。",
      },
      { type: "boolean", name: "includeSitemap", label: "產生 sitemap.xml" },
    ],
  },
  {
    key: "geo",
    label: "GEO 人工智慧搜尋優化",
    description: "提供給 AI 搜尋引擎的品牌資訊：結構化資料、llms.txt 與 AI 爬蟲設定。",
    group: "seo",
    fields: [
      { type: "list", name: "knowsAbout", label: "專業領域（結構化資料 knowsAbout）", max: 20 },
      { type: "list", name: "alternateNames", label: "品牌別名（例如 日月數位）", max: 10 },
      { type: "textarea", name: "llmsIntro", label: "llms.txt 補充說明（Markdown）", max: 3000, rows: 6 },
      { type: "list", name: "principles", label: "服務原則（llms.txt）", max: 10 },
      {
        type: "boolean",
        name: "aiTrainingRequested",
        label: "申請允許 AI 模型訓練爬蟲（GPTBot、ClaudeBot 等）",
        help: "安全保護：必須同時在 Vercel 設定 AI_TRAINING=on 才會生效。AI 搜尋爬蟲（OAI-SearchBot 等）在正式開放收錄後一律允許。",
      },
      {
        type: "array",
        name: "extraSchema",
        label: "額外的 Schema.org 結構化資料（進階）",
        titleField: "name",
        max: 5,
        help: "貼上 JSON-LD 物件，系統會驗證格式後輸出在首頁",
        fields: [
          { type: "text", name: "name", label: "名稱", max: 40 },
          { type: "textarea", name: "json", label: "JSON-LD", max: 5000, rows: 8 },
        ],
      },
    ],
  },
];

export function getCollection(key: string): CollectionDef | undefined {
  return COLLECTIONS.find((c) => c.key === key);
}

export function getSingletonDef(key: string): SingletonDef | undefined {
  return SINGLETONS.find((s) => s.key === key);
}

/** slug 規則：小寫英數與連字號 */
export const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** 不可被服務頁使用的保留網址 */
export const RESERVED_SLUGS = new Set([
  "admin", "api", "news", "cases", "faq", "contact", "brand-check", "privacy", "about", "llms.txt",
  "robots.txt", "sitemap.xml", "manifest.webmanifest", "favicon.ico", "icon.png", "apple-icon.png", "brand", "_next", "maintenance",
]);

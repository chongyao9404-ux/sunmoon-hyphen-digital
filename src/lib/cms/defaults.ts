/**
 * 預設內容：由原本寫在程式中的官網文案（content.ts、site.ts、各頁面）轉換而來。
 * 用途：
 * 1. 資料庫初始化（seed）時寫入，讓 CMS 一開始就有完整的現有網站內容；
 * 2. 尚未設定資料庫時，官網直接使用這份內容，確保網站外觀與內容完全不變。
 */
import { AUDIENCES, DATA_BASIS_NOTE, FAQS, JOURNEY, PILLARS, PROCESS, SERVICES, TRUST_POINTS, WHY_US, type ServiceKey } from "../content";
import { SERVICES_V2, SERVICES_V2_DESCRIPTION, SERVICES_V2_FAQ_ANSWER, type ServiceSeed } from "./services-v2";

const NAME = "日月數位行銷";
const NAME_EN = "SunMoon Digital";
const SLOGAN = "讓品牌發光・讓世界看見";
const POSITIONING =
  "我們不只是幫您製作廣告，而是站在經營者的角度，透過市場調查、品牌設計與 AI 搜尋曝光，協助找出經營與行銷問題，讓更多潛在客戶認識、找到您，並增加消費機會。";
const DESCRIPTION = SERVICES_V2_DESCRIPTION;

const emptySeo = (description = "") => ({ title: "", description, ogImage: null, ogTitle: "", canonical: "", noindex: false });

const SERVICE_ICON: Record<ServiceKey, string> = {
  geo: "ai",
  consulting: "consulting",
  research: "research",
  brand: "brand",
  design: "design",
  video: "video",
  social: "social",
  performance: "performance",
};

const SERVICE_KICKER: Record<ServiceKey, string> = {
  geo: "GEO・AI SEARCH VISIBILITY",
  consulting: "MARKETING CONSULTING",
  research: "MARKET RESEARCH",
  brand: "BRAND IDENTITY",
  design: "AD DESIGN",
  video: "SHORT VIDEO",
  social: "SOCIAL ADS",
  performance: "PERFORMANCE ANALYSIS",
};

const SERVICE_SEO: Record<ServiceKey, string> = {
  geo: "什麼是 GEO（生成式引擎優化）？日月數位行銷協助品牌整理資訊、建立 AI 易讀內容與結構化資料，讓 ChatGPT、Gemini、Perplexity 等 AI 搜尋工具正確認識並介紹您的品牌。",
  consulting: "日月數位行銷的網路行銷顧問服務，站在經營者角度盤點現況、診斷問題，依目標與預算提出可執行的行動計畫，並定期陪跑檢討。",
  research: "以公開資料與客戶提供資訊為基礎，整理目標顧客輪廓、市場趨勢與競爭對手做法，協助品牌找出差異化與機會點。",
  brand: "依市場與顧客調查整理品牌定位、核心訊息與視覺規範，讓官網、社群、印刷品與店面呈現一致的品牌形象。",
  design: "海報、DM、活動宣傳與社群廣告素材設計，依品牌規範與行銷目標製作，讓訊息清楚、風格一致。",
  video: "短影音主題企劃、腳本撰寫、拍攝建議與剪輯，製作適合 Reels、Shorts 等平台的品牌短影音。",
  social: "Facebook、Instagram 社群廣告投放規劃：受眾設定、素材與文案測試、預算安排與數據優化。",
  performance: "整理廣告、社群、網站與 AI 搜尋的相關數據，用看得懂的方式說明成果，並提出下一階段調整建議。",
};

export const OWNER_QUESTIONS = [
  "主要營收來自哪些產品或服務？哪些最值得推廣？",
  "目前的顧客從哪裡知道我們？哪個管道帶來最多詢問？",
  "潛在顧客在「認識 → 找到 → 消費」哪一步流失最多？",
  "和同業相比，顧客選擇我們的理由是什麼？",
  "每月可投入的行銷時間、人力與預算有多少？",
  "接下來三到六個月，最想達成的經營目標是什麼？",
];

export interface DefaultEntry {
  collection: string;
  slug: string | null;
  title: string;
  data: Record<string, unknown>;
  published: boolean;
}

function seedEntry(v: ServiceSeed): DefaultEntry {
  return {
    collection: "service",
    slug: v.slug,
    title: v.title,
    published: true,
    data: {
      title: v.title,
      short: v.short,
      kicker: v.kicker,
      heroHighlight: v.heroHighlight ?? "",
      icon: v.icon,
      featured: v.featured === true,
      lead: v.lead,
      image: null,
      video: null,
      body: "",
      pains: v.pains,
      approach: v.approach,
      deliverables: v.deliverables,
      showPlans: false,
      plans: [],
      faqs: v.faqs,
      cta: {
        primary: { label: "申請免費品牌健檢", href: "/brand-check" },
        secondary: { label: "立即諮詢", href: "/contact" },
      },
      specialSection: v.specialSection ?? "",
      ownerQuestions: v.ownerQuestions ?? [],
      seo: { ...emptySeo(v.seoDescription), title: v.seoTitle ?? "" },
    },
  };
}

/** 原網站的服務頁（已由新版八大服務取代）：內容完整保留為未發布草稿，方便日後參考或重新上架 */
function legacyEntry(k: ServiceKey): DefaultEntry {
  const s = SERVICES[k];
  return {
    collection: "service",
    slug: `legacy-${s.slug.replace(/^\//, "")}`,
    title: `（原網站）${s.title}`,
    published: false,
    data: {
      title: s.title,
      short: s.short,
      kicker: SERVICE_KICKER[k],
      heroHighlight: "",
      icon: SERVICE_ICON[k],
      featured: false,
      lead: s.lead,
      image: null,
      video: null,
      body: "",
      pains: s.pains,
      approach: s.approach,
      deliverables: s.deliverables,
      showPlans: false,
      plans: [],
      faqs: s.faqs ?? [],
      cta: {
        primary: { label: "申請免費品牌健檢", href: "/brand-check" },
        secondary: { label: "立即諮詢", href: "/contact" },
      },
      specialSection: k === "consulting" ? "owner-questions" : "",
      ownerQuestions: k === "consulting" ? OWNER_QUESTIONS : [],
      seo: emptySeo(SERVICE_SEO[k]),
    },
  };
}

const HOME_FAQ_INDEX = [1, 2, 3, 5];

export function defaultEntries(): DefaultEntry[] {
  const services = [
    ...SERVICES_V2.map(seedEntry),
    ...(["consulting", "design", "video", "performance"] as ServiceKey[]).map(legacyEntry),
  ];
  // 首頁 FAQ 依原網站順序排在前面
  const faqOrder = [...HOME_FAQ_INDEX, ...FAQS.map((_, i) => i).filter((i) => !HOME_FAQ_INDEX.includes(i))];
  const faqs: DefaultEntry[] = FAQS.map((f, i) => ({
    collection: "faq",
    slug: null,
    title: f.q,
    published: true,
    data: { q: f.q, a: i === 0 ? SERVICES_V2_FAQ_ANSWER : f.a, showOnHome: HOME_FAQ_INDEX.includes(i), _order: faqOrder.indexOf(i) },
  })).sort((a, b) => (a.data._order as number) - (b.data._order as number));
  for (const f of faqs) delete f.data._order;

  const cases: DefaultEntry[] = [
    { tag: "餐飲店家", text: "將分享品牌資訊整理、AI 搜尋現況檢測與社群素材規劃的過程。", slug: "coming-soon-restaurant" },
    { tag: "宮廟團體", text: "將分享活動、法會與點燈宣傳的素材設計與資訊整理經驗。", slug: "coming-soon-temple" },
    { tag: "個人工作室", text: "將分享課程型品牌的定位梳理、內容規劃與成效追蹤方式。", slug: "coming-soon-studio" },
  ].map((c) => ({
    collection: "case",
    slug: c.slug,
    title: "案例整理中",
    published: true,
    data: {
      title: "案例整理中",
      industry: c.tag,
      summary: c.text,
      cover: null,
      gallery: [],
      video: null,
      body: "",
      results: [],
      consent: false,
      placeholder: true,
      seo: emptySeo(),
    },
  }));

  const banner: DefaultEntry = {
    collection: "banner",
    slug: null,
    title: "不只幫您做廣告，",
    published: true,
    data: {
      eyebrow: SLOGAN,
      title: "不只幫您做廣告，",
      titleHighlight: "更陪您找出生意的關鍵",
      lead: "站在經營者的角度，透過**市場調查**、**品牌設計**與**AI 搜尋曝光**，協助找出經營與行銷問題，讓更多潛在客戶認識、找到您，並增加消費機會。",
      image: null,
      primary: { label: "立即諮詢・立即聯繫我們", href: "/contact" },
      showLine: true,
      showTrustPoints: true,
      startAt: "",
      endAt: "",
    },
  };

  return [...services, ...faqs, ...cases, banner];
}

export function defaultSingletons(): Record<string, { data: Record<string, unknown>; published: boolean }> {
  return {
    home: {
      published: true,
      data: {
        trustPoints: TRUST_POINTS,
        about: {
          title: "日月數位行銷是誰？",
          text: POSITIONING,
          pillars: PILLARS.map((p) => ({ icon: p.key === "research" ? "research" : p.key === "brand" ? "brand" : "ai", title: p.title, text: p.text })),
        },
        journey: {
          kicker: "CUSTOMER JOURNEY",
          title: "從被認識，到被選擇",
          lead: "我們從潛在客戶的角度檢視每一個環節，找出哪裡讓顧客流失，再對症下藥。",
          items: JOURNEY,
        },
        geo: {
          kicker: "GEO・AI SEARCH",
          titleLine1: "顧客開始**問 AI**了，",
          titleLine2: "AI 認識您的品牌嗎？",
          lead: SERVICES.geo.lead,
          checklist: ["AI 搜尋現況檢測", "品牌資訊一致性整理", "AI 易讀的問答與服務內容", "結構化資料等網站技術設定"],
          cta: { label: "了解 GEO 生成式引擎優化", href: "/geo-ai-search" },
        },
        services: { kicker: "SERVICES", title: "我們的服務", lead: "可單項合作，也可依經營目標組合成完整方案。" },
        why: {
          kicker: "WHY SUNMOON",
          title: "為什麼選擇日月數位行銷",
          lead: "我們相信好的行銷，來自對生意的理解，而不是華麗的承諾。",
          items: WHY_US.map((w) => ({ icon: w.icon, title: w.title, text: w.text })),
        },
        process: { kicker: "HOW WE WORK", title: "合作流程", lead: "先了解，再診斷，最後才執行。", items: PROCESS },
        audiences: {
          kicker: "WHO WE HELP",
          title: "適合的合作對象",
          lead: "各行各業都適合，協助您拓展客源、提升品牌價值。",
          items: AUDIENCES.map((a) => ({ icon: a.key, title: a.title, text: a.text })),
        },
        start: { kicker: "GET STARTED", title: "三種方式，開始與我們聊聊", lead: "選擇您最方便的方式。初次諮詢與品牌健檢都不收費。" },
        brandCheck: {
          kicker: "FREE BRAND CHECK",
          title: "免費品牌健檢",
          lead: "留下店家資料，我們會檢視您公開可查到的品牌資訊，整理初步觀察與改善方向。",
          checklist: ["官網與社群資訊是否完整、一致", "主要 AI 搜尋工具如何描述您的品牌", "顧客常見問題是否有清楚答案", "初步改善方向建議"],
        },
        faq: { title: "常見問題" },
        seo: emptySeo(),
      },
    },
    about: {
      published: false,
      data: {
        kicker: "ABOUT US",
        title: "關於日月數位行銷",
        lead: POSITIONING,
        image: null,
        body: "",
        values: WHY_US.map((w) => ({ icon: w.icon, title: w.title, text: w.text })),
        video: null,
        seo: emptySeo(),
      },
    },
    pages: {
      published: true,
      data: {
        faq: {
          kicker: "FAQ",
          title: "常見問題",
          lead: "整理客戶最常詢問的問題。如果沒有找到您想知道的答案，歡迎直接來電或透過 LINE 詢問。",
          seo: emptySeo("關於 GEO 與 AI 搜尋曝光、免費品牌健檢、服務內容、費用與資料處理的常見問題。"),
        },
        cases: {
          kicker: "CASE STUDIES",
          title: "客戶案例",
          lead: "每個品牌的起點與目標都不同。我們重視客戶隱私，所有案例都會在取得客戶同意後才公開。",
          notice: "案例內容整理中。為保護客戶權益，案例須經客戶同意後才會公開；公開的成果將據實呈現，不代表其他品牌可獲得相同結果。",
          seo: emptySeo("日月數位行銷客戶案例。所有案例皆在取得客戶同意後才會公開。"),
        },
        news: {
          kicker: "NEWS",
          title: "最新消息",
          lead: "日月數位行銷的最新消息、活動與行銷觀點。",
          seo: emptySeo("日月數位行銷的最新消息、活動公告與 GEO、AI 搜尋與網路行銷觀點文章。"),
        },
        contact: {
          kicker: "CONTACT",
          title: "立即諮詢・**立即聯繫我們**",
          lead: "不確定從哪裡開始也沒關係。告訴我們您的店家狀況與想解決的問題，我們會先了解，再提出建議。",
          seo: { ...emptySeo("來電、透過 LINE 諮詢或填寫免費品牌健檢表單，與日月數位行銷聯繫，規劃專屬行銷方案。"), title: "聯絡我們與 LINE 諮詢" },
        },
        brandCheck: {
          kicker: "FREE BRAND CHECK",
          title: "免費**品牌健檢**",
          lead: "了解您的品牌在網路與 AI 搜尋中呈現的樣子，是改善的第一步。填寫表單後，我們會依公開資料與您提供的資訊，整理初步觀察與建議。",
          seo: emptySeo("免費檢視您公開可查到的品牌資訊：官網與社群一致性、AI 搜尋中的品牌描述與常見問題，整理初步觀察與改善方向。"),
        },
        cta: {
          title: "讓更多潛在客戶認識您、找到您",
          text: "先從了解您的經營現況開始。歡迎來電、透過 LINE 諮詢，或申請免費品牌健檢，我們會以公開資料與您提供的資訊，整理初步觀察與建議。",
        },
        dataBasisNote: DATA_BASIS_NOTE,
      },
    },
    contact: {
      published: true,
      data: {
        phones: [
          { display: "0909-589-030", tel: "+886909589030" },
          { display: "0988-698-230", tel: "+886988698230" },
        ],
        lineUrl: "https://line.me/ti/p/tjZq5Y4nw6",
        lineOfficial: false,
        email: "",
        address: "",
        hours: "",
        areaServed: "台灣",
      },
    },
    social: { published: true, data: { links: [] } },
    navigation: {
      published: true,
      data: {
        showServicesMenu: true,
        main: [
          { label: "客戶案例", href: "/cases" },
          { label: "常見問題", href: "/faq" },
          { label: "聯絡我們", href: "/contact" },
        ],
        cta: { label: "免費品牌健檢", href: "/brand-check" },
        footerDesc: "站在經營者角度，透過市場調查、品牌設計與 AI 搜尋曝光，讓更多潛在客戶認識、找到您。",
        footerLinks: [
          { label: "免費品牌健檢", href: "/brand-check" },
          { label: "客戶案例", href: "/cases" },
          { label: "常見問題", href: "/faq" },
          { label: "聯絡我們", href: "/contact" },
          { label: "隱私權政策", href: "/privacy" },
        ],
      },
    },
    site: {
      published: true,
      data: { name: NAME, nameEn: NAME_EN, slogan: SLOGAN, positioning: POSITIONING, description: DESCRIPTION, lastUpdated: "2026-11-29" },
    },
    operations: {
      published: true,
      data: {
        maintenance: { enabled: false, title: "網站維護中", message: "我們正在更新網站內容，請稍後再回來。如需協助，歡迎來電或透過 LINE 與我們聯繫。" },
        analytics: { vercel: false, ga4: "" },
        forms: { adminEnabled: false },
        localSearch: false,
      },
    },
    seo: {
      published: true,
      data: {
        titleDefault: `${NAME} ${NAME_EN}｜GEO 與 AI 搜尋曝光・網路行銷顧問`,
        titleTemplate: `%s｜${NAME}`,
        description: DESCRIPTION,
        ogImage: { url: "/brand/og-image.jpg", alt: `${NAME} 品牌標誌`, width: 1200, height: 630 },
        indexingRequested: false,
        includeSitemap: true,
      },
    },
    geo: {
      published: true,
      data: {
        knowsAbout: ["生成式引擎優化（GEO）", "AI 搜尋曝光", "網路行銷顧問", "市場調查", "競品分析", "廣告設計", "短影音", "品牌形象", "成效分析"],
        alternateNames: [NAME_EN, "日月數位"],
        llmsIntro: "",
        principles: ["不公開價格，依需求規劃專屬方案後報價。"],
        aiTrainingRequested: false,
        extraSchema: [],
      },
    },
  };
}

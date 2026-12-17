/**
 * 新版八大服務（2026-12-17 依網站擁有者指定的清單更新）：
 * 市場分析、品牌設計、網路推廣、AI 搜尋優化、GEO 生成式引擎優化、廣告投放、網站設計、AI 顧問。
 * 可沿用的段落取自原網站文案；新服務的文案維持原網站原則：不保證排名、曝光或營收。
 * 原網站的「網路行銷顧問、廣告設計、短影音行銷、成效分析」頁面內容保留在 CMS 中（未發布），
 * 舊網址會自動轉到最接近的新服務頁（見 LEGACY_SERVICE_REDIRECTS）。
 */
import { FAQS, SERVICES } from "../content";

export interface ServiceSeed {
  slug: string;
  title: string;
  short: string;
  kicker: string;
  heroHighlight?: string;
  icon: string;
  featured?: boolean;
  lead: string;
  pains: string[];
  approach: { title: string; text: string }[];
  deliverables: string[];
  faqs: { q: string; a: string }[];
  specialSection?: string;
  ownerQuestions?: string[];
  seoTitle?: string;
  seoDescription: string;
}

export const LEGACY_SERVICE_REDIRECTS: Record<string, string> = {
  consulting: "/ai-consulting",
  "ad-design": "/online-promotion",
  "short-video": "/online-promotion",
  "social-ads": "/advertising",
  performance: "/advertising",
};

export const SERVICES_V2: ServiceSeed[] = [
  {
    slug: "market-research",
    title: "市場分析",
    short: "看懂市場、顧客與競爭對手，找出差異化機會。",
    kicker: "MARKET ANALYSIS",
    icon: "research",
    lead: SERVICES.research.lead,
    pains: SERVICES.research.pains,
    approach: SERVICES.research.approach,
    deliverables: SERVICES.research.deliverables,
    faqs: [],
    seoDescription: "以公開資料與客戶提供資訊為基礎，整理目標顧客輪廓、市場趨勢與競爭對手做法，協助品牌找出差異化與機會點。",
  },
  {
    slug: "brand-design",
    title: "品牌設計",
    short: SERVICES.brand.short,
    kicker: "BRAND DESIGN",
    icon: "brand",
    lead: SERVICES.brand.lead,
    pains: SERVICES.brand.pains,
    approach: SERVICES.brand.approach,
    deliverables: SERVICES.brand.deliverables,
    faqs: [],
    seoDescription: "依市場與顧客調查整理品牌定位、核心訊息與視覺規範，讓官網、社群、印刷品與店面呈現一致的品牌形象。",
  },
  {
    slug: "online-promotion",
    title: "網路推廣",
    short: "社群經營、短影音與宣傳素材，讓更多人認識您的品牌。",
    kicker: "ONLINE PROMOTION",
    icon: "social",
    lead: "好的產品與服務，也需要被看見。我們依品牌定位與目標顧客，規劃社群內容、短影音與宣傳素材，讓品牌在顧客常用的平台上持續出現，並把有興趣的人引導到 LINE、電話或官網。",
    pains: [
      "社群想經營，但不知道要發什麼、多久發一次",
      "想拍短影音，卻不知道從哪個主題開始",
      "宣傳物各做各的，品牌看起來不一致",
      "有曝光、有互動，卻沒有帶來詢問",
    ],
    approach: [
      { title: "推廣策略規劃", text: "依目標顧客與品牌重點，決定要經營的平台、內容方向與發布節奏。" },
      { title: "社群內容企劃", text: "把顧客常見問題、品牌特色與活動資訊，規劃成有系列感的貼文主題。" },
      { title: "短影音企劃與製作", text: SERVICES.video.approach[1]!.text + "並提供拍攝建議與剪輯。" },
      { title: "宣傳素材設計", text: "海報、DM、活動宣傳與社群圖像，依品牌規範製作，重點一眼看懂。" },
      { title: "導流與轉換", text: "每則內容都安排清楚的下一步，例如加入 LINE、來電或預約，讓興趣變成詢問。" },
      { title: "成效檢視", text: "定期整理曝光、互動與詢問數據，說明哪些內容有效，作為下一步調整依據。" },
    ],
    deliverables: ["網路推廣規劃", "社群內容主題與排程", "短影音腳本與成品", "宣傳素材設計", "成效檢視與調整建議"],
    faqs: [
      {
        q: "網路推廣和廣告投放有什麼不同？",
        a: "網路推廣著重在持續經營內容，讓顧客長期認識您的品牌；廣告投放則是付費把訊息送到特定受眾面前。兩者可以搭配：好的內容素材，也能用在廣告上。",
      },
    ],
    seoDescription: "社群內容企劃、短影音製作與宣傳素材設計，依品牌定位規劃網路推廣，讓更多潛在客戶認識並聯繫您。",
  },
  {
    slug: "ai-search",
    title: "AI 搜尋優化",
    short: "讓網站內容與技術設定，容易被 AI 搜尋工具讀懂與引用。",
    kicker: "AI SEARCH OPTIMIZATION",
    heroHighlight: "AI 搜尋",
    icon: "ai",
    lead: "Google AI 摘要、ChatGPT 搜尋、Perplexity 與 Microsoft Copilot 等工具，會先讀取網站內容再整理答案。AI 搜尋優化著重在「網站本身」：讓搜尋與 AI 爬蟲讀得到、讀得懂您的網站，內容結構清楚、資訊正確，提高被引用為答案來源的機會。",
    pains: [
      "網站很久沒更新，資訊和實際營業狀況不一致",
      "網站內容多是圖片，搜尋與 AI 工具讀不到文字",
      "不確定網站有沒有擋住 AI 搜尋爬蟲",
      "服務說明寫得很長，卻沒有直接回答顧客的問題",
    ],
    approach: [
      { title: "網站健檢", text: "檢查網站能否被搜尋與 AI 爬蟲正常讀取，包含 robots.txt、網站地圖、頁面速度與手機瀏覽。" },
      { title: "內容結構調整", text: "以問答形式整理服務與常見問題，段落開頭先給答案，讓人與 AI 都容易理解。" },
      { title: "結構化資料", text: "建置 Schema.org 結構化資料（品牌、服務、常見問題、麵包屑），明確告訴搜尋引擎頁面內容。" },
      { title: "AI 爬蟲設定", text: "依品牌需求設定 OAI-SearchBot、PerplexityBot 等 AI 搜尋爬蟲的存取，以及 llms.txt 品牌摘要。" },
      { title: "資訊正確性維護", text: "建立更新清單，營業資訊、價格政策或服務有變動時，同步更新網站與各平台。" },
    ],
    deliverables: ["網站 AI 可讀性健檢報告", "內容結構調整建議", "結構化資料設定", "AI 爬蟲與 llms.txt 設定", "資訊更新清單"],
    faqs: [
      {
        q: "AI 搜尋優化和 GEO 有什麼不同？",
        a: "AI 搜尋優化著重在網站本身的內容結構與技術設定，讓 AI 讀得到、讀得懂；GEO 生成式引擎優化範圍更廣，包含品牌在各平台的資訊一致性、第三方評價與在 AI 回答中的呈現追蹤。兩者通常一起進行。",
      },
      {
        q: "做了 AI 搜尋優化，就一定會出現在 AI 回答中嗎？",
        a: "不一定，也沒有人能保證。各家 AI 平台如何選擇引用來源由平台決定，而且會持續變動。我們能做的是讓網站內容清楚、正確、容易被讀取，提高被正確引用的機會。",
      },
    ],
    seoDescription: "AI 搜尋優化：網站 AI 可讀性健檢、問答式內容結構、Schema.org 結構化資料與 AI 爬蟲設定，讓 Google AI 摘要、ChatGPT 搜尋等工具讀懂您的網站。",
  },
  {
    slug: "geo-ai-search",
    title: "GEO 生成式引擎優化",
    short: SERVICES.geo.short,
    kicker: "GEO・GENERATIVE ENGINE OPTIMIZATION",
    heroHighlight: "生成式引擎優化",
    icon: "ai",
    featured: true,
    lead: SERVICES.geo.lead,
    pains: SERVICES.geo.pains,
    approach: SERVICES.geo.approach,
    deliverables: SERVICES.geo.deliverables,
    faqs: [...(SERVICES.geo.faqs ?? []), FAQS[1]!, FAQS[2]!, FAQS[7]!],
    specialSection: "geo-intro",
    seoTitle: "GEO 生成式引擎優化",
    seoDescription:
      "什麼是 GEO（生成式引擎優化）？日月數位行銷協助品牌整理資訊、建立 AI 易讀內容與結構化資料，讓 ChatGPT、Gemini、Perplexity 等 AI 搜尋工具正確認識並介紹您的品牌。",
  },
  {
    slug: "advertising",
    title: "廣告投放",
    short: "Facebook、Instagram、Google 廣告，把訊息送到對的人面前。",
    kicker: "ADVERTISING",
    icon: "performance",
    lead: "廣告投放的重點不是花多少錢，而是把對的訊息送到對的人面前。我們依據市場分析與品牌定位，規劃 Facebook、Instagram 與 Google 等平台的受眾、素材與預算，並以看得懂的數據持續調整。",
    pains: SERVICES.social.pains,
    approach: [
      ...SERVICES.social.approach,
      { title: "成效報告", text: "整理曝光、點擊與詢問等關鍵指標，說明數據代表的意義與下一步調整方向。" },
    ],
    deliverables: [...SERVICES.social.deliverables, "定期成效報告"],
    faqs: SERVICES.social.faqs ?? [],
    seoDescription: "Facebook、Instagram 與 Google 廣告投放規劃：受眾設定、素材與文案測試、預算安排、數據優化與定期成效報告。",
  },
  {
    slug: "web-design",
    title: "網站設計",
    short: "資訊清楚、手機好用、容易被搜尋與 AI 讀懂的品牌官網。",
    kicker: "WEB DESIGN",
    icon: "design",
    lead: "官網是品牌在網路上最完整、最可信的資訊來源，也是 AI 搜尋工具認識品牌的重要依據。我們從顧客想知道的資訊出發，設計手機好用、載入快速、方便日後自行更新的品牌官網。",
    pains: [
      "沒有官網，品牌資訊只散落在社群",
      "網站很舊，手機看起來不方便",
      "想更新內容，每次都要找工程師",
      "網站漂亮，卻看不出來服務內容與聯絡方式",
    ],
    approach: [
      { title: "內容與架構規劃", text: "依顧客最常問的問題規劃頁面架構，讓服務、價格政策與聯絡方式一目了然。" },
      { title: "品牌視覺設計", text: "延續品牌識別，設計一致、專業且適合手機瀏覽的網站版面。" },
      { title: "網站建置", text: "重視載入速度、無障礙與資訊安全，並完成 SEO 與結構化資料等基礎設定。" },
      { title: "內容管理後台", text: "提供容易操作的後台，日後可自行更新文字、圖片與最新消息。" },
      { title: "上線與維護", text: "協助網域、追蹤工具與上線前檢查，上線後提供必要的維護與更新建議。" },
    ],
    deliverables: ["網站架構與內容規劃", "網站視覺設計", "響應式網站建置", "內容管理後台", "SEO 與結構化資料基礎設定"],
    faqs: [
      {
        q: "網站完成後可以自己更新嗎？",
        a: "可以。我們會提供內容管理後台與操作說明，文字、圖片、最新消息與常見問題都能自行更新，不需要修改程式。",
      },
      {
        q: "已經有網站，可以只改版部分頁面嗎？",
        a: "可以。我們會先檢視現有網站的內容與技術狀況，再建議要局部調整還是整體改版。",
      },
    ],
    seoDescription: "品牌官網設計與建置：內容架構規劃、響應式設計、SEO 與結構化資料設定，並提供可自行更新的內容管理後台。",
  },
  {
    slug: "ai-consulting",
    title: "AI 顧問",
    short: "站在經營者角度，評估 AI 工具能幫上哪些忙、從哪裡開始。",
    kicker: "AI CONSULTING",
    icon: "consulting",
    lead: "AI 工具很多，但不是每一種都適合您的生意。我們站在經營者的角度，先了解您的營運流程、顧客與人力，再評估 AI 可以協助的環節，例如內容製作、顧客問答與資料整理，並規劃可以落地的導入步驟。",
    pains: [
      "知道 AI 很重要，但不知道能用在哪裡",
      "試過一些 AI 工具，卻沒有真正用在工作上",
      "擔心使用 AI 會出錯，或洩漏顧客資料",
      "顧客開始問 AI 推薦店家，不知道品牌該怎麼因應",
    ],
    approach: [
      { title: "經營現況盤點", text: SERVICES.consulting.approach[0]!.text },
      { title: "AI 應用評估", text: "找出適合導入 AI 的工作，例如文案與社群內容草稿、常見問題整理、資料彙整與報表。" },
      { title: "工具與流程建議", text: "依預算與團隊能力建議合適的工具，並設計人工確認的流程，避免錯誤資訊直接對外。" },
      { title: "資料與風險提醒", text: "說明使用 AI 時的個資、著作權與正確性注意事項，訂定團隊使用原則。" },
      { title: "AI 搜尋因應策略", text: "評估品牌在 AI 搜尋中的呈現，必要時搭配 AI 搜尋優化與 GEO 服務。" },
      { title: "陪跑與檢討", text: SERVICES.consulting.approach[4]!.text },
    ],
    deliverables: ["經營與 AI 應用現況診斷", "AI 導入優先順序建議", "工具與作業流程建議", "AI 使用原則與注意事項", "定期顧問討論紀錄"],
    faqs: [
      {
        q: "沒有技術背景，也可以導入 AI 嗎？",
        a: "可以。我們會從您現有的工作流程出發，優先建議操作簡單、容易上手的做法，並保留人工確認的步驟。",
      },
      {
        q: "AI 顧問有哪些合作方式？",
        a: "可以先從單次診斷開始，了解哪些環節適合導入 AI；也可以選擇定期陪跑。實際內容與費用會在了解需求後提供專屬方案。",
      },
    ],
    specialSection: "owner-questions",
    ownerQuestions: [
      "團隊每週花最多時間在哪些重複性的工作？",
      "顧客最常問的問題有哪些？目前怎麼回覆？",
      "哪些資料（例如顧客、訂單、營業資訊）已經整理成數位格式？",
      "使用 AI 產出的內容，由誰負責確認正確性？",
      "每月可投入的時間、人力與預算有多少？",
      "接下來三到六個月，最想達成的經營目標是什麼？",
    ],
    seoDescription: "AI 顧問服務：站在經營者角度評估 AI 應用、建議工具與作業流程、訂定使用原則，並規劃品牌在 AI 搜尋時代的因應策略。",
  },
];

export const SERVICES_V2_DESCRIPTION =
  "日月數位行銷（SunMoon Digital）是站在經營者角度的數位行銷顧問團隊，提供市場分析、品牌設計、網路推廣、AI 搜尋優化、GEO 生成式引擎優化、廣告投放、網站設計與 AI 顧問八大服務。";

export const SERVICES_V2_FAQ_ANSWER =
  "我們提供八項核心服務：市場分析、品牌設計、網路推廣、AI 搜尋優化、GEO 生成式引擎優化、廣告投放、網站設計，以及 AI 顧問。可以單項合作，也可以依您的經營目標組合成完整方案。";

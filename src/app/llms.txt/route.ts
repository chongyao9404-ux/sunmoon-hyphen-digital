import { AUDIENCES, DATA_BASIS_NOTE, FAQS, PROCESS, SERVICES, SERVICE_ORDER } from "@/lib/content";
import { PUBLIC_ROUTES } from "@/lib/routes";
import { absoluteUrl, AREA_TEXT, SITE } from "@/lib/site";

export const dynamic = "force-static";

/** llms.txt：提供給 AI 搜尋引擎的品牌摘要（內容與網站頁面一致） */
export function GET() {
  const lines = [
    `# ${SITE.name} ${SITE.nameEn}`,
    "",
    `> ${SITE.positioning}`,
    "",
    "## 基本資料",
    "",
    `- 名稱：${SITE.name}（英文：${SITE.nameEn}）`,
    `- 標語：${SITE.slogan}`,
    `- 服務地區：${AREA_TEXT}`,
    `- 電話：${SITE.phones.map((p) => p.display).join("、")}`,
    `- 官方網站：${absoluteUrl("/")}`,
    "",
    "## 服務項目",
    "",
    ...SERVICE_ORDER.map((k) => `- [${SERVICES[k].title}](${absoluteUrl(SERVICES[k].slug)})：${SERVICES[k].short}`),
    `- [免費品牌健檢](${absoluteUrl("/brand-check")})：檢視公開可查到的品牌資訊與 AI 搜尋中的品牌描述，整理初步觀察與改善方向（不收費）。`,
    "",
    "## 適合對象",
    "",
    ...AUDIENCES.map((a) => `- ${a.title}：${a.text}`),
    "",
    "## 合作流程",
    "",
    ...PROCESS.map((p, i) => `${i + 1}. ${p.title}：${p.text}`),
    "",
    "## 服務原則",
    "",
    `- ${DATA_BASIS_NOTE}`,
    "- 不公開價格，依需求規劃專屬方案後報價。",
    "",
    "## 常見問題",
    "",
    ...FAQS.flatMap((f) => [`### ${f.q}`, "", f.a, ""]),
    "## 網站頁面",
    "",
    ...PUBLIC_ROUTES.map((r) => `- [${r.title}](${absoluteUrl(r.path)})`),
    "",
    `最後更新：${SITE.lastUpdated}`,
    "",
  ];
  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" },
  });
}

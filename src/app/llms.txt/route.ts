import { getPosts, getSiteData } from "@/lib/cms/site-data";
import { absoluteUrl } from "@/lib/site";

export const revalidate = 300;

/** llms.txt：提供給 AI 搜尋引擎的品牌摘要（內容來自 CMS，與網站頁面一致） */
export async function GET() {
  const data = await getSiteData();
  const { site, contact, geo } = data;
  const home = data.home as { audiences?: { items?: { title: string; text: string }[] }; process?: { items?: { title: string; text: string }[] } };
  const posts = await getPosts();
  const lines = [
    `# ${site.name} ${site.nameEn}`,
    "",
    `> ${site.positioning}`,
    "",
    "## 基本資料",
    "",
    `- 名稱：${site.name}（英文：${site.nameEn}）`,
    ...(geo.alternateNames.length ? [`- 別名：${geo.alternateNames.join("、")}`] : []),
    `- 標語：${site.slogan}`,
    `- 服務地區：${contact.areaServed}`,
    `- 電話：${contact.phones.map((p) => p.display).join("、")}`,
    ...(contact.email ? [`- Email：${contact.email}`] : []),
    `- 官方網站：${absoluteUrl("/")}`,
    ...data.social.links.filter((l) => l.sameAs).map((l) => `- ${l.label || l.platform}：${l.url}`),
    "",
    ...(geo.llmsIntro.trim() ? [geo.llmsIntro.trim(), ""] : []),
    "## 服務項目",
    "",
    ...data.services.map((s) => `- [${s.title}](${absoluteUrl(s.path)})：${s.short}`),
    `- [免費品牌健檢](${absoluteUrl("/brand-check")})：檢視公開可查到的品牌資訊與 AI 搜尋中的品牌描述，整理初步觀察與改善方向（不收費）。`,
    "",
    "## 適合對象",
    "",
    ...(home.audiences?.items ?? []).map((a) => `- ${a.title}：${a.text}`),
    "",
    "## 合作流程",
    "",
    ...(home.process?.items ?? []).map((p, i) => `${i + 1}. ${p.title}：${p.text}`),
    "",
    "## 服務原則",
    "",
    `- ${String(data.pages.dataBasisNote ?? "")}`,
    ...geo.principles.map((p) => `- ${p}`),
    "",
    "## 常見問題",
    "",
    ...data.faqs.flatMap((f) => [`### ${f.q}`, "", f.a, ""]),
    ...(posts.length ? ["## 最新消息", "", ...posts.slice(0, 20).map((p) => `- [${p.title}](${absoluteUrl(`/news/${p.slug}`)})`), ""] : []),
    `最後更新：${site.lastUpdated}`,
    "",
  ];
  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=300" },
  });
}

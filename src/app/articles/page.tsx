/* eslint-disable @next/next/no-img-element -- CMS accepts plain HTTPS images without proxying them. */
import type { Metadata } from "next";
import { getPublished } from "@/lib/cms/store";

export const metadata: Metadata = { title:"文章", alternates:{canonical:"/articles"} };
export default async function Articles() {
  const { articles } = await getPublished();
  return <section className="section"><div className="container">
    <p className="eyebrow">SUNMOON DIGITAL</p><h1>日月行銷文章</h1>
    {articles.length === 0 && <p>目前沒有已發布文章。</p>}
    {articles.map((article,i) => <article className="cms-article" key={i}>
      <h2>{article.title}</h2>
      {article.imageUrl && <img src={article.imageUrl} alt={article.imageAlt} loading="lazy" referrerPolicy="no-referrer" />}
      <p>{article.body}</p>
    </article>)}
  </div></section>;
}

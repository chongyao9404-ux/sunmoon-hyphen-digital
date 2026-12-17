import type { MetadataRoute } from "next";
import { buildRobots } from "@/lib/crawlers";
import { getSiteData } from "@/lib/cms/site-data";

export const revalidate = 300;

/** robots.txt：規則集中在 src/lib/crawlers.ts（含依據的官方文件說明） */
export default async function robots(): Promise<MetadataRoute.Robots> {
  const data = await getSiteData();
  return buildRobots(process.env, { indexingRequested: data.seo.indexingRequested, aiTrainingRequested: data.geo.aiTrainingRequested });
}

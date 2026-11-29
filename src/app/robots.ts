import type { MetadataRoute } from "next";
import { buildRobots } from "@/lib/crawlers";

/** robots.txt：規則集中在 src/lib/crawlers.ts（含依據的官方文件說明） */
export default function robots(): MetadataRoute.Robots {
  return buildRobots();
}

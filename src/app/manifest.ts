import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${SITE.name} ${SITE.nameEn}`,
    short_name: SITE.name,
    description: SITE.description,
    lang: "zh-Hant-TW",
    start_url: "/",
    display: "standalone",
    background_color: "#040a1d",
    theme_color: "#050d24",
    icons: [{ src: "/icon.png", sizes: "512x512", type: "image/png" }],
  };
}

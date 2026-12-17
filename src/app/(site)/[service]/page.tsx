import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { ServicePage } from "@/components/ServicePage";
import { getSiteData } from "@/lib/cms/site-data";
import { LEGACY_SERVICE_REDIRECTS } from "@/lib/cms/services-v2";
import { pageMeta } from "@/lib/cms/view";

export const revalidate = 60;
export const dynamicParams = true;

export async function generateStaticParams() {
  return (await getSiteData()).services.map((s) => ({ service: s.slug }));
}

export async function generateMetadata({ params }: PageProps<"/[service]">): Promise<Metadata> {
  const { service: slug } = await params;
  const data = await getSiteData();
  const s = data.services.find((x) => x.slug === slug);
  if (!s) return {};
  return pageMeta(data, s.path, s.title, s.short, s.seo);
}

export default async function ServiceRoute({ params }: PageProps<"/[service]">) {
  const { service: slug } = await params;
  const data = await getSiteData();
  const s = data.services.find((x) => x.slug === slug);
  if (!s) {
    const target = LEGACY_SERVICE_REDIRECTS[slug];
    if (target && data.services.some((x) => x.path === target)) permanentRedirect(target);
    notFound();
  }
  return <ServicePage service={s} data={data} />;
}

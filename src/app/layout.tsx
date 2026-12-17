import type { Metadata, Viewport } from "next";
import { SITE } from "@/lib/site";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  applicationName: SITE.name,
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#050d24",
};

/** 根版面：官網（app/(site)）與 CMS 後台（app/admin）各自有自己的版面 */
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang={SITE.locale}>
      <body>{children}</body>
    </html>
  );
}

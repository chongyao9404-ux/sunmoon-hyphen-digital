import type { SVGProps } from "react";

/** 線條圖示（金色描邊，搭配深藍背景）。 */
const PATHS: Record<string, React.ReactNode> = {
  ai: (
    <>
      <path d="M12 3l1.6 4.4L18 9l-4.4 1.6L12 15l-1.6-4.4L6 9l4.4-1.6z" />
      <path d="M18.5 14.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z" />
      <path d="M5 16.5l.6 1.4 1.4.6-1.4.6L5 20.5l-.6-1.4L3 18.5l1.4-.6z" />
    </>
  ),
  consulting: (
    <>
      <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />
      <path d="M14 6l3-3 3 3M17 3v7" />
    </>
  ),
  research: (
    <>
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="M15.5 15.5L21 21M7.5 12.5v-2M10.5 12.5V8M13.5 12.5v-3" />
    </>
  ),
  design: (
    <>
      <rect x="3" y="4" width="18" height="14" rx="2" />
      <path d="M3 14l5-5 4 4 3-3 6 6M8 21h8" />
      <circle cx="16" cy="8.5" r="1.5" />
    </>
  ),
  performance: (
    <>
      <path d="M3 3v18h18" />
      <path d="M7 15l4-4 3 3 6-7" />
      <path d="M16 7h4v4" />
    </>
  ),
  brand: (
    <>
      <path d="M12 2l2.6 6.3L21 9l-5 4.4L17.5 20 12 16.6 6.5 20 8 13.4 3 9l6.4-.7z" />
    </>
  ),
  store: (
    <>
      <path d="M3 9l1.5-5h15L21 9M3 9h18M3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0" />
      <path d="M5 12v8h14v-8M10 20v-5h4v5" />
    </>
  ),
  temple: (
    <>
      <path d="M2 8c4 0 6-3 10-5 4 2 6 5 10 5M4 8l1 3h14l1-3" />
      <path d="M6 11v9M18 11v9M10 20v-5h4v5M3 20h18" />
    </>
  ),
  wellness: (
    <>
      <path d="M12 21c-5-3-8-6.5-8-10.5A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 8 3.5c0 4-3 7.5-8 10.5z" />
      <path d="M9 12h2l1-2 1.5 4 1-2H16" />
    </>
  ),
  studio: (
    <>
      <rect x="3" y="4" width="18" height="12" rx="1.5" />
      <path d="M8 20h8M12 16v4M7 12l3-3 2 2 4-4" />
    </>
  ),
  company: (
    <>
      <path d="M4 21V5l8-3v19M12 9l8 3v9M2 21h20" />
      <path d="M7 8h2M7 12h2M7 16h2M15 14h2M15 17h2" />
    </>
  ),
  phone: (
    <path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z" />
  ),
  check: <path d="M4 12.5l5 5L20 6.5" />,
  arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
  shield: (
    <>
      <path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" />
      <path d="M8.5 12l2.5 2.5 4.5-5" />
    </>
  ),
  chat: (
    <>
      <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.4-4.6A8 8 0 1 1 21 12z" />
      <path d="M8.5 12h.01M12 12h.01M15.5 12h.01" />
    </>
  ),
  video: (
    <>
      <rect x="3" y="5" width="13" height="14" rx="2" />
      <path d="M16 10l5-3v10l-5-3z" />
      <path d="M8 9.5v5l4-2.5z" />
    </>
  ),
  social: (
    <>
      <path d="M3 11v2a1 1 0 0 0 1 1h2l5 4V6L6 10H4a1 1 0 0 0-1 1z" />
      <path d="M15 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11" />
    </>
  ),
  pin: (
    <>
      <path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z" />
      <circle cx="12" cy="9.5" r="2.5" />
    </>
  ),
};

export type IconName = keyof typeof PATHS;

export function Icon({ name, ...props }: { name: IconName } & SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      {PATHS[name]}
    </svg>
  );
}

/** LINE 標誌形狀（白底按鈕上使用 LINE 綠） */
export function LineGlyph(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
      <rect width="24" height="24" rx="6" fill="#06C755" />
      <path
        fill="#fff"
        d="M12 5.2c-4.1 0-7.4 2.7-7.4 6 0 3 2.6 5.4 6.1 5.9.2 0 .6.2.7.4.1.2 0 .6 0 .8l-.1.6c0 .2-.2.7.6.4.8-.3 4.3-2.5 5.9-4.4 1.1-1.2 1.6-2.4 1.6-3.7 0-3.3-3.3-6-7.4-6z"
      />
      <path
        fill="#06C755"
        d="M8.4 13h-1.6V9.9a.4.4 0 0 0-.8 0v3.5c0 .2.2.4.4.4h2a.4.4 0 0 0 0-.8zm1.2-3.5a.4.4 0 0 0-.4.4v3.5a.4.4 0 0 0 .8 0V9.9a.4.4 0 0 0-.4-.4zm4.5 0a.4.4 0 0 0-.4.4v2.2l-1.8-2.4a.4.4 0 0 0-.7.2v3.5a.4.4 0 0 0 .8 0v-2.2l1.8 2.4c.1.1.2.2.3.2h.1c.2 0 .3-.2.3-.4V9.9a.4.4 0 0 0-.4-.4zm3.1 2.2a.4.4 0 0 0 0-.8h-1.6v-.6h1.6a.4.4 0 0 0 0-.8h-2c-.2 0-.4.2-.4.4v3.5c0 .2.2.4.4.4h2a.4.4 0 0 0 0-.8h-1.6v-.6h1.6z"
      />
    </svg>
  );
}

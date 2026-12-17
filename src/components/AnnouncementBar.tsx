import Link from "next/link";
import type { AnnouncementView } from "@/lib/cms/site-data";

/** 網站公告列（後台「網站公告」管理，可設定顯示期間） */
export function AnnouncementBar({ items }: { items: AnnouncementView[] }) {
  if (!items.length) return null;
  return (
    <div className="announce-wrap" role="region" aria-label="網站公告">
      {items.map((a) => (
        <p key={a.id} className={`announce announce-${a.tone}`}>
          <span>{a.text}</span>
          {a.href && a.linkLabel ? (
            /^https?:\/\//.test(a.href) ? (
              <a href={a.href} target="_blank" rel="noopener noreferrer">
                {a.linkLabel} →
              </a>
            ) : (
              <Link href={a.href}>{a.linkLabel} →</Link>
            )
          ) : null}
        </p>
      ))}
    </div>
  );
}

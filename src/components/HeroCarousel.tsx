"use client";

import { Children, useEffect, useState, type ReactNode } from "react";

/** 首頁主視覺輪播：每 7 秒切換，滑鼠停留或鍵盤聚焦時暫停；系統設定減少動態時不自動播放 */
export function HeroCarousel({ children, labels }: { children: ReactNode; labels: string[] }) {
  const slides = Children.toArray(children);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || slides.length < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = window.setInterval(() => setIndex((i) => (i + 1) % slides.length), 7000);
    return () => window.clearInterval(t);
  }, [paused, slides.length]);

  return (
    <div
      className="hero-carousel"
      aria-roledescription="輪播"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      {slides.map((s, i) => (
        <div key={i} className="hero-slide" hidden={i !== index} aria-roledescription="投影片" aria-label={`${i + 1} / ${slides.length}`}>
          {s}
        </div>
      ))}
      <div className="hero-dots" role="group" aria-label="切換主視覺">
        {slides.map((_, i) => (
          <button key={i} type="button" aria-label={`第 ${i + 1} 則：${labels[i] ?? ""}`} aria-current={i === index} onClick={() => setIndex(i)} />
        ))}
      </div>
    </div>
  );
}

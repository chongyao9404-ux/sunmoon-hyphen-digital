import Image from "next/image";
import emblem from "../../public/brand/logo-emblem.png";
import wordmark from "../../public/brand/logo-wordmark.png";
import full from "../../public/brand/logo-full.png";

/**
 * 品牌 Logo：全部取自官方 Logo 原始檔的去背版本（未重新繪製）。
 * - LogoHorizontal：導覽列／頁尾用（太陽月亮標誌 + 中英文字標）
 * - LogoFull：首頁主視覺用（原始直式完整 Logo，含標語）
 * 尺寸只用高度控制，寬度依原始比例自動計算，避免變形。
 */
export function LogoHorizontal({ className = "", priority = false }: { className?: string; priority?: boolean }) {
  return (
    <span className={`logo-h ${className}`}>
      <Image src={emblem} alt="" className="logo-h-emblem" priority={priority} sizes="72px" />
      <Image src={wordmark} alt="日月數位行銷 SUNMOON DIGITAL" className="logo-h-word" priority={priority} sizes="200px" />
    </span>
  );
}

export function LogoFull({ className = "" }: { className?: string }) {
  return (
    <Image
      src={full}
      alt="日月數位行銷 SUNMOON DIGITAL 品牌標誌：金色太陽與銀色月亮，標語「讓品牌發光・讓世界看見」"
      className={className}
      priority
      sizes="(max-width: 900px) 78vw, 460px"
    />
  );
}

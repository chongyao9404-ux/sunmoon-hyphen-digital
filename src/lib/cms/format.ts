/** 固定格式的台灣時間（伺服器與瀏覽器輸出一致，避免畫面閃爍與 hydration 錯誤） */
export function fmtTaipei(input: string | Date | null | undefined): string {
  if (!input) return "";
  const d = new Date(new Date(input).getTime() + 8 * 3600 * 1000);
  if (Number.isNaN(d.getTime())) return "";
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getUTCFullYear()}/${p(d.getUTCMonth() + 1)}/${p(d.getUTCDate())} ${p(d.getUTCHours())}:${p(d.getUTCMinutes())}`;
}

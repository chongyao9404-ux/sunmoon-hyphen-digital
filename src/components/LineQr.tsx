import QRCode from "qrcode";

/**
 * 依目前設定的 LINE 連結在建置時產生 QR Code（SVG），更換連結後重新部署即會更新，不需手動換圖。
 */
export async function LineQr({ url, label }: { url: string; label: string }) {
  const svg = await QRCode.toString(url, {
    type: "svg",
    errorCorrectionLevel: "M",
    margin: 1,
    color: { dark: "#061230", light: "#ffffff" },
  });
  return <div className="qr-code" role="img" aria-label={`${label} QR Code`} dangerouslySetInnerHTML={{ __html: svg }} />;
}

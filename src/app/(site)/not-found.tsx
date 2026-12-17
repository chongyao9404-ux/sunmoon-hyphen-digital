import Link from "next/link";

export default function NotFound() {
  return (
    <section className="page-hero">
      <div className="hero-deco" aria-hidden="true" />
      <div className="container">
        <p className="kicker">404</p>
        <h1>找不到這個頁面</h1>
        <p className="page-lead">頁面可能已移動或不存在。您可以回到首頁，或直接與我們聯繫。</p>
        <div className="btn-row">
          <Link href="/" className="btn btn-gold">
            回到首頁
          </Link>
          <Link href="/contact" className="btn btn-ghost">
            聯絡我們
          </Link>
        </div>
      </div>
    </section>
  );
}

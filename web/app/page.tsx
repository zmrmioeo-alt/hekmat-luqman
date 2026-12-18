import Link from "next/link";

const futureAreas = [
  ["مطالعه و مرور", "یادداشت‌ها و مسیر مرور آیات"],
  ["رقابت‌های قرآنی", "آزمون‌ها و رقابت‌های آموزشی"],
  ["جامعه MMD", "فضای گفت‌وگو و همراهی اعضا"]
];

export default function HomePage() {
  return (
    <main className="site-shell">
      <header className="topbar">
        <Link className="brand" href="/">MMD <span>جامعه قرآنی</span></Link>
        <nav aria-label="ناوبری اصلی"><Link href="/quran/luqman">سوره لقمان</Link></nav>
        <span className="phase-label">نسخه پایه</span>
      </header>
      <section className="hero">
        <div className="hero-orbit" aria-hidden="true">۞</div>
        <p className="eyebrow">یادگیری · تدبر · همراهی</p>
        <h1>به دنیای <em>MMD</em> خوش آمدی</h1>
        <p className="hero-copy">یک فضای فارسی برای آشنایی عمیق‌تر با سوره مبارکه لقمان؛ از متن قرآن و تلاوت تا یادگیری و رقابت‌های سالم.</p>
        <div className="hero-actions">
          <Link className="button button-primary" href="/quran/luqman">ورود به سوره لقمان</Link>
        </div>
        <div className="hero-note">متن قرآن و ترجمه با ذکر منبع · تجربه راست‌چین و سازگار با موبایل</div>
      </section>
      <section className="content-section">
        <div className="section-heading">
          <p className="eyebrow">نقشه راه MMD</p>
          <h2>یادگیری در کنار یکدیگر</h2>
        </div>
        <div className="feature-grid">
          <Link className="feature-card" href="/quran/luqman">
            <span className="feature-number">۰۱ · فعال</span>
            <h3>قرآن و تلاوت</h3>
            <p>خواندن آیات، ترجمه، جست‌وجو و شنیدن تلاوت</p>
            <span className="feature-arrow" aria-hidden="true">←</span>
          </Link>
          {futureAreas.map(([title, description], index) => (
            <div className="feature-card feature-pending" aria-disabled="true" key={title}>
              <span className="feature-number">۰{index + 2} · در برنامه توسعه</span>
              <h3>{title}</h3>
              <p>{description}</p>
            </div>
          ))}
        </div>
      </section>
      <footer className="footer"><strong>MMD</strong><span>نسخه در حال توسعه · محتوای قرآنی با ارجاع به منابع</span></footer>
    </main>
  );
}

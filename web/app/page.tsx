import Link from "next/link";

const features = [
  ["قرآن و تلاوت", "خواندن آیات، ترجمه و شنیدن تلاوت", "/quran/luqman"],
  ["یادگیری و مطالعه", "یادداشت‌ها و مسیر مرور آیات", "/study"],
  ["رقابت‌های قرآنی", "آزمون‌ها و رقابت‌های آموزشی", "/competitions"],
  ["جامعه MMD", "فضای گفت‌وگو و همراهی اعضا", "/community"]
];

export default function HomePage() {
  return (
    <main className="site-shell">
      <header className="topbar">
        <Link className="brand" href="/">MMD <span>جامعه قرآنی</span></Link>
        <nav aria-label="ناوبری اصلی">
          <Link href="/quran/luqman">سوره لقمان</Link>
          <Link href="/study">مطالعه</Link>
          <Link href="/competitions">رقابت‌ها</Link>
        </nav>
        <span className="phase-label">نسخه پایه</span>
      </header>
      <section className="hero">
        <div className="hero-orbit" aria-hidden="true">۞</div>
        <p className="eyebrow">یادگیری · تدبر · همراهی</p>
        <h1>به دنیای <em>MMD</em> خوش آمدی</h1>
        <p className="hero-copy">یک فضای فارسی برای آشنایی عمیق‌تر با سوره مبارکه لقمان؛ از متن قرآن و تلاوت تا یادگیری و رقابت‌های سالم.</p>
        <div className="hero-actions">
          <Link className="button button-primary" href="/quran/luqman">ورود به سوره لقمان</Link>
          <Link className="button button-secondary" href="/study">شروع مطالعه</Link>
        </div>
        <div className="hero-note">متن قرآن و ترجمه با ذکر منبع · تجربه راست‌چین و سازگار با موبایل</div>
      </section>
      <section className="content-section">
        <div className="section-heading">
          <p className="eyebrow">فضاهای MMD</p>
          <h2>یادگیری در کنار یکدیگر</h2>
        </div>
        <div className="feature-grid">
          {features.map(([title, description, href], index) => (
            <Link className="feature-card" href={href} key={title}>
              <span className="feature-number">۰{index + 1}</span>
              <h3>{title}</h3>
              <p>{description}</p>
              <span className="feature-arrow" aria-hidden="true">←</span>
            </Link>
          ))}
        </div>
      </section>
      <footer className="footer"><strong>MMD</strong><span>نسخه در حال توسعه · محتوای قرآنی با ارجاع به منابع</span></footer>
    </main>
  );
}

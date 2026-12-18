"use client";

import Link from "next/link";

export default function CommunityHub() {
  return (
    <main className="hub-shell quran-home">
      <header className="hub-topbar">
        <div>
          <p className="hub-eyebrow">MMD · QURAN SPACE</p>
          <h1>فضای قرآنی MMD</h1>
        </div>
        <span className="hub-online-dot">متن · ترجمه · تلاوت</span>
      </header>

      <section className="hub-welcome quran-welcome">
        <div>
          <p className="hub-eyebrow">یادگیری · تدبر · تلاوت</p>
          <h2>قرآن را بخوان، بشنو و بهتر درک کن</h2>
          <p>فضایی ساده و متمرکز برای مطالعهٔ سورهٔ مبارکهٔ لقمان، شنیدن تلاوت و خواندن ترجمهٔ فارسی آیات.</p>
          <div className="hub-welcome-actions">
            <Link href="/quran/luqman">ورود به صفحهٔ قرآن ←</Link>
          </div>
        </div>
        <div className="hub-welcome-symbol" aria-hidden="true">۞</div>
      </section>

      <section className="quran-entry-grid" aria-label="بخش‌های قرآنی">
        <Link className="quran-entry-card" href="/quran/luqman#text">
          <span className="quran-entry-icon">۞</span>
          <small>مطالعه</small>
          <strong>متن آیات</strong>
          <p>متن عربی سوره لقمان همراه با شماره‌گذاری آیات و نشانک.</p>
          <b>مشاهده آیات ←</b>
        </Link>
        <Link className="quran-entry-card" href="/quran/luqman#audio">
          <span className="quran-entry-icon">♫</span>
          <small>شنیدن</small>
          <strong>پخش صوت</strong>
          <p>انتخاب قاری، پخش آیه‌ای یا پیوسته، توقف و تکرار تلاوت.</p>
          <b>رفتن به پخش صوت ←</b>
        </Link>
        <Link className="quran-entry-card" href="/quran/luqman#translation">
          <span className="quran-entry-icon">آ</span>
          <small>فهم معنا</small>
          <strong>ترجمهٔ فارسی</strong>
          <p>ترجمهٔ آیه‌به‌آیه برای مطالعهٔ آرام و پیوسته.</p>
          <b>خواندن ترجمه ←</b>
        </Link>
      </section>

      <section className="quran-home-note">
        <span>سورهٔ مبارکهٔ لقمان</span>
        <strong>۳۴ آیه · متن عربی · ترجمهٔ فارسی · تلاوت صوتی</strong>
        <p>در این نسخه، محتوای قرآنی در اولویت است و بخش‌های چت، گفت‌وگو و شبکهٔ اجتماعی در پلتفرم وجود ندارند.</p>
      </section>
      <style jsx global>{`
        .quran-home{max-width:1180px;margin:0 auto;padding:clamp(18px,4vw,42px)}
        .quran-home .hub-topbar{margin-bottom:26px}
        .quran-welcome{min-height:260px;align-items:center}
        .quran-welcome .hub-welcome-actions a{display:inline-flex;align-items:center;text-decoration:none;border-radius:14px;padding:13px 18px;background:#174b3e;color:#fff;font-weight:800}
        .quran-entry-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px;margin:22px 0}
        .quran-entry-card{display:flex;flex-direction:column;gap:10px;min-height:220px;padding:22px;border:1px solid rgba(23,75,62,.13);border-radius:22px;background:#fff;color:#203b32;text-decoration:none;box-shadow:0 12px 30px rgba(20,50,35,.05);transition:transform .2s,box-shadow .2s}
        .quran-entry-card:hover{transform:translateY(-3px);box-shadow:0 18px 38px rgba(20,50,35,.1)}
        .quran-entry-icon{display:grid;place-items:center;width:44px;height:44px;border-radius:14px;background:#e8f1e9;color:#174b3e;font-size:25px}
        .quran-entry-card small{color:#7b8b7e}.quran-entry-card strong{font-size:21px}.quran-entry-card p{margin:0;color:#6b786f;line-height:1.9;flex:1}.quran-entry-card>b{color:#1b614b}
        .quran-home-note{padding:20px 24px;border-radius:20px;background:#f0f4eb;color:#345344;display:grid;gap:8px}
        .quran-home-note span{font-size:13px;color:#748477}.quran-home-note p{margin:0;line-height:1.8}
        @media(max-width:760px){.quran-entry-grid{grid-template-columns:1fr}.quran-entry-card{min-height:170px}.quran-welcome{min-height:unset}}
      `}</style>
    </main>
  );
}

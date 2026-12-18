import Link from "next/link";

const latestApk = "https://github.com/zmrmioeo-alt/hekmat-luqman/releases/latest/download/MMD-Quran-latest.apk";

export default function InstallPage() {
  return (
    <main className="hub-shell" style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: 20 }}>
      <section className="hub-profile-form" style={{ width: "min(100%, 560px)" }}>
        <p className="hub-eyebrow">MMD / ANDROID</p>
        <h1 style={{ marginTop: 0 }}>نسخه اندروید جامعه قرآنی MMD</h1>
        <p style={{ color: "var(--muted)", lineHeight: 2 }}>پس از انتشار موفق هر نسخه از سایت، فایل APK تازه به‌صورت خودکار ساخته و در این نشانی قرار می‌گیرد.</p>
        <a className="hub-primary" style={{ display: "inline-flex", textDecoration: "none", marginTop: 12 }} href={latestApk}>دریافت آخرین فایل APK</a>
        <p style={{ color: "var(--muted)", fontSize: 11, marginTop: 18 }}>برای نصب به‌روزرسانی، اندروید ممکن است اجازه نصب برنامه از این منبع را درخواست کند. نسخه جدید باید با همان امضای نسخه قبلی ساخته شده باشد.</p>
        <Link href="/" style={{ color: "var(--gold)", display: "inline-block", marginTop: 12 }}>بازگشت به برنامه</Link>
      </section>
    </main>
  );
}

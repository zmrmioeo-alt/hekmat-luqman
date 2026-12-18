/* eslint-disable react-hooks/set-state-in-effect -- intentional localStorage bookmark hydration */
"use client";

import Link from "next/link";

import { useEffect, useMemo, useRef, useState } from "react";
import quranData from "../../../quran-data.json";

type Verse = { numberInSurah: number; globalNumber: number; arabic: string; translation: string };
const verses = (quranData as { verses: Verse[] }).verses;
const audioUrl = (n: number) => `https://everyayah.com/data/Alafasy_128kbps/031${String(n).padStart(3, "0")}.mp3`;

export default function LuqmanReader() {
  const [query, setQuery] = useState("");
  const [fontSize, setFontSize] = useState(30);
  const [bookmarks, setBookmarks] = useState<number[]>([]);
  const [bookmarksLoaded, setBookmarksLoaded] = useState(false);
  const [activeVerse, setActiveVerse] = useState<number | null>(null);
  const [playingAll, setPlayingAll] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("mmd-luqman-bookmarks");
      if (saved) {
        const parsed: unknown = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.every(n => Number.isInteger(n) && n >= 1 && n <= 34)) setBookmarks(parsed);
      }
    } catch { /* Local storage may be disabled; bookmarks remain available for this session. */ }
    setBookmarksLoaded(true);
  }, []);

  useEffect(() => {
    if (bookmarksLoaded) {
      try { window.localStorage.setItem("mmd-luqman-bookmarks", JSON.stringify(bookmarks)); }
      catch { /* Continue without persistence when storage is unavailable. */ }
    }
  }, [bookmarks, bookmarksLoaded]);

  const visibleVerses = useMemo(() => {
    const term = query.trim();
    if (!term) return verses;
    return verses.filter(v => String(v.numberInSurah).includes(term) || v.arabic.includes(term) || v.translation.includes(term));
  }, [query]);

  function playVerse(number: number) {
    const audio = audioRef.current;
    if (!audio) return;
    setActiveVerse(number);
    setPlayingAll(false);
    audio.src = audioUrl(number);
    void audio.play().catch(() => setActiveVerse(null));
  }

  function playSequence(number: number) {
    const audio = audioRef.current;
    if (!audio) return;
    setActiveVerse(number);
    setPlayingAll(true);
    audio.src = audioUrl(number);
    void audio.play().catch(() => setPlayingAll(false));
  }

  function handleEnded() {
    if (!playingAll || activeVerse === null) return;
    if (activeVerse < 34) playSequence(activeVerse + 1);
    else { setPlayingAll(false); setActiveVerse(null); }
  }

  function toggleBookmark(number: number) {
    setBookmarks(current => current.includes(number) ? current.filter(n => n !== number) : [...current, number].sort((a,b) => a-b));
  }

  return (
    <main className="reader-shell">
      <header className="reader-topbar">
        <Link className="brand" href="/">MMD <span>قرآن و تلاوت</span></Link>
        <Link className="back-link" href="/">بازگشت به خانه</Link>
      </header>
      <section className="reader-intro">
        <p className="eyebrow">سوره سی‌ویکم قرآن کریم</p>
        <h1>سوره مبارکه <em>لقمان</em></h1>
        <p>۳۴ آیه · متن عربی عثمانی · ترجمه فارسی با ذکر منبع</p>
      </section>
      <section className="reader-panel" aria-label="ابزارهای مطالعه">
        <div className="reader-tools">
          <label className="search-field">
            <span className="sr-only">جست‌وجو در آیات</span>
            <input value={query} onChange={e => setQuery(e.target.value)} placeholder="جست‌وجو در متن عربی، ترجمه یا شماره آیه…" />
          </label>
          <div className="font-tools">
            <button type="button" onClick={() => setFontSize(v => Math.max(22, v - 2))} aria-label="کوچک کردن متن">A−</button>
            <span>اندازه متن</span>
            <button type="button" onClick={() => setFontSize(v => Math.min(46, v + 2))} aria-label="بزرگ کردن متن">A+</button>
          </div>
        </div>
        <div className="audio-player">
          <div><strong>تلاوت مشاری العفاسی</strong><small>پخش آیه انتخاب‌شده یا ادامه سوره</small></div>
          <audio ref={audioRef} controls preload="none" onEnded={handleEnded} aria-label="پخش تلاوت آیات" />
          <div className="audio-actions">
            <button type="button" onClick={() => playSequence(1)}>پخش سوره از ابتدا</button>
            <button type="button" onClick={() => { audioRef.current?.pause(); setPlayingAll(false); }}>توقف ادامه خودکار</button>
          </div>
        </div>
        <div className="reader-status" aria-live="polite">
          {activeVerse ? `در حال پخش آیه ${activeVerse}` : "برای شنیدن هر آیه، گزینه تلاوت همان آیه را انتخاب کن."}
          <span>{bookmarks.length} نشانک در این مرورگر</span>
        </div>
      </section>
      <section className="verses-list" aria-label="آیات سوره لقمان">
        {visibleVerses.map(verse => (
          <article className={activeVerse === verse.numberInSurah ? "verse-card verse-active" : "verse-card"} key={verse.numberInSurah} id={`verse-${verse.numberInSurah}`}>
            <div className="verse-meta"><span>آیه {verse.numberInSurah}</span><span>شماره در قرآن: {verse.globalNumber}</span></div>
            <p className="arabic-text" style={{ fontSize }}>{verse.arabic}</p>
            <p className="translation-text">{verse.translation}</p>
            <div className="verse-actions">
              <button type="button" onClick={() => playVerse(verse.numberInSurah)}>▶ تلاوت آیه</button>
              <button type="button" onClick={() => toggleBookmark(verse.numberInSurah)} aria-pressed={bookmarks.includes(verse.numberInSurah)}>
                {bookmarks.includes(verse.numberInSurah) ? "★ نشان‌شده" : "☆ نشانک"}
              </button>
              <button type="button" onClick={() => navigator.clipboard?.writeText(verse.arabic + "\n" + verse.translation)}>کپی آیه</button>
            </div>
          </article>
        ))}
        {visibleVerses.length === 0 && <p className="empty-state">آیه‌ای با این عبارت پیدا نشد.</p>}
      </section>
      <footer className="reader-sources">
        <strong>منابع و انتساب</strong>
        <p>متن عربی: متن عثمانی قرآن، منبع Tanzil (از طریق quran-json). ترجمه فارسی: QuranEnc، ترجمه مرکز ترجمه روواد، نسخه ۱.۱.۳.</p>
        <p>صوت: EveryAyah، قاری مشاری العفاسی. شرایط مجوز و استفاده عمومی از صوت باید پیش از انتشار نهایی بررسی شود.</p>
        <p>نشانک‌های این نسخه فقط در همین مرورگر نگهداری می‌شوند و هنوز به حساب کاربری متصل نیستند.</p>
      </footer>
    </main>
  );
}

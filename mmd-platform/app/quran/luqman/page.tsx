/* eslint-disable react-hooks/set-state-in-effect -- intentional localStorage bookmark hydration */
"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type SyntheticEvent } from "react";
import quranData from "../../../quran-data.json";

type Verse = { numberInSurah: number; globalNumber: number; arabic: string; translation: string };
const verses = (quranData as { verses: Verse[] }).verses;
const reciters = [
  { id: "Alafasy_128kbps", name: "مشاری العفاسی · کیفیت ۱۲۸" },
  { id: "Husary_128kbps", name: "محمود خلیل الحصری · کیفیت ۱۲۸" },
  { id: "Ghamadi_40kbps", name: "سعد الغامدی · کیفیت ۴۰" }
];
const audioUrl = (reciter: string, n: number) => "https://everyayah.com/data/" + reciter + "/031" + String(n).padStart(3, "0") + ".mp3";
const mirrorAudioUrl = (n: number) => "https://the-quran-project.github.io/Quran-Audio/Data/1/31_" + n + ".mp3";

export default function LuqmanReader() {
  const [section, setSection] = useState<"text" | "audio" | "translation">("text");
  const [query, setQuery] = useState("");
  const [fontSize, setFontSize] = useState(30);
  const [bookmarks, setBookmarks] = useState<number[]>([]);
  const [bookmarksLoaded, setBookmarksLoaded] = useState(false);
  const [showBookmarksOnly, setShowBookmarksOnly] = useState(false);
  const [lastReadVerse, setLastReadVerse] = useState(1);
  const [activeVerse, setActiveVerse] = useState<number | null>(null);
  const [pendingVerse, setPendingVerse] = useState<number | null>(null);
  const [playingAll, setPlayingAll] = useState(false);
  const [repeatVerse, setRepeatVerse] = useState(false);
  const [reciter, setReciter] = useState(reciters[0].id);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [audioError, setAudioError] = useState("");
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    const hash = window.location.hash.replace("#", "");
    if (hash === "audio" || hash === "translation" || hash === "text") setSection(hash);
    try {
      const savedPosition = Number(window.localStorage.getItem("mmd-luqman-last-verse"));
      if (Number.isInteger(savedPosition) && savedPosition >= 1 && savedPosition <= 34) setLastReadVerse(savedPosition);
      const saved = window.localStorage.getItem("mmd-luqman-bookmarks");
      if (saved) {
        const parsed: unknown = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.every(n => Number.isInteger(n) && n >= 1 && n <= 34)) setBookmarks(parsed);
      }
    } catch { /* Continue without saved bookmarks. */ }
    setBookmarksLoaded(true);
  }, []);

  useEffect(() => {
    if (bookmarksLoaded) {
      try { window.localStorage.setItem("mmd-luqman-bookmarks", JSON.stringify(bookmarks)); }
      catch { /* Continue without storage. */ }
    }
  }, [bookmarks, bookmarksLoaded]);

  useEffect(() => {
    if (activeVerse !== null) document.getElementById("verse-" + activeVerse)?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [activeVerse]);

  const visibleVerses = useMemo(() => {
    const term = query.trim();
    let result = verses;
    if (showBookmarksOnly) result = result.filter(v => bookmarks.includes(v.numberInSurah));
    if (!term) return result;
    return result.filter(v => String(v.numberInSurah).includes(term) || v.arabic.includes(term) || v.translation.includes(term));
  }, [query, showBookmarksOnly, bookmarks]);

  function startVerse(number: number, sequence: boolean) {
    const audio = audioRef.current;
    if (!audio) return;
    audio.dataset.fallbackTried = "";
    setAudioError("");
    setActiveVerse(number);
    setPlayingAll(sequence);
    audio.playbackRate = playbackRate;
    audio.src = audioUrl(reciter, number);
    audio.load();
    void audio.play().catch(() => setAudioError("پخش شروع نشد؛ اتصال اینترنت را بررسی کن و دوباره بزن."));
  }

  useEffect(() => {
    if (audioRef.current) audioRef.current.playbackRate = playbackRate;
  }, [playbackRate]);

  useEffect(() => {
    if (activeVerse !== null && audioRef.current && !audioRef.current.paused) startVerse(activeVerse, playingAll);
    // Changing the reciter restarts the current verse with the newly selected voice.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reciter]);

  useEffect(() => {
    if (activeVerse !== null) {
      setLastReadVerse(activeVerse);
      try { window.localStorage.setItem("mmd-luqman-last-verse", String(activeVerse)); } catch { /* Continue without storage. */ }
    }
  }, [activeVerse]);

  function handleEnded() {
    if (activeVerse === null) return;
    if (repeatVerse) startVerse(activeVerse, playingAll);
    else if (playingAll && activeVerse < 34) startVerse(activeVerse + 1, true);
    else { setPlayingAll(false); setActiveVerse(null); }
  }

  function handleAudioError(event: SyntheticEvent<HTMLAudioElement>) {
    const audio = event.currentTarget;
    if (!audio.dataset.fallbackTried && reciter === reciters[0].id && activeVerse !== null) {
      audio.dataset.fallbackTried = "yes";
      audio.src = mirrorAudioUrl(activeVerse);
      audio.load();
      void audio.play().catch(() => setAudioError("این فایل صوتی در دسترس نیست؛ اتصال اینترنت را بررسی کن."));
      return;
    }
    setAudioError("پخش صوت از منبع فعلی ممکن نشد. اتصال اینترنت را بررسی کن.");
    setPlayingAll(false);
  }

  useEffect(() => {
    if (section === "audio" && pendingVerse !== null) {
      startVerse(pendingVerse, false);
      setPendingVerse(null);
    }
  }, [section, pendingVerse]);

  function openAudioAtVerse(number: number) {
    setPendingVerse(number);
    selectSection("audio");
  }

  function stopAudio() {
    const audio = audioRef.current;
    if (audio) { audio.pause(); audio.currentTime = 0; }
    setPlayingAll(false); setActiveVerse(null); setAudioError("");
  }

  function toggleBookmark(number: number) {
    setBookmarks(current => current.includes(number) ? current.filter(n => n !== number) : [...current, number].sort((a, b) => a - b));
  }

  function markRead(number: number) {
    const safeNumber = Math.min(34, Math.max(1, number));
    setLastReadVerse(safeNumber);
    try { window.localStorage.setItem("mmd-luqman-last-verse", String(safeNumber)); } catch { /* Continue without storage. */ }
  }

  function selectSection(next: "text" | "audio" | "translation") {
    setSection(next);
    window.history.replaceState(null, "", "#" + next);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <main className="reader-shell">
      <header className="reader-topbar">
        <Link className="brand" href="/">MMD <span>فضای قرآنی</span></Link>
        <Link className="back-link" href="/">بازگشت به بخش اصلی</Link>
      </header>

      <section className="reader-intro">
        <p className="eyebrow">متن · ترجمه · تلاوت</p>
        <h1>سوره مبارکه <em>لقمان</em></h1>
        <p>۳۴ آیه · متن عربی · ترجمهٔ فارسی آیه‌به‌آیه · تلاوت صوتی</p>
        <div className="reading-progress" aria-label={"پیشرفت مطالعه: " + Math.round((lastReadVerse / 34) * 100) + " درصد"}>
          <div className="reading-progress-label"><span>پیشرفت مطالعه</span><strong>{lastReadVerse.toLocaleString("fa-IR")} از ۳۴ آیه · {Math.round((lastReadVerse / 34) * 100).toLocaleString("fa-IR")}٪</strong></div>
          <div className="reading-progress-track"><span style={{ width: ((lastReadVerse / 34) * 100) + "%" }} /></div>
        </div>
      </section>

      <nav className="quran-section-tabs" aria-label="بخش‌های قرآن">
        <button type="button" className={section === "text" ? "active" : ""} onClick={() => selectSection("text")}>متن آیات</button>
        <button type="button" className={section === "audio" ? "active" : ""} onClick={() => selectSection("audio")}>پخش صوت</button>
        <button type="button" className={section === "translation" ? "active" : ""} onClick={() => selectSection("translation")}>ترجمهٔ فارسی</button>
      </nav>

      <section className="reader-panel reader-tools-panel" aria-label="جست‌وجو و تنظیمات">
        <label className="search-field">
          <span className="sr-only">جست‌وجو در آیات</span>
          <input value={query} onChange={e => setQuery(e.target.value)} placeholder="جست‌وجو در متن عربی، ترجمه یا شماره آیه…" />
        </label>
        <div className="font-tools">
          <button type="button" className={showBookmarksOnly ? "bookmark-filter active" : "bookmark-filter"} onClick={() => setShowBookmarksOnly(v => !v)} aria-pressed={showBookmarksOnly}>☆ نشانک‌ها ({bookmarks.length.toLocaleString("fa-IR")})</button>
          <button type="button" className="resume-reading" onClick={() => { setShowBookmarksOnly(false); setQuery(""); selectSection("text"); setActiveVerse(lastReadVerse); }}>ادامه از آیهٔ {lastReadVerse.toLocaleString("fa-IR")}</button>
          <label className="reader-jump-label">رفتن به آیه
            <select defaultValue="" aria-label="انتخاب شماره آیه برای رفتن" onChange={e => { const n = Number(e.target.value); if (n >= 1 && n <= 34) { setShowBookmarksOnly(false); setQuery(""); selectSection("text"); markRead(n); setActiveVerse(n); } e.currentTarget.value = ""; }}>
              <option value="" disabled>انتخاب آیه…</option>
              {verses.map(verse => <option value={verse.numberInSurah} key={verse.numberInSurah}>آیهٔ {verse.numberInSurah.toLocaleString("fa-IR")}</option>)}
            </select>
          </label>
          <button type="button" onClick={() => setFontSize(v => Math.max(22, v - 2))} aria-label="کوچک کردن متن">A−</button>
          <span>اندازه متن</span>
          <button type="button" onClick={() => setFontSize(v => Math.min(46, v + 2))} aria-label="بزرگ کردن متن">A+</button>
        </div>
      </section>

      {section === "audio" && <section className="reader-panel quran-audio-section" id="audio">
        <div className="reader-player-heading">
          <div><span className="reader-live-mark">♫</span><div><strong>پخش صوت تلاوت قرآن</strong><small>پخش یک آیه یا تمام سوره به‌صورت پیوسته</small></div></div>
          <label className="reader-select-label">انتخاب قاری
            <select value={reciter} onChange={e => setReciter(e.target.value)}>
              {reciters.map(item => <option value={item.id} key={item.id}>{item.name}</option>)}
            </select>
          </label>
          <label className="reader-select-label">سرعت پخش
            <select value={playbackRate} onChange={e => setPlaybackRate(Number(e.target.value))}>
              <option value={0.75}>۰٫۷۵× آرام</option>
              <option value={1}>۱× عادی</option>
              <option value={1.25}>۱٫۲۵×</option>
              <option value={1.5}>۱٫۵×</option>
            </select>
          </label>
        </div>
        <audio ref={audioRef} controls preload="none" onEnded={handleEnded} onError={handleAudioError} aria-label="پخش صوت تلاوت قرآن" />
        <div className="reader-player-actions">
          <button type="button" onClick={() => startVerse(Math.max(1, (activeVerse ?? 2) - 1), playingAll)}>آیهٔ قبل</button>
          <button type="button" className="reader-primary-action" onClick={() => startVerse(1, true)}>▶ پخش کل سوره</button>
          <button type="button" onClick={stopAudio}>■ توقف</button>
          <button type="button" onClick={() => startVerse(Math.min(34, (activeVerse ?? 0) + 1), playingAll)}>آیهٔ بعد</button>
          <label className="reader-check"><input type="checkbox" checked={repeatVerse} onChange={e => setRepeatVerse(e.target.checked)} /> تکرار آیه</label>
        </div>
        <div className="reader-status" aria-live="polite">
          <span>{audioError || (activeVerse ? "در حال پخش آیه " + activeVerse.toLocaleString("fa-IR") : "برای شروع، پخش کل سوره یا یکی از آیات را انتخاب کن.")}</span>
          <span>{bookmarks.length.toLocaleString("fa-IR")} نشانک ذخیره‌شده</span>
        </div>
        <div className="quran-audio-list">
          {visibleVerses.map(verse => <article key={verse.numberInSurah} className={activeVerse === verse.numberInSurah ? "quran-audio-row active" : "quran-audio-row"}>
            <span>آیهٔ {verse.numberInSurah.toLocaleString("fa-IR")}</span>
            <p>{verse.arabic}</p>
            <button type="button" onClick={() => startVerse(verse.numberInSurah, false)}>▶ پخش این آیه</button>
          </article>)}
        </div>
      </section>}

      {section === "text" && <section className="verses-list" id="text" aria-label="متن آیات سوره لقمان">
        {visibleVerses.map(verse => <article className={activeVerse === verse.numberInSurah ? "verse-card verse-active" : "verse-card"} key={verse.numberInSurah} id={"verse-" + verse.numberInSurah}>
          <div className="verse-meta"><span>آیه {verse.numberInSurah.toLocaleString("fa-IR")}</span><span>شماره در قرآن: {verse.globalNumber.toLocaleString("fa-IR")}</span></div>
          <p className="arabic-text" style={{ fontSize }}>{verse.arabic}</p>
          <div className="verse-actions">
            <button type="button" onClick={() => openAudioAtVerse(verse.numberInSurah)}>▶ شنیدن آیه</button>
            <button type="button" onClick={() => markRead(verse.numberInSurah)}>{lastReadVerse === verse.numberInSurah ? "✓ آخرین آیهٔ مطالعه‌شده" : "علامت‌گذاری مطالعه"}</button>
            <button type="button" onClick={() => toggleBookmark(verse.numberInSurah)} aria-pressed={bookmarks.includes(verse.numberInSurah)}>{bookmarks.includes(verse.numberInSurah) ? "★ نشان‌شده" : "☆ نشانک"}</button>
          </div>
        </article>)}
        {visibleVerses.length === 0 && <p className="empty-state">{showBookmarksOnly ? "هنوز آیه‌ای را نشانک‌گذاری نکرده‌ای." : "آیه‌ای با این عبارت پیدا نشد."}</p>}
      </section>}

      {section === "translation" && <section className="verses-list quran-translation-section" id="translation" aria-label="ترجمه فارسی آیات سوره لقمان">
        {visibleVerses.map(verse => <article className="verse-card" key={verse.numberInSurah}>
          <div className="verse-meta"><span>آیه {verse.numberInSurah.toLocaleString("fa-IR")}</span><span>شماره در قرآن: {verse.globalNumber.toLocaleString("fa-IR")}</span></div>
          <p className="arabic-text" style={{ fontSize: Math.max(22, fontSize - 3) }}>{verse.arabic}</p>
          <div className="verse-translation"><span>ترجمهٔ فارسی</span><p className="translation-text">{verse.translation}</p></div>
          <div className="verse-actions"><button type="button" onClick={() => openAudioAtVerse(verse.numberInSurah)}>▶ شنیدن این آیه</button><button type="button" onClick={() => markRead(verse.numberInSurah)}>{lastReadVerse === verse.numberInSurah ? "✓ آخرین آیهٔ مطالعه‌شده" : "علامت‌گذاری مطالعه"}</button><button type="button" onClick={() => toggleBookmark(verse.numberInSurah)}>{bookmarks.includes(verse.numberInSurah) ? "★ نشان‌شده" : "☆ نشانک"}</button></div>
        </article>)}
        {visibleVerses.length === 0 && <p className="empty-state">ترجمه‌ای با این عبارت پیدا نشد.</p>}
      </section>}

      <footer className="reader-sources">
        <strong>منابع</strong>
        <p>متن عربی: متن عثمانی قرآن، منبع Tanzil از طریق quran-json. ترجمهٔ فارسی: QuranEnc، ترجمهٔ مرکز ترجمهٔ روواد، نسخهٔ ۱.۱.۳.</p>
        <p>صوت: تلاوت مشاری العفاسی، محمود خلیل الحصری و سعد الغامدی از EveryAyah؛ برای مشاری العفاسی منبع جایگزین نیز در نظر گرفته شده است.</p>
        <p>نشانک‌ها در همین دستگاه ذخیره می‌شوند.</p>
      </footer>

      <style jsx global>{`
        .reading-progress{margin-top:22px;max-width:560px}.reading-progress-label{display:flex;justify-content:space-between;gap:12px;margin-bottom:9px;color:#d7e8d9;font-size:13px}.reading-progress-label strong{color:#b6ed87}.reading-progress-track{height:8px;overflow:hidden;border-radius:20px;background:#ffffff20}.reading-progress-track span{display:block;height:100%;border-radius:20px;background:linear-gradient(90deg,#a4f05b,#d8f6a8);transition:width .3s ease}
        .quran-section-tabs{display:flex;gap:10px;flex-wrap:wrap;margin:20px 0}
        .quran-section-tabs button{border:1px solid rgba(23,75,62,.18);background:#fff;color:#315b49;padding:12px 20px;border-radius:14px;font:inherit;font-weight:800;cursor:pointer}
        .quran-section-tabs button.active{background:#174b3e;color:#fff;border-color:#174b3e}
        .quran-audio-section audio{display:block;width:100%;margin:18px 0}
        .quran-audio-list{display:grid;gap:10px;margin-top:22px}
        .quran-audio-row{display:grid;grid-template-columns:auto 1fr auto;align-items:center;gap:14px;padding:14px;border:1px solid rgba(23,75,62,.12);border-radius:15px;background:#fff}
        .quran-audio-row p{margin:0;font-family:serif;font-size:22px;line-height:1.9;text-align:center}
        .quran-audio-row button{border:0;border-radius:11px;padding:10px 14px;background:#e8f1e9;color:#174b3e;font:inherit;font-weight:700;cursor:pointer}
        .quran-audio-row.active{border-color:#1b7659;background:#f0f7f1}
        .bookmark-filter,.resume-reading{border:1px solid rgba(164,240,91,.25);border-radius:10px;padding:7px 10px;background:#a4f05b0d;color:#d4f8ad;font:inherit;font-size:10px;cursor:pointer}
        .bookmark-filter.active{background:#a4f05b;color:#15200e}
        .resume-reading{background:#a4f05b;color:#15200e;font-weight:800}
        .reader-jump-label{display:flex;align-items:center;gap:7px;color:#d4f8ad;font-size:11px}
        .reader-jump-label select{max-width:125px;border:1px solid rgba(164,240,91,.25);border-radius:10px;padding:8px;background:#172b22;color:#eaf5e9;font:inherit}
        @media(max-width:650px){.quran-audio-row{grid-template-columns:1fr;justify-items:stretch}.quran-audio-row p{text-align:right}.quran-section-tabs button{flex:1;padding:11px 8px}}
      `}</style>
    </main>
  );
}

/* eslint-disable react-hooks/set-state-in-effect -- intentional localStorage hydration after first client render */
"use client";

import Link from "next/link";
import { ChangeEvent, FormEvent, useEffect, useMemo, useState } from "react";

type Profile = { name: string; username: string; bio: string; avatar: string; grade: string };
type Comment = { id: string; name: string; text: string; date: string };
type Post = { id: string; author: string; username: string; avatar: string; body: string; image: string; date: string; likes: string[]; comments: Comment[]; saved: string[] };

const STORE = "mmd-hub-v1";
const starterPosts: Post[] = [
  { id: "welcome-1", author: "جامعه قرآنی MMD", username: "mmd_quran", avatar: "", body: "به فضای تازهٔ جامعه قرآنی خوش آمدید. اینجا می‌توانیم آموخته‌ها، پرسش‌ها و نکته‌های تدبری خودمان را با احترام به اشتراک بگذاریم. 🌿", image: "", date: "امروز", likes: [], comments: [], saved: [] },
  { id: "welcome-2", author: "گروه مطالعه", username: "study_circle", avatar: "", body: "پیشنهاد مطالعه: هنگام خواندن هر آیه، یک نکته که برای زندگی روزمره‌تان کاربرد دارد یادداشت کنید. از سوره لقمان شروع کنیم؟", image: "", date: "امروز", likes: [], comments: [], saved: [] },
  { id: "welcome-3", author: "کتابخانه MMD", username: "mmd_library", avatar: "", body: "در بخش قرآن می‌توانید متن آیات سوره لقمان، ترجمه و تلاوت را کنار هم دنبال کنید.", image: "", date: "امروز", likes: [], comments: [], saved: [] }
];
const readFile = (file: File) => new Promise<string>((resolve, reject) => {
  const reader = new FileReader(); reader.onload = () => resolve(String(reader.result || "")); reader.onerror = reject; reader.readAsDataURL(file);
});
const shortDate = () => new Intl.DateTimeFormat("fa-IR", { month: "short", day: "numeric" }).format(new Date());

export default function CommunityHub() {
  const [tab, setTab] = useState("home");
  const [profile, setProfile] = useState<Profile>({ name: "کاربر MMD", username: "mmd_user", bio: "در مسیر یادگیری، تدبر و همراهی 🌱", avatar: "", grade: "عضو جامعه" });
  const [posts, setPosts] = useState<Post[]>(starterPosts);
  const [hydrated, setHydrated] = useState(false);
  const [query, setQuery] = useState("");
  const [draft, setDraft] = useState("");
  const [draftImage, setDraftImage] = useState("");
  const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>({});
  const [profileMessage, setProfileMessage] = useState("");

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORE);
      if (raw) {
        const data = JSON.parse(raw);
        if (data.profile) setProfile({ ...profile, ...data.profile });
        if (Array.isArray(data.posts)) setPosts(data.posts);
      }
    } catch { /* ignore corrupt local cache */ }
    setHydrated(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (hydrated) localStorage.setItem(STORE, JSON.stringify({ profile, posts }));
  }, [profile, posts, hydrated]);

  const visiblePosts = useMemo(() => posts.filter(p => (p.body + " " + p.author + " " + p.username).toLocaleLowerCase("fa").includes(query.toLocaleLowerCase("fa"))), [posts, query]);
  const myPosts = posts.filter(p => p.username === profile.username);
  const likedCount = posts.filter(p => p.likes.includes(profile.username)).length;

  async function pickImage(e: ChangeEvent<HTMLInputElement>, target: "avatar" | "post") {
    const file = e.target.files?.[0]; if (!file) return;
    if (!file.type.startsWith("image/")) return;
    if (file.size > 2 * 1024 * 1024) { alert("حجم تصویر باید کمتر از ۲ مگابایت باشد."); e.target.value = ""; return; }
    const data = await readFile(file);
    if (target === "avatar") setProfile(p => ({ ...p, avatar: data }));
    else setDraftImage(data);
  }

  function publish(e: FormEvent) {
    e.preventDefault(); if (!draft.trim() && !draftImage) return;
    const post: Post = { id: crypto.randomUUID(), author: profile.name, username: profile.username, avatar: profile.avatar, body: draft.trim(), image: draftImage, date: shortDate(), likes: [], comments: [], saved: [] };
    setPosts(p => [post, ...p]); setDraft(""); setDraftImage(""); setTab("explore");
  }

  function toggleLike(id: string) {
    setPosts(current => current.map(p => p.id !== id ? p : { ...p, likes: p.likes.includes(profile.username) ? p.likes.filter(x => x !== profile.username) : [...p.likes, profile.username] }));
  }
  function toggleSave(id: string) {
    setPosts(current => current.map(p => p.id !== id ? p : { ...p, saved: p.saved.includes(profile.username) ? p.saved.filter(x => x !== profile.username) : [...p.saved, profile.username] }));
  }
  function addComment(e: FormEvent, id: string) {
    e.preventDefault(); const text = (commentDrafts[id] || "").trim(); if (!text) return;
    setPosts(current => current.map(p => p.id !== id ? p : { ...p, comments: [...p.comments, { id: crypto.randomUUID(), name: profile.name, text, date: shortDate() }] }));
    setCommentDrafts(v => ({ ...v, [id]: "" }));
  }
  function saveProfile(e: FormEvent) {
    e.preventDefault(); setProfileMessage("تغییرات پروفایل روی همین دستگاه ذخیره شد."); setTimeout(() => setProfileMessage(""), 3000);
  }

  const avatar = (src: string, name: string, size = "md") => <span className={"hub-avatar " + size}>{src ? <img src={src} alt="" /> : name.slice(0, 1)}</span>;

  return (
    <main className="hub-shell">
      <aside className="hub-sidebar">
        <Link href="/" className="hub-brand"><span className="hub-brand-mark">۞</span><span>MMD<small>QURAN COMMUNITY</small></span></Link>
        <div className="hub-nav-label">فضای اصلی</div>
        <button className={tab === "home" ? "hub-nav active" : "hub-nav"} onClick={() => setTab("home")}><span>⌂</span> خانه</button>
        <button className={tab === "explore" ? "hub-nav active" : "hub-nav"} onClick={() => setTab("explore")}><span>⌕</span> اکسپلور</button>
        <Link className="hub-nav" href="/quran/luqman"><span>۞</span> قرآن و تلاوت</Link>
        <button className={tab === "saved" ? "hub-nav active" : "hub-nav"} onClick={() => setTab("saved")}><span>☆</span> ذخیره‌شده‌ها</button>
        <div className="hub-nav-label">حساب من</div>
        <button className={tab === "profile" ? "hub-nav active" : "hub-nav"} onClick={() => setTab("profile")}><span>◉</span> پروفایل من</button>
        <div className="hub-sidebar-bottom">
          <button className="hub-user-chip" onClick={() => setTab("profile")}>{avatar(profile.avatar, profile.name)}<span><b>{profile.name}</b><small>@{profile.username}</small></span><i>⋯</i></button>
          <div className="hub-local-note">نسخهٔ آزمایشی · ذخیره روی دستگاه</div>
        </div>
      </aside>

      <section className="hub-main">
        <header className="hub-topbar">
          <div><p className="hub-eyebrow">MMD / COMMUNITY</p><h1>{tab === "home" ? "خانه" : tab === "explore" ? "اکسپلور" : tab === "saved" ? "ذخیره‌شده‌ها" : "پروفایل من"}</h1></div>
          <div className="hub-top-actions"><Link className="hub-apk-link" href="/install">دریافت APK</Link><span className="hub-online-dot">فضای جامعه</span><button className="hub-icon-btn" onClick={() => setTab("profile")} aria-label="پروفایل">◉</button></div>
        </header>

        {tab === "home" && <div className="hub-dashboard">
          <section className="hub-welcome">
            <div><p className="hub-eyebrow">یادگیری · تدبر · همراهی</p><h2>سلام، {profile.name} 👋</h2><p>به فضای قرآنی MMD خوش آمدی. اینجا برای آموختن و به اشتراک گذاشتن نکته‌های خوب کنار هم هستیم.</p><div className="hub-welcome-actions"><button onClick={() => setTab("explore")}>رفتن به اکسپلور ←</button><Link href="/quran/luqman">مطالعه سوره لقمان</Link></div></div>
            <div className="hub-welcome-symbol">۞</div>
          </section>
          <section className="hub-quran-feature">
            <div className="hub-quran-feature-copy">
              <span className="hub-quran-kicker">بخش اصلی پلتفرم</span>
              <h2>قرآن را بخوان، بشنو و دنبال کن</h2>
              <p>متن کامل سوره لقمان، ترجمه فارسی آیه‌به‌آیه، تلاوت مشاری العفاسی و پخش پیوسته در یک صفحه.</p>
              <div className="hub-quran-points"><span>۳۴ آیه</span><span>ترجمه فارسی</span><span>پخش آیه‌به‌آیه</span></div>
              <Link href="/quran/luqman" className="hub-quran-open">ورود به قرآن و تلاوت <span>←</span></Link>
            </div>
            <div className="hub-quran-verse" aria-hidden="true"><span>آیهٔ ۱۲ · سورهٔ لقمان</span><strong>وَلَقَدْ آتَيْنَا لُقْمَانَ الْحِكْمَةَ</strong><small>و به‌راستی به لقمان حکمت عطا کردیم.</small></div>
          </section>
          <div className="hub-stat-grid"><article><span>مطالب جامعه</span><b>{posts.length.toLocaleString("fa-IR")}</b><small>پست‌های قابل مشاهده</small></article><article><span>پسندهای من</span><b>{likedCount.toLocaleString("fa-IR")}</b><small>مطالبی که پسندیده‌ام</small></article><article><span>نوشته‌های من</span><b>{myPosts.length.toLocaleString("fa-IR")}</b><small>مشارکت‌های شما</small></article></div>
          <div className="hub-section-head"><div><p className="hub-eyebrow">COMMUNITY FEED</p><h2>تازه‌های جامعه</h2></div><button onClick={() => setTab("explore")}>مشاهده همه ←</button></div>
          <div className="hub-feed">{visiblePosts.slice(0, 2).map(p => <PostCard key={p.id} post={p} me={profile.username} onLike={toggleLike} onSave={toggleSave} comment={commentDrafts[p.id] || ""} setComment={v => setCommentDrafts(x => ({ ...x, [p.id]: v }))} onComment={e => addComment(e, p.id)} avatar={avatar} />)}</div>
        </div>}

        {(tab === "explore" || tab === "saved") && <section className="hub-explore">
          <div className="hub-explore-head"><div><p className="hub-eyebrow">DISCOVER & CONNECT</p><h2>{tab === "saved" ? "مطالب نشان‌شده" : "چیزهای تازه برای کشف"}</h2><p>نکته‌ها، تجربه‌ها و نوشته‌های اعضای جامعه</p></div><label className="hub-search">⌕ <input value={query} onChange={e => setQuery(e.target.value)} placeholder="جست‌وجو در مطالب..." /></label></div>
          {tab === "explore" && <form className="hub-composer" onSubmit={publish}><div className="hub-composer-head">{avatar(profile.avatar, profile.name)}<textarea value={draft} onChange={e => setDraft(e.target.value)} placeholder="چه نکته‌ای دوست داری با جامعه به اشتراک بگذاری؟" rows={2} maxLength={1500} /></div>{draftImage && <div className="hub-draft-image"><img src={draftImage} alt="پیش‌نمایش تصویر پست" /><button type="button" onClick={() => setDraftImage("")}>حذف تصویر</button></div>}<div className="hub-composer-bottom"><label className="hub-attach">▧ تصویر<input type="file" accept="image/*" onChange={e => pickImage(e, "post")} /></label><small>{draft.length.toLocaleString("fa-IR")} / ۱۵۰۰</small><button className="hub-primary" type="submit" disabled={!draft.trim() && !draftImage}>انتشار مطلب</button></div></form>}
          <div className="hub-feed">{(tab === "saved" ? visiblePosts.filter(p => p.saved.includes(profile.username)) : visiblePosts).map(p => <PostCard key={p.id} post={p} me={profile.username} onLike={toggleLike} onSave={toggleSave} comment={commentDrafts[p.id] || ""} setComment={v => setCommentDrafts(x => ({ ...x, [p.id]: v }))} onComment={e => addComment(e, p.id)} avatar={avatar} />)}</div>
          {visiblePosts.length === 0 && <div className="hub-empty">مطلبی پیدا نشد. عبارت دیگری جست‌وجو کن.</div>}
        </section>}

        {tab === "profile" && <section className="hub-profile-page">
          <div className="hub-profile-cover"><span>۞</span></div>
          <div className="hub-profile-card">
            <div className="hub-profile-head">{avatar(profile.avatar, profile.name, "xl")}<div><h2>{profile.name}</h2><span>@{profile.username}</span><p>{profile.bio || "هنوز توضیحی نوشته نشده است."}</p></div></div>
            <div className="hub-profile-stats"><span><b>{myPosts.length}</b> نوشته</span><span><b>{likedCount}</b> پسند من</span><span>{profile.grade}</span></div>
          </div>
          <form className="hub-profile-form" onSubmit={saveProfile}>
            <div className="hub-section-head"><div><p className="hub-eyebrow">PERSONAL ACCOUNT</p><h2>ویرایش حساب کاربری</h2></div></div>
            <label className="hub-photo-picker">{avatar(profile.avatar, profile.name, "lg")}<span><b>تصویر پروفایل</b><small>برای انتخاب عکس از گالری لمس کن · حداکثر ۲ مگابایت</small></span><input type="file" accept="image/jpeg,image/png,image/webp" onChange={e => pickImage(e, "avatar")} /></label>
            {profile.avatar && <button className="hub-remove-photo" type="button" onClick={() => setProfile(p => ({ ...p, avatar: "" }))}>حذف تصویر فعلی</button>}
            <div className="hub-form-grid"><label>نام نمایشی<input value={profile.name} maxLength={50} onChange={e => setProfile(p => ({ ...p, name: e.target.value }))} /></label><label>نام کاربری<input value={profile.username} maxLength={24} onChange={e => setProfile(p => ({ ...p, username: e.target.value.replace(/[^a-zA-Z0-9_]/g, "").toLowerCase() }))} /></label></div>
            <label>درباره من<textarea rows={3} maxLength={180} value={profile.bio} onChange={e => setProfile(p => ({ ...p, bio: e.target.value }))} /></label>
            <label>عنوان یا نقش<select value={profile.grade} onChange={e => setProfile(p => ({ ...p, grade: e.target.value }))}><option>عضو جامعه</option><option>دانش‌آموز</option><option>پژوهشگر قرآن</option><option>مدرس</option></select></label>
            <button className="hub-primary" type="submit">ذخیره تغییرات</button>{profileMessage && <p className="hub-success">{profileMessage}</p>}
            <p className="hub-honest-note">این نسخه فعلاً اطلاعات را در حافظه همین مرورگر نگه می‌دارد. برای حساب واقعی با ورود امن و همگام‌سازی بین دستگاه‌ها، باید پایگاه داده اختصاصی MMD متصل شود.</p>
          </form>
          <div className="hub-section-head"><div><p className="hub-eyebrow">MY POSTS</p><h2>نوشته‌های من</h2></div></div>
          <div className="hub-feed">{myPosts.map(p => <PostCard key={p.id} post={p} me={profile.username} onLike={toggleLike} onSave={toggleSave} comment={commentDrafts[p.id] || ""} setComment={v => setCommentDrafts(x => ({ ...x, [p.id]: v }))} onComment={e => addComment(e, p.id)} avatar={avatar} />)}</div>
        </section>}
      </section>
    </main>
  );
}

function PostCard({ post, me, onLike, onSave, comment, setComment, onComment, avatar }: {
  post: Post; me: string; onLike: (id: string) => void; onSave: (id: string) => void; comment: string; setComment: (v: string) => void; onComment: (e: FormEvent) => void; avatar: (src: string, name: string, size?: string) => React.ReactNode;
}) {
  const liked = post.likes.includes(me), saved = post.saved.includes(me);
  return <article className="hub-post"><header className="hub-post-author">{avatar(post.avatar, post.author)}<div><b>{post.author}</b><small>@{post.username} · {post.date}</small></div><button className="hub-more" aria-label="گزینه‌های بیشتر">⋯</button></header><p className="hub-post-body">{post.body}</p>{post.image && <img className="hub-post-image" src={post.image} alt="تصویر مطلب" />}<div className="hub-post-actions"><button className={liked ? "is-liked" : ""} onClick={() => onLike(post.id)} aria-pressed={liked}>♥ <span>{post.likes.length.toLocaleString("fa-IR")}</span> پسند</button><span>▤ {post.comments.length.toLocaleString("fa-IR")} دیدگاه</span><button className={saved ? "is-saved" : ""} onClick={() => onSave(post.id)}>{saved ? "★ ذخیره‌شده" : "☆ ذخیره"}</button></div>{post.comments.length > 0 && <div className="hub-comments">{post.comments.map(c => <p key={c.id}><b>{c.name}</b> {c.text}</p>)}</div>}<form className="hub-comment-form" onSubmit={onComment}><input value={comment} onChange={e => setComment(e.target.value)} placeholder="دیدگاهت را بنویس..." maxLength={400} /><button type="submit" disabled={!comment.trim()}>ارسال</button></form></article>;
}

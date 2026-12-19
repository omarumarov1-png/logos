import { useEffect, useState } from "react";
import Heb from "../components/Heb";
import Ayah from "../components/Ayah";
import ChapterText from "../components/ChapterText";
import { SurahBanner, Star8, toHeb, Divider } from "../components/Ornaments";
import { loadChapter, loadChapterStats } from "../data";
import { setLastRead, setSetting, useStore } from "../store";
import { t } from "../i18n";
import CopyBtn, { chapterWithRef, versesWithRef } from "../components/CopyBtn";
import PickBar from "../components/PickBar";
const pct = (stat, known) => { let n = 0; for (const id in stat.c) if (known[id]) n += stat.c[id]; return n / stat.t; };

// New Testament in its four traditional sections → books → chapter grid
const GROUPS = [[1, 4, "Евангелия", "Gospels"], [5, 12, "Деяния и Соборные послания", "Acts & Catholic Epistles"], [13, 26, "Послания ап. Павла", "Epistles of Paul"], [27, 27, "Апокалипсис", "Revelation"], [28, 28, "Псалтирь (Септуагинта)", "Psalter (Septuagint)"]];
export function SurahList({ data, go }) {
  const st = useStore(); const [stats, setStats] = useState(null); const { books, chapters } = data.books;
  const [open, setOpen] = useState(() => { try { return +sessionStorage.getItem("logos-book") || 1; } catch { return 1; } });
  useEffect(() => { loadChapterStats().then(setStats); }, []);
  const pick = (b) => { setOpen(b); try { sessionStorage.setItem("logos-book", b); } catch { /* ignore */ } };
  const en = st.settings.lang === "en"; const bk = books[open - 1];
  const g = GROUPS.find(([x, y]) => open >= x && open <= y);
  return (
    <div className="page">
      <h1 className="title">{t("books")}</h1><Divider />
      <div className="seg center-seg nt-groups">{GROUPS.map((G) => <button key={G[0]} aria-pressed={g === G} onClick={() => pick(G[0])}>{en ? G[3] : G[2]}</button>)}</div>
      <div className="book-tabs nt-books">{books.slice(g[0] - 1, g[1]).map((b) => <button key={b.b} aria-pressed={open === b.b} onClick={() => pick(b.b)}><Heb size={.95}>{b.he.replace(/^(Πρὸς|Κατὰ) /, "")}</Heb><small>{en ? b.en : b.ru}</small></button>)}</div>
      <div className="ch-grid">{bk.chapters.map((s) => { const c = chapters[s - 1]; const p = stats ? pct(stats[s - 1], st.known) : 0;
        return <button key={s} className="ch" onClick={() => go(`read/${s}`)}><b>{c.c}</b><Heb size={.85}>{toHeb(c.c)}</Heb><span className="mini"><i style={{ width: `${p * 100}%` }} /></span></button>; })}</div>
    </div>
  );
}

export function Surah({ data, s, v, go }) {
  const [d, setD] = useState(null); const st = useStore();
  const { books, chapters, parashot } = data.books; const c = chapters[s - 1]; const b = books[c.b - 1]; const en = st.settings.lang === "en";
  const [sel, setSel] = useState(() => new Set());   // verses picked for copying (tap a verse number)
  const onPick = (a) => setSel((p) => { const n = new Set(p); if (n.has(a)) n.delete(a); else n.add(a); return n; });
  useEffect(() => { setD(null); setSel(new Set()); loadChapter(s).then(setD); }, [s]);
  useEffect(() => {   // remember the verse at the top of the screen for "continue reading"
    if (!d) return; setLastRead(s, v || 1);
    let tm = null; const f = () => { clearTimeout(tm); tm = setTimeout(() => {
      const els = [...document.querySelectorAll("[id^=ay-]")]; const top = els.find((e) => e.getBoundingClientRect().bottom > 90);
      if (top) setLastRead(s, +top.id.slice(3)); }, 400); };
    addEventListener("scroll", f, { passive: true }); return () => { removeEventListener("scroll", f); clearTimeout(tm); };
  }, [d, s]);
  useEffect(() => { if (!d) return; if (v > 1 || (v === 1 && s > 1)) { const el = document.getElementById(`ay-${v}`); el && el.scrollIntoView({ block: "center" }); } else window.scrollTo(0, 0); }, [d, v]);
  if (!d) return <div className="page center"><div className="spinner" /></div>;
  let tot = 0, kn = 0; d.v.forEach((x) => x.w.forEach((w) => { tot++; if (w[3] && st.known[w[3]]) kn++; }));
  const starts = Object.fromEntries(parashot.filter((p) => p.from[0] === s).map((p) => [p.from[1], p]));
  const view = st.settings.view === "words" ? "words" : "text";
  const parStart = (p) => <div className="par-start"><svg className="par-orn" viewBox="0 0 120 24" width="120" height="24" aria-hidden="true"><path d="M2 12h40M78 12h40" stroke="var(--gold)" strokeWidth="1" /><path d="M60 3l7.8 13.5H52.2zM60 21L52.2 7.5h15.6z" fill="none" stroke="var(--gold)" strokeWidth="1.5" strokeLinejoin="round" /><circle cx="46" cy="12" r="1.6" fill="var(--gold)" /><circle cx="74" cy="12" r="1.6" fill="var(--gold)" /></svg><Heb size={1.3}>פָּרָשַׁת {p.he}</Heb><small>{t("parasha")} {p.n} · {en ? p.en : p.ru}</small></div>;
  return (
    <div className="page reader">
      <div className="reader-head">
        <button className="x" onClick={() => go("read")} aria-label="back">←</button>
        <span className="rh-title"><b>{en ? b.en : b.ru} {c.c}</b><small>{Math.round((kn / tot) * 100)}% {t("understood")}</small></span>
        <span className="rh-prog"><i style={{ width: `${(kn / tot) * 100}%` }} /></span>
      </div>
      <SurahBanner ar={`${b.b === 28 ? "Ψαλμὸς" : b.he} ${toHeb(c.c)}`} sub={`${en ? b.en : b.ru} · ${b.b === 28 ? (en ? "Psalm" : "Псалом") : t("chapter")} ${c.c} · ${c.verses} ${t("verses")}`} num={c.c} />
      <div className="view-bar">
        <div className="seg">{[["text", t("viewText")], ["words", t("viewWords")]].map(([k, l]) => <button key={k} aria-pressed={view === k} onClick={() => setSetting("view", k)}>{l}</button>)}</div>
        <button className={"chip-toggle" + (st.settings.showTr ? " on" : "")} onClick={() => setSetting("showTr", !st.settings.showTr)}>{t("trShow")}</button>
        {view === "words" && <button className={"chip-toggle" + (st.settings.gloss ? " on" : "")} onClick={() => setSetting("gloss", !st.settings.gloss)}>{t("glossShow")}</button>}
        <CopyBtn get={() => chapterWithRef(s, d.v)} />
      </div>
      <p className="hint">{t("tapWord")}</p>
      {view === "text"
        ? <div className="mushaf page-text"><ChapterText s={s} verses={d.v} lemmasById={data.byId} target={v} starts={starts} firstOfBook={c.c === 1} renderStart={parStart} sel={sel} onPick={onPick} /></div>
        : <div className="mushaf">{d.v.map((x) => (
          <div key={x.a} id={`ay-${x.a}`} className={v === x.a ? "playing" : ""}>
            {starts[x.a] && parStart(starts[x.a])}
            <Ayah k={`${s}:${x.a}`} ayah={x} lemmasById={data.byId} size={1.5} plain showTr={st.settings.showTr} onPick={onPick} picked={sel.has(x.a)} />
          </div>))}</div>}
      <PickBar n={sel.size} get={() => versesWithRef(s, d.v, [...sel].sort((x, y) => x - y))} onClear={() => setSel(new Set())} />
      <Divider />
      <div className="reader-nav">
        {s > 1 && <button className="btn ghost" onClick={() => go(`read/${s - 1}`)}>← {t("chapter")} {chapters[s - 2].c}</button>}
        {s < chapters.length && <button className="btn ghost" onClick={() => go(`read/${s + 1}`)}>{chapters[s].b !== c.b ? (en ? books[chapters[s].b - 1].en : books[chapters[s].b - 1].ru) : `${t("chapter")} ${chapters[s].c}`} →</button>}
      </div>
    </div>
  );
}

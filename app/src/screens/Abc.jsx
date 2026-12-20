// «Учусь читать»: reading real Greek words, phrases and short verses of the New Testament and Psalter, with modern pronunciation.
import { useEffect, useMemo, useRef, useState } from "react";
import Heb from "../components/Heb";
import AudioBtn from "../components/AudioBtn";
import TrText from "../components/TrText";
import { Divider, Rosette, Star8, toAr } from "../components/Ornaments";
import { loadReading, readPhraseAudio, readVerseAudio, readWordAudio, refLabel } from "../data";
import { play, setRate, stop } from "../audio";
import { finishAbc, finishRead, getState, markVerse, useStore } from "../store";
import { t } from "../i18n";
import { useTop } from "../top";
const shuffle = (a) => [...a].sort(() => Math.random() - 0.5);
const en = () => getState().settings.lang === "en";
const wordMeaning = (w) => (en() || !w.ru ? w.en : w.ru.split(/[;(]/)[0].trim());

function useReading() {
  const [d, setD] = useState(null); const [err, setErr] = useState(false);
  useEffect(() => { loadReading().then(setD).catch(() => setErr(true)); }, []);
  return [d, err];
}
const Loading = ({ err }) => <div className="page center">{err ? <p>{t("loadFail")}</p> : <div className="spinner" />}</div>;

// ---------- hub: four tabs — words, phrases, lines (verse drills), verses to read ----------
const TABS = ["words", "phrases", "lines", "verses"];
const getTab = () => { try { return localStorage.getItem("logos-abc-tab") || "words"; } catch (x) { return "words"; } };
function Path({ items, done, go, route, label, sub, head }) {
  const next = items.findIndex((_, i) => !done[i]); let last = null;
  return <div className="path">{items.map((it, i) => {
    const h = head ? head(it) : null; const hd = h && h !== last ? <div key={"h" + i} className="part"><span>{h}</span></div> : null; last = h || last;
    const open = next === -1 || i <= next;
    return [hd, <button key={i} className={"node" + (done[i] ? " done" : "") + (i === next ? " cur" : "") + (open ? "" : " locked")} onClick={() => open && go(`${route}/${i}`)} title={open ? "" : t("locked")}>
      <Star8 size={52} className="num">{done[i] ? "✓" : toAr(i + 1)}</Star8>
      <span className="node-words"><Heb size={1.15}>{label(it)}</Heb><small lang="en">{sub(it)}</small></span></button>];
  })}</div>;
}
export function AbcHub({ data, go }) {
  const st = useStore(); const [R, err] = useReading(); const [tab, setTabS] = useState(getTab);
  const setTab = (x) => { setTabS(x); try { localStorage.setItem("logos-abc-tab", x); } catch (e) {} };
  if (!R) return <Loading err={err} />;
  const vr = st.versesRead || {};
  const all = [...R.famous, ...R.short, ...(R.more || [])]; const byK = Object.fromEntries(all.map((v) => [v.k, v]));
  const vrow = (v) => { const [s, a] = v.k.split(":");
    return <button key={v.k} className={"abc-verse" + (vr[v.k] ? " done" : "")} onClick={() => go(`abc/v/${s}/${a}`)}>
      <span className="abc-vt"><b>{v.tru ? (en() ? v.ten : v.tru) : refLabel(data.books, v.k, st.settings.lang)}</b>
        <small>{v.tru ? refLabel(data.books, v.k, st.settings.lang) + " · " : ""}{v.w.length} {t("abcWords")}{vr[v.k] ? " · ✓" : ""}</small></span>
      <Heb size={1.15} className="abc-vh">{v.w.slice(0, 3).map((w) => w[0]).join(" ")}{v.w.length > 3 ? " …" : ""}</Heb></button>; };
  const sets = { words: [R.lessons, st.readDone || {}, "abc/w"], phrases: [R.phrases || [], st.phraseDone || {}, "abc/p"], lines: [R.lines || [], st.lineDone || {}, "abc/l"] };
  const cur = sets[tab]; const nx = cur ? cur[0].findIndex((_, i) => !cur[1][i]) : -1;
  const count = (k) => { const [it, d] = sets[k]; return `${Object.keys(d).filter((i) => i < it.length).length}/${it.length}`; };
  return (
    <div className="page">
      <div className="quiz-top"><button className="x" onClick={() => go("")}>✕</button><h1 className="abc-h">{t("abc")}</h1></div>
      <p className="hint">{t("abcHint")}</p>
      <div className="abc-top">
        <button className="abc-home" onClick={() => go("abc/alef")}><Heb size={1.8}>Α Β Γ</Heb><span><b>{t("abcAlef")}</b><small>{t("abcAlefSub")}</small></span><i aria-hidden="true">→</i></button>
      </div>
      <div className="abc-tabs" role="tablist">{TABS.map((k) => <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? "on" : ""} onClick={() => setTab(k)}>
        <b>{t("abcTab_" + k)}</b><small>{sets[k] ? count(k) : (R.famous.length + R.short.length + (R.more || []).length)}</small></button>)}</div>
      <p className="hint">{t("abcTabHint_" + tab)}</p>
      {cur && nx !== -1 && <button className="btn big abc-cont" onClick={() => go(`${cur[2]}/${nx}`)}>{nx ? t("continue") : t("start")} · {t("lesson")} {nx + 1}</button>}
      {tab === "words" && <Path items={R.lessons} done={st.readDone || {}} go={go} route="abc/w" head={(L) => t("abcLv" + L.lv)}
        label={(L) => L.w.map((w) => w.h).join("  ·  ")} sub={(L) => L.w.map((w) => w.tl).join(", ")} />}
      {tab === "phrases" && <Path items={R.phrases} done={st.phraseDone || {}} go={go} route="abc/p" head={(G) => t("abcPh" + G.n)}
        label={(G) => G.p.slice(0, 2).map((p) => p.h.join(" ")).join("  ·  ") + " …"} sub={(G) => G.p.map((p) => p.tl.join(" ")).join(", ")} />}
      {tab === "lines" && <Path items={R.lines} done={st.lineDone || {}} go={go} route="abc/l" head={(L) => { const n = byK[L.v[L.v.length - 1]].w.length; return n <= 4 ? t("abcLn1") : n <= 6 ? t("abcLn2") : t("abcLn3"); }}
        label={(L) => byK[L.v[0]].w.map((w) => w[0]).join(" ")} sub={(L) => L.v.map((k) => refLabel(data.books, k, st.settings.lang)).join(", ")} />}
      {tab === "verses" && <>
        <h2 className="sec">{t("abcFamous")}</h2><div className="abc-list">{R.famous.map(vrow)}</div>
        <Divider /><h2 className="sec">{t("abcShort")}</h2><p className="hint">{t("abcShortHint")}</p>
        <div className="abc-list">{[...R.short, ...(R.more || [])].sort((a, b) => a.w.length - b.w.length).map(vrow)}</div></>}
    </div>
  );
}

// ---------- easy-words lesson: cards, then a reading quiz ----------
function buildQ(ws, silent) {
  const qs = [];
  ws.forEach((w) => {
    const o = shuffle([w, ...shuffle(ws.filter((x) => x !== w)).slice(0, 3)]);
    qs.push({ kind: "tl", w, opts: o });                                   // see Hebrew → pick the reading
    if (!silent) qs.push({ kind: "hear", w, opts: shuffle([w, ...shuffle(ws.filter((x) => x !== w)).slice(0, 3)]) });   // hear → pick the word
  });
  return shuffle(qs).slice(0, silent ? 8 : 12);
}
export function AbcWords({ idx, go }) {
  const st = useStore(); const [R, err] = useReading();
  const [step, setStep] = useState(0); useTop(step); const [shown, setShown] = useState(false);
  const [qi, setQi] = useState(0); useTop(qi); const [pick, setPick] = useState(null); const [right, setRight] = useState(0); const [doneR, setDoneR] = useState(null);
  const advT = useRef(null); const nextRef = useRef(null); useEffect(() => () => clearTimeout(advT.current), []);
  const L = R && R.lessons[idx];
  const qs = useMemo(() => (L ? buildQ(L.w, st.settings.silent || st.settings.muted) : []), [L]);
  useEffect(() => { if (L && step < L.w.length && shown) play(readWordAudio(L.w[step].a), null, { auto: true }); }, [shown, step, L]);
  useEffect(() => { const q = qs[qi]; if (q && q.kind === "hear" && step >= (L ? L.w.length : 0)) play(readWordAudio(q.w.a), null, { auto: true }); }, [qi, qs, step]);
  if (!R) return <Loading err={err} />;
  if (!L) { go("abc"); return null; }
  const n = L.w.length, total = n + qs.length;
  if (doneR) return (
    <div className="page done-page"><div className="burst"><Rosette size={150} /></div><h1>{t("done")}</h1><p className="score">{doneR.right} / {doneR.total}</p>
      <div className="hero-actions">{idx + 1 < R.lessons.length && <button className="btn big" onClick={() => go(`abc/w/${idx + 1}`)}>{t("lesson")} {idx + 2} →</button>}
        <button className="btn ghost" onClick={() => go("abc")}>{t("abc")}</button></div></div>);
  const top = (p) => <div className="quiz-top"><button className="x" onClick={() => { stop(); go("abc"); }}>✕</button><div className="bar"><i style={{ width: `${(p / total) * 100}%` }} /></div></div>;
  if (step < n) {
    const w = L.w[step];
    return (
      <div className="page card-page">{top(step)}
        <div className="word-card illum" key={step}>
          <p className="ask">{t("abcRead")} · {step + 1}/{n}</p>
          <div className="big-word"><Heb size={3.2}>{w.h}</Heb></div>
          {!shown ? <button className="btn alt" onClick={() => setShown(true)}>{t("abcCheck")}</button> : <>
            <p className="abc-tl" lang="en">{w.tl}</p>
            <AudioBtn url={readWordAudio(w.a)} big />
            <h2 className="meaning">{wordMeaning(w)}</h2>
            {w.b && <p className="muted">{t("headword")}: <Heb size={1.3}>{w.b}</Heb></p>}
            <p className="muted">{t("meets")} <b>{w.n}</b> {t("times")}</p></>}
        </div>
        <div className="sticky-actions"><button className="btn big" disabled={!shown} onClick={() => { stop(); setShown(false); setStep(step + 1); }}>{t("next")}</button></div>
      </div>);
  }
  const q = qs[qi];
  const answer = (o) => { if (pick) return; setPick(o); if (o === q.w) setRight(right + 1); play(readWordAudio(q.w.a), null, { auto: true });
    clearTimeout(advT.current); advT.current = setTimeout(() => nextRef.current(), o === q.w ? 900 : 1600); };   // moves on by itself; a tap skips the wait
  const nextQ = () => { clearTimeout(advT.current); stop(); setPick(null); if (qi + 1 < qs.length) setQi(qi + 1); else { const r = { right, total: qs.length }; finishRead(idx, 8 + right * 2); setDoneR(r); } };
  nextRef.current = nextQ;
  return (
    <div className="page quiz">{top(n + qi)}
      <p className="ask">{q.kind === "tl" ? t("abcHowRead") : t("abcHearPick")}</p>
      {q.kind === "tl" ? <div className="big-word"><Heb size={3}>{q.w.h}</Heb></div> : <div className="big-word"><AudioBtn url={readWordAudio(q.w.a)} big /></div>}
      <div className={"opts" + (q.kind === "hear" ? " ar-opts" : "")}>{q.opts.map((o, i) => {
        const cls = pick ? (o === q.w ? " right" : o === pick ? " wrongpick" : " dim") : "";
        return <button key={i} className={"opt" + cls} onClick={() => answer(o)}>{q.kind === "tl" ? <span lang="en" className="abc-opt-tl">{o.tl}</span> : <Heb size={1.7}>{o.h}</Heb>}</button>; })}</div>
      {pick && <button className={"abc-fb tap " + (pick === q.w ? "good" : "bad")} onClick={nextQ} aria-label={t("next")}><b>{pick === q.w ? t("correct") : t("wrong")}</b> <Heb size={1.4}>{q.w.h}</Heb> <span lang="en">{q.w.tl}</span> — {wordMeaning(q.w)}<i className="verdict-timer" style={{ animationDuration: pick === q.w ? "900ms" : "1600ms" }} /></button>}
    </div>);
}

// ---------- verse reader: every word with its transliteration, read-along ----------
export function AbcVerse({ data, s, a, go }) {
  const st = useStore(); const [R, err] = useReading();
  const [hide, setHide] = useState(false); const [open, setOpen] = useState({}); const [hi, setHi] = useState(-1); const run = useRef(0);
  const [slow, setSlow] = useState(false);
  useEffect(() => { setRate(slow ? 0.75 : 1); }, [slow]);
  useEffect(() => () => { run.current++; stop(); setRate(1); }, [s, a]);
  useEffect(() => { setOpen({}); setHi(-1); }, [s, a, hide]);
  if (!R) return <Loading err={err} />;
  const all = [...R.famous, ...R.short, ...(R.more || [])]; const k = `${s}:${a}`; const i = all.findIndex((v) => v.k === k);
  if (i < 0) { go("abc"); return null; }
  const v = all[i]; const prev = all[i - 1], next = all[i + 1];
  const say = (j) => { run.current++; setHi(j); play(readWordAudio(v.wa[j]), () => setHi(-1)); };
  const tapWord = (j) => { if (hide) setOpen({ ...open, [j]: true }); say(j); };
  const readAlong = () => { const my = ++run.current; let j = 0; markVerse(k);
    const stepW = () => { if (run.current !== my) return; if (j >= v.w.length) { setHi(-1); return; } setHi(j); if (hide) setOpen((o) => ({ ...o, [j]: true }));
      const cur = j++; play(readWordAudio(v.wa[cur]), () => setTimeout(stepW, 180)); };
    stepW(); };
  const goV = (x) => { const [S, A] = x.k.split(":"); go(`abc/v/${S}/${A}`); };
  const tr = en() ? v.en : v.ru;
  return (
    <div className="page card-page">
      <div className="quiz-top"><button className="x" onClick={() => { stop(); go("abc"); }}>✕</button>
        <div className="abc-vtitle"><b>{v.tru ? (en() ? v.ten : v.tru) : t("abcShort")}</b><small>{refLabel(data.books, k, st.settings.lang)}</small></div></div>
      <div className="word-card illum abc-card">
        <div className="abc-words">{v.w.map((w, j) => (
          <button key={j} className={"abc-w" + (j === hi ? " hi" : "")} onClick={() => tapWord(j)}>
            <Heb size={2}>{w[0]}</Heb>
            <small lang="en" className={"abc-wtl" + (hide && !open[j] ? " veil" : "")}>{hide && !open[j] ? "?" : w[1]}</small>
          </button>))}</div>
        <p className="abc-line" lang="en">{hide ? "" : v.w.map((w) => w[1]).join(" ")}</p>
        <div className="abc-actions">
          <button className="btn" onClick={readAlong}>{t("abcAlong")}</button>
          <AudioBtn url={readVerseAudio(v.va)} label={t("abcWhole")} />
          <button className={"abc-slow" + (slow ? " on" : "")} aria-pressed={slow} onClick={() => setSlow(!slow)}>🐢 {t("abcSlow")}</button>
        </div>
        <div className="seg abc-toggle"><button aria-pressed={!hide} onClick={() => setHide(false)}>{t("abcShowTl")}</button>
          <button aria-pressed={hide} onClick={() => setHide(true)}>{t("abcSelf")}</button></div>
        {hide && <p className="hint">{t("abcSelfHint")}</p>}
        {tr && <><Divider /><p className="tr"><TrText text={tr} /></p><p className="src">{t("trSrc")}</p></>}
      </div>
      <div className="sticky-actions abc-nav">
        <button className="btn ghost" disabled={!prev} onClick={() => prev && goV(prev)}>← {t("abcPrev")}</button>
        <button className="btn" onClick={() => { markVerse(k); next ? goV(next) : go("abc"); }}>{next ? t("abcNext") + " →" : t("abc")}</button>
      </div>
    </div>);
}

// ---------- letters and vowel signs ----------
// [letter, final form, name (pointed), Russian name, English name, sound (as in the transliteration), note key]
// Greek alphabet with the modern (church) pronunciation: [capital, small, name (Greek), name ru, name en, sound, note key]
const LETTERS = [
  ["Α", "α", "ἄλφα", "альфа", "alpha", "a", ""], ["Β", "β", "βῆτα", "вита", "vita", "v", "abcB"], ["Γ", "γ", "γάμμα", "гамма", "gamma", "g / y", "abcG"],
  ["Δ", "δ", "δέλτα", "дельта", "delta", "dh", "abcD"], ["Ε", "ε", "ἔψιλον", "эпсилон", "epsilon", "e", ""], ["Ζ", "ζ", "ζῆτα", "зита", "zita", "z", ""],
  ["Η", "η", "ἦτα", "ита", "ita", "i", "abcI"], ["Θ", "θ", "θῆτα", "фита", "thita", "th", "abcTh"], ["Ι", "ι", "ἰῶτα", "йота", "iota", "i", ""],
  ["Κ", "κ", "κάππα", "каппа", "kappa", "k", ""], ["Λ", "λ", "λάμβδα", "ламбда", "lambda", "l", ""], ["Μ", "μ", "μῦ", "ми", "mi", "m", ""],
  ["Ν", "ν", "νῦ", "ни", "ni", "n", ""], ["Ξ", "ξ", "ξῖ", "кси", "xi", "ks", ""], ["Ο", "ο", "ὄμικρον", "омикрон", "omicron", "o", ""],
  ["Π", "π", "πῖ", "пи", "pi", "p", ""], ["Ρ", "ρ", "ῥῶ", "ро", "ro", "r", ""], ["Σ", "σ ς", "σίγμα", "сигма", "sigma", "s", "abcS"],
  ["Τ", "τ", "ταῦ", "тав", "taf", "t", ""], ["Υ", "υ", "ὔψιλον", "ипсилон", "ipsilon", "i", "abcI"], ["Φ", "φ", "φῖ", "фи", "fi", "f", ""],
  ["Χ", "χ", "χῖ", "хи", "chi", "h", "abcCh"], ["Ψ", "ψ", "ψῖ", "пси", "psi", "ps", ""], ["Ω", "ω", "ὠμέγα", "омега", "omega", "o", ""],
];
// letter pairs read as one sound: [pair, reading, note ru, note en]
const PAIRS = [["αι", "e", "как «э»", "like e"], ["ει", "i", "как «и»", "like i"], ["οι", "i", "как «и»", "like i"], ["υι", "i", "как «и»", "like i"], ["ου", "u", "как «у»", "like u"],
  ["αυ", "av / af", "«ав», перед глухими — «аф»", "av; af before voiceless sounds"], ["ευ", "ev / ef", "«эв», перед глухими — «эф»", "ev; ef before voiceless sounds"],
  ["γγ", "ng", "«нг»", "ng"], ["γκ", "g / ng", "в начале «г», внутри «нг»", "g at the start, ng inside"], ["μπ", "b / mb", "в начале «б», внутри «мб»", "b at the start, mb inside"], ["ντ", "d / nd", "в начале «д», внутри «нд»", "d at the start, nd inside"]];
const MARKS = [["ά ὰ ᾶ", "abcAccents"], ["ἀ ἁ", "abcBreath"], ["ᾳ ῃ ῳ", "abcIotaSub"], ["ϊ ϋ", "abcDiaer"]];
const base = (h) => h.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
export function AbcAlef({ go }) {
  const st = useStore(); const [R, err] = useReading();
  if (!R) return <Loading err={err} />;
  const pool = [...R.lessons.flatMap((L) => L.w), ...[...R.famous, ...R.short].flatMap((v) => v.w.map((w, j) => ({ h: w[0].replace(/[^\u0370-\u03ff\u1f00-\u1fff]+$/, ""), tl: w[1], a: v.wa[j] })))];
  const example = (L) => pool.find((w) => base(w.h)[0] === L[1][0] && w.h.length > 2) || pool.find((w) => base(w.h).includes(L[1][0]) && w.h.length > 2);
  const pairEx = (p) => pool.find((w) => base(w.h).includes(p) && w.h.length > 3);
  return (
    <div className="page">
      <div className="quiz-top"><button className="x" onClick={() => { stop(); go("abc"); }}>✕</button><h1 className="abc-h">{t("abcAlef")}</h1></div>
      <p className="hint">{t("abcAlefHint")}</p>
      <div className="alef-grid">{LETTERS.map((L, i) => { const ex = example(L);
        return <div key={L[0]} className="alef-cell">
          <button className="alef-l" onClick={() => play(`${import.meta.env.BASE_URL}audio/r/l/${String(i + 1).padStart(2, "0")}.mp3`)} aria-label={L[4]}>
            <Heb size={2.2}>{L[0]} {L[1]}</Heb></button>
          <b>{en() ? L[4] : L[3]}</b><span className="alef-s" lang="en">{L[5]}</span>
          {L[6] && <small className="alef-n">{t(L[6])}</small>}
          {ex && <button className="alef-ex" onClick={() => play(readWordAudio(ex.a))}><Heb size={1.25}>{ex.h}</Heb><small lang="en">{ex.tl}</small></button>}
        </div>; })}</div>
      <Divider /><h2 className="sec">{t("abcPairs")}</h2>
      <p className="hint">{t("abcPairsHint")}</p>
      <div className="alef-grid">{PAIRS.map((P) => { const ex = pairEx(P[0]);
        return <div key={P[0]} className="alef-cell"><span className="alef-pair"><Heb size={2}>{P[0]}</Heb></span><b lang="en">{P[1]}</b><small className="alef-n">{en() ? P[3] : P[2]}</small>
          {ex && <button className="alef-ex" onClick={() => play(readWordAudio(ex.a))}><Heb size={1.25}>{ex.h}</Heb><small lang="en">{ex.tl}</small></button>}</div>; })}</div>
      <Divider /><h2 className="sec">{t("abcMarks")}</h2>
      <div className="alef-vowels">{MARKS.map((M) => <div key={M[0]} className="alef-v"><Heb size={2}>{M[0]}</Heb><small>{t(M[1])}</small></div>)}</div>
      <div className="sticky-actions"><button className="btn big" onClick={() => go("abc/w/0")}>{t("abcToWords")} →</button></div>
    </div>);
}

// ---------- shared drill for phrases and lines ----------
// kinds: tl (Hebrew → pick reading), hear (audio → pick Hebrew), build (put the words in order), find (tap the word read as …), verse (audio → pick the verse)
function Drill({ qs, top, onDone }) {
  const [qi, setQi] = useState(0); useTop(qi); const [pick, setPick] = useState(null); const [built, setBuilt] = useState([]); const [right, setRight] = useState(0);
  const advT = useRef(null); const nextRef = useRef(null); useEffect(() => () => clearTimeout(advT.current), []);
  const q = qs[qi];
  useEffect(() => { setPick(null); setBuilt([]); if (q && (q.kind === "hear" || q.kind === "verse" || q.kind === "build") && q.audio) play(q.audio, null, { auto: true }); }, [qi]);
  if (!q) return null;
  const finish = (ok) => { setPick(ok ? "ok" : "no"); if (ok) setRight(right + 1); if (q.audio && q.kind !== "hear" && q.kind !== "verse") play(q.audio, null, { auto: true });
    clearTimeout(advT.current); advT.current = setTimeout(() => nextRef.current(), ok ? 900 : 1800); };   // moves on by itself; a tap skips the wait
  const answer = (i) => { if (pick) return; finish(i === q.ans); setPick(i === q.ans ? "ok" : { i }); };
  const tapBank = (j) => { if (pick || built.includes(j)) return; const nb = [...built, j]; setBuilt(nb); play(readWordAudio(q.bank[j].a), null, { auto: true });
    if (nb.length === q.words.length) finish(nb.every((b, n) => q.bank[b].h === q.words[n].h)); };
  const unTap = (n) => { if (!pick) setBuilt(built.slice(0, n)); };
  const ok = pick === "ok";
  const next = () => { clearTimeout(advT.current); stop(); if (qi + 1 < qs.length) setQi(qi + 1); else onDone({ right, total: qs.length }); };
  nextRef.current = next;
  return (
    <div className="page quiz">{top(qi)}
      <p className="ask">{t("abcQ_" + q.kind)}</p>
      {q.kind === "tl" && <div className="big-word"><Heb size={q.size || 2.4}>{q.heb}</Heb></div>}
      {(q.kind === "hear" || q.kind === "verse") && <div className="big-word"><AudioBtn url={q.audio} big /></div>}
      {q.kind === "build" && <><p className="abc-tl abc-tl-s" lang="en">{q.tl}</p>{q.audio && <div className="abc-actions"><AudioBtn url={q.audio} /></div>}
        <div className={"abc-slots" + (pick ? (ok ? " good" : " bad") : "")}>{q.words.map((_, n) => <button key={n} className="abc-slot" onClick={() => unTap(n)}>{built[n] != null ? <Heb size={1.6}>{q.bank[built[n]].h}</Heb> : <span>…</span>}</button>)}</div>
        <div className="abc-bank">{q.bank.map((b, j) => <button key={j} className={"opt" + (built.includes(j) ? " gone" : "")} onClick={() => tapBank(j)}><Heb size={1.6}>{b.h}</Heb></button>)}</div></>}
      {q.kind === "find" && <><p className="abc-tl abc-tl-s" lang="en">{q.tl}</p>
        <div className="abc-words">{q.words.map((w, j) => <button key={j} className={"abc-w" + (pick ? (j === q.ans ? " hi" : pick.i === j ? " wrong" : "") : "")} onClick={() => answer(j)}><Heb size={1.9}>{w}</Heb></button>)}</div></>}
      {(q.kind === "tl" || q.kind === "hear" || q.kind === "verse") && <div className={"opts" + (q.kind === "hear" && !q.long ? " ar-opts" : "")}>{q.opts.map((o, i) => {
        const cls = pick ? (i === q.ans ? " right" : pick.i === i ? " wrongpick" : " dim") : "";
        return <button key={i} className={"opt" + cls} onClick={() => answer(i)}>{q.kind === "tl" ? <span lang="en" className="abc-opt-tl">{o}</span> : <Heb size={q.kind === "verse" ? 1.35 : 1.6}>{o}</Heb>}</button>; })}</div>}
      {pick && <button className={"abc-fb tap " + (ok ? "good" : "bad")} onClick={next} aria-label={t("next")}><b>{ok ? t("correct") : t("wrong")}</b> <Heb size={1.3}>{q.solH}</Heb> <span lang="en">{q.solTl}</span><i className="verdict-timer" style={{ animationDuration: ok ? "900ms" : "1800ms" }} /></button>}
    </div>);
}
const DoneScreen = ({ r, nextLabel, onNext, go }) => (
  <div className="page done-page"><div className="burst"><Rosette size={150} /></div><h1>{t("done")}</h1><p className="score">{r.right} / {r.total}</p>
    <div className="hero-actions">{onNext && <button className="btn big" onClick={onNext}>{nextLabel} →</button>}<button className="btn ghost" onClick={() => go("abc")}>{t("abc")}</button></div></div>);
const phraseGloss = (p) => p.h.map((_, i) => (en() ? p.ge[i] : p.g[i] || p.ge[i]) || "—").join(" · ");

// a row of words, each with its reading underneath; tap = hear the word
function WordRow({ words, tls, wa, size = 1.9 }) {
  const [hi, setHi] = useState(-1);
  return <div className="abc-words">{words.map((w, j) => <button key={j} className={"abc-w" + (j === hi ? " hi" : "")} onClick={() => { setHi(j); play(readWordAudio(wa[j]), () => setHi(-1)); }}>
    <Heb size={size}>{w}</Heb><small lang="en" className="abc-wtl">{tls[j]}</small></button>)}</div>;
}

// ---------- phrase lesson ----------
function phraseQs(G, silent) {
  const qs = []; const P = G.p; const sol = (p) => ({ solH: p.h.join(" "), solTl: p.tl.join(" "), audio: silent ? null : readPhraseAudio(p.pa) });
  P.forEach((p, i) => {
    const others = shuffle(P.filter((x) => x !== p)).slice(0, 3); const o = shuffle([p, ...others]);
    qs.push({ kind: "tl", heb: p.h.join(" "), size: 2, opts: o.map((x) => x.tl.join(" ")), ans: o.indexOf(p), ...sol(p) });
    const extra = shuffle(P.filter((x) => x !== p).flatMap((x) => x.h.map((h, j) => ({ h, a: x.wa[j] }))).filter((x) => !p.h.includes(x.h))).slice(0, 2);
    qs.push({ kind: "build", tl: p.tl.join(" "), words: p.h.map((h, j) => ({ h, a: p.wa[j] })), bank: shuffle([...p.h.map((h, j) => ({ h, a: p.wa[j] })), ...extra]), ...sol(p) });
    if (!silent) { const o2 = shuffle([p, ...shuffle(P.filter((x) => x !== p)).slice(0, 2)]); qs.push({ kind: "hear", long: true, opts: o2.map((x) => x.h.join(" ")), ans: o2.indexOf(p), ...sol(p) }); }
  });
  return shuffle(qs).slice(0, silent ? 10 : 14);
}
export function AbcPhrases({ data, idx, go }) {
  const st = useStore(); const [R, err] = useReading(); const [step, setStep] = useState(0); useTop(step); const [res, setRes] = useState(null);
  const G = R && R.phrases && R.phrases[idx];
  const qs = useMemo(() => (G ? phraseQs(G, st.settings.silent || st.settings.muted) : []), [G]);
  if (!R) return <Loading err={err} />;
  if (!G) { go("abc"); return null; }
  const n = G.p.length, total = n + qs.length;
  const top = (p) => <div className="quiz-top"><button className="x" onClick={() => { stop(); go("abc"); }}>✕</button><div className="bar"><i style={{ width: `${(p / total) * 100}%` }} /></div></div>;
  if (res) return <DoneScreen r={res} go={go} nextLabel={`${t("lesson")} ${idx + 2}`} onNext={idx + 1 < R.phrases.length ? () => go(`abc/p/${idx + 1}`) : null} />;
  if (step >= n) return <Drill qs={qs} top={(i) => top(n + i)} onDone={(r) => { finishAbc("phraseDone", idx, 8 + r.right * 2); setRes(r); }} />;
  const p = G.p[step]; const tr = en() ? p.ven : p.vru;
  return (
    <div className="page card-page">{top(step)}
      <div className="word-card illum abc-card" key={step}>
        <p className="ask">{t("abcPhrase")} · {step + 1}/{n}</p>
        <WordRow words={p.h} tls={p.tl} wa={p.wa} size={2.3} />
        <p className="abc-tl abc-tl-s" lang="en">{p.tl.join(" ")}</p>
        <div className="abc-actions"><AudioBtn url={readPhraseAudio(p.pa)} big /></div>
        <p className="abc-gloss"><small>{t("abcWordByWord")}:</small> {phraseGloss(p)}</p>
        <p className="muted">{t("meets")} <b>{p.n}</b> {t("times")}</p>
        {tr && <><Divider /><p className="ask small">{t("inAyah")} · {refLabel(data.books, p.k, st.settings.lang)}</p><p className="tr"><TrText text={tr} /></p></>}
      </div>
      <div className="sticky-actions"><button className="btn big" onClick={() => { stop(); setStep(step + 1); }}>{t("next")}</button></div>
    </div>);
}

// ---------- line lesson: read 5 short verses, then drills ----------
function lineQs(vs, all, silent) {
  const qs = [];
  vs.forEach((v) => {
    const sol = { solH: v.w.map((w) => w[0]).join(" "), solTl: v.w.map((w) => w[1]).join(" "), audio: silent ? null : readVerseAudio(v.va) };
    const ws = v.w.map((w, j) => ({ h: w[0], a: v.wa[j] }));
    if (v.w.length <= 7) qs.push({ kind: "build", tl: sol.solTl, words: ws, bank: shuffle(ws), ...sol });
    const j = Math.floor(Math.random() * v.w.length);
    qs.push({ kind: "find", tl: v.w[j][1], words: v.w.map((w) => w[0]), ans: j, solH: v.w[j][0], solTl: v.w[j][1], audio: silent ? null : readWordAudio(v.wa[j]) });
  });
  if (!silent) vs.slice(0, 3).forEach((v) => { const o = shuffle([v, ...shuffle(vs.filter((x) => x !== v)).slice(0, 2)]);
    qs.push({ kind: "verse", opts: o.map((x) => x.w.map((w) => w[0]).join(" ")), ans: o.indexOf(v), solH: "", solTl: v.w.map((w) => w[1]).join(" "), audio: readVerseAudio(v.va) }); });
  return shuffle(qs);
}
export function AbcLines({ data, idx, go }) {
  const st = useStore(); const [R, err] = useReading(); const [step, setStep] = useState(0); useTop(step); const [res, setRes] = useState(null);
  const L = R && R.lines && R.lines[idx];
  const vs = useMemo(() => { if (!L) return []; const all = [...R.famous, ...R.short, ...(R.more || [])]; return L.v.map((k) => all.find((v) => v.k === k)); }, [L]);
  const qs = useMemo(() => (vs.length ? lineQs(vs, null, st.settings.silent || st.settings.muted) : []), [vs]);
  if (!R) return <Loading err={err} />;
  if (!L) { go("abc"); return null; }
  const n = vs.length, total = n + qs.length;
  const top = (p) => <div className="quiz-top"><button className="x" onClick={() => { stop(); go("abc"); }}>✕</button><div className="bar"><i style={{ width: `${(p / total) * 100}%` }} /></div></div>;
  if (res) return <DoneScreen r={res} go={go} nextLabel={`${t("lesson")} ${idx + 2}`} onNext={idx + 1 < R.lines.length ? () => go(`abc/l/${idx + 1}`) : null} />;
  if (step >= n) return <Drill qs={qs} top={(i) => top(n + i)} onDone={(r) => { vs.forEach((v) => markVerse(v.k)); finishAbc("lineDone", idx, 8 + r.right * 2); setRes(r); }} />;
  const v = vs[step]; const tr = en() ? v.en : v.ru;
  return (
    <div className="page card-page">{top(step)}
      <div className="word-card illum abc-card" key={step}>
        <p className="ask">{t("abcLine")} · {step + 1}/{n} · {refLabel(data.books, v.k, st.settings.lang)}</p>
        <WordRow words={v.w.map((w) => w[0])} tls={v.w.map((w) => w[1])} wa={v.wa} />
        <div className="abc-actions"><AudioBtn url={readVerseAudio(v.va)} label={t("abcWhole")} /></div>
        {tr && <><Divider /><p className="tr"><TrText text={tr} /></p><p className="src">{t("trSrc")}</p></>}
      </div>
      <div className="sticky-actions"><button className="btn big" onClick={() => { stop(); setStep(step + 1); }}>{t("next")}</button></div>
    </div>);
}

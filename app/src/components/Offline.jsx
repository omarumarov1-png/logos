import { useEffect, useRef, useState } from "react";
import { useStore } from "../store";
import { abs, countCached, download, removeAll, persist, usage, mb, useInstall } from "../offline";
import { DATA_VERSION } from "../data";

/* global __OFFLINE__ */
const PARTS = () => [
  { cache: "nt-text-v1", urls: __OFFLINE__.ch.map((p) => abs(`${p}?v=${DATA_VERSION}`)) },
  { cache: "logos-audio-v1", urls: __OFFLINE__.audio.map((p) => abs(p)) },
  ];
const S = {
  ru: { title: "Офлайн", hint: "Скачайте один раз — и Логос работает без интернета: Новый Завет и Псалтирь с переводами.",
    install: "Установить приложение", installed: "Приложение установлено ✓", iosHow: "Чтобы установить: в Safari нажмите «Поделиться» ↑, затем «На экран „Домой“».", otherHow: "Чтобы установить: в меню браузера выберите «Установить приложение» или «Добавить на главный экран».",
    pack: "Новый Завет и Псалтирь", sub: "411 глав: Новый Завет и Псалтирь, греческий текст и переводы", get: "Скачать", retry: "Докачать", stop: "Пауза", del: "Удалить", ready: "Всё сохранено — можно без интернета", of: "из", failed: "не скачалось", used: "Занято на устройстве" },
  en: { title: "Offline", hint: "Download once and Logos works without internet: the New Testament and Psalter with translations.",
    install: "Install the app", installed: "App installed ✓", iosHow: "To install: in Safari tap Share ↑, then “Add to Home Screen”.", otherHow: "To install: choose “Install app” or “Add to Home screen” in the browser menu.",
    pack: "New Testament and Psalter", sub: "411 chapters: New Testament and Psalter, Greek text and translations", get: "Download", retry: "Resume", stop: "Pause", del: "Delete", ready: "All saved — works without internet", of: "of", failed: "failed", used: "Used on this device" },
};
export default function Offline() {
  const st = useStore().settings; const L = S[st.lang] || S.ru; const inst = useInstall();
  const [stat, setStat] = useState({ h: 0, n: 0 }); const [run, setRun] = useState(null); const [use, setUse] = useState(null); const ctl = useRef(null);
  const refresh = async () => { let h = 0, n = 0; for (const p of PARTS()) { h += await countCached(p.cache, p.urls); n += p.urls.length; } setStat({ h, n }); setUse(await usage()); };
  useEffect(() => { refresh(); return () => ctl.current && ctl.current.abort(); }, []);
  const start = async () => {
    persist(); const ac = new AbortController(); ctl.current = ac;
    const parts = PARTS(); const total = parts.reduce((a, p) => a + p.urls.length, 0); let base = 0, failed = 0;
    try { for (const p of parts) { const r = await download(p.cache, p.urls, (d, n, f) => setRun({ d: base + d, n: total, f: failed + f }), ac.signal); base += p.urls.length; failed += r.failed; if (ac.signal.aborted) break; } } catch { /* */ }
    setRun(null); ctl.current = null; refresh();
  };
  const del = async () => { for (const p of PARTS()) await removeAll(p.cache, p.urls); refresh(); };
  const full = stat.n && stat.h >= stat.n; const pct = run ? Math.floor((run.d / run.n) * 100) : stat.n ? Math.floor((stat.h / stat.n) * 100) : 0;
  return (
    <div className="set col offline">
      <span>{L.title}</span>
      <p className="muted small">{L.hint}</p>
      {inst.installed ? <p className="small ok">{L.installed}</p> : inst.canPrompt ? <button className="btn" onClick={inst.prompt}>{L.install}</button> : <p className="small muted">{inst.ios ? L.iosHow : L.otherHow}</p>}
      <div className="pack">
        <div className="pack-head"><b>{L.pack}</b><em>{mb(20e6)}</em></div>
        <p className="muted small">{L.sub}</p>
        <div className="pack-bar"><i style={{ width: pct + "%" }} /></div>
        <div className="pack-row">
          <span className="small">{full ? `✓ ${L.ready}` : run ? `${run.d} ${L.of} ${run.n}${run.f ? ` · ${run.f} ${L.failed}` : ""}` : stat.h ? `${pct}%` : ""}</span>
          {run ? <button className="btn ghost sm" onClick={() => ctl.current && ctl.current.abort()}>{L.stop}</button>
            : !full ? <button className="btn sm" onClick={start}>{stat.h ? L.retry : L.get}</button> : <button className="btn ghost sm" onClick={del}>{L.del}</button>}
        </div>
      </div>
      {use && use.usage > 0 && <p className="muted small">{L.used}: {mb(use.usage)}</p>}
    </div>
  );
}

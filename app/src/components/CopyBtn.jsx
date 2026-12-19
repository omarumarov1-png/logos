import { useEffect, useRef, useState } from "react";
import { loadBooks, refLabel } from "../data";
import { getState } from "../store";
// Copy the original-language text. The clipboard API needs the tap itself; older in-app browsers fall back to a hidden textarea.
export async function copyText(s) {
  try { await navigator.clipboard.writeText(s); return true; } catch { /* fall back */ }
  try {
    const ta = document.createElement("textarea"); ta.value = s; ta.setAttribute("readonly", ""); ta.style.cssText = "position:fixed;top:0;left:0;opacity:0";
    document.body.appendChild(ta); ta.select(); ta.setSelectionRange(0, s.length); const ok = document.execCommand("copy"); ta.remove(); return ok;
  } catch { return false; }
}
// words of a verse as one line (Hebrew maqaf joins words without a space)
export const verseText = (v) => v.w.map((w) => w[0]).join(" ").replace(/־ /g, "־").replace(/\s+/g, " ").trim();
export async function verseWithRef(k, v) {
  const books = await loadBooks(); return `${verseText(v)}\n— ${refLabel(books, k, getState().settings.lang)}`;
}
// "3–5" for a run, "3, 7, 9–10" otherwise
export function refList(nums) {
  const runs = []; nums.forEach((n) => { const r = runs[runs.length - 1]; if (r && n === r[1] + 1) r[1] = n; else runs.push([n, n]); });
  return runs.map(([a, b]) => (a === b ? `${a}` : `${a}–${b}`)).join(", ");
}
export async function versesWithRef(s, verses, nums) {
  const books = await loadBooks(); const c = books.chapters[s - 1]; const b = books.books[c.b - 1];
  const en = getState().settings.lang === "en"; const pick = verses.filter((v) => nums.includes(v.a));
  return pick.map((v) => `${v.a} ${verseText(v)}`).join("\n") + `\n— ${en ? b.en : b.ru} ${c.c}:${refList(nums)}`;
}
export async function chapterWithRef(s, verses) {
  const books = await loadBooks(); const c = books.chapters[s - 1]; const b = books.books[c.b - 1];
  const en = getState().settings.lang === "en";
  return `${b.he} ${c.c} — ${en ? b.en : b.ru} ${c.c}\n\n` + verses.map((v) => `${v.a} ${verseText(v)}`).join("\n");
}
const L = { ru: ["Копировать", "Скопировано", "Не удалось скопировать"], en: ["Copy", "Copied", "Couldn’t copy"] };
export default function CopyBtn({ get, label, className = "" }) {
  const [st, setSt] = useState(0); const tm = useRef(null); useEffect(() => () => clearTimeout(tm.current), []);
  const lang = getState().settings.lang === "en" ? "en" : "ru";
  const go = async () => { const ok = await copyText(await get()); setSt(ok ? 1 : 2); clearTimeout(tm.current); tm.current = setTimeout(() => setSt(0), 1800); };
  return <button className={"chip-toggle copy-btn" + (st === 1 ? " on" : "") + (className ? " " + className : "")} onClick={go}>
    <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2.5" fill="none" stroke="currentColor" strokeWidth="2" /><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" fill="none" stroke="currentColor" strokeWidth="2" /></svg>
    {st ? L[lang][st] : (label || L[lang][0])}</button>;
}

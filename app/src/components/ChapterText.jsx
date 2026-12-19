import { useState } from "react";
import Heb from "./Heb";
import TrText from "./TrText";
import WordSheet from "./WordSheet";
import { toHeb } from "./Ornaments";
import { useStore } from "../store";
import { ayahTr, t } from "../i18n";
// Chumash-style page: the chapter flows as Hebrew paragraphs (the Torah's own open/closed paragraph breaks — פ / ס),
// each followed by its translation with small verse numbers. Every word is still tappable.
export default function ChapterText({ s, verses, lemmasById, target, starts, firstOfBook, renderStart, sel, onPick }) {
  const st = useStore(); const [sheet, setSheet] = useState(null);
  const paras = []; let cur = [];
  verses.forEach((v) => {
    if (starts[v.a] && cur.length) { paras.push(cur); cur = []; }
    cur.push(v);
    if (v.p) { paras.push(cur); cur = []; }
  });
  if (cur.length) paras.push(cur);
  return (
    <div className="chumash">
      {paras.map((pv, n) => {
        const last = pv[pv.length - 1];
        return (
          <section key={n} className="para">
            {starts[pv[0].a] && renderStart(starts[pv[0].a])}
            <p className="heb-flow" lang="grc" dir="ltr">
              {pv.map((v) => (
                <span key={v.a} id={`ay-${v.a}`} className={"pv" + (target === v.a ? " target" : "") + (sel && sel.has(v.a) ? " picked" : "")}>
                  {onPick ? <button type="button" className={"vn-heb pick" + (sel.has(v.a) ? " on" : "")} aria-pressed={sel.has(v.a)} aria-label={`verse ${v.a}`} onClick={() => onPick(v.a)}>{toHeb(v.a)}</button> : <span className="vn-heb">{toHeb(v.a)}</span>}
                  {v.w.map((w, i) => {
                    const known = w[3] && st.known[w[3]];
                    const first = firstOfBook && v.a === 1 && i === 0;
                    return <span key={i}><button className={"fw ar" + (known ? " kn" : "") + (first ? " first-word" : "")} style={{ fontSize: `calc(1.38em * ${st.settings.size})` }} onClick={() => setSheet({ w, v })}>{w[0]}</button>{w[0].endsWith("־") ? "" : " "}</span>;
                  })}
                  <span className="sof" aria-hidden="true">✠ </span>
                </span>
              ))}
            </p>
            {st.settings.showTr && <p className="tr-flow">{pv.map((v) => <span key={v.a}><TrText text={ayahTr(v)} n={v.a} /> </span>)}</p>}
            {last.p && <div className={"para-mark " + (last.p === "פ" ? "open" : "closed")} title={last.p === "פ" ? t("petucha") : t("setuma")}><span /><Heb size={0.9}>{last.p}</Heb><span /></div>}
          </section>
        );
      })}
      {sheet && <WordSheet w={sheet.w} lemma={sheet.w[3] && lemmasById[sheet.w[3]]} verse={sheet.v} vnum={sheet.v.a} vkey={`${s}:${sheet.v.a}`} onClose={() => setSheet(null)} />}
    </div>
  );
}

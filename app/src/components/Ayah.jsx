import { useState } from "react";
import Heb from "./Heb";
import WordSheet from "./WordSheet";
import TrText from "./TrText";
import { AyahEnd } from "./Ornaments";
import { useStore } from "../store";
import { ayahTr, glossIsFallback, t, wordGloss } from "../i18n";
// A verse word by word: Greek, modern pronunciation and (optionally) an interlinear gloss under every word.
export default function Ayah({ k, ayah, highlight = -1, lemmasById, showTr = true, size = 1.5, hideIndex = -1, label, plain, gloss, onPick, picked }) {
  const st = useStore(); const [sheet, setSheet] = useState(null);
  const tr = ayahTr(ayah); const showGloss = gloss ?? st.settings.gloss;
  return (
    <div className={"ayah" + (plain ? " plain" : "") + (picked ? " picked" : "")}>
      {label && <div className="ayah-label"><span>{label}</span></div>}
      <div className="ayah-words" >
        {ayah.w.map((w, i) => {
          const known = w[3] && st.known[w[3]];
          return (
            <button key={i} className={"w" + (i === highlight ? " hi" : "") + (known && i !== highlight ? " kn" : "")} onClick={() => setSheet({ w, i })}>
              <Heb size={size}>{i === hideIndex ? "‒ ‒ ‒" : w[0]}</Heb>
              {st.settings.translit && i !== hideIndex && <small className="tl">{w[1]}</small>}
              {showGloss && i !== hideIndex && <small className={"gl" + (glossIsFallback(w, lemmasById) ? " fb" : "")} lang={glossIsFallback(w, lemmasById) ? "en" : undefined}>{wordGloss(w, lemmasById)}</small>}
            </button>
          );
        })}
        <AyahEnd n={+k.split(":")[1]} onPick={onPick} picked={picked} />
      </div>
      {showTr && tr && <p className="tr"><TrText text={tr} /></p>}
      {sheet && <WordSheet w={sheet.w} lemma={sheet.w[3] && lemmasById[sheet.w[3]]} verse={ayah} vnum={+k.split(":")[1]} vkey={k} onClose={() => setSheet(null)} />}
      {showTr && tr && !plain && <p className="src">{t("trSrc")}</p>}
    </div>
  );
}

import { createPortal } from "react-dom";
import Heb from "./Heb";
import AudioBtn from "./AudioBtn";
import { WORDS_PER_LESSON, AFFIX, lemmaAudio } from "../data";
import { canSpeak } from "../audio";
import { ayahTr, cleanGloss, meaning, t } from "../i18n";
import TrText from "./TrText";
import { useStore } from "../store";
import CopyBtn, { verseText, verseWithRef } from "./CopyBtn";
export default function WordSheet({ w, lemma, verse, vnum, vkey, onClose }) {
  const st = useStore();
  return createPortal(
    <div className="sheet-wrap" onClick={onClose}>
      <div className="sheet" onClick={(e) => e.stopPropagation()} role="dialog">
        <div className="grip" />
        <div className="sheet-top"><Heb size={2.2}>{w[0]}</Heb>{canSpeak() && <AudioBtn say={w[0]} big label={null} />}</div>
        {st.settings.translit && <p className="tl-big">{w[1]}</p>}
        <p className="wbw">{cleanGloss(w[2])}</p>
        {w[4] && <div className="chips">{w[4].split(",").map((id, n) => AFFIX[id] && <span key={n} className={"chip " + AFFIX[id].kind}><Heb size={1.25}>{AFFIX[id].ar}</Heb> {meaning(AFFIX[id])}</span>)}</div>}
        {lemma ? (
          <div className="lemma-box">
            <div className="lemma-row"><span><Heb size={1.4}>{lemma.ar}</Heb> — <b>{meaning(lemma)}</b></span><AudioBtn url={lemmaAudio(lemma.id)} /></div>
            <div className="muted">{t("meets")} {lemma.count} {t("times")}</div>
            <div className="muted">{st.known[lemma.id] ? "✓ " + t("learned") : `${t("learnThis")} ${Math.floor((lemma.id - 1) / WORDS_PER_LESSON) + 1}`}</div>
          </div>
        ) : null}
        {verse && ayahTr(verse) && <p className="sheet-tr"><TrText text={ayahTr(verse)} n={vnum} /></p>}
        {verse && <div className="sheet-copy"><CopyBtn get={() => (vkey ? verseWithRef(vkey, verse) : verseText(verse))} label={st.settings.lang === "en" ? "Copy verse" : "Копировать стих"} /></div>}
        <button className="btn ghost" onClick={onClose}>OK</button>
      </div>
    </div>, document.body);
}

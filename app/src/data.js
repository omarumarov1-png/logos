// Static data shipped with the app (built by pipeline/ from STEPBible TAGNT Byzantine text + Synodal + KJV).
// Word tuple: [hebrew, translit, english gloss, lemmaRank (0 = rare), "affix,ids"]. Verse key "s:a" = global chapter s (1..411; 261+ = Psalter) : verse a.
const BASE = import.meta.env.BASE_URL;
const cache = {};
const get = (p) => (cache[p] ||= fetch(BASE + p).then((r) => { if (!r.ok) throw new Error(p); return r.json(); }));

export const loadLemmas = () => get("data/lemmas.json");      // {lemmas:[{id,ar,pos,count,ru,en,forms,ex}], counts, totalWords}
export const loadExamples = () => get("data/examples.json");
export const loadBooks = () => get("data/books.json");        // {books, chapters:[{s,b,c,verses}], parashot}
export const DATA_VERSION = 2;
export const loadChapter = (s) => get(`data/ch/${String(s).padStart(3, "0")}.json?v=${DATA_VERSION}`);
export const loadChapterStats = () => get("data/chapter_stats.json");

export const WORDS_PER_LESSON = 5;
export const lessonCount = (lemmas) => Math.ceil(lemmas.length / WORDS_PER_LESSON);
export const lessonWords = (lemmas, i) => lemmas.slice(i * WORDS_PER_LESSON, (i + 1) * WORDS_PER_LESSON);

// headword audio (neural Greek TTS, generated once into public/audio/w)
export const lemmaAudio = (id) => (typeof id === "number" && id > 0 ? `${BASE}audio/w/${String(id).padStart(3, "0")}.mp3` : null);
export const lemmaIndexIn = (v, id) => v.w.findIndex((w) => w[3] === id);

// "Бытие 1:1"-style label for a verse key
export function refLabel(books, k, lang) {
  const [s, a] = k.split(":").map(Number); const c = books.chapters[s - 1]; const b = books.books[c.b - 1];
  return `${lang === "en" ? b.en : b.ru} ${c.c}:${a}`;
}
export const AFFIX = {};
export const loadAffixes = () => get("data/affixes.json").then((d) => { d.items.forEach((it) => { AFFIX[it.id] = it; }); return d; });

// reading practice («Учусь читать»): easy words + short verses with TAHOT transliteration, neural-voiced
export const loadReading = () => get(`data/reading.json?v=${DATA_VERSION}`);
export const readWordAudio = (n) => `${BASE}audio/r/w/${String(n).padStart(3, "0")}.mp3`;
export const readVerseAudio = (n) => `${BASE}audio/r/v/${String(n).padStart(3, "0")}.mp3`;
export const readPhraseAudio = (n) => `${BASE}audio/r/p/${String(n).padStart(3, "0")}.mp3`;

import { getState } from "./store";
const T = {
  ru: { sound: "Звук", soundHint: "выключен — в приложении ничего не звучит", soundOn: "Звук включён", soundOff: "Звук выключен", loadFail: "Не удалось загрузить. Проверьте интернет.", home: "Главная", read: "Чтение", review: "Повторение", settings: "Настройки", know: "вы понимаете", ofQuran: "слов Нового Завета и Псалтири", continue: "Продолжить", lesson: "Урок", start: "Начать",
    words: "слов", due: "к повторению", streak: "дней подряд", path: "Путь", newWord: "Новое слово", meets: "встречается в Новом Завете и Псалтири", times: "раз", inAyah: "В стихе", next: "Дальше",
    correct: "Верно!", wrong: "Правильно:", choose: "Выберите значение", chooseAr: "Выберите слово", listen: "Послушайте и выберите", match: "Соедините пары", inContext: "Что значит выделенное слово?",
    done: "Урок пройден!", plus: "Нового Завета и Псалтири вы понимаете", backHome: "На главную", nothingDue: "Сейчас повторять нечего — загляните позже или пройдите новый урок.",
    books: "Писание", chapters: "Главы", parashot: "Недельные главы", understood: "понятно", tapWord: "Нажмите на слово, чтобы увидеть значение", appMeaning: "значение — перевод приложения", trSrc: "Синодальный перевод",
    language: "Язык", translit: "Произношение латиницей", textSize: "Размер греческого текста", reset: "Сбросить прогресс", resetSure: "Нажмите ещё раз, чтобы стереть весь прогресс", about: "О данных",
    sources: "Греческий текст Нового Завета — византийский (патриарший) тип текста; разбор и пословные значения: STEPBible TAGNT (CC BY). Перевод стихов: Синодальный (рус.), KJV (англ.). Псалтирь: Септуагинта в издании Г. Б. Суита (оцифровка П. Амикарелли, GPL-3.0), разбор слов — Open Scriptures LXX Lemmas (CC BY); английский перевод псалмов — Брентон (1851). Русские значения слов — перевод приложения. Произношение — современное греческое (как читают в Церкви); слова озвучены синтезом речи.",
    learned: "изучено", xp: "XP", locked: "Сначала пройдите предыдущие уроки", learnThis: "Это слово есть в уроке", inSurahs: "Это слово в разных главах", verses: "стихов", psalterPart: "Псалтирь", part: "Часть", wordsRange: "слова",
    keys: "Ключи к словам", keyExamples: "Примеры из разных глав", theme: "Тема", themeAuto: "Авто", themeLight: "Светлая", themeDark: "Ночная", silent: "Тихий режим", silentHint: "ничего не звучит само; упражнений на слух нет",
    silentOn: "Тихий режим включён", silentOff: "Звук включён", listenEx: "Упражнения на слух", on: "Вкл", off: "Выкл", night: "Ночная тема",
    keysHint: "Приставки и окончания, которые есть почти в каждом стихе: «и», «в», «его», «их»…", prefix: "Приставка", suffix: "Окончание", whatPart: "Что значит выделенная часть слова?",
    wordVoice: "Слово целиком — голосом устройства", headword: "Словарная форма", chapter: "Глава", parasha: "Недельная глава", open: "Открыть", viewText: "Текст", viewWords: "Пословно", trShow: "Перевод", glossShow: "Подстрочник", verseDay: "Стих дня", openChapter: "Открыть главу", fromStart: "С начала главы", continueReading: "Продолжить чтение", transfer: "Перенос прогресса", transferHint: "На iPhone приложение на экране «Домой» и Safari хранят прогресс отдельно. В том месте, где есть прогресс, нажмите «Скопировать код», затем в другом месте вставьте код и нажмите «Загрузить». Прогресс объединится, ничего не сотрётся.", copyCode: "Скопировать код", copied: "Код скопирован ✓", pasteHere: "Вставьте код сюда", load: "Загрузить", loaded: "Прогресс загружен ✓", badCode: "Код не подошёл — скопируйте его целиком", petucha: "открытый абзац", setuma: "закрытый абзац" },
  en: { sound: "Sound", soundHint: "off — nothing in the app makes a sound", soundOn: "Sound on", soundOff: "Sound off", loadFail: "Could not load. Check your connection.", home: "Home", read: "Read", review: "Review", settings: "Settings", know: "you understand", ofQuran: "of New Testament and Psalter words", continue: "Continue", lesson: "Lesson", start: "Start",
    words: "words", due: "due", streak: "day streak", path: "Path", newWord: "New word", meets: "appears in the New Testament and Psalter", times: "times", inAyah: "In the verse", next: "Next",
    correct: "Correct!", wrong: "Answer:", choose: "Choose the meaning", chooseAr: "Choose the word", listen: "Listen and choose", match: "Match the pairs", inContext: "What does the highlighted word mean?",
    done: "Lesson complete!", plus: "of the New Testament and Psalter you understand", backHome: "Home", nothingDue: "Nothing to review right now — come back later or take a new lesson.",
    books: "Scripture", chapters: "Chapters", parashot: "Weekly portions", understood: "understood", tapWord: "Tap a word to see its meaning", appMeaning: "meaning", trSrc: "Translation: KJV",
    language: "Language", translit: "Pronunciation (Latin letters)", textSize: "Greek text size", reset: "Reset progress", resetSure: "Tap again to erase all progress", about: "About the data",
    sources: "Greek New Testament, Byzantine (Patriarchal) text type; parsing and word glosses: STEPBible TAGNT (CC BY). Verse translations: Russian Synodal, KJV. Psalter: Septuagint, Swete edition (digitised by P. Amicarelli, GPL-3.0), lemmas from Open Scriptures LXX Lemmas (CC BY), English by Brenton (1851). Pronunciation is modern Greek, as read in church; words are voiced by speech synthesis.",
    learned: "learned", xp: "XP", locked: "Finish the previous lessons first", learnThis: "This word is in lesson", inSurahs: "This word across the chapters", verses: "verses", psalterPart: "Psalter", part: "Part", wordsRange: "words",
    keys: "Keys to words", keyExamples: "Examples from different chapters", theme: "Theme", themeAuto: "Auto", themeLight: "Light", themeDark: "Night", silent: "Silent mode", silentHint: "nothing plays by itself; no listening exercises",
    silentOn: "Silent mode on", silentOff: "Sound on", listenEx: "Listening exercises", on: "On", off: "Off", night: "Night theme",
    keysHint: "Prefixes and endings found in almost every verse: “and”, “in”, “his”, “their”…", prefix: "Prefix", suffix: "Ending", whatPart: "What does the highlighted part mean?",
    wordVoice: "Whole word — device voice", headword: "Dictionary form", chapter: "Chapter", parasha: "Weekly portion", open: "Open", viewText: "Text", viewWords: "Word by word", trShow: "Translation", glossShow: "Interlinear", verseDay: "Verse of the day", openChapter: "Open chapter", fromStart: "From the start", continueReading: "Continue reading", transfer: "Transfer progress", transferHint: "On iPhone the home-screen app and Safari keep progress separately. Where your progress is, tap “Copy code”; in the other place paste it and tap “Load”. Progress is merged, nothing is erased.", copyCode: "Copy code", copied: "Code copied ✓", pasteHere: "Paste the code here", load: "Load", loaded: "Progress loaded ✓", badCode: "That code didn’t work — copy all of it", petucha: "open paragraph", setuma: "closed paragraph" },
};
export const t = (k) => (T[getState().settings.lang] || T.ru)[k] || k;
export const meaning = (lemma) => (getState().settings.lang === "en" ? lemma.en : lemma.ru);
export const ayahTr = (a) => (getState().settings.lang === "en" ? a.en : a.ru);
// short word-level gloss for interlinear lines: app meaning of the lemma (RU) or the STEPBible gloss (EN / rare words)
export function cleanGloss(s) {
  return (s || "").replace(/<obj\.>/g, "").replace(/[<>[\]{}]/g, "").replace(/\s+/g, " ").replace(/¿/g, "?").trim();
}
export function wordGloss(w, lemmasById) {
  const l = w[3] && lemmasById[w[3]];
  if (getState().settings.lang !== "en" && l) return l.id === 1 ? "арт." : l.ru.split(/[;(]/)[0].split(",")[0].trim();
  return cleanGloss(w[2]) || "→";
}
// true when the interlinear gloss falls back to English for a Russian reader (rare words outside the 400)
export const glossIsFallback = (w, lemmasById) => getState().settings.lang !== "en" && !(w[3] && lemmasById[w[3]]);

# Логос — понимать Новый Завет

Learn the most frequent words of the Greek New Testament through real verses, then read the text with a word-by-word gloss.

- Greek text: Byzantine (Patriarchal) text type, from STEPBible TAGNT (CC BY 4.0, STEPBible.org) — only words marked as present in the Byzantine edition.
- Psalter: Septuagint, H. B. Swete's edition (public domain), digitised by Pasquale Amicarelli (eliranwong/LXX-Swete-1930, GPL-3.0); word lemmas from the Open Scriptures Septuagint Project (CC BY 4.0); English: Brenton 1851 (public domain, via eBible.org). The Psalter data files are distributed under GPL-3.0.
- Verse translations: Russian Synodal (public domain), King James Version (public domain).
- Pronunciation: modern Greek, as read in church. Headwords voiced with neural TTS.

`pipeline/`: `parse_tagnt.py`, `lemmatize_psalms.py` → `psalms_align.py` → `build_app_data.py` → `tts_lemmas.py`. `app/`: React + Vite PWA, `./deploy.sh` publishes to GitHub Pages.

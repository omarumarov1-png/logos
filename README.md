# Логос — понимать Новый Завет

Learn the most frequent words of the Greek New Testament through real verses, then read the text with a word-by-word gloss.

- Greek text: Byzantine (Patriarchal) text type, from STEPBible TAGNT (CC BY 4.0, STEPBible.org) — only words marked as present in the Byzantine edition.
- Verse translations: Russian Synodal (public domain), King James Version (public domain).
- Pronunciation: modern Greek, as read in church. Headwords voiced with neural TTS.

`pipeline/`: `parse_tagnt.py` → `build_app_data.py` → `tts_lemmas.py`. `app/`: React + Vite PWA, `./deploy.sh` publishes to GitHub Pages.

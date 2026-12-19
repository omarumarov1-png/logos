# Reading practice data for Logos («Учусь читать»): easy real words + short verses of the Greek
# New Testament and Psalter, with the modern pronunciation already in the chapter files.
# Output: app/public/data/reading.json and the list of texts to voice (reading_tts.json).
import json, glob, re, collections, unicodedata as u
from translit import monotonic
ROOT = '../app/public/'
CH = sorted(glob.glob(ROOT + 'data/ch/*.json'))
books = json.load(open(ROOT + 'data/books.json'))
lemmas = {l['id']: l for l in json.load(open(ROOT + 'data/lemmas.json'))['lemmas']}
LET = re.compile('[\u03b1-\u03c9\u03c2]')
GR = '\u0370-\u03ff\u1f00-\u1fff'
OK = re.compile('^[' + GR + ']+$')
NAME = re.compile('^$')
PUN = re.compile('[^' + GR + ']+$')
def letters(h): return LET.findall(''.join(c for c in u.normalize('NFD', h.lower()) if u.category(c)[0] == 'L'))

def clean_en(g):
    g = re.sub(r'<[^>]*>', '', g); g = re.sub(r'[\[\]]', '', g)
    return re.sub(r'\s+', ' ', g).strip(' ,;')

chapters = {}   # s -> verses
for f in CH:
    s = int(f[-8:-5]); chapters[s] = json.load(open(f))['v']

# ---- easy words: the most frequent pointed forms, graded by number of letters -------------
forms = collections.Counter(); info = {}
for s, vs in chapters.items():
    for v in vs:
        for w in v['w']:
            h = PUN.sub('', w[0].replace('’', ''))
            if not OK.match(h) or h[0].isupper() or '\u1fbd' in h or '\u02bc' in h: continue   # capitals: names and sentence starts; elided forms
            en = clean_en(w[2])
            if not en or en[0].isupper() and not en.startswith('God'): continue   # skip proper names
            if not re.match(r"^[a-zA-Zàáéíóúâêîôûäëïöü'\-]+$", w[1]): continue
            forms[h] += 1
            info.setdefault(h, collections.Counter())[(w[1], en, w[3], w[4])] += 1
def level(h, aff):
    n = len(letters(h))
    return {2: 1, 3: 2, 4: 3, 5: 4, 6: 4}.get(n)
PLAN = {1: 3, 2: 5, 3: 4, 4: 4}   # lessons per level, 8 words each
PER = 8
byLevel = collections.defaultdict(list); seenTl = set()
for h, n in forms.most_common():
    (tl, en, rank, aff), _ = info[h].most_common(1)[0]
    lv = level(h, aff)
    if not lv or len(byLevel[lv]) >= PLAN[lv] * PER or tl in seenTl: continue
    seenTl.add(tl)
    L = lemmas.get(rank) if rank else None
    ru = L['ru'] if L else ''
    base = L['ar'] if L and u.normalize('NFC', L['ar']) != u.normalize('NFC', h) else ''   # dictionary form when this is an inflected form
    byLevel[lv].append({'h': h, 'tl': tl, 'en': en, 'ru': ru, 'b': base, 'n': n})
# extra levels (appended; the first pass above is unchanged so saved progress keeps pointing at the same lessons)
def level2(h, aff):
    n = len(letters(h))
    return 5 if n in (3, 4, 5) else 6 if n in (6, 7, 8) else 7 if n >= 9 else None
PLAN2 = {5: 6, 6: 6, 7: 4}
used = {w['h'] for ws in byLevel.values() for w in ws}
for h, n in forms.most_common():
    if h in used: continue
    (tl, en, rank, aff), _ = info[h].most_common(1)[0]
    lv = level2(h, aff)
    if not lv or len(byLevel[lv]) >= PLAN2[lv] * PER or tl in seenTl: continue
    seenTl.add(tl); used.add(h)
    L = lemmas.get(rank) if rank else None
    base = L['ar'] if L and u.normalize('NFC', L['ar']) != u.normalize('NFC', h) else ''
    byLevel[lv].append({'h': h, 'tl': tl, 'en': en, 'ru': L['ru'] if L else '', 'b': base, 'n': n})
lessons = []
for lv in sorted(byLevel):
    ws = byLevel[lv]
    for i in range(0, len(ws) - PER + 1, PER): lessons.append({'lv': lv, 'w': ws[i:i + PER]})

# ---- verses: a few famous ones + the shortest verses of the Torah ------------------------------
def sOf(b, c): return next(x['s'] for x in books['chapters'] if x['b'] == b and x['c'] == c)
FAMOUS = [(4, 1, 1, '«В начале было Слово»', '“In the beginning was the Word”'), (1, 6, 9, 'Отче наш · 1', 'Our Father · 1'),
          (1, 6, 10, 'Отче наш · 2', 'Our Father · 2'), (1, 6, 11, 'Отче наш · 3', 'Our Father · 3'),
          (3, 1, 28, '«Радуйся, Благодатная»', '“Hail, full of grace”'), (4, 3, 16, '«Так возлюбил Бог мир»', '“God so loved the world”'),
          (4, 14, 6, '«Я есмь путь и истина и жизнь»', '“I am the way, the truth and the life”'), (1, 5, 3, '«Блаженны нищие духом»', '“Blessed are the poor in spirit”'),
          (9, 4, 8, '«Бог есть любовь»', '“God is love”'), (28, 50, 3, '«Помилуй мя, Боже»', '“Have mercy on me, O God”'),
          (28, 22, 1, '«Господь пасет мя»', '“The Lord is my shepherd”'), (28, 150, 6, '«Всякое дыхание да хвалит Господа»', '“Let every breath praise the Lord”')]
def verse(s, a):
    v = next(x for x in chapters[s] if x['a'] == a)
    return {'k': f'{s}:{a}', 'w': [w[:4] for w in v['w']], 'ru': v.get('ru', ''), 'en': v.get('en', '')}
famous = [{**verse(sOf(b, c), a), 'tru': ru, 'ten': en} for b, c, a, ru, en in FAMOUS]
fk = {v['k'] for v in famous}
short = []
for s, vs in chapters.items():
    for v in vs:
        n = len(v['w'])
        if 3 <= n <= 7 and f"{s}:{v['a']}" not in fk: short.append((n, s, v['a']))
more = [verse(s, a) for n, s, a in sorted(short)[40:120]]
short = [verse(s, a) for n, s, a in sorted(short)[:40]]
short.sort(key=lambda v: tuple(map(int, v['k'].split(':'))))

# ---- audio: one file per distinct word, one per verse -------------------------------------------
say = lambda h: monotonic(h).strip()
words = {}
def wid(h):
    h = PUN.sub('', h.replace('’', '')) or h
    if h not in words: words[h] = len(words) + 1
    return words[h]
for L in lessons[:16]:
    for w in L['w']: w['a'] = wid(w['h'])
for v in famous + short:
    v['wa'] = [wid(w[0]) for w in v['w']]
# keep the original id order: old lessons, famous, short; then everything new
old_n = 16
for L in lessons[old_n:]:
    for w in L['w']: w['a'] = wid(w['h'])
for v in more: v['wa'] = [wid(w[0]) for w in v['w']]
verses = {v['k']: i + 1 for i, v in enumerate(famous + short + more)}
for v in famous + short + more: v['va'] = verses[v['k']]

# ---- phrases: the most frequent 2-4 word sequences of the Torah ------------------------------
def gl(w):
    L = lemmas.get(w[3]) if w[3] else None
    ru = L['ru'].split(';')[0].split('(')[0].split(',')[0].strip() if L and L['id'] != 1 else ('арт.' if L else '')
    return ru, clean_en(w[2])
grams = {2: collections.Counter(), 3: collections.Counter(), 4: collections.Counter()}; ginfo = {}
for s_, vs in chapters.items():
    for v in vs:
        ws = v['w']
        for n in (2, 3, 4):
            for i in range(len(ws) - n + 1):
                seg = ws[i:i + n]; hs = tuple(PUN.sub('', w[0].replace('’', '')) for w in seg)
                if not all(OK.match(h) for h in hs) or not all(re.match(r"^[a-zA-Zàáéíóúâêîôûäëïöü'\-]+$", w[1]) for w in seg): continue
                grams[n][hs] += 1
                ginfo.setdefault(hs, (seg, f"{s_}:{v['a']}", v.get('ru', ''), v.get('en', '')))
PPLAN = {4: 18, 3: 30, 2: 36}
chosen = {}; tls = set()
for n in (4, 3, 2):
    out = []
    for hs, c in grams[n].most_common():
        if len(out) >= PPLAN[n]: break
        seg = ginfo[hs][0]; tl = ' '.join(w[1] for w in seg)
        if tl in tls: continue
        if any(' '.join(hs) in ' '.join(b) for m in chosen for b in chosen[m]): continue   # already inside a longer phrase
        tls.add(tl); out.append(hs)
    chosen[n] = out
phrases = []; pid = 0
for n in (2, 3, 4):
    for i in range(0, len(chosen[n]), 6):
        grp = []
        for hs in chosen[n][i:i + 6]:
            seg, k, vru, ven = ginfo[hs]; pid += 1
            g = [gl(w) for w in seg]
            grp.append({'h': [PUN.sub('', w[0].replace('’', '')) for w in seg], 'tl': [w[1] for w in seg], 'g': [x[0] for x in g], 'ge': [x[1] for x in g],
                        'wa': [wid(w[0]) for w in seg], 'pa': pid, 'n': grams[n][hs], 'k': k, 'vru': vru, 'ven': ven})
        phrases.append({'n': n, 'p': grp})
# ---- line lessons: 5 verses each, shortest first ------------------------------------------------
pool = sorted(short + more, key=lambda v: (len(v['w']), tuple(map(int, v['k'].split(':')))))
lines = [{'v': [v['k'] for v in pool[i:i + 5]]} for i in range(0, len(pool) - 4, 5)]
json.dump({'lessons': lessons, 'famous': famous, 'short': short, 'more': more, 'phrases': phrases, 'lines': lines}, open(ROOT + 'data/reading.json', 'w'), ensure_ascii=False, separators=(',', ':'))
json.dump({'w': {str(i): say(h) for h, i in words.items()},
           'v': {str(i): say(' '.join(w[0] for w in next(x for x in famous + short + more if x['k'] == k)['w'])) for k, i in verses.items()},
           'p': {str(P['pa']): say(' '.join(P['h'])) for G in phrases for P in G['p']}},
          open('reading_tts.json', 'w'), ensure_ascii=False, indent=0)
print('phrases', [(G['n'], len(G['p'])) for G in phrases], 'lines', len(lines), 'more', len(more))
print('lessons', len(lessons), collections.Counter(L['lv'] for L in lessons), 'famous', len(famous), 'short', len(short), 'word audio', len(words), 'verse audio', len(verses))
for L in lessons[:16:3]: print(L['lv'], [(w['h'], w['tl'], w['ru'] or w['en']) for w in L['w']])
for v in famous[:3] + short[:3]: print(v['k'], ' '.join(w[1] for w in v['w']))

#!/usr/bin/env python3
"""Logos app data: STEPBible TAGNT Byzantine text (CC BY) + Synodal (PD) + KJV (PD).
Chapters numbered globally (s) in the Orthodox New Testament book order."""
import json, collections, unicodedata
from translit import word as tl
N = lambda s: unicodedata.normalize('NFC', s)
OUT = '../app/public/data/'
W = json.load(open('tagnt_byz.json'))
syn = json.load(open('raw/ru_synodal.json', encoding='utf-8-sig'))[-27:]
kjv = json.load(open('raw/en_kjv.json', encoding='utf-8-sig'))[-27:]
TAG = ["Mat","Mrk","Luk","Jhn","Act","Rom","1Co","2Co","Gal","Eph","Php","Col","1Th","2Th","1Ti","2Ti","Tit","Phm","Heb","Jas","1Pe","2Pe","1Jn","2Jn","3Jn","Jud","Rev"]
# (tag, ru, greek) in Orthodox order
ORTH = [("Mat","От Матфея","Κατὰ Ματθαῖον"),("Mrk","От Марка","Κατὰ Μᾶρκον"),("Luk","От Луки","Κατὰ Λουκᾶν"),("Jhn","От Иоанна","Κατὰ Ἰωάννην"),
 ("Act","Деяния апостолов","Πράξεις τῶν Ἀποστόλων"),("Jas","Иакова","Ἰακώβου"),("1Pe","1 Петра","Πέτρου Α΄"),("2Pe","2 Петра","Πέτρου Β΄"),
 ("1Jn","1 Иоанна","Ἰωάννου Α΄"),("2Jn","2 Иоанна","Ἰωάννου Β΄"),("3Jn","3 Иоанна","Ἰωάννου Γ΄"),("Jud","Иуды","Ἰούδα"),
 ("Rom","К Римлянам","Πρὸς Ῥωμαίους"),("1Co","1 Коринфянам","Πρὸς Κορινθίους Α΄"),("2Co","2 Коринфянам","Πρὸς Κορινθίους Β΄"),("Gal","К Галатам","Πρὸς Γαλάτας"),
 ("Eph","К Ефесянам","Πρὸς Ἐφεσίους"),("Php","К Филиппийцам","Πρὸς Φιλιππησίους"),("Col","К Колоссянам","Πρὸς Κολοσσαεῖς"),("1Th","1 Фессалоникийцам","Πρὸς Θεσσαλονικεῖς Α΄"),
 ("2Th","2 Фессалоникийцам","Πρὸς Θεσσαλονικεῖς Β΄"),("1Ti","1 Тимофею","Πρὸς Τιμόθεον Α΄"),("2Ti","2 Тимофею","Πρὸς Τιμόθεον Β΄"),("Tit","К Титу","Πρὸς Τίτον"),
 ("Phm","К Филимону","Πρὸς Φιλήμονα"),("Heb","К Евреям","Πρὸς Ἑβραίους"),("Rev","Откровение","Ἀποκάλυψις Ἰωάννου")]
EN = dict(Mat="Matthew",Mrk="Mark",Luk="Luke",Jhn="John",Act="Acts",Rom="Romans",**{"1Co":"1 Corinthians","2Co":"2 Corinthians"},Gal="Galatians",Eph="Ephesians",Php="Philippians",Col="Colossians",
 **{"1Th":"1 Thessalonians","2Th":"2 Thessalonians","1Ti":"1 Timothy","2Ti":"2 Timothy"},Tit="Titus",Phm="Philemon",Heb="Hebrews",Jas="James",**{"1Pe":"1 Peter","2Pe":"2 Peter","1Jn":"1 John","2Jn":"2 John","3Jn":"3 John"},Jud="Jude",Rev="Revelation")
ORD = {TAG.index(t)+1: i+1 for i, (t, _, _) in enumerate(ORTH)}   # tagnt book -> orthodox book no.
G = {N(a): b for a, b in (l.split('|', 1) for l in open('glosses_ru.txt', encoding='utf-8').read().strip().split('\n'))}
cnt = collections.Counter(N(w['lem']) for w in W)
top = [k for k, _ in cnt.most_common(400)]
rank = {k: i+1 for i, k in enumerate(top)}
# verses
chap = {}; verses = collections.OrderedDict()
for w in sorted(W, key=lambda w: (ORD[w['b']], w['c'], w['v'], w['n'])):
    ob = ORD[w['b']]
    if (ob, w['c']) not in chap: chap[(ob, w['c'])] = len(chap) + 1
    s = chap[(ob, w['c'])]; key = f"{s}:{w['v']}"
    v = verses.setdefault(key, {'s': s, 'a': w['v'], 'b': ob, 'tb': w['b'], 'c': w['c'], 'w': []})
    en = w['en'].replace('[', '').replace(']', '')
    v['w'].append([w['g'].replace('¶', ''), tl(w['g']), en, rank.get(N(w['lem']), 0), ''])
def get(src, b, c, a):
    try: return src[b-1]['chapters'][c-1][a-1]
    except IndexError: return ''
def ru_for(tb, c, a):
    if TAG[tb-1] == 'Rom' and c == 16 and a >= 25: return get(syn, tb, 14, a - 1)   # Synodal keeps the doxology at 14:24-26
    r = get(syn, tb, c, a)
    return r or '(в Синодальном переводе входит в предыдущий стих)'
for v in verses.values():
    v['ru'] = ru_for(v['tb'], v['c'], v['a']); v['en'] = get(kjv, v['tb'], v['c'], v['a'])
miss = [k for k, v in verses.items() if not v['ru'] or not v['en']]
print('verses', len(verses), 'chapters', len(chap), 'missing translation', len(miss), miss[:8])
pack = lambda v: {'a': v['a'], 'w': v['w'], 'ru': v['ru'], 'en': v['en']}
bych = collections.defaultdict(list)
for v in verses.values(): bych[v['s']].append(v)
for s, vs in bych.items(): json.dump({'v': [pack(v) for v in vs]}, open(f'{OUT}ch/{s:03d}.json', 'w'), ensure_ascii=False, separators=(',', ':'))
chapters = [{'s': s, 'b': b, 'c': c, 'verses': len(bych[s])} for (b, c), s in chap.items()]
books = [{'b': i+1, 'en': EN[t], 'ru': ru, 'tr': tl(gr.split()[-1]) if False else '', 'he': gr, 'chapters': [c['s'] for c in chapters if c['b'] == i+1]} for i, (t, ru, gr) in enumerate(ORTH)]
json.dump({'books': books, 'chapters': chapters, 'parashot': []}, open(OUT + 'books.json', 'w'), ensure_ascii=False, separators=(',', ':'))
# lemmas + examples: short verses (4-11 words), Gospels first, one per chapter
forms = collections.defaultdict(collections.Counter); posc = collections.defaultdict(collections.Counter); occ = collections.defaultdict(list); lg = {}
for v in verses.values():
    pass
for w in W:
    k = N(w['lem'])
    if k in rank:
        forms[k][w['g']] += 1; posc[k][w['m'].split('-')[0]] += 1; lg.setdefault(k, w['lg'])
for key, v in verses.items():
    for x in v['w']:
        if x[3]: occ[x[3]].append(key)
def score(k):
    v = verses[k]; n = len(v['w']); return (0 if 4 <= n <= 11 else 1 if n <= 15 else 3, 0 if v['b'] <= 4 else 1, n)
lemmas = []; examples = {}
POS = {'N': 'N', 'V': 'V', 'A': 'A', 'T': 'T', 'P': 'P', 'C': 'C', 'ADV': 'D', 'PREP': 'R', 'CONJ': 'C', 'PRT': 'T', 'INJ': 'T'}
for k in top:
    r = rank[k]; ex = []; used = set()
    for vk in sorted(dict.fromkeys(occ[r]), key=score):
        ch = vk.split(':')[0]
        if ch in used: continue
        ex.append(vk); used.add(ch)
        if len(ex) == 3: break
    for e in ex: examples[e] = pack(verses[e])
    p = posc[k].most_common(1)[0][0]
    lemmas.append({'id': r, 'ar': k.split(',')[0].strip(), 'tr': tl(k.split(',')[0]), 'pos': 'Np' if p == 'N' and k[:1].isupper() else POS.get(p, p[:1]), 'count': cnt[k],
                   'ru': G[k], 'en': lg[k], 'forms': [f for f, _ in forms[k].most_common(4) if N(f) != N(k.split(',')[0])][:3], 'ex': ex})
json.dump({'lemmas': lemmas, 'counts': [l['count'] for l in lemmas], 'totalWords': len(W)}, open(OUT + 'lemmas.json', 'w'), ensure_ascii=False, separators=(',', ':'))
json.dump(examples, open(OUT + 'examples.json', 'w'), ensure_ascii=False, separators=(',', ':'))
json.dump({'items': [], 'lessons': []}, open(OUT + 'affixes.json', 'w'))
stats = [{'t': sum(len(v['w']) for v in bych[c['s']]), 'c': dict(collections.Counter(x[3] for v in bych[c['s']] for x in v['w'] if x[3]))} for c in chapters]
json.dump(stats, open(OUT + 'chapter_stats.json', 'w'), separators=(',', ':'))
print('lemmas', len(lemmas), 'examples', len(examples), 'sample', verses['1:1']['w'][:3], verses['1:1']['ru'][:60])

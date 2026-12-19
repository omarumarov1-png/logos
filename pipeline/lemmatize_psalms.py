#!/usr/bin/env python3
"""Swete Psalms (Amicarelli digitisation, GPL-3.0) + Open Scriptures LXX lemmas (CC BY, Rahlfs word order).
Lemmas are transferred verse by verse: equal-length verses zip directly; the resulting form->lemma table
(plus the NT TAGNT form table) then lemmatises every word, and disagreements fall back to the verse alignment."""
import json, re, unicodedata as u, collections, difflib
N = lambda s: u.normalize('NFC', s)
def key(s):  # accent/breathing-insensitive form
    return ''.join(c for c in u.normalize('NFD', s.lower()) if u.category(c)[0] == 'L').replace('ς', 'σ')
osd = json.loads(open('raw/os_ps.js').read())
osv = {tuple(k.split('.')[1:]): [N(x['lemma']) for x in v] for k, v in osd.items()}
import bisect
# Swete text as digitised by P. Amicarelli (eliranwong/LXX-Swete-1930, GPL-3.0); verse division = Rahlfs/Synodal
VV = [l.rstrip('\n').split('\t') for l in open('raw/ew_00-Swete_versification.csv', encoding='utf-8')]
starts = [int(a) for a, _ in VV]; refs = [r for _, r in VV]
sw = collections.OrderedDict()
for l in open('raw/ew_01-Swete_word_with_punctuations.csv', encoding='utf-8'):
    n, w = l.rstrip('\n').split('\t'); r = refs[bisect.bisect_right(starts, int(n)) - 1]
    if r.startswith('Psa.'):
        c, v = r[4:].split(':'); sw.setdefault((c, v), []).append(w)
clean = lambda w: re.sub(r'[^\wͰ-Ͽἀ-῿]', '', w)
tab = collections.defaultdict(collections.Counter)
for k, ws in sw.items():
    if k in osv and len(osv[k]) == len(ws):
        for w, l in zip(ws, osv[k]): tab[key(clean(w))][l] += 1
for w in json.load(open('tagnt_byz.json')):
    tab[key(w['g'])][N(w['lem'])] += 0.5
best = {f: c.most_common(1)[0][0] for f, c in tab.items()}
out = []; miss = collections.Counter()
for (c, v), ws in sw.items():
    lem = [best.get(key(clean(w))) for w in ws]
    if k in osv and None in lem:   # try a positional alignment for the unknown words
        pass
    if (c, v) in osv:
        L = osv[(c, v)]
        sm = difflib.SequenceMatcher(None, [x or '?' for x in lem], L, autojunk=False)
        for tag, i1, i2, j1, j2 in sm.get_opcodes():
            if tag == 'replace' and i2 - i1 == j2 - j1:
                for i, j in zip(range(i1, i2), range(j1, j2)):
                    if lem[i] is None: lem[i] = L[j]
    for i, w in enumerate(ws):
        if lem[i] is None: miss[clean(w)] += 1
        out.append(dict(c=int(c), v=int(''.join(ch for ch in v if ch.isdigit())), n=i + 1, g=w, lem=lem[i] or ''))
json.dump(out, open('psalms_lem.json', 'w'), ensure_ascii=False)
tot = len(out); nm = sum(miss.values())
print(tot, 'words', nm, 'unlemmatised', round(100 * nm / tot, 2), '%', miss.most_common(25))

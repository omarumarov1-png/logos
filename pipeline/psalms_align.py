#!/usr/bin/env python3
"""Swete words (psalms_lem.json), lemmas renamed to the NT (TAGNT) headwords where the same word. Output psalms_words.json: [{c,v,g,lem}]"""
import json, difflib, collections, unicodedata as u
N = lambda s: u.normalize('NFC', s)
def key(s): return ''.join(c for c in u.normalize('NFD', s.lower()) if u.category(c)[0] == 'L').replace('ς', 'σ')
W = json.load(open('tagnt_byz.json'))
ntl = collections.Counter(N(w['lem']) for w in W)
canon = {}
for l, n in ntl.most_common():          # most frequent NT lemma wins a shared key
    for alt in l.split(','):
        canon.setdefault(key(alt.strip()), l)
ALIAS = {'μου': 'ἐγώ', 'μέ': 'ἐγώ', 'μοί': 'ἐγώ', 'ἐμέ': 'ἐγώ', 'ἐμοί': 'ἐγώ', 'ἐμοῦ': 'ἐγώ', 'σοῦ': 'σύ', 'σέ': 'σύ', 'σοί': 'σύ',
         'πορεύομαι': 'πορεύω', 'ἀπόλλυμι': 'ἀπολλύω', 'σώζω': 'σῴζω', 'ἀλληλουϊα': 'ἀλληλουϊά', 'ἀλληλούϊα': 'ἀλληλουϊά'}
def C(l):
    if not l: return ''
    l = ALIAS.get(N(l), N(l)); return canon.get(key(l), l)
P = json.load(open('psalms_lem.json'))
out = [dict(c=w['c'], v=w['v'], g=w['g'], lem=C(w['lem'])) for w in P]   # verse division already Rahlfs/Synodal
# Swete OCR traps: Latin look-alike letters, a stray '>', control chars, all-caps first word of Ps 1
LAT = str.maketrans({'A': 'Α', 'B': 'Β', 'E': 'Ε', 'T': 'Τ', 'X': 'Χ', 'P': 'Ρ', 'K': 'Κ', 'M': 'Μ', 'H': 'Η', 'I': 'Ι', 'N': 'Ν', 'O': 'Ο', 'Z': 'Ζ', 'Y': 'Υ'})
FIX = {'ΜΑΚΑΡΙΟΣ': 'Μακάριος'}
for w in out:
    g = w['g'].translate(LAT).replace('⸂', '').replace('⸃', '').replace('⸆', '').replace('\x8d', '').replace('᾿', '’'); w['g'] = FIX.get(g, g)
out = [w for w in out if w['g'] not in ('>', '')]   # also drops text-critical marks standing alone
json.dump(out, open('psalms_words.json', 'w'), ensure_ascii=False)
cnt = collections.Counter(w['lem'] for w in out if w['lem'])
print(len(out), 'words', len({(w['c'], w['v']) for w in out}), 'verses', len(cnt), 'lemmas')
for c, v in [(1, 1), (22, 1), (50, 3), (3, 1), (144, 13)]:
    print(c, v, ' '.join(w['g'] for w in out if w['c'] == c and w['v'] == v)[:150])

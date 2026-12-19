#!/usr/bin/env python3
"""STEPBible TAGNT (CC BY) -> words of the Byzantine text (lines whose edition list contains 'Byz').
Output tagnt_byz.json: [{b,c,v,g (greek surface), tr, en, st (Strong's base), lem, lg (lemma gloss), m (morph)}]"""
import json, re, glob
BOOKS = ["Mat","Mrk","Luk","Jhn","Act","Rom","1Co","2Co","Gal","Eph","Php","Col","1Th","2Th","1Ti","2Ti","Tit","Phm","Heb","Jas","1Pe","2Pe","1Jn","2Jn","3Jn","Jud","Rev"]
out = []; skipped = 0
for f in sorted(glob.glob('raw/TAGNT_*.txt')):
    for line in open(f, encoding='utf-8'):
        c = line.rstrip('\n').split('\t')
        m = re.match(r'^([1-3]?[A-Z][a-z]+)\.(\d+)\.(\d+)(?:\([^)]*\))?#(\d+)=', c[0])
        if not m or len(c) < 6: continue
        if 'Byz' not in c[5]: skipped += 1; continue
        bk, ch, vs, n = m.groups()
        g = re.match(r'^(\S+)\s*\(([^)]*)\)', c[1])
        if not g: continue
        st, _, morph = c[3].partition('=')
        lem, _, lg = c[4].partition('=')
        out.append(dict(b=BOOKS.index(bk)+1, c=int(ch), v=int(vs), n=int(n), g=g.group(1), tr=g.group(2), en=c[2].strip(),
                        st=re.sub(r'[A-Z]$', '', st.split('+')[0]) if st.startswith('G') else st, lem=lem.strip(), lg=lg.strip(), m=morph.strip()))
out.sort(key=lambda w: (w['b'], w['c'], w['v'], w['n']))
json.dump(out, open('tagnt_byz.json', 'w'), ensure_ascii=False)
verses = {(w['b'], w['c'], w['v']) for w in out}
print(len(out), 'words', len(verses), 'verses', skipped, 'non-Byz lines skipped')

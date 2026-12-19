"""Modern (liturgical) Greek pronunciation of polytonic text, as Latin letters with the stress marked: Βίβλος -> vívlos."""
import unicodedata, re
VOW = set('αεηιουω')
SIMPLE = dict(α='a', β='v', γ='g', δ='d', ε='e', ζ='z', η='i', θ='th', ι='i', κ='k', λ='l', μ='m', ν='n', ξ='x', ο='o', π='p', ρ='r', σ='s', ς='s', τ='t', υ='i', φ='f', χ='h', ψ='ps', ω='o')
VOICELESS = set('θκξπσςτφχψ')
ACC = {'a': 'á', 'e': 'é', 'i': 'í', 'o': 'ó', 'u': 'ú'}
def _letters(word):
    """-> list of (base letter, stressed, diaeresis)"""
    out = []
    for ch in unicodedata.normalize('NFD', word.lower()):
        if ch in '́̀͂':
            if out: out[-1][1] = True
        elif ch == '̈':
            if out: out[-1][2] = True
        elif unicodedata.category(ch) == 'Mn': continue
        elif 'α' <= ch <= 'ω' or ch == 'ς': out.append([ch, False, False])
    return out
def word(w):
    L = _letters(w); res = []; i = 0; stressed_at = None
    while i < len(L):
        c, st, di = L[i]; nx = L[i+1] if i+1 < len(L) else None; nn = L[i+2][0] if i+2 < len(L) else ''
        two = c + (nx[0] if nx else '')
        if nx and not nx[2] and two in ('αι', 'ει', 'οι', 'υι', 'ου'):
            s = {'αι': 'e', 'ει': 'i', 'οι': 'i', 'υι': 'i', 'ου': 'u'}[two]
            if st or nx[1]: stressed_at = len(res)
            res.append(s); i += 2; continue
        if nx and not nx[2] and two in ('αυ', 'ευ', 'ηυ'):
            v = {'α': 'a', 'ε': 'e', 'η': 'i'}[c]
            if st or nx[1]: stressed_at = len(res)
            res.append(v); res.append('f' if (not nn or nn in VOICELESS) else 'v'); i += 2; continue
        if two == 'μπ': res.append('b' if i == 0 else 'mb'); i += 2; continue
        if two == 'ντ': res.append('d' if i == 0 else 'nd'); i += 2; continue
        if two == 'γγ': res.append('ng'); i += 2; continue
        if two == 'γκ': res.append('g' if i == 0 else 'ng'); i += 2; continue
        if two in ('γχ', 'γξ'): res.append('n'); i += 1; continue
        if c == 'γ' and nx and (nx[0] in 'ειηυ' or two in ('αι',)): res.append('y'); i += 1; continue
        if c in VOW and st: stressed_at = len(res)
        res.append(SIMPLE.get(c, '')); i += 1
    if stressed_at is not None and sum(1 for x in res if x and x[0] in 'aeiou') > 1:
        s = res[stressed_at]; res[stressed_at] = re.sub(r'[aeiou]', lambda m: ACC[m.group(0)], s, count=1)
    return ''.join(res)
def monotonic(w):
    """Polytonic -> monotonic for TTS: drop breathings/iota subscript, any accent -> tonos."""
    out = []
    for ch in unicodedata.normalize('NFD', w):
        if ch in '̀͂': out.append('́')
        elif ch in '̓̔ͅ': continue
        else: out.append(ch)
    return unicodedata.normalize('NFC', ''.join(out))
if __name__ == '__main__':
    for t in 'Βίβλος γενέσεως Ἰησοῦ Χριστοῦ υἱοῦ Δαυὶδ υἱοῦ Ἀβραάμ Ἐν ἀρχῇ ἦν ὁ λόγος εὐαγγέλιον Πνεῦμα ἐγγίζω ἄγγελος αὐτός Εὐχαριστῶ'.split():
        print(t, word(t), monotonic(t))

# lblcls2 = lblcls + 덩이 짝 맞춤(− 줄 묶음 ↔ + 줄 묶음 차례대로) + 짝 없는 −/+ 줄 = 목록 밖(1 은 짝 없는 − 를 말없이 버림 → 32 6 줄 놓침 · 261227 탑)
# 쓰는 법: python3 -I lblcls2.py <ana5.txt> <label-diff.txt>   · 자기 검사: python3 -I lblcls2.py --self
import sys, re, difflib, html
TOK = re.compile(r'"[^"]*"|>[^<]+<|[^\s"<>=]+')
def toks(x): return [t.strip('"><').strip() for t in TOK.findall(x)]
def chunks(a, b):   # 토큰(속성 값·글 마디·낱말) 단위 — 글자 단위는 긴 줄에서 엉뚱하게 갈라 거짓 «목록 밖»(261227 32 둘)
    ta, tb = toks(a), toks(b); sm = difflib.SequenceMatcher(None, ta, tb, autojunk=False)
    return [(' '.join(ta[i1:i2]), ' '.join(tb[j1:j2]), ta[i1:i2], tb[j1:j2]) for t, i1, i2, j1, j2 in sm.get_opcodes() if t != 'equal']
def run(ana, ld):
    ADD = html.unescape('\n'.join(l[1:] for l in ld if l.startswith('+') and not l.startswith('+++')))
    DEL = html.unescape('\n'.join(l[1:] for l in ld if l.startswith('-') and not l.startswith('---')))
    out = []; ok = bad = 0; blk = None; mi = []; pl = []; sp = [0]
    def flush():
        nonlocal ok, bad
        for i in range(max(len(mi), len(pl))):
            o = mi[i] if i < len(mi) else None; n = pl[i] if i < len(pl) else None
            if o is None or n is None:
                bad += 1; out.append(f'{blk} ✗ 짝 없는 {"+" if o is None else "−"} 줄: {(n or o)[:120]}'); continue
            if o.strip() == n.strip() or not chunks(o, n): sp[0] += 1; out.append(f'{blk} ~ 공백·차례만 다름: {o.strip()[:100]}'); continue
            cs = chunks(o, n)
            miss = [f'«{x[:60]}»→«{y[:60]}»' for x, y, xs, ys in cs if any(t and t not in ADD for t in ys) or any(t and t not in DEL for t in xs)]
            if miss: bad += 1; out.append(f'{blk} ✗ 라벨 목록 밖: ' + ' · '.join(miss[:3]))
            else: ok += 1; out.append(f'{blk} ✓ 라벨 글: ' + ' · '.join(f'«{x[:40]}»→«{y[:40]}»' for x, y, _, _ in cs[:2]))
        mi.clear(); pl.clear()
    for l in ana:
        m = re.match(r'^(\S+) 음성', l)
        if m: flush(); blk = m.group(1); continue
        m = re.match(r'^\s+([-+])\s(.*)$', l)
        if not m: continue
        sg, txt = m.group(1), html.unescape(m.group(2).strip())
        if sg == '-':
            if pl: flush()
            mi.append(txt)
        else: pl.append(txt)
    flush()
    return out, ok, bad, sp[0]
if sys.argv[1] == '--self':
    LD = ['+  t="Delete"', '-  t="삭제"']
    A = ['32 음성', '     -  <b t="삭제">', '     -  <i>x</i>', '     +  <b t="Delete">']   # 짝 맞음 1 + 짝 없는 − 1
    o, k, b, _ = run(A, LD); assert (k, b) == (1, 1), (k, b, o)
    o, k, b, _ = run(['39 음성', '     -  <b t="삭제">', '     +  <b t="Gone">'], LD); assert (k, b) == (0, 1), (k, b, o)
    o, k, b, w = run(['32 음성', '     -  <b t="긴 한글 글 — 그림자는 원 그래프만" aria="x">', '     +  <b t="Long — shadow pie only" aria="x">'], ['+ t="Long — shadow pie only"', '- t="긴 한글 글 — 그림자는 원 그래프만"']); assert (k, b) == (1, 0), (k, b, o)
    o, k, b, w = run(['32 음성', '     -    <i>a</i>', '     +  <i>a</i>'], LD); assert (k, b, w) == (0, 0, 1), (k, b, w, o)
    print('self OK'); sys.exit(0)
o, k, b, w = run(open(sys.argv[1]).read().splitlines(), open(sys.argv[2]).read().splitlines())
print('\n'.join(o)); print(f'라벨 글 줄 {k} · 목록 밖 {b} · 공백·차례만 {w}')

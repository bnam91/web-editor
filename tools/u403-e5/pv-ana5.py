# pv-ana5 = pv-ana4 + 다름 줄 안 자름(4 는 블럭마다 6 줄만 → 32 130 줄 중 6 만 lblcls 에 감 · 261227 탑)
import os,re,difflib,sys,json
H=os.path.expanduser('~/.gd-work/hub-in'); A,B,X=sys.argv[1:4]
ID=re.compile(r'\b[a-z][a-z0-9]{1,5}_[a-z0-9]{5,9}(?:_[a-z0-9]{5,9})?\b')
def rd(t,n):
  p=f'{H}/u403-pv3-{t}/{n}.html' if t!='g2' else f'{H}/u403-pv3-g2/{n}.html'
  return [ID.sub('ID',l) for l in open(p).read().split('\n')] if os.path.exists(p) else None
def groups(d):
  # 접기 단추 덩이(ui-fold 줄부터 </button> 까지) 걷고 남은 바뀐 줄
  out=[];skip=0
  for l in d:
    s=l[1:].strip()
    if 'ui-fold' in s and 'data-fold-for' in s: skip=1; continue
    if skip:
      if s.startswith('</button>'): skip=0
      continue
    out.append(l)
  return out
rows=[]
for f in sorted(os.listdir(f'{H}/u403-pv3-{A}')):
  n=f[:-5]; a,b,x=rd(A,n),rd(B,n),rd(X,n)
  ja=json.load(open(f'{H}/u403-pv3-{A}.json')).get(n,{}); jx=json.load(open(f'{H}/u403-pv3-{X}.json')).get(n,{})
  if a is None or x is None or 'err' in ja or 'err' in jx: rows.append((n,'못 잼 '+(ja.get('err') or jx.get('err') or '파일 없음')[:90])); continue
  neg=[l for l in difflib.unified_diff(a,b,lineterm='',n=0) if l[:1] in '+-' and not l.startswith(('+++','---'))]
  d=[l for l in difflib.unified_diff(a,x,lineterm='',n=0) if l[:1] in '+-' and not l.startswith(('+++','---'))]
  noisy={l[1:] for l in neg}; d=[l for l in d if l[1:] not in noisy]   # 바탕 두 판도 갈린 줄(레이아웃 흔들림) = 판정 밖
  fold=sum(1 for l in d if 'data-fold-for' in l and l[0]=='+'); rest=groups(d)
  if neg or d: rows.append((n,f'음성(바탕두번) {len(neg)} · 머리 diff {len(d)} · 접기단추+ {fold} · 접기 밖 {len(rest)}', rest, neg[:3]))
for r in rows:
  print(r[0], r[1])
  if len(r)>2:
    for l in r[2]: print("    ",l)
    for l in r[3]: print("    neg",l)

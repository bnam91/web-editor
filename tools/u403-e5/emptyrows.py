# 칸 전부 std-empty + 라벨 보이는 줄 셈(지디 261227 apply 위험 대조) · 쓰는 법: python3 -I emptyrows.py <sp 폴더>
import json,sys,os,collections
sp=sys.argv[1]; D=os.path.join(sp,'dump'); N=json.load(open(os.path.join(sp,'CT-SKEL-NARROW-261226.json')))
closed={}
for r in N['rows']:
    if r.get('v')=='닫힘(까닭)': closed.setdefault((r['block'],r['target'].split('/')[-1].split(':')[0].split('#')[0]),r.get('closeKind') or r.get('why','')[:30])
hits=[]; hidden=[]
for f in sorted(os.listdir(D)):
    if not f.endswith('.json'): continue
    j=json.load(open(os.path.join(D,f))); b=f[:-5]
    def walk(x,doc):
        if isinstance(x,dict):
            doc=x.get('doc',doc)
            if 'rid' in x and 'slots' in x and x.get('vis') and x['slots'] and all(s.get('empty') for s in x['slots']) and any(l.get('text') for l in x.get('labs',[])):
                hits.append((b,doc,x['rid'],[l['text'] for l in x['labs']][:2],len(x['slots']),x.get('keepOld'),x.get('whole'),bool(x.get('dim')) or any(s.get('dim') for s in x['slots']),any(s.get('skel') for s in x['slots'])))
            if 'rid' in x and 'slots' in x and not x.get('vis') and x['slots'] and all(s.get('empty') for s in x['slots']): hidden.append((b,x['rid']))
            for v in x.values(): walk(v,doc)
        elif isinstance(x,list):
            for v in x: walk(v,doc)
    walk(j,'')
print('빈 라벨 줄(보임)',len(hits),'· 블럭',len({h[0] for h in hits}),'· 숨은 빈 줄(앱 노드 0)',len(hidden))
C=collections.Counter(('닫힘 '+str(closed[(h[0],h[2])]) if (h[0],h[2]) in closed else '닫힘 아님')+(' · dim' if h[7] else '')+(' · skel' if h[8] else '') for h in hits); print(dict(C))
print('블럭',sorted({h[0] for h in hits}))
import os as _o
if _o.environ.get('ALL')!='1': hits=[h for h in hits if (h[0],h[2]) not in closed]
for h in hits: print(' ',h[0],str(h[1])[:28],h[2],h[3],'칸',h[4],'· 닫힘' if (h[0],h[2]) in closed else '· 닫힘 아님',closed.get((h[0],h[2]),''))

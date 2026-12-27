#!/bin/zsh
# U403 lbl42 e5(0c7c29d · 앱 글 둘)(다리 stateWhy = «닫힘(까닭)» 별 칸 · 양성 = 31 까닭 지운 js/dstd 사본) · 도구 tools-e5(e3 + 빈 탭 문서 기준 a4007e50 + end-slot-checker 이름 027d6889 계열) · 판 $2 · 카탈로그 $3
# 옛: · 카탈로그 45a81db(대성 도구 skel-tools-261227b e02b11a2 · env 사본) · 판 6ffa1c85c · 카탈로그 dd6459a 사본 · 1=전수 2=unfold 양성대조(29 · create-gif 줄 지운 카탈로그 · 그냥 vs UNFOLD=0)
export PATH=/usr/local/bin:/opt/homebrew/bin:/usr/bin:/bin:$PATH
R=~/.gd-work/u403-skel; W=~/.gd-work/lb-export-gif-yt-26; cd $W || exit 9
[ -z "$(git status --porcelain)" ] || { echo "DIRTY 멈춤"; exit 7; }
HD=${2:?머리}; CATD=${3:?카탈로그}; git checkout -q --detach $HD && [ "$(git rev-parse --short=9 HEAD)" = $HD ] || { echo CO실패; exit 8; }
echo "HEAD $(git rev-parse --short=9 HEAD) · electron $(node -p "require('./node_modules/electron/package.json').version") · lock $(md5 -q package-lock.json) · nm-link $(find . -maxdepth 2 -type l -lname '*web-editor*' | wc -l | tr -d ' ') · tools $(md5 -q $R/tools-e5/compare.cjs) · $(date +%H:%M:%S)"
export APP_ROOT=$W
run() { # $1=SP $2=CAT $3..=dump 인자
  local sp=$1 cat=$2; shift 2; mkdir -p $sp/dump; cp $R/tools-e5/feat.js $R/tools-e5/ctgtb4.json $R/tools-e5/meta.json $sp/
  export SKEL_SP=$sp SKEL_CAT=$cat
  [ -e $cat/app ] || ln -s $W $cat/app; echo "cat/app -> $(readlink $cat/app) · $(git -C $cat/app rev-parse --short=9 HEAD)"   # section-view 가 /app/js 를 읽음(rp-serve/catalog/app 꼴)
  python3 -m http.server 8941 --bind 127.0.0.1 --directory $cat > $sp/http.log 2>&1 & local hp=$!; sleep 2
  node $R/tools-e5/app-dump.cjs "$@" > $sp/dump.log 2>&1; echo "dump rc=$? · $(ls $sp/dump | grep -c json) json · $(tail -1 $sp/dump.log | cut -c1-120)"
  node $R/tools-e5/extract.cjs 8941 > $sp/extract.log 2>&1; echo "extract rc=$?"
  kill -TERM $hp
  node $R/tools-e5/compare.cjs > $sp/compare.log 2>&1; echo "compare rc=$? $(tail -1 $sp/compare.log | cut -c1-120)"
}
S0=$(date +%s)
case $1 in
 1) run $R/sp-l42e5 $CATD all
    node $R/tools-e5/labels-cmp.cjs > $R/sp-l42e5/labels.log 2>&1; echo "labels rc=$?"; node $R/tools-e5/empty-comp.cjs > $R/sp-l42e5/empty.log 2>&1; echo "empty rc=$?"
    N=$(ls $R/sp-l42e5/dump | grep -c "^[0-9a-z]*\.json$"); [ $N -ge 80 ] || { echo "★덤프 $N 개 — 멈춤(무효)"; exit 5; }
    SKEL_SP=$R/sp-l42e5 node $R/tools-e5/statewhy.mjs || { echo "★statewhy 실패 — 멈춤"; exit 6; }
    node $R/tools-e5/narrow.cjs > $R/sp-l42e5/narrow.log 2>&1; echo "narrow rc=$?"
    python3 -I -c "import json,sys;j=json.load(open(sys.argv[1]));print('e5',json.dumps(j['summary'],ensure_ascii=False))" $R/sp-l42e5/CT-SKEL-NARROW-261226.json
    Q=$R/pc-sub-$(date +%H%M%S); mkdir -p $Q; cp $R/sp-l42e5/*.json $Q/; SKEL_SP=$Q U403_SUB_COUNT=1 node $R/tools-e5/compare.cjs > $Q/compare.log 2>&1; python3 -I -c "import json,sys;a=json.load(open(sys.argv[1]))['rows'];b=json.load(open(sys.argv[2]))['rows'];f=lambda R:[(r['block'],r['kind']) for r in R if '/sub-' in r['target']];print('sub 양성: 본판 sub 줄',len(f(a)),'· 세는 판',len(f(b)),f(b)[:4],'→','PASS' if not f(a) and f(b) else 'FAIL')" $R/sp-l42e5/cmp.json $Q/cmp.json
    PC=$R/pc-e5-$(date +%H%M%S); mkdir -p $PC/app/js $PC/sp; cp -R $W/js/dstd $PC/app/js/; cp $R/sp-l42e5/*.json $PC/sp/; cp -R $R/sp-l42e5/dump $PC/sp/
    python3 -I -c "
import sys;p=sys.argv[1];t=open(p).read();k=\"'grd-outline-stroke': '바깥 선을 켜면 있어요',\";n=t.count(k);t=t.replace(k,'');open(p,'w').write(t);print('양성 사본: grd-outline-stroke stateWhy 지움',n)" $PC/app/js/dstd/bridge/chart.js
    SKEL_SP=$PC/sp APP_ROOT=$PC/app node $R/tools-e5/statewhy.mjs; SKEL_SP=$PC/sp APP_ROOT=$PC/app node $R/tools-e5/narrow.cjs > $PC/sp/narrow.log 2>&1; echo "양성 narrow rc=$?"
    python3 -I -c "
import json,sys
a=json.load(open(sys.argv[1]));b=json.load(open(sys.argv[2]))
print('e5 닫힘 종류(건)',a['summary'].get('closedRows'),'· (자리)',a['summary'].get('closedSpots'),'· 덤프 sha',a['summary'].get('dumpSha'))
f=lambda R:{(r['block'],r['target']):r['v'] for r in R['rows'] if r['block'] in ('29','37','55') and 'grd-outline-stroke' in r['target']}
A,B=f(a),f(b);print('outline 본판',sorted(set(A.values())),len(A),'· 양성 사본',sorted(set(B.values())),len(B))
print('70·71·74 component 절 줄',[(r['block'],r['v'],r.get('closeKind',''),r.get('why','')[:60]) for r in a['rows'] if r['block'] in ('70','71','74') and r['target'].startswith('section-component-')]);print('단추',a['summary']['labels']);R=[r for r in a['rows'] if r['block'] in ('06','29','37','55','31')];print('29·37·55·31 피커/sub 줄',[(r['block'],r['kind'],r['target'][-40:],r['v']) for r in R if 'grid-pick' in r['target'] or '/sub-' in r['target'] or '#frame' in r['target']]);print('72 줄',[(r['v'],r.get('closeKind',''),r['target'][:50]) for r in a['rows'] if r['block']=='72' and r['v']!='일부러 둠'])
print('양성 대조','PASS' if A and set(A.values())=={'닫힘(까닭)'} and B and set(B.values())=={'아님(고칠 것)'} else 'FAIL')" $R/sp-l42e5/CT-SKEL-NARROW-261226.json $PC/sp/CT-SKEL-NARROW-261226.json ;;
esac
echo "걸린 $(( $(date +%s) - S0 ))초"
git checkout -q tp/0916-export-gif-yt-26 && echo "되돌림 $(git branch --show-current) $(git rev-parse --short=9 HEAD) · 끝 $(date +%H:%M:%S)"

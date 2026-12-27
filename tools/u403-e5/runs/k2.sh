#!/bin/zsh
# U403 ⓒ 70 export 머리 받는 자 · 양성 89a23e2d1 · 음성 blk37
export PATH=/usr/local/bin:/opt/homebrew/bin:/usr/bin:/bin:$PATH
H=~/.gd-work/hub-in; R=~/.gd-work/u403-skel; W=~/.gd-work/lb-export-gif-yt-26; G=78edaf983; cd $W || exit 9
[ -z "$(git status --porcelain)" ] || { echo "DIRTY 멈춤"; exit 7; }
co() { git checkout -q --detach $1 && [ "$(git rev-parse --short=9 HEAD)" = "$1" ] || { echo "CO 실패 $1"; exit 8; }; echo "HEAD $1 · electron $(node -p "require('./node_modules/electron/package.json').version") · lock $(md5 -q package-lock.json) · nm-link $(find . -maxdepth 2 -type l -lname '*web-editor*' | wc -l | tr -d ' ') · node $(node -v) $(node -p process.arch) · 앱 diff($G) $(git diff --name-only $G HEAD | grep -vc '^tests/') · $(date +%T)"; }
P="npx playwright test --config=tests/dom/playwright.dom.config.js --retries=0 --reporter=line"
S0=$(date +%s)
for C in ae18d9f0a 1b5a542e8; do co $C; ${=P} tests/dom/u403-keepold-shell.dom.spec.js > $H/u403-k2-$C.log 2>&1; echo "⑥ $C rc=$? · $(grep -aE '[0-9]+ (passed|failed)' $H/u403-k2-$C.log | tr '\n' ' ')"; LC_ALL=C sed "s/\x1b\[[0-9;]*[A-Za-z]//g" $H/u403-k2-$C.log | grep -aE "Error: ★|\[k(30|21)" | cut -c1-200; done
echo "걸린 $(( $(date +%s) - S0 ))초"
git checkout -q tp/0916-export-gif-yt-26 && echo "되돌림 $(git branch --show-current) $(git rev-parse --short=9 HEAD) · 끝 $(date +%H:%M:%S)"

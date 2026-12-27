#!/bin/zsh
# U403 blk43 문(= 1f861932a 트리)
export PATH=/usr/local/bin:/opt/homebrew/bin:/usr/bin:/bin:$PATH
H=~/.gd-work/hub-in; R=~/.gd-work/u403-skel; W=~/.gd-work/lb-export-gif-yt-26; G=78edaf983; cd $W || exit 9
[ -z "$(git status --porcelain)" ] || { echo "DIRTY 멈춤"; exit 7; }
co() { git checkout -q --detach $1 && [ "$(git rev-parse --short=9 HEAD)" = "$1" ] || { echo "CO 실패 $1"; exit 8; }; echo "HEAD $1 · electron $(node -p "require('./node_modules/electron/package.json').version") · lock $(md5 -q package-lock.json) · nm-link $(find . -maxdepth 2 -type l -lname '*web-editor*' | wc -l | tr -d ' ') · node $(node -v) $(node -p process.arch) · 앱 diff($G) $(git diff --name-only $G HEAD | grep -vc '^tests/') · $(date +%T)"; }
P="npx playwright test --config=tests/dom/playwright.dom.config.js --retries=0 --reporter=line"
S0=$(date +%s)
for C in 5011e4d3c; do co $C; ${=P} tests/dom/u403-b25-detail.dom.spec.js tests/dom/u403-g37fill-68eye.dom.spec.js tests/dom/u403-sec70-pin-comp.dom.spec.js tests/dom/u403-36chat-home.dom.spec.js tests/dom/u403-38-preset.dom.spec.js tests/dom/u403-06-tag.dom.spec.js tests/dom/u403-70-export-head.dom.spec.js tests/dom/u403-preset-strong.dom.spec.js tests/dom/u403-keepold-shell.dom.spec.js > $H/u403-b43g-$C.log 2>&1; echo "⑥ $C rc=$? · $(grep -aE '[0-9]+ (passed|failed)' $H/u403-b43g-$C.log | tr '\n' ' ')"; LC_ALL=C sed "s/\x1b\[[0-9;]*[A-Za-z]//g" $H/u403-b43g-$C.log | grep -aE "Error: ★|\[c36" | cut -c1-200; done
echo "걸린 $(( $(date +%s) - S0 ))초"
git checkout -q tp/0916-export-gif-yt-26 && echo "되돌림 $(git branch --show-current) $(git rev-parse --short=9 HEAD) · 끝 $(date +%H:%M:%S)"

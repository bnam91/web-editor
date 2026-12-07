/* frame-order-366.test.mjs — 366 L 프레임 28(탑 판정 ㉡ · 표준절 live 58224a7 상태 28 = Layout 묶음 Alignment → Dimensions): 순서는 예외표 한 자리(SECTION_ORDER_EXCEPT)
 *   O1 sectionOrderFor('frame') = layout 이 size 바로 앞 · 다른 절 순서 = 전역 그대로
 *   O2 prop-frame = panel 'frame'(옛 lead 와 같은 차례 · 프레임 갈래 다) · 옛 lead 옵트인 0(게이트 G1 «frame: layout 뒤에 size») · _panel-frame import ⊆ 핀 틀(64715cd95) export ∪ comp-tab-scope STUB 열쇠(핀 페이지에서 패널이 실림 · ★기대 바뀜 2dad989e1 — 글자 박음 → 뜻)
 * 실행: node --test tests/unit/frame-order-366.test.mjs
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { execFileSync } from 'node:child_process';

const read = (f) => fs.readFileSync(new URL(`../../js/props/${f}`, import.meta.url), 'utf8');
const ctx = {}; vm.createContext(ctx);   // _section-spec = 브라우저 ESM(package 가 CJS) → ESM 문법만 벗겨 vm 에(panel-frame.test 와 같은 길)
vm.runInContext(read('_section-spec.js').replace(/^import[^\n]*\n/gm, '').replace(/^export\s+/gm, '') + '\n;globalThis.__S = { sectionOrderFor, SECTION_ORDER };', ctx);
const { sectionOrderFor, SECTION_ORDER } = ctx.__S;

test('O1 frame 순서 예외 = layout → size · 그 밖 전역', () => {
  const o = [...sectionOrderFor('frame')];
  assert.equal(o.indexOf('layout') + 1, o.indexOf('size'), '★frame 예외 없음 — Alignment(layout)가 Dimensions(size) 위가 아니다');
  assert.deepEqual(o.filter((k) => k !== 'layout'), [...SECTION_ORDER].filter((k) => k !== 'layout'), '★layout 말고 다른 절 순서까지 바뀜');
});

test('O2 prop-frame = panel frame · lead 0 · 틀 import 그대로', () => {
  const src = read('prop-frame.js');
  assert.match(src, /panel: 'frame',/, '★panel frame 아님');
  /* ★기대 바뀜(2dad989e1 · 지디 12738 · 탑): 옛 단언 = import 글자 «renderPanel, sec» 박음(6a1228e4f · 핀 틀에 없는 이름이면 S3 핀 페이지에서 prop-frame 못 실림)
   *   → 뜻: import 이름 ⊆ 핀 틀 export ∪ comp-tab-scope STUB 열쇠(A 가 핀 판에 없는 범위 이름을 false/빈 값으로 덧 · 그 spec 이 정본) — 핀 페이지에서 실리는 이름만 */
  const imp = src.match(/^import \{([^}]*)\} from '\.\/_panel-frame\.js';$/m);
  assert.ok(imp, '★_panel-frame import 줄 없음');
  const names = imp[1].split(',').map((x) => x.trim()).filter(Boolean);
  const pin = execFileSync('git', ['show', '64715cd95:js/props/_panel-frame.js'], { cwd: new URL('../../', import.meta.url), encoding: 'utf8' });
  const pinExp = new Set([...pin.matchAll(/^export (?:const|function|let) (\w+)/gm)].map((m) => m[1]));
  const cts = fs.readFileSync(new URL('../dom/comp-tab-scope.dom.spec.js', import.meta.url), 'utf8');
  const stub = new Set([...((cts.match(/const STUB = \{([^\n]*)\};/) || [, ''])[1]).matchAll(/(\w+): '/g)].map((m) => m[1]));
  assert.ok(pinExp.has('renderPanel') && pinExp.has('sec'), '[전제] 핀 틀 export 를 읽었다(renderPanel · sec)');
  assert.deepEqual(names.filter((n) => !pinExp.has(n) && !stub.has(n)), [], '★_panel-frame import 에 핀 틀에도 STUB 에도 없는 이름(S3 핀 페이지에서 패널이 안 그려짐)');
  assert.doesNotMatch(src, /lead: true/, '★옛 lead 옵트인 남음(예외표 밖 순서)');
});

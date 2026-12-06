/* frame-order-366.test.mjs — 366 L 프레임 28(탑 판정 ㉡ · 표준절 live 58224a7 상태 28 = Layout 묶음 Alignment → Dimensions): 순서는 예외표 한 자리(SECTION_ORDER_EXCEPT)
 *   O1 sectionOrderFor('frame') = layout 이 size 바로 앞 · 다른 절 순서 = 전역 그대로
 *   O2 prop-frame = panel 'frame'(옛 lead 와 같은 차례 · 프레임 갈래 다) · 옛 lead 옵트인 0(게이트 G1 «frame: layout 뒤에 size») · _panel-frame 새 이름 import 0(comp-tab-scope S3 핀 틀)
 * 실행: node --test tests/unit/frame-order-366.test.mjs
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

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
  assert.match(src, /^import \{ renderPanel, sec \} from '\.\/_panel-frame\.js';$/m, '★_panel-frame import 가 바뀜(S3 핀 틀에 없는 이름이면 패널이 안 그려짐)');
  assert.doesNotMatch(src, /lead: true/, '★옛 lead 옵트인 남음(예외표 밖 순서)');
});

/* t180-token-row-gap — TOKEN-ROW-GAP-MISMATCH-01 (시트 0.9.15 #180 · 빨 imac-탑-f7 · 고칠 손 imac-탑-f8)
 * 원문: Design 줄 사이 실측 6 · 토큰 --ui-row-gap 4 (쟝 STYLE-GAP-쟝-0915 · c249b77b9 getComputedStyle).
 *   기준 = 보이는 Design(6) → 토큰을 실제 값과 맞추고 Design·Component 둘 다 토큰을 쓰게(14796 «같은 토큰»).
 * Design·Component 두 탭 줄 = 같은 .prop-row(Component 전용 줄 간격 규칙 0 — data-rp-view 갈래 없음) ⇒ 기본 .prop-row 규칙 하나를 잰다.
 * R1 기본 .prop-row 의 줄 간격(margin-bottom)이 var(--ui-row-gap) 를 쓴다.
 * R2 :root 로 푼 --ui-row-gap = 6px(보이는 Design 값 · 고치기 전 4).
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '../..');
const A = createRequire(import.meta.url)('../../scripts/css-token-a-stage.cjs');
const { values } = A.loadCtx(ROOT);
const PROPS = fs.readFileSync(path.join(ROOT, 'css/editor-props.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');

/** 줄 머리가 «.prop-row» 하나뿐인 기본 규칙의 몸 */
function baseRowBody() {
  const m = [...PROPS.matchAll(/(^|\})\s*\.prop-row\s*\{([^}]*)\}/g)];
  assert.equal(m.length, 1, `기본 .prop-row 규칙은 하나여야 한다(${m.length})`);
  return m[0][2];
}

test('R1 기본 .prop-row 줄 간격 = var(--ui-row-gap)', () => {
  const mb = baseRowBody().match(/margin-bottom\s*:\s*([^;]+)/);
  assert.ok(mb, '.prop-row 에 margin-bottom 이 있어야 한다');
  assert.equal(mb[1].trim(), 'var(--ui-row-gap)', `줄 간격이 토큰 --ui-row-gap 을 안 쓴다: ${mb[1].trim()}`);
});

test('R2 --ui-row-gap = 6px(보이는 Design 줄 사이)', () => {
  assert.equal(values['--ui-row-gap'], '6px');
});

/* app-corners-why-on-hold-f4.test.mjs — 표준 Appearance «모서리 따로» 보류 단추 까닭 = 영어 «on hold»(P13 c36ed65dc 눈 APP_EYE_WHY 와 같은 꼴) · f4 · 빨 먼저(지디 판 261213 · 네갭 871811c9d 짚음) · 앱 0
 *  지금 앱 = APP_CORNERS_WHY «Individual corners(모서리 따로) — 보류(…)» → 빨 · P13 임자가 영어로 고친 뒤 초
 *  자 = appearanceSectionHTML({ radius: corners 없음 }) 이 그리는 #<prefix>-corners 단추(보류 갈래 · aria-disabled) 의 title·aria-label */
import test from 'node:test';
import assert from 'node:assert/strict';
import { appearanceSectionHTML } from '../../js/props/_appearance-section.js';

test('C1 모서리 따로 보류 단추 — title·aria-label 에 «on hold»(영어 · P13 꼴)', () => {
  const h = appearanceSectionHTML({ prefix: 'x', radius: { numberId: 'x-r' } });
  const tag = (h.match(/<button[^>]*id="x-corners"[^>]*>/) || [])[0];
  assert.ok(tag, '[전제] 보류 갈래 모서리 단추(#x-corners) 그려짐');
  assert.match(tag, /aria-disabled="true"/, '[전제] 보류 갈래 = aria-disabled');
  const title = (tag.match(/title="([^"]*)"/) || [])[1], aria = (tag.match(/aria-label="([^"]*)"/) || [])[1];
  assert.equal(aria, title, '[전제] aria-label = title(온 이름 한 벌)');
  assert.match(title, /on hold/, `★모서리 따로 보류 까닭 = «on hold»(지금 «${title}»)`);
});

/* page-bulk-rm.test.mjs — PAGE-BULK-ALIGN-REMOVE-01(현빈 12635 · 지디 · 탑): 앱 페이지 패널 «Bulk Align» 줄 걷기(마크업 + 배선 같이 · 죽은 배선 0)
 *   U1 prop-page.js 에 page-align-* 칸·«Bulk Align» 라벨 없음
 *   U2 배선(page-align-${align} 단추 click → 글 textAlign · label-group justifyContent 일괄) 없음 · 그 배선만 쓰던 import 0(applyBubbleSenderAlign · alignBtn)
 *   U3 (현빈 12662) 참고 이미지 줄(spl-link-count · spl-collapse-all · spl-expand-all) = Layout Guide 절 몸 안 · Export 폼(page-export-form) 밖 · id 하나씩
 *   (블럭에 이미 든 justifyContent·textAlign 손 0 = DOM page-bulk-rm B2 · 다른 블럭 Bulk Align = bulk-align-section/targets 그대로)
 * 실행: node --test tests/unit/page-bulk-rm.test.mjs
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const PAGE = fs.readFileSync(new URL('../../js/props/prop-page.js', import.meta.url), 'utf8');

test('U1 페이지 패널 Bulk Align 칸 없음', () => {
  assert.doesNotMatch(PAGE, /page-align-(left|center|right)/, '★page-align-* 칸이 남음');
  assert.doesNotMatch(PAGE, /<span class="prop-field-label">Bulk Align<\/span>/, '★«Bulk Align» 라벨이 남음');
});

test('U2 배선·그 배선만 쓰던 import 없음', () => {
  assert.doesNotMatch(PAGE, /page-align-\$\{align\}/, '★일괄 정렬 배선이 남음');
  for (const n of ['applyBubbleSenderAlign', 'alignBtn']) {
    const uses = (PAGE.match(new RegExp(`\\b${n}\\b`, 'g')) || []).length, imported = new RegExp(`^import[^\\n]*\\b${n}\\b`, 'm').test(PAGE);
    assert.ok(!imported || uses > 1, `★${n} 를 import 만 하고 안 씀(죽은 import)`);
  }
});

test('U3 참고 이미지 줄 = Layout Guide 절 · Export 폼 밖', () => {
  const lg = PAGE.indexOf("{ title: 'Layout Guide'"), lgStart = PAGE.lastIndexOf("sec('special'", lg), form = PAGE.indexOf('id="page-export-form"');
  assert.ok(lgStart >= 0 && lg > lgStart && form > 0, '[전제] Layout Guide 절 · Export 폼');
  for (const id of ['spl-link-count', 'spl-collapse-all', 'spl-expand-all']) {
    const i = PAGE.indexOf(`id="${id}"`);
    assert.equal(PAGE.split(`id="${id}"`).length - 1, 1, `${id} 하나`);
    assert.ok(i > lgStart && i < lg, `★${id} 가 Layout Guide 절 몸 밖`);
  }
});

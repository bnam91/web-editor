/* 394 COLLAB-CONFLICT-PAGE-MISMATCH-01 — resolveConflict 가 충돌의 페이지를 안 본다(키 'pageId::secId' · 찾기는 지금 페이지만)
 *   실행: node --test tests/unit/collab-conflict-page-394.test.mjs · 소스에서 resolveConflict 하나만 떠서 가짜 클로저로 돌린다(DOM 0)
 *   ㉮ 다른 페이지 충돌 고름 → 지금 페이지 같은 id 섹션 안 바뀜   ㉯ 충돌 남음   ㉰ 알림 한 번(«그 페이지를 열어 주세요»)
 *   ㉱ 다른 페이지 충돌 · 지금 페이지에 id 없음 → 충돌 남음 + 같은 알림
 *   ㉳ 같은 페이지 · 섹션 지움 → 충돌 사라짐 · missing emit 한 번 · 알림 0(지디 판정 ㉯)
 *   ㉲ 양성대조 — 같은 페이지 충돌 고름 = 지금처럼 바뀜 · 충돌 지움 */
import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { readSrc } from './_srcread.js';
const { sliceBlock } = createRequire(import.meta.url)('./_slice-block.js');

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '../..');
/* 읽기 = readSrc(CRLF 정규화 · win-portability ①-3) · 자르기 = 공용 sliceBlock(짝 괄호 · slice-block-shared SB-16) */
const FN = sliceBlock(readSrc(ROOT, 'js/collab/sync.js'), 'function resolveConflict(');

/* 장면 = 시험 안 더미 · 지금 페이지 pg_a 에 섹션 sec_1(복사로 pg_b 에도 같은 id) */
function scene({ conflictPage, onCanvas = true }) {
  const toasts = [], emits = [], calls = [];
  const el = { outerHTML: '<div id="sec_1">A 지금</div>', replaceWith: () => calls.push('replaceWith') };
  const key = conflictPage + '::sec_1';
  const _conflicts = new Map([[key, { mode: 'kept', key, pageId: conflictPage, sectionId: 'sec_1', mineHtml: '<div id="sec_1">mine</div>', theirsHtml: '<div id="sec_1">theirs</div>' }]]);
  const window = {
    state: { currentPageId: 'pg_a', pages: [{ id: 'pg_a' }, { id: 'pg_b' }] },
    showToast: (m) => toasts.push(m),
    sanitizeCanvasHtml: (h) => { calls.push('sanitize'); return h; },
    canvasFragment: (h) => h,
    rebindAll: () => calls.push('rebindAll'), pushHistory: () => calls.push('pushHistory'), scheduleAutoSave: () => calls.push('scheduleAutoSave'),
  };
  const findSectionEl = (id) => (onCanvas && id === 'sec_1' ? el : null);
  const resolveConflict = new Function('window', '_conflicts', 'findSectionEl', 'emit', FN + '\nreturn resolveConflict;')(window, _conflicts, findSectionEl, (e) => emits.push(e));
  return { key, toasts, emits, calls, _conflicts, run: (which) => resolveConflict(key, which) };
}

test('㉮㉯㉰ 다른 페이지 충돌 고름 → 안 넣음 · 충돌 남음 · 알림 한 번', () => {
  const s = scene({ conflictPage: 'pg_b' });
  const r = s.run('theirs');
  assert.deepEqual(s.calls, [], '★㉮ 지금 페이지(pg_a) 같은 id 섹션이 다른 페이지(pg_b) 판으로 바뀜');
  assert.equal(r, false, '★㉮ false 아님');
  assert.ok(s._conflicts.has(s.key), '★㉯ 충돌이 지워짐');
  assert.equal(s.toasts.filter((t) => t.includes('그 페이지를 열어 주세요')).length, 1, `★㉰ 알림 한 번 아님 · 받은 ${JSON.stringify(s.toasts)}`);
});

test('㉱ 다른 페이지 충돌 · 지금 페이지에 id 없음 → 충돌 남음 + 같은 알림(지디 판정 ㉯ — 같은 페이지 없음은 ㉳)', () => {
  const s = scene({ conflictPage: 'pg_b', onCanvas: false });
  const r = s.run('theirs');
  assert.equal(r, false);
  assert.ok(s._conflicts.has(s.key), '★㉱ «missing» 으로 충돌이 조용히 지워짐');
  assert.equal(s.toasts.filter((t) => t.includes('그 페이지를 열어 주세요')).length, 1, `★㉱ 알림 한 번 아님 · 받은 ${JSON.stringify(s.toasts)}`);
});

test('㉲ 양성대조 — 같은 페이지 충돌 고름 = 바뀜 · 충돌 지움', () => {
  const s = scene({ conflictPage: 'pg_a' });
  const r = s.run('theirs');
  assert.equal(r, true);
  assert.deepEqual(s.calls, ['sanitize', 'replaceWith', 'rebindAll', 'pushHistory', 'scheduleAutoSave']);
  assert.ok(!s._conflicts.has(s.key));
  assert.deepEqual(s.toasts, []);
  assert.deepEqual(s.emits.map((e) => e.type), ['conflict_resolved']);
});

test('㉳ 같은 페이지 · 섹션 지움 → 충돌 사라짐 · missing emit 한 번 · 알림 0(지디 판정 ㉯)', () => {
  const s = scene({ conflictPage: 'pg_a', onCanvas: false });
  const r = s.run('theirs');
  assert.equal(r, false);
  assert.ok(!s._conflicts.has(s.key), '★㉳ 정말 지워진 섹션의 충돌이 남음');
  assert.deepEqual(s.emits, [{ type: 'conflict_resolved', key: s.key, which: 'theirs', missing: true }], '★㉳ missing emit 한 번 아님');
  assert.deepEqual(s.toasts, [], '★㉳ 알림이 뜸');
  assert.deepEqual(s.calls, []);
});

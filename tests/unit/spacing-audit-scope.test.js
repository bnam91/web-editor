/* spacing-audit-scope.test.js — 시트 0.9.13 MCP-EDIT-TRIGGERS-SPACING-AUDIT-GAP-01 (대성 · 지디 GO · 261126)
 *
 * 실앱 재현(인텔 격리 앱 9377/9407 · 미카사 14판 꼴): 사람이 블럭 사이 갭을 치운 섹션에서
 *   MCP update_comparison_block(칼럼 제목만) → 12초 뒤 감수가 Gap 80 을 «다시» 넣었다
 *   (gap100 block block gap100 → gap100 block gap80 block gap100). 감수 끈 대조(GODITOR_SPACING_DEBOUNCE_MS=-1)는 무변.
 * 지키는 것:
 *   S1 값만 고친 update_*(섹션 직속 자식 id 무변) = 감수 예약 0
 *   S2 블럭을 넣은 섹션만 감수 — 옆 섹션(사람이 맞춘 간격)은 안 건드린다
 *   S3 지운 섹션도 감수(고아 갭 치우기 길 그대로)
 *   S4 판정 재료(historyTip.kids)가 없으면 옛 길(페이지 전체) 그대로 — 감수가 «조용히 꺼지지» 않는다
 * 판정 = 도구 이름표가 아니라 «히스토리 전후 섹션 직속 자식(id · 줄 자식 타입)» — mcp-server.js _noteSeq 주석 ⑵ 와 같은 까닭.
 */
'use strict';
process.env.GODITOR_SPACING_DEBOUNCE_MS = process.env.GODITOR_SPACING_DEBOUNCE_MS || '200';

const { test, before, after } = require('node:test');
const assert = require('node:assert');
const { startHarness } = require('./_mcp-harness');
const DEBOUNCE = Number(process.env.GODITOR_SPACING_DEBOUNCE_MS);

const g = (id, h = 100) => ({ id, kind: 'gap', height: h, marked: true, hasInlineHeight: true });
const b = (id, type) => ({ id, kind: 'block', type });
/* 사람이 맞춘 두 섹션 — 블럭 사이 갭 0(감수가 돌면 gap80 을 넣을 자리) */
const SCENE = () => ([
  { sectionId: 'sec_A', name: 'A', items: [g('gA0'), b('cmp_a', 'comparison'), b('t_a', 'body'), g('gA9')] },
  { sectionId: 'sec_B', name: 'B', items: [g('gB0'), b('t_b1', 'heading'), b('t_b2', 'body'), b('t_b3', 'body'), g('gB9')] },
]);
const shape = (s) => s.items.map((i) => (i.kind === 'gap' ? 'gap' + i.height : i.type)).join(' ');

let H, S, tip = 1, n = 0;
/* renderer js/spacing-normalize.js readSectionKidsSig 와 같은 꼴(섹션 → 직속 자식 id 줄) */
const kids = () => Object.fromEntries(S.map((s) => [s.sectionId, s.items.map((i) => i.id).join(',')]));
/* 조건 대기 = 감수의 «적용» 자체를 기다린다(고정 잠 0) — 시간 상한은 node:test timeout */
let applied = [];
let onApply = null;
const nextApply = () => new Promise((r) => { onApply = r; });
const apply = async (plan) => {
  applied.push(plan.sections.map((x) => x.sectionId).sort());
  for (const s of plan.sections) {
    const sec = S.find((x) => x.sectionId === s.sectionId);
    for (const o of s.ops) {
      if (o.op === 'remove') sec.items = sec.items.filter((i) => i.id !== o.id);
      else if (o.op === 'set') sec.items.find((i) => i.id === o.id).height = o.height;
      else if (o.op === 'insert') {
        const at = o.afterId == null ? 0 : sec.items.findIndex((i) => i.id === o.afterId) + 1;
        sec.items.splice(at, 0, g('gx' + (++n), o.height));
      }
    }
  }
  tip++;
  const r = onApply; onApply = null; if (r) setImmediate(r);
  return { ok: true, applied: 1 };
};
const reset = () => { S = SCENE(); applied = []; };

before(async () => {
  reset();
  H = await startHarness({
    activeProject: 'proj_1',
    canned: {
      historyTip: async () => ({ ok: true, seq: tip, empty: false, canUndo: true, len: tip, action: 'x', kids: kids() }),
      readSpacingSequence: async ({ sectionId } = {}) => ({ ok: true, sections: JSON.parse(JSON.stringify(sectionId ? S.filter((s) => s.sectionId === sectionId) : S)) }),
      applySpacingOps: apply,
      /* 값만 고침 — 히스토리는 움직이고 자식은 그대로(실앱 update_comparison_block 꼴) */
      updateComparisonBlock: async ({ blockId }) => { tip++; return { ok: true, blockId }; },
      /* 블럭 넣기 — 그 섹션 끝 갭 앞에 하나 */
      addTextBlock: async ({ sectionId, type }) => {
        const sec = S.find((s) => s.sectionId === sectionId); const id = 't_new' + (++n);
        sec.items.splice(sec.items.length - 1, 0, b(id, type || 'body')); tip++;
        return { ok: true, blockId: id, sectionId };
      },
      deleteBlock: async ({ blockId } = {}) => {
        for (const s of S) s.items = s.items.filter((i) => i.id !== blockId);
        tip++; return { ok: true };
      },
    },
  });
});
after(async () => { if (H) await H.stop(); });

const T = { timeout: 8000 };

test('S1 값만 고친 update_comparison_block — 섹션 A 감수 0 (뒤이은 B 넣기 감수에도 A 안 낌)', T, async () => {
  reset();
  const r = await H.call('update_comparison_block', { blockId: 'cmp_a', columnPatch: [{ index: 0, title: '일반 제품' }] });
  assert.ok(r.result && r.result.ok !== false, JSON.stringify(r.result || r.error));
  /* 표지: 같은 묶음 창 안에서 B 에 블럭 하나 — 이 묶음 감수가 «어느 섹션»을 고쳤나로 앞 쓰기의 예약을 읽는다 */
  const done = nextApply();
  await H.call('add_text_block', { type: 'body', content: '표지', sectionId: 'sec_B' });
  await done;
  assert.deepEqual(applied, [['sec_B']], '★값만 고친 섹션 A 까지 감수가 고쳐 썼다 — 사람 섹션에 Gap 80(실앱 재현 꼴)');
  assert.equal(shape(S[0]), 'gap100 comparison body gap100');
});

test('S2 블럭을 넣은 섹션만 감수 — 옆 섹션(사람 간격)은 무변', T, async () => {
  reset();
  const done = nextApply();
  const r = await H.call('add_text_block', { type: 'body', content: '새 글', sectionId: 'sec_B' });
  assert.ok(r.result && r.result.ok !== false, JSON.stringify(r.result || r.error));
  await done;
  assert.deepEqual(applied, [['sec_B']], '★안 건드린 섹션 A 까지 감수가 고쳐 썼다');
  assert.ok(/gap80/.test(shape(S[1])), `넣은 섹션 B 는 감수로 맞춰져야 한다: ${shape(S[1])}`);
  assert.equal(shape(S[0]), 'gap100 comparison body gap100');
});

test('S3 블럭을 지운 섹션도 감수(고아 갭 길 그대로) · 옆 섹션 무변', T, async () => {
  reset();
  const done = nextApply();
  const r = await H.call('delete_block', { blockId: 't_b3' });
  assert.ok(r.result && r.result.ok !== false, JSON.stringify(r.result || r.error));
  await done;
  assert.deepEqual(applied, [['sec_B']]);
  assert.equal(shape(S[0]), 'gap100 comparison body gap100');
});

test('S4 판정 재료(kids)가 없는 렌더러 — 옛 길(페이지 전체 감수) 그대로', T, async () => {
  reset();
  const restore = H.setCanned('historyTip', async () => ({ ok: true, seq: tip, empty: false, canUndo: true, len: tip, action: 'x' }));
  try {
    const done = nextApply();
    await H.call('update_comparison_block', { blockId: 'cmp_a', columnPatch: [{ index: 0, title: '다시' }] });
    await done;
    assert.deepEqual(applied, [['sec_A', 'sec_B']], '판정 재료가 없으면 감수를 끄지 않는다(옛 동작) — 조용히 꺼지면 add_* 길도 같이 죽는다');
  } finally { restore(); }
});

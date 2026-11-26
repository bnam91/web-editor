/* gf-convert-texttone.dom.spec.js — 39 TEXTTONE M1 × 변환기(대성 261126 · 지디 GO · 설계 DESIGN-gf-texttone-conv-261126.md B + data-tone-legacy 예외)
 *   어두운 섹션 옛 그리드는 색 안 정한 줄에 «자동 역할색»(grid-block.js _GRID_ROLE_COLOR_ON_DARK)을 인라인으로 박는다 → 변환기가 그것을 표식 없이 옮기면 사용자 색으로 굳는다.
 *   T1 변환 직후 = 자동색 그대로(겉 같음) + data-tone-auto(= 그 색) + data-tone-legacy
 *   T2 [음성] 사용자가 고른 줄 색(line.color) = 표식 없음 · 그 색 그대로
 *   T3 왕복 — 변환 → 톤 동기(섹션 흰색 → 자동색 걷힘) → «옛 그리드로» = «꼴 바꾼 줄» 거절 없음 · 옛 모델 같음 · 옛 글 = 밝은 섹션 역할색(242 아님)
 *   T4 섹션 흰색 → 변환 글 242 로 안 굳음(인라인 걷힘)
 *   E1 [지킴] 같은 호스트에 새로 넣은 글 = 섹션만 어두우면 안 뒤집음(판정 ① 그대로) · 변환 글만 예외
 *   E2 사용자가 변환 글 색을 고치면 표식 둘 다 걷힘 → 섹션 흰색이어도 그 색 그대로(새 꼴로 수렴)
 * ⛔고정 대기 0(poll). 실행: npx playwright test --config=tests/dom/playwright.dom.config.js tests/dom/gf-convert-texttone.dom.spec.js --workers=1 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

const T = (type, text, x) => ({ type, text, ...x });
const OPTS = { cols: [{ width: 1, lines: [T('h2', '자동 제목'), T('body', '자동 본문')] }, { width: 1, lines: [T('body', '빨간 글', { color: '#ff0000' })] }],
  rows: [{ height: 'auto' }], cells: [[{}, {}]], gap: 16 };
const OFF = 'rgb(242, 242, 242)', WHITE = 'rgb(255, 255, 255)';

async function scene(page) {
  await page.setViewportSize({ width: 1500, height: 1200 });
  const errs = await bootApp(page);
  const r = await page.evaluate(async (o) => {
    const wait = () => new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(res, 50))));
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const sec = c.querySelector('.section-block'); window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    const { block } = window.addGridBlock(o);
    sec.style.backgroundColor = '#111111'; await wait(); window.renderGridBlock(block); await wait();
    window.deselectAll(); window.clearHistory?.(); window.pushHistory?.();
    const oldOf = (t) => { const e = [...block.querySelectorAll('[data-line]')].find((x) => x.textContent === t); return e ? getComputedStyle(e).color : null; };
    return { id: block.id, sec: sec.id, tone: block.dataset.textTone ?? null, old: { h2: oldOf('자동 제목'), body: oldOf('자동 본문'), red: oldOf('빨간 글') } };
  }, OPTS);
  return { errs, ...r };
}
/* 변환 글 알맹이 상태 — 글로 찾음 */
const st = (page, id, text) => page.evaluate(([id, text]) => {
  const e = [...document.getElementById(id).querySelectorAll('.text-block [class^="tb-"]')].find((x) => x.textContent === text);
  return e ? { inline: e.style.color || null, auto: e.dataset.toneAuto ?? null, legacy: e.dataset.toneLegacy ?? null, computed: getComputedStyle(e).color } : null;
}, [id, text]);
const convert = (page, id) => page.evaluate((id) => { const f = window.gfConvertGridToFrame(document.getElementById(id)); return { ok: f.ok, why: (f.why || []).join(' ') }; }, id);
const secBg = (page, sid, bg) => page.evaluate(([sid, bg]) => { document.getElementById(sid).style.backgroundColor = bg; }, [sid, bg]);

test('T1 변환 직후 — 자동 역할색 그대로 + data-tone-auto + data-tone-legacy', async ({ page }) => {
  const s = await scene(page);
  expect(s.tone, '[전제] 어두운 섹션에서 옛 그리드가 밝아졌다').toBe('light');
  expect([s.old.h2, s.old.body]).toEqual([WHITE, OFF]);
  expect(await convert(page, s.id)).toEqual({ ok: true, why: '' });
  await expect.poll(async () => (await st(page, s.id, '자동 본문')).computed).toBe(OFF);
  expect(await st(page, s.id, '자동 제목')).toEqual({ inline: WHITE, auto: WHITE, legacy: '1', computed: WHITE });
  expect(await st(page, s.id, '자동 본문')).toEqual({ inline: OFF, auto: OFF, legacy: '1', computed: OFF });
  expect(s.errs).toEqual([]);
});

test('T2 [음성] 사용자가 고른 줄 색 = 표식 없음 · 그 색 그대로', async ({ page }) => {
  const s = await scene(page);
  expect(s.old.red).toBe('rgb(255, 0, 0)');
  expect((await convert(page, s.id)).ok).toBe(true);
  await secBg(page, s.sec, '#ffffff');
  await expect.poll(async () => (await st(page, s.id, '자동 본문')).inline).toBe(null);   // [전제] 관측자가 돌았다
  expect(await st(page, s.id, '빨간 글')).toEqual({ inline: 'rgb(255, 0, 0)', auto: null, legacy: null, computed: 'rgb(255, 0, 0)' });
  expect(s.errs).toEqual([]);
});

test('T3 왕복 — 변환 → 톤 동기(자동색 걷힘) → 옛 그리드로 = 거절 없음 · 옛 모델 같음 · 옛 글 242 아님', async ({ page }) => {
  const s = await scene(page);
  const m0 = await page.evaluate((id) => JSON.stringify(window.getGridModel(document.getElementById(id))), s.id);
  expect((await convert(page, s.id)).ok).toBe(true);
  await secBg(page, s.sec, '#ffffff');
  await expect.poll(async () => (await st(page, s.id, '자동 본문')).inline).toBe(null);
  const r = await page.evaluate((id) => {
    const b = window.gfConvertFrameToGrid(document.getElementById(id));
    if (!b.ok) return { why: b.why || [] };
    window.renderGridBlock(b.block);
    const e = [...b.block.querySelectorAll('[data-line]')].find((x) => x.textContent === '자동 본문');
    return { why: [], model: JSON.stringify(window.getGridModel(b.block)), computed: getComputedStyle(e).color };
  }, s.id);
  expect(r.why).toEqual([]);
  expect(r.model).toBe(m0);
  expect(r.computed).not.toBe(OFF);
  expect(s.errs).toEqual([]);
});

test('T4 섹션 흰색 → 변환 글 242 로 안 굳음', async ({ page }) => {
  const s = await scene(page);
  expect((await convert(page, s.id)).ok).toBe(true);
  await secBg(page, s.sec, '#ffffff');
  await expect.poll(async () => (await st(page, s.id, '자동 본문')).computed).not.toBe(OFF);
  const b = await st(page, s.id, '자동 본문');
  expect([b.inline, b.auto]).toEqual([null, null]);
  expect(s.errs).toEqual([]);
});

test('E1 [지킴] 같은 호스트에 새로 넣은 글 = 섹션만 어두우면 안 뒤집음 · 변환 글만 예외', async ({ page }) => {
  const s = await scene(page);
  expect((await convert(page, s.id)).ok).toBe(true);
  const nid = await page.evaluate((id) => {
    const cell = [...document.getElementById(id).children].find((k) => k.dataset.gridCell === 'true');
    window._activeFrame = cell; window.addTextBlock('body', { content: '새 글' }); window._activeFrame = null; window.deselectAll();
    return [...cell.querySelectorAll('.text-block')].find((t) => t.textContent.includes('새 글')).id;
  }, s.id);
  await page.evaluate((id) => { document.getElementById(id).dataset.poke = '1'; }, s.id);   // 관측자 한 번 더 돌림
  await expect.poll(async () => (await st(page, s.id, '자동 본문')).computed).toBe(OFF);
  const n = await page.evaluate((nid) => { const e = document.getElementById(nid).querySelector('[class^="tb-"]'); return { inline: e.style.color || null, auto: e.dataset.toneAuto ?? null, legacy: e.dataset.toneLegacy ?? null }; }, nid);
  expect(n).toEqual({ inline: null, auto: null, legacy: null });
  expect(s.errs).toEqual([]);
});

test('E2 사용자가 변환 글 색을 고치면 표식 둘 다 걷힘 → 섹션 흰색이어도 그 색', async ({ page }) => {
  const s = await scene(page);
  expect((await convert(page, s.id)).ok).toBe(true);
  await page.evaluate((id) => { const ce = [...document.getElementById(id).querySelectorAll('.text-block [class^="tb-"]')].find((x) => x.textContent === '자동 본문'); window.editTextBlock(ce.closest('.text-block').id, { color: '#00ff00' }); }, s.id);
  await secBg(page, s.sec, '#ffffff');
  await expect.poll(async () => (await st(page, s.id, '자동 제목')).inline).toBe(null);   // [전제] 관측자가 돌았다
  expect(await st(page, s.id, '자동 본문')).toEqual({ inline: 'rgb(0, 255, 0)', auto: null, legacy: null, computed: 'rgb(0, 255, 0)' });
  expect(s.errs).toEqual([]);
});

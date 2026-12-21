/* gf-convert-texttone.dom.spec.js — 39 TEXTTONE M1 × 변환기(대성 261126 · 지디 GO · 설계 DESIGN-gf-texttone-conv-261126.md B + data-tone-legacy 예외)
 *   어두운 섹션 옛 그리드는 색 안 정한 줄에 «자동 역할색»(grid-block.js _GRID_ROLE_COLOR_ON_DARK)을 인라인으로 박는다 → 변환기가 그것을 표식 없이 옮기면 사용자 색으로 굳는다.
 *   T1 변환 직후 = 자동색 그대로(겉 같음) + data-tone-auto(= 그 색) + data-tone-legacy
 *   T2 [음성] 사용자가 고른 줄 색(line.color) = 표식 없음 · 그 색 그대로
 *   T3 왕복 — 변환 → 톤 동기(섹션 흰색 → 자동색 걷힘) → «옛 그리드로» = «꼴 바꾼 줄» 거절 없음 · 옛 모델 같음 · 옛 글 = 밝은 섹션 역할색(242 아님)
 *   T4 섹션 흰색 → 변환 글 242 로 안 굳음(인라인 걷힘)
 *   E1 [지킴] 같은 호스트에 새로 넣은 글 = 섹션만 어두우면 안 뒤집음(판정 ① 그대로) · 변환 글만 예외
 *   E2 사용자가 변환 글 색을 고치면 표식 둘 다 걷힘 → 섹션 흰색이어도 그 색 그대로(새 꼴로 수렴)
 *   E3 [지킴] 그 뒤(사용자 색) 우클릭 «옛 그리드로» = «꼴을 바꾼 줄» 이유 토스트로 거절 · 문서 무변 · 이력 0(대성 261126)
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

/* ★기대 바뀜(현빈 15366 5-3 · f3 ed14436d5 · «옛 그리드로» 메뉴 줄 뺌 · 변환 함수 gfConvertFrameToGrid 남김 · 지디 OK) — 메뉴 줄 누름(토스트) → 남은 변환 함수 바로(거절 까닭 «꼴을 바꾼 줄» = 같은 why · 문서 무변 · 이력 0 그대로) */
test('E3 [지킴] 사용자 색 뒤 옛 그리드 변환 = «꼴을 바꾼 줄» 거절 · 문서 무변 · 이력 0', async ({ page }) => {
  const s = await scene(page);
  const hid = await page.evaluate((id) => {
    window.__admin = { ...(window.__admin || {}), state: () => ({ isAdmin: true }) };
    const f = window.gfConvertGridToFrame(document.getElementById(id));
    const ce = [...f.host.querySelectorAll('.text-block [class^="tb-"]')].find((x) => x.textContent === '자동 본문');
    window.editTextBlock(ce.closest('.text-block').id, { color: '#00ff00' });
    return f.host.id;
  }, s.id);
  await expect.poll(async () => { const b = await st(page, hid, '자동 본문'); return [b.auto, b.legacy]; }).toEqual([null, null]);
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 0)))));   // 끝 표본 재찍기 사슬 뒤 · 고정 대기 0
  const before = await page.evaluate((hid) => {
    window.__toasts = []; const o = window.showToast; window.showToast = function (m) { window.__toasts.push(String(m)); return o?.apply(this, arguments); };
    /* 문서 = 캔버스 HTML 에서 고름·맴돌기 겉 클래스만 뺀 것(우클릭·메뉴가 거는 화면 상태 · 문서 아님) */
    window.__doc = () => { const c = document.getElementById('canvas').cloneNode(true); c.querySelectorAll('[class]').forEach((e) => [...e.classList].forEach((k) => { if (/^(selected|gd-hov-|frame-see-through)/.test(k)) e.classList.remove(k); })); return c.innerHTML; };
    document.getElementById(hid)._layerItem.click(); const t = window.getHistoryTip?.();   // 12248 ⓐ 판정 ③ — 전제 = 진짜 고름(레이어 줄 · selectBlock 은 프레임에 무동작 panel-dispatch.js:126)
    return { html: window.__doc(), seq: t && t.seq, sel: document.getElementById(hid).classList.contains('selected') };
  }, hid);
  expect(before.sel, '[전제] 호스트 골라짐').toBe(true);
  const r = await page.evaluate((hid) => { const b = document.getElementById(hid).getBoundingClientRect(); return { x: b.left + 6, y: b.top + 6 }; }, hid);
  await page.mouse.click(r.x, r.y, { button: 'right' });
  expect(await page.evaluate(() => document.querySelectorAll('#bcm-gf-to-grid').length), '«옛 그리드로» 메뉴 줄 없음(5-3)').toBe(0);
  await page.keyboard.press('Escape');
  const res = await page.evaluate((hid) => { const x = window.gfConvertFrameToGrid(document.getElementById(hid)); return { ok: x.ok, why: (x.why || []).join(' · ') }; }, hid);
  expect(res.why, '거절 까닭 = «꼴을 바꾼 줄»(메뉴 토스트 «바꾸지 않았어요 — …» 의 같은 글)').toContain('꼴을 바꾼 줄');
  const after = await page.evaluate(() => { const t = window.getHistoryTip?.(); return { html: window.__doc(), seq: t && t.seq, grids: document.querySelectorAll('#canvas .grid-block').length }; });
  expect(after.grids).toBe(0);
  expect(after.seq).toBe(before.seq);
  expect(after.html).toBe(before.html);
  expect(s.errs).toEqual([]);
});

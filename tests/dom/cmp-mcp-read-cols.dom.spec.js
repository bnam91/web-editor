/* cmp-mcp-read-cols — 0.9.14 96 MCP-READ-CMP-NO-COLS-REWRITE-LOSS-01(현빈 261125 19:20 «㉰ 둘 다 · 확실히 다 되게»):
 *   ① 읽기(get_canvas_state / read_section = window.getCanvasState full)가 비교 블럭 cols 원본을 같이 준다 — 숨은 아래 글·lines·키 그대로 ·
 *      ⛔그림 주소(imgSrc)는 안 싣는다(canvas-state.js 머리 규칙) — 대신 image 이름표(파일명 · dataURL 이면 '(inline data)')
 *   ② 쓰기: 지금 그림이 있는 칸에 «그림 주소 없는 그림 칸»을 cols 로 쓰면 거절(INVALID · 아무것도 안 바뀜) — 읽은 cols 를 그대로 되써도 그림이 안 사라진다
 *   C1 ① cols 원본 · C2 ① imgSrc 안 샘 · C3 ② 거절 + 그대로 · C4 ② 음성: 그림 없던 칸의 빈 그림 칸 = 받음 · 주소 같이 보내면 받음 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
const PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';

async function scene(page) {
  await page.setViewportSize({ width: 1500, height: 1400 });
  const errs = await bootApp(page);
  const ids = await page.evaluate(async (PNG) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); await window.addSection();
    const sec = c.querySelector('.section-block'); window.deselectAll(); window.selectSection(sec);
    const b = new Set(document.querySelectorAll('.comparison-block')); window.addComparisonBlock(); const el = [...document.querySelectorAll('.comparison-block')].find((x) => !b.has(x));
    window.__upd = window.updateComparisonBlock(el.id, { cols: [
      { title: 'A', titleColor: '#112233', rows: [{ type: 'image', text: '숨은 글', imgSrc: PNG, imgX: 20 }, { type: 'text', text: '보통', fontSize: 30 }] },
      { title: 'B', rows: [{ type: 'image', text: '', imgSrc: '' }, { type: 'text', text: 'b1' }] }] });
    return { sec: sec.id, id: el.id };
  }, PNG);
  await raf(page);
  return { errs, ...ids };
}
const readCmp = (page, ids) => page.evaluate(({ sec, id }) => {
  const s = window.getCanvasState(sec);
  const blk = s.sections[0].blocks.find((x) => x.blockId === id);
  return { blk, raw: JSON.stringify(s) };
}, ids);

test('C1 읽기가 cols 원본(숨은 아래 글·키)을 준다', async ({ page }) => {
  const S = await scene(page);
  expect(await page.evaluate(() => window.__upd?.ok), '[전제] 장면 지어짐').toBe(true);
  const { blk } = await readCmp(page, S);
  expect(blk, '[전제] 블럭이 읽힘').toBeTruthy();
  const cols = blk.summary?.cols || blk.cols;
  expect(Array.isArray(cols), 'cols 원본이 있다').toBe(true);
  expect(cols[0].titleColor).toBe('#112233');
  expect([cols[0].rows[0].type, cols[0].rows[0].text, cols[0].rows[0].imgX], '그림 칸 숨은 아래 글·위치').toEqual(['image', '숨은 글', 20]);
  expect(cols[0].rows[1].fontSize, '글 칸 서식 키').toBe(30);
  expect(S.errs).toEqual([]);
});

test('C2 읽기에 그림 주소(imgSrc·dataURL)는 안 실린다 — 이름표만', async ({ page }) => {
  const S = await scene(page);
  const { blk, raw } = await readCmp(page, S);
  expect(raw.includes('base64'), 'dataURL 0').toBe(false);
  const cols = blk.summary?.cols || blk.cols || [];
  expect(cols[0]?.rows?.[0]?.imgSrc, 'imgSrc 키 없음').toBeUndefined();
  expect(cols[0]?.rows?.[0]?.image, '이름표').toBe('(inline data)');
});

test('C3 읽은 cols 를 그대로 되쓰면(그림 주소 없음) 거절 · 그림 그대로', async ({ page }) => {
  const S = await scene(page);
  const { blk } = await readCmp(page, S);
  const r = await page.evaluate(({ id, cols }) => {
    const before = document.getElementById(id).dataset.cols;
    const res = window.updateComparisonBlock(id, { cols });
    return { res, same: document.getElementById(id).dataset.cols === before };
  }, { id: S.id, cols: blk.summary?.cols || blk.cols });
  expect([r.res.ok, r.res.code], '거절').toEqual([false, 'INVALID']);
  expect(r.res.message, '이유에 그 칸').toMatch(/cols\[0\]\.rows\[0\]/);
  expect(r.same, '문서 무변').toBe(true);
});

test('C4 음성 — 그림 없던 칸의 빈 그림 칸·주소 같이 보낸 칸은 받음', async ({ page }) => {
  const S = await scene(page);
  const r = await page.evaluate(({ id, PNG }) => window.updateComparisonBlock(id, { cols: [
    { title: 'A', rows: [{ type: 'image', text: '', imgSrc: PNG }, { type: 'text', text: '보통' }] },
    { title: 'B', rows: [{ type: 'image', text: '', imgSrc: '' }, { type: 'text', text: 'b1' }] }] }), { id: S.id, PNG });
  expect(r.ok, JSON.stringify(r)).toBe(true);
});

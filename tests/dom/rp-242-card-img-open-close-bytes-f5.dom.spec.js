/* rp-242-card-img-open-close-bytes-f5.dom.spec.js — #242 덧(샤샤 리뷰 086c76961 #5 · 탑) 빨 먼저 · 시험 손 f5 ≠ 고칠 손 f3 · 앱 0 · f3 가지 086c76961 위
 *   카드 그림 더블클릭 = 에셋 편집기(대역) → 아무것도 안 하고 Esc = 문서 바이트 그대로(block.dataset.cards 앞뒤 같음) · 이력 칸 0(getHistoryTip 앞뒤 같음)
 *   짐작 뿌리 = canvas-block.js:872-873 beforeCommit 이 imgX/imgY 50 을 늘 씀(없던 카드에 "imgX":50,"imgY":50 새로 박음 → 바이트 바뀜 → 이력 한 칸)
 *   [대조] 편집 중 그림을 실제로 옮기고 Esc = 바이트 바뀜 · 이력 한 칸(이 자가 «바뀜»을 잡는다는 증명) */
const { test, expect } = require('@playwright/test');
const { openBlock, raf } = require('./_golden0915.js');

const cards = (page, id) => page.evaluate((i) => document.getElementById(i).dataset.cards, id);
const tip = (page) => page.evaluate(() => { const t = window.getHistoryTip(); return { pos: t.pos, len: t.len, seq: t.seq ?? null }; });
const editOn = (page) => page.waitForFunction(() => [...document.querySelectorAll('.img-corner-handle')].filter((e) => e.getClientRects().length).length >= 4, null, { timeout: 5000 });
const editOff = (page) => page.waitForFunction(() => !document.querySelector('.img-editing, .cvb-img-proxy'), null, { timeout: 5000 });
async function open(page, id) {
  const m = await page.evaluate((i) => { const d = document.getElementById(i).querySelector('.cvb-card-img'); d.scrollIntoView({ block: 'center' }); const r = d.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, id);
  await page.mouse.click(m.x, m.y); await raf(page);
  const b0 = await cards(page, id), t0 = await tip(page);
  await page.mouse.dblclick(m.x, m.y);
  await editOn(page); await raf(page);
  return { m, b0, t0 };
}

test('#242 카드 그림 열고 닫기만 = 문서 바이트 같음 · 이력 칸 0 · [대조] 옮기면 바뀜', async ({ page }) => {
  const errs = await openBlock(page, 'addCanvasBlock()', 'canvas-block'); await raf(page);
  const src = await page.evaluate(() => { const c = document.createElement('canvas'); c.width = 400; c.height = 300; const g = c.getContext('2d'); g.fillStyle = '#10b981'; g.fillRect(0, 0, 400, 300); g.fillStyle = '#f59e0b'; g.fillRect(40, 40, 120, 80); return c.toDataURL('image/png'); });
  const id = await page.evaluate((s) => { const b = window.__gT; window.cvbSetCardImages(b, [0], s); return b.id; }, src);
  await page.waitForFunction((i) => !!document.getElementById(i)?.querySelector('.cvb-card-img')?.style.backgroundImage.includes('data:image/png'), id);
  await raf(page);
  const c0 = JSON.parse(await cards(page, id))[0];
  console.log('CARD0 keys', JSON.stringify(Object.keys(c0)), 'imgX', c0.imgX, 'imgY', c0.imgY);
  expect(c0.imgX === undefined && c0.imgY === undefined, '[전제] 새 카드 = imgX·imgY 없음(렌더 ?? 50)').toBe(true);

  /* 열고 닫기만 */
  const A = await open(page, id);
  await page.keyboard.press('Escape'); await editOff(page); await raf(page);
  const b1 = await cards(page, id), t1 = await tip(page);
  console.log('OPEN-CLOSE', JSON.stringify({ t0: A.t0, t1, same: A.b0 === b1, after: JSON.stringify(Object.fromEntries(Object.entries(JSON.parse(b1)[0]).filter(([k]) => k !== 'imgSrc'))) }));
  expect.soft(b1, '★열고 닫기만 = data-cards 바이트 그대로(imgX·imgY 새로 박힘 0)').toBe(A.b0);
  expect.soft(t1, '★열고 닫기만 = 이력 칸 0(꼭대기 그대로)').toEqual(A.t0);

  /* [대조] 실제로 옮기면 바뀜 */
  const B = await open(page, id);
  await page.mouse.move(B.m.x, B.m.y); await page.mouse.down(); await page.mouse.move(B.m.x + 40, B.m.y, { steps: 6 }); await page.mouse.up(); await raf(page);
  await page.keyboard.press('Escape'); await editOff(page); await raf(page);
  const b2 = await cards(page, id), t2 = await tip(page);
  console.log('MOVE', JSON.stringify({ t0: B.t0, t2, imgX: JSON.parse(b2)[0].imgX }));
  expect.soft(b2 !== B.b0, '[대조] 그림 옮기고 닫기 = data-cards 바뀜(자가 바뀜을 잡음)').toBe(true);
  expect.soft(t2.seq !== B.t0.seq, '[대조] 옮기고 닫기 = 이력 한 칸').toBe(true);
  expect.soft(errs, errs.join(' | ')).toEqual([]);
});

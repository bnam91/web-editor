/* rp-242-card-img-dblclick-edit-f5.dom.spec.js — 우측패널 RP-NEXT15 #242(T2-15510-14 «카드 이미지 영역 더블클릭하면 에셋블럭처럼 이미지 크기 조절») 빨 먼저 · 시험 손 f5 ≠ 고칠 손 f3 · 앱 0 · ng 92919bf5d 위
 *   자 = 에셋 블럭 더블클릭 편집 꼴(#257 EDIT-SHAPE 실측: .img-boundary · .img-corner-handle 넷 · .img-edge-handle 넷) — 카드 그림(.cvb-card-img)을 더블클릭해도 그 손잡이가 뜸
 *   자리 짐작 = blocks/canvas-block.js _paintCardImage / _bindCvbImgDrag · image-handling.js:60 enterImageEditMode
 *   [지킴] 카드 그림 그대로(background-image 그 그림) */
const { test, expect } = require('@playwright/test');
const { openBlock, raf } = require('./_golden0915.js'); const { waitStableRect } = require('./_root-harness.js');

test('#242 카드 그림 더블클릭 = 에셋처럼 크기 조절 손잡이', async ({ page }) => {
  const errs = await openBlock(page, 'addCanvasBlock()', 'canvas-block'); await raf(page);
  const src = await page.evaluate(() => { const c = document.createElement('canvas'); c.width = 400; c.height = 300; const g = c.getContext('2d'); g.fillStyle = '#10b981'; g.fillRect(0, 0, 400, 300); return c.toDataURL('image/png'); });
  const m = await page.evaluate((s) => { const b = window.__gT; window.cvbSetCardImages(b, [0], s); const d = b.querySelector('.cvb-card-img'); if (!d) return { root: `${b.tagName}.${b.className}`, img: false };
    d.scrollIntoView({ block: 'center' }); const r = d.getBoundingClientRect(); return { root: `${b.tagName}.${b.className}`, id: b.id, img: true, x: r.left + r.width / 2, y: r.top + r.height / 2, w: Math.round(r.width), h: Math.round(r.height), bg: !!d.style.backgroundImage }; }, src);
  console.log('CVB-SHAPE', JSON.stringify(m));
  expect(m.img && m.bg, '[전제] 카드 0 그림(.cvb-card-img · background-image) 있음').toBe(true); Object.assign(m, await waitStableRect(page, `[id="${m.id}"] .cvb-card-img`, { center: true }).then((r) => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 }))); /* #39 누를 점 = 멈춘 뒤 */
  await page.mouse.click(m.x, m.y); await raf(page);
  await page.mouse.dblclick(m.x, m.y);
  /* 고정 대기 600 → 이벤트 기다림(유닛 W3·W4 명부 밖 · 탑): 편집기 모서리 손잡이 넷 보임. 안 오면 넘어가 ★ 가 빨로 잰다 */
  await page.waitForFunction(() => [...document.querySelectorAll('.img-corner-handle')].filter((e) => e.getClientRects().length).length >= 4, null, { timeout: 5000 }).catch(() => {});
  await raf(page);
  const r = await page.evaluate(() => { const vis = (s) => [...document.querySelectorAll(s)].filter((e) => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden').length;
    return { corner: vis('.img-corner-handle'), edge: vis('.img-edge-handle'), boundary: vis('.img-boundary'), editing: document.querySelectorAll('.img-editing').length }; });
  console.log('CVB-EDIT', JSON.stringify(r));
  expect.soft(r.corner, '★카드 그림 더블클릭 = 모서리 손잡이 넷(에셋 편집 꼴 · #242)').toBe(4);
  expect.soft(r.edge, '★변 손잡이 넷(에셋 편집 꼴)').toBe(4);
  expect.soft(r.boundary, '★그림 경계 상자(.img-boundary) 보임').toBeGreaterThanOrEqual(1);
  /* [지킴] 좁힘(샤샤 리뷰 086c76961 #11 · 탑): 옛 «backgroundImage 가 빈 글 아님» = 편집 중 'none' 도 참 = 헛초.
     → 편집 닫은 뒤 카드 칸에 «그 그림 url» 이 남았나. 양성대조 = 같은 판정이 'none'·그림 지운 칸엔 거짓(헛초 막힘 증명) */
  const hasPic = (bg, s) => typeof bg === 'string' && bg.includes(s);
  expect(hasPic('none', src) || hasPic('', src), '[양성대조] 판정이 none·빈 값에 참 — 헛초 그물 안 됨').toBe(false);
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => !document.querySelector('.img-editing, .cvb-img-proxy'), null, { timeout: 5000 }).catch(() => {});
  await raf(page);
  const bgAfter = await page.evaluate((i) => document.getElementById(i)?.querySelector('.cvb-card-img')?.style.backgroundImage ?? '', m.id);
  console.log('CVB-KEEP', bgAfter.slice(0, 60), bgAfter.length);
  expect.soft(hasPic(bgAfter, src), '[지킴] 편집 닫은 뒤 카드 그림 = 그 그림 url 그대로').toBe(true);
  expect.soft(errs, errs.join(' | ')).toEqual([]);
});

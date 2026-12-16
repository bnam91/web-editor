/* rp-257-icb-dblclick-edit-like-asset-f5.dom.spec.js — 우측패널 RP-NEXT15 #257(T2-15510-29) 빨 먼저 · 시험 손 f5 ≠ 고칠 손 f3 · 앱 0 · ng df1ab98df 위
 *   에셋서클(.icon-circle-block · icb_) 그림 더블클릭 편집 = 에셋 블럭(.asset-block · ab_)처럼: 편집 패널 뜸 · 우측패널 같은 꼴(차이 = 프레임 원/비원뿐)
 *   자 = 같은 판에서 에셋 블럭을 먼저 더블클릭해 잰 꼴(EDIT-SHAPE) — 블럭 밖에 새로 뜬 것(편집 패널) · 우측패널 머리 이름 · 칸 id(블럭 id 걷고)
 *   자리 짐작 = image-handling.js:60 enterImageEditMode / :1999 enterCircleImageEditMode */
const { test, expect } = require('@playwright/test');
const { openBlock, raf } = require('./_golden0915.js'); const { waitStableRect } = require('./_root-harness.js');

const png = (page) => page.evaluate(() => { const c = document.createElement('canvas'); c.width = 320; c.height = 200; const g = c.getContext('2d'); g.fillStyle = '#3b82f6'; g.fillRect(0, 0, 320, 200); g.fillStyle = '#f59e0b'; g.fillRect(40, 40, 120, 80); return c.toDataURL('image/png'); });
async function editShape(page, id) {
  await page.evaluate((i) => { const b = document.getElementById(i); window.deselectAll(); b.scrollIntoView({ block: 'center' }); window.__pre = new Set(document.querySelectorAll('body *')); }, id); await raf(page);
  const c = await waitStableRect(page, `[id="${id}"]`).then((r) => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 }));
  await page.mouse.click(c.x, c.y); await raf(page);
  await page.evaluate(() => { window.__pre = new Set(document.querySelectorAll('body *')); });
  await page.mouse.dblclick(c.x, c.y);
  /* 고정 대기 600 → 이벤트 기다림(유닛 W3·W4 명부 밖 · 탑): 편집 모드 들어감 + 편집기 손잡이 섬. 안 오면 넘어가 ★ 가 빨로 잰다 */
  await page.waitForFunction((i) => document.getElementById(i).classList.contains('img-editing') && document.querySelectorAll('.img-corner-handle').length >= 4, id, { timeout: 5000 }).catch(() => {});
  await raf(page);
  return page.evaluate((i) => {
    const b = document.getElementById(i), vis = (e) => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden';
    const sig = (e) => `${e.tagName}${e.id && !/_/.test(e.id) ? '#' + e.id : ''}${[...e.classList].filter((k) => !/(^ab|^icb|asset|circle|selected)/.test(k)).map((k) => '.' + k).join('')}`;
    const all = [...document.querySelectorAll('body *')].filter((e) => !window.__pre.has(e) && window.__pre.has(e.parentElement) && vis(e) && !b.contains(e) && !e.closest('#panel-right, #panel-left'));
    /* 좁힘(f3 086c76961 판 실측 · 탑): 뜻 = «원 = 에셋 편집기 숙주» → 편집기 몫(img-* · 고스트 · 편집 패널 절)만 견줌.
       블럭 «고르기» 모서리(맨 div.nw·se·sw — 에셋 블럭 고르기 손잡이 · 편집기 몫 아님)는 견줌에서 빼고 찍기만. 지킴 지움 0 */
    const mine = (e) => [...e.classList].some((k) => /^img-/.test(k) || k === 'prop-section');
    const added = all.filter(mine).map(sig).sort(), other = all.filter((e) => !mine(e)).map(sig).sort();
    const rp = document.querySelector('#panel-right');
    return { editing: b.classList.contains('img-editing'), added, other, name: rp.querySelector('.prop-block-name')?.textContent.trim() ?? null,
      ids: [...rp.querySelectorAll('[id]')].filter(vis).map((e) => e.id.replace(/^((ab|icb|asset|icon-circle|img)-)+/, '')   /* 접두 끝까지 걷음(icb-img-x · img-x → x) — 2판 = 한 번만 걷어 엇갈림(시험 탓) */).filter((k) => !/_/.test(k)).sort() };
  }, id);
}

test('#257 에셋서클 그림 더블클릭 = 에셋 블럭처럼 편집 패널 · 우측패널 같은 꼴', async ({ page }) => {
  const errs = await openBlock(page, 'addAssetBlock()', 'asset-block'); await raf(page);
  const src = await png(page);
  const ab = await page.evaluate((s) => { const a = window.__gT; window.setAssetImageFromSrc(a, s); return a.id; }, src);
  await page.waitForFunction((i) => { const im = document.getElementById(i)?.querySelector('img'); return im && im.complete && im.naturalWidth > 0; }, ab);
  const A = await editShape(page, ab);
  console.log('EDIT-SHAPE ab', JSON.stringify(A));
  expect(A.editing, '[전제] 에셋 블럭 더블클릭 = 편집 모드(자)').toBe(true);
  await page.keyboard.press('Escape'); await page.waitForFunction((i) => !document.getElementById(i).classList.contains('img-editing'), ab);
  const icb = await page.evaluate((s) => {
    window.deselectAll(); const sec = [...document.querySelectorAll('#canvas .section-block')].pop(); window.selectSectionWithModifier?.(sec, new MouseEvent('click'));
    const pre = new Set(document.querySelectorAll('#canvas .icon-circle-block')); window.addIconCircleBlock({ size: 160 });
    const b = [...document.querySelectorAll('#canvas .icon-circle-block')].find((e) => !pre.has(e));
    /* 앱 입구 그대로(image-handling.js:1947 loadImageToCircle · 파일 고르개가 부르는 몸통) — has-image·data-img-src 가 서야 더블클릭이 편집으로 감(block-drag.js:1946) · 첫 판(innerHTML 만) = 편집 안 들어감 = 시험 탓 */
    const bin = atob(s.split(',')[1]), u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
    window.loadImageToCircle(b, new File([u8], 'f5-257.png', { type: 'image/png' }));
    return b.id; }, src);
  await page.waitForFunction((i) => { const b = document.getElementById(i), im = b?.querySelector('.icb-img'); return b?.classList.contains('has-image') && im && im.complete && im.naturalWidth > 0; }, icb, { timeout: 15000 });
  expect(icb, '[전제] 에셋서클 생김(icb_)').toMatch(/^icb_/);
  const C = await editShape(page, icb);
  console.log('EDIT-SHAPE icb', JSON.stringify(C));
  expect.soft(C.editing, '★에셋서클 더블클릭 = 편집 모드 들어감').toBe(true);
  expect.soft(C.added, '★블럭 밖에 뜬 편집 패널 = 에셋 블럭과 같음(#257 «편집패널 떠야»)').toEqual(A.added);
  expect.soft(C.name, '★편집 중 우측패널 머리 이름 = 에셋 블럭과 같음').toBe(A.name);
  expect.soft(C.ids, '★편집 중 우측패널 칸(블럭 id·접두 걷고) = 에셋 블럭과 같음(#257 «우측패널 동작 맞춰»)').toEqual(A.ids);
  expect.soft(errs, errs.join(' | ')).toEqual([]);
});

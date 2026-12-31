/* grad-swatch-stale-red-f4.dom.spec.js — GRAD-PANEL-SWATCH-STALE-01 ㉮ 빨 시험(f4 · 고칠 손 아님 · 판정 다른 손)
 *  뜻(탑-b 글): 사각형 Fill 견본 → 팝업 Gradient + 정지점 색 하나 바꿈 → 팝업 연 채 / 닫은 직후(블럭 안 오감) 패널 Fill 견본 배경 = 그라데이션(바꾼 색 듦)
 *   덤: 정지점 끄는 동안 그 손잡이 title % = 블럭 svg stop offset
 *  실앱(grade · ds-msg/repro-grad3-8896.md 87d8f49b): 견본 #cccccc 머무름 · 끄는 중 title «50%» · svg 30
 *  하네스 = 실앱 같은 꼴(69d479590 f4 탐침): 씨앗 #cccccc@0/1 · #cccccc@100/0 · 100% 정지점 2962FF → 견본 rgb(204,204,204) 연 채·닫음 둘 다
 *   · 가운데 더블클릭 50% 더함 → 막대 20% 왼쪽 끌기 = svg 30% · 손잡이 title 50% 그대로
 *  받는 곳 셋 실측(69d479590 · 같은 걸음): 글 블럭 txt-color = 바뀜(그라데 + 41,98,255) · 그라데이션 블럭 grad-fill-color = 바뀜 ·
 *   Page = Page 패널에 배경 견본 없음(보인 견본 = layoutguide 둘) → 안 바뀜 곳 0 → 덧 시험 0 · 글 블럭 = 양성 P */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

const NEW_HEX = '2962FF', NEW_RGB = '41, 98, 255';
let stableN = 0;   // 값 술어 · 프레임마다 다시 부름 · 앞 프레임 body innerHTML 길이와 같으면 참(유닛 waitfn P2 · 지디 판 · 형광펜 가드 고침 꼴)
const stable = (page) => page.waitForFunction((k) => { const n = document.body.innerHTML.length; const same = window[k] === n; window[k] = n; return same; }, `__gsStable${++stableN}`, { polling: 'raf', timeout: 20000 });
const swBg = (page, id) => page.evaluate((id) => { const p = document.getElementById(id).parentElement; const cs = getComputedStyle(p); return cs.backgroundImage !== 'none' ? cs.backgroundImage : cs.backgroundColor; }, id);
async function scene(page, mk, sel) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async (mk) => { await window.addSection(); window.selectSection([...document.querySelectorAll('#canvas .section-block')].pop()); (0, eval)(mk); window.deselectAll?.(); }, mk);
  await stable(page);
  const b = await page.evaluate((s) => { const e = [...document.querySelectorAll('#canvas ' + s)].pop(); e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); return [r.left + Math.min(20, r.width / 2), r.top + Math.min(20, r.height / 2), e.id]; }, sel);
  await page.mouse.click(b[0], b[1]); await stable(page);
  return { errs, id: b[2] };
}
/* 견본 진짜 클릭 → Gradient 탭 → 100% 손잡이 → hex 세 번 클릭 · 치고 Enter */
async function gradStopColor(page, swId) {
  await page.locator('#' + swId).locator('xpath=..').click();
  await expect(page.locator('.goya-cp-popover')).toBeVisible();
  await page.locator('.goya-cp-tab[data-tab="gradient"]').click(); await stable(page);
  await page.locator('.goya-cp-grad-thumb[title="100%"]').click(); await stable(page);
  await page.locator('[data-el="gradStopHex"]').click({ clickCount: 3 }); await page.keyboard.type(NEW_HEX); await page.keyboard.press('Enter'); await stable(page);
}
const isGradWith = (bg) => /gradient/.test(bg) && bg.includes(NEW_RGB);

test('GS 사각형 Fill — 정지점 색 바꾼 뒤 팝업 연 채 견본 = 그라데이션(바꾼 색 듦)', async ({ page }) => {
  const { errs } = await scene(page, "window.addShapeBlock('rectangle')", '.shape-block');
  await gradStopColor(page, 'shape-color-color');
  await expect(page.locator('.goya-cp-popover'), '[전제] 팝업 열림').toBeVisible();
  const bg = await swBg(page, 'shape-color-color');
  expect(isGradWith(bg), `연 채 견본 배경 = 그라데이션 + ${NEW_RGB}(잰 ${bg})`).toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('GS 사각형 Fill — 정지점 색 바꾸고 닫은 직후(블럭 안 오감) 견본 = 그라데이션(바꾼 색 듦)', async ({ page }) => {
  const { errs } = await scene(page, "window.addShapeBlock('rectangle')", '.shape-block');
  await gradStopColor(page, 'shape-color-color');
  await page.keyboard.press('Escape'); await stable(page);
  await expect(page.locator('.goya-cp-popover'), '[전제] 팝업 닫힘').toBeHidden();
  const bg = await swBg(page, 'shape-color-color');
  expect(isGradWith(bg), `닫은 직후 견본 배경 = 그라데이션 + ${NEW_RGB}(잰 ${bg})`).toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('GS 덤 — 정지점 끄는 동안 손잡이 title % = svg stop offset', async ({ page }) => {
  const { errs, id } = await scene(page, "window.addShapeBlock('rectangle')", '.shape-block');
  await page.locator('#shape-color-color').locator('xpath=..').click();
  await expect(page.locator('.goya-cp-popover')).toBeVisible();
  await page.locator('.goya-cp-tab[data-tab="gradient"]').click(); await stable(page);
  const bar = await page.locator('[data-el="gradBar"]').boundingBox();
  await page.mouse.dblclick(bar.x + bar.width / 2, bar.y + bar.height / 2); await stable(page);
  const th = await page.locator('.goya-cp-grad-thumb.is-active').boundingBox();
  expect(await page.locator('.goya-cp-grad-thumb.is-active').getAttribute('title'), '[전제] 더한 가운데 정지점 = 50%').toBe('50%');
  await page.mouse.move(th.x + th.width / 2, th.y + th.height / 2); await page.mouse.down();
  await page.mouse.move(th.x + th.width / 2 - bar.width * 0.2, th.y + th.height / 2, { steps: 8 }); await stable(page);
  const r = await page.evaluate((id) => ({ title: document.querySelector('.goya-cp-grad-thumb.is-active')?.title,
    mid: [...document.getElementById(id).querySelectorAll('stop')].map((s) => s.getAttribute('offset')).filter((o) => o !== '0%' && o !== '100%') }), id);
  await page.mouse.up();
  expect(r.mid.length === 1 && r.mid[0] !== '50%', `[전제] 끌기가 svg 를 옮김(잰 ${JSON.stringify(r.mid)})`).toBe(true);
  expect(r.title, '끄는 중 손잡이 title = svg stop offset').toBe(r.mid[0]);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('GS P 양성 — 글 블럭 Fill 같은 걸음 = 견본 그라데이션(바꾼 색 듦 · 재는 자 확인)', async ({ page }) => {
  const { errs } = await scene(page, "window.addTextBlock('body')", '.text-block');
  await gradStopColor(page, 'txt-color');
  const bg = await swBg(page, 'txt-color');
  expect(isGradWith(bg), `P 글 블럭 견본 = 그라데이션 + ${NEW_RGB}(잰 ${bg})`).toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});

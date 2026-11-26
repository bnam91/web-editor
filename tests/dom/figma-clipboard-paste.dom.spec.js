/* figma-clipboard-paste — 141 FIGMA-CLIPBOARD-PASTE-01 ③ «Figma 에서 복사 → 고디터 ⌘V»
 *   입구 = editor.js paste 사건 처리기 · «text/html 에 (figma) ∧ !clipboardPrefersInternal(e)» 일 때만 가로챔(겹침 잣대 = 스크래치 그림과 같음) ·
 *   풀기 = js/io/figma-clipboard.js · 넣기 = importFigmaFrames(frames, null, 고른 섹션) = 고른 섹션 바로 뒤(없으면 끝 · 대성 261126).
 *   픽스처 = tests/unit/fixtures/figma-paste/clip-*.html(미카사 실측 사본 · 서명 주소 0).
 * 칸:
 *   FP1 섹션 셋 · 첫째 고름 → Figma 프레임(clip-4) 붙여넣기 = 첫째 «바로 뒤»에 새 섹션 · 사각 = 그림 칸 하나 · 사건 가로챔 · 고디터 안 클립 안 붙음
 *   FP2 고른 섹션 없음 → 맨 끝
 *   FP3 낱 글(clip-1) → 새 섹션에 글 블럭(글 그대로)
 *   FP4 그림(clip-3) → «그림 1개» 안내
 *   FP5 [음성] 고디터 안 복사가 최신(OS text/plain = 내가 쓴 글) → Figma 안 붙음 · 사건 안 가로챔
 *   FP6 [음성] (figma) 없는 text/html → 이 처리기 손 0(사건 안 가로챔 · 섹션 수 그대로)
 *   FP7 ⌘Z 한 번 = 붙이기 전 섹션 수
 *   FP8 [지킴] importFigmaFrames(frames) 자리 인자 없음 = 옛 동작(고른 섹션 있어도 끝)
 *   FP9 [음성·보안 ④] text/html 에 «(figma)» 글자만(꼴 아님) → 사건 안 잡음 · 섹션 수 그대로
 *   FP10 [음성·보안 ④] (figma)…(/figma) 꼴이나 해독 실패(쓰레기 base64) → 사건 안 잡음 · 섹션 수 그대로
 * 양성대조(실측은 커밋 메시지): 처리기 갈래 삭제 → FP1~FP4·FP7 빨강 · 음성칸 초록.
 * ⛔고정 대기 0(expect.poll · 조건 대기).
 */
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const { bootApp } = require('./_root-harness.js');

const FX = path.join(__dirname, '../unit/fixtures/figma-paste');
const clip = (c) => fs.readFileSync(path.join(FX, c + '.html'), 'utf8');

async function scene(page, n = 3) {
  await page.setViewportSize({ width: 1500, height: 1000 });
  const errs = await bootApp(page);
  const ids = await page.evaluate(async (n) => {
    document.querySelectorAll('#canvas .section-block').forEach((s) => s.remove());
    for (let i = 0; i < n; i++) await window.addSection();
    window.__t = []; const o = window.showToast; window.showToast = (m, ...a) => { window.__t.push(String(m)); return o?.(m, ...a); };
    document.activeElement?.blur?.();
    return [...document.querySelectorAll('#canvas .section-block')].map((s) => s.id);
  }, n);
  return { errs, ids };
}
const secIds = (page) => page.evaluate(() => [...document.querySelectorAll('#canvas .section-block')].map((s) => s.id));
const selectSec = (page, id) => page.evaluate((id) => { window.deselectAll?.(); document.getElementById(id).classList.add('selected'); }, id);
const deselect = (page) => page.evaluate(() => { window.deselectAll?.(); document.querySelectorAll('#canvas .selected').forEach((e) => e.classList.remove('selected')); });
const paste = (page, { html = null, text = null }) => page.evaluate(([html, text]) => {
  const dt = new DataTransfer();
  if (html !== null) dt.setData('text/html', html);
  if (text !== null) dt.setData('text/plain', text);
  const ev = new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true });
  document.dispatchEvent(ev);
  return ev.defaultPrevented;
}, [html, text]);

test('FP1 고른 섹션 바로 뒤 · 프레임 → 새 섹션 · 가로챔', async ({ page }) => {
  const { errs, ids } = await scene(page);
  await selectSec(page, ids[0]);
  expect(await paste(page, { html: clip('clip-4-frame'), text: '' })).toBe(true);
  await expect.poll(() => secIds(page).then((a) => a.length)).toBe(4);
  const now = await secIds(page);
  expect(now[0]).toBe(ids[0]);
  expect(ids).not.toContain(now[1]);
  expect(now.slice(2)).toEqual(ids.slice(1));
  expect(await page.evaluate((id) => document.getElementById(id).querySelectorAll('.asset-block').length, now[1])).toBe(1);
  expect(await page.evaluate((id) => document.getElementById(id).dataset.name, now[1])).toBe('Frame 1');
  expect(errs).toEqual([]);
});

test('FP2 고른 섹션 없음 → 맨 끝', async ({ page }) => {
  const { ids } = await scene(page);
  await deselect(page);
  await paste(page, { html: clip('clip-4-frame'), text: '' });
  await expect.poll(() => secIds(page).then((a) => a.length)).toBe(4);
  expect((await secIds(page)).slice(0, 3)).toEqual(ids);
});

test('FP3 낱 글 → 글 블럭', async ({ page }) => {
  const { ids } = await scene(page, 1);
  await selectSec(page, ids[0]);
  await paste(page, { html: clip('clip-1-text'), text: '붙여넣기 글 Hello' });
  await expect.poll(() => secIds(page).then((a) => a.length)).toBe(2);
  const id = (await secIds(page))[1];
  expect(await page.evaluate((id) => [...document.getElementById(id).querySelectorAll('.text-block')].map((t) => t.innerText.trim()), id)).toEqual(['붙여넣기 글 Hello']);
});

test('FP4 그림 → «그림 1개» 안내', async ({ page }) => {
  await scene(page, 1);
  await paste(page, { html: clip('clip-3-image'), text: '' });
  await expect.poll(() => page.evaluate(() => window.__t.join(' | '))).toContain('그림 1개');
});

test('FP5 [음성] 고디터 안 복사가 최신 → Figma 안 붙음', async ({ page }) => {
  const { ids } = await scene(page);
  await page.evaluate(() => { window._internalClipboardTime = Date.now(); window._internalClipboardOnOS = true; window._internalClipboardText = '고디터 블럭 1개'; });
  await selectSec(page, ids[0]);
  expect(await paste(page, { html: clip('clip-4-frame'), text: '고디터 블럭 1개' })).toBe(false);
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  expect(await page.evaluate(() => [...document.querySelectorAll('#canvas .section-block')].filter((s) => s.dataset.name === 'Frame 1').length)).toBe(0);
});

test('FP6 [음성] (figma) 없는 html → 손 0', async ({ page }) => {
  await scene(page);
  await deselect(page);
  expect(await paste(page, { html: '<meta charset="utf-8"><b>그냥 글</b>', text: '그냥 글' })).toBe(false);
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  expect((await secIds(page)).length).toBe(3);
});

test('FP7 ⌘Z 한 번 = 붙이기 전', async ({ page }) => {
  const { ids } = await scene(page);
  await selectSec(page, ids[0]);
  await paste(page, { html: clip('clip-4-frame'), text: '' });
  await expect.poll(() => secIds(page).then((a) => a.length)).toBe(4);
  await deselect(page);
  await page.keyboard.press('Meta+z');
  await expect.poll(() => secIds(page).then((a) => a.length)).toBe(3);
});

test('FP8 [지킴] importFigmaFrames 자리 인자 없음 = 끝', async ({ page }) => {
  const { ids } = await scene(page);
  await selectSec(page, ids[0]);
  await page.evaluate(async () => {
    const m = await import('/js/io/import-figma-json.js');
    m.importFigmaFrames([{ name: 'JSON 가져오기', width: 860, children: [{ type: 'TEXT', x: 0, y: 0, width: 100, height: 20, text: '가', style: { fontSize: 36 } }] }]);
  });
  const now = await secIds(page);
  expect(now.slice(0, 3)).toEqual(ids);
  expect(await page.evaluate((id) => document.getElementById(id).dataset.name, now[3])).toBe('JSON 가져오기');
});

test('FP9 [음성] «(figma)» 글자만 → 안 잡음', async ({ page }) => {
  await scene(page);
  await deselect(page);
  expect(await paste(page, { html: '<p>(figma) 이야기</p>', text: '(figma) 이야기' })).toBe(false);
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  expect((await secIds(page)).length).toBe(3);
});

test('FP10 [음성] 꼴은 맞고 해독 실패 → 안 잡음', async ({ page }) => {
  await scene(page);
  await deselect(page);
  expect(await paste(page, { html: '<span data-buffer="<!--(figma)Zm9vYmFyYmF6(/figma)-->"></span>', text: '' })).toBe(false);
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  expect((await secIds(page)).length).toBe(3);
});

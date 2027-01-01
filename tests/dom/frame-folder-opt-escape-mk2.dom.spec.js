/* frame-folder-opt-escape-mk2.dom.spec.js — 0.9.17 39행 FRAME-FOLDER-OPT-ESCAPE-01(지디 GO · 시험 손 = 미카사2 · 판 f8 · 바탕 01f1d0ee1)
 *   흠: 프레임 패널 폴더 고르개(option)가 폴더 이름을 날 HTML 로 꽂음 → «<b>x</b>» 는 요소가 되고 따옴표 든 이름은 value 가 끊김.
 *   장면: 글 블럭 Template 절의 «새 폴더로 저장»(panel-redesign-1 P18b 길 · 진짜 앱 손)으로 폴더 둘을 만든 뒤 프레임 블럭 패널을 엶.
 *   단언(all-on · all-off): 프레임 패널 안 폴더 고르개(select[id*=folder]) 마다 그 이름 option 이 있고 글(textContent)·value 가 이름 글자째 · option 안 새 요소 0.
 *   [전제] 모드 FAMILY · 두 폴더가 블럭 고르개 목록에 뜸 · 프레임 패널에 폴더 고르개 ≥ 1 · 그 고르개가 두 폴더 중 하나라도 «글에 x 또는 a» 로 보임(목록에 닿음).
 *   특수문자 없는 이름 «mk2plain» = 대조(고치기 전·뒤 같음). 고정 대기 0. */
const { test, expect } = require('@playwright/test');
const fs = require('fs'), path = require('path');
const { bootApp, ROOT } = require('./_root-harness.js');

const famOverlay = (on) => new Map([['/js/dstd/apply.js', fs.readFileSync(path.join(ROOT, 'js/dstd/apply.js'), 'utf8')
  .replace(/^(export const FAMILY = \{[^}]*\})/m, (m) => m.replace(/(\w+)\s*:\s*(true|false)/g, (_, k) => `${k}: ${on}`))]]);
const NAMES = ['<b>x</b>', 'a"b\'c', 'mk2plain'];

async function saveToNewFolder(page, folder, name) {
  await page.evaluate(() => { document.querySelectorAll('#canvas .section-block').forEach((s) => s.remove()); });
  await page.evaluate(async () => { const s = await window.addSection(); window.deselectAll?.(); window.selectSection(s); window.addTextBlock('body'); const t = [...s.querySelectorAll('.text-block')].pop(); window.deselectAll?.(); window.selectBlock(t.id || t); });
  await page.waitForSelector('#blk-tpl-folder', { state: 'attached', timeout: 15000 });
  if (!(await page.evaluate(() => !!window.dstdApply?.FAMILY?.text)) && (await page.locator('#blk-tpl-toggle').count()) && !(await page.locator('#blk-tpl-name').isVisible())) await page.click('#blk-tpl-toggle');
  await page.fill('#blk-tpl-name', name);
  await page.selectOption('#blk-tpl-folder', '__new__');
  await page.fill('#blk-tpl-folder-new', folder);
  await page.click('#blk-tpl-save');
  await expect.poll(() => page.evaluate((n) => (window.loadTemplates?.() || []).filter((t) => t.name === n).length, name), { timeout: 15000, message: `[전제] 템플릿 ${name} 저장` }).toBe(1);
}

for (const mode of ['all-on', 'all-off']) test(`F1 ${mode} — 프레임 패널 폴더 option = 이름 글자째(글·value) · 새 요소 0`, async ({ page }) => {
  test.setTimeout(120000);
  const on = mode === 'all-on';
  await page.setViewportSize({ width: 1500, height: 1100 });
  await bootApp(page, { overlay: famOverlay(on) });
  const fam = await page.evaluate(() => Object.values(window.dstdApply?.FAMILY || {}));
  expect(fam.length > 0 && fam.every((v) => v === on), `[전제] FAMILY 다 ${on}(${mode})`).toBe(true);
  for (const [i, f] of NAMES.entries()) await saveToNewFolder(page, f, `mk2-esc-${i}`);
  /* 프레임 블럭 패널(panel-section-gate MANUAL.frame 길) */
  await page.evaluate(async () => { window.deselectAll?.(); const s = [...document.querySelectorAll('#canvas .section-block')].pop(); window.selectSection(s); window.addFrameBlock();
    window.showFrameProperties([...s.querySelectorAll('.frame-block:not([data-text-frame])')].pop()); });
  await expect.poll(() => page.evaluate(() => document.querySelectorAll('#panel-right select[id*="folder"]').length), { timeout: 15000, message: '[전제] 프레임 패널에 폴더 고르개 ≥ 1' }).toBeGreaterThan(0);
  const got = await page.evaluate((names) => [...document.querySelectorAll('#panel-right select[id*="folder"]')].map((s) => ({ id: s.id,
    opts: [...s.options].map((o) => ({ v: o.value, t: o.textContent, kids: o.children.length })),
    per: names.map((n) => { const o = [...s.options].find((x) => x.textContent === n || x.value === n); return o ? { name: n, text: o.textContent === n, value: o.value === n, kids: o.children.length } : { name: n, missing: true }; }) })), NAMES);
  console.log(`[measure] F1 ${mode} ${JSON.stringify(got)}`);
  for (const s of got) {
    expect(s.opts.some((o) => /x|a|mk2plain/.test(o.t)), `[전제] ${mode} #${s.id} 가 새 폴더 목록에 닿음`).toBe(true);
    expect(s.per.find((p) => p.name === 'mk2plain'), `[전제] ${mode} #${s.id} 대조 «mk2plain» 글·value 맞음`).toEqual({ name: 'mk2plain', text: true, value: true, kids: 0 });
    for (const n of NAMES.slice(0, 2)) expect(s.per.find((p) => p.name === n), `★${mode} #${s.id} 폴더 «${n}» option 글·value 글자째 · 새 요소 0`).toEqual({ name: n, text: true, value: true, kids: 0 });
  }
});

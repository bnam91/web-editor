/* U403 원자 L3 켬 시범(지디 261227 (나) 인텔 · 탑 = 시험 손 · 장면 = 탑-b ds-msg/L3-ON-SCENE-261227.md 372377ae · l3-on-scene.mjs 3cd58904 을 시험 꼴로)
 *   판 = e1b6172e0 + a454e262d·de98c2faa·a318007b9·d35d68620·2f2b63573(카탈로그 e91d51a sync)
 *   블럭 14 에셋 · MOD_IMPORT.asset 끔/켬 → #panel-right 스샷 둘(같은 창 1440×900) + Appearance 칸 표(json) · 켬 동작 = 사람 키 입력(Opacity 40 · Radius 24 · 모서리 따로 → 왼위 4 → 한 칸 Mixed)
 *   판정은 사람(꼴 바뀜 «얼마나» 재기 = 현빈 물음 ⓐ 근거) · 단언 = 장면 섬(절 있음 · 켬에서 mod 그림 탐) · 동작 칸은 기록(soft) · 나올 곳 = U403_L3_OUT 또는 mkTmpRoot(공용 자 · 끝나면 치움) */
const { test, expect } = require('@playwright/test');
const fs = require('fs'), path = require('path');
const { boot, openBlock } = require('./_u403-S3.js');
const { mkTmpRoot } = require('../unit/_tmproot.js');   // 치우기는 공용 자 — tmproot-sole-owner T6 · 남길 그림은 U403_L3_OUT 로

const OUT = process.env.U403_L3_OUT || mkTmpRoot('u403-l3-');
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 150)))));
const cells = (page) => page.evaluate(() => {
  const sec = document.querySelector('#panel-right .prop-section[data-sec="appearance"]'); if (!sec) return { err: 'appearance 절 없음' };
  const r = sec.getBoundingClientRect();
  const row = [...sec.querySelectorAll('input,button,select,[data-part="corners"]')].filter((e) => e.getClientRects().length || e.matches('[data-part="corners"]')).map((e) => {
    const b = e.getBoundingClientRect(), lab = e.closest('.ui-s2-cell,.lrow')?.querySelector('.prop-label,.labtxt,.ui-s2-label')?.textContent.trim() || '';
    return { id: e.id || e.dataset.part || '', tag: e.tagName.toLowerCase(), type: e.type || '', lab, wrap: (e.closest('.lrow') ? 'lrow' : e.closest('.ui-s2-main') ? 'ui-s2-main' : '-'), x: Math.round(b.x - r.x), w: Math.round(b.width), h: Math.round(b.height), hidden: !e.getClientRects().length, dis: e.getAttribute('aria-disabled') === 'true' || !!e.disabled, val: e.value ?? '' };
  });
  return { secH: Math.round(r.height), html: sec.outerHTML.length, mod: !!sec.querySelector('[data-mod], .lrow'), row };
});
const blk = (page) => page.evaluate(() => { const b = window.__u3T; if (!b) return null; const f = b.querySelector('.asset-frame, img, .asset-inner') || b; return { op: getComputedStyle(b).opacity, r: getComputedStyle(f).borderTopLeftRadius, tl: getComputedStyle(f).borderTopLeftRadius, tr: getComputedStyle(f).borderTopRightRadius }; });
const typeIn = async (page, sel, v) => { const n = page.locator(`#panel-right ${sel}`).first(); if (!(await n.count())) return `no ${sel}`; await n.click({ clickCount: 3 }); await page.keyboard.type(String(v)); await page.keyboard.press('Enter'); await settle(page); return 'ok'; };
const reopen = (page, on) => page.evaluate((o) => { window.dstdApply.MOD_IMPORT.asset = o; const b = window.__u3T; window.deselectAll?.(); window.openPanelForBlock(b); }, on).then(() => settle(page)).then(() => settle(page));

test('L3 켬 시범 · 블럭 14 Appearance 끔/켬 + 켬 동작', async ({ page }) => {
  test.setTimeout(180000);
  await page.setViewportSize({ width: 1440, height: 900 });   // 근거 스샷 = 실앱 창 크기
  await boot(page);
  expect(await page.evaluate(() => !!window.dstdApply?.MOD_IMPORT), '[전제] dstdApply.MOD_IMPORT 있음(a454e262d·de98c2faa 든 판)').toBe(true);
  await openBlock(page, '14');
  const res = { out: OUT };
  await reopen(page, false); res.off = await cells(page); await page.locator('#panel-right').screenshot({ path: `${OUT}/l3-asset-off.png` });
  await reopen(page, true); res.on = await cells(page); await page.locator('#panel-right').screenshot({ path: `${OUT}/l3-asset-on.png` });
  res.act = { before: await blk(page) };
  res.act.op = await typeIn(page, '#asset-opacity', 40); res.act.afterOp = await blk(page);
  res.act.r = await typeIn(page, '#asset-r-number', 24); res.act.afterR = await blk(page);
  if (await page.locator('#panel-right #asset-corners').count()) {
    await page.locator('#panel-right #asset-corners').click(); await settle(page);
    res.act.cornersBox = await page.evaluate(() => { const c = document.querySelector('#panel-right [data-part="corners"]'); return !!c && !c.hidden && c.getClientRects().length > 0; });
    res.act.tl = await typeIn(page, '#asset-r-number-tl', 4); res.act.afterTl = await blk(page);
    res.act.oneMixed = await page.evaluate(() => { const n = document.getElementById('asset-r-number'); return n ? { v: n.value, ph: n.placeholder } : null; });
  } else res.act.corners = 'no #asset-corners';
  await page.locator('#panel-right').screenshot({ path: `${OUT}/l3-asset-on-after.png` });
  fs.writeFileSync(`${OUT}/l3-asset-cells.json`, JSON.stringify(res, null, 1));
  console.log(`[L3] ${JSON.stringify({ out: OUT, off: res.off.row?.length, on: res.on.row?.length, offH: res.off.secH, onH: res.on.secH, onMod: res.on.mod, act: res.act })}`);
  expect(res.off.err, '끔 Appearance 절').toBeUndefined();
  expect(res.on.err, '켬 Appearance 절').toBeUndefined();
  expect.soft(res.act.afterOp?.op, '켬 Opacity 40 → 블럭 0.4').toBe('0.4');
  expect.soft(res.act.afterR?.r, '켬 Radius 24 → 블럭 24px').toBe('24px');
  expect.soft(res.act.afterTl?.tl, '켬 왼위 4 → 블럭 4px').toBe('4px');
});

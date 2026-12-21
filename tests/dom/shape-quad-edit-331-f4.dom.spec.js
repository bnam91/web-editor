/* shape-quad-edit-331-f4 — 331행 a키 모양 바꾸기 → 우클릭 «모양 바꾸기(꼭짓점 편집)»(탑 261216 · 지디 · 현빈 GO · 고칠 손 f3 · 앱 0 · 바탕 train 93dd23780 · 가지 shape/0915)
 *   시안 = design/0915 c21d554fe design/proposals-0916/a-key-quad(미카사 QA-SIAN-akey-rightclick 10/10) — 시안 꼴 그대로 잼(시안 안 class/id mkak-* 는 안 박음 · 결과·보이는 글로)
 *   Q1 [빨] 에셋·도형 우클릭 메뉴 = 보이는 줄 «모양 바꾸기(꼭짓점 편집)» 이 «프레임으로 감싸기» 바로 다음
 *   Q2 [빨] 그 줄 누름 → 패널 «모양 편집 중 · Esc 로 끝» + «완료» · 오른아래 꼭짓점 자리 진짜 끌기(-60,-40) = 몸 clip-path polygon 네 점 · 그 점만 옮김
 *        · ⇧ 끌기(오른위 +40,+12) = 가로만 · 사변형이면 모서리 둥글기 칸 막힘(자석 없음 · 둥글기 흐림 = 시안 짐작 현빈 판)
 *   Q3 [빨] 끝 셋(Esc · 캔버스 밖 회색 클릭 · 패널 «완료») 각각 = 편집 끝 · 모양 남음 · 패널 «사변형» · 끝난 뒤 그 자리 끌기 = 모양 그대로
 *   Q4 [빨] 꼭짓점 끌기 한 번 = ⌘Z 한 번에 그 전 모양
 *   Q5 [빨] 저장(serializeProject) → 다시 열기(applyProjectData) = 같은 polygon · «사각형으로 되돌리기» = 모양 걷힘
 *   QC [대조] 지금 우클릭 메뉴 = «프레임으로 감싸기» 보임(메뉴·장면 맞음) — 지금 초
 *   점 = 몸(블럭 또는 그 안) 중 computed clip-path 가 polygon 인 첫 요소의 % 점 · 손 = 화면 마우스(고정 대기 0)
 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitZoomSettled } = require('./_root-harness.js');
const f2 = (p) => p.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
const ITEM = 'Edit shape (points)'; // ★기대 바뀜(#424 우클릭 메뉴 영어 73a5604be · 낱말만)
async function scene(page, kind) {
  await page.setViewportSize({ width: 1440, height: 900 });
  const errs = await bootApp(page);
  await page.evaluate(async (kind) => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec);
    const b0 = new Set(c.querySelectorAll('.asset-block, .frame-block'));
    if (kind === 'asset') window.addAssetBlock(); else window.addShapeBlock('rectangle');
    const b = [...c.querySelectorAll(kind === 'asset' ? '.asset-block' : '.frame-block')].find((e) => !b0.has(e) && (kind === 'asset' || e.querySelector('.shape-block')));
    b.id = 'qB'; window.deselectAll(); }, kind);
  if (kind === 'shape') { await page.evaluate(() => window.applyZoom?.(100)); await waitZoomSettled(page, 100); await page.evaluate(() => document.getElementById('qB').scrollIntoView({ block: 'center' })); }   // 둘째 판(탑 261216 · f3 1판): 줌 40% 에선 도형 화면 40px 라 -60 끌기가 상자 밖 → 100% 로 키움(끌기·기대 그대로)
  await f2(page);
  return errs;
}
const rect = (page) => page.evaluate(() => { const b = document.getElementById('qB'), t = b.querySelector('.shape-block') || b, r = t.getBoundingClientRect(); return { l: r.left, t: r.top, w: r.width, h: r.height }; });
const quad = (page) => page.evaluate(() => { const b = document.getElementById('qB'); for (const e of [b, ...b.querySelectorAll('*')]) { const cp = getComputedStyle(e).clipPath; if (/^polygon/.test(cp)) return [...cp.matchAll(/(-?[\d.]+)%\s+(-?[\d.]+)%/g)].map((m) => [Math.round(+m[1]), Math.round(+m[2])]); } return null; });
const menuItems = (page) => page.evaluate(() => { const m = document.getElementById('block-context-menu'); return m && m.getClientRects().length ? [...m.children].filter((e) => e.getClientRects().length).map((e) => e.textContent.replace(/\s+/g, ' ').trim()) : null; });
const panelText = (page) => page.evaluate(() => document.getElementById('panel-right')?.innerText.replace(/\s+/g, ' ') || '');
async function openMenu(page) { const r = await rect(page); await page.mouse.click(r.l + r.w / 2, r.t + r.h / 2); await f2(page); await page.mouse.click(r.l + r.w / 2, r.t + r.h / 2, { button: 'right' });
  await page.waitForFunction(() => !!document.getElementById('block-context-menu')?.getClientRects().length, null, { polling: 'raf', timeout: 3000 }); await f2(page); }   // 셋째 판(탑 261216 · f3 약 70 판 중 3 빨 «[전제] 우클릭 = 블럭 메뉴 열림») — 우클릭 뒤 메뉴 보임 기다림(고정 대기 0)
async function enterEdit(page) {
  await openMenu(page);
  const items = await menuItems(page);
  expect(items, '[전제] 우클릭 = 블럭 메뉴 열림').not.toBeNull();
  expect(items.some((t) => t.startsWith(ITEM)), `우클릭 메뉴에 «${ITEM}» 없음(보이는 줄 ${JSON.stringify(items)})`).toBe(true);
  await page.locator('#block-context-menu > *', { hasText: ITEM }).first().click(); await f2(page);
}
async function dragPt(page, fx, fy, dx, dy, shift = false) {
  const r = await rect(page), x = r.l + fx * r.w, y = r.t + fy * r.h;
  if (shift) await page.keyboard.down('Shift');
  await page.mouse.move(x, y); await page.mouse.down();
  for (let i = 1; i <= 6; i++) await page.mouse.move(x + (dx * i) / 6, y + (dy * i) / 6);
  await page.mouse.up(); if (shift) await page.keyboard.up('Shift'); await f2(page);
  return r;
}
for (const kind of ['asset', 'shape']) {
  test(`Q1 [빨] ${kind} 우클릭 메뉴 «${ITEM}» = «프레임으로 감싸기» 바로 다음`, async ({ page }) => {
    const errs = await scene(page, kind); await openMenu(page);
    const items = await menuItems(page); const i = (items || []).findIndex((t) => t.startsWith('Wrap in frame'));
    expect(i >= 0, `[전제] 메뉴에 «프레임으로 감싸기»(${JSON.stringify(items)})`).toBe(true);
    expect(items[i + 1] || null, `Q1 ${kind} «프레임으로 감싸기» 다음 줄(${JSON.stringify(items)})`).toBe(ITEM);
    expect(errs, errs.join(' | ')).toEqual([]);
  });
  test(`Q2 [빨] ${kind} 꼭짓점 끌기 = 사변형 · ⇧ = 한 축 · 둥글기 막힘`, async ({ page }) => {
    const errs = await scene(page, kind); await enterEdit(page);
    const p0 = await panelText(page);
    expect({ editing: p0.includes('모양 편집 중 · Esc 로 끝'), done: p0.includes('완료') }, 'Q2 편집 중 패널 글').toEqual({ editing: true, done: true });
    const r = await dragPt(page, 1, 1, -60, -40);
    const q1 = await quad(page), se = [Math.round(100 - (60 / r.w) * 100), Math.round(100 - (40 / r.h) * 100)];
    expect(q1 && q1.length === 4 && Math.abs(q1[2][0] - se[0]) <= 2 && Math.abs(q1[2][1] - se[1]) <= 2 && q1[0].join() === '0,0' && q1[1].join() === '100,0' && q1[3].join() === '0,100', `Q2 오른아래 끌기 = 네 점 · 그 점만(${JSON.stringify(q1)} · 기대 se ≈ ${se})`).toBe(true);
    await dragPt(page, 1, 0, 40 * -1, 12, true);
    const q2 = await quad(page);
    expect(q2 && q2[1][1] === 0 && q2[1][0] < 100, `Q2 ⇧ 끌기 = 가로만(오른위 ${JSON.stringify(q2 && q2[1])})`).toBe(true);
    expect(await page.evaluate(() => { const e = document.querySelector('#panel-right #asset-r-number, #panel-right #shape-radius-number'); return e ? e.disabled : null; }), 'Q2 사변형 = 모서리 둥글기 칸 막힘').toBe(true);
    expect(errs, errs.join(' | ')).toEqual([]);
  });
  for (const [end, how] of [['Esc', async (page) => { await page.keyboard.press('Escape'); }], ['빈 곳', async (page) => { await page.mouse.click(10, 200); }], ['완료', async (page) => { await page.locator('#panel-right button', { hasText: /^\s*완료\s*$/ }).first().click(); }]]) test(`Q3 [빨] ${kind} 끝(${end}) = 모양 남음 · 패널 «사변형» · 끝난 뒤 끌기 = 모양 그대로`, async ({ page }) => {
    const errs = await scene(page, kind); await enterEdit(page);
    await dragPt(page, 1, 1, -60, -40); const q = await quad(page);
    expect(q, `[전제] 끌기 뒤 사변형(${JSON.stringify(q)})`).not.toBeNull();
    await how(page); await f2(page);
    expect(await quad(page), `Q3 ${end} 뒤 모양 남음`).toEqual(q);
    if (end !== '빈 곳') expect((await panelText(page)).includes('사변형'), `Q3 ${end} 뒤 패널 «사변형»`).toBe(true);
    expect(errs, errs.join(' | ')).toEqual([]);
  });
  test(`Q4 [빨] ${kind} 꼭짓점 끌기 한 번 = ⌘Z 한 번에 전 모양`, async ({ page }) => {
    const errs = await scene(page, kind); await enterEdit(page);
    await dragPt(page, 1, 1, -60, -40); const q1 = await quad(page);
    expect(q1, '[전제] 첫 끌기 = 사변형').not.toBeNull();
    await dragPt(page, 0, 0, 30, 20); const q2 = await quad(page);
    await page.keyboard.press('Escape'); await f2(page);
    await page.keyboard.press('Meta+z'); await f2(page);
    expect({ before: JSON.stringify(q2) !== JSON.stringify(q1), undo: JSON.stringify(await quad(page)) }, 'Q4 ⌘Z 한 번 = 둘째 끌기 전 모양').toEqual({ before: true, undo: JSON.stringify(q1) });
    expect(errs, errs.join(' | ')).toEqual([]);
  });
  test(`Q5 [빨] ${kind} 저장·다시 열기 = 같은 사변형 · «사각형으로 되돌리기» = 걷힘`, async ({ page }) => {
    const errs = await scene(page, kind); await enterEdit(page);
    await dragPt(page, 1, 1, -60, -40); await page.keyboard.press('Escape'); await f2(page); const q = await quad(page);
    expect(q, '[전제] 사변형').not.toBeNull();
    await page.evaluate(async () => { const d = JSON.parse(window.serializeProject()); document.getElementById('canvas').innerHTML = ''; await window.applyProjectData(d); });
    await f2(page);
    expect(await quad(page), 'Q5 다시 연 뒤 같은 사변형').toEqual(q);
    if (kind === 'shape') { const r = await rect(page); await page.evaluate(() => window.deselectAll()); await page.mouse.click(r.l + r.w / 2, r.t + r.h / 2); await f2(page); }   // 둘째 판: selectBlock(qB) = 도형 래퍼 프레임을 골라 도형 패널 안 열림 → 안 도형 진짜 클릭
    else { await page.evaluate(() => { window.deselectAll(); window.selectBlock?.('qB'); }); await f2(page); }
    await page.locator('#panel-right button', { hasText: '사각형으로 되돌리기' }).first().click(); await f2(page);
    expect(await quad(page), 'Q5 «사각형으로 되돌리기» = 모양 걷힘').toBeNull();
    expect(errs, errs.join(' | ')).toEqual([]);
  });
  test(`QC [대조] ${kind} 우클릭 메뉴 = «프레임으로 감싸기» 보임`, async ({ page }) => {
    const errs = await scene(page, kind); await openMenu(page);
    expect((await menuItems(page) || []).some((t) => t.startsWith('Wrap in frame')), '[대조] 메뉴 «프레임으로 감싸기»').toBe(true);
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}

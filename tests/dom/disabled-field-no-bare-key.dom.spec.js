/* disabled-field-no-bare-key.dom.spec.js — 0.9.14 · 흐린 칸을 누른 뒤 맨 글자 단축키(F 프레임 · D 그리드 · T 글)가 캔버스로 새지 않는다
 *   (지디 · 탑 12-12 · 고침 = s0pos tp/0914-dis-key · 시험 = imac-탑-f3)
 *
 * ★샘의 꼴: 흐린 칸 = disabled(또는 pointer-events:none 감싸개 안) → 눌러도 초점이 안 감 → activeElement = body →
 *   editor.js 맨 글자 단축키 가드(e.target INPUT·TEXTAREA·SELECT)를 지나 → F = addFrameBlock · D = addGridBlock · T = addTextBlock.
 *   사람은 «칸을 눌렀다»고 여기고 글자를 침 → 캔버스에 블럭이 생김.
 *
 * ⓐ 자리마다 한 시험(A-*): 장면 → 그 칸이 «흐림»(disabled 또는 pointer-events:none 감싸개)·보임 전제 → 진짜 마우스로 칸 가운데 누름
 *    → F·D·T 침 → 캔버스 무변(블럭 수 · 요소 수 · 칸 값 · 흐림 그대로). 비교 = 누른 «뒤» 와 친 «뒤» (누름 자체로 바뀐 것은 셈 밖).
 * ⓑ 지킴(B-*): 살아 있는 단추를 누른 뒤 F = 프레임 하나 생김(고침이 맨 글자 단축키를 통째로 죽이지 않음).
 * ⓒ 단축키 spec 전수 표적 = 머리말 끝 TARGETS(고침 판에서 같이 돌릴 묶음).
 *
 * ★자리(탑 지시 10 · 0c4f36454 줄 번호):
 *   G1 prop-grid.js _grdApplyTarget(대상 «모든 칸» → 블럭 칸 흐림) · G2 _grdApplyColCover(대상 «열» · 열 칸 전부 bg → Cell 배경 흐림)
 *   AP _appearance-section.js:66(Corner radius 흐림 · 태그 묶음 std366) · LY _layout-section.js:49(H «Hug» 흐림 · 글 블럭)
 *   CH prop-chat.js:115(별점 끈 메시지 점수 칸) · GI prop-grid.js:1977(그림 줄 높이 잠김) · SH prop-shape.js:241(별 도형 별점 끔 → 개수 칸)
 *   SC1 prop-simple-card.js:128(고른 카드 글자색 · 라벨 위치 슬롯 없음) · SC2 :163(고른 카드 «제목 크기» · pointer-events:none 감싸개)
 *   SC3 :403(아이콘 배경 투명 → hex 흐림) · LF prop-laurel.js:75(잎 채움 그라데이션 → 잎 색 줄 pointer-events:none)
 *   ※ prop-simple-card.js:135(_cvbSelColorRow disabled) = 부르는 곳(cvbsel-bg)이 disabled 를 안 넘김 → 앱에서 안 생김 = 시험 없음(장면 0).
 *
 * ★빨강 먼저 = 0c4f36454(가드 없음): A-* 빨강(블럭 늘어남) · B-* 초록.
 * ★양성대조(고침 판 받은 뒤) = 고침 사본에서 가드 한 줄 뺀 사본 → A-* 빨강 · B-* 초록. GD1001_ROOT=<사본> 로.
 *
 * ⓒ TARGETS 35(맨 글자 단축키 누르는 spec · git grep keyboard.press('f|d|t|g|a|k|v') · code/key Key[FDTGAKV] · 0c4f36454):
 *   bt2-lines · bubble-shortcut-not-in-text · card-line-select · cmdt-template-panel · cmp-row-lines · count-sticker · df-key-create · fix5-bubble-line
 *   fix5-style-copy · frame-dblclick-overlay · frame-defaults-nested-t305 · frame-grid-9470 · frame-text-noop-undo · grid-children · grid-line-paste-single
 *   grid-merge-paste-0912 · grid-range-clip · kscale-esc-handles · laurel-lines · ln-default-addr · modal-frameify · numfield-ime-session-161
 *   page-name-edit-exit · paste-external-image · paste-float-into-parent · pen-modes-va-t13a03 · t-key-repeat-after-frame · t13a-01-grid-img-paste
 *   t13g-01-grid-img-paste2 · t3-0103-t-key-depth · t306-nested-frame-parent-height · tab-name-edit-exit · text-scale-tool · toolbar-gap-entry · v-key-unify
 *
 * ★잰 것(인텔 lockrun 12-12 02:4x · 같은 시험 사본 · GD1001_ROOT 로 앱만 바꿈):
 *   0c4f36454 = A 11 빨(F·D·T → 블럭 2→6 꼴 · activeElement BODY) · B 2 초
 *   4044ba35d(s0pos 고침) = 12/13 · ★LF 빨 남음 = laurel 잎 색 줄 pointer-events:none 에 disabled·aria-disabled 가 없어 _dimPressed 상자 잼에 안 걸림
 *     (같은 꼴 = banner02:152 · coupon:86 · zoom:52 · simple-card:388 — 고침 쪽 판단 · 이 시험은 기대 안 낮춤)
 *   가드 한 줄 뺀 4044ba35d 사본 = A 11 빨 · B 2 초(양성)
 */
const { test, expect } = require('@playwright/test');   const { installDimField } = require('./_dim-field.js'); test.beforeEach(async ({ page }) => { await installDimField(page); });   // S1 ④ 흐림 읽기 한 벌(지디 조건 ③ · 줄 번호 안 밀게 한 줄)
const { bootApp } = require('./_root-harness.js');
const { clickCard } = require('./_card-click.js');

const raf = (p, n = 2) => p.evaluate((n) => new Promise((r) => { let i = 0; const f = () => (++i >= n ? r() : requestAnimationFrame(f)); requestAnimationFrame(f); }), n);
const PX = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';

async function base(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); window.deselectAll?.(); window.selectSection(sec); sec.id = sec.id || 'dkS';
    window.__dkSec = sec;
  });
  return errs;
}
const inSec = (page, body) => page.evaluate(new Function(`return (async () => { const sec = window.__dkSec; ${body} })()`));
const gridScene = (page, cells) => page.evaluate((cells) => {
  const inner = window.__dkSec.querySelector('.section-inner');
  inner.insertAdjacentHTML('beforeend', '<div class="row" id="dkR" data-layout="stack"></div>');
  const { block: g } = window.makeGridBlock({ cols: [{ width: 1, lines: cells[0] }, { width: 1, lines: [{ type: 'body', text: 'B' }] }], rows: [{ height: 'auto' }, { height: 'auto' }] });
  g.id = 'dkG'; document.getElementById('dkR').appendChild(g); window.rebindAll?.(); window.renderGridBlock(g); window.deselectAll?.();
}, cells);
const selGrid = (page, addr) => page.evaluate((addr) => {
  const g = document.getElementById('dkG'); window.selectBlock?.('dkG');
  if (addr) window.grdSetActiveLine(g, addr);
  window.showGridProperties(g, addr || undefined);
}, addr);
const setTarget = (page, v) => page.evaluate((v) => {
  const s = document.getElementById('grd-target'); if (!s || ![...s.options].some((o) => o.value === v)) throw new Error('대상 고르개에 ' + v + ' 없음: ' + (s ? [...s.options].map((o) => o.value) : 'none'));
  s.value = v; s.dispatchEvent(new Event('change', { bubbles: true }));
}, v);

/* [이름, 장면(page) → void, 흐린 칸 셀렉터(여럿이면 보이는 첫 것)] */
const SCENES = [
  ['G1 grid _grdApplyTarget(대상 모든 칸)', async (page) => {
    await gridScene(page, [[{ type: 'body', text: 'A' }]]); await selGrid(page, null); await raf(page); await setTarget(page, 'all');
  }, 'input[data-grd-dim][type="number"], input[data-grd-dim][type="text"]'],
  ['G2 grid _grdApplyColCover(대상 열 · 열 칸 전부 배경)', async (page) => {
    await gridScene(page, [[{ type: 'body', text: 'A' }]]);
    await page.evaluate(() => {
      const g = document.getElementById('dkG'); const m = window.getGridModel(g);
      const cells = m.cells.map((row) => row.map((c, ci) => (ci === 0 ? { ...c, bg: '#ff0000' } : c)));
      const r = window.updateGridBlock('dkG', { cells }); if (r && r.ok === false) throw new Error('updateGridBlock: ' + r.message);
    });
    await selGrid(page, { r: 0, c: 0, li: 0 }); await raf(page); await setTarget(page, 'col');
  }, '[data-scope]:has(#grd-cellall-bg) input[data-grd-dim]'],
  ['AP _appearance:66 Corner radius 흐림(태그 묶음)', async (page) => {
    await inSec(page, "window.addLabelGroupBlock(); const b = [...sec.querySelectorAll('.label-group-block')].pop(); if (!b.id) b.id = 'dkLG'; window.deselectAll(); window.selectBlock(b.id); window.showLabelGroupProperties(b);");
  }, '[data-part="appearance"] .ui-s2-cell[aria-disabled="true"] input[aria-disabled="true"]'],   /* ★기대 바뀜(S1 ④): 흐린 숫자 칸 = readonly + aria-disabled(native disabled 0) */
  ['LY _layout:49 H «Hug» 흐림(글 블럭)', async (page) => {
    await inSec(page, "window.addTextBlock('body'); const b = [...sec.querySelectorAll('.text-block')].pop(); if (!b.id) b.id = 'dkT'; window.deselectAll(); window.selectBlock(b.id); window.showTextProperties(b);");
  }, '#txt-height-number'],
  ['CH chat:115 별점 끈 메시지 점수', async (page) => {
    await inSec(page, "window.addChatBlock(); const b = [...sec.querySelectorAll('.chat-block')].pop(); if (!b.id) b.id = 'dkC'; window.deselectAll(); window.selectBlock(b.id); window.showChatProperties(b);");
  }, '.chb-stars-num'],
  ['GI grid:1977 그림 줄 높이 잠김', async (page) => {
    await gridScene(page, [[{ type: 'image', src: PX }]]); await selGrid(page, { r: 0, c: 0, li: 0 });
  }, '#grd-img-height'],
  ['SH shape:241 별 도형 별점 끔 → 개수 칸', async (page) => {
    await inSec(page, "window.addShapeBlock('star'); const b = [...sec.querySelectorAll('.shape-block')].pop(); if (!b.id) b.id = 'dkSh'; window.deselectAll(); window.selectBlock(b.id); window.showShapeProperties(b);");
  }, '#shape-star-rating-num'],
  ['SC1 simple-card:128 고른 카드 글자색(슬롯 없음)', async (page) => {
    await cardScene(page); await clickCard(page, 'dkCV', 1); await clickCard(page, 'dkCV', 0);   // c7-fill-fx F7 손(블럭 → 카드)
    await page.waitForFunction(() => !!document.getElementById('cvbsel-text-hex'), null, { timeout: 5000 });
  }, '#cvbsel-text-hex'],
  ['SC2 simple-card:163 고른 카드 «제목 크기»(pointer-events:none)', async (page) => {
    await cardScene(page); await clickCard(page, 'dkCV', 1); await clickCard(page, 'dkCV', 0);
    await page.waitForFunction(() => !!document.getElementById('cvbsel-size'), null, { timeout: 5000 });
  }, '#cvbsel-size'],
  ['SC3 simple-card:403 아이콘 배경 투명 → hex 흐림', async (page) => {
    await cardScene(page);
    await page.evaluate(() => { const b = document.getElementById('dkCV'); b.dataset.iconMode = 'true'; b.dataset.iconBg = 'transparent'; window.deselectAll(); window.selectBlock('dkCV'); window.showSimpleCardProperties(b); });
  }, '#cvb-iconbg-hex'],
  ['LF laurel:75 잎 채움 그라데이션 → 잎 색 줄(pointer-events:none)', async (page) => {
    await inSec(page, "window.addLaurelBlock(); const b = [...sec.querySelectorAll('.laurel-block')].pop(); if (!b.id) b.id = 'dkL'; window.deselectAll(); window.selectBlock(b.id); window.showLaurelProperties(b);");
    await page.evaluate(() => { const s = document.querySelector('#panel-right .lrl-cell-fill'); if (!s) throw new Error('잎 채움 고르개 없음'); s.value = 'polishedGold'; s.dispatchEvent(new Event('change', { bubbles: true })); });
  }, '[data-solid-only] .prop-color-hex, [data-solid-only] input'],
];
async function cardScene(page) {
  await page.evaluate(() => {
    const inner = window.__dkSec.querySelector('.section-inner'); inner.insertAdjacentHTML('beforeend', '<div id="dkSlot"></div>');
    const cards = Array.from({ length: 4 }, (_, i) => ({ title: `제목${i + 1}`, desc: `설명${i + 1}`, imgSrc: '', cellBg: '' }));
    const made = window.makeCanvasBlock({ cardMode: 'simple', width: 240, height: 300, gridCols: 2, gridRows: 2, cards });
    made.block.id = 'dkCV';
    document.getElementById('dkSlot').replaceWith(made.row); window.rebindAll?.(); window.deselectAll?.(); window.renderCanvas(made.block); made.block.scrollIntoView({ block: 'center' });
  });
  await page.waitForFunction(() => document.querySelectorAll('#dkCV [data-cvb-card-idx]').length === 4);
}

/* 흐린 칸 하나 고름(보이는 첫 것 · 그 절 탭으로) → {sel 번호, 흐림 까닭, 값} */
async function pickDim(page, sel) {
  for (let pass = 0; pass < 2; pass++) {
    const hit = await page.evaluate((sel) => {
      const tabOf = (e) => { const c = e.closest('#panel-right .prop-section[data-sec]'); if (!c) return null; const k = c.dataset.sec, t = c.querySelector(':scope > .prop-sec-head .prop-sec-title-text')?.textContent.trim(); return k === 'content' || k === 'kind' || (k === 'special' && t !== 'GIF' && t !== 'Layout Guide') ? 'component' : 'design'; };
      const all = [...document.querySelectorAll('#panel-right ' + sel.split(',').join(', #panel-right '))];
      const dimOf = (e) => (e.disabled ? 'disabled' : window.__dimField(e) ? 'aria-disabled+readonly' : (() => {   /* S1 ④: 글·숫자 칸 흐림 = _dim-field.js __dimField(셋 다 · OR 아님) */ for (let a = e; a && a !== document.body; a = a.parentElement) if (getComputedStyle(a).pointerEvents === 'none') return 'pointer-events:none'; return null; })());   /* ★기대 바뀜(S1 0.9.15 · DISABLED-TEXT-INPUT-TO-ARIA-01): 글·숫자 칸 흐림 = readonly + aria-disabled(native disabled 0) — 흐림 = 둘 중 하나 */
      const vis = all.find((e) => e.getClientRects().length && dimOf(e));
      if (vis) { document.querySelectorAll('[data-dk-pick]').forEach((x) => x.removeAttribute('data-dk-pick')); vis.setAttribute('data-dk-pick', ''); return { ok: true, why: dimOf(vis), tab: tabOf(vis), n: all.length }; }
      const hid = all.find((e) => dimOf(e));
      return { ok: false, tab: hid ? tabOf(hid) : null, n: all.length, dims: all.map(dimOf) };
    }, sel);
    if (hit.ok) return hit;
    if (pass === 0 && hit.tab) { const t = page.locator(`#panel-right .prop-panel-tabs [data-rp-tab="${hit.tab}"]`); if (await t.count() && !(await t.isDisabled())) { await t.click(); await raf(page); continue; } }
    expect(hit, `[전제] 흐린 칸 ${sel} 이 패널에 보임(흐림 = disabled 또는 pointer-events:none)`).toMatchObject({ ok: true });
  }
}
const snap = (page) => page.evaluate(() => {
  const c = document.getElementById('canvas'), e = document.querySelector('[data-dk-pick]');
  return {
    blocks: c.querySelectorAll('.frame-block, .grid-block, .text-block').length,
    frame: c.querySelectorAll('.frame-block').length, grid: c.querySelectorAll('.grid-block').length, text: c.querySelectorAll('.text-block').length,
    nodes: c.querySelectorAll('*').length,
    field: e ? { value: e.value, disabled: e.disabled, ariaDis: e.getAttribute('aria-disabled') } : null,   /* ★기대 바뀜(S1 0.9.15 · DISABLED-TEXT-INPUT-TO-ARIA-01): 글·숫자 칸 흐림 = readonly + aria-disabled(native disabled 0) — 흐림 = 둘 중 하나 */
  };
});

async function pressDim(page) {
  await page.locator('[data-dk-pick]').scrollIntoViewIfNeeded();
  const p = await page.evaluate(() => { const r = document.querySelector('[data-dk-pick]').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
  const onPanel = await page.evaluate(({ x, y }) => { const e = document.elementFromPoint(x, y); return !!e && !!e.closest('#panel-right'); }, p);
  expect(onPanel, '[전제] 누르는 점이 오른쪽 패널 위').toBe(true);
  await page.mouse.click(p.x, p.y);
  await raf(page);
}

for (const [name, scene, sel] of SCENES) {
  test(`A ${name} — 흐린 칸 누름 → F·D·T → 캔버스 무변`, async ({ page }) => {
    const errs = await base(page);
    await scene(page); await raf(page, 3);
    const d = await pickDim(page, sel);
    await pressDim(page);
    const before = await snap(page);
    const ae = await page.evaluate(() => document.activeElement?.tagName);
    for (const k of ['f', 'd', 't']) { await page.keyboard.press(k); await raf(page); }
    await page.waitForTimeout(150); await raf(page);
    const after = await snap(page);
    console.log(`DK ${name.split(' ')[0]} why=${d.why} tab=${d.tab} ae=${ae} before=${JSON.stringify(before)} after=${JSON.stringify(after)}`);
    expect(after, `★${name} — 흐린 칸(${d.why}) 누른 뒤 F·D·T: 블럭·요소·칸 값 무변 (activeElement=${ae})`).toEqual(before);
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}

/* ⓐ' 타자 무변(S1 ④ · 지디 조건 ③ⓑ): 흐린 글·숫자 칸(readonly + aria-disabled)은 «9» 를 쳐서 값이 안 바뀐다 · 블럭 수 무변
   #293 지디 ⓑ(261219 · 뜻 바뀜): 흐린 글·숫자 칸은 눌러도 초점 0 → 옛 «누르면 그 칸에 초점» 갈음 = 초점 안 감 + 맨 글자 단축키(F·D·T) 안 샘 + 값 무변 그대로 */
for (const [name, scene, sel] of SCENES.filter(([n]) => /^(LY|CH|GI|SH|SC3) /.test(n))) {
  test(`A9 ${name} — 흐린 글·숫자 칸 누름 → «9» → 값 무변`, async ({ page }) => {
    const errs = await base(page);
    await scene(page); await raf(page, 3);
    const d = await pickDim(page, sel);
    expect(d.why, `[전제] ${name} 칸 흐림 = readonly + aria-disabled(native disabled 0)`).toBe('aria-disabled+readonly');
    await pressDim(page);
    const ae = await page.evaluate(() => document.activeElement?.hasAttribute('data-dk-pick') ?? false);
    const before = await snap(page);
    await page.keyboard.type('9'); await page.keyboard.press('Backspace'); await page.keyboard.type('9'); await raf(page, 3);   // 고정 대기 0(dom-fixed-wait-census)
    const after = await snap(page);
    console.log(`DK9 ${name.split(' ')[0]} focus=${ae} before=${JSON.stringify(before)} after=${JSON.stringify(after)}`);
    expect(ae, `★${name} — 누르면 그 칸에 초점 안 감(#293 지디 ⓑ · 흐린 글·숫자 칸 초점 0)`).toBe(false);
    expect(after, `★${name} — «9» 쳐도 칸 값·블럭 수 무변`).toEqual(before);
    for (const k of ['f', 'd', 't']) { await page.keyboard.press(k); await raf(page); }
    await raf(page, 3);
    expect(await snap(page), `★${name} — 누른 뒤 F·D·T 맨 글자 단축키 안 샘(블럭·칸 값 무변 · #293)`).toEqual(before);
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}

/* ⓑ 지킴 — 살아 있는 단추 뒤 F = 프레임 하나(고침이 맨 글자 단축키를 죽이지 않음) */
const LIVE = [
  ['B1 글 블럭 Text align 단추', "window.addTextBlock('body'); const b = [...sec.querySelectorAll('.text-block')].pop(); if (!b.id) b.id = 'dkT'; window.deselectAll(); window.selectBlock(b.id); window.showTextProperties(b);", '#panel-right .prop-align-btn[data-align="center"]:not([disabled])'],
  ['B2 블럭 Design 탭 단추', "window.addShapeBlock('star'); const b = [...sec.querySelectorAll('.shape-block')].pop(); if (!b.id) b.id = 'dkSh'; window.deselectAll(); window.selectBlock(b.id); window.showShapeProperties(b);", '#panel-right .prop-panel-tabs [data-rp-tab="design"]'],
];
for (const [name, body, sel] of LIVE) {
  test(`${name} 누른 뒤 F = 프레임 하나 생김(지킴)`, async ({ page }) => {
    const errs = await base(page);
    await inSec(page, body); await raf(page, 3);
    const b = page.locator(sel).first();
    await expect(b, `[전제] 산 단추 ${sel}`).toBeVisible();
    await b.click(); await raf(page);
    const before = await snap(page);
    await page.keyboard.press('f'); await page.waitForTimeout(150); await raf(page);
    const after = await snap(page);
    console.log(`DK ${name.split(' ')[0]} before=${JSON.stringify(before)} after=${JSON.stringify(after)}`);
    expect(after.frame, `★${name} 뒤 F — 프레임 +1`).toBe(before.frame + 1);
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}

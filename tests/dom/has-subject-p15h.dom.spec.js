/* has-subject-p15h.dom.spec.js — P1.5 ⓗ «:has 비주어 자리» 다시 쓰기가 뜻을 그대로 낸다(계산값 · 옛 CSS 와 같은 값이어야 한다).
 * 까닭: `X:has(…) Y` 꼴이 하나라도 있으면 드롭의 DOM 옮김마다 그리드 호스트 서브트리 통째(인텔 S8 3274 → 다 걷으면 712).
 * 칸(옛 규칙 자리):
 *   R1 덮개(editor-blocks.css «.frame-block:not(:has(.selected)) *») — 아무것도 안 고름 = 자식 pointer-events none · 자식 고름 = auto · 풀면 none · 진입(frame-entered) = auto
 *   R2 원 자리표시(«.icb-circle:has(> .icb-children:not(:empty)) > .icb-placeholder») — 빈 그릇 = 보임 · 자식 넣음 = none
 *   R3 자유변형 글상자 고름 동안 오버레이 손잡이 숨김(«#canvas-area:has(.text-block.selected[data-tf-corners]) …») — 모서리 있음 = none · 없앰 = 아님
 *   R4 글줄 안 고른 글자 자체 outline 투명(«.row:has(.text-block.selected) > .text-block.selected») — outline-color transparent
 *   R5 연결된 스크래치 ✨ 단추 한 칸 왼쪽(«.scratch-item:has(> .spl-btns[data-state^=L]) .scratch-ai-btn») — L 상태 right ≠ U 상태 right
 *   R6 스크래치 대리 손잡이(«#canvas-scaler:has(> .scratch-item.scratch-selected…) > .scratch-resize-sel») — 하나 고름 = block · 둘 = none · 잘라내기 = none · 안 고름 = none
 * HSH_OUT 이 있으면 상태 JSON 을 적는다(옛↔새 대조용). CTL = 표식 안 다는 판(_installHasMarks 걷음) → R1·R3·R6 빨강. */
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const { bootApp, waitStableRect, waitZoomSettled } = require('./_root-harness.js');
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 0)))));
const OUT = process.env.HSH_OUT;
const rec = {};
const kshot = async (page, k, v) => { _pg = page; keep(k, v); await shot(k); return v; };
const keep = (k, v) => { rec[k] = v; if (OUT) fs.writeFileSync(OUT, JSON.stringify(rec, null, 1)); return v; };
let _pg = null; const shot = async (k) => { if (OUT && _pg) await _pg.screenshot({ path: `${OUT}-${k}.png` }); };   // 옛↔새 픽셀 대조용(HSH_OUT 있을 때만)

async function boot(page) {
  await page.setViewportSize({ width: 1600, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); window.deselectAll(); window.selectSection(c.querySelector('.section-block')); window._activeFrame = null;
  });
  return errs;
}

test('R1 덮개 — 고른 자손이 있으면 풀리고 없으면 덮는다 · 진입이면 풀림', async ({ page }) => {
  const errs = await boot(page);
  await page.evaluate(() => {
    const inner = document.querySelector('#canvas .section-inner');
    const f = document.createElement('div'); f.className = 'frame-block'; f.id = 'r1f'; f.style.cssText = 'position:relative;width:400px;min-height:160px';
    f.innerHTML = '<div class="row" id="r1row"><div class="text-block" id="r1tb" style="min-height:40px"><div class="tb-body">글자</div></div></div>';
    inner.appendChild(f); window.deselectAll();
  });
  await settle(page);
  const pe = () => page.evaluate(() => getComputedStyle(document.getElementById('r1tb')).pointerEvents);
  const a = await kshot(page, 'R1.none', await pe());
  await page.evaluate(() => document.getElementById('r1tb').classList.add('selected')); await settle(page);
  const b = await kshot(page, 'R1.childSelected', await pe());
  await page.evaluate(() => document.getElementById('r1tb').classList.remove('selected')); await settle(page);
  const c = await kshot(page, 'R1.released', await pe());
  await page.evaluate(() => document.getElementById('r1f').classList.add('frame-entered')); await settle(page);
  const d = await kshot(page, 'R1.entered', await pe());
  expect([a, b, c, d], 'R1 none → auto → none → auto').toEqual(['none', 'auto', 'none', 'auto']);
  expect(errs).toEqual([]);
});

test('R2·R4 원 자리표시 · 글줄 안 고른 글자 outline', async ({ page }) => {
  const errs = await boot(page);
  await page.evaluate(() => {
    const inner = document.querySelector('#canvas .section-inner');
    const w = document.createElement('div');
    w.innerHTML = '<div class="icon-circle-block" id="r2b"><div class="icb-circle" style="width:120px;height:120px"><span class="icb-placeholder" id="r2p"></span><div class="icb-children" id="r2k"></div></div></div>'
      + '<div class="row" id="r4row"><div class="text-block selected" id="r4tb" style="min-height:30px">글자</div></div>';
    inner.append(...w.children);
  });
  await settle(page);
  const disp = () => page.evaluate(() => getComputedStyle(document.getElementById('r2p')).display);
  const empty = await kshot(page, 'R2.empty', await disp());
  await page.evaluate(() => document.getElementById('r2k').appendChild(Object.assign(document.createElement('div'), { className: 'gap-block' }))); await settle(page);
  const full = await kshot(page, 'R2.full', await disp());
  expect(empty, 'R2 빈 그릇 = 자리표시 보임').not.toBe('none');
  expect(full, 'R2 자식 있음 = 숨김').toBe('none');
  const oc = await kshot(page, 'R4.outlineColor', await page.evaluate(() => getComputedStyle(document.getElementById('r4tb')).outlineColor));
  expect(oc, 'R4 글줄 안 고른 글자 자체 outline = 투명').toBe('rgba(0, 0, 0, 0)');
  expect(errs).toEqual([]);
});

test('R3 자유변형 모서리 있는 글상자를 고른 동안 오버레이 손잡이 숨김', async ({ page }) => {
  const errs = await boot(page);
  await page.evaluate(() => {
    const inner = document.querySelector('#canvas .section-inner');
    inner.appendChild(Object.assign(document.createElement('div'), { className: 'text-block selected', id: 'r3tb', textContent: '글' }));
    document.getElementById('ss-handles-overlay').appendChild(Object.assign(document.createElement('div'), { className: 'tfo-overlay-handle', id: 'r3h' }));
  });
  await settle(page);
  const disp = () => page.evaluate(() => getComputedStyle(document.getElementById('r3h')).display);
  const no = await kshot(page, 'R3.noCorners', await disp());
  await page.evaluate(() => document.getElementById('r3tb').setAttribute('data-tf-corners', '1')); await settle(page);
  const yes = await kshot(page, 'R3.corners', await disp());
  await page.evaluate(() => document.getElementById('r3tb').classList.remove('selected')); await settle(page);
  const unsel = await kshot(page, 'R3.cornersUnselected', await disp());
  expect(no, 'R3 모서리 없음 = 숨기지 않음').not.toBe('none');
  expect(yes, 'R3 모서리 있는 고른 글상자 = 숨김').toBe('none');
  expect(unsel, 'R3 안 고르면 = 숨기지 않음').toBe(no);
  expect(errs).toEqual([]);
});

test('R5·R6 스크래치 — ✨ 단추 자리 · 대리 손잡이 보임', async ({ page }) => {
  await page.setViewportSize({ width: 1800, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate((z) => window.applyZoom(z), 40);
  await waitZoomSettled(page, 40);
  await page.evaluate(async () => {
    const c = document.createElement('canvas'); c.width = 600; c.height = 400; c.getContext('2d').fillRect(0, 0, 600, 400);
    await window.addSection();
    await window.initScratchPad('proj_hs', window.state.currentPageId);
    await window._scratchAddAndSave(c.toDataURL('image/png'), 1000, 200, 300, undefined, 'A');
    await window._scratchAddAndSave(c.toDataURL('image/png'), 1400, 200, 300, undefined, 'B');
    document.querySelector('[data-scratch-id="A"]').scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' });
  });
  await waitStableRect(page, '[data-scratch-id="A"]');
  // R5 — 장 맨 끝 .spl-btns 의 상태 U ↔ L
  const right = (st) => page.evaluate((st) => { const it = document.querySelector('[data-scratch-id="A"]'); let g = it.querySelector(':scope > .spl-btns'); if (!g) { g = document.createElement('div'); g.className = 'spl-btns'; it.appendChild(g); } g.dataset.state = st; return getComputedStyle(it.querySelector(':scope > .scratch-ai-btn')).right; }, st);
  const rU = await kshot(page, 'R5.U', await right('U')); const rL = await kshot(page, 'R5.Le', await right('Le'));
  expect(rL, `R5 연결 = 한 칸 더 왼쪽(${rU} → ${rL})`).not.toBe(rU);
  // R6
  const disp = () => page.evaluate(() => { const h = document.querySelector('#canvas-scaler > .scratch-resize-sel'); return h ? getComputedStyle(h).display : 'absent'; });
  const cls = (id, c, on) => page.evaluate(([id, c, on]) => document.querySelector(`[data-scratch-id="${id}"]`).classList.toggle(c, on), [id, c, on]);
  const pA = await page.evaluate(() => { const r = document.querySelector('[data-scratch-id="A"]').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
  await page.mouse.click(pA.x, pA.y); await settle(page); await settle(page);
  expect(await page.evaluate(() => [...document.querySelectorAll('.scratch-item.scratch-selected')].map((e) => e.dataset.scratchId)), '[전제] A 고름').toEqual(['A']);
  const one = await kshot(page, 'R6.one', await disp());
  await cls('B', 'scratch-selected', true); await settle(page);
  const two = await kshot(page, 'R6.two', await disp());
  await cls('B', 'scratch-selected', false); await cls('A', 'scratch-slice-mode', true); await settle(page);
  const slice = await kshot(page, 'R6.slice', await disp());
  await cls('A', 'scratch-slice-mode', false); await cls('A', 'scratch-selected', false); await settle(page);
  const none = await kshot(page, 'R6.none', await disp());
  expect([one, two, slice], 'R6 하나 = block · 둘 = none · 잘라내기 = none').toEqual(['block', 'none', 'none']);
  expect(none, 'R6 안 고름 = 안 보임').not.toBe('block');
  expect(errs).toEqual([]);
});

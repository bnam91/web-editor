/* frame-grid-cell-table-width.dom.spec.js — 시트 «그리드=프레임모드» 28 GRID-FRAME-CELL-TABLE-WIDTH-STICK-01 재현(탐침)
 * 칸(358급)에 든 표를 자유 프레임 F 로 옮기면 폭이 칸 폭에 굳는가 — 새로 F 에 넣은 표 폭과 견준다.
 * 길 = 붙여넣기(복사) · 잘라 붙이기. 자 = 표 바깥 단위(row) 폭 · 인라인 style.width · dataset.tableW */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
require('./_ng-admin.js');   // 13579 ④ 새 그리드 «처음부터 만들기» = 관리자 입구(ADMIN-GATE-13579 꼴 A · (나)) → 이 spec 차림 = 관리자 켬(우리 도움 한 자리 · _root-harness 손 0)
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

async function scene(page) {
  await page.setViewportSize({ width: 1500, height: 1600 });
  const errs = await bootApp(page);
  const ids = await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); await window.addSection();
    const sec = c.querySelector('.section-block'); window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    window.addFrameGrid({ cols: 2, rows: 1 });
    const host = sec.querySelector('[data-layout="grid"]');
    window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    const bF = new Set(document.querySelectorAll('.frame-block')); window.addFrameBlock();
    const F = [...document.querySelectorAll('.frame-block')].find((x) => !bF.has(x) && !x.closest('[data-layout="grid"]'));
    window.deselectAll(); window._activeFrame = null;
    return { sec: sec.id, F: F.id, free: F.dataset.freeLayout, cells: [...host.children].filter((k) => k.dataset.gridCell === 'true').map((k) => k.id) };
  });
  await raf(page);
  return { errs, ...ids };
}
const addTableInto = (page, frameId) => page.evaluate((fid) => {
  const k = document.getElementById(fid); window.deselectAll(); k.classList.add('selected'); window._activeFrame = k; window._enteredFrame = k;   // «들어간» 프레임 = 안에 넣는다(F1 다음 형제 갈래 피함)
  const b = new Set(document.querySelectorAll('.table-block')); window.addTableBlock(); window._enteredFrame = null; return [...document.querySelectorAll('.table-block')].find((x) => !b.has(x))?.id;
}, frameId);
const meas = (page, id) => page.evaluate((id) => {
  const t = document.getElementById(id); const host = t.parentElement?.closest('.frame-block'); const unit = [...host.children].find((c) => c.contains(t));
  return { host: host.id, hostW: Math.round(host.getBoundingClientRect().width), w: Math.round(t.getBoundingClientRect().width), unitW: Math.round(unit.getBoundingClientRect().width),
    styleW: t.style.width, unitStyleW: unit.style.width, tableW: t.dataset.tableW ?? null, pos: unit.style.position };
}, id);
const pasteInto = (page, srcId, frameId, cut) => page.evaluate(async ({ srcId, frameId, cut }) => {
  window.deselectAll(); window.selectBlock?.(srcId); if (cut) window.cutSelected?.(); else window.copySelected();
  window.deselectAll(); const F = document.getElementById(frameId); F.classList.add('selected'); window._activeFrame = F; window._enteredFrame = F;
  const b = new Set(document.querySelectorAll('.table-block')); window.pasteClipboard();
  for (let i = 0; i < 40 && ![...document.querySelectorAll('.table-block')].some((x) => !b.has(x) && x.closest(`#${frameId}`)); i++) await new Promise((r) => setTimeout(r, 50));
  return [...document.querySelectorAll('.table-block')].find((x) => !b.has(x) && x.closest(`#${frameId}`))?.id || null;
}, { srcId, frameId, cut });

/* 끌기 몸짓 = frame-grid-p1 G4 와 같은 꼴(누름 → 조금 → 목표 · 두 프레임 · 한 px 더 · «.dragging» 섰나 전제) */
const frames2 = (page) => page.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));
async function dragTo(page, s, to) {   // 실앱 실측 몸짓(16 걸음 · 걸음마다 25ms · 놓기 앞 150ms)
  await page.mouse.move(s[0], s[1]); await page.mouse.down();
  for (let k = 1; k <= 16; k++) { await page.mouse.move(s[0] + (to[0] - s[0]) * k / 16, s[1] + (to[1] - s[1]) * k / 16); await page.waitForTimeout(25); }
  await page.waitForTimeout(150);
  const started = await page.evaluate(() => document.querySelector('.dragging')?.id || (window.__absDragging ? 'abs' : false));
  await page.mouse.up(); await frames2(page); await raf(page);
  return started;
}
const center = (page, id) => page.evaluate((id) => { const r = document.getElementById(id).getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, id);

test('T28a [대조] 칸 표 → 자유 프레임 F 복사 붙이기 = F 에 새로 넣은 표와 같은 폭', async ({ page }) => {
  const { errs, F, free, cells } = await scene(page);
  expect(free, '[전제] F = 자유 프레임').toBe('true');
  const ref = await addTableInto(page, F); await raf(page); const R = await meas(page, ref);
  const src = await addTableInto(page, cells[0]); await raf(page); const S = await meas(page, src);
  const pid = await pasteInto(page, src, F, false); await raf(page);
  expect(pid, '[전제] F 안에 붙었다').toBeTruthy();
  const P = await meas(page, pid);
  console.log('[T28a]', JSON.stringify({ R, S, P }));
  expect(S.w, '[전제] 칸 안 표가 F 에 넣은 표보다 좁다').toBeLessThan(R.w - 50);
  expect(P.w, `붙인 표 폭 ${P.w} = F 폭 ${P.hostW}(F 에 새로 넣은 표처럼 꽉)`).toBeGreaterThanOrEqual(P.hostW - 2);   // F 폭은 장면 뒤 배치로 몇 px 흔들린다 — 같은 순간의 F 폭과 견줌
  expect(errs).toEqual([]);
});

/* 고칠 자리 = block-drag.js 자유 프레임 드롭 row 갈래: makeAbsolute(block) 가 inner.appendChild(block) «앞»이라 offsetWidth 를 옛 칸 안에서 잰다(칸 폭이 px 로 박힘). 단일 블럭 갈래는 붙인 «뒤» 잰다. */
/* 고칠 자리 단서 = block-drag.js 자유 프레임 드롭: makeAbsolute 가 «옛 칸 안에서» 잰 폭을 style.width px 로 박는다.
 * 실앱 실측(cellsize-261125 ⓑ 끌어 빼기 → frameF · 표): 칸 358 → F 안 표 style.width «358px» (F 에 새로 넣은 표는 100%).
 * 하네스 마우스는 첫 누름이 그리드 호스트를 잡는다(탐침 .dragging = 호스트 · 실앱 배율 45 와 누름 자리 차이) → 앱의 HTML5 끌기 손을 그대로 부르는 사건(dragstart 표 → dragover/drop F 안쪽 → dragend)으로 잰다. */
test('T28b 칸 표를 끌어(HTML5 끌기 손) 자유 프레임 F 에 놓으면 = F 에 새로 넣은 표와 같은 폭(칸 폭에 굳지 않음)', async ({ page }) => {
  const { errs, F, cells } = await scene(page);
  const ref = await addTableInto(page, F); await raf(page); const R = await meas(page, ref);
  const src = await addTableInto(page, cells[0]); await raf(page); const S = await meas(page, src);
  await page.evaluate(() => { window.deselectAll(); window._activeFrame = null; window._enteredFrame = null; }); await raf(page);
  const ev = await page.evaluate(async ({ src, F, ref }) => {
    const t = document.getElementById(src); const unit = t;
    const _sp = t.parentElement, _cs = getComputedStyle(_sp); const fillProbe = { parent: _sp.id || _sp.className, pCW: _sp.clientWidth, pPad: [_cs.paddingLeft, _cs.paddingRight], tOW: t.offsetWidth, tStyleW: t.style.width, tDisplay: getComputedStyle(t).display, tMargin: [getComputedStyle(t).marginLeft, getComputedStyle(t).marginRight] };   // 칸 안 표 = 표 블럭 자체가 끌기 단위(앞 meas: unit = 표)
    const dt = new DataTransfer();
    const fire = (el, type, x, y) => el.dispatchEvent(new DragEvent(type, { bubbles: true, cancelable: true, dataTransfer: dt, clientX: x, clientY: y }));
    const tb = t.getBoundingClientRect(); const okStart = fire(unit, 'dragstart', tb.left + 20, tb.top + 10);
    await new Promise((r) => requestAnimationFrame(() => r()));
    const f = document.getElementById(F); const inner = f.querySelector(':scope > .frame-inner, :scope > .ss-inner') || f;
    const fb = f.getBoundingClientRect(), rb = document.getElementById(ref).getBoundingClientRect(); const x = fb.left + fb.width / 2, y = (Math.max(rb.bottom, fb.top) + fb.bottom) / 2;
    const tgt = document.elementFromPoint(x, y) || inner;
    fire(tgt, 'dragenter', x, y); fire(tgt, 'dragover', x, y); await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    fire(tgt, 'drop', x, y); fire(unit, 'dragend', x, y);
    return { fillProbe, okStart, tgt: tgt.id || tgt.className?.toString().slice(0, 40), tgtFrame: tgt.closest('.frame-block')?.id };
  }, { src, F, ref });
  await raf(page);
  const D = await meas(page, src);
  console.log('[T28b]', JSON.stringify({ ev, R, S, D }));
  expect(ev.tgtFrame, '[전제] 놓은 자리 = F').toBe(F);
  expect(D.host, '[전제] 끌어 놓은 표가 F 안').toBe(F);
  expect(D.w, `끌어 놓은 표 폭 ${D.w} = F 폭 ${D.hostW}(칸 폭 ${S.w} 아님 · F 에 새로 넣은 표 ${R.w})`).toBeGreaterThanOrEqual(D.hostW - 2);
  expect(errs).toEqual([]);
});

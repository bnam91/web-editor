/* free-frame-insert-fixed-width.dom.spec.js — 자유 프레임(레이아웃 없는 프레임)에 «새로» 넣은 블럭의 저장 폭 = 고정 px(지디 261125 GO)
 * 기준 FigCraft crates/layout/src/lib.rs:186-192 — 흐름 부모가 없으면(absolute · 레이아웃 없음) Fill → Fixed.
 * 끌어 넣기·붙여넣기는 이미 F 폭 px(28 c0eb062f6) · 새로 넣기만 100% 가 남았다(T28a/T28b 의 R: 표 style.width 100%).
 * 길: 툴바 함수(add*) — 정본 명부 전종(frame-drop-keeps-block-365 와 같은 명부·입구 찾기). ＋메뉴·라이브러리·MCP 는 뒤 칸(같은 문을 지나는지 따로 잰다).
 * 자 = F 직속 단위(블럭 또는 그 래퍼)의 인라인 width 가 % 가 아니다 · 화면 폭이 F 안. ⛔옛 문서: 다시 열기에서 100% 를 px 로 바꾸지 않는다(R0). */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

const rosterOf = (page) => page.evaluate(() => { const adds = Object.keys(window).filter((k) => /^add.*Block$/.test(k)); const flat = (s) => s.replace(/-/g, '').toLowerCase(); return window.SECTION_BLOCK_TYPE_SEL.split(', ').map((s) => s.slice(1)).map((cls) => ({ cls, entry: adds.find((a) => a.toLowerCase() === 'add' + flat(cls).replace(/block$/, '') + 'block') || (cls === 'icon-block' ? 'addIconifyBlock' : null) })); });

async function freshF(page) {
  return page.evaluate(async () => {
    document.querySelector('.smp-close')?.click();
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); await window.addSection();
    const sec = c.querySelector('.section-block'); window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    const b = new Set(document.querySelectorAll('.frame-block')); window.addFrameBlock(); const F = [...document.querySelectorAll('.frame-block')].find((x) => !b.has(x));
    window.updateFrameBlock(F.id, { width: 700, height: 500 });
    window.deselectAll(); return { sec: sec.id, F: F.id, free: F.dataset.freeLayout };
  });
}
const insertInto = (page, F, kind) => page.evaluate(async ({ F, kind }) => {
  const f = document.getElementById(F); window.deselectAll(); f.classList.add('selected'); window._activeFrame = f; window._enteredFrame = f;   // «들어간» 프레임 = 안에 넣는다
  const before = new Set(f.querySelectorAll('.' + kind.cls));
  try { await window[kind.entry](); } catch (e) { return { err: String(e).slice(0, 80) }; }
  window._enteredFrame = null;
  const el = [...f.querySelectorAll('.' + kind.cls)].find((x) => !before.has(x));
  if (!el) return { none: true };
  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  const unit = [...f.children].find((c) => c.contains(el));
  return { id: el.id, unitTag: unit === el ? 'self' : (unit.className || '').toString().split(' ')[0], unitW: unit.style.width, elW: el.style.width, pos: unit.style.position, shownIn: Math.round(unit.getBoundingClientRect().right) <= Math.round(f.getBoundingClientRect().right) + 1 };
}, { F, kind });

test('R1 툴바 함수(정본 명부 전종)로 자유 프레임에 새로 넣은 블럭 — 저장 폭이 % 가 아니다(고정 px)', async ({ page }) => {
  test.setTimeout(240000);
  await page.setViewportSize({ width: 1500, height: 1400 });
  const errs = await bootApp(page);
  const roster = (await rosterOf(page)).filter((r) => r.entry);
  expect(roster.length, '[전제] 명부').toBeGreaterThan(30);
  const pct = [], skipped = [], all = [];
  for (const kind of roster) {
    const s = await freshF(page); await raf(page);
    if (s.free !== 'true') { skipped.push(kind.cls + ':F not free'); continue; }
    const r = await insertInto(page, s.F, kind);
    all.push(`${kind.cls} ${JSON.stringify(r)}`);
    if (r.none || r.err) { skipped.push(`${kind.cls}:${r.err || 'none'}`); continue; }
    if (/%/.test(r.unitW) || (!r.unitW && /%/.test(r.elW))) pct.push(`${kind.cls} unit=${r.unitTag} w=${r.unitW || r.elW}`);
  }
  console.log('[R1 all]\n' + all.join('\n'));
  console.log('[R1 skipped]', JSON.stringify(skipped));
  /* 알려진 1 — 말풍선 래퍼는 자유 프레임에서 좌표 단위(absolute)로 서지 않는다(position 비어 있음 · settleRowInFreeFrame 이 래퍼를 안 받음) = 폭보다 큰 별건 · 시트 따로.
     고쳐지면 이 목록에서 빠져 빨강이 난다(조용히 넘어가지 않게 «정확히» 견줌). */
  const KNOWN = ['speech-bubble-block unit=frame-block w=100%'];
  expect(pct, '자유 프레임에 새로 넣은 블럭 중 저장 폭이 % 인 것(알려진 말풍선 외 0)').toEqual(KNOWN);
  expect(errs).toEqual([]);
});

const unitOf = (page, F, id) => page.evaluate(({ F, id }) => { const f = document.getElementById(F), el = document.getElementById(id); const u = [...f.children].find((c) => c.contains(el)); return u && { w: u.style.width, pos: u.style.position, shown: Math.round(u.getBoundingClientRect().width), fw: Math.round(f.getBoundingClientRect().width) }; }, { F, id });
const enter = (page, F) => page.evaluate((F) => { const f = document.getElementById(F); window.deselectAll(); f.classList.add('selected'); window._activeFrame = f; window._enteredFrame = f; }, F);

test('R2 MCP 꼴(add* 에 옵션 · 폭 없음) — 자유 프레임에 고정 px', async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 1400 }); const errs = await bootApp(page);
  const s = await freshF(page); await enter(page, s.F);
  const id = await page.evaluate(() => { const r = window.addTableBlock({ x: 20, y: 30 }); window._enteredFrame = null; const t = [...document.querySelectorAll('.table-block')].pop(); return t.id; });
  await raf(page); const u = await unitOf(page, s.F, id);
  console.log('[R2]', JSON.stringify(u));
  expect(u.w, 'px').toMatch(/^\d+px$/);
  expect(errs).toEqual([]);
});

test('R3 라이브러리 넣기 꼴(addAssetBlock 에 폭 준 호출 = insertImageAsAsset) — 고정 px', async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 1400 }); const errs = await bootApp(page);
  const s = await freshF(page); await enter(page, s.F);
  const id = await page.evaluate(() => { const b = new Set(document.querySelectorAll('.asset-block')); window.addAssetBlock(null, { imgSrc: 'data:image/gif;base64,R0lGODlhAQABAAAAACw=', width: 200, height: 100 }); window._enteredFrame = null; return [...document.querySelectorAll('.asset-block')].find((x) => !b.has(x)).id; });
  await raf(page); const u = await unitOf(page, s.F, id);
  console.log('[R3]', JSON.stringify(u));
  expect(u.w, 'px').toMatch(/^\d+px$/);
  expect(errs).toEqual([]);
});

test('R4 붙여넣기 — 섹션의 꽉 폭(100%) 표를 자유 프레임에 붙이면 고정 px', async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 1400 }); const errs = await bootApp(page);
  const s = await freshF(page);
  const src = await page.evaluate((sec) => { window.deselectAll(); window.selectSection(document.getElementById(sec)); window._activeFrame = null; const b = new Set(document.querySelectorAll('.table-block')); window.addTableBlock(); return [...document.querySelectorAll('.table-block')].find((x) => !b.has(x)).id; }, s.sec);
  const pid = await page.evaluate(async ({ src, F }) => { window.deselectAll(); window.selectBlock(src); window.copySelected(); window.deselectAll(); const f = document.getElementById(F); f.classList.add('selected'); window._activeFrame = f; window._enteredFrame = f;
    const b = new Set(f.querySelectorAll('.table-block')); window.pasteClipboard(); for (let i = 0; i < 40 && ![...f.querySelectorAll('.table-block')].some((x) => !b.has(x)); i++) await new Promise((r) => setTimeout(r, 50)); window._enteredFrame = null; return [...f.querySelectorAll('.table-block')].find((x) => !b.has(x))?.id; }, { src, F: s.F });
  expect(pid, '[전제] F 안에 붙음').toBeTruthy();
  await raf(page); const u = await unitOf(page, s.F, pid);
  console.log('[R4]', JSON.stringify(u));
  expect(u.w, '% 아님').not.toMatch(/%/);
  expect(errs).toEqual([]);
});

test('R0 ⛔옛 문서 — 자유 프레임 안 100% 블럭은 다시 열어도 100% 그대로(px 로 안 바꿈)', async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 1400 }); const errs = await bootApp(page);
  const s = await freshF(page); await enter(page, s.F);
  const ids = await page.evaluate(() => { const out = []; for (const fn of ['addTableBlock', 'addModalBlock', 'addQuoteBlock']) { const f = window._activeFrame; const b = new Set(f.children); window[fn](); const u = [...f.children].find((x) => !b.has(x)); u.style.width = '100%'; out.push(u.id); } window._enteredFrame = null; return out; });   // 옛 판 저장 꼴을 손으로 만든다
  await page.evaluate(() => { const d = JSON.parse(window.serializeProject()); document.getElementById('canvas').innerHTML = ''; window.applyProjectData(d); });
  await expect.poll(() => page.evaluate((ids) => ids.every((id) => !!document.getElementById(id)), ids)).toBe(true); await raf(page);   // 다시 연 블럭이 선 뒤(고정 대기 0)
  const ws = await page.evaluate((ids) => ids.map((id) => document.getElementById(id)?.style.width), ids);
  console.log('[R0]', JSON.stringify(ws));
  expect(ws, '다시 연 뒤에도 100%').toEqual(['100%', '100%', '100%']);
  expect(errs).toEqual([]);
});

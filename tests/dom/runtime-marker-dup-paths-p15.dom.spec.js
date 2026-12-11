/* runtime-marker-dup-paths-p15.dom.spec.js — P1.5 ❶ 독립 리뷰(지디 261125) 보강: 런타임 표식(지나감 gd-hov-* · frame-see-through · gd-has-sel)이
 *   «사본을 만드는 모든 문»에서 사본에 안 실린다. runtime-marker-paste-png-p15 는 단일 블럭 붙여넣기만 탔다(여러 블럭 · 프레임 고름 갈래는 되돌려도 초록).
 * 갈래: (D1 여러 블럭 = 아래 주석 · 뺌) · D2 프레임 고름 붙여넣기(_pastePickedFrames) · D3 ⌘D 자유 프레임 절대배치(duplicateSelected → absWrapper.cloneNode)
 *       D4 ⌥끌기 제자리 복제(duplicateInPlace select:'from') · D5 섹션 변형 사본(createVariation) · D6 컴포넌트 선반 저장·넣기 · D7 편집 중 복사 → 사본 contenteditable 0
 * 전제(리뷰 «원본만 봄» 구멍): 표식이 «복사·복제되는 하위 트리 안»에 산다 — 복사 갈래는 copySelected 가 읽는 outerHTML 을 잡아서, 복제 갈래는 복제 단위 서브트리에서.
 * 표식은 앱이 단다(마우스를 실제로 올림 · 고름은 앱 함수) — 손으로 안 박는다. */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
test.describe.configure({ timeout: 90000 });
const MARKS = ['gd-hov-frame', 'gd-hov-tbwrap', 'gd-hov-sec', 'gd-hov', 'frame-see-through', 'gd-has-sel'];
const FR = '.frame-block:not([data-text-frame])';
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

async function scene(page) {
  await page.setViewportSize({ width: 1500, height: 1400 });
  const errs = await bootApp(page);
  const ids = await page.evaluate(async ({ FR, MARKS }) => {
    window.__MARKS = MARKS;
    window.__marksIn = (root) => [root, ...root.querySelectorAll('[class]')].flatMap((e) => [...(e.classList || [])].filter((c) => MARKS.includes(c)));
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); await window.addSection();
    const sec = c.querySelector('.section-block');
    const addFrame = (par, w, h, l, t) => { window.deselectAll(); window.selectSection(sec); window._activeFrame = par ? document.getElementById(par) : null; const b = new Set(sec.querySelectorAll(FR)); window.addFrameBlock(); const f = [...sec.querySelectorAll(FR)].find((x) => !b.has(x)); window.updateFrameBlock(f.id, { width: w, height: h }); if (par) { f.style.left = l + 'px'; f.style.top = t + 'px'; } return f.id; };
    const P = addFrame(null, 860, 500); const A = addFrame(P, 300, 200, 20, 20);
    const addText = (frameId, content) => { window.deselectAll(); window.selectSection(sec); window._activeFrame = frameId ? document.getElementById(frameId) : null; const b = new Set(sec.querySelectorAll('.text-block')); window.addTextBlock('body', { content }); return [...sec.querySelectorAll('.text-block')].find((x) => !b.has(x)).id; };
    const T1 = addText(A, '자식 글 하나'); const T2 = addText(null, '흐름 글 둘'); const T3 = addText(null, '흐름 글 셋');
    window.deselectAll(); window._activeFrame = null; window.clearHistory?.(); document.getElementById(P).scrollIntoView({ block: 'center' });
    return { sec: sec.id, P, A, T1, T2, T3 };
  }, { FR, MARKS });
  await page.waitForFunction(() => { const t = document.getElementById('canvas-scaler')?.style.transform; const same = t === window.__zt; window.__zt = t; return same; }, null, { polling: 150 });
  await raf(page);
  return { errs, ...ids };
}
/* 마우스를 그 요소 «가운데 위»에 실제로 올린다 → _hovApply 가 지나감 표식을 단다 */
async function hoverOn(page, id, corner = false) {
  await page.evaluate((id) => document.getElementById(id).scrollIntoView({ block: 'center' }), id); await raf(page);
  const r = await page.evaluate(([id, corner]) => { const b = document.getElementById(id).getBoundingClientRect(); return corner ? { x: b.left + 5, y: b.top + 5 } : { x: b.left + b.width / 2, y: b.top + b.height / 2 }; }, [id, corner]);
  await page.mouse.move(r.x - 3, r.y - 3); await page.mouse.move(r.x, r.y, { steps: 3 }); await raf(page); await raf(page);
}
/* copySelected 가 읽는 outerHTML 을 잡아 «복사되는 하위 트리 안» 표식을 센다 */
const copyCaptured = (page) => page.evaluate(() => {
  const d = Object.getOwnPropertyDescriptor(Element.prototype, 'outerHTML'); const got = [];
  Object.defineProperty(Element.prototype, 'outerHTML', { configurable: true, get() { const h = d.get.call(this); got.push(h); return h; }, set: d.set });
  try { window.copySelected(); } finally { Object.defineProperty(Element.prototype, 'outerHTML', d); }
  const names = got.flatMap((h) => window.__MARKS.filter((c) => new RegExp(`class="[^"]*(?<![\\w-])${c}(?![\\w-])`).test(h)));
  return [...new Set(names)];
});
/* 사본 = 앞뒤로 새로 생긴 요소 */
const snapshotIds = (page) => page.evaluate(() => { window.__before = new Set(document.querySelectorAll('#canvas *')); });
/* gd-has-sel 은 «고른 것을 품은 프레임»에 앱(_hmApply)이 다는 표식 — 사본이 고름을 품으면(붙여넣기 KEEP) 그 사본 프레임에 다시 서는 게 맞다 ⇒ 품은 고름 없는데 서 있는 것만 샘 */
/* 재기 전에 마우스를 치우고 두 프레임 — 사본이 마우스 «밑»에 서면 앱이 지나감 표식을 정당하게 단다(⌘D +20 자리 실측) · 그건 _hovSwap 이 걷는다. 샌 것(복사된 표식)만 남는다(P1 «두 프레임 뒤»와 같은 자) */
const freshMarks = async (page) => { await page.mouse.move(5, 5); await raf(page); await raf(page); return freshMarks0(page); };
const freshMarks0 = (page) => page.evaluate(() => { const leakOf = (e) => [...e.classList].filter((c) => window.__MARKS.includes(c) && !(c === 'gd-has-sel' && (e.querySelector('.selected') || e.classList.contains('selected')))); const fresh = [...document.querySelectorAll('#canvas *')].filter((e) => !window.__before.has(e)); return { n: fresh.length, marks: [...new Set(fresh.flatMap(leakOf))], ce: fresh.filter((e) => e.getAttribute('contenteditable') === 'true').length, editing: fresh.filter((e) => e.classList.contains('editing')).length }; });
const waitFresh = (page) => page.waitForFunction(() => [...document.querySelectorAll('#canvas *')].some((e) => !window.__before.has(e)), null, { timeout: 3000 });

/* D1(여러 블럭 붙여넣기)은 뺐다 — 하네스에서 «샐 수 있는» 꼴을 못 세웠다(세 번 · 261125): ⑴ 흐름 글 둘 = 복사 단위에 지나감 표식이 안 듦
   ⑵ 프레임+글 = 붙여넣기가 글만 그 프레임 «안»으로 넣고 복사 html 표식은 gd-has-sel 뿐(사본이 고름을 품어 앱이 다시 다는 정당한 것)
   ⑶ 고른 뒤 귀퉁이 지나감 = 복사 html 에 지나감 표식 0. ⇒ 이 갈래는 공용 문(_bindPastedEl)을 지나는 것으로 덮고(D2·D3·D4·P1 이 그 문을 잰다) 시험 구멍으로 남긴다. */
test('D2 프레임 고름 붙여넣기(_pastePickedFrames) 사본 = 표식 0', async ({ page }) => {
  const { errs, A, T1 } = await scene(page);
  await page.evaluate(({ A }) => { window.deselectAll(); const a = document.getElementById(A); a.classList.add('selected'); window._activeFrame = a; }, { A });
  await hoverOn(page, A, true);   // 귀퉁이(D1 과 같은 까닭)
  const pre = await copyCaptured(page);
  expect(pre.length, `[전제] 복사되는 프레임 html 안에 표식 ${JSON.stringify(pre)}`).toBeGreaterThan(0);
  await snapshotIds(page); await page.evaluate(() => window.pasteClipboard()); await waitFresh(page);
  const r = await freshMarks(page);
  expect(r.n, '[전제] 사본이 섰다').toBeGreaterThan(0);
  expect(r.marks, '프레임 고름 붙여넣기 사본 = 표식 0').toEqual([]);
  expect(errs).toEqual([]);
});

test('D3 ⌘D 자유 프레임 절대배치 복제(duplicateSelected) 사본 = 표식 0', async ({ page }) => {
  const { errs, T1 } = await scene(page);
  await page.evaluate(({ T1 }) => window.selectBlock(T1), { T1 });
  /* 마우스 = 원본 왼쪽 위 귀퉁이 — ⌘D 사본(+20,+20)이 마우스 밑에 서면 앱이 사본을 «정당하게» 다시 지나감으로 잡고(_hovSwap 소유) 마우스를 치울 때 같이 걷어 샘이 가려진다(HEAD 단발 실측: 사본 루트 gd-hov-tbwrap) */
  await hoverOn(page, T1, true);
  const pre = await page.evaluate(({ T1 }) => { const u = document.getElementById(T1).closest('.frame-block[data-text-frame]'); return { unit: !!u && u.style.position === 'absolute', marks: u ? window.__marksIn(u) : [] }; }, { T1 });
  expect(pre.unit, '[전제] 복제 단위 = 자유 프레임 안 절대배치 글상자').toBe(true);
  expect(pre.marks.length, `[전제] 복제 단위 서브트리 안 표식 ${JSON.stringify(pre.marks)}`).toBeGreaterThan(0);
  await snapshotIds(page); await page.keyboard.press('Meta+d'); await waitFresh(page);   // duplicateSelected 는 window 에 안 나온다 — 키 길(하네스 · 실앱 키 금지와 무관)
  const r = await freshMarks(page);
  expect(r.n, '[전제] 사본이 섰다').toBeGreaterThan(0);
  expect(r.marks, '⌘D 절대배치 사본 = 표식 0').toEqual([]);
  expect(errs).toEqual([]);
});

test('D4 ⌥끌기 제자리 복제(duplicateInPlace select:from) 사본 = 표식 0 · 사본 안 gd-has-sel 0', async ({ page }) => {
  const { errs, A, T1 } = await scene(page);
  await page.evaluate(({ A }) => { window.deselectAll(); const a = document.getElementById(A); a.classList.add('selected'); window._activeFrame = a; }, { A });
  await page.evaluate(({ T1 }) => document.getElementById(T1).classList.add('selected'), { T1 });   // 프레임 안 자식도 고름 → 사본 안 프레임에 gd-has-sel(앱 _hmApply)
  await hoverOn(page, T1);
  const pre = await page.evaluate(({ A }) => window.__marksIn(document.getElementById(A)), { A });
  expect(pre, `[전제] 복제 단위 서브트리 안 표식(gd-has-sel 포함) ${JSON.stringify(pre)}`).toEqual(expect.arrayContaining(['gd-has-sel']));
  await snapshotIds(page); await page.evaluate(() => window.duplicateInPlace({ select: 'from' })); await waitFresh(page);
  const r = await freshMarks(page);
  expect(r.n, '[전제] 사본이 섰다').toBeGreaterThan(0);
  expect(r.marks, '⌥끌기 사본 = 표식 0').toEqual([]);
  expect(errs).toEqual([]);
});

test('D5 섹션 변형 사본(createVariation) = 표식 0', async ({ page }) => {
  const { errs, sec, A, T1 } = await scene(page);
  await page.evaluate(({ A, T1 }) => { window.deselectAll(); const a = document.getElementById(A); a.classList.add('selected'); document.getElementById(T1).classList.add('selected'); }, { A, T1 });
  await hoverOn(page, T1);
  const pre = await page.evaluate(({ sec }) => window.__marksIn(document.getElementById(sec)), { sec });
  expect(pre.length, `[전제] 섹션 서브트리 안 표식 ${JSON.stringify(pre)}`).toBeGreaterThan(0);
  await snapshotIds(page); await page.evaluate(({ sec }) => window.createVariation(document.getElementById(sec)), { sec }); await waitFresh(page);
  const r = await freshMarks(page);
  expect(r.n, '[전제] 변형 사본이 섰다').toBeGreaterThan(0);
  expect(r.marks, '변형 사본 = 표식 0').toEqual([]);
  expect(errs).toEqual([]);
});

test('D6 컴포넌트 선반 — 저장본 html 표식 0 · 옛 저장본(표식 품음) 넣기 사본 표식 0', async ({ page }) => {
  const { errs, sec, A, T1 } = await scene(page);
  await page.evaluate(({ sec, A, T1 }) => { window.deselectAll(); document.getElementById(sec).classList.add('selected'); document.getElementById(A).classList.add('selected'); document.getElementById(T1).classList.add('selected'); }, { sec, A, T1 });
  await hoverOn(page, T1);
  const r = await page.evaluate(({ sec }) => {
    const s = document.getElementById(sec); const pre = window.__marksIn(s);
    const html = s.outerHTML;   // 선반 «저장» 단추가 넘기는 것(_onSaveClick: target.outerHTML)
    window.CompShelf.saveAsComponent('rm-probe', html);
    const list = window.CompShelf.listComponents(); const saved = list[list.length - 1];
    const savedMarks = window.__MARKS.filter((c) => new RegExp(`class="[^"]*(?<![\\w-])${c}(?![\\w-])`).test(saved.html));
    const savedSel = /class="[^"]*(?<![\w-])selected(?![\w-])/.test(saved.html);
    window.__before = new Set(document.querySelectorAll('#canvas *'));
    // 옛 저장본(이 고침 전에 저장돼 표식을 품은 것)도 넣을 때 벗겨야 — 날 html 을 저장소에 바로 박아 넣는다
    const key = Object.keys(localStorage).find((k) => { try { return JSON.parse(localStorage.getItem(k)).some?.((x) => x.id === saved.id); } catch (_) { return false; } });
    const arr = JSON.parse(localStorage.getItem(key)); arr.find((x) => x.id === saved.id).html = html; localStorage.setItem(key, JSON.stringify(arr));
    window.CompShelf.insertComponent(saved.id);
    const fresh = [...document.querySelectorAll('#canvas *')].filter((e) => !window.__before.has(e));
    return { pre, savedMarks, savedSel, key: !!key, n: fresh.length, ins: [...new Set(fresh.flatMap((e) => [...e.classList].filter((c) => window.__MARKS.includes(c))))] };
  }, { sec });
  expect(r.pre.length, `[전제] 저장하는 섹션 안 표식 ${JSON.stringify(r.pre)}`).toBeGreaterThan(0);
  expect([r.savedMarks, r.savedSel], '선반 저장본 html = 표식 0 · 고름 0').toEqual([[], false]);
  expect([r.key, r.n > 0], '[전제] 옛 저장본을 박았고 넣기가 섰다').toEqual([true, true]);
  expect(r.ins, '옛 저장본 넣기 사본 = 표식 0').toEqual([]);
  expect(errs).toEqual([]);
});

test('D7 편집 중 복사 → 붙여넣기 사본 = editing 0 · contenteditable="true" 0', async ({ page }) => {
  const { errs, T2 } = await scene(page);
  await page.evaluate(({ T2 }) => window.selectBlock(T2), { T2 });
  const r0 = await page.evaluate(({ T2 }) => { const b = document.getElementById(T2).getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; }, { T2 });
  await page.mouse.dblclick(r0.x, r0.y);
  await page.waitForFunction((T2) => !!document.getElementById(T2).querySelector('[contenteditable="true"]') || document.getElementById(T2).classList.contains('editing'), T2);
  const pre = await page.evaluate(({ T2 }) => { const t = document.getElementById(T2); return { ce: t.querySelectorAll('[contenteditable="true"]').length + (t.getAttribute('contenteditable') === 'true' ? 1 : 0), editing: t.classList.contains('editing') }; }, { T2 });
  expect(pre.ce, '[전제] 원본이 편집 중(contenteditable=true)').toBeGreaterThan(0);
  await page.evaluate(() => window.copySelected());
  await page.evaluate(() => { document.activeElement?.blur?.(); window.deselectAll(); }); await raf(page);
  await snapshotIds(page); await page.evaluate(() => window.pasteClipboard()); await waitFresh(page);
  const r = await freshMarks(page);
  expect(r.n, '[전제] 사본이 섰다').toBeGreaterThan(0);
  expect([r.editing, r.ce], '사본 = editing 0 · contenteditable="true" 0(저장 쪽 벗김과 같게)').toEqual([0, 0]);
  /* 2회차 리뷰 N1 — 앱 관례는 쉬는 상태 contenteditable=«false»(지우면 더블클릭 편집 editEls 가 비고 텍스트 패널 [contenteditable] 조회가 사본에서 죽는다) */
  const tb = await page.evaluate(() => { const fresh = [...document.querySelectorAll('#canvas *')].filter((e) => !window.__before.has(e)); const t = fresh.find((e) => e.classList.contains('text-block')); return t ? { id: t.id, ce: t.querySelectorAll('[contenteditable]').length + (t.hasAttribute('contenteditable') ? 1 : 0) } : null; });
  expect(tb && tb.ce, '사본 글 블럭에 [contenteditable] 하나 이상(쉬는 상태 false)').toBeGreaterThan(0);
  await page.evaluate((id) => { window.deselectAll(); document.getElementById(id).scrollIntoView({ block: 'center' }); }, tb.id); await raf(page);
  const c = await page.evaluate((id) => { const b = document.getElementById(id).getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; }, tb.id);
  await page.mouse.click(c.x, c.y); await raf(page); await page.mouse.dblclick(c.x, c.y);
  await page.waitForFunction((id) => !!document.getElementById(id).querySelector('[contenteditable="true"]') || document.getElementById(id).getAttribute('contenteditable') === 'true', tb.id, { timeout: 3000 }).catch(() => {});
  expect(await page.evaluate((id) => !!document.getElementById(id).querySelector('[contenteditable="true"]') || document.getElementById(id).getAttribute('contenteditable') === 'true', tb.id), '붙인 사본 더블클릭 = 편집이 열린다').toBe(true);
  expect(errs).toEqual([]);
});

/* N2(2회차 리뷰) — 슬라이드 칸 복제(slide-block.js duplicateSlideCell)는 살아 있는 칸을 cloneNode 하고 .selected 만 벗겼다 */
test('D8 슬라이드 칸 복제(duplicateSlideCell) 사본 = 표식 0', async ({ page }) => {
  const { errs } = await scene(page);
  /* 칸 = makeFrameBlock(자유) + data-sld-cell · 쉬는 동안 마우스는 슬라이드 블럭에 걸려 칸엔 지나감 표식이 안 선다(전제 빨강 실측)
     ⇒ 실제로 새는 것 = gd-has-sel: 칸 안 글을 고르면 앱(_hmApply)이 칸에 gd-has-sel → 복제는 .selected 만 벗겨 «고름 안 품은 gd-has-sel» 사본 */
  const ids = await page.evaluate(() => { const sec = document.querySelector('#canvas .section-block'); window.deselectAll(); window.selectSection(sec); window._activeFrame = null; const b = new Set(sec.querySelectorAll('.slide-block')); window.addSlideBlock(); const blk = [...sec.querySelectorAll('.slide-block')].find((x) => !b.has(x)); const cell = blk.querySelector('[data-sld-cell="1"]');
    window.deselectAll(); cell.classList.add('selected'); window._activeFrame = cell; const tb0 = new Set(cell.querySelectorAll('.text-block')); window.addTextBlock('body', { content: '슬라이드 칸 글' }); const tb = [...cell.querySelectorAll('.text-block')].find((x) => !tb0.has(x));
    window.deselectAll(); tb.classList.add('selected'); return { blk: blk.id, cell: cell.id, tb: tb?.id || null }; });
  await raf(page);
  const pre = await page.evaluate(({ cell }) => window.__marksIn(document.getElementById(cell)), ids);
  expect(ids.tb, '[전제] 칸 안에 글이 섰다').toBeTruthy();
  expect(pre, `[전제] 복제할 칸에 gd-has-sel ${JSON.stringify(pre)}`).toEqual(expect.arrayContaining(['gd-has-sel']));
  await snapshotIds(page); await page.evaluate(({ blk, cell }) => window.duplicateSlideCell(document.getElementById(blk), document.getElementById(cell)), ids); await waitFresh(page);
  const r = await freshMarks(page);
  expect(r.n, '[전제] 사본 칸이 섰다').toBeGreaterThan(0);
  expect(r.marks, '슬라이드 칸 복제 사본 = 표식 0(고름 안 품은 gd-has-sel 포함)').toEqual([]);
  expect(errs).toEqual([]);
});

/* N3(2회차 리뷰) — rebirthFlowUnit(section-drag.js · 그룹 풀기·스택 변환·좌표 자식을 스택으로)이 단위를 cloneNode 로 갈아끼운다 → 지나감 손(_hovSwap)은 옛 노드를 쥐어 새 노드의 지나감 표식이 고아로 남는다.
 *   하네스에서 그 함수를 바로 부른다(스택 변환 입구는 이스터에그 문 뒤) · 마우스 = 글 귀퉁이 → 치운 뒤 두 프레임 */
test('D9 흐름 단위 다시 태어남(rebirthFlowUnit) 뒤 고아 지나감 표식 0', async ({ page }) => {
  const { errs, T1 } = await scene(page);
  await page.evaluate(({ T1 }) => window.selectBlock(T1), { T1 });
  await hoverOn(page, T1, true);
  const unit = await page.evaluate(({ T1 }) => { const u = document.getElementById(T1).closest('.frame-block[data-text-frame]'); return { id: u.id, marks: window.__marksIn(u) }; }, { T1 });
  expect(unit.marks.filter((c) => c !== 'gd-has-sel').length, `[전제] 단위에 지나감 표식 ${JSON.stringify(unit.marks)}`).toBeGreaterThan(0);
  await snapshotIds(page); await page.evaluate(({ id }) => window.rebirthFlowUnit(document.getElementById(id)), unit); await waitFresh(page);
  const r = await freshMarks(page);
  expect(r.n, '[전제] 새 단위가 섰다').toBeGreaterThan(0);
  expect(r.marks, '다시 태어난 단위 = 고아 표식 0(마우스 치운 뒤)').toEqual([]);
  expect(errs).toEqual([]);
});

/* ng-412-reopen-no-wrap-red.dom.spec.js — #412 ⌥⌘G 프레임(Free 직속 글) 저장→열기 = 1회째 글 틀 씌움(바이트 바뀜) 빨 먼저(intel-탑-b-245 · 탑-b 261220 · 지디 · 바탕 ng 929b50955 · 앱 0)
 *   잰 것(245 탐침 39fd2bdf4): 1회째 열기 = 자손 tb_,ab_ → ss_…,tb_,ab_(글 틀 깊이 0→1) · 2·3회째 = 멎음 · 보이는 자리·크기 무변 → 막음 아님 · 1회째 씌움이 빨 대상
 *   잣대 = 현재 페이지 canvas 바이트(고름 class + js/non-edit-roster.js NON_EDIT_ATTRS draggable 만 걷음) · 프레임 자손 id 차례(안 걷음)
 *   S1 ⌥⌘G 꼴: 섹션 글 Body + 에셋(차림 = 앱 함수) → 글 클릭 + 에셋 ⇧클릭(진짜) → 진짜 ⌥⌘G = Free 프레임 · 글 = 직속 text-block
 *   S2 free 칸 직속 글: 새 그리드 칸에 data-free-layout · 직속 text-block(글 틀 벗김 · absolute)
 *   R1 S1 저장→열기(serializeProject → applyProjectData) ×2 = 바이트·자손 id 차례 처음 그대로
 *   R2 S2 같은 셈
 *   R3 S1 페이지 바꿈 길(addPage → 그 장 됨 기다림 → switchPage 처음 장) = 바이트·자손 id 그대로
 *   K1 [지킴] 옛 문서 꼴(이주 save-load migrateColsFromDOM «freeLayout frame 직속 text-block» · 31b8346a9 «구버전 text-block» = 글에 절대 자리 cssText·data-width) 열기 = 지금처럼 한 번 감쌈(자리·data-width 를 글 틀로 옮김) · 두 번째 열기 = 바이트 그대로
 *     → R1~R3 와 함께 = 고침이 «⌥⌘G·free 칸 새 꼴만 건너뜀»을 가름(옛 꼴 감쌈 0 이면 K1 빨)
 *   고정 대기 0 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
require('./_ng-admin.js');
const frames2 = (page) => page.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));
const canvasBytes = (page) => page.evaluate(() => { const d = JSON.parse(window.serializeProject()), pg = d.pages.find((p) => p.id === d.currentPageId);
  return String(pg?.canvas ?? '').replace(/\s?\b(fg-cell-selected|multi-selected|selected|frame-entered)\b/g, '').replace(/\s?draggable="(?:true|false)"/g, ''); });
const ids = (page, fid) => page.evaluate((fid) => { const f = document.getElementById(fid); return f ? [...f.querySelectorAll('[id]')].map((e) => e.id) : null; }, fid);
const center = (page, id) => page.evaluate((id) => { const e = document.getElementById(id); e.scrollIntoView({ block: 'center', behavior: 'instant' }); const b = e.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; }, id);
const ownerAt = (page, p, id) => page.evaluate(({ p, id }) => { const t = document.elementFromPoint(p.x, p.y), e = document.getElementById(id); return !!t && (t === e || e.contains(t)) ? true : `${t?.id || ''}.${String(t?.className).split(' ')[0]}`; }, { p, id });   // 아니면 점 임자 이름
const reopen = async (page) => { await page.evaluate(() => { window.deselectAll(); window._activeFrame = null; window.applyProjectData(JSON.parse(window.serializeProject())); }); await frames2(page); await frames2(page); };

async function boot(page) {
  await page.setViewportSize({ width: 1440, height: 900 });
  const errs = await bootApp(page);
  const s = await page.evaluate(async () => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((x) => x.remove());
    await window.addSection(); const sec = c.querySelector('.section-block'); window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    return { sec: sec.id };
  });
  return { errs, ...s };
}
async function sceneG(page) {   // S1 ⌥⌘G
  const b = await boot(page);
  const s = await page.evaluate((sid) => { const sec = document.getElementById(sid), bt = new Set(sec.querySelectorAll('.text-block')), ba = new Set(sec.querySelectorAll('.asset-block'));
    window.addTextBlock('body', { content: '감쌀 글' }); window.addAssetBlock();
    const t = [...sec.querySelectorAll('.text-block')].find((e) => !bt.has(e)), a = [...sec.querySelectorAll('.asset-block')].find((e) => !ba.has(e));
    window.deselectAll(); window._activeFrame = null; return { t: t.id, a: a.id }; }, b.sec);
  await frames2(page); await center(page, s.t); await frames2(page); const pt = await center(page, s.t); expect(await ownerAt(page, pt, s.t), '[전제] 글 점 임자 = 글').toBe(true);
  await page.mouse.click(pt.x, pt.y); await frames2(page);
  await center(page, s.a); await frames2(page); const pa = await center(page, s.a); expect(await ownerAt(page, pa, s.a), '[전제] 에셋 점 임자 = 에셋').toBe(true);
  await page.keyboard.down('Shift'); await page.mouse.click(pa.x, pa.y); await page.keyboard.up('Shift'); await frames2(page);
  await page.keyboard.press('Meta+Alt+KeyG'); await frames2(page);
  const F = await page.evaluate(({ t, a }) => { const f = document.getElementById(t)?.parentElement?.closest('.frame-block:not([data-text-frame])');
    return f ? { id: f.id, free: f.dataset.freeLayout === 'true', kids: [...f.children].filter((k) => /-block\b/.test(k.className)).map((k) => k.id) } : null; }, s);
  expect(F && { free: F.free, kids: F.kids }, `[전제] ⌥⌘G = Free 프레임 · 글·에셋 직속 ${JSON.stringify(F)}`).toEqual({ free: true, kids: [s.t, s.a] });
  await page.evaluate(() => { window.deselectAll(); window._activeFrame = null; }); await frames2(page);
  return { ...b, fid: F.id };
}
async function sceneCell(page) {   // S2 free 칸 직속 글
  const b = await boot(page);
  const r = await page.evaluate((sid) => { const sec = document.getElementById(sid);
    const h = document.getElementById(window.addFrameGrid({ cols: 2, rows: 1, colGap: 16, rowGap: 16, cellPad: 8 })); h.dataset.gridRows = JSON.stringify([{ s: '160px' }]); window.applyFrameGrid(h);
    const k = [...h.children].filter((x) => window.isFrameGridCell(x)).sort((a, b) => a.dataset.gc - b.dataset.gc)[0];
    window.deselectAll(); window.selectSection(sec); window._activeFrame = null; const bt = new Set(sec.querySelectorAll('.text-block'));
    window.addTextBlock('body', { content: '칸 직속 글' }); const t = [...sec.querySelectorAll('.text-block')].find((e) => !bt.has(e));
    const wrap = t.closest('.frame-block[data-text-frame="true"]'), row = (wrap || t).closest('.row');
    k.dataset.freeLayout = 'true'; k.style.position = 'relative'; k.appendChild(t); t.style.position = 'absolute'; t.style.left = '8px'; t.style.top = '8px'; t.dataset.offsetX = '8'; t.dataset.offsetY = '8';
    if (wrap && !wrap.querySelector('.text-block')) wrap.remove(); if (row && row.isConnected && !row.querySelector('[class*="-block"]')) row.remove();
    const d0 = t.parentElement === k; window.bindBlock?.(t);   /* rebindAll 은 안 부름 — 그 자체가 칸 직속 글에 글 틀을 씌움(실측 · 열기 길과 같은 뿌리 = 이 빨의 대상) */ window.deselectAll(); window._activeFrame = null;
    return { fid: k.id, t: t.id, d0, direct: t.parentElement === k, par: t.parentElement?.id + '.' + t.parentElement?.dataset.textFrame, free: k.dataset.freeLayout === 'true' }; }, b.sec);
  await frames2(page);
  expect({ direct: r.direct, free: r.free }, `[전제] 칸 = free · 글 = 칸 직속 text-block ${JSON.stringify(r)}`).toEqual({ direct: true, free: true });
  return { ...b, fid: r.fid };
}

for (const [tag, mk, what] of [['R1', sceneG, '⌥⌘G Free 프레임'], ['R2', sceneCell, 'free 칸 직속 글']]) {
  test(`${tag} ★${what} 저장→열기 ×2 = 바이트·자손 id 차례 처음 그대로(글 틀 안 씌움)`, async ({ page }) => {
    const s = await mk(page);
    const b0 = await canvasBytes(page), i0 = await ids(page, s.fid);
    const got = [];
    for (let n = 1; n <= 2; n++) { await reopen(page); got.push({ n, same: (await canvasBytes(page)) === b0, ids: await ids(page, s.fid) }); }
    expect(got, `${tag} (처음 id ${i0.join(',')})`).toEqual([{ n: 1, same: true, ids: i0 }, { n: 2, same: true, ids: i0 }]);
    expect(s.errs).toEqual([]);
  });
}
test('R3 ★⌥⌘G Free 프레임 페이지 바꿈(다른 장 → 처음 장) = 바이트·자손 id 그대로', async ({ page }) => {
  const s = await sceneG(page);
  const b0 = await canvasBytes(page), i0 = await ids(page, s.fid);
  const p0 = await page.evaluate(() => window.state.currentPageId);
  const nw = await page.evaluate(() => { const before = window.state.pages.map((p) => p.id); window.addPage(); return window.state.pages.map((p) => p.id).find((x) => !before.includes(x)); });
  await expect.poll(() => page.evaluate((nw) => window.state.currentPageId === nw && !window.state._switching, nw), { message: '[전제] 새 장으로 옮김', timeout: 5000 }).toBe(true);
  await frames2(page);
  await page.evaluate((p0) => window.switchPage(p0), p0);
  await expect.poll(() => page.evaluate(({ p0, fid }) => window.state.currentPageId === p0 && !!document.getElementById(fid), { p0, fid: s.fid }), { message: '[전제] 처음 장으로 돌아옴 · 프레임 있음', timeout: 5000 }).toBe(true);
  await frames2(page);
  const b3 = await canvasBytes(page);
  expect({ same: b3 === b0, ids: await ids(page, s.fid) }, `R3 (처음 id ${i0.join(',')})`).toEqual({ same: true, ids: i0 });
  expect(s.errs).toEqual([]);
});
test('K1 [지킴] 옛 문서 꼴(free 프레임 직속 글 · 글에 절대 자리·data-width) 열기 = 한 번 감쌈 · 두 번째 열기 무변', async ({ page }) => {
  const b = await boot(page);
  const OLD = '<div class="frame-block" id="ss_k412old" data-free-layout="true" style="position:relative;width:100%;height:300px;"><div class="text-block" data-type="body" id="tb_k412old" data-width="300" style="position: absolute; left: 40px; top: 20px; width: 300px;">옛 글</div></div>';
  await page.evaluate(({ sid, OLD }) => { const d = JSON.parse(window.serializeProject()), pg = d.pages.find((p) => p.id === d.currentPageId);
    const box = document.createElement('div'); box.innerHTML = pg.canvas; const inner = box.querySelector(`#${sid} .section-inner`) || box.querySelector(`#${sid}`); inner.insertAdjacentHTML('beforeend', OLD); pg.canvas = box.innerHTML;
    window.deselectAll(); window._activeFrame = null; window.applyProjectData(d); }, { sid: b.sec, OLD });
  await frames2(page); await frames2(page);
  const got = await page.evaluate(() => { const tb = document.getElementById('tb_k412old'), tf = tb?.parentElement;
    return { wrapped: tf?.dataset.textFrame === 'true', underOld: tf?.parentElement?.id === 'ss_k412old', tfLeft: tf?.style.left, tfW: tf?.dataset.width ?? null, tbPos: tb?.style.position || '', tbW: tb?.dataset.width ?? null,
      depth: (() => { let n = 0; for (let p = tb?.parentElement; p && p.id !== 'ss_k412old'; p = p.parentElement) if (p.dataset?.textFrame === 'true') n++; return n; })() }; });
  expect(got, 'K1 옛 꼴 = 한 번 감쌈 · 자리·data-width 글 틀로').toEqual({ wrapped: true, underOld: true, tfLeft: '40px', tfW: '300', tbPos: '', tbW: null, depth: 1 });
  const b1 = await canvasBytes(page); await reopen(page);
  expect((await canvasBytes(page)) === b1, 'K1 두 번째 열기 = 바이트 그대로(겹겹이 0)').toBe(true);
  expect(b.errs).toEqual([]);
});

/* undo-after-deselect.dom.spec.js — 지디 문 ①(C8b 합본 8) · 뿌리 = f3: 바꾼 뒤 빈 캔버스 눌러 고름 풀면 블럭에 빈 class="" 가 남아 직렬화 ≠ 이력 꼭대기
 *   → ⌘Z 첫 누름이 «현재 상태»를 새로 쌓음(n/m → n/m+1 · 한 칸 안 내려감) · 고침 = editor.js 빈 class 걷음 · ⛔앱 손 0 · 진짜 누름만
 *   U1 글 body(Typography 정렬 right) · 심플 카드(margin 길 · 패널 폭 칸 Enter) × A(풀자마자 ⌘Z) · B(다시 고른 뒤 ⌘Z) = 값 되돌림 + 이력 자리 한 칸 내려감 · 길이 그대로
 *   U2 고름 → 빈 캔버스 누름 → 직렬화 = 그 블럭 outerHTML 에 class="" 0(라이브도)
 *   바탕 cbef9eb92 = 적어도 한 갈래 빨강 기대 · 기다림 = 값 조건 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');

async function boot(page, make, cls) {
  await page.setViewportSize({ width: 1700, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async ({ make, cls }) => {
    window.confirm = () => true;
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); sec.id = 'udS'; window.deselectAll(); window.selectSection(sec);
    await (0, eval)('window.' + make); const b = [...sec.querySelectorAll('.' + cls)].pop(); window.__udId = b.id; window.deselectAll(); b.scrollIntoView({ block: 'center' });
  }, { make, cls });
  return errs;
}
/* ★고름 자 고침(수지 ×20 · 7/120 = pick() 뒤 패널 칸 안 섬 30s · 단언 빨강 0): 진짜 누름이 블럭을 못 고른 판
 *   → ① 화면 안으로 + waitStableRect(공용 자 · 두 번 연속 같은 자리) ② 누를 점 = 그 블럭 «제 몸»(글 = 글 프레임까지) 안이고 손잡이 덮개(#ss-handles-overlay)·다른 블럭이 아닌 점을 elementFromPoint 로 고름
 *   ③ 누른 뒤 .selected + 패널 칸 을 값 조건으로 기다림 — 안 서면 한 번 더 누름(expect.toPass · 고정 sleep 0) */
const target = (page) => page.evaluate(() => { const b = document.getElementById(window.__udId); return b.closest('.frame-block[data-text-frame="true"]')?.id ? `#${b.closest('.frame-block[data-text-frame="true"]').id}` : `#${b.id}`; });
const pickPoint = (page) => page.evaluate(() => { const b = document.getElementById(window.__udId), own = b.closest('.frame-block[data-text-frame="true"]') || b; own.scrollIntoView({ block: 'center' });
  const r = own.getBoundingClientRect(), xs = [0.5, 0.25, 0.75, 0.1, 0.9], ys = [0.5, 0.3, 0.7];
  for (const fy of ys) for (const fx of xs) { const x = r.left + r.width * fx, y = r.top + r.height * fy, h = document.elementFromPoint(x, y);
    if (h && own.contains(h) && !h.closest('#ss-handles-overlay, #grd-plus-layer')) return { x, y }; }
  return null; });
const selected = (page) => page.evaluate(() => { const b = document.getElementById(window.__udId); return b.classList.contains('selected') || !!b.closest('.selected'); });
const pick = async (page, ready) => {
  const t = await target(page);
  await waitStableRect(page, t);
  await expect(async () => {
    const p = await pickPoint(page);
    expect(p, '[전제] 그 블럭 제 몸 위 누를 점').not.toBe(null);
    await page.mouse.click(p.x, p.y);
    await expect.poll(() => selected(page), { message: '[전제] 진짜 누름 = 고름', timeout: 4000 }).toBe(true);
    await page.locator(ready).first().waitFor({ state: 'attached', timeout: 4000 });
  }).toPass({ timeout: 20000 });
};
/* 빈 캔버스 점 — 섹션 오른쪽 바깥 · 그 점 임자가 섹션·패널이 아님 */
const emptyPoint = (page) => page.evaluate(() => { const s = document.getElementById('udS').getBoundingClientRect(), W = document.getElementById('canvas-wrap')?.getBoundingClientRect() || { right: innerWidth };
  const x = Math.min(s.right + 40, W.right - 10), y = s.top + 20, h = document.elementFromPoint(x, y);
  return { x, y, ok: !!h && !h.closest('.section-block, #panel-right, #panel-left') && !!h.closest('#canvas-wrap, #canvas') }; });
const deselect = async (page) => { const p = await emptyPoint(page); expect(p.ok, '[전제] 빈 캔버스 점').toBe(true); await page.mouse.click(p.x, p.y);
  await expect.poll(() => page.evaluate(() => !document.querySelector('#canvas .selected')), { message: '[전제] 빈 캔버스 누름 = 고름 풀림' }).toBe(true); };
const tip = (page) => page.evaluate(() => window.getHistoryTip());
const cmdZ = async (page) => { await page.evaluate(() => document.activeElement?.blur?.()); await page.keyboard.press('Meta+z'); };

const CASES = [
  { name: '글 body', make: "addTextBlock('body')", cls: 'text-block', ready: '#txt-align-group',
    val: (page) => page.evaluate(() => getComputedStyle(document.getElementById(window.__udId).querySelector('[contenteditable], .tb-body')).textAlign),
    change: async (page) => { await page.locator('#txt-align-group [data-align="right"]').first().click(); } },
  { name: '심플 카드', make: 'addCanvasBlock()', cls: 'canvas-block', ready: '#cvb-w',
    val: (page) => page.evaluate(() => { const b = document.getElementById(window.__udId), sec = b.closest('.section-block'); return Math.round(b.getBoundingClientRect().width / (sec.getBoundingClientRect().width / sec.offsetWidth)); }),
    change: async (page) => { const w = page.locator('#cvb-w').first(); await w.fill('300'); await w.press('Enter'); } },
];
for (const C of CASES) for (const variant of ['A', 'B']) {
  test(`U1 ${C.name} — 바꿈 → 빈 캔버스 누름 → ${variant === 'A' ? '바로' : '다시 고른 뒤'} ⌘Z = 값 되돌림 · 이력 한 칸 내려감(길이 그대로)`, async ({ page }) => {
    const errs = await boot(page, C.make, C.cls);
    await pick(page, C.ready);
    await page.evaluate(() => window.clearHistory?.());
    const v0 = await C.val(page);
    await C.change(page);
    await expect.poll(() => C.val(page), { message: '[전제] 값 바뀜' }).not.toBe(v0);
    const t1 = await tip(page);
    await deselect(page);
    if (variant === 'B') await pick(page, C.ready);
    await cmdZ(page);
    await expect.poll(() => C.val(page), { message: `★⌘Z 한 번 = 값 되돌림(${v0})` }).toBe(v0);
    const t2 = await tip(page);
    expect({ dPos: t2.pos - t1.pos, dLen: t2.len - t1.len }, `★이력 = 한 칸 내려감 · «현재 상태» 새 칸 0(옛 결함 = len +1 · pos 그대로) · top=${t2.action}`).toEqual({ dPos: -1, dLen: 0 });
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}

for (const C of CASES) {
  test(`U2 ${C.name} — 고름 → 빈 캔버스 누름 → 저장 바이트에 class="" 0`, async ({ page }) => {
    const errs = await boot(page, C.make, C.cls);
    await pick(page, C.ready);
    await deselect(page);
    const r = await page.evaluate(() => {
      const live = document.getElementById(window.__udId);
      window.flushCurrentPage?.();
      const html = JSON.parse(window.serializeProject()).pages.map((p) => p.canvas || '').join('\n');
      const doc = new DOMParser().parseFromString(`<div>${html}</div>`, 'text/html'), b = doc.getElementById(window.__udId);
      return { found: !!b, saved: b ? b.getAttribute('class') : null, savedEmpty: !!b && b.hasAttribute('class') && b.getAttribute('class').trim() === '',
        anyEmpty: (() => { if (!b) return []; const anc = []; for (let e = b.parentElement; e && !e.classList?.contains('section-block'); e = e.parentElement) anc.push(e);   // 블럭 · 그 안 · 섹션까지 감싸는 요소(행·글 프레임)
          return [b, ...b.querySelectorAll('*'), ...anc].filter((e) => e.hasAttribute('class') && e.getAttribute('class').trim() === '').map((e) => e.tagName + (e.id ? '#' + e.id : '')).slice(0, 5); })(),
        liveEmpty: live.hasAttribute('class') && live.getAttribute('class').trim() === '' };
    });
    expect(r.found, '[전제] 저장본에 그 블럭').toBe(true);
    expect({ savedEmpty: r.savedEmpty, liveEmpty: r.liveEmpty }, `★빈 class="" 0(저장 ${JSON.stringify(r.saved)})`).toEqual({ savedEmpty: false, liveEmpty: false });
    expect(r.anyEmpty, '★그 블럭·안·감싸는 요소(섹션까지)에도 빈 class="" 0').toEqual([]);
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}

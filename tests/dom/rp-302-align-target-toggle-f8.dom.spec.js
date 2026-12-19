/* rp-302-align-target-toggle-f8 — #302 POLISH-ALIGN-TARGET-TOGGLE-01(잠정 0.9.16 · 갈래 A · 탑 261219 · 빨 손 f8 · 고칠 손 탑 배치 · 앱 0 · 바탕 train 96c5079d1)
 *   원문(시트 줄): 정렬 대상 나/자식 2단추 → 1단추 on/off 토글
 *   지금: Position 정렬 줄 끝 [data-align-target] 묶음 = 단추 둘(self «Align this block within the section» · child «Align child blocks inside») · _helpers.js _alignTargetEndHTML
 *   짐작(애매 = 탑께 한 줄): 켬 = «안의 블럭 정렬»(child) · 끔 = 나(self) · 기본 끔 — 단추 이름·아이콘은 고칠 손 몫(시험은 영어·한글 0 만)
 *   T1 ★ 보이는 정렬 줄의 «대상» 단추 = 하나(aria-pressed 든 단추 중 사슬 [data-align-text-chain]·정렬 칸 [data-float-align] 뺀 것) — 지금 둘 = 빨
 *   T2 ★ 그 하나 = 켬/끔: 처음 aria-pressed false + 나 줄 · 누름 → true + 자식 줄([data-float-align-row="child"]) · 다시 누름 → false + 나 줄 · 이름 영어(한글 0)
 *   C1 [지킴] 사슬 «Also align text» 그대로 있음 · 자식 줄에서 켬 가능(aria-disabled 아님)
 *   차림 = 섹션 안 Stack 프레임(글 둘) 고름 → Position 열기 · 누름 = 진짜 마우스 · 고정 대기 0 */
const { test, expect } = require('@playwright/test');
const { bootApp, openPos } = require('./_root-harness.js');
const f2 = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
const BOX = '#panel-right [data-align-target-box]';
async function scene(page) {
  await page.setViewportSize({ width: 1600, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(() => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    c.insertAdjacentHTML('beforeend', '<div class="section-block" id="s302" data-section="1"><div class="section-hitzone"></div><div class="section-inner" id="s302i"></div></div>');
    window.rebindAll?.(); window.deselectAll?.(); window.selectSection?.(document.getElementById('s302'));
    window.addFrameBlock?.();
    const f = [...document.querySelectorAll('#s302 .frame-block')].pop(); f.id = 'f302';
    /* 뜻 바뀜 까닭(261219 · 탑 · 9262fa57e·d1b34a78f 탐침): addTextBlock(_activeFrame=f) 은 글을 f 밖 제 글 래퍼에 넣음(두 커밋 다 f 안 0) → 새 글 래퍼를 f 안으로 옮겨 «글 둘 든 프레임»을 실제로 만든다 */
    for (const t of ['하나', '둘']) { window.deselectAll(); f.classList.add('selected'); window._activeFrame = f;
      const b0 = new Set(document.querySelectorAll('#s302 .text-block')); window.addTextBlock?.('body', { content: t });
      const nt = [...document.querySelectorAll('#s302 .text-block')].find((e) => !b0.has(e)); if (nt && !f.contains(nt)) f.appendChild(nt.closest('[data-text-frame]') || nt); }
    window.rebindAll?.({ preserveHistory: true });
    window._activeFrame = null; window.deselectAll(); f.classList.add('selected'); window._activeFrame = f; window.showFrameProperties(f);
  });
  await f2(page);
  expect(await page.evaluate(() => document.querySelectorAll('#f302 .text-block').length), '[전제] 프레임 안 .text-block 2').toBe(2);
  await openPos(page);
  await f2(page);
  return errs;
}
/* 보이는 줄(template 밖)의 «대상» 단추들 */
const targets = (page) => page.evaluate((BOX) => { const box = document.querySelector(BOX); if (!box) return null;
  return [...box.querySelectorAll(':scope > :not(template) [aria-pressed]')].filter((b) => !b.matches('[data-align-text-chain], [data-float-align]'))
    .map((b) => ({ pressed: b.getAttribute('aria-pressed'), name: b.getAttribute('aria-label') || b.title || '', v: b.dataset.alignTargetV || null })); }, BOX);
const childRow = (page) => page.evaluate((BOX) => !!document.querySelector(`${BOX} > [data-float-align-row="child"]`), BOX);
async function press(page) {
  const p = await page.evaluate((BOX) => { const b = [...document.querySelector(BOX).querySelectorAll(':scope > :not(template) [aria-pressed]')].find((x) => !x.matches('[data-align-text-chain], [data-float-align]'));
    b.scrollIntoView({ block: 'center' }); b.setAttribute('data-t302', '1'); const r = b.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, BOX);
  expect(await page.evaluate(({ x, y }) => !!document.elementFromPoint(x, y)?.closest('[data-t302]'), p), '[전제] 누를 점 임자 = 대상 단추').toBe(true);
  await page.evaluate(() => document.querySelectorAll('[data-t302]').forEach((e) => e.removeAttribute('data-t302')));
  await page.mouse.click(p.x, p.y); await f2(page);
}

test('T1 ★#302 정렬 대상 = 단추 하나(켬/끔 토글 · 지금 나/자식 둘)', async ({ page }) => {
  const errs = await scene(page);
  const t = await targets(page);
  expect(t, `[전제] 정렬 대상 묶음 있음(${BOX})`).not.toBeNull();
  expect(t.length, `★#302 대상 단추 수 = 1 · 지금 ${JSON.stringify(t)}`).toBe(1);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('T2 ★#302 그 하나 = 켬 → 자식 줄 · 다시 → 나 줄 · aria-pressed 따라감 · 이름 영어', async ({ page }) => {
  const errs = await scene(page);
  const a = await targets(page);
  expect(a?.length, `[전제] 대상 단추 하나 ${JSON.stringify(a)}`).toBe(1);
  expect({ pressed: a[0].pressed, child: await childRow(page) }, '처음 = 끔 · 나 줄').toEqual({ pressed: 'false', child: false });
  expect(a[0].name.length > 0 && !/[ㄱ-힝]/.test(a[0].name), `이름 영어(한글 0) «${a[0].name}»`).toBe(true);
  await press(page);
  const b = await targets(page);
  expect({ n: b.length, pressed: b[0]?.pressed, child: await childRow(page) }, '누름 = 켬 · 자식 줄 · 단추 여전히 하나').toEqual({ n: 1, pressed: 'true', child: true });
  await press(page);
  const c = await targets(page);
  expect({ n: c.length, pressed: c[0]?.pressed, child: await childRow(page) }, '다시 누름 = 끔 · 나 줄').toEqual({ n: 1, pressed: 'false', child: false });
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('C1 [지킴] 사슬 «Also align text» 그대로 · 자식 줄에서 켤 수 있음', async ({ page }) => {
  const errs = await scene(page);
  await page.evaluate((BOX) => { const box = document.querySelector(BOX); const b = box.querySelector(':scope > :not(template) [data-align-target-v="child"]') || [...box.querySelectorAll(':scope > :not(template) [aria-pressed]')].find((x) => !x.matches('[data-align-text-chain], [data-float-align]')); b?.click(); }, BOX);
  await f2(page);
  expect(await childRow(page), '[전제] 자식 줄').toBe(true);
  const ch = await page.evaluate((BOX) => { const c = document.querySelector(`${BOX} > [data-float-align-row="child"] [data-align-text-chain]`); return c ? { off: c.getAttribute('aria-disabled') === 'true', name: c.getAttribute('aria-label') } : null; }, BOX);
  expect(ch, '사슬 단추 있음 · 켤 수 있음').toEqual({ off: false, name: 'Also align text' });
  expect(errs, errs.join(' | ')).toEqual([]);
});

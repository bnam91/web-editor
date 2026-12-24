/* tag-pad-12768.dom.spec.js — 현빈 12768 Q4 (나) · 지디 · 탑: 태그(06) 패딩 두 칸 가름
 *   ① Design 표준 Padding 가로 칸(txt-ph · 블럭 바깥 패딩 · tb.style.padding) = 태그일 때도 보임(옛 A8 숨김 걷음)
 *   ② 태그 좌우(txt-label-padx · 알약 안쪽 · contentEl padding) = Component 탭 태그 전용 칸(kind 절 · 12601 길 · f96e6b4d2 꼴)
 *   키·id·배선(prop-text-wireup-label · wireup-padding)·저장값 손 0
 *   G1 태그 고름 = txt-ph 보임(Padding 절) · txt-label-padx = kind 절(Padding 절 밖)
 *   G2 값 = 그려진 값 — txt-ph = 블럭 바깥 padding-left · txt-label-padx = 알약 안쪽 padding-left
 *   G3 옛 저장본(바깥 12 · 알약 6px 22px) 열기 → 두 칸 = 12 · 22 · 저장 바이트 그대로(열기만)
 *   G4 타입 바꿈 Body → Label(다시 안 그리는 길 · prop-text-wireup-type) = txt-ph 보임 그대로
 * 실행: npx playwright test --config=tests/dom/playwright.dom.config.js --retries=0 tests/dom/tag-pad-12768.dom.spec.js
 */
const { test, expect } = require('@playwright/test');
const { pickTextKind } = require('./_text-kind.js');   // #364 ⓑ — 글 꼴 바꾸기 손(칩 누름 | select 고름 · f7 머지 뒤 칩 갈래 지움)
const { bootApp } = require('./_root-harness.js');
const { rpTab, showComp } = require('./_comp-tab.js');   // 차례 5 Component 틀 공용 도우미(Design 숨음 + Component 보이고 눌림 · 지디 C7 조건)
/* ★기대 바뀜(차례 5 · pos ad894f04b — Type 띠(kind) = Design 숨김 · Component 에서만): 타입 단추 = «Design 숨음 + Component 보이고 눌림» 단언 뒤 누름 → Design 으로 돌아옴(뒤 칸은 옛 길 그대로) */
const typeClick = async (page, sel) => { await (await showComp(page, sel, { what: `타입 단추 ${sel}` })).click(); await rpTab(page, 'design'); };

const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
async function scene(page, html) {
  await page.setViewportSize({ width: 1700, height: 1100 });
  const errs = await bootApp(page);
  const id = await page.evaluate((html) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    c.insertAdjacentHTML('beforeend', '<div class="section-block" data-section="1" id="sG"><div class="section-hitzone"></div><div class="section-inner" id="sGi"></div></div>');
    window.rebindAll?.(); const s = document.getElementById('sG'); window.selectSection(s);
    if (html) { document.getElementById('sGi').insertAdjacentHTML('beforeend', html); window.rebindAll?.(); }
    else window.addTextBlock(html === '' ? 'body' : 'label');
    const tb = [...document.querySelectorAll('#sG .text-block')].pop();
    window.deselectAll?.(); window.selectBlock?.(tb.id); window.showTextProperties(tb); return tb.id;
  }, html);
  await raf(page);
  return { errs, id };
}
const where = (page, id) => page.evaluate((id) => { const e = document.getElementById(id); if (!e) return null;
  return { sec: e.closest('.prop-section[data-sec]')?.dataset.sec ?? null, shown: !!e.getClientRects().length }; }, id);
const OLD = '<div class="text-block" id="tbOld" data-type="label" style="padding-left: 12px; padding-right: 12px;"><div class="tb-label" contenteditable="false" style="padding: 6px 22px; border-radius: 999px; background-color: rgb(17, 17, 17); color: rgb(255, 255, 255);">Old</div></div>';

test('G1 태그 고름 — Padding 가로 칸 보임 · 태그 좌우 = Component(kind) 칸', async ({ page }) => {
  const { errs } = await scene(page);
  /* 8910 live(w4-8910-verdict · section-layout@main · 블럭 06 태그 · 절 Layout · 행 rid indiv-pad) — 글 깃발 켬 판 = 보이는 머리 «Layout» + 행 rid indiv-pad · 묶음 DOM data-sec = size(layout-qt-frame-366 Q1 과 맞춤) · 끔 판 옛 {sec:'layout'} */
  const phStd = await page.evaluate(() => { const e = document.getElementById('txt-ph-number'); const row = e?.closest('.prop-std [data-rid]'); if (!row) return null; const s = e.closest('.prop-section[data-sec]');
    return { sec: s?.dataset.sec ?? null, shown: !!e.getClientRects().length, head: (s?.querySelector(':scope > .prop-sec-head .prop-sec-title-text, :scope > .prop-sec-head .prop-section-title')?.textContent || '').trim(), rid: row.dataset.rid }; });
  expect(phStd ?? await where(page, 'txt-ph-number'), '★태그인데 Design Padding 가로 칸(블럭 바깥)이 안 보인다(옛 A8 숨김)').toEqual(phStd ? { sec: 'size', shown: true, head: 'Layout', rid: 'indiv-pad' } : { sec: 'layout', shown: true });   /* ★기대 바뀜(dstd 켬 · padding 절 = Layout 한 절로 합침 · 보임 그대로 잼) */
 
  await showComp(page, '#txt-label-padx-number', { what: '태그 좌우(kind 띠 · ad894f04b)' });   // ★기대 바뀜(차례 5) — kind 칸 = Design 숨음 + Component 보이고 눌림
  expect(await where(page, 'txt-label-padx-number'), '★태그 좌우(알약 안쪽) = Component 태그 전용 칸(kind 절)이 아니다').toEqual({ sec: 'kind', shown: true });
  expect(await page.evaluate(() => document.querySelectorAll('#panel-right .prop-section[data-sec="padding"] #txt-label-padx-number').length), '★Padding 절에 태그 좌우가 남음').toBe(0);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('G2 [지킴] 값 = 그려진 값 — Padding 가로 = 블럭 바깥 · 태그 좌우 = 알약 안쪽', async ({ page }) => {
  const { errs, id } = await scene(page, OLD);
  const r = await page.evaluate((id) => { const tb = document.getElementById(id), p = tb.querySelector('.tb-label');
    return { ph: document.getElementById('txt-ph-number').value, padx: document.getElementById('txt-label-padx-number').value,
      tbL: String(parseInt(tb.style.paddingLeft) || 0), pillL: String(Math.round(parseFloat(getComputedStyle(p).paddingLeft))) }; }, id);
  expect([r.ph, r.padx], `★두 칸 값 ≠ 그려진 값 ${JSON.stringify(r)}`).toEqual([r.tbL, r.pillL]);
  expect([r.ph, r.padx], '[전제] 옛 저장본 값').toEqual(['12', '22']);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('G3 [지킴] 옛 저장본 열기 — 두 칸 값 그대로 · 저장 바이트 그대로', async ({ page }) => {
  const { errs } = await scene(page, OLD);
  const r = await page.evaluate(() => {
    const keep = (tb) => JSON.stringify({ tb: tb.getAttribute('style'), pill: tb.querySelector('.tb-label').getAttribute('style'), data: { ...tb.dataset } });   // 저장 값 = 블럭·알약 style + data-*(고름 표식·class 는 열기 때 붙는 것이라 뺌)
    const before = keep(document.getElementById('tbOld'));
    const d = JSON.parse(window.serializeProject()); document.getElementById('canvas').innerHTML = ''; window.applyProjectData(d); window.clearHistory?.();
    const tb = document.getElementById('tbOld'); window.deselectAll?.(); window.selectBlock?.(tb.id); window.showTextProperties(tb);
    return { ph: document.getElementById('txt-ph-number').value, padx: document.getElementById('txt-label-padx-number').value, same: keep(tb) === before };
  });
  expect(r, '★옛 저장본을 다시 열었는데 바깥·안쪽 값이 바뀌었거나 바이트가 달라짐').toEqual({ ph: '12', padx: '22', same: true });
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('G4 타입 바꿈 Body → Label — Padding 가로 칸 보임 그대로', async ({ page }) => {
  const { errs } = await scene(page, '');
  expect((await where(page, 'txt-ph-number')).shown, '[전제] 본문 = 보임').toBe(true);
  await pickTextKind(page, 'tb-label'); await raf(page);
  expect(await page.evaluate(() => [...document.querySelectorAll('#sG .text-block')].pop().dataset.type), '[전제] 태그로 바뀜').toBe('label');
  expect((await where(page, 'txt-ph-number')).shown, '★타입 바꿈으로 태그가 되니 Padding 가로 칸이 숨었다(옛 A8)').toBe(true);
  await showComp(page, '#txt-label-padx-number', { what: '태그 좌우(kind 띠 · ad894f04b)' });   // ★기대 바뀜(차례 5) — Component 에서 보임
  expect((await where(page, 'txt-label-padx-number')).shown, '[전제] 태그 좌우 보임').toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});

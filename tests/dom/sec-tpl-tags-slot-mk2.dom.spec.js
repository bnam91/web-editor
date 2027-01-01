/* sec-tpl-tags-slot-mk2.dom.spec.js — ③ 섹션 Templates Tags 칸(지디 ⓐ GO · 시험 손 = 미카사2 · 판 f8)
 *   흠(f8 뿌리 글): 켬 다리 frame 의 'tags-comma:0-0' 한 칸에 [#sec-tpl-tags, #sec-tpl-tag-recos] 둘 → 켬 입력 ~56px(끔 183).
 *   잣대(켬 all-on · 끔 all-off · FAMILY overlay · 앱 파일 손 0):
 *     T1 #sec-tpl-tags offsetWidth ≥ 제 .slot offsetWidth × 0.8(끔에 .slot 없으면 부모 · 어느 쪽인지 [measure])
 *     T2 추천 칩 보임 · 진짜 마우스로 누르면(elementFromPoint 맞음) 칩 글이 칸에 들어감
 *     T3(켬만 · 지디 덧) 칩 덩이가 «Suggested tags» 줄 안(절 몸 닿기 전 조상에 그 이름표) · Save(#sec-tpl-save-btn) 보다 앞(문서 차례)
 *     T3 덧(지디): 켬 패널에 «Suggested tags» 보이는 잎 글 = 한 번(f3 4b973a13e 칩 이름표 + 줄 이름표 겹침 막음)
 *   [전제] 모드 FAMILY 맞음 · #sec-tpl-tags 보임(칸 닿음) · 추천 칩 ≥ 1.
 *   고정 대기 0(패널 멈춤 poll) · 화면 px 비교 0(레이아웃 px = offsetWidth). */
const { test, expect } = require('@playwright/test');
const fs = require('fs'), path = require('path');
const { bootApp, ROOT } = require('./_root-harness.js');
const { showAny } = require('./_grid-comp.js');

const famOverlay = (on) => new Map([['/js/dstd/apply.js', fs.readFileSync(path.join(ROOT, 'js/dstd/apply.js'), 'utf8')
  .replace(/^(export const FAMILY = \{[^}]*\})/m, (m) => m.replace(/(\w+)\s*:\s*(true|false)/g, (_, k) => `${k}: ${on}`))]]);
const ph = (page, k) => page.evaluate((n) => new Promise((res) => { const go = (i) => (i ? requestAnimationFrame(() => go(i - 1)) : res(document.getElementById('panel-right').innerHTML)); go(n); }), k);
const settle = (page, what) => expect.poll(async () => { const a = await ph(page, 1); return a.length > 0 && a === await ph(page, 2); }, { timeout: 30000, message: `[전제] ${what} 패널 멈춤·안 빔` }).toBe(true);

async function scene(page, mode) {
  const on = mode === 'all-on';
  await page.setViewportSize({ width: 1700, height: 1100 });
  await bootApp(page, { overlay: famOverlay(on) });
  const fam = await page.evaluate(() => Object.values(window.dstdApply?.FAMILY || {}));
  expect(fam.length > 0 && fam.every((v) => v === on), `[전제] FAMILY 다 ${on}(${mode})`).toBe(true);
  await page.evaluate(async () => {
    document.getElementById('canvas').querySelectorAll('.section-block').forEach((s) => s.remove());
    const s = await window.addSection(); s.id = 'sT1'; window.deselectAll?.(); window.selectSection(s); window.showSectionProperties(s);
  });
  await settle(page, `${mode} 섹션 고름`);
  await page.waitForSelector('#sec-tpl-tags', { state: 'attached', timeout: 15000 });
  /* 끔 = Templates 폼 처음 접힘 → 머리 단추(#sec-tpl-toggle)를 «먼저» 보이는 탭에서 눌러 펼친 뒤 칸 찾기(sec-layout-12781 E7 · template-no-scratch-link 길)
   *   · 켬 = 늘 펼침(토글 걷음) · 결과(TGA 8a6e9f0a · 끔 «어느 탭에도 안 보인다») 본 뒤 고침 */
  /* 대성 실측: 끔만 = Design 탭 #sec-tpl-toggle · aria-expanded=false 일 때만 한 번 누름(두 번 = 도로 접힘 · 접힘 기억으로 처음부터 true 일 수 있음)
   *   → 기다림 = aria-expanded true + #sec-tpl-form.hidden false · 켬 = 토글 안 보임·폼 늘 펼침 → 누르지도 기다리지도 않음 */
  if (!on) {
    await showAny(page, '#sec-tpl-toggle');
    if ((await page.locator('#sec-tpl-toggle').getAttribute('aria-expanded')) === 'false') {
      const pt = await page.evaluate(() => { const e = document.getElementById('sec-tpl-toggle'); e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
      await page.mouse.click(pt[0], pt[1]);
    }
    await expect.poll(() => page.evaluate(() => ({ exp: document.getElementById('sec-tpl-toggle')?.getAttribute('aria-expanded'), hidden: document.getElementById('sec-tpl-form')?.hidden })),
      { timeout: 10000, message: `[전제] ${mode} Templates 폼 펼침` }).toEqual({ exp: 'true', hidden: false });
    await settle(page, `${mode} Templates 펼침`);
  }
  await showAny(page, '#sec-tpl-tags');
  expect(await page.evaluate(() => !!document.getElementById('sec-tpl-tags')?.getClientRects().length), `[전제] ${mode} #sec-tpl-tags 보임(칸 닿음)`).toBe(true);
}
/* 칩 한 개 = #sec-tpl-tag-recos button.tpl-reco-chip(대성 실측 · 이름표 .tpl-reco-label 은 안 집힘 · 결과 TGA 본 뒤 고침) */
const chips = (page) => page.evaluate(() => [...document.querySelectorAll('#sec-tpl-tag-recos button.tpl-reco-chip')].filter((e) => e.getClientRects().length)
  .map((e, i) => { e.setAttribute('data-mk2-chip', String(i)); return e.dataset.tag || e.textContent.trim(); }));

for (const mode of ['all-on', 'all-off']) {
  test(`T1 ${mode} — #sec-tpl-tags 폭 ≥ 제 .slot × 0.8`, async ({ page }) => {
    await scene(page, mode);
    const w = await page.evaluate(() => { const t = document.getElementById('sec-tpl-tags'); const s = t.closest('.slot'); const box = s || t.parentElement;
      return { box: s ? 'slot' : 'parent', tags: t.offsetWidth, boxW: box.offsetWidth, ok: t.offsetWidth >= box.offsetWidth * 0.8 }; });
    console.log(`[measure] T1 ${mode} ${JSON.stringify(w)}`);
    if (mode === 'all-on') expect(w.box, '[전제] 켬 = 표준 줄 .slot 안').toBe('slot');
    expect(w.ok, `★${mode} #sec-tpl-tags ${w.tags} ≥ ${w.box} ${w.boxW} × 0.8`).toBe(true);
  });
  test(`T2 ${mode} — 추천 칩 보임 · 누르면 칸에 들어감`, async ({ page }) => {
    await scene(page, mode);
    const cs = await chips(page);
    console.log(`[measure] T2 ${mode} chips ${JSON.stringify(cs)}`);
    expect(cs.length, `[전제] ${mode} 추천 칩 ≥ 1 보임`).toBeGreaterThan(0);
    const before = await page.locator('#sec-tpl-tags').inputValue();
    const pt = await page.evaluate(() => { const e = document.querySelector('[data-mk2-chip="0"]'); e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect();
      const x = r.left + r.width / 2, y = r.top + r.height / 2, hit = document.elementFromPoint(x, y); return { x, y, hit: !!hit && (hit === e || e.contains(hit) || hit.contains(e)) }; });
    expect(pt.hit, `★${mode} 칩 가운데를 누르면 그 칩이 받음(덮임 0)`).toBe(true);
    await page.mouse.click(pt.x, pt.y);
    const word = cs[0];
    await expect.poll(() => page.locator('#sec-tpl-tags').inputValue(), { timeout: 10000, message: `★${mode} 칩 «${word}» 누른 뒤 칸 값(전: «${before}»)` }).toContain(word);
    await expect.poll(() => page.evaluate((w) => !!document.querySelector(`#sec-tpl-tag-recos button.tpl-reco-chip[data-tag="${w}"]`)?.classList.contains('on'), word),
      { timeout: 10000, message: `★${mode} 누른 칩 «${word}» 에 .on(다시 그려도 data-tag 로 찾음)` }).toBe(true);
  });
}
test('T3 all-on — 추천 칩 덩이 = «Suggested tags» 줄 안 · Save 보다 앞', async ({ page }) => {
  await scene(page, 'all-on');
  const g = await page.evaluate(() => {
    const R = document.getElementById('sec-tpl-tag-recos'), S = document.getElementById('sec-tpl-save-btn');
    if (!R) return { recos: false };
    let row = null;
    for (let e = R.parentElement; e && e.id !== 'panel-right' && !e.matches('.prop-section, .prop-sec-body'); e = e.parentElement) {
      const labs = [...e.querySelectorAll('*')].filter((x) => !R.contains(x) && ![...x.children].length).map((x) => x.textContent.trim());
      if (labs.includes('Suggested tags')) { row = e; break; }
    }
    const once = [...document.querySelectorAll('#panel-right *')].filter((x) => !x.children.length && x.getClientRects().length && x.textContent.trim() === 'Suggested tags').length;
    return { recos: true, once, inRow: !!row, rowHasTags: !!row && row.contains(document.getElementById('sec-tpl-tags')),
      beforeSave: !!S && !!(R.compareDocumentPosition(S) & Node.DOCUMENT_POSITION_FOLLOWING) };
  });
  console.log(`[measure] T3 ${JSON.stringify(g)}`);
  expect(g, '★켬 칩 덩이 = 제 «Suggested tags» 줄(Tags 칸 줄과 다름) · Save 앞 · «Suggested tags» 보이는 글 한 번(겹침 0 · 지디 덧)').toEqual({ recos: true, once: 1, inRow: true, rowHasTags: false, beforeSave: true });
});

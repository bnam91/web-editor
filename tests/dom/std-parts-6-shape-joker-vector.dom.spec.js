/* std-parts-6-shape-joker-vector.dom.spec.js — 409 ⑥ STD-SECTION-SHARED-PARTS-01 블럭 26 Polygon · 56 Figma Component(조커) · 69 Vector 빨강 판(지디 261205 · 쟝).
 *   ⑥ 받을 칸 = 설계 md ⑧-6 / ⑨-1(sha256 eba2402d21d57a16) size W·H — 26 · 69 · 시안 줄 layout_v1.23(탑-typo) · 비율 사슬(자리 있음 layout_v1.22)
 *   ㉮ P-* 양성대조 = 칸이 지금 앱 #panel-right 어딘가에 있음 → 지금 초록
 *   ㉯ M-* 판정 = 칸 전부 .prop-section[data-sec=size|layout|padding][data-std-form] 안(③ 꼴 · 지디 정정 Layout 묶음 몸 셋) → 지금 빨강(표식 0)
 *      ★지디 261205 정정: 앱 표식(data-std-form)은 v1.23 과 무관 → M 판정·실패 글엔 v1.23 대기 없음 · v1.23 대기 = 시안 칸 맞춤 쪽에만(이 spec 은 앱 판정만 · 시안 칸 맞춤 줄 없음)
 *   Z-56 = 조커 패널 받을 칸 0(⑨-1 표 ⑥ = 26·69 만) → 표식 0 · size 절 0 그대로(바뀜 0 지킴 · 지금 초록)
 *   실패 글 세 갈래: «아예 없음» / «다른 절(지금 앱 절 = x)» / «절 맞고 표식 없음»
 *   장면 = ③ spec 과 같은 추가식(check-census 26 addShapeBlock('polygon') · 56 addJokerBlock() · 69 addVectorBlock()) · 연 패널 = window.show*Properties
 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

/* [이름, 찾기(css), 시안 절] */
const STATES = [
  ['26', 'shape-polygon', { add: "addShapeBlock('polygon')", cls: 'shape-block', show: 'showShapeProperties' }, [
    ['Width', '#shape-w-num', 'layout'], ['Height', '#shape-h-num', 'layout'], ['비율 사슬', '#shape-ratio', 'layout'] ]],
  ['69', 'vector', { add: 'addVectorBlock()', cls: 'vector-block', show: 'showVectorProperties' }, [
    ['Width', '#vb-w', 'layout'], ['Height', '#vb-h', 'layout'], ['비율 사슬', '#vb-ratio', 'layout'] ]] ];   // ★승격 기대 갈음(지디 261231 · f4 7762f8488 · bridge/asset.js:89 size 'dimensions:end': 'vb-ratio' · 69 시안 @dev37 = kind 줄 걷힘 → 비율 사슬 = layout dimensions:end) — 옛: ★기대 갈음(지디 261227 16 갈래 (가) · b14d25e1): 69 비율 사슬 = Component 탭 special:Type 절(917f1adfd · bridge/asset.js kind 'vb-ratio:end' · 카탈로그 section-component-69 «Dimensions 끝 → Component kind · 잃음 0») · W·H = size 그대로
const JOKER = { add: 'addJokerBlock()', cls: 'joker-block', show: 'showJokerProperties' };

test('[전제] 칸 6 = 26·69 W·H·비율', () => { expect(STATES.reduce((a, s) => a + s[3].length, 0)).toBe(6); });

async function open(page, how) {
  await page.setViewportSize({ width: 1500, height: 1200 });
  const errs = await bootApp(page);
  await page.evaluate((how) => {
    const c = document.getElementById('canvas');
    c.querySelectorAll('.section-block').forEach((s) => s.remove());
    c.insertAdjacentHTML('beforeend', '<div class="section-block" data-section="1" id="sS"><div class="section-hitzone"></div><div class="section-inner"></div></div>');
    window.rebindAll?.();
    const S = document.getElementById('sS');
    window.selectSection(S);
    (0, eval)(how.add);
    const b = [...S.querySelectorAll('.' + how.cls)].pop();
    window.deselectAll?.(); window[how.show](b);
  }, how);
  return errs;
}

const where = (page, items) => page.evaluate((items) => {
  const P = document.getElementById('panel-right');
  const SECS = { layout: ['[data-sec="size"]', '[data-sec="layout"]', '[data-sec="padding"]'] };   // 지디 정정 — Layout 묶음 몸 셋
  return items.map(([name, f, tgt]) => {
    const ks = SECS[tgt] || [`[data-sec="${tgt}"]`];
    const inStd = (e) => ks.some((k) => !!e.closest(`.prop-section${k}[data-std-form]`));
    const cands = [...P.querySelectorAll(f)];
    const e = cands.find(inStd) || cands[0];
    if (!e) return { name, tgt, has: false };
    const s = e.closest('.prop-section[data-sec]');
    const sec = s ? s.getAttribute('data-sec') : '(절 밖)';
    return { name, tgt, has: true, sec, inTgt: ks.some((k) => !!e.closest(`.prop-section${k}`)), ok: inStd(e) };
  });
}, items);

for (const [nn, label, how, items] of STATES) {
  test(`P-${nn} ㉮ 양성대조 ${label} — 칸 ${items.length} 앱 패널에 있음(절 상관없음)`, async ({ page }) => {
    const errs = await open(page, how);
    const r = await where(page, items);
    console.log(`[⑥ ${nn} ${label}] ` + r.map((x) => `${x.name}=${x.has ? x.sec : '없음'}`).join(' · '));
    for (const x of r) expect.soft(x.has, `${nn} ${x.name}: 앱에 아예 없음 → ⑥ 대상 아님(지디에게)`).toBe(true);
    expect(errs).toEqual([]);
  });

  test(`M-${nn} ㉯ 판정 ${label} — 칸 ${items.length} 전부 .prop-section[data-sec=size·layout·padding][data-std-form] 안`, async ({ page }) => {
    const errs = await open(page, how);
    const r = await where(page, items);
    for (const x of r) {
      const why = !x.has ? '아예 없음' : !x.inTgt ? `다른 절(지금 앱 절 = ${x.sec})` : '절 맞고 표식 없음(data-std-form)';
      expect.soft(x.ok, `${nn} ${x.name} → 시안 ${x.tgt}: ${why}`).toBe(true);
    }
    expect(errs).toEqual([]);
  });
}

test('Z-56 조커(Figma Component) — 받을 칸 0 · 표식 0 · size 절 0(바뀜 0)', async ({ page }) => {
  const errs = await open(page, JOKER);
  const r = await page.evaluate(() => {
    const P = document.getElementById('panel-right');
    return { std: P.querySelectorAll('[data-std-form]').length, size: P.querySelectorAll('.prop-section[data-sec="size"]').length, joker: !!P.querySelector('[id^="joker-"]') };
  });
  expect(r.joker, '조커 패널이 열렸나(장면)').toBe(true);
  expect(r.std, '56 표식 = 0(⑥ 받을 칸 0)').toBe(0);
  expect(r.size, '56 size 절 = 0').toBe(0);
  expect(errs).toEqual([]);
});

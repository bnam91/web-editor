/* _comp-tab.js — 366 C 차례 5(pos f41843736 comp 절 · ad894f04b kind 띠 = editor-props.css panel-frame «Design 보기 = Component 절 display:none») 뒤 공용 도우미
 *   한 파일 · 짓는 손 = grad · fill 은 merge 로 받아 씀(같은 파일 두 손 ⛔ · 지디 C7 시험 고침 조건 ⑷) · fill 초안(srv /tmp/fill-comp-tab-draft.js) 꼴 합침
 *
 *   showComp(page, sel, { ifExists = false, what } = {}) → Locator | false
 *     ★단언 넷(지디 ⑴ — 탭만 바꿔 초록 ✕ · 숨김 회귀 그물):
 *       ① Design 보기(.panel-body data-rp-view ≠ component)에서 그 칸 숨음(getClientRects 0)
 *       ② Component 탭 «진짜» 누름(살아 있는 탭 · 없거나 흐리면 빨강)
 *       ③ Component 보기에서 보임
 *       ④ 눌림 = 칸 가운데 점의 임자가 그 칸(또는 그 칸의 label · 안쪽)
 *     ifExists = 그 칸이 DOM 에 없으면 false(옛 갈래 «없으면 건너뜀» 그대로) · 끝에 Component 보기에 머묾
 *   rpTab(page, k) — 탭 k('design'|'component')로(탭 없거나 흐림 = 아무 일 0) · 칸 누른 뒤 Design 으로 돌아올 때 */
const { expect } = require('@playwright/test');

const raf2 = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
async function rpTab(page, k) {
  const t = page.locator(`#panel-right .prop-panel-tabs [data-rp-tab="${k}"]`);
  if (await t.count() && !(await t.isDisabled()) && (await t.getAttribute('aria-selected')) !== 'true') { await t.click(); await raf2(page); }
}
/* rpTabFor(page, sel, want) — 칸 sel 의 절 탭 = want 단언 뒤 그 탭으로
 *   want = 'design' | 'component' : 칸 attached 기다린 뒤 · 절 안 칸이고 그 절 탭 = want 여야(절 밖·없음·다른 탭 = 빨강) · 그 탭 aria-selected
 *   want = null : 절 밖 칸(캔버스·레이어·페이지 배경·팝업) 명시 — 절 안이면 빨강 · 없으면 아무 일 0(옛 길)
 *   want 없음(undefined)·그 밖 글 = 빨강 «표에 없음» (기본값 0 · 지디 판정 ② 12-10 · 리뷰 덧 ② 12-11)
 *   ★부름 자리 셋째 인자 근거 = 녹음 판(612edbddf 녹음 자리 고정 + 5251bb9d3·ab98796aa 위 다시 녹음) — 0.9.15 로 미룸: 탭 바꾼 뒤 절 computed display 단언
 *   ★0d3262457 f6 켬(13590) 뒤 공용 도우미(typeInto 류)가 Design/Component 칸을 섞어 누를 때 — 칸마다 탭을 알아서 */
async function rpTabFor(page, sel, want) {
  expect(want === null || want === 'design' || want === 'component', want === undefined ? `표에 없음: ${sel}` : `rpTabFor(${sel}) — 셋째 인자 기대 탭('design'|'component'|null) 틀림: ${want}`).toBe(true);
  if (want !== null) await expect(page.locator(sel).first(), `★${sel} — 칸 있음(기대 탭 ${want})`).toBeAttached();
  const k = await page.evaluate((s) => {
    const e = document.querySelector(s), c = e && e.closest('#panel-right .prop-section[data-sec]'); if (!c) return null;
    const key = c.dataset.sec, t = c.querySelector(':scope > .prop-sec-head .prop-sec-title-text')?.textContent.trim();
    return key === 'content' || key === 'kind' || (key === 'special' && t !== 'GIF' && t !== 'Layout Guide') ? 'component' : 'design';
  }, sel);
  if (want === null) { expect(k, `★${sel} — null(절 밖 칸)인데 절 안 칸(${k} 탭)`).toBeNull(); return; }
  expect(k, `★${sel} — 칸의 절 탭 = 기대 탭 ${want}`).toBe(want);
  await rpTab(page, k);
  const t = page.locator(`#panel-right .prop-panel-tabs [data-rp-tab="${want}"]`);
  if (await t.count() && !(await t.isDisabled())) await expect(t, `★${sel} — ${want} 탭 눌림(aria-selected)`).toHaveAttribute('aria-selected', 'true');
}
async function showComp(page, sel, { ifExists = false, what = sel } = {}) {
  const st = () => page.evaluate((s) => { const e = document.querySelector(s); return !e ? 'none' : e.getClientRects().length ? 'vis' : 'hid'; }, sel);
  const s0 = await st();
  if (ifExists && s0 === 'none') return false;
  const onDesign = await page.evaluate(() => document.querySelector('#panel-right .panel-body')?.getAttribute('data-rp-view') !== 'component');
  expect([onDesign, s0], `★${what} — ① Design 보기에서 숨음(차례 5 · 숨김 회귀 그물)`).toEqual([true, 'hid']);
  const tab = page.locator('#panel-right .prop-panel-tabs [data-rp-tab="component"]');
  await expect(tab, `★${what} — ② Component 탭 있음`).toHaveCount(1);
  await expect(tab, `★${what} — ② Component 탭 살아 있음`).toBeEnabled();
  await tab.click(); await raf2(page);
  await expect.poll(st, { message: `★${what} — ③ Component 보기에서 보임` }).toBe('vis');
  const hit = await page.evaluate((s) => {
    const e = document.querySelector(s); e.scrollIntoView({ block: 'center' });
    const r = e.getBoundingClientRect(), h = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    return !!h && (h === e || e.contains(h) || [...(e.labels || [])].some((l) => l === h || l.contains(h)));
  }, sel);
  expect(hit, `★${what} — ④ Component 보기에서 눌림(가운데 점 = 그 칸)`).toBe(true);
  return page.locator(sel).first();
}
module.exports = { showComp, rpTab, rpTabFor };

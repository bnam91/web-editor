/* _text-kind.js — #364 STD-MIGRATE-KIND-ROW-01 ⓑ(지디 261217) 공용 도우미 · 시험 손 f8 · 앱 고침 f7
 *   글 꼴(Type) 바꾸기 = 옛 칩(.prop-type-btn[data-cls]) 이면 누름 · 새 «Text style» select(#txt-kind · kindSelectRowHTML) 면 고름.
 *   ⛔Kind 꼴 «자체»를 재는 시험(골든 06/09/11/38/39 · golden-0915-text-f3 · rp-344 · rp-364)은 이걸 «안» 쓴다 — 두 꼴을 다 받아 꼴 회귀를 가린다.
 *     이 도우미는 Kind 꼴과 무관한 시험(글 꾸밈·색·패딩 등)이 «꼴을 바꾸는 손»으로만 쓴다.
 *   ★f7 #364 머지 뒤 «칩» 갈래를 지운다(꼴 하나만 · 커밋 이름 #364).
 *
 *   pickTextKind(page, cls, { via = 'comp', back = 'design' })
 *     via 'comp'  = showComp 단언 넷(Design 숨음 → Component 탭 진짜 누름 → 보임 → 눌림) 뒤 바꿈 — 옛 typeClick 과 같은 그물
 *     via 'plain' = 지금 보기 그대로 바로 바꿈(옛 page.click 자리 — 부르는 쪽이 이미 Component 보기)
 *     via 'tab'   = rpTabFor(칸, 'component') 단언 뒤 바꿈(옛 rpTabFor + page.click 자리)
 *     back = 바꾼 뒤 돌아갈 탭('design' | 'component' | null = 그대로)
 *   pickTextKindIn(cls) — page.evaluate 안에서 쓰는 꼴(동기 · 합성 click/change · 옛 `.prop-type-btn[data-cls=…].click()` 자리) */
const { showComp, rpTab, rpTabFor } = require('./_comp-tab.js');

const CHIP = (cls) => `#panel-right .prop-type-btn[data-cls="${cls}"]`;
const SEL = '#panel-right #txt-kind';

async function pickTextKind(page, cls, { via = 'comp', back = 'design' } = {}) {
  const chip = (await page.locator(CHIP(cls)).count()) > 0;   // shortcut: 칩 갈래 = f7 #364 머지 전까지만 · 머지 뒤 지움
  const sel = chip ? CHIP(cls) : SEL;
  if (via === 'tab') await rpTabFor(page, sel, 'component');
  const loc = via === 'comp' ? await showComp(page, sel, { what: `글 꼴 ${cls}` }) : page.locator(sel).first();
  if (chip) await loc.click();
  else await loc.selectOption(cls);
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  if (back) await rpTab(page, back);
}

/* page.evaluate 안 — 함수 글로 넘겨 그 자리에서 부른다: page.evaluate(`(${pickTextKindIn})('tb-body')`) 또는 함수 안에 (0, eval)(src) */
function pickTextKindIn(cls) {
  const b = document.querySelector(`#panel-right .prop-type-btn[data-cls="${cls}"]`);
  if (b) { b.click(); return true; }
  const s = document.querySelector('#panel-right #txt-kind');
  if (!s) return false;
  s.value = cls; s.dispatchEvent(new Event('change', { bubbles: true }));
  return s.value === cls;
}

module.exports = { pickTextKind, pickTextKindIn };

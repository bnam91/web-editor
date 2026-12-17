/* rp-364-std-migrate-kind-row-f8.dom.spec.js — #364 STD-MIGRATE-KIND-ROW-01 빨(시험 손 f8 · 고칠 손 f7 · 탑 261217)
 *   Kind 줄 06(글 블럭 · label)·11(말풍선)·38(모달)·39(버즈) → 8910 select 꼴. 06·11 = 공용 kindSelectRowHTML(f7 #344 · #txt-kind-group 감싸개 + select#txt-kind).
 *   ★꼴 «자체»를 재는 시험 — _text-kind.js(pickTextKind · 칩/select 둘 다 받음)를 «안» 씀(지디 ⓑ 261217 · 꼴 회귀 그물).
 *   K06·K11  select.prop-select#txt-kind · #txt-kind-group 안 · aria/라벨 «Text style» · option value = tb-* · 옛 칩(.prop-type-btn[data-cls]) 0
 *            06 골라진 = 지금 블럭 꼴(빈 칸 0) · 11 말풍선 = 첫 칸 «—»(값 «» · disabled · 골라진 · 켜진 꼴 0 = 현빈 261120 · 지디 ⓑ 261217) — 고른 뒤 다시 그려도 «—»
 *            고르면 = 옛 칩 누름과 같은 결과(글 칸 꼴 클래스 · tb.dataset.type · 저장 키(dataset 열쇠) 그대로 · ⌘Z 한 걸음 = 앞 꼴)
 *   K38      #mdl-variant 라벨 «Variant»(형태 → · #364 탑 가름) · 갈래 여섯(지디 ⓐ2 261217 · 8910 의 __frameify = 머리 메뉴 몫 · 낱말·값 짝) · 골라진 = dataset.variant · 고르면 dataset.variant 바뀜 · 한글 0
 *   K39      #bzf-style 라벨·aria «Style»(스타일 →) · 갈래 = BUZZ_STYLES 여섯 영어 · 골라진 = dataset.buzzStyle · 고르면 buzzStyle 바뀜 · 한글 0
 * 앱 손 0 · 골든 06/09/11/39·rp-344 손 0(골든 38 = 지디 ⓐ2 여섯 갈음 · 같은 커밋). */
const { test, expect } = require('@playwright/test');
const { openBlock, raf } = require('./_golden0915.js');

const KIND_V = ['tb-h1', 'tb-h2', 'tb-h3', 'tb-body', 'tb-caption', 'tb-bullet', 'tb-label'];
const KIND_T = ['H1', 'H2', 'H3', 'Body', 'Cap', 'Bullet', 'Label'];
const HANGUL = /[ㄱ-ㆎ가-힣]/;
const MDL = [['plain', 'Default box'], ['titled', 'Title + Body'], ['icon', 'Icon + Text'], ['icon-stack', 'Icon stack'], ['grid-2', '2-column grid'], ['dashed', 'Dashed stroke']];   // __frameify 0 = 머리 메뉴 «Frame»(#117 K5 · 지디 ⓐ2)
const BZF = [['card', 'Card'], ['pill', 'Pill'], ['bubble', 'Bubble'], ['tail', 'Tail bubble'], ['tape', 'Tape note'], ['strip', 'Strip']];

/* select 한 칸 읽기 — 꼴 · 절 · 감싸개 · 줄 라벨 · option 짝 · 골라진 */
const selInfo = (page, id) => page.evaluate((id) => {
  const s = document.getElementById(id); if (!s) return null;
  const row = s.closest('.prop-row');
  return { tag: s.tagName, sel: /\bprop-select\b/.test(s.className), aria: s.getAttribute('aria-label'), sec: s.closest('.prop-section[data-sec]')?.dataset.sec || null,
    inGroup: !!s.closest('#txt-kind-group'), label: row?.querySelector('.prop-label')?.textContent.trim() ?? null,
    opts: s.tagName === 'SELECT' ? [...s.options].map((o) => [o.value, o.textContent.trim()]) : [], cur: s.value ?? null,
    shown: s.selectedOptions?.[0]?.textContent.trim() ?? null, blankOff: s.tagName === 'SELECT' ? [...s.options].filter((o) => o.value === '').map((o) => o.disabled) : [], vis: s.getClientRects().length > 0 };
}, id);
/* 글 블럭 상태 = 글 칸 꼴 클래스 · data-type · 저장 키(블럭·글 칸 dataset 열쇠) */
const txtState = (page) => page.evaluate((V) => {
  const tb = window.__gT, c = tb.querySelector('.tb-bubble') || tb.querySelector(V.map((v) => '.' + v).join(','));   // 말풍선 글 칸 = .tb-bubble(꼴 클래스 없이 시작 · 고르면 여기 붙음 = setTextTypeClass)
  return { cls: c ? V.filter((v) => c.classList.contains(v)) : null, tag: c?.tagName || null, type: tb.dataset.type || null,
    keys: Object.keys(tb.dataset).sort(), ckeys: c ? Object.keys(c.dataset).sort() : null };
}, KIND_V);
const pick = async (page, id, v) => { await page.locator('#' + id).selectOption(v); await raf(page); };

for (const [nn, add, to] of [['06', "addTextBlock('label')", 'tb-h2'], ['11', "addSpeechBubbleBlock('left')", 'tb-h2']]) {
  test(`K${nn} — Kind 줄 = «Text style» select(#txt-kind · kindSelectRowHTML) · 골라진 = 지금 꼴 · 고르면 옛 칩과 같은 결과`, async ({ page }) => {
    await openBlock(page, add, 'text-block');
    const s0 = await txtState(page);
    expect(s0.cls?.length, `[전제] ${nn} 글 칸 꼴 클래스 ${nn === '11' ? '0(말풍선 .tb-bubble)' : '하나'}`).toBe(nn === '11' ? 0 : 1);
    const k = await selInfo(page, 'txt-kind');
    expect(k, `★${nn} #txt-kind 있음`).not.toBeNull();
    expect({ tag: k.tag, sel: k.sel, sec: k.sec, inGroup: k.inGroup, aria: k.aria, label: k.label, vis: k.vis }, `★${nn} #txt-kind = select.prop-select · kind 절 · #txt-kind-group 안 · aria·라벨 «Text style» · 보임`)
      .toEqual({ tag: 'SELECT', sel: true, sec: 'kind', inGroup: true, aria: 'Text style', label: 'Text style', vis: true });
    const want = KIND_V.map((v, i) => [v, KIND_T[i]]);
    for (const o of (nn === '11' ? want.slice(0, 6) : want)) expect(k.opts, `★${nn} option ${o.join('=')}(골든 ${nn} kindRow 낱말)`).toContainEqual(o);
    expect(k.opts.filter(([, t]) => HANGUL.test(t)), `★${nn} option 글 한글 0`).toEqual([]);
    const blank = nn === '11';   // 말풍선 = «—» 빈 값(지디 ⓑ) · 글 블럭 = 지금 꼴
    if (blank) expect({ cur: k.cur, shown: k.shown, blankOff: k.blankOff, first: k.opts[0] }, '★11 말풍선 골라진 = 첫 칸 «—»(값 «» · disabled 하나 · 켜진 꼴 0)').toEqual({ cur: '', shown: '—', blankOff: [true], first: ['', '—'] });
    else expect({ cur: k.cur, blankOff: k.blankOff }, `★${nn} 골라진 = 지금 블럭 꼴(${s0.cls[0]}) · 빈 칸 «—» 0`).toEqual({ cur: s0.cls[0], blankOff: [] });
    expect(await page.locator('#panel-right .prop-type-btn[data-cls]').count(), `★${nn} 옛 칩(.prop-type-btn[data-cls]) 0`).toBe(0);
    /* 고름 = 옛 칩 누름 배선(prop-text-wireup-type) 결과 — 꼴 클래스 · data-type · 저장 키 그대로 */
    await pick(page, 'txt-kind', to);
    const s1 = await txtState(page);
    expect({ cls: s1.cls, type: s1.type, keys: s1.keys, ckeys: s1.ckeys }, `★${nn} ${to} 고름 = 글 칸 꼴 ${to} · data-type heading · 저장 키(dataset 열쇠) 그대로`)
      .toEqual({ cls: [to], type: 'heading', keys: s0.keys.includes('type') ? s0.keys : [...s0.keys, 'type'].sort(), ckeys: s0.ckeys });
    expect((await selInfo(page, 'txt-kind'))?.cur, `★${nn} 다시 그린 패널 골라진 = ${blank ? '«—»(말풍선 켜진 꼴 0)' : to}`).toBe(blank ? '' : to);
    await page.evaluate(() => window.undo()); await raf(page);
    expect(await page.evaluate((V) => { const tb = document.getElementById(window.__gT.id), c = tb?.querySelector('.tb-bubble') || tb?.querySelector(V.map((v) => '.' + v).join(',')); return c ? V.filter((v) => c.classList.contains(v)) : null; }, KIND_V),
      `★${nn} ⌘Z 한 걸음 = 앞 꼴 ${s0.cls[0] || '없음(말풍선)'}`).toEqual(s0.cls);
  });
}

test('K38 — Kind 줄 #mdl-variant = select · 라벨 «Variant» · 갈래 여섯(영어) · 골라진 = dataset.variant · 고르면 바뀜', async ({ page }) => {
  await openBlock(page, "addModalBlock({ variant: 'icon' })", 'modal-block');
  const k = await selInfo(page, 'mdl-variant');
  expect(k, '★#mdl-variant 있음').not.toBeNull();
  expect({ tag: k.tag, sel: k.sel, sec: k.sec, label: k.label }, '★select.prop-select · kind 절 · 라벨 «Variant»').toEqual({ tag: 'SELECT', sel: true, sec: 'kind', label: 'Variant' });
  expect(k.opts, '★갈래 여섯 · 값·낱말 짝(지디 ⓐ2 · __frameify 0)').toEqual(MDL);
  expect(k.cur, '★골라진 = dataset.variant').toBe(await page.evaluate(() => window.__gT.dataset.variant));
  await pick(page, 'mdl-variant', 'titled');
  expect(await page.evaluate(() => document.getElementById(window.__gT.id)?.dataset.variant), '★Title + Body 고름 = dataset.variant titled(저장 키 그대로)').toBe('titled');
});

test('K39 — Kind 줄 #bzf-style = select · 라벨·aria «Style» · 갈래 여섯 영어 · 골라진 = dataset.buzzStyle · 고르면 바뀜', async ({ page }) => {
  await openBlock(page, 'addBuzzBlock()', 'frame-block');
  const k = await selInfo(page, 'bzf-style');
  expect(k, '★#bzf-style 있음').not.toBeNull();
  expect({ tag: k.tag, sel: k.sel, label: k.label, aria: k.aria }, '★select.prop-select · 라벨·aria «Style»').toEqual({ tag: 'SELECT', sel: true, label: 'Style', aria: 'Style' });
  const cur = await page.evaluate(() => window.__gT.dataset.buzzStyle || '');
  expect(k.opts.filter(([v]) => v), '★갈래 = BUZZ_STYLES 여섯 · 값·낱말 짝(골든 39)').toEqual(BZF);
  expect(k.opts.filter(([, t]) => HANGUL.test(t)), '★option 글 한글 0(«직접» 갈래 포함)').toEqual([]);
  expect(k.cur, '★골라진 = dataset.buzzStyle').toBe(cur);
  const to = cur === 'pill' ? 'card' : 'pill';
  await pick(page, 'bzf-style', to);
  expect(await page.evaluate(() => document.getElementById(window.__gT.id)?.dataset.buzzStyle), `★${to} 고름 = dataset.buzzStyle ${to}(저장 키 그대로)`).toBe(to);
});

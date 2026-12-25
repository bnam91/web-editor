/* flowalign6-3456.dom.spec.js — S0-5 흐름 안 정렬 6(지디 판정 · 현빈 13547·13121 P2·11848 · 8910 position v1.6) 시험 손(imac-탑-s0pos)
 *   고친 손 = f3(묶음 ③④⑤⑥ 가지마다 제 prop-*.js 에서 positionSectionHTML({ flowAlign6: true }) 한 커밋) · 바탕 = S0 얼림 후보 9776a7846
 *   흐름 블럭 대표(묶음마다 · f3 켠 목록에서): ③ asset·iconify · ③J 조커(cc1c35911 · liveXY 줄 위 정렬 6 · d7f1ce50b) · ④ shape·divider · ⑤ annotation(섹션 직속 = 가로 줄 장면 없음) · ⑥ table·canvas(심플카드)·step · FA6_NB=③ 처럼 묶음 거름 · 글 = 꺼짐(13259 가로 3 + 사슬) · 담는 블럭 = frame
 *   ① 여섯 칸 — Position 흐름 줄([data-float-align-row="flow"])에 l·c·r·t·m·b 여섯 + 사슬
 *   ② 부모 축 — 부모 세로 쌓기 = 가로 셋 산 · 세로 셋 흐림 + 까닭 «세로 자리는 흐름 차례가 정해요»
 *               부모 가로 줄 = 거꾸로(세로 셋 산 · 가로 셋 흐림 + «가로 자리는 흐름 차례가 정해요») — 부모 판정 = window.flowCrossAxis(같은 자)
 *   ③ 값→캔버스 — 가로 = 자리(좁은 블럭만 · 꽉 폭은 자리 못 옮김 = 재지 않음) · 세로 = align-self(flex-end) + 자리 · IAL 0(data-overlay-block 안 생김) · ⌘Z 한 번 = 바이트 복귀
 *   글 — 흐름 줄 = 가로 셋 + 사슬만(세로 0) · 담는 블럭 frame = skip(① 프레임 몫 · prop-frame · 대성) · ⑥ 카드 ③ = «merge 뒤 판»(de403ba96 든 판에서 초록)
 *   ④ divider ①② = 꽉 폭 여섯 흐림+까닭 확인 → 선 폭 300 뒤 잼(5f5b090be) · ⑥ = 깃발 f6 꺼진 판(⑥ 미merge)에서 조건 skip
 *   콘솔 오류 0.
 *   양성대조(밖) = flowAlign6 끈 판(바탕 9776a7846 · f3 커밋 전)에서 ① 빨강 · 고침 판(GD1001_ROOT = 묶음 가지)에서 초록.
 *   ⛔앱 손 0 · 장면 = c7b-ial-undo 꼴(addSection → 넣는식 → selectBlock) */
const { test, expect } = require('@playwright/test');
const { bootApp, ROOT } = require('./_root-harness.js');
/* ⑥ 깃발 — 잴 판(ROOT)의 COMP_TAB_FAMILY.f6 · 꺼진 판(⑥ 미merge · 통합 줄 2f8f3f3cc) = ⑥ 줄 조건 skip(하드 skip 아님 · 켜진 판·앞 머리 28ec10b00 은 그대로 잼) */
const F6 = /export const COMP_TAB_FAMILY = \{[^}]*\bf6: true/.test(require('fs').readFileSync(require('path').join(ROOT, 'js/props/_panel-frame.js'), 'utf8'));
const DVD_FULL_WHY = 'The line is full width, so there is no room to align — make the line narrower';  // ★뜻 바뀜 까닭(지디 261225 A 한→영 미리 GO · f8): 앱 글 한→영 — 같은 칸·같은 뜻 ·   // ④ 5f5b090be 구분선 꽉 폭 까닭(지디 261209 · f34b D2 와 같은 글)
/* 흐름 항목 = 블럭이 흐름(.row·.section-inner) 바로 아래 아니면 그 감싸개(도형 = 도형 프레임 안 절대) · ⌘Z 가 DOM 을 다시 세우니 읽을 때마다 새로 찾음 */
const ITEM = "window.__fa6item = (b) => { let it = b; while (it.parentElement && !it.parentElement.matches('.row, .section-inner, .section-block')) it = it.parentElement; return it; };";

const V_WHY = 'Vertical position follows the flow order', H_WHY = 'Horizontal position follows the flow order';  // ★뜻 바뀜 까닭(지디 261225 A 한→영 미리 GO · f8): 앱 글 한→영 — 같은 칸·같은 뜻
/* 묶음 · 이름 · 넣는식 · 클래스 · row(부모 가로 줄 장면 됨 — 주석 = 섹션 직속 떠 있는 꼴이라 가로 줄 부모 없음) — 켠 블럭(f3): ③ 에셋·목업·아이콘 · ④ 도형·구분선·벡터 · ⑤ 주석 · ⑥ 17 */
const ANNOT = "(()=>{const s=document.querySelector('#canvas .section-block');const b=makeAnnotationBlock({points:[[20,20],[160,90]],text:'FR',labelRadius:0});s.appendChild(b);window.bindAnnotationSelect?.(b);})()";
const ALL = [
  ['③', 'asset', "addAssetBlock('standard')", 'asset-block', true],
  ['③', 'iconify', "addIconifyBlock('', '', 64)", 'icon-block', true],
  ['③J', 'joker', 'addJokerBlock()', 'joker-block', true],   // f3 cc1c35911 · liveXY + 정렬 6(S0 옵션 d7f1ce50b 든 판)
  ['④', 'shape', "addShapeBlock('rectangle')", 'shape-block', true],
  ['④', 'divider', 'addDividerBlock()', 'divider-block', true],
  ['⑤', 'annotation', ANNOT, 'annotation-block', false],
  ['⑥', 'table', 'addTableBlock()', 'table-block', true],
  ['⑥', 'card', 'addCanvasBlock()', 'canvas-block', true, '«merge 뒤 판» '],   // 가로 자리 = C8b de403ba96(A1 margin 길) 든 판에서만 — ⑥ 가지 단독(3fb5711f7)은 빨강 · S0 얼림 3 merge 뒤 판 = 초록 기대(탑 판정)
  ['⑥', 'step', 'addStepBlock()', 'step-block', true],
];
const NB = process.env.FA6_NB ? process.env.FA6_NB.split(',') : null;   // 묶음 가지마다 제 블럭만(FA6_NB=③ …) · 없으면 전부
const B = NB ? ALL.filter((r) => NB.includes(r[0])) : ALL;

/* row = true → 블럭 부모를 가로 줄로(.row 의 data-layout 걷음 = 가로 flex · frame-stack-align K4 꼴) + 높이 = 블럭 키 + 200 */
async function scene(page, make, cls, { row = false } = {}) {
  await page.setViewportSize({ width: 1700, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(ITEM);
  await page.evaluate(async ({ make, cls, row }) => {
    window.confirm = () => true;
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec);
    await (0, eval)(make.startsWith('(') ? make : 'window.' + make);
    const b = [...sec.querySelectorAll('.' + cls)].pop(); b.id = 'fa6';
    const it = window.__fa6item(b);
    if (row) { let p = it.parentElement; if (!p.classList.contains('row')) { const r = document.createElement('div'); r.className = 'row'; p.insertBefore(r, it); r.appendChild(it); p = r; } p.removeAttribute('data-layout'); const tall = document.createElement('div'); tall.dataset.fa6Tall = ''; tall.style.cssText = 'flex:none;width:4px;height:0px'; p.appendChild(tall); }   // 키는 패널 뜬 뒤 잰다(아래) — 만든 직후 offsetHeight 0 인 블럭 있음(⑥ 카드 · 진단 실측)   // 세로 틈 = 줄에 키 큰 형제(항목 + 200 · css px) — 줄 min-height 는 안 먹는 블럭 있음(⑥ 카드 줄 480 = 카드 · pos 실측)
    window.deselectAll(); window.selectBlock('fa6');
    if (cls === 'annotation-block' && !document.querySelector('#panel-right .prop-section[data-sec="position"]')) { b.classList.add('selected'); window.showAnnotationProperties?.(b); }
    if (cls === 'frame-block' && !document.querySelector('#panel-right .prop-section[data-sec="position"]')) { b.classList.add('selected'); window._activeFrame = b; window.showFrameProperties(b); }
    window.clearHistory?.();
  }, { make, cls, row });
  await page.locator('#panel-right .prop-section[data-sec="position"]').first().waitFor({ state: 'attached' });
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  if (row) await page.evaluate(() => { const it = window.__fa6item(document.getElementById('fa6')), t = it.parentElement.querySelector(':scope > [data-fa6-tall]');
    window.__fa6h = it.offsetHeight; t.style.height = `${it.offsetHeight + 200}px`; window.clearHistory?.(); });   // 세로 틈 = 항목 키 + 200(레이아웃 px) · 이력 바닥 다시
  return errs;
}
/* 줄 읽기 — 단추 key → { on: 산?, why: title } · 사슬 있음 */
const readRow = (page, rowSel) => page.evaluate((rowSel) => {
  const r = document.querySelector(`#panel-right .prop-section[data-sec="position"] ${rowSel}`); if (!r) return null;
  return { keys: [...r.querySelectorAll('[data-float-align]')].map((b) => b.dataset.floatAlign).join(''),
    btn: Object.fromEntries([...r.querySelectorAll('[data-float-align]')].map((b) => [b.dataset.floatAlign, { on: !b.disabled, why: b.disabled ? b.title : '' }])),
    chain: !!r.querySelector('[data-align-text-chain]') };
}, rowSel);
const FLOW = '[data-float-align-row^="flow"]';   // flow = 공용 위임 · flow-live = 에셋·글 제 배선(같은 6 꼴)
const axisOf = (page) => page.evaluate(() => window.flowCrossAxis?.(window.__fa6item(document.getElementById('fa6'))) ?? 'no-flowCrossAxis');   // 패널과 같은 자리 요소(posElOf — 도형 = 감싸개 shapeFrameOf)를 잰다 · 블럭 본체 아님(pos 판정)
/* 캔버스 상태 — 자리(섹션 기준) · align-self · IAL · 바이트(고름 표 뺌) */
const state = (page) => page.evaluate(() => {
  const b = document.getElementById('fa6'), it = window.__fa6item(b), s = b.closest('.section-block').getBoundingClientRect(), r = b.getBoundingClientRect(), p = it.parentElement;
  /* 바이트 = 흐름 항목 통째 + 부모 style(정렬이 만지는 자리) · 속성 차례 무시(⌘Z 가 다시 세울 때 차례만 바뀜 = 잡음 · 도형 4판 실측) · 고름 표 뺌 */
  const canon = (e) => e.nodeType === 3 ? e.data : e.nodeType !== 1 ? '' : `<${e.tagName}${[...e.attributes].filter((a) => a.name !== 'class' || a.value).map((a) => ` ${a.name}="${a.name === 'class' ? a.value.replace(/\bselected\b/g, '').trim() : a.value}"`).sort().join('')}>${[...e.childNodes].map(canon).join('')}</${e.tagName}>`;
  return { left: Math.round(r.left - s.left), top: Math.round(r.top - s.top), self: getComputedStyle(it).alignSelf,   /* align-self = 흐름 항목에(도형 = 감싸개 · 본체는 감싸개 안 절대) */
    ial: !!b.closest('[data-overlay-block="true"]'), narrow: it.getBoundingClientRect().width < p.getBoundingClientRect().width - 40,
    bytes: canon(it) + '|' + (p.getAttribute('style') || '') };
});
/* 안착 자리 — 같은 상태 두 번(rAF 사이) 뒤 읽음 · 장면 직후 레이아웃 덜 앉은 v0(통합 5c2860436 top 73 ↔ v0 81/91 판마다 다름) 막음 */
const settled = async (page) => { let a = await state(page); for (let i = 0; i < 60; i++) { await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))); const b = await state(page); if (JSON.stringify(a) === JSON.stringify(b)) return b; a = b; } throw new Error('[전제] 자리 안착 안 됨(60 번)'); };
const undo = (page) => page.evaluate(() => { document.activeElement?.blur?.(); window.undo(); });
const btn = (page, k) => page.locator(`#panel-right .prop-section[data-sec="position"] ${FLOW} [data-float-align="${k}"]`).first();
const live = (keys) => Object.fromEntries(keys.split('').map((k) => [k, { on: true, why: '' }]));
const dead = (keys, why) => Object.fromEntries(keys.split('').map((k) => [k, { on: false, why }]));

for (const [nb, name, make, cls, rowOk, tag = ''] of B) {
  test.describe(`${nb} ${name}`, () => {
    // ⑥ = 깃발 f6 꺼진 판 조건 skip(통합 줄 2f8f3f3cc ⑥ 미merge 9 빨강 · 탑) — 켜진 판은 그대로 잼
    test.skip(nb === '⑥' && !F6, '⑥ 깃발(COMP_TAB_FAMILY.f6) 꺼진 판 = ⑥ 미merge — «⑥ merge 뒤 판»에서 잼');
    test(`①② ${nb} ${name} 부모 세로 쌓기 — 여섯 칸 · 가로 셋 산 · 세로 셋 흐림+까닭`, async ({ page }) => {
      const errs = await scene(page, make, cls);
      expect(await axisOf(page), '[전제] 부모 = 세로 쌓기(flowCrossAxis h)').toBe('h');
      expect(await state(page).then((s) => s.ial), '[전제] 흐름 안').toBe(false);
      if (name === 'divider') {   // ④ 5f5b090be 꽉 폭 흐림(지디 261209) — 꽉 폭 = 여섯 흐림+까닭 → 선 폭 300 으로 좁힌 뒤 가로 셋 산 · 5f5b090be 앞 ④ 판(84d145e0d)은 이 첫 줄 빨강
        expect((await readRow(page, FLOW))?.btn, '② 꽉 폭 = 여섯 흐림 · 까닭 = 선 꽉 참').toEqual({ ...dead('lcrtmb', DVD_FULL_WHY) });   // 세로 셋 까닭도 앱 글 «선이 꽉 차서…»(지디 261209 «같은 뜻 OK · 그대로» · 통합 5c2860436 실측)
        const w = page.locator('#dvd-width-number'); await w.fill('300'); await w.press('Enter');
        await expect.poll(() => readRow(page, FLOW).then((r) => r?.btn.l.on), { message: '[전제] 선 폭 300 → 가로 셋 산' }).toBe(true);
      }
      const r = await readRow(page, FLOW);
      expect(r?.keys, '① 흐름 줄 여섯 칸').toBe('lcrtmb');
      expect(r.chain, '① 사슬').toBe(true);
      expect(r.btn, '② 가로 셋 산 · 세로 셋 흐림+까닭').toEqual({ ...live('lcr'), ...dead('tmb', V_WHY) });
      expect(errs, errs.join(' | ')).toEqual([]);
    });

    if (rowOk) test(`①② ${nb} ${name} 부모 가로 줄 — 세로 셋 산 · 가로 셋 흐림+까닭`, async ({ page }) => {
      const errs = await scene(page, make, cls, { row: true });
      expect(await page.evaluate(() => { const cs = getComputedStyle(window.__fa6item(document.getElementById('fa6')).parentElement); return /flex/.test(cs.display) && /^row/.test(cs.flexDirection); }), '[전제] 흐름 항목 부모 = 가로 줄').toBe(true);
      expect(await axisOf(page), '② 부모 판정 window.flowCrossAxis = v(가로 줄)').toBe('v');
      const r = await readRow(page, FLOW);
      expect(r?.keys, '① 흐름 줄 여섯 칸').toBe('lcrtmb');
      expect(r.btn, '② 세로 셋 산 · 가로 셋 흐림+까닭').toEqual({ ...dead('lcr', H_WHY), ...live('tmb') });
      expect(errs, errs.join(' | ')).toEqual([]);
    });

    test(`${tag}③ ${nb} ${name} 값→캔버스 — 가로 = 자리 · 세로 = align-self · IAL 0 · ⌘Z 한 번`, async ({ page }) => {
      /* 가로(부모 세로 쌓기) — 좁은 블럭만 자리 잼(꽉 폭 = 자리 못 옮김) */
      let errs = await scene(page, make, cls);
      const h0 = await settled(page);   // 안착 뒤 읽음(5c2860436)
      if (h0.narrow) {
        const k = h0.left > 200 ? 'l' : 'r';
        await expect(btn(page, k), '[전제] 가로 단추 산').toBeEnabled();
        await btn(page, k).click();
        await expect.poll(() => state(page).then((s) => s.left !== h0.left), { message: `③ 가로 ${k} = 자리 옮김` }).toBe(true);
        expect((await state(page)).ial, '③ IAL 0(13547)').toBe(false);
        await undo(page);
        await expect.poll(() => state(page).then((s) => [s.bytes === h0.bytes, s.left]), { message: '③ ⌘Z 한 번 = 바이트·자리 복귀' }).toEqual([true, h0.left]);
      } else test.info().annotations.push({ type: 'note', description: `${name} 꽉 폭 — 가로 자리 안 잼` });
      expect(errs, errs.join(' | ')).toEqual([]);
      if (!rowOk) return;
      /* 세로(부모 가로 줄) — 아래 = align-self flex-end + 자리 내려감 */
      errs = await scene(page, make, cls, { row: true });
      const v0 = await settled(page);   // 안착 뒤 읽음(5c2860436 top 73 ↔ v0 81/91)
      expect(await page.evaluate(() => { const it = window.__fa6item(document.getElementById('fa6')); return it.parentElement.offsetHeight >= window.__fa6h + 100; }), '[전제] 키 큰 형제가 줄을 늘렸다(세로 틈 · 항목은 늘어남 기본이라 키 비교 안 함 · 레이아웃 px)').toBe(true);
      await expect(btn(page, 'b'), '[전제] 세로 아래 단추 산').toBeEnabled();
      await btn(page, 'b').click();
      await expect.poll(() => state(page).then((s) => [s.self, s.top > v0.top]), { message: '③ 세로 아래 = align-self flex-end · 자리 내려감' }).toEqual(['flex-end', true]);
      expect((await state(page)).ial, '③ IAL 0(13547)').toBe(false);
      await undo(page);
      await expect.poll(() => state(page).then((s) => [s.bytes === v0.bytes, s.top]), { message: '③ ⌘Z 한 번 = 바이트·자리 복귀' }).toEqual([true, v0.top]);
      expect(errs, errs.join(' | ')).toEqual([]);
    });
  });
}

test('글 body — 꺼짐: 흐름 줄 = 가로 셋 + 사슬만(세로 0 · 13259)', async ({ page }) => {
  const errs = await scene(page, "addTextBlock('body')", 'text-block');
  const r = await page.evaluate(() => { const r = document.querySelector('#panel-right .prop-section[data-sec="position"] [data-float-align-row^="flow"]');
    return r && { keys: [...r.querySelectorAll('[data-float-align]')].map((b) => b.dataset.floatAlign).join(''), chain: !!r.querySelector('[data-align-text-chain]') }; });
  expect(r).toEqual({ keys: 'lcr', chain: true });
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('담는 블럭 frame — inner 줄 6 + 사슬 · 제 자리 흐름 6 둘 다', async ({ page }) => {
  test.skip(true, '① 프레임 몫(prop-frame · 묶음 ① 대성) — ③~⑥ 시험 밖 · 탑 판정');
  const errs = await scene(page, 'addFrameBlock()', 'frame-block');
  const inner = await readRow(page, '[data-float-align-row="inner"]');
  expect(inner?.keys, 'inner 줄 여섯').toBe('lcrtmb');
  expect(inner.chain, 'inner 사슬').toBe(true);
  expect(await axisOf(page), '[전제] 부모 = 세로 쌓기').toBe('h');
  const flow = await readRow(page, FLOW);
  expect(flow?.keys, '제 자리 흐름 여섯').toBe('lcrtmb');
  expect(flow.btn, '제 자리 — 가로 셋 산 · 세로 셋 흐림+까닭').toEqual({ ...live('lcr'), ...dead('tmb', V_WHY) });
  expect(errs, errs.join(' | ')).toEqual([]);
});

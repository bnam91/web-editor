/* appearance-std.dom.spec.js — 표준 Appearance 절(정본 시안 8910 #mkp-appstd gdragon 88f5aa9 · 현빈 확정 261124 10:47·10:59·14:39·18:38 · 계획 handoff/PLAN-appearance-layout-std-261124 · 지디 GO A1)
 *   A1 = 부품(js/props/_appearance-section.js) + 첫 소비자 frame — 슬라이더 걷음(숫자 + 라벨 끌기) · 머리 [눈](7-2 보류 표식) · 끝 Individual corners(7-3 산 단추 · 261125 GO)
 *   ⛔저장 키(dataset.radius)·숫자 칸 id(ss-radius-num) 무변.
 * 실행: npx playwright test --config=tests/dom/playwright.dom.config.js tests/dom/appearance-std.dom.spec.js --workers=1 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const { pickTextKind } = require('./_text-kind.js');   // #364 ⓑ — 글 꼴 바꾸기 손(칩 누름 | select 고름 · f7 머지 뒤 칩 갈래 지움)
const { rpTab, showComp } = require('./_comp-tab.js');   // 차례 5 Component 틀 공용 도우미(Design 숨음 + Component 보이고 눌림 · 지디 C7 조건)
/* ★기대 바뀜(차례 5 · pos ad894f04b — Type 띠(kind) = Design 숨김 · Component 에서만): 타입 단추 = «Design 숨음 + Component 보이고 눌림» 단언 뒤 누름 → Design 으로 돌아옴(뒤 칸은 옛 길 그대로) */
const typeClick = async (page, sel) => { await (await showComp(page, sel, { what: `타입 단추 ${sel}` })).click(); await rpTab(page, 'design'); };

async function frameScene(page) {
  await page.setViewportSize({ width: 1700, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); window.deselectAll?.(); window.selectSection?.(sec);
    window.addFrameBlock();
  });
  await expect(page.locator('#ss-radius-num')).toHaveCount(1);
  return errs;
}
const frameEl = (page) => page.evaluate(() => { const f = document.querySelector('#canvas .frame-block.selected'); return { r: f.dataset.radius ?? null, css: f.style.borderRadius }; });   // 고른 것 = 방금 더한 프레임(새 섹션엔 기본 프레임이 따로 하나 있다)
const setNum = (page, v) => page.evaluate((v) => { const n = document.getElementById('ss-radius-num'); n.value = String(v); n.dispatchEvent(new Event('input', { bubbles: true })); n.dispatchEvent(new Event('change', { bubbles: true })); }, v);

test('AS1 frame Appearance = 표준 꼴 — 슬라이더 없음 · 숫자 칸(옛 id)은 부품 안 · 머리 눈 = 보류 표식(aria-disabled + 까닭) · 끝 모서리 단추 = 산 단추(7-3)', async ({ page }) => {
  const errs = await frameScene(page);
  const o = await page.evaluate(() => {
    const sec = document.querySelector('#panel-right .prop-section[data-sec="appearance"]');
    const eye = sec?.querySelector('.prop-sec-head #ss-app-eye'), cor = document.getElementById('ss-corners');
    return {
      slider: !!document.getElementById('ss-radius-slider'),
      inPart: !!document.getElementById('ss-radius-num')?.closest('[data-part="appearance"] [data-field="appearance-radius"]'),   // data-field 이름 = 시안 #mkp-appstd 마크업 줄(appearance-radius)
      label: [...(sec?.querySelectorAll('[data-part="appearance"] .ui-s2-cell > span') || [])].map((x) => x.textContent),   // ★기대 바뀜(A4 · Opacity 칸이 R 앞 · P 9ca5ee216)
      eye: eye ? [eye.getAttribute('aria-disabled'), /on hold/.test(eye.title)] : null,   // ★기대 바뀜(P13 c36ed65dc 낱말 · APP_EYE_WHY «Block visibility — on hold · sections only for now» · f3 BISECT 08997ab8 · /보류/ → /on hold/)
      corners: cor ? [cor.getAttribute('aria-disabled'), /on hold/.test(cor.title),   /* ★기대 바뀜(네갭 eb438591b APP_CORNERS_WHY 영어 «on hold» · 같은 묶음 · 지디 판 261214 · 기대 false 그대로) */ cor.closest('[data-part="appearance"]') === document.getElementById('ss-radius-num')?.closest('[data-part="appearance"]')] : null,
      clip: !!document.getElementById('ss-clip-toggle'),
    };
  });
  /* ★지디 261223 판 ⓓ · 카탈로그 main 기준 지디 261223 — 깃발 켬(dstdApply.FAMILY.frame) = Appearance 슬라이더 있음(카탈로그 main 2.0.0 · 현빈 261223 import) · 깃발 끔 = 옛 단언 slider:false */
  const famOn = await page.evaluate(() => !!window.dstdApply?.FAMILY?.frame);
  expect(o).toEqual({ slider: famOn, inPart: true, label: ['Opacity', 'Corner radius'], eye: ['true', true], corners: [null, false, true], clip: true });   // ★기대 바뀜(표준 Appearance 7-3 모서리 따로 GO 261125 · 보류 표식 걷음 = 산 단추 · 네 칸 라벨은 숨은 줄에 · 탑 워커 261127) · ★기대 바뀜(S0 362 · 079809ec6): 네 칸 라벨 글(Top left…) 걷힘 — 아이콘만 · 이름은 aria-label(S0-7 std0914-s0 이 잼) → 라벨 글 두 개만 남음
  expect(errs).toEqual([]);
});

/* ★기대 바뀜(우측패널 #246 T2-15510-18 · typo caef223f5 · 지디 «고침과 부딪힌 옛 핀 = 시험 손 갈음 · 지움 0» 261215): 프레임 radius 상한 80 고정 → 에셋과 같은 assetRadiusMax(폭, 높이)
 *   옛 «200 → 80 잘림» → 기본 프레임(그려진 796×520 · 짧은 변 520) 상한 = 260 ⇒ «200 = 200 그대로» + «999 → 260 으로 잘림»(잘림 뜻 그대로 · 값만 새 상한) */
test('AS2 frame 모서리 숫자 칸 — 20 → dataset.radius 20 · borderRadius 20px · 이력 1 · 200 그대로 · 999 → 저장 999(자름 0 · 지디 ⓒ) · 그림 반경 = 짧은 변 반', async ({ page }) => {
  const errs = await frameScene(page);
  await page.evaluate(() => { window.__ph = 0; const o = window.pushHistory; window.pushHistory = (...a) => { window.__ph++; return o?.(...a); }; });
  await setNum(page, 20);
  expect(await frameEl(page)).toEqual({ r: '20', css: '20px' });
  expect(await page.evaluate(() => window.__ph)).toBe(1);
  const cap = await page.evaluate(() => { const f = document.querySelector('#canvas .frame-block.selected') || window._activeFrame; return { size: [f?.offsetWidth, f?.offsetHeight], cap: window.assetRadiusMax?.(f?.offsetWidth, f?.offsetHeight) ?? null }; });
  expect(cap.cap, `[전제] 기본 프레임 상한 assetRadiusMax(폭, 높이) = 260(그려진 크기 ${cap.size.join('×')} · 짧은 변 520 의 반)`).toBe(260);
  await setNum(page, 200);
  expect([await page.inputValue('#ss-radius-num'), (await frameEl(page)).r], '200 = 상한 260 안 → 그대로').toEqual(['200', '200']);
  await setNum(page, 999);
  /* #307 ↔ #246 지디 ⓒ 기대 갈음(탑 261216 · s0fill fce8426e6 · 165899445 «260 잘림» 갈음): 쳐 넣는 값·저장 = 상한 0 · 그림은 CSS 가 짧은 변 반에서 멈춤 */
  expect([await page.inputValue('#ss-radius-num'), (await frameEl(page)).r], '999 → 저장 999(자름 0 · ⓒ)').toEqual(['999', '999']);
  /* 그림 반경 = 짧은 변 반 «끼워» 잼(네갭 261216): 모서리 원 반경 R 이면 대각 점 a·(1,1) 은 a < R(1−1/√2)≈0.293R 일 때 밖 · R = s/2 → 문턱 0.146s
     ⇒ 0.14s = 밖 · 0.16s = 안 · [양성대조] 반경을 0.4s 로 잠깐 바꾸면 문턱 0.117s → 0.14s 도 안(이 자가 R = s/2 와 0.4s 를 가른다) */
  const probe = (tmpR) => page.evaluate((tmpR) => { const f = document.querySelector('#canvas .frame-block.selected'); f.scrollIntoView({ block: 'center' });
    const keep = f.style.borderRadius; const r0 = f.getBoundingClientRect(), s = Math.min(r0.width, r0.height); if (tmpR) f.style.borderRadius = Math.round(tmpR * s) + 'px';
    const r = f.getBoundingClientRect(); const at = (k) => { const e = document.elementFromPoint(r.left + s * k, r.top + s * k); return !!e && (e === f || f.contains(e)); };
    const out = { a14: at(0.14), a16: at(0.16) }; if (tmpR) f.style.borderRadius = keep; return out; }, tmpR);
  expect(await probe(0.4), '[양성대조] 반경 0.4·s(짧은 변 반 아님) = 0.14s 점도 안 → 아래 자가 가름').toEqual({ a14: true, a16: true });
  expect(await probe(null), '그림 반경 = 짧은 변 반(CSS 멈춤) · 0.14s 밖 · 0.16s 안').toEqual({ a14: false, a16: true });
  expect(errs).toEqual([]);
});

test('AS3 frame 모서리 라벨 끌기 — 아이콘을 오른쪽으로 15px 끌면 +15 · 놓을 때 이력 1(슬라이더 대신)', async ({ page }) => {
  const errs = await frameScene(page);
  await setNum(page, 10);
  await page.evaluate(() => { window.__ph = 0; const o = window.pushHistory; window.pushHistory = (...a) => { window.__ph++; return o?.(...a); }; });
  const h = page.locator('#ss-radius-num-scrub');
  await expect(h).toHaveCount(1);
  const b = await h.boundingBox();
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
  await page.mouse.down();
  await page.mouse.move(b.x + b.width / 2 + 15, b.y + b.height / 2, { steps: 5 });
  await page.mouse.up();
  await expect.poll(() => frameEl(page)).toEqual({ r: '25', css: '25px' });
  expect([await page.inputValue('#ss-radius-num'), await page.evaluate(() => window.__ph)]).toEqual(['25', 1]);
  expect(errs).toEqual([]);
});

/* ── A2 — dataset.radius 무리(겹침 없는 넷 먼저 · 지디 261124): modal · banner02 · canvas(card) · innercard ── */
async function blockScene(page, add, numId) {
  await page.setViewportSize({ width: 1700, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async (add) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); window.deselectAll?.(); window.selectSection?.(sec);
    (0, eval)(add);
  }, add);
  if (numId !== 'canvas') await expect(page.locator('#' + numId)).toHaveCount(1);   // 'canvas' = 칸은 뒤 단계(타입 바꿈 등)에서 선다
  return errs;
}
for (const [name, add, cls, pfx, numId, max] of [
  ['modal', 'window.addModalBlock({})', 'modal-block', 'mdl', 'mdl-radius-number', 60],
  ['banner02', 'window.addBanner02Block()', 'banner02-block', 'bn2', 'bn2-radius-num', 60],
  ['canvas', "window.addCanvasBlock(); { const b = [...document.querySelectorAll('#canvas .canvas-block')].pop(); delete b.dataset.cardMode; window.showCanvasProperties(b); }", 'canvas-block', 'cvb', 'cvb-radius-number', 60],   // 새 카드 = simple 꼴(심플카드 패널 · ⑵) → 옛 카드 패널(prop-canvas)은 cardMode 없을 때
  ['innercard', 'window.addInnerCardBlock()', 'innercard-block', 'icd', 'icd-radius-number', 60],
  /* ⑵ — 태양 F6-2b(1e30279c2) 뒤 · 줄 통보 261124 */
  ['coupon', 'window.addCouponBlock()', 'coupon-block', 'cpn', 'cpn-radius-number', 60],
  ['simple-card', 'window.addCanvasBlock()', 'canvas-block', 'cvb', 'cvb-radius-number', 60],   // 새 카드 = simple 꼴(심플카드 패널)
  ['comparison', 'window.addComparisonBlock()', 'comparison-block', 'cmp', 'cmp-rad-num', 40],
  ['chat', 'window.addChatBlock()', 'chat-block', 'chb', 'chb-radius', 400],
]) {
  test(`AS4 ${name} Appearance = 표준 꼴 + 숫자 칸 → dataset.radius · 라벨 끌기 · 이력(change 1 · 끌기 1)`, async ({ page }) => {
    const errs = await blockScene(page, add, numId);
    const part = await page.evaluate(([numId, pfx]) => {
      const sec = document.querySelector('#panel-right .prop-section[data-sec="appearance"]');
      return { slider: !!sec?.querySelector('input[type=range]'), inPart: !!(document.getElementById(numId)?.closest('[data-field="appearance-radius"]') && document.getElementById(numId).closest('.prop-section[data-sec="appearance"]')),   /* ★기대 바뀜(dstd 표준 절 켬 85aabc7a7) — 옛 부품 꼴 대신 Appearance 절 안 Corner radius 칸 */
        eye: document.querySelector(`#panel-right .prop-sec-head #${pfx}-app-eye`)?.getAttribute('aria-disabled'), corners: document.getElementById(`${pfx}-corners`)?.getAttribute('aria-disabled') };
    }, [numId, pfx]);
    expect(part).toEqual({ slider: false, inPart: true, eye: 'true', corners: null });   // ★기대 바뀜(표준 Appearance 7-3 모서리 따로 GO 261125 · 보류 표식 걷음 = 산 단추 · 탑 워커 261127)
    const blockR = () => page.evaluate((cls) => [...document.querySelectorAll('#canvas .' + cls)].pop()?.dataset.radius ?? null, cls);
    await page.evaluate(() => { window.__ph = 0; const o = window.pushHistory; window.pushHistory = (...a) => { window.__ph++; return o?.(...a); }; });
    await page.evaluate((id) => { const n = document.getElementById(id); n.value = '20'; n.dispatchEvent(new Event('input', { bubbles: true })); n.dispatchEvent(new Event('change', { bubbles: true })); }, numId);
    await expect.poll(blockR).toBe('20');
    const h = page.locator(`#${numId}-scrub`); await h.scrollIntoViewIfNeeded(); const b = await h.boundingBox();   // 긴 패널(비교·챗)은 절이 화면 아래 — 사람처럼 굴려서 잡는다
    await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await page.mouse.down();
    await page.mouse.move(b.x + b.width / 2 + 7, b.y + b.height / 2, { steps: 4 }); await page.mouse.up();
    await expect.poll(blockR).toBe('27');
    expect([await page.inputValue('#' + numId), await page.evaluate(() => window.__ph)]).toEqual(['27', 2]);
    await page.evaluate((id) => { const n = document.getElementById(id); n.value = '999'; n.dispatchEvent(new Event('input', { bubbles: true })); n.dispatchEvent(new Event('change', { bubbles: true })); }, numId);
    await expect.poll(blockR).toBe(String(max));
    expect(errs).toEqual([]);
  });
}

/* ── AS5(지디 261124 확인): 옛 «change 때만 적용»이던 넷(modal · canvas · innercard · coupon)이 input 즉시가 됐다 —
 *   키를 여러 번 쳐도(input 여러 번) 이력은 «편집 한 번 = 한 칸»(change 때 1) · ⌘Z 한 번 = 그 편집 전 값 · 라벨 끌기 한 번도 ⌘Z 한 번. */
for (const [name, add, cls, numId] of [
  ['modal', 'window.addModalBlock({})', 'modal-block', 'mdl-radius-number'],
  ['canvas', "window.addCanvasBlock(); { const b = [...document.querySelectorAll('#canvas .canvas-block')].pop(); delete b.dataset.cardMode; window.showCanvasProperties(b); }", 'canvas-block', 'cvb-radius-number'],
  ['innercard', 'window.addInnerCardBlock()', 'innercard-block', 'icd-radius-number'],
  ['coupon', 'window.addCouponBlock()', 'coupon-block', 'cpn-radius-number'],
]) {
  test(`AS5 ${name} 숫자 칸 키 «3·5» 두 번 + Tab = 이력 1 · ⌘Z 1 = 편집 전 · 라벨 끌기 1 → ⌘Z 1 = 끌기 전`, async ({ page }) => {
    const errs = await blockScene(page, add, numId);
    const blockR = () => page.evaluate((cls) => [...document.querySelectorAll('#canvas .' + cls)].pop()?.dataset.radius ?? null, cls);
    const r0 = await blockR();
    await page.evaluate(() => { window.__ph = 0; const o = window.pushHistory; window.pushHistory = (...a) => { window.__ph++; return o?.(...a); }; });
    const n = page.locator('#' + numId); await n.scrollIntoViewIfNeeded();
    await n.click(); await page.keyboard.press('ControlOrMeta+A'); await page.keyboard.type('35'); await page.keyboard.press('Tab');
    await expect.poll(blockR).toBe('35');
    expect(await page.evaluate(() => window.__ph), '★키 두 번 = 이력 한 칸(input 마다 쌓이면 ⌘Z 가 글자로 끊긴다)').toBe(1);
    await page.evaluate(() => window.undo());
    await expect.poll(blockR, '★⌘Z 한 번 = 편집 전 값').toBe(r0);
    await page.evaluate(() => window.redo());
    await expect.poll(blockR).toBe('35');
    const h = page.locator(`#${numId}-scrub`); await h.scrollIntoViewIfNeeded(); const b = await h.boundingBox();
    await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await page.mouse.down();
    await page.mouse.move(b.x + b.width / 2 + 6, b.y + b.height / 2, { steps: 6 }); await page.mouse.up();
    await expect.poll(blockR).toBe('41');
    expect(await page.evaluate(() => window.__ph), '★끌기 6 틱 = 이력 한 칸').toBe(2);
    await page.evaluate(() => window.undo());
    await expect.poll(blockR, '★⌘Z 한 번 = 끌기 전 값').toBe('35');
    expect(errs).toEqual([]);
  });
}

test('AS6 simple-card «이미지 모양» = Content 절(★기대 바뀜 327 · 지디·탑 261201 — 옛 = Appearance 표준 줄 «아래» 슬롯 · 지디 261124 (가))', async ({ page }) => {
  const errs = await blockScene(page, 'window.addCanvasBlock()', 'cvb-radius-number');
  const o = await page.evaluate(() => { const shape = document.getElementById('cvb-img-shape-group');
    return { sec: shape?.closest('.prop-section[data-sec]')?.dataset.sec ?? null, inApp: !!shape?.closest('[data-sec="appearance"]') }; });
  expect(o).toEqual({ sec: 'content', inApp: false });
  expect(errs).toEqual([]);
});

/* ── A3 — 키가 다른 자리(지디 261124 GO · asset·sticker·grid 는 태양 줄 대조 «겹침 0» 뒤): 숫자 칸 → 그 키 · 라벨 끌기 · 슬라이더 0 ──
 *   row(자식 카드 일괄)는 옛 card-block 자식에만 칸이 서서(지금 만드는 입구 0) 이 표에 없다 — 표적 DOM·유닛이 마크업/배선만 본다. */
const A3 = [
  { name: 'asset', numId: 'asset-r-number', eye: 'asset-app-eye', add: 'window.addAssetBlock()',
    read: "[...document.querySelectorAll('#canvas .asset-block')].pop()?.style.borderRadius ?? null", want: (v) => v + 'px' },
  { name: 'text-tag', numId: 'label-radius-number', eye: 'label-app-eye', add: "window.addTextBlock('body')",
    after: async (page) => { await page.evaluate(() => window.selectBlock([...document.querySelectorAll('#canvas .text-block')].pop().id)); await pickTextKind(page, 'tb-label'); },
    read: "document.querySelector('#canvas .tb-label')?.style.borderRadius ?? null", want: (v) => v + 'px' },
  { name: 'label-group', numId: 'lg-item-radius-number', eye: 'lg-item-app-eye', add: "window.addLabelGroupBlock(); { const b = [...document.querySelectorAll('#canvas .label-group-block')].pop(); window.showLabelGroupProperties(b, b.querySelector('.label-item')); }",
    read: "[...document.querySelectorAll('#canvas .label-group-block')].pop()?.querySelector('.label-item')?.dataset.radius ?? null", want: (v) => String(v) },
  { name: 'radial(둥근 칸)', numId: 'rdl-cellradius-number', eye: 'rdl-app-eye', add: "window.addRadialBlock(); { const b = [...document.querySelectorAll('#canvas .radial-block')].pop(); b.dataset.cellShape = 'round'; window.renderRadialBlock?.(b); window.showRadialProperties(b); }",
    read: "[...document.querySelectorAll('#canvas .radial-block')].pop()?.dataset.cellRadius ?? null", want: (v) => String(v) },
  { name: 'sticker(글)', numId: 'stk-t-radius-num', eye: 'stk-t-app-eye', add: "window.addStickerBlock({ shape: 'text' })",
    read: "[...document.querySelectorAll('#canvas .sticker-block')].pop()?.dataset.cornerRadius ?? null", want: (v) => String(v) },
  { name: 'grid 블럭 배경', numId: 'grd-bbg-radius-num', eye: null, add: "window.addGridBlock(); { const g = [...document.querySelectorAll('#canvas .grid-block')].pop(); window.updateGridBlock(g.id, { blockBg: { on: true, color: '#ff0000' } }); window.showGridProperties(g); }",
    read: "[...document.querySelectorAll('#canvas .grid-block')].pop()?.dataset.blockBgRadius ?? null", want: (v) => String(v) },
];
for (const c of A3) {
  test(`AS7 ${c.name} — 표준 꼴(슬라이더 0 · 칸 = 부품 안${c.eye ? ' · 머리 눈 보류 표식' : ''}) · 숫자 20 → 그 키 · 라벨 끌기 +5`, async ({ page }) => {
    const errs = await blockScene(page, c.add, c.after ? 'canvas' : c.numId);
    if (c.after) { await c.after(page); await expect(page.locator('#' + c.numId)).toHaveCount(1); }
    const part = await page.evaluate(([numId, eye]) => { const n = document.getElementById(numId), sec = n?.closest('.prop-section');
      return { slider: !!n?.closest('[data-part="appearance"]')?.parentElement?.querySelector(':scope > .prop-row input[type=range][id*="radius"], :scope > .prop-row input[type=range][id*="-r-"]') || !!sec?.querySelector('input[type=range][id*="radius"]'),
        inPart: !!(n?.closest('[data-field="appearance-radius"]') && n.closest('.prop-section[data-sec="appearance"]')), eye: eye ? document.getElementById(eye)?.getAttribute('aria-disabled') ?? null : 'n/a' }; }, [c.numId, c.eye]);
    expect(part).toEqual({ slider: false, inPart: true, eye: c.eye ? 'true' : 'n/a' });   /* ★기대 바뀜(dstd 표준 절 켬 85aabc7a7) — inPart = Appearance 절 안 Corner radius 칸(옛 부품 꼴 아님) */
    const read = () => page.evaluate((x) => (0, eval)(x), c.read);
    await page.evaluate((id) => { const n = document.getElementById(id); n.value = '20'; n.dispatchEvent(new Event('input', { bubbles: true })); n.dispatchEvent(new Event('change', { bubbles: true })); }, c.numId);
    await expect.poll(read).toBe(c.want(20));
    const h = page.locator(`#${c.numId}-scrub`); await h.scrollIntoViewIfNeeded(); const b = await h.boundingBox();
    await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await page.mouse.down();
    await page.mouse.move(b.x + b.width / 2 + 5, b.y + b.height / 2, { steps: 5 }); await page.mouse.up();
    await expect.poll(read).toBe(c.want(25));
    expect(errs).toEqual([]);
  });
}

/* ── A3 annotation(지디 261124 (가)): 표준 R = 치수선 라벨 모서리(부품) · 라벨 그림 라운드 = 아래 슬롯 «숫자 + 라벨 끌기»(끝 단추 없음) ── */
async function annotScene(page, opts) {
  await page.setViewportSize({ width: 1700, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async (opts) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection();
    const b = window.makeAnnotationBlock(opts); b.id = 'anA'; sec.querySelector('.section-inner').appendChild(b);
    window.showAnnotationProperties(b);
  }, opts);
  return errs;
}
test('AS8 annotation 치수선 — 라벨 모서리 = 부품(머리 눈 · 끝 모서리 단추) · 20 → labelRadius · 끌기 +5', async ({ page }) => {
  const errs = await annotScene(page, { points: [[200, 160], [500, 160]], text: '수치입력', annotKind: 'dim', dimOffset: 60 });
  await expect(page.locator('#annot-label-radius-num')).toHaveCount(1);
  expect(await page.evaluate(() => ({ part: !!document.getElementById('annot-label-radius-num').closest('[data-part="appearance"] [data-field="appearance-radius"]'),
    slider: !!document.querySelector('#panel-right .prop-section[data-sec="appearance"] input[type=range]'), eye: document.getElementById('annot-app-eye')?.getAttribute('aria-disabled'), corners: !!document.getElementById('annot-label-corners') })))
    .toEqual({ part: true, slider: false, eye: 'true', corners: true });
  const R = () => page.evaluate(() => document.getElementById('anA').dataset.labelRadius ?? null);
  await page.evaluate(() => { const n = document.getElementById('annot-label-radius-num'); n.value = '20'; n.dispatchEvent(new Event('input', { bubbles: true })); n.dispatchEvent(new Event('change', { bubbles: true })); });
  await expect.poll(R).toBe('20');
  const h = page.locator('#annot-label-radius-num-scrub'); await h.scrollIntoViewIfNeeded(); const b = await h.boundingBox();
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await page.mouse.down(); await page.mouse.move(b.x + b.width / 2 + 5, b.y + b.height / 2, { steps: 5 }); await page.mouse.up();
  await expect.poll(R).toBe('25');
  expect(errs).toEqual([]);
});
test('AS8b annotation 그림 라벨 — «그림 라운드» = 아래 슬롯 한 줄(숫자 + 끌기 · 끝 단추 없음 · 부품 칸 아님) · 20 → labelImageRadius · 끌기 +5', async ({ page }) => {
  const errs = await annotScene(page, { points: [[20, 20], [160, 90]], text: 'APA', labelMode: 'image', labelImageSrc: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=' });
  await expect(page.locator('#annot-img-radius-num')).toHaveCount(1);
  expect(await page.evaluate(() => { const n = document.getElementById('annot-img-radius-num'), row = n.closest('.ui-app-slot');
    return { slot: row?.dataset.slotKind ?? null, label: row?.querySelector('.prop-label')?.textContent, endBtn: !!row?.querySelector('.prop-chain-btn'), inStd: !!n.closest('[data-field="appearance-radius"]'), slider: !!document.querySelector('#panel-right .prop-section[data-sec="appearance"] input[type=range]') }; }))
    .toEqual({ slot: 'image-radius', label: '그림 라운드', endBtn: false, inStd: false, slider: false });
  const R = () => page.evaluate(() => document.getElementById('anA').dataset.labelImageRadius ?? null);
  await page.evaluate(() => { const n = document.getElementById('annot-img-radius-num'); n.value = '20'; n.dispatchEvent(new Event('input', { bubbles: true })); n.dispatchEvent(new Event('change', { bubbles: true })); });
  await expect.poll(R).toBe('20');
  const h = page.locator('#annot-img-radius-num-scrub'); await h.scrollIntoViewIfNeeded(); const b = await h.boundingBox();
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await page.mouse.down(); await page.mouse.move(b.x + b.width / 2 + 5, b.y + b.height / 2, { steps: 5 }); await page.mouse.up();
  await expect.poll(R).toBe('25');
  expect(errs).toEqual([]);
});

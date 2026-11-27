/* corners-individual.dom.spec.js — 모서리 따로(Individual corners · 7-3 · 현빈 261125 14:53 GO «둥글기 있는 블럭 전 17곳») · 몸 12
 *   지디 규칙 ① 네 키는 «따로» 켰을 때만 · 끄면 지움(옛 문서 바이트 그대로) ② 켰을 때 한 값 칸 = 넷 다르면 Mixed · 끌 때 = max(FigCraft radius_of)
 * 자리마다:
 *   K0 단추 산다(aria-disabled 없음) · 켰다 바로 끄면 serializeProject 바이트 그대로(①)
 *   K1 켬 → 네 칸 0/10/20/30 → 저장(dataset 네 키 · style 블럭은 새 키 0) · 한 값 칸 Mixed · 그림(라이브 DOM 어딘가 계산값 [0,10,20,30] · 쿠폰 = SVG 가 바뀜)
 *   K2 내보내기 셋 — PNG 길(prepareCloneForCapture 클론 계산값) · HTML 길(exportHTMLFile 글에 네 값) · Figma JSON(buildFigmaExportJSON corners [0,10,20,30] · 래스터 블럭은 기록만)
 *   K3 끔 → 네 키 0 · 한 값 = 30(max) · 그림 넷 다 30
 * 빨강 기대: 8d2c01160(고치기 전) = 단추가 보류 표식(aria-disabled) ⇒ K0 부터 빨강. */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

const Q = [0, 10, 20, 30];
/* [이름, 만들기(in-page · 블럭 돌려줌), 한 값 칸 id, 단추 접두, 저장 꼴('ds:키' | 'style'), Figma JSON 네 값 실리나] */
const SITES = [
  ['frame',       () => { window.addFrameBlock(); return [...document.querySelectorAll('#canvas .frame-block:not([data-text-frame])')].pop(); }, 'ss-radius-num', 'ss', 'ds:radius', true],
  ['asset',       () => { window.addAssetBlock(); return [...document.querySelectorAll('#canvas .asset-block')].pop(); }, 'asset-r-number', 'asset', 'style', true],
  ['coupon',      () => { window.addCouponBlock(); return [...document.querySelectorAll('#canvas .coupon-block')].pop(); }, 'cpn-radius-number', 'cpn', 'ds:radius', false],
  ['comparison',  () => { window.addComparisonBlock(); return [...document.querySelectorAll('#canvas .comparison-block')].pop(); }, 'cmp-rad-num', 'cmp', 'ds:radius', true],
  ['modal',       () => { window.addModalBlock(); return [...document.querySelectorAll('#canvas .modal-block')].pop(); }, 'mdl-radius-number', 'mdl', 'ds:radius', true],
  ['chat',        () => { window.addChatBlock({ messages: [{ text: 'm1', align: 'left' }, { text: 'm2', align: 'right' }] }); return [...document.querySelectorAll('#canvas .chat-block')].pop(); }, 'chb-radius', 'chb', 'ds:radius', true],
  ['innercard',   () => { window.addInnerCardBlock(); return [...document.querySelectorAll('#canvas .innercard-block')].pop(); }, 'icd-radius-number', 'icd', 'ds:radius', true],
  ['banner02',    () => { window.addBanner02Block(); return [...document.querySelectorAll('#canvas .banner02-block')].pop(); }, 'bn2-radius-num', 'bn2', 'ds:radius', true],
  ['canvas',      () => { window.addCanvasBlock(); return [...document.querySelectorAll('#canvas .canvas-block')].pop(); }, 'cvb-radius-number', 'cvb', 'ds:radius', true],
  ['simple-card', () => { window.addCanvasBlock(); const b = [...document.querySelectorAll('#canvas .canvas-block')].pop(); b.dataset.cardMode = 'simple'; window.renderCanvas(b); return b; }, 'cvb-radius-number', 'cvb', 'ds:radius', true],
  ['sticker-text', () => { window.addStickerBlock({ shape: 'text' }); return [...document.querySelectorAll('#canvas .sticker-block')].pop(); }, 'stk-t-radius-num', 'stk-t', 'ds:cornerRadius', false],
  ['label',       () => { window.addTextBlock('label'); return [...document.querySelectorAll('#canvas .text-block')].pop(); }, 'label-radius-number', 'label', 'style', true],
];

async function scene(page, make) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async (src) => {
    window.confirm = () => true;
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec);
    const b = (0, eval)(`(${src})`)(); b.id = b.id || 'crB'; window.__crB = b.id;
    window.selectBlock(b.id);
  }, make.toString());
  return errs;
}
const set = (page, id, v) => page.evaluate(([id, v]) => { const n = document.getElementById(id); n.value = String(v); n.dispatchEvent(new Event('input', { bubbles: true })); n.dispatchEvent(new Event('change', { bubbles: true })); }, [id, v]);
/* 라이브(또는 root) 안 어딘가 계산값 네 모서리가 want 인 요소가 있나 */
const hasCorners = (page, want, rootExpr = 'document.getElementById(window.__crB)') => page.evaluate(([want, rootExpr]) => {
  const root = (0, eval)(rootExpr); if (!root) return false;
  const P = ['borderTopLeftRadius', 'borderTopRightRadius', 'borderBottomRightRadius', 'borderBottomLeftRadius'];
  return [root, ...root.querySelectorAll('*')].some((e) => { const cs = getComputedStyle(e); return P.every((p, i) => parseFloat(cs[p]) === want[i]); });
}, [want, rootExpr]);
const blockOf = (page) => page.evaluate(() => { const b = document.getElementById(window.__crB);
  const ds = { ...b.dataset }; const lbl = b.classList.contains('text-block') ? b.querySelector('[class^="tb-"]') : b; return { ds, style: lbl.getAttribute('style') || '', svg: b.querySelector('svg')?.outerHTML || '' }; });

for (const [name, make, numId, prefix, store, figma] of SITES) {
  /* 쿠폰 = 그림 생성기가 시안 바이트 정본(coupon-path SRC)이라 네 값 그림은 보류 — 지디 결정 전 · 단추·저장·끔은 같은 잣대로 돌되 그림·PNG·HTML 은 건너뜀 */
  test(`몸 ${name} — 모서리 따로 켬/네 칸/내보내기 셋/끔`, async ({ page }) => {
    const errs = await scene(page, make);
    const btn = page.locator(`#${prefix}-corners`);
    await expect(btn, `[전제] ${name} 모서리 따로 단추`).toHaveCount(1);
    expect(await btn.getAttribute('aria-disabled'), 'K0 ★단추 산다(보류 표식 아님)').toBeNull();
    /* K0 ① 켰다 바로 끄면 문서 바이트 그대로 */
    const s0 = await page.evaluate(() => window.serializeProject());
    await btn.evaluate((b) => b.click()); await btn.evaluate((b) => b.click());
    const s0b = await page.evaluate(() => window.serializeProject());
    const near = (t, i) => t.split(/(?=[<,{])/).filter((part, k, all) => { const at = all.slice(0, k).join('').length; return at > i - 200 && at < i + 200; }).join('');   // 다른 곳 둘레 토막(고정 창 아님)
    if (s0b !== s0) { let i = 0; while (i < s0.length && s0[i] === s0b[i]) i++;
      require('fs').appendFileSync(process.env.CR_OUT || '/tmp/corners-k0.txt', `[${name}] K0 diff @${i} 옛 «${near(s0, i)}» 새 «${near(s0b, i)}»\n`); }
    expect(s0b === s0, 'K0 ★켬→끔 = serializeProject 바이트 그대로').toBe(true);
    /* K1 켬 → 네 칸 */
    const svg0 = (await blockOf(page)).svg;
    await btn.evaluate((b) => b.click());
    await expect(btn).toHaveAttribute('aria-pressed', 'true');
    for (const [t, v] of [['tl', 0], ['tr', 10], ['br', 20], ['bl', 30]]) await set(page, `${numId}-${t}`, v);
    const st = await blockOf(page);
    if (store.startsWith('ds:')) {
      const k = store.slice(3);
      expect(['Tl', 'Tr', 'Br', 'Bl'].map((t) => st.ds[k + t]), `K1 저장 dataset ${k}Tl…`).toEqual(Q.map(String));
    } else {
      expect(Object.keys(st.ds).filter((k) => /Radius?(Tl|Tr|Br|Bl)$/.test(k)), 'K1 style 블럭 = 새 dataset 키 0').toEqual([]);
    }
    expect(await page.inputValue(`#${numId}`), 'K1 한 값 칸 = Mixed(빈 값)').toBe('');
    expect(await page.getAttribute(`#${numId}`, 'placeholder')).toBe('Mixed');
    if (name === 'coupon') expect(st.svg !== svg0, 'K1 쿠폰 SVG 가 바뀜').toBe(true);
    else expect(await hasCorners(page, Q), 'K1 ★그림 — 계산값 [0,10,20,30]').toBe(true);
    /* K2 내보내기 셋 */
    const png = await page.evaluate(async () => {
      const m = await import('./js/io/export-image.js'); const sec = document.getElementById(window.__crB).closest('.section-block');
      const clone = await m.prepareCloneForCapture(sec, Math.round(sec.offsetWidth), !!m.isNativeCapture?.());
      window.__crCloneRoot = clone; const e = clone.querySelector('#' + CSS.escape(window.__crB)); window.__crClone = e; return !!e;
    });
    const pngOk = name === 'coupon' || (png && await hasCorners(page, Q, 'window.__crClone'));
    await page.evaluate(() => window.__crCloneRoot?.remove?.());
    expect(pngOk, 'K2 PNG 길 클론 계산값').toBe(true);
    const html = await page.evaluate(async () => {
      const got = []; const oc = URL.createObjectURL.bind(URL); URL.createObjectURL = (b) => { got.push(b); return oc(b); };
      const ck = HTMLAnchorElement.prototype.click; HTMLAnchorElement.prototype.click = function () {};
      try { await (window.__admin._forceState({ ok: true, isAdmin: true }), window.exportHTMLFile()); for (let i = 0; i < 100 && !got.length; i++) await new Promise((r) => setTimeout(r, 50)); return got[0] ? await got[0].text() : ''; }   // ★기대 바뀜(train-k15 HTML-EXPORT-ADMIN-ONLY-01 = 관리자만 · block-opacity spec 꼴 · 탑 워커 261127)
      finally { URL.createObjectURL = oc; HTMLAnchorElement.prototype.click = ck; }
    });
    if (name === 'coupon') expect(html.length > 0, 'K2 HTML 나옴').toBe(true);
    else expect(/0px 10px 20px 30px|border-top-left-radius: ?0px/.test(html), 'K2 HTML 글에 네 값').toBe(true);
    const fj = await page.evaluate(async () => JSON.stringify(await window.buildFigmaExportJSON(null)));
    const fOk = fj.includes('"corners":[0,10,20,30]');
    console.log(`[${name}] Figma JSON corners ${fOk ? '실림' : '없음(래스터/svg)'}`);
    if (figma) expect(fOk, 'K2 Figma JSON corners').toBe(true);
    /* K3 끔 → max 로 접힘 · 네 키 0 */
    await btn.evaluate((b) => b.click());
    await expect(btn).toHaveAttribute('aria-pressed', 'false');
    const st3 = await blockOf(page);
    expect(Object.keys(st3.ds).filter((k) => /(Tl|Tr|Br|Bl)$/.test(k)), 'K3 ★끄면 네 키 지움').toEqual([]);
    expect(await page.inputValue(`#${numId}`), 'K3 한 값 = max 30').toBe('30');
    if (name !== 'coupon') expect(await hasCorners(page, [30, 30, 30, 30]), 'K3 그림 넷 다 30').toBe(true);
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}

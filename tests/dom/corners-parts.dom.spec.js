/* corners-parts.dom.spec.js — 모서리 따로(7-3 · 현빈 261125 14:53 GO «전 17곳») · 부위 5(지디 «몸 12 다음 커밋»)
 *   13 행 자식(여럿 · 규칙③ 모서리마다 Mixed) · 14 그리드 블럭 바탕 · 15 라벨그룹 태그 · 16 방사 둥근 칸 · 17 치수선 라벨
 *   잣대 = corners-individual 과 같다(K0 켬→끔 바이트 · K1 네 칸/저장/Mixed/그림 · K2 PNG·HTML·Figma · K3 끔 = max · 키 0).
 *   부위는 Figma 에서 래스터/svg 인 것이 많아 Figma JSON 은 실리는 것(15 라벨그룹 태그)만 단언 · 나머지 기록.
 * 빨강 기대: 7aa04d368(몸 12 까지) = 부위 단추가 보류 표식(aria-disabled) ⇒ K0 부터 빨강. */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

const Q = [0, 10, 20, 30];
/* [이름, 만들기(in-page · 패널까지 열고 {root 그림 찾을 곳, store 키 가진 요소} 의 id 를 돌려줌), 한 값 칸 id, 단추 접두, 'ds:키', Figma JSON 단언] */
const SITES = [
  ['row-child', () => { const sec = document.querySelector('#canvas .section-block .section-inner');   /* 행 자식 R = «자식이 다 card-block» 일 때만(prop-row allCards · 옛 카드 저장본) */
      sec.insertAdjacentHTML('beforeend', '<div class="row" id="crRow" data-layout="flex"><div class="col"><div class="card-block" id="crK0" data-radius="8" style="border-radius:8px;min-height:80px;background:#eee"></div></div><div class="col"><div class="card-block" id="crK1" data-radius="8" style="border-radius:8px;min-height:80px;background:#eee"></div></div></div>');
      const row = document.getElementById('crRow'); window.rebindAll?.(); window.showRowProperties(row); return { root: 'crRow', store: 'crK0' }; }, 'row-child-r-number', 'row-child', 'ds:radius', false],
  ['grid-bg', () => { const sec = document.querySelector('#canvas .section-block .section-inner');
      sec.insertAdjacentHTML('beforeend', '<div class="row" id="crGR" data-layout="stack"></div>');
      const { block: g } = window.makeGridBlock({ cols: [{ width: 1, lines: [{ type: 'body', text: 'A' }] }], rows: [{ height: 'auto' }] });
      g.id = 'crG'; g.dataset.blockBgOn = '1'; g.dataset.blockBgRadius = '8'; document.getElementById('crGR').appendChild(g); window.rebindAll?.(); window.renderGridBlock(g); window.applyGridBlockBg?.(g);
      window.deselectAll(); g.classList.add('selected'); window.showGridProperties(g); return { root: 'crG', store: 'crG' }; }, 'grd-bbg-radius-num', 'grd-bbg', 'ds:blockBgRadius', false],
  ['label-group-tag', () => { window.addLabelGroupBlock(); const b = [...document.querySelectorAll('#canvas .label-group-block')].pop(); b.id = 'crLG';
      const it = b.querySelector('.label-item, [data-radius], .lg-item') || b.firstElementChild; it.id = 'crLGI'; window.showLabelGroupProperties(b, it); return { root: 'crLG', store: 'crLGI' }; }, 'lg-item-radius-number', 'lg-item', 'ds:radius', true],
  ['radial-cell', () => { window.addRadialBlock(); const b = [...document.querySelectorAll('#canvas .radial-block')].pop(); b.id = 'crRD';
      b.dataset.cellShape = 'round'; b.dataset.marker = b.dataset.marker === 'dot' ? 'num' : (b.dataset.marker || ''); window.renderRadialBlock(b); window.showRadialProperties(b); return { root: 'crRD', store: 'crRD' }; }, 'rdl-cellradius-number', 'rdl', 'ds:cellRadius', false],
  ['annot-dim-label', () => { const sec = document.querySelector('#canvas .section-block .section-inner');
      const b = window.makeAnnotationBlock({ points: [[200, 160], [500, 160]], text: 'A', annotKind: 'dim' }); b.id = 'crAN'; sec.appendChild(b);
      window.showAnnotationProperties(b); return { root: 'crAN', store: 'crAN' }; }, 'annot-label-radius-num', 'annot-label', 'ds:labelRadius', false],
];

async function scene(page, make) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async (src) => {
    window.confirm = () => true;
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec);
    const o = (0, eval)(`(${src})`)(); window.__crB = o.root; window.__crS = o.store;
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
const blockOf = (page) => page.evaluate(() => { const b = document.getElementById(window.__crS); return { ds: { ...b.dataset }, style: b.getAttribute('style') || '', svg: '' }; });

for (const [name, make, numId, prefix, store, figma] of SITES) {
  test(`부위 ${name} — 모서리 따로 켬/네 칸/내보내기 셋/끔`, async ({ page }) => {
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
    expect(await hasCorners(page, Q), 'K1 ★그림 — 계산값 [0,10,20,30]').toBe(true);
    /* K2 내보내기 셋 */
    const png = await page.evaluate(async () => {
      const m = await import('./js/io/export-image.js'); const sec = document.getElementById(window.__crB).closest('.section-block');
      const clone = await m.prepareCloneForCapture(sec, Math.round(sec.offsetWidth), !!m.isNativeCapture?.());
      window.__crCloneRoot = clone; const e = clone.querySelector('#' + CSS.escape(window.__crB)); window.__crClone = e; return !!e;
    });
    const pngOk = !!(png && await hasCorners(page, Q, 'window.__crClone'));
    await page.evaluate(() => window.__crCloneRoot?.remove?.());
    expect(pngOk, 'K2 PNG 길 클론 계산값').toBe(true);
    const html = await page.evaluate(async () => {
      const got = []; const oc = URL.createObjectURL.bind(URL); URL.createObjectURL = (b) => { got.push(b); return oc(b); };
      const ck = HTMLAnchorElement.prototype.click; HTMLAnchorElement.prototype.click = function () {};
      try { await (window.__admin._forceState({ ok: true, isAdmin: true }), window.exportHTMLFile()); for (let i = 0; i < 100 && !got.length; i++) await new Promise((r) => setTimeout(r, 50)); return got[0] ? await got[0].text() : ''; }   // ★기대 바뀜(train-k15 HTML-EXPORT-ADMIN-ONLY-01 = 관리자만 · block-opacity spec 꼴 · 탑 워커 261127)
      finally { URL.createObjectURL = oc; HTMLAnchorElement.prototype.click = ck; }
    });
    expect(/0px 10px 20px 30px|border-top-left-radius: ?0px/.test(html), 'K2 HTML 글에 네 값').toBe(true);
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
    expect(await hasCorners(page, [30, 30, 30, 30]), 'K3 그림 넷 다 30').toBe(true);
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}

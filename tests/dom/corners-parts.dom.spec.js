/* corners-parts.dom.spec.js — 모서리 따로(7-3 · 현빈 261125 14:53 GO «전 17곳») · 부위 5(지디 «몸 12 다음 커밋»)
 *   13 행 자식(여럿 · 규칙③ 모서리마다 Mixed) · 14 그리드 블럭 바탕 · 15 라벨그룹 태그 · 16 방사 둥근 칸 · 17 치수선 라벨
 *   잣대 = corners-individual 과 같다(K0 켬→끔 바이트 · K1 네 칸/저장/Mixed/그림 · K2 PNG·HTML·Figma · K3 끔 = max · 키 0).
 *   부위는 Figma 에서 래스터/svg 인 것이 많아 Figma JSON 은 실리는 것(15 라벨그룹 태그)만 단언 · 나머지 기록.
 * 빨강 기대: 7aa04d368(몸 12 까지) = 부위 단추가 보류 표식(aria-disabled) ⇒ K0 부터 빨강.
 *   ★재현(열차 ba68d5a8a · 탑 261130): grid-bg 다시 빨강 — c21ec4145(B10) 가 모델 «모서리 끔 = undefined» 로 바꿔 Appearance 부품이 «모서리 없는 자리»로 읽고 단추 보류(K0) → 네 칸 없음(K4). A5(Fill ＋/−) 탓 아님(이 장면은 blockBgOn=1 로 칠 켬). */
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

/* K4 게이트(탑 W7 261127 · 가드 = 재현 아님) — 옛 문서(한 값 둥글기 12)
 *   ① 리로드(applyProjectData) 뒤 serializeProject 바이트 무변 ② 켬 = 네 칸 다 12(한 값 그대로 보임) ③ 한 칸(왼위)만 5 = 그 모서리만 [5,12,12,12] ④ ⌘Z 한 번 = 그 편집만 되돌림(넷 12) */
for (const [name, make, numId, prefix, store] of SITES) {
  test(`K4 ${name} — 옛 한 값 12 · 리로드 바이트 무변 · 켬 = 넷 12 · 왼위만 5 · ⌘Z`, async ({ page }) => {
    const errs = await scene(page, make);
    await set(page, numId, 12);   // 옛 한 값 길(따로 꺼짐)
    const s1 = await page.evaluate(() => window.serializeProject());
    const btn = page.locator(`#${prefix}-corners`);
    await btn.evaluate((b) => b.click());
    await expect(btn).toHaveAttribute('aria-pressed', 'true');
    expect(await Promise.all(['', '-tl', '-tr', '-br', '-bl'].map((t) => page.inputValue(`#${numId}${t}`))), 'K4② 켬 = 한 값 칸·네 칸 다 12').toEqual(['12', '12', '12', '12', '12']);
    await set(page, `${numId}-tl`, 5);
    const k = store.startsWith('ds:') ? store.slice(3) : null;
    const ds1 = (await blockOf(page)).ds;
    if (k) expect(['Tl', 'Tr', 'Br', 'Bl'].map((t) => ds1[k + t]), `K4③ ★왼위만 = ${k}Tl… [5,12,12,12]`).toEqual(['5', '12', '12', '12']);
    if (name !== 'coupon') expect(await hasCorners(page, [5, 12, 12, 12]), 'K4③ ★그림 = 왼위만 5').toBe(true);
    await page.evaluate(() => document.activeElement?.blur?.()); await page.keyboard.press('Meta+z');
    await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
    const ds2 = (await blockOf(page)).ds;
    if (k) expect(['Tl', 'Tr', 'Br', 'Bl'].map((t) => ds2[k + t]).filter((v) => v !== undefined && v !== '12'), 'K4④ ★⌘Z 한 번 = 왼위 5 되돌림').toEqual([]);
    if (name !== 'coupon') expect(await hasCorners(page, [5, 12, 12, 12]), 'K4④ ⌘Z 뒤 [5,12,12,12] 그림 없음').toBe(false);
    /* ① 옛 문서(s1 = 켜기 전) 열기 → 저장 바이트 무변 */
    /* 잣대 = 저장본 안 «그 블럭» 바이트(섹션 툴바 같은 앱 UI 는 열 때마다 새로 지어 모서리와 무관하게 다르다 — 수지 첫 판 17/17 이 @543 섹션 툴바에서만 갈림) */
    const [b1, b2] = await page.evaluate(async (s) => {
      const id = window.__crB, blk = (t) => { const out = []; const walk = (v) => { if (typeof v === 'string') { if (v.includes(id)) { const e = new DOMParser().parseFromString(v, 'text/html').getElementById(id); if (e) out.push(e.outerHTML); } } else if (v && typeof v === 'object') Object.values(v).forEach(walk); }; walk(JSON.parse(t).pages); return out.join('\n'); };
      window.deselectAll(); await window.applyProjectData(JSON.parse(s)); return [blk(s), blk(window.serializeProject())];
    }, s1);
    expect(b1.length > 0, 'K4① [전제] 저장본에서 그 블럭을 찾음').toBe(true);
    /* 모서리 밖 다시 그림 두 가지만 눈감음(수지 판: 글 스티커 = 섹션 크롭 --sec-clip 런타임 값 · 치수선 = svg 다시 지을 때 줄바꿈 — 둘 다 corners 손 0 코드 · e269312fb 와 같은 뿌리) · 모서리 키·값은 그대로 잰다 */
    const norm = (t) => t.replace(/ ?--sec-clip:[^;"]*;?/g, '').replace(/>\s+</g, '><');
    /* 치수선은 열 때 블럭을 통째 다시 짓는다(makeAnnotationBlock) — 라벨 style 이 CSSOM 꼴(«left: 350px; … rgb()») → 마크업 꼴(«left:350px;… #hex»)로 바뀜 = 모서리 밖 · 옛 판도 같음 · 그래서 바이트 대신 아래 모서리 키·값만 잰다 */
    if (name !== 'annot-dim-label') expect(norm(b2) === norm(b1), 'K4① ★옛 문서 열기 → 저장본 그 블럭 바이트 무변(위 둘 빼고)').toBe(true);
    const rk = (t) => (t.match(/data-[a-z-]*radius[a-z-]*="[^"]*"|border[a-z-]*radius:[^;"]*/g) || []).map((x) => x.replace(/\s/g, ''));   // 띄어쓰기만 뺌(CSSOM 꼴 ↔ 마크업 꼴)
    expect(rk(b2), 'K4① 모서리 키·값 그대로').toEqual(rk(b1));
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}

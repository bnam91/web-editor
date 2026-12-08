/* vector-outline-433.dom.spec.js — VECTOR-OUTLINE-STROKE-01(433 · 284 에서 나눔 · 지디 261206 판정 ①ⓐ ②ⓐ ③넣음) · 출발 = 네갭 vector-stroke-fx-284 S1~S15(외곽선 칸만 · S4 그림자 = 열차 vector-fx-284)
 * 키 data-vb-outline(색) · data-vb-outline-w(화면 px) · 없으면 옛 바이트 · data-svg 무변(그릴 때만).
 * 덧(태양): T1 ★늘인 벡터(손잡이 끌기 = data-stretch=1)도 외곽선 그대로 · 화면 굵기 같음(r4 ② · 말없이 사라짐 0)
 *          T2 ★Figma JSON — 외곽선 벡터 svgPad = m(굵기 반) · svg 상자 = w+2m · 외곽선 없는 벡터 = svgPad 키 0(옛 JSON)(r4 ①)
 *          T3 ★꺼진 채 색 바꿈 = 이력 0(r4 덜한 것) · T4 ★안쪽 <svg> · 뿌리 transform = ＋ 흐림(r4 덜한 것) · M1 ★MCP 읽기(getCanvasState) = 외곽선 두 키(있을 때만)
 * 길 = 진짜 클릭(벡터 고르기 · ＋ · 손잡이 끌기) · 장면 준비만 evaluate. ⛔고정 대기 0. */
const { test, expect } = require('@playwright/test');
const { addFx, fxAddKeys } = require('./_fx-add.js');
const { bootApp, waitZoomSettled } = require('./_root-harness.js');

const FILL_SVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M2 2h20v20H2z" fill="#000000"/></svg>';   // 칠만(선 없음)
const EDGE_SVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><rect x="0" y="0" width="24" height="24" fill="#000000"/></svg>';   // r1 ① 네 변에 닿음
const HOLLOW_SVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path id="hb" d="M0 0h24v24H0z" fill="none"/><path id="hv" d="M6 6h12v12H6z" fill="#000000"/></svg>';   // r1 ② 머티리얼 꼴 투명 여백(mask 는 r3 B 대상 밖 → S13)
const CUR_SVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><g color="rgba(0,0,0,0)"><path id="ca" d="M1 1h6v6H1z" fill="currentColor"/></g><g fill="none"><path id="cb" d="M9 1h6v6H9z" fill="inherit"/></g><path id="cv" d="M13 13h8v8h-8z" fill="#000000"/></svg>';   // r3 C ③
const OUT_SVGS = {   // r3 B — 외곽선 대상 밖
  mask: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><mask id="mk"><rect x="0" y="0" width="24" height="24" fill="#ffffff"/></mask><path d="M6 6h12v12H6z" fill="#000000" mask="url(#mk)"/></svg>',
  clip: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><clipPath id="cp"><rect x="0" y="0" width="12" height="24"/></clipPath><path d="M6 6h12v12H6z" fill="#000000" clip-path="url(#cp)"/></svg>',
  scale: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><g transform="scale(2)"><path d="M1 1h6v6H1z" fill="#000000"/></g></svg>',
  par: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" preserveAspectRatio="none"><path d="M6 6h12v12H6z" fill="#000000"/></svg>',
};
const NONE_SVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path id="na" d="M3 3h8v8H3z" fill="#000000" stroke="none"/><path id="nb" d="M13 13h8v8h-8z" fill="#000000" style="stroke:none"/></svg>';   // r2 ② 제 stroke=none
const INVIS_SVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><g fill-opacity="0"><path id="ia" d="M1 1h4v4H1z" fill="#000000"/></g><path id="ib" d="M7 1h4v4H7z" fill="#0000"/><path id="ic" d="M13 1h4v4h-4z" fill="rgba(0,0,0,0)"/><line id="id" x1="1" y1="20" x2="10" y2="20"/><path id="iv" d="M13 13h8v8h-8z" fill="#000000"/></svg>';   // r2 ④
const LINE_SVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M2 12h20" stroke="#000000" stroke-width="2" fill="none"/></svg>';   // 선 있음(옛 Stroke 편집 길)

async function scene(page, svg) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate((svg) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    return window.addSection();
  }, svg);
  await page.evaluate((svg) => { const s = document.querySelector('#canvas .section-block'); s.id = 'sV'; window.deselectAll(); window.selectSection(s);
    const b = window.addVectorBlock(svg); b.id = 'V'; window.deselectAll(); window.clearHistory?.(); }, svg);
  await waitZoomSettled(page, await page.evaluate(() => window.currentZoom));
  return errs;
}
/** 진짜 클릭으로 벡터 고르기 → 패널(#panel-right) 이 벡터 것 */
async function pick(page) {
  const r = await page.evaluate(() => { const e = document.getElementById('V'); e.scrollIntoView({ block: 'center', behavior: 'instant' }); const b = e.getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2]; });
  await page.mouse.click(r[0], r[1]);
  await expect.poll(() => page.evaluate(() => document.querySelector('#panel-right .prop-block-id, #panel-right [data-block-id]')?.textContent?.includes('V') || !!document.getElementById('vb-w')), '[전제] 벡터 패널').toBe(true);
}
const secOf = (page, key) => page.evaluate((key) => { const s = document.querySelector(`#panel-right .prop-section[data-sec="${key}"]`);
  return s ? { on: true, std: s.hasAttribute('data-std-form'), plus: !!s.querySelector('#vb-stroke-on, #vb-fx-add-btn, #vb-fx-add') }   /* ★기대 바뀜(13108 E1): Effects ＋ = 몸 드롭다운 #vb-fx-add */ : { on: false }; }, key);
const vstate = (page) => page.evaluate(() => { const b = document.getElementById('V'), svg = b?.querySelector('.vb-inner svg');
  const stroked = !!svg && [...svg.querySelectorAll('path,rect,circle,ellipse,polygon,polyline,line')].some((e) => !e.closest('mask,clipPath,defs') && getComputedStyle(e).stroke !== 'none');
  return { key: b?.dataset.vbOutline ?? null, w: b?.dataset.vbOutlineW ?? null, stroked, inner: b?.querySelector('.vb-inner')?.innerHTML || '' }; });
const savedV = (page) => page.evaluate(() => { const d = JSON.parse(window.serializeProject()), p = d.pages.find((x) => x.id === d.currentPageId) || d.pages[0];
  const t = document.createElement('template'); t.innerHTML = p.canvas; const v = t.content.getElementById('V'); return v ? v.outerHTML : null; });
/** ★＋ 가 있어야 다음 클릭이 뜻이 있다 — 없으면 클릭 시한(30s)이 아니라 이 ★ 줄로 빨강 */
const hasPlus = async (page, sel, what) => expect(page.locator(sel), `★${what} ＋ 단추 있음`).toHaveCount(1, { timeout: 3000 });
const reopen = async (page) => { await page.evaluate(() => { const d = JSON.parse(window.serializeProject()); document.getElementById('canvas').innerHTML = ''; window.applyProjectData(d); window.clearHistory?.(); });
  await waitZoomSettled(page, await page.evaluate(() => window.currentZoom)); };

test('S1 ★칠만 있는 벡터 — Stroke 절 + 머리 ＋(위치 가운데만 막힘) · Effects 절 + ＋ 메뉴(그림자·반사) · 표준 꼴(data-std-form)', async ({ page }) => {
  const errs = await scene(page, FILL_SVG); await pick(page);
  expect({ stroke: await secOf(page, 'stroke'), effects: await secOf(page, 'effects') }, '★벡터에 Stroke·Effects 절(표준 ＋ · std 꼴)')
    .toEqual({ stroke: { on: true, std: true, plus: true }, effects: { on: true, std: true, plus: true } });
  expect(((await fxAddKeys(page, 'vb')) || []).sort(), '★효과 메뉴 = 그림자·반사(13108 E1 몸 드롭다운 · 옛 #vb-fx-menu)').toEqual(['reflect', 'shadow']);
  expect(errs).toEqual([]);
});

test('S2 ★＋ 외곽선 → 키 둘 · 렌더 stroke · 저장 · 다시 열기 · ⌘Z·⇧⌘Z 한 칸씩(앞 편집 한 걸음 사이) · − = 옛 그림 바이트', async ({ page }) => {
  await scene(page, FILL_SVG); await pick(page);
  await page.locator('#vb-w').fill('150'); await page.locator('#vb-w').press('Enter');   // r1 ④ — clearHistory 바로 뒤가 아니게 한 걸음
  await expect.poll(() => page.evaluate(() => document.getElementById('V').dataset.w), '[전제] 앞 편집 w 150').toBe('150');
  const before = await vstate(page), savedBefore = await savedV(page);
  expect(before.key, '[전제] 키 없음').toBe(null);
  await hasPlus(page, '#vb-stroke-on', 'Stroke');
  await page.locator('#panel-right .prop-section[data-sec="stroke"] > .prop-sec-head [data-fold-for]').click();
  const on = await vstate(page);
  expect({ key: !!on.key, w: Number(on.w) > 0, stroked: on.stroked }, '★＋ = data-vb-outline · data-vb-outline-w · 렌더 모양에 stroke')
    .toEqual({ key: true, w: true, stroked: true });
  await expect(page.locator('#vb-stroke-align'), '★위치 칸 있음(r1 ③ — 없으면 막힘 단언이 늘 통과)').toHaveCount(1);
  expect(await page.evaluate(() => { const a = document.getElementById('vb-stroke-align'); return a.disabled || a.getAttribute('aria-disabled') === 'true'; }), '★위치 칸 = 막힘(가운데만)').toBe(true);
  const saved = await savedV(page);
  expect(saved, '★저장본에 두 키').toMatch(/data-vb-outline="[^"]+"[\s\S]*data-vb-outline-w="[^"]+"|data-vb-outline-w="[^"]+"[\s\S]*data-vb-outline="[^"]+"/);
  await page.evaluate(() => document.activeElement?.blur());
  await page.keyboard.press('Meta+KeyZ');
  const un = await vstate(page);
  expect({ key: un.key, w: await page.evaluate(() => document.getElementById('V').dataset.w), inner: un.inner === before.inner }, '★⌘Z 한 칸 = ＋ 만 되돌림(앞 편집 w 150 남음 · 그림 ＋ 전)')
    .toEqual({ key: null, w: '150', inner: true });
  await page.keyboard.press('Meta+Shift+KeyZ');
  const re1 = await vstate(page);
  expect({ key: re1.key, w: re1.w }, '★⇧⌘Z 한 칸 = ＋ 다시').toEqual({ key: on.key, w: on.w });
  await reopen(page);
  const re = await vstate(page);
  expect({ key: re.key, w: re.w, stroked: re.stroked }, '★다시 열기 = 키·stroke 그대로').toEqual({ key: on.key, w: on.w, stroked: true });
  await pick(page); await page.locator('#panel-right .prop-section[data-sec="stroke"] > .prop-sec-head [data-fold-for]').click();   // −
  const off = await vstate(page);
  expect({ key: off.key, w: off.w, inner: off.inner === before.inner, saved: (await savedV(page)) === savedBefore }, '★− = 키 둘 걷힘 · 그림·저장본 바이트 ＋ 전과 같음')
    .toEqual({ key: null, w: null, inner: true, saved: true });
});

test('S3 [지킴] 옛 파일 바이트 무변 — 칠만·선 있는 벡터 · 패널 열고 닫아도 저장본 같음 · 선 있는 벡터는 옛 Stroke 편집(＋ 없음 · 같은 id)', async ({ page }) => {
  for (const svg of [FILL_SVG, LINE_SVG]) {
    await scene(page, svg);
    const s0 = await savedV(page);
    await pick(page); await page.evaluate(() => window.deselectAll());
    expect(await savedV(page), `★패널 열기만으로 저장본 안 바뀜(${svg === FILL_SVG ? '칠만' : '선 있음'})`).toBe(s0);
    expect(s0, '★새 키 없음').not.toMatch(/data-vb-outline/);
  }
  await pick(page);
  expect(await page.evaluate(() => ({ plus: !!document.getElementById('vb-stroke-on'), width: !!document.getElementById('vb-stroke-w-num') || !!document.querySelector('#panel-right [data-sec="stroke"] [data-field="stroke-width"] input') })),
    '★선 있는 벡터 = 옛 편집(굵기 칸) · ＋ 없음').toEqual({ plus: false, width: true });
});

test('S5 ★내보내기 — HTML·Figma 의 «그 블럭(id V)» svg 에 외곽선 · 키 없음 = stroke 없음(r3 S5 — 정규식 말고 id 로 집음)', async ({ page }) => {
  await scene(page, FILL_SVG);
  const figV = () => page.evaluate(() => { let hit = null; const walk = (v) => { if (hit || v == null || typeof v !== 'object') return; if (v.id === 'V' && typeof v.svg === 'string') { hit = v.svg; return; } Object.values(v).forEach(walk); };
    walk(window.buildFigmaExportJSON(null)); if (hit == null) return null; const t = document.createElement('template'); t.innerHTML = hit; const s = t.content.querySelector('svg');
    return s ? [...s.querySelectorAll('path,rect,circle,ellipse,polygon,polyline')].some((e) => (e.getAttribute('stroke') || 'none') !== 'none') : null; });
  expect(await figV(), '★키 없음 = Figma 의 V svg 에 stroke 없음([전제] V 노드·svg 있음)').toBe(false);
  await pick(page); await hasPlus(page, '#vb-stroke-on', 'Stroke'); await page.locator('#panel-right .prop-section[data-sec="stroke"] > .prop-sec-head [data-fold-for]').click();
  expect(await figV(), '★Figma 의 V svg = 외곽선').toBe(true);
  const htmlV = await page.evaluate(async () => {
    let blob = null; const oC = URL.createObjectURL, oR = URL.revokeObjectURL, oClick = HTMLAnchorElement.prototype.click;
    URL.createObjectURL = (b) => { blob = b; return 'blob:__stub__'; }; URL.revokeObjectURL = () => {}; HTMLAnchorElement.prototype.click = function () {};
    try { window.__admin?._forceState?.({ ok: true, isAdmin: true }); await window.exportHTMLFile(); }   /* 433 — 열차 HTML 내보내기 = 관리자만(_htmlExportAdmin) · 장면은 corners-individual 꼴로 관리자 */ finally { URL.createObjectURL = oC; URL.revokeObjectURL = oR; HTMLAnchorElement.prototype.click = oClick; }
    const html = blob ? await blob.text() : ''; const d = new DOMParser().parseFromString(html, 'text/html'), s = d.querySelector('.vector-block svg');   // 433 — 내보낸 HTML 엔 장면 id «V» 가 안 남는다(블럭 id 꼴 아님) · 장면 벡터는 하나
    return s ? [...s.querySelectorAll('path,rect,circle,ellipse,polygon,polyline')].some((e) => (e.getAttribute('stroke') || 'none') !== 'none') : null;
  });
  expect(htmlV, '★HTML 의 V svg = 외곽선([전제] V svg 있음)').toBe(true);
});

test('S6 ★r1 ① · r2 ①③ 네 변 닿는 svg — 그려진 경계(getBBox ± 굵기 반)가 viewBox 안(잘림 0 · 편집기·PNG 폴백 같은 그림) · 편집기 = HTML = Figma svg(viewBox · 굵기) 같음', async ({ page }) => {
  await scene(page, EDGE_SVG); await pick(page);
  await hasPlus(page, '#vb-stroke-on', 'Stroke');
  await page.locator('#panel-right .prop-section[data-sec="stroke"] > .prop-sec-head [data-fold-for]').click();
  await page.locator('#vb-stroke-width').fill('8'); await page.locator('#vb-stroke-width').press('Enter');
  await expect.poll(() => page.evaluate(() => document.getElementById('V').dataset.vbOutlineW), '[전제] 굵기 8').toBe('8');
  const g = await page.evaluate(() => { const svg = document.querySelector('#V .vb-inner svg'), vb = svg.viewBox.baseVal;
    const els = [...svg.querySelectorAll('path,rect,circle,ellipse,polygon,polyline')].filter((e) => getComputedStyle(e).stroke !== 'none');
    const out = els.map((e) => { const b = e.getBBox(), h = (parseFloat(e.getAttribute('stroke-width')) || 0) / 2;
      return b.x - h >= vb.x - 0.01 && b.y - h >= vb.y - 0.01 && b.x + b.width + h <= vb.x + vb.width + 0.01 && b.y + b.height + h <= vb.y + vb.height + 0.01; });
    return { n: els.length, inside: out.every(Boolean), vb: [vb.x, vb.y, vb.width, vb.height].map((v) => Math.round(v * 1000) / 1000) }; });
  expect(g.n, '[전제] 외곽선 그린 모양 있음').toBeGreaterThan(0);
  expect(g.inside, `★그려진 경계(굵기 반 포함)가 viewBox 안 = 안 잘림 · viewBox ${JSON.stringify(g.vb)}`).toBe(true);
  const ed = await page.evaluate(() => { const s = document.querySelector('#V .vb-inner svg'); return { vb: s.getAttribute('viewBox'), w: s.querySelector('[stroke-width]')?.getAttribute('stroke-width') }; });
  const fig = await page.evaluate(() => { let hit = ''; const walk = (v) => { if (hit || v == null) return; if (typeof v === 'string') { if (v.includes('<svg') && v.includes('stroke-width')) hit = v; return; } if (typeof v === 'object') Object.values(v).forEach(walk); };
    walk(window.buildFigmaExportJSON(null)); const t = document.createElement('template'); t.innerHTML = hit; const s = t.content.querySelector('svg'); return s ? { vb: s.getAttribute('viewBox'), w: s.querySelector('[stroke-width]')?.getAttribute('stroke-width') } : null; });
  expect(fig, '★Figma svg = 편집기 svg(viewBox · 굵기 같음)').toEqual(ed);
});

test('S7 ★r1 ② 투명 여백 모양 = 외곽선 안 받음(아이콘 둘레 네모 0) · 보이는 모양만', async ({ page }) => {
  await scene(page, HOLLOW_SVG); await pick(page);
  expect(await page.evaluate(() => { const s = document.querySelector('#V .vb-inner svg'); return !!s && !!s.querySelector('[d="M0 0h24v24H0z"]') && !!s.querySelector('[d="M6 6h12v12H6z"]'); }),
    '[전제] 여백 path · 보이는 path 가 그려짐').toBe(true);
  await hasPlus(page, '#vb-stroke-on', 'Stroke');
  await page.locator('#panel-right .prop-section[data-sec="stroke"] > .prop-sec-head [data-fold-for]').click();
  const st = await page.evaluate(() => { const s = document.querySelector('#V .vb-inner svg'), c = (sel) => getComputedStyle(s.querySelector(sel)).stroke;
    return { hollow: c('[d="M0 0h24v24H0z"]'), visible: c('[d="M6 6h12v12H6z"]') !== 'none' }; });
  expect(st, '★여백 path = stroke none · 보이는 path = stroke').toEqual({ hollow: 'none', visible: true });
});

test('S8 ★r1 ⓐ 펜으로 바뀌면(updateVectorBlock penNodes) 외곽선 키 지움 · 두 겹 선 0', async ({ page }) => {
  await scene(page, FILL_SVG); await pick(page);
  await hasPlus(page, '#vb-stroke-on', 'Stroke');
  await page.locator('#panel-right .prop-section[data-sec="stroke"] > .prop-sec-head [data-fold-for]').click();
  expect(await page.evaluate(() => !!document.getElementById('V').dataset.vbOutline), '[전제] 외곽선 켬').toBe(true);
  const r = await page.evaluate(() => { window._lastUserKeydown = 0; document.activeElement?.blur();
    const res = window.updateVectorBlock('V', { penNodes: JSON.stringify([{ x: 2, y: 2 }, { x: 22, y: 2 }, { x: 22, y: 22 }]), penClosed: '1', strokeWidth: 2 });
    const b = document.getElementById('V'); return { ok: !!res?.ok, key: b.dataset.vbOutline ?? null, w: b.dataset.vbOutlineW ?? null }; });
  expect(r, '★펜 변환 = data-vb-outline · -w 지움').toEqual({ ok: true, key: null, w: null });
});

test('S9 ★r1 ⓑ 믿을 경계 — Infinity·NaN 굵기 무시 · 큰 굵기 = 상한 40 · 색만 있는 키 무시 · 모르는 색 무시', async ({ page }) => {
  await scene(page, FILL_SVG);
  const run = (k) => page.evaluate((k) => { const b = document.getElementById('V'); delete b.dataset.vbOutline; delete b.dataset.vbOutlineW;
    Object.entries(k).forEach(([a, v]) => { b.dataset[a] = v; }); window.renderVector(b);
    const e = b.querySelector('.vb-inner svg path'), cs = e && getComputedStyle(e);   // 계산값 — 뿌리 물려받기도 잡는다
    return { on: !!cs && cs.stroke !== 'none', w: cs && cs.stroke !== 'none' ? parseFloat(e.getAttribute('stroke-width') || '0') : 0 }; }, k);
  const kNow = () => page.evaluate(() => { const s = document.querySelector('#V .vb-inner svg'), vb = s.viewBox.baseVal; return Math.min(s.clientWidth / vb.width, s.clientHeight / vb.height); });   // 그려진 배율 = svg 요소 / viewBox(r3 A — svg 가 굵기 반만큼 상자 밖으로)
  expect(await run({ vbOutline: '#ff0000', vbOutlineW: 'Infinity' }), '★Infinity = 무시').toEqual({ on: false, w: 0 });
  expect(await run({ vbOutline: '#ff0000', vbOutlineW: 'abc' }), '★NaN = 무시').toEqual({ on: false, w: 0 });
  expect(await run({ vbOutline: '#ff0000' }), '★색만 = 무시').toEqual({ on: false, w: 0 });
  expect(await run({ vbOutline: 'url(#x)', vbOutlineW: '4' }), '★모르는 색 = 무시').toEqual({ on: false, w: 0 });
  const big = await run({ vbOutline: '#ff0000', vbOutlineW: '9999' });
  expect({ on: big.on, w: Math.round(big.w * (await kNow())) }, '★큰 굵기 = 상한 40(화면 px)').toEqual({ on: true, w: 40 });
});

test('S10 ★r2 ② 모양 제 stroke=none(속성·style) 이어도 외곽선 켜면 그림 — none = 제 선 없음', async ({ page }) => {
  await scene(page, NONE_SVG); await pick(page);
  await hasPlus(page, '#vb-stroke-on', 'Stroke');
  await page.locator('#panel-right .prop-section[data-sec="stroke"] > .prop-sec-head [data-fold-for]').click();
  expect(await page.evaluate(() => { const s = document.querySelector('#V .vb-inner svg'), c = (q) => getComputedStyle(s.querySelector(q)).stroke !== 'none'; return { attr: c('[d="M3 3h8v8H3z"]'), style: c('[d="M13 13h8v8h-8z"]') }; }),
    '★stroke=none 모양 둘 다 외곽선').toEqual({ attr: true, style: true });
});

test('S11 ★r2 ④ 칠 판정 = 계산값 — 부모 g fill-opacity 0 · #0000 · rgba 0 = 칠 없음 · <line> = 외곽선 대상 아님 · 보이는 모양만', async ({ page }) => {
  await scene(page, INVIS_SVG); await pick(page);
  await hasPlus(page, '#vb-stroke-on', 'Stroke');
  await page.locator('#panel-right .prop-section[data-sec="stroke"] > .prop-sec-head [data-fold-for]').click();
  expect(await page.evaluate(() => { const s = document.querySelector('#V .vb-inner svg'), c = (q) => getComputedStyle(s.querySelector(q)).stroke;
    return { gOp0: c('[d="M1 1h4v4H1z"]'), hex0: c('[d="M7 1h4v4H7z"]'), rgba0: c('[d="M13 1h4v4h-4z"]'), line: c('line'), visible: c('[d="M13 13h8v8h-8z"]') !== 'none' }; }),
    '★안 보이는 칠·선 = stroke none · 보이는 모양 = stroke').toEqual({ gOp0: 'none', hex0: 'none', rgba0: 'none', line: 'none', visible: true });
});

test('S12 ★r3 A 외곽선 켜도 내용(보이는 모양) 화면 자리·크기 그대로 ±0.5px — 그림 줄어듦 0', async ({ page }) => {
  await scene(page, EDGE_SVG); await pick(page);
  const box = () => page.evaluate(() => { const r = document.querySelector('#V .vb-inner svg rect').getBoundingClientRect(), z = document.getElementById('V'), k = z.getBoundingClientRect().width / z.offsetWidth;
    return [r.left, r.top, r.width, r.height].map((v) => v / k); });   // 배율 나눈 레이아웃 px
  const b0 = await box();
  await hasPlus(page, '#vb-stroke-on', 'Stroke');
  await page.locator('#panel-right .prop-section[data-sec="stroke"] > .prop-sec-head [data-fold-for]').click();
  await page.locator('#vb-stroke-width').fill('8'); await page.locator('#vb-stroke-width').press('Enter');
  await expect.poll(() => page.evaluate(() => document.getElementById('V').dataset.vbOutlineW), '[전제] 굵기 8').toBe('8');
  const b1 = await box();
  expect(b1.map((v, i) => Math.abs(v - b0[i]) <= 0.5), `★내용 bbox 그대로 ${JSON.stringify(b0.map(Math.round))} → ${JSON.stringify(b1.map(Math.round))}`).toEqual([true, true, true, true]);
});

test('S13 ★r3 B 대상 밖 벡터(mask · clip-path · transform 배율 · preserveAspectRatio none) = 외곽선 ＋ 흐림 + title 까닭 · 눌러도 키·그림 손 0', async ({ page }) => {
  for (const [k, svg] of Object.entries(OUT_SVGS)) {
    await scene(page, svg); await pick(page);
    const inner0 = await page.evaluate(() => document.querySelector('#V .vb-inner').innerHTML);
    const st = await page.evaluate(() => { const i = document.getElementById('vb-stroke-on'), l = i?.closest('label'); return i ? { disabled: i.disabled, why: (l?.getAttribute('title') || '').length > 4 } : null; });
    expect(st, `★${k} = ＋ 있음 · 흐림(disabled) · 까닭 title`).toEqual({ disabled: true, why: true });
    await page.locator('label:has(#vb-stroke-on)').click({ force: true });
    expect(await page.evaluate(() => { const b = document.getElementById('V'); return { key: b.dataset.vbOutline ?? null, inner: b.querySelector('.vb-inner').innerHTML }; }), `★${k} = 눌러도 키 0 · 그림 그대로`)
      .toEqual({ key: null, inner: inner0 });
  }
});

test('S14 ★r3 C ③ 칠 판정 currentColor(알파 0 색) · inherit(부모 none) = 칠 없음 · 보이는 모양만', async ({ page }) => {
  await scene(page, CUR_SVG); await pick(page);
  await hasPlus(page, '#vb-stroke-on', 'Stroke');
  await page.locator('#panel-right .prop-section[data-sec="stroke"] > .prop-sec-head [data-fold-for]').click();
  expect(await page.evaluate(() => { const s = document.querySelector('#V .vb-inner svg'), c = (q) => getComputedStyle(s.querySelector(q)).stroke;
    return { cur: c('[d="M1 1h6v6H1z"]'), inh: c('[d="M9 1h6v6H9z"]'), visible: c('[d="M13 13h8v8h-8z"]') !== 'none' }; }), '★currentColor 알파 0 · inherit none = stroke none')
    .toEqual({ cur: 'none', inh: 'none', visible: true });
});

test('S15 ★r3 C ⑤ 작은 상자 상한 = 패널 값 = 그린 값(조용한 깎기 0)', async ({ page }) => {
  await scene(page, FILL_SVG);
  await page.evaluate(() => { const b = document.getElementById('V'); b.dataset.w = '20'; b.dataset.h = '20'; window.renderVector(b); window.clearHistory?.(); });   // 장면: 20px 상자(상한 = 짧은 변 반 10)
  await pick(page);
  await hasPlus(page, '#vb-stroke-on', 'Stroke');
  await page.locator('#panel-right .prop-section[data-sec="stroke"] > .prop-sec-head [data-fold-for]').click();
  await page.locator('#vb-stroke-width').fill('30'); await page.locator('#vb-stroke-width').press('Enter');
  const r = await page.evaluate(() => { const b = document.getElementById('V'), s = b.querySelector('.vb-inner svg'), vb = s.viewBox.baseVal, k = Math.min(s.clientWidth / vb.width, s.clientHeight / vb.height);
    const e = [...s.querySelectorAll('path')].find((p) => p.getAttribute('stroke-width'));
    return { panel: document.getElementById('vb-stroke-width').value, key: b.dataset.vbOutlineW, drawn: e ? Math.round(parseFloat(e.getAttribute('stroke-width')) * k * 10) / 10 : null }; });
  expect(r, '★30 → 깎인 값 10 이 패널·키·그림 셋 다 같음').toEqual({ panel: '10', key: '10', drawn: 10 });
});

/* ── 덧(태양 · VECTOR-OUTLINE-STROKE-01) ─────────────────────────────────── */
const INNER_SVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><svg x="2" y="2" width="20" height="20" viewBox="0 0 10 10"><path d="M0 0h10v10H0z" fill="#000000"/></svg></svg>';   // 안쪽 svg(제 viewBox 배율)
const ROOTTF_SVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" transform="scale(2)"><path d="M2 2h20v20H2z" fill="#000000"/></svg>';   // 뿌리 transform
/** 외곽선 화면 굵기(배율 나눈 레이아웃 px) · 내용(첫 칠 모양) 폭 */
const olLook = (page) => page.evaluate(() => {
  const b = document.getElementById('V'), s = b.querySelector('.vb-inner svg'), z = b.getBoundingClientRect().width / b.offsetWidth;
  const e = [...s.querySelectorAll('path,rect')].find((x) => (x.getAttribute('stroke') || 'none') !== 'none');
  const vb = s.viewBox.baseVal, meet = Math.min(s.clientWidth / vb.width, s.clientHeight / vb.height);
  const sw = e ? parseFloat(e.getAttribute('stroke-width')) : NaN, ns = e?.getAttribute('vector-effect') === 'non-scaling-stroke';
  const c = s.querySelector('path,rect');
  return { key: b.dataset.vbOutline ?? null, w: b.dataset.vbOutlineW ?? null, stretch: b.dataset.stretch || null, stroked: !!e,
    px: e ? Math.round((ns ? sw : sw * meet) * 100) / 100 : null, contentW: Math.round(c.getBoundingClientRect().width / z) };
});
async function outlineOn(page, w) {
  await hasPlus(page, '#vb-stroke-on', 'Stroke');
  await page.locator('#panel-right .prop-section[data-sec="stroke"] > .prop-sec-head [data-fold-for]').click();
  if (w != null) { await page.locator('#vb-stroke-width').fill(String(w)); await page.locator('#vb-stroke-width').press('Enter');
    await expect.poll(() => page.evaluate(() => document.getElementById('V').dataset.vbOutlineW), `[전제] 굵기 ${w}`).toBe(String(w)); }
}

test('T1 ★늘인 벡터 — 손잡이 끌기(data-stretch=1) 뒤에도 외곽선 그대로 · 키·화면 굵기 같음 · ＋ 안 흐림(r4 ② · 말없이 사라짐 0)', async ({ page }) => {
  await scene(page, FILL_SVG); await pick(page);
  await outlineOn(page, 6);
  const a = await olLook(page);
  expect({ stroked: a.stroked, px: a.px }, '[전제] 외곽선 6 이 그려짐').toEqual({ stroked: true, px: 6 });
  await expect(page.locator('.vector-overlay-handle.e'), '[전제] 오른쪽 변 손잡이').toHaveCount(1);
  const h = await page.locator('.vector-overlay-handle.e').boundingBox();
  const x = h.x + h.width / 2, y = h.y + h.height / 2;
  await page.mouse.move(x, y); await page.mouse.down();
  for (let i = 1; i <= 5; i++) await page.mouse.move(x + (150 * i) / 5, y);
  await page.mouse.up();
  await expect.poll(() => page.evaluate(() => document.getElementById('V').dataset.stretch), '[전제] 끌기 = 늘이기 켬').toBe('1');
  const b = await olLook(page);
  expect({ key: b.key, w: b.w, stroked: b.stroked, px: b.px, stretched: b.contentW > a.contentW + 40 }, `★늘인 뒤 외곽선 사라짐 ${JSON.stringify(a)} → ${JSON.stringify(b)}`)
    .toEqual({ key: a.key, w: '6', stroked: true, px: 6, stretched: true });
  await pick(page);
  expect(await page.evaluate(() => { const i = document.getElementById('vb-stroke-on'); return i ? { disabled: i.disabled, on: i.checked } : null; }), '★늘인 벡터도 ＋ 안 흐림 · 켜짐').toEqual({ disabled: false, on: true });
});

test('T2 ★Figma JSON — 외곽선 벡터 = svgPad(굵기 반) · 노드 폭·높이 = 상자 그대로 · 외곽선 없는 벡터 = svgPad 키 0(옛 JSON)', async ({ page }) => {
  await scene(page, FILL_SVG);
  const node = () => page.evaluate(async () => { let hit = null; const walk = (v) => { if (hit || v == null || typeof v !== 'object') return; if (v.id === 'V' && typeof v.svg === 'string') { hit = v; return; } Object.values(v).forEach(walk); };
    walk(await window.buildFigmaExportJSON(null)); return hit ? { pad: 'svgPad' in hit ? hit.svgPad : '없음', w: hit.width, h: hit.height } : null; });
  const n0 = await node();
  expect(n0 && n0.pad, '★외곽선 없음 = svgPad 키 없음([전제] V 노드 있음)').toBe('없음');
  await pick(page); await outlineOn(page, 8);
  const n1 = await node();
  expect(n1, '★외곽선 8 = svgPad 4 · 노드 상자 그대로').toEqual({ pad: 4, w: n0.w, h: n0.h });
});

test('T3 ★꺼진 채 색 바꿈(열어 둔 고르개가 끈 뒤 확정) = 이력 0 · 키 0', async ({ page }) => {
  await scene(page, FILL_SVG); await pick(page);
  await outlineOn(page);
  await page.locator('#panel-right .prop-section[data-sec="stroke"] > .prop-sec-head [data-fold-for]').click();   // − 끔
  await expect.poll(() => page.evaluate(() => document.getElementById('V').dataset.vbOutline ?? null), '[전제] 끔').toBe(null);
  const t0 = await page.evaluate(() => { const t = window.getHistoryTip(); return { pos: t.pos, len: t.len }; });
  /* 장면: 켜 둔 채 열어 둔 색 고르개가 «끈 뒤» 확정을 낸다 — 몸이 hidden 이라 사람 손 칸이 없어 change 를 그 칸에 낸다 */
  await page.evaluate(() => { const h = document.getElementById('vb-stroke-color-hex'); h.value = '12AB34'; h.dispatchEvent(new Event('input', { bubbles: true })); h.dispatchEvent(new Event('change', { bubbles: true })); });
  expect({ tip: await page.evaluate(() => { const t = window.getHistoryTip(); return { pos: t.pos, len: t.len }; }), key: await page.evaluate(() => document.getElementById('V').dataset.vbOutline ?? null) },
    '★꺼진 채 색 = 빈 이력 한 칸 · 키 생김').toEqual({ tip: t0, key: null });
});

test('T4 ★안쪽 <svg> · 뿌리 transform 벡터 = 외곽선 ＋ 흐림 + title · 눌러도 키·그림 손 0', async ({ page }) => {
  for (const [k, svg] of Object.entries({ inner: INNER_SVG, rootTransform: ROOTTF_SVG })) {
    await scene(page, svg); await pick(page);
    const inner0 = await page.evaluate(() => document.querySelector('#V .vb-inner').innerHTML);
    const st = await page.evaluate(() => { const i = document.getElementById('vb-stroke-on'), l = i?.closest('label'); return i ? { disabled: i.disabled, why: (l?.getAttribute('title') || '').length > 4 } : null; });
    expect(st, `★${k} = ＋ 흐림 · 까닭 title`).toEqual({ disabled: true, why: true });
    await page.locator('label:has(#vb-stroke-on)').click({ force: true });
    expect(await page.evaluate(() => { const b = document.getElementById('V'); return { key: b.dataset.vbOutline ?? null, inner: b.querySelector('.vb-inner').innerHTML }; }), `★${k} = 눌러도 키 0 · 그림 그대로`)
      .toEqual({ key: null, inner: inner0 });
  }
});

test('M1 ★MCP 읽기(getCanvasState) — 외곽선 켠 벡터 요약에 outline{color,width} · 끈 벡터 = outline 키 0(옛 답)', async ({ page }) => {
  await scene(page, FILL_SVG);
  const sum = () => page.evaluate(() => { const v = document.getElementById('V'); v.id = 'vb_m1';   /* 장면: canvas-state 는 블럭 id 꼴(^[a-z][a-z0-9]{1,5}_)만 센다 · 읽는 동안만 */ const r = window.getCanvasState('sV'); v.id = 'V'; const secs = r?.sections || [r]; for (const s of secs) for (const b of (s?.blocks || [])) if (b.blockId === 'vb_m1') return b.summary; return '없음'; });
  const s0 = await sum();
  expect(s0 !== '없음' && !('outline' in s0), '★외곽선 없음 = outline 키 없음([전제] V 요약 있음)').toBe(true);
  await pick(page); await outlineOn(page, 5);
  const s1 = await sum();
  expect(s1.outline, '★외곽선 = 두 키 읽힘').toEqual({ color: await page.evaluate(() => document.getElementById('V').dataset.vbOutline), width: 5 });
});

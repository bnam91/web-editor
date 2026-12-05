/* zorder-flow-over-float-371.dom.spec.js — 371 ZORDER-BRACKET-IN-SECTION-01(현빈 12173 · 지디 판정 ㉮ 261203 · Figma 기준)
 *   원문: «tb 를 커맨드 대괄호를 아무리 눌러도 ab 블럭 위로 올라가지 않는 문제 · 커맨드 옵션 대괄호 = 섹션 내 맨앞/맨뒤»
 *   판정: 흐름 블럭은 흐름 자리 그대로 · 그리는 층(z)만 — ⌘] 겹친 바로 위 떠 있는 것 위로 한 칸 · ⌘[ 아래 한 칸 · ⌘⌥] / ⌘⌥[ 섹션 안 맨 앞 / 맨 뒤
 *         · 겹친 떠 있는 것이 없으면 지금처럼 흐름 순서 한 칸(ial-02 T2 · bracket-reorder-* 그대로).
 *   ★«겹침 있음» 기준(지디 · 숫자로): 흐름 단위 사각형과 «섹션 직속» 떠 있는 단위([data-overlay-block="true"]) 사각형이
 *     가로·세로 둘 다 1px 이상 겹친다(섹션 좌표 · 화면 상자). 그룹 안 자식·스티커·다른 섹션 것은 세지 않는다.
 *   새 저장 키 = data-z-layer(흐름 단위에만 · 「섹션 직속 떠 있는 것 중 DOM 앞에서 몇 개 위에 그려지나」 · 없음 = 옛과 같음).
 *   장면: 흐름 A T C(본문 셋 · T 높이 200) · 떠 있는 S1(T 왼쪽 0~200) · S2(T 100~300) — P = T∩S1∩S2 · Q = T∩S1 만.
 * 실행: LOCK=~/.gd-work/intel-dom.lock lockrun … playwright test --config=tests/dom/playwright.dom.config.js zorder-flow-over-float-371 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitZoomSettled } = require('./_root-harness.js');
const raf = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

async function scene(page, { overlap = true } = {}) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async (overlap) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); sec.id = 'sZ'; window.applyZoom?.(100);
    const inner = sec.querySelector('.section-inner'); [...inner.children].forEach((x) => { if (!x.classList.contains('drop-indicator')) x.remove(); });
    const add = (fn, tag) => { const before = new Set(inner.children); window.deselectAll(); window.selectSection(sec); fn(); const u = [...inner.children].find((x) => !before.has(x)); u.dataset.probe = tag; return u; };
    ['A', 'T', 'C'].forEach((t) => add(() => window.addTextBlock('body'), t));
    const T = inner.querySelector('[data-probe="T"]'); T.style.height = '200px'; T.style.background = 'rgb(255, 0, 0)';   // 단위 상자 전체를 빨강(글 줄만 칠하면 Q 점은 투명이라 PNG 가 아래 S1 을 보인다)
    const m = await import(new URL('js/overlay-float.js', document.baseURI).href);
    const s = sec.getBoundingClientRect(), t = T.getBoundingClientRect(), k = s.width / sec.offsetWidth;
    const tx = Math.round((t.left - s.left) / k), ty = Math.round((t.top - s.top) / k);
    const mk = (tag, x, y, color) => { const u = add(() => window.addShapeBlock('rectangle'), tag); m.enterFloat(u);
      u.style.width = '200px'; u.style.height = '200px'; u.dataset.width = '200'; u.dataset.height = '200';
      u.querySelectorAll('.shape-block, svg, rect, path').forEach((e) => { e.style.background = color; e.setAttribute?.('fill', color); });
      m._applyOverlayPos(u, x, y); return u; };
    if (overlap) { mk('S1', tx, ty, 'rgb(0, 0, 255)'); mk('S2', tx + 100, ty, 'rgb(0, 160, 0)'); }
    else mk('S1', tx, ty + 600, 'rgb(0, 0, 255)');   // 겹침 0 — T 아래 400px 떨어진 떠 있는 것
    window.deselectAll(); window.clearHistory?.();
  }, overlap);
  await waitZoomSettled(page, 100);
  return errs;
}
const selT = (page) => page.evaluate(() => { const u = document.querySelector('#sZ [data-probe="T"]'); window.deselectAll(); u.querySelector('.text-block').classList.add('selected'); u.closest('.section-block').classList.add('selected'); });
/* P = T∩S1∩S2(T 왼 변 +150) · Q = T∩S1 만(+50) — 그 점에 «위에 그려진» 단위의 probe */
const topAt = (page) => page.evaluate(() => {
  const t = document.querySelector('#sZ [data-probe="T"]').getBoundingClientRect(), k = document.getElementById('sZ').getBoundingClientRect().width / document.getElementById('sZ').offsetWidth;
  const at = (dx) => { const e = document.elementFromPoint(t.left + dx * k, t.top + 100 * k); return e?.closest('[data-probe]')?.dataset.probe || null; };
  return { P: at(150), Q: at(50) };
});
const flowOrder = (page) => page.evaluate(() => [...document.querySelector('#sZ .section-inner').children].map((x) => x.dataset.probe).filter(Boolean));

test('Z1 ★겹침(섹션 직속 떠 있는 것 · 가로세로 ≥1px) — T 고르고 ⌘] = 겹친 바로 위 S1 위로 한 칸 · 흐름 자리 그대로', async ({ page }) => {
  const errs = await scene(page);
  expect(await topAt(page), '[전제] 처음엔 떠 있는 것이 위').toEqual({ P: 'S2', Q: 'S1' });
  await selT(page); await page.keyboard.press('Meta+BracketRight'); await raf(page);
  expect(await topAt(page), '★⌘] 한 번 = S1 위 · S2 아래').toEqual({ P: 'S2', Q: 'T' });
  expect(await flowOrder(page), '★흐름 자리는 그대로(A T C)').toEqual(['A', 'T', 'C']);
  await page.keyboard.press('Meta+BracketRight'); await raf(page);
  expect(await topAt(page), '★⌘] 두 번 = S2 위').toEqual({ P: 'T', Q: 'T' });
  expect(errs).toEqual([]);
});

test('Z2 ★⌘[ = 아래로 한 칸 · 바닥까지 내리면 키가 사라진다(옛 문서와 같은 꼴)', async ({ page }) => {
  await scene(page); await selT(page);
  await page.keyboard.press('Meta+BracketRight'); await page.keyboard.press('Meta+BracketRight'); await raf(page);
  await page.keyboard.press('Meta+BracketLeft'); await raf(page);
  expect(await topAt(page), '★⌘[ 한 칸 = S2 아래 · S1 위').toEqual({ P: 'S2', Q: 'T' });
  await page.keyboard.press('Meta+BracketLeft'); await raf(page);
  expect(await topAt(page)).toEqual({ P: 'S2', Q: 'S1' });
  expect(await page.evaluate(() => document.querySelectorAll('#sZ [data-z-layer]').length), '★층 0 = 키 없음').toBe(0);
  expect(await flowOrder(page)).toEqual(['A', 'T', 'C']);
});

test('Z3 ★⌘⌥] = 섹션 안 맨 앞(떠 있는 것 포함) · ⌘⌥[ = 맨 뒤', async ({ page }) => {
  await scene(page); await selT(page);
  await page.keyboard.press('Meta+Alt+BracketRight'); await raf(page);
  expect(await topAt(page), '★⌘⌥] 한 번에 맨 앞').toEqual({ P: 'T', Q: 'T' });
  await page.keyboard.press('Meta+Alt+BracketLeft'); await raf(page);
  expect(await topAt(page), '★⌘⌥[ 한 번에 맨 뒤').toEqual({ P: 'S2', Q: 'S1' });
  expect(await flowOrder(page)).toEqual(['A', 'T', 'C']);
});

test('Z4 ★⌘Z 한 번 = 층 한 칸 되돌림', async ({ page }) => {
  await scene(page); await selT(page);
  await page.keyboard.press('Meta+BracketRight'); await raf(page);
  expect(await topAt(page)).toEqual({ P: 'S2', Q: 'T' });
  await page.evaluate(() => window.undo?.()); await raf(page);
  expect(await topAt(page), '★⌘Z 뒤 처음 층').toEqual({ P: 'S2', Q: 'S1' });
});

test('Z5 ★레이어 패널 순서 같이 — 층 올라간 T 줄은 떠 있는 토막의 제 층 자리(S2 줄 아래 · S1 줄 위)', async ({ page }) => {
  await scene(page); await selT(page);
  await page.keyboard.press('Meta+BracketRight'); await raf(page);
  const ord = await page.evaluate(() => {
    const it = (p) => { const u = document.querySelector(`#sZ [data-probe="${p}"]`); return u._layerItem || u.querySelector('.text-block, .shape-block')?._layerItem || null; };
    const rows = { T: it('T'), S1: it('S1'), S2: it('S2') };
    if (!rows.T || !rows.S1 || !rows.S2) return { missing: Object.keys(rows).filter((k) => !rows[k]) };
    return Object.keys(rows).sort((a, b) => (rows[a].compareDocumentPosition(rows[b]) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));
  });
  expect(ord, '★패널 위→아래 = S2 · T · S1(위 줄 = 위에 그려짐)').toEqual(['S2', 'T', 'S1']);
});

test('Z6 ★저장 → 다시 열기 — 층이 남는다(data-z-layer 저장)', async ({ page }) => {
  await scene(page); await selT(page);
  await page.keyboard.press('Meta+BracketRight'); await raf(page);
  await page.evaluate(async () => { const s = window.serializeProject(); await window.applyProjectData(JSON.parse(s)); });
  await page.waitForFunction(() => !!document.querySelector('#sZ [data-probe="T"][data-z-layer]')); await raf(page);
  expect(await topAt(page), '★다시 연 뒤에도 S1 위 · S2 아래').toEqual({ P: 'S2', Q: 'T' });
});

test('Z7 [그물] 옛 파일(키 없음) — 열기만으로 문서가 안 바뀐다 · 저장 바이트 같음 · 떠 있는 것에 층 값 안 씀', async ({ page }) => {
  await scene(page);
  const r = await page.evaluate(async () => {
    /* 첫 열기는 장면(addSection 꼴) → 저장본 꼴 정규화가 끼어 바이트가 늘어난다(고치기 전 실측 6695 → 17452 · 371 과 무관) ⇒ «저장본 → 열기 → 저장» 을 잰다 */
    const s0 = window.serializeProject(); await window.applyProjectData(JSON.parse(s0)); await new Promise((r) => setTimeout(r, 600));
    const s1 = window.serializeProject(); await window.applyProjectData(JSON.parse(s1));
    await new Promise((r) => setTimeout(r, 600));
    const s2 = window.serializeProject();
    return { same: s1 === s2, len: [s1.length, s2.length], ovz: /--ovz|data-z-layer/.test(s2) };
  });
  expect(r.ovz, '키 없는 문서엔 층 값이 안 생긴다').toBe(false);
  expect(r.same, `저장 바이트 ${r.len}`).toBe(true);
});

test('Z8 [그물] 겹침 0(떠 있는 것이 T 와 400px 떨어짐) — ⌘] 는 지금처럼 흐름 순서 한 칸 · 층 키 안 씀', async ({ page }) => {
  await scene(page, { overlap: false }); await selT(page);
  await page.keyboard.press('Meta+BracketRight'); await raf(page);
  expect(await flowOrder(page), '흐름 한 칸(ial-02 T2 와 같은 갈래)').toEqual(['A', 'C', 'T']);
  expect(await page.evaluate(() => document.querySelectorAll('#sZ [data-z-layer]').length)).toBe(0);
});

test('Z9 ★내보내기 PNG — 같은 겹침(Q 점 = T 빨강)', async ({ page }) => {
  await scene(page); await selT(page);
  await page.keyboard.press('Meta+BracketRight'); await raf(page);
  const px = await page.evaluate(async () => {
    window.deselectAll();
    const sec = document.getElementById('sZ'), t = sec.querySelector('[data-probe="T"]');
    const s = sec.getBoundingClientRect(), tr = t.getBoundingClientRect(), k = s.width / sec.offsetWidth;
    const qx = (tr.left - s.left) / k + 50, qy = (tr.top - s.top) / k + 100;
    const m = await import('/js/io/capture-safety.js'); const r = await m.captureSectionImage(sec);
    const url = r?.dataUrl || r?.url || r; if (typeof url !== 'string') return { err: 'no dataUrl', keys: Object.keys(r || {}) };
    const img = new Image(); img.src = url; await img.decode();
    const cv = document.createElement('canvas'); cv.width = img.width; cv.height = img.height; const g = cv.getContext('2d'); g.drawImage(img, 0, 0);
    const sc = img.width / sec.offsetWidth; const d = g.getImageData(Math.round(qx * sc), Math.round(qy * sc), 1, 1).data;
    return [d[0], d[1], d[2]];
  });
  expect(px, '★PNG Q 점 = T(빨강) — S1(파랑)이면 층이 안 실림').toEqual([255, 0, 0]);
});

test('Z10 ★내보내기 HTML — 같은 겹침(Q 점 = T)', async ({ page, context }) => {
  await scene(page); await selT(page);
  await page.keyboard.press('Meta+BracketRight'); await raf(page);
  const q = await page.evaluate(() => { const sec = document.getElementById('sZ'), t = sec.querySelector('[data-probe="T"]'); const s = sec.getBoundingClientRect(), tr = t.getBoundingClientRect(), k = s.width / sec.offsetWidth; return [(tr.left - s.left) / k + 50, (tr.top - s.top) / k + 100]; });
  const html = await page.evaluate(async () => {
    window.animGifVisible = () => true;   // HTML 내보내기 = 관리자만(export-html.js _htmlExportAdmin) — 하네스 관리자 흉내
    let blob = null; const o = URL.createObjectURL; URL.createObjectURL = (b) => { blob = b; return 'blob:x'; };
    const oc = HTMLAnchorElement.prototype.click; HTMLAnchorElement.prototype.click = function () {};
    try { await window.exportHTMLFile(); } finally { URL.createObjectURL = o; HTMLAnchorElement.prototype.click = oc; }
    return blob ? await blob.text() : null;
  });
  expect(html, '[전제] HTML 이 나왔다').toBeTruthy();
  const p2 = await context.newPage(); await p2.setViewportSize({ width: 1500, height: 1100 }); await p2.setContent(html);
  const hit = await p2.evaluate(([qx, qy]) => { const sec = document.getElementById('sZ'); sec.scrollIntoView({ block: 'start' }); const s = sec.getBoundingClientRect(), k = s.width / sec.offsetWidth;
    const e = document.elementFromPoint(s.left + qx * k, s.top + qy * k); return e?.closest('[data-probe]')?.dataset.probe || e?.className || null; }, q);
  expect(hit, '★HTML Q 점 = T').toBe('T');
});

/* Z11 — 리뷰 r1 M3(대성 261203): 저장소 렌더러(sangpe_to_figma.mjs)는 floating 을 vector 만 x/y 로 놓는다(FIGMA-GENERIC-FLOATING-NOT-READ-01)
 *   ⇒ 올린 흐름 단위를 떠 있는 것으로 옮겨 내보내면 빈 틈 + 아래 다시 그림 · 여러 블럭 한 점 · 다른 페이지 0,0. 그래서 Figma JSON 은 371 전과 «같게»(회귀 0). */
test('Z11 ★내보내기 Figma JSON — 층을 올려도 371 전과 같다(회귀 0 · 렌더러가 떠 있는 비벡터를 못 읽는 동안)', async ({ page }) => {
  await scene(page);
  const before = await page.evaluate(() => { window.deselectAll(); return JSON.stringify(window.buildFigmaExportJSON(null)).replace(/"exportedAt":"[^"]*"/, '"exportedAt":"-"'); });   // 내보낸 시각만 뺀다
  await selT(page); await page.keyboard.press('Meta+BracketRight'); await raf(page);
  expect(await page.evaluate(() => !!document.querySelector('#sZ [data-z-layer]')), '[전제] 층이 올라갔다').toBe(true);
  const after = await page.evaluate(() => { window.deselectAll(); return JSON.stringify(window.buildFigmaExportJSON(null)).replace(/"exportedAt":"[^"]*"/, '"exportedAt":"-"'); });   // 내보낸 시각만 뺀다
  expect(after.length, '★Figma JSON 길이가 바뀌었다').toBe(before.length);
  const at = [...before].findIndex((ch, i) => ch !== after[i]);
  expect(after === before, `★Figma JSON 이 바뀌었다(371 전과 같아야 한다) · ${at}: ${before.slice(at - 80).slice(0, 120)} ⇢ ${after.slice(at - 80).slice(0, 120)}`).toBe(true);
});

/* ── 리뷰 r1(~/.gd-work/371-zlayer-r1-261203.md · 대성 261203) 빨강 ── */
const selFloat = (page, tag) => page.evaluate((tag) => { const u = document.querySelector(`#sZ [data-probe="${tag}"]`); window.deselectAll(); (u.querySelector('.shape-block') || u).classList.add('selected'); }, tag);
// addSection 의 smooth 스크롤 도중에 재면 sZ 가 화면 밖 → elementFromPoint null(Z21 ×20 3/20 · 층 값은 맞았다). 즉시 스크롤이 smooth 를 끊는다 · 한 프레임 뒤 한 번 더
const probeAt = (page, dx) => page.evaluate(async (dx) => {
  const sec = document.getElementById('sZ');
  sec.scrollIntoView({ block: 'start' }); await new Promise((r) => requestAnimationFrame(r)); sec.scrollIntoView({ block: 'start' });
  const t = document.querySelector('#sZ [data-probe="T"]').getBoundingClientRect(), k = sec.getBoundingClientRect().width / sec.offsetWidth;
  const e = document.elementFromPoint(t.left + dx * k, t.top + 100 * k); return e?.closest('[data-probe]')?.dataset.probe || null; }, dx);

test('Z12 ★H1 가림막(S1 = shape-redact)은 층을 올려도 늘 맨 위 — 나중 띄운 S2·올린 T 가 못 덮는다(z 81 고정)', async ({ page }) => {
  await scene(page);
  await page.evaluate(() => document.querySelector('#sZ [data-probe="S1"] .shape-block').classList.add('shape-redact'));
  expect(await topAt(page), '[전제] 가림막 S1 이 S2 위').toEqual({ P: 'S1', Q: 'S1' });
  await selT(page); await page.keyboard.press('Meta+BracketRight'); await raf(page);
  await page.keyboard.press('Meta+Alt+BracketRight'); await raf(page);
  expect(await topAt(page), '★가림막이 S2·T 에 덮였다(개인정보가 보인다)').toEqual({ P: 'S1', Q: 'S1' });
  expect(await page.evaluate(() => getComputedStyle(document.querySelector('#sZ [data-probe="S1"]')).zIndex), '★가림막 z = 81 고정').toBe('81');
});

test('Z13 ★H2 흐름 프레임 «안» 자식을 ⌘] — 그 프레임이 떠 있는 것과 겹쳐도 자식이 프레임 안에서 한 칸(프레임 층 안 올림)', async ({ page }) => {
  await scene(page);
  const r0 = await page.evaluate(() => {
    const inner = document.querySelector('#sZ .section-inner'); window.deselectAll();
    // 흐름(스택) 프레임 F 안에 A T C — ⌘⌥G 묶기는 글상자를 풀어 글만 옮겨 probe 가 사라진다(실측) ⇒ 단위를 그대로 옮겨 담는다
    const F = document.createElement('div'); F.className = 'frame-block'; F.id = 'fZ'; F.dataset.probeF = '1';
    inner.querySelector('[data-probe="A"]').before(F);
    ['A', 'T', 'C'].forEach((p) => F.appendChild(inner.querySelector(`[data-probe="${p}"]`)));
    return [...F.querySelectorAll('[data-probe]')].map((x) => x.dataset.probe);
  });
  expect(r0, '[전제] A T C 가 흐름 프레임 안').toEqual(['A', 'T', 'C']);
  await selT(page); await page.keyboard.press('Meta+BracketRight'); await raf(page);
  const r = await page.evaluate(() => ({ order: [...document.querySelectorAll('#sZ [data-probe-f] [data-probe]')].map((x) => x.dataset.probe), z: document.querySelectorAll('#sZ [data-z-layer]').length }));
  expect(r.z, '★바깥 프레임이 층을 받았다(고른 T 는 안 움직임)').toBe(0);
  expect(r.order, '★T 가 프레임 안에서 한 칸 아래로').toEqual(['A', 'C', 'T']);
});

test('Z14 ★M1 S1 S2 T — T 를 S1 위로 올린 뒤 S1 을 ⌘] 해도 손 안 댄 S2 는 T 위 그대로', async ({ page }) => {
  await scene(page); await selT(page);
  await page.keyboard.press('Meta+BracketRight'); await raf(page);
  expect(await probeAt(page, 250), '[전제] T∩S2 = S2').toBe('S2');
  await selFloat(page, 'S1'); await page.keyboard.press('Meta+BracketRight'); await raf(page);
  expect(await probeAt(page, 250), '★손 안 댄 S2 가 T 밑으로 떨어졌다').toBe('S2');
  expect(await probeAt(page, 150), '★옮긴 S1 = 맨 위').toBe('S1');
});

test('Z15 ★M1 T 를 S1 위로 올린 뒤 S1 을 지우면 — T 는 S2 아래 그대로 · ⌘] 한 번에 S2 위로(어긋난 «이미 맨 앞» 아님)', async ({ page }) => {
  await scene(page); await selT(page);
  await page.keyboard.press('Meta+BracketRight'); await raf(page);
  await selFloat(page, 'S1'); await page.keyboard.press('Delete'); await raf(page);
  expect(await page.evaluate(() => !document.querySelector('#sZ [data-probe="S1"]')), '[전제] S1 지워짐').toBe(true);
  expect(await probeAt(page, 250), '★지운 뒤 T∩S2 = S2').toBe('S2');
  await selT(page); await page.keyboard.press('Meta+BracketRight'); await raf(page);
  expect(await probeAt(page, 250), '★⌘] 한 번 = S2 위').toBe('T');
});

test('Z16 ★M2 층 올린 T 를 ⌘G 로 묶으면 층 속성이 지워진다 · 다른 섹션으로 옮기면 층 0 · 옛 섹션 칸 값도 0', async ({ page }) => {
  await scene(page); await selT(page);
  await page.keyboard.press('Meta+BracketRight'); await raf(page);
  const g = await page.evaluate(() => {
    window.deselectAll(); document.querySelector('#sZ [data-probe="T"] .text-block').classList.add('selected');
    window.wrapSelectedBlocksInFrame({ asGroup: true });
    return { z: document.querySelectorAll('#sZ [data-z-layer]').length, flz: /--flz/.test(document.getElementById('sZ').innerHTML) };
  });
  expect(g, '★⌘G 뒤 묶음 속 T 에 층이 남았다(풀면 되살아난다)').toEqual({ z: 0, flz: false });
  await page.evaluate(() => window.undo?.()); await raf(page);
  expect(await page.evaluate(() => !!document.querySelector('#sZ [data-probe="T"][data-z-layer]')), '[전제] ⌘Z 로 층 올린 T 로 돌아옴').toBe(true);
  const m = await page.evaluate(async () => {
    const s2 = await window.addSection(); s2.id = 'sZ2';
    const T = document.querySelector('#sZ [data-probe="T"]'); s2.querySelector('.section-inner').appendChild(T);
    window.pushHistory?.('섹션 옮김');
    return { z: document.querySelectorAll('[data-z-layer]').length, flz: T.style.getPropertyValue('--flz'), ovz: [...document.querySelectorAll('#sZ [data-overlay-block]')].map((o) => o.style.getPropertyValue('--ovz')).join('|') };
  });
  expect(m, '★다른 섹션으로 옮긴 T 가 옛 층을 들고 갔다 · 옛 섹션 칸 값이 남았다').toEqual({ z: 0, flz: '', ovz: '|' });
});

test('Z17 ★L3 올린 T 가 더는 안 겹치면 ⌘[ = 층을 내린다(흐름 자리 그대로)', async ({ page }) => {
  await scene(page); await selT(page);
  await page.keyboard.press('Meta+BracketRight'); await raf(page);
  await page.evaluate(async () => { const m = await import(new URL('js/overlay-float.js', document.baseURI).href);
    ['S1', 'S2'].forEach((p, i) => m._applyOverlayPos(document.querySelector(`#sZ [data-probe="${p}"]`), i * 250, 900)); });
  await selT(page); await page.keyboard.press('Meta+BracketLeft'); await raf(page);
  expect(await page.evaluate(() => document.querySelectorAll('#sZ [data-z-layer]').length), '★안 겹친 T 의 층이 안 내려간다').toBe(0);
  expect(await flowOrder(page), '★흐름 자리 그대로').toEqual(['A', 'T', 'C']);
});

test('Z18 ★L7 떠 있는 것의 ⌘⌥] = 371 전처럼 한 칸(요청 밖 «맨 끝» 되돌림)', async ({ page }) => {
  await scene(page);
  await page.evaluate(async () => { const m = await import(new URL('js/overlay-float.js', document.baseURI).href);
    const sec = document.getElementById('sZ'), inner = sec.querySelector('.section-inner'); const before = new Set(inner.children);
    window.deselectAll(); window.selectSection(sec); window.addShapeBlock('rectangle'); const u = [...inner.children].find((x) => !before.has(x)); u.dataset.probe = 'S3';
    m.enterFloat(u); m._applyOverlayPos(u, 0, 900); window.deselectAll(); });
  const ord = () => page.evaluate(() => [...document.getElementById('sZ').children].map((x) => x.dataset?.probe).filter(Boolean));
  expect(await ord(), '[전제]').toEqual(['S1', 'S2', 'S3']);
  await selFloat(page, 'S1'); await page.keyboard.press('Meta+Alt+BracketRight'); await raf(page);
  expect(await ord(), '★⌘⌥] 가 맨 끝으로 보냈다').toEqual(['S2', 'S1', 'S3']);
});

/* ── 리뷰 r2(~/.gd-work/371-zlayer-r2-261204.md · 대성 261204) 빨강 ── */
const raiseT = async (page, n = 1) => { await selT(page); for (let i = 0; i < n; i++) await page.keyboard.press('Meta+BracketRight'); await raf(page); };
/* 섹션 sel 안 T∩(probe) 점에 위에 그려진 probe — dx 는 T 왼 변에서 */
const topIn = (page, secSel, dx) => page.evaluate(({ secSel, dx }) => {
  const sec = document.querySelector(secSel), t = sec.querySelector('[data-probe="T"]').getBoundingClientRect(), k = sec.getBoundingClientRect().width / sec.offsetWidth;
  sec.scrollIntoView({ block: 'center' }); const t2 = sec.querySelector('[data-probe="T"]').getBoundingClientRect();
  const e = document.elementFromPoint(t2.left + dx * k, t2.top + 100 * k); return e?.closest('.section-block') === sec ? (e?.closest('[data-probe]')?.dataset.probe || null) : 'other'; }, { secSel, dx });

test('Z19 ★N1 올린 블럭이 있는 판에서 할 일 없는 pushHistory = 변이 0(130 값싼 문 · 자동저장 안 깨움)', async ({ page }) => {
  await scene(page); await raiseT(page);
  const r = await page.evaluate(() => { const g0 = window.__canvasGen(); window.pushHistory('빈 클릭'); window.pushHistory('빈 클릭 2'); return { g0, g1: window.__canvasGen() }; });
  expect(r.g0, '[전제] 세대 감시가 산다').not.toBe(null);
  expect(r.g1, '★할 일 없는 pushHistory 가 data-z-layer 를 다시 써 세대를 올렸다').toBe(r.g0);
});

test('Z20 ★N2 섹션 ⌘D · 섹션 변형 — 사본의 T 도 사본 S1 위(닻 id 옛→새)', async ({ page }) => {
  await scene(page); await raiseT(page);
  expect(await topAt(page), '[전제] T 가 S1 위').toEqual({ P: 'S2', Q: 'T' });
  await page.evaluate(() => { window.deselectAll(); window.selectSection(document.getElementById('sZ')); });
  await page.keyboard.press('Meta+KeyD'); await raf(page);
  const d = await page.evaluate(() => { window.pushHistory('다음 일'); const secs = [...document.querySelectorAll('.section-block')].filter((s) => s.id !== 'sZ' && s.querySelector('[data-probe="T"]'));
    const c = secs[0]; if (!c) return null; c.id = 'sZd'; const T = c.querySelector('[data-probe="T"]'), S1 = c.querySelector('[data-probe="S1"]');
    return { n: secs.length, anchor: T.dataset.zLayer === S1.id }; });
  expect(d, '★⌘D 사본 T 의 닻이 사본 S1 이 아니다(층이 조용히 풀린다)').toEqual({ n: 1, anchor: true });
  expect(await topIn(page, '#sZd', 50), '★⌘D 사본에서 T 가 S1 밑으로 떨어졌다').toBe('T');
  const v = await page.evaluate(() => { const sec = document.getElementById('sZ'); window.createVariation(sec); window.pushHistory('다음 일');
    const c = [...document.querySelectorAll('.section-block')].find((s) => !['sZ', 'sZd'].includes(s.id) && s.querySelector('[data-probe="T"]'));
    if (!c) return null; const T = c.querySelector('[data-probe="T"]'), S1 = c.querySelector('[data-probe="S1"]'); return T.dataset.zLayer === S1.id; });
  expect(v, '★변형 사본 T 의 닻이 사본 S1 이 아니다').toBe(true);
});

test('Z21 ★N3 닻(S2)을 다른 섹션으로 옮기면 지우기와 같다 — 손 안 댄 S1 은 T 아래 그대로', async ({ page }) => {
  await scene(page); await raiseT(page, 2);
  expect(await topAt(page), '[전제] T 가 S1 S2 위').toEqual({ P: 'T', Q: 'T' });
  await page.evaluate(async () => { const s2 = await window.addSection(); s2.id = 'sZ2'; s2.appendChild(document.querySelector('#sZ [data-probe="S2"]')); window.pushHistory('닻 옮김'); });
  await raf(page);
  const dbg = await page.evaluate(() => { const T = document.querySelector('#sZ [data-probe="T"]'), S1 = document.querySelector('#sZ [data-probe="S1"]'), t = T.getBoundingClientRect(), k = document.getElementById('sZ').getBoundingClientRect().width / document.getElementById('sZ').offsetWidth;
    const e = document.elementFromPoint(t.left + 50 * k, t.top + 100 * k);
    return { hit: e ? `${e.tagName}#${e.id}.${[...e.classList].join('.')}` : null, sel: [...document.querySelectorAll('.selected')].map((x) => x.id || x.className).join(','), zl: T.dataset.zLayer, s1: S1.id, flz: T.style.getPropertyValue('--flz'), ovz: S1.style.getPropertyValue('--ovz'), zT: getComputedStyle(T).zIndex, zS1: getComputedStyle(S1).zIndex }; });
  expect(await probeAt(page, 50), `★닻을 옮겼더니 T 가 손 안 댄 S1 밑으로 떨어졌다 ${JSON.stringify(dbg)}`).toBe('T');
});

test('Z22 ★N5 다시 잡은 닻에 id 가 없어도 층이 안 풀린다(_ensureId)', async ({ page }) => {
  await scene(page); await raiseT(page, 2);
  await page.evaluate(() => { document.querySelector('#sZ [data-probe="S1"]').removeAttribute('id'); document.querySelector('#sZ [data-probe="S2"]').remove(); window.pushHistory('닻 지움'); });
  await raf(page);
  const r = await page.evaluate(() => { const T = document.querySelector('#sZ [data-probe="T"]'), S1 = document.querySelector('#sZ [data-probe="S1"]'); return { set: !!S1.id && T.dataset.zLayer === S1.id }; });
  expect(r, '★id 없는 떠 있는 것으로 다시 잡자 data-z-layer="" → 층이 풀렸다').toEqual({ set: true });
  expect(await probeAt(page, 50), '★T 가 S1 밑으로 떨어졌다').toBe('T');
});

test('Z23 ★N4 겹친 떠 있는 것이 가림막뿐이거나 가림막이 맨 앞이면 ⌘] = 371 전처럼 흐름 한 칸', async ({ page }) => {
  await scene(page);
  await page.evaluate(() => document.querySelector('#sZ [data-probe="S1"] .shape-block').classList.add('shape-redact'));
  await page.evaluate(async () => { const m = await import(new URL('js/overlay-float.js', document.baseURI).href); m._applyOverlayPos(document.querySelector('#sZ [data-probe="S2"]'), 0, 900); });
  await selT(page); await page.keyboard.press('Meta+BracketRight'); await raf(page);
  expect(await flowOrder(page), '★가림막만 겹친 T 의 ⌘] 가 죽었다(371 전 = 흐름 한 칸)').toEqual(['A', 'C', 'T']);
  await scene(page);
  await page.evaluate(() => document.querySelector('#sZ [data-probe="S1"] .shape-block').classList.add('shape-redact'));
  await selT(page); await page.keyboard.press('Meta+BracketRight'); await raf(page);
  expect(await flowOrder(page), '★맨 앞이 가림막인 섹션에서 ⌘] 가 «이미 맨 앞»으로 죽었다').toEqual(['A', 'C', 'T']);
});

test('Z24 ★N6 닻이 그룹(S1+S2)일 때 그룹을 풀면 자식이 T 아래 그대로', async ({ page }) => {
  await scene(page);
  const g = await page.evaluate(() => { window.deselectAll(); ['S1', 'S2'].forEach((p) => { const u = document.querySelector(`#sZ [data-probe="${p}"]`); (u.querySelector('.shape-block') || u).classList.add('selected'); });
    window.wrapSelectedBlocksInFrame({ asGroup: true }); const G = document.querySelector('#sZ > .frame-block[data-group="true"]'); window.deselectAll(); return G ? { float: G.dataset.overlayBlock } : null; });
  expect(g, '[전제] S1 S2 가 섹션 직속 떠 있는 그룹').toEqual({ float: 'true' });
  await raiseT(page);
  expect(await topAt(page), '[전제] ⌘] 한 번 = 그룹 위').toEqual({ P: 'T', Q: 'T' });
  await page.evaluate(() => { window.ungroupBlock(document.querySelector('#sZ > .frame-block[data-group="true"]')); window.pushHistory('다음 일'); });
  await raf(page);
  expect(await topAt(page), '★그룹을 풀자 자식이 T 위로 튀었다').toEqual({ P: 'T', Q: 'T' });
});

test('Z25 ★N7 열 때(clearHistory) 층을 다시 읽는다 — 옛 개수 값 «1» 이 S1 id 로', async ({ page }) => {
  await scene(page); await raiseT(page);
  const r = await page.evaluate(() => { const T = document.querySelector('#sZ [data-probe="T"]'); T.dataset.zLayer = '1'; window.clearHistory();
    return T.dataset.zLayer === document.querySelector('#sZ [data-probe="S1"]').id; });
  expect(r, '★열기 뒤 첫 push 전까지 낡은 값(패널·⌘] 가 k 0 으로 읽는다)').toBe(true);
});

/* ── 리뷰 r3(~/.gd-work/371-zlayer-r3-261204.md · 지디 261204) 빨강 F1 F3 ── */
test('Z26 ★F1 data-z-layer="" (r1 판 템플릿·밖 클립보드) 이 있어도 섹션 변형 · 섹션 ⌘D 가 멈추지 않는다', async ({ page }) => {
  const errs = await scene(page); await raiseT(page);
  const v = await page.evaluate(() => { const sec = document.getElementById('sZ'); sec.querySelector('[data-probe="T"]').dataset.zLayer = '';
    const n0 = document.querySelectorAll('.section-block').length; let err = null; try { window.createVariation(sec); } catch (e) { err = String(e); }
    return { err, made: document.querySelectorAll('.section-block').length - n0 }; });
  expect(v, '★빈 닻 값에 섹션 변형이 던지고 멈췄다').toEqual({ err: null, made: 1 });
  const n1 = await page.evaluate(() => { const sec = document.getElementById('sZ'); sec.querySelector('[data-probe="T"]').dataset.zLayer = ''; window.deselectAll(); window.selectSection(sec); return document.querySelectorAll('.section-block').length; });
  await page.keyboard.press('Meta+KeyD'); await raf(page);
  expect(await page.evaluate(() => document.querySelectorAll('.section-block').length) - n1, '★빈 닻 값에 섹션 ⌘D 가 사본을 못 만들었다').toBe(1);
  expect(errs.filter((e) => /SyntaxError|querySelector/.test(e)), '★빈 닻 값으로 셀렉터가 던졌다').toEqual([]);
});

test('Z24b ★F3 닻 그룹의 맨 위 자식이 스티커(오버레이 float 아님)여도 풀면 S1 S2 가 T 아래 그대로', async ({ page }) => {
  await scene(page);
  const g = await page.evaluate(() => { const sec = document.getElementById('sZ'); window.deselectAll(); window.selectSection(sec); window.addStickerBlock({});
    const st = [...sec.querySelectorAll('.sticker-block')].pop(); if (!st) return 'no-sticker';
    window._translateSticker?.(st, -(parseInt(st.dataset.x, 10) || 0), -(parseInt(st.dataset.y, 10) || 0));   // 왼위 0,0 — P·Q 점(T 안)을 안 가린다
    window.deselectAll(); ['S1', 'S2'].forEach((p) => { const u = document.querySelector(`#sZ [data-probe="${p}"]`); (u.querySelector('.shape-block') || u).classList.add('selected'); }); st.classList.add('selected');
    window.wrapSelectedBlocksInFrame({ asGroup: true }); const G = sec.querySelector(':scope > .frame-block[data-group="true"]'); window.deselectAll();
    return G ? { float: G.dataset.overlayBlock, topSticker: [...G.children].filter((c) => c.dataset.probe || c.classList.contains('sticker-block')).pop()?.classList.contains('sticker-block') } : 'no-group'; });
  expect(g, '[전제] S1 S2 스티커가 섹션 직속 떠 있는 그룹 · 맨 위 = 스티커').toEqual({ float: 'true', topSticker: true });
  await raiseT(page);
  expect(await topAt(page), '[전제] ⌘] 한 번 = 그룹 위').toEqual({ P: 'T', Q: 'T' });
  await page.evaluate(() => { window.ungroupBlock(document.querySelector('#sZ > .frame-block[data-group="true"]')); window.pushHistory('다음 일'); });
  await raf(page);
  expect(await topAt(page), '★스티커가 맨 위인 그룹을 풀자 S1 S2 가 T 위로 튀었다').toEqual({ P: 'T', Q: 'T' });
});

/* ── 리뷰 r3 F5(/tmp/371-zlayer-r3-261204.md md5 de2da583 · 지디 261205 · 현빈 12478 · 416) 빨강 · F2(414) Z27 = 이 위 따로 쌓음 ── */
test('Z27 ★F2 ⌘Z 뒤(_homeOf 빔) 올린 T 를 제 층 있는 섹션으로 옮겨도 층 0 — ⌘Z 없을 때와 같은 결과', async ({ page }) => {
  await scene(page); await raiseT(page);
  const pre = await page.evaluate(() => { const sec = document.getElementById('sZ'); window.createVariation(sec); window.pushHistory('다음 일');
    const c = [...document.querySelectorAll('.section-block')].find((s) => s.id !== 'sZ' && s.querySelector('[data-probe="T"]')); if (!c) return null; window.__mkF2cid = c.id;   // 이름 안 바꿈 — 히스토리 diff 는 섹션 id 로 맞춰 ⌘Z 가 바꾼 이름까지 되돌린다(지혜맥 r1 no-premise)
    const T2 = c.querySelector('[data-probe="T"]'), S1b = c.querySelector('[data-probe="S1"]');
    document.querySelector('#sZ [data-probe="A"]').dataset.mkF2 = '1'; window.pushHistory('sZ 손댐'); window.__mkF2T = document.querySelector('#sZ [data-probe="T"]');   // ⌘Z 가 sZ 를 다시 지을 거리
    return { own: !!c.id && T2.dataset.zLayer === S1b.id, ovz: S1b.style.getPropertyValue('--ovz') !== '' }; });
  expect(pre, '[전제] 사본 섹션(변형) 에 제 층(T2 → S1 사본 · 칸 값 있음)').toEqual({ own: true, ovz: true });
  await page.evaluate(() => window.undo()); await raf(page);
  const r = await page.evaluate(() => { const T = document.querySelector('#sZ [data-probe="T"]'), c = document.getElementById(window.__mkF2cid);
    if (!T || !c || !T.dataset.zLayer || T === window.__mkF2T) return { premise: { T: !!T, copy: !!c, key: !!T?.dataset.zLayer, rebuilt: T !== window.__mkF2T } };   // ⌘Z 가 T 를 새로 지어야 _homeOf 가 빈다
    c.querySelector('.section-inner').appendChild(T); window.pushHistory('섹션 옮김');
    return { z: T.dataset.zLayer || '', flz: T.style.getPropertyValue('--flz') }; });
  expect(r, '★⌘Z 뒤 옮긴 T 가 새 섹션에서 층을 이어 받았다(⌘Z 없으면 층 0 · 같은 손짓 다른 결과)').toEqual({ z: '', flz: '' });
});

test('Z28 ★F5 캔버스 밖(스크래치 칸) 층 올린 단위는 pushHistory 가 키를 안 지운다 · 세대 안 올림', async ({ page }) => {
  await scene(page); await raiseT(page);
  const r = await page.evaluate(() => { const T = document.querySelector('#sZ [data-probe="T"]'), id = T.dataset.zLayer;
    const box = document.createElement('div'); box.className = 'scratch-item'; box.dataset.mkF5 = '1';
    const inner = document.createElement('div'); inner.className = 'section-inner'; const u = T.cloneNode(true); u.removeAttribute('id'); u.dataset.probe = 'TS'; inner.appendChild(u); box.appendChild(inner);
    document.getElementById('canvas-scaler').appendChild(box);   // 스크래치 칸에 둔 단위(섹션 직속 흐름 아님)
    const g0 = window.__canvasGen(); window.pushHistory('다음 일'); const g1 = window.__canvasGen();
    const out = { key: u.dataset.zLayer === id, same: g1 === g0 }; box.remove(); return out; });
  expect(r, '★스크래치 칸 단위의 층 키를 지웠다(되끌어 와도 층 0) · 그 지움이 편집 세대를 올렸다').toEqual({ key: true, same: true });
});

/* Y2(미카사 88판 · 지디 261205) — 섹션 놓기(section-drag.js inner drop)는 pushHistory 를 옮기기 «앞»에서 부른다 → reconcile 이 옮기기 전 자리(S1)로 판정 · 옮긴 뒤 맞춤 0
   → T 가 S2 직속인데 S1 닻 키 · --flz 가 다음 편집까지 남고 그 사이 ⌘S 면 저장본에 남 섹션 닻 키. Z27(붙여넣기·⌘Z 꼴)과 다른 «사람 길» = 진짜 마우스 끌기(HTML5 dragstart→drop). */
test('Z29 ★Y2 층 올린 T 를 다른 섹션으로 진짜 끌어 놓으면 놓은 직후 층 0 · 저장본에 남 섹션 닻 키 0', async ({ page }) => {
  await scene(page); await raiseT(page);
  const pre = await page.evaluate(async () => {
    const z = document.getElementById('sZ'); window.deselectAll(); window.selectSection(z);
    const s2 = await window.addSection(); s2.id = 'sY';
    const inner = s2.querySelector('.section-inner'); [...inner.children].forEach((x) => { if (!x.classList.contains('drop-indicator')) x.remove(); });
    window.deselectAll(); window.selectSection(s2); window.addTextBlock('body');
    const X = [...inner.children].find((x) => !x.classList.contains('drop-indicator')); X.dataset.probe = 'X';
    window.deselectAll();
    /* addSection·addTextBlock 의 smooth scrollIntoView 가 잰 뒤에 화면을 움직이지 않게 — sZ 를 instant scrollIntoView(진행 중 smooth 를 끊음 · 기다림 0) · 독립 리뷰 r1
       ⛔옛 943cfb48b = 스크롤 조상 전부 (0,0) → 가운데 둔 캔버스가 가로로 밀려 두 점 다 뷰포트 밖(지혜맥 21/21 [전제] elementFromPoint 빈) · inline 'nearest' = 가로 그대로 */
    z.scrollIntoView({ block: 'start', inline: 'nearest', behavior: 'instant' });
    const T = z.querySelector('[data-probe="T"]'), S1 = z.querySelector('[data-probe="S1"]'), k = z.getBoundingClientRect().width / z.offsetWidth;
    const t = T.getBoundingClientRect(), x = X.getBoundingClientRect();
    const from = [t.left + 50 * k, t.top + 100 * k], to = [x.left + x.width / 2, x.bottom - x.height / 4];   // from = Q(T∩S1 · ⌘] 뒤 T 가 위) · to = X 아래쪽 1/4(sY 흐름 안 → X 뒤에 놓임) · 옛 X 밑 +12 = 섹션 밖 canvas-wrap(지혜맥 f2840a7c5 전제 빨강)
    const hit = (p) => { const e = document.elementFromPoint(p[0], p[1]); return { id: e?.id || '', tag: e?.tagName || '', probe: e?.closest('[data-probe]')?.dataset.probe || '', sec: e?.closest('.section-block')?.id || '' }; };
    return { key: !!S1.id && T.dataset.zLayer === S1.id, flz: T.style.getPropertyValue('--flz') !== '', drag: T.getAttribute('draggable'), from, to, hf: hit(from), ht: hit(to), vw: innerWidth, vh: innerHeight };
  });
  expect({ key: pre.key, flz: pre.flz, drag: pre.drag, fromT: pre.hf.probe, toX: pre.ht.probe, toSec: pre.ht.sec, inView: [pre.from, pre.to].every(([x, y]) => x >= 0 && y >= 0 && x < pre.vw && y < pre.vh) },
    `[전제] T 층 올림(S1 닻 · --flz) · 잡는 점 = T · 놓는 점 = sY · 화면 안 — 잡는 점 ${JSON.stringify(pre.from)} ${JSON.stringify(pre.hf)} · 놓는 점 ${JSON.stringify(pre.to)} ${JSON.stringify(pre.ht)} · 뷰포트 ${pre.vw}×${pre.vh}`)
    .toEqual({ key: true, flz: true, drag: 'true', fromT: 'T', toX: 'X', toSec: 'sY', inView: true });
  await page.mouse.move(pre.from[0], pre.from[1]); await page.mouse.down();
  for (let i = 1; i <= 10; i++) await page.mouse.move(pre.from[0] + (pre.to[0] - pre.from[0]) * i / 10, pre.from[1] + (pre.to[1] - pre.from[1]) * i / 10);
  await page.mouse.up(); await raf(page);
  const r = await page.evaluate(() => { const T = document.querySelector('[data-probe="T"]'), y = document.getElementById('sY');
    const d = JSON.parse(window.serializeProject()), p = d.pages.find((x) => x.id === d.currentPageId) || d.pages[0];
    const f = document.createElement('template'); f.innerHTML = p.canvas; const fT = f.content.querySelector('#sY [data-probe="T"]');
    return { moved: !!T && T.parentElement === y?.querySelector('.section-inner'), saved: !!fT, z: T?.dataset.zLayer || '', flz: T?.style.getPropertyValue('--flz') || '', fileKey: fT?.getAttribute('data-z-layer') || '' }; });
  expect({ moved: r.moved, saved: r.saved }, `[전제] 놓은 뒤 T = sY 직속 · 저장본에도 sY 안 — ${JSON.stringify(r)}`).toEqual({ moved: true, saved: true });
  expect({ z: r.z, flz: r.flz, fileKey: r.fileKey }, '★다른 섹션으로 끌어 놓은 T 에 S1 닻 키·--flz 가 남음(다음 편집까지) · 저장본에 남 섹션 닻 키').toEqual({ z: '', flz: '', fileKey: '' });
});

/* ZORDER-SECTION-SPLIT-MERGE-STALE-ANCHOR-01(지디 261205 · 414 독립 리뷰 r1 risk) — section-merge.js 합치기(:72)·분리(:288)도 pushHistory 를 옮기기 «앞»에서만 부른다
   → 옮긴 뒤 층 맞춤 0 · 다음 편집까지 키가 남고 그 사이 ⌘S 면 저장본에 남음. 길 = 진짜 키(⌘M 합치기 · ⌘⇧M 분리 · editor.js:3025·3043). 재현만(고침 0). */
const savedUnit = (page, sel) => page.evaluate((sel) => { const d = JSON.parse(window.serializeProject()), p = d.pages.find((x) => x.id === d.currentPageId) || d.pages[0];
  const f = document.createElement('template'); f.innerHTML = p.canvas; const u = f.content.querySelector(sel); return u ? (u.getAttribute('data-z-layer') || '') : null; }, sel);
/* 덮개(지디 261205 ⓐⓑ) — 단위 u 위에 작은 떠 있는 것(60×20 · 다른 단위와 안 겹치게)을 놓고 진짜 ⌘] 로 올림 */
const liftOver = async (page, secId, probe, ovProbe) => {
  await page.evaluate(async ([secId, probe, ovProbe]) => {
    const sec = document.getElementById(secId), u = sec.querySelector(`.section-inner > [data-probe="${probe}"]`), inner = sec.querySelector('.section-inner');
    const m = await import(new URL('js/overlay-float.js', document.baseURI).href);
    const s = sec.getBoundingClientRect(), t = u.getBoundingClientRect(), k = s.width / sec.offsetWidth;
    const bb = new Set(inner.children); window.deselectAll(); window.selectSection(sec); window.addShapeBlock('rectangle');
    const o = [...inner.children].find((x) => !bb.has(x) && !x.classList.contains('drop-indicator')); o.dataset.probe = ovProbe; m.enterFloat(o);
    o.style.width = '60px'; o.style.height = '20px'; o.dataset.width = '60'; o.dataset.height = '20';
    m._applyOverlayPos(o, Math.round((t.left - s.left) / k), Math.round((t.top - s.top) / k));
    window.deselectAll(); u.querySelector('.text-block').classList.add('selected'); sec.classList.add('selected');
  }, [secId, probe, ovProbe]);
  await page.keyboard.press('Meta+BracketRight'); await raf(page);
  return page.evaluate(([secId, probe, ovProbe]) => { const sec = document.getElementById(secId), u = sec.querySelector(`[data-probe="${probe}"]`), o = sec.querySelector(`[data-probe="${ovProbe}"]`);
    window.deselectAll(); return { key: !!o?.id && u.dataset.zLayer === o.id, flz: u.style.getPropertyValue('--flz') !== '' }; }, [secId, probe, ovProbe]);
};
const keptLayer = (page, secId, probe, ovProbe) => page.evaluate(([secId, probe, ovProbe]) => { const sec = document.getElementById(secId), u = sec?.querySelector(`.section-inner > [data-probe="${probe}"]`), o = sec?.querySelector(`:scope > [data-probe="${ovProbe}"]`);
  return { here: !!u, ovHere: !!o, key: !!o?.id && u?.dataset.zLayer === o.id, flz: (u?.style.getPropertyValue('--flz') || '') !== '' }; }, [secId, probe, ovProbe]);
const unitState = (page) => page.evaluate(() => { const T = document.querySelector('#canvas [data-probe="T"]');
  return { sec: T?.closest('.section-block')?.id || '', direct: !!T?.parentElement?.matches('.section-block > .section-inner'), inPart: !!T?.closest('.section-merged-part'), z: T?.dataset.zLayer || '', flz: T?.style.getPropertyValue('--flz') || '' }; });

test('Z30 ★분리(⌘⇧M) — 합친 상자 뒤 층 올린 T 가 새 섹션으로 가면 그 직후 층 0 · 저장본에 옛 섹션 닻 키 0', async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const clear = (s) => { const i = s.querySelector('.section-inner'); [...i.children].forEach((x) => { if (!x.classList.contains('drop-indicator')) x.remove(); }); return i; };
    const add = (sec, tag) => { const inner = sec.querySelector('.section-inner'), before = new Set(inner.children); window.deselectAll(); window.selectSection(sec); window.addTextBlock('body');
      const u = [...inner.children].find((x) => !before.has(x) && !x.classList.contains('drop-indicator')); u.dataset.probe = tag; return u; };
    const a = await window.addSection(); a.id = 'sZ'; window.applyZoom?.(100); clear(a); add(a, 'A');
    const b = await window.addSection(); b.id = 'sB'; clear(b); add(b, 'B');
    window.deselectAll(); window.selectSection(b);
  });
  await page.keyboard.press('Meta+KeyM'); await raf(page);   // ⌘M = sB 를 바로 위 sZ 로 합침
  const pre = await page.evaluate(async () => {
    const z = document.getElementById('sZ'), P = z?.querySelector('.section-merged-part');
    if (!P) return { part: false };
    const inner = z.querySelector('.section-inner'), before = new Set(inner.children); window.deselectAll(); window.selectSection(z); window.addTextBlock('body');
    const T = [...inner.children].find((x) => !before.has(x) && !x.classList.contains('drop-indicator')); T.dataset.probe = 'T'; T.style.height = '200px';
    const m = await import(new URL('js/overlay-float.js', document.baseURI).href);
    const s = z.getBoundingClientRect(), t = T.getBoundingClientRect(), k = s.width / z.offsetWidth;
    const bb = new Set(inner.children); window.deselectAll(); window.selectSection(z); window.addShapeBlock('rectangle');
    const S1 = [...inner.children].find((x) => !bb.has(x) && !x.classList.contains('drop-indicator')); S1.dataset.probe = 'S1'; m.enterFloat(S1);
    S1.style.width = '200px'; S1.style.height = '200px'; S1.dataset.width = '200'; S1.dataset.height = '200';
    m._applyOverlayPos(S1, Math.round((t.left - s.left) / k), Math.round((t.top - s.top) / k));
    window.deselectAll(); window.clearHistory?.();
    return { part: true, order: [...inner.children].map((x) => x.classList.contains('section-merged-part') ? 'P' : (x.dataset.probe || '')).filter(Boolean).join(','), s1sec: S1.closest('.section-block')?.id };
  });
  expect(pre, '[전제] ⌘M 로 sB 가 sZ 안 상자(P)로 · T 는 P 뒤 · S1 은 sZ 직속 떠 있는 것').toEqual({ part: true, order: 'A,P,T', s1sec: 'sZ' });
  await waitZoomSettled(page, 100);
  await page.evaluate(() => { const u = document.querySelector('#sZ [data-probe="T"]'); window.deselectAll(); u.querySelector('.text-block').classList.add('selected'); u.closest('.section-block').classList.add('selected'); });
  await page.keyboard.press('Meta+BracketRight'); await raf(page);
  const up = await page.evaluate(() => { const T = document.querySelector('#sZ [data-probe="T"]'), S1 = document.querySelector('#sZ [data-probe="S1"]'); return { key: !!S1.id && T.dataset.zLayer === S1.id, flz: T.style.getPropertyValue('--flz') !== '' }; });
  expect(up, '[전제] ⌘] = T 가 S1 위로(닻 S1)').toEqual({ key: true, flz: true });
  expect(await liftOver(page, 'sZ', 'A', 'S0'), '[전제] 덮개 ⓐ — P 앞 A 를 S0 위로(닻 S0)').toEqual({ key: true, flz: true });
  await page.evaluate(() => window.clearHistory?.());
  await page.evaluate(() => { window.deselectAll(); const b = document.querySelector('#sZ .section-merged-part [data-probe="B"]'); b.querySelector('.text-block').classList.add('selected'); b.closest('.section-block').classList.add('selected'); });
  await page.keyboard.press('Meta+Shift+KeyM'); await raf(page);   // ⌘⇧M = 상자 P 와 그 뒤(T)를 새 섹션으로
  const r = await unitState(page);
  expect({ split: r.sec !== 'sZ' && r.sec !== '', direct: r.direct, s1stay: await page.evaluate(() => !!document.querySelector('#sZ [data-probe="S1"]')) },
    `[전제] 분리 뒤 T = 새 섹션 직속 · S1 은 sZ 에 남음 — ${JSON.stringify(r)}`).toEqual({ split: true, direct: true, s1stay: true });
  expect(await keptLayer(page, 'sZ', 'A', 'S0'), '덮개 ⓐ 분리 뒤 P 앞 A(sZ 에 남음)는 층 그대로(닻 S0)').toEqual({ here: true, ovHere: true, key: true, flz: true });
  const file = await savedUnit(page, `#${r.sec} [data-probe="T"]`);
  expect.soft({ z: r.z, flz: r.flz, file }, '★분리로 새 섹션에 간 T 에 sZ(옛 섹션) 닻 키·--flz 가 남음 · 저장본에 남 섹션 닻 키').toEqual({ z: '', flz: '', file: '' });   // soft — 고침 뺀 판에서도 아래 덮개 ⓑ 까지 잰다
  await page.keyboard.press('Meta+KeyZ'); await raf(page);
  expect({ T: await keptLayer(page, 'sZ', 'T', 'S1'), A: await keptLayer(page, 'sZ', 'A', 'S0'), newSec: await page.evaluate((id) => !document.getElementById(id), r.sec) },
    '덮개 ⓑ 분리 ⌘Z = T 가 sZ 로 · 닻 S1 키·--flz 되살림 · A 그대로 · 새 섹션 없어짐')
    .toEqual({ T: { here: true, ovHere: true, key: true, flz: true }, A: { here: true, ovHere: true, key: true, flz: true }, newSec: true });
  expect(errs).toEqual([]);
});

test('Z31 ★합치기(⌘M) — 층 올린 T 가 든 섹션을 위 섹션에 합치면 그 직후 T 층 0(상자 안 = 섹션 직속 아님) · 저장본 키 0', async ({ page }) => {
  await scene(page); await raiseT(page);
  await page.evaluate(async () => {
    const z = document.getElementById('sZ'); window.deselectAll(); window.selectSection(z);
    const top = await window.addSection(); top.id = 'sTop'; z.before(top);   // 장면: 위 섹션 하나(합칠 곳)
    const ti = top.querySelector('.section-inner'); [...ti.children].forEach((x) => { if (!x.classList.contains('drop-indicator')) x.remove(); });
    const before = new Set(ti.children); window.deselectAll(); window.selectSection(top); window.addTextBlock('body');
    [...ti.children].find((x) => !before.has(x) && !x.classList.contains('drop-indicator')).dataset.probe = 'U';
  });
  expect(await liftOver(page, 'sTop', 'U', 'O'), '[전제] 덮개 ⓐ — 합칠 곳 sTop 의 U 를 O 위로(닻 O)').toEqual({ key: true, flz: true });
  await page.evaluate(() => { window.clearHistory?.(); window.deselectAll(); window.selectSection(document.getElementById('sZ')); });
  const pre = await unitState(page);
  expect({ sec: pre.sec, direct: pre.direct, key: pre.z !== '', flz: pre.flz !== '' }, '[전제] T = sZ 직속 · 층 올림').toEqual({ sec: 'sZ', direct: true, key: true, flz: true });
  await page.keyboard.press('Meta+KeyM'); await raf(page);   // ⌘M = sZ 를 바로 위 sTop 으로 합침
  const r = await unitState(page);
  expect({ sec: r.sec, inPart: r.inPart, gone: await page.evaluate(() => !document.getElementById('sZ')) }, `[전제] 합친 뒤 T = sTop 안 상자 속 · sZ 없어짐 — ${JSON.stringify(r)}`).toEqual({ sec: 'sTop', inPart: true, gone: true });
  expect(await keptLayer(page, 'sTop', 'U', 'O'), '덮개 ⓐ 합친 뒤 합칠 곳 U 는 층 그대로(닻 O)').toEqual({ here: true, ovHere: true, key: true, flz: true });
  const file = await savedUnit(page, '#sTop [data-probe="T"]');
  expect.soft({ z: r.z, flz: r.flz, file }, '★합친 상자 속 T(섹션 직속 아님)에 층 키·--flz 가 남음(다음 편집에서야 지워짐) · 저장본에 키').toEqual({ z: '', flz: '', file: '' });   // soft — 고침 뺀 판에서도 아래 덮개 ⓑ 까지 잰다
  await page.keyboard.press('Meta+KeyZ'); await raf(page);
  expect({ T: await keptLayer(page, 'sZ', 'T', 'S1'), U: await keptLayer(page, 'sTop', 'U', 'O') }, '덮개 ⓑ 합치기 ⌘Z = sZ 되살아나 T 닻 S1 키·--flz 되살림 · U 그대로')
    .toEqual({ T: { here: true, ovHere: true, key: true, flz: true }, U: { here: true, ovHere: true, key: true, flz: true } });
});

/* fx-shadows-w5.dom.spec.js — t13B-05 W5 «왕복 · 옛 문서 무변 · 옛 판에서 새 문서 · ⌘Z · 겹 위 표시·클릭 · 내보내기» (대성·지디 261127 묶음)
 *   O1 ★옛 문서 열기 → 다른 블럭 편집 → 저장 = 옛 그림자 블럭(옛 6키 도형·프레임·에셋 + 옛 원 이너 그림자) 바이트 무변
 *   O2 ★새 꼴 문서(fixtures/fx-shadows-new-doc-2d39081af.html = 머리 2d39081af 저장 조각) 열기 — «어느 판에서 돌려도» 오류 0 · 옛 6키 줄 블럭 = 같은 filter ·
 *      배열 블럭이 무엇을 보이나를 [O2] 로 기록(바닥 e005bb293 에서 돌리면 옛 판 모습) · 고르면 패널이 오류 없이 열림 ·
 *      ★에셋 Drop(spread 4) 인라인 box-shadow 는 «어느 판이든 보인다» · 옛 판(fxShadowsOf 없음) 패널엔 그 그림자 카드가 «없다»
 *      (대성 261127 판정 = 0.9.13 알려진 한계: 옛 판 편집은 새 판이 배열을 먼저 읽어 무시 — 고치지 않고 꼴만 기록)
 *   O3 ★⌘Z 한 번 = 한 걸음 — 카드에서 Drop→Inner · 줄 더하기 · 줄 빼기 각각
 *   O4 Inner 건 프레임 — 지나갈 때 덮개(::after 배경)와 Inner(::after box-shadow) 가 같이 · 고르면 선택 외곽선 그대로
 *   O5 Inner 건 프레임 — 지나간 상태에서 자식 자리 클릭·더블클릭 결과(골라진 것) = 걸기 전과 같음
 *   O6 PNG 내보내기(exportSection) — 프레임 Inner 빨강이 PNG 에 찍힘 · 양성대조 = 걸기 전 0
 *   O7 HTML 내보내기 — 산출물을 iframe 에 띄우면 프레임 ::after 에 inset · 도형 svg 필터 · 에셋 ::before inset
 *   O8 ★판 건너 왕복(두 단계 · 지디 리뷰 칼날): O8a 를 «바닥 판»에서 — 새 꼴 문서 열기 → 다른 블럭 편집 → 저장본을 파일(FX_O8_FILE · 기본 /tmp/fx-shadows-o8-saved.html)로 ·
 *      O8b 를 «머리»에서 — 그 파일을 열면 키(data-fx-shadows)가 남아 그림자가 되살아나나(옛 판이 키를 버리면 = 데이터 손실). 파일 없으면 O8b 건너뜀.
 * ⛔page.waitForTimeout 0곳.
 */
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const { bootApp, waitZoomSettled } = require('./_root-harness.js');

const NEW_DOC = fs.readFileSync(path.join(__dirname, 'fixtures', 'fx-shadows-new-doc-2d39081af.html'), 'utf8');
const frame2 = (page) => page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
const load = async (page, html) => {
  await page.evaluate((html) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach(s => s.remove());
    c.insertAdjacentHTML('beforeend', html);
    window.rebindAll?.(); window.watchAllFx?.(document); window.deselectAll?.(); window.applyZoom?.(100);
  }, html);
  await waitZoomSettled(page, 100);
  await frame2(page);
};
const OLD_DOC = `<div class="section-block" id="oS" data-section="1" style="background:#ffffff"><div class="section-hitzone"></div><div class="section-inner">
  <div class="gap-block" data-type="gap" style="height:40px"></div><div class="row" id="oR1" data-layout="stack"><div class="frame-block" id="oShF" data-width="120" data-height="120" style="width: 120px; height: 120px;"><div class="shape-block" data-type="shape" data-shape-type="rectangle" data-shape-color="#3366cc" data-shape-stroke-width="0" id="oSh" data-fx-shadow="on" data-fx-shadow-x="5" data-fx-shadow-blur="6" style="filter: drop-shadow(rgba(0, 0, 0, 0.5) 5px 2px 6px);"><svg class="shape-svg" viewBox="0 0 100 100" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg" style="color: rgb(51, 102, 204); stroke-width: 0; fill: currentcolor; stroke: currentcolor;"><rect x="0" y="0" width="100" height="100" rx="0"></rect></svg></div></div></div>
  <div class="gap-block" data-type="gap" style="height:40px"></div><div class="row" id="oR2" data-layout="stack"><div class="frame-block" id="oFr" data-width="200" data-height="120" data-h-mode="fixed" data-fx-shadow="on" data-fx-shadow-op="80" style="width: 200px; height: 120px; background: rgb(221, 238, 255); filter: drop-shadow(rgba(0, 0, 0, 0.8) 2px 2px 4px);"></div></div>
  <div class="gap-block" data-type="gap" style="height:40px"></div><div class="row" id="oR3" data-layout="stack"><div class="frame-block" id="oElF" data-width="160" data-height="160" style="width: 160px; height: 160px;"><div class="shape-block" data-type="shape" data-shape-type="ellipse" data-shape-color="#3366cc" data-shape-stroke-width="0" id="oEl" data-ellipse-shadow="35"><svg class="shape-svg" viewBox="0 0 100 100" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg" style="color: rgb(51, 102, 204); stroke-width: 0; fill: currentcolor; stroke: currentcolor;"><filter id="eish-oEl" x="-20%" y="-20%" width="140%" height="140%" color-interpolation-filters="sRGB"><feComponentTransfer in="SourceAlpha" result="inv"><feFuncA type="table" tableValues="1 0"></feFuncA></feComponentTransfer><feGaussianBlur in="inv" stdDeviation="5" result="blur"></feGaussianBlur><feOffset in="blur" dx="0" dy="3" result="off"></feOffset><feFlood flood-color="#000000" flood-opacity="0.21" result="col"></feFlood><feComposite in="col" in2="off" operator="in" result="sh"></feComposite><feComposite in="sh" in2="SourceAlpha" operator="in" result="inner"></feComposite><feMerge><feMergeNode in="SourceGraphic"></feMergeNode><feMergeNode in="inner"></feMergeNode></feMerge></filter><ellipse cx="50" cy="50" rx="50" ry="50" filter="url(#eish-oEl)"></ellipse></svg></div></div></div>
  <div class="gap-block" data-type="gap" style="height:40px"></div><div class="row" id="oR4" data-layout="stack"><div class="frame-block" id="oOtherF" data-width="120" data-height="120" style="width: 120px; height: 120px;"><div class="shape-block" data-type="shape" data-shape-type="rectangle" data-shape-color="#cc3366" data-shape-stroke-width="0" id="oOther"><svg class="shape-svg" viewBox="0 0 100 100" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg" style="color: rgb(204, 51, 102); stroke-width: 0; fill: currentcolor; stroke: currentcolor;"><rect x="0" y="0" width="100" height="100" rx="0"></rect></svg></div></div></div>
  <div class="gap-block" data-type="gap" style="height:40px"></div></div></div>`;
const savedOf = (page, ids) => page.evaluate((ids) => { const d = document.createElement('div'); d.innerHTML = window.getSerializedCanvas(); return Object.fromEntries(ids.map((id) => [id, d.querySelector('#' + id)?.outerHTML ?? null])); }, ids);

test('O1 ★옛 문서 열기 → 다른 블럭 편집 → 저장 = 옛 그림자 블럭 바이트 무변', async ({ page }) => {
  await page.setViewportSize({ width: 1400, height: 1400 });
  const errs = await bootApp(page);
  await load(page, OLD_DOC);
  const ids = ['oSh', 'oFr', 'oEl'];
  const s0 = await savedOf(page, ids);
  expect(Object.values(s0).every(Boolean), '[전제] 저장본에 셋').toBe(true);
  await page.evaluate(() => window.setFxShadows(document.getElementById('oOther'), [{ type: 'inner', y: 5 }, { type: 'drop', x: 3 }]));
  await page.evaluate(() => window.pushHistory?.('효과'));
  await frame2(page);
  expect(await savedOf(page, ids), '다른 블럭을 고친 뒤 저장 — 옛 셋 바이트 무변').toEqual(s0);
  expect(errs).toEqual([]);
});

test('O2 ★새 꼴 문서 열기 — 오류 0 · 옛 6키 줄 = 같은 filter · 배열 블럭 모습 기록 · 패널 열림', async ({ page }) => {
  await page.setViewportSize({ width: 1400, height: 1400 });
  const errs = await bootApp(page);
  await load(page, NEW_DOC);
  const look = await page.evaluate(() => {
    const g = (id) => document.getElementById(id);
    const fr = g('nFr'), a = g('nA'), m = g('nMulti');
    return {
      flatFilter: g('nFlat')?.style.filter || '',
      multiSvgFilter: !!m?.querySelector('svg > filter[id^="fxsh-"]'),
      frameAfterShadow: fr ? getComputedStyle(fr, '::after').boxShadow : null,
      assetBoxShadow: a?.style.boxShadow || '',
      assetBeforeShadow: a ? getComputedStyle(a, '::before').boxShadow : null,
      cardKnows: typeof window.fxShadowsOf === 'function' ? window.fxShadowsOf(m).length : 'no-fxShadowsOf',
    };
  });
  console.log('[O2] ' + JSON.stringify(look));
  expect(look.flatFilter, '옛 6키로 적힌 줄 = 어느 판이든 같은 filter').toContain('3px 3px 4px');
  expect(look.assetBoxShadow, '에셋 Drop spread 인라인 = 어느 판이든 보인다').toContain('4px');
  const oldBuild = look.cardKnows === 'no-fxShadowsOf';
  for (const id of ['nMulti', 'nFr', 'nA']) {
    const p = await page.evaluate((id) => { const e = document.getElementById(id); e.scrollIntoView({ block: 'center' }); const q = e.getBoundingClientRect(); return [q.left + 10, q.top + q.height / 2]; }, id);
    await page.evaluate(() => window.deselectAll?.()); await page.mouse.click(p[0], p[1]);
    await expect.poll(() => page.evaluate(() => (document.querySelector('#panel-right')?.textContent || '').length > 0)).toBe(true);
    if (id === 'nA' && oldBuild) expect(await page.evaluate(() => !!document.getElementById('asset-fxsh-card')), '옛 판 패널엔 배열 그림자 카드 없음(보이나 못 고침)').toBe(false);
  }
  expect(errs, '새 꼴 문서를 열고 골라도 오류 0').toEqual([]);
});

const CARD_SCENE = `<div class="section-block" id="uS" data-section="1"><div class="section-hitzone"></div><div class="section-inner"><div class="gap-block" data-type="gap" style="height:40px"></div><div class="row" id="uR" data-layout="stack"></div><div class="gap-block" data-type="gap" style="height:40px"></div></div></div>`;
async function cardScene(page) {
  await page.setViewportSize({ width: 1400, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate((html) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach(s => s.remove());
    c.insertAdjacentHTML('beforeend', html);
    const { block: sb } = window.makeShapeBlock('rectangle'); sb.id = 'uSh';
    const w = document.createElement('div'); w.className = 'frame-block'; w.id = 'uShF'; w.dataset.width = '100'; w.dataset.height = '100'; w.style.width = '100px'; w.style.height = '100px';
    w.appendChild(sb); document.getElementById('uR').appendChild(w);
    window.rebindAll?.(); window.deselectAll?.(); window.applyZoom?.(100);
  }, CARD_SCENE);
  await waitZoomSettled(page, 100);
  const p = await page.evaluate(() => { const e = document.getElementById('uSh'); e.scrollIntoView({ block: 'center' }); const q = e.getBoundingClientRect(); return [q.left + q.width / 2, q.top + q.height / 2]; });
  await page.mouse.click(p[0], p[1]);
  await expect.poll(() => page.evaluate(() => !!document.getElementById('shape-fx-add'))).toBe(true);
  await page.selectOption('#shape-fx-add', 'shadow');
  await expect.poll(() => page.evaluate(() => !!document.getElementById('shape-fxsh-card'))).toBe(true);
  await page.evaluate(() => { const b = document.getElementById('shape-fxsh-body'); if (b && b.hidden) document.getElementById('shape-fxsh-head').click(); });
  return errs;
}
const rowsKey = (page) => page.evaluate(() => JSON.stringify(window.fxShadowsOf(document.getElementById('uSh'))));
const undo = async (page) => { await page.evaluate(() => document.activeElement?.blur?.()); await page.keyboard.press('Meta+z'); };

test('O3 ★⌘Z 한 번 = 한 걸음 — Drop→Inner · 줄 더하기 · 줄 빼기', async ({ page }) => {
  const errs = await cardScene(page);
  const k0 = await rowsKey(page);
  await page.click('#shape-fxsh-add');
  await expect.poll(() => page.evaluate(() => window.fxShadowsOf(document.getElementById('uSh')).length)).toBe(2);
  const k1 = await rowsKey(page);
  await page.selectOption('#shape-fxsh-r1-type', 'inner');
  await expect.poll(() => rowsKey(page)).not.toBe(k1);
  const k2 = await rowsKey(page);
  await page.click('#shape-fxsh-r1-row-del');
  await expect.poll(() => rowsKey(page)).not.toBe(k2);
  await undo(page); await expect.poll(() => rowsKey(page), '⌘Z ① = 줄 빼기 전').toBe(k2);
  await undo(page); await expect.poll(() => rowsKey(page), '⌘Z ② = Drop→Inner 전').toBe(k1);
  await undo(page); await expect.poll(() => rowsKey(page), '⌘Z ③ = 줄 더하기 전').toBe(k0);
  expect(errs).toEqual([]);
});

async function innerFrame(page, withShadow) {
  await page.setViewportSize({ width: 1400, height: 1000 });
  const errs = await bootApp(page);
  await page.evaluate((withShadow) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach(s => s.remove());
    c.insertAdjacentHTML('beforeend', `<div class="section-block" id="hS" data-section="1"><div class="section-hitzone"></div><div class="section-inner"><div class="gap-block" data-type="gap" style="height:60px"></div><div class="row" id="hR" data-layout="stack"></div><div class="gap-block" data-type="gap" style="height:60px"></div></div></div>`);
    const fr = window.makeFrameBlock({ fullWidth: false }); fr.id = 'hFr';
    fr.style.width = '240px'; fr.dataset.width = '240'; fr.style.height = '200px'; fr.dataset.height = '200'; fr.dataset.hMode = 'fixed'; fr.style.minHeight = '200px'; fr.style.background = '#ddeeff';
    document.getElementById('hR').appendChild(fr);
    const { block: sb } = window.makeShapeBlock('rectangle'); sb.id = 'hKid';
    fr.appendChild(sb);
    window.rebindAll?.(); window.deselectAll?.(); window.applyZoom?.(100);
    if (withShadow) window.setFxShadows(fr, [{ type: 'inner', x: 0, y: 8, blur: 0, spread: 0, color: '#ff0000', op: 100 }], { history: false });
  }, withShadow);
  await waitZoomSettled(page, 100);
  return errs;
}
const kidCenter = (page) => page.evaluate(() => { const e = document.getElementById('hKid'); e.scrollIntoView({ block: 'center' }); const q = e.getBoundingClientRect(); return [q.left + q.width / 2, q.top + q.height / 2]; });

test('O4 Inner 건 프레임 — 지나갈 때 덮개 + Inner 같이 · 고르면 선택 외곽선', async ({ page }) => {
  const errs = await innerFrame(page, true);
  const [x, y] = await kidCenter(page);
  await page.mouse.move(x, y);
  await frame2(page);
  const hov = await page.evaluate(() => { const f = document.getElementById('hFr'); const a = getComputedStyle(f, '::after'); return { hover: f.matches(':hover'), bg: a.backgroundColor, bs: a.boxShadow }; });
  expect(hov.hover, '[전제] 지나가는 중').toBe(true);
  expect(hov.bs, 'Inner 그대로').toContain('inset');
  expect(hov.bg, '지나갈 때 덮개 칠 그대로').not.toBe('rgba(0, 0, 0, 0)');
  await page.evaluate(() => window.selectFrame?.(document.getElementById('hFr')) ?? document.getElementById('hFr').classList.add('selected'));
  await frame2(page);
  const sel = await page.evaluate(() => { const f = document.getElementById('hFr'); const s = getComputedStyle(f); return { sel: f.classList.contains('selected'), ow: s.outlineWidth, os: s.outlineStyle, bs: getComputedStyle(f, '::after').boxShadow }; });
  expect(sel.sel).toBe(true);
  expect(sel.os, '선택 외곽선').not.toBe('none');
  expect(sel.bs).toContain('inset');
  expect(errs).toEqual([]);
});

test('O5 Inner 건 프레임 — 지나간 상태 클릭·더블클릭 결과 = 걸기 전과 같음', async ({ page }) => {
  const run = async (withShadow) => {
    await innerFrame(page, withShadow);
    const [x, y] = await kidCenter(page);
    await page.mouse.move(x, y); await frame2(page);
    const hitHover = await page.evaluate(([x, y]) => document.elementFromPoint(x, y)?.id || null, [x, y]);
    await page.mouse.click(x, y); await frame2(page);
    const afterClick = await page.evaluate(() => [...document.querySelectorAll('#canvas .selected')].map((e) => e.id).join(','));
    await page.mouse.dblclick(x, y); await frame2(page);
    const afterDbl = await page.evaluate(() => [...document.querySelectorAll('#canvas .selected')].map((e) => e.id).join(','));
    return { hitHover, afterClick, afterDbl };
  };
  const off = await run(false);
  const on = await run(true);
  console.log('[O5] ' + JSON.stringify({ off, on }));
  expect(on).toEqual(off);
});

/* 실앱 PNG = main.js 'capture-section-cdp' — 하네스엔 electronAPI 가 없어 그림이 null(대성 261127 게이트) → export-all-hidden-variant 의 같은 손을 빌림 */
async function installCdpCapture(page) {
  const cdp = await page.context().newCDPSession(page);
  await page.exposeFunction('__cdpShot', async ({ x = 0, y = 0, width, height, scale = 1 }) => {
    const r = await cdp.send('Page.captureScreenshot', { format: 'png', clip: { x: Math.round(x), y: Math.round(y), width: Math.ceil(width), height: Math.ceil(height), scale }, captureBeyondViewport: true, fromSurface: true });
    return r.data;
  });
}
const proxyCdp = (page) => page.evaluate(() => { const old = window.electronAPI || {}; window.electronAPI = new Proxy({}, { get: (t, k) => (k === 'captureSectionCdp' ? (o) => window.__cdpShot(o) : old[k]) }); });

test('O6 PNG 내보내기 — 프레임 Inner 빨강이 찍힘 · 양성대조 0', async ({ page }) => {
  await installCdpCapture(page);
  const reds = async (withShadow) => {
    await innerFrame(page, withShadow);
    await proxyCdp(page);
    return page.evaluate(async () => {
      let url;
      try { url = await window.exportSection(document.getElementById('hS'), 'png', 860, { returnDataUrl: true }); }
      catch (e) { return { err: 'export ' + (e && (e.message || e.type) || String(e)), src: String(e?.target?.src || e?.target?.href?.baseVal || '').slice(0, 120), tag: e?.target?.tagName || null }; }
      if (typeof url !== 'string' || !url.startsWith('data:image/png')) return { err: 'not png ' + String(url).slice(0, 40) };
      const img = new Image(); img.src = url; await img.decode();
      const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const x = c.getContext('2d'); x.drawImage(img, 0, 0);
      const d = x.getImageData(0, 0, img.width, img.height).data; let n = 0;
      for (let i = 0; i < d.length; i += 4) if (d[i] > 200 && d[i + 1] < 60 && d[i + 2] < 60) n++;
      return n;
    });
  };
  const off = await reds(false), on = await reds(true);
  console.log('[O6] ' + JSON.stringify({ off, on }));
  expect(off.err, `[전제] 걸기 전 내보내기가 돌았다 ${JSON.stringify(off)}`).toBeUndefined();
  expect(on.err, `걸고 내보내기가 돌았다 ${JSON.stringify(on)}`).toBeUndefined();
  expect(off, '[양성대조] 걸기 전 빨강 0').toBe(0);
  expect(on, 'PNG 에 Inner 띠(240 × 8 ≈ 1900px 쯤)').toBeGreaterThan(800);
});

test('O7 HTML 내보내기 — 산출물에서 프레임 ::after inset · 도형 svg 필터 · 에셋 ::before inset', async ({ page }) => {
  await page.setViewportSize({ width: 1400, height: 1400 });
  await bootApp(page);
  await load(page, NEW_DOC);
  const body = await page.evaluate(async () => {
    const OrigBlob = window.Blob; const oc = HTMLAnchorElement.prototype.click; let b = null;
    HTMLAnchorElement.prototype.click = function () {};
    window.Blob = function (parts, o) { b = (parts || []).join(''); return new OrigBlob(parts, o); };
    try { await (window.__admin ? window.__admin._forceState({ ok: true, isAdmin: true }) : (window.animGifVisible = () => true), window.exportHTMLFile()); }
    finally { window.Blob = OrigBlob; HTMLAnchorElement.prototype.click = oc; }
    return b;
  });
  expect(body && body.length, '[전제] HTML 이 나왔다').toBeGreaterThan(1000);
  const r = await page.evaluate(async (html) => {
    const f = document.createElement('iframe'); f.style.cssText = 'position:fixed;left:0;top:0;width:1200px;height:1200px;'; document.body.appendChild(f);
    await new Promise((res) => { f.onload = res; f.srcdoc = html; });
    const d = f.contentDocument;
    const fr = d.querySelector('#nFr, [data-fx-shadows].frame-block'), a = d.querySelector('#nA, [data-fx-shadows].asset-block'), m = d.querySelector('#nMulti');
    const out = { fr: fr ? getComputedStyle(fr, '::after').boxShadow : null, a: a ? getComputedStyle(a, '::before').boxShadow : null, svg: !!m?.querySelector('svg filter') };
    f.remove(); return out;
  }, body);
  console.log('[O7] ' + JSON.stringify(r));
  expect(r.fr, '프레임 Inner').toContain('inset');
  expect(r.a, '에셋 Inner').toContain('inset');
  expect(r.svg, '도형 svg 필터').toBe(true);
});

const O8_FILE = process.env.FX_O8_FILE || '/tmp/fx-shadows-o8-saved.html';
test('O8a 바닥 판에서 — 새 꼴 문서 열기 → 다른 블럭 편집 → 저장본을 파일로', async ({ page }) => {
  await page.setViewportSize({ width: 1400, height: 1400 });
  const errs = await bootApp(page);
  await load(page, NEW_DOC);
  await page.evaluate(() => { const g = document.querySelector('.gap-block'); if (g) g.style.height = '44px'; window.pushHistory?.('편집'); });
  const saved = await page.evaluate(() => { const sec = document.getElementById('nS'); const s = window.serializeSectionClone ? window.serializeSectionClone(sec) : sec.outerHTML; return typeof s === 'string' ? s : (s && s.outerHTML) || ''; });
  fs.writeFileSync(O8_FILE, saved);
  const keep = await page.evaluate((s) => { const d = document.createElement('div'); d.innerHTML = s; return ['nMulti', 'nFr', 'nA'].map((id) => [id, d.querySelector('#' + id)?.dataset.fxShadows ? 'key' : 'none', (d.querySelector('#' + id)?.getAttribute('style') || '').includes('--fxsh-inner') ? 'var' : '-']); }, saved);
  console.log('[O8a] ' + JSON.stringify({ bytes: saved.length, keep }));
  expect(errs).toEqual([]);
});

test('O8b 머리에서 — 바닥 저장본 다시 열기 = 그림자 되살아남', async ({ page }) => {
  test.skip(!fs.existsSync(O8_FILE), `O8a 파일 없음(${O8_FILE})`);
  await page.setViewportSize({ width: 1400, height: 1400 });
  const errs = await bootApp(page);
  await load(page, fs.readFileSync(O8_FILE, 'utf8'));
  const look = await page.evaluate(() => {
    const g = (id) => document.getElementById(id);
    return { multiRows: window.fxShadowsOf(g('nMulti')).length, multiSvg: !!g('nMulti')?.querySelector('svg > filter[id^="fxsh-"]'),
      frRows: window.fxShadowsOf(g('nFr')).length, frAfter: getComputedStyle(g('nFr'), '::after').boxShadow,
      aRows: window.fxShadowsOf(g('nA')).length, aBefore: getComputedStyle(g('nA'), '::before').boxShadow };
  });
  console.log('[O8b] ' + JSON.stringify(look));
  expect(look.multiRows, '도형 배열 키 남음').toBe(2);
  expect(look.multiSvg, '도형 svg 필터 되살아남').toBe(true);
  expect(look.frRows).toBe(1);
  expect(look.frAfter, '프레임 Inner 되살아남').toContain('inset');
  expect(look.aRows).toBe(2);
  expect(look.aBefore, '에셋 Inner 되살아남').toContain('inset');
  expect(errs).toEqual([]);
});

/* sec-stored-svg-draw.dom.spec.js — 저장·불러온 svg 를 «세척 없이 innerHTML» 하던 8곳 (SEC 261114 · 지디 결정 — 피그마 에셋 가져오기 앞 단독 커밋)
 *   위협: 손댄 프로젝트 파일·라이브러리 폴더·localStorage 즐겨찾기 안의 svg 문자열(어제 SEC-VECTOR-SVG-RAW-01 과 같은 길).
 *   고침: 8곳 모두 «그릴 때» js/util/sanitize-svg.js sanitizeSvgString — 저장 형식·데이터는 그대로.
 *   P1 prop-iconify.js 라이브러리 미리보기 · P2 같은 곳 «적용»(블럭 DOM·dataset.iconSvg) · P3 sticker-block.js 아이콘 스티커
 *   P4 prop-sticker.js 스티커 즐겨찾기 미리보기 · P5 iconify-panel.js 아이콘 창 즐겨찾기 칸 · P6 같은 창 «고른 아이콘» 미리보기
 *   P7 modal-block.js 모달 아이콘 · P8 canvas-block.js 카드 아이콘
 *   G1 [지킴] 멀쩡한 아이콘식 svg(g·path·defs·linearGradient·stop-color 속성)는 세척 뒤에도 도형·그라데이션 수가 같다(P3 길)
 *   P11 (0.9.13 144행 · 261126 allowText) 글자 든 라이브러리 svg — 미리보기(썸네일)·적용에 <text>·<tspan> 글자가 그려진다 · 글자 안·위 독(on* · href · textPath · script · 실체참조 태그 · @font-face)은 안 산다
 *       양성대조: prop-iconify.js 미리보기·적용 두 줄의 `allowText: true` 를 빼면 P11 빨강(글자 0)
 *   ── 2차(인텔 전수 modal-icon-img-fallback I0·I1·I3 회귀 · 지디 261114) — 저장된 아이콘이 iconify «<img src=https://…> 폴백»일 수 있다 ──
 *   P9  모달 아이콘 · P10 아이콘 스티커 — <img> 폴백에 onerror·onload 를 심어도: img 는 «그려진다»(https src 그대로) · on* 0 · 표식 0
 *       고침: 6곳(P3~P8)이 sanitizeIconMarkup(svg 면 sanitizeSvgString · <img> 하나면 다시 지음 · 그 밖 '')
 *       양성대조: modal-block.js `? sanitizeIconMarkup(svg)` → `? sanitizeSvgString(svg)` 면 P9 ＋ modal-icon-img-fallback I0·I1·I3 빨강
 *                · sticker-block.js `sanitizeIconMarkup(iconSvg, …)` → `sanitizeSvgString(iconSvg, …)` 면 P10 빨강(261120: 둘째 인자 = id 접두사)
 * 칸마다 단언(그 그릇 안 svg 들만): on* 속성 0 · image/script/foreignObject/img 0 · ★멀쩡한 path 는 남는다(빈 그림 초록 금지) · pageerror 0.
 *   표식(window.__pwn*)은 덤 — 비동기(onerror)는 고정 대기 없이는 못 기다리므로 판정은 «DOM 에 핸들러가 없다»가 본체다.
 * 양성대조: 그 칸의 한 줄에서 sanitizeSvgString( … ) 를 걷으면(날것으로 되돌리면) 그 칸만 빨강.
 *   P1 js/props/prop-iconify.js `cell.innerHTML = sanitizeSvgString(res.svg, …)` · P2 같은 파일 `const svg = sanitizeSvgString(res.svg, …)`(261120: 접두사·dropped 인자)
 *   P3 js/blocks/sticker-block.js `block.innerHTML = sanitizeSvgString(iconSvg)` · P4 js/props/prop-sticker.js `holder.innerHTML = sanitizeSvgString(p.iconSvg)`
 *   P5 js/panels/iconify-panel.js `holder.innerHTML = sanitizeSvgString(p.iconSvg)` · P6 같은 파일 `holder.innerHTML = sanitizeSvgString(sel.svg)`
 *   P7 js/blocks/modal-block.js `? sanitizeSvgString(svg)` · P8 js/blocks/canvas-block.js `wrap.innerHTML = sanitizeSvgString(card.icon.svg)`
 * ⛔네트워크 0 — api.iconify.design 은 route 로 끊는다. ⚠️실제 Iconify 아이콘 표본의 모양 유지는 이 파일이 못 잰다(G1 은 손으로 쓴 꼴).
 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const { rpTabFor } = require('./_comp-tab.js');   // FIXQ-0914 ⓐ·S P2·P11~P14 — ③ 켬: #icn-preset-grid = prop-iconify sec(special)(같은 절 tabmove-③ #icn-preset-cat notab→component special · 13590) → Component 탭에서 누름

const OK_D = 'M1 1h22v22H1z';
const EVIL = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" onload="window.__pwnA=1">`
  + `<path d="${OK_D}" fill="currentColor"/>`
  + `<image href="data:," onerror="window.__pwnB=1"/>`
  + `<script>window.__pwnC=1</script>`
  + `<foreignObject width="10" height="10"><img src="data:," onerror="window.__pwnD=1"></foreignObject></svg>`;

async function boot(page) {
  await page.route('https://api.iconify.design/**', (r) => r.abort());
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); window.deselectAll?.(); window.selectSection(c.querySelector('.section-block'));
  });
  return errs;
}
/** 그릇(sel) 안 svg 들을 잰다. */
async function inspect(page, sel) {
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  return page.evaluate(([sel, okD]) => {
    const root = document.querySelector(sel);
    if (!root) return { missing: sel };
    const svgs = [...root.querySelectorAll('svg')];
    const all = svgs.flatMap((s) => [s, ...s.querySelectorAll('*')]);
    return {
      svgs: svgs.length,
      onAttrs: all.filter((e) => [...e.attributes].some((a) => /^on/i.test(a.name))).length,
      bad: root.querySelectorAll('svg image, svg script, svg foreignObject, svg img').length,
      okPaths: all.filter((e) => e.tagName.toLowerCase() === 'path' && e.getAttribute('d') === okD).length,
      flags: ['__pwnA', '__pwnB', '__pwnC', '__pwnD'].filter((k) => window[k]),
    };
  }, [sel, OK_D]);
}
function judge(r, errs, label) {
  expect(r.missing, `[전제] ${label} 그릇이 없다`).toBeUndefined();
  expect(r.svgs, `[전제] ${label} svg 가 그려졌다`).toBeGreaterThan(0);
  expect(r.okPaths, `★${label} 멀쩡한 path 가 사라졌다(빈 그림)`).toBeGreaterThan(0);
  expect(r.onAttrs, `★${label} on* 핸들러가 DOM 에 남았다(세척 없이 innerHTML)`).toBe(0);
  expect(r.bad, `★${label} image/script/foreignObject/img 가 DOM 에 남았다`).toBe(0);
  expect(r.flags, `★${label} 핸들러가 실행됐다`).toEqual([]);
  expect(errs, errs.join(' | ')).toEqual([]);
}

/** 라이브러리(svgPresets) 가짜 — 카테고리 qa 에 evil.svg 하나. 나머지 electronAPI 는 하네스와 같이 null. */
async function fakeLibrary(page, svg = EVIL) {
  await page.evaluate((evil) => {
    const svgPresets = {
      list: async () => ({ ok: true, categories: [{ name: 'qa', items: [{ name: 'evil', file: 'evil.svg' }] }] }),
      read: async () => ({ ok: true, svg: evil }),
    };
    window.electronAPI = new Proxy({ svgPresets }, { get: (t, k) => (k in t ? t[k] : () => Promise.resolve(null)) });
  }, svg);
}
async function iconifyPanel(page, svg) {
  await fakeLibrary(page, svg);
  await page.evaluate(() => {
    // addIconifyBlock 은 { row, block } 을 돌려준다(블럭 클래스는 .icon-block — 인텔 r: .iconify-block 으로 찾다 TypeError)
    const b = window.addIconifyBlock('mdi:star', '<svg viewBox="0 0 24 24"><path d="M2 2h4v4H2z"/></svg>', 64)?.block;
    if (!b) throw new Error('[전제] addIconifyBlock 이 블럭을 안 돌려줬다');
    b.id = 'qaI'; window.showIconifyProperties(b);
  });
  await page.waitForFunction(() => !!document.querySelector('#icn-preset-grid button[data-file="evil.svg"] svg'), null, { timeout: 5000 });
  await rpTabFor(page, '#icn-preset-grid', 'component');
}

test('P1 라이브러리 미리보기(prop-iconify) — 세척본만 그린다', async ({ page }) => {
  const errs = await boot(page);
  await iconifyPanel(page);
  judge(await inspect(page, '#icn-preset-grid'), errs, 'P1');
});

test('P2 라이브러리 «적용»(prop-iconify) — 블럭과 dataset 에 세척본', async ({ page }) => {
  const errs = await boot(page);
  await iconifyPanel(page);
  await page.click('#icn-preset-grid button[data-file="evil.svg"]');
  await page.waitForFunction(() => document.getElementById('qaI')?.dataset.iconName === 'preset:qa/evil', null, { timeout: 5000 });
  judge(await inspect(page, '#qaI'), errs, 'P2');
  const ds = await page.evaluate(() => document.getElementById('qaI').dataset.iconSvg || '');
  expect(ds, '★P2 dataset.iconSvg 에 핸들러가 남았다(다음 그리기·저장으로 이어진다)').not.toMatch(/\son[a-z]+\s*=|<script|<image|foreignObject/i);
});

test('P3 아이콘 스티커(sticker-block) — 저장된 data-icon-svg 를 그릴 때 거른다', async ({ page }) => {
  const errs = await boot(page);
  await page.evaluate((evil) => {
    const sec = document.querySelector('#canvas .section-block');
    const before = new Set(sec.querySelectorAll('.sticker-block'));
    window.addStickerBlock({ shape: 'icon', iconSvg: evil });
    [...sec.querySelectorAll('.sticker-block')].find((x) => !before.has(x)).id = 'qaS';
  }, EVIL);
  judge(await inspect(page, '#qaS'), errs, 'P3');
});

const FAV = (evil) => JSON.stringify([{ shape: 'icon', iconSvg: evil, iconName: 'qa', iconColor: '#222222', size: '64' }]);

test('P4 스티커 즐겨찾기 미리보기(prop-sticker) — localStorage svg 를 거른다', async ({ page }) => {
  const errs = await boot(page);
  await page.evaluate((fav) => {
    localStorage.setItem('goditor.stickerFavorites', fav);
    const sec = document.querySelector('#canvas .section-block');
    const before = new Set(sec.querySelectorAll('.sticker-block'));
    window.addStickerBlock({ shape: 'circle' });
    const b = [...sec.querySelectorAll('.sticker-block')].find((x) => !before.has(x));
    window.showStickerProperties(b);
  }, FAV(EVIL));
  await page.waitForFunction(() => !!document.querySelector('#stk-fav-grid .stk-fav-icon svg'), null, { timeout: 5000 });
  judge(await inspect(page, '#stk-fav-grid'), errs, 'P4');
});

async function iconifyModalFav(page) {
  await page.evaluate((fav) => { localStorage.setItem('goditor.stickerFavorites', fav); window.openIconifyModal(() => {}, { favorites: true }); }, FAV(EVIL));
  await page.click('.iconify-subtab[data-subtab="favorite"]');
  await page.waitForFunction(() => !!document.querySelector('#iconify-fav-grid .iconify-fav-svg svg'), null, { timeout: 5000 });
}

test('P5 아이콘 창 즐겨찾기 칸(iconify-panel) — 거른다', async ({ page }) => {
  const errs = await boot(page);
  await iconifyModalFav(page);
  judge(await inspect(page, '#iconify-fav-grid'), errs, 'P5');
});

test('P6 아이콘 창 «고른 아이콘» 미리보기(iconify-panel) — 거른다', async ({ page }) => {
  const errs = await boot(page);
  await iconifyModalFav(page);
  await page.click('#iconify-fav-grid .iconify-fav-cell');
  await page.waitForFunction(() => !!document.querySelector('#iconify-selected-preview svg'), null, { timeout: 5000 });
  judge(await inspect(page, '#iconify-selected-preview'), errs, 'P6');
});

test('P7 모달 아이콘(modal-block) — 저장된 data-icon-svg 를 그릴 때 거른다', async ({ page }) => {
  const errs = await boot(page);
  await page.evaluate((evil) => {
    const { row, block } = window.makeModalBlock({ variant: 'icon' });
    block.id = 'qaM'; block.dataset.iconSvg = evil;
    document.querySelector('#canvas .section-block .section-inner').appendChild(row || block);
    window.renderModalBlock(block);
  }, EVIL);
  judge(await inspect(page, '#qaM'), errs, 'P7');
});

test('P8 카드 아이콘(canvas-block) — 카드 데이터의 icon.svg 를 그릴 때 거른다', async ({ page }) => {
  const errs = await boot(page);
  await page.evaluate((evil) => {
    const made = window.makeCanvasBlock({ cardMode: 'simple', iconMode: true, cards: [{ title: 't', desc: '', imgSrc: '', cellBg: '', icon: { svg: evil } }] });
    const b = made.block || made; b.id = 'qaC';
    document.querySelector('#canvas .section-block .section-inner').appendChild(made.row || b);
    window.renderCanvas(b);
  }, EVIL);
  judge(await inspect(page, '#qaC'), errs, 'P8');
});

test('G1 [지킴] 멀쩡한 아이콘식 svg 는 세척 뒤에도 같은 모양(도형·그라데이션 수)', async ({ page }) => {
  const errs = await boot(page);
  const GOOD = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"><defs><linearGradient id="qg" x1="0" y1="0" x2="1" y2="1">'
    + '<stop offset="0" stop-color="#ff0000"/><stop offset="1" stop-color="#0000ff"/></linearGradient></defs>'
    + `<g stroke="currentColor" stroke-width="2"><path d="${OK_D}"/><circle cx="12" cy="12" r="4"/></g><path d="M4 20h16" fill="url(#qg)"/></svg>`;
  const r = await page.evaluate((good) => {
    const sec = document.querySelector('#canvas .section-block');
    const before = new Set(sec.querySelectorAll('.sticker-block'));
    window.addStickerBlock({ shape: 'icon', iconSvg: good });
    const b = [...sec.querySelectorAll('.sticker-block')].find((x) => !before.has(x));
    const q = (s) => b.querySelectorAll(s).length;
    const gid = b.querySelector('svg linearGradient')?.id || null;
    return { path: q('svg path'), circle: q('svg circle'), stop: q('svg stop'), grad: q('svg linearGradient'),
      gradFill: b.querySelector('svg path[fill^="url(#"]')?.getAttribute('fill') || null, gid,
      gidInDoc: gid ? document.querySelectorAll(`[id="${CSS.escape(gid)}"]`).length : 0, blockId: b.id };
  }, GOOD);
  /* ★기대 바뀜(VISUAL-9-SVG-ICON-ID-TEXT-01 · 0.9.13 144행 · 지디 261120): 아이콘 스티커는 id 든 svg 에 «블럭 id 접두사»(stk-<블럭id>-)를 붙인다
     — 같은 clip0/qg 를 쓰는 아이콘끼리 서로의 틀을 잡던 버그 고침. 그래서 url(#qg) 그대로가 아니라 «url(#접두사qg) 이고 그 id 가 문서에 1개».
     모양(도형·그라데이션 수)·참조가 제 그라데이션을 가리킴은 그대로 잰다. 세척 경계(P1~P10)는 이 파일에서 손대지 않았다. */
  expect({ path: r.path, circle: r.circle, stop: r.stop, grad: r.grad }).toEqual({ path: 2, circle: 1, stop: 2, grad: 1 });
  expect(r.gid, '그라데이션 id = 블럭 id 접두사 + qg').toBe(`stk-${r.blockId.replace(/[^A-Za-z0-9_-]/g, '')}-qg`);
  expect(r.gradFill, '채움 참조 = 그 그라데이션(같은 svg 안)').toBe(`url(#${r.gid})`);
  expect(r.gidInDoc, '그 id 는 문서에 1개(겹침 없음)').toBe(1);
  expect(errs, errs.join(' | ')).toEqual([]);
});

const IMG_EVIL = '<img src="https://api.iconify.design/qa/warn.svg" onerror="window.__pwnE=1" onload="window.__pwnL=1" width="24" height="24" style="display:block;">';
const OK_SVG = '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><rect width="24" height="24" fill="#c00"/></svg>';
async function imgCheck(page, sel) {
  await page.waitForFunction((sel) => { const i = document.querySelector(sel + ' img'); return !!i && i.complete; }, sel, { timeout: 5000 }).catch(() => {});
  return page.evaluate((sel) => {
    const root = document.querySelector(sel); const img = root?.querySelector('img');
    return { missing: !root, img: !!img, src: img?.getAttribute('src') || null, natural: img?.naturalWidth || 0,
      onAttrs: [...(root?.querySelectorAll('*') || [])].filter((e) => [...e.attributes].some((a) => /^on/i.test(a.name))).length,
      flags: ['__pwnE', '__pwnL'].filter((k) => window[k]) };
  }, sel);
}
function judgeImg(r, errs, label) {
  expect(r.missing, `[전제] ${label} 그릇`).toBe(false);
  expect(r.img, `★${label} <img> 폴백 아이콘이 빈칸이 됐다(표시 손실)`).toBe(true);
  expect(r.src).toBe('https://api.iconify.design/qa/warn.svg');
  expect(r.natural, `[전제] ${label} 그림이 실제로 실렸다(route 고정 svg)`).toBeGreaterThan(0);
  expect(r.onAttrs, `★${label} on* 핸들러가 DOM 에 남았다`).toBe(0);
  expect(r.flags, `★${label} 핸들러가 실행됐다`).toEqual([]);
  expect(errs, errs.join(' | ')).toEqual([]);
}

test('P9 [2차] 모달 아이콘 — <img> 폴백은 그리고 핸들러는 0', async ({ page }) => {
  const errs = await boot(page);
  // ★boot() 가 api.iconify.design/** 를 abort 로 건다 — Playwright 는 «나중에 건» route 가 먼저 먹으므로 이 fulfill 은 boot «뒤»(인텔 5bff7331f: 앞에 걸어 natural 0)
  await page.route('https://api.iconify.design/qa/**', (r) => r.fulfill({ status: 200, contentType: 'image/svg+xml', body: OK_SVG }));
  await page.evaluate((img) => {
    const { row, block } = window.makeModalBlock({ variant: 'icon' });
    block.id = 'qaM2'; block.dataset.iconSvg = img;
    document.querySelector('#canvas .section-block .section-inner').appendChild(row || block);
    window.renderModalBlock(block);
  }, IMG_EVIL);
  judgeImg(await imgCheck(page, '#qaM2'), errs, 'P9');
});

test('P10 [2차] 아이콘 스티커 — <img> 폴백은 그리고 핸들러는 0', async ({ page }) => {
  const errs = await boot(page);
  // ★boot() 가 api.iconify.design/** 를 abort 로 건다 — Playwright 는 «나중에 건» route 가 먼저 먹으므로 이 fulfill 은 boot «뒤»(인텔 5bff7331f: 앞에 걸어 natural 0)
  await page.route('https://api.iconify.design/qa/**', (r) => r.fulfill({ status: 200, contentType: 'image/svg+xml', body: OK_SVG }));
  await page.evaluate((img) => {
    const sec = document.querySelector('#canvas .section-block');
    const before = new Set(sec.querySelectorAll('.sticker-block'));
    window.addStickerBlock({ shape: 'icon', iconSvg: img });
    [...sec.querySelectorAll('.sticker-block')].find((x) => !before.has(x)).id = 'qaS2';
  }, IMG_EVIL);
  judgeImg(await imgCheck(page, '#qaS2'), errs, 'P10');
});

/* P11 — 0.9.13 144행(현빈 261126 «svg 정리 범위를 넓혀» · 지디 GO): 아이콘 라이브러리 길만 opts.allowText. 글자는 살고 독은 안 산다. */
const TEXT_EVIL = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="${OK_D}" fill="currentColor"/>`
  + `<text x="2" y="20" font-size="6" onload="window.__pwnE=1" onclick="window.__pwnE=1" style="fill:red;font-family:url(https://example.invalid/f.woff)">HELLO`
  + `<tspan dx="1" href="javascript:window.__pwnF=1" xlink:href="javascript:window.__pwnF=1" onmouseover="window.__pwnF=1">W</tspan>`
  + `&lt;img src=x onerror="window.__pwnG=1"&gt;<textPath href="#p">TP</textPath><script>window.__pwnC=1</script><![CDATA[<img src=x onerror="window.__pwnG=1">]]></text>`
  + `<style>@font-face{font-family:q;src:url(https://example.invalid/f.woff)}</style></svg>`;
async function textCheck(page, sel) {
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  return page.evaluate((sel) => {
    const root = document.querySelector(sel);
    const svg = root?.querySelector('svg');
    if (!svg) return { missing: sel };
    for (const el of svg.querySelectorAll('text, tspan')) ['click', 'mouseover', 'load'].forEach((t) => el.dispatchEvent(new Event(t, { bubbles: true })));
    const all = [svg, ...svg.querySelectorAll('*')];
    return {
      texts: svg.querySelectorAll('text').length, tspans: svg.querySelectorAll('tspan').length,
      content: svg.querySelector('text')?.textContent || '',
      onAttrs: all.filter((e) => [...e.attributes].some((a) => /^on/i.test(a.name) || /href$/i.test(a.name))).length,
      bad: svg.querySelectorAll('textPath, script, style, img, image, foreignObject').length,
      styleUrl: all.some((e) => /url\(/i.test(e.getAttribute('style') || '')),
      flags: ['__pwnC', '__pwnE', '__pwnF', '__pwnG'].filter((k) => window[k]),
    };
  }, sel);
}
function judgeText(r, errs, label) {
  expect(r.missing, `[전제] ${label} svg 가 없다`).toBeUndefined();
  expect(r.texts, `★${label} <text> 가 그려졌다(글자 살림)`).toBe(1);
  expect(r.tspans, `★${label} <tspan> 이 그려졌다`).toBe(1);
  expect(r.content, `★${label} 글자 그대로(실체참조 태그는 글자로)`).toBe('HELLOW<img src=x onerror="window.__pwnG=1">]]>');
  expect(r.onAttrs, `★${label} on*·href 가 DOM 에 남았다`).toBe(0);
  expect(r.bad, `★${label} textPath/script/style/img 가 DOM 에 남았다`).toBe(0);
  expect(r.styleUrl, `★${label} style 의 url( 이 남았다(바깥 글꼴)`).toBe(false);
  expect(r.flags, `★${label} 핸들러가 실행됐다`).toEqual([]);
  expect(errs, errs.join(' | ')).toEqual([]);
}

test('P11 글자 든 라이브러리 svg(allowText) — 미리보기·적용에 글자가 그려지고 독은 안 산다', async ({ page }) => {
  const errs = await boot(page);
  await iconifyPanel(page, TEXT_EVIL);
  const cell = '#icn-preset-grid button[data-file="evil.svg"]';
  judgeText(await textCheck(page, cell), errs, 'P11 미리보기');
  expect(await page.evaluate((c) => document.querySelector(c).dataset.svgDropped || '', cell), 'P11 미리보기: 버린 것 = 글자 밖 독만(text 아님)').toBe('textpath,script,style');
  await page.evaluate(() => { const t = document.getElementById('editor-toast'); if (t) t.textContent = ''; });
  await page.click(cell);
  await page.waitForFunction(() => document.getElementById('qaI')?.dataset.iconName === 'preset:qa/evil', null, { timeout: 5000 });
  /* 미카사 9판(261126): 실앱 «적용» = 글자 사라짐 · 토스트 0 — 적용 뒤 «캔버스 안» 블럭에 글자 노드 · 적용 토스트는 글자 밖 버린 것만 말한다 */
  judgeText(await textCheck(page, '#canvas #qaI'), errs, 'P11 적용(캔버스)');
  await page.waitForFunction(() => /빠진 요소: /.test(document.getElementById('editor-toast')?.textContent || ''), null, { timeout: 3000 }).catch(() => {});
  const toast = await page.evaluate(() => document.getElementById('editor-toast')?.textContent || '');
  expect(toast, '★P11 적용 토스트 = 버린 것(textpath·script·style)을 말하고 text 는 안 든다').toBe('SVG 에서 지원하지 않는 요소를 뺐습니다 · 빠진 요소: textpath, script, style');
  const ds = await page.evaluate(() => document.getElementById('qaI').dataset.iconSvg || '');
  expect(ds, '★P11 dataset.iconSvg 에 글자 · 독 0').toMatch(/<text[^>]*>HELLO<tspan dx="1">W<\/tspan>/);
  expect(ds.replace(/>[^<]*</g, '><'), '★P11 dataset 태그에 독 0(글자 노드 안 «onerror=» 는 이스케이프된 글자라 걷고 잰다)').not.toMatch(/\son[a-z]+\s*=|href|<script|<style|textPath|<img/i);
  expect(ds, '★P11 글자 속 꺾쇠는 이스케이프').toContain('&lt;img src=x onerror=&quot;window.__pwnG=1&quot;&gt;');
});

/* P12~P14 — 지디 144 리뷰 ②(261126): 적용한 «글자 든 아이콘»이 다른 길로 갈 때. 같은 블럭 = 글자 그대로 · 블럭 종류가 바뀌면 «빠진 요소: text» 토스트. */
const TEXT_OK = `<svg viewBox="0 0 24 24"><path d="${OK_D}" fill="currentColor"/><text x="2" y="20" font-size="6">HELLO</text></svg>`;
const toastOf = (page) => page.evaluate(() => document.getElementById('editor-toast')?.textContent || '');
const clearToast = (page) => page.evaluate(() => { const t = document.getElementById('editor-toast'); if (t) t.textContent = ''; });
async function applyText(page) {
  await iconifyPanel(page, TEXT_OK);
  await page.click('#icn-preset-grid button[data-file="evil.svg"]');
  await page.waitForFunction(() => document.getElementById('qaI')?.dataset.iconName === 'preset:qa/evil', null, { timeout: 5000 });
  expect(await page.evaluate(() => document.querySelector('#canvas #qaI svg text')?.textContent), '[전제] 적용 = 캔버스에 글자').toBe('HELLO');
}

test('P12 [지킴] 글자 아이콘 — 다시 열기(serializeProject → applyProjectData) · Figma JSON 에 글자 그대로', async ({ page }) => {
  const errs = await boot(page);
  await applyText(page);
  const r = await page.evaluate(() => {
    const fig = JSON.stringify(window.buildFigmaExportJSON(null));
    const d = JSON.parse(window.serializeProject()); document.getElementById('canvas').innerHTML = ''; window.applyProjectData(d); window.clearHistory?.();
    const b = document.getElementById('qaI');
    return { text: b?.querySelector('svg text')?.textContent || '', ds: /<text[^>]*>HELLO<\/text>/.test(b?.dataset.iconSvg || ''), fig: /<text[^>]*>HELLO<\/text>/.test(fig) };
  });
  expect(r, '★P12 다시 열어도 블럭·dataset·Figma JSON 에 글자').toEqual({ text: 'HELLO', ds: true, fig: true });
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('P13 글자 아이콘 → 스티커로 변환 — 스티커는 기본 세척이라 글자가 빠진다 ⇒ 토스트에 «빠진 요소: text»', async ({ page }) => {
  const errs = await boot(page);
  await applyText(page);
  await clearToast(page);
  await page.evaluate(() => {
    const b = document.getElementById('qaI');
    window._openBlockContextMenu(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: 10, clientY: 10 }), b);
    document.getElementById('bcm-icon-to-sticker').dispatchEvent(new MouseEvent('click', { bubbles: true }));
  });
  const st = await page.evaluate(() => { const s = [...document.querySelectorAll('#canvas .sticker-block')].pop(); return { svg: !!s?.querySelector('svg path'), text: s?.querySelectorAll('svg text').length ?? -1 }; });
  expect(st, '[전제·한계] 스티커 = 그림은 오고 글자는 빠진다(기본 세척)').toEqual({ svg: true, text: 0 });
  expect(await toastOf(page), '★P13 토스트가 빠진 글자를 말한다').toBe('스티커로 변환됨 · 빠진 요소: text');
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('P14 모달 아이콘에 글자 SVG 적용 — 모달은 기본 세척으로 그린다 ⇒ 적용 때 글자 빼고 «빠진 요소: text» 토스트(보이는 것 = 남는 것)', async ({ page }) => {
  const errs = await boot(page);
  await fakeLibrary(page, TEXT_OK);
  await page.evaluate(() => { const m = window.addModalBlock({ variant: 'icon' }); const blk = m?.block || m; blk.id = 'qaM'; window.showModalIconProperties(blk); });
  await page.waitForFunction(() => !!document.querySelector('#icn-preset-grid button[data-file="evil.svg"] svg'), null, { timeout: 5000 });
  await rpTabFor(page, '#icn-preset-grid', 'component');
  await clearToast(page);
  await page.click('#icn-preset-grid button[data-file="evil.svg"]');
  await page.waitForFunction(() => document.getElementById('qaM')?.dataset.iconName === 'preset:qa/evil', null, { timeout: 5000 });
  const r = await page.evaluate(() => { const m = document.getElementById('qaM'); return { slot: m.querySelectorAll('.mdl-icon svg text').length, ds: /<text/.test(m.dataset.iconSvg || '') }; });
  expect(r, '★P14 모달 = 글자 안 실음(다시 그리면 어차피 빠진다)').toEqual({ slot: 0, ds: false });
  expect(await toastOf(page), '★P14 적용 토스트 = 빠진 요소: text').toBe('SVG 에서 지원하지 않는 요소를 뺐습니다 · 빠진 요소: text');
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* prop-input-height-token.dom.spec.js — PROP-INPUT-HEIGHT-TOKEN-01(지디 · 현빈 12547): 패널 글칸(.prop-input) 높이 = Design 24(--ui-input-h)
 *   장면 = check-census 75상태(같은 블럭 추가식 · 같은 고르기 길 · 패널 멈출 때까지) 그대로 옮김 · 앱 = DOM 하네스(bootApp)
 *   H1 보이는 .prop-input(인라인 height 없는 것) 높이 = getComputedStyle 로 읽은 --ui-input-h(하드코딩 0) — 고침 전 = padding 6px 8px 로 27
 *   H2 [지킴] 인라인 height 로 이미 정한 .prop-input = 계산 높이가 제 인라인 값 그대로
 *   H3 [지킴] .prop-input 이 아닌 칸(select · 숫자 · textarea · 그 밖 input) 높이 = .prop-input 규칙을 시험 안에서 비운 판과 같음(그 규칙이 남의 칸에 안 닿음 · 고침 전 값 하드코딩 0)
 *   창 둘(1500×1100 · 실앱 1440×900 — 미카사 102)
 *   상태 8개씩 test 하나(census 와 같은 묶음 · 제 시한 3분)
 * 실행: npx playwright test --config=tests/dom/playwright.dom.config.js prop-input-height-token
 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');
test.describe.configure({ mode: 'serial' });

const ICON_SVG = "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'><circle cx='12' cy='12' r='10' fill='currentColor'/></svg>";
const STATES = [
['01','text-h1',"addTextBlock('h1')",'text-block'],['02','text-h2-heading',"addTextBlock('h2')",'text-block'],
['03','text-h3',"addTextBlock('h3')",'text-block'],['04','text-body',"addTextBlock('body')",'text-block'],
['05','text-caption',"addTextBlock('caption')",'text-block'],['06','text-label-tag',"addTextBlock('label')",'text-block'],
['07','text-bullet-list',"addTextBlock('bullet')",'text-block'],['08','text-blank',"addBlankTextBlock()",'text-block'],
['09','label-group-tags',"addLabelGroupBlock()",'label-group-block'],['10','icon-text',"addIconTextBlock()",'icon-text-block'],
['11','speech-bubble',"addSpeechBubbleBlock('left')",'text-block'],['12','quote',"addQuoteBlock()",'quote-block'],
['13','liner',"addLinerBlock('arc-up')",'text-block'],
['14','asset-standard',"addAssetBlock('standard')",'asset-block'],['15','asset-square',"addAssetBlock('square')",'asset-block'],
['16','asset-tall',"addAssetBlock('tall')",'asset-block'],['17','asset-wide',"addAssetBlock('wide')",'asset-block'],
['18','asset-object-small',"addAssetBlock('small')",'asset-block'],['19','asset-logo',"addAssetBlock('logo')",'asset-block'],
['20','icon-circle',"addIconCircleBlock()",'icon-circle-block'],['21','iconify',"addIconifyBlock('', '', 64)",'icon-block'],
['22','shape-rectangle',"addShapeBlock('rectangle')",'shape-block'],['23','shape-line',"addShapeBlock('line')",'shape-block'],
['24','shape-arrow',"addShapeBlock('arrow')",'shape-block'],['25','shape-ellipse',"addShapeBlock('ellipse')",'shape-block'],
['26','shape-polygon',"addShapeBlock('polygon')",'shape-block'],['27','shape-star',"addShapeBlock('star')",'shape-block'],
['28','frame',"addFrameBlock()",'frame-block'],['29','grid',"addGridBlock()",'grid-block'],
['30','table',"addTableBlock()",'table-block'],['31','card-cvb',"addCanvasBlock()",'canvas-block'],
['32','graph',"addGraphBlock()",'graph-block'],['33','divider',"addDividerBlock()",'divider-block'],
['34','gap',"addGapBlock(undefined,{asSibling:true})",'gap-block'],['35','step',"addStepBlock()",'step-block'],
['36','chat',"addChatBlock()",'chat-block'],['37','infographic',"addInfographicBlock()",'grid-block'],
['38','modal',"addModalBlock()",'modal-block'],['39','buzz',"addBuzzBlock()",'frame-block'],
['40','coupon',"addCouponBlock()",'coupon-block'],['41','documents-cert',"addCertBlock()",'cert-block'],
['42','slides',"addSlideBlock()",'slide-block'],['43','comparison',"addComparisonBlock()",'comparison-block'],
['44','laurel',"addLaurelBlock()",'laurel-block'],['45','bridge',"addBridgeBlock()",'bridge-block'],
['46','radial',"addRadialBlock()",'radial-block'],['47','banner02',"addBanner02Block()",'banner02-block'],
['48','banner',"addBannerBlock()",'frame-block'],['49','info-card-simple',"addInfoCardBlock()",'infocard-block'],
['50','inner-card',"addInnerCardBlock()",'innercard-block'],['51','price-card',"addPriceCardBlock()",'infocard-block'],
['52','review-card',"addReviewCardBlock()",'infocard-block'],['53','countup',"addCountupBlock()",'infocard-block'],
['54','qa',"addQABlock()",'qa-block'],['55','duo',"addDuoBlock()",'grid-block'],['56','joker',"addJokerBlock()",'joker-block'],
['57','mockup',"addMockupBlock()",'mockup-block'],['58','device-mockup',"addDeviceMockupBlock('iphone',300)",'mockup-block'],
['59','sticker-default',"addStickerBlock()",'sticker-block'],['60','sticker-text',"addStickerBlock({shape:'text'})",'sticker-block'],
['61','sticker-icon',`addStickerBlock({shape:'icon',iconName:'mdi:circle',svg:"${ICON_SVG}",size:64})`,'sticker-block'],
['62','sticker-coin',"addStickerBlock({shape:'coin'})",'sticker-block'],['63','sticker-highlightB',"addStickerBlock({shape:'highlightB'})",'sticker-block'],
['64','sticker-highlight',"addStickerBlock({shape:'highlight'})",'sticker-block'],['65','sticker-arrow-line',"addStickerBlock({shape:'arrow'})",'sticker-block'],
['66','sticker-glow',"addStickerBlock({shape:'glow'})",'sticker-block'],['67','gradient',"addGradientBlock()",'gradient-block'],
['68','zoom',"addZoomBlock()",'zoom-block'],['69','vector',"addVectorBlock()",'vector-block'],
['70','section','SPECIAL'],['71','section-bodyclick','SPECIAL'],['72','multi-select','SPECIAL'],
['73','sticker-count-marking','SPECIAL'],['74','youtube-thumb-section','SPECIAL'],['75','no-selection','SPECIAL'],['G1','grid-cell-after-block','SPECIAL'],['G2','grid-line-after-block','SPECIAL'],['G3','grid-line-after-line-dblclick','SPECIAL'],['G4','grid-col-scope-chip','SPECIAL'],['G5','infographic-row-scope-chip','SPECIAL'],
];

async function clickEl(page, expr) {
  /* ★그 요소에 «직접» 누름 사건을 쏜다(mousedown → mouseup → click · 그 요소 가운데 좌표) — 화면 겹침(떠 있는 스티커 등)에 안 흔들린다.
     지디 C91 2차·srv 재현: 실마우스·가린 것 걷기·섹션 숨기기 모두 상태 쌓임에 따라 남의 패널을 셌다(62 coin · 66 glow 등).
     잴 것은 «그 블럭이 골라졌을 때 패널의 체크 수»라 히트 테스트는 셈 밖이다(실마우스 고르기는 각 블럭 spec 몫). */
  const ok = await page.evaluate((e) => { const el = (0, eval)(e); if (!el) return false; el.scrollIntoView({ block: 'center', inline: 'center' }); const b = el.getBoundingClientRect();
    const o = { bubbles: true, cancelable: true, view: window, button: 0, clientX: b.left + b.width / 2, clientY: b.top + b.height / 2 };
    el.dispatchEvent(new MouseEvent('mousedown', o)); el.dispatchEvent(new MouseEvent('mouseup', o)); el.dispatchEvent(new MouseEvent('click', o)); return true; }, expr);
  if (!ok) throw new Error('no target ' + expr);
}
const newOf = (cls) => `[...document.querySelectorAll('#canvas .${cls}, .${cls}')].filter(e=>!window.__ccBefore.has(e))`;

/** 상태 하나 — 블럭 넣고 고르고 패널이 멈출 때까지(옛 한 장 판의 장면 코드 그대로) · 셈 행 하나 */
async function runState(page, [nn, name, add, cls]) {
      await page.evaluate(() => { if (typeof _cntMode !== 'undefined' && _cntMode) exitCountStickerMode(); window.deselectAll?.(); });
      if (add !== 'SPECIAL') {
        await page.evaluate(() => { window.addSection(); });
        await page.evaluate(() => { window.__ccBefore = new Set(document.querySelectorAll('*')); });
        await page.evaluate((a) => { (0, eval)(a); }, add.replace('${ICON_SVG}', ICON_SVG));
        await page.waitForFunction((e) => (0, eval)(e).length > 0, newOf(cls), { timeout: 60000 });
        await page.evaluate((e) => { window.__ccT = (0, eval)(e)[0]; window.deselectAll?.(); }, newOf(cls));
        await clickEl(page, 'window.__ccT');
      } else if (nn === '70' || nn === '71' || nn === '74') {
        await page.evaluate(() => { window.__ccBefore = new Set(document.querySelectorAll('*')); });
        await page.evaluate((n) => (n === '74' ? window.addYoutubeThumbSection() : window.addSection()), nn);
        await page.waitForFunction((e) => (0, eval)(e).length > 0, newOf('section-block'), { timeout: 30000 });
        await page.evaluate((e) => { window.__ccT = (0, eval)(e).pop(); window.deselectAll?.(); }, newOf('section-block'));
        await clickEl(page, "window.__ccT.querySelector('.section-label')");   // 71(몸 빈 곳)도 같은 섹션 패널 — 라벨로 연다(셈엔 같음)
      } else if (nn === '72') {
        await page.evaluate(() => { window.addSection(); window.__ccBefore = new Set(document.querySelectorAll('*')); window.addTextBlock('h2'); window.addTextBlock('body'); });   // 섹션은 «전»에 넣음(텍스트 둘만 새 것)
        await page.evaluate((e) => { const t = (0, eval)(e); window.__ccT = t[0]; window.__ccU = t[t.length - 1]; window.deselectAll?.(); }, newOf('text-block'));
        await clickEl(page, 'window.__ccT');
        const p = await waitStableRect(page, `[id="${await page.evaluate(() => window.__ccU.id)}"]`).then((b) => [b.left + b.width / 2, b.top + b.height / 2]);
        await page.keyboard.down('Shift'); await page.mouse.click(p[0], p[1]); await page.keyboard.up('Shift');
      } else if (nn === '73') {
        await page.evaluate(() => { window.__ccBefore = new Set(document.querySelectorAll('*')); window.addSection(); });   // ★«전» 표를 먼저(지디 C91 1차: 뒤에 떠서 새 섹션이 «새 것»이 아니었다 → no target __ccS)
        await page.evaluate((e) => { window.__ccS = (0, eval)(e).pop(); window.deselectAll?.(); window.toggleCountStickerMode(); }, newOf('section-block'));
        await page.evaluate(() => { window.__ccBefore = new Set(document.querySelectorAll('*')); });   // 마킹 스티커만 «새 것»으로
        /* ★마킹 도구는 캔버스 «진짜 누름»(좌표)만 받는다 — 사건 직접 쏘기(clickEl)로는 안 생겨 40분 매달렸다(srv cf99f3e20) ⇒ 이 장면만 실마우스 · 빈 섹션 가운데라 겹칠 것 없음 */
        /* ★누를 점 = 그 섹션이 «주인»인 점(capture.js 71 처럼 훑음) — 가운데엔 앞 상태의 떠 있는 스티커가 겹쳐 그걸 눌렀다(srv d7fc87442 30초 시한) */
        /* ★묶음 쪼갬 뒤 73 은 «새로 부팅한 판»의 첫 장면 — 부팅 배율 맞추기가 늦게 끝나 섹션이 움직이는 중에 점을 잡으면 빗나간다(srv w2 30초 시한 · memory dom-coords) ⇒ 섹션 사각형이 rAF 두 번 연속 같을 때까지 */
        await expect.poll(() => page.evaluate(() => new Promise((res) => { const s = window.__ccS; s.scrollIntoView({ block: 'center' }); const a = JSON.stringify(s.getBoundingClientRect()); requestAnimationFrame(() => requestAnimationFrame(() => res(a === JSON.stringify(s.getBoundingClientRect())))); })), { timeout: 30000, message: '73 섹션이 안 멈춘다' }).toBe(true);
        const sp = await page.evaluate(() => { const s = window.__ccS; const b = s.getBoundingClientRect();
          for (let y = b.top + 12; y < b.bottom - 12; y += 6) for (let x = b.left + 12; x < b.right - 12; x += 6) { const h = document.elementFromPoint(x, y);
            if (h && s.contains(h) && !h.closest('.sticker-block, .text-block, .asset-block, .frame-block, .shape-block')) return [x, y]; }
          return null; });
        if (!sp) throw new Error('73: 새 섹션에 빈 점이 없다');
        await page.mouse.click(sp[0], sp[1]);
        await page.waitForFunction(() => [...document.querySelectorAll('.sticker-block')].some((e) => !window.__ccBefore.has(e)), null, { timeout: 30000 });   // 문자열 eval 없이(CSP) · 한 장면이 판 전체를 못 잡게 제 시한
        await page.evaluate(() => { if (typeof _cntMode !== 'undefined' && _cntMode) exitCountStickerMode(); window.__ccT = [...document.querySelectorAll('.sticker-block')].filter((e) => !window.__ccBefore.has(e)).pop(); window.deselectAll?.(); });
        await clickEl(page, 'window.__ccT');
      } else if (nn === '75') {
        await page.evaluate(() => window.deselectAll?.());
      }
      /* ★고정 시간 대신 «조건 대기»(지디 261123 — 수지맥 16분 판에서 장면이 시간 안에 못 끝나 못 엶 4) — 패널 HTML 이 rAF 두 번 연속 같을 때까지 */
      await expect.poll(async () => { const a = await page.evaluate(() => new Promise((res) => requestAnimationFrame(() => res(document.getElementById('panel-right').innerHTML))));
        const b = await page.evaluate(() => new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(() => res(document.getElementById('panel-right').innerHTML)))));
        return a === b && a.length > 0; }, { timeout: 60000, message: nn + ' 패널이 안 멈춘다' }).toBe(true);
      return { nn, name, ...(await measure(page)) };
}

/* 잼 — 패널(#panel-right) 안 보이는 칸 · 규칙 비운 판은 그 자리에서 cssText 비웠다 되돌림(같은 프레임 · 렌더 무변) */
const measure = (page) => page.evaluate(() => {
  const pr = document.getElementById('panel-right'); const tok = getComputedStyle(document.documentElement).getPropertyValue('--ui-input-h').trim();
  const vis = (e) => e.getClientRects().length > 0 && !e.closest('[hidden]') && getComputedStyle(e).visibility !== 'hidden';
  const h = (e) => Math.round(e.getBoundingClientRect().height * 100) / 100;
  const nm = (e) => e.id || (e.tagName.toLowerCase() + '.' + [...e.classList].join('.'));
  const pi = [...pr.querySelectorAll('.prop-input')].filter(vis);
  const H1 = pi.filter((e) => !e.style.height).map((e) => ({ id: nm(e), h: h(e) }));
  const H2 = pi.filter((e) => e.style.height).map((e) => ({ id: nm(e), h: h(e), inl: e.style.height }));
  const others = [...pr.querySelectorAll('input:not([type=hidden]):not([type=checkbox]):not([type=radio]):not([type=color]):not([type=file]), select, textarea')].filter((e) => !e.classList.contains('prop-input') && vis(e));
  const before = others.map(h);
  const rules = []; for (const ss of document.styleSheets) { let rs; try { rs = ss.cssRules; } catch (e) { continue; } for (const r of rs) if (r.selectorText === '.prop-input') rules.push(r); }
  const saved = rules.map((r) => r.style.cssText); rules.forEach((r) => { r.style.cssText = ''; });
  const after = others.map(h); rules.forEach((r, k) => { r.style.cssText = saved[k]; });
  const H3 = others.map((e, k) => ({ id: nm(e), on: before[k], off: after[k] })).filter((x) => x.on !== x.off);
  return { tok: parseFloat(tok), tokRaw: tok, rules: rules.length, H1, H2, H3, others: others.length };
});

const ALL = STATES.filter(([nn]) => /^\d\d$/.test(nn));
const GROUP = 8; const GROUPS = []; for (let k = 0; k < ALL.length; k += GROUP) GROUPS.push(ALL.slice(k, k + GROUP));
/* 창 둘 — 1500×1100(census 와 같음) · 1440×900(실앱 창 · 미카사 102: 세로가 모자란 창에서 줄어드는 칸) */
for (const [VW, VH] of [[1500, 1100], [1440, 900]]) GROUPS.forEach((grp, gi) => {
  test(`PI-${String(gi + 1).padStart(2, '0')}@${VW}x${VH} .prop-input 높이 = --ui-input-h · 다른 칸 무변 — 상태 ${grp[0][0]}~${grp[grp.length - 1][0]}`, async ({ page }) => {
    test.setTimeout(180000);
    await page.setViewportSize({ width: VW, height: VH });
    await bootApp(page);
    const rows = [], errs = [];
    for (const st of grp) { try { rows.push(await runState(page, st)); } catch (e) { errs.push(st[0] + ' ' + st[1] + ': ' + String(e.message).slice(0, 160)); } }
    for (const r of rows) console.log(`[PI] ${r.nn} ${r.name} tok=${r.tokRaw} rules=${r.rules} H1=${JSON.stringify(r.H1)} H2=${JSON.stringify(r.H2)} others=${r.others} H3=${JSON.stringify(r.H3)}`);
    expect(errs, '장면 미성립: ' + errs.join(' | ')).toEqual([]);
    for (const r of rows) {
      expect.soft(r.rules, `${r.nn} .prop-input 규칙을 못 찾음(자 고장)`).toBeGreaterThan(0);
      for (const x of r.H1) expect.soft(x.h, `★H1 ${r.nn} ${r.name} ${x.id} 높이 ${x.h} ≠ --ui-input-h ${r.tokRaw}`).toBe(r.tok);
      for (const x of r.H2) expect.soft(x.h, `★H2 ${r.nn} ${x.id} 인라인 ${x.inl} 이 아님`).toBe(parseFloat(x.inl));
      expect.soft(r.H3, `★H3 ${r.nn} ${r.name} .prop-input 규칙이 남의 칸 높이를 바꿈`).toEqual([]);
    }
  });
});

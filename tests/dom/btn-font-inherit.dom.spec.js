/* btn-font-inherit.dom.spec.js — APP-BUTTON-FONT-INHERIT-0914-01(현빈 12572 · 지디 · 탑-fill) 빨강 먼저
 *   F  패널(#panel-right) 보이는 button·select·input 이 «브라우저 기본 글꼴»(쪽 밖 맨 단추·고르개·칸 probe 의 글꼴)을 안 씀 = body 글꼴을 물려받음(고침 전 = 빨강)
 *      ⚠ 앱이 일부러 준 글꼴(.prop-color-hex·.prop-color-alpha-input 고정폭 등)은 기본 글꼴이 아니라 안 걸림 = [지킴] 다른 꼴 손 0
 *   H  (PANEL-BTN-HEIGHT-FONT-GAPS-01 · 샤샤 실측 · 같은 관문) .prop-anim-btn(Export «애니메이션 GIF») 높이 = --ui-input-h
 *   S  .prop-chain-btn 글 크기 = --ui-fs-base(이웃 단추 .prop-type-btn·.prop-action-btn 과 같은 토큰) · 기대 값 = 그 자리 토큰을 probe 로 읽음(하드코딩 0)
 *   기록(관문 ①② 재료 · 단언 아님): 상태마다 패널 글 잘림 목록(scrollWidth > clientWidth + 1) · 칸 폭 표(button·select·input·label·.prop-label)
 *        → BTNFONT_OUT(기본 OS 임시폴더/btn-font-<시각> · test-results 밖 = 러너가 안 지움)/<상태>.json — 고침 전 판·고친 판 두 번 돌려 «새로 생긴 잘림 0»·«바뀐 폭 표»를 견줌(견주기 = tools 밖 · 탑/fill)
 *   표본 스샷(③): 01·14·28·29·35·46 패널 → <상태>.png · 창 = 실앱 1440×900
 *   장면 = check-census 상태 목록(SPECIAL 빼고 69) · 같은 넣기·고르기(그 요소에 누름 사건)
 * 실행(인텔 lockrun): npx playwright test --config=tests/dom/playwright.dom.config.js --workers=1 --retries=0 --reporter=line tests/dom/btn-font-inherit.dom.spec.js */
const fs = require('fs');
const path = require('path');
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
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


];
const OUT = process.env.BTNFONT_OUT || path.join(require('os').tmpdir(), 'btn-font-' + Date.now());
const SHOT = new Set(['01', '14', '28', '29', '35', '46']);
fs.mkdirSync(OUT, { recursive: true });

async function openState(page, [nn, name, add, cls]) {
  await page.evaluate(() => { window.deselectAll?.(); });
  await page.evaluate(() => { window.addSection(); window.__bfBefore = new Set(document.querySelectorAll('*')); });
  await page.evaluate((a) => { (0, eval)(a); }, add.replace('${ICON_SVG}', ICON_SVG));
  const pick = `[...document.querySelectorAll('#canvas .${cls}, .${cls}')].filter(e=>!window.__bfBefore.has(e))`;
  await page.waitForFunction((e) => (0, eval)(e).length > 0, pick, { timeout: 60000 });
  /* 고르기 = 그 요소에 누름 사건(check-census clickEl 꼴 · 화면 겹침에 안 흔들림) */
  await page.evaluate((e) => { const el = (0, eval)(e)[0]; window.deselectAll?.(); el.scrollIntoView({ block: 'center', inline: 'center' }); const b = el.getBoundingClientRect();
    const o = { bubbles: true, cancelable: true, view: window, button: 0, clientX: b.left + b.width / 2, clientY: b.top + b.height / 2 };
    el.dispatchEvent(new MouseEvent('mousedown', o)); el.dispatchEvent(new MouseEvent('mouseup', o)); el.dispatchEvent(new MouseEvent('click', o)); }, pick);
  await page.waitForFunction(() => document.querySelectorAll('#panel-right .prop-section').length > 0, null, { timeout: 30000 });
}
const read = (page) => page.evaluate(() => {
  const P = document.getElementById('panel-right'), body = getComputedStyle(document.body).fontFamily;
  const vis = (e) => e.offsetParent !== null && e.offsetWidth > 0 && e.offsetHeight > 0;
  const key = (e, i) => (e.id ? '#' + e.id : e.tagName.toLowerCase() + (e.className && typeof e.className === 'string' ? '.' + e.className.trim().split(/\s+/).slice(0, 2).join('.') : '')) + (e.id ? '' : '@' + i);
  const ctl = [...P.querySelectorAll('button, select, input')].filter(vis);
  /* 브라우저 기본 글꼴 = 쪽 밖(body 바로 밑) 맨 요소의 글꼴 — 패널 규칙이 안 닿는 자리 */
  const ua = {}; ['button', 'select', 'input'].forEach((t) => { const x = document.createElement(t); x.style.display = 'none'; document.body.appendChild(x); ua[t] = getComputedStyle(x).fontFamily; x.remove(); });
  const bad = ctl.filter((e) => { const f = getComputedStyle(e).fontFamily; return f === ua[e.tagName.toLowerCase()] && f !== body; }).map((e, i) => key(e, i) + ' = ' + getComputedStyle(e).fontFamily.slice(0, 40));
  const txt = [...P.querySelectorAll('button, select, input, label, .prop-label, .prop-field-label')].filter(vis);
  const clip = txt.filter((e) => e.scrollWidth > e.clientWidth + 1).map((e, i) => key(e, i) + ' ' + e.scrollWidth + '/' + e.clientWidth + ' «' + (e.value || e.textContent || '').trim().slice(0, 20) + '»');
  const width = {}; txt.forEach((e, i) => { width[key(e, i)] = e.offsetWidth; });
  const pr = document.createElement('div'); pr.style.cssText = 'height: var(--ui-input-h); font-size: var(--ui-fs-base); display: block'; document.body.appendChild(pr);
  const inputH = pr.offsetHeight, fsBase = getComputedStyle(pr).fontSize; pr.remove();
  const hBad = [...P.querySelectorAll('.prop-anim-btn')].filter(vis).filter((e) => e.offsetHeight !== inputH).map((e, i) => key(e, i) + ' h ' + e.offsetHeight + '≠' + inputH);
  const sBad = [...P.querySelectorAll('.prop-chain-btn')].filter(vis).filter((e) => getComputedStyle(e).fontSize !== fsBase).map((e, i) => key(e, i) + ' fs ' + getComputedStyle(e).fontSize + '≠' + fsBase);
  return { body, ua, n: ctl.length, bad, hBad, sBad, clip, width };
});

const GROUP = 10, GROUPS = []; for (let k = 0; k < STATES.length; k += GROUP) GROUPS.push(STATES.slice(k, k + GROUP));
GROUPS.forEach((grp, gi) => {
  test(`F-${String(gi + 1).padStart(2, '0')} 상태 ${grp[0][0]}~${grp[grp.length - 1][0]} — 패널 글꼴 = body 글꼴 · GIF 단추 높이 · 사슬 단추 글 크기`, async ({ page }) => {
    test.setTimeout(240000);
    await page.setViewportSize({ width: 1440, height: 900 });   // 실앱 창
    const errs = await bootApp(page);
    const bad = [], hBad = [], sBad = [], fail = [];
    for (const st of grp) {
      try {
        await openState(page, st); const r = await read(page);
        fs.writeFileSync(path.join(OUT, st[0] + '.json'), JSON.stringify({ nn: st[0], name: st[1], ...r }, null, 1));
        if (SHOT.has(st[0])) await page.locator('#panel-right').screenshot({ path: path.join(OUT, st[0] + '.png') });
        r.bad.forEach((b) => bad.push(st[0] + ' ' + st[1] + ' ' + b));
        r.hBad.forEach((b) => hBad.push(st[0] + ' ' + b)); r.sBad.forEach((b) => sBad.push(st[0] + ' ' + b));
      } catch (e) { fail.push(st[0] + ' ' + st[1] + ': ' + String(e.message).slice(0, 120)); }
    }
    console.log(`[F-${gi + 1}] 글꼴 다름 ${bad.length} · GIF 단추 높이 다름 ${hBad.length} · 사슬 단추 글 크기 다름 ${sBad.length} · 못 엶 ${fail.length}`);
    expect(fail, '못 연 상태 — 장면 문제').toEqual([]);
    expect.soft(bad.slice(0, 20), `F 글꼴 다름 ${bad.length}`).toEqual([]);
    expect.soft(hBad.slice(0, 20), `H GIF 단추 높이 ≠ --ui-input-h ${hBad.length}`).toEqual([]);
    expect.soft(sBad.slice(0, 20), `S 사슬 단추 글 크기 ≠ --ui-fs-base ${sBad.length}`).toEqual([]);
    expect(errs).toEqual([]);
  });
});

/* _c7-scene.js — C7 짝 빨강(①Typography · ②Layout · ⑤Stroke · 탑 261208) 공용 장면·자.
 *   장면 = check-census runState 와 같은 추가식(add*Block → 새 블럭에 누름 사건 직접 · 패널 rAF 두 번 같을 때까지).
 *   잼 = 블럭마다 절(data-sec)별 outerHTML(블럭 id 만 걷음) · 절별 칸 id · Component 쪽 절 칸 id · 패널 칸 id 전부 · 보이는 라벨 차례.
 *   바탕 자 = tests/dom/fixtures/c7-base.json — C7_BASE_WRITE=1 로 C6b c9d88cc35 에서 한 번 떠서 박음(바이트 비교 자 · 세 spec 같이 씀). */
const { expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const { bootApp } = require('./_root-harness.js');

const FIX = path.join(__dirname, 'fixtures', 'c7-base.json');
const STATES = [
['01',"addTextBlock('h1')",'text-block'],['02',"addTextBlock('h2')",'text-block'],['03',"addTextBlock('h3')",'text-block'],['04',"addTextBlock('body')",'text-block'],
['05',"addTextBlock('caption')",'text-block'],['06',"addTextBlock('label')",'text-block'],['07',"addTextBlock('bullet')",'text-block'],['08','addBlankTextBlock()','text-block'],
['09','addLabelGroupBlock()','label-group-block'],['10','addIconTextBlock()','icon-text-block'],['11',"addSpeechBubbleBlock('left')",'text-block'],['12','addQuoteBlock()','quote-block'],
['13',"addLinerBlock('arc-up')",'text-block'],['14',"addAssetBlock('standard')",'asset-block'],['15',"addAssetBlock('square')",'asset-block'],['16',"addAssetBlock('tall')",'asset-block'],
['17',"addAssetBlock('wide')",'asset-block'],['18',"addAssetBlock('small')",'asset-block'],['19',"addAssetBlock('logo')",'asset-block'],['20','addIconCircleBlock()','icon-circle-block'],
['22',"addShapeBlock('rectangle')",'shape-block'],['25',"addShapeBlock('ellipse')",'shape-block'],['26',"addShapeBlock('polygon')",'shape-block'],['27',"addShapeBlock('star')",'shape-block'],
['28','addFrameBlock()','frame-block'],['29','addGridBlock()','grid-block'],['30','addTableBlock()','table-block'],
['31','addCanvasBlock()','canvas-block'],['32','addGraphBlock()','graph-block'],['33','addDividerBlock()','divider-block'],['35','addStepBlock()','step-block'],
['36','addChatBlock()','chat-block'],['37','addInfographicBlock()','grid-block'],['38','addModalBlock()','modal-block'],['39','addBuzzBlock()','frame-block'],
['40','addCouponBlock()','coupon-block'],['41','addCertBlock()','cert-block'],['42','addSlideBlock()','slide-block'],['43','addComparisonBlock()','comparison-block'],
['44','addLaurelBlock()','laurel-block'],['45','addBridgeBlock()','bridge-block'],['46','addRadialBlock()','radial-block'],['47','addBanner02Block()','banner02-block'],
['48','addBannerBlock()','frame-block'],['49','addInfoCardBlock()','infocard-block'],['50','addInnerCardBlock()','innercard-block'],['51','addPriceCardBlock()','infocard-block'],
['52','addReviewCardBlock()','infocard-block'],['53','addCountupBlock()','infocard-block'],['54','addQABlock()','qa-block'],['55','addDuoBlock()','grid-block'],
['56','addJokerBlock()','joker-block'],['57','addMockupBlock()','mockup-block'],['59','addStickerBlock()','sticker-block'],['60',"addStickerBlock({shape:'text'})",'sticker-block'],
['67','addGradientBlock()','gradient-block'],['68','addZoomBlock()','zoom-block'],['69','addVectorBlock()','vector-block'],
];
const NN = STATES.map((s) => s[0]);

async function clickEl(page, expr) {   // check-census clickEl 그대로 — 그 요소에 누름 사건 직접(겹침에 안 흔들림 · 잴 것 = 골랐을 때 패널)
  const ok = await page.evaluate((e) => { const el = (0, eval)(e); if (!el) return false; el.scrollIntoView({ block: 'center', inline: 'center' }); const b = el.getBoundingClientRect();
    const o = { bubbles: true, cancelable: true, view: window, button: 0, clientX: b.left + b.width / 2, clientY: b.top + b.height / 2 };
    el.dispatchEvent(new MouseEvent('mousedown', o)); el.dispatchEvent(new MouseEvent('mouseup', o)); el.dispatchEvent(new MouseEvent('click', o)); return true; }, expr);
  if (!ok) throw new Error('no target ' + expr);
}
const newOf = (cls) => `[...document.querySelectorAll('#canvas .${cls}, .${cls}')].filter(e=>!window.__ccBefore.has(e))`;

async function runState(page, [nn, add, cls]) {
  await page.evaluate(() => { window.deselectAll?.(); window.addSection(); window.__ccBefore = new Set(document.querySelectorAll('*')); });
  await page.evaluate((a) => { (0, eval)(a); }, add);
  await page.waitForFunction((e) => (0, eval)(e).length > 0, newOf(cls), { timeout: 60000 });
  await page.evaluate((e) => { window.__ccT = (0, eval)(e)[0]; window.deselectAll?.(); }, newOf(cls));
  await clickEl(page, 'window.__ccT');
  await expect.poll(async () => { const a = await page.evaluate(() => new Promise((res) => requestAnimationFrame(() => res(document.getElementById('panel-right').innerHTML))));
    const b = await page.evaluate(() => new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(() => res(document.getElementById('panel-right').innerHTML)))));
    return a === b && a.length > 0; }, { timeout: 60000, message: nn + ' 패널이 안 멈춘다' }).toBe(true);
  return page.evaluate(() => {
    const P = document.getElementById('panel-right'), T = window.__ccT;
    const isComp = (s) => { const k = s.getAttribute('data-sec-state') || ''; return (k === 'content' || k === 'kind' || k.startsWith('special:')) && k !== 'special:GIF' && k !== 'special:Layout Guide'; };
    const norm = (h) => (T.id ? h.split(T.id).join('{BID}') : h);   // 블럭 id(매 판 새로 뜀)만 걷음
    const own = (e) => [...e.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join('').trim();
    const secs = [...P.querySelectorAll('.prop-section[data-sec]')];
    const sec = {}, secIds = {}, secLabels = {};
    for (const s of secs) { const k = s.getAttribute('data-sec');
      sec[k] = (sec[k] ? sec[k] + '\n' : '') + norm(s.outerHTML);
      secIds[k] = (secIds[k] || []).concat([...s.querySelectorAll('[id]')].map((e) => e.id));
      secLabels[k] = (secLabels[k] || []).concat([...s.querySelectorAll('.prop-label, .prop-field-label, .ui-s2-label')].map(own).filter(Boolean)); }
    return { sec, secIds, secLabels,
      secOrder: secs.map((s) => s.getAttribute('data-sec') + (isComp(s) ? '*' : '')),
      compIds: secs.filter(isComp).flatMap((s) => [...s.querySelectorAll('[id]')].map((e) => e.id)),
      ids: [...P.querySelectorAll('[id]')].map((e) => norm(e.id)).sort() };
  });
}

/** test 묶음(8 상태씩 · 새 부팅) 을 등록하고, 잰 것 R 을 돌려준다 */
function scenes(test, R) {
  const G = 8;
  for (let k = 0, gi = 0; k < STATES.length; k += G, gi++) { const g = STATES.slice(k, k + G);
    test(`[장면] 묶음 ${gi + 1} ${g[0][0]}~${g[g.length - 1][0]}`, async ({ page }) => {
      test.setTimeout(300000);
      await page.setViewportSize({ width: 1500, height: 1200 });
      const errs = await bootApp(page);
      await page.evaluate(() => { document.querySelectorAll('#canvas .section-block').forEach((s) => s.remove()); });
      for (const st of g) R[st[0]] = await runState(page, st);
      expect(errs, errs.join(' | ')).toEqual([]);
    }); }
  test('[바탕] 자 읽기 / 쓰기', () => {
    expect(Object.keys(R).length, '전제: 장면 전부 잼').toBe(STATES.length);
    if (process.env.C7_BASE_WRITE === '1') { fs.mkdirSync(path.dirname(FIX), { recursive: true }); fs.writeFileSync(FIX, JSON.stringify(R)); console.log('C7 바탕 씀', FIX); }
    expect(fs.existsSync(FIX), '바탕 자 ' + FIX).toBe(true);
  });
}
const base = () => JSON.parse(fs.readFileSync(FIX, 'utf8'));
const tally = (a) => a.reduce((m, x) => ((m[x] = (m[x] || 0) + 1), m), {});
/* 사라져도 되는 id(다른 C7 판정이 일부러 걷음 · 머리 b6ecb1583 실측 261208) — 이름째 까닭:
 *   -rot-slide = 13121 P2 Position 슬라이드바 엔드슬롯 걷음 · -fx-add-btn/-fx-menu = 13108 E1 effects_v1.5 머리 [+] → 몸 드롭다운
 *   -(title|desc|size|header-size)-slider = 13320 슬라이더 0 · psec-* = 틀(_panel-frame)이 절 있을 때만 그리는 절 머리·몸 id(절 옮김·합침) */
const LOST_OK = [/-rot-slide$/, /-fx-add-btn$/, /-fx-menu$/, /-(title|desc|size|header-size)-slider$/, /^psec-/,
  /^lnr-outline-width-scrub$/];   // ★기대 바뀜 현빈 13540 ②(c8b): 라이너 외곽선 굵기 = 표준 Stroke 절로 · 표준 Stroke 부품엔 끌기 손잡이 없음(다른 글 Stroke 와 같은 꼴)
const lostIds = (R, B, nns) => nns.map((n) => { const now = tally(R[n].ids), was = tally(B[n].ids); return [n, Object.keys(was).filter((k) => (now[k] || 0) < was[k] && !LOST_OK.some((r) => r.test(k)))]; }).filter(([, l]) => l.length);

/** 블럭 하나 넣고 골라 패널 멈춤까지(새 부팅) — 쪽 시험(렌더러 읽음 등)용 */
async function openBlock(page, add, cls) {
  await page.setViewportSize({ width: 1500, height: 1200 });
  const errs = await bootApp(page);
  await page.evaluate(() => { document.querySelectorAll('#canvas .section-block').forEach((s) => s.remove()); });
  await runState(page, ['--', add, cls]);
  return errs;
}
/** 고른 블럭 안 글 요소 computed font-size·family 지문 */
const fontPrint = (page) => page.evaluate(() => [...window.__ccT.querySelectorAll('*')].filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()))
  .map((e) => { const c = getComputedStyle(e); return c.fontSize + '|' + c.fontFamily; }).join('\n'));
const setVal = async (page, id, v) => { const el = page.locator('#' + id); if ((await el.evaluate((e) => e.tagName)) === 'SELECT') await el.selectOption(v); else { await el.fill(String(v)); await el.press('Enter'); } };

module.exports = { STATES, NN, scenes, base, tally, lostIds, openBlock, fontPrint, setVal };

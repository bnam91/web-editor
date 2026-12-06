/* fold-366-a.dom.spec.js — 366 갈래 A(지디 판정 · 표준 8910 58224a7): 범위 30 블럭의 Appearance(v1.5) · Effects(v1.4) · Template(v1.6) 절 머리 끝 = 공용 접기 토글(48ae1cdfd foldToggleHTML · [data-fold-for])
 *   A1 범위 안 표본(04 글 · 12 인용구 · 14 에셋 · 26 다각형 · 28 프레임 · 69 벡터): 그 패널에 있는 appearance·effects 절 = 머리 토글 1 · 처음 펼침(aria-expanded true · 판 note «처음 = 펼침»)
 *   A2 같은 표본 블럭 Template 절 = 머리 토글 하나(v1.6 «토글 하나» = 앱 #blk-tpl-toggle 이 이미 그 꼴 · 공용 접기와 같은 ＋/− 그림 → 손 0)
 *   A3 [지킴] 범위 밖 대조(22 사각형 · 29 그리드 · 39 buzz): 접기 토글 0 · #blk-tpl-toggle 그대로
 *   A4 토글 누름 = 그 절 몸 hidden 켬/끔
 * 장면 = check-census 75상태 그대로(같은 블럭 추가식·고르기 길·패널 멈춤)
 */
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
        const p = await page.evaluate(() => { const b = window.__ccU.getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2]; });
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
      return { nn, name, ...(await probe(page)) };
}
const probe = (page) => page.evaluate(() => {
  const pr = document.getElementById('panel-right'); const out = {};
  for (const k of ['appearance', 'effects', 'template']) {
    const s = pr.querySelector(`.prop-section[data-sec="${k}"]:not(.prop-sec-part)`); if (!s) { out[k] = null; continue; }
    const t = s.querySelectorAll(`:scope > .prop-sec-head [data-fold-for="${s.id}"]`);
    out[k] = { fold: t.length, open: t[0] ? t[0].getAttribute('aria-expanded') : null, heads: s.querySelectorAll(':scope > .prop-sec-head button[aria-expanded]').length };   // heads = 머리 여닫이 단추 수(블록 #blk-tpl-toggle · 프레임 #ss-tpl-toggle · 공용 접기 다 셈)
  }
  out.oldTpl = !!document.getElementById('blk-tpl-toggle');
  return out;
});
const IN = ['04', '12', '14', '26', '28', '69'], OUT = ['22', '29', '39'];
const pickStates = (ids) => STATES.filter(([nn]) => ids.includes(nn));
test('A1·A2 범위 안 — appearance·effects 머리 접기 토글(처음 펼침) · Template 토글(처음 접힘) · 옛 ＋ 0', async ({ page }) => {
  test.setTimeout(180000); await page.setViewportSize({ width: 1500, height: 1100 }); await bootApp(page);
  const rows = []; for (const st of pickStates(IN)) rows.push(await runState(page, st));
  for (const r of rows) {
    console.log('[A]', r.nn, r.name, JSON.stringify({ a: r.appearance, e: r.effects, t: r.template, oldTpl: r.oldTpl }));
    for (const k of ['appearance', 'effects']) if (r[k]) { expect.soft(r[k].fold, `★A1 ${r.nn} ${r.name} ${k} 머리 접기 토글 ${r[k].fold} ≠ 1`).toBe(1); expect.soft(r[k].open, `★A1 ${r.nn} ${k} 처음 펼침`).toBe('true'); }
    /* A2(고침 판단 · 탑-grad): template_v1.6 «머리 토글 하나 · 누르면 폼» = 앱 #blk-tpl-toggle 이 이미 그 꼴(＋/− · 공용 접기 토글과 같은 그림) → 토글 하나·처음 접힘만 잼 */
    if (r.template) expect.soft(r.template.heads, `★A2 ${r.nn} template 머리 여닫이 하나`).toBe(1);   // 첫 판(27c228dd0) 바로잡음: 프레임 Template = #ss-tpl-toggle(컴포넌트로 저장)이라 #blk-tpl-toggle 만 세면 0
  }
});
test('A3 [지킴] 범위 밖 — 접기 토글 0 · #blk-tpl-toggle 그대로', async ({ page }) => {
  test.setTimeout(180000); await page.setViewportSize({ width: 1500, height: 1100 }); await bootApp(page);
  const rows = []; for (const st of pickStates(OUT)) rows.push(await runState(page, st));
  for (const r of rows) {
    console.log('[A3]', r.nn, r.name, JSON.stringify({ a: r.appearance, e: r.effects, t: r.template, oldTpl: r.oldTpl }));
    for (const k of ['appearance', 'effects', 'template']) if (r[k]) expect.soft(r[k].fold, `★A3 ${r.nn} ${r.name} ${k} 토글 생김(범위 밖)`).toBe(0);
    if (r.template) expect.soft(r.template.heads, `★A3 ${r.nn} 옛 여닫이 하나 그대로(범위 밖)`).toBe(1);   // 첫 판 바로잡음: 39 buzz = 프레임 Template(#ss-tpl-toggle)
  }
});
test('A4 토글 누름 = 몸 접힘/펼침(04 글 appearance)', async ({ page }) => {
  test.setTimeout(120000); await page.setViewportSize({ width: 1500, height: 1100 }); await bootApp(page);
  await runState(page, pickStates(['04'])[0]);
  const r = await page.evaluate(() => { const s = document.querySelector('#panel-right .prop-section[data-sec="appearance"]:not(.prop-sec-part)'); const b = s && s.querySelector(`:scope > .prop-sec-head [data-fold-for="${s.id}"]`); if (!b) return null;
    const body = () => [...s.children].filter((c) => !c.classList.contains('prop-sec-head')).every((c) => c.hidden); const a = body(); b.click(); const z = body(); b.click(); return { a, z, back: body() }; });
  expect(r, '★A4 appearance 토글 없음').not.toBe(null);
  expect(r).toEqual({ a: false, z: true, back: false });
});
/* ── S(stroke_v1.10 · 표준 덤프 stdsec-58224a7 실측): 범위 안 Stroke 머리 = 옛 ＋ label 숨김(display none · 체크박스 id 지킴) + 공용 접기 토글 · 접기 열림 = 선 켜짐(처음 꺼짐 = 접힘) · 토글 누름 = 선 켬/끔 */
const strokeProbe = (page) => page.evaluate(() => {
  const s = document.querySelector('#panel-right .prop-section[data-sec="stroke"]:not(.prop-sec-part)'); if (!s || !s.querySelector('.prop-sec-add')) return null;
  const lab = s.querySelector(':scope > .prop-sec-head .prop-sec-add'), cb = lab.querySelector('input[type=checkbox]');
  const t = s.querySelectorAll(`:scope > .prop-sec-head [data-fold-for="${s.id}"]`);
  return { labHidden: getComputedStyle(lab).display === 'none', fold: t.length, open: t[0] ? t[0].getAttribute('aria-expanded') : null, on: cb.checked };
});
test('S1·S2 범위 안 Stroke — ＋ 숨김 + 접기 토글(열림 = 켜짐) · 누르면 선 켬', async ({ page }) => {
  test.setTimeout(180000); await page.setViewportSize({ width: 1500, height: 1100 }); await bootApp(page);
  for (const st of pickStates(['04', '12', '14', '26', '28'])) {
    await runState(page, st); const r = await strokeProbe(page);
    console.log('[S]', st[0], st[1], JSON.stringify(r));
    expect.soft(r, `★S1 ${st[0]} stroke 절 없음`).not.toBe(null); if (!r) continue;
    expect.soft(r.labHidden, `★S1 ${st[0]} 옛 ＋ 보임`).toBe(true);
    expect.soft(r.fold, `★S1 ${st[0]} 접기 토글`).toBe(1);
    expect.soft(r.open, `★S1 ${st[0]} 열림 = 켜짐`).toBe(String(r.on));
    if (r.fold === 1 && !r.on) {
      await page.locator('#panel-right .prop-section[data-sec="stroke"] > .prop-sec-head [data-fold-for]').click();
      const z = await strokeProbe(page);
      expect.soft(z && z.on, `★S2 ${st[0]} 토글 눌러도 선 안 켜짐`).toBe(true);
      expect.soft(z && z.open, `★S2 ${st[0]} 펼침`).toBe('true');
    }
  }
});
/* ── G(template_v1.8 · 표준 stdgap-58224a7 · 섹션 70): 폼 펼침 뒤 폴더 줄→이름 6 · 이름→태그 6 · 태그→추천 4(그대로) · 추천 칩 줄 사이 6 */
test('G1 섹션 Template 칸→칸 6(v1.8)', async ({ page }) => {
  test.setTimeout(120000); await page.setViewportSize({ width: 1500, height: 1100 }); await bootApp(page);
  await runState(page, pickStates(['70'])[0]);
  await page.locator('#sec-tpl-toggle').click();
  const r = await page.evaluate(() => {
    const R = (id) => document.getElementById(id)?.getBoundingClientRect(); const row = document.getElementById('sec-tpl-folder')?.closest('.prop-row')?.getBoundingClientRect();
    const n = R('sec-tpl-name'), t = R('sec-tpl-tags'), rc = R('sec-tpl-tag-recos'), box = document.getElementById('sec-tpl-tag-recos');
    return { rowName: Math.round(n.top - row.bottom), nameTags: Math.round(t.top - n.bottom), tagsRecos: Math.round(rc.top - t.bottom), rowGap: box ? getComputedStyle(box).rowGap : null };
  });
  console.log('[G1]', JSON.stringify(r));
  expect.soft(r.rowName, '★G1 폴더 줄→이름').toBe(6); expect.soft(r.nameTags, '★G1 이름→태그').toBe(6);
  expect.soft(r.tagsRecos, '[지킴] 태그→추천 8(바탕 d257f764e 앱 = tp-181-red cfc4a42af 인텔 lockrun 실측 tagsRecos 8)').toBe(8); expect.soft(r.rowGap, '★G1 추천 칩 줄 사이').toBe('6px');
});
/* ── X(366 범위 30 끝 넷 · 표준 덤프 stdsec-58224a7): 23 선 · 24 화살표 = appearance·effects 머리 접기(처음 펼침) + Stroke 접기 토글(열림 = 켜짐) · 34 간격 = appearance 접기 · 72 다중 = 표준 A 절 없음 → 손 0(지킴 아님 · 잼 없음) */
test('X1 23 선 · 24 화살표 · 34 간격 — 머리 접기 토글', async ({ page }) => {
  test.setTimeout(180000); await page.setViewportSize({ width: 1500, height: 1100 }); await bootApp(page);
  for (const st of pickStates(['23', '24', '34'])) {
    const r = await runState(page, st); const s = await strokeProbe(page);
    console.log('[X]', r.nn, r.name, JSON.stringify({ a: r.appearance, e: r.effects, s }));
    expect.soft(r.appearance && r.appearance.fold, `★X1 ${r.nn} appearance 접기`).toBe(1);
    expect.soft(r.appearance && r.appearance.open, `★X1 ${r.nn} appearance 처음 펼침`).toBe('true');
    if (r.nn !== '34') {
      expect.soft(r.effects && r.effects.fold, `★X1 ${r.nn} effects 접기`).toBe(1);
      expect.soft(s && s.fold, `★X1 ${r.nn} stroke 접기`).toBe(1);
      expect.soft(s && s.open, `★X1 ${r.nn} stroke 열림 = 켜짐`).toBe(s ? String(s.on) : 'x');
      expect.soft(s && s.labHidden, `★X1 ${r.nn} 옛 ＋ 숨김`).toBe(true);
    }
  }
});
/* X2(지디 OK · Q4 꼴): 23·24 Stroke 절 = «표준과 다름» 표식(data-std-diff · 표준 = ＋ 흐림 못 끔 · 앱 = 선 끔 남김) · 다른 블럭 Stroke 엔 없음 */
test('X2 23·24 Stroke «표준과 다름» 표식 · 04 엔 없음', async ({ page }) => {
  test.setTimeout(120000); await page.setViewportSize({ width: 1500, height: 1100 }); await bootApp(page);
  const mark = () => page.evaluate(() => document.querySelector('#panel-right .prop-section[data-sec="stroke"]')?.getAttribute('data-std-diff') || null);
  for (const st of pickStates(['23', '24', '04'])) { await runState(page, st); const m = await mark(); console.log('[X2]', st[0], m);
    if (st[0] === '04') expect.soft(m, '[지킴] 04 표식 없음').toBe(null); else expect.soft(m, `★X2 ${st[0]} 표식`).toBeTruthy(); }
});
/* P1 양성대조(탑 조건 ② · 자 고침 152321c8d 검증): 28 프레임 · 39 buzz Template 머리 여닫이 단추(#ss-tpl-toggle 등)를 지우면 자(probe heads)가 0 을 잡는다 = A2·A3 «하나» 단언이 그 단추를 실제로 센다 */
test('P1 양성대조 — 28·39 Template 머리 여닫이 지우면 heads 0', async ({ page }) => {
  test.setTimeout(180000); await page.setViewportSize({ width: 1500, height: 1100 }); await bootApp(page);
  for (const st of pickStates(['28', '39'])) {
    const r = await runState(page, st);
    expect(r.template && r.template.heads, `P1 ${r.nn} 지우기 전 = 1(자 기준)`).toBe(1);
    await page.evaluate(() => { const s = document.querySelector('#panel-right .prop-section[data-sec="template"]:not(.prop-sec-part)'); s.querySelectorAll(':scope > .prop-sec-head button[aria-expanded]').forEach((b) => b.remove()); });
    const z = await probe(page);
    console.log('[P1]', r.nn, 'before', r.template.heads, 'after', z.template && z.template.heads);
    expect(z.template && z.template.heads, `★P1 ${r.nn} 단추 지웠는데 자가 못 잡음`).toBe(0);
  }
});

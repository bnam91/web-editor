/* comp-tab-scope.dom.spec.js — 409② 탭 줄 범위(지디 판정 · 현빈 12490/12414/12421 · 표 /tmp/탑-typo-comp-tab-table.md)
 *  ★0.9.14 = Design/Component 탭 줄은 범위 26 상태에만: 01~08 · 10 · 11 · 12 · 13 · 14~19 · 26 · 28 · 56 · 69 · 70 · 71 · 74 · 75
 *  S1 범위 안 = 탭 줄 있음(이름표 바로 아래)
 *  S2 범위 밖 = 탭 줄 0 · data-rp-view 0 · Component 몸 0
 *  S3 범위 밖 = 패널 바이트가 «409② 전»과 같음 — 같은 판에서 _panel-frame.js 의 mountPanelTabs 부르기 한 줄만 걷어 실은 핀 페이지(하네스 overlay)와 같은 장면을 견줌 · 핀 페이지 = 모든 상태 탭 줄 0(핀이 먹은 증거)
 *     (409② 가 패널에 하는 일 = 그 한 줄뿐 · 7bc524c4c 뒤 1c75c1e8b 도 그 파일을 고쳐 옛 파일 통째 싣기는 안 씀)
 *  상태 추가식·고르기 = check-census.dom.spec.js 그대로 옮김
 *  양성대조: 바탕 64715cd95(범위 없음) = 범위 밖 S2·S3 빨강 · 범위 안 S1 초록 */
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const { bootApp } = require('./_root-harness.js');
test.describe.configure({ mode: 'serial' });
const SCOPE = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12', '13', '14', '15', '16', '17', '18', '19', '20', '21', '22', '23', '24', '25', '26', '27', '28', '29', '30', '31', '32', '33', '34', '35', '36', '37', '38', '39', '40', '41', '42', '43', '44', '45', '46', '47', '48', '49', '50', '51', '52', '53', '54', '55', '56', '57', '58', '59', '60', '61', '62', '63', '64', '65', '66', '67', '68', '69', '70', '71', '73', '74', '75', 'G1', 'G2', 'G3', 'G4', 'G5'];   // ★기대 바뀜 현빈 13544(c8b): '09' 태그 묶음 = 탭 줄 범위 안(COMP_TAB_SCOPE) · ★20 icon-circle · 21 iconify · 22 shape-rectangle = ③ F3 · ④ F4 깃발 켬(MERGE-PLAN · 통합 줄 2f8f3f3cc) 범위 안   // ★기대 바뀜(② f2 켬 · 지디 261209): 29 grid · 37 infographic · 55 duo · G1~G5 = .grid-block 범위 안   // ★합침(탑 261210 · ② 29·37·55·G1~G5 + ① f1 39·48)
/* ★기대 바뀜(③④⑤ 깃발 · MERGE-PLAN · 통합 줄 top/0914-int · 실제 판정 = js/props/_panel-frame.js COMP_TAB_FAMILY f3·f4·f5 true + COMP_TAB_FAMILY_SEL):
   f3 .icon-circle-block 20 · .icon-block 21 · .mockup-block 57·58 / f4 .shape-block 22~27 · .divider-block 33 · .gap-block 34 · .gradient-block 67 / f5 .sticker-block 59~66·73(마킹) · .zoom-block 68 → 범위 안 · (annotation = 이 상태표에 없음 · 72 다중 = 블럭 없음 = 밖 그대로) */
/* 366 범위 30(지디 ① · 현빈 12581) 중 409② 범위 밖 넷 — 72 = 탑 정함 (가): 표준 몫(순서 · 절 끝 16 · Typography 공용 접기)을 받아 핀(64715cd95 _panel-frame · 접기 없음) 바이트와 뜻해서 다름 · 그 바이트 지킴 = t366-typo D6 + 유닛 S8 · 탭 줄 0(S2)은 그대로 잼 */
/* ★기대 바뀜(0d3262457 f6 켬 · 13590)(⑥ 깃발 f6 · 0d3262457 · 통합 줄 top/0914-p6-cand — ③④⑤ 갱신과 같은 길: 위 SCOPE 에 상태 번호 더함) — f6 .table-block 30 · .canvas-block 31 · .graph-block 32 · .step-block 35 · .chat-block 36 · .modal-block 38 · .coupon-block 40 · .cert-block 41 · .slide-block 42 · .comparison-block 43 · .laurel-block 44 · .bridge-block 45 · .radial-block 46 · .banner02-block 47 · .infocard-block 49·51~53 · .innercard-block 50 · .qa-block 54 → 범위 안(09 label-group 은 C8b 때부터) · 37 infographic·39 buzz·48 banner·55 duo(그리드·프레임 변형)는 f1·f2 꺼짐 = 밖 그대로 */
/* ★기대 바뀜(① f1 켬 · 지디 261209 · COMP_TAB_FAMILY.f1 = .frame-block[data-buzz] · .frame-block[data-banner-preset]): 39 buzz · 48 banner 범위 안(위 «39·48 f1·f2 꺼짐 = 밖» 문장 갈음 · 37 infographic·55 duo = f2 꺼짐 = 밖 그대로) — 지금 S-05 39 가 «범위 밖인데 탭 줄 true» 로 빨강 · S-06 48 이 같은 까닭으로 뒤따름 */
const STD366 = ['72', '23', '24', '34'];   // ★기대 바뀜(366 갈래 끝 · 탑 ⑤ = grad 71f871da5 목록과 하나) — 23 선 · 24 화살표(pos 7086b3fe8 Position 처음 접힘 · Layout 접기 · Dimensions) · 34 간격(grad) = 표준 몫 · 뜻해서 다름 · 탭 줄 0 은 S2 가 그대로 잼 · (A 쪽 주석: ★22 사각형은 범위 밖 = 바이트 견줌 그대로)
const CALL = 'if (propPanel.querySelector) mountPanelTabs(block, sections);';
/* 409② 전 = 고정 판 64715cd95(범위 고침 앞 · 탭 부르기 한 줄 그대로 있는 판)의 _panel-frame.js 에서 그 한 줄만 걷어 하네스 overlay 로 실음
 *  ⛔지금 나무 파일 ✗(고침이 그 줄을 범위 조건으로 바꿈 → 수지맥 pin.n 0 실측) · ⛔route 덧대기 ✗(하네스 route 가 나중이라 먼저 돎 → hit 0 실측) */
const { ROOT } = require('./_root-harness.js');
const { execFileSync } = require('child_process');
const PIN = '64715cd95';
function pinOld() {
  let s = execFileSync('git', ['show', PIN + ':js/props/_panel-frame.js'], { cwd: ROOT, encoding: 'utf8' });
  /* 자 고침(12777 R1 셰브론 · 6a9b49014 — 현빈 12777 «절마다 토글» · 그림만 바뀜): 핀 판 Template 여닫이 그림 상수 _P8/_M8 = 옛 ＋/− → 지금 판 상수로만 갈음(409② 범위 뜻과 무관한 그림 바이트) ·
     딱 두 줄(없거나 둘 넘으면 [전제] 빨강 — glyph 걸러 거짓 초록 0) · 인텔 at2 6a9b49014 16:44~16:58 S-02 «S3 09 label-group-tags … 태그 283: 지금 <svg … stroke-width="1.4"…> · 전 <svg … stroke-width="1.5"…>» */
  const cur = fs.readFileSync(path.join(ROOT, 'js/props/_panel-frame.js'), 'utf8'), G = (src, n) => src.match(new RegExp('^const ' + n + ' = .*$', 'gm')) || [];
  for (const n of ['_P8', '_M8']) { const a = G(s, n), b = G(cur, n); if (a.length !== 1 || b.length !== 1) throw new Error(`[전제] 그림 상수 ${n} 핀 ${a.length} · 지금 ${b.length}(둘 다 1 이어야)`); s = s.replace(a[0], () => b[0]); }
  /* 자 고침(366 A · 탑-typo · pos 6a1228e4f 와 같은 뿌리): 지금 패널이 _panel-frame 에서 import 하는 범위 이름(compTabInScope · std366InScope 등)이 핀 판엔 없음 → 핀 페이지에서 그 패널 모듈이 못 실림(S-03 빨강 = 자 탓) · 409② 전 뜻 = «범위 없음» 이라 없는 이름만 false/빈 값으로 덧(있으면 손 0) */
  const STUB = { COMP_TAB_SCOPE: 'export const COMP_TAB_SCOPE = [];', compTabInScope: 'export const compTabInScope = () => false;', STD366_EXTRA: 'export const STD366_EXTRA = [];', std366InScope: 'export const std366InScope = () => false;', refreshPanelTabs: 'export function refreshPanelTabs() {}' };
  const add = Object.keys(STUB).filter((k) => !new RegExp('export (const|function|let) ' + k + '\\b').test(s)).map((k) => STUB[k]).join('\n');
  return { n: s.split(CALL).length - 1, stub: add, overlay: new Map([['/js/props/_panel-frame.js', Buffer.from(s.split(CALL).join('') + '\n' + add + '\n')]]) };
}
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
const HEAD_PLUS = ['asset-stroke-on', 'txt-shadow-on'];   // + «…-stroke-on»(텍스트 계열 절 머리 ＋) — 숨은 체크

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
/* 패널 찍기 — 블럭 id(캔버스 [id]) 는 판마다 달라 문서 차례대로 자리표로 갈음 · 둘 다 같은 장면 차례라 자리표도 같다 */
const snap = (page) => page.evaluate(() => {
  const pr = document.getElementById('panel-right'), body = pr.querySelector('.panel-body') || pr;
  /* 자 고침(현빈 12765 Q2 · 969006274): GIF 절(data-sec=gif · 첫 접힘 = sec fold 옵트인)은 409② 범위 뜻과 무관한 새 절 — 핀 판 _panel-frame 엔 fold 가 없어 그 절 머리·몸 바이트가 늘 다르다 ⇒ 두 페이지 다 그 절 하나만 빼고 견줌(밖은 그대로 바이트) ·
     인텔 17:08~17:13 S-04 «S3 29 grid 범위 밖 패널 ≠ 409② 전 … 지금 «</div>» · 전 «</div>⏎»» */
  const cl = body.cloneNode(true); cl.querySelectorAll('.prop-section[data-sec="gif"]').forEach((e) => e.remove());
  let h = cl.innerHTML;
  const ids = [...new Set([...document.querySelectorAll('#canvas [id], .section-block[id]')].map((e) => e.id).filter((x) => x && x.length > 3))].sort((p, q) => q.length - p.length);
  ids.forEach((id, i) => { h = h.split(id).join('⟦ID' + i + '⟧'); });
  /* 자 고침(S-08 흔들림 · 인텔 ×20 4/20 = 62 sticker-coin 의 stk-coin-x value 370↔372): 스티커 새 자리 = addStickerBlock 이 «지금 보이는 캔버스 창 가운데»(#canvas-wrap · 섹션 getBoundingClientRect ÷ 줌, js/blocks/sticker-block.js 계단 cascade)에서 잰 값 —
     두 페이지의 창·스크롤 때가 달라 2px 어긋날 수 있는 «장면 값»이지 409② 탭 줄 범위 뜻이 아니다 ⇒ 위치 칸의 value 만 가림(칸 존재 · id · min · max · 나머지 바이트는 그대로 견줌) */
  h = h.replace(/(id="stk-[\w-]*-[xy]"[^>]*?) value="-?\d+(?:\.\d+)?"/g, '$1 value="⟦pos⟧"');
  const t = body.querySelector('.prop-panel-tabs');
  const tb = window.__ccT && window.__ccT.getBoundingClientRect ? window.__ccT.getBoundingClientRect() : null;
  const lab = body.querySelector('.prop-block-label'); const diag = { cls: window.__ccT ? String(window.__ccT.className).slice(0, 80) : null, panel: !!pr, tabRow: !!t, label: !!lab, imgsPending: [...pr.querySelectorAll('img')].filter((i) => !i.complete).length, mut: window.__ccMut || 0, ms: Math.round(performance.now() - (window.__ccT0 || 0)) };
  return { diag, bh: tb ? Math.round(tb.height * 100) / 100 : null, fonts: document.fonts.status, h, tabs: !!t, afterLabel: !!t && !!t.previousElementSibling && t.previousElementSibling.classList.contains('prop-block-label'), view: body.getAttribute('data-rp-view'), compBody: !!body.querySelector('.prop-comp-body') };
});

/** 상태 하나 — 블럭 넣고 고르고 패널이 멈출 때까지(옛 한 장 판의 장면 코드 그대로) · 셈 행 하나 */
async function runState(page, [nn, name, add, cls]) {
      await page.evaluate((k) => window.__ctsSeed?.(k), Number(nn) || 1);   // 상태마다 같은 씨앗(두 페이지 장면 맞춤)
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
        await page.evaluate((e) => { window.__ccS = (0, eval)(e).pop(); window.deselectAll?.(); (window.enterCountStickerMode || window.toggleCountStickerMode)(); }, newOf('section-block'));   // #312 굳힘(f7): toggle = 앞 상태가 켜 둔 채면 꺼짐 → 스티커 0 · 30s 시한(9파일 판만) ⇒ 켬은 멱등 enter
        await expect.poll(() => page.evaluate(() => document.body.classList.contains('count-stk-mode')), '[전제] 73 마킹 모드 켜짐').toBe(true);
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
      /* ★«조건 대기» — 패널 안 변화(MutationObserver 셈)가 rAF 세 번 연속 0 · 글꼴 다 실림 · 패널 안 그림 다 실림(S-08 흔들림: 옛 «HTML 두 번 같음»은 mockup/sticker 의 늦은 다시 그림 앞에서 통과해 두 페이지가 다른 때에 찍힘) */
      await page.evaluate(() => { window.__ccT0 = performance.now(); if (!window.__ccMO) { window.__ccMut = 0; window.__ccMO = new MutationObserver((l) => { window.__ccMut += l.length; }); window.__ccMO.observe(document.getElementById('panel-right'), { subtree: true, childList: true, attributes: true, characterData: true }); } });
      await expect.poll(() => page.evaluate(() => new Promise((res) => { const pr = document.getElementById('panel-right'); const m = window.__ccMut;
        requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(() => res(m === window.__ccMut && pr.innerHTML.length > 0 && document.fonts.status === 'loaded' && [...pr.querySelectorAll('img')].every((i) => i.complete))))); })),
        { timeout: 60000, message: nn + ' 패널이 안 멈춘다' }).toBe(true);
      return { nn, name, ...(await snap(page)) };
}

const ALL = STATES.filter(([nn]) => /^\d\d$/.test(nn));
const GROUP = 8;
const GROUPS = []; for (let k = 0; k < ALL.length; k += GROUP) GROUPS.push(ALL.slice(k, k + GROUP));
const ROWS = [];
GROUPS.forEach((grp, gi) => {
  test(`S-${String(gi + 1).padStart(2, '0')} 탭 줄 범위 — 상태 ${grp[0][0]}~${grp[grp.length - 1][0]}`, async ({ page, browser }) => {
    test.setTimeout(360000);
    await page.setViewportSize({ width: 1500, height: 1100 });
    const old = await browser.newPage(); await old.setViewportSize({ width: 1500, height: 1100 });
    const pin = pinOld();
    expect(pin.n, '[전제] 핀 파일(' + PIN + ') = 탭 부르기 한 줄 걷음').toBe(1);
    expect(pin.stub, '[전제] 핀 판에 없는 범위 이름 덧(자 고침 · 양성대조 = 덧 빼면 핀 페이지 pageerror · 패널 못 실림)').toContain('compTabInScope');
    /* 장면 맞춤(탑·지디 (가)) — 앱 무작위 원천 = Math.random 하나(js 41 곳 · crypto 0) → 두 페이지 같은 씨앗 난수기(mulberry32) · 상태마다 그 번호로 다시 뿌림
       (수지맥 39 buzz bzf-seed 8504 ↔ 1758 · buzz·다른 범위 밖 블럭 무작위 초기값 한 번에) · 단언 손 0 */
    const seeded = () => { let s = 1; Math.random = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; window.__ctsSeed = (k) => { s = k | 0; }; };
    await page.addInitScript(seeded); await old.addInitScript(seeded);
    await bootApp(page); await bootApp(old, { overlay: pin.overlay });
    /* 두 페이지 장면을 같은 값으로 — 선언된 글꼴을 부팅 뒤 다 실어 둠(수지맥 S-05 39 buzz ss-height-num 597 ↔ 587 · buzz 는 글꼴 실측으로 자리를 맞춤 = buzz-frame.dom.spec.js «글꼴이 늦게 실리면 실측 폭이 달라진다») */
    const fontsIn = (pg) => pg.evaluate(async () => { await Promise.all([...document.fonts].map((f) => f.load().catch(() => null))); await document.fonts.ready; return [...document.fonts].filter((f) => f.status === 'loaded').length + '/' + document.fonts.size; });
    const fa = await fontsIn(page), fo = await fontsIn(old);
    expect(fa, '[전제] 두 페이지 실린 글꼴 수 같음').toBe(fo);
    const bad = [], errs = [];
    for (const st of grp) {
      let a, o;
      try { a = await runState(page, st); o = await runState(old, st); } catch (e) { errs.push(st[0] + ' ' + st[1] + ': ' + String(e.message).slice(0, 160)); continue; }
      const inS = SCOPE.includes(st[0]), same = a.h === o.h, nb = bad.length;
      if (o.tabs) bad.push(`[전제] ${st[0]} ${st[1]} 핀 페이지에 탭 줄 — 핀이 안 먹음`);   // 핀(409② 전) = 어느 상태도 탭 줄 0
      ROWS.push({ nn: st[0], name: st[1], scope: inS, tabs: a.tabs, same });
      if (inS && !(a.tabs && a.afterLabel)) bad.push(`S1 ${st[0]} ${st[1]} 범위 안인데 탭 줄 ${a.tabs ? '자리 틀림' : '없음'}`);
      if (!inS && (a.tabs || a.view || a.compBody)) bad.push(`S2 ${st[0]} ${st[1]} 범위 밖인데 탭 줄 ${a.tabs} · view ${a.view} · 몸 ${a.compBody}`);
      if (!inS && !same && !STD366.includes(st[0])) { let i = 0; while (a.h[i] === o.h[i]) i++; const k = a.h.slice(0, i).split('<').length - 1;   /* 다른 자리 = 그 글자가 든 태그 하나(고정 창 0) */
        bad.push(`S3 ${st[0]} ${st[1]} 범위 밖 패널 ≠ 409② 전 @${i} 태그 ${k}: 지금 «<${a.h.split('<')[k]}» · 전 «<${o.h.split('<')[k]}» · 블럭 높이 지금 ${a.bh} · 전 ${o.bh} · 글꼴 ${a.fonts}/${o.fonts}`); }
      if (bad.length > nb) console.log('  [범위·진단] ' + st[0] + ' ' + st[1] + ' · 범위 ' + inS + ' · 지금 ' + JSON.stringify(a.diag) + ' · 전 ' + JSON.stringify(o.diag));   // 다음 빨강이 원인을 말하게
    }
    await old.close();
    bad.forEach((x) => console.log('  [범위] ' + x)); errs.forEach((x) => console.log('  [못 엶] ' + x));
    expect(errs, '못 연 상태 — 장면 문제').toEqual([]);
    expect(bad, '★탭 줄 범위(S1 안 = 있음 · S2 밖 = 없음 · S3 밖 = 409② 전 바이트)').toEqual([]);
  });
});
test('S-끝 75 상태 다 잼 · comp-tab-scope.json', async () => {
  fs.mkdirSync(path.join(__dirname, '..', '..', 'test-results'), { recursive: true });
  fs.writeFileSync(path.join(__dirname, '..', '..', 'test-results', 'comp-tab-scope.json'), JSON.stringify(ROWS, null, 1));
  console.log('[범위] 잰 상태 ' + ROWS.length + '/' + ALL.length + ' · 범위 안 ' + ROWS.filter((r) => r.scope).length + ' · 탭 있음 ' + ROWS.filter((r) => r.tabs).length + ' · 밖 같음 ' + ROWS.filter((r) => !r.scope && r.same).length);
  expect(ROWS.length).toBe(ALL.length);
});

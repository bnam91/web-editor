/* fill-std-366.dom.spec.js — 366 F 갈래 표준 Fill fill_v1.13(머리 접기 · 줄 끝 눈·− 숨김) · 범위 30(COMP_TAB_SCOPE 26 + 23 24 34 72) · 지디 판정 261206
 *  표준 = 8910 58224a7 stdsec(/tmp/stdsec-58224a7.json) — Fill 있는 24 블럭 모두: 머리 엔드슬롯 접기 aria-expanded=true · 줄 끝 눈·− 안 보임 · 몸은 앱과 같음
 *  지디 판정: 가 = 줄 끝 눈·− 숨김(data-std-form 옵트인 재사용 · css/editor-props.css .ui-fill[data-std-form] .ui-fill-btn · id·동작 남김)
 *            나 = 409④ 머리 토글(끔 = 칠 숨김 data-fill-hidden)이 있는 28 · 14~19 · 70 71 74 는 그대로 · 공용 접기(48ae1cdfd)는 토글 없는 블럭만
 *            ② 눈이 산 글 블럭(01~08 · 10 · 11 · 13)과 26 다각형 = 409④ 머리 토글 · ① 눈·− 막힌 12 인용구 · 69 벡터 = 공용 접기(UI 만 · 저장 0)
 *            다 = 72 Fill 남김(표준과 다름) · 23 24 34 56 75 = 앱·표준 모두 Fill 0
 *  R1 공용 접기(12 · 69): 머리 .ui-fold aria-expanded=true · 누르면 몸 숨김 · 블럭 data-fill-hidden 0 · 저장 바이트 그대로
 *  R2 409④ 토글(글 10 · 26): 머리 #<prefix>-toggle aria-expanded=true · ★접기 = 몸 숨김만(키 0) · 잠시 숨김 = 눈 → data-fill-hidden="1" · 다시 = 키 걷힘(현빈 13540 ①)
 *  R3 줄 끝 눈·− 안 보임(위 14 상태 · 큰 Fill 줄 .ui-fill-btn 계산 display none)
 *  R4 라 12303ⓐ 빈 에셋 14~19 Fill = Image 체커 줄(id asset-bg-* · hex Image · 100) · 머리 ＋ #asset-fill-add 남김(12595 · 대성 ①) · 색 칸 = 같은 bgColor 칠
 *  R5 라 12354 체커 어둡게 = [체커 | 단추] 줄 · 단추 id asset-checker-tone-on 남김 · 글 «체커 어둡게» · title 옛 줄 · aria-pressed · 켬 = checkerTone dark · 끔 = 키 지움(뜻 무변)
 *  G1 칸 id 남김 — 핀 판 Fill 절의 id 가 모두 있음(새 토글 id 만 더함)
 *  G2 기본 바이트 같음 — 범위 밖 Fill 블럭 · 409④ 셋 · Fill 없는 범위 블럭 = 패널 HTML 핀과 같음 · 범위 Fill 블럭 = Fill 절 밖 패널 HTML 핀과 같음
 *  G4 저장 바뀜 0 — 범위 Fill 블럭 섹션 저장 HTML(serializeSectionClone · 패널 열기만) = 핀과 같음
 *  G5 옛 문서(키 없는 에셋) 패널 열기 = 저장 바이트 0 · [양성대조] ＋ = 바뀜(12303ⓐ «칸·저장 0»)
 *  핀 = 50641d899(F 없는 지금 꼴 = 열차 8248fc076 + L+P 51d1f1179) · 같은 런·같은 크로미움에 pinnedBoot 로 띄움 · 장면·씨앗 = comp-tab-scope.dom.spec.js 그대로
 *  고정 대기 0 — 패널 멈춤 = rAF 두 번 HTML 같음(expect.poll) */
const { test, expect } = require('@playwright/test');
const { bootApp, pinnedBoot } = require('./_root-harness.js');
const { alignOnlyDiff, exactPanelG1 } = require('./_align-row-diff.js');   // ★기대 바뀜(0.9.14.1 · 현빈 15545·15546 · 지디 판 · 탑 261214 ② 골든 갈음) — 핀 ↔ 지금 = 정렬 줄 자리만(_align-row-diff.js 허용 짝) · 그 밖 바뀜 0 그대로
/* 핀 = 50641d899(L+P 51d1f1179 × 열차 8248fc076 · F 없음 · 이 가지 역사 안) — 머리 89e4ac69a = F f8e4a26ab × 50641d899 라 F 몫만 차.
   옛 핀 ba7c24565 는 L+P·열차 뒤 바뀜(Position 접힘 end-slot · 절 순서 · Layout 슬라이드 단추 · kind data-order 등)을 F 차로 셈 → G2 빨강 26(261207 합본 C 2dad989e1 · F q3).
   ⚠ 핀은 «F 뺀 같은 판»이어야 함 — 열차가 또 패널을 바꾸면 그 F 없는 머리로 옮김.
   옛 핀 둘(4d5fa12d2 + T 상태만 ff1b14a29 · 667e37f6c)은 핀 판마다 상태 일부만 돌아 섹션 번호가 어긋남(G2 «Section 13 · 핀 Section 1») → 판 하나에 모든 상태. */
const PIN = '366a5d93c';   // ★다시 핀(f3 261219 · 지디 (가)): 3c6840934 뒤 바뀐 덩이 = G4 저장 #324 fe929e448(섹션 툴바 마크업 걷음 · 상태 37) · G2 패널 #403 6ef890519·0f47bca6b(22·25 가리기 절 영어) · 92b5190ee(27 별 라벨·Point radius 줄) · 25 Count · #243 08b8b9b9f(31 Layout Image background) — 모르는 덩이 0 근거 = ~/.gd-work/f3-0915-keep/g405/all.json
// const PIN = '3c6840934';   // ★다시 핀(f3 261219 · 탑 · 뜻 바뀐 머지만): d1b34a78f 뒤 G2 바뀐 덩이 = #259/#403 Offset Path 영어 2c893af71(Distance·Join·Create shape · 22·25·26·27) · #259 원 Join 흐림 c9c55893e(25 aria-disabled+까닭) · #323 39961b5bf(70 내보내기 폭·단추 영어) · #404 0b4bf1fcd(10·31 Default (system)) · #206 f109ae4ee(31 Font·Weight) — 덤프 견줌 그 밖 0
// const PIN = 'd1b34a78f';   // ★다시 핀(f3 감사 261219 · 지디 «ⓑ 낡음 = 시험 갈음» · 탑 GO) — 99ee2459f 뒤 패널 바뀜 = 다 뜻 바뀐 머지(#306·#289·#294·#364·#259·#238/240·#176·#207·#198/#214·#205·0.9.14.1 9253677cf·#264 · AUDIT-0915-261219.md 표) → train d1b34a78f
// const PIN = '99ee2459f';   // ★다시 핀(train 빚 · 지디 판 · 탑 261215 · f4) — 226da7816(공용 P13 앱 c36ed65dc 들임 · 보이는 한글 → 영어: Click to copy · Change type · Slide mode …) 뒤 핀(d25f7ee08)이 옛 한글 판이라 train 99ee2459f 자체가 빨 → 핀 = train 머리 99ee2459f(hf 들이기 앞 · 패널 줄마다 출처 = 99ee 덤프) · 앱 0
// const PIN = 'd25f7ee08';   // ★다시 핀(★V · 샤샤 지수 261212 · 지디 G2 가름 법): S1 머리 d25f7ee08(네갭) — 2dbad0e6c 대비 G2 차 = S1-BACKMAP-FILTER-네갭 6c5d4e31 거름(+ 샤샤 덧 넷: innerHTML 꼴 readonly="" · Corner radius 둘째 꼴 · F2 title span · B13 cert 만) 통과 뒤 남는 줄 0 · 양성대조(gap class 하나 심음) = 남는 줄 1 → S1 밖 바이트 0 = 핀 옮김
// const PIN_prev = '2dbad0e6c';   // ★다시 핀(f4 261212 · 지디 V) — 43f25e044 뒤 패널 바이트를 바꾼 merge = 7dc4c7315(G1 (가) afe9737f7 · 31 card-cvb Selection colors 그릇 data-own selection→special:Card · 38 modal 비 grid 빈 Layout 절 걷음 size-group «size layout padding»→«size padding») 하나뿐 · 2dbad0e6c(_section-spec.js 게이트 표만) 패널 바이트 0 · 재실행 3 G2 빨 = 이 두 줄뿐(rr-2dbad0e6c jihye·noC8) · 옛 핀 줄 = 아래 주석
// const PIN = '43f25e044';   // ★다시 핀(옛것43 f4 가름 ⓐ·V · 지디 리뷰 대기 · 통합 머리 43f25e044 = 출발 판 1차) — G2 37 패널 전수(OLD-CLOSED-43-G2-CENSUS-f4.md) — 사라진 칸 id 0(절 껍데기 넷만: quote·iconify psec-layout = a0c34359f 13417·b6f696fd0 ③ · card-cvb psec-selection = dd036621f ⑥ f6 special · page-align = 0630088939 12635) · 바뀐 줄 = 13540 ①⑨ cea896474·e69da8188 · 13259 3fb5711f7 · QA34 (가) a824e4382 · 362 87f41a5c3 · 13550 9f68bda8d · 깃발 f1~f7 탭 줄 · 옛 핀 883682df6(C7c 머리)
// const PIN = '883682df6';   // ★다시 핀(C7c 머리 · 지디 판정 · 탑 261208) — 옛 e50baa5b2(C3 − F 기준판) ·   // 탑 G2 핀 기준판(지디 ⓑ) = C3 abab2480a − F merge 셋(b5334ab89 1df873854 86bed4187 revert -m 1) · 가지 top/0914-C3-minusF-pin-only-NOT-FOR-TRAIN · ⛔merge 0 · sha 글자만 · 옛 50641d899 = 아래 주석 역사
const STATES = [
['01','text-h1',"addTextBlock('h1')",'text-block'],['02','text-h2-heading',"addTextBlock('h2')",'text-block'],
['03','text-h3',"addTextBlock('h3')",'text-block'],['04','text-body',"addTextBlock('body')",'text-block'],
['05','text-caption',"addTextBlock('caption')",'text-block'],['06','text-label-tag',"addTextBlock('label')",'text-block'],
['07','text-bullet-list',"addTextBlock('bullet')",'text-block'],['08','text-blank',"addBlankTextBlock()",'text-block'],
['10','icon-text',"addIconTextBlock()",'icon-text-block'],['11','speech-bubble',"addSpeechBubbleBlock('left')",'text-block'],
['12','quote',"addQuoteBlock()",'quote-block'],['13','liner',"addLinerBlock('arc-up')",'text-block'],
['26','shape-polygon',"addShapeBlock('polygon')",'shape-block'],['69','vector',"addVectorBlock()",'vector-block'],
// ── 바이트 같음 지킴(G2) — 409④ 셋 · Fill 없는 범위 · 범위 밖 Fill 부품 쓰는 블럭(같은 prop-shape 파일 22 25 27 포함)
['14','asset-standard',"addAssetBlock('standard')",'asset-block'],['15','asset-square',"addAssetBlock('square')",'asset-block'],
['16','asset-tall',"addAssetBlock('tall')",'asset-block'],['17','asset-wide',"addAssetBlock('wide')",'asset-block'],
['18','asset-object-small',"addAssetBlock('small')",'asset-block'],['19','asset-logo',"addAssetBlock('logo')",'asset-block'],['28','frame',"addFrameBlock()",'frame-block'],['70','section','SPECIAL'],
['23','shape-line',"addShapeBlock('line')",'shape-block'],['24','shape-arrow',"addShapeBlock('arrow')",'shape-block'],
['34','gap',"addGapBlock(undefined,{asSibling:true})",'gap-block'],['56','joker',"addJokerBlock()",'joker-block'],
['72','multi-select','SPECIAL'],['75','no-selection','SPECIAL'],
['20','icon-circle',"addIconCircleBlock()",'icon-circle-block'],['21','iconify',"addIconifyBlock('', '', 64)",'icon-block'],
['22','shape-rectangle',"addShapeBlock('rectangle')",'shape-block'],['25','shape-ellipse',"addShapeBlock('ellipse')",'shape-block'],
['27','shape-star',"addShapeBlock('star')",'shape-block'],['31','card-cvb',"addCanvasBlock()",'canvas-block'],
['38','modal',"addModalBlock()",'modal-block'],['50','inner-card',"addInnerCardBlock()",'innercard-block'],
['59','sticker-default',"addStickerBlock()",'sticker-block'],['68','zoom',"addZoomBlock()",'zoom-block'],
];
const FOLD = ['12', '69'];                                               // ① 공용 접기
const TOG = ['01', '02', '03', '04', '05', '06', '07', '08', '10', '11', '13', '26'];   // ② 409④ 토글
const FILL = [...TOG, ...FOLD];
const ASSET = ['14', '15', '16', '17', '18', '19'];                     // 라 — 빈 에셋 Image 줄(12303ⓐ) · 체커 어둡게 단추(12354) · 머리 409④/＋ 그대로(나 · 대성 ①)
const FILL_SEC = [...FILL, ...ASSET];                                    // Fill 절이 바뀌는 상태(G1 G2 G4 = Fill 절 밖·id·저장)

async function clickEl(page, expr) {   // comp-tab-scope 그대로 — 그 요소에 직접 누름 사건(겹침에 안 흔들림)
  const ok = await page.evaluate((e) => { const el = (0, eval)(e); if (!el) return false; el.scrollIntoView({ block: 'center', inline: 'center' }); const b = el.getBoundingClientRect();
    const o = { bubbles: true, cancelable: true, view: window, button: 0, clientX: b.left + b.width / 2, clientY: b.top + b.height / 2 };
    el.dispatchEvent(new MouseEvent('mousedown', o)); el.dispatchEvent(new MouseEvent('mouseup', o)); el.dispatchEvent(new MouseEvent('click', o)); return true; }, expr);
  if (!ok) throw new Error('no target ' + expr);
}
const newOf = (cls) => `[...document.querySelectorAll('#canvas .${cls}, .${cls}')].filter(e=>!window.__ccBefore.has(e))`;
const settle = (page, nn) => expect.poll(async () => { const a = await page.evaluate(() => new Promise((res) => requestAnimationFrame(() => res(document.getElementById('panel-right').innerHTML))));
  const b = await page.evaluate(() => new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(() => res(document.getElementById('panel-right').innerHTML)))));
  return a === b && a.length > 0; }, { timeout: 60000, message: nn + ' 패널이 안 멈춘다' }).toBe(true);

/* 찍기 — 블럭 id 는 판마다 달라 문서 차례 자리표로 갈음(comp-tab-scope 그대로) · 패널 · Fill 절 · 저장 HTML */
const snap = (page) => page.evaluate(() => {
  const ids = [...new Set([...document.querySelectorAll('#canvas [id], .section-block[id]')].map((e) => e.id).filter((x) => x && x.length > 3))].sort((p, q) => q.length - p.length);
  const norm = (s) => { let h = s; ids.forEach((id, i) => { h = h.split(id).join('⟦ID' + i + '⟧'); }); return h; };
  const pr = document.getElementById('panel-right'), body = pr.querySelector('.panel-body') || pr;
  const fs = body.querySelector('.prop-section[data-sec="fill"]');
  const t = window.__ccT, sec = t && t.closest && t.closest('.section-block');
  return { panel: norm(body.innerHTML), fill: fs ? norm(fs.outerHTML) : null, outside: norm(fs ? body.innerHTML.split(fs.outerHTML).join('⟦FILL⟧') : body.innerHTML),
    fillIds: fs ? [...fs.querySelectorAll('[id]')].map((e) => norm(e.id)) : [], save: sec && window.serializeSectionClone ? norm(window.serializeSectionClone(sec)) : null,
    ids: [...body.querySelectorAll('[id]')].map((e) => norm(e.id)),
    /* 12777 기대 바뀜(12829 옮김 · CHG12777) — 절마다 outerHTML · Fill 절과 28 «Background» 절(잃는 셋)은 빼고 · 10 Content 의 아이콘 색 묶음(data-own)은 잘라 냄 = 나머지 절은 핀과 바이트 같아야 */
    secs: [...body.querySelectorAll('.prop-section')].filter((x) => x.dataset.sec !== 'fill' && !(x.dataset.sec === 'special' && x.querySelector('#ss-bgopa-num')))
      .map((x) => { const w = x.querySelector('[data-own="content"] #itb-icon-color-color')?.closest('[data-own]'); return norm(w ? x.outerHTML.split(w.outerHTML).join('') : x.outerHTML); }) };
});
/* 12777(현빈 12829 · 대성) 기대 바뀜 — R11 10 아이콘 색 = Fill → Content · R9 28 Fill 3줄 + Background 절 · R8 70 Fill 체커 줄 · 이 셋은 G2 를 «절 단위»로(Fill·Background 빼고 · 탭 줄 = comp-tab-scope 몫) */
const CHG12777 = ['10', '28', '70'];
const ALIGN_ROW_0914 = { '70': {} };   // ★다시 핀 d1b34a78f(f3 261219) — 핀이 0.9.14.1 정렬 줄 뒤 판이라 70 짝 D·E = 핀에도 있음 → 정렬 줄 «자리 바뀜» 0 이어야(그 밖 바뀜 0 그대로)
// const ALIGN_ROW_0914 = { '70': { D: 2, E: 2 } };   // ★기대 바뀜(0.9.14.1 G1 고침 cf09badea · s0pos · 지디·탑 판) — 프레임 Layout 조각 안 냄 · 숨은 정렬 단추 = Padding 조각 끝 — 28(프레임) = 새 골든 정확 비교로 옮김(exactPanelG1) · 70 = 옛 짝 법 그대로   // ★기대 바뀜(0.9.14.1 · 현빈 15545·15546 · 지디 판 · 탑 261214 ② 골든 갈음) — 핀 ↔ 지금 = 정렬 줄 자리만(_align-row-diff.js 허용 짝) · 그 밖 바뀜 0 그대로 — 잰 짝 수(수지 f4eb03b23 덤프)
const MOVED12777 = { '10': ['itb-icon-color-color', 'itb-icon-color-hex'],
  '06': ['label-bg-color', 'label-bg-hex', 'label-bg-none'], '11': ['bubble-bg-color', 'bubble-bg-hex', 'bubble-bg-alpha'],   /* ★기대 바뀜(⑥-d ① 7dc0e6379 · 13590) — 06 태그·11 말풍선 배경색 줄 = Fill → Component(id 그대로 · 패널엔 있어야) */
  '12': ['qt-markcol-color', 'qt-markcol-hex', 'qt-markcol-alpha'] };   // Fill 밖으로 옮긴 id(id 그대로 · 패널엔 있어야) · ★기대 바뀜 현빈 13540 ⑤: 인용구 부호 색 = Component Marks 절(c8b)

async function runState(page, [nn, name, add, cls]) {   // comp-tab-scope runState 그대로(73 뺌)
  await page.evaluate((k) => window.__ctsSeed?.(k), Number(nn) || 1);
  await page.evaluate(() => { window.deselectAll?.(); });
  if (add !== 'SPECIAL') {
    await page.evaluate(() => { window.addSection(); });
    /* 굳힘(f3 261220 · 59 sticker 기본 y 111↔223 흔들림): 넣기 전 화면(굴림·새 섹션 자리·높이·창 높이·배율) 멎음 = rAF 셋 연달아 같음 — addStickerBlock 등은 «창 가운데» 자리를 잰다(sticker-block.js:908) · 단언·뜻 무변 */
    await page.waitForFunction(() => { const w = document.getElementById('canvas-wrap'), s = [...document.querySelectorAll('#canvas .section-block')].pop();
      const q = s?.getBoundingClientRect(), wq = w?.getBoundingClientRect(); const k = `${w?.scrollTop}|${Math.round(q?.top ?? 0)}|${Math.round(q?.height ?? 0)}|${Math.round(wq?.height ?? 0)}|${window.currentZoom}`; window.__f3n = window.__f3k === k ? (window.__f3n || 0) + 1 : 0; window.__f3k = k; return window.__f3n >= 3; }, null, { polling: 'raf', timeout: 10000 });
    await page.evaluate(() => { window.__ccBefore = new Set(document.querySelectorAll('*')); });
    await page.evaluate((a) => { (0, eval)(a); }, add);
    await page.waitForFunction((e) => (0, eval)(e).length > 0, newOf(cls), { timeout: 60000 });
    await page.evaluate((e) => { window.__ccT = (0, eval)(e)[0]; window.deselectAll?.(); }, newOf(cls));
    await clickEl(page, 'window.__ccT');
  } else if (nn === '70') {
    await page.evaluate(() => { window.__ccBefore = new Set(document.querySelectorAll('*')); });
    await page.evaluate(() => window.addSection());
    await page.waitForFunction((e) => (0, eval)(e).length > 0, newOf('section-block'), { timeout: 30000 });
    await page.evaluate((e) => { window.__ccT = (0, eval)(e).pop(); window.deselectAll?.(); }, newOf('section-block'));
    await clickEl(page, "window.__ccT.querySelector('.section-label')");
  } else if (nn === '72') {
    await page.evaluate(() => { window.addSection(); window.__ccBefore = new Set(document.querySelectorAll('*')); window.addTextBlock('h2'); window.addTextBlock('body'); });
    await page.evaluate((e) => { const t = (0, eval)(e); window.__ccT = t[0]; window.__ccU = t[t.length - 1]; window.deselectAll?.(); }, newOf('text-block'));
    await clickEl(page, 'window.__ccT');
    const p = await page.evaluate(() => { const b = window.__ccU.getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2]; });
    await page.keyboard.down('Shift'); await page.mouse.click(p[0], p[1]); await page.keyboard.up('Shift');
  } else if (nn === '75') {
    await page.evaluate(() => { window.deselectAll?.(); window.__ccT = null; });
  }
  await settle(page, nn);
  return snap(page);
}

/* 머리 접기 누름 — 지금 판에서만(핀엔 없음) · 끔/켬 두 번 · 블럭 키·몸 숨김·저장 HTML */
async function foldProbe(page, nn) {
  const q = () => page.evaluate(() => {
    const fs = document.querySelector('#panel-right .prop-section[data-sec="fill"]'), head = fs && fs.querySelector(':scope > .prop-sec-head');
    const fold = head && head.querySelector('.ui-fold'), tog = head && head.querySelector('[id$="-fill-toggle"]');
    const body = fs && fs.querySelector(':scope > .prop-sec-body');
    const lay = fs && fs.querySelector('.ui-fill .ui-fill-layer');
    const btns = lay ? [...lay.querySelectorAll('.ui-fill-btn')].map((b) => getComputedStyle(b).display) : null;
    return { fold: fold ? fold.getAttribute('aria-expanded') : null, tog: tog ? tog.getAttribute('aria-expanded') : null, togId: tog ? tog.id : null,
      bodyHidden: body ? body.hidden : null, key: window.__ccT ? window.__ccT.getAttribute('data-fill-hidden') : 'no-target', btns };
  });
  const s0 = await q();
  const r = { s0 };
  const sel = s0.fold !== null ? '#panel-right .prop-section[data-sec="fill"] > .prop-sec-head .ui-fold' : (s0.tog !== null ? '#panel-right .prop-section[data-sec="fill"] > .prop-sec-head [id$="-fill-toggle"]' : null);
  if (!sel) return r;
  await clickEl(page, `document.querySelector('${sel}')`); await settle(page, nn);
  r.s1 = await q(); r.save1 = (await snap(page)).save;
  await clickEl(page, `document.querySelector('${sel}')`); await settle(page, nn);
  r.s2 = await q();
  /* ★현빈 13540 ① — 잠시 숨김 = 줄 끝 눈(#…-fill-eye) · 토글 블럭(R2)만 두 번 눌러 잼(s3 숨김 · s4 되돌림) */
  if (s0.tog !== null) {
    const eye = "document.querySelector('#panel-right .prop-section[data-sec=\"fill\"] [id$=\"-fill-eye\"]')";
    if (await page.evaluate((e) => !!(0, eval)(e), eye)) { await clickEl(page, eye); await settle(page, nn); r.s3 = await q(); await clickEl(page, eye); await settle(page, nn); r.s4 = await q(); }
  }
  return r;
}

/* 라 탐침 — 지금 판에서만 · 빈 에셋 Fill 줄(12303ⓐ) · 체커 단추(12354) 누름 두 번 · 색 칸 = ＋ 와 같은 bgColor 쓰기 */
async function assetProbe(page) {
  const q = () => page.evaluate(() => {
    const ab = window.__ccT, fs = document.querySelector('#panel-right .prop-section[data-sec="fill"]'), u = fs && fs.querySelector('.ui-fill');
    const hex = document.getElementById('asset-bg-hex'), pick = document.getElementById('asset-bg-color'), al = document.getElementById('asset-bg-alpha');
    const ck = document.getElementById('asset-checker-tone-on'), row = ck && ck.closest('.prop-row');
    return { layer: !!(u && u.querySelector('.ui-fill-layer')), empty: u ? u.getAttribute('data-empty') : 'no-fill', hex: hex ? hex.value : null, kind: hex ? hex.getAttribute('data-fill-kind') : null,
      checker: !!(pick && /repeating-conic-gradient/.test(pick.parentNode.getAttribute('style') || '') && /goya-checker-asset/.test(pick.parentNode.getAttribute('style') || '')),
      alpha: al ? al.value : null, add: !!document.getElementById('asset-fill-add'), key: ab.dataset.bgColor ?? null,
      ck: ck ? { tag: ck.tagName, pressed: ck.getAttribute('aria-pressed'), text: ck.textContent.trim(), title: ck.getAttribute('title'), primary: ck.classList.contains('primary'), active: ck.classList.contains('active'), aria: ck.getAttribute('aria-label'), part: ck.dataset.part ?? null,
        label: row && row.querySelector('.prop-label') ? row.querySelector('.prop-label').textContent.trim() : null, slot: !!ck.closest('.ui-fill-slot[data-slot="below"][data-slot-kind="checker"]') } : null,
      tone: ab.dataset.checkerTone ?? null };
  });
  const r = { s0: await q() };
  if (r.s0.ck && r.s0.ck.tag === 'BUTTON') {
    await clickEl(page, "document.getElementById('asset-checker-tone-on')"); r.s1 = await q();
    await clickEl(page, "document.getElementById('asset-checker-tone-on')"); r.s2 = await q();
  }
  if (r.s0.layer) {   // 색 칸 = 칠 더하기와 같은 bgColor(대성 ①) — 고르개 input 한 번
    await page.evaluate(() => { const p = document.getElementById('asset-bg-color'); p.value = '#336699'; p.dispatchEvent(new Event('input', { bubbles: true })); p.dispatchEvent(new Event('change', { bubbles: true })); });
    r.paint = await page.evaluate(() => window.__ccT.dataset.bgColor ?? null);
  }
  return r;
}

const ROWS = {}; const COL = { errs: [], errsA: [], errsO: [] };
/* 모음은 beforeAll — 한 칸 빨강이 뒤 칸을 건너뛰지 않게(serial 아님). 실패 뒤 일꾼이 새로 뜨면 다시 모은다. */
test.beforeAll(async ({ browser }) => {
  test.setTimeout(900000);
  const page = await browser.newPage();
  const seeded = () => { let s = 1; Math.random = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; window.__ctsSeed = (k) => { s = k | 0; }; };
  await page.setViewportSize({ width: 1500, height: 1100 });
  const old = await browser.newPage(); await old.setViewportSize({ width: 1500, height: 1100 });
  await page.addInitScript(seeded); await old.addInitScript(seeded);
  const pin = pinnedBoot(PIN);
  const errsA = await bootApp(page); const errsO = await pin(old);
  const fontsIn = (pg) => pg.evaluate(async () => { await Promise.all([...document.fonts].map((f) => f.load().catch(() => null))); await document.fonts.ready; return [...document.fonts].filter((f) => f.status === 'loaded').length + '/' + document.fonts.size; });
  expect(await fontsIn(page), '[전제] 두 페이지 실린 글꼴 수 같음').toBe(await fontsIn(old));
  const errs = [];
  for (const st of STATES) {
    try {
      const o = await runState(old, st); const a = await runState(page, st);
      c432Grid(o);   // #432 표 덧(아래 P432)
      c427Search(o);   // ★표 덧(#427 FNT3 · f9 34729c8cc · f4 ab3754309 · 탑 261220 · f3): 글꼴 고르개 찾기 칸 placeholder «폰트 검색...» → «Search fonts…» — 핀 쪽 그 속성만 옮김(글꼴 고르개 든 패널 전부)
      ROWS[st[0]] = { name: st[1], a, o, probe: FILL.includes(st[0]) ? await foldProbe(page, st[0]) : (ASSET.includes(st[0]) ? await assetProbe(page) : null) };
    } catch (e) { errs.push(st[0] + ' ' + st[1] + ': ' + String(e.message).slice(0, 200)); }
  }
  /* G5 옛 문서(키 없는 에셋) 패널 열기 = 저장 바이트 0 — 지금 판에서만 · bootApp 늘리지 않음(tests/unit/dom-bootapp-ceiling-203 · 옛 D39b 자리 fill-std 34 > 33) */
  try {
    COL.oldDoc = await page.evaluate(async () => {
      const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
      const sec0 = await window.addSection(); window.deselectAll(); window.selectSection(sec0); await window.addAssetBlock();
      const saved = window.serializeSectionClone(sec0);                                   // 옛 문서에 든 섹션 HTML
      sec0.remove(); c.insertAdjacentHTML('beforeend', saved); window.rebindAll?.();
      const sec = [...c.querySelectorAll('.section-block')].pop(); const ab = sec.querySelector('.asset-block');
      const before = window.serializeSectionClone(sec);
      window.deselectAll(); window.selectBlock?.(ab.id); window.showAssetProperties(ab);
      await new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(res)));
      const hx = document.getElementById('asset-bg-hex');
      const after = window.serializeSectionClone(sec); const keyOpen = ab.dataset.bgColor ?? null; const nameOpen = hx?.value ?? null;   // ＋ 누르기 «전» 값(＋ 가 bgColor 를 쓴다)
      const add = document.getElementById('asset-fill-add'); add?.click();   // ＋ 없으면 양성대조 줄만 빨강(본 단언은 그대로 잼 — 음성대조 675a4bd19 판에서 ＋ 사라져 장면 오류로 덮였음)
      const plus = window.serializeSectionClone(sec);
      return { reload: before === saved, same: after === before, key: keyOpen, name: nameOpen, plusDiff: plus !== before, plusKey: ab.dataset.bgColor ?? null, plusFound: !!add };
    });
  } catch (e) { COL.oldDoc = { err: String(e.message).slice(0, 200) }; }
  await old.close(); await page.close();
  console.log(`DBG 핀 덮은 파일 ${pin.overlaySize}(${PIN}) · 잰 상태 ${Object.keys(ROWS).length}/${STATES.length}`);
  Object.assign(COL, { errs, errsA, errsO });
});

test('C 장면 모음 — 지금 판 · 핀 판(' + PIN + ') 같은 런 · 상태 ' + STATES.length, () => {
  COL.errs.forEach((x) => console.log('  [못 엶] ' + x));
  expect(COL.errs, '못 연 상태 — 장면 문제').toEqual([]);
  expect(COL.errsA, '지금 판 pageerror').toEqual([]); expect(COL.errsO, '핀 판 pageerror').toEqual([]);
});

test('R1 공용 접기(12 인용구 · 69 벡터) — 머리 .ui-fold 열림 · 누르면 몸 숨김 · data-fill-hidden 0 · 저장 그대로', () => {
  const bad = [];
  for (const nn of FOLD) { const r = ROWS[nn]; if (!r) { bad.push(nn + ' 못 잼'); continue; } const p = r.probe;
    console.log(`DBG R1 ${nn} ${JSON.stringify(p && { s0: p.s0, s1: p.s1, s2: p.s2 })}`);
    if (p.s0.fold !== 'true') { bad.push(`${nn} 머리 접기 없음/닫힘(${p.s0.fold})`); continue; }
    if (!(p.s1.fold === 'false' && p.s1.bodyHidden === true && p.s1.key === null)) bad.push(`${nn} 접음 = ${JSON.stringify(p.s1)}`);
    if (p.save1 !== r.a.save) bad.push(`${nn} 접음이 저장 HTML 을 바꿈`);
    if (!(p.s2.fold === 'true' && p.s2.bodyHidden === false)) bad.push(`${nn} 다시 폄 = ${JSON.stringify(p.s2)}`); }
  expect(bad, '★표준 Fill 머리 접기(공용 · UI 만)').toEqual([]);
});

test('R2 409④ 머리 토글(글 01~08 · 10 · 11 · 13 · 26 다각형) — aria-expanded=true · 접기 = 몸 숨김만(키 0 · 13540 ①) · 눈 = data-fill-hidden="1" · 다시 = 키 걷힘', () => {
  const bad = [];
  for (const nn of TOG) { const r = ROWS[nn]; if (!r) { bad.push(nn + ' 못 잼'); continue; } const p = r.probe;
    console.log(`DBG R2 ${nn} ${JSON.stringify(p && { s0: p.s0, s1: p.s1, s2: p.s2 })}`);
    if (p.s0.tog !== 'true') { bad.push(`${nn} 머리 토글 없음/닫힘(${p.s0.tog})`); continue; }
    if (!(p.s1.tog === 'false' && p.s1.bodyHidden === true && p.s1.key === null)) bad.push(`${nn} 접기 = ${JSON.stringify(p.s1)}`);   // ★기대 바뀜 현빈 13540 ①: 접기 = 몸 숨김만 · 키 0(옛 key '1')
    if (!(p.s2.tog === 'true' && p.s2.bodyHidden === false && p.s2.key === null)) bad.push(`${nn} 펴기 = ${JSON.stringify(p.s2)}`);
    if (!(p.s3 && p.s3.key === '1')) bad.push(`${nn} 눈 = ${JSON.stringify(p.s3 ?? '눈 없음')}`);   // ★현빈 13540 ① 잠시 숨김 = 눈 → data-fill-hidden 1(옛 끔 뜻을 눈으로)
    if (!(p.s4 && p.s4.key === null)) bad.push(`${nn} 눈 다시 = ${JSON.stringify(p.s4 ?? '눈 없음')}`); }   // ★현빈 13540 ①
  expect(bad, '★표준 Fill 머리 토글 = 접기만 · 숨김 = 눈(13540 ①)').toEqual([]);
});

test('R3 줄 끝 눈 보임 · − 안 보임(범위 Fill 14 상태 · 13540 ①)', () => {
  const bad = [];
  for (const nn of FILL) { const r = ROWS[nn]; if (!r) { bad.push(nn + ' 못 잼'); continue; } const b = r.probe.s0.btns;
    if (!b || b.length === 0) bad.push(`${nn} Fill 줄 끝 단추를 못 찾음(id 남김이어야 함)`); else if (!(b[0] !== 'none' && b.slice(1).every((d) => d === 'none'))) bad.push(`${nn} 줄 끝 ${JSON.stringify(b)}`); }   // ★기대 바뀜 현빈 13540 ①(pos 790532bb3): 첫 단추 눈 = 보임 · − = 안 보임(옛 둘 다 none) · 차례 = fillSectionHTML 눈 → −
  expect(bad, '★줄 끝 눈 보임 · − 안 보임(data-std-form · id·동작 남김 · 13540 ①)').toEqual([]);
});

const OLD_TONE_TITLE = '이 에셋블럭의 체크무늬만 어둡게 합니다 — 흰 그림이 체커 위에서 보이게. 내보내기에는 체커가 나가지 않습니다.';
test('R4 라 12303ⓐ 빈 에셋(14~19) Fill = Image 체커 줄(id asset-bg-* · Image · 100) · 머리 ＋ 남김 · 색 칸 = bgColor 칠', () => {
  const bad = [];
  for (const nn of ASSET) { const r = ROWS[nn]; if (!r) { bad.push(nn + ' 못 잼'); continue; } const p = r.probe, s = p.s0;
    console.log(`DBG R4 ${nn} ${JSON.stringify({ s0: { layer: s.layer, empty: s.empty, hex: s.hex, kind: s.kind, checker: s.checker, alpha: s.alpha, add: s.add, key: s.key }, paint: p.paint })}`);
    const got = { layer: s.layer, empty: s.empty, hex: s.hex, kind: s.kind, checker: s.checker, alpha: s.alpha, add: s.add, key: s.key };
    const want = { layer: true, empty: null, hex: 'Image', kind: 'image', checker: true, alpha: '100', add: true, key: null };
    if (JSON.stringify(got) !== JSON.stringify(want)) bad.push(`${nn} 줄 ${JSON.stringify(got)}`);
    if (s.layer && !/336699|51,\s*102,\s*153/i.test(p.paint || '')) bad.push(`${nn} 색 칸 칠 = ${p.paint}`); }
  expect(bad, '★빈 에셋 Fill = [체커 칩] Image | 100%(12303ⓐ) · ＋ 남김(12595)').toEqual([]);
});

test('R5 라 12354 체커 어둡게 = [체커 | 단추] 줄(id asset-checker-tone-on · aria-pressed · 켬 dark · 끔 키 지움) — 꼴만 바꿈 · 뜻 무변', () => {
  const bad = [];
  for (const nn of ASSET) { const r = ROWS[nn]; if (!r) { bad.push(nn + ' 못 잼'); continue; } const p = r.probe;
    console.log(`DBG R5 ${nn} ${JSON.stringify({ s0: p.s0.ck, t0: p.s0.tone, s1: p.s1 && [p.s1.ck, p.s1.tone], s2: p.s2 && [p.s2.ck, p.s2.tone] })}`);
    const c = p.s0.ck;
    if (!c || c.tag !== 'BUTTON') { bad.push(`${nn} 단추 아님(${c && c.tag})`); continue; }
    /* ★기대 바뀜(C7 ④ 현빈 13121 · fill_v1.17 · comp2 63889aeca·66feee119): 톤 = [체커 | 체크 배경으로 두기] 줄 끝 엔드슬롯(공용 checkerToneEndSlotHTML · prop-chain-btn · data-part end-slot)
       이름 = aria-label «체커 어둡게»(글 = 견본 · 옛 textContent) · 켬 표시 = active(옛 primary) · id·키 checkerTone·title 옛 줄 그대로 · 뜻(켬 dark · 끔 키 지움) 무변 */
    const want0 = { tag: 'BUTTON', pressed: 'false', title: OLD_TONE_TITLE, active: false, aria: 'Darken checker', part: 'end-slot', label: 'Checker', slot: true };   /* ★기대 바뀜(S1 0.9.15 · DESIGN-LABEL-WORDS-UNIFY-01 · 지디 261212): 공용 라벨 영어 */   /* ★기대 바뀜(S1-add ④·② · 지디): 체커 줄 «Checker» · «Show checker / Hide checker» · Effects 고르개 값 영어 */
    const pick = (x) => Object.fromEntries(Object.keys(want0).map((k) => [k, x[k]]));
    if (JSON.stringify(pick(c)) !== JSON.stringify(want0) || p.s0.tone !== null) bad.push(`${nn} 처음 ${JSON.stringify(c)} tone ${p.s0.tone}`);
    if (!(p.s1.ck.pressed === 'true' && p.s1.ck.active === true && p.s1.tone === 'dark')) bad.push(`${nn} 켬 ${JSON.stringify([p.s1.ck, p.s1.tone])}`);
    if (!(p.s2.ck.pressed === 'false' && p.s2.ck.active === false && p.s2.tone === null)) bad.push(`${nn} 끔 ${JSON.stringify([p.s2.ck, p.s2.tone])}`); }
  expect(bad, '★체커 어둡게 엔드슬롯(13121 C7 ④ · 이름 «체커 어둡게» · 라벨 «체커» · title 옛 줄)').toEqual([]);
});

test('G1 칸 id 남김 — 핀 Fill 절 id 모두 있음', () => {
  const bad = [];
  for (const nn of FILL_SEC) { const r = ROWS[nn]; if (!r) { bad.push(nn + ' 못 잼'); continue; }
    const miss = r.o.fillIds.filter((id) => !r.a.fillIds.includes(id) && !((MOVED12777[nn] || []).includes(id) && r.a.ids.includes(id))); if (miss.length) bad.push(`${nn} 사라진 id ${miss.join(',')}`); }
  expect(bad, '[지킴] 칸 id').toEqual([]);
});

/* ★기대 바뀜(train 빨 셋 가름 · f4 261216 · 탑) — C5 59e806e1d(«X/Y·회전 = readonly + aria-disabled + 까닭 title · 공용 흐린 회전 줄이라 조커 각도 칸도 같은 꼴»)
   = 56 joker 회전 칸 한 곳만 정확한 글 짝으로 핀에 갈아 견줌(핀 99ee2459f 그대로 — 70 정렬 줄 짝 D·E 가 옛 핀을 씀 · 핀 옮기면 70 빨) · 짝이 핀에 꼭 한 번 아니면 빨 */
const C5_ROT = ['disabled="" aria-disabled="true" title="이 블럭은 회전이 없어요" aria-label="회전 각도 — 이 블럭은 회전이 없어요"', 'readonly="" aria-disabled="true" title="이 블럭은 회전이 없어요" aria-label="회전 각도 — 이 블럭은 회전이 없어요"'];   // 핀 99ee2459f 의 dis = ` disabled aria-disabled title` → C5 = ` readonly aria-disabled title` (disabled 한 낱말만 바뀜)
/* ★기대 바뀜(#206 s0pos f109ae4ee · 카드 Typography 제목 줄 Font·Weight 덧 · 탑 261219) — 31 card-cvb 만 핀 쪽 제목 줄 덩이를 #206 머리 바이트로 갈아 견줌
   (핀 d1b34a78f 그대로 · 다른 바이트 = 핀과 같아야 = «바뀐 것 Font·Weight 뿐» 판마다 잼) · 옛 덩이가 핀에 꼭 한 번 아니면 빨 */
const T206 = JSON.parse(require('fs').readFileSync(require('path').join(__dirname, 'fixtures', 'fill-std-366-g2-31-206.json'), 'utf8'));
const c206CardTypo = (pin, bad) => { if (pin.split(T206.old).length === 1 && pin.split(T206.new).length === 2) return pin;   // ★다시 핀 3c6840934 — 핀이 이미 #206 꼴(한 번)이면 그대로 견줌
  const n = pin.split(T206.old).length - 1; if (n !== 1) { bad.push(`31 #206 제목 줄 덩이 핀에 ${n} 번(1 이어야)`); return pin; } return pin.replace(T206.old, () => T206.new); };
/* ★표 덧(#409 · f4 0e0c8ba66 · f9 6e6ccee27 · 지디 «핀 표 덧 꼴» · f3 261220): 글꼴 고르개 빈 값 이름 «Default (system)» → «Default» — 10 txt-font-name · 31 cvb-title-font-name 핀 쪽 그 글만 옮김(그 밖 바이트 그대로)
   덤프 견줌(아이맥 ~/.gd-work/f3-0915-keep/g409/all.json · f9 bc0513c33) = 그 둘 + 59 sticker stk-xy-y(111↔223 · ×3 세 판 다 같음 = 흔들림 · 머지 탓 0)뿐 */
const F409 = /(class="font-picker-current" id="(?:txt-font-name|cvb-title-font-name)">)Default \(system\)</;
const P427 = ['class="font-picker-search"', 'placeholder="폰트 검색..."', 'placeholder="Search fonts…"'];
for (const k of ['old', 'new']) T206[k] = T206[k].split(P427[1]).join(P427[2]);   // #206 덩이 고정물도 같은 placeholder 옮김(그 덩이 안 글꼴 고르개)
const c427Search = (o) => { const f = (x) => (typeof x === 'string' && x.includes(P427[0]) ? x.split(P427[1]).join(P427[2]) : x);
  for (const k of ['panel', 'outside']) o[k] = f(o[k]); if (Array.isArray(o.secs)) o.secs = o.secs.map(f); };
/* ★표 덧(#428 · f4 e53060b74 · f9 51a3d8a50 · 탑 261220 · f3): 75 no-selection «Reference images» 라벨 = prop-label--auto 덧 + 접기·펼치기 글 단추 → 아이콘 단추(뜻 바뀜) — 핀 쪽 그 두 덩이만 옮김 */
const F428 = '<span class="prop-label">Reference images</span>';
const OLD428 = /<div class="prop-type-group">\s*<button class="prop-type-btn" id="spl-collapse-all"([^>]*)>Collapse<\/button>\s*<button class="prop-type-btn" id="spl-expand-all"([^>]*)>Expand<\/button>\s*<\/div>/;
const NEW428 = /<button class="prop-icon-btn" id="spl-collapse-all"[^>]*>[\s\S]*?<\/button>\s*<button class="prop-icon-btn" id="spl-expand-all"[^>]*>[\s\S]*?<\/button>/;
const attr = (s, k) => (s.match(new RegExp(` ${k}="([^"]*)"`)) || [])[1] ?? null;
/* 접기·펼치기 단추 = 글 단추 둘(prop-type-group) → 아이콘 단추 둘(prop-icon-btn · aria-pressed) — 핀 쪽 그 덩이를 지금 덩이로 갈되, 단추마다 title·disabled 뜻은 같아야(#428 «이름 = title») */
const c428RefLabel = (nn, pin, now, bad) => { if (nn !== '75') return pin;
  const n = pin.split(F428).length - 1; if (n !== 1) { bad.push(`75 #428 라벨 덩이 핀에 ${n} 번(1 이어야)`); return pin; }
  pin = pin.replace(F428, '<span class="prop-label prop-label--auto">Reference images</span>');
  const o = pin.match(OLD428), w = now.match(NEW428); if (!o || !w) { bad.push(`75 #428 접기 단추 덩이 ${o ? '' : '핀 옛 꼴 없음 '}${w ? '' : '지금 새 꼴 없음'}`); return pin; }
  const nb = w[0].split('<button').slice(1);
  for (const [k, old] of [[0, o[1]], [1, o[2]]]) for (const a of ['disabled']) if ((attr(old, a) === null) !== (attr(nb[k], a) === null)) bad.push(`75 #428 단추 ${k} ${a} 뜻 바뀜`);
  if (attr(o[1], 'title') === 'No linked reference images' && attr(nb[0], 'title') !== 'No linked reference images') bad.push('75 #428 흐린 까닭 title 바뀜');
  return pin.replace(OLD428, () => w[0]); };
/* ★표 덧(#430 · f7 1cb07025f · 탑 261220 · f3): 31 card-cvb «Image ratio» 칸 인라인 font-size·height(var) 걷음(토큰 규칙 · 뜻 바뀜) — 핀 쪽 그 칸 style 만 옮김 */
const F430 = /(id="cvb-img-ratio"[^>]*style="flex:1 1 0;min-width:0;)font-size:var\(--ui-fs-base\);height:var\(--ui-input-h\);"/;
const c430Ratio = (nn, pin, bad) => { if (nn !== '31') return pin; if (!F430.test(pin)) { bad.push('31 #430 Image ratio 칸 옛 style 핀에 없음'); return pin; } return pin.replace(F430, (m, h) => `${h}"`); };
/* ★표 덧(#432 NG5 · s0pos d53339dce · 탑-b · f3 261220): 공용 Grid picker 머리 열/행 → Columns/Rows(글·title·aria-label · 낱말만) — 핀 쪽 그 셋만 옮김(31 카드 등 data-grid-picker 든 패널) */
const P432 = [['title="열 — ', 'title="Columns — '], ['>열</span>', '>Columns</span>'], ['aria-label="열"', 'aria-label="Columns"'], ['title="행 — ', 'title="Rows — '], ['>행</span>', '>Rows</span>'], ['aria-label="행"', 'aria-label="Rows"']];
const c432Grid = (o) => { const f = (x) => (typeof x === 'string' && x.includes('data-grid-picker') ? P432.reduce((h, [a, b]) => h.split(a).join(b), x) : x);
  for (const k of ['panel', 'outside']) o[k] = f(o[k]); if (Array.isArray(o.secs)) o.secs = o.secs.map(f); };
/* ★표 덧(234행+241행 lead-mark · f7 f364d77bb · 탑 261220 · f3): 10 itb · 31 카드 = 머리표 줄(data-lead-row · Lead · Icon/Shape 단추 둘) 7 줄 덧뿐 — 지금 쪽 그 덩이를 핀 같은 자리에 넣음(덩이 꼴·뒤 줄 맞음 확인 · 그 밖 바뀜 = 빨 그대로) */
const c234Lead = (nn, pin, now, bad) => { if (!['10', '31'].includes(nn)) return pin;
  const A = now.split('\n'), O = pin.split('\n'), i = A.findIndex((l) => /data-lead-row="/.test(l)); if (i < 0) return pin;
  const blk = A.slice(i, i + 7); if (!/<span class="prop-label">Lead<\/span>/.test(blk[1]) || !/aria-label="Lead mark"/.test(blk[2]) || !/lead-icon">Icon</.test(blk[3]) || !/lead-shape-btn">Shape</.test(blk[4]) || !/^\s*<\/div>/.test(blk[6])) { bad.push(`${nn} 234행 머리표 덩이 꼴 다름`); return pin; }
  if (O.some((l) => /data-lead-row="/.test(l))) return pin;   // 핀이 이미 머리표 든 판이면 그대로 견줌
  if (O[i] !== A[i + 7]) { bad.push(`${nn} 234행 머리표 뒤 줄이 핀과 다름`); return pin; }
  return [...O.slice(0, i), ...blk, ...O.slice(i)].join('\n'); };
/* 223~225행 기대 바뀜(f6 cc6c26b9b·d9f3fe031·1c471e40e · 현빈 15400 요청 꼴 · 지디 (가) 261220): 10 아이콘글 Content 절 — 225행 Direction 줄 = 맨 위(아이콘 바꾸기 단추는 그 아래로 · 사라짐 아님) · 223행 방향 단추 = svg 만(보이는 «가로/세로» 걷음 · aria-label · svg aria-hidden) · 224행 Icon size = [라벨|슬라이더|숫자] 한 줄 — 핀에 옛 꼴이 꼭 한 번 있어야 갈음(없으면 빨) */
const ITB_DIR = ["      <div class=\"prop-row\"><button type=\"button\" class=\"prop-btn-full\" id=\"itb-icon-pick-btn\">아이콘 바꾸기</button></div>\n      <div class=\"prop-row\">\n        <span class=\"prop-label\" title=\"방향\">Direction</span>\n        <div class=\"prop-align-group\" id=\"itb-dir-group\">\n          <button class=\"prop-align-btn active\" data-dir=\"horizontal\" title=\"가로 — 아이콘 왼쪽 · 글 오른쪽\">\n            <svg width=\"14\" height=\"14\" viewBox=\"0 0 14 14\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"><line x1=\"1\" y1=\"7\" x2=\"13\" y2=\"7\"></line></svg>\n            가로\n          </button>\n          <button class=\"prop-align-btn\" data-dir=\"vertical\" title=\"세로 — 아이콘 위 · 글 아래\">\n            <svg width=\"14\" height=\"14\" viewBox=\"0 0 14 14\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"><line x1=\"7\" y1=\"1\" x2=\"7\" y2=\"13\"></line></svg>\n            세로\n          </button>\n        </div>\n      </div>",
  "      <div class=\"prop-row\">\n        <span class=\"prop-label\" title=\"방향\">Direction</span>\n        <div class=\"prop-align-group\" id=\"itb-dir-group\">\n          <button class=\"prop-align-btn active\" data-dir=\"horizontal\" title=\"가로 — 아이콘 왼쪽 · 글 오른쪽\" aria-label=\"가로 — 아이콘 왼쪽 · 글 오른쪽\">\n            <svg width=\"14\" height=\"14\" viewBox=\"0 0 14 14\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\" aria-hidden=\"true\"><line x1=\"1\" y1=\"7\" x2=\"13\" y2=\"7\"></line></svg>\n          </button>\n          <button class=\"prop-align-btn\" data-dir=\"vertical\" title=\"세로 — 아이콘 위 · 글 아래\" aria-label=\"세로 — 아이콘 위 · 글 아래\">\n            <svg width=\"14\" height=\"14\" viewBox=\"0 0 14 14\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\" aria-hidden=\"true\"><line x1=\"7\" y1=\"1\" x2=\"7\" y2=\"13\"></line></svg>\n          </button>\n        </div>\n      </div>\n      <div class=\"prop-row\"><span class=\"prop-label\">Icon</span><button type=\"button\" class=\"prop-chain-btn\" id=\"itb-icon-pick-btn\" data-part=\"end-slot\" aria-label=\"Choose icon\" title=\"Choose icon\" style=\"margin-left:auto\"><svg width=\"12\" height=\"12\" viewBox=\"0 0 12 12\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M2 4h8M8 2l2 2-2 2M10 8H2M4 6L2 8l2 2\"></path></svg></button></div>"];
const ITB_SIZE = ["      </div><div data-own=\"content\">\n      <div class=\"ui-layout\" data-part=\"layout\">\n        <div class=\"ui-s2-main prop-row\"><div class=\"ui-s2-cell\"><span>아이콘 크기</span><div class=\"prop-icon-input\" data-part=\"number\" data-field=\"layout-one\"><span class=\"prop-xy-label ui-app-scrub\" id=\"itb-icon-size-number-scrub\" title=\"아이콘 크기 · drag to change\"><svg width=\"12\" height=\"12\" viewBox=\"0 0 12 12\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M2 4.5h8M2 7.5h8M4.5 2 3.5 10M8.5 2l-1 8\"></path></svg></span><input type=\"number\" class=\"prop-number\" id=\"itb-icon-size-number\" min=\"16\" max=\"200\" step=\"1\" value=\"40\" aria-label=\"아이콘 크기\"></div></div><div class=\"ui-s2-cell\" aria-hidden=\"true\"></div><span class=\"ui-lay-spacer\" aria-hidden=\"true\"></span></div>\n      </div></div>",
  "      </div><div data-own=\"content\"><div class=\"prop-row\">\n        <span class=\"prop-label\">Icon size</span>\n        <input type=\"range\" class=\"prop-slider\" id=\"itb-icon-size-slider\" min=\"16\" max=\"200\" step=\"1\" value=\"40\">\n        <input type=\"number\" class=\"prop-number\" id=\"itb-icon-size-number\" min=\"16\" max=\"200\" step=\"1\" value=\"40\">\n      </div></div>"];
/* 447행(지디 (가) 261220) — 위 ITB_DIR 지금 쪽 아이콘 바꾸기 줄 = 라벨 «Icon» 덧(8910 낱말 · 단추 글·꼴 무변) */
/* 447행 덧(지디 261221) — 그 줄 단추 = 공용 끝 슬롯 .prop-chain-btn[data-part=end-slot] · ⇄ 그림 · title «Choose icon» · 글 0(꽉 찬 단추 걷음) */
const c223Itb = (nn, pin, bad) => { if (nn !== '10') return pin;
  for (const [o, n] of [ITB_DIR, ITB_SIZE]) { const k = pin.split(o).length - 1; if (k !== 1) { bad.push(`10 223~225행 옛 꼴 핀에 ${k} 번(1 이어야)`); return pin; } pin = pin.replace(o, () => n); }
  return pin; };
const c409Default = (nn, pin) => (['10', '31'].includes(nn) ? pin.replace(F409, (m, h) => `${h}Default<`) : pin);   // 핀이 이미 «Default» 면 그대로
const c5JokerRot = (pin, bad) => { if (pin.split(C5_ROT[0]).length === 1 && pin.split(C5_ROT[1]).length === 2) return pin;   // ★다시 핀 d1b34a78f — 핀이 이미 #176 readonly 꼴(한 번)이면 그대로 견줌
  const n = pin.split(C5_ROT[0]).length - 1; if (n !== 1) { bad.push(`56 C5 회전 짝 핀에 ${n} 번(1 이어야)`); return pin; } return pin.replace(C5_ROT[0], C5_ROT[1]); };
/* ★0.9.16 A 한→영(지디 261225 미리 GO · f8) — 지금 판 바이트에 되돌림 짝(tests/unit/_ko-sweep-back.mjs koSweepBack · _p13-back 과 같은 법)을 걸고 핀과 견줌 · 그 밖 바이트 = 한 글자도 같아야(단언 약화 0) */
let KB = (x) => x;
/* 블럭마다 다른 짝(같은 글이 다른 블럭 핀엔 이미 영어 = 겹 짝 불가 → 그 상태만) */
const KB_STATE = { '11': [['          <span class="prop-label">Style</span>', '          <span class="prop-label">스타일</span>']] /* ★말풍선 bubble-style 라벨 Preset→Style(8910 lbl-style · f7 df4e79f73 · 지디 261225) — 06·22·25 Stroke «Style» 은 핀도 영어라 11 만 */, '28': [['title="Background opacity · drag to change"', 'title="배경 투명도 · drag to change"'], ['aria-label="Background opacity"', 'aria-label="배경 투명도"'], ['>Background opacity<', '>배경 투명도<'], ['<span class="prop-label">Size</span>', '<span class="prop-label">사이즈</span>'], ["        <div class=\"prop-row\"><span class=\"prop-label\">Position</span><button class=\"prop-action-btn secondary\" id=\"ss-bg-pos-btn\" style=\"flex:1\"", "        <div class=\"prop-row\"><span class=\"prop-label\">위치</span><button class=\"prop-action-btn secondary\" id=\"ss-bg-pos-btn\" style=\"flex:1\""], [">Edit background image<", ">배경이미지 편집<"]], '20': [["/option><option value=\"h2\">Heading</option><option value=\"icon\"", "/option><option value=\"h2\">+ 제목</option><option value=\"icon\""], ["          <option value=\"body\">Text</option><option value=\"h2\"", "          <option value=\"body\">+ 텍스트</option><option value=\"h2\""], ["/option><option value=\"icon\">Icon</option>", "/option><option value=\"icon\">+ 아이콘</option>"]], '50': [['min-width:0;">Shadow<', 'min-width:0;">그림자<']], '68': [['data-val="none">None<', 'data-val="none">없음<'], ['<br>or click to choose<', '<br>또는 클릭해서 선택<']] };
test.beforeAll(async () => { KB = (await import(require('url').pathToFileURL(require('path').join(__dirname, '..', 'unit', '_ko-sweep-back.mjs')).href)).koSweepBack; });
test('G2 기본 바이트 같음 — 범위 밖 · 409④ 셋 · Fill 없는 범위 = 패널 그대로 · 범위 Fill = Fill 절 밖 그대로', () => {
  const bad = [];
  /* 다른 첫 줄(구조 단위 — 고정 창 아님 · tests/unit/fixed-window-census W1) */
  const at = (a, o) => { const A = a.split('\n'), O = o.split('\n'); let k = 0; while (A[k] === O[k]) k++; return `줄 ${k + 1} 지금 «${A[k] ?? '(끝)'}» · 핀 «${O[k] ?? '(끝)'}»`; };
  for (const [nn] of STATES) { const r0 = ROWS[nn]; if (!r0) { bad.push(nn + ' 못 잼'); continue; }
    const kb = (x) => { let t = KB(x); for (const [e, k] of (KB_STATE[nn] || [])) t = t.split(e).join(k); return t; };
    const r = { ...r0, a: { ...r0.a, panel: kb(r0.a.panel), outside: kb(r0.a.outside), secs: (r0.a.secs || []).map(kb) } };   // A 한→영 되돌림(지금 판만)
    if (nn === '28') exactPanelG1(r.a.secs.join('\n'), 'g2-28').forEach((x) => bad.push(`28 12777 밖 절 ${x}`));   // ★기대 바뀜(0.9.14.1 G1 고침 cf09badea · s0pos · 지디·탑 판) — 프레임 Layout 조각 안 냄 · 숨은 정렬 단추 = Padding 조각 끝
    else if (CHG12777.includes(nn) && ALIGN_ROW_0914[nn]) {   // ★기대 바뀜(0.9.14.1 · 현빈 15545·15546 · 지디 판 · 탑 261214 ② 골든 갈음) — 핀 ↔ 지금 = 정렬 줄 자리만(_align-row-diff.js 허용 짝) · 그 밖 바뀜 0 그대로 — 28·70 만(59 sticker 옛 빨 그대로)
      const d = alignOnlyDiff(r.a.secs.join('\n'), r.o.secs.join('\n'));   // 70 = A 짝 없음(D·E)
      if (d.bad.length) bad.push(`${nn} 12777 밖 절 ${d.bad[0]}`);
      if (JSON.stringify(d.used) !== JSON.stringify(ALIGN_ROW_0914[nn])) bad.push(`${nn} 정렬 줄 자리 바뀜 ${JSON.stringify(ALIGN_ROW_0914[nn])} 이어야 · 잰 값 ${JSON.stringify(d.used)}`);
    }
    else if (CHG12777.includes(nn)) { const os = c234Lead(nn, c409Default(nn, c223Itb(nn, r.o.secs.join('\n'), bad)), r.a.secs.join('\n'), bad); if (r.a.secs.join('\n') !== os) bad.push(`${nn} 12777 밖 절 ${at(r.a.secs.join('\n'), os)}`); }   // #409 표 덧 = 10 글꼴 이름(위 c409Default)
    else if (FILL_SEC.includes(nn)) { if (r.a.outside !== r.o.outside) bad.push(`${nn} Fill 절 밖 ${at(r.a.outside, r.o.outside)}`); }
    else { const o = c234Lead(nn, c428RefLabel(nn, c430Ratio(nn, c409Default(nn, nn === '56' ? c5JokerRot(r.o.panel, bad) : nn === '31' ? c206CardTypo(r.o.panel, bad) : r.o.panel), bad), r.a.panel, bad), r.a.panel, bad); if (r.a.panel !== o) bad.push(`${nn} ${r.name} 패널 ${at(r.a.panel, o)}`); } }
  bad.forEach((x) => console.log('  [G2] ' + x));
  expect(bad, '[지킴] 옵트인 밖 바이트').toEqual([]);
});

/* 366 F 라(현빈 12303ⓐ · 대성 261206 «칸·저장 0») — G5 옛 문서 키 없는 에셋을 열고 패널만 열면 저장 바이트 0 · Image 줄은 보이기만
 *   옛 문서 = 키 없는 에셋 섹션을 저장(serializeSectionClone)한 HTML 을 지우고 다시 넣어 엶 · 패널 열기 전후 저장 HTML 같음 · 키 null
 *   양성대조(같은 판 안): ＋ 를 누르면 bgColor 가 생겨 저장 바이트가 바뀐다 = 자가 둔하지 않음 */
test('G5 옛 문서 키 없는 에셋 — 패널 열기 = 저장 바이트 0 · Image 줄 · [양성대조] ＋ = 바이트 바뀜', () => {
  const r = COL.oldDoc || {};
  expect(r.err, '옛 문서 장면 못 엶').toBeUndefined();
  expect(r.reload, '[전제] 다시 넣은 옛 문서 = 저장 HTML 그대로').toBe(true);
  expect([r.same, r.key, r.name], '★옛 문서 패널 열기 = 저장 바이트 0 · 키 null · Image 줄(보이기만)').toEqual([true, null, 'Image']);
  expect([r.plusFound, r.plusDiff, r.plusKey !== null], '[양성대조] 머리 ＋ 있음 · ＋ = 칠 생김 → 저장 바이트 바뀜(자가 둔하지 않음)').toEqual([true, true, true]);
});

test('G4 저장 바뀜 0 — 범위 Fill 블럭 섹션 저장 HTML = 핀', () => {
  const bad = [];
  for (const nn of FILL_SEC) { const r = ROWS[nn]; if (!r) { bad.push(nn + ' 못 잼'); continue; }
    if (!r.a.save || r.a.save !== r.o.save) bad.push(`${nn} 저장 HTML 다름(지금 ${r.a.save && r.a.save.length} · 핀 ${r.o.save && r.o.save.length})`); }
  expect(bad, '[지킴] 저장 바이트').toEqual([]);
});

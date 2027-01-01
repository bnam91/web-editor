/* component-tab-catalog — Component 탭 카탈로그 2단계 시험(시험 손 · 현빈 18953 · 근거 srv ~/.gd-work/ds-msg/component-tab-stage1.md 네 바퀴 + 지디 판 261224 둘)
 * 깃발 다 켬(dstdApply.FAMILY 전부 true)에서:
 *   ⓐ 옮길 몫 칸(id) = Component 탭 절(content·kind·special) 안 · Design 절엔 같은 id 0 · id 없는 14 줄 = 라벨 글로 Component 절 안
 *   ⓑ 옮긴 칸 = 표준 부품 꼴(row 안 · select/number/color/check/align-group/data-part 중 하나)
 *   ⓒ 끝 칸 11 줄 — 넷(itb-icon-pick-btn · bubble-ratio · grd-rowh-toggle · tbl-grid-fold) = 끝 칸에 단추 하나 · 일곱(slide prop-row--wide 4 · Grid › Ratio 29·37·55) = 끝 칸 비움(틈 ≥ --ui-opt-col-w + 8)
 *   ⓓ 잃는 칸 0 — 표의 칸(조건부 31 중 판에 있는 것 · 옮길 몫 · 19 asset-bg-hex)이 어느 탭 절엔가 있음
 *   ⓔ 양성대조 — 깃발 끔 = 옛 자리(Design 절) · 32 그래프 7칸은 chart 끔 = Design
 * 단언 밖: ng 면별 굵기 걷힘(현빈 판정 8 (가)) · 코드 걷힘 5(회전 슬라이드) · 탭 없음 5(72 여럿 고름 · Row) · 19 빈 에셋 그림 줄(안 옮김)
 * 라벨 짝은 글만 본다 — 짓기 손이 id 를 달면 id 단언 커밋을 덧(라벨 단언은 그대로). 줄 순서 단언은 id 받은 뒤. */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
/* ⓕ37(켬 = 바탕 6ecb8848a 켬 DOM) 걷음 — 37 = Component 문서로 넣음(현빈 결정 · 지디 261226) · 표준 자(import ⓘⓛⓥ · 여기 ⓒ)로 갈음 · 픽스처 fixtures/ct-37-base-6ecb8848a.html 는 남김(안 읽음 · 지울지 대성 판) */

const PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
const SVG2 = "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'><rect width='12' height='24' fill='#ff0000'/><rect x='12' width='12' height='24' fill='#0000ff'/></svg>";
const IMG = 'window.setAssetImageFromSrc(b, PNG)';
/* 2×1 빨강 PNG — 이미지 교체 길로 넣는 다른 그림 */
const PNG2 = 'iVBORw0KGgoAAAANSUhEUgAAAAIAAAABCAYAAAD0In+KAAAADklEQVR4nGP4z8DwH4QBEfcD/ePF9e8AAAAASUVORK5CYII=';

/* 상태 = [블럭 넣는 식 · 블럭 class · 조건 식(b = 새 블럭)] */
const ST = {
  '14': ["addAssetBlock('standard')", 'asset-block', IMG], '15': ["addAssetBlock('square')", 'asset-block', IMG],
  '16': ["addAssetBlock('tall')", 'asset-block', IMG], '17': ["addAssetBlock('wide')", 'asset-block', IMG],
  '18': ["addAssetBlock('small')", 'asset-block', IMG], '19': ["addAssetBlock('logo')", 'asset-block', ''],
  '22': ["addShapeBlock('rectangle')", 'shape-block', ''], '25': ["addShapeBlock('ellipse')", 'shape-block', ''],
  '29': ['addGridBlock()', 'grid-block', ''], '30': ['addTableBlock()', 'table-block', ''],
  '31': ['addCanvasBlock()', 'canvas-block', ''], '32': ['addGraphBlock()', 'graph-block', ''],
  '37': ['addInfographicBlock()', 'grid-block', ''], '43': ['addComparisonBlock()', 'comparison-block', ''],
  '46': ['addRadialBlock()', 'radial-block', ''], '47': ['addBanner02Block()', 'banner02-block', ''],
  '55': ['addDuoBlock()', 'grid-block', ''], '69m': ['addVectorBlock()', 'vector-block', 'b.dataset.svg=SVG2'],
  '70': ['SEC', 'section-block', ''], '71': ['SEC', 'section-block', ''], '74': ['YT', 'section-block', ''],
  'ng': ['NG', 'frame-block', ''], '10': ['addIconTextBlock()', 'icon-text-block', ''],
  '11': ["addSpeechBubbleBlock('left')", 'text-block', ''], '42': ['addSlideBlock()', 'slide-block', ''],
};

const KID = "window.addGridChild(b,'body')";
/* 그림 줄(칸 0,0 줄 0 = type image · imgSrc 1×1) 넣고 그 줄 주소로 패널 엶 — img-clip 은 고른 줄이 image 일 때만(prop-grid.js:1866 _grdIsImgHit · :1999) */
/* 중첩 열 = 칸 0,0 줄 0 을 duo 줄(열 둘 · 높이 다른 글)로(grid-block.js:2662 꼴) · 주소 np '0.0' — nest-valign 은 중첩 안 줄 고름 때만 */
const NEST = "window.updateGridBlock(b.id,{patchCell:{r:0,c:0,lineIndex:0,type:'duo',gap:8,valign:'top',cols:[{width:50,lines:[{type:'body',text:'a'}]},{width:50,lines:[{type:'body',text:'b'},{type:'body',text:'c'},{type:'body',text:'d'}]}]}});window.__addr={r:0,c:0,li:0,np:'0.0'}";
const IMGKID = "const res=window.updateGridBlock(b.id,{patchCell:{r:0,c:0,lineIndex:0,type:'image',imgSrc:PNG}});window.__addr={r:0,c:0,li:0};window.__patch=res&&res.ok";
/* ⓐ 옮길 몫(셋째 바퀴 29 줄 · 줄마다 첫 id · 82 = ng 와 같은 패널이라 ng 로) */
const MOVE = [
  ['17', 'asset-fill-kind'], ['18', 'asset-fill-kind'], ['18', 'asset-img-sw'], ['14', 'asset-fill-kind'], ['15', 'asset-fill-kind'],
  ['15', 'asset-img-fill'], ['16', 'asset-fill-kind'], ['16', 'asset-img-fill'],
  ['70', 'sec-pin-hidden-row'], ['71', 'sec-pin-hidden-row'], ['74', 'sec-pin-off-btn'],
  ['43', 'cmp-imgbg-color'],
  /* 짓기 손 셀렉터 목록(261224 · 기존 id) — 라벨 단언 짝을 id 로도 */
  /* 현빈 18961 범위 밖 — 37·55 단언 걷음(지디 허락 · 이번만) */
  ['29', 'grd-child-gap-number', KID],
  ['29', 'grd-img-clip-toggle', IMGKID],
  /* 현빈 18966 범위 안 — 55 되살림 */
  ['55', 'grd-child-gap-number', KID], ['55', 'grd-flatten-cols', KID + ';window.__rows2=true'], ['55', 'grd-nest-valign-group', NEST], ['55', 'grd-img-clip-toggle', IMGKID],
  ['69m', 'vb-g0-hex'], ['22', 'shape-fx-redact'], ['25', 'shape-fx-redact'],
  ['18', 'asset-img-alpha'], ['15', 'asset-img-fill-color-chips'], ['16', 'asset-img-fill-color-chips'],
  ['46', 'rdl-dotcolor', "b.dataset.marker='dot'"], ['46', 'rdl-center-color'],
  ['46', 'rdl-radius'], ['46', 'rdl-start'], ['46', 'rdl-cellfill'], ['46', 'rdl-center-bg'], ['46', 'rdl-labelcolor'],
  ['31', 'cvb-grid'],
  ['69m', 'vb-g1-color'],
  /* 되돌림 칸 중 시험에 없던 것(CT-MOVE-AUDIT) — 19 asset-fill-kind(그림 넣은 상태 · 빈 로고엔 칠 줄 없음) · asset-img-hex · asset-img-fill-eye · 글 txt-ratio(01·10·11) */
  ['19', 'asset-fill-kind', IMG], ['14', 'asset-img-hex'], ['14', 'asset-img-fill-eye'],
  ['01', 'txt-ratio'], ['10', 'txt-ratio'], ['11', 'txt-ratio'],
  ['02', 'txt-ratio'], ['03', 'txt-ratio'], ['04', 'txt-ratio'], ['05', 'txt-ratio'], ['13', 'txt-ratio'],
];
/* 되돌림 = 8910 CTGTB4 v2.6-target = Design <절> · 지디 261225 옮김 전수 대조 · CT-MOVE-AUDIT(srv ~/.gd-work/ds-msg/CT-MOVE-AUDIT-261225.md)
 * id → 8910 Design 절 key(null = 절 모름 · Design 만 봄) — 기대: Design 탭 그 절 안에 보임 · Component 0 · 값 바꾸면 블럭 반영
 * 32 grb 6 · 31 cvb-grid = 지디 판 덧(261225 · 고친 손 끈 묶음 커밋) · grb-track-hex 는 판 보류라 Component 그대로 */
/* asset-img-sw = 표 «그림 칠 줄 덩이»(asset-img-fill-eye 줄) 안 칸 */
/* MOVE 밖 칸(ⓔ 깃발 끔 대조엔 안 넣음 — 끔 자리가 Design 아닌 칸 · ⓐ 기대만)
 * 그리드 29·55 = CTGTB4 component_v2.6-target(8910 판 고르개 · CT-MOVE-AUDIT «8910 판 다시 대조» 절):
 *   Ratio grd-col-ratio 29#20·55#20 · Flatten grd-flatten-cols 29#21 · 블럭 넣기 grd-kid-add-kind(grd-kids-section 안 고르개) 29#35·55#35 = Component Grid
 *   가로 정렬 grd-halign-group · 중첩 열 세로 정렬 grd-nest-valign-group 29#2·55#2 = Component Content › Columns
 * 말풍선 11 크기 줄 bubble-w·bubble-h·bubble-size-mode = CTGTB4 component_v2.6-target 11#6 Design Layout(되돌림) */
const EXTRA = [
  ['29', 'grd-col-ratio', KID], ['55', 'grd-col-ratio', KID], ['29', 'grd-kid-add-kind', KID], ['55', 'grd-kid-add-kind', KID],
  ['29', 'grd-flatten-cols', KID + ';window.__rows2=true'], ['29', 'grd-halign-group', KID], ['55', 'grd-halign-group', KID], ['29', 'grd-nest-valign-group', NEST],
  ['11', 'bubble-w'], ['11', 'bubble-h'], ['11', 'bubble-size-mode'],
  /* 지디 덧 261225 — 단색 칠 상태(그림 없음 · bgColor 빨강)의 에셋 VAR 줄 */
  ['14s', 'asset-fill-color-chips'],
];
const COMP_SEC = { 'grd-col-ratio': 'Grid', 'grd-kid-add-kind': 'Grid', 'grd-flatten-cols': 'Grid', 'grd-halign-group': 'content', 'grd-nest-valign-group': 'content' };
const LAYOUT_GRP = ['size', 'layout', 'padding'];
/* 값 바꿈 앞 상태 — 말풍선 너비·높이 = Hug 면 앱이 읽기 전용(aria-disabled) → 크기 꼴 고름(#bubble-size-mode)을 고정 쪽으로 먼저 */
const PRE = { 'bubble-w': ['#bubble-size-mode', 'fix|고정|fixed'], 'bubble-h': ['#bubble-size-mode', 'fix|고정|fixed'],
  /* 그래프 칠 색·불투명 줄(#grb-fillcolor-row) = dataset.fillArea 만으론 display none(실측 261225) → 앱 길 #grb-fillarea-toggle 켬(이미 보이면 손 0) */
  'grb-fill-hex': ['click', '#grb-fillarea-toggle'], 'grb-fillalpha-number': ['click', '#grb-fillarea-toggle'] };
/* 흐림 설계 칸 = 까닭 글(qa34a-dimmed-rows 2 와 같은 글) — 그림 칠 · 단색 칠(그림 없음 · 14s) 둘 다 앱이 VAR 흐림 */
const DIM = { 'asset-img-fill-color-chips': '그림 칠엔 색 변수가 없어요', 'asset-fill-color-chips': '에셋 칠은 색 변수 묶기가 아직 없어요' };
const REVERT = {
  'asset-fill-color-chips': 'fill',
  'bubble-w': 'layout', 'bubble-h': 'layout', 'bubble-size-mode': 'layout',
  'asset-img-sw': 'fill', 'asset-fill-kind': 'fill', 'asset-img-alpha': 'fill', 'asset-img-hex': 'fill', 'asset-img-fill': 'fill', 'asset-img-fill-eye': 'fill', 'asset-img-fill-color-chips': 'fill',
  'vb-g0-hex': 'fill', 'vb-g1-color': 'fill', 'shape-fx-redact': 'effects',
  'rdl-radius': 'layout', 'rdl-start': 'layout', 'rdl-cellfill': 'fill', 'rdl-dotcolor': 'fill', 'rdl-center-bg': 'fill', 'rdl-center-color': 'fill', 'rdl-labelcolor': 'fill',
  'txt-ratio': 'size', 'cvb-grid': 'layout',
  'grb-bar-hex': 'fill', 'grb-bar2-hex': 'fill', 'grb-fillarea-toggle': 'fill', 'grb-fill-hex': 'fill', 'grb-fillalpha-number': 'fill', 'grb-grid-hex': 'fill',
};
/* ③ 32 그래프 7칸(지디 판 짓기3) — chart 켬 = Component · 끔 = Design */
const SHAPE1 = "const P=window.GRAPH_SHAPE.GRAPH_SHAPE_PRESETS;const f=Array.isArray(P)?P[0]:Object.keys(P)[0];b.dataset.barShape=typeof f==='string'?f:(f.value||f.id||f.key||f[0])";
const GRAPH7 = [['', 'grb-bar-hex'], ['', 'grb-grid-hex'], ["b.dataset.chartType='bar-pair'", 'grb-bar2-hex'], ["b.dataset.chartType='line'", 'grb-fillarea-toggle'],
  ["b.dataset.chartType='line';b.dataset.fillArea='true'", 'grb-fill-hex'], ["b.dataset.chartType='line';b.dataset.fillArea='true'", 'grb-fillalpha-number'], [SHAPE1, 'grb-track-hex']];
/* ⓐ id 없는 14 줄(넷째 바퀴 지디 판 · 19 뺌 · ng 면별 걷힘 뺌) = 라벨 글
 * 라벨 글 맞춤 근거(261224 · 단언 지움 0): 22·25 = id shape-fx-redact 초 · 라벨 «Obscure»(prop-shape.js:177) · 29·37·55 자식 간격 = id grd-child-gap-number 초 · 라벨 «블럭 간격»(prop-grid.js:2911) · 55 Flatten = 단추 글 «Flatten columns»(prop-grid.js:2825) · 그림 자르기 = «Clip content»(prop-grid.js:2023 · 그림 줄 고름 상태) · 32 모양 칠 = grb-track-hex 초 · «트랙 색»(모양 꼴 상태) */
/* 넷째 칸 = 기대 탭(되돌림 = design · CT-MOVE-AUDIT 근거 위 REVERT) */
const LABEL = [
  ['25', 'effects 가림막', /가림막|블러로 가리기|Redact|Blur cover|Obscure/i, 'design'], ['22', 'effects 가림막', /가림막|블러로 가리기|Redact|Blur cover|Obscure/i, 'design'],
  ['69m', 'fill 색 무리별', /색 ?2|Color 2|색 무리|^%$/, 'design'],   /* id vb-g1-color 초 · 라벨 실측 = 색 줄마다 «%»(Component Fill) */
  ['29', 'layout 자식 간격', /자식 간격|Child gap|블럭 간격|Block gap/i]   /* «Block gap» 덧(지디 판 · 결과 G37A 본 뒤) = 카탈로그 lbl-block-gap 글자째 · 29·55 켬 이름표 */, ['29', 'appearance 그림 자르기', /그림 자르기|Image clip|Clip/i],
  /* 현빈 18966 범위 안 — 55 되살림 */
  ['55', 'Flatten row', /Flatten row|Flatten columns|열 묶음|평평/i], ['55', 'Child gap', /Child gap|자식 간격|블럭 간격|Block gap/i],
  ['55', 'Nested column v-align', /Nested column|중첩 열|세로 정렬 · 이 열/i], ['55', 'Image clip of hit line', /Image clip|그림 자르기|Clip content/i],
  ['47', 'typography 줄 라벨', /줄 라벨|Row label|Line label|^Label #\d+$/i, 'design']   /* 고친 손 실측 «Label #1» · ★기대 바뀜(지디 판 · 미카사 가름 · 결과 G37A 본 뒤): 승격 표준 절(미카사 다리 9f831c69 · frame.js:233)이 bn2-line-pick 을 47 새 문서대로 Design Typography 줄로 → 실측 ["design"] */,
  /* 현빈 18961 범위 밖 — 37·55 단언 걷음(지디 허락 · 이번만) */
  ['32', 'fill 격자 색', /격자 ?선? ?색|Grid (line )?colou?r|^Grid line$/i, 'design'], ['32', 'fill 모양 칠', /모양 칠|Shape fill|도형 채움|트랙 색|Track colou?r/i],   /* 323d31ae4 i18n(지디 판) 라벨 «격자선 색→Grid line color» · «트랙 색→Track color» — 옛 정규식 = blk60 후보 전수 빨 «실측 []»(음성) · 한국어 갈래 그대로(바탕 통) · 탑 261227 */
];
/* ⓓ 조건부 31 — 2단계 실측에서 판에 선 칸만(조건 못 세움 7 = 09 모양 변수 · 43 가림 · 71 sec-bg-size · 28·ng·39 ss-bg-img · 55 칸 면별 · 코드 걷힘 3 = txt/icn-rot-slide 는 뺌) */
const COND = [
  ['25', "b.dataset.ellipseCount='2'", '#shape-ellipse-gap-num'],
  ['27', "b.dataset.starCount='2'", '#shape-star-gap-num'],
  ['27', "b.dataset.starRating='3'", '#shape-star-fill-on-label'],
  ['41', "b.dataset.mode='stack'", '#crt-sheetw-number'],
  ['41', "b.dataset.mode='stack'", '#crt-jitter-number'],
  ['44', "b.dataset.gridCols='2'", '#lrl-grid-col-gap-num'],
  ['38', "b.dataset.variant='grid-2'", '#mdl-gap-number'],
  ['46', "b.dataset.marker='dot'", '#rdl-dot-number'],
  ['46', "b.dataset.shape='arc'", '#rdl-end-number'],
  ['46', "b.dataset.shape='arc';b.dataset.line='outline'", '#rdl-lineext-number'],
  ['31', "b.dataset.iconMode='true'", '#cvb-icon-size-number'],
  ['21', '', '#icn-ms-fill-group'],
  ['38', "b.dataset.variant='icon'", '[id^="mdl-ic"]'],
  ['71', 'b.dataset.bgImg=PNG', '#sec-bg-size'],
  ['30', "const tr=b.querySelector('tbody tr');tr.dataset.rowImg='true';tr.dataset.imgH='80'", '#tbl-img-h-num-0'],
  ['19', '', '#asset-bg-hex'],
];
Object.assign(ST, {
  '27': ["addShapeBlock('star')", 'shape-block', ''], '41': ['addCertBlock()', 'cert-block', ''],
  '44': ['addLaurelBlock()', 'laurel-block', ''], '38': ['addModalBlock()', 'modal-block', ''],
  '21': ["addIconifyBlock('material-symbols:home', '', 64)", 'icon-block', ''],
  '01': ["addTextBlock('h1')", 'text-block', ''],
  '14s': ["addAssetBlock('standard')", 'asset-block', "b.dataset.bgColor='#ff0000'"],
  /* 02~05·13 = 다른 시험의 번호 꼴(docs/goditor-api-reference.md addTextBlock style) */
  '02': ["addTextBlock('h2')", 'text-block', ''], '03': ["addTextBlock('h3')", 'text-block', ''],
  '04': ["addTextBlock('body')", 'text-block', ''], '05': ["addTextBlock('caption')", 'text-block', ''],
  '13': ["addLinerBlock('arc-up')", 'text-block', ''],
});

async function boot(page, on) {
  await page.setViewportSize({ width: 1440, height: 900 });
  const errs = await bootApp(page);
  await page.waitForFunction(() => typeof window.dstdApply === 'function', null, { timeout: 20000 });
  await page.evaluate((on) => { const F = window.dstdApply.FAMILY; Object.keys(F).forEach((k) => { F[k] = on; }); }, on);
  return errs;
}
/* 상태 세움 + 조건 + 패널 엶 → 칸 자리 표 */
async function openAndLocate(page, nn, cond, sels, labels = []) {
  const [add, cls, base] = ST[nn];
  return page.evaluate(async ({ add, cls, conds, sels, labels, PNG, SVG2 }) => {
    const raf = () => new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(res)));
    window.deselectAll?.();
    const before = new Set(document.querySelectorAll('.' + cls));
    let b = null;
    if (add === 'NG') { let step = 'addSection'; try { window.addSection(); step = 'find sec'; const sc0 = [...document.querySelectorAll('.section-block')].pop(); if (!sc0) return { err: 'ng 섹션 없음' }; step = 'selectSection'; window.selectSection(sc0); } catch (er) { return { err: 'ng ' + step + ' 던짐: ' + String(er.stack).split('\n').slice(0, 3).join(' | ') }; } const sc = [...document.querySelectorAll('.section-block')].pop(); const g0 = new Set(document.querySelectorAll('.frame-block[data-layout="grid"]')); sc.classList.add('selected'); let ng0 = null; try { ng0 = window.addFrameGrid(); } catch (er) { return { err: 'ng addFrameGrid 던짐: ' + String(er.stack).split('\n').slice(0, 3).join(' | ') }; } b = (ng0 instanceof Element ? ng0 : null) || [...document.querySelectorAll('.frame-block[data-layout="grid"]')].find((e) => !g0.has(e)) || null; if (!b) return { err: 'ng 없음(addFrameGrid 반환·DOM 둘 다 0)' }; }
    else if (add === 'SEC') window.addSection(); else if (add === 'YT') window.addYoutubeThumbSection(); else { window.addSection(); (0, eval)(add); }
    for (let k = 0; k < 200 && !b; k++) { b = [...document.querySelectorAll('.' + cls)].filter((e) => !before.has(e)).pop(); if (!b) await new Promise((r) => setTimeout(r, 50)); }
    if (!b) return { err: 'no block ' + cls };
    window.__addr = null; window.__ctB = b.id;
    for (const c of conds) if (c) new Function('b', 'PNG', 'SVG2', c)(b, PNG, SVG2);
    await raf();
    window.deselectAll?.();
    if (cls === 'section-block') window.selectSection(b); else if (window.__addr && cls === 'grid-block') window.showGridProperties(b, window.__addr); else if (add === 'NG') { if (!b || !b.classList) return { err: 'ng 블럭 없음(classList)' }; b.classList.add('selected'); window._activeFrame = b; window.showFrameProperties(b); } else window.openPanelForBlock(b);
    await raf(); await raf();
    if (window.__rows2) { window.__rows2 = false; const i = document.querySelector('#panel-right #grd-rows-number'); if (i) { i.value = '2'; i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new Event('change', { bubbles: true })); await raf(); b = [...document.querySelectorAll('#canvas .grid-block')].pop(); window.deselectAll?.(); window.showGridProperties(b); await raf(); await raf(); } }
    const tabOf = (c) => { const key = c.dataset.sec, t = c.querySelector(':scope > .prop-sec-head .prop-sec-title-text')?.textContent.trim();
      return key === 'content' || key === 'kind' || (key === 'special' && t !== 'GIF' && t !== 'Layout Guide') ? 'component' : 'design'; };
    const secs = [...document.querySelectorAll('#panel-right .prop-section[data-sec]')];
    /* 표준 부품 꼴 = 카탈로그 SLOT_ID(js/dstd/asm.js:392) 부품 → 앱 class(asm.js 부품 표 셋째 칸): select=prop-select · num=[data-slot=number] · color=prop-color-row/color-field/-hex · check=ui-check · seg/salign=prop-align-group/btn
       btn=prop-action-btn·prop-btn(-full/-sm/-danger) · sbtn/export=prop-export-btn · text=prop-input/prop-text · area=prop-textarea · ibtn=prop-icon-btn · chain/chev=prop-chain-btn·[data-part] · count=prop-count-btn · preset=prop-type-group/prop-preset-btn
       bius=prop-style-group · rotbtns=prop-rot-btns · font=font-picker-trigger · fxcard=prop-cell-card · cvar=cv-chips(cat-cv-only) · badge=tb-badge · recos=tpl-reco-chip · fillrow=ui-fill · edge=ui-edge-row · stroke=ui-stroke-std */
    const PART = 'select.prop-select, [data-slot="number"], .prop-color-row, [class*="color-field"], [id$="-hex"], label.ui-check, input[type=checkbox], .prop-align-group, .prop-align-btn, [data-part], .ui-fill, .ui-stroke-std, '
      + 'button.prop-action-btn, .prop-btn, .prop-btn-full, .prop-btn-sm, .prop-btn-danger, .prop-export-btn, input.prop-input, .prop-text, .prop-textarea, .prop-icon-btn, .prop-chain-btn, .prop-count-btn, .prop-type-group, .prop-preset-btn, '
      + '.prop-style-group, .prop-rot-btns, .font-picker-trigger, .prop-cell-card, .cv-chips, .tb-badge, .tpl-reco-chip, .ui-edge-row';
    const loc = sels.map((s) => {
      const all = [...document.querySelectorAll('#panel-right ' + s)];
      const where = all.map((e) => { const c = e.closest('#panel-right .prop-section[data-sec]'); return c ? tabOf(c) : 'out'; });
      const secs = all.map((e) => e.closest('#panel-right .prop-section[data-sec]')?.dataset.sec || 'out');
      const titles = all.map((e) => e.closest('#panel-right .prop-section[data-sec]')?.querySelector('.prop-sec-title-text, .prop-section-title, .prop-sec-head')?.textContent.trim() || '');
      const e = all[0], row = e && (e.closest('.prop-row, .prop-color-row, [data-slot], [data-part], .ui-fill, .ui-stroke-std, .ui-layout, .prop-cell-card, .ui-fill-slot, .prop-type-group, .ui-edge-row') || (e.matches(PART) ? e : null));
      const part = !!e && (e.matches(PART) || !!e.closest(PART) || !!e.querySelector(PART));
      return { s, where, secs, titles, row: !!row, part };
    });
    const lab = labels.map((re) => { const R = new RegExp(re[0], re[1]);
      const hit = secs.filter((c) => [...c.querySelectorAll('.prop-label, .prop-field-label, label, .prop-sec-title-text, button, .labtxt')].some((l) => R.test(l.textContent.trim())));   /* .labtxt = 표준 줄 라벨(카탈로그 lab · 앱 .prop-label 은 표준 줄로 갈음돼 DOM 0) — 대성 261227 srv 73ee3417e 32 «Grid line» 실측 */
      return hit.map(tabOf); });
    const diag = [...document.querySelectorAll('#panel-right [id]')].map((e) => e.id).filter((i) => /grid|ss-/.test(i)).slice(0, 12);
    const pageOpen = !!document.querySelector('#panel-right #page-grid-on');
    const compLabs = secs.filter((c) => ['content', 'kind', 'special'].includes(c.dataset.sec)).flatMap((c) => [...c.querySelectorAll('.prop-label, .prop-field-label, label, button, .labtxt')].map((l) => l.textContent.trim()).filter(Boolean)).slice(0, 40);
    return { loc, lab, compLabs, diag, blk: b.className.slice(0, 60), pageOpen };
  }, { add, cls, conds: [base, cond], sels, labels: labels.map((r) => [r.source, r.flags]), PNG, SVG2 });
}

/* 되돌림 칸 — Design 탭 눌러 보임 · 값 하나 바꿈(select 다음 · number +7 · hex #123456 · check/단추 누름) → 블럭(outerHTML + 상자) 바뀜 */
/* 값 바꿈 길(켜진 칸만 · disabled·aria-disabled·readonly 0): select 다음 › VAR 칩 단추(.cv-chip) › 그리드 피커 칸 누름(접혔으면 접기 단추 먼저) › 체크
 * › hex 칸 rrggbb 쳐 Tab(vb-g0-hex 기존 시험 꼴) › 숫자 칸 ±7 Tab › 스와치 눌러 팔레트(.goya-cp-popover .goya-cp-swatch) 다른 색 › 단추 */
async function poke(page, sel) {
  const pick = (sel) => page.evaluate(async (sel) => {
    const raf = () => new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(res)));
    document.querySelector('#panel-right .prop-panel-tabs [data-rp-tab="design"]')?.click(); await raf();
    document.querySelectorAll('[data-ct-poke]').forEach((x) => x.removeAttribute('data-ct-poke'));
    const all = [...document.querySelectorAll('#panel-right ' + sel)].filter((x) => x.closest('.prop-section[data-sec]'));
    if (!all.length) return { err: '칸 없음' };
    /* 보이는 짝 먼저 · 스크롤 밖(#panel-body 아래 · 예 32 grb-fill-hex = Fill 절 .prop-std-rest y≈1188 · 고친 손 실측 261225)은 scrollIntoView 뒤 판정 */
    all.sort((a, b) => (b.getClientRects().length > 0) - (a.getClientRects().length > 0));
    const e = all[0]; e.scrollIntoView({ block: 'center' }); await raf();
    const row = e.closest('.prop-row, .prop-color-row, [data-slot], [data-part], .ui-fill, .ui-fill-slot') || e;
    /* U403 46: 표준 껍데기 row = display:contents(제 상자 없음 · 늘 rects 0) → row 는 자식 상자로 잼 */
    const vis = (row.getClientRects().length > 0 || (getComputedStyle(row).display === 'contents' && [...row.children].some((c) => c.getClientRects().length > 0))) && e.getClientRects().length > 0;
    const live = (x) => x.getClientRects().length > 0 && !x.matches(':disabled, [readonly]') && !x.closest('[aria-disabled="true"], [data-disabled]');
    const on = (x) => x.matches('.active, .is-active, .selected, .on, [aria-pressed="true"], [aria-checked="true"], [aria-selected="true"]');
    const rowOf = (x) => x.closest('.prop-color-row, .prop-color-field, .prop-row') || x;
    /* 줄로 넓힘 = 고른 칸 안에 켜진 조작 칸이 없을 때만(숨은 색 input → 그 줄 hex · 흐린 그림 칠 줄 → 그 줄 스와치) — 켜진 칸을 두고 곁 칸을 건드리지 않게 */
    const own = [...new Set(all.flatMap((x) => [x, ...x.querySelectorAll('*')]))];
    const hasLive = own.some((y) => y.matches('select, input:not([type=hidden]):not([type=color]), button, .cv-chip, .prop-color-swatch') && live(y));
    const pool = hasLive ? own : [...new Set([...own, ...all.flatMap((x) => [...rowOf(x).querySelectorAll('*')])])];
    const gp = pool.find((x) => x.matches('[data-grid-picker]')) || all[0].closest('[data-grid-picker]');
    const mark = (x, how, extra = {}) => { x.setAttribute('data-ct-poke', '1'); return { vis, how, id: x.id || x.className, tag: x.tagName.toLowerCase(), type: x.type || '', val: x.value ?? '', idx: x.selectedIndex ?? -1, n: x.options ? x.options.length : 0, max: x.max ?? '', ...extra }; };
    if (gp) {
      const cells = [...gp.querySelectorAll('.grid-picker > *')];
      if (!cells.some((c) => c.getClientRects().length)) { const f = gp.querySelector('[id$="-fold"], [data-part="end-slot"] button, button'); return f && live(f) ? mark(f, 'fold') : { vis, err: '피커 칸 안 보임·접기 단추 없음' }; }
      const c = cells.filter(live).find((c, i) => i >= 9 && !on(c)) || cells.filter(live).find((c) => !on(c));
      if (c) return mark(c, 'click');
    }
    let x = pool.find((y) => y.matches('select') && live(y)); if (x) return mark(x, 'select');
    x = pool.find((y) => y.matches('.cv-chip') && live(y) && !on(y)); if (x) return mark(x, 'click');
    x = pool.find((y) => y.matches('input[type=checkbox], input[type=radio]') && live(y)); if (x) return mark(x, 'click');
    x = pool.find((y) => y.matches('input:not([type=hidden]):not([type=color])') && live(y)); if (x) return mark(x, /hex/.test(x.id) || /^#?[0-9a-f]{6}$/i.test(x.value) ? 'hex' : 'num');
    x = pool.find((y) => y.matches('.prop-color-swatch, [id*="swatch"], [id$="-sw"], [class*="swatch"]') && live(y)); if (x) return mark(x, 'swatch');
    x = pool.find((y) => y.matches('button:not([id$="-open"])') && live(y) && !on(y)) || pool.find((y) => y.matches('button') && live(y)); if (x) return mark(x, 'click');
    return { vis, err: '켜진 칸 없음', html: rowOf(e).outerHTML.replace(/\s+/g, ' ').slice(0, 700), off: pool.filter((y) => y.matches('input, select, button')).map((y) => y.id + (y.matches(':disabled') ? ':disabled' : '') + (y.closest('[aria-disabled="true"]') ? ':aria' : '') + (y.readOnly ? ':ro' : '')).slice(0, 8) };
  }, sel);
  let k = await pick(sel);
  const c = page.locator('[data-ct-poke]').first();
  if (k.how === 'fold') { await c.click(); k = await pick(sel); }
  if (k.err) return k;
  const snap = () => page.evaluate(() => { const b = document.getElementById(window.__ctB); if (!b) return ''; const r = b.getBoundingClientRect(); return b.outerHTML + '|' + Math.round(r.width) + 'x' + Math.round(r.height); });
  const s0 = await snap();
  await c.scrollIntoViewIfNeeded();
  if (k.how === 'select') await c.selectOption({ index: (k.idx + 1) % k.n });
  else if (k.how === 'hex') { await c.fill(/^#?12AB34$/i.test(k.val) ? '34AB12' : '12AB34'); await c.press('Tab'); }
  else if (k.how === 'num') { const v = parseFloat(k.val) || 0; await c.fill(String(k.max !== '' && v + 7 > parseFloat(k.max) ? v - 7 : v + 7)); await c.press('Tab'); }
  else if (k.how === 'swatch') {
    /* 에셋 그림 칠 스와치 = «이미지 교체»(파일 고름 창) · 색 스와치 = 팔레트 */
    const fc = page.waitForEvent('filechooser', { timeout: 2500 }).catch(() => null);
    await c.click();
    const ch = await fc;
    if (ch) { await ch.setFiles({ name: 'ct2.png', mimeType: 'image/png', buffer: Buffer.from(PNG2, 'base64') }); await expect.poll(snap, { timeout: 4000 }).not.toBe(s0).catch(() => {}); return { vis: k.vis, kind: 'swatch:filechooser', id: k.id, changed: (await snap()) !== s0 }; }
    const sw = page.locator('.goya-cp-popover .goya-cp-swatch:visible');
    await sw.first().waitFor({ timeout: 3000 }).catch(() => {});
    const n = await sw.count(); if (!n) return { vis: k.vis, err: '팔레트 안 열림', id: k.id, html: await page.evaluate(() => { const x = document.querySelector('[data-ct-poke]'); return x ? (x.closest('.prop-color-row, .prop-row') || x).outerHTML.replace(/\s+/g, ' ').slice(0, 700) : ''; }) };
    await sw.nth(Math.min(3, n - 1)).click(); await page.keyboard.press('Escape');
  } else await c.click();
  await page.evaluate(() => new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(res))));
  await expect.poll(snap, { timeout: 2000 }).not.toBe(s0).catch(() => {});
  return { vis: k.vis, kind: k.how + ':' + k.tag, id: k.id, changed: (await snap()) !== s0 };
}
async function expectReverted(page, L, id, sec, sel) {
  expect(L.where.length, `★${id} 칸 있음`).toBeGreaterThan(0);
  expect(L.where.filter((w) => w === 'component').length, `★${id} — Component 0(8910 = Design) ${JSON.stringify(L.secs)}`).toBe(0);
  expect(L.where.includes('design'), `★${id} — Design 탭 절 안 ${JSON.stringify(L.secs)}`).toBe(true);
  /* 절 = data-sec 또는 절 머리 글(글 패널 «Layout» 머리 = data-sec size 처럼 둘이 다른 판이 있어 둘 중 하나) */
  /* 앱 Layout 묶음 = data-sec size·layout·padding(블럭마다 주 절이 다름 · 글 = size · icon-text 10 = layout · c8-layout-std·tag-pad G1 과 같은 규칙) · CTGTB4 «Layout»/«size» = 둘 다 이 묶음(지디 판 261225) */
  const grp = LAYOUT_GRP.includes(sec) ? LAYOUT_GRP : [sec];
  if (sec) expect(L.secs.some((x) => grp.includes(x)) || L.titles.some((t) => grp.includes(t.toLowerCase())), `★${id} — 8910 자리 Design «${sec}»${grp.length > 1 ? '(앱 Layout 묶음 ' + grp.join('|') + ')' : ''} 절 안 · 실측 ${JSON.stringify([L.secs, L.titles])}`).toBe(true);
  if (DIM[id]) {
    /* 앱이 일부러 흐림(그 칠 상태엔 색 변수 없음) — 값 바꿈 대신 «Design 에 보임 · 흐림 + 까닭 글» */
    const d = await page.evaluate((sel) => { document.querySelector('#panel-right .prop-panel-tabs [data-rp-tab="design"]')?.click();
      const e = document.querySelector('#panel-right ' + sel); return e && { vis: e.getClientRects().length > 0, aria: e.getAttribute('aria-disabled'), t: e.title }; }, sel);
    expect(d, `★${id} 칸 있음`).toBeTruthy();
    expect([d.vis, d.aria, d.t], `★${id} — Design 에 보임 · 흐림 + 까닭 «${DIM[id]}»`).toEqual([true, 'true', DIM[id]]);
    return;
  }
  if (PRE[id] && PRE[id][0] === 'click') {
    const hidden = await page.evaluate((sel) => { document.querySelector('#panel-right .prop-panel-tabs [data-rp-tab="design"]')?.click(); return ![...document.querySelectorAll('#panel-right ' + sel)].some((e) => e.getClientRects().length); }, sel);
    if (hidden) { await page.locator('#panel-right ' + PRE[id][1]).first().click(); await page.evaluate(() => new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(res)))); }
  } else if (PRE[id]) {
    const [ps, re] = PRE[id];
    const opts = await page.evaluate((ps) => [...(document.querySelector('#panel-right ' + ps)?.options || [])].map((o) => [o.value, o.textContent.trim()]), ps);
    const hit = opts.find(([v, t]) => new RegExp(re, 'i').test(v + ' ' + t));
    expect(hit, `[상태] ${ps} 에 고정 꼴 고름 있음 ${JSON.stringify(opts)}`).toBeTruthy();
    await page.locator('#panel-right ' + ps).selectOption(hit[0]);
    await page.evaluate(() => new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(res))));
  }
  const p = await poke(page, sel);
  expect(p.err, `★${id} 값 바꿈 ${JSON.stringify(p)}`).toBeUndefined();
  expect(p.vis, `★${id} — Design 탭에서 보임`).toBe(true);
  expect(p.changed, `★${id} — 값 바꾸면 블럭 반영 ${JSON.stringify(p)}`).toBe(true);
}

/* ⓒ 끝 칸 자 — 새 자 = .prop-sec-group 있으면 그것 · 옛 자(closest .prop-section) 값도 같이 냄(gapOld·endOkOld · 바탕 대조용) */
/* 문서·다리 규칙 판 — 앱 apply.js(960b4ee92)와 같은 읽기: mergeX(:71 · 공통 EXC + 항목 exc) · drop(:161 → .prop-std-drop 바로 아래 [data-std-drop] · :163) · skip 열쇠(:104·:125) · 문서 줄 not(onlyOk :69) · dim/dimIfMissing(:138)
 * 칸 id 를 박지 않음 — 다리 값·drop 이 그 id 를 적은 것만 «규칙»(window.__ctX(절) · window.__ctRule(id, nn)) */
async function installRule(page) {
  await page.evaluate(async () => {
    if (window.__ctRule) return;
    const [B, E, S, A] = (await Promise.all(['/js/dstd/bridge.js', '/js/dstd/exceptions.js', '/js/dstd/sections.js', '/js/dstd/apply.js'].map((u) => import(u)))).map((m, i) => (i === 3 ? m : m.default));
    window.__ctX = (K) => {
      const blk = document.getElementById(window.__ctB), fam = Object.keys(A.FAMILY_SEL).find((f) => A.FAMILY_SEL[f].some((q) => blk?.matches?.(q)));
      const br = B[fam] || {}, ent = (br.byBlock || []).find((e) => e.sel && blk.matches(e.sel)) || null, a = E.blocks?.[fam]?.[K] || {}, b = ent?.exc?.[K] || {};
      return { fam, P: ent?.p ?? br.p ?? '', compDoc: ent?.compDoc, map: { ...(br.sec?.[K] || {}), ...(ent?.sec?.[K] || {}) }, skip: [...(a.skip || []), ...(b.skip || [])], drop: [...(a.drop || []), ...(b.drop || [])],
        dim: { ...(a.dim || {}), ...(b.dim || {}) }, dimIfMissing: { ...(a.dimIfMissing || {}), ...(b.dimIfMissing || {}) },
        keys: [...new Set([...Object.keys(br.sec || {}), ...Object.keys(ent?.sec || {}), ...Object.keys(E.blocks?.[fam] || {}), ...Object.keys(ent?.exc || {})])] };
    };
    window.__ctRule = (id, nn) => {
      const rules = [], DOC_OF = { size: 'layout', padding: 'layout' }, tok = new RegExp(`(^|#)${id}(?![\\w-])`);
      for (const K of window.__ctX('layout').keys) {
        const X = window.__ctX(K), v = (q) => String(q).replaceAll('{p}', X.P);
        for (const q of X.drop) if (tok.test(v(q))) rules.push(`drop ${K}/${q}`);
        for (const [k, val] of Object.entries(X.map)) {
          if (![val].flat().some((q) => tok.test(v(q)))) continue;
          const rid = k.split(':')[0];
          if (X.skip.includes(k) || X.skip.includes(rid) || X.skip.includes('*')) rules.push(`skip ${K}/${k}`);
          for (const d of [S[`section-${DOC_OF[K] || K}@main`], S[X.compDoc]]) if (d?.rows?.some((r) => r.rid === rid && r.not?.includes(nn))) rules.push(`not ${K}/${rid}`);
        }
      }
      const nodes = [...document.querySelectorAll(`#panel-right [id^="${id}"]`)];
      const held = nodes.length > 0 && nodes.every((n) => !n.closest('.prop-section[data-sec]') && !!n.closest('[data-std-drop]')?.parentElement?.matches('.prop-std-drop'));
      return { rules: [...new Set(rules)], held, n: nodes.length };
    };
  });
}
/* 규칙이 일부러 걷은 칸인가 — nn = 시험 번호(14s = 14 블럭 단색 상태 → 문서 not 은 블럭 번호로) */
const heldByRule = async (page, nn, id) => { await installRule(page); return page.evaluate(({ id, nn }) => window.__ctRule(id, nn), { id, nn: nn.replace(/s$/, '') }); };

async function endMeasure(page, sel, kind, plant) {
  return page.evaluate(({ sel, kind, plant }) => {
    const secs = [...document.querySelectorAll('#panel-right .prop-section[data-sec]')].filter((c) => c.dataset.sec === 'content' || c.dataset.sec === 'kind' || c.dataset.sec === 'special');
    document.querySelector('#panel-right .prop-panel-tabs [data-rp-tab="component"]')?.click();
    let rows;
    const all = [...document.querySelectorAll('#panel-right .prop-section[data-sec]')];
    /* R5 자 이동(lead 261225) — 깃발 켬 = Ratio 가 표준 줄 .prop-std .lrow[data-rid="grd-col-ratio"](라벨 = .toplab .labtxt)이라 옛 .prop-row 자는 0 줄 · 표준 줄 있으면 그것(rid 또는 .labtxt «Ratio») · 없으면(깃발 끔) 옛 자 그대로 */
    const isRatioStd = (r) => r.dataset.rid === 'grd-col-ratio' || [...r.querySelectorAll('.toplab .labtxt')].some((l) => /^(Ratio|비율)$/.test(l.textContent.trim()));   /* 3219c57aa @lbl-ratio = en Ratio · ko 비율 */
    const stdRatio = sel === 'Ratio' ? all.flatMap((c) => [...c.querySelectorAll('.prop-std .lrow[data-rid]')].filter(isRatioStd)) : [];
    if (sel === 'Ratio' && stdRatio.length) rows = stdRatio;
    else if (sel === 'Ratio') rows = all.flatMap((c) => [...c.querySelectorAll('.prop-row')].filter((r) => [...r.querySelectorAll('.prop-label')].some((l) => l.textContent.trim() === 'Ratio')));
    /* SLIDE 칸 줄(.sld-cell-row · 머리 «Cell N») = 끝 슬롯 단추 · SLIDE+ = #sld-add-cell 줄(끝 칸 비움) — 지디 261226 둘로 가름 */
    else if (sel === 'SLIDE') rows = secs.flatMap((c) => [...c.querySelectorAll('.prop-row')].filter((r) => !r.querySelector('#sld-add-cell') && [...r.querySelectorAll('.prop-label')].some((l) => /^(칸|Cell|Card) ?[1-3]$/i.test(l.textContent.trim()))));
    else if (sel === 'SLIDE+') rows = secs.flatMap((c) => [...c.querySelectorAll('.prop-row')].filter((r) => r.querySelector('#sld-add-cell')));
    else { const e = document.querySelector('#panel-right ' + sel); rows = e ? [e.closest('.prop-row') || e.parentElement] : []; }
    return rows.map((row0) => {
      /* 절 밖 = 측정 불가(빨 · 크래시 아님) — G2 960b4ee92 sections.js clip-content not 에 11 → place 닻 0 → 크기 줄이 #bubble-style-section 째 drop 보관함(.prop-std-drop hidden · apply.js:76·161) */
      if (!row0.closest('.prop-section[data-sec]')) return { err: `${sel} 끝 칸 못 찾음 · 줄이 .prop-section[data-sec] 밖(${row0.closest('.prop-std-drop') ? '보관함 .prop-std-drop hidden' : '절 없음'} · 보임 ${row0.getClientRects().length > 0})` };
      /* ⓒ 자 = «표준 줄 끝 열»(지디 판 261225 · lead) — 칸이 표준 줄(.prop-std .lrow) 안이면 그 줄 .look 격자 끝 열(7째 열 = var(--ui-input-h))이 자
       * 까닭: b1 9631565b5 실측(블럭 10 · 깃발 켬) Design 표준 줄 끝 칸 오른끝 x = 1398 · Component 표준 줄(#itb-icon-pick-btn) 끝 칸 오른끝 x = 1398 · 절 오른끝 1434 = 둘 다 36px 안 — 옛 자(절 끝 − 8 · --ui-opt-col-w)는 옛 .prop-row 꼴 몫 · 표준 줄 아닌 줄 = 옛 자 그대로 */
      const lrow = row0.matches('.prop-std .lrow') ? row0 : row0.closest('.prop-std .lrow');
      const look = lrow && lrow.querySelector(':scope > .look');
      const row = look ? lrow : row0;
      const c = row.closest('.prop-section[data-sec]'); const t = c.dataset.sec; if (t !== 'content' && t !== 'kind' && t !== 'special') document.querySelector('#panel-right .prop-panel-tabs [data-rp-tab="design"]')?.click();
      /* 보이는 절 = .prop-sec-group 있으면 그것(Design Layout = .prop-sec-part #psec-size 가 #psec-size-group(padding-right 36) 안 · css/editor-props.css:85-90·119 · 고친 손 실측 261225) */
      const cr = (row.closest('.prop-sec-group') || c).getBoundingClientRect();
      /* 양성대조 심음 = 그 줄 끝에 끝 칸을 넘는 400px 칸 하나(끝 칸 침범) */
      /* 양성대조 둘째 꼴 'shift' = 표준 줄 끝 열 칸을 한 열 왼쪽으로(끝 칸이 6째 열에 앉은 꼴) */
      /* 보임 = 상자 있음 ∧ visibility ≠ hidden — 표준 줄 빈 끝 칸 자리(span.eb.slot · visibility:hidden · 블럭 42 sld-add-cell 줄 실측 261226)를 내용으로 세면 «비움» 줄이 gap 0 헛빨 */
      const shown = (k) => k.getClientRects().length > 0 && getComputedStyle(k).visibility !== 'hidden';
      /* 양성대조 셋째 꼴 'empty' = 끝 칸 단추를 비움(끝 열 · 표준 줄 아니면 옛 끝 칸에 앉은 단추 · 안 보이게) — «끝 칸에 단추 하나» 가 빨이어야 */
      if (plant === 'empty') { const rr = (look || row).getBoundingClientRect(), w = look ? parseFloat(getComputedStyle(look).gridTemplateColumns.split(' ').pop()) : (parseFloat(getComputedStyle(row).getPropertyValue('--ui-opt-col-w')) || 28) + 8;
        [...row.querySelectorAll('button, [data-part="end-slot"]')].filter((k) => shown(k) && k.getBoundingClientRect().left >= rr.right - w - 1).forEach((k) => { k.style.setProperty('visibility', 'hidden', 'important'); k.setAttribute('data-ct-plant', '1'); }); }   /* visibility = 자리 둔 채 비움 · display:none 이면 옆 단추가 끝 열로 밀려 들어옴(42 ▲▼− flex 실측 261226) */
      else if (plant === 'shift' && look) { const tr = getComputedStyle(look).gridTemplateColumns.split(' ').map(parseFloat), cg = parseFloat(getComputedStyle(look).columnGap) || 0, lr = look.getBoundingClientRect();
        [...look.children].filter((k) => k.getClientRects().length && Math.abs(k.getBoundingClientRect().right - lr.right) < 1.5).forEach((k) => { k.style.transform = `translateX(-${tr[tr.length - 1] + cg}px)`; k.setAttribute('data-ct-plant', '1'); }); }
      else if (plant) { const z = document.createElement('span'); z.setAttribute('data-ct-plant', '1'); z.style.cssText = 'display:inline-block;flex:none;width:400px;height:4px'; row.appendChild(z); }
      const colW = parseFloat(getComputedStyle(row).getPropertyValue('--ui-opt-col-w')) || 28;
      const kids = [...row.querySelectorAll('*')].filter((k) => shown(k) && (k.children.length === 0 || k.matches('button, input, select')));
      const right = Math.max(...kids.map((k) => k.getBoundingClientRect().right));
      const edge = cr.right - 8, colL = edge - colW;
      const inCol = [...row.querySelectorAll('button, input, select, [data-part="end-slot"]')].filter((k) => shown(k) && k.getBoundingClientRect().left >= colL - 1);
      const crOld = c.getBoundingClientRect(), edgeOld = crOld.right - 8;
      if (look) {
        const tr = getComputedStyle(look).gridTemplateColumns.split(' ').map(parseFloat), cg = parseFloat(getComputedStyle(look).columnGap) || 0;
        const sEdge = look.getBoundingClientRect().right, sW = tr[tr.length - 1], sL = sEdge - sW;
        const sIn = [...row.querySelectorAll('button, input, select, [data-part="end-slot"]')].filter((k) => shown(k) && k.getBoundingClientRect().left >= sL - 1 && k.getBoundingClientRect().right <= sEdge + 1);
        /* 비움 = 내용 오른끝이 끝 열 + 열 틈 앞에서 멈춤(need = 끝 열 폭 + 열 틈) */
        return { rid: row.dataset.rid || '', ruler: 'std-end-col', edge: Math.round(sEdge), gap: Math.round(sEdge - right), need: Math.round(sW + cg), colW: sW, inCol: sIn.length, inColBtn: sIn.filter((k) => k.matches('button, [data-part="end-slot"]')).length, endOk: right <= sEdge + 1, gapOld: Math.round(edgeOld + 8 - right), endOkOld: right <= edgeOld + 1 };
      }
      return { rid: row.dataset.rid || '', need: colW + 8, gap: Math.round(edge + 8 - right), gapOld: Math.round(edgeOld + 8 - right), endOkOld: right <= edgeOld + 1, ruler: row.closest('.prop-sec-group') ? 'sec-group' : 'section', colW, inCol: inCol.length, inColBtn: inCol.filter((k) => k.matches('button, [data-part="end-slot"]')).length, endOk: right <= edge + 1 };
    });
  }, { sel, kind, plant }).then((g) => { for (const x of g) expect(x.err, `★${sel} — 끝 칸 잴 줄`).toBeUndefined(); return g; });   // 못 잰 줄 = 본·양성 넷 다 빨(양성이 «ok false» 로 헛초 안 됨)
}

test.describe('Component 탭 카탈로그 — 깃발 다 켬', () => {
  for (const [nn, id, cond = ''] of [...MOVE, ...EXTRA]) {
    const rv = id in REVERT;
    test(rv ? `ⓐⓑ ${nn} #${id} — 되돌림: Design 탭 8910 자리(${REVERT[id] || '절'}) 안 보임 · Component 0 · 값 반영 · 표준 부품 꼴` : `ⓐⓑ ${nn} #${id} — Component 탭 안 · Design 0 · 표준 부품 꼴`, async ({ page }) => {
      await boot(page, true);
      const r = await openAndLocate(page, nn, cond, [`[id^="${id}"]`]);
      expect(r.err, '상태 세움').toBeUndefined();
      expect(r.pageOpen, `[무효 아님] 고른 블럭(${r.blk}) 패널 = page 패널 아님`).toBe(false);
      const L = r.loc[0];
      /* 문서·다리 규칙(drop · skip 열쇠 · not)이 그 칸을 걷었으면 기대 = 앱 보관함에만(꺼진 칸 0 · 지디 261227) — 규칙 없으면 아래 옛 기대 그대로 · 양성 = ⓐ규양 */
      const h = await heldByRule(page, nn, id);
      if (h.rules.length) { expect(h.held, `★${id} — 규칙 ${h.rules.join(' · ')} → 보관함(.prop-std-drop [data-std-drop])에만 · 실측 ${JSON.stringify({ where: L.where, ...h })}`).toBe(true); return; }
      expect(L.where.length, `★${id} 칸 있음 · 블럭 ${r.blk} · 패널 id ${r.diag}`).toBeGreaterThan(0);
      expect(L.row && L.part, `★${id} — 표준 부품 꼴(row + 부품)`).toBe(true);
      if (rv) { await expectReverted(page, L, id, REVERT[id], `[id^="${id}"]`); return; }
      expect(L.where.includes('component'), `★${id} — Component 탭 절 안`).toBe(true);
      expect(L.where.filter((w) => w === 'design').length, `★${id} — Design 절엔 0`).toBe(0);
      const cs = COMP_SEC[id];
      if (cs) expect(L.secs.includes(cs) || L.titles.includes(cs), `★${id} — CTGTB4 v2.6-target Component «${cs}» 절 · 실측 ${JSON.stringify([L.secs, L.titles])}`).toBe(true);
    });
  }
  test('ⓐⓑ 32 그래프 7칸 — chart 켬 = 되돌림 6 Design 보임·Component 0·값 반영 · grb-track-hex Component', async ({ page }) => {
    await boot(page, true);
    const locs = [];
    for (const [cond, id] of GRAPH7) {
      const L = (await openAndLocate(page, '32', cond, ['#' + id])).loc[0];
      if (id in REVERT) { expect(L.row && L.part, `★${L.s} — 표준 부품 꼴`).toBe(true); await expectReverted(page, L, id, REVERT[id], '#' + id); } else locs.push(L);
    }
    for (const L of locs) {
      expect(L.where.length, `★${L.s} 칸 있음`).toBeGreaterThan(0);
      expect(L.where.includes('component'), `★${L.s} — Component 탭 절 안`).toBe(true);
      expect(L.where.filter((w) => w === 'design').length, `★${L.s} — Design 절엔 0`).toBe(0);
      expect(L.row && L.part, `★${L.s} — 표준 부품 꼴`).toBe(true);
    }
  });
  /* ① 그리드 피커 = Design Layout 그대로(지디 판 · 8910) — 옮길 몫 아님 */
  for (const nn of ['29', '55']) {   /* 현빈 18961 37 범위 밖 · 현빈 18966 55 범위 안(되살림) */
    test(`ⓐ′ ${nn} #grd-grid-picker — Design 에 있음(옮기지 않음)`, async ({ page }) => {
      await boot(page, true);
      const r = await openAndLocate(page, nn, '', ['[id^="grd-grid-picker"]']);
      expect(r.err, '상태 세움').toBeUndefined();
      expect(r.loc[0].where.includes('design'), `★${nn} grd-grid-picker — Design 절 안 ${JSON.stringify(r.loc[0].where)}`).toBe(true);
    });
  }
  /* ng 피커 = Design Layout(8910 live 페이지 소스 ss-grid-picker 다섯 다 Layout 묶음 · 지디 29 판과 같은 결) */
  test('ⓐ′ ng #ss-grid-picker — Design 에 있음(옮기지 않음)', async ({ page }) => {
    await boot(page, true);
    const r = await openAndLocate(page, 'ng', '', ['#ss-grid-picker']);
    expect(r.err, '상태 세움').toBeUndefined();
    expect(r.loc[0].where.length, `★ng ss-grid-picker 칸 하나 이상 · 패널 id ${r.diag}`).toBeGreaterThan(0);
    expect(r.loc[0].where.every((w) => w === 'design'), `★ng ss-grid-picker — Design 절 안 ${JSON.stringify(r.loc[0].where)}`).toBe(true);
  });
  for (const [nn, what, re, tab = 'component'] of LABEL) {
    const cond = /자르기|clip/i.test(what) ? IMGKID : /Nested/.test(what) ? NEST : /Flatten/.test(what) ? KID + ';window.__rows2=true' : what === 'fill 모양 칠' ? SHAPE1 : ['29', '37', '55'].includes(nn) ? KID : '';
    test(`ⓐ ${nn} ${what} — 라벨 글로 ${tab === 'design' ? 'Design 탭 안 · Component 0(되돌림)' : 'Component 탭 안'}`, async ({ page }) => {
      await boot(page, true);
      const r = await openAndLocate(page, nn, cond, [], [re]);
      expect(r.err, '상태 세움').toBeUndefined();
      expect(r.lab[0].includes(tab), `★${nn} ${what} — 라벨 ${re} 이 ${tab} 절 안 · 실측 ${JSON.stringify(r.lab[0])} · Component 라벨 실측: ${r.compLabs.join(' | ')}`).toBe(true);
      if (tab === 'design') expect(r.lab[0].includes('component'), `★${nn} ${what} — Component 0(8910 CTGTB4 = Design)`).toBe(false);
    });
  }

  /* ⓒ 끝 칸 — 기준 = 절 오른끝 − 8(안쪽) · 끝 칸 폭 = --ui-opt-col-w */
  const ENDCOL = [
    ['10', 'btn', '#itb-icon-pick-btn'], ['11', 'btn', '#bubble-ratio'], ['30', 'btn', '#tbl-grid-fold'],
    /* 29·55 Ratio = 'btn'(지디 261226 GO): CTGTB4(component_v2.6-target) 비율 줄 끝 슬롯 ↺ · 카탈로그 end-slot-reset(ROW_END) — 8910 글이 이김 · 옛 'empty' = 옛 .prop-row 꼴 몫 */
    /* 42 칸 줄 = 'btn'(지디 261226 GO) — 8910 원천 ~/rp-serve/index.html:15757 @ctgtb4 "42"[0].p «itemGroup(항목 묶음 상자 · 칸 = 항목 · 머리 «Cell N» + 끝 슬롯 ▲ ▼ −(moveUp·moveDown·MINUS · ▲▼ = slide 만 켬)» · 더하기 줄(SLIDE+) = 비움 그대로(846960ac5 자) */
    ['42', 'btn', 'SLIDE'], ['42', 'empty', 'SLIDE+'], ['29', 'btn', 'Ratio'], ['55', 'btn', 'Ratio'], ['37', 'btn', 'Ratio'],   /* 현빈 18966 범위 안 — 55 되살림 */ /* 현빈 18961 범위 밖 — 37·55 단언 걷음(지디 허락 · 이번만) */
  ];
  for (const [nn, kind, sel] of ENDCOL) {
    test(`ⓒ ${nn} ${sel} — 끝 칸 ${kind === 'btn' ? '단추 하나' : '비움(36px 틈)'}`, async ({ page }) => {
      await boot(page, true);
      const r = await openAndLocate(page, nn, '', []);
      expect(r.err, '상태 세움').toBeUndefined();
      const g = await endMeasure(page, sel, kind, false);
      console.log(`[ctc 끝 칸 ${nn} ${sel}] ` + JSON.stringify(g));
      expect(g.length, `★${nn} ${sel} 줄 있음`).toBeGreaterThan(0);
      for (const x of g) {
        if (kind === 'btn') expect([x.inColBtn >= 1, x.endOk], `★${nn} ${sel} — 끝 칸에 단추 하나(${JSON.stringify(x)})`).toEqual([true, true]);
        else expect(x.gap, `★${nn} ${sel} — 끝 칸 비움 틈 ≥ ${x.need}(${JSON.stringify(x)})`).toBeGreaterThanOrEqual(x.need - 1);
      }
    });
  }

  /* ⓒ 양성대조 — 끝 칸 침범을 심으면 새 자가 잡음(단추 = 끝 넘침 · 비움 = 틈 < 36) — 본 단언이 헛자 아님 */
  for (const [nn, kind, sel] of ENDCOL) {
    test(`ⓒ양 ${nn} ${sel} — 끝 칸 침범 심으면 새 자 빨`, async ({ page }) => {
      await boot(page, true);
      const r = await openAndLocate(page, nn, '', []);
      expect(r.err, '상태 세움').toBeUndefined();
      const g = await endMeasure(page, sel, kind, true);
      expect(g.length, `★${nn} ${sel} 줄 있음`).toBeGreaterThan(0);
      for (const x of g) {
        const ok = kind === 'btn' ? x.inColBtn >= 1 && x.endOk : x.gap >= x.need - 1;
        expect(ok, `★${nn} ${sel} — 심은 판에서 끝 칸 단언이 빨이어야(${JSON.stringify(x)})`).toBe(false);
      }
    });
  }

  /* ⓒ양e — 단추 줄 끝 칸 단추를 비워 심으면 «끝 칸에 단추 하나» 빨(29·55 'btn' 로 바꾼 자가 헛자 아님 · 지디 261226) */
  for (const [nn, kind, sel] of ENDCOL.filter(([, k]) => k === 'btn')) {
    test(`ⓒ양e ${nn} ${sel} — 끝 칸 단추 비워 심으면 새 자 빨`, async ({ page }) => {
      await boot(page, true);
      const r = await openAndLocate(page, nn, '', []);
      expect(r.err, '상태 세움').toBeUndefined();
      const g = await endMeasure(page, sel, kind, 'empty');
      expect(g.length, `★${nn} ${sel} 줄 있음`).toBeGreaterThan(0);
      for (const x of g) expect(x.inColBtn >= 1 && x.endOk, `★${nn} ${sel} — 끝 칸 단추 비운 판에서 끝 칸 단언 빨이어야(${JSON.stringify(x)})`).toBe(false);
    });
  }

  /* ⓒ양s — 표준 줄 끝 열 자 양성대조: 끝 칸을 한 열 왼쪽으로 심으면 «끝 칸에 단추 하나» 빨(단추 줄 · 표준 줄일 때만 · 아니면 자 꼴 안 맞음 = 빨) */
  for (const [nn, kind, sel] of ENDCOL.filter(([, k]) => k === 'btn')) {
    test(`ⓒ양s ${nn} ${sel} — 표준 줄 끝 칸 한 열 옮겨 심으면 새 자 빨`, async ({ page }) => {
      await boot(page, true);
      const r = await openAndLocate(page, nn, '', []);
      expect(r.err, '상태 세움').toBeUndefined();
      const g = await endMeasure(page, sel, kind, 'shift');
      expect(g.length, `★${nn} ${sel} 줄 있음`).toBeGreaterThan(0);
      /* 건너뜀 조건(lead 261225) = 표준 줄 아님 ∧ 다리(js/dstd/bridge.js · 앱이 실은 같은 모듈)의 compDoc 붙은 항목 sec 에 그 rid 열쇠(«rid» · «rid:…» · «rid/…») 0 = B 다리 전이라 «아직 안 탐»
       * 다리가 rid 를 적었는데 표준 줄 아님 = 다리 퇴행 → 아래 단언이 빨(조용히 건너뛰지 않음) */
      const rid = sel.replace(/^#/, '');
      const declared = await page.evaluate(async (rid) => {
        const B = (await import('/js/dstd/bridge.js')).default, seen = new Set();
        const walk = (o) => { if (!o || typeof o !== 'object' || seen.has(o)) return false; seen.add(o);
          if (o.compDoc && o.sec && Object.values(o.sec).some((m) => m && typeof m === 'object' && Object.keys(m).some((k) => k === rid || k.startsWith(rid + ':') || k.startsWith(rid + '/')))) return true;
          return Object.values(o).some(walk); };
        return walk(B);
      }, rid);
      if (!declared && g.some((x) => x.ruler !== 'std-end-col')) test.skip(true, `${nn} ${sel} 표준 줄 아님(ruler ${g.map((x) => x.ruler).join(',')} · 다리 열쇠 0) — 표준 줄 끝 열 자 아직 안 탐`);
      for (const x of g) expect(x.ruler, `★${nn} ${sel} — 다리가 rid 를 적었으면 표준 줄 끝 열 자여야(${JSON.stringify(x)})`).toBe('std-end-col');
      for (const x of g) {
        expect(x.inColBtn >= 1 && x.endOk, `★${nn} ${sel} — 한 열 옮긴 판에서 끝 칸 단언 빨이어야(${JSON.stringify(x)})`).toBe(false);
      }
    });
  }

  /* ⓒ찾 양성대조(R5 자 이동) — 라벨이 «Ratio» 아닌 표준 줄은 Ratio 자에 안 잡힘 · 라벨 «Ratio» 표준 줄(rid 다름)은 잡힘(.labtxt 로 찾음을 보임) */
  test('ⓒ찾 29 Ratio 자 — 라벨 Ratio 아닌 std 줄 = 안 잡힘 · 라벨 Ratio std 줄 = 잡힘', async ({ page }) => {
    await boot(page, true);
    const r = await openAndLocate(page, '29', '', []);
    expect(r.err, '상태 세움').toBeUndefined();
    const plant = (txt) => page.evaluate((txt) => {
      const c = document.querySelector('#panel-right .prop-section[data-sec] .prop-sec-body') || document.querySelector('#panel-right .prop-section[data-sec]');
      const d = document.createElement('div'); d.className = 'prop-std'; d.setAttribute('data-ctc-plant', '1');
      d.innerHTML = `<div class="lrow" data-rid="ctc-fake"><div class="look"><div class="toplab"><span class="labtxt">${txt}</span></div><button type="button">x</button></div></div>`;
      c.appendChild(d);
    }, txt);
    const unplant = () => page.evaluate(() => document.querySelectorAll('[data-ctc-plant]').forEach((e) => e.remove()));
    const hit = async () => (await endMeasure(page, 'Ratio', 'empty', false)).some((x) => x.rid === 'ctc-fake');
    await plant('Ratio x'); const no = await hit(); await unplant();
    await plant('Ratio'); const yes = await hit(); await unplant();
    console.log(`[ctc ⓒ찾 29] «Ratio x» 심음 잡힘 ${no} · «Ratio» 심음 잡힘 ${yes}`);
    expect(no, '★라벨 «Ratio x» 표준 줄 = 안 잡힘').toBe(false);
    expect(yes, '★라벨 «Ratio» 표준 줄 = 잡힘').toBe(true);
  });

  /* 되돌림 단언 양성대조(지디 261225) — 32 grb-fill-hex(토글 켬·스크롤 뒤 판정) · Layout 묶음 갈음(10 txt-ratio · 11 bubble-w)
   * 심음 ㉠ 칸 줄을 Component 절로 옮김 → «Component 0» 빨 · ㉡ 기대 절 밖 Design 절로 옮김 → 절 단언 빨 · ㉢ 줄 숨김 → «보임» 빨 */
  const PLANT = [['32', "b.dataset.chartType='line';b.dataset.fillArea='true'", 'grb-fill-hex'], ['10', '', 'txt-ratio'], ['11', '', 'bubble-w']];
  for (const [nn, cond, id] of PLANT) {
    test(`ⓐ양 ${nn} #${id} — 심으면 되돌림 단언 빨(Component 옮김·절 밖·숨김)`, async ({ page }) => {
      await boot(page, true);
      const r = await openAndLocate(page, nn, cond, [`[id^="${id}"]`]);
      expect(r.err, '상태 세움').toBeUndefined();
      const sec = REVERT[id], grp = LAYOUT_GRP.includes(sec) ? LAYOUT_GRP : [sec];
      if (PRE[id] && PRE[id][0] === 'click') {
        const hidden = await page.evaluate((id) => ![...document.querySelectorAll(`#panel-right [id^="${id}"]`)].some((e) => e.getClientRects().length), id);
        if (hidden) await page.locator('#panel-right ' + PRE[id][1]).first().click();
      }
      const plant = (how) => page.evaluate(({ id, how, grp }) => {
        const tabOf = (c) => { const key = c.dataset.sec, t = c.querySelector(':scope > .prop-sec-head .prop-sec-title-text')?.textContent.trim();
          return key === 'content' || key === 'kind' || (key === 'special' && t !== 'GIF' && t !== 'Layout Guide') ? 'component' : 'design'; };
        const e = [...document.querySelectorAll(`#panel-right [id^="${id}"]`)].find((x) => x.getClientRects().length) || document.querySelector(`#panel-right [id^="${id}"]`);
        if (!e) return { err: '칸 없음' };
        const row = e.closest('.prop-row, .prop-color-row, [data-slot]') || e;
        const secs = [...document.querySelectorAll('#panel-right .prop-section[data-sec]')];
        if (how === 'comp' || how === 'out') {
          let to = how === 'comp' ? secs.find((c) => tabOf(c) === 'component') : secs.find((c) => tabOf(c) === 'design' && !grp.includes(c.dataset.sec));
          if (!to) { to = document.createElement('div'); to.className = 'prop-section'; to.dataset.sec = how === 'comp' ? 'content' : 'effects'; document.querySelector('#panel-right .panel-body, #panel-right').appendChild(to); }
          to.appendChild(row);
        } else row.style.display = 'none';
        const all = [...document.querySelectorAll(`#panel-right [id^="${id}"]`)];
        return { where: all.map((x) => { const c = x.closest('.prop-section[data-sec]'); return c ? tabOf(c) : 'out'; }), secs: all.map((x) => x.closest('.prop-section[data-sec]')?.dataset.sec || 'out') };
      }, { id, how, grp });
      const reopen = async () => { await boot(page, true); const r2 = await openAndLocate(page, nn, cond, [`[id^="${id}"]`]); expect(r2.err).toBeUndefined();
        if (PRE[id] && PRE[id][0] === 'click') { const h = await page.evaluate((id) => ![...document.querySelectorAll(`#panel-right [id^="${id}"]`)].some((e) => e.getClientRects().length), id); if (h) await page.locator('#panel-right ' + PRE[id][1]).first().click(); } };
      const a = await plant('comp');
      expect(a.where.filter((w) => w === 'component').length, `★심음 ㉠ ${id} Component 로 옮김 → «Component 0» 빨이어야 ${JSON.stringify(a)}`).toBeGreaterThan(0);
      await reopen();
      const b2 = await plant('out');
      expect(b2.secs.some((x) => grp.includes(x)), `★심음 ㉡ ${id} 기대 절(${grp.join('|')}) 밖 → 절 단언 빨이어야 ${JSON.stringify(b2)}`).toBe(false);
      await reopen();
      await plant('hide');
      const p = await poke(page, `[id^="${id}"]`);
      expect(p.vis === true && !p.err, `★심음 ㉢ ${id} 숨김 → «보임» 빨이어야 ${JSON.stringify(p)}`).toBe(false);
    });
  }

  /* 29·55 Design Layout 줄 차례 = CTGTB4 component_v2.6-target(8910 판 고르개 · CT-MOVE-AUDIT «8910 판 다시 대조» · 지디 261225 판 바꿈): Dimensions › 그리드 피커(29#36·55#36 Design 표준 절) › 열 간격(rid=gap) › Padding(indiv-pad › exclude-padding)
   * Ratio(29#20)·가로 정렬(29#2) = Component 로 갔으니 Design 엔 0 · 옛 v11.7 차례(너비 › 비율 › 간격 › 정렬 › Padding)는 갈음 */
  for (const nn of ['29', '55']) {   /* 현빈 18961 37 범위 밖 · 현빈 18966 55 범위 안(되살림) */
    test(`ⓒ′ ${nn} Design Layout 줄 차례 = 표준 section-layout(Dimensions › 피커 › Padding › 간격 · Ratio·정렬 0)`, async ({ page }) => {
      await boot(page, true);
      const r = await openAndLocate(page, nn, '', []);
      expect(r.err, '상태 세움').toBeUndefined();
      /* 2열로 세움(열 간격 = 2열 이상에서만 그림 · 1열 판은 아래 ⓒ″) — 피커 열 칸(#grd-cols-number) 진짜 바꿈 */
      const cols = await page.evaluate(async () => {
        const raf = () => new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(res)));
        const i = document.querySelector('#panel-right #grd-cols-number'); if (!i) return -1;
        i.value = '2'; i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new Event('change', { bubbles: true })); await raf();
        const b = [...document.querySelectorAll('#canvas .grid-block')].pop();
        window.deselectAll?.(); window.showGridProperties(b); await raf(); await raf();   /* 열 바꾼 뒤 패널 새로 엶(옛 패널 재지 않게) */
        return window.getGridModel(b).cols.length;
      });
      expect(cols, `[상태] ${nn} 2열 세움`).toBe(2);
      const rows = await page.evaluate(() => [...document.querySelectorAll('#panel-right .prop-section[data-sec]')]
        .filter((c) => ['size', 'layout', 'padding'].includes(c.dataset.sec))
        .flatMap((c) => [...c.querySelectorAll('[data-rid], .prop-row, [data-slot]')].filter((r) => !r.parentElement.closest('[data-rid], .prop-row, [data-slot]'))
          .map((r) => { const id = r.querySelector('[id]')?.id || r.id || ''; const l = r.querySelector('.prop-label')?.textContent.trim() || r.getAttribute('aria-label') || r.title || r.querySelector('[title]')?.getAttribute('title') || r.textContent.trim().slice(0, 20);
            return c.dataset.sec + ':' + (r.dataset.rid ? 'rid=' + r.dataset.rid + ' ' : '') + (l || '-') + (id ? '#' + id : '') + (r.getClientRects().length ? '' : '(숨)'); })));
      console.log(`[ctc 차례 ${nn}] ` + rows.join(' › '));
      const vis = rows.filter((x) => !x.endsWith('(숨)'));
      const iD = vis.findIndex((x) => /rid=dimensions(-w)? /.test(x)), iK = vis.findIndex((x) => /#grd-cols-number|grid-picker/.test(x)), iG = vis.findIndex((x) => /rid=gap /.test(x)), iP = vis.findIndex((x) => /^padding:|rid=indiv-pad|cellpady|use-padx|위아래|패딩 제외/i.test(x));
      expect([iD, iK, iG, iP].every((i) => i >= 0), `★${nn} Dimensions·피커·간격·Padding 줄 다 있음 ${[iD, iK, iG, iP]} · ${vis.join('›')}`).toBe(true);
      /* 지디 261227 판 (가) 문서 이김 = 표준 section-layout 차례 dimensions-w › grid-pick-block › indiv-pad › gap(245f992 (나)·0c4a76c B34 · 8910 표준 · 모든 블럭 Padding › 간격) — 옛 기대(간격 › Padding · rid dimensions)는 blk60 에서 빨(음성) */
      expect(iD < iK && iK < iP && iP < iG, `★${nn} 표준 차례 = Dimensions › 피커 › Padding › 간격 · ${vis.join('›')}`).toBe(true);
      expect(vis.filter((x) => /:(비율|Ratio)\b|grd-col-ratio|grd-halign/i.test(x)), `★${nn} Design Layout 에 Ratio·가로 정렬 0(CTGTB4 = Component)`).toEqual([]);
    });
  }

  /* Component Grid 절 차례 = CTGTB4 component_v2.6-target 29#20 Ratio › 29#21 Flatten › … › 29#35 블럭 넣기(CT-MOVE-AUDIT «8910 판 다시 대조») */
  for (const nn of ['29', '55']) {
    test(`ⓒ‴ ${nn} Component Grid 절 차례 = CTGTB4 v2.6-target(Ratio › Flatten › … › 블럭 넣기)`, async ({ page }) => {
      await boot(page, true);
      const r = await openAndLocate(page, nn, KID + ';window.__rows2=true', []);
      expect(r.err, '상태 세움').toBeUndefined();
      const o = await page.evaluate(() => {
        const sec = [...document.querySelectorAll('#panel-right .prop-section[data-sec]')].find((c) => c.querySelector(':scope > .prop-sec-head .prop-sec-title-text')?.textContent.trim() === 'Grid');
        if (!sec) return null;
        const els = [...sec.querySelectorAll('[id]')];
        const at = (p) => els.findIndex((e) => e.id.startsWith(p));
        return { r: at('grd-col-ratio'), f: at('grd-flatten-cols'), k: at('grd-kids-section'), ids: els.map((e) => e.id).slice(0, 30).join(',') };
      });
      expect(o, `★${nn} Component «Grid» 절 있음`).not.toBeNull();
      expect([o.r, o.f, o.k].every((i) => i >= 0), `★${nn} Grid 절에 Ratio·Flatten·블럭 넣기 다 ${JSON.stringify(o)}`).toBe(true);
      expect(o.r < o.f && o.f < o.k, `★${nn} 차례 Ratio › Flatten › 블럭 넣기 ${JSON.stringify(o)}`).toBe(true);
    });
  }

  /* ⓒ″ 29 1열 — 열 간격 칸(gap:0-0) 기대 = 다리 규칙에서 뽑음(installRule · apply.js:138 X.dim[k] || 노드 없을 때 X.dimIfMissing[k])
   * 규칙에 까닭 있음 = 옛 «줄 보임 · 흐림 + 까닭»(지디 판) · 없음 = 꺼진 칸 0: 칸 비움(data-std-empty · dim 0 → css/editor-props.css:1571 visibility hidden) · 패널 절에 산 열 간격 칸 0
   * 960b4ee92 bridge/chart.js:41 gridExc.layout = stateWhy(GAP_MISS) — apply mergeX(:71)는 stateWhy 를 안 읽음(d18345cb6 «dimIfMissing → 빈 칸») → 꺼진 칸 0 쪽 */
  const gapOneCol = async (page, plant = false) => {
    await installRule(page);
    return page.evaluate(async (plant) => {
      const raf = () => new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(res)));
      let b = [...document.querySelectorAll('#canvas .grid-block')].pop();
      const i = document.querySelector('#panel-right #grd-cols-number');   /* 1열로 세움(기본 2열) — 피커 열 칸 진짜 바꿈 */
      if (i && window.getGridModel(b).cols.length !== 1) { i.value = '1'; i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new Event('change', { bubbles: true })); await raf(); b = [...document.querySelectorAll('#canvas .grid-block')].pop(); window.deselectAll?.(); window.showGridProperties(b); await raf(); await raf(); }
      window.__ctB = b.id;
      const X = window.__ctX('layout'), K = 'gap:0-0', why0 = X.dim[K] || X.dimIfMissing[K] || '', cid = String(X.map[K] || '').replaceAll('{p}', X.P);
      const sec = document.querySelector('#panel-right .prop-section[data-sec="layout"]');   /* 열 간격 = [data-rid=gap] 줄(조립 id asm-p* 는 다시 그릴 때마다 바뀜) */
      const rids = sec ? [...sec.querySelectorAll('[data-rid="gap"]')] : [];
      const row = rids[0] || null, slot = row && row.querySelector('.slot[data-k$=":0-0"]');
      if (plant && slot) { slot.removeAttribute('data-std-empty'); const z = document.createElement('input'); z.type = 'number'; z.setAttribute('data-ct-plant', '1'); slot.appendChild(z); }   /* 양성: 꺼진 칸에 산 칸 심음 */
      const e = row && row.querySelector('input[type=number], .prop-number, [data-slot="number"] input');
      const dim = !!row && (row.matches('[aria-disabled="true"], [data-dim], .is-dim, .prop-dim, .ui-dim, [data-disabled]') || !!row.querySelector('input:disabled, [aria-disabled="true"]'));
      const why = row ? (row.getAttribute('title') || row.querySelector('[title]')?.getAttribute('title') || row.getAttribute('data-why') || '') : '';
      const off = !!slot && slot.hasAttribute('data-std-empty') && !slot.hasAttribute('data-std-dim') && getComputedStyle(slot).visibility === 'hidden' && !slot.querySelector('input, select, button');
      const live = cid ? [...document.querySelectorAll(`#panel-right [id="${cid}"]`)].filter((x) => x.closest('.prop-section[data-sec]') && x.getClientRects().length && getComputedStyle(x).visibility !== 'hidden').length : -1;
      const ridAll = sec ? [...sec.querySelectorAll('[data-rid]')].map((x) => x.dataset.rid).join(',') : '';
      return { gapN: rids.length, ridAll, cols: window.getGridModel(b).cols.length, why0, cid, slot: !!slot, off, live, has: !!e, vis: !!row && row.getClientRects().length > 0, dim, why };
    }, plant);
  };
  test('ⓒ″ 29 1열 — 열 간격 칸 = 다리 규칙대로(까닭 있으면 흐림 + 까닭 · 없으면 꺼진 칸 0)', async ({ page }) => {
    await boot(page, true);
    const r = await openAndLocate(page, '29', '', []);
    expect(r.err, '상태 세움').toBeUndefined();
    const g = await gapOneCol(page);
    expect(g.cols, '[상태] 1열').toBe(1);
    expect(g.gapN, `★29 1열 [data-rid=gap] 줄 = 1 · rid ${g.ridAll}`).toBe(1);
    if (g.why0) expect([g.has, g.vis, g.dim, g.why.length > 0], `★29 1열 열 간격 — 규칙 까닭 «${g.why0}» → 있음·보임·흐림·까닭 ${JSON.stringify(g)}`).toEqual([true, true, true, true]);
    else expect([g.slot, g.off, g.live], `★29 1열 열 간격 — 규칙 까닭 없음 → 꺼진 칸 0(칸 비움·안 보임 · 산 #${g.cid} 0) ${JSON.stringify(g)}`).toEqual([true, true, 0]);
  });
  /* ⓒ″양 — ① 규칙 무시(옛 «흐림 + 까닭» 고정) = 빨 ② 꺼진 칸에 산 칸 심음 = 빨(규칙에 까닭 없을 때만 · 있으면 이 양성은 옛 꼴이 본 단언이라 전제 빨) */
  test('ⓒ″양 29 1열 — 규칙 무시·칸 심음이면 빨', async ({ page }) => {
    await boot(page, true);
    const r = await openAndLocate(page, '29', '', []);
    expect(r.err, '상태 세움').toBeUndefined();
    const g = await gapOneCol(page);
    expect([g.cols, g.why0, g.off], `[전제] 1열 · 규칙 까닭 없음 · 꺼진 칸 ${JSON.stringify(g)}`).toEqual([1, '', true]);
    expect(g.dim && g.why.length > 0, `★규칙 무시 → 옛 «흐림 + 까닭» 빨이어야 ${JSON.stringify(g)}`).toBe(false);
    const p = await gapOneCol(page, true);
    expect(p.off, `★심음 — 꺼진 칸 단언 빨이어야 ${JSON.stringify(p)}`).toBe(false);
  });

  test('ⓓ 잃는 칸 0 — 조건부·옮길 몫·asset-bg-hex 가 어느 탭 절엔가', async ({ page }) => {
    test.setTimeout(240000);
    await boot(page, true);
    const lost = [];
    for (const [nn, cond, sel] of COND) {
      const r = await openAndLocate(page, nn, cond, [sel]);
      if (r.err || !r.loc[0].where.some((w) => w === 'component' || w === 'design')) lost.push(nn + ' ' + sel);
    }
    const held = [];
    for (const [nn, id, cond = ''] of MOVE) {
      const r = await openAndLocate(page, nn, cond, [`[id^="${id}"]`]);
      if (!r.err && !r.loc[0].where.some((w) => w === 'component' || w === 'design')) { const h = await heldByRule(page, nn, id); if (h.rules.length && h.held) { held.push(`${nn} #${id} ← ${h.rules.join(' · ')}`); continue; } }   // 규칙이 걷어 보관함 = 잃음 아님(ⓐ규양)
      if (r.err || !r.loc[0].where.some((w) => w === 'component' || w === 'design')) lost.push(nn + ' #' + id);
    }
    console.log(`[ctc ⓓ 규칙 보관] ${held.join(' | ')}`);
    expect(lost, '★어디에도 없는 칸').toEqual([]);
  });
});

/* ⓐ규양 — 규칙 기대(ⓐⓑ·ⓓ)의 양성대조 · 표본 = drop 꼴(15 그림 칠 VAR 줄 · 산 규칙) + skip 꼴(13 txt-ratio · 시험이 심은 규칙 · 음성 «ⓐ규음 13»)
 * ① 전제: 규칙 읽힘 ∧ 보관함 ② 규칙 무시 = 옛 «Design 탭 절 안» 이 빨(규칙이 초를 만듦) ③ 보관함 덩이를 Design 절로 심으면 «보관함에만» 빨 */
test.describe('양성대조 — 규칙 기대', () => {
  /* ★skip 갈래 = 심은 skip(지디 261228 «가드 없는 갈래 두지 않음»): 산 skip 꼴 표본이 없어(13 #txt-ratio = blk65 가 걷음 · 09 #lg-ratio = 덩이째 drop) 시험 안에서 13 라이너 다리 항목 exc.layout.skip 에 'dimensions:end' 를 런타임으로 덧(앱 바이트 0) → #txt-ratio 가 보관함으로 · 음성 = 안 심으면 «ⓐ규음 13» 이 Design 자리(규칙 0) */
  const PLANT13 = async (page) => page.evaluate(async () => { const B = (await import('/js/dstd/bridge.js')).default; const e = (B.text?.byBlock || []).find((x) => x.sel === '.liner-block'); if (!e?.exc?.layout) return 'no liner entry'; (e.exc.layout.skip ||= []).push('dimensions:end'); return null; });
  for (const [nn, id, plant] of [['15', 'asset-img-fill-color-chips', null], ['13', 'txt-ratio', PLANT13]]) {   // 15 = 산 drop 꼴 · 13 = 심은 skip 꼴
    test(`ⓐ규양 ${nn} #${id}${plant ? ' (심은 skip)' : ''} — 규칙 무시·심음이면 빨`, async ({ page }) => {
      await boot(page, true);
      if (plant) expect(await plant(page), '[전제] skip 심음').toBeNull();
      const r = await openAndLocate(page, nn, '', [`[id^="${id}"]`]);
      expect(r.err, '상태 세움').toBeUndefined();
      const h = await heldByRule(page, nn, id);
      expect([h.rules.length > 0, h.held], `[전제] ${nn} #${id} 규칙·보관함 ${JSON.stringify(h)}`).toEqual([true, true]);
      expect(r.loc[0].where.includes('design'), `★규칙 무시 → 옛 «Design 탭 절 안» 빨이어야 ${JSON.stringify(r.loc[0].where)}`).toBe(false);
      const moved = await page.evaluate((id) => { const d = document.querySelector(`#panel-right [id^="${id}"]`)?.closest('[data-std-drop]'), to = [...document.querySelectorAll('#panel-right .prop-section[data-sec]')].find((c) => !['content', 'kind', 'special'].includes(c.dataset.sec) && !c.closest('.prop-std-drop')); if (!d || !to) return false; d.hidden = false; to.appendChild(d); return true; }, id);
      expect(moved, '[전제] 심을 Design 절').toBe(true);
      expect((await heldByRule(page, nn, id)).held, '★심음 — 보관함 밖이면 «보관함에만» 빨이어야').toBe(false);
    });
  }
});

test('ⓐ규음 13 #txt-ratio 안 심음 — 규칙 0 · 보관함 아님 · Design 탭 자리 [음성 · 심은 skip 이 뒤집는지]', async ({ page }) => {
  await boot(page, true);
  const r = await openAndLocate(page, '13', '', ['[id^="txt-ratio"]']);
  expect(r.err, '상태 세움').toBeUndefined();
  const h = await heldByRule(page, '13', 'txt-ratio');
  expect({ rules: h.rules.length, held: h.held, design: r.loc[0].where.includes('design') }, `[음성] ${JSON.stringify(h)} ${JSON.stringify(r.loc[0].where)}`).toEqual({ rules: 0, held: false, design: true });
});

test.describe('양성대조 — 깃발 끔 = 옛 자리', () => {
  test('ⓔ 깃발 끔 — 옮길 몫은 Design 절 · 32 그래프 7칸 Design', async ({ page }) => {
    test.setTimeout(240000);
    await boot(page, false);
    const notDesign = [];
    for (const [nn, id, cond = ''] of [...MOVE, ...GRAPH7.map(([c, i]) => ['32', i, c])]) {
      const r = await openAndLocate(page, nn, cond, [`[id^="${id}"]`]);
      if (r.err || !r.loc[0].where.includes('design')) notDesign.push(nn + ' #' + id + ' ' + JSON.stringify(r.loc?.[0]?.where));
    }
    expect(notDesign, '★깃발 끔 = 옛 Design 자리').toEqual([]);
  });
});

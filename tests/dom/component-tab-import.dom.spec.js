/* component-tab-import — Component 탭 import 재조립 시험(T 손 · PLAN-ctab-import-261225 ③ «시험» 덧)
 * 블럭 목록 = 카탈로그 절 문서 js/dstd/sections.js 의 section-component-*@main 전부(손 목록 0 · 문서가 늘면 시험도 늚)
 * 깃발 다 켬(dstdApply.FAMILY 전부 true · component-tab-catalog 와 같은 꼴)에서 블럭마다 셋:
 *   ⓘ 문서 = 절: 머리 줄 state 마다 앱 절(data-sec-state 같음 · Design 탭 아님) data-std-doc = 문서 id · 문서 줄 rid 마다 .prop-std .lrow[data-rid]
 *      (mod 줄 = .cat-mod[data-rid] · keepOld 줄 = 그 절 안 어딘가 #id 또는 [data-rid]) · .prop-std-rest 칸 0
 *   ⓛ 잃는 칸 0: 문서 줄 note 첫 #id 중 깃발 끔 패널에 있던 것 = 깃발 켬 패널의 탭 절 안
 *   ⓥ 값 반영: 문서 줄 차례로 첫 «고칠 수 있는 input/select» 가 문서 절 .prop-std 안에 있는 줄 → 바꿈 → 블럭 DOM·dataset 바뀜
 * 상태(SETUP): 기본 상태에 없는 칸(칸·줄·조각 고름 · 차트 꼴 등) = 블럭마다 세운 상태를 차례로 · 어느 상태에도 없는 줄/절 = «기본 상태에 없음 · 시험 못 함»(빨 아님 · 표지)
 *   근거 = component-tab-catalog COND·KID·NEST·IMGKID 꼴 + docs/goditor-api-reference.md + 문서 note 의 앱 파일 · 상태 손은 이름으로 고른 앱 함수 부름(페이지 CSP 가 문자열 eval 막음)
 * 깃발 끔 = 바탕 6ecb8848a 패널(휘발 거름) — 묶음마다 블럭 하나 · 픽스처 = CTI_WRITE=1 GD1001_ROOT=<6ecb8848a 판> 로 한 번 찍음
 * 37 인포 = Component 문서로 넣음(현빈 결정 · 지디 261226 · 카탈로그 1f21afb) — 다른 블럭과 같은 ⓘⓛⓥ 자
 * 양성대조: 문서 줄 rid 를 바꾼 사본으로 그리면 ⓘ 빨(rest ≥1 · lrow 없음) · 그린 뒤 lrow 하나 지우면 ⓘ 빨
 * 머리 줄 state 없는 절(29·55 열 · 34 · 43 sec-line) = ⓘ 에서 셈 밖(머리 이름만 있음 · 앱 절 짝 못 정함) — ⓛ 은 셈 */
const { test, expect } = require('@playwright/test');
const { bootApp, ORIGIN } = require('./_root-harness.js');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const SRC = fs.readFileSync(path.join(__dirname, '..', '..', 'js', 'dstd', 'sections.js'), 'utf8');
const SECTIONS = JSON.parse(SRC.slice(SRC.indexOf('{')).replace(/;\s*$/, ''));
/* 문서 머리 라벨 영어(엔진 apply.js:46 LBL · :273 kind 머리 절 이름 = LBL[title].en || 'Type' 과 같은 셈) */
const LSRC = fs.readFileSync(path.join(__dirname, '..', '..', 'js', 'dstd', 'labels.js'), 'utf8'), LABELS = JSON.parse(LSRC.slice(LSRC.indexOf('{')).replace(/;\s*$/, ''));
const LBL_EN = Object.fromEntries((LABELS.items || []).map((i) => [i.id, i.en]));
/* 별칭 블럭 — 55 듀오 = 29 그리드: window.addDuoBlock = addGridBlock(js/blocks/grid-block.js:4938) · 옛 .duo-block 은 읽을 때 .grid-block 로 승격(js/io/save-load.js:1326)
 * 앱 패널은 .grid-block 다리(js/dstd/bridge/chart.js:83 · 29 문서)만 탐 → 55 는 29 문서 id 로 잼 · 단 두 문서 줄이 같을 때만(다르면 제 id 로 잼 = 빨 · ⓐ별 이 따로 빨) · 지디 261226 GO
 * 71 본문 = 70 섹션: js/dstd/bridge/frame.js:120 byBlock «70,71» 한 덮개(compDoc section-component-70@main) → 71 은 70 문서 id 로 잼 · 같은 조건(줄 같을 때만 · ⓐ별 줄 같음 + 한 줄 다른 사본 = 빨) · 지디 261226 GO
 * 69m 다색 벡터 = 69 문서(카탈로그 34eb1a5 69m@dev38 = 69@dev38 줄 같음 · 앱 사본 b25df08d8 · 대성 270101) → 69 문서 id 로 잼 · 같은 조건(ⓐ별 69m 이 줄 같음을 잼 · 다르면 빨 · 사본 b25df08d8 전 나무에선 빨) · 지디 270101 GO */
const ALIAS = { '55': '29', '71': '70', '69m': '69' };
const rowSig = (id) => JSON.stringify((SECTIONS[id]?.rows || []).map((r) => [r.rid, r.kind || '', r.state || '', r.hold || '', !!r.mod]));
const DOCS = Object.keys(SECTIONS).filter((k) => /^section-component-.+@main$/.test(k)).map((id) => {
  const d = SECTIONS[id], nn = /^section-component-(.+)@main$/.exec(id)[1], parts = [];
  /* 같은 state 머리 여럿 = 한 몫(applyComp 가 state 로 합침 · a3e1af9d8) · state 없는 머리 = 따로 */
  let cur = null;
  for (const r of d.rows) {
    if (r.kind === 'sec') { cur = (r.state && parts.find((p) => p.state === r.state)) || null; if (!cur) parts.push(cur = { state: r.state || null, heads: [], rows: [] }); cur.heads.push(r.rid); if (r.state === 'kind' && !cur.kindAs) cur.kindAs = 'special:' + (LBL_EN[String(r.title || '').replace(/^@/, '')] || 'Type'); cur.dAdd ||= /덧 머리/.test(r.note || '') && /· D ·/.test(r.note || ''); continue; }
    /* 첫 #id = 글자로 시작 · 앞이 줄 머리나 빈칸(«01#0» 꼴 거름) · «-{color}» 꼴 = 앞 몫으로 [id^=] · «#id» 가 앱에선 class 인 줄 있음(icd-line-input · cmp-row-type · prop-cell-card) = id 또는 class */
    const m = /(?:^|\s)#([A-Za-z][\w-]*)/.exec(r.note || ''), x = m && m[1];
    cur?.rows.push({ rid: r.rid, id: x || null, q: x ? (x.endsWith('-') ? `:is([id^="${x}"], [class^="${x}"], [class*=" ${x}"])` : `:is([id="${x}"], [id^="${x}-"], .${x})`) : null, keep: /keepOld/.test(r.note || ''), hint: r.mol === 'mol-hint' ? Object.values(r.val || {}).filter((v) => typeof v === 'string' && v.trim()) : null, mod: !!r.mod, hold: r.hold || null, not: r.not || null, only: r.only || null });
  }
  const aid = ALIAS[nn] && `section-component-${ALIAS[nn]}@main`;
  return { id, pid: aid && rowSig(aid) === rowSig(id) ? aid : id, nn, fam: (/· (\w+) ·/.exec(d.ids.split('\n')[0]) || [])[1], parts };
});
/* 줄 규칙 = 앱 apply.js:69 onlyOk(블럭 하나) — not ∋ 블럭 · only ∌ 블럭 = 앱이 줄 안 그림(applyComp :210) → 기대도 «줄 없음»(09 lg-kind-group not 09 · 960b4ee92 sections.js) */
const rowOk = (r, nn) => (!r.only || r.only.includes(nn)) && !(r.not && r.not.includes(nn));
/* 장면 블럭 열쇠(지디 270101 · f8 ②) — 엔진 apply.js:68 blkOf·:70 onlyOk 그대로: 다리가 고른 항목 block(콤마 여럿) · 없으면 문서 번호 · not = 블럭이 모두 not 일 때만
 * 30 칸 고른 장면 = chart.js:167-168 block x:showTableCellProperties(compDoc 30) → not[30] 넷은 그 장면엔 그림(대성 산 화면 · 문서 손 0) */
const rowOkB = (r, bs) => (!r.only || r.only.some((b) => bs.includes(b))) && !(r.not && bs.length && bs.every((b) => r.not.includes(b)));
const FIX = process.env.CTI_FIX || path.join(__dirname, 'fixtures', 'cti-off-base-6ecb8848a.json');
const FIX_MD5 = '5c93545278a3d47f917bcad45f866cfc';   /* 8896 끔에서 다시 뜸 · 261230(GD1001_ROOT = 8896091fe 일회 일터 apply.js 아홉 false · CTI_WRITE · imac-탑-b-빨) · P5 214ea2e7b · P6 8dc1c7f1e·e13f08777 · 옛 0f16c6f7 = 바탕 6ecb8848a · 차 = f7 grade-in/cti-8896off-fulldiff.md(079e8423)와 줄 같음 */
/* 고정본 갈음(지디 261226 GO): 28 프레임 = 사용자 클릭 길 showFrameProperties(js/block-drag.js:1664 · 프레임 고름 갈래 전부) · openPanelForBlock 은 표 _PANEL_BY_CLASS 에 frame-block 없음(js/panel-dispatch.js:103)
 * 옛 고정본 ae333118(ee5e39dd1) = 28 을 Page 패널(viewBox 0 0 16 16 · prop-page.js:343)로 찍음 · 새 28 = Frame 패널(_FRAME_ICON viewBox 1.5 1.5 13 13 · efd22ac19 부터) — 앱 바이트 바뀜 0 */
const FIX_OLD = ['ee5e39dd1', 'ae333118674a4e7c02033af1d2f31ff9'];

/* 넣는 식 · 블럭 class — check-census STATES 꼴(같은 번호) · ng/ngc/annotation 만 따로 */
const ICON_SVG = "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'><circle cx='12' cy='12' r='10' fill='currentColor'/></svg>";   /* check-census.dom.spec.js:18 그대로(61 아이콘 스티커) */
const ADD = {
  '01': ["addTextBlock('h1')", 'text-block'], '02': ["addTextBlock('h2')", 'text-block'], '03': ["addTextBlock('h3')", 'text-block'],
  '04': ["addTextBlock('body')", 'text-block'], '05': ["addTextBlock('caption')", 'text-block'], '06': ["addTextBlock('label')", 'text-block'],
  '07': ["addTextBlock('bullet')", 'text-block'], '08': ['addBlankTextBlock()', 'text-block'], '09': ['addLabelGroupBlock()', 'label-group-block'],
  '10': ['addIconTextBlock()', 'icon-text-block'], '11': ["addSpeechBubbleBlock('left')", 'text-block'], '12': ['addQuoteBlock()', 'quote-block'],
  '13': ["addLinerBlock('arc-up')", 'text-block'], '19': ["addAssetBlock('logo')", 'asset-block'], '20': ['addIconCircleBlock()', 'icon-circle-block'],
  '21': ["addIconifyBlock('material-symbols:home', '', 64)", 'icon-block'], '22': ["addShapeBlock('rectangle')", 'shape-block'],
  '25': ["addShapeBlock('ellipse')", 'shape-block'], '27': ["addShapeBlock('star')", 'shape-block'], '28': ['addFrameBlock()', 'frame-block'],
  '29': ['addGridBlock()', 'grid-block'], '37': ['addInfographicBlock()', 'grid-block'], '30': ['addTableBlock()', 'table-block'], '31': ['addCanvasBlock()', 'canvas-block'],
  '32': ['addGraphBlock()', 'graph-block'], '33': ['addDividerBlock()', 'divider-block'], '34': ['addGapBlock(undefined,{asSibling:true})', 'gap-block'],
  '35': ['addStepBlock()', 'step-block'], '36': ['addChatBlock()', 'chat-block'], '38': ['addModalBlock()', 'modal-block'],
  '39': ['addBuzzBlock()', 'frame-block'], '41': ['addCertBlock()', 'cert-block'], '42': ['addSlideBlock()', 'slide-block'],
  '43': ['addComparisonBlock()', 'comparison-block'], '44': ['addLaurelBlock()', 'laurel-block'], '45': ['addBridgeBlock()', 'bridge-block'],
  '46': ['addRadialBlock()', 'radial-block'], '47': ['addBanner02Block()', 'banner02-block'], '48': ['addBannerBlock()', 'frame-block'],
  '50': ['addInnerCardBlock()', 'innercard-block'], '54': ['addQABlock()', 'qa-block'], '55': ['addDuoBlock()', 'grid-block'],   /* 54 = check-census :47 그대로(blk60 카탈로그에 54 문서 → «넣는 식 없음(54)» 3 빨 · 탑 261227) */ '57': ['addMockupBlock()', 'mockup-block'],
  '67': ['addGradientBlock()', 'gradient-block'], '68': ['addZoomBlock()', 'zoom-block'],
  /* U403 덧(탑 261227 · 카탈로그 d368305 에 69·69m 문서 들어옴 → «넣는 식 없음(69)») — 69 = check-census :54 그대로 · 69m = 두 색 벡터(_u403-s2.js:39 SVG2 · 여러 색 상태) */
  '69': ['addVectorBlock()', 'vector-block'], '69m': [`addVectorBlock('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><rect width="5" height="10" fill="#ff0000"/><rect x="5" width="5" height="10" fill="#0000ff"/></svg>')`, 'vector-block'],
  annotation: ['ANNOT', 'annotation-block'], ng: ['NG', 'frame-block'], ngc: ['NGC', 'frame-block'],
  /* 승격 덧(지디 261231 ⓑ · 미카사) — 새 두 문서 section-component-bannerFrame·slideCell@main = 칸·안쪽 틀 블럭 → 바깥을 넣고 openBlock 이 그 안을 고름(아래 «안쪽 고름») · 안쪽 배너 틀 = 48 배너 바로 아래 frame-block(다리 frame.js 안쪽 틀 sel .frame-block[data-banner-preset] > .frame-block) · 슬라이드 칸 = 42 cell 상태와 같은 고름 */
  bannerFrame: ['addBannerBlock()', 'frame-block'], slideCell: ['addSlideBlock()', 'slide-block'],
  /* 70 섹션(라벨 클릭) · 71 섹션(몸 클릭 · 같은 패널) = selectSection(editor.js:4658) · 74 = 유튜브 썸네일 섹션 addYoutubeThumbSection(block-factory.js:1666 · data-thumb="youtube" · 핀 484) */
  '70': ['SEC', 'section-block'], '71': ['SEC', 'section-block'], '74': ['YT', 'section-block'],
  /* U403 덧 — check-census STATES(ccc4cdb06 :27~29 · :33 · :49~53 · 73 = :56 SPECIAL) 넣는 식·class 그대로 · 앱 addAssetBlock(block-factory.js:907) · addShapeBlock(:3251) · addStickerBlock(blocks/sticker-block.js:875) */
  '14': ["addAssetBlock('standard')", 'asset-block'], '15': ["addAssetBlock('square')", 'asset-block'], '16': ["addAssetBlock('tall')", 'asset-block'],
  '17': ["addAssetBlock('wide')", 'asset-block'], '18': ["addAssetBlock('small')", 'asset-block'], '26': ["addShapeBlock('polygon')", 'shape-block'],
  '59': ['addStickerBlock()', 'sticker-block'], '60': ["addStickerBlock({shape:'text'})", 'sticker-block'],
  '61': [`addStickerBlock({shape:'icon',iconName:'mdi:circle',svg:"${ICON_SVG}",size:64})`, 'sticker-block'],
  '62': ["addStickerBlock({shape:'coin'})", 'sticker-block'], '63': ["addStickerBlock({shape:'highlightB'})", 'sticker-block'],
  '64': ["addStickerBlock({shape:'highlight'})", 'sticker-block'], '65': ["addStickerBlock({shape:'arrow'})", 'sticker-block'],
  '66': ["addStickerBlock({shape:'glow'})", 'sticker-block'],
  /* 73 마킹 = check-census 는 SPECIAL(도구 켜고 실마우스 찍기 · page.evaluate 안에선 못 씀) → 도구 찍기 _cntStamp(count-sticker-tool.js:481~501)와 같은 부름(CNT · openBlock 안) */
  '73': ['CNT', 'sticker-block'],
};

/* 블럭마다 덧 상태(기본 '' 다음 차례로) · ADDX = 그 상태만 넣는 식 바꿈 */
const GRID_ST = ['kid', 'div', 'img', 'gap', 'nest', 'rows2'];
/* 37 인포 = 그리드 상태 + pill(글 줄 bg = 알약 · prop-grid.js:3942 Pill fill · Radius 는 bg 있을 때만) — 37 머리 Content › Selected Line·Divider·Image·Nested Lines·Pill */
const SETUP = { '29': GRID_ST, '55': GRID_ST, '37': [...GRID_ST, 'pill'], '32': ['line', 'pair', 'pie', 'pieSel', 'radial', 'shape'], '43': ['cell', 'imgCell'], '31': ['card'], '46': ['item', 'centerImg'], '42': ['cell'], '09': ['item'], '19': ['collab'], '70': ['hid'], '71': ['hid'], '74': ['hid'], '69': ['pen'], '30': ['cell'] };
/* 승격 뒤 덧(지디 270101) — 69 pen = 펜 패스 노드 둘(prop-vector.js:44 hasPen ≥2 · 넣는 식 = 펜 확정 길 commitPenNodes · pen-tool.js:963) · 30 cell = 본문 첫 칸 고름(tblSelectRect · table-cell-select.js:74 → prop-table.js:324 칸 패널 = special:Cell)
 * 29·55 Type(kind) 절 = 상태 덧 없이 잼 — 앱 kind 띠는 없지만(prop-grid.js:3594 빈 몸 → _panel-frame.js:68 거름) 엔진이 문서 kind 머리를 special:Type 으로 지음(apply.js:273) → docCheck kind 갈음(대성 산 화면 · 지디 270101 · 옛 «못 엶» 보고 바로잡음) */
/* ⓥ 만 먼저 볼 상태 — 09 스타일 고름은 «고른 태그»에만 먹음(prop-label-group.js:222) = 사용자 길: 태그 누르고 고름 */
const VFIRST = { '09': ['item'] };
/* 손 단추가 있어야 반영되는 칸(값 = 만들기 매개 · 지디 261226 GO) — 사용자 길: 값 넣고 단추 누름 · actV 로 잼(새 모양 +1 · 꼴이 값을 따름 · 원 블럭 무변) */
const ACT = { 'shape-offset-d': '#shape-offset-apply' };
/* 반영 = 블럭이 아닌 패널 목록인 칸(지디 261226) — 21 분류 고름 = 프리셋 목록 바뀜(prop-iconify.js renderPresetGrid · 미카사3 «아이콘 프리셋 분류 고르면 목록 바뀜») */
/* ⓥ 건너는 칸 = 패널 보기만 바꾸는 칸(블럭·저장 값 바뀜 0) — grd-target = 패널이 고칠 대상 고름(prop-grid.js:4205 _grdScopeFilter + 패널 다시 그림 · 대성 산 화면 261231 ⓐ) */
const VSKIP = new Set(['grd-target']);
const VIEW = { 'icn-preset-cat': '#icn-preset-grid' };
/* 단추만 있는 문서 줄(input/select 0) — 사용자 길: 단추 누름 · 잼 = 그 단추 뜻(지디 261226 GO · 70·71·74 #sec-pin-hidden-row · js/props/prop-section.js:1326~1327)
 * peek = 숨은 블럭(sectionPin.hiddenBlocks)이 다 눈에 보임(잘린 아래쪽 점의 elementFromPoint = 그 블럭) · off = 핀 풀림 + 숨은 0 + #sec-pin-hidden-row 안 보임
 * 누르기 전엔 거짓이어야(안 누르면 그대로 = 빨 · 양성대조) · 차례 = peek 먼저(off 는 줄을 걷음) · 표에 없는 단추 = 빨(잴 법 없음) */
const BTN = { 'sec-pin-peek-btn': 'peek', 'sec-pin-off-btn': 'off' };
const btnOk = (page, how) => page.evaluate(async (how) => {
  await new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(res)));
  const P = window.sectionPin, sec = document.getElementById(window.__ctB), row = document.getElementById('sec-pin-hidden-row');
  const rowOn = !!row && row.getClientRects().length > 0, hb = P.hiddenBlocks(sec);
  if (how === 'off') return { ok: !P.isPinned(sec) && hb.length === 0 && !rowOn, pinned: P.isPinned(sec), hidden: hb.length, rowOn };
  const cut = P.cutY(sec, { evenPeek: true });
  const seen = hb.filter((b) => { b.scrollIntoView({ block: 'center' }); const r = b.getBoundingClientRect(), y = (Math.max(cut ?? r.top, r.top) + r.bottom) / 2, e = document.elementFromPoint(r.left + r.width / 2, y); return !!e && (e === b || b.contains(e)); }).length;
  return { ok: hb.length > 0 && seen === hb.length, hidden: hb.length, seen };
}, how);
/* 헤드리스 가짜 — 하네스 electronAPI(모든 부름 null · _root-harness.js:77) 위에 svgPresets.list «하나만» 갈음 · 다른 부름 = 하네스 그대로(null) · 앱 파일 손 0 */
const fakeList = (page, cats) => page.evaluate((cats) => { const nul = () => Promise.resolve(null), base = window.electronAPI; const sp = new Proxy({ list: async () => ({ ok: true, categories: cats }) }, { get: (t, k) => (k in t ? t[k] : nul) }); window.electronAPI = new Proxy({ svgPresets: sp }, { get: (t, k) => (k in t ? t[k] : base[k]) }); }, cats);
const PRESET_CATS = [{ name: 'CA', items: [{ name: 'a1', file: 'a1.svg' }] }, { name: 'CB', items: [{ name: 'b1', file: 'b1.svg' }, { name: 'b2', file: 'b2.svg' }] }];
const STUB = { '21': (page) => fakeList(page, PRESET_CATS) };
const ADDX = {
  '32': { line: "addGraphBlock({chartType:'line'})", pair: "addGraphBlock({chartType:'bar-pair'})", pie: "addGraphBlock({chartType:'pie'})", pieSel: "addGraphBlock({chartType:'pie'})", radial: "addGraphBlock({chartType:'radial'})" },
  '43': { imgCell: "addComparisonBlock({cols:[{title:'A',rows:[{type:'image',text:''},'b']},{title:'B',rows:['x','y']}]})" },
  '31': { card: "addCanvasBlock({cardMode:'simple',gridCols:2,gridRows:1})" },
  '69': { pen: "window.commitPenNodes([...document.querySelectorAll('.section-block')].pop(), [{x:20,y:20,type:'corner',hIn:null,hOut:null},{x:120,y:80,type:'corner',hIn:null,hOut:null}])" },
};
const statesOf = (nn) => ['', ...(SETUP[nn] || [])];

async function boot(page, on) {
  await page.setViewportSize({ width: 1440, height: 900 });
  await bootApp(page);
  await page.waitForFunction(() => typeof window.dstdApply === 'function', null, { timeout: 20000 });
  await setFlags(page, on);
}
const setFlags = (page, on) => page.evaluate((on) => { const F = window.dstdApply.FAMILY; Object.keys(F).forEach((k) => { F[k] = on; }); }, on);

/* 블럭 넣고 패널 엶 · 다시 엶 = reopen(page) */
async function openBlock(page, nn, st = '') {
  const [add0, cls] = ADD[nn] || [];
  if (!add0) return { err: `넣는 식 없음(${nn}) — ADD 표에 덧` };
  const add = ADDX[nn]?.[st] || add0;
  const viaAdd = !!ADDX[nn]?.[st];
  return page.evaluate(async ({ add, cls, st, nn, viaAdd }) => {
    const raf = () => new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(res)));
    window.deselectAll?.();
    const before = new Set(document.querySelectorAll('.' + cls));
    let b = null;
    try {
      window.addSection();
      const sec = [...document.querySelectorAll('.section-block')].pop();
      if (add === 'NG' || add === 'NGC') {
        window.selectSection(sec); sec.classList.add('selected');
        const r = window.addFrameGrid({ cols: 2, rows: 2 });
        const host = r instanceof Element ? r : document.getElementById(r) || [...document.querySelectorAll('.frame-block[data-layout="grid"]')].find((e) => !before.has(e));
        b = add === 'NG' ? host : host && [...host.children].find((k) => window.isFrameGridCell(k));
      } else if (add === 'SEC') { b = sec;
      } else if (add === 'YT') { b = window.addYoutubeThumbSection();
      } else if (add === 'ANNOT') {
        b = window.makeAnnotationBlock({ points: [[20, 20], [160, 90]], text: 'CTI' }); sec.appendChild(b);
      } else if (add === 'CNT') {
        const C = window.CountSticker, inh = C.inheritFrom(sec), k = C.nextOrdinal(sec);
        b = window.makeStickerBlock({ ...inh, x: 40, y: 40, count: k, text: inh.countStyle === 'icon' ? '' : C.label(inh.countStart + k - 1, inh.countStyle) }); sec.appendChild(b); window.bindStickerSelect?.(b);
      } else (0, eval)(add);
    } catch (e) { return { err: '넣기 던짐: ' + String(e.stack).split('\n').slice(0, 3).join(' | ') }; }
    /* 새 것 중 맨 바깥(frame-block 만: 버즈·배너 = 안쪽 frame-block 도 새로 생김 · 마지막 것 = 안쪽 칸 · 글 = 마지막 것(바깥 = 감싼 글 틀)) */
    /* frame-block = 섹션 기본 글 틀(data-text-frame · 늦게 생김) 뺌 */
    for (let k = 0; k < 200 && !b; k++) { const nw = [...document.querySelectorAll('.' + cls)].filter((e) => !before.has(e)); const nf = nw.filter((e) => e.dataset.textFrame !== 'true'); b = cls === 'frame-block' ? nf.find((e) => !nf.some((o) => o !== e && o.contains(e))) || null : nw.pop() || null; if (!b) await new Promise((r) => setTimeout(r, 50)); }
    if (!b) return { err: '블럭 없음 ' + cls };
    /* 안쪽 고름(승격 덧 ⓑ) — 문서가 칸·안쪽 틀 블럭인 것 · 바깥 블럭에서 그 안을 고름(42 cell 상태 :179 꼴) */
    if (nn === 'bannerFrame') { b = b.querySelector(':scope > .frame-block'); if (!b) return { err: '안쪽 배너 틀 없음' }; }
    if (nn === 'slideCell') { b = b.querySelector('.frame-block[data-sld-cell="1"]'); if (!b) return { err: '슬라이드 칸 없음' }; }
    /* 상태 손 — 이름으로 고름(문자열 eval 0) */
    const PNG1 = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
    let addr = null, pre = null, clicks = [], open1 = null, once = [];
    try {
      const L0 = { r: 0, c: 0, lineIndex: 0 };
      if (st === 'kid') { window.addGridChild(b, 'body'); addr = { r: 0, c: 0, li: 0 }; }
      else if (st === 'div') { window.updateGridBlock(b.id, { patchCell: { ...L0, type: 'divider' } }); addr = { r: 0, c: 0, li: 0 }; }
      else if (st === 'img') { window.updateGridBlock(b.id, { patchCell: { ...L0, type: 'image', imgSrc: PNG1 } }); addr = { r: 0, c: 0, li: 0 }; }
      else if (st === 'gap') { window.updateGridBlock(b.id, { patchCell: { ...L0, type: 'gap' } }); addr = { r: 0, c: 0, li: 0 }; }
      else if (st === 'nest') { window.updateGridBlock(b.id, { patchCell: { ...L0, type: 'duo', gap: 8, valign: 'top', cols: [{ width: 50, lines: [{ type: 'body', text: 'a' }] }, { width: 50, lines: [{ type: 'body', text: 'b' }, { type: 'body', text: 'c' }] }] } }); addr = { r: 0, c: 0, li: 0, np: '0.0' }; }
      else if (st === 'rows2') window.updateGridBlock(b.id, { rows: [{ height: 'auto' }, { height: 'auto' }] });
      else if (st === 'pill') { window.updateGridBlock(b.id, { patchCell: { ...L0, bg: '#ff8800' } }); addr = { r: 0, c: 0, li: 0 }; }
      else if (st === 'pieSel') pre = (x) => { x.classList.add('selected'); window.grbPieSelect(x, 0); };
      else if (st === 'shape') { const P = window.GRAPH_SHAPE.GRAPH_SHAPE_PRESETS; const f = Array.isArray(P) ? P[0] : Object.keys(P)[0]; b.dataset.barShape = typeof f === 'string' ? f : (f.value || f.id || f.key || f[0]); }
      else if (st === 'cell' && nn === '43' || st === 'imgCell') pre = (x) => { x.classList.add('selected'); window.cmpSetSelCells(x, [{ colIdx: 0, rowIdx: 0 }]); };
      else if (st === 'cell' && nn === '30') pre = (x) => { x.classList.add('selected'); window.tblSelectRect(x, 0, 0, 0, 0); };   /* 30 본문 첫 칸 = 사용자 칸 누름(table-cell-select.js applyRect · 다시 엶마다 고름 · deselectAll 뒤) */
      else if (st === 'card') pre = (x) => { x.classList.add('selected'); window.cvbCardSelect(x, [0]); };
      else if (st === 'item' && nn === '46') pre = (x) => { x._rdlLastHit = 0; };
      else if (st === 'centerImg') clicks = ['#rdl-center-image'];
      else if (st === 'item' && nn === '09') open1 = (x) => window.showLabelGroupProperties(x, x.querySelector('.label-item'));   /* 캔버스 태그 누름 = block-drag.js:2212 */
      else if (st === 'collab' && nn === '19') once = ['#asset-collab-toggle'];
      /* 숨은 블럭 줄(#sec-pin-hidden-row) = 핀 켬 + 자르는 선 밑 블럭 있을 때만 보임(section-pin.js:211) — 사용자 길: 글 블럭 셋 넣고 패널 «높이» 칸에 작은 값(setHeight = 그 칸 손 · 하한 minH) */
      else if (st === 'hid') { window.selectSection(b); for (let i = 0; i < 3; i++) window.addTextBlock('body'); window.sectionPin.setHeight(b, 1); await raf(); }   /* 콜라보 켬(한 번 · 다시 엶에 또 누르면 꺼짐) */
      else if (st === 'cell' && nn === '42') { b = b.querySelector('.frame-block[data-sld-cell="1"]'); if (!b) return { err: '슬라이드 칸 없음' }; }
      else if (st && !viaAdd) return { err: '모르는 상태 ' + st };   /* ADDX 로만 세우는 상태(32 line·pair·pie·radial) = 넣는 식이 곧 상태 */
    } catch (e) { return { err: `상태 ${st} 던짐: ` + String(e.message).slice(0, 160) }; }
    if (!b.id) b.id = 'cti_' + Math.random().toString(36).slice(2, 9);
    window.__ctB = b.id;
    window.__ctOpen = async () => {
      const x = document.getElementById(window.__ctB);
      window.deselectAll?.();
      if (pre) pre(x);
      /* 프레임 = showFrameProperties(openPanelForBlock 은 프레임 절 없는 패널 · 탐침 261225) */
      if (open1) open1(x);
      else if (x.matches('.section-block')) window.selectSection(x);
      else if (x.matches('.frame-block')) { x.classList.add('selected'); window._activeFrame = x; window.showFrameProperties(x); }
      else if (addr && x.matches('.grid-block')) window.showGridProperties(x, addr);
      else window.openPanelForBlock(x);
      await raf(); await raf();
      for (const q of clicks) { document.querySelector('#panel-right ' + q)?.click(); await raf(); }
    };
    await raf(); await window.__ctOpen();
    for (const q of once) { document.querySelector('#panel-right ' + q)?.click(); await raf(); await raf(); }
    const n = document.querySelectorAll('#panel-right .prop-section[data-sec]').length;
    return n ? { id: b.id } : { err: '패널 절 0' };
  }, { add, cls, st, nn, viaAdd });
}
const reopen = (page) => page.evaluate(() => window.__ctOpen());

/* ⓘ 판 — 블럭 문서의 state 절마다 표(양성대조도 같은 함수) */
/* 다리 skip 줄(apply.js:139 row.remove · 다리 파일 ent.exc[state].skip + exceptions.js 묶음 skip · mergeX 꼴) = lrow 기대에서 뺌 · 단 그 줄 칸(note 첫 #id 또는 rid 앱 요소)이 같은 절 안에 서야(없으면 빨) · 칸을 못 대는 줄 = 안 뺌(lrow 없음 빨 그대로) · 지디 261231 */
const skipOf = (page) => page.evaluate(async () => {
  const b = document.getElementById(window.__ctB), { FAMILY, FAMILY_SEL } = await import('/js/dstd/apply.js'), { BRIDGE } = await import('/js/dstd/bridge.js'), EXC = (await import('/js/dstd/exceptions.js')).default;
  const fam = Object.keys(FAMILY).find((f) => FAMILY[f] && FAMILY_SEL[f].some((q) => b?.matches?.(q)));
  const ent = (BRIDGE[fam]?.byBlock || []).find((e) => e.sel && b?.matches?.(e.sel) && (!e.when || e.when(b)));   /* apply.js pick 꼴 */
  const out = {};
  for (const st of Object.keys(ent?.exc || {})) { const e = ent.exc[st] || {}; out[st] = [...(EXC.blocks?.[fam]?.[st]?.skip || []).filter((k) => !(e.unskip || []).includes(k)), ...(e.skip || [])]; }
  return out;
});
const bsOf = async (page, nn) => (await page.evaluate(async () => {
  const b = document.getElementById(window.__ctB), { FAMILY, FAMILY_SEL } = await import('/js/dstd/apply.js'), { BRIDGE } = await import('/js/dstd/bridge.js');
  const fam = Object.keys(FAMILY).find((f) => FAMILY[f] && FAMILY_SEL[f].some((q) => b?.matches?.(q)));
  const ent = (BRIDGE[fam]?.byBlock || []).find((e) => e.sel && b?.matches?.(e.sel) && (!e.when || e.when(b)));   /* apply.js pick 꼴 · skipOf 와 같음 */
  return ent?.block ? String(ent.block).split(',') : null;
})) || [nn];
const docCheck = async (page, doc) => page.evaluate(({ doc, skip, bs }) => {
  const secs = [...document.querySelectorAll('#panel-right .prop-section[data-sec-state]')].filter((s) => s.dataset.secTab !== 'design');
  return doc.parts.filter((p) => p.state).map((p) => {
    /* kind 머리인데 앱에 kind 띠 없음(29·55·69m·ngc) = 엔진이 문서 머리를 «special:<머리 라벨 영어>» 절로 지음(apply.js:238 compBody · :273) → 그 이름 + data-std-comp-sec(엔진이 지은 표) + data-std-doc=이 문서 셋 다 맞는 절만 같은 절(아무 special 아님 · 지디 270101 · 대성 산 화면) · kind 이름 절이 있으면 이 길 안 탐 */
    const hit0 = secs.filter((s) => s.dataset.secState === p.state);
    const hit = hit0.length || p.state !== 'kind' || !p.kindAs ? hit0 : secs.filter((s) => s.dataset.secState === p.kindAs && 'stdCompSec' in s.dataset && s.dataset.stdDoc === doc.pid), s = hit[0];
    if (!s) return { state: p.state, fail: ['절 없음'] };
    const fail = [];
    if (hit.length > 1) fail.push(`같은 state 절 ${hit.length}`);
    if (s.dataset.stdDoc !== doc.pid) fail.push(`data-std-doc=${s.dataset.stdDoc ?? '없음'}`);
    const q = (v) => `[data-rid="${CSS.escape(v)}"]`;
    for (const r of p.rows) {
      if ((r.only && !r.only.some((b) => bs.includes(b))) || (r.not && bs.length && bs.every((b) => r.not.includes(b)))) { if (s.querySelector(`.prop-std .lrow${q(r.rid)}`)) fail.push(`not ${r.rid} 인데 lrow 있음`); continue; }   // rowOk 와 같은 판(page 안 사본)
      /* hold = 판으로 Design 에 둔 줄 — 이 Component 절 안엔 줄도 칸도 0 */
      if (r.hold) { if (s.querySelector(q(r.rid)) || (r.q && s.querySelector(r.q))) fail.push(`hold:${r.hold} ${r.rid} 가 Component 절 안`); continue; }
      if (r.keep) { if (!(r.q && s.querySelector(r.q)) && !s.querySelector(q(r.rid))) fail.push(`keepOld ${r.rid} 절 안 없음`); continue; }
      if ((skip[p.state] || []).includes(r.rid)) {
        const x = (v) => `:is([id="${CSS.escape(v)}"], [id^="${CSS.escape(v)}-"], .${CSS.escape(v)})`, cq = r.q || x(r.rid);
        if (s.querySelector(cq)) continue;
        /* 글만 줄(mol-hint · 누르는 칸 0 · 43 cmp-col1-head «Column 2 ★») = 그 줄 글(val 글자째)이 같은 절 안에 보임(innerText · 글 없으면 빨 · 그 꼴 아닌 줄 손 0 · 대성 (가) · 지디 261231) */
        if (!r.q && r.hint?.length && r.hint.every((t) => s.innerText.includes(t))) continue;
        if (r.q) { fail.push(`skip ${r.rid} 칸 절 안 없음`); continue; }
      }
      if (!s.querySelector(`.prop-std .lrow${q(r.rid)}` + (r.mod ? `, .prop-std .cat-mod${q(r.rid)}` : ''))) fail.push(`lrow ${r.rid} 없음`);
    }
    const restN = [...s.querySelectorAll('.prop-std-rest')].reduce((n, e) => n + e.children.length, 0);
    if (restN) fail.push(`rest ${restN}: ` + [...s.querySelectorAll('.prop-std-rest > *')].map((e) => e.id || e.querySelector('[id]')?.id || e.className).slice(0, 4).join(','));
    return { state: p.state, fail };
  });
}, { doc, skip: await skipOf(page), bs: await bsOf(page, doc.nn) });
const fails = (res) => res.flatMap((r) => r.fail.map((f) => `«${r.state}» ${f}`));

/* 상태 D 덧 머리(머리 note «덧 머리 · … · D ·») — 그 머리 줄 칸이 패널 어디엔가 있으면 절도 있어야(없으면 빨 «칸은 있는데 절 없음») · 칸도 없으면 셈 밖(30 그림 줄 0 등)
 * 칸 = 줄 note 첫 #id(q) · id 없는 칸 = DQ(앱 글 꼴 · 다리 선택자와 따로 — 다리 열쇠가 깨져도 칸은 잡힘) · 47 퇴행(8a01ccbed · special:Typography 절 안 생김)을 셈 밖으로 넘겼던 눈먼 자리 막음 */
const DQ = { 'bn2-line-name-tag': ['.prop-field-label', '#\\d+\\s*$'] };   /* 47 줄 이름표 «<역할> #n»(id 없음 · prop-banner02.js:227) */
const dHas = (page, rows) => page.evaluate(({ rows, DQ }) => rows.some((r) => { const d = DQ[r.rid]; if (d) return [...document.querySelectorAll('#panel-right ' + d[0])].some((e) => new RegExp(d[1]).test(e.textContent.trim())); return !!(r.q && document.querySelector('#panel-right ' + r.q)); }), { rows, DQ });

/* 첫 #id 들(선택자 q) — 패널 어디(any) · 탭 절 안(sec) · Design 탭 절 안(design = Component 절 아님 · tabOf 꼴) */
const idsWhere = (page, qs) => page.evaluate((qs) => qs.map((q) => {
  const all = [...document.querySelectorAll('#panel-right ' + q)];
  const comp = (c) => c.dataset.secTab !== 'design' && (['content', 'kind', 'special'].includes(c.dataset.sec) || /^(content|kind|special:)/.test(c.dataset.secState || ''));
  return { q, any: all.length > 0, sec: all.some((e) => e.closest('.prop-section[data-sec]')), design: all.some((e) => { const c = e.closest('.prop-section[data-sec]'); return c && !comp(c); }) };
}), qs);

/* 깃발 끔 패널 — 휘발 거름(옛 catalog ⓕ37 과 같은 꼴) */
/* 블럭 id = <꼴>_<5>_<7> (tb_8zlrs_8o6dyfn · 만들 때마다 다름) · <꼴>_<6>(lrb_irly40 · 44 월계 머리 · b2 찾음 · 'lrb_' + 무작위 6) */
const offSnap = (page) => page.evaluate(() => document.querySelector('#panel-right .panel-body').outerHTML.replace(/\b[a-z]+_[a-z0-9]{5}_[a-z0-9]{5,}\b/g, 'id#').replace(/\b[a-z]{2,5}_[a-z0-9]{6}\b/g, 'id#').replace(/asm-p\d+/g, 'asm-p#').replace(/\b(grd|sec|row|blk|cti)_[A-Za-z0-9_-]+/g, '$1_#').replace(/ data-copy-id="[^"]*"/g, '').replace(/\d{5,}/g, '#').replace(/ data-[a-z-]*(seed|time|ts|nonce|uid|rand)[a-z-]*="[^"]*"/g, ''));

/* ⓥ 고를 칸 — 문서 줄 차례(hold·keepOld 뺌) · 그 줄이 문서 절(data-std-doc) .prop-std 안 · 켜진 select 또는 글·숫자 input */
const pickV = (page, doc) => page.evaluate(({ doc, ACT, VIEW, VSKIP }) => {
  document.querySelector('#panel-right .prop-panel-tabs [data-rp-tab="component"]')?.click();
  document.querySelectorAll('[data-cti-poke]').forEach((x) => x.removeAttribute('data-cti-poke'));
  const live = (x) => x.getClientRects().length > 0 && !x.matches(':disabled, [readonly]') && !x.closest('[aria-disabled="true"], [data-disabled], [data-std-dim]');
  const secs = [...document.querySelectorAll('#panel-right .prop-section[data-std-doc]')].filter((s) => s.dataset.stdDoc === doc.pid);
  if (!secs.length) return { err: `data-std-doc=${doc.pid} 절 0(안 이음)` };
  for (const r of doc.parts.flatMap((p) => p.rows)) {
    if (r.hold || r.keep) continue;
    for (const s of secs) {
      const row = s.querySelector(`.prop-std [data-rid="${CSS.escape(r.rid)}"]`);
      if (!row) continue;
      /* 말 칸 = textarea(36 chb-text-input) */
      const x = [...row.querySelectorAll('select, textarea, input:is([type=text], [type=number], [type=search], :not([type]))')].find((e) => live(e) && !VSKIP.includes(e.id));
      if (!x) continue;
      x.setAttribute('data-cti-poke', '1');
      const how = x.matches('select') ? 'select' : /^\d+(?:\s*:\s*\d+)+$/.test(x.value) ? 'ratio' : /hex/.test(x.id) || /^#?[0-9a-f]{6}$/i.test(x.value) ? 'hex' : x.type === 'number' || /^-?[\d.]+$/.test(x.value) ? 'num' : 'text';
      return { rid: r.rid, how, id: x.id || x.className, val: x.value ?? '', idx: x.selectedIndex ?? -1, n: x.options ? x.options.length : 0, max: x.max ?? '', act: ACT[x.id] || '', view: VIEW[x.id] || '' };
    }
  }
  for (const r of doc.parts.flatMap((p) => p.rows)) {
    if (r.hold || r.keep) continue;
    for (const s of secs) {
      const row = s.querySelector(`.prop-std [data-rid="${CSS.escape(r.rid)}"]`);
      if (!row || row.querySelector('select, textarea, input')) continue;
      const bs = [...row.querySelectorAll('button')].filter(live);
      if (bs.length) return { rid: r.rid, btn: bs.map((b) => b.id || b.className) };
    }
  }
  return { err: '문서 줄에 고칠 input/select 0 · 단추만 있는 줄의 누를 단추 0' + (document.querySelector('#panel-right .prop-panel-tabs [data-rp-tab="component"]')?.disabled ? ' · Component 탭 꺼짐(disabled)' : '') };
}, { doc, ACT, VIEW, VSKIP: [...VSKIP] });
async function pokeV(page, k) {
  const snap = () => page.evaluate((view) => { if (view) return document.querySelector('#panel-right ' + view)?.innerHTML ?? ''; const b = document.getElementById(window.__ctB); if (!b) return ''; const r = b.getBoundingClientRect(); return b.outerHTML + '|' + JSON.stringify({ ...b.dataset }) + '|' + Math.round(r.width) + 'x' + Math.round(r.height); }, k.view);
  const s0 = await snap();
  /* 확인 대화상자(48 배너 프리셋 바꿈 confirm · js/props/prop-frame.js:769) = 사용자가 «계속» 누른 길 · Playwright 기본 = 취소 */
  const ok = (d) => d.accept();
  page.once('dialog', ok);
  const c = page.locator('[data-cti-poke]').first();
  await c.scrollIntoViewIfNeeded();
  /* Tab = 포커스 자리에(칸이 input 으로 패널을 다시 그리면 옛 칸 locator 가 사라짐 · 19 콜라보 개수) */
  if (k.how === 'select') await c.selectOption({ index: (k.idx + 1) % k.n });
  else if (k.how === 'hex') { await c.fill(/^#?12AB34$/i.test(k.val) ? '34AB12' : '12AB34'); await page.keyboard.press('Tab'); }
  else if (k.how === 'num') { const v = parseFloat(k.val) || 0; await c.fill(String(k.max !== '' && v + 7 > parseFloat(k.max) ? v - 7 : v + 7)); await page.keyboard.press('Tab'); }
  /* 비율 칸(«1:1» 꼴 · grd-col-ratio · ss-grid-ratio) = 앱이 꼴 아닌 글을 버림 → 같은 칸 수의 다른 비율(첫 수 +1) */
  else if (k.how === 'ratio') { const n = k.val.split(':').map((v) => parseInt(v, 10)); n[0] += 1; await c.fill(n.join(':')); await page.keyboard.press('Tab'); }
  else { await c.fill(k.val === 'CTI' ? 'CTJ' : 'CTI'); await page.keyboard.press('Tab'); }
  await expect.poll(snap, { timeout: 2500 }).not.toBe(s0).catch(() => {});
  page.off('dialog', ok);
  return { changed: (await snap()) !== s0 };
}

/* ACT 칸 한 번 — val(null = 칸 안 건드림 · 기본값) 넣고 단추 누름
 * 재는 법: applyOffsetPath 는 원 블럭을 두고 사본 c 를 섹션에 넣음 · c 꼴 = offset 만큼 줄이거나 늘린 상자(js/offset-path.js · c.dataset.width/height = box.w/h) → 꼴 = 새 블럭 폭×높이(+dataset)
 * 원 블럭 무변 = class 뺀 속성 + 안 HTML 같음(고름은 새 모양으로 옮겨 가 selected 만 바뀜) */
async function actV(page, k, val) {
  await page.evaluate(() => {
    document.querySelector('#panel-right .prop-panel-tabs [data-rp-tab="component"]')?.click();   /* 다시 엶 뒤 탭 = Design 일 수 있음(pickV 와 같은 손) */
    const b = document.getElementById(window.__ctB), sec = b.closest('.section-block');
    const sig = (e) => [...e.attributes].filter((a) => a.name !== 'class').map((a) => a.name + '=' + a.value).sort().join('|') + '|' + [...e.classList].filter((c) => c !== 'selected').sort().join(' ') + '|' + e.innerHTML;
    window.__ctAct = { before: new Set(sec.querySelectorAll('.shape-block')), o0: sig(b), sig };
  });
  const c = page.locator('#panel-right #' + k.id);
  if (val !== null) { await c.fill(String(val)); await page.keyboard.press('Tab'); }
  await page.locator('#panel-right ' + k.act).click();
  await page.evaluate(() => new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(res))));
  return page.evaluate(() => {
    const { before, o0, sig } = window.__ctAct, b = document.getElementById(window.__ctB), sec = b.closest('.section-block');
    const nw = [...sec.querySelectorAll('.shape-block')].filter((e) => !before.has(e));
    const geo = nw.map((e) => { const r = e.getBoundingClientRect(); return `${Math.round(r.width)}x${Math.round(r.height)}/${e.dataset.width ?? ''}x${e.dataset.height ?? ''}`; }).join(',');
    nw.forEach((e) => e.remove());
    return { n: nw.length, geo, same: sig(b) === o0 };
  });
}

/* 탭 꺼짐 블럭(지디 270101 GO · 대성 산 화면) — 69m 다색 벡터 = 펜 없음 → 앱 Component 절 0 · 탭 disabled
 * ⓘ·ⓥ = 건너뜀(«시험 못 함» · «data-std-doc 절 0») 대신 «탭 꺼짐 · 그 문서 절(data-std-doc = 이 문서) 0 · 문서 칸(줄 note 첫 #id) Component 절 안 0» 단언 — 칸 하나라도 서면 빨 · 탭이 켜지면 빨(판 다시)
 * 양성대조 ⓘ양off: 같은 장면에 문서 첫 #id 칸 하나를 content 절로 심으면 칸 0 단언이 잡음 */
const TABOFF = new Set(['69m']);
const offComp = (page, doc) => page.evaluate(({ pid, id, qs }) => {
  const t = document.querySelector('#panel-right .prop-panel-tabs [data-rp-tab="component"]');
  const comp = (c) => c.dataset.secTab !== 'design' && (['content', 'kind', 'special'].includes(c.dataset.sec) || /^(content|kind|special:)/.test(c.dataset.secState || ''));   /* idsWhere comp 와 같은 판 */
  const secs = [...document.querySelectorAll('#panel-right .prop-section[data-std-doc]')].filter((s) => s.dataset.stdDoc === pid || s.dataset.stdDoc === id).length;
  const cells = qs.filter((q) => [...document.querySelectorAll('#panel-right ' + q)].some((e) => { const c = e.closest('.prop-section[data-sec]'); return !!c && comp(c); }));
  return { dis: !!t && (t.disabled || t.getAttribute('aria-disabled') === 'true'), secs, cells };
}, { pid: doc.pid, id: doc.id, qs: [...new Set(doc.parts.flatMap((p) => p.rows.map((r) => r.q)).filter(Boolean))] });
async function offJudge(page, doc) {
  const o = await openBlock(page, doc.nn, '');
  expect(o.err, `[상태] ${doc.nn} 기본 패널 엶`).toBeUndefined();
  const r = await offComp(page, doc);
  expect([r.dis, r.secs, r.cells], `★${doc.nn} 탭 꺼짐 · ${doc.pid} 문서 절 0 · 문서 칸 Component 절 안 0 ${JSON.stringify(r)}`).toEqual([true, 0, []]);
}

test.describe('Component 탭 import — 문서 = 절 (기대 빨: B 묶음 들어오기 전)', () => {
  for (const doc of DOCS) {
    const ids = [...new Set(doc.parts.flatMap((p) => p.rows.map((r) => r.q)).filter(Boolean))];
    const holds = doc.parts.flatMap((p) => p.rows.filter((r) => r.hold === 'design'));
    const UNT = '기본 상태에 없음 · 시험 못 함';
    test(`ⓘ ${doc.nn} — state 절마다 data-std-doc · lrow 다 · rest 0(절마다 그 절이 있는 첫 상태)`, async ({ page }) => {
      test.setTimeout(30000 + 15000 * statesOf(doc.nn).length);
      await boot(page, true);
      if (TABOFF.has(doc.nn)) return offJudge(page, doc);   /* 탭 꺼짐 블럭 = 건너뜀 아닌 «절 0 · 칸 0» 초(지디 270101) */
      const st = doc.parts.filter((p) => p.state);
      expect(st.length, `[문서] ${doc.id} 머리 줄 state 있음(없으면 셈 밖 · 문서 고칠 몫)`).toBeGreaterThan(0);
      const got = {}, seen = {};
      for (const S of statesOf(doc.nn)) {
        if (st.every((p) => got[p.state])) break;
        const o = await openBlock(page, doc.nn, S);
        expect(o.err, `[상태] ${doc.nn} «${S || '기본'}» 패널 엶`).toBeUndefined();
        for (const r of await docCheck(page, doc)) if (!got[r.state] && r.fail[0] !== '절 없음') got[r.state] = { ...r, S };
        for (const p of st) if (p.dAdd && !got[p.state] && !seen[p.state] && await dHas(page, p.rows)) seen[p.state] = S || '기본';
      }
      const dMiss = st.filter((p) => p.dAdd && !got[p.state] && seen[p.state]).map((p) => `«${p.state}@${seen[p.state]}» 칸은 있는데 절 없음(D 덧 머리)`);
      const unt = st.filter((p) => !got[p.state] && !seen[p.state]).map((p) => p.state);
      if (unt.length) test.info().annotations.push({ type: UNT, description: `${doc.nn} 절 ${unt.join(' · ')}(상태 ${statesOf(doc.nn).map((x) => x || '기본').join('·')})` });
      if (unt.length === st.length) test.skip(true, `${doc.nn} state 절 다 ${UNT}`);
      expect([...fails(Object.values(got).map((r) => ({ ...r, state: r.state + (r.S ? '@' + r.S : '') }))), ...dMiss], `★${doc.nn} ${doc.id}`).toEqual([]);
    });
    test(`ⓛ ${doc.nn} — 잃는 칸 0(끔 패널에 있던 첫 id = 켬 탭 절 안) · hold = 켬 Design 절 안(상태마다)`, async ({ page }) => {
      test.setTimeout(30000 + 20000 * statesOf(doc.nn).length);
      await boot(page, false);
      const seen = new Set(), lost = new Set(), holdSeen = new Set(), holdBad = new Set(), notBad = new Set();
      const hq = holds.map((r) => r.q || `[data-rid="${r.rid}"]`);
      for (const S of statesOf(doc.nn)) {
        await setFlags(page, false);
        const o = await openBlock(page, doc.nn, S);
        expect(o.err, `[상태] ${doc.nn} «${S || '기본'}» 패널 엶`).toBeUndefined();
        const off = await idsWhere(page, ids);
        await setFlags(page, true); await reopen(page);
        const on = await idsWhere(page, ids);
        const bs = await bsOf(page, doc.nn), nq = new Set(doc.parts.flatMap((p) => p.rows.filter((r) => !rowOkB(r, bs)).map((r) => r.q)).filter(Boolean));   /* 그 장면 블럭으로 셈(옛 = 문서 번호 하나 · 30 칸 장면 빨 뿌리) */
        off.forEach((x, i) => { if (x.any || on[i].any) seen.add(x.q); if (nq.has(x.q)) { if (on[i].sec) notBad.add(`${x.q}@${S || '기본'}`); return; } if (x.any && !on[i].sec) lost.add(`${x.q}@${S || '기본'}`); });
        if (hq.length) (await idsWhere(page, hq)).forEach((x) => { if (x.any) { holdSeen.add(x.q); if (!x.design) holdBad.add(`${x.q}@${S || '기본'}`); } });
      }
      const none = ids.filter((q) => !seen.has(q)), holdNone = hq.filter((q) => !holdSeen.has(q));
      if (none.length || holdNone.length) test.info().annotations.push({ type: UNT, description: `${doc.nn} id ${none.length}${holdNone.length ? ' · hold ' + holdNone.length : ''}: ${[...none, ...holdNone].join(' ')}` });
      if (!seen.size && !holdSeen.size) test.skip(true, `${doc.nn} 문서 id 다 ${UNT}`);
      expect.soft([...holdBad], `★${doc.nn} hold:'design' 줄 = 켬 패널 Design 절 안(그 칸이 있는 상태)`).toEqual([]);
      expect.soft([...notBad], `★${doc.nn} 문서 not 줄 칸 = 켬 탭 절 밖(앱 보관함)`).toEqual([]);
      expect([...lost], `★${doc.nn} 잃은 칸(끔엔 있고 켬 탭 절엔 없음)`).toEqual([]);
    });
    test(`ⓥ ${doc.nn} — 문서 줄 차례 첫 고칠 칸(input/select) 바꿈 = 블럭 반영`, async ({ page }) => {
      test.setTimeout(30000 + 15000 * statesOf(doc.nn).length);
      await boot(page, true);
      if (TABOFF.has(doc.nn)) return offJudge(page, doc);   /* 탭 꺼짐 블럭 = 고칠 칸 없음이 옳음 → «절 0 · 칸 0» 초(지디 270101) */
      if (STUB[doc.nn]) await STUB[doc.nn](page);
      let k = null, kb;
      for (const S of [...new Set([...(VFIRST[doc.nn] || []), ...statesOf(doc.nn)])]) {
        const o = await openBlock(page, doc.nn, S);
        expect(o.err, `[상태] ${doc.nn} «${S || '기본'}» 패널 엶`).toBeUndefined();
        k = { ...(await pickV(page, doc)), S };
        if (!k.err && !k.btn) break;
        if (k.btn && kb === undefined) kb = S;
      }
      /* 단추 줄 = 어느 상태에도 고칠 칸이 없을 때만(19 = collab 상태 input 먼저) */
      if ((k.err || k.btn) && kb !== undefined) { await openBlock(page, doc.nn, kb); k = { ...(await pickV(page, doc)), S: kb }; }
      expect(k.err, `★${doc.nn} 바꿀 칸(상태 ${statesOf(doc.nn).map((x) => x || '기본').join('·')})`).toBeUndefined();
      if (k.act) {
        /* 값 하나(기본 +7 · 상한 넘으면 −7)로 만듦 → 다시 엶(원 블럭) → 기본값 그대로 만듦 = 양성대조(꼴 달라야) */
        const v = parseFloat(k.val) || 0, v1 = k.max !== '' && v + 7 > parseFloat(k.max) ? v - 7 : v + 7;
        const r1 = await actV(page, k, v1);
        expect([r1.n, r1.same], `★${doc.nn} ${k.id}=${v1} 만들기 → 새 모양 1 · 원 블럭 무변 ${JSON.stringify(r1)}`).toEqual([1, true]);
        await reopen(page);
        const r2 = await actV(page, k, null);
        expect([r2.n, r2.same], `[양성대조 전제] 기본값 ${k.val} 만들기 → 새 모양 1 · 원 블럭 무변 ${JSON.stringify(r2)}`).toEqual([1, true]);
        console.log(`[ctv act ${doc.nn}] ${k.id}=${v1} → ${r1.geo} · 기본 ${k.val} → ${r2.geo}`);
        expect(r1.geo === r2.geo, `★${doc.nn} 새 모양 꼴이 넣은 값을 따름(${v1}: ${r1.geo} · 기본 ${k.val}: ${r2.geo})`).toBe(false);
        return;
      }
      if (k.btn) {
        expect(k.btn.filter((id) => !BTN[id]), `★${doc.nn} 단추 줄 ${k.rid} — 잴 법 없는 단추`).toEqual([]);
        for (const id of Object.keys(BTN).filter((x) => k.btn.includes(x))) {
          const r0 = await btnOk(page, BTN[id]);
          expect(r0.ok, `[양성대조] ${doc.nn} #${id} 안 누르면 그대로 ${JSON.stringify(r0)}`).toBe(false);
          await page.click('#panel-right #' + id);
          const r1 = await btnOk(page, BTN[id]);
          console.log(`[ctv btn ${doc.nn}@${k.S || '기본'}] #${id} ${JSON.stringify(r0)} → ${JSON.stringify(r1)}`);
          expect(r1.ok, `★${doc.nn} #${id} 누름 → ${BTN[id]} ${JSON.stringify(r1)}`).toBe(true);
        }
        return;
      }
      const r = await pokeV(page, k);
      expect(r.changed, `★${doc.nn} 값 바꿈 → 블럭 반영 ${JSON.stringify(k)}`).toBe(true);
      /* 대상 고르개 되돌림(지디 261231 · 대성 산 화면: dry14 = All cells 또는 칸 누름 뒤 #grd-target 스스로 잠김 «Locked: target is …» → Grid block 못 돌아옴) — 블럭 패널에 #grd-target 있을 때만 */
      if (await page.locator('#panel-right #grd-target').count()) {
        const tgt = () => page.evaluate(() => { document.querySelector('#panel-right .prop-panel-tabs [data-rp-tab="component"]')?.click(); const t = document.querySelector('#panel-right #grd-target'); return t ? { v: t.value, dis: t.disabled || t.getAttribute('aria-disabled') === 'true', why: t.title || '' } : { v: null }; });
        await reopen(page);
        await tgt(); await page.locator('#panel-right #grd-target').selectOption('all');
        const t1 = await tgt();
        await page.evaluate(() => window.showGridProperties(document.getElementById(window.__ctB), { r: 0, c: 0, li: 0 }));   /* 캔버스 칸 누름 길(block-drag.js:570 _gridBeginEdit) */
        const t2 = await tgt();
        if (!t2.dis) await page.locator('#panel-right #grd-target').selectOption('block');
        const t3 = await tgt();
        expect([t1.dis, t2.dis, t3.v, t3.dis], `★${doc.nn} Target all → 칸 누름 → Grid block 되돌림(잠김 0) ${JSON.stringify([t1, t2, t3])}`).toEqual([false, false, 'block', false]);
      }
    });
  }
});

/* 빨 글에 붙일 첫 다른 자리 앞뒤(단언 대상 아님 · 보여 주기만) — 앞뒤 글자 수 = DIFF_CTX(fixed-window-census W1: 숫자 창 대신 이름 둔 한 자리) */
const DIFF_CTX = { before: 60, after: 80 };
/* 보여 주기 글 자르기 · 단언 아님 */
const diffAt = (nn, a, b) => { let k = 0; while (k < a.length && a[k] === b[k]) k++; const cut = (x) => x.slice(Math.max(0, k - DIFF_CTX.before), k + DIFF_CTX.after); return `${nn} @${k} «${cut(a)}» ↔ «${cut(b)}»`; };
/* 깃발 끔 = 바탕 6ecb8848a — 묶음마다 문서 차례 첫 블럭(chart 첫 = 29 · 37 거름 걷음: 37 = Component 문서 · 지디 261226) */
/* ★기대 바뀜(탑 261227 · 지디 «ⓔ 고정본 낡음 고침»): 묶음 첫 블럭을 카탈로그에서 뽑으면 카탈로그가 바뀔 때(d368305 · asset 첫 = 14 · sticker 첫 = 59) 고정본에 없는 블럭을 «» 와 견줘 빨 → 고정본이 뜬 블럭으로 못 박음 */
const SAMPLE_NN = ['01', '19', '22', '28', '29', '31', 'annotation'];   /* = cti-off-base-6ecb8848a.json 열쇠 */
const SAMPLE = SAMPLE_NN.map((nn) => DOCS.find((d) => d.nn === nn) || { nn, fam: '?' });
test.describe('Component 탭 import — 깃발 끔 = 바탕', () => {
  test(`ⓔ 끔 패널 = 바탕 6ecb8848a(묶음마다 하나: ${SAMPLE.map((d) => d.fam + ' ' + d.nn).join(' · ')})`, async ({ page }) => {
    test.setTimeout(120000);
    await boot(page, false);
    const got = {};
    for (const d of SAMPLE) { const o = await openBlock(page, d.nn); expect(o.err, `[상태] ${d.nn}`).toBeUndefined(); got[d.nn] = await offSnap(page); }
    if (process.env.CTI_WRITE) { const s = JSON.stringify(got, null, 1); fs.writeFileSync(FIX, s); console.log('[ⓔ 픽스처 씀] md5 ' + crypto.createHash('md5').update(s).digest('hex') + ' · ROOT ' + (process.env.GD1001_ROOT || '머리')); return; }
    const raw = fs.readFileSync(FIX, 'utf8');
    expect(crypto.createHash('md5').update(raw).digest('hex'), '[픽스처] md5 박은 값과 같음').toBe(FIX_MD5);
    const base = JSON.parse(raw);
    const diff = SAMPLE.filter((d) => got[d.nn] !== base[d.nn]).map((d) => diffAt(d.nn, got[d.nn], base[d.nn] || ''));
    expect(diff, '★깃발 끔 패널(거른 뒤) = 바탕').toEqual([]);
  });
});

/* ⓔ양 — 옛 고정본(ee5e39dd1 · ae333118 · 28 = Page 패널)으로 대조하면 28 빨 · 지금 고정본 28 = 지금 끔 28 */
test('ⓔ양 옛 고정본 ae333118 으로 돌리면 28 빨', async ({ page }) => {
  const old = require('child_process').execFileSync('git', ['show', `${FIX_OLD[0]}:tests/dom/fixtures/cti-off-base-6ecb8848a.json`], { cwd: path.join(__dirname, '..', '..'), maxBuffer: 1 << 26 }).toString('utf8');
  expect(crypto.createHash('md5').update(old).digest('hex'), '[전제] 옛 고정본 md5').toBe(FIX_OLD[1]);
  await boot(page, false);
  const o = await openBlock(page, '28');
  expect(o.err, '[상태] 28').toBeUndefined();
  const got = await offSnap(page);
  expect(got, '[전제] 지금 고정본 28 = 끔 28').toBe(JSON.parse(fs.readFileSync(FIX, 'utf8'))['28']);
  expect(got === JSON.parse(old)['28'], '★옛 고정본 28 과 같으면 ⓔ 가 28 바뀜을 못 잡음').toBe(false);
});

/* ⓘ양D — D 덧 머리 절의 다리 열쇠를 깬 꼴 심으면 «칸은 있는데 절 없음» 빨(applyComp 덧 절 = 다리 칸이 패널에 있을 때만 지음)
 * 겨눔 = 70 special:Layout(머리 56490ab46·승격 dry14 둘 다 D 덧 머리 · 다리 frame.js SECTION_COMP sec-pin-hidden-row · 칸 = hid 상태 #sec-pin-hidden-row)
 * 옛 겨눔 47 special:Typography = 승격 문서가 그 절 걷음(dry14 · 다리 열쇠도 걷음) → 옮김(지디 261231 · 양성 대조 남김) */
test('ⓘ양D 70 Layout 다리 열쇠 깬 꼴 심으면 «칸은 있는데 절 없음»', async ({ page }) => {
  test.setTimeout(30000 + 15000 * statesOf('70').length);
  const doc = DOCS.find((d) => d.nn === '70'), p = doc.parts.find((x) => x.state === 'special:Layout');
  expect(p && p.dAdd, '[전제] 70 special:Layout = D 덧 머리').toBe(true);
  await boot(page, true);
  const n = await page.evaluate(async () => {
    const B = (await import('/js/dstd/bridge/frame.js')).default, seen = new Set(); let n = 0;
    const walk = (o) => { if (!o || typeof o !== 'object' || seen.has(o)) return; seen.add(o);
      const T = o['special:Layout']; if (T && typeof T['sec-pin-hidden-row'] === 'string') { T['sec-pin-hidden-row'] = 'cti-gone-sec-pin-hidden-row'; n++; }
      Object.values(o).forEach(walk); };
    walk(B); return n;
  });
  expect(n, '[심음] 다리 열쇠 갈음 ≥1').toBeGreaterThan(0);
  let got = false, has = false;
  for (const S of statesOf('70')) {
    const o = await openBlock(page, '70', S);
    expect(o.err, `[상태] 70 «${S || '기본'}»`).toBeUndefined();
    if ((await docCheck(page, doc)).some((r) => r.state === p.state && r.fail[0] !== '절 없음')) got = true;
    if (await dHas(page, p.rows)) has = true;
  }
  expect([has, got], '★심은 판 = 숨은 블럭 칸 있음 · special:Layout 절 없음(ⓘ 가 빨로 잡는 꼴)').toEqual([true, false]);
});

/* ⓘ양skip — 다리 skip 뺌(docCheck skipOf)의 양성 대조 둘(지디 261231) · 43 = card 다리 .comparison-block */
test('ⓘ양skip① 43 다리 skip 덧(cmp-col-add) + 그 칸 지움 → «skip 칸 절 안 없음» 빨', async ({ page }) => {
  const doc = DOCS.find((d) => d.nn === '43');
  await boot(page, true);
  const n = await page.evaluate(async () => {
    const { BRIDGE } = await import('/js/dstd/bridge.js'), e = (BRIDGE.card?.byBlock || []).find((x) => x.sel === '.comparison-block');
    if (!e) return 0; e.exc ||= {}; e.exc.content ||= {}; e.exc.content.skip = [...(e.exc.content.skip || []), 'cmp-col-add']; return 1;
  });
  expect(n, '[심음] card 다리 .comparison-block content skip 덧').toBe(1);
  const o = await openBlock(page, '43');
  expect(o.err, '[상태] 43').toBeUndefined();
  const f0 = fails(await docCheck(page, doc)).filter((x) => x.includes('cmp-col-add'));
  const k = await page.evaluate(() => { const e = [...document.querySelectorAll('#panel-right #cmp-col-add')]; e.forEach((x) => x.remove()); return e.length; });
  const f1 = fails(await docCheck(page, doc)).filter((x) => x.includes('cmp-col-add'));
  /* f0 의 «rest 1: cmp-col-add» = skip 덧의 꼴(apply.js:139 줄만 걷음 · 앱 칸은 옛 몸에 남아 rest) — 대조는 skip 뺌 글만 셈 */
  const SK = '«content» skip cmp-col-add 칸 절 안 없음';
  expect([f0.includes(SK), f0.some((x) => x.includes('lrow cmp-col-add 없음')), k > 0, f1.includes(SK)], `★skip 줄 칸 있음 = skip·lrow 빨 0 · 칸 지우면 skip 빨 ${JSON.stringify([f0, f1])}`).toEqual([false, false, true, true]);
});
test('ⓘ양skip② 43 Column Colors skip 줄 칸(cmp-c0HdBg) 덩이에서 지움 → 빨', async ({ page }) => {
  const doc = DOCS.find((d) => d.nn === '43');
  await boot(page, true);
  const o = await openBlock(page, '43');
  expect(o.err, '[상태] 43').toBeUndefined();
  const sk = await skipOf(page);
  test.skip(!(sk['special:Column Colors'] || []).includes('cmp-c0HdBg'), '이 판 다리에 43 Column Colors skip cmp-c0HdBg 없음(승격 전 다리)');
  const f0 = fails(await docCheck(page, doc)).filter((x) => x.includes('cmp-c0HdBg'));
  const k = await page.evaluate(() => { const e = [...document.querySelectorAll('#panel-right [id^="cmp-c0HdBg-"]')]; e.forEach((x) => x.remove()); return e.length; });
  const f1 = fails(await docCheck(page, doc)).filter((x) => x.includes('cmp-c0HdBg'));
  expect([f0, k > 0, f1.length > 0], `★칸 있음 = 빨 0 · 덩이에서 지우면 빨 ${JSON.stringify(f1)}`).toEqual([[], true, true]);
});

test('ⓘ양skip③ 43 글만 skip 줄(cmp-col1-head «Column 2 ★») 글 지움 → 빨', async ({ page }) => {
  const doc = DOCS.find((d) => d.nn === '43'), r = doc.parts.flatMap((p) => p.rows).find((x) => x.rid === 'cmp-col1-head');
  await boot(page, true);
  const o = await openBlock(page, '43');
  expect(o.err, '[상태] 43').toBeUndefined();
  test.skip(!((await skipOf(page)).content || []).includes('cmp-col1-head'), '이 판 다리에 43 content skip cmp-col1-head 없음(승격 전 다리)');
  expect(r?.hint?.length > 0, '[전제] cmp-col1-head = 글만 줄(mol-hint · val 글)').toBe(true);
  const f0 = fails(await docCheck(page, doc)).filter((x) => x.includes('cmp-col1-head'));
  const k = await page.evaluate((t) => { let n = 0; const w = document.createTreeWalker(document.querySelector('#panel-right'), NodeFilter.SHOW_TEXT); for (let x; (x = w.nextNode());) if (x.data.includes(t)) { x.data = x.data.replaceAll(t, ''); n++; } return n; }, r.hint[0]);
  const f1 = fails(await docCheck(page, doc)).filter((x) => x.includes('cmp-col1-head'));
  expect([f0, k > 0, f1.length > 0], `★글 있음 = 빨 0 · 글 지우면 빨 ${JSON.stringify(f1)}`).toEqual([[], true, true]);
});
/* ⓘ양kind — 29 Type 절(엔진 지은 special:Type) = 위 kind 갈음이 정말 그 절을 재는지 · grd-target 줄 지우면 «kind» lrow 빨(지디 270101) */
test('ⓘ양kind 29 kind 머리 = 엔진 special:Type 절 · grd-target 줄 지움 → 빨', async ({ page }) => {
  const doc = DOCS.find((d) => d.nn === '29'), p = doc.parts.find((x) => x.state === 'kind');
  expect([!!p, p?.kindAs, p?.rows.some((r) => r.rid === 'grd-target')], '[전제] 29 문서 kind 머리 = Type · grd-target 줄').toEqual([true, 'special:Type', true]);
  await boot(page, true);
  const o = await openBlock(page, '29');
  expect(o.err, '[상태] 29').toBeUndefined();
  const sh = await page.evaluate((pid) => { const s = [...document.querySelectorAll('#panel-right .prop-section[data-sec-state]')]; return { kind: s.filter((x) => x.dataset.secState === 'kind').length, comp: s.filter((x) => x.dataset.secState === 'special:Type' && 'stdCompSec' in x.dataset && x.dataset.stdDoc === pid).length }; }, doc.pid);
  test.skip(sh.kind > 0, '이 판 앱에 29 kind 이름 절 있음(갈음 길 안 탐)');
  expect(sh.comp, '[전제] 엔진 지은 special:Type 절(data-std-comp-sec · data-std-doc) 하나').toBe(1);
  const k0 = fails(await docCheck(page, doc)).filter((x) => x.startsWith('«kind»'));
  const n = await page.evaluate(() => { const r = document.querySelectorAll('#panel-right .prop-section[data-sec-state="special:Type"][data-std-comp-sec] .prop-std .lrow[data-rid="grd-target"]'); r.forEach((x) => x.remove()); return r.length; });
  const k1 = fails(await docCheck(page, doc)).filter((x) => x.startsWith('«kind»'));
  expect([k0.includes('«kind» 절 없음'), n > 0, k1.includes('«kind» lrow grd-target 없음')], `★kind 갈음 = 그 절 잼 · 줄 지우면 빨 ${JSON.stringify({ k0, k1 })}`).toEqual([false, true, true]);
});
/* ⓢ 섹션 탭(지디 261226 · 사용자 눈 기준) — ① 숨은 블럭 있음(hid) → 섹션 패널 Component 탭 켜짐 + 눌러 #sec-pin-hidden-row 보임 · ② 숨은 블럭 0(기본) → Component 빈 절 0
 * 빈 절 = Component 절(Design 아닌 content·kind·special) 몸 안에 보일 칸(input·select·textarea·button·라벨·값 글)이 하나도 없음(절 몸까지 조상 display:none 이면 안 보임으로 셈)
 * ② 자(지디 261226 GO · 사용자 눈): 탭 켜짐 → 눌러 연 뒤 «보이는»(getClientRects>0) Component 절 중 빈 절 0 / 탭 꺼짐 → disabled 단언 + 눌러도(force) Component 로 안 바뀜 + 보이는 Component 절 0
 * 양성대조 ⓢ양: 고침 전 바탕 2ca6ac7e9 의 js/props/_panel-frame.js · js/dstd/apply.js 를 git show 로 심고 다시 띄우면 ① 빨(탭 disabled) */
const tabOf = (page) => page.evaluate(() => { const t = document.querySelector('#panel-right .prop-panel-tabs [data-rp-tab="component"]'); return { has: !!t, dis: !!t && (t.disabled || t.getAttribute('aria-disabled') === 'true'), vis: !!t && t.getClientRects().length > 0 }; });
const rowSeen = (page) => page.evaluate(async () => { await new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(res))); const r = document.getElementById('sec-pin-hidden-row'); return !!r && r.getClientRects().length > 0; });
const emptyComp = (page) => page.evaluate(async () => {
  await new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(res)));
  const comp = (c) => c.dataset.secTab !== 'design' && (['content', 'kind', 'special'].includes(c.dataset.sec) || /^(content|kind|special:)/.test(c.dataset.secState || ''));
  const vis = [...document.querySelectorAll('#panel-right .prop-section[data-sec]')].filter(comp).filter((s) => s.getClientRects().length > 0);
  return { vis: vis.map((s) => s.dataset.secState || s.dataset.sec), empty: vis.filter((s) => {
    const body = s.querySelector(':scope > .prop-sec-body') || s;
    return ![...body.querySelectorAll('input, select, textarea, button, .prop-field-label, .prop-label, .prop-value-text')].some((e) => { for (let x = e; x && x !== body; x = x.parentElement) if (getComputedStyle(x).display === 'none' || x.hidden) return false; return true; });
  }).map((s) => s.dataset.secState || s.dataset.sec) };
});
const TAB_C = '#panel-right .prop-panel-tabs [data-rp-tab="component"]';
async function judge2(page) {
  const t = await tabOf(page);
  if (!t.has) return { t, err: 'Component 탭 없음' };
  if (!t.dis) { await page.click(TAB_C); return { t, way: 'on', ...(await emptyComp(page)) }; }
  await page.click(TAB_C, { force: true });
  const on = await page.evaluate((q) => { const b = document.querySelector(q); return b.classList.contains('active') || b.getAttribute('aria-selected') === 'true'; }, TAB_C);
  return { t, way: 'off', on, ...(await emptyComp(page)) };
}
async function secTab(page, nn) {
  const o = await openBlock(page, nn, 'hid');
  expect(o.err, `[상태] ${nn} hid`).toBeUndefined();
  const t = await tabOf(page);
  if (t.has && !t.dis && t.vis) await page.click('#panel-right .prop-panel-tabs [data-rp-tab="component"]');
  return { ...t, row: await rowSeen(page) };
}
for (const nn of ['70', '71', '74']) {
  test(`ⓢ① ${nn} 숨은 블럭 있음 — 섹션 Component 탭 켜짐 · 누르면 숨은 블럭 줄 보임`, async ({ page }) => {
    await boot(page, true);
    const r = await secTab(page, nn);
    expect([r.has, r.vis, r.dis, r.row], `★${nn} hid — 탭 있음·보임·disabled 아님·줄 보임 ${JSON.stringify(r)}`).toEqual([true, true, false, true]);
  });
  test(`ⓢ② ${nn} 숨은 블럭 0 — Component 빈 절 0`, async ({ page }) => {
    await boot(page, true);
    const o = await openBlock(page, nn, '');
    expect(o.err, `[상태] ${nn} 기본`).toBeUndefined();
    const r = await judge2(page);
    expect(r.err, `★${nn} 기본 ${JSON.stringify(r)}`).toBeUndefined();
    if (r.way === 'on') expect(r.empty, `★${nn} 기본 · 탭 켜짐 — 보이는 Component 빈 절 ${JSON.stringify(r)}`).toEqual([]);
    else expect([r.t.dis, r.on, r.vis], `★${nn} 기본 · 탭 꺼짐 — disabled · 눌러도 안 바뀜 · 보이는 Component 절 0 ${JSON.stringify(r)}`).toEqual([true, false, []]);
  });
}
test('ⓢ양② 70 숨은 0 — special:Layout 절 display:none 걷고 탭 켜면 보이는 빈 절 1(ⓢ② 빨 꼴)', async ({ page }) => {
  await boot(page, true);
  const o = await openBlock(page, '70', '');
  expect(o.err, '[상태] 70 기본').toBeUndefined();
  const n = await page.evaluate((q) => { const s = [...document.querySelectorAll('#panel-right .prop-section[data-sec-state="special:Layout"]')]; s.forEach((x) => x.style.removeProperty('display')); const b = document.querySelector(q); if (b) { b.disabled = false; b.removeAttribute('aria-disabled'); } return s.length; }, TAB_C);
  expect(n, '[심음] special:Layout 절 ≥1').toBeGreaterThan(0);
  const r = await judge2(page);
  console.log(`[ⓢ양②] ${JSON.stringify(r)}`);
  expect([r.way, r.empty.length], `[양성대조] 탭 켜짐 길 · 보이는 빈 절 1 ${JSON.stringify(r)}`).toEqual(['on', 1]);
});
test('ⓢ양 고침 전 2ca6ac7e9 의 _panel-frame.js·apply.js 심으면 ⓢ① 70 빨(탭 disabled)', async ({ page }) => {
  const OLD = '2ca6ac7e9', git = (f) => require('child_process').execFileSync('git', ['show', `${OLD}:${f}`], { cwd: path.join(__dirname, '..', '..'), maxBuffer: 1 << 26 }).toString('utf8');
  const old = { '/js/props/_panel-frame.js': git('js/props/_panel-frame.js'), '/js/dstd/apply.js': git('js/dstd/apply.js') };
  await boot(page, true);
  /* 하네스 route 뒤에 건 route 가 앞섬 → 다시 띄우면 두 파일만 옛 판 */
  await page.route(`${ORIGIN}/**`, (r) => { const b = old[new URL(r.request().url()).pathname]; return b === undefined ? r.fallback() : r.fulfill({ contentType: 'text/javascript', body: b }); });
  await page.reload();
  await page.waitForFunction(() => typeof window.dstdApply === 'function', null, { timeout: 20000 });
  await setFlags(page, true);
  const planted = await page.evaluate(async (p) => (await (await fetch(p)).text()).length, '/js/dstd/apply.js');
  expect(planted, '[심음] apply.js = 옛 판 바이트').toBe(old['/js/dstd/apply.js'].length);
  const r = await secTab(page, '70');
  expect([r.has, r.dis], `[양성대조] 옛 판 70 hid — 탭 disabled(ⓢ① 빨) ${JSON.stringify(r)}`).toEqual([true, true]);
});

/* ⓐ별 — 별칭 블럭 문서 줄 = 본 문서 줄(다르면 별칭 판 무효 → 빨) · 양성대조: 줄 하나 rid 바꾼 사본은 다름 */
for (const [a, b] of Object.entries(ALIAS)) {
  test(`ⓐ별 ${a} 문서 줄 = ${b} 문서 줄(별칭 판 전제) · 한 줄 바꾸면 다름`, () => {
    const ia = `section-component-${a}@main`, ib = `section-component-${b}@main`;
    expect(rowSig(ia), `★${a}·${b} 줄 같음`).toBe(rowSig(ib));
    expect(DOCS.find((d) => d.nn === a).pid, `★${a} 는 ${b} 문서 id 로 잼`).toBe(ib);
    const keep = SECTIONS[ia];
    try { SECTIONS[ia] = { ...keep, rows: keep.rows.map((r, i) => (i === 1 ? { ...r, rid: r.rid + '-cti' } : r)) }; expect(rowSig(ia) === rowSig(ib), '양성대조 — 한 줄 바꾼 사본 = 다름').toBe(false); } finally { SECTIONS[ia] = keep; }
  });
}

/* ⓘ양off — 탭 꺼짐 블럭 장면에 문서 첫 #id 칸을 content 절로 하나 심으면 «칸 0» 단언이 잡음(빨 꼴) · 헛초 아님(지디 270101 GO) */
for (const nn of TABOFF) {
  test(`ⓘ양off ${nn} 탭 꺼짐 장면에 content 칸 하나 심으면 칸 0 단언 빨`, async ({ page }) => {
    const doc = DOCS.find((d) => d.nn === nn);
    await boot(page, true);
    const o = await openBlock(page, nn, '');
    expect(o.err, `[상태] ${nn} 기본`).toBeUndefined();
    const r0 = await offComp(page, doc);
    expect([r0.dis, r0.secs, r0.cells], `[전제] ${nn} 탭 꺼짐 · 절 0 · 칸 0 ${JSON.stringify(r0)}`).toEqual([true, 0, []]);
    const id = doc.parts.flatMap((p) => p.rows).find((r) => r.id)?.id;
    expect(id, `[심음] ${doc.pid} 문서 첫 #id`).toBeTruthy();
    await page.evaluate((id) => { const s = document.createElement('div'); s.className = 'prop-section'; s.dataset.sec = 'content'; s.dataset.secState = 'content'; s.dataset.ctiPlant = '1'; const c = document.createElement('input'); c.id = id; s.appendChild(c); document.querySelector('#panel-right .panel-body').appendChild(s); }, id);
    const r1 = await offComp(page, doc);
    console.log(`[ⓘ양off ${nn}] #${id} ${JSON.stringify(r1)}`);
    expect([r1.dis, r1.secs, r1.cells.length], `[양성대조] 심은 #${id} = 칸 1(ⓘ·ⓥ ${nn} 단언 빨 꼴) ${JSON.stringify(r1)}`).toEqual([true, 0, 1]);
  });
}

/* ⓥ양 21 — 가짜 목록 분류가 하나뿐이면 고름이 안 바뀜 = 목록 그대로(빨) · 두 분류 판이 헛초 아님 */
test('ⓥ양 21 분류 하나뿐인 가짜 = 고름 바뀜 0(목록 그대로)', async ({ page }) => {
  const doc = DOCS.find((d) => d.nn === '21');
  await boot(page, true);
  await fakeList(page, PRESET_CATS.slice(0, 1));
  const o = await openBlock(page, '21');
  expect(o.err, '[상태] 21').toBeUndefined();
  const k = await pickV(page, doc);
  expect([k.id, k.n], '[전제] 고를 칸 = 분류 하나').toEqual(['icn-preset-cat', 1]);
  expect((await pokeV(page, k)).changed, '★분류 하나뿐 = 목록 안 바뀜').toBe(false);
});

/* 양성대조 — ⓘ 판이 빨이 되는지(01 = A0 증명 블럭 · 이은 블럭 하나 있어야 뜻 있음) */
test.describe('Component 탭 import — 양성대조', () => {
  const doc = DOCS.find((d) => d.nn === '01');
  test('ⓟ1 문서 줄 rid 바꾼 사본으로 그림 → ⓘ 빨(lrow 없음 · rest ≥1) · 되돌리면 초', async ({ page }) => {
    await boot(page, true);
    const o = await openBlock(page, '01');
    expect(o.err, '[상태] 01').toBeUndefined();
    expect(fails(await docCheck(page, doc)), '[전제] 01 ⓘ 초(이은 블럭)').toEqual([]);
    const row = doc.parts.find((p) => p.state).rows[0];
    await page.evaluate(async ({ id, rid }) => {
      const S = (await import('/js/dstd/sections.js')).default;
      window.__ctiDoc = S[id];
      S[id] = { ...S[id], rows: S[id].rows.map((r) => (r.rid === rid ? { ...r, rid: 'cti-pc-gone' } : r)) };
    }, { id: doc.id, rid: row.rid });
    await reopen(page);
    const f = fails(await docCheck(page, doc));
    await page.evaluate(async (id) => { (await import('/js/dstd/sections.js')).default[id] = window.__ctiDoc; }, doc.id);
    expect(f.some((x) => x.includes(`lrow ${row.rid} 없음`)), `★심음 — lrow 빨 ${JSON.stringify(f)}`).toBe(true);
    expect(f.some((x) => /rest [1-9]/.test(x)), `★심음 — rest 빨 ${JSON.stringify(f)}`).toBe(true);
    await reopen(page);
    expect(fails(await docCheck(page, doc)), '되돌림 뒤 초').toEqual([]);
  });
  test('ⓟ4 ⓔ 거름 — 심은 lrb_abc123 · tb_8zlrs_8o6dyfn = 가려짐', async ({ page }) => {
    await boot(page, false);
    const o = await openBlock(page, '01');
    expect(o.err, '[상태] 01').toBeUndefined();
    await page.evaluate(() => { const z = document.createElement('span'); z.id = 'lrb_abc123'; z.title = 'tb_8zlrs_8o6dyfn'; document.querySelector('#panel-right .panel-body').appendChild(z); });
    const h = await offSnap(page);
    expect([h.includes('lrb_abc123'), h.includes('tb_8zlrs_8o6dyfn'), h.includes('<span id="id#" title="id#">')], '★심은 휘발 id 둘 다 가려짐').toEqual([false, false, true]);
  });
  /* ⓘ양not — 문서 not 규칙 기대의 양성대조(not 줄 있는 문서마다 · 960b4ee92 = 09 lg-kind-group): not 지운 사본으로 ⓘ → «lrow <rid> 없음» 빨 · 그 칸은 켬 탭 절 밖 */
  for (const nd of DOCS.filter((d) => d.parts.some((p) => p.rows.some((r) => !rowOk(r, d.nn))))) {
    test(`ⓘ양not ${nd.nn} — not 무시하면 ⓘ 빨 · 칸 = 탭 절 밖`, async ({ page }) => {
      test.setTimeout(30000 + 15000 * statesOf(nd.nn).length);
      await boot(page, true);
      const nots = nd.parts.flatMap((p) => p.rows.filter((r) => !rowOk(r, nd.nn)).map((r) => ({ ...r, state: p.state })));
      const rawDoc = { ...nd, parts: nd.parts.map((p) => ({ ...p, rows: p.rows.map((r) => ({ ...r, not: null, only: null })) })) };
      /* not 줄 든 절마다 그 절이 있는 첫 상태에서 잼(ⓘ 와 같은 상태 차례 · 30 Column Colors·Cell·Layout = 칸 고른 상태) */
      const want = new Set(nots.map((r) => r.state)), got = {}, noNot = {};
      for (const S of statesOf(nd.nn)) {
        if ([...want].every((st) => got[st] || noNot[st])) break;
        const o = await openBlock(page, nd.nn, S);
        expect(o.err, `[상태] ${nd.nn} «${S || '기본'}»`).toBeUndefined();
        const rl = await docCheck(page, nd), rw = await docCheck(page, rawDoc);
        const bs = await bsOf(page, nd.nn);
        for (const st of want) {
          const a = rl.find((x) => x.state === st), b = rw.find((x) => x.state === st);
          if (got[st] || noNot[st] || !b || b.fail[0] === '절 없음') continue;
          /* 그 절이 선 장면 블럭(bs)에도 not 이 걸린 줄만 대조(지디 270101) · 0 이면 억지로 안 세움 = 시험 못 함 */
          const rows = nots.filter((r) => r.state === st && !rowOkB(r, bs));
          if (!rows.length) { noNot[st] = `${S || '기본'} 장면 블럭 ${bs.join(',')} 에 not 줄 0`; continue; }
          got[st] = { rows, real: fails([a]), raw: fails([b]), w: await idsWhere(page, rows.map((r) => r.q).filter(Boolean)) };
        }
      }
      /* not 줄 든 절이 어느 상태에도 없음 = ⓘ 와 같은 «기본 상태에 없음 · 시험 못 함» 표지(빨 아님) · 30 dry16 = not 30 줄이 special:Cell 뿐(칸 고른 패널 · SETUP 상태 없음) */
      const miss = [...want].filter((st) => !got[st] && !noNot[st]), nn0 = Object.entries(noNot).map(([st, w]) => `${st}(${w})`);
      if (miss.length) test.info().annotations.push({ type: '기본 상태에 없음 · 시험 못 함', description: `${nd.nn} not 절 ${miss.join(' · ')}(상태 ${statesOf(nd.nn).map((x) => x || '기본').join('·')})` });
      if (nn0.length) test.info().annotations.push({ type: '장면 블럭 not 0 · 시험 못 함', description: `${nd.nn} ${nn0.join(' · ')}` });
      test.skip(!Object.keys(got).length, `${nd.nn} not 대조 설 절 0 · 시험 못 함(${[...miss, ...nn0].join(' · ')})`);
      const real = Object.values(got).flatMap((g) => g.real), raw = Object.values(got).flatMap((g) => g.raw);
      const nots2 = Object.values(got).flatMap((g) => g.rows);
      for (const r of nots2) {
        expect(real.some((x) => x.includes(`lrow ${r.rid} 없음`) || x.includes(`not ${r.rid} 인데`)), `★규칙 읽은 ⓘ — ${r.rid} 빨 0 ${JSON.stringify(real)}`).toBe(false);
        expect(raw.some((x) => x.includes(`lrow ${r.rid} 없음`) || x.includes(`skip ${r.rid} 칸 절 안 없음`)), `★not 무시 — ${r.rid} 빨이어야(lrow 없음 · 다리 skip 줄이면 skip 칸 없음) ${JSON.stringify(raw)}`).toBe(true);
      }
      const w = Object.values(got).flatMap((g) => g.w);
      expect(w.filter((x) => x.sec).map((x) => x.q), `★${nd.nn} not 칸 = 켬 탭 절 밖`).toEqual([]);
    });
  }
  test('ⓟ2 그린 뒤 lrow 하나 지움 → ⓘ 빨', async ({ page }) => {
    await boot(page, true);
    const o = await openBlock(page, '01');
    expect(o.err, '[상태] 01').toBeUndefined();
    const rid = doc.parts.find((p) => p.state).rows[0].rid;
    const n = await page.evaluate((rid) => { const e = document.querySelector(`#panel-right .prop-std .lrow[data-rid="${rid}"]`); e?.remove(); return !!e; }, rid);
    expect(n, `[전제] lrow ${rid} 있었음`).toBe(true);
    expect(fails(await docCheck(page, doc)).some((x) => x.includes(`lrow ${rid} 없음`)), '★지움 — ⓘ 빨').toBe(true);
  });
  test('ⓟ3 ⓥ 고를 칸 — 이은 01 = 칸 있음 · 줄 rid 바꾼(안 이은) 사본 = 칸 0(빨) · 되돌리면 다시 있음', async ({ page }) => {
    await boot(page, true);
    const o = await openBlock(page, '01');
    expect(o.err, '[상태] 01').toBeUndefined();
    expect((await pickV(page, doc)).err, '[전제] 01 ⓥ 칸 있음').toBeUndefined();
    const row = doc.parts.find((p) => p.state).rows[0];
    await page.evaluate(async ({ id, rid }) => {
      const S = (await import('/js/dstd/sections.js')).default;
      window.__ctiDoc = S[id];
      S[id] = { ...S[id], rows: S[id].rows.map((r) => (r.rid === rid ? { ...r, rid: 'cti-pc-gone' } : r)) };
    }, { id: doc.id, rid: row.rid });
    await reopen(page);
    const k = await pickV(page, doc);
    await page.evaluate(async (id) => { (await import('/js/dstd/sections.js')).default[id] = window.__ctiDoc; }, doc.id);
    expect(k.err, `★안 이은 사본 — ⓥ 칸 0 ${JSON.stringify(k)}`).toBeTruthy();
    await reopen(page);
    expect((await pickV(page, doc)).err, '되돌림 뒤 칸 있음').toBeUndefined();
  });
});

/* [양성] U403 덧 블럭 59 — 패널 state 절 data-std-doc 을 가짜 값으로 심고 ⓘ 판 → data-std-doc 빨이 «새로» 생겨야(test.fail)
 * 옛 꼴(가짜 pid 로 잼)은 G2 960b4ee92 에서 헛됨: 실패 글이 «실제 값»만 적음(data-std-doc=${실제}) → 59 가 안 이어 실 판이 이미 «data-std-doc=없음»이면 가짜 pid 판도 같은 글 = 새 빨 0
 * (bridge/sticker.js:125 59 항목에 compDoc 없음 → apply.js:204 applyComp 바로 return → state 절 data-std-doc 0 · 문서 section-component-59@main 은 sections.js 에 있음)
 * 전제·pageerror 는 test.fail 앞에서 잼 — 넣기 실패·심을 절 0·딴 오류가 «기대 실패»로 초가 되지 않게 */
test('[양성] ⓘ 59 일부러 깸', async ({ page }) => {
  const errs = [];
  page.on('pageerror', (e) => errs.push(String(e)));
  const doc = DOCS.find((d) => d.nn === '59');
  const BOGUS = 'section-component-cti-bogus@main';
  await boot(page, true);
  const o = await openBlock(page, '59');
  expect(o.err, '[전제] 59 넣고 패널 엶').toBeUndefined();
  const real = fails(await docCheck(page, doc));
  const planted = await page.evaluate(({ states, BOGUS }) => [...document.querySelectorAll('#panel-right .prop-section[data-sec-state]')].filter((s) => s.dataset.secTab !== 'design' && states.includes(s.dataset.secState)).map((s) => { s.dataset.stdDoc = BOGUS; return s.dataset.secState; }), { states: doc.parts.filter((p) => p.state).map((p) => p.state), BOGUS });
  expect(planted.length, `[전제] 59 문서 state 절(${doc.parts.filter((p) => p.state).map((p) => p.state).join('·')}) 하나 이상 있어 심음`).toBeGreaterThan(0);
  const bogus = fails(await docCheck(page, doc));
  const fresh = bogus.filter((x) => !real.includes(x));
  console.log(`[양성 59] 심은 절 ${JSON.stringify(planted)} · 참 판 ${JSON.stringify(real)} · 새 빨 ${JSON.stringify(fresh)}`);
  expect(errs, '[전제] pageerror 0').toEqual([]);
  test.fail();   // 여기부터만 «기대 실패» — 위 전제 빨은 그대로 빨
  expect(fresh, `★59 state 절 data-std-doc=${BOGUS} 심은 ⓘ — 기대 새 빨 0(일부러 깸 · 빨이어야) · 실제 ${JSON.stringify(fresh)}`).toEqual([]);
});

/* ⓛ덩 — catfix 묶음 2 에서 문서 줄 걷은 10 칸(지디 판 261226 · 근거 ~/.gd-work/ds-msg/CT-CATFIX2-REACH-D-261226.md ①)
 * 걷은 까닭 = 칸이 다른 문서 줄 rid 의 덩이 안에 이미 있음 → 켬 패널에서 그 칸이 «그 줄 · 그 덩이 안 · Component 탭 절 안 · 보이는 덩이» 인지 줄마다 잼 */
const REACH = {
  '42': { rid: 'sld-cw', box: '.sld-cell-row', q: ['.sld-ch'] },
  '47': { rid: 'bn2-line-head', box: '[data-line-row]', q: ['[data-line-kind]', '[data-line-gap]', '[id^="bn2-line-"][id$="-col-hex"]'] },
  '44': { rid: 'prop-cell-card', box: '#lrl-cells-container', q: ['.lrl-cell-gap-num', '.lrl-cell-height-num', '.lrl-cell-fill', '[id^="lrl-cell-leaf-"]'] },
  '30': { rid: 'tbl-col-bg', box: '#tbl-col-colors-section', q: ['[id^="tbl-col-fg-"]'], pick: ['#tbl-style-select', 'colored'] },   /* 열 색 절 = colored 표만(prop-table.js:533) → 사용자 길 = Style 고름 «Fill by column» */
};
/* 블럭 넣고 엶 · pick 있으면 사용자 길로 고른 뒤 다시 엶 */
async function openReach(page, nn, S, R) {
  const o = await openBlock(page, nn, S);
  if (o.err || !R.pick) return o;
  /* 고름 칸이 접힌/다른 탭 절에 있어도 같은 change 길(앱 손잡이 그대로) */
  const ok = await page.evaluate(([q, v]) => { const e = document.querySelector('#panel-right ' + q); if (!e || ![...e.options].some((x) => x.value === v)) return false; e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })); return true; }, R.pick);
  if (!ok) return { err: `고름 ${R.pick.join('=')} 없음` };
  await reopen(page);
  return o;
}
/* plant = 양성대조: 첫 칸이 든 줄(.lrow[data-rid]) 통째를 Design 탭 절로 옮김 → 덩이·줄 단언은 그대로 · Component 절 단언만 빨이어야 */
const reachCheck = (page, R, plant) => page.evaluate(({ R, plant }) => {
  document.querySelector('#panel-right .prop-panel-tabs [data-rp-tab="component"]')?.click();
  const comp = (c) => c.dataset.secTab !== 'design' && (['content', 'kind', 'special'].includes(c.dataset.sec) || /^(content|kind|special:)/.test(c.dataset.secState || ''));
  /* 줄 = 표준 줄(.lrow) 또는 모듈 줄([data-mod][data-rid] · mod-item-group · js/dstd/asm.js:636) */
  const rowQ = `.lrow[data-rid="${CSS.escape(R.rid)}"], [data-mod][data-rid="${CSS.escape(R.rid)}"]`;
  if (plant) {
    const row = document.querySelector('#panel-right ' + R.q[0])?.closest(rowQ);
    const d = [...document.querySelectorAll('#panel-right .prop-section[data-sec]')].find((c) => !comp(c));
    if (!row || !d) return { err: `심을 자리 없음(줄 ${!!row} · Design 절 ${!!d})` };
    d.appendChild(row);
  }
  return R.q.map((q) => {
    const all = [...document.querySelectorAll('#panel-right ' + q)], fail = [];
    all.forEach((e, i) => {
      const c = e.closest('.prop-section[data-sec]'), box = e.closest(R.box), row = e.closest(rowQ);
      if (!c || !comp(c)) fail.push(`#${i} Component 절 밖(${c ? c.dataset.secState || c.dataset.sec : '절 없음'})`);
      if (!row) fail.push(`#${i} 줄 ${R.rid} 밖`);
      if (!box) fail.push(`#${i} 덩이 ${R.box} 밖`);
      else if (row && !row.contains(box)) fail.push(`#${i} 덩이 ${R.box} 가 줄 ${R.rid} 밖`);
      if (box && !box.getClientRects().length) fail.push(`#${i} 덩이 안 보임(display:none)`);
    });
    return { q, n: all.length, fail };
  });
}, { R, plant });
test.describe('Component 탭 import — ⓛ덩 걷은 줄 칸 = 다른 줄 덩이 안(켬 Component 절)', () => {
  for (const [nn, R] of Object.entries(REACH)) {
    test(`ⓛ덩 ${nn} ${R.q.join(' · ')} → 줄 ${R.rid} · ${R.box} 안 · Component 절 · 보임`, async ({ page }) => {
      test.setTimeout(30000 + 15000 * statesOf(nn).length);
      await boot(page, true);
      const got = {};
      for (const S of statesOf(nn)) {
        if (R.q.every((q) => got[q])) break;
        const o = await openReach(page, nn, S, R);
        expect(o.err, `[상태] ${nn} «${S || '기본'}» 패널 엶`).toBeUndefined();
        for (const r of await reachCheck(page, R, false)) if (!got[r.q] && r.n) got[r.q] = { ...r, S };
      }
      const bad = R.q.flatMap((q) => (got[q] ? got[q].fail.map((f) => `${q}@${got[q].S || '기본'} ${f}`) : [`${q} 칸 0(상태 ${statesOf(nn).map((x) => x || '기본').join('·')})`]));
      expect(bad, `★${nn} 걷은 줄 칸 = 줄 ${R.rid} 덩이 안 · 켬 Component 절 · 보임`).toEqual([]);
    });
    test(`ⓛ덩양 ${nn} — 줄 ${R.rid}(칸 든 덩이)을 Design 절로 옮겨 심으면 빨`, async ({ page }) => {
      test.setTimeout(30000 + 15000 * statesOf(nn).length);
      await boot(page, true);
      let found = false;
      for (const S of statesOf(nn)) {
        const o = await openReach(page, nn, S, R);
        expect(o.err, `[상태] ${nn} «${S || '기본'}» 패널 엶`).toBeUndefined();
        if ((await reachCheck(page, R, false))[0].n) { found = true; break; }
      }
      expect(found, `[전제] ${nn} ${R.q[0]} 칸 있음`).toBe(true);
      const r = await reachCheck(page, R, true);
      expect(r.err, '심음').toBeUndefined();
      expect(r[0].fail.some((f) => /Component 절 밖/.test(f)), `★${nn} 심은 판 = Component 절 단언 빨 ${JSON.stringify(r[0])}`).toBe(true);
    });
  }
});

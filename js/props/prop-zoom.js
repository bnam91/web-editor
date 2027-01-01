// ── 확대블럭(zoom-block) 프로퍼티 패널 ───────────────────────────────────────
// 헤더는 신규 블록 체크리스트가 요구하는 풀 구조:
//   prop-block-label > prop-block-icon + prop-block-info + prop-block-id
import { propPanel } from '../globals.js';
import { blockHeaderHTML, wireRotRow, checkHTML, wireCheck, wireNumberScrub, alignBtn } from './_helpers.js';
import { positionSectionHTML, positionHeadToolsHTML, wirePositionSection } from './_position-section.js';   // 표준 Position 절(0.9.14 73행 P3)
import { renderPanel, sec, compTabInScope } from './_panel-frame.js';   // ⑤ F5-b — 범위(f5 깃발) 뒤에만 표준 꼴 덧
import { buildTypographySectionHtml } from './_typo-section.js';   // 표준 Typography 절(시트 221) — 크기칸만(챗 선례 prop-chat.js)
import { layoutSizeRowHTML, layoutSlotNumberHTML, wireLayoutSection } from './_layout-section.js';   // 표준 Layout(L2 · C3)
import { appearanceSectionHTML, appearanceHeadToolsHTML, wireAppearanceSection } from './_appearance-section.js';   // A4 Opacity(C3)
import { colorFieldHTML, wireColorField, parseAlphaFromColor } from './color-picker.js';
import { strokeSectionHTML, strokeHeadToolsHTML, wireStrokeSection, syncStrokeFold, STROKE_POP_WHY } from './_stroke-section.js';
import { fillSectionHTML, fillHeadToolsHTML, wireFillSection, fillLast, fillHiddenOf, setFillHiddenKey } from './_fill-section.js';
import { effectRowHTML } from './_effects-section.js';
import { fxAddOffHTML } from '../effects-registry.js';   // B13 — 붙일 효과 없음 = 비활성 «효과 추가…» 머리(prop-graph 꼴)   // 표준 Effects 줄(0.9.14 224)

const D = () => (window.ZOOM_DEFAULTS || {});

function _st(block) {
  return window.readZoomState ? window.readZoomState(block) : { ...D() };
}

function _esc(s) {
  return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/* 숫자 한 칸(옛 «슬라이더 + 숫자 한 쌍»). dataset[key] 에 쓰고 재렌더.
 * std128 W1 Zoom effects(MATRIX ③ Zoom :31 via :234·:239·:240) — 슬라이더 걷음 = 표준 Layout 슬롯 숫자(라벨 끌기) · 숫자 칸 id(`${id}-num`)·범위·키 무변 · 인자 여섯 그대로(zoom-panel-slim 이 잰다) */
const _ZM_UNIT = { 'zm-spread': 'px', 'zm-maxop': '%', 'zm-curve': '%' };   // g2#28 — 단위는 라벨 말고 칸 끝(.prop-unit · 회전 «°» 꼴)
function _pairRow(id, label, value, min, max, step) {
  return layoutSlotNumberHTML({ id: `${id}-num`, label, value, min, max, step, unit: _ZM_UNIT[id] });
}

export function showZoomProperties(block) {
  const st = _st(block);
  // ZOOM-PANEL-SIZE-FIELD-STALE-AFTER-GROUP-SCALE-01 — 크기 칸 = 가로. 손잡이·묶음 크기가 남긴 덧씌우개 w 가 있으면 그게 실제 가로(shapeHalf)
  const pinned = !!(window.readPinnedZoomShortEdge?.(block));
  const isChecker = st.fill === 'checker';
  // 체크패턴일 땐 색 피커에 «되돌아갈 색»을 보여준다(피커가 'checker' 를 못 읽는다).
  const fillHex   = isChecker ? '#cfd6e0' : st.fill;
  const fillAlpha = parseAlphaFromColor(fillHex);
  const bdcAlpha  = parseAlphaFromColor(st.bdc);
  const shcAlpha  = parseAlphaFromColor(st.shc);
  const txcAlpha  = parseAlphaFromColor(st.txc);
  const txOn      = st.tx === 'on';
  const shadowOn  = st.shadow !== 'off';
  const T = (ko, en) => (window.dstdApply?.FAMILY?.frame ? en : ko);   // G1 std6 68(대성 인계 v2) — 깃발 frame 켬만 영어 · 끔 = 옛 한글 그대로(바이트 0)
  const bdOn      = st.bd === 'on';
  const hasImg    = !!st.imgSrc;
  const std       = compTabInScope(block);   // ⑤ F5-b(196·230) — 범위면 «테두리» 체크 = Stroke 머리(C8b ⑨ 꼴: 절 늘 펼침 · 숨은 체크 zm-bd-on · 켬/끔 = 굵기 0/>0) · 범위 밖 = 옛 바이트
  /* ★그림자 «끔»이면 그림자 값들은 흐리게 두되 «지우지 않는다» — 다시 켜면 그대로 돌아온다.
     (prop-laurel/prop-banner02 의 opacity:0.4;pointer-events:none 관례) */
  const dim = (on) => on ? '' : 'opacity:0.4;pointer-events:none;';
  /* g2#26 — 흐린 묶음은 손이 안 닿아(pointer-events) 칸 title 이 안 뜬다 ⇒ 꺼졌을 때만 바깥 겹에 까닭 title(손이 닿는 첫 조상) */
  const offOpen = (on, why) => (on ? '' : `<div title="${why}">`), offClose = (on) => (on ? '' : '</div>');

  /* ★★벌림은 «양(陽)만» — 현빈 2026-09-09 「벌림 음수 안 되게 양(陽) 간만」.
       슬라이더·숫자 상자의 하한을 −400 → 0 으로 올렸다(위 _pairRow 인자, 아래 bindPair 인자).
     ★옛 저장본에 «음수»가 들어 있을 수 있다 — 하한이 −400 이던 시절의 프로젝트다.
       그때 무슨 일이 나는가를 재서 골랐다:
         ⑴ range 입력은 value 가 min 보다 작으면 «스스로» min 으로 올려 잡는다 ⇒ 슬라이더는 0.
         ⑵ 그런데 number 입력은 min 을 «검사용»으로만 쓴다 ⇒ 숫자 상자엔 −30 이 그대로 뜬다.
       ⇒ 손대지 않으면 «한 줄에서 슬라이더는 0, 숫자는 −30» 이 된다. 그게 조용히 깨진 꼴이다.
     ★그래서 «보여 주는 값»을 한 번 접어 둘을 맞춘다. 기하도 같은 자리에서 0 으로 떨어진다
       (zoom-geometry.js computeZoomGeometry 의 `Math.max(0, …)` — 그 옆에 근거를 적었다).
       ⇒ 패널·캔버스가 «같은 말»을 한다.
     ⛔저장본을 말없이 고쳐 쓰지 «않는다» — block.dataset.spread 는 −30 그대로 남는다.
       사람이 슬라이더를 실제로 만지는 «그 순간»에만 0..800 안의 값으로 덮인다(bindPair 의 clamp).
       결정이 뒤집히면 옛 값이 그대로 살아나온다. */
  const spreadShown = Math.max(0, st.spread);

  /* ★[숨김] 테두리 «모서리»(bdr) 슬라이더 — 현빈 2026-09-08
       「보더 모서리 라디우스 슬라이드 패널은 숨김처리해줘 «아직»」
     ⛔왜 «아직»인가 = zoom-block.js 머리 ③ 에 적은 그것이다: bdr 은 실루엣 계산에 «안» 들어간다
       (꼭짓점 기준). 라운드를 크게 주면 그림자 사다리꼴이 붙는 점이 모서리에서 뜬다.
       ⇒ 라운드와 실루엣이 맞을 때까지 «입구만» 닫는다.
     ⛔코드를 지우지 않는다 — data-bdr 값·렌더(shapeEl 의 rx)·저장/로드는 그대로 산다.
       기본 0 이라 화면은 안 바뀌고, 다시 켜면 그대로 돌아온다.
     ★HTML 주석(<!-- -->)으로 가리면 «안 된다» — 여기는 템플릿 리터럴 안이라 ${...} 가 그대로
       «실행»되고 마크업까지 만들어진 뒤 주석으로 감싸질 뿐이다. 그래서 변수로 빼서 JS 주석으로 막는다.
     ★되돌리기 = 아래 두 줄에서 주석을 옮기면 끝. (전례: index.html 의 Info/Inner Card 숨김) */
  // const bdrRow = _pairRow('zm-bdr', '모서리', st.bdr, 0, 200, 1);
  const bdrRow = '';

  /* ★[숨김] 방향° · 길이 · 좁아짐% — 현빈 2026-09-09
       「우측 패널에서 이펙트 섹션에서 대부분이 필요 없다. 왜냐면은 캔버스에서 조절하면 될 거
         같거든. 그래서 방향·길이·좁아짐 이거는 없어도 될 듯해」
       「좁아짐 슬라이더는 기능 없어도 될 듯」
     ★위 bdr 과 «똑같은 관용구»다(변수로 빼서 JS 주석으로 막는다). 새 방식을 만들지 않는다 —
       HTML 주석으로는 못 가린다는 이유도 그대로(템플릿 리터럴 안이라 ${...} 가 먼저 «실행»된다).
     ⛔상태 키와 기본값은 «살아 있다» — angle −90 · length 170 · narrow 62 (zoom-block.js
       ZOOM_DEFAULTS). 기하가 여전히 셋을 다 쓴다: lightPoint(angle,length) 가 광원 자리를,
       autoShortEdge(…, narrow) 가 짧은 변을 잡는다. 지우면 저장된 프로젝트가 통째로 깨진다.
     ★그럼 방향·길이는 이제 «어디서» 조절하나 — 캔버스의 빨간 「빛」 손잡이다(현빈 논지).
       빛 손잡이를 끌면 dataset.lx/ly 가 박히고, 그 뒤로는 angle·length 대신 그 자리가 이긴다.
     ★★되돌릴 길이 «있는가»를 앱에서 확인하고 지웠다 — 아래 「손잡이 자동으로 되돌리기」
       (zm-ab-reset) 가 여섯 키(ax·ay·bx·by·lx·ly)를 지운다 ⇒ 광원이 다시 angle·length 로
       돌아간다. 그 버튼이 없어지면 사람이 기본 방향으로 돌아갈 길이 사라진다 ⇒ ⛔지우지 마라.
     ★되돌리기 = 아래 여섯 줄에서 주석을 옮기면 끝. */
  // const angleRow  = _pairRow('zm-angle',  '방향°',   st.angle,  -180, 180, 1);
  const angleRow  = '';
  // const lengthRow = _pairRow('zm-length', '길이',    st.length,    0, 1200, 1);
  const lengthRow = '';
  // const narrowRow = _pairRow('zm-narrow', '좁아짐%', st.narrow,    0, 100, 1);
  const narrowRow = '';

  renderPanel(block, {
    header: blockHeaderHTML({
      icon: `          <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="#888" stroke-width="1.3">
            <rect x="1" y="3.5" width="5" height="5" rx="0.6"/>
            <path d="M6 4.6 L11 6 L6 7.4" stroke-linejoin="round"/>
          </svg>`,
      name: block.dataset.layerName,
      defaultName: 'Zoom',
      crumb: window.getBlockBreadcrumb?.(block) || '',
      id: block.id,
    }),
    sections: [
      // 옛 「Shape」 절 → 모양 단추=Type · 크기=Size · 회전=Position · 배경/색=Fill · 이미지=Content
      sec('kind', `
      <div class="prop-row">
        <span class="prop-label">모양</span>
        <select class="prop-select" id="zm-shape">${[['rect', T('사각형', 'Rectangle')], ['circle', T('원', 'Circle')], ['square', T('정사각형', 'Square')], ['a4', T('A4 (세로)', 'A4 portrait')]].map(([v, t]) => `<option value="${v}"${st.shape === v ? ' selected' : ''}>${t}</option>`).join('')}</select>
      </div>`),
      sec('content', `
      <div id="zm-img-drop" title="${hasImg ? T('이미지 — 도형 «안»에 담긴다(모양·기하는 안 바뀐다)', 'Image — sits inside the shape (shape and geometry don\'t change)') : T('이미지를 넣으면 도형 안을 채운다', 'Add an image to fill the shape')}" style="border:2px dashed var(--ui-border-mid, #444);border-radius:6px;padding:18px 10px;text-align:center;color:var(--ui-text-muted);font-size:11px;cursor:pointer;background:var(--ui-bg-input);">
        ${hasImg ? `<img src="${_esc(st.imgSrc)}" style="max-width:80px;max-height:80px;object-fit:contain;display:block;margin:0 auto 6px;">` : ''}
        <div>${T('이미지 드래그앤드롭<br>또는 클릭해서 선택', 'Drop image here')}</div>
      </div>
      <!-- ★버튼은 «추가»지 «교체»가 아니다 — 현빈 2026-09-08 「버튼으로 해도되지않을까
           다른 에셋블럭들처럼?」. 어휘는 prop-asset.js 의 prop-action-btn secondary
           («이미지 선택...») 를 그대로 빌린다 — 새 클래스를 만들지 않는다.
           ⛔위 드롭존은 «남긴다». 드래그앤드롭은 지금도 되는 길이라 버튼을 붙였다고
             막으면 기능이 하나 사라진다. 둘은 같은 _applyZoomImage 로 모인다. -->
      <button class="prop-action-btn secondary" id="zm-img-btn" style="width:100%;margin-top:6px;">${T('이미지 선택...', 'Choose image')}</button>
      ${hasImg ? `<div class="prop-row"><button class="prop-action-btn" id="zm-img-clear" style="width:100%;">${T('이미지 제거', 'Remove image')}</button></div>` : ''}`),
      sec('position', `
      <!-- ★현빈 2026-09-09 «회전 슬라이드«로만» 하니까 고쳐줘» = 고칠 대상은 «로만» — 캔버스 코너 바깥 회전 핫존(.zm-rotate-handle)이 그 답.
           ★표준 Position P3(지디 261124): 슬라이더는 머리 «슬라이드 모드»(패널 설정 하나)가 가져간다 — 기본 숫자 칸 · 켜면 그 위 슬라이더 줄(zm-rot-num-slider).
           ★캔버스에서 돌리면 숫자 칸·슬라이더가 따라 움직인다(overlay-handles.js _syncZoomRotUI).
           ⛔id 규약은 zm-rot-num 이다 — -number 가 «아니다»(asset-rotate.js _syncNumSlider 와 다름 · 그래서 전용 동기).
           ⚠️템플릿 리터럴 «안»이라 이 주석에 백틱 금지. -->
      ${positionSectionHTML({ prefix: 'zm', posEl: null, xy: false, rot: { block, p: 'zm', numberId: 'zm-rot-num', value: st.rot, flipH: block.dataset.flipH === '1', flipV: block.dataset.flipV === '1' } })}`, { headTools: positionHeadToolsHTML({ prefix: 'zm' }) }),   /* IAL 없음 = 일부러(0.9.13 234 · 탑 워커 fill 측정 ial-C Z0) — 줌은 늘 떠 있다(섹션 직속 · position:absolute · 제 x/y · 제 끌기) · 스티커와 같은 까닭(prop-sticker.js «IAL 없음») */
      /* ★표준 Layout(C3 · 현빈 261124 L-4/7) — 크기 슬라이더 걷음 · 한 칸(크기 = 가로 · 모양이 정비율이라 사슬 없음) · 숫자 칸 id zm-size-num·범위 무변 */
      sec('size', layoutSizeRowHTML({ prefix: 'zm-size', one: { id: 'zm-size-num', label: T('크기', 'Size'), icon: 'px', min: 20, max: 600, value: Math.round(st.w ?? st.size) } })),
      sec('appearance', appearanceSectionHTML({ prefix: 'zm', op: { value: window.readBlockOpacity?.(block) ?? 100 } }), { headTools: appearanceHeadToolsHTML({ prefix: 'zm' }) }),   // std128 W1(MATRIX ③ Zoom «Appearance 머리») — 머리 눈 = 표준 보류 표식   // A4 Opacity(블럭)
      // 옛 「Text」 절 — 켬/끔·정렬·크기. 글자 색은 Fill 절(글자 꺼짐이면 흐리게)
      sec('typography', `
    <!-- ⚠️이 주석은 템플릿 리터럴 «안»이다 — ⛔백틱을 쓰면 리터럴이 «거기서 끝나» 터진다.
           ★2026-10-19 에 ★내가 실제로 그랬다(발주 아이디를 백틱으로 감쌌다가 SyntaxError).
           ★이 파일이 아래 두 자리에 ★이미 같은 경고를 적어 뒀는데 ★그걸 읽고도 밟았다.
           ★잡아 준 자 = tests/unit/inspector-t17.test.mjs T5 ＋ renderer-js-parses.test.mjs P1.
         ★★글자 — 현빈 2026-10-18 1018t1-h8c 「기존의 줌블럭은 이미지 에셋블럭에 줌이 들어가는건데,
           ★모달블럭 처럼 텍스트를 넣을 수 있게도 해줄 것」.
         ★자리 = Typography 절(U4 · 옛 「Text」 절). 글자는 ★도형 «안»에 담긴다(이미지와 같은 층 위) ⇒ 도형의 식구다. 글자 색 줄은 Fill 절.
         ⛔«내용» 입력칸(textarea)을 ★두지 않았다 — ★이 레포의 ★선 결정이다:
           ① 모달에도 ★없다(js/props/prop-modal.js 의 Text 절 = 정렬 ＋ Typography 뿐 · 글은 캔버스에서 넣는다)
           ② 인용구엔 ★있었다가 ★현빈이 ★걷게 했다 — 1011t1a-2 「그리고 캔버스에서 바로 수정가능하니
              ★없어도 우측패널에서는 될듯함」(js/props/prop-quote.js:134~ 의 ⚰️ 주석이 정본)
           ⇒ 글은 ★캔버스 더블클릭으로 넣는다. 이 절은 ★«입구(켬/끔)»와 ★«꾸밈»을 진다.
         ★켬/끔 라디오를 둔 까닭 = ★글자가 ★꺼져 있으면 ★더블클릭할 과녁이 ★없다(빈 확대블럭엔 글자 층이 0개).
           ⛔새 컨트롤이 아니다 — 줌 이펙트·테두리가 쓰는 ★그 라디오 꼴 그대로다. -->
      <div class="prop-row" title="${T('글은 캔버스에서 넣는다 — 도형을 더블클릭하면 글자가 열린다.', 'Add text on the canvas — double-click the shape to type')}">
        ${checkHTML({ id: 'zm-tx-on', label: T('글자', 'Text'), checked: txOn })}   <!-- 현빈 261123 온/오프=체크 · chku 1–3 GO · ③ⓐ 세그먼트 — 옛 ‹라디오로› 결정 대체 -->
      </div>
      ${offOpen(txOn, T('글자 꺼짐 — Typography 절 «글자»를 켜면 고칠 수 있다', 'Text is off — turn on Text in Typography to edit'))}<div id="zm-tx-fields" style="${dim(txOn)}">
        <!-- ⛔안내문을 prop-label 안에 넣으면 «폭 56px 라벨 칸»에서 잘린다(이 파일 아래 실측 주석).
             ⇒ 폭을 다 쓰는 행에 둔다 — Handles 절(옛 「손잡이」)이 쓰는 그 꼴 그대로. -->
        <!-- std128 W1 Zoom typography(MATRIX ③ :183-186) — 안내 날 span = 위 «글자» 줄 title · 정렬 손짠 글자 단추(:189-195) = 표준 정렬 단추 text 계열(모달 Text 정렬과 같은 그림) · data-txa·저장 키 txa 무변 -->
        <div class="prop-row"${T('', ' id="zm-txa-row"')}>
          <span class="prop-label">정렬</span>
          <div class="prop-align-group" id="zm-txa-group">
            ${alignBtn('text', 'left',   { label: T('왼쪽 정렬', 'Align left'),   title: T('왼쪽 정렬', 'Align left'),   active: st.txa === 'left',   attrs: { 'data-txa': 'left' } })}
            ${alignBtn('text', 'center', { label: T('가운데 정렬', 'Align center'), title: T('가운데 정렬', 'Align center'), active: st.txa === 'center', attrs: { 'data-txa': 'center' } })}
            ${alignBtn('text', 'right',  { label: T('오른쪽 정렬', 'Align right'),  title: T('오른쪽 정렬', 'Align right'), active: st.txa === 'right',  attrs: { 'data-txa': 'right' } })}
          </div>
        </div>
        ${buildTypographySectionHtml({
          p: 'zm-typo', bare: true, size: st.txs, sizeMin: 8, sizeMax: 200,
          showFont: false, showWeight: false, showStyleGroup: false,
          showLetterSpacing: false, showLineHeight: false, showHighlight: false,
          omitHidden: true,   // 크기칸 #zm-typo-size-number(옛 zm-txs 쌍 · 부품 계약) · 저장 키 txs 그대로
        })}
      </div>${offClose(txOn)}`, window.dstdApply?.FAMILY?.frame ? { fold: 'open' } : {}),   // U403 F5 — Typography 머리 끝 접기(section-typography@main#head · lorem·style-code 끝은 판정 대기)
      sec('fill', `
      ${fillSectionHTML({ prefix: 'zm-fillstd', hiddenWhy: '', hidden: fillHiddenOf(block), on: !isChecker, dstd: !!window.dstdApply?.FAMILY?.frame, colorHtml: colorFieldHTML({ idPrefix: 'zm-fill', hex: fillHex, alpha: fillAlpha }) })}
      ${offOpen(txOn, T('글자 꺼짐 — Typography 절 «글자»를 켜면 고칠 수 있다', 'Text is off — turn on Text in Typography to edit'))}<div style="${dim(txOn)}">
        <div class="prop-color-row">
          <span class="prop-label">글자 색</span>
          ${colorFieldHTML({ idPrefix: 'zm-txc', hex: st.txc, alpha: txcAlpha })}
        </div>
      </div>${offClose(txOn)}`, { headTools: fillHeadToolsHTML({ prefix: 'zm-fillstd', on: !isChecker, dstd: !!window.dstdApply?.FAMILY?.frame }) }),   /* U403 blk(지디 owner 예외 261227) — 깃발 frame 켬 = 머리 [접기](A4 · 줌 체커 켬끔 칸 없음 = 체커 끝 안 줌) · ＋(zm-fillstd-add · id·배선 그대로) = 몸 빈 줄 */   // 표준 Fill F2-3 — 옛 «배경» 체크패턴/색 라디오 → 표준 줄(없음 = fill 'checker' = 옛 기본 · 캔버스 무늬) · 글자 색 = 부위 색 그대로
      // 옛 「Border」 절. 테두리 색(zm-bdc)은 Stroke — 소유 별칭 bdc→stroke(U0c)
      /* ★표준 Stroke 부품(현빈 261123 · 8910 strokestd2 18) — ★켬/끔 정본 = 옛 «테두리» 라디오(dataset.bd · 현빈 261123 ⓐ «일단 그대로» · 지디: 머리 ＋/− 안 그림 = 두 손잡이 금지)
         없음 = bd off(두께 값 보존) · 꺼지면 표준 몸 흐림(옛 dim 그대로) · 위치 = 바깥 막힘(zoom-geometry.js:598 «한 겹 큰 판»을 도형 뒤에 깖 = 바깥 · 실측) · 옛 id(zm-bdw-num · zm-bdc) 지킴 */
      std ? sec('stroke', `
      <div id="zm-bd-fields">${strokeSectionHTML({ prefix: 'zm-bd', pop: { why: STROKE_POP_WHY.soon, styleWhy: STROKE_POP_WHY.soon }, color: st.bdc, alpha: bdcAlpha, width: st.bdw, maxWidth: 80, align: 'outside', canAlign: false,
        alignWhy: T('위치(안쪽·가운데·바깥) — 곧 지원 · 지금은 바깥', 'Position (inside · center · outside) — coming soon · outside for now'), widthId: 'zm-bdw-num', colorId: 'zm-bdc' })}
${bdrRow}
      </div>`, { fold: 'open', headTools: strokeHeadToolsHTML({ prefix: 'zm-bd', on: bdOn, fold: true }) })   /* 현빈 13540 ⑨ 절 늘 펼침 · 숨은 체크 id = 옛 zm-bd-on(bindCheck 그대로 · 키 bd) · 끔 = 굵기 칸 0(bdw 값은 남음) */
      : sec('stroke', `
      ${offOpen(bdOn, '테두리 꺼짐 — 아래 «테두리»를 켜면 고칠 수 있다')}<div id="zm-bd-fields" style="${dim(bdOn)}">${strokeSectionHTML({ prefix: 'zm-bd', pop: { why: STROKE_POP_WHY.soon, styleWhy: STROKE_POP_WHY.soon }, color: st.bdc, alpha: bdcAlpha, width: st.bdw, maxWidth: 80, align: 'outside', canAlign: false,
        alignWhy: T('위치(안쪽·가운데·바깥) — 곧 지원 · 지금은 바깥', 'Position (inside · center · outside) — coming soon · outside for now'), widthId: 'zm-bdw-num', colorId: 'zm-bdc' })}
${bdrRow}
      </div>${offClose(bdOn)}
      <div class="ui-stroke-slot" data-slot="below" data-slot-kind="zoom-border">
      <div class="prop-row">
        ${checkHTML({ id: 'zm-bd-on', label: '테두리', checked: bdOn })}   <!-- 현빈 261123 온/오프=체크 · chku 1–3 GO · ③ⓐ 세그먼트 — 옛 ‹라디오로› 결정 대체 -->
      </div>
      </div>`),
      // 옛 「Zoom Effect」 + 「도형 그림자 (줌 이펙트와 별개)」 → Effects 한 절, 두 행 라벨(줌 이펙트 · 도형 그림자)로 가른다
      sec('effects', `
      <!-- ★라벨만 «말을 바꿨다»(현빈 261123 뒤로 켬/끔 = 체크 · 저장 키 st.shadow 'on'/'off' 그대로).
           ★이름 = 현빈 2026-09-09: 「이건 그림자랑 달라 zoom effect라고 우측패널에 바꿔줘」 — 이제 절 제목은 Effects, 이 줄 라벨이 「줌 이펙트」.
           같은 절 아래 줄 「도형 그림자」가 현빈이 말한 «박스에 거는 드롭섀도»(x·y로 조절, 텍스트블럭 라디오와
           같은 갈래 = CSS 그림자)다. 둘 다 「그림자」라 부르면 사람이 뭐가 뭔지 모른다.
           ⛔상태 키(st.shadow)와 id(zm-shadow*)는 그대로 둔다 — 바꾸면 저장된 프로젝트가 깨진다. -->
      ${effectRowHTML({ id: 'zm-fx-zoom', head: checkHTML({ id: 'zm-shadow-on', label: T('줌 이펙트', 'Zoom effect'), checked: shadowOn }), body: `   <!-- 현빈 261123 온/오프=체크 · chku 1–3 GO · ③ⓐ 세그먼트 — 옛 ‹라디오로› 결정 대체 · 표준 Effects 줄 머리(0.9.14 224) -->
      ${offOpen(shadowOn, T('줌 이펙트 꺼짐 — 위 «줌 이펙트»를 켜면 고칠 수 있다', 'Zoom effect is off — turn on Zoom effect above to edit'))}<div id="zm-shadow-fields" style="${dim(shadowOn)}">
${angleRow}${lengthRow}
      ${_pairRow('zm-spread', T('벌림', 'Spread'), spreadShown, 0, 800, 1)}
      <div class="prop-color-row">
        <span class="prop-label">${T('색', 'Color')}</span>
        ${colorFieldHTML({ idPrefix: 'zm-shc', hex: st.shc, alpha: shcAlpha })}
      </div>
      ${_pairRow('zm-maxop', T('최대 농도', 'Max opacity'), st.maxop, 0, 100, 1)}
      ${_pairRow('zm-curve', T('농도 곡선', 'Curve'), st.curve, 10, 400, 1)}
${narrowRow}
      </div>${offClose(shadowOn)}` })}
    <!-- ★★도형 그림자 — 현빈 2026-09-08 「줌블럭에 쉐도우 온오프 기능도 «별도로»」.
         ★「광원」과 이것을 패널에서 가르는 법 = 세 겹으로 갈랐다:
           ① 말   — 위 줄 라벨은 「줌 이펙트」, 이 줄은 「도형 그림자」. 둘 다 '그림자'라 안 부른다.
           ② 자리 — U4(right-panel-unify) 뒤로는 둘 다 Effects 절 «안»의 줄이다(§2-1 효과는 한 절).
                    예전엔 Border 절을 사이에 끼워 떨어뜨렸지만, 이제 가르는 것은 ①의 줄 라벨과 ③의 컨트롤 모양이다.
           ③ 생김 — 광원은 «체크 켬/끔», 이건 «버튼 3단»(prop-align-group).
                    컨트롤 «모양»이 달라 눈으로도 다른 것임을 안다.
         ★옛 «켬/끔 = 라디오»(현빈 「라디오버튼으로」) 결정은 현빈 261123 «온/오프 = 고디터 커스텀 체크 하나»(chku 1–3 GO)가 대체했다.
         ★어휘(없음/부드럽게/강하게 · none/soft/strong)는 prop-mockup.js:93-95 를 그대로 빌렸다. -->
      ${effectRowHTML({ id: 'zm-fx-drop', head: '<span class="prop-label prop-label--auto" style="flex:1;">' + (window.dstdApply?.FAMILY?.frame ? 'Drop shadow' : '도형 그림자') + '</span>',   /* ko22 ㉰ — 깃발 켬만 영어 · 끔 = 옛 한글 */ body: `
      <div class="prop-row">
        <div class="prop-align-group" id="zm-drop-group">
          <button class="prop-align-btn${st.dropShadow === 'none'   ? ' active' : ''}" data-val="none">${T('없음', 'None')}</button>
          <button class="prop-align-btn${st.dropShadow === 'soft'   ? ' active' : ''}" data-val="soft">${T('부드럽게', 'Soft')}</button>
          <button class="prop-align-btn${st.dropShadow === 'strong' ? ' active' : ''}" data-val="strong">${T('강하게', 'Strong')}</button>
        </div>
      </div>` })}`, { headTools: fxAddOffHTML('zm', T('효과(줌 이펙트 · 도형 그림자)는 늘 다 있다 — 켜고 끄기는 각 줄에서', 'All effects (zoom effect, shape shadow) are already here — turn each one on or off in its row')), ...(window.dstdApply?.FAMILY?.frame ? { fold: 'open' } : {}) }),
      // 옛 「손잡이 (빛 · a · b)」 → 블록 고유 절 «Handles»(괄호 금지 규칙). 빛·a·b 설명은 절 안 안내문이 진다
      sec('special', `
      <!-- ★손잡이 셋 — 현빈 승인 2026-09-09. 색은 css/editor-blocks.css 가 칠한다(빨강 L · 보라 a·b).
           ⛔안내문을 prop-label 안에 넣으면 «폭 56px 라벨 칸»에서 잘린다(이 파일 아래 실측 주석 참조).
             그래서 안내문(빛·a·b 뜻)은 폭을 다 쓰는 행에 둔다 — 절 제목은 이제 «Handles»(괄호 금지 규칙)라 어휘를 안 진다. -->
      <div class="prop-row">${/* g2#29 — 늘 보이던 설명 세 줄(빛·a·b 뜻 · 지금 자동/수동) → 단추 title(B10 hint→title 꼴) · 막힘이면 까닭 · 막힌 단추도 title 이 뜨게 pointer-events 걷음(disabled 가 누름을 막는다) */ ''}
        <button class="prop-action-btn" id="zm-ab-reset" ${pinned ? '' : 'disabled'}
          title="${T('빨간 점 = 빛(짧은 변을 통째로 옮긴다) · 보라 점 = a·b(각자 벌린다) · ', 'Red dot = light (moves the short edge as a whole) · Purple dots = a and b (each spreads on its own) · ')}${pinned ? T('지금 — 수동(끌어서 고정됨) · 누르면 자동으로', 'Now: pinned — press to go back to automatic') : T('지금 — 자동(방향·길이를 따라감)이라 되돌릴 것이 없다', 'Now: automatic (follows direction and length), nothing to reset')}"
          style="width:100%;${pinned ? '' : 'opacity:0.4;'}">${T('손잡이 자동으로 되돌리기', 'Reset handles')}</button>
      </div>`, { title: 'Handles' }),
    ],
  });

  if (window.setRpIdBadge) window.setRpIdBadge(block.id || null);

  const rerender = () => window.renderZoomBlock?.(block);

  // Shape 프리셋 토글
  propPanel.querySelector('#zm-shape')?.addEventListener('change', (e) => {   // 115 — 변형 = 라벨 + 드롭다운(키 shape 무변)
    const next = e.target.value;
    if (block.dataset.shape === next) return;
    block.dataset.shape = next;
    // ★모양이 바뀌면 실루엣이 통째로 달라진다 — 사람이 끈 a·b 는 «그 모양의» 값이라 뜻이 없다.
    //   자동으로 되돌린다(고정을 남기면 광원과 그림자가 따로 논다).
    window.clearPinnedZoomShortEdge?.(block);
    // ★프리셋이 바뀌면 «비율»이 달라진다 — 핸들로 끈 w/h 를 남기면 프리셋이 구실을 못 한다.
    window.clearZoomSizeOverride?.(block);
    rerender();
    window.pushHistory?.('확대블럭 모양');   // push-after(0.9.14 94행) — tests/unit/prop-push-after PA-9
    showZoomProperties(block);
    window.triggerAutoSave?.();
  });

  /* 도형 그림자 3단 — Shape 프리셋 토글과 «같은 하네스»다(새 관용구를 안 만든다).
     ⛔dataset.shadow(광원)를 «안» 건드린다 — 키가 따로다.
     ★rerender() 를 안 부른다: 이건 기하가 «한 줄도» 안 바뀐다. 칠하는 일은 CSS 가
       data-drop-shadow 를 보고 한다(css/editor-blocks.css). 실루엣·A·B·a·b 는 그대로다.
       ⇒ 괜히 다시 그리면 사람이 집어 둔 앵커(_zoomPicked)만 잃는다. */
  propPanel.querySelectorAll('#zm-drop-group .prop-align-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const next = btn.dataset.val;
      if (block.dataset.dropShadow === next) return;
      propPanel.querySelectorAll('#zm-drop-group .prop-align-btn')
        .forEach(b => b.classList.toggle('active', b === btn));
      block.dataset.dropShadow = next;
      window.pushHistory?.('확대블럭 도형 그림자');   // push-after(0.9.14 94행) — tests/unit/prop-push-after PA-9
      window.triggerAutoSave?.();
    });
  });

  // 슬라이더 + 숫자 쌍
  const bindPair = (id, key, label, min, max) => {
    const s = propPanel.querySelector('#' + id);
    const n = propPanel.querySelector('#' + id + '-num');
    if (!n) return;   // Q20(시안 v10) 회전 · std128 W1 _pairRow — 슬라이더 없이 숫자 칸(s 는 null)
    const apply = v => {
      const val = Math.min(max, Math.max(min, v));
      /* ★크기 슬라이더는 «덧씌우개»를 지운다 — 안 지우면 핸들로 한 번 끈 뒤로 슬라이더가
         아무 반응도 안 한다(w/h 가 이기기 때문). a·b 의 「자동으로 되돌리기」와 같은 규율. */
      if (key === 'size') window.clearZoomSizeOverride?.(block);
      /* ★★방향°·길이는 «빛을 옮기는 슬라이더»다 — 손잡이 셋(ax/ay·bx/by·lx/ly)을 «다» 푼다.
         ⛔안 풀면 슬라이더를 끝까지 밀어도 화면이 «한 픽셀도» 안 움직인다: 고정이 이기기 때문이다.
           (크기 슬라이더가 w/h 에서 이미 겪은 그 병 — 같은 처방을 같은 자리에 둔다.)
         ★셋을 «따로» 풀지 않는다: 빛만 풀고 a·b 를 남기면 축과 짧은 변이 따로 놀아
           빔이 꼬인다. 손잡이는 한 덩어리로 자동으로 돌아간다. */
      /* ★지금은 이 두 갈래로 «들어오지 않는다» — 방향°·길이 슬라이더가 가려져 있다(위 [숨김]).
         ⛔그래도 지우지 않는다: 슬라이더를 되살리는 순간 이 줄이 없으면 그 병이 그대로 돌아온다. */
      if (key === 'angle' || key === 'length') window.clearPinnedZoomShortEdge?.(block);
      block.dataset[key] = String(val);
      if (s) s.value = val; n.value = val;
      rerender();
    };
    s?.addEventListener('input', e => apply(parseFloat(e.target.value)));
    n.addEventListener('input', e => { const v = parseFloat(e.target.value); if (Number.isFinite(v)) apply(v); });
    const commit = () => { window.pushHistory?.(label); window.triggerAutoSave?.(); };
    s?.addEventListener('change', commit);
    n.addEventListener('change', commit);
    wireNumberScrub(propPanel.querySelector('#' + id + '-num-scrub'), n, { min, max });   // 옛 슬라이더 몫 = 라벨 끌기(없는 칸이면 조용히 0)
  };
  /* ★크기 칸은 «덧씌우개»를 지운다 — 안 지우면 핸들로 한 번 끈 뒤로 칸이 아무 반응도 안 한다(w/h 가 이기기 때문 · 옛 bindPair 규율 그대로) */
  wireLayoutSection({ commit: () => { window.pushHistory?.('확대블럭 크기'); window.triggerAutoSave?.(); },
    w: { numberId: 'zm-size-num', min: 20, max: 600, apply: (v) => { window.clearZoomSizeOverride?.(block); block.dataset.size = String(v); rerender(); } } });
  wireAppearanceSection({ op: { numberId: 'zm-opacity', apply: (v) => window.setBlockOpacity?.(block, v) } });
  bindPair('zm-rot',    'rot',    '확대블럭 회전',    -180, 180);
  wireRotRow({ p: 'zm', numberId: 'zm-rot-num', host: () => block });   // Q17 · Q20(시안 v10)
  wirePositionSection({ prefix: 'zm', numberId: 'zm-rot-num', rerender: () => window.showZoomProperties?.(block) });
  // ★[숨김] 위 angleRow·lengthRow 와 «짝»이다 — UI 가 없는데 바인딩만 남기면 안 된다(bdr 과 같은 규율).
  // bindPair('zm-angle',  'angle',  '확대블럭 방향',    -180, 180);
  // bindPair('zm-length', 'length', '확대블럭 길이',       0, 1200);
  bindPair('zm-spread', 'spread', '확대블럭 벌림',       0, 800);
  bindPair('zm-maxop',  'maxop',  '확대블럭 농도',       0, 100);
  bindPair('zm-curve',  'curve',  '확대블럭 농도곡선',  10, 400);
  // ★[숨김] 위 narrowRow 와 «짝». ⛔상태 키 st.narrow 와 기본값 62 는 «살아 있다».
  // bindPair('zm-narrow', 'narrow', '확대블럭 좁아짐',     0, 100);
  /* 글자 크기 — 표준 Typography 크기칸(input = 바로 그림 · change = 이력 · 옛 bindPair 와 같은 키·범위·라벨) */
  const _txs = propPanel.querySelector('#zm-typo-size-number');
  _txs?.addEventListener('input', () => { const v = parseFloat(_txs.value); if (Number.isFinite(v)) { block.dataset.txs = String(Math.min(200, Math.max(8, v))); rerender(); } });
  _txs?.addEventListener('change', () => { window.pushHistory?.('확대블럭 글자 크기'); window.triggerAutoSave?.(); });
  // ★[숨김] 위 _pairRow 와 «짝»이다 — UI 가 없는데 바인딩만 남기면 안 된다. 같이 가린다.
  //   (bindPair 는 querySelector 결과가 없으면 조용히 return 하므로 남겨도 «오류는 안 난다» —
  //    실측으로 확인했다. 그래도 「없는 요소를 찾는 코드」는 다음 사람을 헷갈리게 하니 가린다.)
  // bindPair('zm-bdr',    'bdr',    '확대블럭 테두리 모서리', 0, 200);

  /* 켬/끔 체크(옛 라디오 두 벌) — ⛔값을 «지우지 않는다». dataset 에 'on'/'off' 만 쓰고 재렌더한다.
     그래서 끄고 켜기를 반복해도 방향·길이·농도가 그대로 돌아온다(검사 ⓑ-14·변이 M14). */
  const bindCheck = (id, key, label) => {   // 현빈 261123 온/오프=체크 · chku 1–3 GO · ③ⓐ 세그먼트 — 옛 ‹라디오로› 결정 대체
    wireCheck(id, { onChange: (on) => {
      block.dataset[key] = on ? 'on' : 'off';
      rerender();
      window.pushHistory?.(label);   // push-after(0.9.14 80행) — 먼저 찍으면 켬이 자기 칸을 잃는다 · tests/unit/prop-push-after PA-7
      if (!(std && key === 'bd')) showZoomProperties(block);   // 흐리게/진하게 갱신 · ⑤ F5-b ⑨ 머리 체크(bd)는 안 다시 그림 — 굵기 칸 change 가 이어서 쓴다(먼저 그리면 옛 굵기가 뜬다)
      window.triggerAutoSave?.();
    } });
  };
  bindCheck('zm-shadow-on', 'shadow', '줌 이펙트');
  /* 표준 Fill F2-3 — − = fill 'checker'(옛 «체크패턴» 라디오 값) · ＋ = 지난 색 · 없으면 #CFD6E0(옛 «색» 라디오가 피커에서 집던 기본) */
  wireFillSection({ prefix: 'zm-fillstd', adapter: {
    hide: (on) => { setFillHiddenKey(block, on); rerender(); window.triggerAutoSave?.(); },   // F6-2 숨김 — 키만 바꾸고 다시 그림(렌더러가 키를 보고 칠 안 함)
    none: () => { fillLast.set(block.id, block.dataset.fill); block.dataset.fill = 'checker'; rerender(); window.triggerAutoSave?.(); showZoomProperties(block); },
    add: () => { block.dataset.fill = fillLast.get(block.id, '#cfd6e0'); rerender(); window.triggerAutoSave?.(); showZoomProperties(block); },
    commit: () => window.pushHistory?.('확대블럭 배경') } });
  bindCheck('zm-bd-on',     'bd',     '확대블럭 테두리');
  /* ★글자 켬/끔 — ★줌 이펙트·테두리와 ★같은 bindCheck 한 벌이다(⛔값은 안 지운다 ⇒ 껐다 켜도 글이 돌아온다).
     ★켜면 ★글이 비어 있어도 ★안내문구 층이 서서 ★더블클릭할 과녁이 생긴다
       (그리는 판정은 js/blocks/zoom-geometry.js `zoomTextVisible` ★한 자리). */
  bindCheck('zm-tx-on',     'tx',     '확대블럭 글자');

  /* 글자 정렬 3단 — ★Shape 프리셋·도형 그림자 토글과 ★같은 하네스다(새 관용구를 안 만든다).
     ★여기는 rerender() 를 ★부른다 — 도형 그림자와 ★다른 까닭: 정렬은 ★마크업의 text-align 으로 나간다
       (그림자는 CSS 가 data-drop-shadow 를 보고 칠해서 다시 그릴 일이 없었다). */
  propPanel.querySelectorAll('#zm-txa-group .prop-align-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const next = btn.dataset.txa;
      if ((block.dataset.txa || D().txa) === next) return;
      propPanel.querySelectorAll('#zm-txa-group .prop-align-btn')
        .forEach(b => b.classList.toggle('active', b === btn));
      block.dataset.txa = next;
      rerender();
      window.pushHistory?.('확대블럭 글자 정렬');   // push-after(0.9.14 94행) — tests/unit/prop-push-after PA-9
      window.triggerAutoSave?.();
    });
  });

  wireColorField('zm-txc', {
    initialAlpha: txcAlpha,
    onApply: (c) => { block.dataset.txc = c; rerender(); },
    onCommit: () => { window.pushHistory?.('확대블럭 글자 색'); window.triggerAutoSave?.(); },
  });

  wireColorField('zm-fill', {
    initialAlpha: fillAlpha,
    onApply: (c) => { block.dataset.fill = c; rerender(); },
    onCommit: () => { window.pushHistory?.('확대블럭 색'); window.triggerAutoSave?.(); },
  });

  // 줌 이펙트(광원) 색 — 테두리 색과 같은 길. 값은 dataset.shc, 칠하기는 zoom-geometry strips().
  wireColorField('zm-shc', {
    initialAlpha: shcAlpha,
    onApply: (c) => { block.dataset.shc = c; rerender(); },
    onCommit: () => { window.pushHistory?.('확대블럭 줌 이펙트 색'); window.triggerAutoSave?.(); },
  });

  /* 표준 Stroke 부품 배선 — 어댑터 = 옛 bindPair('zm-bdw')·wireColorField('zm-bdc') 의 쓰기·이력 이름 그대로(push-after) · 머리 없음(켬/끔 = 라디오) */
  let _bdLast = '두께';
  wireStrokeSection({ prefix: 'zm-bd', alpha: bdcAlpha, maxWidth: 80, widthId: 'zm-bdw-num', colorId: 'zm-bdc', headToggle: false,   // 켬/끔 = 블럭 체크 zm-bd-on(bindCheck) 정본 · 부품 머리 없음
    adapter: { color: (c) => { _bdLast = '색'; block.dataset.bdc = c; rerender(); }, width: (v) => { _bdLast = '두께'; block.dataset.bdw = String(v); rerender(); },
      commit: () => { window.pushHistory?.(`확대블럭 테두리 ${_bdLast}`); window.triggerAutoSave?.(); } } });
  if (std) syncStrokeFold(propPanel.querySelector('#zm-bd-on'));   // ⑤ F5-b ⑨ — 굵기 0 = 끔(체크 change → bindCheck · bd off) · >0 = 켬

  /* ★㉒ 이미지 — 스티커의 전례를 그대로 따른다(prop-sticker.js:673~).
     ⛔dataset.imgSrc 에 넣는다 ⇒ 캔버스 HTML 스냅샷에 «자동으로» 실린다(저장/로드 별도 작업 없음).
     ⛔5MB 상한도 전례대로 — 큰 dataURL 은 저장본을 통째로 무겁게 만든다. */
  const _applyZoomImage = (file) => {
    if (!file || !file.type?.startsWith('image/')) return;
    if (file.size > 5 * 1024 * 1024) { window.showToast?.('⚠️ 5MB 이하 이미지만 지원'); return; }
    const reader = new FileReader();
    reader.onload = (ev) => {
      window.pushHistory?.('확대블럭 이미지');
      block.dataset.imgSrc = ev.target.result;
      rerender();
      /* ★[R1-업로드 · 2026-09-22] «끝 표본» — 바로 위 pushHistory 는 push-before 다(찍고 «나서» 바꾼다).
           ⚠️정정(2026-09-22): 이 자리를 한때 「찍고 → 비동기로 반영」(js/image-handling.js 꼴)으로
             분류했는데 «틀렸다» — 그 pushHistory 는 FileReader.onload «안»에 있어서 적용과 같은
             동기 구간이다. 곧 평범한 push-before 고, 고쳐야 하는 까닭도 평범한 그것이다:
           앞 동작이 push-after 였으면 이 push-before 가 꼭대기와 «같은 상태»를 찍어
           js/history.js 의 무변화 차단에 먹힌다 ⇒ 「업로드의 결과」가 스택에 한 번도 안 남는다.
           그러면 업로드 뒤에 편집이 하나만 더 와도 ⌘Z 한 번이 둘을 같이 먹는다.
           ⇒ 반영이 «끝난» 여기서 한 번 더 찍는다. ⛔옮기기가 아니라 더하기다.
         ★같은 «규칙»의 선례: js/image-handling.js · js/props/asset-video-trim.js (③).
           (규칙은 같다 — 「모든 동작이 끝 표본을 남긴다」. 기전이 같다는 뜻은 아니다.) */
      window.pushHistory?.('확대블럭 이미지 적용');
      window.triggerAutoSave?.();
      showZoomProperties(block);   // 썸네일 + 제거 버튼
    };
    reader.readAsDataURL(file);
  };
  // 파일 선택창 — 버튼과 드롭존 클릭이 «같은» 입구를 쓴다.
  const _pickZoomImage = () => {
    const inp = document.createElement('input');
    inp.type = 'file'; inp.accept = 'image/*';
    inp.onchange = () => _applyZoomImage(inp.files?.[0]);
    inp.click();
  };
  propPanel.querySelector('#zm-img-btn')?.addEventListener('click', _pickZoomImage);
  const drop = propPanel.querySelector('#zm-img-drop');
  if (drop) {
    drop.addEventListener('click', _pickZoomImage);
    ['dragenter', 'dragover'].forEach(t => drop.addEventListener(t, (e) => {
      e.preventDefault(); e.stopPropagation();
      drop.style.borderColor = 'var(--sel-color)';
    }));
    ['dragleave', 'drop'].forEach(t => drop.addEventListener(t, (e) => {
      e.preventDefault(); e.stopPropagation();
      drop.style.borderColor = '';
    }));
    drop.addEventListener('drop', (e) => _applyZoomImage(e.dataTransfer?.files?.[0]));
  }
  propPanel.querySelector('#zm-img-clear')?.addEventListener('click', () => {
    delete block.dataset.imgSrc;
    rerender();
    window.pushHistory?.('확대블럭 이미지 제거');
    window.triggerAutoSave?.();
    showZoomProperties(block);
  });

  propPanel.querySelector('#zm-ab-reset')?.addEventListener('click', () => {
    if (!window.readPinnedZoomShortEdge?.(block)) return;
    window.clearPinnedZoomShortEdge?.(block);
    rerender();
    window.pushHistory?.('확대블럭 짧은 변 자동');
    showZoomProperties(block);
    window.triggerAutoSave?.();
  });
}

window.showZoomProperties = showZoomProperties;

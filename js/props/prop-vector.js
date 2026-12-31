import { propPanel } from '../globals.js';
import { blockHeaderHTML, rotRowHTML, wireRotRow, checkHTML } from './_helpers.js';
import { positionSectionHTML, positionHeadToolsHTML, wirePositionSection } from './_position-section.js';   // 표준 Position P3
import { renderPanel, sec, compTabInScope } from './_panel-frame.js';
import { pushHistory } from '../editor.js';
import { colorFieldHTML, wireColorField, parseAlphaFromColor } from './color-picker.js';
import { fillSectionHTML } from './_fill-section.js';   // 표준 Fill(DS-FILL-STD-REST-01) — 단색 vb / 여러 색 = 색 1(vb-g0) = 겹 줄 · 색 2… = 부위 줄 · 펜 «채움» 체크 = 그대로(펜 색 칸 vb 는 Stroke 에 · 한 id 두 칸 금지 — 탑에 올림)
const _VB_RM_WHY = () => (window.dstdApply?.FAMILY?.asset ? "Vector color can't be removed — set opacity to 0 to hide it" : '벡터 색은 지울 수 없어요 — 투명도 0 으로 숨기세요');   // 깃발은 패널 그릴 때 읽음(모듈 첫 읽기 땐 아직 안 섬)
import { strokeSectionHTML, wireStrokeSection, strokeHeadToolsHTML, STROKE_POP_WHY } from './_stroke-section.js';
import { appearanceSectionHTML, appearanceHeadToolsHTML, wireAppearanceSection } from './_appearance-section.js';   // 표준 Appearance A4(Opacity 만)
import { layoutSizeRowHTML, wireLayoutSection, ratioLockOn, setRatioLock } from './_layout-section.js';   // 표준 Layout L2

/** 아무 css 색 → colorField 가 받는 #rrggbb(알파는 parseAlphaFromColor 가 따로 읽는다) */
function _hex(c) {
  const x = document.createElement('canvas').getContext('2d');
  x.fillStyle = '#000000'; x.fillStyle = String(c || '');
  const v = x.fillStyle;   // '#rrggbb' 또는 'rgba(r, g, b, a)'
  if (v[0] === '#') return v;
  const m = /rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(v);
  return m ? '#' + m.slice(1, 4).map((n) => (+n).toString(16).padStart(2, '0')).join('') : '#000000';
}

/* 479 VECTOR-MULTICOLOR-FILL-ROWS-SAME-FORM-01(8910 fill_v1.14 · fill-479-rows) — 두 색 이상 SVG Fill = 색마다 첫 줄과 같은 칠 줄(.ui-fill-layer · Figma Selection colors 꼴)
 *  «색 N» 글 0(이름 = hex aria-label «색 K») · 칸 id vb-gK-color·-hex·-alpha 무변 · 줄 단추(눈 · −) = 첫 줄 꼴(막힘) · 단추 id 는 첫 줄만 · 한 색 SVG = 옛 바이트 */
const _vbLayerHTML = (k, g) => fillSectionHTML({ prefix: 'vb-fill', std: true, removeWhy: _VB_RM_WHY(), colorHtml: colorFieldHTML({ idPrefix: `vb-g${k}`, hex: _hex(g.color), alpha: parseAlphaFromColor(g.color), label: `${window.dstdApply?.FAMILY?.asset ? 'Color' : '색'} ${k + 1}` }) });   // hex aria = label 옵션으로(글로 찾기 0 · FIND-BY-TEXT ①)
export function _vbMultiFill(groups) {
  const first = _vbLayerHTML(0, groups[0]), end = first.lastIndexOf('</div>');
  const rest = groups.slice(1).map((g, i) => { const h = _vbLayerHTML(i + 1, g);
    return h.slice(h.indexOf('>', h.indexOf('<div class="ui-fill"')) + 1, h.lastIndexOf('</div>')).trim()
      .replace('data-fill-index="0"', `data-fill-index="${i + 1}"`).replace(' id="vb-fill-eye"', '').replace(' id="vb-fill-remove"', ''); }).join('\n        ');
  return '\n      ' + first.slice(0, end).trimStart() + (rest ? rest + '\n      ' : '') + first.slice(end);
}

export function showVectorProperties(block) {
  const w       = parseInt(block.dataset.w)        || 120;
  const h       = parseInt(block.dataset.h)        || 120;
  const color   = block.dataset.color              || '#000000';
  const colorAlpha = parseAlphaFromColor(color);
  const rotateDeg = parseFloat(block.dataset.rotateDeg) || 0;

  // 펜툴 패스 메타
  let penNodes = null;
  try { penNodes = JSON.parse(block.dataset.penNodes || 'null'); } catch (_) { penNodes = null; }
  const hasPen      = Array.isArray(penNodes) && penNodes.length >= 2;
  const penClosed   = block.dataset.penClosed === '1';
  const strokeWidth = parseFloat(block.dataset.strokeWidth) || 2;
  const penFill     = block.dataset.penFill || 'none';
  const fillOn      = penFill && penFill !== 'none';
  // P2 — 가져온 SVG 의 색 무리(둘 이상이면 무리마다 한 줄 · 패널 열 때 얼린다) · 선(두께·끝모양·점선)
  const groups = hasPen ? [] : (window.vectorPaintGroups?.(block) || []);
  const fillColor = groups.length === 1 ? groups[0].color : color;   // 한 색 가져온 SVG = 그 칠(검정 무리면 data-color 와 같음) · 옛 판은 data-color 만 읽어 빨강 SVG 가 000000 으로 보였다
  const multi  = groups.length >= 2;
  if (window.dstdApply?.FAMILY?.asset) block._dstdVecMulti = multi;   // U403 69m 다색 표(지디 261227 (가)) = JS 속성 — DOM 속성 아님 → 저장·내보내기·MutationObserver 안 탐 · 다리 69m 제 몸이 읽음(apply pick when) · 깃발 끔 손 0
  const stroke = window.vectorStrokeInfo?.(block) || { has: hasPen, width: strokeWidth, cap: 'round', dash: 'solid' };
  const capOpts  = [['butt', '평평'], ['round', '둥글게'], ['square', '네모']];
  const dashOpts = [['solid', '실선'], ['dash', '대시'], ['dot', '점']];
  const optHtml = (list, cur) => list.map(([v, l]) => `<option value="${v}"${v === cur ? ' selected' : ''}>${l}</option>`).join('');

  /* 284 RPQA-NEW-VECTOR-STROKE-FX-01 — 선 없는(칠만) 벡터 = 표준 Stroke ＋ 외곽선(data-vb-outline · data-vb-outline-w · 그리기 = renderVector) · 펜·선 있는 벡터 = 옛 편집 그대로 */
  const outlineMode = !stroke.has;   // 455 — 펜도 선 없으면(penStroke none = 가져온 칠만 SVG) 외곽선 · 선 있는 펜·SVG = 옛 편집
  const olWhy = outlineMode ? (window.vectorOutlineWhy?.(block) || '') : '';   // r3 B — 대상 밖 = ＋ 흐림 + title 까닭 · 그림·키 손 0
  const olCap = window.vectorOutlineCap?.(block) || 40;                       // r3 C ⑤ — 패널 상한 = 그리는 상한
  const olOn = outlineMode && !olWhy && !!block.dataset.vbOutline && parseFloat(block.dataset.vbOutlineW) > 0;
  const olColor = block.dataset.vbOutline || '#000000', olW = Math.min(olCap, parseFloat(block.dataset.vbOutlineW) || 2);
  const _fx = window.fxSectionParts?.(block, 'vb');   // 표준 Effects(＋ 메뉴 · 명부 supports — 반사 · 그림자)

  /* VECTOR-OVERLAY-TOGGLE-01(현빈 261118): 오버레이(플로팅) — 에셋·아이콘 패널과 «같은 함수»(js/overlay-float.js · window 로 받는다 = prop-iconify 꼴). */
  const OF = window.OverlayFloat;
  const floatPosEl = OF?.posElOf(block);
  const floating = floatPosEl?.dataset.overlayBlock === 'true';

  renderPanel(block, {
    header: blockHeaderHTML({
      /* VECTOR-PANEL-ICON-BROKEN-01(현빈 261119): 머리 아이콘 = 레이어 행(js/panels/layer-panel-items.js «vector» 오각형)과 같은 꼴.
         옛 «보석»(오각형 + 안쪽 선 셋)은 16px 로 키우면 위 빗선 둘이 윗변에 붙어 꼭대기가 덩어리로 뭉갰다(렌더 확인). */
      icon: `          <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="#888" stroke-width="1.3"><polygon points="6,1 11,5 9,11 3,11 1,5"/></svg>`,
      name: block.dataset.layerName,
      defaultName: 'Vector',
      crumb: window.getBlockBreadcrumb?.(block) || '',
      id: block.id,
    }),
    sections: [
      /* ★표준 Layout L2(현빈 261124 L-4 · 시안 #mkp-layoutstd) — 숫자 칸 id·범위·dataset.w/h 무변 · 비율 사슬 기본 끔(dataset.ratioLock 다를 때만) */
      sec('size', layoutSizeRowHTML({ prefix: 'vb', chain: { on: ratioLockOn(block, false) },
        w: { id: 'vb-w', value: w, min: 10, max: 1200 }, h: { id: 'vb-h', value: h, min: 10, max: 2000 }, std: true }), { std: true }),   // 409 ⑥ 표준 꼴(지디 · data-std-form · ③ 꼴)
      sec('appearance', appearanceSectionHTML({ prefix: 'vb', op: { value: window.readBlockOpacity?.(block) ?? 100 }, std366: compTabInScope(block) }), { fold: compTabInScope(block) ? 'open' : undefined, headTools: appearanceHeadToolsHTML({ prefix: 'vb' }) }),   // 표준 Appearance A4 — Opacity 만(새 절)
      // 옛 「Path」 절 → 패스 편집=Content · 선 두께=Stroke · 닫힌 패스 채움=Fill(색 옆)
      sec('content', hasPen ? `
      <div class="prop-row">
        <button class="prop-btn-full" id="vb-pen-edit">${window.dstdApply?.FAMILY?.asset ? 'Edit path' : '패스 편집'}</button>
      </div>` : ''),
      sec('fill', (multi ? _vbMultiFill(groups) : hasPen ? '' : `
      ${fillSectionHTML({ prefix: 'vb-fill', std: true, removeWhy: _VB_RM_WHY(), colorHtml: colorFieldHTML({ idPrefix: 'vb', hex: _hex(fillColor), alpha: parseAlphaFromColor(fillColor) }) })}`) + `${hasPen && penClosed ? `
      <div class="prop-row" style="margin-top:6px;" title="${window.dstdApply?.FAMILY?.asset ? 'Fill the closed path' : '닫힌 패스 채움 토글'}">
        ${checkHTML({ id: 'vb-pen-fill', label: window.dstdApply?.FAMILY?.asset ? 'Fill' : '채움', checked: fillOn })}
      </div>` : ''}`, { fold: 'open' }),   // 366 F ① 공용 접기(48ae1cdfd · UI 만) · 줄 끝 눈·− = data-std-form
      /* ★표준 Stroke 2-5(현빈 261124 ⓑ · 8910 #mkp-linestroke) — 선 블럭: ＋/− 없음 · 위치 칸 없음(가운데 고정) · 펜 = 색 줄(옛 Fill «색» 한 칸을 옮김 — 같은 id vb · 한 값 한 손잡이) · 가져온 SVG = 굵기만(색은 Fill = 그림 전체 바꾸기)
         ⫶ 설정 = 끝모양(늘 보임) · 선 꼴(옛 값 solid/dash/dot · 옛 id vb-stroke-dash) · 꼭짓점·점선 길이 = 막힘(렌더 고정 round · 길이 = 굵기 파생) · 옛 id vb-stroke-w-num */
      sec('stroke', stroke.has ? strokeSectionHTML({ prefix: 'vb-stroke', color, alpha: colorAlpha, colorId: 'vb', noColor: !hasPen, noAlign: true, width: stroke.width, minWidth: 0.5, maxWidth: 40, step: 0.5, widthId: 'vb-stroke-w-num',
        pop: { styles: [['solid', '— 실선'], ['dash', '- - 대시'], ['dot', '· · 점']], style: stroke.dash, styleId: 'vb-stroke-dash', live: { cap: true }, look: { cap: ({ butt: 'none', round: 'round', square: 'square' })[stroke.cap] || 'round' },
          capAlways: true, capLabel: 'Cap', why: STROKE_POP_WHY.soon } })
        : outlineMode ? strokeSectionHTML({ prefix: 'vb-stroke', on: olOn, color: _hex(olColor), alpha: parseAlphaFromColor(olColor), width: olW, minWidth: 0.5, maxWidth: olCap, step: 0.5,
            canAlign: false, alignWhy: (window.dstdApply?.FAMILY?.asset ? 'SVG strokes are always centered' : 'SVG 선은 가운데만 그려요') }) : '',
        { std: true, fold: outlineMode && !olWhy && compTabInScope(block) ? 'open' : undefined, headTools: !outlineMode ? '' : olWhy   // 12384④ stroke_v1.9 — 외곽선 머리 = 공용 접기 토글(열림 = 켜짐 · 처음 = 저장 상태 · 0ea47e216 꼴) · olWhy 막힘 = 흐린 ＋ 그대로(막힌 칸 안 살림) · 펜/선 있는 벡터 = 머리 빈 칸 그대로
          ? strokeHeadToolsHTML({ prefix: 'vb-stroke', on: false }).replace(/(<label class="prop-chain-btn prop-sec-add") title="[^"]*"/, `$1 title="${olWhy}" aria-disabled="true" style="opacity:.4"`).replace('<input type="checkbox"', '<input type="checkbox" disabled')   // 글 대신 class 로 찾음(FIND-BY-TEXT · 부품 title 낱말이 바뀌어도 안 끊김)
          : strokeHeadToolsHTML({ prefix: 'vb-stroke', on: olOn, fold: compTabInScope(block) }) }),
      sec('effects', _fx?.body || '', { fold: compTabInScope(block) ? 'open' : undefined, headTools: _fx?.headTools || '', id: _fx?.id, std: true }),   // 284 RPQA-NEW-VECTOR-STROKE-FX-01 ⓐ — 표준 Effects(그림자·반사) · 366 A 접기
      sec('position', positionSectionHTML({ prefix: 'vb', flowAlign6: compTabInScope(block), posEl: floatPosEl, xy: true, rot: { numberId: 'vb-rotate-deg', value: rotateDeg, min: -360, max: 360, flipH: block.dataset.flipH === '1', flipV: block.dataset.flipV === '1', ids: { r90: 'vb-rotate-90', fh: 'vb-flip-h', fv: 'vb-flip-v' } } }),
        { headTools: positionHeadToolsHTML({ prefix: 'vb', ialId: 'vb-float-toggle', ialOn: floating }) })   /* 표준 Position P3(0.9.14 73행) — 머리 [슬라이드 모드][IAL] · 회전 = 옛 줄 + 슬라이드 모드 슬라이더 · id·키 무변 */,
    ],
  });

  window.wireFloatToggle?.({ block, buttonId: 'vb-float-toggle', rerender: () => { showVectorProperties(block); window.showHandlesFor?.(block); } });
  window.wireFloatPosition?.({ block, xId: 'vb-x-number', yId: 'vb-y-number' });

  // ── transform 적용 ────────────────────────────────────────────────────────────
  function applyTransform() {
    window.writeRotation(block, parseFloat(block.dataset.rotateDeg) || 0, { key: 'rotateDeg', keepKey: true });   // 회전 쓰기 한 함수(js/block-flip.js writeRotation · rotate → scale 고정 · QA2 ③)
    window.scheduleAutoSave?.();
  }

  // ── 크기 ──────────────────────────────────────────────────────────────────────
  /* 표준 Layout L2 — 부품 배선(input = 바로 그림 · change = 잘라 + 이력 한 칸 · 빈 칸 = 되돌림 · 라벨 끌기 · 비율 사슬) */
  const _vbSize = (key) => (v) => { block.dataset[key] = v; window.renderVector(block); };
  wireLayoutSection({ commit: () => { window.scheduleAutoSave?.(); (window.pushHistory || pushHistory)(); if (outlineMode && !olWhy && window.vectorOutlineCap?.(block) !== olCap) showVectorProperties(block); },   // 455 덤 — 외곽선 굵기 상한(상자 짧은 변 반)이 바뀌면 패널을 다시 짓는다(열 때 얼린 상한 = 낡음)   // 문 = window 쪽(편집기 안에선 같은 함수 · 감싼 이력 세기도 본다)
    w: { numberId: 'vb-w', min: 10, max: 1200, apply: _vbSize('w'), read: () => parseInt(block.dataset.w) || w },
    h: { numberId: 'vb-h', min: 10, max: 2000, apply: _vbSize('h'), read: () => parseInt(block.dataset.h) || h },
    chain: { id: 'vb-ratio', on: ratioLockOn(block, false), set: (on) => setRatioLock(block, on, false) } });
  wireAppearanceSection({ op: { numberId: 'vb-opacity', apply: (v) => window.setBlockOpacity?.(block, v), commit: () => { (window.pushHistory || pushHistory)(); window.scheduleAutoSave?.(); } } });   // A4 — 계약(갈래 E) 없으면 그리기 0

  // ── 색상 ──────────────────────────────────────────────────────────────────────
  wireColorField('vb', {
    initialAlpha: colorAlpha,
    onApply: (c) => {
      // 펜이 아니면 한 문(setVectorColor)으로 — 단색 비검정 SVG 를 먼저 검정으로 고쳐 적어 «검정 → 고른 색» 그리기에 걸리게 한다
      if (hasPen) block.dataset.color = c; else window.setVectorColor(block, c);
      // 펜 패스: stroke(및 fill ON이면 fill) 색을 penNodes 기반으로 재빌드
      if (hasPen) {
        if (block.dataset.penFill && block.dataset.penFill !== 'none') block.dataset.penFill = c;
        rebuildPenSvg();
      } else {
        window.renderVector(block);
      }
      window.scheduleAutoSave?.();
    },
    onCommit: () => pushHistory(),
  });

  // ── 여러 색(P2) — 무리마다 얼린 슬롯에만 쓴다 ─────────────────────────────────
  if (multi) groups.forEach((g, k) => wireColorField(`vb-g${k}`, {
    initialAlpha: parseAlphaFromColor(g.color),
    onApply: (c) => { window.setVectorGroupColor(block, g.slots, c); window.renderVector(block); window.scheduleAutoSave?.(); },
    onCommit: () => pushHistory(),
  }));

  // ── 펜 패스 ──────────────────────────────────────────────────────────────────
  // penNodes(viewBox 좌표) + 현재 stroke/fill로 SVG 재빌드 → dataset.svg 갱신 → renderVector
  function rebuildPenSvg() {
    // F6: 공용 window.rebuildPenSvg 재사용 (vector-block.js). 폴백 인라인 유지.
    if (window.rebuildPenSvg?.(block)) {
      window.renderVector(block);
      window.scheduleAutoSave?.();
      return;
    }
    let nodes = null;
    try { nodes = JSON.parse(block.dataset.penNodes || 'null'); } catch (_) { return; }
    if (!Array.isArray(nodes) || nodes.length < 2) return;
    const closed = block.dataset.penClosed === '1';
    const sw     = parseFloat(block.dataset.strokeWidth) || 2;
    const fill   = block.dataset.penFill || 'none';
    const w      = parseInt(block.dataset.w) || 120;
    const h      = parseInt(block.dataset.h) || 120;
    const d = window.nodesToSvgPath?.(nodes, closed) || '';
    const stroke = block.dataset.color || '#1a1a1a';
    const fillAttr = (fill && fill !== 'none') ? fill : 'none';
    block.dataset.svg =
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">` +
      `<path d="${d}" fill="${fillAttr}" stroke="${stroke}" stroke-width="${sw}" ` +
      `stroke-linejoin="round" stroke-linecap="round"/></svg>`;
    window.renderVector(block);
    window.scheduleAutoSave?.();
  }

  document.getElementById('vb-pen-edit')?.addEventListener('click', () => {
    window.enterPenEditMode?.(block);
  });
  // F13: 선 두께 슬라이더 ↔ 숫자 동기 (annotation 패널과 동형). input=라이브, change=히스토리 1회.
  /* 표준 Stroke 2-5 — 부품 배선 · 어댑터 = 옛 setVectorStroke 한 문 그대로(굵기·끝모양·선 꼴 · input = 라이브 · change = 이력 한 칸) · 색은 펜일 때만(옛 vb wireColorField 가 그대로 씀 → 여기선 색 배선 안 함) */
  if (document.getElementById('vb-stroke-w-num')) wireStrokeSection({ prefix: 'vb-stroke', widthId: 'vb-stroke-w-num', minWidth: 0.5, maxWidth: 40, step: 0.5, noColor: true,
    adapter: {
      width: (v) => { if (Number.isFinite(v) && v > 0 && window.setVectorStroke?.(block, { width: v })) { window.renderVector(block); window.scheduleAutoSave?.(); } },
      look: (part) => { const p = {}; if (part.style) p.dash = part.style; if (part.cap) p.cap = ({ none: 'butt', round: 'round', square: 'square' })[part.cap]; if (Object.keys(p).length && window.setVectorStroke?.(block, p)) { window.renderVector(block); window.scheduleAutoSave?.(); } },
      commit: () => pushHistory(),
    } });
  /* 284 — 외곽선 어댑터(부품은 블럭을 모른다) · ＋ = width(2) · − = none() · 끈 동안 고른 색은 다음 ＋ 에 쓴다 · 이력 = commit 한 칸 */
  if (outlineMode && !olWhy) {
    let olPick = olColor, olChanged = false;   // VECTOR-OUTLINE-STROKE-01 r4 덜한 것 — 바뀐 게 있을 때만 이력 한 칸(꺼진 채 색 확정 = 빈 칸 0)
    const _olDraw = () => { olChanged = true; window.renderVector(block); window.scheduleAutoSave?.(); };
    wireStrokeSection({ prefix: 'vb-stroke', alpha: parseAlphaFromColor(olColor), minWidth: 0.5, maxWidth: olCap, step: 0.5, onWidth: Math.min(2, olCap),
      adapter: {
        color: (c) => { olPick = c; if (block.dataset.vbOutlineW) { block.dataset.vbOutline = c; _olDraw(); } },
        width: (v) => { if (Number.isFinite(v) && v > 0) { block.dataset.vbOutline = block.dataset.vbOutline || olPick; block.dataset.vbOutlineW = String(v); } else { delete block.dataset.vbOutline; delete block.dataset.vbOutlineW; } _olDraw(); },
        none: () => { delete block.dataset.vbOutline; delete block.dataset.vbOutlineW; _olDraw(); },
        commit: () => { if (!olChanged) return; olChanged = false; (window.pushHistory || pushHistory)(); },
      } });
  }
  window.wireFxSection?.(block, 'vb', () => showVectorProperties(block));   // 표준 Effects 배선(명부 — 카드·＋ 메뉴)

  // F9: 채움 토글 표준 스위치(checkbox change)
  document.getElementById('vb-pen-fill')?.addEventListener('change', (e) => {
    const on = e.target.checked;
    block.dataset.penFill = on ? (block.dataset.color || '#1a1a1a') : 'none';
    rebuildPenSvg();
    pushHistory();
  });

  // 색상이 바뀌면 fill이 ON인 경우 fill 색도 동기화 — wireColorField onApply 후 rebuild
  // (아래 색상 wiring의 onApply에 penFill 동기화 추가는 별도 — 여기서는 fill=색상 추종)

  // ── 회전 ──────────────────────────────────────────────────────────────────────
  document.getElementById('vb-rotate-deg')?.addEventListener('input', e => {
    block.dataset.rotateDeg = parseFloat(e.target.value) || 0;
    applyTransform();
  });
  // 드래그 커밋(change) 1회 = undo 1액션 (input마다 히스토리 쌓지 않음)
  document.getElementById('vb-rotate-deg')?.addEventListener('change', () => pushHistory());
  document.getElementById('vb-rotate-90')?.addEventListener('click', () => {
    const cur  = parseFloat(block.dataset.rotateDeg) || 0;
    const next = (cur + 90) % 360;
    block.dataset.rotateDeg = next;
    const inp = document.getElementById('vb-rotate-deg');
    if (inp) inp.value = next;
    applyTransform();
    pushHistory();
  });

  // ── 반전 ──────────────────────────────────────────────────────────────────────
  wireRotRow({ numberId: 'vb-rotate-deg', host: () => block, scrubOnly: true });   // 아이콘 끌기만(90°·반전은 옛 배선)
  wirePositionSection({ prefix: 'vb', numberId: 'vb-rotate-deg', rerender: () => window.showVectorProperties?.(block) });   // 슬라이드 모드 토글·슬라이더만
  document.getElementById('vb-flip-h')?.addEventListener('click', () => {
    block.dataset.flipH = block.dataset.flipH === '1' ? '0' : '1';
    document.getElementById('vb-flip-h')?.classList.toggle('active', block.dataset.flipH === '1');
    document.getElementById('vb-flip-h')?.setAttribute('aria-pressed', String(block.dataset.flipH === '1'));   // QA2 — 단추 상태
    applyTransform();
    pushHistory();
  });
  document.getElementById('vb-flip-v')?.addEventListener('click', () => {
    block.dataset.flipV = block.dataset.flipV === '1' ? '0' : '1';
    document.getElementById('vb-flip-v')?.classList.toggle('active', block.dataset.flipV === '1');
    document.getElementById('vb-flip-v')?.setAttribute('aria-pressed', String(block.dataset.flipV === '1'));   // QA2 — 단추 상태
    applyTransform();
    pushHistory();
  });
}

window.showVectorProperties = showVectorProperties;

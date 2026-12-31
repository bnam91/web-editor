/* prop-slide.js — 슬라이드 블럭 우측 패널(내용만 · 현빈 결정 261116: 움직임은 «GIF 버튼 → GIF 패널») · 0.9.13 MOTION-SLIDE-BLOCK-01
 *   dev 관례 그대로(prop-cert.js 와 같은 꼴): prop-section · sliderRowHTML · .prop-btn · .prop-row · prop-anim-btn(텍스트 패널 GIF 단추와 같은 절) — 새 CSS 0
 *   사진: 넣기 = grdPickImageFile(prop-grid.js — 자산 URL 길) · 순서 ↑↓ · 빼기 ✕ · 최대 SLIDE_MAX
 *   GIF 단추 노출 = animGifVisible(feature-flags.js 한 자리 — 텍스트 패널과 같은 판정 · 관리자). 이력 = 고친 «뒤» pushHistory(js/CLAUDE.md 규약).
 *   ⛔그림 주소는 escHtml 로 속성에(남이 준 프로젝트에서 올 수 있다).
 */
import { propPanel } from '../globals.js';
import { blockHeaderHTML, escHtml, animGifBtnHTML, wireAnimGifBtn, checkHTML, wireKindMenu, TRI_UP_ICON_SVG, TRI_DOWN_ICON_SVG } from './_helpers.js';   // S1 덧: ↑↓ 글자 → std TRI 채운 삼각(지디 261212 · 한 뜻 한 아이콘 · 칸·사진 줄 둘 다)
import { renderPanel, sec, compTabInScope } from './_panel-frame.js';
import { appearanceSectionHTML, appearanceHeadToolsHTML, wireAppearanceSection } from './_appearance-section.js';   // A4 Opacity(C3)
import { layoutSizeRowHTML, layoutGapSlotHTML, layoutPadExcludeClipHTML, layoutPadSlotHTML, layoutSlotNumberHTML, wireLayoutSection } from './_layout-section.js';   // 표준 Layout(L2·L3 · C3)
import { wireFloatToggle, wireFloatPosition, posElOf, isFloat } from '../overlay-float.js';   // 234 IAL 모든 블럭(현빈 00:57 · prop-cert 꼴)
import { positionSectionHTML, positionHeadToolsHTML } from './_position-section.js';   // 표준 Position 절(시트 222) — 234 IAL 머리 = positionHeadToolsHTML ialId(prop-cert 꼴)
import { colorFieldHTML, wireColorField } from './color-picker.js';
import { effectRowHTML } from './_effects-section.js';   // 13320 C8 표준 Effects 줄
import { grdPickImageFile } from './prop-grid.js';
import { syncFrameBgVars } from '../frame-bg.js';
import { readSlideState, setSlideList, setSlideLayout, isFrameSlide, slideCells, addSlideCell, renderSlideBlock, convertSlideToFrames, setSlideScrollFix, resetSlideHScroll } from '../blocks/slide-block.js';
import { SLIDE_MAX, slideAxis, normCardW, normCardH } from '../fx/slide-motion.js';
import { applyInstaPreset, igBtnOn, igBtnSet } from '../blocks/slide-insta.js';   // SLIDE-BLOCK-PRESET-INSTA-01 — 빈 칸마다 게시물 프레임(이력 = 아래 commit 한 칸)
const _fr = (en, ko) => (window.dstdApply?.FAMILY?.frame ? en : ko);   // 우측패널 프레임 몫 영어(켬 = 영어 · 끔 = 옛 한글 그대로 · 부를 때마다 고름 · 미카사 261230 · 표 2 · 낱말 대성 1a3611fa·d85a6719)

const _ICON = `<svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="#888" stroke-width="1.3"><rect x="1" y="3" width="6" height="6" rx="0.5"/><path d="M8.5 3.5v5M10.5 4.5v3"/></svg>`;

/* SLIDE-CELL-AS-FRAME-01 — 프레임 모드 Content 절 = 칸 줄(칸 N · 폭 % · ↑ ↓ ✕) + «프레임 추가하기» · 고른 칸이면 «사진 넣기(칸 N)».
   opts.cell = 캔버스에서 고른 칸(block-drag _pickSlideCell) — 그 줄을 표시하고 _activeFrame 은 그 칸 그대로(넣기 길이 그 칸으로 간다). */
/* SLIDE-CELL-FRAME-BG-01 — 칸 배경 = 프레임 배경 키 그대로(data-bg · 인라인 background-color) ⇒ 캔버스·PNG·HTML(DOM)·Figma(프레임 bg · 'transparent' = 칠 없음)·GIF(칸 찍기) 같은 길. 끔 = 'transparent'. */
const _cellBg = (c) => c.dataset.bg || c.style.backgroundColor || '#ffffff';
const _cellBgOn = (c) => !/^(transparent|rgba\(0, 0, 0, 0\))$/.test(_cellBg(c));
function _setCellBg(c, v) { c.style.backgroundImage = ''; c.style.backgroundColor = v; c.dataset.bg = v; syncFrameBgVars(c); window.__gdTextTone?.syncFrameTextTone?.(c); }   // FRAME-TEXT-AUTO-TONE ⓐ 칸 = 프레임
function _cellRowsHTML(block, st, selCell) {
  const cells = slideCells(block), n = cells.length, L = _sldLen(block, st), Lc = _sldCross(block, st);   // 칸 줄 숫자칸도 px 보임 · 저장 %(지디 판 «% 저장 칸 다 px» · b-빨 3453fbab0)
  const rows = cells.map((c, i) => `<div class="prop-row${window.dstdApply?.FAMILY?.frame ? '' : ' prop-row--wide'} sld-cell-row${c === selCell ? ' active' : ''}" data-idx="${i}"${window.dstdApply?.FAMILY?.frame ? ' style="flex-wrap:wrap;"' : ''}>
        <span class="prop-label">Cell ${i + 1}</span>
        <input type="number" class="prop-number sld-cw" min="${_sldPxRange(L).min}" max="${_sldPxRange(L).max}" step="1" value="${_sldPx(normCardW(c.dataset.w) ?? st.layout.cardW, L)}" aria-label="Cell ${i + 1} ${slideAxis(st.fx) === 'y' ? 'height' : 'width'}" title="This cell ${slideAxis(st.fx) === 'y' ? 'height' : 'width'} (px)">${slideAxis(st.fx) === 'y' ? '' : `
        <input type="number" class="prop-number sld-ch" min="${_sldPxRange(Lc).min}" max="${_sldPxRange(Lc).max}" step="1" value="${_sldPx(normCardH(c.dataset.h) ?? 100, Lc)}" aria-label="Cell ${i + 1} height" title="This cell height (px)">`}
        ${window.dstdApply?.FAMILY?.frame ? '<span style="display:flex;gap:var(--ui-space-1);margin-left:auto">' : ''}<button class="prop-btn sld-cell-up" title="${i === 0 ? 'Already first' : 'Move up'}"${i === 0 ? ' disabled' : ''}>${TRI_UP_ICON_SVG}</button>
        <button class="prop-btn sld-cell-down" title="${i === n - 1 ? 'Already last' : 'Move down'}"${i === n - 1 ? ' disabled' : ''}>${TRI_DOWN_ICON_SVG}</button>
        <button type="button" class="prop-icon-btn sld-cell-del" title="${n <= 1 ? 'Only one cell — cannot delete' : 'Delete'}" aria-label="Delete"${n <= 1 ? ' disabled' : ''}>−</button>${window.dstdApply?.FAMILY?.frame ? '</span>' : ''}
      </div>`).join('');
  const k = selCell ? cells.indexOf(selCell) : -1;
  return `${rows}
      <div class="prop-row${window.dstdApply?.FAMILY?.frame ? '' : ' prop-row--wide'}"><button class="prop-btn" id="sld-add-cell" style="width:100%"${n >= SLIDE_MAX ? ' disabled' : ''}>+ Add frame (${n}/${SLIDE_MAX})</button></div>
      ${k >= 0 ? _cellPartsHTML(selCell, k, st) : ''}`;
}
/* SLIDE-CELL-PANEL-PARITY-01(135)→02(142) — 고른 칸 부품(대조표 handoff/TABLE-slide-cell-vs-frame-panel-261119.md) · 142 부터 코너·배경색·투명도는 칸의 프레임 패널 몫. */
function _cellPartsHTML(c, k, st) {
  /* 142(ⓐ) — 코너·배경색·투명도·이미지·테두리·정렬·간격·패딩은 «칸의 프레임 패널»이 일반 프레임 부품 그대로 맡는다 ⇒ 여기는 칸만의 넷: 폭%·높이%(트랙 몫) · 배경 켜기(102 원문) · 슬라이드로 */
  const vert = slideAxis(st.fx) === 'y';
  /* ★표준 Layout(C3 · 현빈 261124 L-4/7) — 칸 폭%·높이% 슬라이더 걷음 → 한 칸씩(% 축이라 사슬 없음) · id·키·범위 무변 */
  return `${layoutSizeRowHTML({ prefix: 'sld-cell-w', one: { id: 'sld-cell-w-number', label: vert ? 'Cell height' : 'Cell width', icon: vert ? 'h' : 'w', ..._sldPxRange(_sldLen(c.closest('.slide-block'), st)), value: _sldPx(normCardW(c.dataset.w) ?? st.layout.cardW, _sldLen(c.closest('.slide-block'), st)) } })}${vert ? '' : `
      ${layoutSizeRowHTML({ prefix: 'sld-cell-h', one: { id: 'sld-cell-h-number', label: 'Cell height', icon: 'h', ..._sldPxRange(_sldCross(c.closest('.slide-block'), st)), value: _sldPx(normCardH(c.dataset.h) ?? 100, _sldCross(c.closest('.slide-block'), st)) } })}`}
      <div class="prop-row">${checkHTML({ id: 'sld-cell-bg-on', label: 'Background', checked: _cellBgOn(c), attrs: `aria-label="Cell ${k + 1} background"` })}</div>
      <div class="prop-row"><button class="prop-btn" id="sld-cell-back" style="width:100%">Slide settings</button></div>`;
}
/* 그림자 = Effects 절(일반 프레임과 같은 절 이름) · 저장 키 dataset.shadow 그대로(GIF deco·103 기본값이 읽는다) */
function _cellShadowHTML(c) {   /* 지디 판 261224 — 이름 «Drop shadow»(8910 Effects 낱말) · 옵션 None/Soft/Strong · 13320 C8 D(현빈 · 지디) — 표준 Effects 줄 = 공용 effectRowHTML 껍데기(이름 «그림자» · 몸 = 옛 select #sld-cell-shadow 바이트 그대로 · 키 dataset.shadow·배선 무변) */
  return effectRowHTML({ id: 'sld-cell-fx-shadow', label: 'Drop shadow', body: `<div class="prop-row"><span class="prop-label">Drop shadow</span><select class="prop-select" id="sld-cell-shadow">
        ${[['', 'None'], ['soft', 'Soft'], ['strong', 'Strong']].map(([v, t]) => `<option value="${v}"${(c.dataset.shadow || '') === v ? ' selected' : ''}>${t}</option>`).join('')}
      </select></div>` });
}

/** 칸 줄 + 고른 칸 부품 배선 — 슬라이드 패널(고른 칸 없음)과 «칸의 프레임 패널» 슬라이드 칸 절(142 · 고른 칸) 둘 다 이 한 벌. */
function _wireCellSection(block, st, selCell) {
  const commit = () => { window.pushHistory?.(); window.scheduleAutoSave?.(); };
  const reopen = (cell = selCell) => showSlideProperties(block, { cell });
  const $ = (id) => document.getElementById(id);
  const track = block.querySelector(':scope > .sld-track');
  const cellAt = (i) => slideCells(block)[i];
  $('sld-add-cell')?.addEventListener('click', () => { const c = addSlideCell(block); if (!c) return; commit(); reopen(selCell); });
  propPanel.querySelectorAll('.sld-cell-row').forEach((row) => {
    const i = +row.dataset.idx;
    /* SLIDE-OFFSCREEN-CELL-EDIT-01 — 칸 줄 이름 누름 = 그 칸 고름(캔버스 칸 클릭과 같은 상태: selected · _activeFrame) + 캔버스를 그 칸으로 스크롤(펼침 CSS 가 트랙 밖 칸도 보이게 한다 · «패널은 거들 뿐») */
    row.querySelector('.prop-label')?.addEventListener('click', () => {
      const c = cellAt(i); if (!c) return;
      window.unfoldSlide?.(block, true);   // 패널로 칸 고름 = 펼침(트랙 밖 칸도 보이고 만지게)
      window.deselectAll?.();
      c.closest('.section-block')?.classList.add('selected');
      c.classList.add('selected');
      window._activeFrame = c;
      window.showFrameHandles?.(c);   // 캔버스 칸 클릭과 같은 상태(코너 반경 손잡이 · 136)
      c.scrollIntoView({ block: 'nearest', inline: 'center' });
      showSlideProperties(block, { cell: c });
    });
    row.querySelector('.sld-cell-up')?.addEventListener('click', () => { const c = cellAt(i), p = cellAt(i - 1); if (!c || !p) return; track.insertBefore(c, p); renderSlideBlock(block); commit(); reopen(); });
    row.querySelector('.sld-cell-down')?.addEventListener('click', () => { const c = cellAt(i), nx = cellAt(i + 1); if (!c || !nx) return; track.insertBefore(nx, c); renderSlideBlock(block); commit(); reopen(); });
    row.querySelector('.sld-cell-del')?.addEventListener('click', () => {
      const c = cellAt(i); if (!c || slideCells(block).length <= 1) return;
      if (window._activeFrame === c || c.contains(window._activeFrame)) window._activeFrame = null;
      c.remove(); renderSlideBlock(block); commit(); reopen(selCell === c ? null : selCell);
    });
    /* SLIDE-CELL-HEIGHT-EACH-01 — 이 칸만 높이 %(트랙 가운데 · 100 = 키 지움) */
    row.querySelector('.sld-ch')?.addEventListener('change', (e) => { const c = cellAt(i); if (!c) return; const Lc = _sldCross(block, st), v = _sldPct(+e.target.value || Lc, Lc); if (v >= 100) delete c.dataset.h; else c.dataset.h = String(v); /* 친 px → % */ renderSlideBlock(block); commit(); reopen(); });
    row.querySelector('.sld-cw')?.addEventListener('change', (e) => { const c = cellAt(i); if (!c) return; { const L = _sldLen(block, st); c.dataset.w = String(_sldPct(+e.target.value || _sldPx(st.layout.cardW, L), L)); } /* 친 px → % */ renderSlideBlock(block); commit(); reopen(); });
  });
  /* SLIDE-CELL-FRAME-HANDLES-RADIUS-SHADOW-01 — 고른 칸 모서리(px)·그림자(이펙트) · 0/없음 = 키 지움 */
  /* 135 — 고른 칸 슬라이더 줄(같은 키 · 숫자칸 change = 옛 길 그대로) */
  const _cL = _sldLen(block, st);
  const setCellW = (v) => { const c = selCell; if (!c) return; c.dataset.w = String(_sldPct(Number.isFinite(+v) && +v ? +v : _sldPx(st.layout.cardW, _cL), _cL)); renderSlideBlock(block); };   // 지디 판 — 친 px → %(소수 셋)
  const _hL = _sldCross(block, st);
  const setCellH = (v) => { const c = selCell; if (!c) return; const h = _sldPct(Number.isFinite(+v) && +v ? +v : _hL, _hL); if (h >= 100) delete c.dataset.h; else c.dataset.h = String(h); renderSlideBlock(block); };   // 지디 판 덧 — 친 px → %(100% = 키 지움 · 옛 뜻)
  wireLayoutSection({ commit, w: { numberId: 'sld-cell-w-number', ..._sldPxRange(_cL), apply: setCellW } });   // 지디 판 px
  wireLayoutSection({ commit, w: { numberId: 'sld-cell-h-number', ..._sldPxRange(_hL), apply: setCellH } });   // C3 — 슬라이더 걷음
  $('sld-cell-bg-on')?.addEventListener('change', (e) => { const c = selCell; if (!c) return; _setCellBg(c, e.target.checked ? '#ffffff' : 'transparent'); commit(); reopen(); });
  $('sld-cell-shadow')?.addEventListener('change', (e) => { const c = selCell; if (!c) return; if (e.target.value) c.dataset.shadow = e.target.value; else delete c.dataset.shadow; renderSlideBlock(block); commit(); });
  $('sld-cell-back')?.addEventListener('click', () => { window.deselectAll?.(); window.selectBlock?.(block.id); showSlideProperties(block); });   // 142 칸 패널 → 슬라이드 전체 설정
}

/* 현빈 추가 ③(지디 261223 GO) — 인스타 하트·저장 켬/끔을 우측 패널에(옛 길 = 펼침 → 아이콘까지 파고듦 → Component 탭 = 못 찾음)
 * 대상 = 고른 칸 카드(칸 패널) · 없으면 앞 카드(슬라이드 패널: 가운데 꼴 = 둘째 · 그 밖 = 첫째) · 표준 check(8910) · Design 탭(패널이 여는 탭) · 이력 한 칸 · 새 키 0(igBtnSet)
 * shortcut: 앞 카드 = 첫 장면 기준(가로 밀기·스크롤 고정 자리는 안 봄) — 밀린 자리를 따라야 하면 _syncHScrollDots 의 활성 칸 셈을 같이 씀 */
const _igBtns = (cell) => ({ heart: cell?.querySelector(':scope > [data-layer-name="Instagram"] [data-ig-btn="heart"]') || null, save: cell?.querySelector(':scope > [data-layer-name="Instagram"] [data-ig-btn="save"]') || null });
function _igFrontCell(block) {
  const cells = slideCells(block);
  return cells[readSlideState(block).layout.mode === 'center' && cells.length > 1 ? 1 : 0] || null;
}
function _igSectionHTML(cell) {
  const b = _igBtns(cell);
  if (!b.heart && !b.save) return '';
  const k = slideCells(cell.closest('.slide-block')).indexOf(cell) + 1;
  return `${b.heart ? `<div class="prop-row">${checkHTML({ id: 'sld-ig-liked', label: 'Liked', checked: igBtnOn(b.heart), attrs: `aria-label="${_fr(`Card ${k} liked`, `카드 ${k} Liked`)}"` })}</div>` : ''}
      ${b.save ? `<div class="prop-row">${checkHTML({ id: 'sld-ig-saved', label: 'Saved', checked: igBtnOn(b.save), attrs: `aria-label="${_fr(`Card ${k} saved`, `카드 ${k} Saved`)}"` })}</div>` : ''}`;
}
function _wireIgSection(cell) {
  const b = _igBtns(cell);
  for (const [id, icn] of [['sld-ig-liked', b.heart], ['sld-ig-saved', b.save]]) {
    document.getElementById(id)?.addEventListener('change', (e) => { if (icn && igBtnSet(icn, e.target.checked)) { window.pushHistory?.(); window.scheduleAutoSave?.(); } });
  }
}
const igSection = (cell) => { const h = _igSectionHTML(cell); return h ? [sec('special', h, { title: 'Instagram', tab: 'design' })] : []; };

/* 카드 크기 px 보임(지디 판 · 탑-b 261223) — 저장 = 트랙 주축 길이의 %(cardW · 칸 data-w) 그대로 · 보임 = % × 그 길이 / 100 정수(표준 W 칸 꼴 · 단위 글 없음)
   · 친 px → % (소수 셋) · 안 고치면 change 없음 = 무변 · 범위 20~100% 를 그 블럭 px 로 · 블럭 폭(세로 꼴은 높이) 바뀌면 보인 px 도 따라감 */
const _sldLen = (block, st) => { const t = block.querySelector(':scope > .sld-track'), y = slideAxis(st.fx) === 'y'; return (t && (y ? t.clientHeight : t.clientWidth)) || (y ? st.layout.h : block.clientWidth) || 1; };
const _sldCross = (block, st) => block.querySelector(':scope > .sld-track')?.clientHeight || st.layout.h;   // 트랙 0(안 그려짐)이면 블럭 높이(샤샤 리뷰)   // 칸 패널 교차축 높이(가로 꼴만 · 트랙 높이 %) — 지디 판 덧 «% 저장 칸 다 px 보임»
const _sldPx = (pct, L) => Math.round(pct * L / 100);
const _sldPct = (px, L) => Math.round(Math.max(20, Math.min(100, px * 100 / L)) * 1000) / 1000;
const _sldPxRange = (L) => ({ min: Math.ceil(L * 0.2), max: Math.floor(L) });
const SLD_PAD_NA_WHY = 'Slides have no padding — use Gap for space between photos, Size for card size';   // 지디 판 Layout 절 영어(b-빨 77cba2f52 · 탑-b 261223) — 옛: «슬라이드는 패딩 값이 없어요 — 사진 사이는 Gap · 카드 크기는 Size 로»
export function showSlideProperties(block, opts = {}) {
  if (!block) return;
  const st = readSlideState(block);
  const frame = isFrameSlide(block);
  const selCell = frame && opts.cell && slideCells(block).includes(opts.cell) ? opts.cell : null;
  /* 142 SLIDE-CELL-PANEL-PARITY-02(ⓐ · 지디 261119) — 고른 칸 = «그 칸의 프레임 패널»(prop-frame 부품·배선 그대로) + 맨 위 «슬라이드 칸» 절(slideCellPanelParts) */
  if (selCell) { window.showFrameProperties?.(selCell); return; }
  const full = st.slides.length >= SLIDE_MAX;
  // 패딩 제외 — 섹션에 좌우 패딩이 있거나 이미 켜져 있을 때만(prop-cert canFB · 월계수 _lrlCanFB 와 같은 조건)
  const canFB = block.dataset.fullBleed === 'true' || (window.effectiveSectionPadX?.(block) || 0) > 0;
  const photoRows = st.slides.map((s, i) => `<div class="prop-row sld-photo-row" data-idx="${i}">
        <span class="prop-label">${_fr(`Photo ${i + 1}`, `사진 ${i + 1}`)}</span>
        <img class="sld-thumb" src="${escHtml(s.src)}" alt="">
        <input type="number" class="prop-number sld-w" min="20" max="100" step="1" value="${s.w ?? st.layout.cardW}" aria-label="${_fr(`Photo ${i + 1} ${slideAxis(st.fx) === 'y' ? 'height' : 'width'} %`, `사진 ${i + 1} ${slideAxis(st.fx) === 'y' ? '높이' : '폭'} %`)}">
        <button class="prop-btn sld-up" title="${i === 0 ? _fr('Already the first photo', '맨 앞 사진이라 더 앞으로 못 간다') : _fr('Move forward', '앞으로')}"${i === 0 ? ' disabled' : ''}>${TRI_UP_ICON_SVG}</button>
        <button class="prop-btn sld-down" title="${i === st.slides.length - 1 ? _fr('Already the last photo', '맨 뒤 사진이라 더 뒤로 못 간다') : _fr('Move back', '뒤로')}"${i === st.slides.length - 1 ? ' disabled' : ''}>${TRI_DOWN_ICON_SVG}</button>
        <button type="button" class="prop-icon-btn sld-del" title="${_fr('Remove', '삭제')}" aria-label="${_fr('Remove', '삭제')}">−</button>
      </div>`).join('');
  /* ★우측패널 틀(_panel-frame) — cand3 panel-section-gate(prop-cert.js ⓐ 선례 · id·배선 무변): 옛 「Slides」 한 절을 소유대로 갈랐다.
       Content = 사진 줄·넣기 · Size = 카드 폭/높이 %·높이 · Layout = 간격 · Export = GIF 단추(텍스트 패널 txt-anim-section 과 같은 절). */
  renderPanel(block, {
    header: blockHeaderHTML({ icon: _ICON, name: block.dataset.layerName, defaultName: 'Slides', crumb: window.getBlockBreadcrumb ? window.getBlockBreadcrumb(block) : '', id: block.id,
      kinds: frame ? undefined : [{ k: 'slide', label: 'Slide', on: true }, { k: 'frame', label: 'Frame' }] }),   // ★117 — 종류 바꾸기 = 머리 이름 메뉴(옛 Content 절 «프레임으로 바꾸기» · 사진 모드만 · 시안 22)
    sections: [
      sec('content', frame ? _cellRowsHTML(block, st, selCell) : `
      ${photoRows || `<div class="prop-row"><span class="prop-label">${_fr('No photos', '사진 없음')}</span></div>`}
      <div class="prop-row"><button class="prop-btn" id="sld-add" style="width:100%"${full ? ' disabled' : ''} title="${full ? _fr(`Up to ${SLIDE_MAX}`, `최대 ${SLIDE_MAX}장`) : _fr('Choose photo files', '사진 파일 고르기')}">${_fr('+ Add photo', '+ 사진 넣기')} (${st.slides.length}/${SLIDE_MAX})</button></div>
      `),
      sec('size', `
      ${layoutSizeRowHTML({ prefix: 'sld-cardw', one: { id: 'sld-cardw-number', label: slideAxis(st.fx) === 'y' ? 'Card height' : 'Card width', icon: slideAxis(st.fx) === 'y' ? 'h' : 'w', ..._sldPxRange(_sldLen(block, st)), value: _sldPx(st.layout.cardW, _sldLen(block, st)) } })}${/* 지디 판 261223 — px 보임 · 저장 % 그대로(위 _sldLen) */ ''}
      ${layoutSizeRowHTML({ prefix: 'sld-h', one: { id: 'sld-h-number', label: 'Height', icon: 'h', min: 120, max: 1200, value: st.layout.h } })}`),   /* ★표준 Layout(C3) — 슬라이더 둘 걷음 · 카드 %는 블럭 높이와 짝이 아니라 한 칸씩 */
      sec('layout', `${frame ? `
      <div class="prop-row"><span class="prop-label">Preset</span><select class="prop-select" id="sld-preset-select" aria-label="Preset">
        <option value="" selected>—</option><option value="instagram">Instagram</option>
      </select></div>` : ''}
      <div class="prop-row"><span class="prop-label">Layout mode</span><select class="prop-select" id="sld-mode" aria-label="Layout mode">${/* 현빈 추가 ①(지디·탑-b 261223) — «기본» 이 «왼쪽부터»로 안 읽혀 못 찾음 → 화면 글 영어 규칙 · 값(row·center·single) 그대로 · 새 키 0 */ ''}
        ${[['row', 'Left carousel'], ['center', 'Center carousel'], ['single', 'Single']].map(([v, t]) => `<option value="${v}"${st.layout.mode === v ? ' selected' : ''}>${t}</option>`).join('')}
      </select></div>
      ${layoutGapSlotHTML({ id: 'sld-gap-number', value: st.layout.gap, min: -80, max: 80 })}${slideAxis(st.fx) === 'y' ? '' : `
      ${_dotsRowsHTML(st.layout)}
      <div class="prop-row">
        ${checkHTML({ id: 'sld-scroll-fix', label: 'Lock scroll', checked: block.dataset.scrollX })}
      </div>`}${/* g3#26(지디 · layout_v1.4 2군) — «패딩 제외» = Layout 맨 아래 · 같은 줄·부품·id · 체크 하나뿐이던 Padding 절 걷음 */ canFB ? layoutPadExcludeClipHTML({ exclude: { id: 'sld-fullbleed', checked: block.dataset.fullBleed === 'true' } }) : ''}`),   // C8 A(13320) — 공용 체크 줄
      sec('padding', compTabInScope(block) ? layoutPadSlotHTML({ na: SLD_PAD_NA_WHY }) : ''),   // 242 RPQA-G3-PADDING-01 ⑥ — 슬라이드는 패딩 값이 없다 = 흐림 + 까닭(id 없는 칸 · 새 키 0 · 깃발 f6 뒤 · 끄면 절 0 = 옛 바이트)
      sec('appearance', appearanceSectionHTML({ prefix: 'sld', op: { value: window.readBlockOpacity?.(block) ?? 100 }, std366: compTabInScope(block) }), { fold: compTabInScope(block) ? 'open' : undefined, headTools: appearanceHeadToolsHTML({ prefix: 'sld' }) }),   // 0.9.14 F6-e — 깃발 f6 켜면 Design 표준 한 줄·접기   // A4 Opacity(블럭) · B13 머리 눈 = 표준 보류 표식(다른 A4 블럭과 같게)
      sec('gif', animGifBtnHTML(), { id: 'sld-anim-section', fold: 'closed' }),
      ...(frame ? igSection(_igFrontCell(block)) : []),   // 현빈 추가 ③ — 앞 카드 하트·저장   // 현빈 12765 Q2 — Export → 표준 GIF 절(첫 접힘)
      sec('position', positionSectionHTML({ prefix: 'sld', flowAlign6: compTabInScope(block), posEl: posElOf(block) }), { headTools: positionHeadToolsHTML({ prefix: 'sld', ialId: 'sld-float-toggle', ialOn: isFloat(posElOf(block)), rotCan: false }) }),   // 234 IAL — 표준 Position 절(dev 꼴) + IAL 단추
    ],
  });

  if (window.setRpIdBadge) window.setRpIdBadge(block.id || null);
  wireFloatToggle({ block: block, buttonId: 'sld-float-toggle', rerender: () => { showSlideProperties(block); window.showHandlesFor?.(block); } });   // 234 IAL
  wireFloatPosition({ block: block, xId: 'sld-x-number', yId: 'sld-y-number' });
  window.kickSlidePlus?.();   // 캔버스 ＋ 깨우기(패널이 열림 = 슬라이드·칸이 골라짐)
  if (frame) _wireIgSection(_igFrontCell(block));
  const commit = () => { window.pushHistory?.(); window.scheduleAutoSave?.(); };
  const reopen = (cell = selCell) => showSlideProperties(block, { cell });
  const $ = (id) => document.getElementById(id);
  const list = () => readSlideState(block).slides;

  $('sld-add')?.addEventListener('click', () => {
    grdPickImageFile((src) => {
      if (!block.isConnected) return;
      const s = list();
      if (s.length >= SLIDE_MAX) return;
      setSlideList(block, [...s, { src }]);
      commit(); reopen();
    });
  });
  propPanel.querySelectorAll('.sld-photo-row').forEach((row) => {
    const i = +row.dataset.idx;
    const move = (d) => { const s = list(); const j = i + d; if (j < 0 || j >= s.length) return; [s[i], s[j]] = [s[j], s[i]]; setSlideList(block, s); commit(); reopen(); };
    row.querySelector('.sld-up')?.addEventListener('click', () => move(-1));
    row.querySelector('.sld-down')?.addEventListener('click', () => move(1));
    row.querySelector('.sld-del')?.addEventListener('click', () => { const s = list(); s.splice(i, 1); setSlideList(block, s); commit(); reopen(); });
    /* SLIDE-CELL-SIZE-EACH-01 — 이 칸만 폭 %(slides[i].w · 소독 normCardW 20~100) · 공통 «카드 폭 %»는 칸별 값 없는 칸만 */
    row.querySelector('.sld-w')?.addEventListener('change', (e) => { const s = list(); if (!s[i]) return; s[i] = { ...s[i], w: +e.target.value }; setSlideList(block, s); commit(); reopen(); });
  });
  /* 옛 사진 모드 → 프레임 모드(누를 때만 · Q1) — 사진마다 칸 안 에셋 · 이력 한 칸(⌘Z = 사진 모드) */
  wireKindMenu(propPanel, (k) => { if (k === 'frame' && convertSlideToFrames(block)) { commit(); reopen(null); } });   // ★117 — 누르는 자리 = 머리 이름 메뉴 «Frame»(몸 그대로)
  /* 프레임 모드 칸 줄 — 순서·빼기 = 칸 요소째 옮김/뺌(자식 통째 · ⌘Z 가 DOM 표본으로 되돌림) · 폭 = 칸 data-w(%) */
  if (frame) _wireCellSection(block, st, selCell);
  const _L = _sldLen(block, st);
  wireLayoutSection({ commit, w: { numberId: 'sld-cardw-number', ..._sldPxRange(_L), apply: (v) => setSlideLayout(block, { cardW: _sldPct(v, _L) }) } });   // 지디 판 — 친 px → %
  for (const [id, key, min, max] of [['sld-gap', 'gap', -80, 80], ['sld-h', 'h', 120, 1200]]) {
    wireLayoutSection({ commit, w: { numberId: `${id}-number`, min, max, apply: (v) => setSlideLayout(block, { [key]: v }) } });   // C3 — 슬라이더 걷음
  }
  wireAppearanceSection({ op: { numberId: 'sld-opacity', apply: (v) => window.setBlockOpacity?.(block, v), commit } });

  /* 패딩 제외 — 켜기는 renderSlideBlock 의 applyBlockFullBleed 가 매 렌더 씌운다 · 끄기는 흔적 지우기 먼저(인증서·월계수와 같은 순서) */
  $('sld-fullbleed')?.addEventListener('change', (e) => {
    if (e.target.checked) block.dataset.fullBleed = 'true';
    else { delete block.dataset.fullBleed; window.clearBlockFullBleed?.(block); }
    window.renderSlideBlock(block); commit();
  });

  /* SLIDE-BLOCK-PRESET-INSTA-01 — 프리셋(프레임 모드만) · 고른 뒤 select 는 «—»로(값은 남기지 않음) · 지은 칸 0 = 이력 0 */
  $('sld-preset-select')?.addEventListener('change', (e) => { const v = e.target.value; e.target.value = ''; if (v === 'instagram' && applyInstaPreset(block)) { commit(); reopen(null); } });
  /* SLIDE-LAYOUT-STATIC-MODES-01 — 정지 꼴(캔버스·PNG 그대로 · GIF 효과와 별개) */
  $('sld-mode')?.addEventListener('change', (e) => { delete block.dataset.scrollX; resetSlideHScroll(block); const fx = $('sld-scroll-fix'); if (fx) fx.checked = false; setSlideLayout(block, { mode: e.target.value }); commit(); });   // 샤샤 REVIEW-6ac7a6c8f ① — 모드 바꾸면 «스크롤 고정» 지움(꼴마다 0 자리가 달라 옛 값이 엉뚱한 자리 · 같은 이력 칸)
  /* SLIDE-TEMP-HSCROLL-FIX-EXPORT-01 — 켜면 캔버스 임시 가로 자리(막대)를 data-scroll-x 로 굳혀 내보내기가 그 자리 · 끄면 키 지움(흔적 0) */
  $('sld-scroll-fix')?.addEventListener('change', (e) => { setSlideScrollFix(block, e.target.checked); commit(); });
  /* SLIDE-INDICATOR-DOTS-01 — 점 표시(가로 효과만 · 세로면 줄 없음) */
  /* SLIDE-PROGRESS-BAR-01 — 표시 모양(없음 = 위치 none · 점/진행바 = 지금 위치 그대로 · 처음 켜면 아래) · 엔드슬롯 = 위↔아래 · 모양 바뀌면 아래 줄 다시 그림 */
  $('sld-dots-kind')?.addEventListener('change', (e) => { const v = e.target.value, L0 = readSlideState(block).layout; setSlideLayout(block, v === 'none' ? { dots: 'none' } : { dots: L0.dots === 'none' ? 'bottom' : L0.dots, dotShape: v }); commit(); reopen(); });
  $('sld-dots-pos')?.addEventListener('click', () => { const L0 = readSlideState(block).layout; setSlideLayout(block, { dots: L0.dots === 'top' ? 'bottom' : 'top' }); commit(); reopen(); });
  /* SLIDE-DOTS-SPACING-01 — 칸↔점 갭 · 점↔점 간격 · 켜진/꺼진 점 색(첫 장면·GIF 같은 값) */
  for (const [id, key, min, max] of [['sld-dotgap', 'dotGap', 0, 40], ['sld-dotspace', 'dotSpace', 2, 40], ['sld-bargap', 'dotGap', 0, 40], ['sld-barh', 'barThick', 1, 12]]) {
    wireLayoutSection({ commit, w: { numberId: `${id}-number`, min, max, apply: (v) => setSlideLayout(block, { [key]: v }) } });   // std128-W4 — 표준 슬롯 숫자(옛 슬라이더 걷음 · 키·범위 무변)
  }
  for (const [pre, key] of [['sld-don', 'dotOn'], ['sld-doff', 'dotOff'], ['sld-bon', 'dotOn'], ['sld-boff', 'dotOff']]) {
    wireColorField(pre, { onApply: (c) => { setSlideLayout(block, { [key]: String(c) }); }, onCommit: commit });   // 소독은 normLayout(#rrggbb[aa] 만 · 그 밖은 기본색)
  }

  wireAnimGifBtn(document.getElementById('open-anim-btn'), block);   // 텍스트 패널(prop-text.js _applyAnimGate)과 같은 판정·글 — _helpers.js 한 벌(슬라이드·그리드 공용)
}
window.showSlideProperties = showSlideProperties;
/* SLIDE-PROGRESS-BAR-01(0.9.13 195 · 현빈 261123 D 확정 · 정본 시안 8910 sbarend/sbarendbar · 탑 f2236dd·e1df443) — 한 줄 [점 표시 | 표시 모양 ▾(없음·점·진행바) | 엔드슬롯 위↔아래]
   · 위치(dots top/bottom)는 엔드슬롯 단추(.prop-chain-btn = 끝 칼럼 규칙 · 새 CSS 0) · «없음» = 표시 모양 맨 앞(현빈 답 대기 · 추천안대로 — 바뀌면 이 줄)
   · 아래 줄: 점 = 칸↔점 갭 · 점 간격 · 켜진/꺼진 점 / 진행바 = 칸↔바 갭 · 바 두께 · 채운/빈 색(갭·색 = 점과 같은 키 — 모양을 바꿔도 유지) */
const _SB_UP = '<svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"><path d="M2 1.5h8M6 10.5V4.5M3.5 7L6 4.5 8.5 7"/></svg>';
const _SB_DN = '<svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"><path d="M2 10.5h8M6 1.5v6M3.5 5L6 7.5 8.5 5"/></svg>';
/* 화면 글 영어(지디·탑-b 261223 «Layout 절 한글 라벨 다 영어») — 라벨·옵션 글만 · 키·값·id 무변 */
function _dotsRowsHTML(L) {
  const kind = L.dots === 'none' ? 'none' : L.dotShape, top = L.dots === 'top';
  const posT = `Indicator position: ${top ? 'Top' : 'Bottom'} — click for ${top ? 'Bottom' : 'Top'}`;
  const head = `
      <div class="prop-row"><span class="prop-label">Indicator</span><select class="prop-select" id="sld-dots-kind" aria-label="Indicator" title="Indicator — None · Dots · Progress bar" style="flex:1 1 0;min-width:0">
        ${[['none', 'None'], ['dots', 'Dots'], ['bar', 'Progress bar']].map(([v, t]) => `<option value="${v}"${kind === v ? ' selected' : ''}>${t}</option>`).join('')}
      </select>${kind === 'none' ? '' : `<button type="button" class="prop-chain-btn" id="sld-dots-pos" data-pos="${top ? 'top' : 'bottom'}" aria-label="${posT}" title="${posT}">${top ? _SB_UP : _SB_DN}</button>`}</div>`;
  if (kind === 'none') return head;
  if (kind === 'bar') return head + `
      ${layoutSlotNumberHTML({ id: 'sld-bargap-number', label: 'Gap to bar', value: L.dotGap, min: 0, max: 40 })}
      ${layoutSlotNumberHTML({ id: 'sld-barh-number', label: 'Bar thickness', value: L.barThick, min: 1, max: 12 })}
      <div class="prop-row"><span class="prop-label">Filled color</span>${colorFieldHTML({ idPrefix: 'sld-bon', hex: L.dotOn })}</div>
      <div class="prop-row"><span class="prop-label">Empty color</span>${colorFieldHTML({ idPrefix: 'sld-boff', hex: L.dotOff })}</div>`;
  return head + `
      ${layoutSlotNumberHTML({ id: 'sld-dotgap-number', label: 'Gap to dots', value: L.dotGap, min: 0, max: 40 })}
      ${layoutSlotNumberHTML({ id: 'sld-dotspace-number', label: 'Dot spacing', value: L.dotSpace, min: 2, max: 40 })}
      <div class="prop-row"><span class="prop-label">Active dot</span>${colorFieldHTML({ idPrefix: 'sld-don', hex: L.dotOn })}</div>
      <div class="prop-row"><span class="prop-label">Inactive dot</span>${colorFieldHTML({ idPrefix: 'sld-doff', hex: L.dotOff })}</div>`;
}

/** 142 — 칸의 프레임 패널(prop-frame)이 부르는 «슬라이드 칸» 조각: content = 칸 줄 + 고른 칸 넷 · effects = 그림자 3단(Q4) · wire = 배선 한 벌 */
export function slideCellPanelParts(cell) {
  const block = cell?.closest?.('.slide-block');
  if (!block || !isFrameSlide(block) || !slideCells(block).includes(cell)) return null;
  const st = readSlideState(block);
  return { content: _cellRowsHTML(block, st, cell), effects: _cellShadowHTML(cell), special: igSection(cell), wire: () => { _wireCellSection(block, st, cell); _wireIgSection(cell); } };   // special = 현빈 추가 ③ 고른 칸 카드 하트·저장
}
window.slideCellPanelParts = slideCellPanelParts;

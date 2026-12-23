/* slide-insta.js — SLIDE-BLOCK-PRESET-INSTA-01(0.9.16 32행 · 현빈 GO · 설계 DESIGN-SLIDE-INSTA-v2.2-샤샤-261222 · 지디 261222/261223)
 *   슬라이드 «Instagram» 프리셋 = 빈 칸마다 게시물 프레임 하나(머리 그리드 · 사진 에셋 4:5 · 단추 그리드 · 좋아요 · 글귀)를 «보통 블럭»으로 짓는다.
 *   지은 뒤엔 다 보통 블럭(프레임·에셋·텍스트·새 그리드·아이콘) — 새 블럭 종류 0 · 새 렌더 길 0 · 이력은 부르는 쪽(prop-slide) 한 칸.
 *   새 저장 키 = 아이콘 블럭 data-ig-btn(heart|save) 하나 — «특수기능 단추» 표식(켜짐 판정은 이름의 -outline 유무 · msFillState).
 *   색 = editor-base.css :root 의 --ui-ig-* 토큰을 읽은 값(소스에 박힌 색 0 · 폴백 색 0 — 빈 값이면 색을 안 바꾸고 경고 한 줄).
 *   아이콘 SVG = 아래 상수(오프라인 · 받기 0) · 칠 = currentColor.
 */
import { isFrameSlide, slideCells, setSlideLayout } from './slide-block.js';
import { SLIDE_FX } from '../fx/slide-motion.js';
import { isBlockEl } from '../shape-frame.js';
import { makeFrameGrid } from '../frame-grid.js';
import { bindBlock } from '../drag-drop.js';

/* Material Symbols (Google) · Apache License 2.0 · https://github.com/google/material-design-icons (LICENSE 원문 확인 · 261223) */
const _svg = (d) => `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path fill="currentColor" d="${d}"/></svg>`;
const _HEART = 'm12 21l-1.45-1.3q-2.525-2.275-4.175-3.925T3.75 12.812T2.388 10.4T2 8.15Q2 5.8 3.575 4.225T7.5 2.65q1.3 0 2.475.55T12 4.75q.85-1 2.025-1.55t2.475-.55q2.35 0 3.925 1.575T22 8.15q0 1.15-.387 2.25t-1.363 2.412t-2.625 2.963T13.45 19.7z';
const _BOOK = 'M5 21V5q0-.825.588-1.412T7 3h10q.825 0 1.413.588T19 5v16l-7-3z';
export const IG_ICONS = Object.freeze({
  'material-symbols:favorite': _svg(_HEART),
  'material-symbols:favorite-outline': _svg(`${_HEART}zm0-2.7q2.4-2.15 3.95-3.687t2.45-2.675t1.25-2.026T20 8.15q0-1.5-1-2.5t-2.5-1q-1.175 0-2.175.662T12.95 7h-1.9q-.375-1.025-1.375-1.687T7.5 4.65q-1.5 0-2.5 1t-1 2.5q0 .875.35 1.763t1.25 2.025t2.45 2.675T12 18.3m0-6.825`),
  'material-symbols:bookmark': _svg(_BOOK),
  'material-symbols:bookmark-outline': _svg(`${_BOOK}zm2-3.05l5-2.15l5 2.15V5H7zM7 5h10z`),
  'material-symbols:chat-bubble-outline': _svg('M2 22V4q0-.825.588-1.412T4 2h16q.825 0 1.413.588T22 4v12q0 .825-.587 1.413T20 18H6zm3.15-6H20V4H4v13.125zM4 16V4z'),
  'material-symbols:send-outline': _svg('M3 20V4l19 8zm2-3l11.85-5L5 7v3.5l6 1.5l-6 1.5zm0 0V7z'),
  'material-symbols:more-horiz': _svg('M6 14q-.825 0-1.412-.587T4 12t.588-1.412T6 10t1.413.588T8 12t-.587 1.413T6 14m6 0q-.825 0-1.412-.587T10 12t.588-1.412T12 10t1.413.588T14 12t-.587 1.413T12 14m6 0q-.825 0-1.412-.587T16 12t.588-1.412T18 10t1.413.588T20 12t-.587 1.413T18 14'),
});
/* 특수 단추 둘 — 꺼짐/켜짐 이름 · 켜짐 색 토큰(save 는 켜도 검정) */
const IG_BTN = Object.freeze({
  heart: { off: 'material-symbols:favorite-outline', on: 'material-symbols:favorite', onTok: '--ui-ig-like' },
  save:  { off: 'material-symbols:bookmark-outline', on: 'material-symbols:bookmark', onTok: '--ui-ig-ink' },
});
/* 판 Ⓑ(게시물 420 absolute 가운데) 폐기 — 현빈 확정 261223: 슬라이드 블럭 폭 = 420 · 칸 = stack · 게시물 = 칸 폭 꽉 · 사진 4:5 = 칸 폭 기준 */
export const IG_POST_W = 420;          // 블럭 폭(= 칸 = 게시물)
export const IG_PHOTO_RATIO = 1.25;   // 4:5 = 높이/폭
const IG_POST_W_FALLBACK = IG_POST_W; // 칸 폭을 못 잴 때만(붙기 전 DOM)

/** 토큰 읽기 — 빈 값이면 '' (부르는 쪽이 색을 안 바꾼다 · 폴백 색 0) */
export function igToken(name) {
  const v = typeof getComputedStyle === 'function' ? getComputedStyle(document.documentElement).getPropertyValue(name).trim() : '';
  if (!v) console.warn(`[slide-insta] ${name} 토큰이 비어 있다 — 색은 그대로 둔다`);
  return v;
}
function _paintIcon(icn, color) { if (!color) return; icn.dataset.iconColor = color; icn.style.color = color; }

function _icon(name, btn) {
  const { row, block } = window.makeIconifyBlock(name, IG_ICONS[name], 24);
  _paintIcon(block, igToken('--ui-ig-ink'));
  if (btn) block.dataset.igBtn = btn;
  return { row, block };
}
function _text(value, { bold = false, pad = 0, wrap = false } = {}) {
  const { block } = window.makeTextBlock('body');
  const ce = block.querySelector('[class^="tb-"]');
  ce.textContent = value; delete ce.dataset.isPlaceholder;
  Object.assign(ce.style, { fontSize: '14px', lineHeight: '1.4', fontWeight: bold ? '700' : '400', whiteSpace: wrap ? 'pre-wrap' : '' });
  const ink = igToken('--ui-ig-ink'); if (ink) ce.style.color = ink;
  if (pad) Object.assign(block.style, { paddingLeft: `${pad}px`, paddingRight: `${pad}px` });
  return block;
}
function _asset(w, h, r = 0) {
  const { row, block } = window.makeAssetBlock();
  Object.assign(block.style, { width: `${w}px`, height: `${h}px`, borderRadius: r ? `${r}px` : '' });
  block.dataset.baseHeight = String(h);
  return { row, block };
}
/* 새 그리드 한 줄 — 칸 세로 가운데 · 바깥 여백 = 프레임 패딩 키(padX/padY) */
function _gridRow(cols, colGap, kids) {
  const host = makeFrameGrid({ cols, rows: ['auto'], colGap });
  Object.assign(host.dataset, { padX: '12', padY: '10' });
  host.style.padding = '10px 12px';
  const cells = [...host.children].filter((k) => k.dataset.gridCell === 'true');
  kids.forEach((kid, i) => {
    const k = cells[i]; if (!k) return;
    k.style.justifyContent = 'center'; k.dataset.justifyContent = 'center';
    if (kid) k.appendChild(kid.row || kid);
  });
  return host;
}

/* 글 블록은 글 프레임에 싸서 둔다(좋아요·글귀와 같은 꼴 · 샤샤 리뷰 ⓐ) */
function _framed(tb) { const f = window._makeTextFrame(); f.appendChild(tb); return f; }

/** 게시물 프레임 하나(DOM 만 · 붙이지 않음) — 위→아래: 머리 · 사진 · 단추 · 좋아요 · 글귀 */
export function makeInstaPost(w = IG_POST_W_FALLBACK) {
  const post = window.makeFrameBlock({ fullWidth: true });
  post.dataset.layerName = 'Instagram';
  Object.assign(post.dataset, { padX: '0', padY: '0', gap: '0' });
  Object.assign(post.style, { width: '100%', flexShrink: '0', padding: '0px', gap: '0px', minHeight: '0px' });
  const avatar = _asset(32, 32, 16);
  post.appendChild(_gridRow(['32px', '1fr', '24px'], 10, [avatar, _framed(_text('username', { bold: true })), _icon('material-symbols:more-horiz')]));
  post.appendChild(_asset(w, Math.round(w * IG_PHOTO_RATIO)).row);   // shortcut: 사진 폭 = 넣을 때 칸 폭 px(비율 사슬 기본 켬 = 손잡이로 바꿔도 4:5) · 뒤에 슬라이드 폭이 바뀌면 사진은 안 따라감 — 따라가야 하면 에셋 폭 % 꼴이 생길 때
  post.appendChild(_gridRow(['24px', '24px', '24px', '1fr', '24px'], 14, [
    _icon(IG_BTN.heart.off, 'heart'), _icon('material-symbols:chat-bubble-outline'), _icon('material-symbols:send-outline'), null, _icon(IG_BTN.save.off, 'save')]));
  post.appendChild(_framed(_text('좋아요 0개', { bold: true, pad: 12 })));
  const cap = window._makeTextFrame(); const capTb = _text('username 글귀를 입력하세요', { pad: 12, wrap: true }); capTb.style.paddingBottom = '12px'; cap.appendChild(capTb); post.appendChild(cap);
  return post;
}

const _isEmptyCell = (c) => ![...c.children].some(isBlockEl);
const _plural = (n, one, many) => (n === 1 ? one : many);
/** 판 Ⓐ 토스트 글(영어 한 말) — 다 지었으면 '' */
export function instaToastText(made, kept) {
  if (!made) return 'No empty slides — clear a slide or add one';
  if (!kept) return '';
  return `Added to ${made} empty ${_plural(made, 'slide', 'slides')} · ${kept} ${_plural(kept, 'slide', 'slides')} with content ${_plural(kept, 'was', 'were')} left as is`;
}

/** 프리셋 적용 — 빈 칸에만 게시물 · 찬 칸 손 0 · 지은 칸이 있으면 정지 꼴(단일 컷 · 점 아래 · 높이 = 게시물)을 맞춘다.
 *  돌려줌 = 지은 칸 수(0 = 아무것도 안 바뀜 → 부르는 쪽은 이력을 안 쌓는다) · 이력·저장은 부르는 쪽. */
export function applyInstaPreset(block) {
  if (!isFrameSlide(block)) return 0;
  const cells = slideCells(block), empty = cells.filter(_isEmptyCell);
  const toast = instaToastText(empty.length, cells.length - empty.length);
  if (!empty.length) { window.showToast?.(toast); return 0; }
  const dot = { dotOn: igToken('--ui-ig-dot-on'), dotOff: igToken('--ui-ig-dot-off') };
  /* 넘김 = 스와이프(지디 261223 ②) · 사용자가 GIF 패널에서 고른 값이면 손 0.
   * shortcut: 새 블럭 기본(SLIDE_FX[0] 흐름)과 사용자가 일부러 고른 흐름은 못 가름 → 흐름이면 덮음, 가를 키가 생기면 그걸로 */
  if (!SLIDE_FX.includes(block.dataset.animFx) || block.dataset.animFx === SLIDE_FX[0]) block.dataset.animFx = 'slide-swipe';
  block.style.width = `${IG_POST_W}px`;   // 블럭 폭 = 420(인라인만 · 새 키 0 · 슬라이드 블럭엔 따로 폭 설정 길이 없음)
  block.style.marginLeft = 'auto'; block.style.marginRight = 'auto';   // 섹션 안 가운데 = 카드 1×1 꼴(.canvas-block margin 0 auto · 지디 261223) · 정렬 단추는 _alignByMarginIfStuck 이 이 짝을 다룸
  setSlideLayout(block, { mode: 'single', gap: 0, dots: 'bottom', ...Object.fromEntries(Object.entries(dot).filter(([, v]) => v)) });
  let H = 0;
  for (const c of empty) {
    /* 칸 = stack(세로 흐름) — prop-frame _convertFreeLayoutToStack 의 «빈 프레임» 갈래와 같은 키(빈 칸만 오므로 자식 옮김 0) · 그 함수는 이력 두 칸·패널 다시 그림을 해서 프리셋 한 칸을 깬다 → 키만 같게 */
    delete c.dataset.freeLayout; delete c.dataset.height; c.dataset.fullWidth = 'true';
    const post = makeInstaPost(c.clientWidth || IG_POST_W_FALLBACK);
    c.appendChild(post);
    [post, ...post.querySelectorAll('.frame-block')].forEach((f) => window.bindFrameDropZone?.(f));
    post.querySelectorAll('.text-block, .asset-block, .icon-block').forEach((b) => bindBlock(b));
    bindBlock(post); post.setAttribute('draggable', 'false');
    H = Math.max(H, post.offsetHeight);
  }
  setSlideLayout(block, { h: Math.min(1200, Math.max(120, H || Math.round(IG_POST_W_FALLBACK * IG_PHOTO_RATIO) + 168)) });   // 칸 높이 = 게시물 높이 · 168 = 머리·단추·좋아요·글귀 눈대중(잴 수 없을 때만) · 1200 = normLayout 공용 상한(올리지 않음 · 지디 261223)
  window.buildLayerPanel?.();
  if (toast) window.showToast?.(toast);
  return empty.length;
}

/** 특수 단추 켬/끔 — 이름(svg)·색만 바꾼다(크기·회전·자리 무변) · 이력은 부르는 쪽. 바뀌었으면 true. */
export const igBtnOn = (icn) => !!IG_BTN[icn?.dataset?.igBtn] && icn.dataset.iconName === IG_BTN[icn.dataset.igBtn].on;
export function igBtnSet(icn, on) {
  const spec = IG_BTN[icn?.dataset?.igBtn];
  if (!spec || igBtnOn(icn) === !!on) return false;
  const name = on ? spec.on : spec.off;
  icn.dataset.iconName = name;
  window._applyIconifyBlockStyle?.(icn, IG_ICONS[name], parseInt(icn.dataset.size, 10) || 24, parseInt(icn.dataset.rotation, 10) || 0);
  if (icn.dataset.iconColor) icn.style.color = icn.dataset.iconColor;   // 위 함수가 style 을 통째로 다시 쓴다 — 토큰이 비면 옛 색 그대로
  _paintIcon(icn, igToken(on ? spec.onTok : '--ui-ig-ink'));
  return true;
}

window.applyInstaPreset = applyInstaPreset;
window.igBtnOn = igBtnOn;
window.igBtnSet = igBtnSet;

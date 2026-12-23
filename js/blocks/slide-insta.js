/* slide-insta.js — SLIDE-BLOCK-PRESET-INSTA-01(0.9.16 32행 · 현빈 GO · 설계 DESIGN-SLIDE-INSTA-v2.2-샤샤-261222 · 지디 261222/261223)
 *   슬라이드 «Instagram» 프리셋 = 빈 칸마다 게시물 프레임 하나(머리 그리드 · 사진 에셋 4:5 · 단추 그리드 · 좋아요 · 글귀)를 «보통 블럭»으로 짓는다.
 *   지은 뒤엔 다 보통 블럭(프레임·에셋·텍스트·새 그리드·아이콘) — 새 블럭 종류 0 · 새 렌더 길 0 · 이력은 부르는 쪽(prop-slide) 한 칸.
 *   새 저장 키 = 아이콘 블럭 data-ig-btn(heart|save) 하나 — «특수기능 단추» 표식(켜짐 판정은 이름의 -outline 유무 · msFillState).
 *   색 = editor-base.css :root 의 --ui-ig-* 토큰을 읽은 값(소스에 박힌 색 0 · 폴백 색 0 — 빈 값이면 색을 안 바꾸고 경고 한 줄).
 *   아이콘 SVG = 아래 상수(오프라인 · 받기 0) · 칠 = currentColor.
 */
import { isFrameSlide, slideCells, setSlideLayout, readSlideState } from './slide-block.js';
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
/* 판 Ⓑ(게시물 420 absolute 가운데) 폐기 — 현빈 확정 261223 + QA3: 블럭 = Exclude padding 꽉 · 카드(칸) 폭 420 · 칸 = stack · 게시물 = 칸 폭 꽉 · 사진 정사각 = 칸 폭 기준 */
/* 카드 간격 32 = 섹션 좌우 패딩(32)과 같은 숨 — QA5 ① «16 보다 더» · Instagram 피드 캐러셀은 간격 0(한 장씩)·슬라이드 기본 16 이라 둘 다 근거 못 됨 */
export const IG_CARD_GAP = 32;
export const IG_DOT_GAP = 30;   // 카드↔점 갭(현빈 QA ① 지디 «8 은 너무 적다 → 30 고정») = 있는 슬라이드 키 dotGap(패널 «칸↔점 갭» · 0~40) · 새 키 0
export const IG_POST_W = 420;          // 카드(칸) 폭 = 게시물 폭(QA3)
export const IG_POST_PAD_Y = 12;      // 카드 위·아래 패딩(QA5 ④)
export const IG_PHOTO_RATIO = 1;      // 정사각(현빈 QA3 · 지디 261223 ③ · 4:5 걷음) = 높이/폭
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
  /* 카드 위·아래 패딩 = 프레임 padY 키(QA5 ④ · 머리 줄 위 10·글 아래 0 이던 것 → +12) · 좌우 0 = 사진이 카드 폭 꽉 */
  Object.assign(post.dataset, { padX: '0', padY: String(IG_POST_PAD_Y), gap: '0' });
  Object.assign(post.style, { width: '100%', flexShrink: '0', padding: `${IG_POST_PAD_Y}px 0px`, gap: '0px', minHeight: '0px' });
  const avatar = _asset(32, 32, 16);
  post.appendChild(_gridRow(['32px', '1fr', '24px'], 10, [avatar, _framed(_text('username', { bold: true })), _icon('material-symbols:more-horiz')]));
  post.appendChild(_asset(w, Math.round(w * IG_PHOTO_RATIO)).row);   // shortcut: 사진 폭 = 넣을 때 칸 폭 px(비율 사슬 기본 켬 = 손잡이로 바꿔도 같은 비율) · 뒤에 슬라이드 폭이 바뀌면 사진은 안 따라감 — 따라가야 하면 에셋 폭 % 꼴이 생길 때
  /* 단추 줄 = 4 칸(마지막 1fr 칸 안 오른쪽 끝에 저장) — 빈 칸을 두면 새 그리드 «빈 칸 최소 높이»(--fg-cell-min)가 줄을 92 로 키움(QA3 실측 · 넘침·빈칸 0) */
  const save = _icon(IG_BTN.save.off, 'save');
  Object.assign(save.block.style, { alignSelf: 'flex-end', marginLeft: 'auto', marginRight: '0px' });   // 오른쪽 끝 = 앱 흐름 정렬 꼴(align-self + margin auto/0 짝 · editor.js _alignByMarginIfStuck · keepFlowAlign 이 지킴)
  post.appendChild(_gridRow(['24px', '24px', '24px', '1fr'], 14, [
    _icon(IG_BTN.heart.off, 'heart'), _icon('material-symbols:chat-bubble-outline'), _icon('material-symbols:send-outline'), save]));
  post.appendChild(_framed(_text('좋아요 0개', { bold: true, pad: 12 })));
  /* 캡션 = 따로 본문 블럭(QA5 ③ · 현빈 «본문 블럭 없음» — 옛 판은 «username 글귀…» 한 덩이라 본문으로 안 보였음) · 두 줄 · 늘면 카드 높이가 따라감(igFitHeight) */
  post.appendChild(_framed(_text('글귀를 입력하세요\n두 번째 줄', { pad: 12, wrap: true })));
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
  /* QA3(현빈 · 지디 261223 · 참고 sld_jr54y_eia7f2r 사본 실측: data-full-bleed true · data-fb-w 없음 · 칸 간격 16 · 정지 꼴 키 없음 = 기본 줄) —
   * «Exclude padding» 켬(dataset.fullBleed · 블럭 = 섹션 패딩까지 꽉 · 렌더 applyBlockFullBleed) · 옆 칸과 간격 16 · 카드 폭 = 420px 가 되게 cardW %(그려진 블럭 폭에서 셈) · 새 키 0.
   * 앞 판(블럭 폭 420 인라인 · 가운데 auto · 단일 컷 · 간격 0)은 걷음 */
  block.dataset.fullBleed = 'true';
  /* 카드 가운데(지디 판 «가운데» 지킴 · 7aedd86eb 빨 P8) = 있는 정지 꼴 «가운데 캐러셀»(mode center · 둘째 카드가 가운데 · 양옆 카드 보임 · 현빈 사본 인스타 슬라이드도 이 꼴) · 새 키 0 */
  setSlideLayout(block, { mode: 'center', gap: IG_CARD_GAP, dots: 'bottom', dotGap: IG_DOT_GAP, ...Object.fromEntries(Object.entries(dot).filter(([, v]) => v)) });
  const bw = block.clientWidth;
  if (bw > 0) setSlideLayout(block, { cardW: Math.min(100, +(IG_POST_W / bw * 100).toFixed(3)) });   // shortcut: 카드 폭 % 라 뒤에 섹션 폭·패딩이 바뀌면 420 에서 벗어남 — px 카드 폭 키가 생기면 그걸로
  for (const c of empty) {
    /* 칸 = stack(세로 흐름) — prop-frame _convertFreeLayoutToStack 의 «빈 프레임» 갈래와 같은 키(빈 칸만 오므로 자식 옮김 0) · 그 함수는 이력 두 칸·패널 다시 그림을 해서 프리셋 한 칸을 깬다 → 키만 같게 */
    delete c.dataset.freeLayout; delete c.dataset.height; c.dataset.fullWidth = 'true';
    const post = makeInstaPost(c.clientWidth || IG_POST_W_FALLBACK);
    c.appendChild(post);
    [post, ...post.querySelectorAll('.frame-block')].forEach((f) => window.bindFrameDropZone?.(f));
    post.querySelectorAll('.text-block, .asset-block, .icon-block').forEach((b) => bindBlock(b));
    bindBlock(post); post.setAttribute('draggable', 'false');
  }
  igFitHeight(block);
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

/** 칸 높이 = 블럭 안 인스타 게시물 중 가장 큰 잰 높이(눈대중 상수 0 · 지디 261223) · 못 재면·같으면 손 0 · 1200 = normLayout 공용 상한(올리지 않음).
 *  프리셋 넣을 때 + 게시물 안 글을 칠 때(QA5 ③ 캡션이 늘면 카드가 따라감 · 줄면 줄어듦). 바뀌었으면 true. 이력 = 글 입력 쪽 그대로(새 칸 0). */
export function igFitHeight(block) {
  const posts = [...block.querySelectorAll(':scope > .sld-track > .sld-cell > [data-layer-name="Instagram"]')];
  const H = Math.max(0, ...posts.map((p) => p.offsetHeight));
  if (!H) return false;
  const h = Math.min(1200, Math.max(120, H));
  if (readSlideState(block).layout.h === h) return false;
  setSlideLayout(block, { h });
  return true;
}
/* shortcut: 게시물 판별 = 레이어 이름 «Instagram» — 사용자가 이름을 바꾸면 그 카드는 안 따라감 · 따로 표식 키가 생기면 그걸로 */
if (typeof document !== 'undefined') document.addEventListener('input', (e) => {
  const post = e.target?.closest?.('.sld-cell > [data-layer-name="Instagram"]');
  const block = post?.closest('.slide-block');
  if (block) requestAnimationFrame(() => igFitHeight(block));
}, true);

/* 캡션 손 편집(현빈 추가 · b-빨 8c50cdd96 실앱 «두 번 눌러도 편집 0» · 탑-b 261223) — 옛: 펼침 → 두 번 누름(글 프레임이 «파고듦»으로 먹음) → 또 두 번 누름 = 편집(3 단)
 * 게다가 같은 자리 거듭 누름은 클릭 수 3·4… 로 세어 dblclick 이 안 떠 다음 단으로 못 감. ⇒ 펼친 슬라이드의 인스타 게시물 글 위 «두 번 이상 누름»(dblclick · 클릭 수 ≥3)은
 * 그 글 블럭 제 dblclick(앱 편집 길 · block-drag)로 곧장 — 글 프레임 파고듦·«빈 곳 두 번 = 나옴»엔 안 감. 이미 편집 중이면 손 0(낱말 고르기 등 브라우저 몫). 공용 손 0 · 새 키 0 */
function _igTextDbl(e) {
  if (!e.isTrusted || (e.type === 'click' && e.detail < 3)) return;   // 제가 쏜 dblclick(아래)은 document capture 에도 오므로 거름 — 안 거르면 그걸 또 막고 또 쏨(실측)
  /* 펼친 칸 안 글 블럭·글 프레임은 골라지기 전엔 pointer-events none(파고듦 꼴 · 실측: 눌린 것 = 게시물 프레임) → 눌린 곳의 인스타 게시물에서 점을 품은 글 블럭을 잡음 */
  const post = e.target?.closest?.('.slide-block.sld-unfold > .sld-track > .sld-cell > [data-layer-name="Instagram"]');
  const tb = post && [...post.querySelectorAll('.text-block')].find((t) => { const r = t.getBoundingClientRect(); return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom; });
  if (!tb || tb.classList.contains('editing')) return;
  e.stopPropagation();
  tb.dispatchEvent(new MouseEvent('dblclick', { bubbles: false, cancelable: true, clientX: e.clientX, clientY: e.clientY, detail: 2 }));
  /* 클릭 수 3·4 = 브라우저가 이미 문단 통째를 (편집 전 글 밖까지) 골라 둠 → 친 글이 안 들어감(실측) · 고름이 글 밖이면 누른 자리에 커서 */
  const sel = window.getSelection?.(), ce = tb.querySelector('[contenteditable="true"]');
  if (ce && sel && !(sel.rangeCount && ce.contains(sel.getRangeAt(0).startContainer) && ce.contains(sel.getRangeAt(0).endContainer))) {
    const r = document.caretRangeFromPoint?.(e.clientX, e.clientY);
    sel.removeAllRanges();
    if (r && ce.contains(r.startContainer)) sel.addRange(r); else { const q = document.createRange(); q.selectNodeContents(ce); q.collapse(false); sel.addRange(q); }
  }
}
if (typeof document !== 'undefined') { document.addEventListener('dblclick', _igTextDbl, true); document.addEventListener('click', _igTextDbl, true); }

window.applyInstaPreset = applyInstaPreset;
window.igBtnOn = igBtnOn;
window.igBtnSet = igBtnSet;

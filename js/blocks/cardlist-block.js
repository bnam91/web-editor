/* ═══════════════════════════════════════════════════════════════════════════
   CARD LIST — 새 그리드 호스트 + class cardlist-block (0.9.16 · 설계 = 허브 DESIGN-0916-CARD-BLOCK-f7-v3.md · 현빈 GO 261222)

   모양: .frame-block.cardlist-block[data-layout="grid"][data-card-ratio="1:1"]   ← 호스트(id = 새 그리드 그대로 ss_ · 저장·복제·고르기·⌘Z = 새 그리드 길)
           └ .frame-block[data-grid-cell] = 카드 한 장(r9 = 안쪽 그리드 1×2 · 아래 «r9» 머리말)
                ├ .asset-block[data-card-role="img"]
                ├ .text-block[data-card-role="title"]
                └ .text-block[data-card-role="body"]
   ★저장 키 = class · data-card-ratio · data-card-role 셋뿐(일괄 값은 각 블럭 인라인에 씀 · 공통 키 0) · 로드 때 손 0(새 그리드 D1)
   ★일괄(1차) = Title·Body 글자 크기·색·굵기 + Image 비율·채움 방식 · 값이 다르면 Mixed · 넣기 한 번 = ⌘Z 한 번
   ★대상 카드 = 호스트 고름 → 모든 카드 · 칸 여러 개 고름(fg-cell-selected) → 고른 카드 · 칸 하나 → 그 카드
═══════════════════════════════════════════════════════════════════════════ */
import { sec } from '../props/_panel-frame.js';
import { buildTypographySectionHtml, buildFillSectionHtml } from '../props/_typo-section.js';   // 지디 판 261222 — Typography 공용 부품 그대로(닮은 꼴 새로 만들기 0)
import { isFrameGridHost, isFrameGridCell, readFrameGrid, frameGridCellTextSize, makeFrameGrid, applyFrameGrid, FRAME_GRID_CELL_TEXT_PX, FRAME_GRID_CELL_MIN_H } from '../frame-grid.js';
import { makeAssetBlock, makeTextBlock } from '../block-factory.js';
import { FILL_KINDS, fillHiddenOf, setFillHiddenKey, wireFillSection } from '../props/_fill-section.js';   // 라벨 칠 = 프레임 칠 한 자리(frame.paint)
import { leadMarkRowHTML, leadMarkSVG, wireLeadMark } from './lead-mark.js';
import { wireHexText, parseHex6, formatHex6, swatchHex, parseAlphaFromColor, alphaFromText, noticeAlphaText } from '../props/color-picker.js';
import { CARD_DEFAULT_OPTS, _cvbBuildGrad } from './canvas-block.js';   // r8 — 라벨 처음 칠·제목 크기 = 옛 카드(cvb) 처음 값 그대로(새 값 0)   // 색 코드 칸 배선 한 자리(color-hex-wiring-ssot · 입력 = 적용 · Enter/change = 커밋)   // 라벨 앞 머리표 = 옛 카드·아이콘 텍스트와 같은 부품

export const CARDLIST_CLS = 'cardlist-block';
export const CARD_RATIOS = Object.freeze({ '1:1': 1, '4:3': 3 / 4, '3:4': 4 / 3, '16:9': 9 / 16 });   // 키 = 가로:세로 · 값 = 높이/너비
const CARD_RATIO_DEFAULT = '1:1';
const CARDLIST_NEW_W = 360;   // 옛 카드 처음 폭(canvas-block 360×480 · 레드팀 F01)
const PICK = 'fg-cell-selected';   // frame-grid.js 칸 고름 클래스(같은 이름)
const TEXT_SEL = '.tb-h1, .tb-h2, .tb-h3, .tb-body, .tb-caption, .tb-label';
const WEIGHTS = ['100', '200', '300', '400', '500', '600', '700', '800', '900'];   // 공용 굵기 select 와 같은 값

export const isCardListHost = (el) => !!el?.classList?.contains(CARDLIST_CLS) && isFrameGridHost(el);
export const cardListHostOf = (el) => (isCardListHost(el) ? el : isFrameGridCell(el) && isCardListHost(el.parentElement) ? el.parentElement : null);
const _cards = (host) => readFrameGrid(host).cells.sort((a, b) => a.r - b.r || a.c - b.c).map((k) => k.el);
export const cardNumberOf = (cell) => _cards(cell.parentElement).indexOf(cell) + 1;
const _ratioKey = (host) => (host.dataset.cardRatio in CARD_RATIOS ? host.dataset.cardRatio : CARD_RATIO_DEFAULT);
/** 대상 카드 — 호스트 = 전부 · 고른 칸 둘 이상 = 그것들 · 칸 하나 = 그 칸 */
export function cardTargets(ss) {
  const host = cardListHostOf(ss); if (!host) return [];
  if (ss === host) return _cards(host);
  const picks = ss.classList.contains(PICK) ? [...host.querySelectorAll(`:scope > .${PICK}`)] : [];
  return picks.length > 1 ? picks : [ss];
}
/* r9(현빈 설계 · 지디 갈음) 카드 = 바깥 칸 > 안쪽 새 그리드 1×2(data-card-role=grid · Grid) > a1 칸(media · 그림) · a2 칸(label · Title·Body) · 줄 간격 0
   a1 줄 = px(그림 높이) · a2 줄 = auto(글 높이) · 그림:글 = data-card-img-pct(처음 76 = 옛 카드 imgRatio) — 새 그리드 줄은 auto|px 만 받음(fr 0) ⇒ a1 = a2 높이 × p/(100−p) */
const _SKIP = /^(grid|media|label(-top|-box)?)$/;   // 카드 안 묶음 층(안쪽 그리드·칸·a2 안 Label 프레임) — 클릭 길에서 투명
const _grid = (card) => card?.querySelector?.(':scope > [data-card-role="grid"]') || null;
const _gc = (card, role) => _grid(card)?.querySelector(`:scope > [data-card-role="${role}"]`) || null;
const _labs = (card) => [...(_grid(card)?.querySelectorAll(':scope > [data-card-role^="label"]') || [])];
const _role = (card, role) => (role === 'img' ? _gc(card, 'media')?.querySelector(':scope > [data-card-role="img"]') : _gc(card, 'label')?.querySelector(`:scope > [data-card-role="label-box"] > [data-card-role="${role}"]`)) || null;   // 보완 ③ a2 › Label › Title·Body
/** el 을 품은 카드(카드 목록 호스트 바로 아래 칸) · 없으면 null */
const _cardOf = (el) => { for (let k = el?.closest?.('[data-grid-cell="true"]'); k; k = k.parentElement?.closest('[data-grid-cell="true"]')) if (isCardListHost(k.parentElement)) return k; return null; };
const _textEl = (b) => b?.querySelector(TEXT_SEL) || null;

/** 그림 비율 다시 맞춤 — 열 수·열 비율이 바뀐 뒤(frame-grid.js 가 부름) · 넣을 때 · 비율 바꿀 때 */
export function cardListFit(host) {
  if (!isCardListHost(host)) return;
  _applyLabel(host);
  _fitText(host);
  const pct = _imgPct(host), r = CARD_RATIOS[_ratioKey(host)];
  _cards(host).forEach((k) => _fitMedia(k, pct, r, _labelPos(host)));
}
/* r9 ⓓ(지디 판) 카드 안 글 크기 — 기준 폭 360(옛 카드)에서 제목 꼴 H1 40(= 옛 titleSize)·H2 36·H3 32 · 폭 따라 clamp(round(기준×폭/360), 바닥, 기준) · 바닥 H1 32·H2 30·H3 28 · 본문 = 칸 기본 24(13249 ⑨)
   고침 때 = 넣을 때·Type 바꿈(frameGridCellTextSize 가 부름) · 열/폭 바뀔 때(cardListFit) — 손 크기 손 0 = 지금 값이 «직전 폭의 자동 값»과 같을 때만(새 키 0)
   shortcut: 직전 폭은 쪽 기억(_lastW · 저장 0) — 다시 연 뒤엔 Card 패널이 한 번 그려져야(호스트·카드 고름) 기억이 생김 · 고르지 않고 폭이 바뀌는 길이 생기면 그 길에서도 _seedW */
const _H_BASE = { 'tb-h1': CARD_DEFAULT_OPTS.titleSize, 'tb-h2': 36, 'tb-h3': 32 }, _H_FLOOR = { 'tb-h1': 32, 'tb-h2': 30, 'tb-h3': 28 };
const _clsOf = (el) => Object.keys(FRAME_GRID_CELL_TEXT_PX).find((c) => el.classList.contains(c)) || '';
const _autoPx = (cls, w) => (_H_BASE[cls] ? Math.min(_H_BASE[cls], Math.max(_H_FLOOR[cls], Math.round((_H_BASE[cls] * w) / CARDLIST_NEW_W))) : FRAME_GRID_CELL_TEXT_PX[cls] || 0);
/** 카드 칸 안 글 크기(px) — 카드 목록 칸이 아니면 0(frame-grid.js frameGridCellTextSize 가 부름 → 0 = 칸 표 값) */
export const cardListTextPx = (cell, cls) => { const k = _cardOf(cell); return k?.offsetWidth ? _autoPx(cls, k.offsetWidth) : 0; };
const _lastW = new WeakMap();
const _seedW = (host) => _cards(host).forEach((k) => { if (!_lastW.has(k) && k.offsetWidth) _lastW.set(k, k.offsetWidth); });
const _cardTexts = (k) => _labs(k).flatMap((l) => [...l.querySelectorAll(':scope > [data-card-role="label-box"] > .text-block')]).map(_textEl).filter(Boolean);
function _fitText(host) {
  for (const k of _cards(host)) {
    const w = k.offsetWidth, prev = _lastW.get(k); if (!w) continue;
    if (prev && prev !== w) _cardTexts(k).forEach((el) => { const c = _clsOf(el); if (c && parseFloat(el.style.fontSize) === _autoPx(c, prev)) el.style.fontSize = `${_autoPx(c, w)}px`; });
    _lastW.set(k, w);
  }
}
/** 9499 — 카드 안쪽 그리드 줄 경계 끌기(frame-grid.js _onGutterDown 이 틱마다 부름) → 끈 그림 줄 ÷ 카드 높이 = 호스트 Image ratio(%) → 모든 카드 같이(가로:세로 고름이면 % 꼴로 넘어감) · 이력 = 그 끌기 한 칸(⌘Z = 옛 Ratio 꼴까지) */
export function cardListRowDrag(g, i, want) {   // want = 끈 줄의 바닥 전 값(그림 칸 바닥 = 에셋 높이라 줄이는 쪽이 막혀서 · 카드가 에셋을 다시 맞춤)
  const card = g?.parentElement, host = isFrameGridCell(card) ? cardListHostOf(card) : null;
  if (!host || _grid(card) !== g) return false;
  const rows = readFrameGrid(g).rows, med = _gc(card, 'media'), px = (c) => parseFloat(rows[+c.dataset.gr || 0]) || c.offsetHeight;
  const labs = _labs(card).filter((l) => l.style.display !== 'none'), w = card.offsetWidth; if (!med || !labs.length || !w) return false;
  /* 지디 판 — ① 키우는 쪽: 라벨이 글 최소(Label 프레임 높이)에 닿기 전 = 카드 높이 고정 · 닿은 뒤 = 카드가 그만큼 늚(라벨 = 최소) · 줄이는 쪽 = 고정
     ② 가로:세로(% 아님)에서 끌기 시작 = 그때 카드 높이를 지킴(튐 0) — 높이 = 끌기 «처음» 카드 높이(틱마다 바뀐 값 말고) */
  if (g._rdH0 == null || g._rdH0.at !== window.__fgRowDrag) g._rdH0 = { at: window.__fgRowDrag, H: _imgPct(host) ? _cardH(card) : card.offsetHeight, A: px(med) };
  const labMin = labs.reduce((n, l) => n + (l.querySelector(':scope > [data-card-role="label-box"]')?.offsetHeight || 0), 0);
  let H = g._rdH0.H;
  const rowPx = (c) => (+c.dataset.gr === i && Number.isFinite(want) ? want : px(c));
  const dragged = +med.dataset.gr === i ? rowPx(med) : H - labs.reduce((n, l) => n + Math.max(rowPx(l), l.querySelector(':scope > [data-card-role="label-box"]')?.offsetHeight || 0), 0);   // 끈 줄 = 그림 줄이면 그 값 · 라벨 줄이면 나머지
  const ov = /^overlay-/.test(_labelPos(host));
  const aMin = med.children.length ? 0 : ov ? 1 : FRAME_GRID_CELL_MIN_H;   // 빈 그림 칸 바닥 — 분리 = 빈 칸 최소(css --fg-cell-min) · 겹침 = 1(카드 = 라벨 다 보이는 최소까지 · 빈 칸 최소 = css 카드 목록 줄이 풂)
  let a1 = Math.max(aMin, dragged);
  if (ov) {
    /* 겹침(지디 판) = 끈 만큼 카드가 따라 늚 · 라벨 줄 = 그대로(그림 위 겹친 채 · 카드 배경 그대로) · 라벨 줄을 끌면 그 줄만(라벨 다 보임 = 최소) */
    const box = (l) => l.querySelector(':scope > [data-card-role="label-box"]')?.offsetHeight || 0, boxSum = labs.reduce((n, l) => n + box(l), 0);
    if (+med.dataset.gr === i) {   // 그림 줄 끌기: 카드 = 처음 높이 + 끈 만큼 · 그림 칸이 바닥에 닿은 뒤 = 라벨 줄이 내줌(라벨 상자 높이까지) — 시작 라벨 줄이 상자보다 커도 최소 = 라벨만
      if (g._rdH0.L == null) g._rdH0.L = labs.reduce((n, l) => n + Math.max(px(l), box(l)), 0);   // 시작 라벨 줄 = «그려진» 높이(저장 줄 36px 이어도 글이 74 면 74 · 저장값만 보면 바닥에서 그림 줄이 75−36 = 39 남아 113 — f8 실앱 재현)
      if (g._rdH0.HR == null) g._rdH0.HR = card.offsetHeight;   // 시작 카드 = 그려진 높이(라벨 글이 저장 줄보다 커서 늘어난 꼴 포함 · 첫 틱 = A 와 같은 때)
      H = Math.max(aMin + boxSum, g._rdH0.HR + (rowPx(med) - g._rdH0.A));
      a1 = Math.max(aMin, H - g._rdH0.L);
    } else {   // 라벨 줄 끌기(위 꼴): 그 줄만(라벨 다 보임 = 최소) · 카드 = 그림 + 라벨
      a1 = Math.max(aMin, g._rdH0.A);
      H = a1 + labs.reduce((n, l) => n + Math.max(rowPx(l), box(l)), 0);
    }
  } else if (a1 > H - labMin) H = a1 + labMin;   // ① 분리 = 라벨 최소에 닿은 뒤만 카드가 늘어남
  host.dataset.cardHRatio = String(Math.round((H / w) * 1e6) / 1e6);
  host.dataset.cardImgPct = String(Math.min(IMG_PCT_MAX, Math.max(ov ? 0.1 : IMG_PCT_MIN, Math.round((a1 * 1000) / H) / 10)));
  cardListFit(host);
  return true;
}
/** CARD-IMG-RATIO-CANVAS-DRAG-01(현빈 18946) — 겹침(overlay-top·bottom) 카드 칸 고름이면 그 카드 a2 안 Label 프레임(안쪽 그리드 손잡이를 세울 «칸 안 블럭») · 아니면 null(overlay-handles.js 가 부름) */
export function cardListOverlayInner(ss) {
  const host = isFrameGridCell(ss) ? cardListHostOf(ss) : null;
  if (!host || !/^overlay-(top|bottom)$/.test(_labelPos(host)) || _labelHide(host)) return null;
  return _gc(ss, 'label')?.querySelector(':scope > [data-card-role="label-box"]') || null;
}
/** r9 ⓑ 열 «+»(frame-grid.js 가 부름) — 옛 카드 «+» 꼴: 폭 = 100%(가운데) */
export function cardListAfterAddCol(host) {
  if (!isCardListHost(host)) return;
  delete host.dataset.width; host.style.width = '100%'; host.style.margin = ''; host.style.alignSelf = '';   // prop-frame.js 폭 칸 비움(PARITY 36)과 같은 꼴
  window.applyFrameGrid?.(host); cardListFit(host);
}

/* F07(레드팀 · 옛 카드 «Image ratio» 그림:글) — data-card-img-pct = 카드 높이 중 그림 몫(%) · 있으면 가로:세로 비율 대신 이것
   그림 높이 = 나머지(글·사이·안 여백) × p/(100−p) → 그림 / 카드 = p%
   shortcut: 한 행 안 카드 글 길이가 다르면 칸이 가장 긴 카드 높이로 늘어 짧은 카드는 p% 보다 작게 보임 — 카드마다 다른 글이 잦으면 행 높이째 맞춤으로 */
const IMG_PCT_MIN = 20, IMG_PCT_MAX = 90;   // 옛 #cvb-img-ratio 와 같은 범위(그 밖 = 가까운 끝)
const _imgPct = (host) => { const v = parseFloat(host.dataset.cardImgPct); return v > 0 && v <= IMG_PCT_MAX ? v : 0; };   // 바닥 = 0 초과(겹침 손잡이가 라벨만 남기는 데까지 내림 · 패널 칸은 여전히 IMG_PCT_MIN~MAX 로 자름)   // 9499 줄 끌기 = 소수 하나(끈 px 그대로 · 패널 칸·옛 정수 값은 그대로 읽힘)
const CARD_H_RATIO = CARD_DEFAULT_OPTS.height / CARD_DEFAULT_OPTS.width;   // 보완 ① 카드 = 옛 360×480 꼴(폭 따라)
/* 9499 지디 판 둘 — 카드 높이/폭 = 호스트 data-card-h-ratio(줄 끌기가 씀 · 없으면 옛 360×480 · 내림 = 옛 «+» 실측 391×522 꼴) */
const _hRatio = (host) => { const v = parseFloat(host?.dataset.cardHRatio); return v > 0 ? v : 0; };
const _cardH = (card) => { const r = _hRatio(card.parentElement), w = card.offsetWidth; return r ? Math.round(w * r) : Math.floor(w * CARD_H_RATIO); };
function _fitMedia(card, pct, r, pos = 'bottom') {   // 줄 px — a1 = 카드 높이 × p% · 라벨 = 나머지(둘이면 반씩) · 비율(Ratio) 고름 = a1 폭×비 · 라벨 auto · 숨김 = a1 = 카드 높이
  const g = _grid(card), med = _gc(card, 'media'), a = _role(card, 'img'); if (!g || !med || !card.offsetWidth) return;
  const w = card.offsetWidth, labs = _labs(card).filter((l) => l.style.display !== 'none');
  const H = _cardH(card);
  const a1 = !labs.length ? H : pct ? Math.round((H * pct) / 100) : Math.round(w * r), rest = pct ? H - a1 : 0;   // 카드 높이 = 폭 따라 고정(지디 판 · 줄 끌기도 라벨이 내줌)
  const mid = pos === 'overlay-center' && labs.length ? Math.floor(a1 / 2) : 0;   // 겹침 가운데 = 위 반 줄 + 띠 + 아래 반(안쪽 그리드 아래 여백 · 칸 겹치기 0)
  g.style.paddingBottom = mid ? `${a1 - mid}px` : '';
  const rows = readFrameGrid(g).rows; rows[+med.dataset.gr || 0] = `${mid || a1}px`;
  labs.forEach((l, i) => { const each = Math.floor(rest / labs.length); rows[+l.dataset.gr || 0] = rest ? `${i === labs.length - 1 ? rest - each * (labs.length - 1) : each}px` : 'auto'; });
  g.dataset.gridRows = JSON.stringify(rows.map((t) => ({ s: t }))); applyFrameGrid(g);
  if (a?.offsetWidth) window.frameGridFitAsset?.(a, a1 / a.offsetWidth);
}

/* ── 라벨(현빈 261223 «옛 카드 라벨 기능 전부») — 옛 canvas-block labelPos/textHide/textBg/lead 의 뜻 그대로 ──
   호스트 키: data-card-label-pos = top|bottom(기본)|overlay-top|overlay-bottom|overlay-center · data-card-label-hide = true
   겹침 = 칸을 한 칸 grid 로 겹쳐 그림(그림·라벨 같은 자리 · 라벨 align-self) — absolute 0(절대배치 프레임 끌기 길 안 탐)
   칠 = 라벨 프레임 칠(모든 카드) · 머리표 = 카드 칸 dataset(lead-mark 키 이름 그대로) → 제목 글 앞 svg
   both(옛 «Above and below») = 그림 위에 둘째 라벨(data-card-role=label-top · 처음 = 아래 라벨 사본 · 글은 따로) · 다른 위치로 가면 둘째 라벨 걷음(⌘Z 로 돌아옴)
   shortcut: 역할 일괄(Title·Body 크기·색·굵기)은 아래 라벨 글만 — 위 라벨 글도 같이 바꿔 달라는 줄이 오면 _role 을 둘로 */
export const LABEL_POS = Object.freeze(['top', 'bottom', 'both', 'overlay-top', 'overlay-bottom', 'overlay-center']);
const _labelPos = (host) => (LABEL_POS.includes(host.dataset.cardLabelPos) ? host.dataset.cardLabelPos : 'bottom');
const _labelHide = (host) => host.dataset.cardLabelHide === 'true';
function _applyLabel(host) {   // 위치 = 안쪽 그리드 줄 차례 · 숨김 = 라벨 칸 감춤 · 겹침(overlay-*) = 다음 판(현빈 확인 뒤 · 그림 → 바깥 칸 배경) — 지금은 따로 꼴 자리
  const pos = _labelPos(host), hide = _labelHide(host);
  for (const k of _cards(host)) {
    const g = _grid(k), lab = _gc(k, 'label'), med = _gc(k, 'media'); if (!g || !lab || !med) continue;
    let lt = _gc(k, 'label-top');
    if (pos === 'both' && !lt) {
      lt = lab.cloneNode(true); lt.dataset.cardRole = 'label-top';
      [lt, ...lt.querySelectorAll('[id]')].forEach((e) => { if (e.id) e.id = _freshId(e.id); }); lt.classList.remove('selected'); lt.querySelectorAll('.selected').forEach((e) => e.classList.remove('selected'));
      g.appendChild(lt);
      lt.querySelectorAll('.text-block, .asset-block').forEach((b) => { b._blockBound = false; window.bindBlock?.(b); });
      [lt, ...lt.querySelectorAll('.frame-block')].forEach((f) => { f._subSecBound = false; window.bindFrameDropZone?.(f); });
    } else if (pos !== 'both' && lt) { lt.remove(); lt = null; }
    const mt = readFrameGrid(g).rows[+med.dataset.gr || 0] || 'auto';
    const order = pos === 'top' || pos === 'overlay-top' ? [lab, med] : pos === 'both' ? [lt, med, lab] : [med, lab];
    order.forEach((c, i) => { c.dataset.gr = String(i); c.dataset.gc = '0'; g.appendChild(c); });   // DOM 차례 = 줄 차례(레이어 줄 차례)
    g.dataset.gridRows = JSON.stringify(order.map((c) => ({ s: c === med ? mt : 'auto' })));
    for (const l of [lab, lt]) if (l) l.style.display = hide ? 'none' : '';
    _moveImg(k, pos.startsWith('overlay-') && !hide);
    const R = parseInt(k.dataset.radius, 10) || 0, last = pos === 'overlay-center' ? null : [...order].reverse().find((c) => c.style.display !== 'none');   // ⑤ 띠(맨 아래 칸) 아래 모서리 = 카드 모서리
    for (const c of order) for (const sd of ['borderBottomLeftRadius', 'borderBottomRightRadius']) c.style[sd] = c === last && R ? `${R}px` : '';
    applyFrameGrid(g);
    _applyLead(k);
  }
}
/* ④ 겹침(현빈 9499 · 지디 설계) — 그림을 a1 에서 바깥 칸(카드) 배경 그림으로 옮김 · 풀면 되돌림 · 한 번 = cardListApply 이력 한 칸(⌘Z = 통째 표본)
   빈 그림(자리표시) = 카드 배경 자리표시(체크 무늬 · bgImgEmpty + sec-bg-empty = 칸 «Show checker» 와 같은 키)로 옮김 → 빈 카드도 카드 통째 위에 띠 */
function _moveImg(card, toBg) {
  const med = _gc(card, 'media'); if (!med) return;
  const a = med.querySelector(':scope > [data-card-role="img"]');
  const src = a && (a.dataset.imgSrc || a.querySelector('img.asset-img')?.getAttribute('src') || '');   // r9q f4 값 ① — 그림 넣는 길마다 키가 달라(dataset.imgSrc 없이 img src 만) 빈 그림으로 셈 → 둘 다 봄
  if (toBg && a) {
    if (src) { card.dataset.bgImg = src; card.dataset.bgSize = a.dataset.fit === 'contain' ? 'contain' : 'cover'; window.applyFrameBgImageInline?.(card); }
    else { card.dataset.bgImgEmpty = '1'; card.classList.add('sec-bg-empty'); }
    a.remove();
  } else if (!toBg && !a && (card.dataset.bgImg || card.dataset.bgImgEmpty === '1')) {
    const { block } = makeAssetBlock(); block.dataset.cardRole = 'img'; block.dataset.layerName = 'Image';
    if (card.dataset.bgSize === 'contain') block.dataset.fit = 'contain';
    med.appendChild(block); if (card.dataset.bgImg) window.setAssetImageFromSrc?.(block, card.dataset.bgImg); window.bindBlock?.(block);
    delete card.dataset.bgImg; delete card.dataset.bgSize; delete card.dataset.bgImgEmpty; card.classList.remove('sec-bg-empty');
    for (const p of ['backgroundImage', 'backgroundSize', 'backgroundPosition', 'backgroundRepeat']) card.style[p] = '';
  }
}
function _applyLead(card) {   // 위·아래 라벨 제목 둘 다(옛 카드 슬롯마다 머리표)
  _labs(card).flatMap((l) => [...l.querySelectorAll(':scope > [data-card-role="label-box"] > [data-card-role="title"]')]).forEach((t) => {
    const el = _textEl(t); if (!el) return;
    el.querySelector(':scope > .lead-mark')?.remove();
    if (card.dataset.leadKind === 'shape') { el.insertAdjacentHTML('afterbegin', leadMarkSVG(card.dataset, { inline: true })); el.firstElementChild.setAttribute('contenteditable', 'false'); }
  });
}
const _LEAD_KEYS = ['leadKind', 'leadShape', 'leadColor', 'leadStarN', 'leadStarInner'];
function _wireLead(ss) {
  const cards = cardTargets(ss);
  wireLeadMark('cdl', {   // id = cdl-lead-*(부품이 -lead- 를 붙임)
    set: (patch) => cards.forEach((k) => { for (const [d, v] of Object.entries(patch)) { if (v == null) delete k.dataset[d]; else k.dataset[d] = v; } _applyLead(k); }),
    commit: () => { window.pushHistory?.('카드 머리표'); window.scheduleAutoSave?.(); },
    rerender: () => window.showFrameProperties?.(ss),
  });
}
const _posBtn = (p, t, svg, cur) => `<button type="button" class="prop-align-btn${cur === p ? ' active' : ''}" data-cdl="label:pos" data-pos="${p}" title="${t}"><svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.3">${svg}</svg></button>`;
/* ④ 띠 그라데이션 넷 = 옛 카드 Gradient 단추(prop-simple-card.js cvb-grad-preset) 값 그대로 · 칠 = 라벨 칸 dataset.bg(프레임 칠 키 · 그라데이션 문자열 = 프레임 내보내기 bgGradient 길) */
const _GRADS = { down: ['Darker at bottom', '↓', 180, 0, 85], up: ['Darker at top', '↑', 0, 0, 85], strong: ['Strong at bottom', '⇊', 180, 30, 95], even: ['Even dark', 'Even', null, 0, 85] };
const _gradOf = (g) => (_GRADS[g] ? _cvbBuildGrad(_GRADS[g][2], _GRADS[g][3], _GRADS[g][4]) : '');
function _labelSecHTML(host, cards) {
  if (!cards.some((k) => _gc(k, 'label'))) return '';
  const pos = _labelPos(host), hide = _labelHide(host), ov = pos.startsWith('overlay-');
  const mode = hide ? 'hide' : ov ? 'overlay' : 'separate';
  _cards(host).forEach((k) => window.__gdTextTone?.warmImageTone?.(k.dataset.bgImg || _role(k, 'img')?.dataset.imgSrc || _role(k, 'img')?.querySelector('img.asset-img')?.getAttribute('src')));   // 카드 라벨 R1 — 패널 열 때 그림 밝기를 미리 읽어 둠(겹침 누를 때 이미 있게 · 결과 = 메모리만)
  const fillK = _same(_cards(host).map((k) => { const v = _gc(k, 'label')?.dataset.bg || ''; return /^#[0-9a-f]{6}$/i.test(v) || /^rgba?\(/i.test(v) ? `${swatchHex(v)}|${parseAlphaFromColor(v)}` : ''; }));   // 칠 키(dataset.bg) 정본 · 투명 = '' · 0.9.16 — 색 + 알파 한 쌍(rgba 도 같은 칠)
  const fill = fillK ? fillK.split('|')[0] : fillK, fillA = fillK ? Number(fillK.split('|')[1]) : 100;
  const fillHid = _same(_cards(host).flatMap((k) => _labs(k).map((lab) => fillHiddenOf(lab))));   // 라벨 바탕 눈(Figma Fill 줄 눈) · 섞임 = mixed
  const grad = _gc(_cards(host)[0], 'label')?.dataset.bg || '';
  const L = (k) => Object.fromEntries(_LEAD_KEYS.filter((d) => k.dataset[d] != null).map((d) => [d, k.dataset[d]]));
  return `
      <span class="prop-field-label">Label mode</span>
      <div class="prop-row"><div class="prop-align-group">${[['separate', 'Separate'], ['overlay', 'Overlay'], ['hide', 'Hidden']].map(([m, t]) => `<button type="button" class="prop-align-btn${mode === m ? ' active' : ''}" data-cdl="label:mode" data-mode="${m}" title="${t}">${t}</button>`).join('')}</div></div>
      <div class="prop-row"><span class="prop-label" title="Label position">Label position</span><div class="prop-align-group">${!ov
        ? _posBtn('top', 'Above', '<rect x="2" y="2" width="12" height="3.5" fill="currentColor"/><rect x="2" y="6.5" width="12" height="7.5"/>', pos) + _posBtn('bottom', 'Below', '<rect x="2" y="2" width="12" height="7.5"/><rect x="2" y="10.5" width="12" height="3.5" fill="currentColor"/>', pos) + _posBtn('both', 'Above and below', '<rect x="2" y="2" width="12" height="2.5" fill="currentColor"/><rect x="2" y="5.5" width="12" height="5"/><rect x="2" y="11.5" width="12" height="2.5" fill="currentColor"/>', pos)
        : _posBtn('overlay-top', 'Overlay top', '<rect x="2" y="2" width="12" height="12"/><rect x="2" y="2" width="12" height="3.5" fill="currentColor" opacity="0.7"/>', pos) + _posBtn('overlay-bottom', 'Overlay bottom', '<rect x="2" y="2" width="12" height="12"/><rect x="2" y="10.5" width="12" height="3.5" fill="currentColor" opacity="0.7"/>', pos) + _posBtn('overlay-center', 'Overlay center', '<rect x="2" y="2" width="12" height="12"/><rect x="2" y="6.5" width="12" height="3" fill="currentColor" opacity="0.7"/>', pos)}</div></div>
      <div class="prop-row"><span class="prop-label" title="Label fill for all cards">Fill (all cards)</span></div>
      ${buildFillSectionHtml({ p: 'cdl-label', bare: true, colorHex: fill || '#ffffff', alpha: fillA, eye: fillHid ?? 'mixed', mix: { color: { mixed: fill == null } } })}
      <div class="prop-row"><span class="prop-label" title="Label gradient for all cards">Gradient</span><div class="prop-align-group">${Object.entries(_GRADS).map(([g, [t, sym]]) => `<button type="button" class="prop-align-btn${grad === _gradOf(g) ? ' active' : ''}" data-cdl="label:grad" data-grad="${g}" title="${t}">${sym}</button>`).join('')}</div></div>
      ${leadMarkRowHTML('cdl', L(cards[0]))}`;
}
const _freshId = (old) => `${String(old).split('_')[0] || 'id'}_${Math.random().toString(36).slice(2, 9)}`;
/** 열·행을 늘려 생긴 빈 카드 = 읽는 차례로 바로 앞 카드 내용 사본(설계 v3 ① «패널 피커로 늘림») */
export function cardListFillEmpty(host) {
  if (!isCardListHost(host)) return 0;
  let n = 0, prev = null;
  for (const k of _cards(host)) {
    if (k.children.length || !prev) { if (k.children.length) prev = k; continue; }
    [...prev.children].forEach((ch) => { const cl = ch.cloneNode(true); if (cl.id) cl.id = _freshId(cl.id); cl.querySelectorAll('[id]').forEach((e) => { e.id = _freshId(e.id); }); cl.classList.remove('selected'); k.appendChild(cl); });
    k.querySelectorAll(window.SECTION_BLOCK_TYPE_SEL || '.text-block, .asset-block').forEach((b) => { b._blockBound = false; window.bindBlock?.(b); });
    k.querySelectorAll('.frame-block').forEach((f) => { f._subSecBound = false; window.bindFrameDropZone?.(f); });   // 라벨 프레임
    ['leadKind', 'leadShape', 'leadColor', 'leadStarN', 'leadStarInner'].forEach((d) => { if (prev.dataset[d] != null) k.dataset[d] = prev.dataset[d]; });   // 머리표도 앞 카드 따라
    _cardTexts(k).forEach((el) => frameGridCellTextSize(_gc(k, 'label'), el, _clsOf(el))); _lastW.set(k, k.offsetWidth);   // r9q f4 값 ③ — 새 카드 글 = 그 카드 폭 자동 크기(앞 카드 손 크기 안 베낌 · 손 크기는 그 카드만)
    if (prev.dataset.radius) { k.dataset.radius = prev.dataset.radius; k.style.borderRadius = prev.style.borderRadius; k.dataset.clipContent = 'true'; }   // ⑤ 새 카드도 같은 모서리   // 사본 글 = 앞 카드의 직전 폭 자동 값
    prev = k; n++;
  }
  return n;
}
const CARD_PH = Object.freeze({ title: '제목', body: '설명' });   // 보완 ④ 카드 안 자리글(지디 판 · 카드 밖 = 공용 긴 꼴)
/** Type 바꿈 뒤(editor.js 숫자 키가 부름) — 카드 안 제목·설명이면 짧은 자리글 유지 + 머리표 다시 · 카드 밖 = 손 0 */
export function cardListTypeChanged(tb, ce, wasPh) {
  const role = tb?.dataset?.cardRole, card = _cardOf(tb); if (!card || !CARD_PH[role] || !ce) return;
  ce.dataset.placeholder = CARD_PH[role];
  if (wasPh) { ce.textContent = CARD_PH[role]; ce.dataset.isPlaceholder = 'true'; }
  _applyLead(card);
}
function _seedCard(cell) {
  const g = makeFrameGrid({ cols: 1, rows: ['auto', 'auto'], colGap: 0, rowGap: 0 });   // 설계 = 1×2 · 줄 간격 0
  g.dataset.cardRole = 'grid';
  const [med, lab] = readFrameGrid(g).cells.sort((a, b) => a.r - b.r).map((k) => k.el);
  med.dataset.cardRole = 'media'; lab.dataset.cardRole = 'label';
  const { block: img } = makeAssetBlock();
  img.dataset.cardRole = 'img'; img.dataset.layerName = 'Image';
  med.appendChild(img);
  FILL_KINDS.find((f) => f.kind === 'frame').paint(lab, CARD_DEFAULT_OPTS.textBg);   // r8 F10 라벨 처음 칠 = 옛 카드
  lab.style.justifyContent = 'center'; lab.dataset.justifyContent = 'center';   // 글 = a2 세로 가운데(새 그리드 새 칸 꼴 · frame-grid addFrameGrid)
  const box = window.makeFrameBlock({ fullWidth: true, bg: 'transparent' });   // 보완 ③ a2 › Label 프레임 하나 › Title·Body
  box.dataset.cardRole = 'label-box'; box.dataset.layerName = 'Label';
  lab.appendChild(box);
  for (const [role, type, name] of [['title', 'h1', 'Title'], ['body', 'body', 'Body']]) {   // r9 — 처음 제목 = H1(넣을 때 1×1 360 = 40 · 옛 카드)
    const { block } = makeTextBlock(type);
    block.dataset.cardRole = role; block.dataset.layerName = name;
    const ce = _textEl(block); ce.dataset.placeholder = ce.textContent = CARD_PH[role]; ce.style.textAlign = CARD_DEFAULT_OPTS.textAlign;   // 보완 ② 가운데(옛 textAlign) · ④ 짧은 자리글(지디 판)
    box.appendChild(block);
  }
  cell.appendChild(g);
  _cardTexts(cell).forEach((el) => frameGridCellTextSize(lab, el, _clsOf(el)));   // r9 ⓓ 칸 안에 든 뒤 = 카드 폭으로 잼
  [g, med, lab, box].forEach((f) => { f._subSecBound = false; window.bindFrameDropZone?.(f); });
  cell.querySelectorAll('.text-block, .asset-block').forEach((b) => window.bindBlock?.(b));
}
/** 넣기 입구 — 메뉴 «Card List». 이름이 add…Block 이라 insert-history.js 가 저절로 감쌈(안쪽 addFrameGrid 는 깊이 2 = 바깥 한 번만 찍힘 · ⌘Z 한 번) */
function addCardListBlock() {
  if (!window.getSelectedSection?.()) { window.showNoSelectionHint?.(); return null; }   // 안내 한 벌(block-add-noselection-hint) · addFrameGrid 도 같은 문을 봄
  const id = window.addFrameGrid?.({ cols: 1, rows: ['auto'], colGap: CARD_DEFAULT_OPTS.cardGap, rowGap: CARD_DEFAULT_OPTS.cardGap });   // 보완 ① 카드 사이 = 옛 cardGap(«+» 뒤 카드 폭 = 옛 실측 꼴)   // r9 ⓐ 처음 = 1×1(옛 카드 한 장)
  const host = id && document.getElementById(id);
  if (!host) return null;
  host.classList.add(CARDLIST_CLS);
  host.dataset.layerName = 'Cards';
  host.dataset.cardRatio = CARD_RATIO_DEFAULT;
  host.dataset.width = String(CARDLIST_NEW_W); host.style.width = `${CARDLIST_NEW_W}px`; host.style.margin = '0 auto'; host.style.alignSelf = 'center';   // r9 ⓐ 가운데 = prop-frame.js applyWidth 꼴
  host.dataset.cardImgPct = String(CARD_DEFAULT_OPTS.imgRatio);   // r9 ⓒ 그림:글 = 옛 카드 76:24   // 0.9.16 레드팀 — 처음 폭 = 옛 카드(addCanvasBlock) 처음 폭 · 쓰는 꼴 = prop-frame.js applyWidth 와 같음
  _cards(host).forEach(_seedCard);
  _setRadius(host, CARD_DEFAULT_OPTS.radius);   // ⑤ 처음 모서리 = 옛 카드 radius 12 · 모든 카드
  cardListFit(host);
  const sec_ = host.closest('.section-block');
  window.deselectAll?.();
  if (sec_) { sec_.classList.add('selected'); window.syncLayerActive?.(sec_); }
  host.classList.add('selected'); window._activeFrame = host;
  window.showFrameProperties?.(host); window.showFrameHandles?.(host);
  window.buildLayerPanel?.();
  window.scheduleAutoSave?.();
  return host.id;
}

/* ── 우측 패널 «Card» 절(Title · Body · Image 줄묶음) — prop-frame.js 가 카드 목록 호스트·카드일 때 부름 ── */
const _hex = (c) => { const m = /rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(c || ''); return m ? '#' + m.slice(1, 4).map((v) => (+v).toString(16).padStart(2, '0')).join('') : ''; };
const _same = (vals) => (vals.length && vals.every((v) => v === vals[0]) ? vals[0] : null);   // null = Mixed(또는 대상 0)
function _textVals(cards, role) {
  const els = cards.map((k) => _textEl(_role(k, role))).filter(Boolean);
  const cs = els.map((e) => getComputedStyle(e));
  return { n: els.length, size: _same(cs.map((s) => String(Math.round(parseFloat(s.fontSize))))), color: _same(cs.map((s) => _hex(s.color))), weight: _same(cs.map((s) => String(parseInt(s.fontWeight, 10) || 400))) };
}
const _selRow = (label, key, opts, v, n, now = '') => `
      <div class="prop-row">
        <span class="prop-label">${label}</span>
        <select class="prop-select" data-cdl="${key}" aria-label="${label}">${now ? `<option value="" selected disabled>${now}</option>` : v == null && n > 1 ? '<option value="" selected disabled>Mix</option>' : ''}${opts.map(([val, t]) => `<option value="${val}"${val === v ? ' selected' : ''}>${t}</option>`).join('')}</select>
      </div>`;
/* Title·Body = 공용 Typography(크기·굵기 · id cdl-<role>-size-number · -font-weight) + 공용 글자색(buildFillSectionHtml · id cdl-<role>-color · -color-hex) · 섞임 = 공용 Mix 꼴 */
function _textSecHTML(cards, role) {
  const v = _textVals(cards, role); if (!v.n) return '';
  const p = `cdl-${role}`, mix = { fontSize: { mixed: v.size == null }, fontWeight: { mixed: v.weight == null }, color: { mixed: v.color == null } };
  return buildTypographySectionHtml({ p, bare: true, size: v.size ?? '', weight: v.weight ?? '', sizeMin: 1, sizeMax: 800, mix,
    showFont: false, showStyleGroup: false, showLetterSpacing: false, showLineHeight: false, showHighlight: false, omitHidden: true })
    + buildFillSectionHtml({ p, bare: true, colorHex: v.color || '#000000', alpha: 100, mix });
}
/* CARD-RATIO-FIELD-STALE-AFTER-DRAG-01(지디 판) — 그림:글(%) 꼴이면 Ratio 칸 = 지금 그림 칸 가로:세로(«1:1.39» · 고를 수 없는 맨 앞 줄 · Mix 와 같은 꼴) → 1:1·4:3 을 다시 고르면 값이 달라 change = % · 높이 키 지우고 그 꼴로 */
const _ratioNow = (card) => { const m = _gc(card, 'media'), w = m?.offsetWidth, h = m?.offsetHeight; return w && h ? `1:${(Math.round((h / w) * 100) / 100).toFixed(2)}` : 'Custom'; };
function _imgSecHTML(host, cards) {
  const imgs = cards.map((k) => _role(k, 'img')).filter(Boolean), ov = _labelPos(host).startsWith('overlay-');
  if (!imgs.length && !ov) return '';   // 겹침 = 그림이 카드 배경이라 에셋 0 이어도 Image ratio·Ratio 칸은 그대로(CARD-IMG-RATIO-CANVAS-DRAG-01)
  const fit = _same(imgs.map((a) => a.dataset.fit || 'cover'));
  const pct = _imgPct(host);
  return `<div class="prop-row"><span class="prop-label" title="Image : text">Image ratio</span><input type="text" class="prop-input" data-cdl="img:pct" aria-label="Image ratio" title="Image : text — e.g. 50 → 50:50 · outside ${IMG_PCT_MIN}–${IMG_PCT_MAX}% snaps to the nearest end" placeholder="Auto" value="${pct ? `${Math.round(pct)}:${100 - Math.round(pct)}` : ''}"></div>`
    + _selRow('Ratio', 'img:ratio', Object.keys(CARD_RATIOS).map((k) => [k, k]), pct ? null : _ratioKey(host), 1, pct ? _ratioNow(cards[0]) : '')
    + (!imgs.length ? '' : `<div class="prop-row"><span class="prop-label">Fit</span><div class="prop-align-group">${[['cover', 'Fill'], ['contain', 'Fit']].map(([f, t]) => `<button type="button" class="prop-align-btn${fit === f ? ' active' : ''}" data-cdl="img:fit" data-fit="${f}" title="${t}">${t}</button>`).join('')}</div></div>`);
}
/** 카드 목록 «안»(호스트 고름 포함)에 넣으려는가 — 그리드 속 그리드·카드 목록 속 카드 목록 막음(frame-grid.js addFrameGrid 가 부름 · 설계 v3 C16) */
const _inCardList = (el) => !!el?.closest?.('.cardlist-block');
export const cardListInsertBlocked = () => _inCardList(window._activeFrame) || _inCardList(window._enteredFrame) || !!document.querySelector('#canvas .cardlist-block.selected, #canvas .cardlist-block .selected');   // 넣기 자리 = drag-utils insertAfterSelected 가 보는 _activeFrame·_enteredFrame + 고름(deselectAll 이 둘 다 비움)
/* 카드 = 칸 하나(합치기 0 · frameGridMerge 가 거절) → 패널의 합치기 줄 둘(칸 · 범위)도 안 보이게 */
const _MERGE_ROW_IDS = ['ss-gcell-merge-right', 'ss-grid-merge-range'];
const _hideMergeRows = () => _MERGE_ROW_IDS.forEach((id) => document.getElementById(id)?.closest('.prop-row')?.remove());
/** 절 목록(한 절) — 카드 목록이 아니면 [] */
export function cardListSections(ss) {
  const host = cardListHostOf(ss); if (!host) return [];
  const cards = cardTargets(ss);
  _seedW(host);
  queueMicrotask(() => { _hideMergeRows(); _wireLead(ss); _wireHex(); _wireLabelFill(); });   // shortcut: 합치기 줄은 prop-frame.js 가 그림(그 파일 손 = 한 줄) → 패널 그린 뒤 걷음 · prop-frame 에 «카드 목록이면 안 그림» 갈래가 생기면 그쪽으로
  /* 지디 판 261222 — [Special] 자리 한 절 «Card»(Effects 뒤 · Templates 앞) 안 세 줄묶음 · 새 Cards 절 0 · 피커 = Layout 절 그대로 */
  const grp = (label, html) => (html ? `<span class="prop-field-label" data-cdl-group="${label.toLowerCase()}">${label}</span>${html}` : '');
  return [sec('special', grp('Title', _textSecHTML(cards, 'title')) + grp('Body', _textSecHTML(cards, 'body')) + grp('Image', _imgSecHTML(host, cards)) + grp('Label', _labelSecHTML(host, cards)), { title: 'Card' })];
}

/* ── 일괄 쓰기 — 한 번 = pushHistory 한 번 ── */
function _setText(el, prop, v) {
  el.querySelectorAll(`span[style*="${prop === 'fontSize' ? 'font-size' : prop === 'fontWeight' ? 'font-weight' : 'color'}"]`).forEach((s) => { s.style[prop] = ''; if (!(s.getAttribute('style') || '').replace(/;|\s/g, '')) { s.replaceWith(...s.childNodes); } });   // 글 안 일부 꼴은 걷고 블럭 전체 값(prop-multisel _applyFlowFontSize 와 같은 뜻)
  el.style[prop] = v;
  if (prop === 'color') delete el.dataset.toneAuto;   // 손으로 고른 색 = 자동 글색 표지 뗌
}
let _lastApply = '';   // frame-grid.js 의 Mixed 다시 쏘기(칸마다 패널을 다시 그려 change)가 같은 값을 또 넣는 것 막음
export function cardListApply(ss, key, v, { hist = true } = {}) {   // hist false = 색 칸 입력 중 미리 적용(이력·중복막이 0 · 커밋이 한 번 찍음)
  const host = cardListHostOf(ss); if (!host) return 0;
  const sig = `${host.id}|${key}|${v}`; if (hist && sig === _lastApply) return 0;
  if (hist) { _lastApply = sig; queueMicrotask(() => { _lastApply = ''; }); }
  const cards = cardTargets(ss);
  const [role, what] = key.split(':');
  let n = 0;
  if (role === 'img' && what === 'ratio') { if (!(v in CARD_RATIOS)) return 0; host.dataset.cardRatio = v; delete host.dataset.cardImgPct; delete host.dataset.cardHRatio; cardListFit(host); n = 1; }
  else if (role === 'label' && what === 'mode') {
    if (!['separate', 'overlay', 'hide'].includes(v)) return 0;
    const cur = _labelPos(host), wasOv = cur.startsWith('overlay-');   // 옛 _applyCvbLabelMode 매핑 그대로
    if (v === 'hide') host.dataset.cardLabelHide = 'true';
    else { delete host.dataset.cardLabelHide; if (v === 'overlay' && !wasOv) host.dataset.cardLabelPos = `overlay-${cur === 'both' ? 'bottom' : cur}`; else if (v === 'separate' && wasOv) host.dataset.cardLabelPos = cur.replace('overlay-', '').replace('center', 'bottom'); }
    cardListFit(host); n = 1;
  } else if (role === 'label' && what === 'pos') { if (!LABEL_POS.includes(v)) return 0; host.dataset.cardLabelPos = v; cardListFit(host); n = 1; }
  else if (role === 'label' && what === 'grad') {   // 모든 카드(Fill all cards 와 같은 꼴)
    const g = _gradOf(v); if (!g) return 0;
    _cards(host).forEach((k) => _labs(k).forEach((lab) => { lab.style.backgroundColor = ''; lab.style.background = g; lab.dataset.bg = g; n++; }));
  }
  else if (role === 'label' && what === 'color') {   // Fill (all cards) — 고름과 상관없이 모든 카드(옛 꼴)
    const c = /^#?[0-9a-f]{6}$/i.test(v) ? `#${v.replace('#', '').toLowerCase()}` : /^rgba\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*(0|1|0?\.\d+)\s*\)$/i.test(v) ? v.replace(/\s/g, '') : null;   // 0.9.16 — 색 6자리 또는 알파 든 rgba(% 칸 · 피커 불투명도)
    if (!c) return 0;
    const paint = FILL_KINDS.find((k) => k.kind === 'frame').paint;
    _cards(host).forEach((k) => _labs(k).forEach((lab) => { paint(lab, c); n++; }));   // 위·아래 라벨 같은 칠(옛 textBg)
  }
  else if (role === 'label' && what === 'hide') {   // 라벨 «바탕 칠» 눈(현빈 GO · 지디 ㈎ Figma 꼴) — 공용 칠 숨김 키(data-fill-hidden · 프레임 규칙 css/editor-blocks.css F6-2b) · 칠 색·알파(dataset.bg)·글·라벨 모드 Hidden 손 0
    if (v !== '1' && v !== '0') return 0;
    _cards(host).forEach((k) => _labs(k).forEach((lab) => { setFillHiddenKey(lab, v === '1'); n++; }));
  }
  else if (role === 'img' && what === 'pct') {
    const p = parseInt(String(v), 10); if (!Number.isFinite(p)) return 0;   // «50» · «50:50» 둘 다 앞 수
    host.dataset.cardImgPct = String(Math.min(IMG_PCT_MAX, Math.max(IMG_PCT_MIN, p))); cardListFit(host); n = 1;
  }
  else if (role === 'img' && what === 'fit') {
    if (v !== 'cover' && v !== 'contain') return 0;
    cards.forEach((k) => { const a = _role(k, 'img'); if (!a) return; a.dataset.fit = v; const im = a.querySelector('.asset-img'); if (im) im.style.objectFit = v; n++; });
  } else {
    const prop = { size: 'fontSize', color: 'color', weight: 'fontWeight' }[what];
    const val = what === 'size' ? (Number.isFinite(+v) && +v >= 1 && +v <= 800 ? `${Math.round(+v)}px` : null) : what === 'color' ? (/^#?[0-9a-f]{6}$/i.test(v) ? `#${v.replace('#', '').toLowerCase()}` : null) : (WEIGHTS.includes(v) ? v : null);
    if (!prop || !val) return 0;
    cards.forEach((k) => { const el = _textEl(_role(k, role)); if (el) { _setText(el, prop, val); n++; } });
    if (n && _imgPct(host)) cardListFit(host);   // 그림:글 몫은 글 높이를 따라감
  }
  if (n) _cards(host).forEach((k) => window.__gdTextTone?.syncFrameGridTextTone?.(_grid(k)));   // 지디 ㈏ — 눈도 다시 셈: 자동 글만 «지금 보이는 바탕»(계산된 bg · 숨김 = transparent !important → 카드 뒤) 기준 · 사용자 글 색 = 그 함수가 손 0   // 글 자동 색(어두운 띠 = 흰 글)을 이력 찍기 «전»에 — 늦게 바뀌면 ⌘Z 가 헛돎(복원 뒤 또 바뀜)
  if (n && hist) { window.pushHistory?.('카드 일괄'); window.scheduleAutoSave?.(); }
  return n;
}
/* 공용 부품 id → 일괄 키(배선만 얹음 · 마크업은 공용 그대로) */
const _ID_KEY = { 'size-number': 'size', 'font-weight': 'weight', color: 'color', 'color-hex': 'color' };
function _keyOf(t) {
  if (t.dataset.cdl) return t.dataset.cdl;
  const m = /^cdl-(title|body|label)-(size-number|font-weight|color-hex|color)$/.exec(t.id || '');
  return m ? `${m[1]}:${_ID_KEY[m[2]]}` : null;
}
/* Card 절 색 코드 칸 셋(Title · Body · Label) = 공용 wireHexText(다른 패널 색 코드 칸과 같은 배선) */
function _wireHex() {   // 칸 여러 고름 패널은 칸마다 한 번씩 그려짐(frame-grid _pickPanel) → 칸 하나에 배선 한 번 · 대상 = 그때의 고름(_activeFrame)
  for (const role of ['title', 'body', 'label']) {
    const el = document.getElementById(`cdl-${role}-color-hex`); if (!el || el._cdlHex) continue;
    el._cdlHex = true;
    const v0 = parseHex6(el.value), ss = () => window._activeFrame;
    const withA = (v) => (role === 'label' ? _labelCss(v, alphaFromText(document.getElementById('cdl-label-color-alpha')?.value) ?? 100) : v);   // 라벨 칠 = 지금 % 같이
    wireHexText(el, { parse: parseHex6, format: formatHex6, getCurrent: () => v0,
      onApply: (v) => { if (v) cardListApply(ss(), `${role}:color`, withA(v), { hist: false }); },
      onCommit: (v) => { const f = ss(); if (v && cardListApply(f, `${role}:color`, withA(v))) window.showFrameProperties?.(f); } });
  }
}
/* 0.9.16 카드리스트 라벨 불투명도(현빈 GO · 지디) — Fill (all cards) % 칸·피커 불투명도 = 색 6자리 + 알파 한 칠(공용 wireColorField 와 같은 꼴: alphaFromText · cpAlpha · Enter = blur · change = 이력 한 칸)
   공용 wireColorField 를 못 쓰는 까닭 = 칸 id 꼴(buildFillSectionHtml = p-color-hex/-alpha · wireColorField = p-hex/-alpha) · 마크업 id 무변(시험·옛 배선) */
const _labelCss = (hex, a) => { const h = String(hex || '#ffffff').replace('#', '').toLowerCase(); if (a >= 100) return `#${h}`; const n = (i) => parseInt(h.slice(i, i + 2), 16); return `rgba(${n(0)},${n(2)},${n(4)},${Math.max(0, a) / 100})`; };
function _wireLabelFill() {
  const pk = document.getElementById('cdl-label-color'), al = document.getElementById('cdl-label-color-alpha');
  if (!pk || !al || al._cdlA) return;
  al._cdlA = true;
  let a = alphaFromText(al.value) ?? 100;
  if (a > 0) pk.dataset.cpAlpha = String(a);   // 고르개는 열 때 % 를 cpAlpha 로 읽음(302 꼴)
  const go = (hist) => { const f = window._activeFrame; if (cardListApply(f, 'label:color', _labelCss(pk.value, a), { hist }) && hist) window.showFrameProperties?.(f); };
  al.addEventListener('input', () => { const p = alphaFromText(al.value); if (p === null) return; a = p; pk.dataset.cpAlpha = String(p); go(false); });
  al.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); al.blur(); } });
  al.addEventListener('blur', () => { al.value = String(a); });
  al.addEventListener('change', () => { noticeAlphaText(al.value, a); go(true); });
  pk.addEventListener('input', () => { const p = alphaFromText(pk.dataset.cpAlpha); if (p !== null) { a = p; al.value = String(p); } go(false); });
  pk.addEventListener('change', () => go(true));
  const eye = document.getElementById('cdl-label-fill-eye');
  if (eye && !eye._cdlEye) { eye._cdlEye = true;   // 눈 = 공용 wireFillSection(누를 때 aria·그림 바꿈 · commit = 이력 한 칸)
    wireFillSection({ prefix: 'cdl-label-fill', adapter: { add: () => {}, none: () => {}, hide: (on) => cardListApply(window._activeFrame, 'label:hide', on ? '1' : '0', { hist: false }),
      commit: () => { window.pushHistory?.('카드 일괄'); window.scheduleAutoSave?.(); } } }); }
}
function _onPanel(e) {
  const t = e.target?.closest?.('#panel-right [data-cdl], #panel-right [id^="cdl-"]'); if (!t) return;
  if (/-color-hex$/.test(t.id) || t.id === 'cdl-label-color') return;   // 색 코드 칸 = _wireHex(공용 배선) · 라벨 칠 견본 = _wireLabelFill(알파 같이)
  const ss = window._activeFrame; if (!cardListHostOf(ss)) return;
  const key = _keyOf(t); if (!key) return;
  if (e.type === 'click') { if (key === 'img:fit') cardListApply(ss, key, t.dataset.fit); else if (key === 'label:mode') cardListApply(ss, key, t.dataset.mode); else if (key === 'label:pos') cardListApply(ss, key, t.dataset.pos); else if (key === 'label:grad') cardListApply(ss, key, t.dataset.grad); else return; }
  else if (e.type === 'change') { if (key === 'img:fit' || key === 'label:mode' || key === 'label:pos' || key === 'label:grad') return; if (!t.value) return; cardListApply(ss, key, t.value); }
  else return;
  window.showFrameProperties?.(ss);   // 값·Mixed 다시 읽음
}
export { addCardListBlock };
/* 패널 Width 칸(prop-frame.js #ss-width-num · 그 파일 배선이 먼저 그리고 change 에 이력) 뒤 = 그림 비율 다시 맞춤 · change 면 방금 쌓인 꼭대기를 다시 찍음(⌘Z 한 칸 · frameGridBulkFrom 꼴)
   캔버스 손잡이로 폭을 끄는 길 = overlay-handles.js 끌기 끝(onUp)이 같은 cardListFit 를 부름(지디 판 261222) */
/* ⑤ 모서리 = 모든 카드(바깥 · 자름 켬) + 띠 아래 모서리(_applyLabel) · 호스트 값도 같이(패널 칸이 호스트 값을 읽음) */
function _setRadius(host, r) {
  host.dataset.radius = String(r); host.style.borderRadius = r ? `${r}px` : '';
  _cards(host).forEach((k) => { k.dataset.radius = String(r); k.style.borderRadius = r ? `${r}px` : ''; k.dataset.clipContent = 'true'; });
  cardListFit(host);   // 줄 px 다시(_applyLabel 만 부르면 라벨 줄이 auto 로 돌아감)
}
/* 패널 Radius 칸(prop-frame.js #ss-radius-num · 그 배선이 먼저 호스트에 쓰고 change 에 이력) 뒤 = 모든 카드로 · change 면 꼭대기 다시 찍음(_onWidth 꼴)
   shortcut: 모서리 따로(넷) 칸은 호스트만 — 카드마다 넷 따로가 필요해지면 corners 도 같은 길로 */
function _onRadius(e) {
  if (e.target?.id !== 'ss-radius-num') return;
  const host = window._activeFrame; if (!isCardListHost(host)) return;
  _setRadius(host, Math.max(0, parseInt(host.dataset.radius, 10) || 0));
  if (e.type === 'change') { const t = window.getHistoryTip?.(); if (t?.seq != null) window.restampHistoryTop?.(t.seq); }
}
function _onWidth(e) {
  if (e.target?.id !== 'ss-width-num') return;
  const host = window._activeFrame; if (!isCardListHost(host)) return;
  cardListFit(host);
  if (e.type === 'change') { const t = window.getHistoryTip?.(); if (t?.seq != null) window.restampHistoryTop?.(t.seq); }
}
/* C9(f4 r6 · 지디 판) — 클릭 길에서 Label 묶음 틀 건너뜀: 호스트 → 카드 → 제목/설명(옛 카드·r3 꼴) · 레이어 줄로 고른 Label(.selected)은 그대로
   까닭: 덮개 규칙(css/editor-blocks.css «진입해야 풀림»)이 칸(data-grid-cell)은 빼지만 Label 은 안 뺌 → 고른 호스트·카드의 «그 점 맨 위» = Label → Label 이 골라짐
   r9 = 묶음 층이 안쪽 그리드·a1·a2 로 바뀜(_SKIP) · 고침 = 묶음 층 자신에 떨어진 클릭·더블클릭만 받아 그 점 Label 안 블럭으로(덮개 잠깐 걷고 잼 · 호스트 내려가기와 같은 꼴 · 빈 곳 = 카드) · 고른 카드 안 Label 누름은 누를 때 고르기 안 탐 · ⌘/⇧ 는 손 0
   ⇒ r3(제목이 칸 바로 아래) 꼴: 호스트 → 카드+제목 · 더블클릭 = 제목 편집 */
const _isSkip = (el) => _SKIP.test(el?.dataset?.cardRole || '') && !!_cardOf(el);
const _labelHit = (e) => {   // 안 고른 묶음 층(안쪽 그리드·a1·a2) 자신에 떨어진 맨 누름/클릭 → 그 카드
  const t = e.target;
  if (!_isSkip(t) || t.classList.contains('selected') || e.metaKey || e.ctrlKey || e.shiftKey) return null;
  return _cardOf(t);
};
function _onLabelPress(e) {   // 고른 카드 안 Label 누름 = 누를 때 고르기(block-drag _pickFrameOnPress)를 안 탐 → 뒤 클릭이 그 점 블럭으로
  if (e.button !== 0) return;
  if (_labelHit(e)) e.stopImmediatePropagation();   // r8 S3 — 다른 카드를 고른 채 눌러도(그 카드 안 고름) Label 이 먼저 골라지지 않게
}
/* r8 B1 — 머리표는 제목 글 칸 안(옛 카드 꼴) · 더블클릭 고름 뒤 지우기가 같이 지움 ⇒ 글 바뀌면 다시 앞에(옛 cvb 편집 되돌림 #241 과 같은 뜻) */
function _onTitleInput(e) {
  const t = e.target?.closest?.('[data-card-role="title"]'), card = _cardOf(t);
  if (!card || !_labs(card).includes(t.parentElement?.parentElement) || card.dataset.leadKind !== 'shape') return;
  const el = _textEl(t); if (!el || el.querySelector(':scope > .lead-mark')) return;
  const s = getSelection(), atStart = s.rangeCount && s.isCollapsed && s.anchorNode === el && s.anchorOffset === 0;
  _applyLead(card);
  if (atStart) s.collapse(el, 1);   // 글이 머리표 뒤로
}
function _onLabelClick(e) {   // click · dblclick — 그 점이 Label 안 블럭이면 그 블럭으로(블럭 쪽은 Label 을 투명으로 봄 · block-drag _isInsideUnselectedFrame · _restoreParentFrameSelected)
  if (e.metaKey || e.ctrlKey || e.shiftKey) return;
  const tg = e.target;
  const card = _labelHit(e) || (isFrameGridCell(tg) && cardListHostOf(tg) && !tg.classList.contains('selected') ? tg : null);   // 호스트 내려가기가 넘긴 카드 클릭도
  if (!card) return;
  const g = _grid(card), open = [card.parentElement, ...card.querySelectorAll('[data-card-role]')].filter((f) => (f === card.parentElement || _isSkip(f)) && !f.classList.contains('frame-entered'));   // 덮개 잠깐 걷음(호스트·안쪽 그리드·a1·a2·Label)
  open.forEach((f) => f.classList.add('frame-entered')); const p = document.elementFromPoint(e.clientX, e.clientY); open.forEach((f) => f.classList.remove('frame-entered'));
  const t = p && g?.contains(p) && !_isSkip(p) ? p : null;
  if (!t) { if (tg === card) return; if (card.classList.contains('selected')) { e.stopImmediatePropagation(); e.preventDefault(); return; } }   // 카드 빈 곳 = 카드 길 그대로 · 고른 카드의 빈 묶음 층(겹침 = 빈 a1) = 그대로 둠(block-drag 내려가기와 서로 넘기며 끝없이 돌던 것)
  e.stopImmediatePropagation(); e.preventDefault();
  (t || card).dispatchEvent(new MouseEvent(e.type, { bubbles: true, cancelable: true, clientX: e.clientX, clientY: e.clientY, button: 0, detail: e.detail }));
}
if (typeof window !== 'undefined') {
  for (const t of ['click', 'dblclick']) document.addEventListener(t, _onLabelClick, true);
  for (const t of ['pointerdown', 'mousedown']) document.addEventListener(t, _onLabelPress, true);
  document.addEventListener('input', _onWidth);
  document.addEventListener('input', _onTitleInput, true);
  document.addEventListener('change', _onWidth);
  document.addEventListener('input', _onRadius);
  document.addEventListener('change', _onRadius);
  document.addEventListener('change', _onPanel);
  document.addEventListener('click', _onPanel);
  Object.assign(window, { addCardListBlock, cardListInsertBlocked, isCardListHost, cardListHostOf, cardListSections, cardListFit, cardListFillEmpty, cardListApply, cardNumberOf, cardListTextPx, cardListAfterAddCol, cardListTypeChanged, cardListRowDrag, cardListOverlayInner });
}

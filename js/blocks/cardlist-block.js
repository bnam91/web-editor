/* ═══════════════════════════════════════════════════════════════════════════
   CARD LIST — 새 그리드 호스트 + class cardlist-block (0.9.16 · 설계 = 허브 DESIGN-0916-CARD-BLOCK-f7-v3.md · 현빈 GO 261222)

   모양: .frame-block.cardlist-block[data-layout="grid"][data-card-ratio="1:1"]   ← 호스트(id = 새 그리드 그대로 ss_ · 저장·복제·고르기·⌘Z = 새 그리드 길)
           └ .frame-block[data-grid-cell] = 카드 한 장
                ├ .asset-block[data-card-role="img"]
                ├ .text-block[data-card-role="title"]
                └ .text-block[data-card-role="body"]
   ★저장 키 = class · data-card-ratio · data-card-role 셋뿐(일괄 값은 각 블럭 인라인에 씀 · 공통 키 0) · 로드 때 손 0(새 그리드 D1)
   ★일괄(1차) = Title·Body 글자 크기·색·굵기 + Image 비율·채움 방식 · 값이 다르면 Mixed · 넣기 한 번 = ⌘Z 한 번
   ★대상 카드 = 호스트 고름 → 모든 카드 · 칸 여러 개 고름(fg-cell-selected) → 고른 카드 · 칸 하나 → 그 카드
═══════════════════════════════════════════════════════════════════════════ */
import { sec } from '../props/_panel-frame.js';
import { buildTypographySectionHtml, buildFillSectionHtml } from '../props/_typo-section.js';   // 지디 판 261222 — Typography 공용 부품 그대로(닮은 꼴 새로 만들기 0)
import { isFrameGridHost, isFrameGridCell, readFrameGrid, frameGridCellTextSize, FRAME_GRID_NEW_GAP } from '../frame-grid.js';
import { makeAssetBlock, makeTextBlock } from '../block-factory.js';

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
const _role = (card, role) => card.querySelector(`:scope > [data-card-role="${role}"]`);
const _textEl = (b) => b?.querySelector(TEXT_SEL) || null;

/** 그림 비율 다시 맞춤 — 열 수·열 비율이 바뀐 뒤(frame-grid.js 가 부름) · 넣을 때 · 비율 바꿀 때 */
export function cardListFit(host) {
  if (!isCardListHost(host)) return;
  const pct = _imgPct(host);
  if (pct) { _cards(host).forEach((k) => _fitPct(k, pct)); return; }
  const r = CARD_RATIOS[_ratioKey(host)];
  _cards(host).forEach((k) => { const a = _role(k, 'img'); if (a) window.frameGridFitAsset?.(a, r); });
}
/* F07(레드팀 · 옛 카드 «Image ratio» 그림:글) — data-card-img-pct = 카드 높이 중 그림 몫(%) · 있으면 가로:세로 비율 대신 이것
   그림 높이 = 나머지(글·사이·안 여백) × p/(100−p) → 그림 / 카드 = p%
   shortcut: 한 행 안 카드 글 길이가 다르면 칸이 가장 긴 카드 높이로 늘어 짧은 카드는 p% 보다 작게 보임 — 카드마다 다른 글이 잦으면 행 높이째 맞춤으로 */
const IMG_PCT_MIN = 20, IMG_PCT_MAX = 90;   // 옛 #cvb-img-ratio 와 같은 범위(그 밖 = 가까운 끝)
const _imgPct = (host) => { const v = parseInt(host.dataset.cardImgPct, 10); return v >= IMG_PCT_MIN && v <= IMG_PCT_MAX ? v : 0; };
function _fitPct(card, pct) {
  const a = _role(card, 'img'); if (!a || !a.offsetWidth) return;
  const cs = getComputedStyle(card), kids = [...card.children].filter((c) => c.offsetParent !== null || c.offsetHeight);
  const rest = (parseFloat(cs.paddingTop) || 0) + (parseFloat(cs.paddingBottom) || 0) + (parseFloat(cs.rowGap) || 0) * Math.max(0, kids.length - 1)
    + kids.filter((c) => c !== a).reduce((n, c) => n + c.offsetHeight, 0);
  window.frameGridFitAsset?.(a, (rest * pct) / (100 - pct) / a.offsetWidth);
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
    prev = k; n++;
  }
  return n;
}
function _seedCard(cell) {
  const { block: img } = makeAssetBlock();
  img.dataset.cardRole = 'img'; img.dataset.layerName = 'Image';
  cell.appendChild(img);
  for (const [role, type, name] of [['title', 'h3', 'Title'], ['body', 'body', 'Body']]) {
    const { block } = makeTextBlock(type);
    block.dataset.cardRole = role; block.dataset.layerName = name;
    frameGridCellTextSize(cell, _textEl(block), `tb-${type}`);   // 새 그리드 칸 글 크기 그대로(28 · 24)
    cell.appendChild(block);
  }
  cell.querySelectorAll(':scope > .text-block, :scope > .asset-block').forEach((b) => window.bindBlock?.(b));
}
/** 넣기 입구 — 메뉴 «Card List». 이름이 add…Block 이라 insert-history.js 가 저절로 감쌈(안쪽 addFrameGrid 는 깊이 2 = 바깥 한 번만 찍힘 · ⌘Z 한 번) */
function addCardListBlock() {
  if (!window.getSelectedSection?.()) { window.showNoSelectionHint?.(); return null; }   // 안내 한 벌(block-add-noselection-hint) · addFrameGrid 도 같은 문을 봄
  const id = window.addFrameGrid?.({ cols: 2, rows: ['auto'], colGap: FRAME_GRID_NEW_GAP, rowGap: FRAME_GRID_NEW_GAP });
  const host = id && document.getElementById(id);
  if (!host) return null;
  host.classList.add(CARDLIST_CLS);
  host.dataset.layerName = 'Cards';
  host.dataset.cardRatio = CARD_RATIO_DEFAULT;
  host.dataset.width = String(CARDLIST_NEW_W); host.style.width = `${CARDLIST_NEW_W}px`;   // 0.9.16 레드팀 — 처음 폭 = 옛 카드(addCanvasBlock) 처음 폭 · 쓰는 꼴 = prop-frame.js applyWidth 와 같음
  _cards(host).forEach(_seedCard);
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
const _selRow = (label, key, opts, v, n) => `
      <div class="prop-row">
        <span class="prop-label">${label}</span>
        <select class="prop-select" data-cdl="${key}" aria-label="${label}">${v == null && n > 1 ? '<option value="" selected disabled>Mix</option>' : ''}${opts.map(([val, t]) => `<option value="${val}"${val === v ? ' selected' : ''}>${t}</option>`).join('')}</select>
      </div>`;
/* Title·Body = 공용 Typography(크기·굵기 · id cdl-<role>-size-number · -font-weight) + 공용 글자색(buildFillSectionHtml · id cdl-<role>-color · -color-hex) · 섞임 = 공용 Mix 꼴 */
function _textSecHTML(cards, role) {
  const v = _textVals(cards, role); if (!v.n) return '';
  const p = `cdl-${role}`, mix = { fontSize: { mixed: v.size == null }, fontWeight: { mixed: v.weight == null }, color: { mixed: v.color == null } };
  return buildTypographySectionHtml({ p, bare: true, size: v.size ?? '', weight: v.weight ?? '', sizeMin: 1, sizeMax: 800, mix,
    showFont: false, showStyleGroup: false, showLetterSpacing: false, showLineHeight: false, showHighlight: false, omitHidden: true })
    + buildFillSectionHtml({ p, bare: true, colorHex: v.color || '#000000', alpha: 100, mix });
}
function _imgSecHTML(host, cards) {
  const imgs = cards.map((k) => _role(k, 'img')).filter(Boolean); if (!imgs.length) return '';
  const fit = _same(imgs.map((a) => a.dataset.fit || 'cover'));
  const pct = _imgPct(host);
  return `<div class="prop-row"><span class="prop-label" title="Image : text">Image ratio</span><input type="text" class="prop-input" data-cdl="img:pct" aria-label="Image ratio" title="Image : text — e.g. 50 → 50:50 · outside ${IMG_PCT_MIN}–${IMG_PCT_MAX}% snaps to the nearest end" placeholder="Auto" value="${pct ? `${pct}:${100 - pct}` : ''}"></div>`
    + _selRow('Ratio', 'img:ratio', Object.keys(CARD_RATIOS).map((k) => [k, k]), _ratioKey(host), 1)
    + `<div class="prop-row"><span class="prop-label">Fit</span><div class="prop-align-group">${[['cover', 'Fill'], ['contain', 'Fit']].map(([f, t]) => `<button type="button" class="prop-align-btn${fit === f ? ' active' : ''}" data-cdl="img:fit" data-fit="${f}" title="${t}">${t}</button>`).join('')}</div></div>`;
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
  queueMicrotask(_hideMergeRows);   // shortcut: 합치기 줄은 prop-frame.js 가 그림(그 파일 손 = 한 줄) → 패널 그린 뒤 걷음 · prop-frame 에 «카드 목록이면 안 그림» 갈래가 생기면 그쪽으로
  /* 지디 판 261222 — [Special] 자리 한 절 «Card»(Effects 뒤 · Templates 앞) 안 세 줄묶음 · 새 Cards 절 0 · 피커 = Layout 절 그대로 */
  const grp = (label, html) => (html ? `<span class="prop-field-label" data-cdl-group="${label.toLowerCase()}">${label}</span>${html}` : '');
  return [sec('special', grp('Title', _textSecHTML(cards, 'title')) + grp('Body', _textSecHTML(cards, 'body')) + grp('Image', _imgSecHTML(host, cards)), { title: 'Card' })];
}

/* ── 일괄 쓰기 — 한 번 = pushHistory 한 번 ── */
function _setText(el, prop, v) {
  el.querySelectorAll(`span[style*="${prop === 'fontSize' ? 'font-size' : prop === 'fontWeight' ? 'font-weight' : 'color'}"]`).forEach((s) => { s.style[prop] = ''; if (!(s.getAttribute('style') || '').replace(/;|\s/g, '')) { s.replaceWith(...s.childNodes); } });   // 글 안 일부 꼴은 걷고 블럭 전체 값(prop-multisel _applyFlowFontSize 와 같은 뜻)
  el.style[prop] = v;
  if (prop === 'color') delete el.dataset.toneAuto;   // 손으로 고른 색 = 자동 글색 표지 뗌
}
let _lastApply = '';   // frame-grid.js 의 Mixed 다시 쏘기(칸마다 패널을 다시 그려 change)가 같은 값을 또 넣는 것 막음
export function cardListApply(ss, key, v) {
  const host = cardListHostOf(ss); if (!host) return 0;
  const sig = `${host.id}|${key}|${v}`; if (sig === _lastApply) return 0;
  _lastApply = sig; queueMicrotask(() => { _lastApply = ''; });
  const cards = cardTargets(ss);
  const [role, what] = key.split(':');
  let n = 0;
  if (role === 'img' && what === 'ratio') { if (!(v in CARD_RATIOS)) return 0; host.dataset.cardRatio = v; delete host.dataset.cardImgPct; cardListFit(host); n = 1; }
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
  if (n) { window.pushHistory?.('카드 일괄'); window.scheduleAutoSave?.(); }
  return n;
}
/* 공용 부품 id → 일괄 키(배선만 얹음 · 마크업은 공용 그대로) */
const _ID_KEY = { 'size-number': 'size', 'font-weight': 'weight', color: 'color', 'color-hex': 'color' };
function _keyOf(t) {
  if (t.dataset.cdl) return t.dataset.cdl;
  const m = /^cdl-(title|body)-(size-number|font-weight|color-hex|color)$/.exec(t.id || '');
  return m ? `${m[1]}:${_ID_KEY[m[2]]}` : null;
}
function _onPanel(e) {
  const t = e.target?.closest?.('#panel-right [data-cdl], #panel-right [id^="cdl-"]'); if (!t) return;
  const ss = window._activeFrame; if (!cardListHostOf(ss)) return;
  const key = _keyOf(t); if (!key) return;
  if (e.type === 'click') { if (key !== 'img:fit') return; cardListApply(ss, key, t.dataset.fit); }
  else if (e.type === 'change') { if (key === 'img:fit') return; if (!t.value) return; cardListApply(ss, key, t.value); }
  else return;
  window.showFrameProperties?.(ss);   // 값·Mixed 다시 읽음
}
export { addCardListBlock };
/* 패널 Width 칸(prop-frame.js #ss-width-num · 그 파일 배선이 먼저 그리고 change 에 이력) 뒤 = 그림 비율 다시 맞춤 · change 면 방금 쌓인 꼭대기를 다시 찍음(⌘Z 한 칸 · frameGridBulkFrom 꼴)
   캔버스 손잡이로 폭을 끄는 길 = overlay-handles.js 끌기 끝(onUp)이 같은 cardListFit 를 부름(지디 판 261222) */
function _onWidth(e) {
  if (e.target?.id !== 'ss-width-num') return;
  const host = window._activeFrame; if (!isCardListHost(host)) return;
  cardListFit(host);
  if (e.type === 'change') { const t = window.getHistoryTip?.(); if (t?.seq != null) window.restampHistoryTop?.(t.seq); }
}
if (typeof window !== 'undefined') {
  document.addEventListener('input', _onWidth);
  document.addEventListener('change', _onWidth);
  document.addEventListener('change', _onPanel);
  document.addEventListener('click', _onPanel);
  Object.assign(window, { addCardListBlock, cardListInsertBlocked, isCardListHost, cardListHostOf, cardListSections, cardListFit, cardListFillEmpty, cardListApply, cardNumberOf });
}

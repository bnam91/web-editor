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
import { colorFieldHTML, wireColorField } from '../props/color-picker.js';
import { isFrameGridHost, isFrameGridCell, readFrameGrid, frameGridCellTextSize, FRAME_GRID_NEW_GAP } from '../frame-grid.js';
import { makeAssetBlock, makeTextBlock } from '../block-factory.js';

export const CARDLIST_CLS = 'cardlist-block';
export const CARD_RATIOS = Object.freeze({ '1:1': 1, '4:3': 3 / 4, '3:4': 4 / 3, '16:9': 9 / 16 });   // 키 = 가로:세로 · 값 = 높이/너비
const CARD_RATIO_DEFAULT = '1:1';
const PICK = 'fg-cell-selected';   // frame-grid.js 칸 고름 클래스(같은 이름)
const TEXT_SEL = '.tb-h1, .tb-h2, .tb-h3, .tb-body, .tb-caption, .tb-label';
const WEIGHTS = [['300', 'Light'], ['400', 'Regular'], ['500', 'Medium'], ['600', 'Semibold'], ['700', 'Bold'], ['800', 'Extrabold']];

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
  const r = CARD_RATIOS[_ratioKey(host)];
  _cards(host).forEach((k) => { const a = _role(k, 'img'); if (a) window.frameGridFitAsset?.(a, r); });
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
const _numRow = (label, key, v, n) => `
      <div class="prop-row">
        <span class="prop-label">${label}</span>
        <input type="number" class="prop-number" data-cdl="${key}" min="1" max="800" value="${v ?? ''}" placeholder="${v == null && n > 1 ? 'Mixed' : 'px'}"${v == null ? ' data-empty="invalid"' : ''} aria-label="${label}">
      </div>`;
const _selRow = (label, key, opts, v, n) => `
      <div class="prop-row">
        <span class="prop-label">${label}</span>
        <select class="prop-select" data-cdl="${key}" aria-label="${label}">${v == null && n > 1 ? '<option value="" selected disabled>Mixed</option>' : ''}${opts.map(([val, t]) => `<option value="${val}"${val === v ? ' selected' : ''}>${t}</option>`).join('')}</select>
      </div>`;
function _textSecHTML(cards, role) {
  const v = _textVals(cards, role); if (!v.n) return '';
  return _numRow('Size', `${role}:size`, v.size, v.n)
    + `<div class="prop-row">${colorFieldHTML({ idPrefix: `cdl-${role}`, hex: v.color || '#000000', alpha: false, mixed: v.color == null && v.n > 1 })}</div>`
    + _selRow('Weight', `${role}:weight`, WEIGHTS, v.weight, v.n);
}
function _imgSecHTML(host, cards) {
  const imgs = cards.map((k) => _role(k, 'img')).filter(Boolean); if (!imgs.length) return '';
  const fit = _same(imgs.map((a) => a.dataset.fit || 'cover'));
  return _selRow('Ratio', 'img:ratio', Object.keys(CARD_RATIOS).map((k) => [k, k]), _ratioKey(host), 1)
    + `<div class="prop-row"><span class="prop-label">Fit</span><div class="prop-align-group">${[['cover', 'Fill'], ['contain', 'Fit']].map(([f, t]) => `<button type="button" class="prop-align-btn${fit === f ? ' active' : ''}" data-cdl="img:fit" data-fit="${f}" title="${t}">${t}</button>`).join('')}</div></div>`;
}
/** 절 목록(한 절) — 카드 목록이 아니면 [] */
export function cardListSections(ss) {
  const host = cardListHostOf(ss); if (!host) return [];
  const cards = cardTargets(ss);
  queueMicrotask(() => _wireColors(ss));   // shortcut: 색 칸 배선 = 패널 그린 뒤(prop-frame 은 한 줄만 손댐) · prop-frame 이 절 배선 문을 열어 주면 그쪽으로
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
  if (role === 'img' && what === 'ratio') { if (!(v in CARD_RATIOS)) return 0; host.dataset.cardRatio = v; cardListFit(host); n = 1; }
  else if (role === 'img' && what === 'fit') {
    if (v !== 'cover' && v !== 'contain') return 0;
    cards.forEach((k) => { const a = _role(k, 'img'); if (!a) return; a.dataset.fit = v; const im = a.querySelector('.asset-img'); if (im) im.style.objectFit = v; n++; });
  } else {
    const prop = { size: 'fontSize', color: 'color', weight: 'fontWeight' }[what];
    const val = what === 'size' ? (Number.isFinite(+v) && +v >= 1 && +v <= 800 ? `${Math.round(+v)}px` : null) : what === 'color' ? (/^#[0-9a-f]{6}$/i.test(v) ? v : null) : (WEIGHTS.some(([w]) => w === v) ? v : null);
    if (!prop || !val) return 0;
    cards.forEach((k) => { const el = _textEl(_role(k, role)); if (el) { _setText(el, prop, val); n++; } });
  }
  if (n) { window.pushHistory?.('카드 일괄'); window.scheduleAutoSave?.(); }
  return n;
}
function _wireColors(ss) {
  for (const role of ['title', 'body']) {
    const hex = document.getElementById(`cdl-${role}-hex`);
    if (!hex || hex.dataset.cdlWired) continue;
    hex.dataset.cdlWired = '1';
    const picker = document.getElementById(`cdl-${role}-color`);
    wireColorField(`cdl-${role}`, { onApply: () => {}, onCommit: () => { if (cardListApply(window._activeFrame || ss, `${role}:color`, picker?.value || '')) window.showFrameProperties?.(window._activeFrame || ss); } });   // 끌기 중 미리보기 0 · 놓을 때 한 번(⌘Z 한 칸)
  }
}
function _onPanel(e) {
  const t = e.target?.closest?.('#panel-right [data-cdl]'); if (!t) return;
  const ss = window._activeFrame; if (!cardListHostOf(ss)) return;
  const key = t.dataset.cdl;
  if (e.type === 'click') { if (key !== 'img:fit') return; cardListApply(ss, key, t.dataset.fit); }
  else if (e.type === 'change') { if (key === 'img:fit') return; if (!t.value) return; cardListApply(ss, key, t.value); }
  else return;
  window.showFrameProperties?.(ss);   // 값·Mixed 다시 읽음
}
export { addCardListBlock };
if (typeof window !== 'undefined') {
  document.addEventListener('change', _onPanel);
  document.addEventListener('click', _onPanel);
  Object.assign(window, { addCardListBlock, isCardListHost, cardListHostOf, cardListSections, cardListFit, cardListFillEmpty, cardListApply, cardNumberOf });
}

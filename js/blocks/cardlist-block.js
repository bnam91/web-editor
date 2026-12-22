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
import { FILL_KINDS } from '../props/_fill-section.js';   // 라벨 칠 = 프레임 칠 한 자리(frame.paint)
import { leadMarkRowHTML, leadMarkSVG, wireLeadMark } from './lead-mark.js';
import { wireHexText, parseHex6, formatHex6 } from '../props/color-picker.js';
import { CARD_DEFAULT_OPTS } from './canvas-block.js';   // r8 — 라벨 처음 칠·제목 크기 = 옛 카드(cvb) 처음 값 그대로(새 값 0)   // 색 코드 칸 배선 한 자리(color-hex-wiring-ssot · 입력 = 적용 · Enter/change = 커밋)   // 라벨 앞 머리표 = 옛 카드·아이콘 텍스트와 같은 부품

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
const _role = (card, role) => card.querySelector(`:scope > [data-card-role="${role}"], :scope > [data-card-role="label"] > [data-card-role="${role}"]`);   // 제목·설명 = 라벨 안
const _textEl = (b) => b?.querySelector(TEXT_SEL) || null;

/** 그림 비율 다시 맞춤 — 열 수·열 비율이 바뀐 뒤(frame-grid.js 가 부름) · 넣을 때 · 비율 바꿀 때 */
export function cardListFit(host) {
  if (!isCardListHost(host)) return;
  _applyLabel(host);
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

/* ── 라벨(현빈 261223 «옛 카드 라벨 기능 전부») — 옛 canvas-block labelPos/textHide/textBg/lead 의 뜻 그대로 ──
   호스트 키: data-card-label-pos = top|bottom(기본)|overlay-top|overlay-bottom|overlay-center · data-card-label-hide = true
   겹침 = 칸을 한 칸 grid 로 겹쳐 그림(그림·라벨 같은 자리 · 라벨 align-self) — absolute 0(절대배치 프레임 끌기 길 안 탐)
   칠 = 라벨 프레임 칠(모든 카드) · 머리표 = 카드 칸 dataset(lead-mark 키 이름 그대로) → 제목 글 앞 svg
   both(옛 «Above and below») = 그림 위에 둘째 라벨(data-card-role=label-top · 처음 = 아래 라벨 사본 · 글은 따로) · 다른 위치로 가면 둘째 라벨 걷음(⌘Z 로 돌아옴)
   shortcut: 역할 일괄(Title·Body 크기·색·굵기)은 아래 라벨 글만 — 위 라벨 글도 같이 바꿔 달라는 줄이 오면 _role 을 둘로 */
export const LABEL_POS = Object.freeze(['top', 'bottom', 'both', 'overlay-top', 'overlay-bottom', 'overlay-center']);
const _labelPos = (host) => (LABEL_POS.includes(host.dataset.cardLabelPos) ? host.dataset.cardLabelPos : 'bottom');
const _labelHide = (host) => host.dataset.cardLabelHide === 'true';
const _ALIGN = { 'overlay-top': 'start', 'overlay-bottom': 'end', 'overlay-center': 'center' };
function _applyLabel(host) {
  const pos = _labelPos(host), hide = _labelHide(host), ov = pos.startsWith('overlay-');
  for (const k of _cards(host)) {
    const lab = k.querySelector(':scope > [data-card-role="label"]'), img = _role(k, 'img');
    if (!lab) continue;
    let lt = k.querySelector(':scope > [data-card-role="label-top"]');
    if (pos === 'both' && !lt && img) {
      lt = lab.cloneNode(true); lt.dataset.cardRole = 'label-top'; lt.dataset.layerName = 'Label top';
      [lt, ...lt.querySelectorAll('[id]')].forEach((e) => { if (e.id) e.id = _freshId(e.id); }); lt.classList.remove('selected'); lt.querySelectorAll('.selected').forEach((e) => e.classList.remove('selected'));
      k.insertBefore(lt, img);
      lt.querySelectorAll('.text-block, .asset-block').forEach((b) => { b._blockBound = false; window.bindBlock?.(b); });
      lt._subSecBound = false; window.bindFrameDropZone?.(lt);
    } else if (pos !== 'both' && lt) { lt.remove(); lt = null; }
    if (lt) lt.style.display = hide ? 'none' : '';
    lab.style.display = hide ? 'none' : '';
    if (img) { if (pos === 'top') k.insertBefore(lab, img); else if (lab.nextElementSibling === img || lab.compareDocumentPosition(img) & Node.DOCUMENT_POSITION_FOLLOWING) img.after(lab); }
    k.style.display = ov ? 'grid' : ''; k.style.gridTemplate = ov ? '1fr / 1fr' : '';
    for (const c of [img, lab]) if (c) c.style.gridArea = ov ? '1 / 1' : '';
    lab.style.alignSelf = ov ? _ALIGN[pos] : '';
    if (img) img.style.alignSelf = ov ? _ALIGN[pos] : ({ left: 'flex-start', right: 'flex-end' }[img.dataset.align] || 'center');   // r8 ⓔ 겹침 = 그림도 띠 쪽에 붙음(옆 카드 글이 길어 칸이 그림보다 클 때 띠 밑 = 그림 밑) · 풀면 prop-asset 정렬 꼴 그대로
    _applyLead(k);
  }
}
function _applyLead(card) {   // 위·아래 라벨 제목 둘 다(옛 카드 슬롯마다 머리표)
  card.querySelectorAll(':scope > [data-card-role^="label"] > [data-card-role="title"]').forEach((t) => {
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
function _labelSecHTML(host, cards) {
  if (!cards.some((k) => k.querySelector(':scope > [data-card-role="label"]'))) return '';
  const pos = _labelPos(host), hide = _labelHide(host), ov = pos.startsWith('overlay-');
  const mode = hide ? 'hide' : ov ? 'overlay' : 'separate';
  const fill = _same(_cards(host).map((k) => { const v = k.querySelector(':scope > [data-card-role="label"]')?.dataset.bg || ''; return /^#[0-9a-f]{6}$/i.test(v) ? v.toLowerCase() : ''; }));   // 칠 키(dataset.bg) 정본 · 투명 = ''
  const L = (k) => Object.fromEntries(_LEAD_KEYS.filter((d) => k.dataset[d] != null).map((d) => [d, k.dataset[d]]));
  return `
      <span class="prop-field-label">Label mode</span>
      <div class="prop-row"><div class="prop-align-group">${[['separate', 'Separate'], ['overlay', 'Overlay'], ['hide', 'Hidden']].map(([m, t]) => `<button type="button" class="prop-align-btn${mode === m ? ' active' : ''}" data-cdl="label:mode" data-mode="${m}" title="${t}">${t}</button>`).join('')}</div></div>
      <div class="prop-row"><span class="prop-label" title="Label position">Label position</span><div class="prop-align-group">${!ov
        ? _posBtn('top', 'Above', '<rect x="2" y="2" width="12" height="3.5" fill="currentColor"/><rect x="2" y="6.5" width="12" height="7.5"/>', pos) + _posBtn('bottom', 'Below', '<rect x="2" y="2" width="12" height="7.5"/><rect x="2" y="10.5" width="12" height="3.5" fill="currentColor"/>', pos) + _posBtn('both', 'Above and below', '<rect x="2" y="2" width="12" height="2.5" fill="currentColor"/><rect x="2" y="5.5" width="12" height="5"/><rect x="2" y="11.5" width="12" height="2.5" fill="currentColor"/>', pos)
        : _posBtn('overlay-top', 'Overlay top', '<rect x="2" y="2" width="12" height="12"/><rect x="2" y="2" width="12" height="3.5" fill="currentColor" opacity="0.7"/>', pos) + _posBtn('overlay-bottom', 'Overlay bottom', '<rect x="2" y="2" width="12" height="12"/><rect x="2" y="10.5" width="12" height="3.5" fill="currentColor" opacity="0.7"/>', pos) + _posBtn('overlay-center', 'Overlay center', '<rect x="2" y="2" width="12" height="12"/><rect x="2" y="6.5" width="12" height="3" fill="currentColor" opacity="0.7"/>', pos)}</div></div>
      <div class="prop-row"><span class="prop-label" title="Label fill for all cards">Fill (all cards)</span></div>
      ${buildFillSectionHtml({ p: 'cdl-label', bare: true, colorHex: fill || '#ffffff', alpha: 100, mix: { color: { mixed: fill == null } } })}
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
    prev = k; n++;
  }
  return n;
}
function _seedCard(cell) {
  const { block: img } = makeAssetBlock();
  img.dataset.cardRole = 'img'; img.dataset.layerName = 'Image';
  cell.appendChild(img);
  const lab = window.makeFrameBlock({ fullWidth: true, bg: CARD_DEFAULT_OPTS.textBg });   // 라벨(옛 카드 글 칸) = 흐름 프레임 하나 · 위치·겹침·숨김·칠이 이 하나에
  lab.dataset.cardRole = 'label'; lab.dataset.layerName = 'Label';
  for (const [role, type, name] of [['title', 'h3', 'Title'], ['body', 'body', 'Body']]) {
    const { block } = makeTextBlock(type);
    block.dataset.cardRole = role; block.dataset.layerName = name;
    if (role === 'title') _textEl(block).style.fontSize = `${CARD_DEFAULT_OPTS.titleSize}px`;   // r8 ⓔ 제목 = 옛 카드 40
    else frameGridCellTextSize(cell, _textEl(block), `tb-${type}`);   // 설명 = 새 그리드 칸 글 크기 그대로(24)
    lab.appendChild(block);
  }
  cell.appendChild(lab);
  lab._subSecBound = false; window.bindFrameDropZone?.(lab);
  cell.querySelectorAll('.text-block, .asset-block').forEach((b) => window.bindBlock?.(b));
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
  queueMicrotask(() => { _hideMergeRows(); _wireLead(ss); _wireHex(); });   // shortcut: 합치기 줄은 prop-frame.js 가 그림(그 파일 손 = 한 줄) → 패널 그린 뒤 걷음 · prop-frame 에 «카드 목록이면 안 그림» 갈래가 생기면 그쪽으로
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
  if (role === 'img' && what === 'ratio') { if (!(v in CARD_RATIOS)) return 0; host.dataset.cardRatio = v; delete host.dataset.cardImgPct; cardListFit(host); n = 1; }
  else if (role === 'label' && what === 'mode') {
    if (!['separate', 'overlay', 'hide'].includes(v)) return 0;
    const cur = _labelPos(host), wasOv = cur.startsWith('overlay-');   // 옛 _applyCvbLabelMode 매핑 그대로
    if (v === 'hide') host.dataset.cardLabelHide = 'true';
    else { delete host.dataset.cardLabelHide; if (v === 'overlay' && !wasOv) host.dataset.cardLabelPos = `overlay-${cur === 'both' ? 'bottom' : cur}`; else if (v === 'separate' && wasOv) host.dataset.cardLabelPos = cur.replace('overlay-', '').replace('center', 'bottom'); }
    cardListFit(host); n = 1;
  } else if (role === 'label' && what === 'pos') { if (!LABEL_POS.includes(v)) return 0; host.dataset.cardLabelPos = v; cardListFit(host); n = 1; }
  else if (role === 'label' && what === 'color') {   // Fill (all cards) — 고름과 상관없이 모든 카드(옛 꼴)
    if (!/^#?[0-9a-f]{6}$/i.test(v)) return 0;
    const c = `#${v.replace('#', '').toLowerCase()}`, paint = FILL_KINDS.find((k) => k.kind === 'frame').paint;
    _cards(host).forEach((k) => k.querySelectorAll(':scope > [data-card-role="label"], :scope > [data-card-role="label-top"]').forEach((lab) => { paint(lab, c); n++; }));   // 위·아래 라벨 같은 칠(옛 textBg)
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
    wireHexText(el, { parse: parseHex6, format: formatHex6, getCurrent: () => v0,
      onApply: (v) => { if (v) cardListApply(ss(), `${role}:color`, v, { hist: false }); },
      onCommit: (v) => { const f = ss(); if (v && cardListApply(f, `${role}:color`, v)) window.showFrameProperties?.(f); } });
  }
}
function _onPanel(e) {
  const t = e.target?.closest?.('#panel-right [data-cdl], #panel-right [id^="cdl-"]'); if (!t) return;
  if (/-color-hex$/.test(t.id)) return;   // 색 코드 칸 = _wireHex(공용 배선)
  const ss = window._activeFrame; if (!cardListHostOf(ss)) return;
  const key = _keyOf(t); if (!key) return;
  if (e.type === 'click') { if (key === 'img:fit') cardListApply(ss, key, t.dataset.fit); else if (key === 'label:mode') cardListApply(ss, key, t.dataset.mode); else if (key === 'label:pos') cardListApply(ss, key, t.dataset.pos); else return; }
  else if (e.type === 'change') { if (key === 'img:fit' || key === 'label:mode' || key === 'label:pos') return; if (!t.value) return; cardListApply(ss, key, t.value); }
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
/* C9(f4 r6 · 지디 판) — 클릭 길에서 Label 묶음 틀 건너뜀: 호스트 → 카드 → 제목/설명(옛 카드·r3 꼴) · 레이어 줄로 고른 Label(.selected)은 그대로
   까닭: 덮개 규칙(css/editor-blocks.css «진입해야 풀림»)이 칸(data-grid-cell)은 빼지만 Label 은 안 뺌 → 고른 호스트·카드의 «그 점 맨 위» = Label → Label 이 골라짐
   고침 = Label 자신에 떨어진 클릭·더블클릭만 받아 그 점 Label 안 블럭으로(덮개 잠깐 걷고 잼 · 호스트 내려가기와 같은 꼴 · 빈 곳 = 카드) · 고른 카드 안 Label 누름은 누를 때 고르기 안 탐 · ⌘/⇧ 는 손 0
   ⇒ r3(제목이 칸 바로 아래) 꼴: 호스트 → 카드+제목 · 더블클릭 = 제목 편집 */
const _isLabel = (el) => /^label(-top)?$/.test(el?.dataset?.cardRole || '');
const _labelHit = (e) => {   // 안 고른 Label 자신에 떨어진 맨 누름/클릭 → 그 카드
  const lab = e.target;
  if (!_isLabel(lab) || lab.classList.contains('selected') || e.metaKey || e.ctrlKey || e.shiftKey) return null;
  const card = lab.parentElement; return isFrameGridCell(card) && cardListHostOf(card) ? card : null;
};
function _onLabelPress(e) {   // 고른 카드 안 Label 누름 = 누를 때 고르기(block-drag _pickFrameOnPress)를 안 탐 → 뒤 클릭이 그 점 블럭으로
  if (e.button !== 0) return;
  if (_labelHit(e)) e.stopImmediatePropagation();   // r8 S3 — 다른 카드를 고른 채 눌러도(그 카드 안 고름) Label 이 먼저 골라지지 않게
}
/* r8 B1 — 머리표는 제목 글 칸 안(옛 카드 꼴) · 더블클릭 고름 뒤 지우기가 같이 지움 ⇒ 글 바뀌면 다시 앞에(옛 cvb 편집 되돌림 #241 과 같은 뜻) */
function _onTitleInput(e) {
  const t = e.target?.closest?.('[data-card-role="title"]'), lab = t?.parentElement, card = lab?.parentElement;
  if (!_isLabel(lab) || !isFrameGridCell(card) || !cardListHostOf(card) || card.dataset.leadKind !== 'shape') return;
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
  const labs = [...card.children].filter(_isLabel), open = [card.parentElement, ...labs].filter((f) => !f.classList.contains('frame-entered'));   // 덮개 잠깐 걷음(호스트·Label)
  open.forEach((f) => f.classList.add('frame-entered')); const p = document.elementFromPoint(e.clientX, e.clientY); open.forEach((f) => f.classList.remove('frame-entered'));
  const t = p && labs.some((l) => l !== p && l.contains(p)) ? p : null;
  if (!t) { if (tg === card) return; }   // 카드 빈 곳 = 카드 길 그대로
  e.stopImmediatePropagation(); e.preventDefault();
  (t || card).dispatchEvent(new MouseEvent(e.type, { bubbles: true, cancelable: true, clientX: e.clientX, clientY: e.clientY, button: 0, detail: e.detail }));
}
if (typeof window !== 'undefined') {
  for (const t of ['click', 'dblclick']) document.addEventListener(t, _onLabelClick, true);
  for (const t of ['pointerdown', 'mousedown']) document.addEventListener(t, _onLabelPress, true);
  document.addEventListener('input', _onWidth);
  document.addEventListener('input', _onTitleInput, true);
  document.addEventListener('change', _onWidth);
  document.addEventListener('change', _onPanel);
  document.addEventListener('click', _onPanel);
  Object.assign(window, { addCardListBlock, cardListInsertBlocked, isCardListHost, cardListHostOf, cardListSections, cardListFit, cardListFillEmpty, cardListApply, cardNumberOf });
}

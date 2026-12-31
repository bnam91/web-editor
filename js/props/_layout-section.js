/* _layout-section.js — 표준 Layout 절 부품(현빈 확정 261124 18:38·19:22 · 정본 시안 8910 #mkp-layoutstd · 계획 handoff/PLAN-appearance-layout-std-261124 §2-b·§3 · L1)
 *
 * 꼴 = FigCraft(Appearance 와 같은 줄 꼴): 작은 라벨 «Width | Height» + 24px 한 줄(--ui-input-h) [↔ 숫자][↕ 숫자] + 끝 24px 비율 사슬
 *   · 슬라이더 없음 — 숫자 칸 + 아이콘 라벨 끌기(wireNumberScrub) · 한 칸 블럭(one) · 높이 자동(h.auto = 칸·사슬 막힘)
 *   · 모드 줄(mode) = «그 블럭에 이미 있는 모드만»(§2-b · 새 모드 0) — 배선은 블럭 쪽(옛 단추·세그먼트와 같은 길)
 *   · 슬롯 = 패딩(좌우·상하 두 칸) · 간격(한 칸) — 면별 패딩은 보류(칸 없음)
 * 비율 사슬 키 = dataset.ratioLock('1'/'0') — ★기본과 다를 때만 쓴다(기본 = 에셋·이미지 켬 · 나머지 끔) ⇒ 옛 저장본 바이트 무변.
 * ⛔저장 키·옛 숫자 칸 id·몸 id(psec-size-body 등) 무변 — 값 적용은 블럭 어댑터(apply/read).
 */
import { wireNumberScrub, checkHTML } from './_helpers.js';

const _layIcon = (d) => `<svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const LAY_W_ICON = _layIcon('<path d="M1.5 6h9M3 4 1.5 6 3 8M9 4l1.5 2L9 8"/>');
const LAY_H_ICON = _layIcon('<path d="M6 1.5v9M4 3 6 1.5 8 3M4 9l2 1.5L8 9"/>');
const LAY_CHAIN_ICON = _layIcon('<path d="M5 7 7 5M4.2 5.6 3 6.8a1.7 1.7 0 0 0 2.4 2.4L6.6 8M7.8 6.4 9 5.2A1.7 1.7 0 0 0 6.6 2.8L5.4 4"/>');
const LAY_PX_ICON = _layIcon('<path d="M1.5 2v8M10.5 2v8M4 6h4"/>');
const LAY_PY_ICON = _layIcon('<path d="M2 1.5h8M2 10.5h8M6 4v4"/>');
const LAY_GAP_ICON = _layIcon('<path d="M1.5 2h3v8h-3M10.5 2h-3v8h3"/>');
export const LAY_ALL_ICON = _layIcon('<path d="M1.5 1.5h9v9h-9z"/><path d="M4 4h4v4H4z"/>');   // 네 면 한 값
const LAY_GAPY_ICON = _layIcon('<path d="M2 1.5v3h8v-3M2 10.5v-3h8v3"/>');   // 줄 사이(세로) 간격
const LAY_NUM_ICON = _layIcon('<path d="M2 4.5h8M2 7.5h8M4.5 2 3.5 10M8.5 2l-1 8"/>');   // 중립(블럭 슬롯 숫자)
const _LAY_ONE_ICON = { w: LAY_W_ICON, h: LAY_H_ICON, px: LAY_NUM_ICON };
/* whHead(옵트인) = W·H 두 칸 줄 칸 안 머리글 글자 W·H(layout_v1.12㉣ 현빈 12149 · v1.13④ 12163) · 한 칸(one) 줄은 아이콘 그대로 · 안 넘기면 옛 ↔·↕ */
const LAY_W_HEAD = 'W', LAY_H_HEAD = 'H';
const LAY_MODE_ICON = _layIcon('<path d="M1.5 6h9M1.5 3.5v5M10.5 3.5v5"/>');
/* 표준 꼴 갈래 자리(409 ⑩ⓐ · 지디) — 부르는 쪽이 { std: true } 를 넘긴 부품만 뿌리에 data-std-form 표(참 true 만) · 새 동작 0 · ③·④ 고침이 이 표 위에 얹는다 */
const _layStdMark = (std) => (std === true ? ' data-std-form=""' : '');
export const LAY_CHAIN_WHY = '비율 사슬 — 켜면 W 를 바꿀 때 H 가 비율대로(H 도 같다)';
export const LAY_AUTO_WHY = 'Height follows content (Hug) — ratio lock unavailable';   // P13(f4 ⑧ 제안)   // 모드 낱말만 영어(현빈 261125 17:36 · FigCraft Hug)
/** 너비 = 줄 폭(100% · 꽉참) 블럭의 사슬 막힘 까닭(지디 261125 ⒜) — 소비자는 chain.blocked 에 이 말(또는 제 까닭)을 준다 */
export const LAY_FULLW_WHY = '너비가 줄 폭에 맞춰져 있어 비율을 묶을 수 없어요';
/* 사슬 글 영어 = 깃발 켬만 · 상수(한글)는 견줌 열쇠로 그대로(:88 dis = 이 글과 다름) · 쓸 때(그릴 때·누를 때)만 옮김(대성 ans-common-words 0fe56568 · 끔 = 옛 바이트) · shortcut: 묶음별 아닌 아무 깃발 켬 · 깃발 하나씩 끄는 판 생기면 블럭 제 묶음으로(0.9.17 STD6-KOFIX-FAMILY-FLAG) */
const _LAY_EN = { [LAY_CHAIN_WHY]: 'Lock aspect ratio — W and H change together', [LAY_FULLW_WHY]: "Width fills the row, so the ratio can't be locked" };
const _layTr = (s) => (Object.values(globalThis.dstdApply?.FAMILY || {}).some(Boolean) && _LAY_EN[s]) || s;
/* 사슬 단추 상태 — 막힘(까닭 있음)이면 aria-disabled + 까닭 툴팁 · 켬 표시 끔(저장 키는 안 건드린다) */
const _layChainState = (on, why) => ({ pressed: !!on && !why, title: why || LAY_CHAIN_WHY });

/** 비율 사슬 켬? — 키 없으면 기본(dflt) */
export const ratioLockOn = (block, dflt) => (block.dataset.ratioLock == null ? !!dflt : block.dataset.ratioLock === '1');
/** 비율 사슬 저장 — 기본과 같으면 키를 지운다(옛 바이트 보존) */
export function setRatioLock(block, on, dflt) {
  if (!!on === !!dflt) delete block.dataset.ratioLock; else block.dataset.ratioLock = on ? '1' : '0';
}

/* 칸 하나 — 작은 라벨 + [아이콘(끌기) 숫자] · Mixed = 빈 값 + placeholder + data-empty="invalid"(N9) · auto = 막힘 «자동» */
const _PAD_ARIA = { 'layout-pad-x': 'Horizontal padding', 'layout-pad-y': 'Vertical padding' };
const _layCell = (label, field, icon, c) => {   // S1 덧(KNOWN:20 · 지디): Padding 칸 = 보이는 라벨 '' + aria(칸 키 안 흘림)
  if (field.startsWith('layout-pad-')) c = { ...c, aria: (!c.aria || c.aria === 'Padding') && _PAD_ARIA[field] ? _PAD_ARIA[field] : c.aria, drag: 'Padding' };   // S1-add(지디 실클릭): 가로·세로 칸 이름 = Horizontal/Vertical padding(옛 «layout-pad-y» id 샘 0) · 끌기 이름 = «Padding» 하나
  const blank = c.mixed || c.auto;
  const ph = c.mixed ? ' placeholder="Mixed" data-empty="invalid"' : c.auto ? ` placeholder="Hug" data-empty="invalid" readonly aria-disabled="true" title="${LAY_AUTO_WHY}"` : '';
  const name = (c.a11yTip && c.aria) || label || c.aria;   // C34 R6 — 흐린 칸 이름 = 라벨·aria(칸 키 «layout-pad-y» 안 흘림)
  const whyTip = c.why ? ` title="${name ? `${name} — ${c.why}` : c.why}"` : '';   // C34 — 흐린 칸 끌기 손잡이 = 까닭(끌기는 wireNumberScrub 가 disabled 로 막음)
  const grip = c.readonly || !c.id ? `<span class="prop-xy-label"${whyTip}>${icon}</span>` : `<span class="prop-xy-label ui-app-scrub" id="${c.id}-scrub"${whyTip || ` title="${c.drag || (c.a11yTip && c.aria) || label || field} · drag to change"`}>${icon}</span>`;   // a11yTip(옵트인) = 끌기 이름 aria 먼저(STD-VS-APP 13684 ③ — 빈 라벨 칸이 칸 id «layout-h» 를 툴팁에 흘렸다) · 읽기전용·id 없는 흐림 칸 = 끌기 없음
  return `<div class="ui-s2-cell"${c.why ? ` title="${c.why}"` : ''}${c.cellId ? ` id="${c.cellId}"${c.cellHidden ? ' hidden' : ''}` : ''}${c.hide ? ' style="visibility:hidden"' : ''}${c.why ? (c.cellAttr || '').replace(/ title="[^"]*"/g, '') : c.cellAttr || ''}><span${c.why || c.tip ? ` title="${c.why || c.tip}"` : ''}>${label}</span><div class="prop-icon-input" data-part="number" data-field="${field}">${grip}<input type="number" class="prop-number"${c.id ? ` id="${c.id}"` : ''} min="${c.min ?? 0}"${c.max != null ? ` max="${c.max}"` : ''} step="${c.step ?? 1}" value="${blank ? '' : c.value}"${ph}${c.readonly ? ' readonly tabindex="-1" aria-readonly="true"' : ''}${c.why ? ` readonly aria-disabled="true" title="${c.why}"` : ''} aria-label="${c.aria || label || (c.why ? c.why : field)}">${c.unit ? `<span class="prop-unit">${c.unit}</span>` : ''}</div></div>`;   // unit = 칸 끝 단위(옵트인 · layoutSlotNumberHTML 과 같은 .prop-unit 부품 S11 · 안 주면 옛 바이트)   // why = 막힌 칸 까닭(공용 S15 · 말풍선 상하)
};
/* 344 mode.inline — W 칸(prop-icon-input) 끝에 sizing select 를 붙임 · select 꼴·id·aria·칸 이름표(data-field·title) = _layModeCell 그대로(배선 무변) */
const _layInline = (cell, m) => cell.replace(/<\/div><\/div>$/, `<span data-field="layout-mode-w" title="${LAY_SIZING_LABEL['너비']} — only modes this block has" style="display:contents"><select class="prop-select" id="${m.id}" aria-label="${LAY_SIZING_LABEL['너비']}" title="${LAY_SIZING_LABEL['너비']} — only modes this block has">${m.options.map(([v, t, ti]) => `<option value="${v}"${ti ? ` title="${ti}"` : ''}${v === m.value ? ' selected' : ''}>${t}</option>`).join('')}</select></span></div></div>`);   // 칸 껍데기(data-field·title) = 옛 모드 칸과 같은 이름표(layout-en EN2 · 접근성) · display:contents = 겉 0
/* 끝 칸 자리 맞춤(사슬 없는 줄도 숫자 칸 끝이 같은 자리) */
const _LAY_SPACER = '<span class="ui-lay-spacer" aria-hidden="true"></span>';
const _layEmpty = '<div class="ui-s2-cell" aria-hidden="true"></div>';

/* 모드 칸 — 낱말 = FigCraft(layout_panel.rs) 짧은 꼴(Fixed / Hug / Fill · 모달 높이 Min H) · 옵션 title = 긴 꼴(메뉴 낱말) · 칸 aria/title = Width/Height sizing(현빈 261125 17:36 · 지디 ⓐ)
   options = [값, 글, title?] · 저장 값은 블럭 그대로(fixed/fill/full/auto) */
const LAY_SIZING_LABEL = { 너비: 'Width sizing', 높이: 'Height sizing' };
export const LAY_SIZING = Object.freeze({ fixed: ['Fixed', 'Fixed'], hug: ['Hug', 'Hug contents'], fill: ['Fill', 'Fill container'], minH: ['Min H', 'Hug contents + Min height'] });
const _layModeCell = (label, m) => (m ? `<div class="ui-s2-cell"><div class="prop-icon-input" data-field="layout-mode-${label === '너비' ? 'w' : 'h'}" title="${LAY_SIZING_LABEL[label]} — only modes this block has"><span class="prop-xy-label">${LAY_MODE_ICON}</span><select class="prop-select" id="${m.id}" aria-label="${LAY_SIZING_LABEL[label]}">${m.options.map(([v, t, ti]) => `<option value="${v}"${ti ? ` title="${ti}"` : ''}${v === m.value ? ' selected' : ''}>${t}</option>`).join('')}</select></div></div>` : _layEmpty);

/**
 * W/H 한 줄(또는 한 칸) + 모드 줄. 사슬 단추 id = `${prefix}-ratio`.
 * @param {object} o
 * @param {{id:string, value:number, min?:number, max:number, mixed?:boolean}} [o.w]
 * @param {{id:string, value:number, min?:number, max:number, mixed?:boolean, auto?:boolean}} [o.h]
 * @param {{id:string, label:string, value:number, min?:number, max:number, mixed?:boolean, icon?:'w'|'h'|'px'}} [o.one]  한 칸(정비율 크기 · 높이만 · 중립) — 사슬 없음 · 아이콘 기본 'w'(↔) · 'h'(↕) · 'px'(중립)
 * @param {{on:boolean, blocked?:string|null}} [o.chain]  blocked = 막힘 까닭(예 LAY_FULLW_WHY) — 있으면 aria-disabled + 툴팁 · H 를 바꿔도 W 안 따라감
 * @param {{w?:{id,value,options:[string,string][]}, h?:{…}}} [o.mode]
 * @param {{id:string, on?:boolean, title:string, icon?:string}} [o.end]  블럭이 이미 가진 끝 단추(id 그대로 · 배선 블럭 쪽) — 있으면 비율 사슬 대신(FigCraft layout_panel.rs dimensions :161~ · 탑 261125)
 *   w/h 에 readonly:true = 값 보이기만(readonly · 끌기 손잡이 없음 · 예 섹션 너비 = 페이지 폭)
 *   w/h 에 why:'까닭' = S0-3(201 · ⚑5) 그 축만 흐림(disabled + title 까닭 · 끌기도 막힘) · 사슬도 그 까닭으로 막힘 · 안 넘기면 옛 바이트
 */
export function layoutSizeRowHTML({ prefix, w, h, one, chain, mode, end, std, dims, whHead = false, a11yTip = false }) {   // whHead·a11yTip = S0-A ③ 옵트인(안 넘기면 옛 바이트)   // dims = 366 L(layout_v1.13 ④) W·H 줄 위 라벨 «Dimensions» · H 칸 빈칸(옵트인 · 안 넘기면 옛 Width/Height)
  if (one) {
    return `
      <div class="ui-layout" data-part="layout"${_layStdMark(std)}>
        <div class="ui-s2-main prop-row">${_layCell(one.label, 'layout-one', _LAY_ONE_ICON[one.icon] || LAY_W_ICON, one)}${_layEmpty}${_LAY_SPACER}</div>
      </div>`;
  }
  const WI = whHead ? LAY_W_HEAD : LAY_W_ICON, HI = whHead ? LAY_H_HEAD : LAY_H_ICON;
  if (a11yTip) { w = w && { ...w, a11yTip }; h = h && { ...h, a11yTip }; }
  const inl = !!(mode && mode.inline && mode.w && w);   // 344(현빈 11612 · 지디 261205) — opt-in: W 칸 안에 Width sizing(Figma) · W 칸 = 줄 폭(빈 H 칸 안 그림 · 344 ◑ 회송 «Fil | F.» 잘림) · 안 켜면 옛 두 줄 바이트 그대로
  const st = _layChainState(chain?.on, h?.auto ? LAY_AUTO_WHY : w?.why || h?.why || chain?.blocked || null);   // S0-3 — 한 축 흐림(why) = 비율 묶을 짝 없음
  const on = st.pressed, dis = st.title !== LAY_CHAIN_WHY, why = st.title;
  return `
      <div class="ui-layout" data-part="layout"${_layStdMark(std)}>
        <div class="ui-s2-main prop-row">${w ? (inl ? _layInline(_layCell(dims ? 'Dimensions' : 'Width', 'layout-w', WI, dims ? { ...w, aria: 'Width' } : w), mode.w) : _layCell(dims ? 'Dimensions' : 'Width', 'layout-w', WI, dims ? { ...w, aria: 'Width' } : w)) : _layEmpty}${h ? _layCell(dims ? '' : 'Height', 'layout-h', HI, dims ? { ...h, aria: 'Height' } : h) : (inl ? '' : _layEmpty)}
          ${end ? _layOwnChain(end.id, end.on, end.title, end.icon) : `<button type="button" class="prop-chain-btn${on ? ' active' : ''}" id="${prefix}-ratio" data-part="end-slot" aria-pressed="${on}"${dis ? ' aria-disabled="true"' : ''} aria-label="${_layTr(why)}" title="${_layTr(why)}">${LAY_CHAIN_ICON}</button>`}
        </div>${mode && ((mode.w && !inl) || mode.h) ? `
        <div class="ui-s2-main prop-row" data-part="layout-mode">${_layModeCell('너비', inl ? null : mode.w)}${_layModeCell('높이', mode.h)}${_LAY_SPACER}</div>` : ''}
      </div>`;
}

/* 끝 사슬 — 블럭이 이미 가진 사슬 단추(id 그대로 · 배선도 블럭 쪽) */
const _layOwnChain = (id, on, title, icon = LAY_CHAIN_ICON) => (id ? `<button type="button" class="prop-chain-btn${on ? ' active' : ''}" id="${id}" data-part="end-slot" aria-pressed="${!!on}" aria-label="${title}" title="${title}">${icon}</button>` : _LAY_SPACER);

/**
 * 패딩 슬롯 — 작은 라벨 «Padding». 꼴 넷(id 는 다 부르는 쪽이 준다 · 새 저장 키 0):
 *   · 좌우 ↔ + 상하 ↕ 두 칸({ xId, yId }) · 좌우만({ xId } — y 칸 없음) · 상하만({ yId } — ↕ 한 칸)
 *   · 네 면 한 값 한 칸({ allId, all })
 *   · 왼·오 두 칸({ lId, rId, l, r } · 라벨 L/R) + 블럭의 옛 사슬({ chainId, chainOn, chainWhy }) 그대로
 *   · 좌우 한 칸 + 블럭 옛 사슬({ xId, chainId } · y 없음 · xHide = 풂일 때 칸 자리만 남김 — 공용 S15 글 패딩)
 *   chainIcon = 블럭 옛 사슬 그림(잠금/풂 따라 · 없으면 공용 사슬) · rowId·rowHidden = 줄 id·숨김(블럭 배선이 그 id 로 켬/끔) · yWhy = 상하 칸 막힘 까닭(disabled + title)
 *   축마다 범위 = xMin/xMax · yMin/yMax(없으면 min/max) — 배선(wireLayoutSection)에도 축마다 그 수를 넘긴다.
 */
export function layoutPadSlotHTML({ xId, yId, allId, lId, rId, x, y, all, l, r, min = 0, max, xMin, xMax, yMin, yMax, mixed = false, chainId, chainOn = false, chainWhy = '좌우 같이', chainIcon, rowId, rowHidden = false, xHide = false, xWhy, yWhy, rCellId, std, indiv, indivNA, na, a11yTip = false }) {   // a11yTip = S0-A ③ 옵트인 — 끌기 title = 칸 aria(«Left/Top/Right/Bottom padding — …»)   // na = C7 ② 13320(현빈 13108 L5a) — 그 블럭이 패딩을 못 받음: 좌우·상하·Individual 통째 흐림(id 없는 칸 · 끌기 없음 · disabled + 까닭 title) · 안 넘기면 옛 바이트 그대로   // indivNA = 366 L — 좌우·상하 두 칸 줄 끝에 Individual padding 흐림(disabled · title = 까닭 한 줄 · 옵트인)
  const X = { min: xMin ?? min, max: xMax ?? max, mixed, why: xWhy, ...(a11yTip && { a11yTip }) }, Y = { min: yMin ?? min, max: yMax ?? max, mixed, why: yWhy, ...(a11yTip && { a11yTip }) };
  if (indiv) return _layPadIndivHTML({ xId, yId, x, y, X, Y, indiv, std });
  let cells, kind;
  if (na) { kind = 'pad'; cells = _layCell('', 'layout-pad-x', LAY_PX_ICON, { value: '', min: 0, max: 0, why: na, aria: 'Padding', a11yTip: true }) + _layCell('', 'layout-pad-y', LAY_PY_ICON, { value: '', min: 0, max: 0, why: na, aria: 'Vertical padding' })
    + `<button type="button" class="prop-chain-btn" data-part="end-slot" disabled aria-disabled="true" aria-label="Individual padding" title="${na}">${LAY_ALL_ICON}</button>`; }
  else if (xId && chainId && !yId) { kind = 'pad'; cells = _layCell('', 'layout-pad-x', LAY_PX_ICON, { aria: 'Padding', a11yTip: true, id: xId, value: x, ...X, hide: xHide }) + _layEmpty + _layOwnChain(chainId, chainOn, chainWhy, chainIcon); }   // 좌우 한 칸 + 블럭 옛 사슬(공용 S15 · 글 패딩 — 풂 = xHide · L/R 줄은 따로)
  else if (allId) { kind = 'pad-all'; cells = _layCell('', 'layout-pad-all', LAY_ALL_ICON, { aria: 'Padding', a11yTip: true, id: allId, value: all, min, max, mixed }) + _layEmpty + _LAY_SPACER; }
  else if (lId || rId) { kind = 'pad-lr'; cells = _layCell('L', 'layout-pad-l', LAY_PX_ICON, { id: lId, value: l, ...X }) + _layCell('R', 'layout-pad-r', LAY_PX_ICON, { id: rId, value: r, ...X, cellId: rCellId, cellHidden: rowHidden })   /* rCellId = 옛 줄 id 를 칸에(공용 S15 · 글 txt-pr-row · 배선이 줄과 같이 hidden 토글) */ + _layOwnChain(chainId, chainOn, chainWhy); }
  else if (!xId) { kind = 'pad'; cells = _layCell('', 'layout-pad-y', LAY_PY_ICON, { aria: 'Padding', a11yTip: true, id: yId, value: y, ...Y }) + _layEmpty + _LAY_SPACER; }   // 상하만(공용 S2 · rpqa g3#3 grid 위아래 여백)
  else { kind = 'pad'; cells = _layCell('', 'layout-pad-x', LAY_PX_ICON, { aria: 'Padding', a11yTip: true, id: xId, value: x, ...X }) + (yId ? _layCell('', 'layout-pad-y', LAY_PY_ICON, { id: yId, value: y, ...Y }) : _layEmpty) + (indivNA ? `<button type="button" class="prop-chain-btn" data-part="end-slot" disabled aria-disabled="true" aria-label="Individual padding" title="${indivNA}">${LAY_ALL_ICON}</button>` : _LAY_SPACER); }
  return `
      <div class="ui-layout ui-lay-slot" data-part="layout" data-slot="${kind}"${rowId ? ` id="${rowId}"` : ''}${rowHidden ? ' hidden' : ''}${_layStdMark(std)}>
        <div class="ui-s2-main prop-row">${cells}</div>
      </div>`;
}

/* ★366 L(layout_v1.23 · 표준 Padding = 한 줄[좌우·상하] + Individual padding 엔드슬롯 · 펼치면 왼·위 / 오른·아래 네 칸) — 옵트인 indiv(안 넘기면 위 옛 꼴 그대로)
 *  indiv = { btnId, on, lId, rId, tId, bId, l, r, tbTitle, phAttr } — 펼침 = on · 접힘 칸(data-indiv="off") / 펼침 칸(data-indiv="on")은 hidden 으로(배선이 바꿈)
 *  위·아래 칸 = 부르는 쪽이 한 값에 묶을 때 tbTitle 로 까닭 한 줄(글 패딩 판정 (가)) · phAttr = 좌우 쪽 칸·단추에 붙일 속성(태그일 때 숨김 등 · 부르는 쪽 몫)
 *  view = 보이는 꼴(안 주면 on · 태그처럼 좌우 쪽이 숨을 땐 접힌 꼴로 · 단추 눌림 = on 그대로) · yLabel = 상하 칸 라벨(좌우 칸이 숨어 상하가 첫 칸일 때)
 *  na = { y, l, r, t, lx } — lx = 좌우 한 값(↔ 칸이 펼침에도 왼 칸 자리에 그대로 · 따로 왼 칸 0 — 섹션) · 그 블럭이 못 받는 칸 = id 없는 흐림 칸 + 까닭 title(현빈 12781 섹션 · v1.4 «못 받으면 흐림» · 새 키 0) · b = 아래 칸 값·범위(위·아래가 한 값이 아닐 때 · 섹션 sec-padb) — 안 넘기면 옛 바이트 그대로 */
function _layPadIndivHTML({ xId, yId, x, y, X, Y, indiv, std }) {
  const on = !!indiv.on, view = indiv.view ?? on, ph = indiv.phAttr || '', tb = indiv.tbTitle ? ` title="${indiv.tbTitle}"` : '';
  const na = indiv.na || {};
  const c = (label, field, icon, o, side, extra = '') => _layCell(label, field, icon, { ...o, cellAttr: ` data-indiv="${side}"${(side === 'on') !== view ? ' hidden' : ''}${extra}` });
  const btn = `<button type="button" class="prop-chain-btn${on ? ' active' : ''}"${indiv.btnId ? ` id="${indiv.btnId}"` : ''} data-part="end-slot" data-indiv-btn=""${ph} aria-pressed="${on}" aria-label="Individual padding" title="Individual padding">${LAY_ALL_ICON}</button>`;
  return `
      <div class="ui-layout ui-lay-slot" data-part="layout" data-slot="pad-indiv"${_layStdMark(std)}>
        <div class="ui-s2-main prop-row">${na.lx ? _layCell('', 'layout-pad-x', LAY_PX_ICON, { aria: 'Padding', a11yTip: true, id: xId, value: x, ...X }) : c('', 'layout-pad-x', LAY_PX_ICON, { aria: 'Padding', a11yTip: true, id: xId, value: x, ...X }, 'off', ph)}${c(indiv.yLabel || '', 'layout-pad-y', LAY_PY_ICON, na.y ? { value: '', ...Y, why: na.y } : { id: yId, value: y, ...Y }, 'off')}${na.lx ? '' : c('', 'layout-pad-l', LAY_PX_ICON, na.l ? { value: '', ...X, why: na.l, aria: 'Left padding', a11yTip: true } : { id: indiv.lId, value: indiv.l, ...X, aria: 'Left padding', a11yTip: true }, 'on', ph)}${c('', 'layout-pad-t', LAY_PY_ICON, na.t ? { value: '', ...Y, why: na.t, aria: 'Top padding' } : { id: indiv.tId, value: y, ...Y, aria: 'Top padding' }, 'on', na.t ? '' : tb)}${btn}</div>
        <div class="ui-s2-main prop-row" data-indiv="on"${view ? '' : ' hidden'}>${c('', 'layout-pad-r', LAY_PX_ICON, na.r ? { value: '', ...X, why: na.r, aria: 'Right padding' } : { id: indiv.rId, value: indiv.r, ...X, aria: 'Right padding' }, 'on', ph)}${c('', 'layout-pad-b', LAY_PY_ICON, indiv.b ? { id: indiv.bId, ...indiv.b, aria: 'Bottom padding' } : { id: indiv.bId, value: y, ...Y, aria: 'Bottom padding' }, 'on', indiv.b ? '' : tb)}${_LAY_SPACER}</div>
      </div>`;
}

/** 간격 슬롯 — 한 칸({ id, value }) 또는 가로 ↔ / 세로 ↕ 두 칸({ xId, yId, x, y } — 열·줄 간격) · 작은 라벨 = label(기본 «Gap») */
/* tip = 라벨 title(전문) · vertical = 한 칸 그림을 세로 간격(LAY_GAPY_ICON · 90°)으로 — 페이지 «Section gap»(335·336) · 둘 다 안 주면 옛 마크업 그대로 */
/* fit = S0-3(241 #2) — 끝 자리 맞춤 빈칸(spacer) 없이: 줄 폭 = 절 몸(끝 칼럼 안 씀 · 이웃 보통 줄과 같은 폭) · 값 끝 자리는 같음 · 안 넘기면 옛 바이트 */
export function layoutGapSlotHTML({ id, value, xId, yId, x, y, label = 'Gap', min = 0, max, xMin, xMax, yMin, yMax, mixed = false, tip = '', vertical = false, std, fit = false }) {
  const two = !!(xId || yId);
  const cells = two
    ? (xId ? _layCell(label, 'layout-gap-x', LAY_GAP_ICON, { id: xId, value: x, min: xMin ?? min, max: xMax ?? max, mixed }) : _layEmpty)
      + (yId ? _layCell(xId ? '' : label, 'layout-gap-y', LAY_GAPY_ICON, { id: yId, value: y, min: yMin ?? min, max: yMax ?? max, mixed }) : _layEmpty)
    : _layCell(label, 'layout-gap', vertical ? LAY_GAPY_ICON : LAY_GAP_ICON, { id, value, min, max, mixed, tip }) + _layEmpty;
  return `
      <div class="ui-layout ui-lay-slot" data-part="layout" data-slot="${two ? 'gap-xy' : 'gap'}"${_layStdMark(std)}>
        <div class="ui-s2-main prop-row">${cells}${fit ? '' : _LAY_SPACER}</div>
      </div>`;
}

/** 정렬 슬롯 — 가로 ↔ 세로 한 줄(FigCraft layout_panel alignment 꼴 · 공용 S10) · 단추는 부르는 쪽이 alignBtn 으로(SSOT) · id·data-* ·배선도 부르는 쪽
 *   h/v = { id, html, label?, title? } — 하나만 줘도 됨(빈 칸 자리) */
/* six = C7 ② 13320(layout_v1.29·v1.30 · 담는 블럭 정렬 줄) — 한 줄 단추 여섯(가로 3 + 세로 3 · 라벨 0) · 꼴 = 에셋 Position 정렬 줄과 같은 인라인(무리 flex 1 1 0 · nowrap · 단추 min-width 0) · 새 px 0
 *   six = { id, html, end } — html = 부르는 쪽 alignBtn 여섯(옛 id·data-*·active 그대로 · 단추 style 은 여기서 안 건드림 → 부르는 쪽이 'flex:1 1 0;min-width:0;padding:0') · end = 줄 끝 엔드슬롯 html(«글자 정렬도 같이» 등 · 그 블럭에 있는 단추만 · 없으면 빈 자리) */
export function layoutAlignHTML({ h, v, std, six }) {
  if (six) return `
      <div class="ui-layout ui-lay-slot" data-part="layout" data-slot="align6"${_layStdMark(std)}>
        <div class="ui-s2-main prop-row"><div class="prop-align-group" id="${six.id}" style="flex:1 1 0;flex-wrap:nowrap;min-width:0">${six.html}</div>${six.end || _LAY_SPACER}</div>
      </div>`;
  const cell = (c, label) => (c ? `<div class="ui-s2-cell"${c.title ? ` title="${c.title}"` : ''}><span>${c.label ?? label}</span><div class="prop-align-group" id="${c.id}">${c.html}</div></div>` : _layEmpty);
  return `
      <div class="ui-layout ui-lay-slot" data-part="layout" data-slot="align"${_layStdMark(std)}>
        <div class="ui-s2-main prop-row">${cell(h, '가로 정렬')}${cell(v, '세로 정렬')}${_LAY_SPACER}</div>
      </div>`;
}

/** C7 ② 13320(layout_v1.7 2군 · v1.31 L5a) — Padding 절 끝 «패딩 제외»·«Clip content» 체크 줄(한 줄에 하나 · 이 차례) · 각 = checkHTML 옵션(id·checked·blockedWhy …) · 안 넘긴 칸 = 안 그림(그 블럭에 있는 칸만) */
export function layoutPadExcludeClipHTML({ exclude, clip } = {}) {
  return (exclude ? `
      <div class="prop-row">${checkHTML({ ...exclude, label: 'Exclude padding' })}</div>` : '')
    + (clip ? `
      <div class="prop-row">${checkHTML({ ...clip, label: 'Clip content' })}</div>` : '');
}

/** 블럭 슬롯 숫자 한 줄(Layout 안 · 격자 간격·치수 등) — 이름 + [중립 아이콘(끌기) 숫자] · 끝 단추 없음 · 배선 = wireLayoutSection({ w: { numberId: id, … } }) */
export function layoutSlotNumberHTML({ id, label, value, min = 0, max, step = 1, mixed = false, unit = '', slide = false }) {   // slide = #181(B8 Q1 · 현빈 12572 · 지디 ⓑ) opt-in — 줄에 data-lay-slide · 그 절 머리 슬라이드 모드 단추로 슬라이더 켬(Layout 묶음 밖) · 안 주면 바이트 그대로   // unit = 칸 끝 단위(.prop-unit · °·px·% — 공용 S11)
  return `
      <div class="prop-row ui-lay-slot-num" data-part="layout" data-slot="number"${slide ? ' data-lay-slide' : ''}>
        <span class="prop-label">${label}</span>
        <div class="prop-icon-input" data-part="number" data-field="layout-slot"><span class="prop-xy-label ui-app-scrub" id="${id}-scrub" title="${label} · drag to change">${LAY_NUM_ICON}</span><input type="number" class="prop-number" id="${id}" min="${min}" max="${max}" step="${step}" value="${mixed ? '' : value}"${mixed ? ' placeholder="Mixed" data-empty="invalid"' : ''} aria-label="${label}">${unit ? `<span class="prop-unit">${unit}</span>` : ''}</div>
      </div>`;
}

/**
 * 배선 — 축마다 { numberId, min?, max, step?, apply(v), read?() } · chain { id, on, set(on), blocked?() → 까닭|null } · commit?()
 *   chain.blocked = 지금 막혔나(예: 너비 = 줄 폭) — 편집 «시작» 때 재서 막혔으면 짝 축이 안 따라간다 · 저장 키는 안 쓴다.
 *   돌려주는 refresh() = 단추 상태를 다시 잰다(블럭 모양이 패널 밖에서 바뀐 뒤 — 핸들·프리셋).
 *   input = 범위 안이면 바로 그림(사슬 켬 → 짝 축도 비율대로) · change = 잘라 그림 + commit 한 번(짝 축 포함 = ⌘Z 한 칸)
 *   빈 칸 change = 편집 전 값으로 되돌림 · commit 0 · 라벨 끌기 = 같은 길(놓을 때 change 한 번)
 *   비율 = 편집 «시작» 때 블럭 값(read)으로 잰다 — 핸들·프리셋이 바꾼 모양도 따라간다.
 *   pad/gap/one 칸 하나도 이걸로(w 만 주면 된다).
 */
export function wireLayoutSection({ w, h, chain = null, commit } = {}) {
  const done = commit || (() => { window.pushHistory?.(); window.scheduleAutoSave?.(); });
  const axes = [w, h].filter(Boolean).map((a) => ({ ...a, min: a.min ?? 0, n: document.getElementById(a.numberId) })).filter((a) => a.n);
  /* 편집 전 값 = read()(블럭이 진실) · read 없는 축은 «마지막으로 먹은 값»(last) — 첫 input 때 칸은 이미 새 값(빈 칸이면 '')이라 칸에서 재면 틀린다(C1 261125) */
  for (const a of axes) { a.last = parseFloat(a.n.value); a.dirty = false; }
  for (const a of axes) if (a.read) a.n.setAttribute('data-pn-commit-same', '');   // 376 — 칸(그리는 폭) ≠ read()(저장값)일 수 있어 같은 글 + Enter 도 커밋(prop-number-commit-guard focusout)
  let on = !!chain?.on, start = null, stopped = false;
  const val = (a) => (a.read ? a.read() : a.last);
  const put = (a, v) => { a.apply(v); a.dirty = true; };
  const lim = (a, v) => Math.min(a.max, Math.max(a.min, v));   // 축마다 제 범위(패딩 x/y 가 다를 수 있다)
  const num = (a, raw) => (a.step % 1 ? parseFloat(raw) : parseInt(raw, 10));   // 소수 눈금(step 0.1 등) 칸만 소수
  const blockedWhy = () => chain?.blocked?.() || null;
  const begin = () => { if (!start) { start = axes.map(val); stopped = !!blockedWhy(); } };
  const follow = (a, v) => {
    const i = axes.indexOf(a), o = axes[1 - i];
    if (!on || stopped || !o || o.n.disabled || !(start[i] > 0)) return;
    if (!Number.isFinite(start[1 - i])) return;   // 짝이 Mixed(값 없음)면 비율이 없다
    const ov = lim(o, Math.round(v * start[1 - i] / start[i]));
    put(o, ov); o.n.value = ov;
  };
  for (const a of axes) {
    a.n.addEventListener('input', () => {
      begin();
      const v = num(a, a.n.value);
      if (!Number.isFinite(v) || v < a.min || v > a.max) return;   // 치는 중(범위 밖·빈 칸)은 안 그림 — change 가 자른다
      put(a, v); follow(a, v);
    });
    a.n.addEventListener('change', () => {
      begin();
      const raw = num(a, a.n.value), s = start; start = null;
      /* 값 없음 · 또는 편집 «전» 값과 같음(= 블럭이 이미 그 값 — 손잡이 끌기 뒤 늦은 change 등) = 아무 일도 없었다(되돌림 · apply·이력 0) · ⛔NaN 은 절대 apply 안 함
         ⛔«지금 read()» 와 비교하지 않는다 — 치는 중 input 이 이미 그려서 read() 는 늘 같다(치고 Enter 가 이력을 잃는다) · 전 값 = begin() 이 잰 read() */
      if (!Number.isFinite(raw) || lim(a, raw) === s[axes.indexOf(a)]) {
        axes.forEach((x, i) => {
          const ok = Number.isFinite(s[i]);
          if (ok && (x.read ? x.read() !== s[i] : x.dirty)) x.apply(s[i]);
          x.n.value = ok ? s[i] : ''; x.dirty = false;
        });
        return;
      }
      const v = lim(a, raw);
      put(a, v); a.n.value = v; start = s; follow(a, v); start = null;
      for (const x of axes) { const nv = parseFloat(x.n.value); if (Number.isFinite(nv)) x.last = nv; x.dirty = false; }   // 먹은 값 = 다음 편집의 «전 값»(끌기 끝도 change 라 같은 길)
      refresh(); done();
    });
    wireNumberScrub(document.getElementById(`${a.numberId}-scrub`), a.n, { min: a.min, max: a.max });
  }
  const btn = chain && document.getElementById(chain.id);
  function refresh() {
    if (!btn || !chain.blocked) return;
    const why = blockedWhy(), st = _layChainState(on, why);
    btn.setAttribute('aria-pressed', String(st.pressed)); btn.classList.toggle('active', st.pressed);
    if (why) btn.setAttribute('aria-disabled', 'true'); else btn.removeAttribute('aria-disabled');
    btn.title = _layTr(st.title); btn.setAttribute('aria-label', _layTr(st.title));
  }
  btn?.addEventListener('click', () => {
    if (btn.getAttribute('aria-disabled') === 'true') return;
    on = !on;
    btn.setAttribute('aria-pressed', String(on)); btn.classList.toggle('active', on);
    chain.set(on); done();
  });
  return { refresh };
}

/* ══ 슬라이드 모드(현빈 QA 1642 ㉑ · 17:13 «예» — «L-4 ‹옛 슬라이더 걷음› ↔ 16:42 ①②⑨ ‹슬라이더 다시› → 엔드슬롯 토글로 둘 다») ══
 * 꼴 = Layout 묶음 머리 엔드슬롯 단추 하나(텍스트 Position 슬라이드 모드 _position-section 꼴 · 같은 아이콘) · 기본 = 숫자칸만(L-4 그대로)
 *   켜면 Layout 묶음 안 «쓸 수 있는» 숫자칸(W·H·패딩·간격·슬롯 숫자 · 옛 줄 숫자칸)마다 슬라이더 — 막힌 칸(disabled·readonly·범위 없음)·이미 슬라이더 있는 줄은 뺌
 *   슬라이더 = 그 숫자칸을 움직인다: input → 칸 값 + 칸 input · change → 칸 change(값·이력 길 = 칸 배선 그대로 = ⌘Z 한 칸)
 *   기억 = 패널 설정 하나(LAY_SLIDE_KEY · 문서 저장 0 · 회전 키와 따로)
 * ★패널 HTML 은 안 바꾼다(머리 단추·슬라이더 = 패널이 그려진 «뒤» DOM 에 단다) ⇒ 꺼진 판 바이트 무변(L1b 골든·텍스트 골든 그대로) · 패널마다 배선 0.
 *   단는 때 = #panel-right 아래가 바뀔 때(MutationObserver 한 개 · 마이크로태스크로 모음 · 이미 단 것은 건너뜀 = 멱등). */
export const LAY_SLIDE_KEY = 'goditor.laySlideMode';
const LAY_SLIDE_ICON = '<svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"><path d="M1.5 6h9"/><circle cx="7.5" cy="6" r="1.8" fill="currentColor"/></svg>';
export function laySlideOn() { try { return localStorage.getItem(LAY_SLIDE_KEY) === '1'; } catch (_) { return false; } }
function _setLaySlide(on) { try { if (on) localStorage.setItem(LAY_SLIDE_KEY, '1'); else localStorage.removeItem(LAY_SLIDE_KEY); } catch (_) {} }

/* 슬라이더를 달 숫자칸 — Layout 묶음(.prop-sec-group) 안 · 쓸 수 있고 범위가 있는 칸만 · data-lay-noslide(칸 또는 조상) = 뺌(가족 ② 옛 그리드 전용 줄 · 대성) */
const _slideTargets = (group) => [...group.querySelectorAll('input[type="number"]')].filter((n) => n.id && !n.closest('[data-lay-noslide]') && !n.disabled && !n.readOnly && n.style.visibility !== 'hidden'
  && Number.isFinite(parseFloat(n.min)) && Number.isFinite(parseFloat(n.max)) && !n.closest('.prop-row')?.querySelector('input[type="range"]:not([data-lay-for])'));

function _addSlider(n) {
  if (document.querySelector(`input[type="range"][data-lay-for="${n.id}"]`)) return;
  const s = document.createElement('input');
  s.type = 'range'; s.className = 'prop-slider ui-lay-slider'; s.dataset.layFor = n.id;
  s.min = n.min; s.max = n.max; s.step = n.step || '1'; s.value = n.value || n.min;   // 빈 칸(Mixed 등) = 슬라이더만 맨 앞 — 칸 값은 안 건드린다
  s.setAttribute('aria-label', `${n.getAttribute('aria-label') || n.id}(슬라이더)`);
  const drive = (type) => { n.value = s.value; n.dispatchEvent(new Event(type, { bubbles: true })); };
  s.addEventListener('input', () => drive('input'));
  s.addEventListener('change', () => drive('change'));
  const follow = () => { if (n.value) s.value = n.value; };
  n.addEventListener('input', follow); n.addEventListener('change', follow);
  /* 자리: 표준 두 칸 줄 = 그 칸(.ui-s2-cell) 안 숫자칸 바로 밑 같은 폭(탑 시안 32 ① · 따로 줄 없음 = 빈 엔드슬롯 네모 없음 · Hug 칸은 비움) · 옛 한 줄 = 걷은 슬라이더 자리(prop-row-fill) · 슬롯 숫자 줄 = 라벨과 칸 사이 */
  const cell = n.closest('.ui-s2-main > .ui-s2-cell');
  if (cell) { cell.append(s); return; }
  const row = n.closest('.prop-row');
  const fill = row && [...row.children].find((c) => c.classList.contains('prop-row-fill'));
  if (fill) { fill.hidden = true; fill.after(s); return; }
  (n.closest('.prop-icon-input') || n).before(s);
}

function _removeSliders(root) {
  root.querySelectorAll('input[type="range"][data-lay-for]').forEach((s) => s.remove());
  root.querySelectorAll('.prop-row-fill[hidden]').forEach((f) => { f.hidden = false; });
}

function _installLaySlide(panel) {
  const on = laySlideOn();
  for (const g of panel.querySelectorAll('.prop-sec-group')) {
    const head = g.querySelector(':scope > .prop-sec-head');
    if (head && !head.querySelector('.ui-lay-slide')) {
      const _fold = head.querySelector(':scope > .ui-fold');   // 366 ⑯ — 접기 토글이 있으면 슬라이드는 그 왼쪽(시안 v1.20 «슬라이드바 오른쪽 = 접기»)
      (_fold ? (h) => _fold.insertAdjacentHTML('beforebegin', h) : (h) => head.insertAdjacentHTML('beforeend', h))(`<button type="button" class="prop-chain-btn ui-lay-slide${on ? ' active' : ''}" data-part="end-slot" aria-pressed="${on}" title="Slide mode — use sliders for size, padding and gap (click again for number fields)" aria-label="Slide mode">${LAY_SLIDE_ICON}</button>`);
    }
    if (on) _slideTargets(g).forEach(_addSlider);
  }
  /* #181(B8 Q1 · 현빈 12572 · 지디 ⓑ) — Layout 묶음 밖 opt-in 줄(layoutSlotNumberHTML slide · data-lay-slide)이 든 절 = 그 절 머리에 같은 단추 · 켜면 그 줄에만 슬라이더(상태 = 같은 열쇠 한 벌) · opt-in 줄 없는 패널 = 손 0 */
  for (const sec of panel.querySelectorAll('.prop-section[data-sec]')) {
    if (sec.closest('.prop-sec-group')) continue;
    const rows = [...sec.querySelectorAll('[data-lay-slide]')].filter((r) => r.closest('.prop-section[data-sec]') === sec);
    if (!rows.length) continue;
    const head = sec.querySelector(':scope > .prop-sec-head');
    const fold = head?.querySelector(':scope > .ui-fold');   // 공용 접기 토글 있으면 그 왼쪽(Layout 묶음 v1.20 · 위 묶음 머리와 같은 규칙)
    if (head && !head.querySelector('.ui-lay-slide')) (fold || head).insertAdjacentHTML(fold ? 'beforebegin' : 'beforeend', `<button type="button" class="prop-chain-btn ui-lay-slide${on ? ' active' : ''}" data-part="end-slot" aria-pressed="${on}" title="슬라이드 모드 — 숫자 칸을 슬라이더로(다시 누르면 숫자 칸만)">${LAY_SLIDE_ICON}</button>`);
    if (on) rows.forEach((r) => _slideTargets(r).forEach(_addSlider));
  }
}

if (typeof document !== 'undefined') {
  const boot = () => {
    const panel = document.getElementById('panel-right');
    if (!panel) return;
    let queued = false;
    new MutationObserver(() => { if (queued) return; queued = true; queueMicrotask(() => { queued = false; _installLaySlide(panel); }); })
      .observe(panel, { childList: true, subtree: true });
    panel.addEventListener('click', (e) => {
      const b = e.target.closest('.ui-lay-slide');
      if (!b) return;
      e.preventDefault();
      const on = !laySlideOn(); _setLaySlide(on);
      panel.querySelectorAll('.ui-lay-slide').forEach((x) => { x.setAttribute('aria-pressed', String(on)); x.classList.toggle('active', on); });
      if (on) _installLaySlide(panel); else _removeSliders(panel);
    });
    _installLaySlide(panel);
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot, { once: true }); else boot();
}

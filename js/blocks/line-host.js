/* ═══════════════════════════════════════════════════════════════════════════
   LINE HOST — 버블·챗의 «줄» (BT2, 2026-10-04 태양 lane-bt2-lines)
   ───────────────────────────────────────────────────────────────────────────
   현빈 2026-10-04: 「버블블럭이 모인게 결국 챗블럭인데 버블블럭에 기능 추가했으니, 챗블럭에서도 같은 기능이 구현되어있어야된다」
   원문(CHECKLIST-20261003:455): 「버블텍스트에 별도 줄(블럭) 추가 — 그리드 줄 추가하듯. 다른 스타일 텍스트가 들어간다」

   ★줄 = «그리드 줄 데이터» 그대로다(설계 D1·D8, 지디 «안 1»).
     · 저장: 버블 = block.dataset.lines (JSON) · 챗 = dataset.messages[i].lines (선택 필드). 둘 다 «없으면 지금 그대로».
     · 그리기: grid-block.js 의 gridLineHtml «2-인자»(innercard 와 같은 길 — data-r/c/line 을 «안» 찍는다).
       주소는 감싸개 `.ln-row[data-ln][data-ln-m]` 가 갖는다.
       ⛔그리드 주소 속성(data-r/c/line)을 쓰지 마라 — G19 로 그리드 «밑»(.grd-children)에 버블·챗이 들어갈 수 있고,
         그리드 인라인 편집 술어(block-drag.js _gridEditable)가 closest('[data-line]') → closest('.grid-block') 로 풀어
         «그리드 (0,0) 칸의 줄»로 읽는다. (시험 T7)
     · 패널: 줄바·줄 꾸미기·Typography 는 prop-grid.js 의 «같은 함수»를 주인(host)과 함께 빌린다(grdLineUi). 복사본 없음.
   ★결정(태양 · 지디 승인 2026-10-04): D1 갈음(줄이 있으면 본문 대신 줄만) · D2 첫 전환 때 지금 계산 스타일을 첫 줄에 박는다 ·
     D3 챗 msg.text 를 «줄 글자 거울»로 유지 · D4 줄이 있을 때 MCP/AI 글자 쓰기는 «분명한 오류로 거절» ·
     D5 줄 종류 = 글자 역할 + 여백(⛔그림·구분선 없음) · D6 줄 Typography · D7 정렬 = 지금 그리드 줄 정렬 그대로 ·
     D10 ⌫·T·G·Esc 는 «줄»에 먹는다 · D11 역할 크기는 절대값(챗 fontSize 를 안 따른다).
   ⛔옛 버블·챗(줄 없음)은 이 파일의 어떤 코드도 «그리지» 않는다 — 렌더 문은 전부 lnHasLines 로 막혀 있다(T1·T1b).
═══════════════════════════════════════════════════════════════════════════ */
import { gridLineHtml, GRID_ROLES, MAX_CELL_LINES, gridMergeLine, gridValidateLines, gridLineHasText, gridPlusLayer, GRID_RICH_TEXT_OPTS } from './grid-block.js';
/* ★1013t1B1 — 줄 «부분 서식»(⌘B/I/U/S) 커밋. 공용 한 벌(grid-block.js 가 이미 들이는 모듈 · 새 그래프 0) · 허용목록은 그리드 줄과 같은 GRID_RICH_TEXT_OPTS. */
import { sanitizeRichTextHtml, richTextHasFormatting, richTextBlocksToBreaks } from '../util/sanitize-rich-text.js';
/* ★1013t1B1② — 패널 «부분 색»: 캔버스 글자 선택 한 벌(텍스트블럭·표·그리드와 같은 모듈 · 의존 0 · unit 하네스는 이 파일을 안 얹는다 — grep 확인). */
import { isBlurIntoPanel, parkEditing, withTextSelection, getSavedTextSelection, setSavedTextSelection } from '../props/_text-selection.js';
import { grdLineUi, grdSetActiveLine, grdGetActiveLine, grdIsSoleSelected } from '../props/prop-grid.js';
import { escHtml } from '../props/_helpers.js';
import { swatchHex } from '../props/color-picker.js';          // ★D2 — 비교 줄 Fill 스와치를 «그려진 색»으로(prop-grid 가 이미 들이는 모듈 · 새 그래프 0)
import { _fontDisplayName } from '../props/prop-text-utils.js';   // ★1013t1B2 — 글꼴 «표시 이름» 한 벌(prop-grid 가 이미 들이는 모듈 · 새 그래프 0)
import { panelRenderedColor } from '../props/_panel-rendered.js';   // ★D2 — «그려진 값»을 읽는 한 자리(E121)   // ⛔이스케이프 사본 금지(tests/unit/name-axes-to-markup X6·X9) — 정본을 쓴다
/* rp f3 · 공용 한글 덧(지디 파일 가름 · srv-탑) — noHit 힌트 글 = 쓸 때 옮김(상수 한글 그대로) · 깃발 켬만 · 끔 = 옛 바이트
 * shortcut: 묶음별 아닌 아무 깃발 켬 · 깃발 하나씩 끄는 판 생기면 블럭 제 묶음으로(0.9.17 STD6-KOFIX-FAMILY-FLAG) · 낱말 = 대성 */
const _HINT_EN = {
  '줄을 한 번 더 누르면 줄 편집 · 두 번 누르면 글자 편집': 'Click the line again to edit lines · double-click to edit text',
  '메시지를 한 번 더 누르면 줄 편집 · 줄을 두 번 누르면 글자 편집': 'Click the message again to edit lines · double-click a line to edit text',
  '칸을 한 번 더 누르면 줄 편집 · 줄을 두 번 누르면 글자 편집': 'Click the cell again to edit lines · double-click a line to edit text',
  '카드를 한 번 더 누르면 줄 편집 · 줄을 두 번 누르면 글자 편집': 'Click the card again to edit lines · double-click a line to edit text',
};
const _hintTr = (s) => (Object.values(globalThis.dstdApply?.FAMILY || {}).some(Boolean) && _HINT_EN[s]) || s;

/** D5 — 버블·챗이 내놓는 줄 종류. ★GRID_ROLES 에서 뜬다(손으로 안 적는다) + 여백. */
export const LN_KINDS = Object.freeze([...Object.keys(GRID_ROLES), 'gap']);
/** ★1013t1B2 — laurel(월계관) 칸이 내놓는 줄 종류 = 그리드와 같은 명부(글자 역할 + 그림 + 여백 + 구분선 · prop-grid _GRD_KINDS 와 같은 순서).
 *  ★GRID_ROLES 에서 뜬다(손으로 안 적는다). 그림(image)은 C4 에서 laurel 그림 크기 규칙(높이 px · laurel-block.js 꾸밈)과 함께 열었다. */
export const LAUREL_LN_KINDS = Object.freeze([...Object.keys(GRID_ROLES), 'image', 'gap', 'divider']);
/** ★1013t1B2 C4 — laurel 그림 줄 기본 높이(px · 결정 B2-4) = 아이콘 피커 크기(picked.size)가 없을 때 그리드 K 와 같은 64. */
export const LAUREL_IMG_DEFAULT_H = 64;
export const LN_ROW_CLASS = 'ln-row';
/** 줄 선택 표시 — `-line-selected` 로 끝나 저장 직렬화가 «알아서» 벗긴다(section-serialize.js RUNTIME_MARKER_RE). */
export const LN_MARK_CLASS = 'ln-line-selected';
/** ★1017t1c3 — «칸(줄 없음)» 선택 표시. 그리드 짝(prop-grid.js grd-cell-selected)과 같은 계약(host.mark, li===null=칸 모드).
 *  ★새 공용 이름(.cmp-cell-selected 재사용 금지 — cmp-img-edit.dom.spec.js/cmp-row-lines.dom.spec.js 의 음성 단언 둘을 살린다).
 *  `-cell-selected` 로 끝나 저장 직렬화가 벗긴다(RUNTIME_MARKER_RE). */
export const LN_CELL_MARK_CLASS = 'ln-cell-selected';
/** lnMark/lnClearAllActive 가 걷는 선택 표시 명부 — ★한 배열에서 파생(두 벌로 풀지 않는다). */
const _LN_SEL_CLASSES = [LN_MARK_CLASS, LN_CELL_MARK_CLASS];
/* ★1012t1D2 — 비교(comparison) 칸이 «세 번째 주인»이다(행 안 줄 추가 · 그리드 칸처럼). ⛔버블·챗의 산출·동작은 그대로다(아래 cAxis). */
/* ★1013t1B2 — laurel(월계관) 칸이 «네 번째 주인»이다(챗과 같은 주소 꼴 {r: 칸 번호(선형), c: 0, li} · cAxis 없음). */
/* ★1017t1d1 — 심플카드(canvas-block[data-card-mode="simple"])가 «다섯 번째 주인»이다(laurel 과 같은 주소 꼴
 *   {r: 카드 번호(선형 · gridCols×gridRows), c: 0, li}). ⛔`.canvas-block` 통째가 아니라 `[data-card-mode="simple"]`
 *   로 좁힌다 — Figma 임포트(레이어 모드) 카드까지 줄 숙주가 되면 안 된다(canvas-block.js _cvbPlusShown 이
 *   이미 쓰는 그 가름과 같다). «both」 라벨(상/하 두 슬롯)은 카드 하나에 글자 그릇이 둘이라 이 모델이 못 담는다
 *   ⇒ lnCardHost 가 그 모드에서는 rowOk 를 전부 거짓으로 둔다(글자 둘 다 안전하게 보존 · 범위는 open_questions). */
const HOST_SEL = '.speech-bubble-block, .chat-block, .comparison-block, .laurel-block, .canvas-block[data-card-mode="simple"]';

export function lnHasLines(v) { return Array.isArray(v) && v.length > 0; }


/** 줄 배열 검사 — 그리드 잣대(gridValidateLines) ＋ D5 종류 제한. null = 통과.
 *  ★1013t1B2 — kinds·what 는 주인별(laurel = LAUREL_LN_KINDS). ⛔안 주면(버블·챗·비교) 옛 산출 바이트 그대로. */
export function lnValidateLines(lines, where = 'lines', kinds = LN_KINDS, what = 'a speech bubble / chat line') {
  const r = gridValidateLines(lines, where);
  if (r) return r;
  for (let i = 0; i < lines.length; i++) {
    const t = lines[i].type === undefined ? 'body' : lines[i].type;
    if (!kinds.includes(t)) {
      return { ok: false, code: 'INVALID',
        message: `${where}[${i}].type '${t}' is not allowed in ${what} — allowed: ${kinds.join('|')}` };
    }
  }
  return null;
}

/** 줄 글자만 이은 평문(\n). D3 거울·Figma 글자·AI 읽기에 쓴다. */
export function lnPlainText(lines) {
  return (Array.isArray(lines) ? lines : []).filter(gridLineHasText).map(l => String(l.text ?? '')).join('\n');
}
/** 챗 msg.text 거울 — 챗 렌더러는 msg.text 를 «HTML 로» 싣는다(chat-block.js) ⇒ 이스케이프한다. */
export function lnTextMirrorHtml(lines) { return escHtml(lnPlainText(lines)); }

/** 줄 HTML — 감싸개 하나에 줄 하나. m = 챗 메시지 번호(버블은 null).
 *  ★1012t1D2 — c = 비교 칼럼 번호(m = 행 번호) · align = 칸 기본 정렬. ⛔둘 다 안 주면(버블·챗) 산출 바이트 그대로. */
export function lnLinesHtml(lines, m = null, c = null, align = 'left') {
  const mAttr = (m === null || m === undefined) ? '' : ` data-ln-m="${m}"`;
  const cAttr = (c === null || c === undefined) ? '' : ` data-ln-c="${c}"`;
  return (Array.isArray(lines) ? lines : [])
    .map((l, i) => `<div class="${LN_ROW_CLASS}" data-ln="${i}"${mAttr}${cAttr}>${gridLineHtml(l, align)}</div>`).join('');
}
/** 줄 감싸개 셀렉터 — 주인마다 주소 속성이 다르다(버블 = li · 챗 = m+li · 비교 = c+m+li). */
function _lnRowSel(block, r, c, li) {
  if (block.classList.contains('comparison-block')) return `.${LN_ROW_CLASS}[data-ln-c="${c}"][data-ln-m="${r}"][data-ln="${li}"]`;
  /* ★1013t1B2 laurel · ★1017t1d1 카드 = 챗과 같은 꼴(data-ln-m = 칸 번호) */
  return (block.classList.contains('chat-block') || block.classList.contains('laurel-block') || block.classList.contains('canvas-block'))
    ? `.${LN_ROW_CLASS}[data-ln-m="${r}"][data-ln="${li}"]` : `.${LN_ROW_CLASS}[data-ln="${li}"]`;
}

/* ══ 버블 ══════════════════════════════════════════════════════════════════ */
export function lnBubbleLines(block) {
  const raw = block && block.dataset ? block.dataset.lines : undefined;
  if (raw === undefined || raw === '') return null;
  try { const a = JSON.parse(raw); return lnHasLines(a) ? a : null; } catch (_) { return null; }
}
/* ★1012t1G1 — 줄 없는 말풍선의 «본문 줄»(가상 줄 0). 현빈 「그리드 블럭은 … 그안에 텍스트를 선택하면 텍스트줄이 선택이 되고
 *   좌측에 핸들이 생긴다. 이상태에 우클릭으로 줄을 추가할 수 있다 … 버블텍스트 블럭도 같은 동작이여야」.
 * ★왜 가상인가 — 줄 없는 말풍선은 줄 배열이 없다(본문 = .tb-bubble 통째). 둘째 클릭에서 줄 모드로 «굽지» 않는다:
 *   굽기는 dataset.lines 를 쓰는 모델 변경이라 «고르기만 했는데» 저장본·⌘Z·안내문구가 바뀐다(_bakeFrom · lnRenderBubble).
 *   ⇒ 주소 {r:0,c:0,li:0} 을 «본문 한 줄»로 읽는다: 표시·손잡이는 .tb-bubble 에, 줄 추가는 «끝에»(li:null) — 그때 D2 가 본문을 첫 줄로 굽는다.
 * ⛔li:null 을 쓰지 않는다 — 그건 패널이 세우는 기본 주소다(_lnPickedLine 머리말 · bubble-shortcut-not-in-text B1). li:0 은 사람 클릭만 세운다(lnClickAddr).
 * ⛔줄이 «있는» 말풍선에는 해당 없다(li:0 = 진짜 첫 줄). */
export function lnIsBubbleBodyLine(block, addr) {
  return !!(block && block.classList && block.classList.contains('speech-bubble-block')
    && addr && !addr.np && addr.li === 0 && !lnBubbleLines(block));
}

/** 버블 줄 그리기 — ★줄이 없으면 «아무것도 안 한다»(옛 버블 무접촉, T1b). */
export function lnRenderBubble(block) {
  const lines = lnBubbleLines(block);
  if (!lines) return false;
  const tb = block.querySelector('.tb-bubble');
  if (!tb) return false;
  tb.innerHTML = lnLinesHtml(lines, null);
  delete tb.dataset.isPlaceholder;
  if (!tb.hasAttribute('contenteditable')) tb.setAttribute('contenteditable', 'false');   // 12곳의 [contenteditable] 가 본체를 집게(설계 §2-3)
  lnRemark(block);
  return true;
}

/** D2 — 지금 본문을 «첫 줄»로 굽는다(계산 스타일을 줄에 박아 겉모습 유지). 서식(굵게 span 등)은 평문이 된다. */
function _bakeFrom(el, textEl) {
  const cs = getComputedStyle(el);
  const fs = Math.round(parseFloat(cs.fontSize) || 0);
  const line = { type: 'body', text: '' };
  const src = textEl || el;
  const isPh = src.dataset && src.dataset.isPlaceholder === 'true';
  line.text = isPh ? '' : String(src.innerText || '').replace(/\r\n?/g, '\n').replace(/​/g, '').replace(/\n+$/, '');
  if (fs > 0) line.fontSize = fs;
  const w = String(cs.fontWeight || '');
  if (/^\d+$/.test(w)) line.weight = w;
  const lhPx = parseFloat(cs.lineHeight);
  if (fs > 0 && Number.isFinite(lhPx)) line.lineHeight = Math.round((lhPx / fs) * 100) / 100;
  const ls = parseFloat(cs.letterSpacing);
  if (Number.isFinite(ls) && ls !== 0) line.letterSpacing = Math.round(ls * 100) / 100;
  if (cs.textAlign === 'center' || cs.textAlign === 'right') line.align = cs.textAlign;
  if (cs.fontStyle === 'italic') line.italic = '1';
  return line;
}
export function lnBakeBubble(block) {
  const tb = block.querySelector('.tb-bubble');
  return tb ? _bakeFrom(tb) : { type: 'body', text: '' };
}

/* ══ 챗 ════════════════════════════════════════════════════════════════════ */
function _chatMsgs(block) {
  try { const a = JSON.parse(block.dataset.messages || '[]'); return Array.isArray(a) ? a : []; } catch (_) { return []; }
}
export function lnChatLines(block, m) {
  const msg = _chatMsgs(block)[m];
  return msg && lnHasLines(msg.lines) ? msg.lines : null;
}
export function lnBakeChat(block, m) {
  const t = block.querySelector(`.chb-btext[data-msg-idx="${m}"]`);
  return t ? _bakeFrom(t, t) : { type: 'body', text: '' };
}

/* ══ 주인(host) — prop-grid.js 의 줄바·줄 꾸미기·Typography 가 «이 블럭의 줄»을 고치게 한다 ══
 * 주소 = {r, c, li} 그대로(그리드 꼴): 버블 r=0, 챗 r=메시지 번호, c=0 고정.
 * ★commitLines 는 «모델 문»(updateSpeechBubbleBlock / updateChatBlock)으로만 쓴다 — 패널과 MCP 가 «같은 길»이고,
 *   그 문이 push-before ＋ model-update-history 끝 표본을 진다(⌘Z 한 걸음, T4).
 * ★처음 줄을 더하면(줄 없음 → 있음) 지금 본문을 첫 줄로 굽는다(D2). 그때 grdAddLine 이 미리 세운 활성줄은 한 칸 민다.
 * ★1012t1D2 — 「칸」 축(c)을 연다: o.cAxis 가 참인 주인(비교)만 c 를 쓴다. 버블·챗은 C(c) = 0 ⇒ 옛 동작 그대로.
 *   o.* 는 c 를 «맨 뒤 인자»로 받는다(버블·챗의 o.* 는 그 인자를 안 읽는다). ⛔r 에 c 를 부호화하지 않는다. */
function _baseHost(block, o) {
  const C = (c) => (o.cAxis ? c : 0);
  const host = {
    kind: o.kind, kinds: o.kinds || LN_KINDS, maxLines: MAX_CELL_LINES, limitLabel: o.limitLabel, noHitHint: o.noHitHint,
    head: o.head, cAxis: !!o.cAxis, imgDefaultH: o.imgDefaultH,   // ★1013t1B2 C4 — imgDefaultH 는 laurel 만(이미지 절 높이 안내값)
    cellMark: !!o.cellMark,   // ★1017t1c3 — li===null 을 «칸 모드 표시»로 그릴지(기본 거짓 · 비교만 참 — open_questions ①)
    getLines: (r, c) => o.getLines(r, C(c)) || [],
    commitLines: (r, c, lines, opts) => {
      let next = Array.isArray(lines) ? lines.slice() : lines;
      if (Array.isArray(next) && next.length && !o.getLines(r, C(c))) {
        next = [o.bake(r, C(c)), ...next];                 // D2 — 첫 전환
        const act = grdGetActiveLine(block);
        if (act && act.r === r && (!o.cAxis || act.c === c) && Number.isInteger(act.li)) grdSetActiveLine(block, { ...act, li: act.li + 1 });
      }
      return o.commit(r, next, opts, C(c));
    },
    patchLine: (r, c, li, fields) => {
      const merged = gridMergeLine(o.getLines(r, C(c)) || [], li, fields);
      if (!merged) return { ok: false, code: 'NOT_FOUND', message: `line ${li} not found` };
      return o.commit(r, merged, undefined, C(c));
    },
    previewLine: (r, c, li, fields) => {
      const merged = gridMergeLine(o.getLines(r, C(c)) || [], li, fields);
      if (!merged) return false;
      o.write(r, merged, C(c));                             // ⛔히스토리·패널 재생성 없음 — 제스처 정책은 부르는 쪽(prop-grid)
      return true;
    },
    show: (addr) => { if (addr !== undefined) grdSetActiveLine(block, addr); o.show(); },
    mark: (addr) => lnMark(block, addr),
    line: (addr) => { const h = host.resolveAny(addr); return h && h.line && gridLineHasText(h.line) ? h.line : null; },
    resolveAny: (addr) => {
      if (!addr || addr.np) return null;
      const r = Number(addr.r);
      const c = o.cAxis ? Number(addr.c) : 0;
      if (!Number.isInteger(r) || !Number.isInteger(c) || !o.rowOk(r, c)) return null;
      if (addr.li === null) return { r, c, li: null, line: null };
      const li = Number(addr.li);
      const lines = o.getLines(r, c);
      const line = Array.isArray(lines) ? lines[li] : undefined;
      if (!Number.isInteger(li) || !line || typeof line !== 'object') return null;
      return { r, c, li, line };
    },
    refreshSummary: (addr) => {
      const el = document.getElementById('grd-line-summary');
      const line = host.line(addr);
      if (!el || !line) return;
      const s = grdLineUi.summaryText(addr.r, addr.c, addr.li, line, host);
      el.textContent = s; el.title = s;
    },

    /* ══ ★줄 «옮기기» 다섯 칸 (BT3, 2026-10-06 ⑵-B② · 현빈 「그리드블럭에 줄추가하는 것 처럼 핸들이 있어서
     *    드래그로 옮길 수도 있고 그런데 이게 똑같지 않니 구조가?」) ══════════════════════════════
     * ★계약은 그리드 주인(prop-grid.js `_grdGridHost`)과 ★같다 — 끄는 손잡이(overlay-handles.js)가
     *   ★이 다섯 칸으로만 묻는다(⑵-B① 에서 그렇게 바꿨다). ⛔손잡이를 복사해 새로 만들지 않았다.
     * ★「행」이 블럭마다 다른 것이 이 계약의 전부다 — 그리드 = 칸{r,c} · 버블 = 하나{r:0} · 챗 = 메시지{r:idx}.
     * ★버블·챗 줄은 그리드 주소(data-r/c/line)를 ★고의로 안 찍는다(이 파일 머리말 · 시험 T7) ⇒ `.ln-row` 로 찾는다. */
    rowEl: (addr) => {
      if (!addr || addr.li === null || addr.li === undefined || addr.np) return null;
      return block.querySelector(o.rowSel(addr.r, addr.li, C(addr.c)));
    },
    linesBox: (r, c) => o.boxOf(r, C(c)),
    /** 그 그릇의 줄들 — 직속 `.ln-row` 만. ★그리드의 `:scope > [data-line]` 과 같은 뜻이다. */
    rowsIn: (boxEl) => (boxEl ? [...boxEl.querySelectorAll(`:scope > .${LN_ROW_CLASS}`)] : []),
    rowAt: (el) => o.rowAt(el),
    /** 옮기기 — ★같은 행만. 다른 행은 ⛔아직 못 한다(까닭은 아래). */
    moveLine: (from, fromLi, to, toLi) => {
      /* ══ ★«다른 행»으로 (⑵-B③, 2026-10-06) — 챗의 ★옆 메시지로 줄을 옮긴다 ════════════════════
       * ★버블은 ★여기 안 온다 — 행이 하나라 아래 `o.rowOk(to.r)` 가 거짓이 된다 ⇒ INVALID(⛔SKIP 이지 FAIL 아니다).
       * ★★이력 꼴은 ★㉣ 다 — `prop-grid.js grdMoveLineToCell` 과 ★같은 꼴로 맞췄다(⛔새 설계 금지):
       *     문1 = ★Raw(래퍼 밖) · `noHistory` ★안 줌  ⇒ 그 push-before 가 ★이 제스처의 «변경 전» 칸이다
       *     문2 = ★래퍼를 타고 ＋ `noHistory`         ⇒ 그 ★끝 표본이 ★«마지막 문»의 칸이다
       *   ⇒ 스택 ★＋1 · ⌘Z 한 번에 둘 다. ⛔문1 을 일반 입구로 보내면 래퍼 끝 표본이 ★«반쪽» 칸을 남긴다
       *     (실측 2026-10-06: 그 꼴로 ⌘Z① 이 「출발 행에서만 뺀」 상태로 갔다 — tests/dom/ln-nohistory N2 가 잠근다).
       *   ⛔「호출자가 pushHistory 1칸 ＋ 둘 다 Raw」 꼴도 ★틀렸다 — 그 한 칸이 ★무변화 차단에 먹혀 스택 ＋0 이 된다(실측).
       * ★상한을 ★«먼저» 본다 — 거절되는 순간 줄이 ★어느 행에도 없어서는 안 된다(grdMoveLineToCell 의 그 순서 규약).
       * ★줄 «객체를 그대로» 옮긴다 — 꾸밈은 그 객체에 산다. ⛔필드를 골라 베끼지 마라. */
      /* ★1012t1D2 비교 — v1 은 «같은 칸 안 순서만»(결정 ⑨). 다른 칸은 INVALID(버블의 「다른 행」과 같은 SKIP 뜻). */
      if (o.cAxis && (to.r !== from.r || to.c !== from.c)) return { ok: false, code: 'INVALID' };
      if (to.r !== from.r) {
        if (!o.rowOk(to.r)) return { ok: false, code: 'INVALID' };   // 버블(행 하나)·없는 메시지
        const src = o.getLines(from.r);
        const dst = o.getLines(to.r) || [];
        if (!Array.isArray(src)) return { ok: false, code: 'INVALID' };
        const f2 = Number(fromLi);
        if (!Number.isInteger(f2) || f2 < 0 || f2 >= src.length) return { ok: false, code: 'INVALID' };
        if (dst.length >= MAX_CELL_LINES) {
          window.showToast?.(`⚠️ 줄 옮기기 실패: ${o.limitLabel} 최대 ${MAX_CELL_LINES}줄`);
          return { ok: false, code: 'LIMIT' };
        }
        const at = (toLi === null || toLi === undefined)
          ? dst.length
          : Math.max(0, Math.min(dst.length, Math.trunc(Number(toLi)) || 0));
        const moved = src[f2];
        const nextSrc = src.slice(); nextSrc.splice(f2, 1);
        const nextDst = dst.slice(); nextDst.splice(at, 0, moved);
        const prev2 = grdGetActiveLine(block);
        /* ★문1 «전»에 활성 줄을 비운다 — 커밋이 패널을 다시 그리므로, 그대로 두면 그 한 번이
           «방금 사라진 li»를 가리킨다(grdMoveLineToCell 의 같은 자리·같은 까닭). */
        grdSetActiveLine(block, null);
        const r1 = o.commitRaw(from.r, nextSrc);
        if (r1 && r1.ok === false) {
          grdSetActiveLine(block, prev2);
          return { ok: false, code: r1.code, message: r1.message };
        }
        grdSetActiveLine(block, { r: to.r, c: 0, li: at });
        const r2 = o.commit(to.r, nextDst, { noHistory: true });
        if (r2 && r2.ok === false) {
          /* ★되돌린다 — 안 되돌리면 줄이 ★어느 행에도 없다. 되돌림도 Raw·noHistory 다
             (⌘Z 가 「되돌림을 되돌리는」 칸을 만나면 사람이 두 번 눌러야 한다).
             ⛔반환을 «받는다» — 되돌림이 «또» 실패하면 줄이 정말 사라졌고 그때는 말해야 한다. */
          const back = o.commitRaw(from.r, src, { noHistory: true });
          if (back && back.ok === false) {
            window.showToast?.('⚠️ 줄 옮기기가 실패하고 되돌리지도 못했습니다 — ⌘Z 를 눌러 주세요');
          }
          grdSetActiveLine(block, prev2);
          return { ok: false, code: r2.code, message: r2.message };
        }
        return r2 || { ok: true };
      }
      const lines = o.getLines(from.r, C(from.c));
      if (!Array.isArray(lines)) return { ok: false, code: 'INVALID' };
      const f = Number(fromLi), t = Number(toLi);
      if (!Number.isInteger(f) || f < 0 || f >= lines.length) return { ok: false, code: 'INVALID' };
      if (!Number.isInteger(t) || t < 0 || t >= lines.length) return { ok: false, code: 'INVALID' };
      if (f === t) return { ok: false, code: 'SAME_SPOT' };   // ★끌다 되돌리는 것은 흔한 일이다(그리드 D6 와 같은 뜻)
      /* ★줄 «객체를 그대로» 옮긴다 — 꾸밈은 그 객체에 살아 있으므로 자동으로 따라온다.
         ⛔필드를 골라 베끼지 마라(grdMoveLineToCell 이 같은 말을 적어 뒀다). */
      const next = lines.slice();
      next.splice(t, 0, next.splice(f, 1)[0]);
      /* ★활성 줄을 «도착 자리»로 먼저 옮긴다 — commitLines 가 패널을 다시 그리므로, 안 옮기면
         그 한 번이 «옛 자리»를 가리킨다(grdMoveLineToCell 의 그 순서 규약). */
      const prev = grdGetActiveLine(block);
      grdSetActiveLine(block, { r: from.r, c: C(from.c), li: t });
      const res = host.commitLines(from.r, C(from.c), next);
      if (res && res.ok === false) {
        grdSetActiveLine(block, prev);
        window.showToast?.('⚠️ 줄 옮기기 실패 — ' + (res.message || res.code));
      }
      return res;
    },
  };
  return host;
}

export function lnBubbleHost(block) {
  const host = _baseHost(block, {
    kind: 'bubble', limitLabel: '말풍선 한 개에',
    noHitHint: '줄을 한 번 더 누르면 줄 편집 · 두 번 누르면 글자 편집',
    head: (r, c, li) => (li === null ? '' : `Line ${li + 1}`),   /* 1120b B1(현빈 261120) — 말풍선 «줄 없음 — 줄을 더하면…» 힌트 걷음(빈 글 = 그 줄을 안 그린다 · prop-grid _grdLineBarHtml) */
    getLines: () => lnBubbleLines(block),
    rowOk: (r) => r === 0,
    bake: () => lnBakeBubble(block),
    commit: (r, lines, opts) => window.updateSpeechBubbleBlock?.(block.id, { lines }, opts),
    /* ★Raw = 끝 표본 래퍼 밖(까닭은 block-factory.js 의 그 등록 주석). ★버블은 행이 하나라 쓸 일이 없지만
       ⛔계약을 반쪽으로 두지 않는다 — 두 주인이 ★같은 칸을 갖는다(한쪽만 있으면 다음 사람이 그 차이를 함정으로 밟는다). */
    commitRaw: (r, lines, opts) => window.updateSpeechBubbleBlockRaw?.(block.id, { lines }, opts),
    write: (r, lines) => { block.dataset.lines = JSON.stringify(lines); lnRenderBubble(block); },
    show: () => window.showTextProperties?.(block),
    /* ★버블은 «행이 하나»다(r=0) ⇒ 「다른 행으로」가 ★해당 없다(⌘←/→ 는 SKIP — ⛔FAIL 이 아니다). */
    rowSel: (r, li) => `.${LN_ROW_CLASS}[data-ln="${li}"]`,
    boxOf: () => block.querySelector('.tb-bubble'),
    rowAt: (el) => {
      if (!el || !el.closest || !block.contains(el)) return null;
      const box = block.querySelector('.tb-bubble');
      return box ? { r: 0, c: 0, box } : null;
    },
  });
  /* ★1012t1G1 — 가상 본문 줄의 «줄 DOM» = .tb-bubble. 끄는 손잡이(overlay-handles.js showGridLineGrip)가 이 칸으로 자리를 잡는다.
     ⛔옮기기는 그대로 거절된다(moveLine 이 줄 배열이 없으면 INVALID) — 한 줄은 옮길 데가 없다. */
  const baseRowEl = host.rowEl;
  host.rowEl = (addr) => (lnIsBubbleBodyLine(block, addr) ? block.querySelector('.tb-bubble') : baseRowEl(addr));
  return host;
}

export function lnChatHost(block) {
  return _baseHost(block, {
    kind: 'chat', limitLabel: '메시지 한 개에',
    noHitHint: '메시지를 한 번 더 누르면 줄 편집 · 줄을 두 번 누르면 글자 편집',
    head: (r, c, li) => (li === null ? `Message ${r + 1} · No lines — adding a line makes the current text the first line` : `Message ${r + 1} · Line ${li + 1}`),
    getLines: (r) => lnChatLines(block, r),
    rowOk: (r) => r >= 0 && r < _chatMsgs(block).length,
    bake: (r) => lnBakeChat(block, r),
    commit: (r, lines, opts) => window.updateChatBlock?.(block.id, { editMessage: { index: r, lines: lines.length ? lines : null } }, opts),
    /* ★Raw = 끝 표본 래퍼 밖 — ⑵-B③ 의 ★문1 이 이 길로 간다(㉣ 꼴 · 까닭은 moveLine 머리말). */
    commitRaw: (r, lines, opts) => window.updateChatBlockRaw?.(block.id, { editMessage: { index: r, lines: lines.length ? lines : null } }, opts),
    write: (r, lines) => {
      const msgs = _chatMsgs(block);
      if (!msgs[r]) return;
      msgs[r].lines = lines;
      msgs[r].text = lnTextMirrorHtml(lines);               // D3 거울
      block.dataset.messages = JSON.stringify(msgs);
      window.renderChatBlock?.(block);
    },
    show: () => window.showChatProperties?.(block),
    /* ★챗은 «행 = 메시지»다. 줄 감싸개가 `data-ln-m` 으로 메시지 번호를 든다(lnLinesHtml). */
    rowSel: (r, li) => `.${LN_ROW_CLASS}[data-ln-m="${r}"][data-ln="${li}"]`,
    boxOf: (r) => {
      /* 그 메시지의 말풍선 상자 — 줄들이 그 ★직속 자식이다(chat-block.js wrapHtml). */
      const row = block.querySelector(`.${LN_ROW_CLASS}[data-ln-m="${r}"]`);
      return row ? row.parentElement : null;
    },
    rowAt: (el) => {
      if (!el || !el.closest || !block.contains(el)) return null;
      /* ★줄 위면 그 줄의 감싸개에서 메시지 번호를 읽는다 — ⛔.chb-msg 의 순서로 세지 마라
         (프로필·이름이 끼면 자식 index 와 메시지 index 가 갈린다). */
      const row = el.closest('.' + LN_ROW_CLASS);
      if (row && row.dataset.lnM !== undefined) {
        const r = Number(row.dataset.lnM);
        return Number.isInteger(r) ? { r, c: 0, box: row.parentElement } : null;
      }
      /* ★줄이 아직 없는 메시지 위면 그 본문에서 번호를 읽는다(lnClickAddr 와 ★같은 길). */
      const msg = el.closest('.chb-msg');
      const bt = msg && msg.querySelector('.chb-btext[data-msg-idx]');
      if (bt && block.contains(bt)) {
        const r = Number(bt.dataset.msgIdx);
        return Number.isInteger(r) ? { r, c: 0, box: bt.parentElement } : null;
      }
      return null;
    },
  });
}

/* ══ 비교(comparison) 칸 — ★1012t1D2 (현빈 2026-10-12 「하나의 로우 안에 현재는 하나의 텍스트만 들어가는데
 *    그리드칸처럼 줄을 추가할 수 있게」) ══════════════════════════════════════════════════
 * ★주소 = {r: 행 번호, c: 칼럼 번호, li} — 그리드 {r,c} 와 같은 뜻(칸 = 칼럼 c 의 행 r).
 * ★저장: dataset.cols[c].rows[r].lines (선택 필드) · 없으면 지금 그대로(글자 하나). row.text 는 «줄 글자 거울»(챗 D3).
 * ★쓰는 문 = updateComparisonBlock({rowLines}) 한 길(push-before + 래퍼 끝 표본 = ⌘Z 한 걸음 · 패널·MCP 같은 길).
 * ⛔그림 줄 없음(LN_KINDS) · 다른 칸으로 옮기기 없음(v1 · moveLine INVALID). 모델 읽기는 window 로 간다(순환 import 회피). */
function _cmpCols(block) { try { return window.getComparisonCols?.(block.dataset) || []; } catch (_) { return []; } }
function _cmpCellRow(block, r, c) { const row = _cmpCols(block)[c]?.rows?.[r]; return row && typeof row === 'object' ? row : null; }
export function lnCmpLines(block, r, c) {
  const row = _cmpCellRow(block, r, c);
  return row && row.type !== 'image' && lnHasLines(row.lines) ? row.lines : null;
}
export function lnBakeCmp(block, r, c) {
  const el = block.querySelector(`.cmp-row[data-col-idx="${c}"][data-row-idx="${r}"]`);
  return el ? _bakeFrom(el) : { type: 'body', text: '' };
}
export function lnCmpHost(block) {
  return _baseHost(block, {
    kind: 'comparison', cAxis: true, cellMark: true, limitLabel: '칸 한 개에',
    noHitHint: '칸을 한 번 더 누르면 줄 편집 · 줄을 두 번 누르면 글자 편집',
    head: (r, c, li) => (li === null ? `Column ${c + 1} · Row ${r + 1} · No lines — adding a line makes the current text the first line` : `Column ${c + 1} · Row ${r + 1} · Line ${li + 1}`),
    getLines: (r, c) => lnCmpLines(block, r, c),
    rowOk: (r, c) => { const row = _cmpCellRow(block, r, c); return !!row && row.type !== 'image'; },
    bake: (r, c) => lnBakeCmp(block, r, c),
    commit: (r, lines, opts, c) => window.updateComparisonBlock?.(block.id, { rowLines: { col: c, row: r, lines: lines.length ? lines : null } }, opts),
    write: (r, lines, c) => {
      const cols = _cmpCols(block);
      const row = cols[c]?.rows?.[r];
      if (!row) return;
      window.cmpRowSetLines?.(row, lines);
      window.setComparisonCols?.(block, cols);
      window.renderComparison?.(block);
    },
    show: () => window.showComparisonProperties?.(block),
    rowSel: (r, li, c) => _lnRowSel(block, r, c, li),
    boxOf: (r, c) => block.querySelector(`.cmp-row[data-col-idx="${c}"][data-row-idx="${r}"]`),
    rowAt: (el) => {
      if (!el || !el.closest || !block.contains(el)) return null;
      const cell = el.closest('.cmp-row[data-row-idx]');
      if (!cell || !block.contains(cell) || cell.classList.contains('cmp-img')) return null;
      const r = Number(cell.dataset.rowIdx), c = Number(cell.dataset.colIdx);
      return Number.isInteger(r) && Number.isInteger(c) ? { r, c, box: cell } : null;
    },
  });
}

/* ══ laurel(월계관) 칸 — ★1013t1B2 (현빈 1013t1 「그리드의 칸과 줄을 삽입하는 것과 같은 방식으로 … 줄 추가하는 부분 일관성 유지해줘」) ══
 * ★주소 = {r: 칸 번호(선형 · cells 배열 순서), c: 0, li} — 챗과 같은 꼴(cAxis 없음). 「칸」 = 월계관 하나.
 * ★저장: dataset.cells[r].lines. 읽기는 옛 꼴·새 꼴 둘 다(laurel-block.js _lrlGridLines «보기») · 쓰기는 새 꼴(그리드 줄)만.
 * ★쓰는 문 = updateLaurelBlock({cellLines}) 한 길(push-before + 래퍼 끝 표본 = ⌘Z 한 걸음 · Raw = 래퍼 밖, 칸 사이 옮기기 문1).
 * ★다른 칸으로 옮기기 허용(결정 B2-6 · 챗 길). ★마지막 줄도 지운다 → 빈 칸(잎만 · 결정 B2-3).
 * 모델 읽기는 window 로 간다(순환 import 회피 — laurel-block.js 가 이 파일을 import 한다). */
function _lrlCells(block) { try { const a = window._readLaurelCells?.(block); return Array.isArray(a) ? a : []; } catch (_) { return []; } }
export function lnLaurelLines(block, r) {
  const cell = _lrlCells(block)[r];
  return cell ? (window._lrlGridLines?.(cell) || []) : null;
}
export function lnLaurelHost(block) {
  const cols = () => Math.max(1, parseInt(block.dataset.gridCols) || 1);
  const where = (r) => `Cell ${r + 1} (${(r % cols()) + 1},${Math.floor(r / cols()) + 1})`;   // 패널 칸 카드 「Cell N (c,r)」 와 같은 수
  const cellLines = (r, lines) => ({ cellLines: { cell: r, lines } });
  return _baseHost(block, {
    kind: 'laurel', kinds: LAUREL_LN_KINDS, limitLabel: '칸 한 개에', imgDefaultH: LAUREL_IMG_DEFAULT_H,
    noHitHint: '칸을 한 번 더 누르면 줄 편집 · 줄을 두 번 누르면 글자 편집',
    head: (r, c, li) => (li === null ? `${where(r)} · Select or add a line` : `${where(r)} · Line ${li + 1}`),
    getLines: (r) => lnLaurelLines(block, r),
    rowOk: (r) => Number.isInteger(r) && r >= 0 && r < _lrlCells(block).length,
    /* ⛔안 불린다 — getLines 가 있는 칸엔 늘 배열을 준다(빈 칸 = []). 계약을 반쪽으로 두지 않으려고 둔다(버블 commitRaw 주석과 같은 까닭). */
    bake: () => ({ type: 'body', text: '' }),
    commit: (r, lines, opts) => window.updateLaurelBlock?.(block.id, cellLines(r, lines), opts),
    commitRaw: (r, lines, opts) => window.updateLaurelBlockRaw?.(block.id, cellLines(r, lines), opts),
    write: (r, lines) => {
      const cells = _lrlCells(block);
      if (!cells[r]) return;
      cells[r] = { ...cells[r], lines };
      block.dataset.cells = JSON.stringify(cells);
      window.renderLaurelBlock?.(block);
    },
    show: () => window.showLaurelProperties?.(block),
    rowSel: (r, li) => `.${LN_ROW_CLASS}[data-ln-m="${r}"][data-ln="${li}"]`,
    boxOf: (r) => block.querySelector(`.laurel-cell[data-cell-idx="${r}"] .laurel-text-stack`),
    rowAt: (el) => {
      if (!el || !el.closest || !block.contains(el)) return null;
      const cell = el.closest('.laurel-cell[data-cell-idx]');
      if (!cell || !block.contains(cell)) return null;
      const r = Number(cell.dataset.cellIdx);
      const box = cell.querySelector('.laurel-text-stack');
      return Number.isInteger(r) && box ? { r, c: 0, box } : null;
    },
  });
}

/* ══ 심플카드 — ★1017t1d1 (현빈 1017t1 「그리드블럭·모달블럭과 같다 … 한번 클릭시엔 해당 텍스트 줄에
 *    핸들이 생기면 좋겠다」) ══════════════════════════════════════════════════════════════
 * ★주소 = {r: 카드 번호(선형 · gridCols×gridRows), c: 0, li} — laurel 과 같은 꼴(cAxis 없음).
 * ★저장: dataset.cards[r].lines(선택 필드) · 없으면 지금 그대로(title/desc 문자열 두 칸 · D1 규약).
 * ★쓰는 문 = updateCanvasBlock({patchCards:[{index,lines}]}) 한 길(canvas-block.js _validateCard 가 검증).
 * ★다른 칸(카드)으로 옮기기도 다른 주인과 같은 길(commitRaw)로 연다 — chat-block.js updateChatBlockRaw
 *   주석의 그 까닭(한 제스처 = 이력 한 칸)과 같다.
 * ⛔image·divider 줄 없음(LN_KINDS = 역할 + gap 만, laurel 과 달리 LAUREL_LN_KINDS 를 안 쓴다 — 1017t1d1 범위 밖).
 * ⛔「Both」 라벨(상/하 두 슬롯)은 글자 그릇이 카드 하나에 둘이라 이 r 하나짜리 모델이 못 담는다
 *   — rowOk 가 그 모드에서 전부 거짓을 돌려줘 호스트 자체가 «그 카드들에선 안 선다»(옛 동작 보존). */
function _cvbSingleSlot(block) {
  return !(block.dataset.labelPos === 'both' && (block.dataset.cardOrient || 'portrait') !== 'landscape');
}
function _cvbCardsArr(block) { try { const a = JSON.parse(block.dataset.cards || '[]'); return Array.isArray(a) ? a : []; } catch (_) { return []; } }
function _cvbCardCount(block) { return Math.max(1, parseInt(block.dataset.gridCols) || 1) * Math.max(1, parseInt(block.dataset.gridRows) || 1); }
export function lnCardLines(block, r) {
  const card = _cvbCardsArr(block)[r];
  return card && lnHasLines(card.lines) ? card.lines : null;
}
export function lnCardHost(block) {
  return _baseHost(block, {
    kind: 'card', limitLabel: '카드 한 칸에',
    noHitHint: '카드를 한 번 더 누르면 줄 편집 · 줄을 두 번 누르면 글자 편집',
    head: (r, c, li) => (li === null ? `Card ${r + 1} · Select or add a line` : `Card ${r + 1} · Line ${li + 1}`),
    getLines: (r) => lnCardLines(block, r),
    rowOk: (r) => _cvbSingleSlot(block) && Number.isInteger(r) && r >= 0 && r < _cvbCardCount(block),
    /* D2 첫 전환 — ★지금 «화면에 그려진» 제목·설명 요소에서 꼴(_bakeFrom, 다른 세 주인과 같은 함수)을 굽는다.
       둘 다 있으면 ★제목 요소의 꼴(폰트크기·굵기 등)을 쓰고 글자는 「제목\n설명」으로 같이 담는다 —
       ⛔한쪽만 베끼면 다른 쪽 글자가 조용히 사라진다(데이터 손실 금지). 색은 다른 세 주인의 _bakeFrom 도
       안 담는다(역할 기본색으로 — 이 레포의 기존 단순화와 같다, 새로 만든 격차가 아니다). */
    bake: (r) => {
      const titleEl = block.querySelector(`.cvb-card-title[data-card-idx="${r}"]`);
      const descEl = block.querySelector(`.cvb-card-desc[data-card-idx="${r}"]`);
      if (!titleEl && !descEl) return { type: 'body', text: '' };
      const line = _bakeFrom(titleEl || descEl);
      if (titleEl && descEl) {
        const t = String(titleEl.innerText || '').replace(/\r\n?/g, '\n').replace(/\n+$/, '');
        const d = String(descEl.innerText || '').replace(/\r\n?/g, '\n').replace(/\n+$/, '');
        line.text = [t, d].filter(Boolean).join('\n');
      }
      return line;
    },
    commit: (r, lines, opts) => window.updateCanvasBlock?.(block.id, { patchCards: [{ index: r, lines }] }, opts),
    /* ★Raw — chat-block.js updateChatBlockRaw 와 같은 까닭(한 제스처가 두 문으로 나가는 호출자 전용). */
    commitRaw: (r, lines, opts) => window.updateCanvasBlockRaw?.(block.id, { patchCards: [{ index: r, lines }] }, opts),
    write: (r, lines) => {
      const cards = _cvbCardsArr(block);
      if (!cards[r]) return;
      cards[r] = { ...cards[r], lines };
      block.dataset.cards = JSON.stringify(cards);
      window.renderCanvas?.(block);
    },
    show: () => window.showSimpleCardProperties?.(block),
    rowSel: (r, li) => `.${LN_ROW_CLASS}[data-ln-m="${r}"][data-ln="${li}"]`,
    /* ★줄이 있으면 그 줄들의 공통 부모(렌더러가 심은 글자 그릇) · 줄이 없으면 null(아직 그릇을 못 찾는다 —
       챗 boxOf 와 같은 한계. 줄 없는 카드에 드래그 손잡이가 뜨지 않는 것도 다른 세 주인과 같다). */
    boxOf: (r) => {
      const row = block.querySelector(`.${LN_ROW_CLASS}[data-ln-m="${r}"]`);
      return row ? row.parentElement : null;
    },
    rowAt: (el) => {
      if (!el || !el.closest || !block.contains(el)) return null;
      const row = el.closest('.' + LN_ROW_CLASS);
      if (row && row.dataset.lnM !== undefined) {
        const r = Number(row.dataset.lnM);
        return Number.isInteger(r) ? { r, c: 0, box: row.parentElement } : null;
      }
      const host = el.closest('[data-card-idx]');
      if (host && block.contains(host)) {
        const r = Number(host.dataset.cardIdx);
        return Number.isInteger(r) ? { r, c: 0, box: host.parentElement } : null;
      }
      return null;
    },
  });
}

export function lnHostFor(block) {
  if (!block || !block.classList) return null;
  if (block.classList.contains('speech-bubble-block')) return lnBubbleHost(block);
  if (block.classList.contains('chat-block')) return lnChatHost(block);
  if (block.classList.contains('comparison-block')) return lnCmpHost(block);
  if (block.classList.contains('laurel-block')) return lnLaurelHost(block);
  if (block.classList.contains('canvas-block') && block.dataset.cardMode === 'simple') return lnCardHost(block);
  return null;
}

/* ══ 줄 표시 ═══════════════════════════════════════════════════════════════ */
export function lnMark(block, addr) {
  if (!block) return;
  _LN_SEL_CLASSES.forEach(cls => block.querySelectorAll('.' + cls).forEach(el => el.classList.remove(cls)));
  if (!addr || addr.li === undefined) return;
  /* ★1017t1c3 — li===null = «줄이 아니라 칸 자체»(그리드 짝 prop-grid.js grd-cell-selected 와 같은 계약).
   *  ⛔칸 모드는 host.cellMark 가 참인 주인만(기본안 = 비교만 · open_questions ①) — 다른 주인은 예전처럼 «걷고 끝». */
  if (addr.li === null) {
    const host = lnHostFor(block);
    if (host && host.cellMark) host.linesBox(addr.r, addr.c)?.classList.add(LN_CELL_MARK_CLASS);
    return;
  }
  if (lnIsBubbleBodyLine(block, addr)) { block.querySelector('.tb-bubble')?.classList.add(LN_MARK_CLASS); return; }   // ★1012t1G1 가상 본문 줄
  block.querySelector(_lnRowSel(block, addr.r, addr.c, addr.li))?.classList.add(LN_MARK_CLASS);
}
/** 다시 그린 뒤 표시를 되붙인다(렌더가 innerHTML 을 갈아 표시를 지운다). 선택된 블럭만. */
export function lnRemark(block) {
  if (!block || !block.classList.contains('selected')) return;
  lnMark(block, grdGetActiveLine(block));
}
/** 블럭을 떠나면 줄 선택도 해제(editor.js clearSelectionMarks — 그리드 grdClearAllActiveLines 의 짝). */
export function lnClearAllActive(root) {
  const scope = root || document;
  scope.querySelectorAll(HOST_SEL).forEach(b => {
    if (grdGetActiveLine(b)) grdSetActiveLine(b, null);
    /* ★1012t1G1 — 말풍선이 쥔 드릴다운 걸쇠는 블럭을 떠나면 푼다(캔버스 클릭은 deselectAll «뒤»에 다시 건다 · block-drag.js).
       ⛔그리드·방사형이 쥔 걸쇠는 안 건드린다(b 가 말풍선일 때만 · 그쪽 푸는 자리는 각자 그대로). */
    if (b.classList.contains('speech-bubble-block') && window.grdWasCanvasDrilled?.(b)) window.grdResetCanvasDrill?.();
  });
  _LN_SEL_CLASSES.forEach(cls => scope.querySelectorAll('.' + cls).forEach(el => el.classList.remove(cls)));
}

/** 캔버스 클릭 한 번이 «어느 줄»인가 — wasSole = 클릭 «직전» 이 블럭 하나만 선택돼 있었나(그리드 2단 선택과 같은 규칙). */
export function lnClickAddr(block, target, wasSole) {
  if (!wasSole || !block || !target || !target.closest) return null;
  const row = target.closest('.' + LN_ROW_CLASS);
  if (row && block.contains(row)) {
    const li = Number(row.dataset.ln);
    const r = row.dataset.lnM !== undefined ? Number(row.dataset.lnM) : 0;
    const c = row.dataset.lnC !== undefined ? Number(row.dataset.lnC) : 0;   // ★D2 비교만 data-ln-c 를 찍는다(버블·챗 = 0 그대로)
    return Number.isInteger(li) && Number.isInteger(r) && Number.isInteger(c) ? { r, c, li } : null;
  }
  if (block.classList.contains('speech-bubble-block') && !lnBubbleLines(block)) {   // ★1012t1G1 줄 없는 말풍선: 본문 = 가상 줄 0
    const tb = target.closest('.tb-bubble');
    return tb && block.contains(tb) ? { r: 0, c: 0, li: 0 } : null;
  }
  if (block.classList.contains('chat-block')) {               // 챗: 줄 없는 메시지 = 메시지 선택(li:null)
    const msg = target.closest('.chb-msg');
    const bt = msg && msg.querySelector('.chb-btext[data-msg-idx]');
    if (bt && block.contains(bt)) { const r = Number(bt.dataset.msgIdx); return Number.isInteger(r) ? { r, c: 0, li: null } : null; }
  }
  if (block.classList.contains('comparison-block')) {         // ★D2 비교: 글자 칸(줄 밖) = 칸 선택(li:null) · 이미지 칸은 D3 몫
    const cell = target.closest('.cmp-row[data-row-idx]');
    if (cell && block.contains(cell) && !cell.classList.contains('cmp-img')) {
      const r = Number(cell.dataset.rowIdx), c = Number(cell.dataset.colIdx);
      return Number.isInteger(r) && Number.isInteger(c) ? { r, c, li: null } : null;
    }
  }
  if (block.classList.contains('laurel-block')) {             // ★1013t1B2 laurel: 줄 밖(잎·여백) = 칸 선택(li:null)
    const cell = target.closest('.laurel-cell[data-cell-idx]');
    if (cell && block.contains(cell)) { const r = Number(cell.dataset.cellIdx); return Number.isInteger(r) ? { r, c: 0, li: null } : null; }
  }
  if (block.classList.contains('canvas-block') && block.dataset.cardMode === 'simple') {
    /* ★1017t1d1 카드: 아직 줄이 없는 카드의 제목·설명(옛 꼴) 위 = 카드 선택(li:null) — laurel 의 빈 칸과 같은 뜻.
       ⛔`.ln-row` 위는 ★위의 범용 첫 분기(575행)가 ★이미 먼저 잡는다(여기까지 안 내려온다). */
    const host = target.closest('[data-card-idx]');
    if (host && block.contains(host)) { const r = Number(host.dataset.cardIdx); return Number.isInteger(r) ? { r, c: 0, li: null } : null; }
  }
  return null;
}

/* ══ 패널 — 텍스트 패널(버블)·챗 패널에 «같은» 줄 절을 얹는다 ═══════════════════ */
function _insertAfterHeader(html, block) {
  const panel = document.querySelector('#panel-right .panel-body');
  const head = panel && panel.querySelector('.prop-section');
  /* 13113(현빈 · 탑) — 말풍선 줄 절 = Component 쪽(special:Bubble 몸 맨 앞) · Bubble 절 없으면 옛 자리(머리 뒤) · 챗·비교·laurel·카드 = 옛 자리 */
  const bub = block?.classList?.contains('speech-bubble-block') ? panel?.querySelector('#txt-bubble-section > .prop-sec-body') : null;
  if (!head) return null;
  /* ⑥ B7(탑 261210 · 지디 판정 «줄 절 = Component · 챗과 한 꼴» · 13590 «블럭 전용 칸 = Component» · 위 13113 말풍선과 같은 뜻) — 줄 주인(챗 36 · 비교 43 · 월계관 40 · 카드)이
     깃발로 탭 줄을 얻으면 Component 보기는 Component 절(content·kind·special:* · data-sec-tab=design 빼고)만 보인다(editor-props.css:136)
     → 줄 절 = 첫 Component 절 몸 맨 앞(자리만 이사 · 꼴·배선 손 0) · 탭 없는 패널 = 옛 자리 */
  const comp = !bub && panel.querySelector('.prop-panel-tabs')
    ? panel.querySelector(':scope > .prop-section:is([data-sec-state="content"], [data-sec-state="kind"], [data-sec-state^="special:"]):not([data-sec-tab="design"]) > .prop-sec-body') : null;
  const tmp = document.createElement('div');
  tmp.innerHTML = html;
  const box = document.createElement('div');
  box.id = 'ln-line-panel';
  while (tmp.firstChild) box.appendChild(tmp.firstChild);
  /* dstd 표준 줄(43 line-host · 깃발 켬만 있음)이 있으면 그 칸 = 줄 절 자리 — 흐림 뼈대를 걷고 흐림 표지도 풂(apply.js 틱 끝 다시 막기가 줄 절 칸을 막지 않게) · 없으면 옛 자리 */
  const slot = comp?.querySelector('[data-rid="line-host"] .slot');
  if (bub) bub.prepend(box); else if (slot) { slot.replaceChildren(box); delete slot.dataset.stdDim; delete slot.dataset.stdEmpty; delete slot.dataset.stdSkel; } else if (comp) comp.prepend(box); else head.after(box);
  return box;
}
function _mountLineUi(block, host, addr, { synthetic = false } = {}) {
  const anyHit = host.resolveAny(addr);
  const hit = anyHit && anyHit.line && gridLineHasText(anyHit.line) ? anyHit : null;
  const cur = anyHit ? { r: anyHit.r, c: anyHit.c, li: anyHit.li } : null;   // c = 버블·챗 0 · 비교 칼럼
  if (!synthetic) grdSetActiveLine(block, cur);
  /* ★1013t1B2 C4 — 그림 줄이면 이미지 절(주인을 받는 그리드 절 «그 함수»)도 얹는다. ⛔그림 종류를 안 가진 주인(버블·챗·비교)은 산출 무변. */
  const img = !!(anyHit && anyHit.li !== null && anyHit.line && anyHit.line.type === 'image' && host.kinds.includes('image'));
  const html = grdLineUi.lineBarHtml(anyHit, block, host)
    + (anyHit && anyHit.li !== null ? grdLineUi.lineSectionHtml(anyHit, block, host) : '')
    + (img ? grdLineUi.imageSectionHtml(anyHit, block, host) : '')
    + (hit ? grdLineUi.typoSectionsHtml(hit, block) : '');
  if (!_insertAfterHeader(html, block)) return;
  const lbl = document.querySelector('#panel-right .prop-block-label');
  if (lbl) lbl.title = anyHit ? '' : _hintTr(host.noHitHint) || '';   // 공용 S7 — 옛 noHit 힌트 줄 → 이름줄 title(같은 문장)
  if (cur) grdLineUi.wireLineBar(block, cur, host);
  if (cur && cur.li !== null) grdLineUi.wireLineSection(block, cur, host);
  if (img) grdLineUi.wireImageSection(block, cur, host);
  if (hit) grdLineUi.wireTypo(block, cur, host);
  if (!synthetic) lnMark(block, cur);
  /* ★⑵-B② — 줄을 고르면 ★끄는 손잡이도 같이 뜬다(그리드는 prop-grid.js 가 같은 자리에서 부른다).
     ⛔synthetic(패널이 세운 기본 주소)에는 ★안 띄운다 — 사람이 고른 줄이 아니다(⑵-A 의 그 가름).
     ★걷는 자리는 ★이미 범용이다 — editor.js deselectAll 의 hideGridLineGrip. */
  /* ★1012t1G1 — li:null(줄 선택 풀림 · Esc)에도 부른다: showGridLineGrip 은 활성 줄이 없으면 «스스로 걷는다»(그리드 showGridProperties 와 같은 부름).
     옛 판은 li:null 에서 안 불러, Esc 로 줄 선택을 풀어도 손잡이가 옛 줄에 남았다(RAF 가 옛 주소로 줄을 계속 찾는다). */
  if (!synthetic) window.showGridLineGrip?.(block);
}

/** D6 — 줄 모드 버블은 블럭 단위 글자 절(Type·Typography·Fill·정렬)을 숨긴다: 줄마다 인라인 값을 찍어 «안 먹는다».
 *  ⛔지우지 않고 숨긴다 — 배선(wireFontSection 등)이 요소를 찾다 죽지 않게. */
function _hideBlockTypo() {
  const panel = document.querySelector('#panel-right .panel-body');
  if (!panel) return;
  const hide = (el) => { if (el) el.style.display = 'none'; };
  hide(panel.querySelector('#type-section'));
  hide(panel.querySelector('#txt-font-picker')?.closest('.prop-section'));
  /* 공용 S14(rpqa 0914 g1 typo#17) — Fill 절은 «글자색 칸만» 숨긴다(말풍선 배경 = 같은 절 below 슬롯 · 줄 모드에도 산다) · 슬롯이 없으면 옛 그대로 절째 */
  const fill = panel.querySelector('#txt-color')?.closest('.prop-section');
  hide(fill?.querySelector('#txt-color')?.closest('[data-part="fill"]'));
  if (fill && !fill.querySelector('.ui-fill-slot[data-slot="below"]')) hide(fill);
  /* ★U2(right-panel-unify) — 블럭 정렬은 Position 이 아니라 Layout 절의 #txt-align-group 이다(틀 이관). 라벨째 숨기고,
     그 절에 보일 것이 안 남으면(말풍선 Layout = 정렬뿐) 절 머리도 숨긴다 — 빈 「Layout」 머리만 떠 있지 않게. */
  const grp = panel.querySelector('#txt-align-group');
  const grpRow = grp?.closest('[data-typo-align]');   // 366 T — 범위 판 = Typography 정렬 한 줄(세로 3 포함)째 · 라벨째
  if (grpRow) { hide(grpRow); hide(grpRow.previousElementSibling?.classList.contains('prop-field-label') ? grpRow.previousElementSibling : null); }
  else { hide(grp); hide(grp?.previousElementSibling?.classList.contains('prop-field-label') ? grp.previousElementSibling : null); }
  /* ★Q1(Layout 묶음 · 시안 v10) — 정렬은 묶음 안 «layout 몸» 하나다. 그 몸만 숨기고, 묶음의 몸이 다 숨었을 때만 머리째 숨긴다(Size·Padding 은 남는다). */
  const body = grp?.closest('.prop-sec-body');
  if (body && ![...body.children].some((e) => e.style.display !== 'none')) hide(body);
  const lay = body?.closest('.prop-section');
  if (lay && ![...lay.querySelectorAll(':scope > .prop-sec-body')].some((b) => b.style.display !== 'none')) hide(lay);
  /* QA2 — lay 는 묶음 «몸»(.prop-sec-part)이다. 묶음의 몸이 다 숨었으면 «Layout» 머리째 숨긴다(빈 머리만 떠 있지 않게) */
  const grpSec = lay?.closest('.prop-sec-group');
  if (grpSec && ![...grpSec.querySelectorAll(':scope > .prop-section[data-sec]')].some((p) => p.style.display !== 'none')) hide(grpSec);
}

export function lnAugmentBubblePanel(tb) {
  const host = lnBubbleHost(tb);
  if (!lnBubbleLines(tb)) {
    const picked = grdGetActiveLine(tb);
    _mountLineUi(tb, host, { r: 0, c: 0, li: null });
    /* ★1012t1G1 — 사람이 본문을 «줄로» 골랐으면(둘째 클릭 · lnClickAddr) 패널은 위 «줄 없음» 그대로 두고
       활성 주소·표시·손잡이만 되세운다. ⛔패널 기본 주소(li:null)는 바꾸지 않는다(B4 계약). */
    if (lnIsBubbleBodyLine(tb, picked)) {
      grdSetActiveLine(tb, { r: 0, c: 0, li: 0 });
      lnMark(tb, { r: 0, c: 0, li: 0 });
      window.showGridLineGrip?.(tb);
    }
    return;
  }
  _hideBlockTypo();
  _mountLineUi(tb, host, grdGetActiveLine(tb));
}
export function lnAugmentChatPanel(block) {
  const act = grdGetActiveLine(block);
  if (act) { _mountLineUi(block, lnChatHost(block), act); return; }
  if (_chatMsgs(block).length === 1) { _mountLineUi(block, lnChatHost(block), { r: 0, c: 0, li: null }, { synthetic: true }); return; }
  _mountLineUi(block, lnChatHost(block), null);
}
/** ★1012t1D2 비교 — 캔버스에서 «글자 칸»이나 «줄»을 골랐을 때만 줄 절을 얹는다(블럭만 고른 상태 = 지금 패널 그대로).
 *  ⛔기본 주소를 세우지 않는다(버블 _lnPickedLine 주석의 그 병 — 패널이 세운 주소를 단축키가 «사람이 고른 것»으로 읽는다). */
export function lnAugmentCmpPanel(block) {
  const act = grdGetActiveLine(block);
  if (!act) { lnMark(block, null); return; }   // ★1017t1c3 — Esc 뒤 칸 표시 잔류 방지(laurel/카드와 같은 꼴)
  const host = lnCmpHost(block);
  if (!host.resolveAny(act)) { grdSetActiveLine(block, null); return; }
  _mountLineUi(block, host, act);
  _lnFillShowsRendered(block, host, act);
}
/** ★1013t1B2 laurel — 비교와 같은 규칙: 캔버스에서 «칸»이나 «줄»을 골랐을 때만 줄 절(줄바·줄 꾸미기·Typography)을 얹는다.
 *  ⛔기본 주소를 세우지 않는다(위 비교 주석과 같은 까닭). 낡은 주소(그리드를 줄여 칸이 사라짐)는 비운다. */
export function lnAugmentLaurelPanel(block) {
  const act = grdGetActiveLine(block);
  if (!act) { lnMark(block, null); return; }   // ★Esc(줄 선택만 풀기)가 여기로 온다 — 표시도 같이 걷는다(LL6)
  const host = lnLaurelHost(block);
  if (!host.resolveAny(act)) { grdSetActiveLine(block, null); lnMark(block, null); return; }
  _mountLineUi(block, host, act);
  _lnFillShowsRendered(block, host, act);
  _lnFontShowsRendered(block, host, act);
}
/** ★1017t1d1 심플카드 — 비교·laurel 과 같은 규칙: 캔버스에서 「카드」나 「줄」을 골랐을 때만 줄 절을 얹는다.
 *  ⛔기본 주소를 세우지 않는다(위 비교·laurel 주석과 같은 까닭 — 패널이 먼저 주소를 세우면 단축키가
 *  «사람이 고른 것»으로 잘못 읽는다). */
export function lnAugmentCardPanel(block) {
  const act = grdGetActiveLine(block);
  if (!act) { lnMark(block, null); return; }
  const host = lnCardHost(block);
  if (!host.resolveAny(act)) { grdSetActiveLine(block, null); lnMark(block, null); return; }
  _mountLineUi(block, host, act);
}
/* ★1013t1B2 (이벨류 지적) — 글꼴을 안 정한 laurel 줄(옛 꼴에서 온 줄 · fontFamily 없음)은 블럭에서 «이어받은» 글꼴(Pretendard)로 그린다.
   그런데 공용 Typography 의 글꼴 칸은 값이 없으면 「기본 (시스템)」이라 적는다 ⇒ 패널이 화면과 다르다(색의 _lnFillShowsRendered 와 같은 병).
   ⇒ laurel 에서만 글꼴 칸 «표시»를 그려진 계산 글꼴의 첫 이름으로 맞춘다. ⛔모델엔 안 쓴다(값만 표시 · 피커 목록의 선택은 그대로).
   ⛔공용 절(prop-grid)은 안 고친다 — 그리드·버블·챗·비교의 같은 증상은 보고만(범위 밖). */
function _lnFontShowsRendered(block, host, addr) {
  const line = host.line(addr);
  if (!line || (typeof line.fontFamily === 'string' && line.fontFamily.trim() !== '')) return;
  const el = _lineTextEl(block.querySelector(_lnRowSel(block, addr.r, addr.c, addr.li)));
  if (!el) return;
  let ff = '';
  try { ff = getComputedStyle(el).fontFamily || ''; } catch (_) { ff = ''; }
  const name = ff ? _fontDisplayName(ff) : '';
  const nameEl = document.getElementById('grd-typo-font-name');
  if (!name || !nameEl) return;
  nameEl.textContent = name;
  nameEl.title = `${name} — 블럭에서 이어받은 글꼴(이 줄엔 따로 정하지 않았다)`;
}
/* ★D2 — 색 없는 비교 줄은 «칼럼 글자색»을 상속해 그린다(렌더러 useRoleColor=false). 그런데 공용 Fill 절은 역할 기본색(#555)을 보인다
   ⇒ 패널이 실제와 다르다. 비교에서만 스와치·피커·hex 안내값을 «그려진 계산색»으로 맞춘다(값만 표시 — 모델에 안 쓴다).
   ⛔공용 절(prop-grid _grdTypoSectionsHtml)은 안 고친다 — 그리드·버블·챗 동작 불변(이 함수는 lnAugmentCmpPanel 만 부른다). */
function _lnFillShowsRendered(block, host, addr) {   // ★1013t1B2 — 비교·laurel 공용(색 없는 줄은 상속색으로 그린다)
  const line = host.line(addr);
  if (!line || (line.color !== undefined && line.color !== null && String(line.color).trim() !== '')) return;
  const el = _lineTextEl(block.querySelector(_lnRowSel(block, addr.r, addr.c, addr.li)));
  const rgb = panelRenderedColor(el, 'color');
  const hex = rgb ? swatchHex(rgb, '') : '';
  if (!hex) return;
  const pick = document.getElementById('grd-typo-color');
  if (pick) pick.value = hex;
  const sw = pick?.closest('.prop-color-swatch');
  if (sw) sw.style.background = rgb;
  const hx = document.getElementById('grd-typo-color-hex');
  if (hx && !hx.value) hx.placeholder = hex.replace('#', '').toUpperCase();
}

/* ══ 줄 «글자» 편집 — 더블클릭 (그리드 인라인 편집과 같은 손짓) ═════════════════
 * ★capture 로 블럭에 건다(BT1 이름표 선례, block-drag.js) — 일반 텍스트 더블클릭(=[contenteditable] 전부 켜기)과
 *   챗 본문 더블클릭보다 «먼저» 잡는다. ⛔.tb-bubble 을 통째로 켜면 줄 경계가 깨진다(설계 §2-2).
 * ★pushHistory 는 «시작할 때» 한 번(push-before — 일반 텍스트 편집과 같다). 끝날 때는 dataset 만 쓴다 ⇒ ⌘Z 한 걸음. */
function _lineTextEl(row) {
  const first = row && row.firstElementChild;
  if (!first) return null;
  if (first.classList.contains('grd-line')) return first;
  return first.querySelector(':scope > .grd-badge');
}
/** ★1013t1B1 — 줄 글자 요소 → «걸러진» 부분 서식 HTML(그리드 block-drag.js _gridReadHtml 과 같은 식 · 같은 허용목록).
 *  ★거르기 «전»에 편집기 블럭 경계(Enter 가 만든 <div>·<p>·자리표시 <br>)를 <br> 로 편다 — 안 펴면 sanitize 가 DIV 를 언랩만 해
 *    text('AAABBB\nCCC')와 textHtml('AAABBB<b>CCC</b>')이 줄 수에서 갈리고, 렌더는 textHtml 을 그리므로 줄바꿈이 사라진다(이벨류 지적 · LR8). */
function _lnReadHtml(el) {
  const raw = el && el.innerHTML != null ? String(el.innerHTML) : '';
  return raw ? sanitizeRichTextHtml(richTextBlocksToBreaks(raw), GRID_RICH_TEXT_OPTS) : '';
}
/* ★1020t1a — «누른 글자에 캐럿» 을 받는 주인 명부. ★지금은 ★비교 블럭 ★하나다(현빈 요구 범위).
 *   ★실측(1020t1a): line-host 의 캐럿은 ★주인 다섯 모두 «줄 끝»에 선다 — 버블·챗·laurel·심플카드도 ★같은 증상이다.
 *     ⇒ ★넓히려면 ★이 배열에 클래스 한 줄을 더하면 된다(⛔다른 곳을 고칠 필요가 없다).
 *     ★그런데 ★안 넓혔다 — 요구가 ★비교 블럭이었고, 나머지 넷은 ★내가 재지 않았다(칸 꼴·안내문구 규칙이 다르다).
 *   ⛔이 명부를 «전역 플래그»로 바꾸지 마라 — 주인별 예외를 못 만든다. */
const LN_CARET_AT_POINT_OWNERS = ['comparison-block'];
function _lnCaretAtPointOwner(block) {
  return !!block && LN_CARET_AT_POINT_OWNERS.some(c => block.classList.contains(c));
}
export function lnBeginEdit(block, addr, opts) {
  const host = lnHostFor(block);
  const hit = host && host.resolveAny(addr);
  if (!hit || hit.li === null || !gridLineHasText(hit.line)) return false;
  const isChat = block.classList.contains('chat-block');
  const isCmp = block.classList.contains('comparison-block');
  const row = block.querySelector(_lnRowSel(block, hit.r, hit.c, hit.li));
  const el = _lineTextEl(row);
  if (!el) return false;
  window.pushHistory?.('줄 글자 편집');
  /* ★1013t1B1 — 편집 «전» HTML 도 기억한다(그리드 _gridBeginEdit 의 _gridBeforeHtml 꼴).
     ⛔평문만 견주면 «글자는 그대로, 서식만 바뀐» 커밋(⌘B 만 눌렀다)을 «안 바뀌었다»로 읽어 서식이 날아간다(플래너 실측 H2). */
  const beforeHtml = _lnReadHtml(el);
  block.classList.add('editing');
  el.setAttribute('contenteditable', 'true');
  el.style.userSelect = 'text'; el.style.cursor = 'text';
  el.focus();
  /* ★1020t1a — 캐럿. 현빈 「컴패리전 블럭 더블클릭시 … 커서가 적절한 곳에 위치하지읺는 문제」.
     ⒜ 더블클릭으로 들어왔고(opts.caretFrom) 그 주인이 명부에 있으면 → «누른 그 글자»에 꽂는다.
        ★식은 `drag-utils.js placeCaretAtClickPoint` ★한 벌이다(비교 칸·헤더도 ★같은 자를 쓴다 · 사본 0).
        ⛔import 가 아니라 ★window 로 간다 — 이 파일의 기존 관용구다(line-host.js:575 · grid-block.js:78 주석).
          다리가 없으면 ⒝로 떨어진다 = ★옛 동작(새 손상 0). 다리가 서 있음은 검사가 따로 잠근다.
     ⒝ 그 밖(Enter 로 들어온 lnEnterEdit · 명부 밖 주인) → ★옛 동작 그대로 «줄 끝». */
  const _caretEv = opts && opts.caretFrom;
  if (!(_caretEv && _lnCaretAtPointOwner(block) && window.placeCaretAtClickPoint?.(el, _caretEv))) {
    try { const s = window.getSelection(); s.selectAllChildren(el); s.collapseToEnd(); } catch (_) {}
  }
  const onKey = (ev) => { if (ev.key === 'Escape') { ev.preventDefault(); ev.stopPropagation(); el.blur(); } };
  const onPaste = (ev) => { ev.preventDefault(); const t = ev.clipboardData?.getData('text/plain') || ''; if (t) document.execCommand('insertText', false, t); };
  let done = false;
  const finish = ({ keepPanel = false } = {}) => {
    if (done) return;
    done = true;
    el.removeEventListener('keydown', onKey); el.removeEventListener('paste', onPaste); el.removeEventListener('blur', onBlur);
    el.removeAttribute('contenteditable'); el.style.userSelect = ''; el.style.cursor = '';
    block.classList.remove('editing');
    const text = String(el.innerText || '').replace(/\r\n?/g, '\n').replace(/​/g, '').replace(/\n+$/, '');
    /* ★1013t1B1 — 부분 서식을 같이 싣는다(그리드 _gridEndEdit 와 같은 규약):
       · textHtml = sanitize 한 innerHTML · «서식이 실제로 있을 때만» — 없으면 '' ⇒ gridMergeLine 이 키를 지운다(평문 경로 복귀)
       · 견주는 것은 «저장할 값»(둘 다 같은 판정을 지난 뒤) — 브라우저가 끼운 마크업만으로 커밋이 나가지 않게
       ⇒ ⌘B 만 눌러도 커밋된다(H2) · 서식 든 줄에 글자를 치면 그 순간의 DOM 서식으로 다시 쓴다 — 묵은 textHtml 이 새 글자를 가리지 않는다(H1a). */
    const html = _lnReadHtml(el);
    const textHtml = richTextHasFormatting(html, GRID_RICH_TEXT_OPTS) ? html : '';
    const beforeTextHtml = richTextHasFormatting(beforeHtml, GRID_RICH_TEXT_OPTS) ? beforeHtml : '';
    if (text !== String(hit.line.text ?? '') || textHtml !== beforeTextHtml) {
      host.previewLine(hit.r, hit.c, hit.li, { text, textHtml });
      window.scheduleAutoSave?.();
    } else if (isChat) window.renderChatBlock?.(block); else if (isCmp) window.renderComparison?.(block);
    else if (block.classList.contains('laurel-block')) window.renderLaurelBlock?.(block);   // ★1013t1B2 — ⛔버블 갈래로 떨어지면 안 다시 그린다(편집 흔적이 남는다)
    else lnRenderBubble(block);
    /* ★keepPanel — 패널 조작 «직전»의 flush(아래 onBlur 의 parkEditing)에서만 켠다(그리드 _gridEndEdit 의 keepPanel 과 같은 뜻):
       그 순간 패널을 다시 그리면 지금 눌린 칸(색 피커·버튼)이 DOM 에서 떨어져 그 조작이 «먹힌다». */
    if (!keepPanel && block.classList.contains('selected')) host.show({ r: hit.r, c: hit.c, li: hit.li });
  };
  /* ★1013t1B1② — 「패널로 가는 blur」는 끝내지 않고 «세운다»(그리드 줄 _gridBeginEdit 와 같은 길 · 판정은 _text-selection.js 한 곳).
     ⇒ 고른 글자(저장 선택)가 살아 패널 글자색이 «고른 부분만» 칠할 수 있다(lnApplyLinePartialColor).
       패널 값이 핸들러에 닿기 직전 flush 가 커밋한다(패널은 다시 안 그림) · 바깥을 누르면 그때 end. */
  const onBlur = (ev) => {
    if (isBlurIntoPanel(ev)) { parkEditing(el, () => finish(), { flush: () => finish({ keepPanel: true }) }); return; }
    finish();
  };
  el.addEventListener('keydown', onKey); el.addEventListener('paste', onPaste); el.addEventListener('blur', onBlur);
  /* ★1013t1B1② — 패널 글자색은 blur 없이 온다(color-picker.js 스와치 위임이 mousedown 을 막아 포커스가 이 칸에 남는다 — 실측 probe:
     스와치 클릭에 blur·focusout 0). 그 채로 줄을 다시 그리면 친 글자가 «화면에서» 사라진다 ⇒ 색 갈래가 먼저 이걸로 커밋한다(lnApplyLinePartialColor). */
  el._lnCommit = () => finish({ keepPanel: true });
  return true;
}

/* ══ ★1013t1B1② 패널 «부분 색» — 줄 글자 일부를 고르고 Fill 글자색을 바꾸면 «고른 부분만» ═══════════════════════
 * ★텍스트블럭과 같은 길: 저장 선택(_text-selection.js getSavedTextSelection) → window.applyColorToSelection(부분 색 span 한 벌)
 *   → 그 줄 글자 요소의 HTML 을 커밋 때와 같은 식(_lnReadHtml = 블럭 경계 펴기 + GRID_RICH_TEXT_OPTS sanitize)으로 읽어 textHtml 로 쓴다.
 * ★주인 무관 — H 는 prop-grid _grdWireTypo 가 받은 주인(line-host 네 주인 · 그리드). 쓰는 것은 계약 칸 rowEl·previewLine 뿐.
 * ★선택이 «그 줄» 안에 없으면 false ⇒ 부르는 자가 옛 갈래(줄 전체 색)를 탄다.
 * ★편집이 아직 열려 있으면(contenteditable) DOM 에만 칠한다 — 커밋(finish/_gridEndEdit)이 textHtml 로 싣는다.
 *   패널 input/change/click 은 flush 가 «먼저» 커밋하므로 보통은 다시 그려진 줄에 칠하고 여기서 바로 쓴다.
 * ★색 값: var(--color-x, #hex)(컬러 변수 칩)는 공용 sanitizer 가 안 받는다(VAL_FUNC 는 rgb·hsl 만) ⇒ 부분 적용엔 대체 hex 를 쓴다.
 * ★before = 부르는 자의 «제스처 첫 적용 전 pushHistory» — 칠하기 «전»에 부른다(스냅샷이 칠하기 전 상태). */
function _lnPartialColorValue(color) {
  const s = String(color || '').trim();
  if (/^var\(/i.test(s)) { const m = s.match(/#[0-9a-fA-F]{3,8}\b/); return m ? m[0] : ''; }
  return s;
}
/* 저장 선택 → { path(줄 안 글자칸 자리), start, end, text } — 줄바꿈(\n)은 세지 않는다
   (편집 중 Enter 는 <div> 라 글자에 \n 이 없고, 커밋 뒤 평문 렌더는 \n 글자를 쓴다 — 둘을 같은 글자로 본다). */
const _lnNoNl = (t) => String(t || '').replace(/\n/g, '');
function _lnSelSnapshot(s, row) {
  if (!s || !s.range || s.range.collapsed || !row || !(row === s.host || row.contains(s.host))) return null;
  const path = [];
  for (let n = s.host; n && n !== row; n = n.parentElement) path.unshift(Array.prototype.indexOf.call(n.parentElement.children, n));
  const pre = document.createRange(); pre.selectNodeContents(s.host); pre.setEnd(s.range.startContainer, s.range.startOffset);
  const start = _lnNoNl(pre.toString()).length;
  return { path, start, end: start + _lnNoNl(s.range.toString()).length, text: _lnNoNl(s.host.textContent) };
}
function _lnSelRestore(snap, row) {
  if (!snap || !row) return false;
  let host = row;
  for (const i of snap.path) { host = host && host.children[i]; }
  if (!host || _lnNoNl(host.textContent) !== snap.text) return false;
  const w = document.createTreeWalker(host, NodeFilter.SHOW_TEXT);
  let pos = 0, sN = null, sO = 0, eN = null, eO = 0;
  for (let n = w.nextNode(); n; n = w.nextNode()) {
    const v = n.nodeValue;
    for (let k = 0; k <= v.length; k++) {
      /* ★끝점은 줄바꿈 «건너뛰기 전에» 본다 — 뒤에 보면 끝이 \n 뒤로 밀려 줄바꿈이 span 안에 들어간다(이벨류 실측 `BBB\n</span>`). */
      if (sN && !eN && pos === snap.end) { eN = n; eO = k; break; }
      if (k < v.length && v[k] === '\n') continue;
      if (!sN && pos === snap.start && k < v.length) { sN = n; sO = k; }
      if (k < v.length) pos++;
    }
    if (eN) break;
  }
  if (!sN || !eN) return false;
  const r = document.createRange(); r.setStart(sN, sO); r.setEnd(eN, eO);
  return setSavedTextSelection(r, host);
}
/* 두 경계 사이에 글자가 0 인가 — 「같은 글자 자리」(경계의 DOM 꼴은 달라도: (span,0) ↔ (span 안 글자,0) ↔ (앞 글자 노드, 끝)). */
function _lnSameTextPoint(c1, o1, c2, o2) {
  const g = document.createRange(); g.setStart(c1, o1); g.collapse(true);
  if (g.comparePoint(c2, o2) < 0) g.setStart(c2, o2); else g.setEnd(c2, o2);
  return g.toString() === '';
}
/* 갈래 ② — 범위 글자 = 한 color span 의 글자 «전체»면 그 span(재사용 = 겹 span 0).
   ★1013 바로잡음(재판정 · LR11-10): 옛 판정은 DOM 경계 비교(compareBoundaryPoints)라 «span 안 글자 노드 (0..n)» 범위
     — ①a·①b(_lnSelRestore)가 세우는 바로 그 꼴 — 를 «span 을 덮지 않는다»로 읽어 늘 null 이었다(밖에서 시작하는 _rangeFromOffsets 꼴만 걸림).
     그 꼴에선 ③(빈 span 걷기)·_flattenAncestorWithPropIn 이 대신 같은 바이트를 냈으나, 옛 span 이 color «말고 다른 속성»(font-weight 등)도
     가지면 벗겨지지 않아 겹 span(`<span fw><span color>…`)이 남았다 ⇒ 경계를 «글자 자리»로 견준다. 지키는 칸 = LR11-10. */
function _lnExactColorSpan(range, host) {
  const t = range.toString();
  if (!t) return null;
  const ec = range.endContainer, eo = range.endOffset;
  let n = (ec.nodeType === 1 && eo > 0 && ec.childNodes[eo - 1]) ? ec.childNodes[eo - 1] : ec;   // (요소, k) 꼴 끝 = 그 앞 자식
  n = n.nodeType === 1 ? n : n.parentElement;
  for (; n && n !== host && host.contains(n); n = n.parentElement) {
    if (n.tagName !== 'SPAN' || !n.style || !n.style.color || n.textContent !== t) continue;
    const r = document.createRange(); r.selectNodeContents(n);
    if (_lnSameTextPoint(range.startContainer, range.startOffset, r.startContainer, r.startOffset)
        && _lnSameTextPoint(range.endContainer, range.endOffset, r.endContainer, r.endOffset)) return n;
  }
  return null;
}
export function lnApplyLinePartialColor(block, H, addr, color, before) {
  if (!block || !H || !addr || addr.li === null || addr.li === undefined || addr.np) return false;
  const rowOf = () => (typeof H.rowEl === 'function' ? H.rowEl(addr) : null);
  /* ★열린 line-host 편집이 그 줄이면 «먼저» 커밋한다(패널은 다시 안 그림) — 그 뒤 칠하기·이력이 «커밋된 줄» 위에서 돈다.
     저장 선택은 다시 그려진 줄로 글자 오프셋으로 옮겨 간다(_alive). 선택이 없어도 커밋은 한다 — 부르는 자의 줄 전체 갈래가
     친 글자를 지우지 않게(옛 결함: 편집 중 줄 전체 색 = 화면 글자가 편집 전으로). 그리드 편집기(_lnCommit 없음)는 손대지 않는다. */
  const r0 = rowOf();
  const ed = r0 && (r0.getAttribute('contenteditable') === 'true' ? r0 : r0.querySelector('[contenteditable="true"]'));
  if (ed && typeof ed._lnCommit === 'function') {
    const pre = _lnSelSnapshot(getSavedTextSelection(r0), r0);
    ed._lnCommit();
    _lnSelRestore(pre, rowOf());   // contenteditable 을 끄며 난 blur 가 버린 저장 선택을 «같은 글자»로 되세운다
  }
  const row = rowOf();
  const apply = typeof window !== 'undefined' ? window.applyColorToSelection : null;
  const c = _lnPartialColorValue(color);
  if (!row || typeof apply !== 'function' || !c) return false;
  let applied = false;
  /* withTextSelection — 칠한 span 으로 저장 범위를 바꾸고(편집 중일 때) 칠하기를 되살린다. 다시 그려진 줄이면 다음 부름이
     글자 오프셋으로 같은 글자를 다시 찾는다(_text-selection.js _alive — 같은 글자·같은 구조일 때만). */
  withTextSelection((range, host) => {
    if (!range || range.collapsed || !range.toString()) return null;
    if (typeof before === 'function') before();
    const snap = _lnSelSnapshot({ range, host }, row);   // 다시 그린 뒤 같은 글자로 저장 선택을 되세울 열쇠(\n 은 안 센다)
    /* ★같은 글자에 «다시» 칠할 때(hex 칸 타이핑 = input 마다 · Enter 한 번 더 · 피커 드래그) 범위는 글자 오프셋으로 되찾은 것이라
       경계가 앞 글자 노드 «끝»에 붙는다 ⇒ 옛 span 을 «부분 포함»으로 잘라 빈 껍데기 <span style="color"></span> 를 남겼다(이벨류 실측).
       ⇒ 범위 글자가 정확히 한 color span 의 글자 전체면 그 span 을 다시 쓴다(텍스트블럭 spanExactlyCovering 과 같은 뜻 — 겹 span 금지).
       그 밖의 경계 겹침(새 범위가 옛 span 끝에 정확히 닿는 경우)이 남기는 빈 span 은 아래에서 걷는다(글자 0 · br 0 인 span 만). */
    const span = apply(c, host, range, _lnExactColorSpan(range, host))?.span || null;
    host.querySelectorAll('span').forEach((sp) => { if (sp !== span && sp.textContent === '' && !sp.querySelector('br,img')) sp.remove(); });
    applied = true;
    if (host.getAttribute('contenteditable') === 'true') return span;   // 편집 중 — 커밋(finish/_gridEndEdit)이 싣는다
    /* 다시 그려진 «평문» 줄은 줄바꿈을 글자 \n 으로 갖는다(편집 중 DOM 은 <div>) — textHtml 쪽은 줄바꿈을 <br> 로만 쓴다(LR8 규약).
       ⚠️«화면» 때문이 아니다(1013 바로잡음 · 옛 주석 「laurel 줄은 nowrap 이라 \n 은 한 줄로 뭉개진다」는 틀렸다): laurel-block.js 는
         text 에 \n 이 든 줄을 white-space:pre 로 그려(버블·챗·비교 줄은 pre-wrap) \n 글자도 두 줄로 보인다(실측 LR11-2 · ws 'pre' · 2줄).
         ⇒ 이 치환은 «바이트 규약»(textHtml 의 줄바꿈 = <br> · text 와 줄 수 같음 · 저장본·다른 소비자) 을 지키는 것이다 —
           지키는 칸 = laurel-rich-text LR12·HB4·HC3·HM3(빼면 A1 바이트에 \n 이 남는다).
       거른 뒤라 \n 은 글자 노드에만 있다(속성값은 다시 지은 것). */
    const html = _lnReadHtml(host).replace(/\r?\n/g, '<br>');
    const textHtml = richTextHasFormatting(html, GRID_RICH_TEXT_OPTS) ? html : '';
    H.previewLine(addr.r, addr.c, addr.li, { textHtml }, addr.np);
    /* ★다시 그린 줄은 평문(\n 글자)↔textHtml(<br>) 로 글자 수가 갈릴 수 있어 _text-selection 의 «같은 글자» 대조가 다음 부름에서
       저장 선택을 버린다(여러 줄 줄의 두 번째 칠하기가 줄 전체 색으로 빠짐) ⇒ 여기서 \n 없이 센 오프셋으로 바로 되세운다. */
    _lnSelRestore(snap, rowOf());
    return null;
  }, { within: row });
  return applied;
}
if (typeof window !== 'undefined') window.lnApplyLinePartialColor = lnApplyLinePartialColor;   // prop-grid 는 이 파일을 import 못 한다(순환)

export function lnBindLineEdit(block) {
  if (!block || block._lnEditBound) return;
  block._lnEditBound = true;
  if (block.classList.contains('speech-bubble-block')) lnBindPlus(block);   // ★1012t1M1 — 캔버스 ＋(아래 절)
  block.addEventListener('dblclick', (e) => {
    const isBubble = block.classList.contains('speech-bubble-block');
    const row = e.target.closest?.('.' + LN_ROW_CLASS);
    if (row && block.contains(row)) {
      e.stopPropagation(); e.preventDefault();
      const li = Number(row.dataset.ln);
      const r = row.dataset.lnM !== undefined ? Number(row.dataset.lnM) : 0;
      const c = row.dataset.lnC !== undefined ? Number(row.dataset.lnC) : 0;   // ★D2 비교
      if (_lineTextEl(row)?.getAttribute('contenteditable') === 'true') return;
      lnBeginEdit(block, { r, c, li }, { caretFrom: e });   // ★1020t1a — «누른 점»을 넘긴다(명부 주인만 쓴다)
      return;
    }
    /* ★줄 모드 버블의 «줄 밖»(본체 패딩) 더블클릭도 여기서 막는다 — 안 막으면 일반 핸들러가 .tb-bubble 을 통째로 켠다. */
    if (isBubble && lnBubbleLines(block) && e.target.closest?.('.tb-bubble')) { e.stopPropagation(); e.preventDefault(); }
  }, true);
}

/* ══ ★1012t1M1 말풍선 캔버스 ＋ «줄 추가» — 그리드 아래 ＋ 와 같은 꼴·같은 층 (S4 유닛 M · 2026-10-12) ══════
 * ★왜: 현빈 「말풍선 줄 추가가 그리드만큼 쾌적하지 않다」. 실측(9436, zoom 100): 그리드는 고르자마자 캔버스에 ＋ 둘이 보이고
 *   ＋ 1클릭 = 행 +1. 말풍선은 고른 뒤 캔버스 입구 0개 — 몸통 클릭 + T 는 «새 텍스트 블럭»을 만들었고(B1 계약 — 줄 없는
 *   말풍선의 T/G 는 전역), 첫 줄은 우측 패널 「+ 줄 추가…」 select 로만 만들 수 있었다.
 * ★＋ = 그리드 ＋ 층(#grd-plus-layer — grid-block.js gridPlusLayer)에 산다 ⇒ 블럭 DOM·저장·PNG·MCP 읽기에 안 샌다(E65).
 *   ⛔클래스는 `.grd-add-btn` 이 아니다(그리드 ＋ 개수를 세는 시험이 문서 전체를 센다) — `.ln-add-btn`. 꼴은 CSS 가 같은 규칙으로 준다.
 * ★동작 = T 와 «같은 길»(grdNewLineSpec('body') → grdAddLine(…, host)) — D2 첫 줄 굽기·상한 토스트·이력은 그 길이 진다.
 *   고른 줄이 있으면 그 다음, 없으면 끝. 편집에는 안 들어간다(그리드 ＋·T 와 같다 — 결정 후보 D-M1-1).
 * ★자리 = (몸통 가로 가운데, 블럭 아래 끝) — 그리드 아래 ＋ 처럼 «블럭 바로 아래 바깥»이라 블럭 고르는 클릭을 안 먹는다.
 * ★뜨는 조건은 _lnPlusShown «하나». 계기 = 블럭 class 관측(골라짐·풀림·편집) + 떠 있는 동안 rAF(자리·다중선택·삭제). */
const LN_ADD_BTN_CLS = 'ln-add-btn';
/* ★1017t1m3 ㉡ — 말풍선 캔버스 ＋ 켬/끔(지금 끔 · 아래 lnSyncPlus 머리말) */
const BUBBLE_CANVAS_PLUS = false;
const _lnPlusBtns = new Map();   // block → button (떠 있는 것만)
function _lnPlusShown(block) {
  return !!(block && block.isConnected && block.classList.contains('selected')
    && !block.classList.contains('editing') && grdIsSoleSelected(block));
}
function _lnPlusAdd(block) {
  const host = lnBubbleHost(block);
  const act = _lnPickedLine(block);
  const after = act && Number.isInteger(act.li) && !lnIsBubbleBodyLine(block, act) ? act.li : null;   // 고른 줄 다음, 없으면 끝(★G1 가상 본문 줄 = 끝)
  const spec = window.grdNewLineSpec?.('body');
  if (!spec) return false;
  const res = window.grdAddLine?.(block, { r: 0, c: 0 }, after, spec, {}, host);
  if (res && res.ok) host.show(grdGetActiveLine(block));
  return !!(res && res.ok);
}
function _lnMakePlusBtn(block) {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = LN_ADD_BTN_CLS;
  btn.dataset.grdAdd = 'row';            // 그리드 아래 ＋ 와 같은 기준점 변환(translateX(-50%))을 CSS 에서 받는다
  if (block.id) btn.dataset.lnFor = block.id;
  btn.title = '줄 추가';
  btn.setAttribute('aria-label', '줄 추가');
  // ⛔캔버스 쪽 손(마키·선택 해제·더블클릭 편집)으로 새지 않게 — 그리드 ＋(_makeGridAddBtn)와 같은 세 겹
  btn.addEventListener('mousedown', e => { e.stopPropagation(); e.preventDefault(); });
  btn.addEventListener('dblclick', e => { e.stopPropagation(); e.preventDefault(); });
  btn.addEventListener('click', e => { e.stopPropagation(); e.preventDefault(); _lnPlusAdd(block); });
  return btn;
}
function _lnDropPlus(block) {
  const b = _lnPlusBtns.get(block);
  if (b) b.remove();
  _lnPlusBtns.delete(block);
}
function _lnPlacePlus(block) {
  const btn = _lnPlusBtns.get(block);
  const scaler = btn && btn.parentElement && btn.parentElement.parentElement;
  const bub = block.querySelector('.tb-bubble');
  if (!btn || !scaler || !bub) return;
  const sr = scaler.getBoundingClientRect();
  const scale = (window.currentZoom || 40) / 100;   // ← grid-block.js _placeGridAddBtns 와 같은 식
  const q = bub.getBoundingClientRect(), br = block.getBoundingClientRect();
  const l = ((q.left + q.right) / 2 - sr.left) / scale + 'px', t = (br.bottom - sr.top) / scale + 'px';
  if (btn.style.left !== l) btn.style.left = l;
  if (btn.style.top !== t) btn.style.top = t;
}
let _lnPlusRaf = 0;
function _lnStartPlusRaf() {
  if (_lnPlusRaf || typeof requestAnimationFrame !== 'function') return;
  const loop = () => {
    _lnPlusRaf = 0;
    for (const blk of [..._lnPlusBtns.keys()]) {
      if (!_lnPlusShown(blk)) { _lnDropPlus(blk); continue; }   // 삭제·⌘Z 교체·다중선택
      _lnPlacePlus(blk);
    }
    if (_lnPlusBtns.size) _lnPlusRaf = requestAnimationFrame(loop);
  };
  _lnPlusRaf = requestAnimationFrame(loop);
}
export function lnSyncPlus(block) {
  if (!block || !block.classList?.contains('speech-bubble-block')) return;
  /* ★1017t1m3 ㉡(현빈 답 · 261026 GO) — 「그리고 해당버튼은 없어도 돼. 줄추가하는건데 왜 이게 있는거야.?」
       (실물 = .ln-add-btn[data-grd-add="row"][data-ln-for="sb_…"] — 바로 이 함수가 붙이는 말풍선 ＋) ⇒ ★말풍선만 뺀다.
     ★줄 추가 입구는 남는다 — 우클릭 «아래에 줄 추가 (T)»(1020t2i1 · LN_CTX_ADD_OWNERS 에 speech-bubble-block) · 고른 줄에서 T.
     ⛔같은 .ln-add-btn 을 쓰는 로렐(laurel-block.js 제 ＋)·그리드 ＋ 는 이 길이 아니다 — 안 건드린다.
     ⛔아래 ＋ 만드는 부품(_lnMakePlusBtn·_lnPlacePlus·rAF)은 지우지 않았다 — 현빈이 다시 켜라 하시면 BUBBLE_CANVAS_PLUS 하나만 true.
       (1012t1M1 「그리드만큼 쾌적하게」 ↔ 1017t1m3 「없어도 돼」 맞섬 — 나중 말씀(1017t1m3)이 «말풍선 ＋»에 대해 이긴다 · 지디 판정 261026) */
  if (!BUBBLE_CANVAS_PLUS || !_lnPlusShown(block)) { _lnDropPlus(block); return; }
  const L = gridPlusLayer();
  if (!L) return;
  let btn = _lnPlusBtns.get(block);
  if (!btn || !btn.isConnected) { _lnDropPlus(block); btn = _lnMakePlusBtn(block); L.appendChild(btn); _lnPlusBtns.set(block, btn); }
  _lnPlacePlus(block);
  _lnStartPlusRaf();
}
export function lnBindPlus(block) {
  if (!block || block._lnPlusBound || typeof MutationObserver !== 'function') return;
  block._lnPlusBound = true;
  new MutationObserver(() => lnSyncPlus(block)).observe(block, { attributes: true, attributeFilter: ['class'] });
  lnSyncPlus(block);
}

/** Enter 로 편집 들어가기(block-drag.js _enterTextEditMode 의 줄 모드 갈래) — 활성 줄, 없으면 첫 글자 줄. */
export function lnEnterEdit(block) {
  const lines = lnBubbleLines(block);
  if (!lines) return false;
  const act = grdGetActiveLine(block);
  let li = act && Number.isInteger(act.li) && gridLineHasText(lines[act.li]) ? act.li : lines.findIndex(l => gridLineHasText(l));
  if (li < 0) return true;                                    // 글자 줄이 없다 — 통째 편집으로 새지 않게 «먹는다»
  lnBeginEdit(block, { r: 0, c: 0, li });
  return true;
}

/* ══ 단축키 (D10) — 그리드의 줄 단축키와 «같은 뜻» ════════════════════════════ */
function _soleSelectedHost() {
  const sel = [...document.querySelectorAll('.speech-bubble-block.selected, .chat-block.selected, .comparison-block.selected, .laurel-block.selected, .canvas-block[data-card-mode="simple"].selected')];
  if (sel.length !== 1 || !grdIsSoleSelected(sel[0])) return null;
  return sel[0];
}

/* 단축키가 쓸 «활성 줄» — ★사람이 실제로 고른 것만. (현빈 2026-10-06 「말풍선 블럭 선택후 g 누르면
 * 풍선안에 g 가 추가되는 문제 / 진입 후 g 눌려야 되지않겠니?」)
 *
 * ★무엇이 문제였나(실측 2026-10-06, e7444dd3): 말풍선을 «한 번 클릭»한 것만으로 — editing 없음,
 *   .tb-bubble contenteditable="false", document.activeElement=BODY — grdGetActiveLine 이
 *   {r:0,c:0,li:null} 을 돌려줬다. 그래서 아래 lnAddLineToSelected 의 `if (!addr) return false` 가
 *   ★참이 안 되고 g 가 소진돼, 말풍선이 줄 모드로 바뀌며 여백 줄이 들어가고 안내문구
 *   (data-is-placeholder)가 사라졌다. 전역 갭 블록은 «안» 생겼다(g 갭추가 0).
 *   ★같은 조건에서 다른 블럭 6종(text·chat·table·grid·step·asset)은 모두 갭 +1 로 정상 ⇒ 말풍선 한 자리.
 *
 * ★범인은 contenteditable·포커스·클래스가 아니다(셋 다 「고른 상태」와 「편집 중」을 정확히 가른다).
 *   «활성 줄»이라는 ★넷째 상태였다 — lnAugmentBubblePanel(아래)이 «줄이 없는 말풍선»의 패널에
 *   「＋ 줄 추가」를 띄우려고 그 기본 주소를 세운다. ⛔그 줄을 지우면 버블의 줄 추가가 죽는다.
 *   ⇒ 두 쓰임을 «가른다»: ㉠패널이 그리는 기본 주소(그대로 둔다) ㉡단축키가 쓸 활성 줄(여기).
 *
 * ★둘째 명부를 만들지 «않는다» — 표식을 어딘가 세우고 지우는 대신 DOM 상태에서 ★파생시킨다
 *   (세우는 자리와 지우는 자리가 둘이면 한쪽이 조용히 늙는다).
 *   판정: 말풍선인데 ★줄이 아직 없고 주소가 li:null 이면 = 패널이 세운 기본값 ⇒ «없음».
 * ⚠️챗은 이 갈래에 안 들어간다 — lnAugmentChatPanel 은 기본 주소를 안 세우므로(grdGetActiveLine 그대로)
 *   챗의 「메시지만 고른 상태(li:null)에서 줄 추가」는 ★사람이 고른 것이고 그대로 살아 있어야 한다. */
function _lnPickedLine(block) {
  const addr = grdGetActiveLine(block);
  if (!addr) return null;
  if (block.classList.contains('speech-bubble-block') && !lnBubbleLines(block) && addr.li === null) return null;
  return addr;
}

/** ⌫ — 고른 줄 하나를 지운다. 먹었으면 true. */
export function lnDeleteActiveLine({ isCut = false } = {}) {
  const block = _soleSelectedHost();
  if (!block) return false;
  const addr = _lnPickedLine(block);
  if (!addr || addr.li === null || addr.li === undefined) return false;
  const host = lnHostFor(block);
  /* ★1012t1G1 — 가상 본문 줄은 «지울 줄»이 없다(본문 = 말풍선 그 자체). ⌫ 는 줄 선택만 푼다(먹는다 — 블럭 삭제로 새지 않는다).
     ⇒ 다음 ⌫ 가 블럭을 지운다(그리드 「칸을 비운 뒤 한 번 더 ⌫」와 같은 두 걸음).
     ★⌘X(isCut)는 «안 먹는다» — 복사는 이미 블럭으로 했으니(editor.js copySelected) 지우기도 블럭이어야 한다(검수 ⒜). */
  if (lnIsBubbleBodyLine(block, addr)) { if (isCut) return false; host.show(null); return true; }
  const lines = host.getLines(addr.r, host.cAxis ? addr.c : 0);
  const li = Number(addr.li);
  if (!Number.isInteger(li) || li < 0 || li >= lines.length) return true;   // 주소가 낡았다 — 블럭 삭제로 새지 않는다
  const next = lines.filter((_, i) => i !== li);
  const prev = addr;
  const c = host.cAxis ? addr.c : 0;   // ★D2 — 비교만 칼럼을 싣는다(버블·챗 0 그대로)
  grdSetActiveLine(block, next.length ? { r: addr.r, c, li: Math.min(li, next.length - 1) } : null);
  const res = host.commitLines(addr.r, c, next);
  if (res && res.ok === false) { grdSetActiveLine(block, prev); window.showToast?.('⚠️ 줄 삭제 실패 — ' + (res.message || res.code)); }
  return true;
}
/** T / G — 고른 줄 «다음»에 본문/여백 줄. 챗에서 메시지만 고른 상태(li:null)면 그 메시지 끝에. 먹었으면 true.
 *  ★1020t2i1 — 몸통은 ★lnAddLineAt 한 곳(우클릭 «줄 추가»와 ★한 길). 여기 남는 건 «누가 골랐나» 게이트 둘뿐. */
export function lnAddLineToSelected(type) {
  const block = _soleSelectedHost();
  if (!block) return false;
  const addr = _lnPickedLine(block);   // ★«사람이 고른 줄»만 — 줄 없는 말풍선의 기본 주소는 «없음»(위 주석)
  if (!addr) return false;
  return lnAddLineAt(block, addr, type);
}
/** ★1020t2i1 — 주소를 «받는» 줄 추가: T 단축키(위)와 우클릭 «아래에 줄 추가»(block-factory.js openMenu)가 같이 쓴다.
 *  addr = {r, c, li|null} — li 가 숫자면 그 줄 «다음», null 이면 그 칸 끝(줄 0 카드면 D2 첫 전환이 제목·설명을 첫 줄로 굽는다).
 *  ⛔새 줄 넣기를 다시 짜지 않는다 — prop-grid.js grdAddLine(host 인자)이 상한·활성줄 원복·commitLines 를 한 자리에서 한다. */
export function lnAddLineAt(block, addr, type) {
  /* ★1012t1G1 — 그리드 주소(lnCtxAddAddr 의 그리드 갈래)는 그리드 T 와 «한 길»(prop-grid.js grdAddLineAt)로 보낸다. */
  if (block && block.classList && block.classList.contains('grid-block')) return !!window.grdAddLineAt?.(block, addr, type);
  const host = lnHostFor(block);
  if (!host || !addr) return false;
  /* ★★spec 을 ★손으로 짓지 않는다 — ★`prop-grid.js grdNewLineSpec` ★한 곳에서 뜬다(2026-10-07).
     ★왜: 현빈 GO 로 ★버블·챗 새 글자 줄도 ★Pretendard 로 태어나야 한다. ★전엔 ★여기가 ★제 표를 들어
       ★패널 「+ 줄 추가」와 ★두 벌이었다 — ★「패널로는 되는데 ★T 로는 안 되는」 갈림이 ★생긴다.
     ⛔import 가 아니라 ★`window` 로 간다 — ★바로 아래 `window.grdAddLine` 과 ★같은 관용구다
       (prop-grid ↔ line-host 순환 import 를 ★일부러 피한 자리다).
     ⛔리터럴 폴백을 ★두지 않는다 — 두면 ★그게 다시 ★둘째 명부다. 못 읽으면 ★grdAddLine 과 ★같이 false. */
  const spec = window.grdNewLineSpec?.(type === 'gap' ? 'gap' : 'body');
  if (!spec) return false;
  /* ★1012t1G1 — 가상 본문 줄 다음 = 끝(li:null) ⇒ D2 가 본문을 첫 줄로 굽고 새 줄이 그 뒤(활성 줄 = 새 줄). ⛔li:0 을 넘기면 빈 배열에 «1 다음»이 돼 활성 줄이 없는 줄을 가리킨다. */
  const after = (addr.li === null || lnIsBubbleBodyLine(block, addr)) ? null : addr.li;
  const res = window.grdAddLine?.(block, { r: addr.r, c: host.cAxis ? addr.c : 0 }, after, spec, {}, host);
  if (res && res.ok) host.show(grdGetActiveLine(block));
  return !!(res && res.ok);
}
/* ══ ★1020t2i1 우클릭 «아래에 줄 추가» — 카드블럭 (현빈 「카드블럭에 우클릭에 줄추가 가능하게」 · 기준 = 그리드 우클릭) ══
 * ★주인 명부 — 카드 ＋ ★1012t1G1 말풍선(현빈 「버블텍스트 블럭도 같은 동작이여야」 — 그 «별 카드»다).
 *   챗·비교·laurel 메뉴 산출은 그대로(⛔조용히 넓히지 않는다). 그리드 짝은 prop-grid.js grdCtxAddAddr. */
const LN_CTX_ADD_OWNERS = ['canvas-block', 'speech-bubble-block'];
/** 우클릭한 점 → 줄 주소 {r, c, li|null} · 메뉴 항목을 띄울 수 없으면 null.
 *  ★판정은 2단 선택이 쓰는 ★그 술어(lnClickAddr) — 우클릭은 «그 자리를 가리킨 것»이라 wasSole=true 로 묻는다.
 *  ★누른 노드 = elementsFromPoint 중 블럭 안 첫 것(block-factory.js _gridCellAddrAt 과 같은 까닭 — 좌측 핸들(.grd-line-grip)은
 *    #ss-handles-overlay 소속이라 e.target 이 블럭 밖이다) · 거기서 못 찾으면 «지금 고른 줄»(핸들 위 우클릭 = 그 줄).
 *  ★마지막에 host.resolveAny — both 라벨(rowOk 거짓)·낡은 li 는 null(항목 숨김). */
export function lnCtxAddAddr(block, e) {
  /* ★1012t1G1 — 그리드도 이 문으로 온다(현빈 원문이 «기준 동작»으로 그린 그리드 우클릭 줄 추가 — 그 판엔 없었다).
     ⛔그리드 주소는 여기서 안 푼다 — prop-grid.js grdCtxAddAddr 한 곳(그리드 주소 술어는 그 파일이 정본). 누른 노드만 같은 식으로 뜬다. */
  const isGrid = !!(block && block.classList && block.classList.contains('grid-block'));
  if (!block || !block.classList || (!isGrid && !LN_CTX_ADD_OWNERS.some(c => block.classList.contains(c)))) return null;
  const host = isGrid ? null : lnHostFor(block);   // 레이어 모드 카드(cardMode 없음)는 null — 줄 숙주가 아니다
  if ((!isGrid && !host) || !e) return null;
  let node = null;
  if (typeof document !== 'undefined' && typeof document.elementsFromPoint === 'function') {
    for (const el of document.elementsFromPoint(e.clientX, e.clientY) || []) { if (block.contains(el)) { node = el; break; } }
  }
  if (!node) node = e.target;
  if (isGrid) return window.grdCtxAddAddr?.(block, node) || null;
  const addr = lnClickAddr(block, node, true) || (grdIsSoleSelected(block) ? _lnPickedLine(block) : null);
  if (lnIsBubbleBodyLine(block, addr)) return { r: 0, c: 0, li: 0 };   // ★1012t1G1 가상 본문 줄(추가는 lnAddLineAt 이 «끝»으로 푼다)
  const hit = addr ? host.resolveAny(addr) : null;
  return hit ? { r: hit.r, c: hit.c, li: hit.li } : null;
}
/** K — 고른 줄 «다음»(칸만 골랐으면 끝)에 아이콘 그림 줄. 그림 종류를 가진 주인(laurel)만. 반환 = 게이트를 지나 피커를 열었나
 *  (그리드 grdAddIconToSelectedCell 과 같은 뜻 — 삽입 성공 여부가 아니다). ★1013t1B2 C4 */
export function lnAddIconToSelected() {
  const block = _soleSelectedHost();
  if (!block) return false;
  const host = lnHostFor(block);
  if (!host || !host.kinds.includes('image')) return false;
  const addr = _lnPickedLine(block);
  if (!addr) return false;
  window.openIconifyModal?.((picked) => {
    const imgSrc = grdLineUi.svgToDataUri(picked.svg);
    const res = window.grdAddLine?.(block, { r: addr.r, c: host.cAxis ? addr.c : 0 }, addr.li === null ? null : addr.li,
      { type: 'image', imgSrc, height: picked.size || host.imgDefaultH || LAUREL_IMG_DEFAULT_H }, {}, host);
    if (res && res.ok) host.show(grdGetActiveLine(block)); else window.grdToastImgFail?.(res);
  });
  return true;
}
/** Esc — 줄 선택만 풀고 블럭은 남긴다(그리드 «상위 선택»과 같은 규칙). 먹었으면 true. */
export function lnEscLine() {
  const block = _soleSelectedHost();
  /* ★_lnPickedLine — 옛 판은 grdGetActiveLine 을 봐서, «줄만 고른 적 없는» 말풍선에서도 Esc 가
     여기서 소진됐다(블럭 선택 해제 대신 「줄 선택 풀기」로 샜다 — 2026-10-06 독해). */
  if (!block || !_lnPickedLine(block)) return false;
  lnHostFor(block).show(null);
  return true;
}

if (typeof window !== 'undefined') {
  Object.assign(window, {
    lnHasLines, lnLinesHtml, lnValidateLines, lnPlainText, lnTextMirrorHtml,
    lnRenderBubble, lnBubbleLines, lnHostFor, lnMark, lnRemark, lnClearAllActive, lnClickAddr,
    lnAugmentBubblePanel, lnAugmentChatPanel, lnAugmentCmpPanel, lnAugmentLaurelPanel, lnAugmentCardPanel, lnCmpLines, lnLaurelLines, lnCardLines, LAUREL_LN_KINDS, lnBindLineEdit, lnBeginEdit, lnEnterEdit,
    lnDeleteActiveLine, lnAddLineToSelected, lnEscLine, lnSyncPlus, lnAddIconToSelected, lnAddLineAt, lnCtxAddAddr, lnIsBubbleBodyLine,
  });
}

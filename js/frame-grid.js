/* ═══════════════════════════════════════════════════════════════════════════
   FRAME GRID — 프레임의 세 번째 레이아웃 모드 «그리드» (GRID-FRAME-MODE-P1-01 · 설계 = 지디 handoff/PLAN-grid-frame-mode-261123.md)

   모양: .frame-block[data-layout="grid"]                     ← 호스트 (CSS display:grid)
           data-grid-cols='[{"s":"1fr"},…]'  data-grid-rows='[{"s":"auto"}|{"s":"120px"},…]'
           data-grid-col-gap · data-grid-row-gap
           └ .frame-block[data-grid-cell] data-gr data-gc data-grs data-gcs   ← 칸 = 보통 흐름(stack) 프레임
                └ 진짜 블럭(글자·에셋·갭…) — 넣기·끌기·패널은 기존 흐름 프레임 길을 그대로 탄다.

   ★옛 grid-block 과 아무것도 나누지 않는다(옛 산출 바이트 무변 · 옛 시험 무변).
   ★D1 — 로드 때 아무것도 안 바꾼다. 상태는 dataset + 인라인 style 이라 저장·로드·내보내기에 그대로 산다.
     (2026-06-08 NewGrid 봉인 4367cea40 = 로드 자동 변환 좀비. ⛔여기에 «로드 때 고치기»를 붙이지 마라.)
   ★D7 — 화면 이름은 «그리드». 입구는 window.addFrameGrid 하나(UI 단추·MCP 도구 0 — 1단계는 숨김).
   ⛔옛 그리드처럼 문자열로 칸을 다시 짓지 않는다 — applyFrameGrid 는 «스타일만» 고친다(칸 안 블럭은 안 만진다).
═══════════════════════════════════════════════════════════════════════════ */
import { insertAfterSelected } from './drag-utils.js';
import { makeFrameBlock, makeTextBlock } from './block-factory.js';
import { isBlockEl, isEmptyShell } from './shape-frame.js';
import { clipsContent } from './clip-content.js';

export const FRAME_GRID_MAX = 8;            // 열·행 상한 — 옛 그리드와 같다(D6 «같은 기능»). 칸당 블럭·깊이 한도는 1단계 측정 뒤.
export const FRAME_GRID_GAP_MIN = -50;      // 현빈 13160 · 지디 103 — 음수 간격 −50 까지(옛 grid-block.js:202·206 과 같은 바닥) · 저장 = 같은 키에 숫자만
export const FRAME_GRID_GAP_MAX = 200;      // 옛 GRID_GAP_MAX 와 같다. 음수 간격은 P3(변환) 결정 — 1단계는 0 이상만.
export const FRAME_GRID_CELL_MIN_H = 72;    // 빈 칸·새 그리드 빈 행·[+] 새 행 최소 높이 한 값(현빈 12688 → 9470 ③ 지디 261207 · 8 배수 · 옛 기본 칸 실측 35.2 본문 한 줄 → 두 줄 · 옛 14 = GRID_EMPTY_CELL_MIN_H) — 옛 문서의 14·40px 는 로드 때 안 고침(D1)
export const FRAME_GRID_NEW_ROW_H = 222;    // 13249 ① 현빈 «716 너비 기준으로 222» · 대성 판 = 고정 222px — 처음 넣기(단추) 행 track · 피커로 늘린 행은 _newRowSeed 가 직전 행 222px 를 이어받음 · opts 길·옛 문서 손 0
/* 13249 ⑨ 현빈 «칸 안 기본 글 24 · 1 단축키 h1 도 그리드 특성상 36·32 꼴로 작게» · 대성 판 = 인라인 · 넣을 때 + Type 바꿈 순간만 · caption/label/bullet 손 0 */
export const FRAME_GRID_CELL_TEXT_PX = { 'tb-h1': 36, 'tb-h2': 32, 'tb-h3': 28, 'tb-body': 24 };
export const FRAME_GRID_NEW_GAP = 24;       // 처음 넣을 때(opts 없음 = 단추) 칼럼·행 간격 — 옛 GRID_DEFAULTS.gap(grid-block.js:71 · _gridGaps 가 둘 다 legacy gap) · 현빈 9470 ② · 12788

const TRACK_RE = /^(\d+(?:\.\d+)?)(fr|px)$/;

/** 'free' | 'stack' | 'grid' — 프레임 레이아웃 판정 한 자리(새 모드만 명시 키, free/stack 은 옛 플래그 그대로). */
export function frameLayoutOf(el) {
  if (!el || !el.classList || !el.classList.contains('frame-block')) return null;
  if (el.dataset.layout === 'grid') return 'grid';
  return el.dataset.freeLayout === 'true' ? 'free' : 'stack';
}
export const isFrameGridHost = (el) => frameLayoutOf(el) === 'grid';
export const isFrameGridCell = (el) => !!(el && el.classList && el.classList.contains('frame-block') && el.dataset.gridCell === 'true' && isFrameGridHost(el.parentElement));

/* 열 track: 숫자(=fr) | 'Nfr' | 'Npx' → 'Nfr'|'Npx'. 행 track: 'auto' | 숫자(=px) | 'Npx' → 'auto'|'Npx'. 못 읽으면 null. */
function _colTrack(v) {
  if (typeof v === 'number') return v > 0 ? `${v}fr` : null;
  const m = TRACK_RE.exec(String(v ?? '').trim());
  return m && Number(m[1]) > 0 ? `${Number(m[1])}${m[2]}` : null;
}
function _rowTrack(v) {
  if (v === 'auto' || v == null || v === '') return 'auto';
  if (typeof v === 'number') return v >= 0 ? `${v}px` : null;
  const m = TRACK_RE.exec(String(v).trim());
  return m && m[2] === 'px' ? `${Number(m[1])}px` : null;
}
const _gap = (v) => { const n = Number(v); return Number.isFinite(n) ? Math.max(FRAME_GRID_GAP_MIN, Math.min(FRAME_GRID_GAP_MAX, Math.round(n))) : 0; };
const _json = (s, d) => { try { const v = JSON.parse(s); return Array.isArray(v) ? v : d; } catch (_) { return d; } };

/** 호스트 dataset → 모델. 칸 = 호스트의 직계 칸 프레임(DOM 순서). */
export function readFrameGrid(host) {
  const cols = _json(host.dataset.gridCols, []).map(t => _colTrack(t && t.s)).filter(Boolean);
  const rows = _json(host.dataset.gridRows, []).map(t => _rowTrack(t && t.s)).filter(Boolean);
  const cells = [...host.children].filter(isFrameGridCell).map(el => ({
    el, r: +el.dataset.gr || 0, c: +el.dataset.gc || 0, rs: Math.max(1, +el.dataset.grs || 1), cs: Math.max(1, +el.dataset.gcs || 1),
  }));
  return { cols: cols.length ? cols : ['1fr'], rows: rows.length ? rows : ['auto'], colGap: _gap(host.dataset.gridColGap), rowGap: _gap(host.dataset.gridRowGap), cells };
}

/** 모델대로 «스타일만» 다시 건다(호스트 track·간격 · 칸 자리). 칸 안 블럭은 안 만진다. 반환 = 호스트. */
/* 현빈 13137 · 지디 98 다시(독립 리뷰 a1cf70736 미수렴 B1~B4 → «그리는 길만»): 그리드 호스트 높이 = data-height 를 style.height 대신 min-height 로 그림
   보이는 높이 = max(행 track, data-height) · 칸이 호스트를 다 덮음(track auto·minmax(px, auto) 가 align-content 기본 stretch 로 min-height 를 채움) = 테두리·손잡이 = 칸
   저장값(data-height)·행 track·auto 손 0 · 이주(행 고쳐 쓰기) 0 · 인라인 height 는 data-height 의 파생이라 걷음 */
const _gridHostMinH = (host) => { const H = parseFloat(host.dataset.height); return H > 0 ? H : 0; };
/* #369 NEWGRID-PIN-CELL-NOT-FOLLOW-GROWN-ROW-01(254b · 지디 · Sheets 꼴) — 📌 칸 높이 = 덮는 행의 «그려진» 높이(다른 칸 넘침으로 커진 행 따라감) = 📌 아닌 칸과 같은 늘림(stretch · 음수 간격 calc) +
   css contain: size(제 내용이 행 크기에 안 들어감 = 되먹음 고리 0 · css/editor-blocks.css) · 덮는 행에 auto 가 있으면 min-height = data-height(📌 켤 때 높이 · 저장만) */
const _pinAutoMinH = (g, k) => (frameGridPinned(k.el) && g.rows.slice(k.r, k.r + k.rs).some((t) => !/px$/.test(t)) && +k.el.dataset.height > 0 ? `${+k.el.dataset.height}px` : '');
export function applyFrameGrid(host) {
  if (!isFrameGridHost(host)) return host;
  const g = readFrameGrid(host);
  const s = host.style;
  s.display = 'grid';
  s.gridTemplateColumns = g.cols.join(' ');
  s.gridTemplateRows = g.rows.map(t => (t === 'auto' ? 'auto' : `minmax(${t}, auto)`)).join(' ');   // 행 px = «최소 높이»(옛 그리드와 같은 뜻)
  /* 13160 음수 간격 — CSS gap 은 음수 불가 → gap 0 + 칸마다 겹침 보정(n 열 · 겹침 o · 시작 열 c · span cs: margin-left −c·o/n · 너비 +(n−cs)·o/n = 이웃끼리 정확히 o 겹침 · 전체 너비 그대로)
     ★보정 style 은 저장 안 함(section-serialize.js frameGridStripNegGap) — 다시 열 때 이 함수가 다시 건다(지디 103 ③) */
  s.columnGap = Math.max(0, g.colGap) + 'px';
  s.rowGap = Math.max(0, g.rowGap) + 'px';
  { const H = _gridHostMinH(host); s.height = H && frameGridPinned(host) ? `${H}px` : ''; s.minHeight = H ? `${H}px` : '0px'; }   // #254 — 📌 호스트 = 그 높이 그대로(넘침은 css 가 자름)   // 98 — data-height = 최소 높이로만 그림 · 없으면 .frame-block 기본 60 을 풂
  s.setProperty('--fg-cell-min', FRAME_GRID_CELL_MIN_H + 'px');   // 9470 ③ 지디 261207 — 최소는 «빈 칸만»(css/editor-blocks.css 빈 칸 규칙) · 글 든 칸 = 내용 높이(변환 겉 같음)
  for (const k of g.cells) {
    const cs = k.el.style;
    cs.gridRow = `${k.r + 1} / span ${k.rs}`;
    cs.gridColumn = `${k.c + 1} / span ${k.cs}`;
    cs.minWidth = '0px';
    const nC = g.cols.length, nR = g.rows.length, oC = Math.max(0, -g.colGap), oR = Math.max(0, -g.rowGap);
    cs.marginLeft = oC ? `${-(k.c * oC / nC)}px` : ''; cs.width = oC ? `calc(100% + ${(nC - k.cs) * oC / nC}px)` : '';
    cs.maxWidth = oC ? 'none' : '';   // .frame-block{max-width:100%}(editor-blocks.css:8)가 calc 폭을 깎아 겹침이 반만 남던 것(srv G5 −25 · 옛 NEGGAP ccf5eb649 와 같은 까닭)
    cs.marginTop = oR ? `${-(k.r * oR / nR)}px` : ''; cs.height = oR ? `calc(100% + ${(nR - k.rs) * oR / nR}px)` : '';   // 254b — 📌 칸도 같은 늘림(그려진 행 높이)
    if (k.el._fgPinMb) { cs.marginBottom = ''; k.el._fgPinMb = false; }   // 254b — 옛 R7 음수 margin-bottom 걷음(이 판에서만 걸렸던 런타임 표식)
    cs.minHeight = _pinAutoMinH(g, k);   // 옛 판이 칸마다 박던 인라인 최소(14·40)는 이 그리드를 다시 그릴 때 걷는다(로드만으로는 안 고침 · D1) — 최소는 CSS 빈 칸 규칙 하나 · 254b 📌 칸 + auto 행 = data-height
  }
  frameGridLinesSync(host);
  return host;
}

/* ══ P2 D4 칸 선 한 벌 — 호스트 data-grid-lines(JSON) 하나가 정본 · 화면은 «파생 층»(.fg-lines) 하나가 그린다 ══
   모델 = { box:{w,color,style}            칸마다 네 변(옛 cellBorder*)
           col:{on,w,color,inset,span}     열 사이 줄(on = true | 경계별 [bool] · span 'cell' = 행마다 끊고 들임 · 'through' = 이어서)
           row:{…}                         행 사이 줄
           outer:{sides:[t,r,b,l],w,color,style} }  그리드 바깥 선(옛 blockOutline 변별)
   층은 저장·복사·HTML 에서 걷히고(section-serialize 임시 DOM 명부) 로드·⌘Z(rebindAll)·applyFrameGrid·크기 바뀜 때 다시 그린다.
   ⛔«호스트 직속 = 칸뿐» 가드가 층을 볼 땐 isGridLinesLayer 하나로 거른다(자리마다 따로 쓰지 않는다). */
/* 13160 — 저장·복사 html 에서 음수 간격 보정 style 을 걷음(파생 · 다시 열 때 applyFrameGrid 가 다시 검 · 지디 103 ③ «두 번 먹음» 막음) */
export function frameGridStripNegGap(root) {
  root.querySelectorAll?.('[data-layout="grid"]').forEach((h) => {
    const nc = +h.dataset.gridColGap < 0, nr = +h.dataset.gridRowGap < 0; if (!nc && !nr) return;
    [...h.children].forEach((k) => { if (k.dataset?.gridCell !== 'true') return; if (nc) { k.style.marginLeft = ''; k.style.width = ''; k.style.maxWidth = ''; } if (nr) { k.style.marginTop = ''; k.style.height = ''; k.style.marginBottom = ''; } });   // #254 R7 — 📌 칸 겹침 몫 음수 margin-bottom 도 파생(다시 열 때 applyFrameGrid)
    h.style.columnGap = ''; h.style.rowGap = '';
  });
}
export const isGridLinesLayer = (el) => !!(el && el.classList && el.classList.contains('fg-lines'));
export function readFrameGridLines(host) {
  let m = null; try { m = JSON.parse(host?.dataset?.gridLines || 'null'); } catch (_) {}
  return m && typeof m === 'object' && !Array.isArray(m) ? m : null;
}
const _num = (v, lo, hi, d) => { const n = Number(v); return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : d; };
const _col = (v, d) => (typeof v === 'string' && /^(#[0-9a-f]{3,8}|rgba?\([\d\s.,%]+\)|transparent)$/i.test(v.trim()) ? v.trim() : d);
const _sty = (v) => (['solid', 'dashed', 'dotted'].includes(v) ? v : 'solid');
function _normLines(m) {
  if (!m || typeof m !== 'object') return null;
  const out = {};
  if (m.box && _num(m.box.w, 0, 20, 0) > 0) out.box = { w: _num(m.box.w, 0, 20, 1), color: _col(m.box.color, '#d1d5db'), style: _sty(m.box.style) };
  for (const ax of ['col', 'row']) {
    const a = m[ax]; if (!a) continue;
    const on = Array.isArray(a.on) ? a.on.map(Boolean) : !!a.on;
    if (!(Array.isArray(on) ? on.some(Boolean) : on) || !(_num(a.w, 0, 20, 0) > 0)) continue;
    out[ax] = { on, w: _num(a.w, 0, 20, 1), color: _col(a.color, '#d1d5db'), inset: _num(a.inset, 0, 400, 0), span: a.span === 'through' ? 'through' : 'cell' };
  }
  if (m.outer && _num(m.outer.w, 0, 20, 0) > 0) {
    const sd = Array.isArray(m.outer.sides) && m.outer.sides.length === 4 ? m.outer.sides.map(Boolean) : [true, true, true, true];
    if (sd.some(Boolean)) out.outer = { sides: sd, w: _num(m.outer.w, 0, 20, 1), color: _col(m.outer.color, '#111827'), style: _sty(m.outer.style) };
  }
  return Object.keys(out).length ? out : null;
}
/** 칸 선 모델을 쓰고(정규화 · 비면 지움) 층을 다시 그린다. 반환 = 쓴 모델(null = 선 없음). */
export function frameGridSetLines(host, m) {
  if (!isFrameGridHost(host)) return null;
  const n = _normLines(m);
  if (n) host.dataset.gridLines = JSON.stringify(n); else delete host.dataset.gridLines;
  frameGridLinesSync(host);
  return n;
}
/* 층이 그릴 선 목록(호스트 안쪽 좌표 · 층 = padding 상자) — 그리기·Figma 내보내기가 같은 자를 쓴다. */
export function frameGridLineRects(host) {
  const m = readFrameGridLines(host); if (!m) return [];
  const g = readFrameGrid(host), cs = getComputedStyle(host);
  const px = (s) => String(s).split(/\s+/).map(parseFloat).filter(Number.isFinite);
  const W = px(cs.gridTemplateColumns), H = px(cs.gridTemplateRows);
  if (W.length !== g.cols.length || H.length !== g.rows.length) return [];
  const pl = parseFloat(cs.paddingLeft) || 0, pt = parseFloat(cs.paddingTop) || 0;
  const starts = (sz, gap, p) => { const a = []; let x = p; sz.forEach((s) => { a.push(x); x += s + gap; }); return a; };
  const X = starts(W, g.colGap, pl), Y = starts(H, g.rowGap, pt);
  const gw = X[X.length - 1] + W[W.length - 1] - pl, gh = Y[Y.length - 1] + H[H.length - 1] - pt;
  const out = [];
  const covered = (ax, i, t) => g.cells.some((k) => ax === 'col' ? (k.c <= i && k.c + k.cs - 1 > i && k.r <= t && t < k.r + k.rs) : (k.r <= i && k.r + k.rs - 1 > i && k.c <= t && t < k.c + k.cs));
  for (const ax of ['col', 'row']) {
    const a = m[ax]; if (!a) continue;
    const S = ax === 'col' ? X : Y, Z = ax === 'col' ? W : H, gap = ax === 'col' ? g.colGap : g.rowGap;
    const T = ax === 'col' ? Y : X, TZ = ax === 'col' ? H : W;
    for (let i = 0; i < S.length - 1; i++) {
      if (Array.isArray(a.on) ? !a.on[i] : !a.on) continue;
      const mid = S[i] + Z[i] + gap / 2;
      const segs = [];   // 덮이지 않은 이웃 track 들을 이어 붙인 [시작, 끝]
      for (let t = 0; t < T.length; t++) {
        if (covered(ax, i, t)) continue;
        const s0 = T[t], s1 = T[t] + TZ[t];
        if (a.span === 'through' && segs.length && segs[segs.length - 1].t === t - 1) { segs[segs.length - 1].e = s1; segs[segs.length - 1].t = t; } else segs.push({ s: s0, e: s1, t });
      }
      for (const sg of segs) {
        const s = sg.s + a.inset, e = sg.e - a.inset; if (e - s <= 0) continue;
        out.push(ax === 'col' ? { kind: 'rule', x: mid - a.w / 2, y: s, w: a.w, h: e - s, color: a.color } : { kind: 'rule', x: s, y: mid - a.w / 2, w: e - s, h: a.w, color: a.color });
      }
    }
  }
  if (m.box) for (const k of g.cells) {
    const x = X[k.c], y = Y[k.r], w = X[k.c + k.cs - 1] + W[k.c + k.cs - 1] - x, h = Y[k.r + k.rs - 1] + H[k.r + k.rs - 1] - y;
    // 간격 0 인 축에선 맞닿은 변을 «한 줄»로 — 오른·아래는 늘 · 위·왼은 첫 행·첫 열만(옛 그리드와 같은 자리 · lines-parity 실측 261124)
    out.push({ kind: 'box', x, y, w, h, bw: m.box.w, color: m.box.color, style: m.box.style, sides: [g.rowGap > 0 || k.r === 0, true, true, g.colGap > 0 || k.c === 0] });
  }
  if (m.outer) out.push({ kind: 'box', x: pl, y: pt, w: gw, h: gh, bw: m.outer.w, color: m.outer.color, style: m.outer.style, sides: m.outer.sides });
  return out;
}
const _ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver((es) => { for (const e of es) { if (!e.target.isConnected) { _roDrop(e.target); continue; } const h = isFrameGridHost(e.target) ? e.target : e.target.parentElement; if (isFrameGridHost(h)) _linesSoon(h); } }) : null;
/* ⑦ r1 L5(지디) — 관찰한 것 명부 · 떨어진 호스트·칸(⌘Z·⌘⇧Z rebindAll 이 캔버스를 새 노드로 세움 · 지운 그리드)은 놓는다(떨어진 DOM 을 쥐지 않게) */
const _roSeen = new Set();
function _roWatch(el) { if (_ro && !_roSeen.has(el)) { _ro.observe(el); _roSeen.add(el); } }
function _roDrop(el) { if (_ro && _roSeen.delete(el)) _ro.unobserve(el); }
function _roSweep() { for (const el of [..._roSeen]) if (!el.isConnected) _roDrop(el); }
const _soon = new Set(); let _soonRaf = 0;
function _linesSoon(h) { _soon.add(h); if (!_soonRaf) _soonRaf = requestAnimationFrame(() => { _soonRaf = 0; const a = [..._soon]; _soon.clear(); a.forEach((x) => x.isConnected && frameGridLinesSync(x, true)); }); }
/** 층을 모델대로 «정확히 하나» 그린다(선 없으면 층 0). fromRo = 크기 바뀜에서 왔다(관찰 다시 안 건다). */
export function frameGridLinesSync(host, fromRo) {
  if (!isFrameGridHost(host)) return;
  const layers = [...host.children].filter(isGridLinesLayer);
  const rects = frameGridLineRects(host);
  if (!readFrameGridLines(host)) { layers.forEach((l) => l.remove()); _roDrop(host); [...host.children].forEach(_roDrop); return; }
  let L = layers[0]; layers.slice(1).forEach((l) => l.remove());
  if (!L) { L = document.createElement('div'); L.className = 'fg-lines'; L.setAttribute('aria-hidden', 'true'); L.contentEditable = 'false'; host.appendChild(L); }
  L.style.cssText = 'position:absolute;inset:0;pointer-events:none;z-index:2;'; // 선 조각마다 none — .frame-block.selected * { auto } 가 상속을 깨고 칸을 덮는다(NEWGRID-CELL-SELECT-LOST-01)
  const html = rects.map((r) => r.kind === 'rule'
    ? `<i style="position:absolute;pointer-events:none;left:${r.x}px;top:${r.y}px;width:${r.w}px;height:${r.h}px;background:${r.color};"></i>`
    : `<i style="position:absolute;pointer-events:none;left:${r.x}px;top:${r.y}px;width:${r.w}px;height:${r.h}px;box-sizing:border-box;border-style:${r.style};border-color:${r.color};border-width:${r.sides.map((s) => (s ? r.bw : 0) + 'px').join(' ')};"></i>`).join('');
  if (L.innerHTML !== html) L.innerHTML = html;
  if (_ro && !fromRo) { _roWatch(host); g_cells(host).forEach(_roWatch); }
}
const g_cells = (host) => [...host.children].filter(isFrameGridCell);
/* 붙여넣기·템플릿·⌘D·MCP 등 «그리드가 새로 들어오는» 모든 입구 — 모델(data-grid-lines)은 실려 오고 층은 안 실려 온다(파생) ⇒ 들어온 호스트를 한 자리에서 다시 그린다 */
if (typeof MutationObserver !== 'undefined' && typeof document !== 'undefined') {
  const _mo = new MutationObserver((ms) => {
    for (const m of ms) for (const n of m.addedNodes) {
      if (n.nodeType !== 1 || isGridLinesLayer(n)) continue;
      if (n.matches?.('.frame-block[data-layout="grid"][data-grid-lines]')) frameGridLinesSync(n);
      n.querySelectorAll?.('.frame-block[data-layout="grid"][data-grid-lines]').forEach((h) => frameGridLinesSync(h));
    }
  });
  const _arm = () => { const c = document.getElementById('canvas'); if (c) _mo.observe(c, { childList: true, subtree: true }); };
  if (document.getElementById('canvas')) _arm(); else document.addEventListener('DOMContentLoaded', _arm, { once: true });
}
/** 칸 선 층을 뺀 outerHTML — 복사 묶음용(층은 파생 · 붙인 뒤 위 관찰자가 다시 그린다). 층 없으면 그대로. */
export function frameGridHtmlSansLines(el) {
  if (!el.querySelector('.fg-lines')) return el.outerHTML;
  const c = el.cloneNode(true); c.querySelectorAll('.fg-lines').forEach((x) => { if (isGridLinesLayer(x)) x.remove(); }); return c.outerHTML;
}
export function frameGridLinesSyncAll(root) { _roSweep(); (root || document).querySelectorAll('.frame-block[data-layout="grid"]').forEach((h) => { if (h.dataset.gridLines || h.querySelector(':scope > .fg-lines')) frameGridLinesSync(h); }); }

/** 합친 칸 목록을 검사해 «쓸 수 있는 것만» 돌려준다 — 범위 밖은 자르고, 1×1·겹침은 버린다(옛 gridMerges 와 같은 규칙). */
function _cleanMerges(merges, R, C) {
  const out = [];
  const hit = (a, b) => a.r < b.r + b.rs && b.r < a.r + a.rs && a.c < b.c + b.cs && b.c < a.c + a.cs;
  for (const m of Array.isArray(merges) ? merges : []) {
    if (!m || ![m.r, m.c, m.rs, m.cs].every(Number.isInteger) || m.r < 0 || m.c < 0 || m.rs < 1 || m.cs < 1 || m.r >= R || m.c >= C) continue;
    const g = { r: m.r, c: m.c, rs: Math.min(m.rs, R - m.r), cs: Math.min(m.cs, C - m.c) };
    if (g.rs * g.cs < 2 || out.some(o => hit(o, g))) continue;
    out.push(g);
  }
  return out;
}

function _makeCell(r, c, rs, cs, opts) {
  const cell = makeFrameBlock({ fullWidth: true, bg: opts.cellBg || 'transparent' });
  cell.dataset.gridCell = 'true';
  Object.assign(cell.dataset, { gr: String(r), gc: String(c), grs: String(rs), gcs: String(cs) });
  cell.dataset.layerName = `칸 ${r + 1}·${c + 1}`;
  const p = Math.max(0, Math.min(200, Number(opts.cellPad) || 0));
  if (p) { cell.dataset.padY = String(p); cell.dataset.padX = String(p); cell.style.padding = p + 'px'; }
  return cell;
}

/* [+] 새 행 = 직전 행 통째(옛 grid-block.js gridResizeTo t5-15 · 현빈 12690) — 높이(px 면 그 값 · auto 면 그려진 높이 · 최소 FRAME_GRID_CELL_MIN_H)
 *  + 칸마다 바로 위 칸 꾸밈(인라인 style · dataset 중 자리 키 뺀 것) · 칸 안 블럭은 안 베낌. 바꾸기 «전»에 재고 copy() 는 새 칸이 선 «뒤»에. */
const _CELL_PLACE_KEYS = new Set(['gridCell', 'gr', 'gc', 'grs', 'gcs', 'layerName']);
function _newRowSeed(host, g, R) {
  const last = g.rows.length - 1;
  if (R <= g.rows.length) return { track: 'auto', copy() {} };
  const m = TRACK_RE.exec(g.rows[last]);
  const h = m ? Number(m[1]) : (_px(getComputedStyle(host).gridTemplateRows)[last] || 0);
  return {
    track: `${Math.max(FRAME_GRID_CELL_MIN_H, Math.round(h))}px`,
    copy() {
      for (const k of host.children) {
        if (!isFrameGridCell(k) || +k.dataset.gr <= last) continue;
        const src = g.cells.find(o => o.el.isConnected && o.r <= last && last < o.r + o.rs && o.c <= +k.dataset.gc && +k.dataset.gc < o.c + o.cs);
        if (src) _seedCell(k, src.el);
      }
    },
  };
}
/* 새 칸 = 이웃 옛 칸 꾸밈(인라인 style · 자리 뺀 dataset · 딸린 클래스) — 새 행(_newRowSeed.copy) · 새 열(_newColCopy) 한 몸 */
function _seedCell(k, src) {
  k.style.cssText = src.style.cssText;
  for (const [key, v] of Object.entries(src.dataset)) if (!_CELL_PLACE_KEYS.has(key)) k.dataset[key] = v;
  _copyCellDeco(k, src);   // T5-05(네갭 ①) — 패널 피커 길도 딸린 클래스(sec-bg-empty · has-bg-opacity) 같이 · dataset 은 위 줄이 이미 다 베낌
}
/* #313(갈래 D) — 피커·열 수 칸으로 늘린 새 «열» 칸 = 같은 행 옛 맨 끝 열 칸 꾸밈(새 행 _newRowSeed 와 같은 뜻 · 옛: ensureFrameGridCells 맨 칸)
   src = 지금 DOM 의 그 자리 칸 — 새 행 ∩ 새 열 모서리 칸도 seed.copy 가 먼저 꾸민 같은 행 끝 열 칸을 따름(지디 판 · «늘린 칸 = 옆 꼴») */
function _newColCopy(host, g, C) {
  const lc = g.cols.length - 1;
  if (C <= g.cols.length) return;
  const cells = [...host.children].filter(isFrameGridCell);
  const at = (o, r) => +o.dataset.gc <= lc && lc < +o.dataset.gc + (+o.dataset.gcs || 1) && +o.dataset.gr <= r && r < +o.dataset.gr + (+o.dataset.grs || 1);
  for (const k of cells) {
    if (+k.dataset.gc <= lc) continue;
    const src = cells.find(o => at(o, +k.dataset.gr));
    if (src) _seedCell(k, src);
  }
}

/**
 * 새 그리드 호스트(DOM 에 안 붙임). opts:
 *   cols: 열 수 | track 배열(숫자=fr · 'Nfr' · 'Npx') · rows: 행 수 | track 배열('auto' · 숫자=px · 'Npx')
 *   colGap · rowGap(0~200) · merges [{r,c,rs,cs}] · cellPad(칸 안쪽 여백 px) · cellBg · bg(호스트 바탕, 기본 투명)
 * 잘못된 크기는 던진다(조용히 고치지 않는다).
 */
export function makeFrameGrid(opts = {}) {
  const colIn = Array.isArray(opts.cols) ? opts.cols : Array.from({ length: Number.isInteger(opts.cols) ? opts.cols : 2 }, () => 1);
  const rowIn = Array.isArray(opts.rows) ? opts.rows : Array.from({ length: Number.isInteger(opts.rows) ? opts.rows : 1 }, () => 'auto');
  const cols = colIn.map(_colTrack), rows = rowIn.map(_rowTrack);
  if (!cols.length || cols.length > FRAME_GRID_MAX || cols.includes(null)) throw new Error(`frame-grid: cols must be 1~${FRAME_GRID_MAX} tracks (fr|px)`);
  if (!rows.length || rows.length > FRAME_GRID_MAX || rows.includes(null)) throw new Error(`frame-grid: rows must be 1~${FRAME_GRID_MAX} tracks (auto|px)`);
  const R = rows.length, C = cols.length;
  const host = makeFrameBlock({ fullWidth: true, bg: opts.bg || 'transparent' });
  host.dataset.layout = 'grid';
  host.dataset.layerName = 'Grid';   // 현빈 13111 90 — 영문 꼴(칸 = A•1) · 옛 문서 저장 이름 '그리드' 는 손 0
  host.dataset.gridCols = JSON.stringify(cols.map(s => ({ s })));
  host.dataset.gridRows = JSON.stringify(rows.map(s => ({ s })));
  host.dataset.gridColGap = String(_gap(opts.colGap));
  host.dataset.gridRowGap = String(_gap(opts.rowGap));
  const merges = _cleanMerges(opts.merges, R, C);
  const covered = (r, c) => merges.some(m => r >= m.r && r < m.r + m.rs && c >= m.c && c < m.c + m.cs && !(r === m.r && c === m.c));
  for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
    if (covered(r, c)) continue;
    const m = merges.find(o => o.r === r && o.c === c);
    host.appendChild(_makeCell(r, c, m ? m.rs : 1, m ? m.cs : 1, opts));
  }
  return applyFrameGrid(host);
}

/** 빠진 칸(어느 칸의 span 에도 안 덮인 자리)을 빈 칸 프레임으로 세운다. 세운 수를 돌려준다. 칸 안 내용·있는 칸은 안 만진다.
 *  ★까닭(P2 ① U3) — 칸이 다 빠진 호스트는 넣기가 호스트 직속으로 가 «없는 칸»을 만들었다. 칸을 지우는 문은 막았지만(H7a·U1·U2)
 *    옛 저장본·모르는 길로 빠진 상태가 올 수 있다 ⇒ 넣기 직전에 메운다(사용자 동작 안에서 · ⌘Z 는 그 넣기와 한 칸). */
export function ensureFrameGridCells(host) {
  if (!isFrameGridHost(host)) return 0;
  const g = readFrameGrid(host);
  const R = g.rows.length, C = g.cols.length;
  const cover = (r, c) => g.cells.some(k => r >= k.r && r < k.r + k.rs && c >= k.c && c < k.c + k.cs);
  let n = 0;
  for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
    if (cover(r, c)) continue;
    const cell = _makeCell(r, c, 1, 1, {});
    /* 현빈 13038 86 — 같은 행 왼쪽 이웃 칸의 세로 정렬을 이어받음(새 그리드 = 가운데 · 옛 문서 = 이웃에 값 없음 → 손 0) */
    const nb = g.cells.find((k) => k.r <= r && r < k.r + k.rs && k.c + k.cs === c)?.el;
    if (nb?.dataset.justifyContent) { cell.style.justifyContent = nb.dataset.justifyContent; cell.dataset.justifyContent = nb.dataset.justifyContent; }
    host.appendChild(cell); g.cells.push({ el: cell, r, c, rs: 1, cs: 1 }); n++;
    window.bindFrameDropZone?.(cell);
  }
  if (n) { applyFrameGrid(host); window.buildLayerPanel?.(); }
  return n;
}

/** 열·행 수 바꾸기(패널 숫자 칸 · P2 ②). 늘리면 새 track(열 = 지금 fr 열 평균 · fr 열 없으면 1fr(12895 ③ⓐ) · 행 = 직전 행(12690)) + 빈 칸 · 줄이면 밖으로 나간 칸을 뺀다(합친 칸은 안으로 줄임).
 *  옛 그리드와 같은 규약: 잘려 나간 칸의 내용은 지워지고 ⌘Z 가 되돌린다(부르는 쪽이 바꾸기 «전·뒤»를 찍는다).
 *  반환 = { ok, removed: 뺀 칸 수, lost: 내용이 있던 칸 수 } · 범위 밖이면 { ok:false }. */
/* 12895 ③ 지디 리뷰(ff34bcfc1) — fr 숫자는 소수 넷째(둘째면 1200px 짝 끌기가 ≈6px 계단) · 바닥 FR_EPS(0fr·음수 = _colTrack 거절 → 열 빠지고 뒤 칸 밀림) */
const FR_EPS = 0.0001;
const _r4 = (v) => Math.round(v * 10000) / 10000;
export function frameGridResize(host, nCols, nRows) {
  if (!isFrameGridHost(host)) return { ok: false };
  const C = Number(nCols), R = Number(nRows);
  if (![C, R].every(n => Number.isInteger(n) && n >= 1 && n <= FRAME_GRID_MAX)) return { ok: false };
  const g = readFrameGrid(host);
  const seed = _newRowSeed(host, g, R);   // [+] 새 행 = 직전 행 높이·칸 꾸밈(12690)
  /* 12895 ③ⓐ — 새 열 = 옛 fr 열 평균(옛 끌기가 남긴 357.97fr 334.03fr 꼴에 '1fr' 를 붙이면 새 열 ≈ 1px) · 넣을 때만 · 옛 열 글자 손 0 */
  const frs = g.cols.filter((x) => x.endsWith('fr')).map(parseFloat);
  const newCol = frs.length ? `${Math.max(FR_EPS, _r4(frs.reduce((a, b) => a + b, 0) / frs.length))}fr` : '1fr';   // 바닥 = 0fr 은 _colTrack 이 못 읽어 열이 빠진다(지디 리뷰 ff34bcfc1 ②)
  const cols = g.cols.slice(0, C); while (cols.length < C) cols.push(newCol);
  const rows = g.rows.slice(0, R); while (rows.length < R) rows.push(seed.track);
  host.dataset.gridCols = JSON.stringify(cols.map(s => ({ s })));
  host.dataset.gridRows = JSON.stringify(rows.map(s => ({ s })));
  let removed = 0, lost = 0;
  for (const k of g.cells) {
    if (k.r >= R || k.c >= C) { removed++; if (k.el.children.length) lost++; k.el.remove(); continue; }
    if (k.r + k.rs > R) k.el.dataset.grs = String(R - k.r);
    if (k.c + k.cs > C) k.el.dataset.gcs = String(C - k.c);
  }
  ensureFrameGridCells(host);
  seed.copy(); _newColCopy(host, g, C);
  _settleCells(host); applyFrameGrid(host);
  window.cardListFillEmpty?.(host); window.cardListFit?.(host);   // 0.9.16 카드 목록 — 새 카드 = 앞 카드 내용 · 그림 비율 다시 맞춤(카드 목록 아니면 손 0)
  window.buildLayerPanel?.();
  window.scheduleAutoSave?.();
  return { ok: true, removed, lost };
}

/** 열/행 간격(0~200 · 옛 그리드 GRID_GAP_MAX 와 같은 위). 반환 = 넣은 값. */
export function frameGridSetGap(host, axis, v) {
  if (!isFrameGridHost(host)) return null;
  const n = _gap(v);
  host.dataset[axis === 'row' ? 'gridRowGap' : 'gridColGap'] = String(n);
  _settleCells(host); applyFrameGrid(host);
  window.scheduleAutoSave?.();
  return n;
}

/** 열 비율 «1:2:1»(옛 그리드 grd-col-ratio 와 같은 글꼴) — 열 수와 같고 모두 양수일 때만 fr track 으로 쓴다. 반환 = 썼으면 true. */
export function frameGridSetColRatio(host, text) {
  if (!isFrameGridHost(host)) return false;
  const parts = String(text ?? '').split(':').map(t => t.trim());
  const n = parts.map(Number);
  if (n.length !== readFrameGrid(host).cols.length || !n.every(v => Number.isFinite(v) && v > 0)) return false;
  host.dataset.gridCols = JSON.stringify(n.map(v => ({ s: `${v}fr` })));
  _settleCells(host); applyFrameGrid(host);
  window.cardListFit?.(host);   // 0.9.16 카드 목록 — 열 폭이 바뀌면 그림 비율 다시 맞춤
  window.scheduleAutoSave?.();
  return true;
}

export const FRAME_GRID_ROW_H_MAX = 3000;   // 행 최소 높이 상한(옛 그리드 상한과 다른 이름·수 — 그쪽 «리터럴 검사»(grid-callsite-ssot)를 안 건드린다)
/** 행 높이 — '' · 'auto' = auto · 0~3000 숫자 = 최소 px(옛 그리드와 같은 뜻 · 내용이 크면 자란다). 반환 = 쓴 track | null. */
export function frameGridSetRowHeight(host, r, v) {
  if (!isFrameGridHost(host)) return null;
  const rows = readFrameGrid(host).rows;
  if (!Number.isInteger(r) || r < 0 || r >= rows.length) return null;
  const raw = String(v ?? '').trim();
  let t;
  if (raw === '' || raw === 'auto') t = 'auto';
  else { const n = Math.round(Number(raw)); if (!Number.isFinite(n) || n < 0 || n > FRAME_GRID_ROW_H_MAX) return null; t = `${n}px`; }
  rows[r] = t;
  host.dataset.gridRows = JSON.stringify(rows.map(s => ({ s })));
  _settleCells(host); applyFrameGrid(host);
  window.scheduleAutoSave?.();
  return t;
}

/* #316 — 행마다 내용 최소 높이(px): 행 track 을 잠깐 다 auto · 호스트 min-height 0 으로 두고 그려진 track 을 잼(경계 끌기 rowFloor 와 같은 잼 · 되돌림) */
function _rowContentMins(host, n) {
  const tpl = host.style.gridTemplateRows, mh = host.style.getPropertyValue('min-height'), mp = host.style.getPropertyPriority('min-height');
  /* f8 H2(지디 261223 ⓐ) — data-height 호스트 = CSS min-height: attr() !important 라 인라인 '0px' 이 짐 → 늘어난 몫까지 «내용 최소»로 잼(138/238 → 바닥 188) · important 로 풂 */
  host.style.gridTemplateRows = Array(n).fill('auto').join(' '); host.style.setProperty('min-height', '0px', 'important');
  const v = _px(getComputedStyle(host).gridTemplateRows);
  host.style.gridTemplateRows = tpl; host.style.setProperty('min-height', mh, mp);
  return v;
}
/** 크기 손잡이(대조표 #1 · overlay-handles.js) — 쥔 때 그려진 행 높이 rows0(px)를 합이 +dH 가 되게 비례로 px track 에 쓴다(행마다 칸 최소 높이~상한).
 *  호스트 height 는 안 쓴다 — 높이는 행이 정한다(update_frame_block 거절과 같은 뜻). ⌘Z 는 부르는 쪽(손잡이 arm·pushHistory). */
/*  mode = 높이 나눔 갈래 한 곳(지디 261223) — 'ratio'(기본 · 비례) | 행 번호 n(그 행 하나가 dH 를 다 먹고 나머지 행 그대로 = 카드 «그림 칸이 먹음» 자리 · 부르는 쪽 아직 0)
 *  shortcut: n 갈래는 그 행 바닥에서 멈춤(남은 몫을 다른 행에 안 넘김) — 카드가 쓰기로 정해지면 그때 넘김 규칙. */
export function frameGridScaleRows(host, rows0, dH, mode = 'ratio') {
  if (!isFrameGridHost(host) || !Array.isArray(rows0) || rows0.length !== readFrameGrid(host).rows.length) return null;
  const sum = rows0.reduce((a, b) => a + b, 0);
  /* T5-01 #275 — 바닥 = min(칸 최소, 그 행 쥔 때 값): 쥔 때 이미 최소보다 낮던 행(옛 문서 21px 등)이 첫 끌기에 최소로 뛰지 않고 비율대로만 */
  let lo = rows0.map((t) => Math.min(FRAME_GRID_CELL_MIN_H, Math.round(t)));
  /* #316(갈래 D) — 줄일 때 행 바닥 = 그 행 내용 최소(track 은 minmax(px, auto) 라 내용보다 낮게 써도 안 줆) · 쥔 때 값은 안 넘음 */
  if (dH < 0) { const cm = _rowContentMins(host, rows0.length); lo = lo.map((l, i) => Math.min(Math.round(rows0[i]), Math.max(l, cm[i] || 0))); }
  if (Number.isInteger(mode) && mode >= 0 && mode < rows0.length) {
    const rows = rows0.map((t, i) => `${Math.min(FRAME_GRID_ROW_H_MAX, i === mode ? Math.max(lo[i], Math.round(t + dH)) : Math.round(t))}px`);
    host.dataset.gridRows = JSON.stringify(rows.map(s => ({ s })));
    _settleCells(host); applyFrameGrid(host);
    return rows;
  }
  /* 비례 · 바닥에 닿은 행은 바닥에 묶고 남은 몫을 나머지 행이 비례로(합 = 쥔 합 + dH · 다 묶이면 바닥 합) — #316 «끈 만큼 줆» */
  const T = Math.max(0, sum + dH), fixed = new Set();
  let f = 1;
  for (let n = 0; n <= rows0.length; n++) {
    let fs = 0, fx = 0;
    rows0.forEach((t, i) => { if (fixed.has(i)) fx += lo[i]; else fs += t; });
    f = fs > 0 ? Math.max(0, T - fx) / fs : 1;
    const hit = rows0.map((t, i) => (!fixed.has(i) && t * f < lo[i] ? i : -1)).filter((i) => i >= 0);
    if (!hit.length) break;
    hit.forEach((i) => fixed.add(i));
  }
  const rows = rows0.map((t, i) => `${Math.min(FRAME_GRID_ROW_H_MAX, fixed.has(i) ? lo[i] : Math.max(lo[i], Math.round(t * f)))}px`);
  host.dataset.gridRows = JSON.stringify(rows.map(s => ({ s })));
  _settleCells(host); applyFrameGrid(host);
  return rows;
}

/** 칸 합치기 — 범위(r0,c0)~(r1,c1)를 걸친 합친 칸까지 «통째로» 덮게 넓힌 뒤 왼쪽 위 칸이 span 을 갖고 나머지 칸은 빠진다(내용째 · 옛 그리드 엑셀 규약).
 *  반환 = { ok, anchor, lost: 내용이 있던 빠진 칸 수 } | { ok:false }. ⌘Z 는 부르는 쪽(패널)이 «전·뒤»를 찍는다. */
export function frameGridMerge(host, r0, c0, r1, c1) {
  if (!isFrameGridHost(host)) return { ok: false };
  if (host.classList.contains('cardlist-block')) return { ok: false };   // 0.9.16 카드 목록 = 카드 한 장 = 칸 하나(합치면 카드 번호·순서 끌기가 막힘 · 설계 v3 ①)
  const g0 = readFrameGrid(host), R = g0.rows.length, C = g0.cols.length;
  const box = { r0: Math.min(r0, r1), c0: Math.min(c0, c1), r1: Math.max(r0, r1), c1: Math.max(c0, c1) };
  if (box.r0 < 0 || box.c0 < 0 || box.r1 >= R || box.c1 >= C || (box.r0 === box.r1 && box.c0 === box.c1)) return { ok: false };
  const hits = (k) => k.r <= box.r1 && box.r0 < k.r + k.rs && k.c <= box.c1 && box.c0 < k.c + k.cs;
  for (let grew = true; grew;) {
    grew = false;
    for (const k of g0.cells) {
      if (!hits(k)) continue;
      const n = { r0: Math.min(box.r0, k.r), c0: Math.min(box.c0, k.c), r1: Math.max(box.r1, k.r + k.rs - 1), c1: Math.max(box.c1, k.c + k.cs - 1) };
      if (n.r0 !== box.r0 || n.c0 !== box.c0 || n.r1 !== box.r1 || n.c1 !== box.c1) { Object.assign(box, n); grew = true; }
    }
  }
  ensureFrameGridCells(host);   // 빠진 자리가 있으면 앵커가 없을 수 있다 — 먼저 메운다
  const g = readFrameGrid(host);
  const anchor = g.cells.find(k => k.r === box.r0 && k.c === box.c0);
  if (!anchor) return { ok: false };
  let lost = 0;
  for (const k of g.cells) {
    if (k === anchor || !hits(k)) continue;
    if (k.el.children.length) lost++;
    k.el.remove();
  }
  anchor.el.dataset.grs = String(box.r1 - box.r0 + 1);
  anchor.el.dataset.gcs = String(box.c1 - box.c0 + 1);
  _settleCells(host); applyFrameGrid(host);
  window.buildLayerPanel?.();
  window.scheduleAutoSave?.();
  return { ok: true, anchor: anchor.el, lost };
}

/** 칸 풀기 — span 을 1×1 로 · 비는 자리는 빈 칸으로 다시(내용은 앵커에 그대로). 반환 = 풀었으면 true. */
export function frameGridUnmerge(cell) {
  if (!isFrameGridCell(cell)) return false;
  if (cell.dataset.grs === '1' && cell.dataset.gcs === '1') return false;
  cell.dataset.grs = '1'; cell.dataset.gcs = '1';
  const host = cell.parentElement;
  ensureFrameGridCells(host);
  _settleCells(host); applyFrameGrid(host);
  window.buildLayerPanel?.();
  window.scheduleAutoSave?.();
  return true;
}

/* ══ 행·열 옮기기·지우기(P2 B4a · 옛 그리드 moveGridRow/Col · removeGridRow/Col 과 같은 뜻) ══ */
const _AUTO_NAME = /^(칸 \d+·\d+|[A-Z]+•\d+)$/;   // 지디 99 ⓐⓓ — 옛 «칸 r·c» + 새 «A•1» 둘 다 자동 이름(박혀 저장된 것도 읽을 때 지금 자리로 다시 매김 · 옛 문서 다시 쓰기 0)
/* 현빈 13168 106 ③ — [+] 로 생긴 끝 행(열)이 바로 앞 행(열)을 베낌: 행 = track 높이 + 칸 꾸밈 · 열 = 칸 꾸밈(열 너비는 ③ 평균 규칙 그대로) · 칸 안 내용도 베낌(옛 그리드 [+] 와 같게 · 지디 106)
   꾸밈 = 칸 인라인 꾸밈 style + 같은 뜻 dataset(배경·패딩·모서리·정렬·테두리) · 합친 칸(span)은 건너뜀 */
const _CELL_DECO_CSS = ['background', 'backgroundColor', 'backgroundImage', 'backgroundSize', 'backgroundPosition', 'backgroundRepeat', 'paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft', 'borderRadius', 'justifyContent', 'alignItems', 'borderTop', 'borderRight', 'borderBottom', 'borderLeft'];
const _CELL_DECO_DS = ['bg', 'bgOpacity', 'bgImg', 'bgImgEmpty', 'bgSize', 'bgPos', 'borderStyle', 'justifyContent', 'alignItems', 'radius', 'padding', 'paddingX', 'paddingY', 'border', 'borderColor', 'borderWidth', 'checkerTone'];   // checkerTone = T5-05 네갭 ② 열 ＋ 다크 체크 톤
/* T5-15628-05(지디 판 · 네갭 리뷰) — 칸 꾸밈 베끼기 한 곳: dataset(_CELL_DECO_DS · src 에 없으면 지움) + 딸린 클래스·변수(has-bg-opacity · --frame-bg-opacity · sec-bg-empty)
   부르는 자 = _copyPrevTrack([+]) · _seedCell ← _newRowSeed.copy·_newColCopy(패널 그리드 피커·열 수 칸 = frameGridResize) · 저장 키 무변(클래스는 열 때 save-load.js 가 dataset 에서 다시 세우는 것과 같은 값)
   미카사 121 X3 — 배경 불투명 칸은 CSS 변수 + has-bg-opacity 클래스 + dataset.bgOpacity 로 ::before 가 그림(save-load.js 열기 복원 꼴) → 셋 다 베껴야 새 칸이 바로 칠해짐(수지 판36 X3c 고침 전 빨강 증명)
   체크 무늬 = 클래스가 그림(css/editor-blocks.css .frame-block.sec-bg-empty) · dataset.bgImgEmpty 만 베끼면 새 칸 무늬 0(현빈 279) · 켜는 쪽 prop-frame.js 와 같이 둘 다 */
/* 딸린 클래스·변수만(T5-05b #303 — ⌘C/⌘V 붙이기도 함께 씀) · 읽기 = 칸 → 값 · 쓰기 = 값 → 칸 */
const _cellDecoCls = (el) => ({ op: el.style.getPropertyValue('--frame-bg-opacity'), hasOp: el.classList.contains('has-bg-opacity'), empty: el.classList.contains('sec-bg-empty') });
function _setCellDecoCls(dst, c) {
  dst.style.setProperty('--frame-bg-opacity', c.op); dst.classList.toggle('has-bg-opacity', c.hasOp); if (dst.classList.contains('has-bg-opacity')) window.syncFrameBgVars?.(dst);
  dst.classList.toggle('sec-bg-empty', c.empty);
}
const _BG_CSS = ['background', 'backgroundColor', 'backgroundImage', 'backgroundSize', 'backgroundPosition', 'backgroundRepeat'], _BG_DS = ['bg', 'bgOpacity', 'bgImg', 'bgImgEmpty', 'bgSize', 'bgPos', 'bgRepeat', 'checkerTone'];   // #245 ② 배경만(꾸밈 중 칠 · 그림 · 체커)
const _bgSeeThrough = (el) =>   /* 키 없음·투명·α0 · 그림·체커·그라데이션 0 */
   !el.dataset.bgImg && el.dataset.bgImgEmpty !== '1' && !/gradient/i.test(el.dataset.bg || '') && /^(transparent|rgba\([^)]*,\s*0\))?$/i.test((el.dataset.bg || el.style.backgroundColor || 'transparent').trim());
function _copyCellDeco(dst, src) {
  _CELL_DECO_DS.forEach((k) => { if (src.dataset[k] != null) dst.dataset[k] = src.dataset[k]; else delete dst.dataset[k]; });
  _setCellDecoCls(dst, _cellDecoCls(src));
}
function _copyPrevTrack(host, axis) {
  const g = readFrameGrid(host), row = axis === 'row', n = row ? g.rows.length : g.cols.length;
  if (n < 2) return;
  const last = n - 1, prev = n - 2;
  if (row) { const rows = g.rows.slice(); rows[last] = rows[prev]; host.dataset.gridRows = JSON.stringify(rows.map((s) => ({ s }))); }
  /* 152행 NEWGRID-ADD-ROW-INHERIT-01 — 앞 줄이 가로로 합친 칸(행 [+] 면 cs>1 · 열 [+] 면 rs>1)이면 새 줄 그 자리도 같은 폭으로 합침(새 줄 칸은 비어 있음 = 잃음 0) · 그 뒤 앵커끼리 베낌 */
  g.cells.filter((k) => (row ? k.r === prev && k.rs === 1 && k.cs > 1 : k.c === prev && k.cs === 1 && k.rs > 1))
    .forEach((k) => (row ? frameGridMerge(host, last, k.c, last, k.c + k.cs - 1) : frameGridMerge(host, k.r, last, k.r + k.rs - 1, last)));
  const g2 = readFrameGrid(host);
  const at = (r, c) => g2.cells.find((k) => k.r === r && k.c === c && (row ? k.rs === 1 : k.cs === 1))?.el;
  const m = row ? g.cols.length : g.rows.length;
  for (let i = 0; i < m; i++) {
    const src = row ? at(prev, i) : at(i, prev), dst = row ? at(last, i) : at(i, last);
    if (!src || !dst) continue;
    _CELL_DECO_CSS.forEach((k) => { dst.style[k] = src.style[k]; });
    _copyCellDeco(dst, src);   /* dataset + 딸린 클래스(위 도우미) · ⚠️3fed55913 커밋 글의 까닭(«'background' 줄임말이 낱 값 칸을 '' 로 읽어 화면 0»)은 판36 X3b(인라인 낱 값 칸)가 고침 전에도 초록이라 안 섬 → X3b = 지킴 · 위 목록의 낱 값 키는 해 없는 덧(대성 261208) */
    /* 지디 106 X3 확인 — 옛 그리드 [+] 는 내용까지 베낌(grid-block.js:4139-4144 copyCell(…, false) = 꾸밈 + lines · :4184-4189 새 행 = 직전 행 칸) → 칸 안 블럭도 베낌 · id 는 붙이기와 같은 _freshId(:590) */
    if (!dst.children.length) [...src.children].forEach((ch) => { const cl = ch.cloneNode(true); if (cl.id) cl.id = _freshId(cl.id); cl.querySelectorAll('[id]').forEach((e) => { e.id = _freshId(e.id); }); dst.appendChild(cl); });
    /* 베낀 블럭 묶기 — 붙이기(frameGridPasteCells)와 같은 꼴 · ⛔rebindAll 금지(이력을 처음부터 다시 세워 ⌘Z 가 못 되돌림) */
    dst.querySelectorAll(window.SECTION_BLOCK_TYPE_SEL || '.text-block, .asset-block, .gap-block').forEach((b) => { b._blockBound = false; window.bindBlock?.(b); });
    dst.querySelectorAll('.frame-block').forEach((f) => { f._subSecBound = false; window.bindFrameDropZone?.(f); });
  }
  applyFrameGrid(host);
}
/* 현빈 13236 104·105 NEWGRID-BLOCK-BG-WRAP-01(ds /tmp/ds-105-wrap.md) — 새 그리드 «블럭 배경» = 바깥 프레임(stack · data-grid-bbg="1")이 그리드(+ 밑 블럭)를 감쌈
   Fill·Padding·Appearance·Effects·Stroke = 그 프레임의 보통 프레임 패널 · 좌우 Padding = 풀블리드 꼴(drag-utils.js applyBlockFullBleed 세 줄 · 칸 폭 옛과 같음)
   저장: 좌우 여백 = 섹션 패딩이면 기존 data-full-bleed(+fbMaxW)만 · 다르면 새 키 data-bleed-x 하나 ★저장 구조 바뀜 → 지디 독립 적대 리뷰 */
export const FRAME_GRID_BBG_DEFAULT = '#F5F5F5';
export const isGridBbgWrap = (el) => !!(el && el.dataset && el.dataset.gridBbg === '1');
/** 켤 수 없는 까닭(없으면 '') — 지디 105 리뷰 ⑦: G19 감싸기 안(두 겹 → 「옛 그리드로」 고아) · 자유 배치/absolute(감싼 틀 높이 0) */
export function frameGridBlockBgBlocked(host) {
  const p = host && host.parentElement;
  if (!p || isGridBbgWrap(p)) return '';
  if (p.dataset.gfWrap !== undefined) return window.dstdApply?.FAMILY?.frame ? "Can't add a block background inside a frame converted from an old grid" : '옛 그리드에서 바꾼 «밑 블럭 감싼 틀» 안이라 블럭 배경을 켤 수 없어요';
  if (host.style.position === 'absolute' || p.dataset.freeLayout === 'true') return window.dstdApply?.FAMILY?.frame ? "Can't add a block background to a grid inside a freeform frame" : '자유 배치 프레임 안 그리드는 블럭 배경을 켤 수 없어요';
  return '';
}
/* 좌우 Padding = 풀블리드(칸 폭 옛과 같음) — 섹션 안쪽에 바로 놓였을 때만(프레임·칸 안이면 부모 자름에 잘림 → 안 함)
   기준 = effectiveSectionPadX(패딩 제외 토글·폭 슬라이더·리사이즈·그룹 묶기가 applyBlockFullBleed 로 다시 잴 때와 같은 자 · 지디 105 리뷰)
   padX = 그 값이면 기존 data-full-bleed(+fbMaxW)만 · 다르면 data-bleed-x 하나 · 갈래 바뀌면 다른 쪽 키 걷음 */
export function frameGridBbgBleed(w) {
  if (!isGridBbgWrap(w)) return;
  const padX = parseFloat(w.dataset.padX) || 0;
  const flow = w.parentElement && w.parentElement.classList.contains('section-inner');
  const secPad = flow ? (window.effectiveSectionPadX?.(w) || 0) : -1;
  const host = [...w.children].find(isFrameGridHost);
  const hug = w.style.width === 'min-content' && !!host && host.dataset.width !== undefined && host.dataset.fullBleed !== 'true';   // 5-7 폭 정한 호스트(W 400) = 틀이 그 폭 + 좌우 Padding 을 따라감 · 켤 때만 붙음(옛 문서 틀 손 0) · 호스트가 100%·패딩 제외로 바뀌면 풀림
  const clear = () => { w.style.marginLeft = ''; w.style.marginRight = ''; if (!w.style.width || w.style.width.includes('calc') || (w.style.width === 'min-content' && !hug)) w.style.width = '100%'; if (w.dataset.fbMaxW !== undefined) { w.style.maxWidth = w.dataset.fbMaxW; delete w.dataset.fbMaxW; } };
  delete w.dataset.bleedX; delete w.dataset.fullBleed; clear();
  if (!(padX > 0) || !flow) return;
  if (padX === secPad && !hug) { w.dataset.fullBleed = 'true'; window.applyBlockFullBleed?.(w); return; }
  w.dataset.bleedX = String(padX);
  w.style.marginLeft = `${-padX}px`; w.style.marginRight = `${-padX}px`; if (!hug) w.style.width = `calc(100% + ${padX * 2}px)`;
  w.dataset.fbMaxW = w.style.maxWidth || ''; w.style.maxWidth = 'none';
}
/* #254·#325·#281(지디 판 (가) · 섹션 📌 꼴·뜻) — 새 그리드 호스트·칸 높이 고정 = data-height-pin="true"(섹션과 같은 이름 · 핀 CSS 는 .section-block 만이라 안 샘)
   켬 = 그 상자 data-height(옛 키 · 같은 이름) = 지금 높이 → applyFrameGrid 가 height 로 굳힘 · 넘침 = 그 상자 안에서 자름(css/editor-blocks.css · 섹션 📌 처럼)
   끔 = 표식 걷음 · 호스트는 data-height 를 최소 높이로 남김(섹션 끔이 바닥을 남기듯) · 칸은 data-height 도 걷음(칸은 원래 그 키 없음)
   📌 켠 칸(또는 📌 켠 호스트의 칸)에 에셋을 놓으면 칸 안쪽 높이에 비율 지켜 맞춤(frameGridFitPinned · block-drag dragend) */
export const frameGridPinned = (el) => !!el && el.dataset?.heightPin === 'true';
export function frameGridPinToggle(el) {
  const host = isFrameGridHost(el) ? el : el?.parentElement;
  if (!isFrameGridHost(host)) return false;
  const on = !frameGridPinned(el);
  window.ensureHistoryCheckpoint?.(on ? '높이 고정 전' : '높이 고정 풀기 전');
  if (on) { el.dataset.height = String(Math.round(el.offsetHeight)); el.dataset.heightPin = 'true'; }
  else { delete el.dataset.heightPin; if (el !== host) delete el.dataset.height; }
  applyFrameGrid(host);
  window.pushHistory?.(on ? '높이 고정' : '높이 고정 풀기'); window.scheduleAutoSave?.();
  return on;
}
/** 📌 칸(또는 📌 호스트의 칸) 안 에셋 = 칸 안쪽 높이에 맞춤(비율 그대로 · 줄이기만) · 바꿨으면 true */
export function frameGridFitPinned(block, ratio0 = 0) {   // ratio0 = 끌기 시작 때 너비/높이(칸에 들면 너비만 칸 폭으로 줄어 비율이 먼저 깨짐 → 그 앞 비율로 맞춤)
  const cell = block?.parentElement?.closest?.('[data-grid-cell="true"]'), host = cell?.parentElement;
  if (!cell || !isFrameGridHost(host) || !(frameGridPinned(cell) || frameGridPinned(host)) || !block.classList.contains('asset-block')) return false;
  const w0 = block.offsetWidth, h0 = block.offsetHeight;
  if (!w0 || !h0) return false;
  const d = block.style.display; block.style.display = 'none';
  const cs = getComputedStyle(cell), avail = cell.clientHeight - (parseFloat(cs.paddingTop) || 0) - (parseFloat(cs.paddingBottom) || 0);
  block.style.display = d;
  if (!(avail > 0) || (h0 <= avail + 0.5 && !(ratio0 > 0 && Math.abs(w0 / h0 - ratio0) > 0.01))) return false;   // 안 넘치고 비율도 그대로면 손 0
  const r = ratio0 > 0 ? ratio0 : w0 / h0, cw = cell.clientWidth - (parseFloat(cs.paddingLeft) || 0) - (parseFloat(cs.paddingRight) || 0);
  const h = Math.min(avail, cw > 0 ? cw / r : avail);   // 칸 폭도 안 넘게
  block.style.height = `${h}px`; block.style.width = `${h * r}px`;
  return true;
}
/** 블럭 배경 켬 — 감싼 바깥 프레임을 돌려줌 · 막힌 자리면 null · 이력은 부르는 쪽 */
export function frameGridBlockBg(host) {
  if (!isFrameGridHost(host) || frameGridBlockBgBlocked(host)) return null;
  let w = host.parentElement;
  if (isGridBbgWrap(w)) return w;
  w = window.makeFrameBlock?.({ fullWidth: true, bg: FRAME_GRID_BBG_DEFAULT }); if (!w) return null;
  w.dataset.gridBbg = '1';
  w.dataset.clipContent = 'false';   // 호스트(clipContent false)의 넘친 글을 감싼 틀이 자르지 않게(지디 105 리뷰)
  host.parentElement.insertBefore(w, host); w.appendChild(host);
  /* 13249 ⑩(지디 판) — 사람이 켤 때만 감싼 틀 패딩 30(옛 문서·로드·끄기 손 0 · 이력 = 부르는 쪽 _commit 한 칸) · 좌우 = 프레임 패널 applyPadX 와 같은 풀블리드 꼴(DOM 안에 든 뒤 재야 섹션 패딩이 읽힘) */
  /* 5-7(지디 261214) 켤 때 틀 = 호스트 rect 기준: 폭 정한 호스트 = 그 폭 + 30×2 · 패딩 제외 호스트 = 좌우 패딩을 섹션 패딩과 같게 → 호스트가 그 여백을 뚫어 틀 끝까지(보이는 좌우 0 · 칸 폭 그대로) */
  const padX = host.dataset.fullBleed === 'true' ? (window.effectiveSectionPadX?.(w) || 0) : 30;
  if (host.dataset.width !== undefined && host.dataset.fullBleed !== 'true') { w.style.width = 'min-content'; w.style.alignSelf = host.style.alignSelf; }
  w.dataset.padY = '30'; w.dataset.padX = String(padX); w.style.padding = `30px ${padX}px`; frameGridBbgBleed(w);
  w._subSecBound = false; window.bindFrameDropZone?.(w);
  window.buildLayerPanel?.(); window.scheduleAutoSave?.();
  return w;
}
/* #280·#251(지디 판) — 체크 배경(Fill «Show checker») 켬/끔 한 몸: 대상 «모두» 켜졌으면 끔 아니면 켬 · 칸별 키 bgImgEmpty + 클래스 sec-bg-empty(그림 없을 때만)
   대상 = 패널(머리띠 고름 = 그 행/열 칸들 · 없으면 그 프레임) · 칸 우클릭 메뉴(고른 칸들 / 그 칸) · 이력은 부르는 자 몫. 반환 = 켰으면 true */
export function frameGridSetChecker(targets) {
  const on = targets.length > 0 && targets.every((t) => t.dataset.bgImgEmpty === '1');
  for (const t of targets) { if (on) delete t.dataset.bgImgEmpty; else t.dataset.bgImgEmpty = '1'; t.classList.toggle('sec-bg-empty', !on && !t.dataset.bgImg); }
  return !on;
}
/** 블럭 배경 끔 — 감싼 틀을 걷고 호스트(+ 틀 안에 넣은 밑 블럭, 순서대로)를 그 자리로 · 밑 블럭 없으면 켜기 전 바이트 */
export function frameGridBlockBgOff(host) {
  const w = host && host.parentElement;
  if (!isGridBbgWrap(w)) return false;
  /* 블럭만 꺼냄(ungroupBlock section-drag.js:157 거름과 같은 술어 shape-frame.js isBlockEl/isEmptyShell) — 장식(.sec-bg-clip 배경 층 · 리사이즈 손잡이 · 빈 껍데기)은 틀과 같이 감(지디 105 리뷰 2차) */
  const kids = [...w.children].filter((c) => !c.classList.contains('frame-resize-handle') && !c.classList.contains('sec-bg-clip') && (isBlockEl(c) || !isEmptyShell(c)));
  /* 105 ③ — absolute 자식은 기준 상자가 틀 → 섹션 쪽으로 바뀜 → 꺼내기 «전» 화면 자리를 재 두고 뒤에 left·top 을 그만큼 되민다(ungroupBlock 좌표 옮김과 같은 뜻) */
  const abs = kids.filter((c) => getComputedStyle(c).position === 'absolute').map((c) => ({ c, r: c.getBoundingClientRect() }));
  w.replaceWith(...kids);
  for (const { c, r } of abs) {
    const r2 = c.getBoundingClientRect(), k = c.offsetWidth ? (r2.width / c.offsetWidth) || 1 : 1;
    const dx = Math.round((r.left - r2.left) / k), dy = Math.round((r.top - r2.top) / k);
    if (!dx && !dy) continue;
    c.style.left = `${(parseFloat(c.style.left) || 0) + dx}px`; c.style.top = `${(parseFloat(c.style.top) || 0) + dy}px`;
    if (c.dataset.offsetX !== undefined) c.dataset.offsetX = String((parseFloat(c.dataset.offsetX) || 0) + dx);
    if (c.dataset.offsetY !== undefined) c.dataset.offsetY = String((parseFloat(c.dataset.offsetY) || 0) + dy);
  }
  /* 105 ① — 캔버스로 틀 안에 넣으며 흐름 폭이 px 로 굳은 단위는 끌기 시작 때 폭으로(block-drag.js dragstart 가 _bbgW0 적음)
     shortcut: 이 세션에서 끌어 넣은 단위만(다시 열기·⌘Z 뒤엔 기록 없음 → px 그대로), 넣는 길이 폭 기록을 남기게 되면 그걸로 */
  for (const c of kids) {
    const rec = c._bbgW0; c._bbgW0 = undefined;
    if (rec && !rec.fromWrap && c.style.position !== 'absolute') c.style.width = rec.w;
  }
  window.buildLayerPanel?.(); window.scheduleAutoSave?.();
  return true;
}
/* 레드팀 NEWGRID-RT-F2(지디 261208) — 칸을 더하고 빼고 합치고 푸는 문은 다 끝에 이 한 자리(Resize·Merge·Unmerge·MoveTrack·Reflow·RemoveTrack + 간격·열 비율·행 높이 = 그리드 편집 전부 · srv RF4 «다음 편집 = 열 간격 입력») · 로드 때는 안 부름(D1 · 옛 저장본 굳은 순서는 다음 편집 때 정렬) */
function _settleCells(host) {   // 칸 DOM 순서 = (행, 열) · 자동 이름표 다시 — 레이어·내보내기 순서가 화면과 같게
  const ks = [...host.children].filter(isFrameGridCell).sort((a, b) => (+a.dataset.gr - +b.dataset.gr) || (+a.dataset.gc - +b.dataset.gc));
  ks.forEach((k) => { host.appendChild(k); if (!k.dataset.layerName || _AUTO_NAME.test(k.dataset.layerName)) k.dataset.layerName = `칸 ${+k.dataset.gr + 1}·${+k.dataset.gc + 1}`; });
}
/** 행/열 하나를 from → to 로(삽입 꼴 · 그 track 크기도 따라간다). 합친 칸이 찢어지면 막는다. 반환 = { ok, why? }. */
export function frameGridMoveTrack(host, axis, from, to) {
  if (!isFrameGridHost(host)) return { ok: false };
  const g = readFrameGrid(host), col = axis === 'col';
  const tracks = (col ? g.cols : g.rows).slice(), n = tracks.length;
  if (![from, to].every((v) => Number.isInteger(v) && v >= 0 && v < n) || from === to) return { ok: false };
  const order = [...Array(n).keys()]; const [m] = order.splice(from, 1); order.splice(to, 0, m);   // order[새 자리] = 옛 자리
  const at = new Map(order.map((old, k) => [old, k]));
  const P = col ? 'c' : 'r', S = col ? 'cs' : 'rs';
  const upd = [];
  for (const k of g.cells) {
    const idx = []; for (let j = 0; j < k[S]; j++) idx.push(at.get(k[P] + j));
    idx.sort((a, b) => a - b);
    if (idx.some((v, j) => v !== idx[0] + j)) return { ok: false, why: 'merge' };
    upd.push([k.el, idx[0]]);
  }
  host.dataset[col ? 'gridCols' : 'gridRows'] = JSON.stringify(order.map((old) => ({ s: tracks[old] })));
  upd.forEach(([el, p]) => { el.dataset[col ? 'gc' : 'gr'] = String(p); });
  _settleCells(host); applyFrameGrid(host);
  window.buildLayerPanel?.(); window.scheduleAutoSave?.();
  return { ok: true };
}
/* 현빈 13141 · 지디 100 판정(미카사 Figma 실측) — 레이어 칸 줄 끌기 = 칸들이 «읽는 순서»(왼→오 · 위→아래)로 자리 다시 채움(맞바꿈 아님) · 칸 안 블럭은 칸 따라감
   합친 칸(span)이 있으면 막음(false) · 저장 = 칸 gr·gc 만 바뀜(저장 꼴 같음) · 이름은 99 자동 이름이라 읽을 때 다시 매김 · 이력은 부르는 쪽 한 칸 */
export const frameGridHasMerges = (host) => readFrameGrid(host).cells.some((k) => k.rs > 1 || k.cs > 1);
export function frameGridReflowCells(host, dragCell, refCell, after) {
  if (!isFrameGridHost(host) || frameGridHasMerges(host) || dragCell === refCell) return false;
  const byPos = (a, b) => (+a.dataset.gr - +b.dataset.gr) || (+a.dataset.gc - +b.dataset.gc);
  const cells = [...host.children].filter(isFrameGridCell).sort(byPos);
  if (!cells.includes(dragCell) || !cells.includes(refCell)) return false;
  const pos = cells.map((k) => [k.dataset.gr, k.dataset.gc]);
  const order = cells.filter((k) => k !== dragCell);
  order.splice(order.indexOf(refCell) + (after ? 1 : 0), 0, dragCell);
  order.forEach((k, i) => { k.dataset.gr = pos[i][0]; k.dataset.gc = pos[i][1]; });
  _settleCells(host); applyFrameGrid(host);
  window.scheduleAutoSave?.();
  return true;
}
/** 행/열 i 지우기 — 그 안 칸은 내용째 빠진다(합친 칸은 한 칸 줄어든다). 마지막 하나는 막는다. 반환 = { ok, lost, last? }. */
export function frameGridRemoveTrack(host, axis, i) {
  if (!isFrameGridHost(host)) return { ok: false };
  const g = readFrameGrid(host), col = axis === 'col';
  const tracks = (col ? g.cols : g.rows).slice();
  if (!Number.isInteger(i) || i < 0 || i >= tracks.length) return { ok: false };
  if (tracks.length <= 1) return { ok: false, last: true };
  const P = col ? 'c' : 'r', S = col ? 'cs' : 'rs', PK = col ? 'gc' : 'gr', SK = col ? 'gcs' : 'grs';
  let lost = 0;
  for (const k of g.cells) {
    if (i >= k[P] && i < k[P] + k[S]) {
      if (k[S] > 1) k.el.dataset[SK] = String(k[S] - 1);
      else { if (k.el.children.length) lost++; k.el.remove(); }
    } else if (k[P] > i) k.el.dataset[PK] = String(k[P] - 1);
  }
  tracks.splice(i, 1);
  host.dataset[col ? 'gridCols' : 'gridRows'] = JSON.stringify(tracks.map((t) => ({ s: t })));
  ensureFrameGridCells(host); _settleCells(host); applyFrameGrid(host);
  window.buildLayerPanel?.(); window.scheduleAutoSave?.();
  return { ok: true, lost };
}

/* ══ 칸 범위 복사/붙여넣기(P2 B4b · 옛 t3-04 U2b grdCopyRange/grdPasteRange 와 같은 규약) ══
   복사 = «칸만» 골라져 있고(한 그리드 · 칸 안 고른 것 0) → 그 칸들의 감싸는 사각형을 칸 통째(내용 HTML + 칸 꾸밈)로 담는다.
   «최신» = 복사 순간의 window._internalClipboardTime 을 쥐고, 붙일 때 같을 때만(뒤에 다른 고디터 복사가 있으면 그쪽이 이긴다).
   붙이기 = 칸 «하나»가 골라져 있을 때 그 칸을 왼쪽 위로 · 그리드 밖·합친 칸에 가린 자리는 버리고 알림 · ⌘Z 한 번(체크포인트 + 표본). */
const _DECO_DS = ['bg', 'radius', 'padY', 'padX', 'alignItems', 'justifyContent'];
/* T5-05b #303 — 체크 무늬·톤·배경 불투명: 복사는 늘 키를 담음(없으면 null) · 붙이기는 키가 아예 없으면(undefined = 옛 꾸러미) 손 0 · null 이면 지움 · 클래스는 _setCellDecoCls(cls 없으면 손 0) */
const _DECO_DS_ADD = ['bgImgEmpty', 'checkerTone', 'bgOpacity', 'bgImg', 'bgSize', 'bgPos',   // #314 — 그림 배경 셋 덧(같은 규약)
  'clipContent', 'borderWidth', 'borderStyle', 'borderColor', 'strokeWidthTop', 'strokeWidthRight', 'strokeWidthBottom', 'strokeWidthLeft',   // 0.9.16 B 39 — 자르기·테두리(prop-frame applyBorder · stroke-look 면별 키)
  'fxShadow', 'fxShadowX', 'fxShadowY', 'fxShadowBlur', 'fxShadowColor', 'fxShadowOp', 'fxShadows'];   // 그림자(effects-shadow.js FX_SHADOW_KEYS + 목록 키)
const _DECO_ST = ['background', 'borderRadius', 'padding', 'alignItems', 'justifyContent', 'border', 'borderWidth', 'borderStyle', 'borderColor', 'filter', 'boxShadow'];   // 39 곁 — 면별 굵기면 style.border 단축 읽기 = ''(네 면이 달라) → 굵기만 오고 꼴·색이 빠져 none · 꼴·색 롱핸드도 실음   // 0.9.16 B 39 — 테두리(border 뒤 면별 borderWidth) · 그림자 그림(filter drop-shadow · box-shadow) = 인라인 그대로
let _fgClip = null, _fgClipAt = 0;
function _selectedCellsOneHost() {
  const sel = [...document.querySelectorAll('#canvas .selected')].filter((e) => !e.classList.contains('section-block'));
  const cells = [...new Set([...sel.filter(isFrameGridCell), ...document.querySelectorAll('#canvas .fg-cell-selected')])];   // D3 ⇧로 고른 칸도 칸 범위
  if (!cells.length) return null;
  const host = cells[0].parentElement;
  if (!cells.every((k) => k.parentElement === host)) return null;
  if (sel.some((e) => !cells.includes(e) && e !== host)) return null;     // 칸 밖 · 칸 안에 고른 것이 있으면 칸 범위가 아니다
  return { host, cells };
}
/* 칸 하나 → 클립 한 칸(내용 HTML + 꾸밈) · 칸 범위 복사·#277 행 복사가 같이 씀 */
const _cellItem = (k, r0, c0) => ({
  dr: k.r - r0, dc: k.c - c0, rs: k.rs, cs: k.cs, html: [...k.el.children].map((c) => c.outerHTML).join(''),   // 레드팀 H2 — 합친 칸 span 도 담음
  ds: { ...Object.fromEntries(_DECO_DS.filter((d) => k.el.dataset[d] != null).map((d) => [d, k.el.dataset[d]])), ...Object.fromEntries(_DECO_DS_ADD.map((d) => [d, k.el.dataset[d] ?? null])) },
  st: Object.fromEntries(_DECO_ST.map((p) => [p, k.el.style[p]])),
  cls: _cellDecoCls(k.el),
  pw: k.el.offsetWidth,   // #253 — 칸 하나를 그리드 밖 프레임으로 붙일 때 폭(저장 키 아님)
});
export function frameGridCopyCells(cells = null) {   // #251b cells = 메뉴가 넘긴 대상 칸(한 그리드) · 없으면 지금 고름
  const s = cells?.length && cells.every((k) => k.parentElement === cells[0].parentElement) ? { host: cells[0].parentElement, cells } : cells ? null : _selectedCellsOneHost();
  if (!s) return false;
  const g = readFrameGrid(s.host);
  const sel = g.cells.filter((k) => s.cells.includes(k.el));
  const r0 = Math.min(...sel.map((k) => k.r)), c0 = Math.min(...sel.map((k) => k.c));
  const r1 = Math.max(...sel.map((k) => k.r + k.rs - 1)), c1 = Math.max(...sel.map((k) => k.c + k.cs - 1));
  const items = g.cells.filter((k) => k.r >= r0 && k.r <= r1 && k.c >= c0 && k.c <= c1).map((k) => _cellItem(k, r0, c0));
  _fgClip = { h: r1 - r0 + 1, w: c1 - c0 + 1, items };
  /* ⑶ OS 에도 TSV(옛 그리드 grdCopyRange 와 같은 자 · 합친 칸은 머리 칸에만 글) — claimInternalClipboard 가 «고디터 복사가 최신» 시각도 찍는다 */
  const txt = (el) => [...el.querySelectorAll('.text-block')].map((t) => t.innerText.trim()).filter(Boolean).join(' ').replace(/[\t\r\n]+/g, ' ');
  const grid = Array.from({ length: _fgClip.h }, () => Array(_fgClip.w).fill(''));
  items.forEach((it) => { grid[it.dr][it.dc] = txt(g.cells.find((k) => k.r - r0 === it.dr && k.c - c0 === it.dc).el); });
  const tsv = grid.map((row) => row.join('\t')).join('\n');
  if (window.claimInternalClipboard) window.claimInternalClipboard(tsv.replace(/[\t\n]/g, '') ? tsv : `고디터 그리드 칸 ${_fgClip.w}×${_fgClip.h}`);
  else window._internalClipboardTime = Date.now();
  _fgClipAt = window._internalClipboardTime;
  window.showToast?.(`칸 ${_fgClip.w}×${_fgClip.h} 복사했어요`);
  return true;
}
/* ══ #277 T5-15628-03(지디 판 ⑤) — 행 머리띠 고름 = 행 통째 복사·잘라내기 · 붙이기 = 고른 행 «아래» 새 행 · 섹션만 고름 = 새 그리드(1행)
   클립 = 칸 범위와 같은 _fgClip(kind 'row' · 열 track·행 track 같이) · «최신» 잣대도 같음 · 이력 = ⌘Z 한 번
   합친 칸이 걸친 행 = Sheets 꼴(#277d 지디 판): 세로 합침(rs) 조각 = 풀린 1×1(값 = 합친 칸 왼위 행 몫만 · 아래 조각 빈 칸) · 가로 합침(cs) = 붙인 행에 cs 그대로
   다른 열 수 붙이기 = 들어갈 열만 · 버린 칸 수 토스트 하나 · 열 머리띠 = 길 없음(적기만 · 지디 판) */
const _rowBand = () => { const b = frameGridBandSel(); return b && b.axis === 'row' && b.host.classList.contains('selected') ? b : null; };   // 머리띠 = 그 그리드가 지금 골라져 있을 때만
export function frameGridCopyRow({ cut = false, band = null } = {}) {   // band = #278 머리띠 메뉴가 연 그 행(메뉴 누름 사이 고름이 풀려도)
  const b = band || _rowBand(); if (!b) return false;
  const host = b.host, g = readFrameGrid(host), i = b.i;
  const items = g.cells.filter((k) => i >= k.r && i < k.r + k.rs).map((k) => ({ ..._cellItem(k, k.r, 0), dr: 0, rs: 1, ...(i !== k.r ? { html: '' } : {}) }));   // 세로 합침 아래 조각 = 빈 칸(Sheets)
  _fgClip = { kind: 'row', h: 1, w: g.cols.length, items, cols: g.cols.slice(), row: g.rows[i], colGap: g.colGap, rowGap: g.rowGap };
  const txt = (el) => [...el.querySelectorAll('.text-block')].map((t) => t.innerText.trim()).filter(Boolean).join(' ').replace(/[\t\r\n]+/g, ' ');
  const tsv = Array.from({ length: _fgClip.w }, (_, c) => { const k = g.cells.find((x) => x.r === i && x.c === c); return k ? txt(k.el) : ''; }).join('\t');
  if (window.claimInternalClipboard) window.claimInternalClipboard(tsv.replace(/\t/g, '') ? tsv : `고디터 그리드 행 ${_fgClip.w}칸`);
  else window._internalClipboardTime = Date.now();
  _fgClipAt = window._internalClipboardTime;
  if (cut) {
    window.ensureHistoryCheckpoint?.('행 잘라내기 전');
    /* 네갭 5be0cfdc2 — 세로 합친 칸 머리 행 cut = 값은 클립으로 감(Sheets) · 남는 합친 칸(rs−1 · 같은 el) 내용 비움 · 합침 꼴은 남김(두 벌 0) */
    g.cells.forEach((k) => { if (k.r === i && k.rs > 1) [...k.el.children].forEach((ch) => ch.remove()); });
    const r = frameGridRemoveTrack(host, 'row', i);
    if (r.ok) { _bandSel = null; _refreshHandles(host); window.pushHistory?.('행 잘라내기'); }
    else window.showToast?.('마지막 행은 잘라낼 수 없어 복사만 했어요');
  } else window.showToast?.(`행 ${_fgClip.w}칸 복사했어요`);
  return true;
}
function _pasteRow() {
  if (_fgClip?.kind !== 'row' || _fgClipAt !== (window._internalClipboardTime || 0)) return false;
  const b = _rowBand();
  let host, r;
  if (b) {
    host = b.host; const g = readFrameGrid(host), R = g.rows.length;
    window.ensureHistoryCheckpoint?.('행 붙여넣기 전');
    if (!frameGridResize(host, g.cols.length, R + 1).ok) return false;
    r = R; if (b.i + 1 < R && frameGridMoveTrack(host, 'row', R, b.i + 1).ok) r = b.i + 1;   // 합친 칸이 막으면 맨 아래에 둠
    { const rows = readFrameGrid(host).rows.slice(); rows[r] = _fgClip.row; host.dataset.gridRows = JSON.stringify(rows.map((x) => ({ s: x }))); }   // 0.9.16 B 84 — 붙인 행 높이 = 베낀 행(새 행 = 앞 행 씨앗이라 고른 행 높이였음)
  } else {
    const sel = [...document.querySelectorAll('#canvas .selected')];
    const sec = window.getSelectedSection?.();
    if (!sec || !sel.length || sel.some((e) => !e.classList.contains('section-block'))) return false;   // 섹션«만» 고름
    window.ensureHistoryCheckpoint?.('행 붙여넣기 전');
    host = makeFrameGrid({ cols: _fgClip.w, rows: 1, colGap: _fgClip.colGap, rowGap: _fgClip.rowGap });   // 베끼기 = 관리자 문 밖(addFrameGrid 머리말 «붙여넣기 = 안 막음»)
    host.dataset.gridCols = JSON.stringify(_fgClip.cols.map((x) => ({ s: x })));
    host.dataset.gridRows = JSON.stringify([{ s: _fgClip.row }]);
    insertAfterSelected(sec, host);
    [host, ...host.children].forEach((f) => window.bindFrameDropZone?.(f));
    applyFrameGrid(host); r = 0;
  }
  const C = readFrameGrid(host).cols.length, keep = _fgClip.items.filter((it) => it.dc < C), lostN = _fgClip.items.reduce((n, it) => n + Math.max(0, it.dc + (it.cs || 1) - Math.max(it.dc, C)), 0);   // 버린 칸 수 = 열 밖 칸 + 가로 합침이 잘린 몫
  for (const it of keep) if (it.cs > 1) frameGridMerge(host, r, it.dc, r, Math.min(it.dc + it.cs, C) - 1);   // 가로 합침 = 붙인 행에 그대로(열 끝에서 잘림)
  const g2 = readFrameGrid(host);
  for (const it of keep) {
    const k = g2.cells.find((x) => x.r === r && x.c === it.dc); if (!k) continue;
    _fillCell(k.el, it); _bindCellKids(k.el);
  }
  for (const k of g2.cells) if (k.r === r && !keep.some((it) => it.dc === k.c)) [...k.el.children].forEach((ch) => ch.remove());   // [+] 씨앗이 베낀 직전 행 내용 걷음
  _settleCells(host); applyFrameGrid(host);
  window.pushHistory?.('행 붙여넣기');
  window.buildLayerPanel?.(); window.scheduleAutoSave?.();
  if (lostN) window.showToast?.(`열 수가 달라 ${lostN}칸은 버렸어요`);
  return true;
}
/* #253(탐침: 칸 고름 = 칸 + 그 안 글 + 섹션 .selected · _activeFrame = 칸 → 칸 범위 복사 아님 = 블럭 복사 길) — 블럭 복사 «뒤» 그 칸 사본도 같이 쥠(kind 'cell')
   붙이기: 섹션«만» 고름 = 칸 통째 프레임(_pasteCellAsFrame) · 그 밖 = 옛 블럭 붙이기 그대로(false) · 최신 잣대 = 블럭 복사가 찍은 시각 그대로 */
export function frameGridNoteCellCopy() {
  const k = window._activeFrame;
  if (!isFrameGridCell(k) || !k.classList.contains('selected')) return false;
  if ([...document.querySelectorAll('#canvas .selected')].some((e) => !(e === k || k.contains(e) || e.contains(k)))) return false;
  const kk = readFrameGrid(k.parentElement).cells.find((x) => x.el === k); if (!kk) return false;
  _fgClip = { kind: 'cell', h: 1, w: 1, items: [_cellItem(kk, kk.r, kk.c)] };
  _fgClipAt = window._internalClipboardTime || 0;
  return true;
}
export function frameGridClipInfo() { return _fgClip ? { h: _fgClip.h, w: _fgClip.w, fresh: _fgClipAt === (window._internalClipboardTime || 0) } : null; }
const _freshId = (old) => `${String(old).split('_')[0] || 'id'}_${Math.random().toString(36).slice(2, 9)}`;
/* 칸 하나에 클립 한 칸(내용 HTML + 꾸밈) 쓰기 — 칸 범위 붙이기·#277 행 붙이기가 같이 씀 */
function _fillCell(el, it) {
    [...el.children].forEach((ch) => ch.remove());
    const tpl = document.createElement('template'); tpl.innerHTML = it.html;
    tpl.content.querySelectorAll('[id]').forEach((e) => { e.id = _freshId(e.id); });
    /* ❶ 다섯째 길(지디 261125) — 복사가 칸 자식의 살아 있는 outerHTML 이라 지나감 표식(gd-hov-*)·gd-has-sel 등 런타임 표식이 실려 온다 → 앱 명부 통째로 벗김.
       KEEP 없음: editor.js 붙여넣기는 고름(selected·multi-selected)을 남겨 패널이 사본을 잡지만, 여긴 원래도 .selected 를 벗기는 자리(고름은 칸이 들고 사본 자식은 안 고름) */
    window.runtimeMarkers?.stripTree?.(tpl.content);
    tpl.content.querySelectorAll('.selected').forEach((e) => e.classList.remove('selected'));
    el.appendChild(tpl.content);
    _DECO_DS.forEach((d) => { if (it.ds[d] != null) el.dataset[d] = it.ds[d]; else delete el.dataset[d]; });
    _DECO_DS_ADD.forEach((d) => { if (it.ds[d] === undefined) return; if (it.ds[d] === null) delete el.dataset[d]; else el.dataset[d] = it.ds[d]; });   // undefined = 키 없음 = 손 0(오늘과 같음)
    _DECO_ST.forEach((p) => { el.style[p] = it.st[p] || ''; });
    if (it.ds.bg && !el.style.backgroundColor && !/gradient/i.test(it.ds.bg)) el.style.backgroundColor = it.ds.bg;   // 0.9.15 rc-6 — 칠은 backgroundColor 만 써서 위 background 단축이 빈 값 · data-bg 로 다시 칠함(열기 복원 save-load.js 칸 꼴 · 배경색만)
    if (it.cls) _setCellDecoCls(el, it.cls);   // style 뒤 — syncFrameBgVars 가 본체 배경을 비우는 길이라
    if (it.ds.bgImg !== undefined && !el.classList.contains('has-bg-opacity')) window.applyFrameBgImageInline?.(el);   // #314 — 그림 = dataset 으로 인라인 다시 그림(위 background 단축이 지운 것 · 불투명 칸은 위 syncFrameBgVars 가 ::before 로) · 옛 꾸러미(키 없음) 손 0
}
/* 새로 든 블럭 묶기 — ⛔rebindAll 금지(이력을 처음부터 다시 세움) */
function _bindCellKids(el) {
  el.querySelectorAll(window.SECTION_BLOCK_TYPE_SEL || '.text-block, .asset-block, .gap-block').forEach((b) => { b._blockBound = false; window.bindBlock?.(b); });
  el.querySelectorAll('.frame-block').forEach((f) => { f._subSecBound = false; window.bindFrameDropZone?.(f); });
}
/* #253 T2-15510-25(지디 판 ④ (가)) — 칸 하나 복사 → 섹션«만» 고르고 붙이기 = 칸 통째 프레임 하나(꾸밈 + 안 블럭 · Figma 프레임 복사 꼴) · ⌘Z 한 칸
   프레임 = 흐름 stack 프레임(makeFrameBlock fullWidth) 폭 = 복사 때 칸 폭 · 칸 표식(gr·gc·grid-cell)은 안 실음(_cellItem 이 꾸밈·내용만 담음)
   shortcut: 칸 «여럿» 클립은 이 길 아님(false → 옛 길) — 범위를 밖에 붙이라는 줄이 오면 그때 */
function _pasteCellAsFrame() {
  if (_fgClip?.kind === 'row' || _fgClip?.items?.length !== 1) return false;
  const sel = [...document.querySelectorAll('#canvas .selected')], sec = window.getSelectedSection?.();
  if (!sec || !sel.length || sel.some((e) => !e.classList.contains('section-block'))) return false;
  const it = _fgClip.items[0], f = window.makeFrameBlock?.({ fullWidth: true });
  if (!f) return false;
  window.ensureHistoryCheckpoint?.('칸 붙여넣기 전');
  if (it.pw > 0) { f.style.width = `${it.pw}px`; f.dataset.width = String(it.pw); }
  _fillCell(f, it);
  insertAfterSelected(sec, f);
  f._subSecBound = false; window.bindFrameDropZone?.(f); _bindCellKids(f);
  window.pushHistory?.('칸 붙여넣기');
  window.buildLayerPanel?.(); window.scheduleAutoSave?.();
  return true;
}
export function frameGridPasteCells() {
  if (!_fgClip || _fgClipAt !== (window._internalClipboardTime || 0)) return false;
  if (_fgClip.kind === 'row') return _pasteRow();   // #277 — 행 클립
  if (_fgClip.kind === 'cell') return _pasteCellAsFrame();   // #253 — 블럭 복사 곁 칸 사본(섹션만 고름일 때만 참)
  const s = _selectedCellsOneHost();
  if (!s) return _pasteCellAsFrame();   // #253 — 칸 하나 클립 + 섹션만 고름 = 그리드 밖 프레임
  if (s.cells.length !== 1) return false;
  const host = s.host, tgt = s.cells[0];
  const g = readFrameGrid(host);
  const R = g.rows.length, C = g.cols.length, r = +tgt.dataset.gr, c = +tgt.dataset.gc;
  window.ensureHistoryCheckpoint?.('칸 범위 붙여넣기 전');
  /* 레드팀 H2 — 복사한 합친 칸(span)을 붙인 자리에도 합침(그리드 안에 다 들 때만) · 이력은 이 붙여넣기 한 칸 안(frameGridMerge 는 이력 안 찍음) · 합친 뒤 모델 다시 읽음 */
  let merged = 0;
  for (const it of _fgClip.items) { if ((it.rs || 1) < 2 && (it.cs || 1) < 2) continue;
    const tr = r + it.dr, tc = c + it.dc, er = tr + (it.rs || 1) - 1, ec = tc + (it.cs || 1) - 1;
    if (er < R && ec < C && frameGridMerge(host, tr, tc, er, ec)?.ok) merged++; }
  const g2 = merged ? readFrameGrid(host) : g;
  let written = 0, dropped = 0;
  for (const it of _fgClip.items) {
    const tr = r + it.dr, tc = c + it.dc;
    const k = tr < R && tc < C ? g2.cells.find((x) => x.r === tr && x.c === tc) : null;
    if (!k) { dropped++; continue; }
    _fillCell(k.el, it);
    written++;
  }
  /* 새로 든 블럭 묶기 — ⛔rebindAll 금지(로드용 · 이력을 처음부터 다시 세워 ⌘Z 가 이 붙여넣기를 못 되돌렸다 · 실측) */
  for (const k of g2.cells) {
    k.el.querySelectorAll(window.SECTION_BLOCK_TYPE_SEL || '.text-block, .asset-block, .gap-block').forEach((b) => { b._blockBound = false; window.bindBlock?.(b); });
    k.el.querySelectorAll('.frame-block').forEach((f) => { f._subSecBound = false; window.bindFrameDropZone?.(f); });
  }
  window.pushHistory?.('칸 범위 붙여넣기');
  if (dropped) window.showToast?.(`그리드 밖이거나 합친 칸에 가린 ${dropped}칸은 버렸어요`);
  window.buildLayerPanel?.(); window.scheduleAutoSave?.();
  if (tgt.isConnected && tgt.classList.contains('selected')) window.showFrameProperties?.(tgt);   // 98 — 붙인 칸이 골라진 채면 패널을 그 칸 값으로 다시 그림(안 그리면 붙이기 전 Clip content·테두리 값이 남아 보임 · 키 손 0)
  return written > 0 || dropped > 0;
}

/* ══ 캔버스 손잡이(P2 B3 · 옛 그리드 거터 끌기·끝 ＋) — 오버레이(#ss-handles-overlay · position:fixed · 저장·내보내기 밖)에만 선다.
   overlay-handles.js showFrameHandles / _updateHandlePositions / hideFrameHandles 가 window 로 이 셋을 부른다(그 파일엔 한 줄씩만).
   자리 = 호스트 화면 사각형 + 계산된 track px(getComputedStyle grid-template-*) × 배율 — 칸 사각형에 기대지 않는다(합친 칸이 경계를 가린다). */
const _px = (s) => String(s || '').split(/\s+/).map(parseFloat).filter(Number.isFinite);
function _trackGeom(host) {
  const cs = getComputedStyle(host), r = host.getBoundingClientRect(), k = host.offsetWidth ? r.width / host.offsetWidth : 1;
  const g = readFrameGrid(host);
  return { r, k, cols: _px(cs.gridTemplateColumns), rows: _px(cs.gridTemplateRows), cg: g.colGap, rg: g.rowGap,
    pl: parseFloat(cs.paddingLeft) || 0, pt: parseFloat(cs.paddingTop) || 0, bl: parseFloat(cs.borderLeftWidth) || 0, bt: parseFloat(cs.borderTopWidth) || 0, g };
}
/* i 번째 경계(트랙 i | i+1)의 «간격 가운데» — 캔버스 px(호스트 안쪽 원점) */
const _edgeAt = (sizes, gap, i) => sizes.slice(0, i + 1).reduce((a, b) => a + b, 0) + i * gap + gap / 2;

export function frameGridHandlesCreate(overlay, host) {
  if (isFrameGridCell(host)) { const _ci = window.cardListOverlayInner?.(host); host = _ci ? _ci.closest('[data-layout="grid"]') : host.parentElement; }   // 12690 — 칸을 골라도 그 그리드 거터(칸 고름 = ss 가 칸 · 옛: 호스트만 → 거터 0) · 0.9.16 겹침 카드 칸 = 그 카드 안쪽 그리드(overlay-handles.js 가 세운 손잡이와 같은 그리드)
  if (overlay && !isFrameGridHost(host) && frameToGridOk(host)) { _toGridBtns(overlay, host); return; }   // #245 Stack·Free 위·아래 ＋
  if (!overlay || !isFrameGridHost(host)) return;
  const g = readFrameGrid(host);
  const mk = (cls, axis, i, title) => { const e = document.createElement('div'); e.className = cls; e.dataset.axis = axis; if (i != null) e.dataset.i = String(i); e.title = title; if (cls === 'fg-gutter') e._fgHost = host; if (cls.startsWith('fg-gutter')) e.addEventListener('contextmenu', (ev) => window._openBlockContextMenu?.(ev, host)); overlay.appendChild(e); return e; };   // _fgHost = 칸 사이 거터 → 그 그리드(끌기 표시 _onGridDragOver · 12248 ⓓ D4)   // 0.9.16 B 70 — 열·행 틈 우클릭 = 그 그리드 블럭 메뉴(틈은 오버레이라 블럭 우클릭이 안 닿음)
  for (let i = 0; i < g.cols.length - 1; i++) mk('fg-gutter', 'col', i, '끌어서 열 너비').addEventListener('mousedown', (e) => _onGutterDown(e, host, 'col', i));
  for (let i = 0; i < g.rows.length - 1; i++) mk('fg-gutter', 'row', i, '끌어서 행 높이').addEventListener('mousedown', (e) => _onGutterDown(e, host, 'row', i));
  /* 끝 행은 아래 경계가 없다 — 그 행 높이는 «아래 끝» 손잡이로(옛 그리드 마지막 행 끌기와 같은 일) */
  mk('fg-gutter fg-gutter-end', 'row', g.rows.length - 1, '끌어서 마지막 행 높이').addEventListener('mousedown', (e) => _onGutterDown(e, host, 'row', g.rows.length - 1));
  const add = (axis) => {
    const b = mk('fg-add', axis, null, axis === 'col' ? '열 하나 더하기' : '행 하나 더하기');
    b.innerHTML = '<svg viewBox="0 0 10 10" width="10" height="10" aria-hidden="true"><path d="M5 1v8M1 5h8" stroke="currentColor" stroke-width="1.5" fill="none"/></svg>';   // 12793 ⓐ — 글자 '+' 는 글꼴 기준선이라 원 가운데서 어긋났다 → 선 둘(가운데 = 상자 가운데)
    b.addEventListener('mousedown', (e) => e.stopPropagation());
    b.addEventListener('click', (e) => {
      e.stopPropagation();
      const cur = readFrameGrid(host);
      const C = cur.cols.length + (axis === 'col' ? 1 : 0), R = cur.rows.length + (axis === 'row' ? 1 : 0);
      if (C > FRAME_GRID_MAX || R > FRAME_GRID_MAX) { window.showToast?.(`그리드는 ${FRAME_GRID_MAX}×${FRAME_GRID_MAX} 까지예요`); return; }
      window.ensureHistoryCheckpoint?.('그리드 칸 수 전');
      frameGridResize(host, C, R);
      _copyPrevTrack(host, axis);   // 현빈 13168 106 ③ — [+] = 앞 줄(앞 열) 베끼기(옛 그리드 꼴)
      if (axis === 'col') window.cardListAfterAddCol?.(host);   // 0.9.16 카드 목록 r9 ⓑ — 옛 카드 «+» = 폭 100%(카드 목록 아니면 손 0)
      window.pushHistory?.('그리드 칸 수');
      frameGridHandlesRemove(overlay); frameGridHandlesCreate(overlay, host); frameGridHandlesPosition(overlay, host);
      window.showFrameProperties?.(host);
    });
  };
  add('col'); add('row');
  /* 머리띠(옛 t3-04 U2a) — 열 = 그 열 «위» · 행 = 그 행 «왼쪽»(호스트 상자 밖 · 칸 안 누름을 안 덮는다) */
  /* 12690(현빈 · 지디) — 꼴 = 옛 머리띠 .grd-headband 그대로(css/editor-blocks.css · 점선 --ui-divider · --ui-handle-border-w · 글 A·B / 1·2) · 고름 = 옛 범위 상자 .grd-range-rect(12795 · frameGridHandlesPosition .fg-range) */
  const band = (axis, i, title, lab) => { const e = mk('fg-band grd-headband', axis, i, title); e.textContent = lab; e.addEventListener('mousedown', (ev) => _onBandDown(ev, host, axis, i)); e.addEventListener('contextmenu', (ev) => _onBandCtx(ev, host, axis, i)); };
  g.cols.forEach((_, i) => band('col', i, `${i + 1}열 — 끌어서 옮기기 · 눌러 고른 뒤 ⌫ 지우기`, window.gridColLabel?.(i) ?? String(i + 1)));   // 12800 — 옛 gridColLabel(Z 다음 AA)
  g.rows.forEach((_, i) => band('row', i, `${i + 1}행 — 끌어서 옮기기 · 눌러 고른 뒤 ⌫ 지우기`, String(i + 1)));
  /* 0916 ②(현빈 9509 «핸들 사이 잡고 비율» · f8 K1·K2) — 머리띠와 머리띠 사이(경계) = 칸 사이 거터와 같은 _onGutterDown · 띠 자체 누름(옮기기·고름)은 그대로 */
  for (let i = 0; i < g.cols.length - 1; i++) mk('fg-band-gap', 'col', i, '끌어서 열 너비').addEventListener('mousedown', (e) => _onGutterDown(e, host, 'col', i));
  for (let i = 0; i < g.rows.length - 1; i++) mk('fg-band-gap', 'row', i, '끌어서 행 높이').addEventListener('mousedown', (e) => _onGutterDown(e, host, 'row', i));
}

/* 12895 ②(현빈 · 대성 261207) — 칸 안 콘텐츠(글·에셋·사각형·안 프레임)를 골라도 그 그리드 열·행 손잡이 유지(옛 그리드: 줄을 골라도 그리드 블럭이 고름이라
   showGridGutters 가 늘 섰다 — prop-grid.js:4500 · overlay-handles.js:2219). 칸·호스트 고름은 제 길(showFrameHandles) · 여기는 «그 안 블럭» 몫만.
   지우기 = deselectAll → hideFrameHandles → frameGridHandlesRemove(그대로) · 자리 = 고른 블럭이 고름인 동안 rAF(제가 만든 것만 · 다른 고름이 새로 만든 손잡이 손 0). */
let _innerRaf = 0;
export function frameGridHandlesForInner(overlay, block, owner = block) {   // owner = 손잡이를 살려 두는 고름(기본 = block · 0.9.16 카드 오버레이 = 카드 칸)
  if (!overlay || !block?.closest || isFrameGridHost(block) || isFrameGridCell(block)) return;
  const cell = block.closest('[data-grid-cell="true"]');
  if (!isFrameGridCell(cell)) return;
  const host = cell.parentElement;
  frameGridHandlesRemove(overlay); frameGridHandlesCreate(overlay, host); frameGridHandlesPosition(overlay, host);
  const mine = [...overlay.querySelectorAll('.fg-gutter, .fg-add, .fg-band, .fg-band-gap')]; mine.forEach((e) => { e._fgInner = block; });
  cancelAnimationFrame(_innerRaf);
  const tick = () => {
    if (!mine.some((e) => e.isConnected)) { _innerRaf = 0; return; }
    if (!block.isConnected || !owner.classList.contains('selected') || !host.isConnected) { mine.forEach((e) => e.remove()); overlay.querySelectorAll('.fg-range, .grd-headband-drop.fg-drop').forEach((e) => e.remove()); _innerRaf = 0; return; }
    frameGridHandlesPosition(overlay, host); _innerRaf = requestAnimationFrame(tick);
  };
  _innerRaf = requestAnimationFrame(tick);
}

/* 합친 칸 안 띠(샤샤 1b569a38d MG1 · 대성 261209) — 열(행) 경계 i 를 «가로지르는» 합친 칸이 덮는 행(열) 구간은 띠에서 뺌(clip-path · 그 구간 누름 = 칸·글) · 살아 있는 칸 경계만 잡힘
   구간 = 합친 칸의 첫 트랙 시작 ~ 끝 트랙 끝(사이 간격 포함) · 띠 길이 방향 좌표(캔버스 px × k) · 다 덮이면 띠 숨김 · 안 덮이면 clip 걷음(옛 바이트) */
function _gutterClip(e, t, axis, i, len) {
  const col = axis === 'col', along = col ? t.rows : t.cols, gap = col ? t.rg : t.cg;
  const start = (j) => along.slice(0, j).reduce((a, b) => a + b, 0) + j * gap;
  const cov = [];
  for (const k of t.g.cells) {
    const a0 = col ? k.c : k.r, aN = col ? k.c + k.cs - 1 : k.r + k.rs - 1;
    if (!(a0 <= i && aN >= i + 1)) continue;   // 이 칸이 경계 i 를 가로지름
    const b0 = col ? k.r : k.c, bN = col ? k.r + k.rs - 1 : k.c + k.cs - 1;
    cov.push([start(b0), start(bN) + (along[bN] || 0)]);
  }
  e.style.display = '';
  if (!cov.length) { e.style.clipPath = ''; return; }
  cov.sort((p, q) => p[0] - q[0]);
  const free = []; let at = 0;
  for (const [c0, c1] of cov) { if (c0 > at) free.push([at, c0]); at = Math.max(at, c1); }
  if (at < len) free.push([at, len]);
  if (!free.length) { e.style.display = 'none'; return; }
  const W = col ? '100%' : null, H = col ? null : '100%', px = (v) => `${Math.round(v * t.k)}px`;
  const pts = []; for (const [f0, f1] of free) pts.push(...(col ? [`0 ${px(f0)}`, `${W} ${px(f0)}`, `${W} ${px(f1)}`, `0 ${px(f1)}`] : [`${px(f0)} 0`, `${px(f0)} ${H}`, `${px(f1)} ${H}`, `${px(f1)} 0`]));
  e.style.clipPath = `polygon(${pts.join(', ')})`;
}
export function frameGridHandlesPosition(overlay, host) {
  if (isFrameGridCell(host)) { const _ci = window.cardListOverlayInner?.(host); host = _ci ? _ci.closest('[data-layout="grid"]') : host.parentElement; }   // 12690 — 칸을 골라도 그 그리드 거터(칸 고름 = ss 가 칸 · 옛: 호스트만 → 거터 0) · 0.9.16 겹침 카드 칸 = 그 카드 안쪽 그리드
  if (overlay && !isFrameGridHost(host)) { _toGridBtnsPosition(overlay, host); return; }   // #245
  if (!overlay || !isFrameGridHost(host)) return;
  const t = _trackGeom(host);
  const ox = t.r.left + (t.bl + t.pl) * t.k, oy = t.r.top + (t.bt + t.pt) * t.k;
  const innerW = t.cols.reduce((a, b) => a + b, 0) + t.cg * Math.max(0, t.cols.length - 1);
  const innerH = t.rows.reduce((a, b) => a + b, 0) + t.rg * Math.max(0, t.rows.length - 1);
  const HIT = 8;   // 화면 px — 잡기 폭(배율 무관)
  overlay.querySelectorAll('.fg-gutter').forEach((e) => {
    const i = +e.dataset.i, s = e.style;
    s.position = 'fixed'; s.zIndex = '97'; s.pointerEvents = 'auto';
    if (e.dataset.axis === 'col') {
      const x = ox + _edgeAt(t.cols, t.cg, i) * t.k, w = Math.max(HIT, t.cg * t.k);   // 0916 ②(현빈 9499) — 잡는 띠 = 간격 통째(좁으면 8) · 간격 안이라 칸 누름은 안 덮음
      Object.assign(s, { left: (x - w / 2) + 'px', top: oy + 'px', width: w + 'px', height: innerH * t.k + 'px', cursor: 'col-resize' });
      _gutterClip(e, t, 'col', i, innerH);
    } else {
      const last = e.classList.contains('fg-gutter-end');
      const y = oy + (last ? (innerH + Math.max(0, t.rg) / 2) : _edgeAt(t.rows, t.rg, i)) * t.k;
      const h = last ? HIT : Math.max(HIT, t.rg * t.k);   // 0916 ② — 칸 사이 띠 = 간격 통째 · 끝 손잡이는 옛 8   // 13407 T2 — 음수 행 간격(13160 · −50)이면 끝 손잡이가 칸 안으로 −25 들어와 1×1 칸 가운데를 덮었다(아이맥 I75 elementFromPoint = .fg-gutter-end) → 끝 손잡이는 간격 0 아래로 안 올림
      Object.assign(s, { left: ox + 'px', top: (y - h / 2) + 'px', width: innerW * t.k + 'px', height: h + 'px', cursor: 'row-resize' });
      if (!last) _gutterClip(e, t, 'row', i, innerW);
    }
  });
  const BT = 16, BG = 4;   // 머리띠 두께·호스트와 사이(화면 px · 옛 GRD_BAND_T/GAP 와 같은 값)
  overlay.querySelectorAll('.fg-band').forEach((e) => {
    const i = +e.dataset.i, s = e.style, col = e.dataset.axis === 'col';
    const sizes = col ? t.cols : t.rows, gap = col ? t.cg : t.rg;
    const start = (sizes.slice(0, i).reduce((a, b) => a + b, 0) + i * gap) * t.k;
    Object.assign(s, { position: 'fixed', zIndex: '97', pointerEvents: 'auto' });   // 자리·크기·z 만 인라인(옛 머리띠와 같은 관례) · 꼴 = CSS .grd-headband · 고름 = .fg-range 상자(12795)
    if (col) Object.assign(s, { left: (ox + start) + 'px', top: (t.r.top - BG - BT) + 'px', width: (sizes[i] * t.k) + 'px', height: BT + 'px' });
    else Object.assign(s, { left: (t.r.left - BG - BT) + 'px', top: (oy + start) + 'px', width: BT + 'px', height: (sizes[i] * t.k) + 'px' });
  });
  /* 0916 ② 머리띠 사이 잡기 — 경계 가운데 · 폭 = 간격 통째(좁으면 HIT) · z 98 = 이웃 머리띠(z97) 위 */
  overlay.querySelectorAll('.fg-band-gap').forEach((e) => {
    const col = e.dataset.axis === 'col', c = (col ? ox + _edgeAt(t.cols, t.cg, +e.dataset.i) * t.k : oy + _edgeAt(t.rows, t.rg, +e.dataset.i) * t.k), w = Math.max(HIT, (col ? t.cg : t.rg) * t.k);
    Object.assign(e.style, { position: 'fixed', zIndex: '98', pointerEvents: 'auto', cursor: col ? 'col-resize' : 'row-resize' }, col
      ? { left: (c - w / 2) + 'px', top: (t.r.top - BG - BT) + 'px', width: w + 'px', height: BT + 'px' }
      : { left: (t.r.left - BG - BT) + 'px', top: (c - w / 2) + 'px', width: BT + 'px', height: w + 'px' });
  });
  /* 12795(현빈 · 지디 261207) — 고른 머리띠 = 옛 범위 꼴: 그 행/열 칸 전부를 감싼 실선 상자(.grd-range-rect 옛 토큰 · overlay-handles.js:2957 _updateGridRangeRect) · 머리띠 자신은 그대로 */
  let rr = overlay.querySelector(':scope > .fg-range');
  const bs = _bandSel && _bandSel.host === host ? _bandSel : null;
  if (!bs) rr?.remove();
  else {
    if (!rr) { rr = document.createElement('div'); rr.className = 'grd-range-rect fg-range'; overlay.appendChild(rr); }
    const col = bs.axis === 'col', sizes = col ? t.cols : t.rows, gap = col ? t.cg : t.rg;
    const start = (sizes.slice(0, bs.i).reduce((a, b) => a + b, 0) + bs.i * gap) * t.k, len = (sizes[bs.i] || 0) * t.k;
    Object.assign(rr.style, { position: 'fixed', zIndex: '96', pointerEvents: 'none' }, col
      ? { left: (ox + start) + 'px', top: oy + 'px', width: len + 'px', height: innerH * t.k + 'px' }
      : { left: ox + 'px', top: (oy + start) + 'px', width: innerW * t.k + 'px', height: len + 'px' });
  }
  overlay.querySelectorAll('.fg-add').forEach((b) => {
    const s = b.style, D = 18;
    Object.assign(s, { position: 'fixed', zIndex: '98', pointerEvents: 'auto', width: D + 'px', height: D + 'px', borderRadius: '50%', cursor: 'pointer', userSelect: 'none' });   // 자리·크기만 인라인 · 꼴 = CSS #ss-handles-overlay > .fg-add(12671 옛 ＋ 검정 꼴)
    const col = b.dataset.axis === 'col';
    let x = col ? t.r.right + 6 : t.r.left + t.r.width / 2 - D / 2, y = col ? t.r.top + t.r.height / 2 - D / 2 : t.r.bottom + 6;
    if (!col) y = Math.max(y, oy + (innerH + Math.max(0, t.rg) / 2) * t.k + HIT / 2 + 4);   // (T2 같은 자 — 끝 손잡이와 함께)   // 미카사 122 F5 덧(지디 OK) — 행 [+] 처음 자리 = 끝 경계 손잡이(fg-gutter-end) 아래로 비킴(가운데서 손잡이를 덮던 것)
    /* 미카사 120 ③(지디 ⓐ) — 하단 툴바·오른쪽 패널·캔버스 스크롤바와 겹치면 호스트 «안쪽» 끝으로(숨김 아님 · 클릭이 툴바로 새지 않게) */
    const hit = (e) => { const q = e && e.getBoundingClientRect(); return q && q.width && x < q.right && x + D > q.left && y < q.bottom && y + D > q.top; };
    const cw = document.getElementById('canvas-wrap'), cwr = cw && cw.getBoundingClientRect();
    const offView = cwr && (col ? x + D > cwr.left + cw.clientWidth : y + D > cwr.top + cw.clientHeight);
    const fp = document.getElementById('floating-panel'), pr = document.getElementById('panel-right');
    if (offView || hit(fp) || hit(pr)) {
      /* 안쪽 끝 = 호스트 끝·보이는 캔버스 끝·막는 상자 앞쪽 중 가장 안쪽(수지 판25 S3b — 호스트 끝이 패널 뒤로 들어가면 호스트 끝 기준은 여전히 패널 안) */
      const ends = [col ? t.r.right : t.r.bottom];
      if (cwr) ends.push(col ? cwr.left + cw.clientWidth : cwr.top + cw.clientHeight);
      for (const e of [fp, pr]) { if (hit(e)) { const q = e.getBoundingClientRect(); ends.push(col ? q.left : q.top); } }
      let lim = Math.min(...ends) - D - 6;
      if (col) x = lim; else y = lim;
      /* 미카사 121 120 ③ 덧 — 처음 자리가 막는 상자 «밖»(예: 150% 에서 툴바보다 아래)이면 위 ends 에 그 상자가 안 들어가 옮긴 자리가 툴바와 겹쳤다 → 옮긴 뒤 한 번 더 */
      for (const e of [fp, pr]) { if (hit(e)) { const q = e.getBoundingClientRect(); lim = Math.min(lim, (col ? q.left : q.top) - D - 6); } }
      if (col) x = lim; else y = lim;
    }
    s.left = x + 'px'; s.top = y + 'px';
  });
  _clipSelBoxes(overlay, host);
}

/* #255b(지디 판 · 자름 = 내용만) — 블럭 배경 틀이 자르면 그 안 고름 테두리(호스트·칸 .selected · 고른 칸 PICK = 제 outline)가 틀 밖에서 잘린다
   → 틀 밖으로 나간 것만 같은 꼴 테두리를 오버레이 층(.fg-clip-sel)에 그림 · 틀 안이면 제 outline 그대로(겹침 0) · 새 키 0
   shortcut: 호스트 고름 때 칸 경계 점선(12690)은 안 옮김 — 잘림 보이면 같은 길로 넓힘
   355 — 칸 안 «블럭» 고름 테두리는 여기 몫 아님: 오버레이 svg.ss-sel-layer(path.ss-sel-path)가 이미 그림(틀·칸 자름에 안 잘림 · 헤드리스 실측 261219) */
function _clipSelBoxes(overlay, host) {
  overlay.querySelectorAll('.fg-clip-sel').forEach((e) => e.remove());
  const w = host.parentElement;
  if (!isGridBbgWrap(w) || !clipsContent(w)) return;
  const wr = w.getBoundingClientRect();
  for (const el of [host, ...host.children]) {
    if (!el.classList.contains('selected') && !el.classList.contains(PICK)) continue;
    const r = el.getBoundingClientRect();
    if (r.left >= wr.left && r.top >= wr.top && r.right <= wr.right && r.bottom <= wr.bottom) continue;
    const b = document.createElement('div'); b.className = 'fg-clip-sel';
    Object.assign(b.style, { position: 'fixed', left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px', boxSizing: 'border-box', border: '1px solid var(--sel-color)', pointerEvents: 'none', zIndex: '96' });
    overlay.appendChild(b);
  }
}
export function frameGridHandlesRemove(overlay) {
  overlay?.querySelectorAll('.fg-gutter, .fg-add, .fg-band, .fg-band-gap, .fg-range, .fg-clip-sel, .grd-headband-drop.fg-drop').forEach((e) => e.remove());
  _bandSel = null;
}
function _refreshHandles(host) {
  const ov = document.getElementById('ss-handles-overlay');
  if (!ov) return;
  const keep = _bandSel;
  ov.querySelectorAll('.fg-gutter, .fg-add, .fg-band, .fg-band-gap, .fg-range').forEach((e) => e.remove());
  _bandSel = keep && keep.host === host ? keep : null;
  frameGridHandlesCreate(ov, host); frameGridHandlesPosition(ov, host);
}

/* 머리띠 누름 — 4px 넘게 끌면 옮기기(놓은 자리 = track 가운데 기준 «삽입 자리») · 안 끌면 «고름»(⌫ 로 지우기). 바꾸기 = 체크포인트 + 표본(⌘Z 한 번). */
let _bandSel = null;   // { host, axis, i } — 저장 안 되는 «손잡이 고름» 상태(dataset 에 안 쓴다)
function _onBandDown(e, host, axis, from) {
  if (e.button !== 0) return;
  e.preventDefault(); e.stopPropagation();
  /* 12797(현빈 · 대성 261207) — 끄는 동안 = 옛 _bandDragReorder(overlay-handles.js:2750) 그대로: 놓을 자리 선 .grd-headband-drop(:2779 · 2px GRD_BAND_DROP_T :2632 · 바탕 선택색 editor-blocks.css:1870)
     · 자리 = 삽입 자리 경계(:2683 _grdBandSlotEdge — 사이 = 틈 가운데 · 맨 앞·맨 뒤 = 끝) · 길이 = 안쪽 통째 · 끄는 머리띠 .is-dragging · 임계 3px(:3650) · Esc = 끌기 취소(:2809 · 쓰기 0) */
  const band = e.currentTarget, ov = band?.parentElement, col = axis === 'col';
  const x0 = e.clientX, y0 = e.clientY, DROP_T = 2;
  let dragging = false, slot = null, line = null;
  const slotAt = (ev) => {
    const t = _trackGeom(host), sizes = col ? t.cols : t.rows, gap = col ? t.cg : t.rg;
    const o = col ? t.r.left + (t.bl + t.pl) * t.k : t.r.top + (t.bt + t.pt) * t.k;
    const p = ((col ? ev.clientX : ev.clientY) - o) / (t.k || 1);
    let k = sizes.length;
    for (let j = 0, acc = 0; j < sizes.length; acc += sizes[j] + gap, j++) if (p < acc + sizes[j] / 2) { k = j; break; }
    const end = (j) => sizes.slice(0, j).reduce((a, b) => a + b, 0) + Math.max(0, j - 1) * gap;   // j 째 트랙 앞까지(틈 j-1 개)
    const edge = k === 0 ? 0 : k === sizes.length ? end(k) : end(k) + gap / 2;
    const ox = t.r.left + (t.bl + t.pl) * t.k, oy = t.r.top + (t.bt + t.pt) * t.k;
    const inner = (col ? t.rows : t.cols).reduce((a, b) => a + b, 0) + (col ? t.rg : t.cg) * Math.max(0, (col ? t.rows : t.cols).length - 1);
    return { k, at: o + edge * t.k, ox, oy, len: inner * t.k };
  };
  const onMove = (ev) => {
    if (!dragging) { if (Math.abs(ev.clientX - x0) < 3 && Math.abs(ev.clientY - y0) < 3) return; dragging = true; band?.classList.add('is-dragging'); }
    const g = slotAt(ev); slot = g.k;
    if (!ov) return;
    if (!line) { line = document.createElement('div'); line.className = 'grd-headband-drop fg-drop'; line.dataset.axis = axis; ov.appendChild(line); }
    line.dataset.at = String(slot);
    Object.assign(line.style, { position: 'fixed', zIndex: '97', pointerEvents: 'none' }, col
      ? { left: (g.at - DROP_T / 2) + 'px', width: DROP_T + 'px', top: g.oy + 'px', height: g.len + 'px' }
      : { top: (g.at - DROP_T / 2) + 'px', height: DROP_T + 'px', left: g.ox + 'px', width: g.len + 'px' });
  };
  let done = false;
  const cleanup = () => {
    if (done) return; done = true;
    document.removeEventListener('mousemove', onMove); document.removeEventListener('mouseup', onUp); window.removeEventListener('keydown', onKey, true);
    band?.classList.remove('is-dragging'); line?.remove();
  };
  const onKey = (ev) => { if (ev.key !== 'Escape') return; ev.preventDefault(); ev.stopImmediatePropagation(); cleanup(); };
  const onUp = () => {
    cleanup();
    if (!dragging) { _bandSel = { host, axis, i: from }; _refreshHandles(host); if (host.classList.contains('selected')) window.showFrameProperties?.(host); return; }   // 12818 ⓒ — 패널 = 그 열 비율/그 행 높이
    if (slot === null) return;
    const to = slot > from ? slot - 1 : slot;
    if (to === from) return;
    window.ensureHistoryCheckpoint?.('그리드 순서 전');
    const r = frameGridMoveTrack(host, axis, from, to);
    if (!r.ok) { if (r.why === 'merge') window.showToast?.('합친 칸이 갈라져서 옮길 수 없어요 — 먼저 풀어 주세요'); return; }
    window.pushHistory?.('그리드 순서');
    _bandSel = null; _refreshHandles(host);
    if (host.classList.contains('selected')) window.showFrameProperties?.(host);
  };
  document.addEventListener('mousemove', onMove); document.addEventListener('mouseup', onUp); window.addEventListener('keydown', onKey, true);
}
/* 고른 머리띠 ⌫·Delete = 그 행/열 지우기 — ★창 캡처 단계에서 먼저 받는다(호스트가 골라진 채라 편집기 ⌫ 가 그리드째 지우기 전에) */
function _onBandKey(e) {
  if (!_bandSel) return;
  const mod = (e.metaKey || e.ctrlKey) && !e.shiftKey && !e.altKey;
  const cut = mod && e.code === 'KeyX', copy = mod && e.code === 'KeyC', esc = e.key === 'Escape';
  if (!cut && !copy && !esc && e.key !== 'Delete' && e.key !== 'Backspace') return;
  const tg = e.target;
  if (tg && (tg.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(tg.tagName))) return;
  const { host, axis, i } = _bandSel;
  if (!host.isConnected) { _bandSel = null; return; }
  e.preventDefault(); e.stopImmediatePropagation();
  /* 대조표 ⑸(#47·#48 · 지디 261207) — 고른 머리띠 위 ⌘X·⌘C 가 고른 호스트로 흘러 그리드 통째를 자르거나 담았다(데이터 잃음) → 옛처럼 삼키고 토스트(prop-grid.js:700 · editor.js:2332)
     12795 — Esc 첫 번 = 머리띠 고름만 풂(옛 editor.js:3487 첫 Esc = 범위만) · 그리드 고름 그대로 */
  if ((cut || copy) && axis === 'row') { frameGridCopyRow({ cut, band: _bandSel }); return; }   // #277·#278 — 진짜 ⌘C·⌘X 도 행 클립(합성 사건 길과 같은 함수)
  if (cut || copy) { window.showToast?.(cut ? '칸 범위 지우기·잘라내기는 아직 안 돼요' : '행·열 복사는 아직 안 돼요 — 칸을 골라 ⌘C 해 주세요'); return; }
  if (esc) { _bandSel = null; _refreshHandles(host); if (host.classList.contains('selected')) window.showFrameProperties?.(host); return; }
  const n = (axis === 'col' ? readFrameGrid(host).cols : readFrameGrid(host).rows).length;
  if (n <= 1) { window.showToast?.(axis === 'col' ? '마지막 열은 지울 수 없어요' : '마지막 행은 지울 수 없어요'); return; }
  window.ensureHistoryCheckpoint?.('그리드 행·열 지우기 전');
  const r = frameGridRemoveTrack(host, axis, i);
  if (!r.ok) return;
  window.pushHistory?.('그리드 행·열 지우기');
  if (r.lost) window.showToast?.(`칸 ${r.lost}개의 내용이 지워졌어요 — ⌘Z 로 되돌릴 수 있어요`);
  _bandSel = null; _refreshHandles(host);
  if (host.classList.contains('selected')) window.showFrameProperties?.(host);
}
/* ══ #278 T5-15628-04(지디 판) — 행 머리띠 우클릭 메뉴 · 줄 = Sheets 차례(복사 · 위/아래 행 넣기 · 행 삭제 · 행 높이…) · «행 높이…» = 메뉴 안 입력 0 → 패널 행 높이 칸(#ss-grid-band-rowh) 초점
   꼴 = #block-context-menu 인라인 꼴 그대로 빌림 + .bcm-item(새 px·색 0) · 닫힘 = 줄 누름·바깥 누름·Esc · 이력 = 넣기·삭제 한 칸씩(복사 = 이력 0)
   0.9.16 B 78 — 열 머리띠 메뉴 = 같은 함수 axis 갈래(넣기·지우기·너비 · 열 복사는 길 없음 그대로) */
let _bandMenu = null;
function _closeBandMenu() { _bandMenu?.remove(); _bandMenu = null; document.removeEventListener('mousedown', _bandMenuAway, true); document.removeEventListener('keydown', _bandMenuKey, true); }
function _bandMenuAway(e) { if (!e.target?.closest?.('.fg-band-menu')) _closeBandMenu(); }
function _bandMenuKey(e) { if (e.key === 'Escape') { e.stopImmediatePropagation(); _closeBandMenu(); } }
function _bandAfter(host) { _bandSel = null; _refreshHandles(host); if (host.classList.contains('selected')) window.showFrameProperties?.(host); }
function _insertRowAt(host, at, axis = 'row') {   // axis 'col' = 열(0.9.16 B 78 · 같은 몸)
  const g = readFrameGrid(host), col = axis === 'col', R = col ? g.cols.length : g.rows.length;
  window.ensureHistoryCheckpoint?.('그리드 행 넣기 전');
  if (!frameGridResize(host, g.cols.length + (col ? 1 : 0), g.rows.length + (col ? 0 : 1)).ok) return;
  readFrameGrid(host).cells.filter((k) => (col ? k.c : k.r) === R).forEach((k) => [...k.el.children].forEach((ch) => ch.remove()));   // 새 행 = 빈 칸(꾸밈은 [+] 씨앗 그대로)
  if (at < R) frameGridMoveTrack(host, axis, R, at);
  window.pushHistory?.('그리드 행 넣기'); _bandAfter(host);
}
function _removeRowAt(host, i, axis = 'row') {
  window.ensureHistoryCheckpoint?.('그리드 행·열 지우기 전');
  const r = frameGridRemoveTrack(host, axis, i); if (!r.ok) return;
  window.pushHistory?.('그리드 행·열 지우기');
  if (r.lost) window.showToast?.(`칸 ${r.lost}개의 내용이 지워졌어요 — ⌘Z 로 되돌릴 수 있어요`);
  _bandAfter(host);
}
function _focusRowH(host, i, axis = 'row') {
  const fid = axis === 'col' ? 'ss-grid-band-colw' : 'ss-grid-band-rowh';
  _bandSel = { host, axis, i }; _refreshHandles(host);
  if (host.classList.contains('selected')) window.showFrameProperties?.(host);
  /* 칸이 든 절의 탭으로(지금 = Component «Grid» 절 · 탭 이름을 박지 않고 칸이 안 보이면 다른 탭) — 탐침: Design 이면 칸 있음·안 보임 */
  const f0 = document.getElementById(fid);
  if (f0 && !f0.getClientRects().length) [...document.querySelectorAll('#panel-right .prop-panel-tabs [data-rp-tab]')].find((t) => t.getAttribute('aria-selected') !== 'true' && !t.disabled)?.click();
  requestAnimationFrame(() => { const f = document.getElementById(fid); f?.focus(); f?.select?.(); });
}
function _onBandCtx(e, host, axis, i) {   // 0.9.16 B 78 — 열 띠도 같은 메뉴(넣기·지우기·너비 · 열 복사 = 길 없음 지디 판이라 뺌)
  e.preventDefault(); e.stopPropagation();
  if (!(_bandSel && _bandSel.host === host && _bandSel.axis === axis && _bandSel.i === i)) { _bandSel = { host, axis, i }; _refreshHandles(host); if (host.classList.contains('selected')) window.showFrameProperties?.(host); }
  _closeBandMenu();
  const m = document.createElement('div'); m.className = 'fg-band-menu'; m.setAttribute('role', 'menu');
  m.style.cssText = document.getElementById('block-context-menu')?.style.cssText || ''; m.style.display = 'block'; m.style.left = `${e.clientX}px`; m.style.top = `${e.clientY}px`;
  const G = readFrameGrid(host), N = axis === 'row' ? G.rows.length : G.cols.length, band = { host, axis, i };
  const item = (t, fn, dis = false) => { const it = document.createElement('div'); it.className = 'bcm-item'; it.setAttribute('role', 'menuitem'); it.textContent = t;
    if (dis) it.setAttribute('aria-disabled', 'true');
    it.addEventListener('mousedown', (ev) => ev.stopPropagation());   // 머리띠 고름 풀기(_onAnyDown)·바깥 닫기 전에
    it.addEventListener('click', (ev) => { ev.stopPropagation(); if (dis) return; _closeBandMenu(); fn(); }); m.appendChild(it); };
  if (axis === 'row') {
    item('Copy', () => frameGridCopyRow({ band }));
    item('Insert row above', () => _insertRowAt(host, i));
    item('Insert row below', () => _insertRowAt(host, i + 1));
    item('Delete row', () => _removeRowAt(host, i), N <= 1);
    item('Row height…', () => _focusRowH(host, i));
  } else {
    item('Insert column left', () => _insertRowAt(host, i, 'col'));
    item('Insert column right', () => _insertRowAt(host, i + 1, 'col'));
    item('Delete column', () => _removeRowAt(host, i, 'col'), N <= 1);
    item('Column width…', () => _focusRowH(host, i, 'col'));
  }
  document.body.appendChild(m); _bandMenu = m;
  document.addEventListener('mousedown', _bandMenuAway, true); document.addEventListener('keydown', _bandMenuKey, true);
}
function _onAnyDown(e) {   // 머리띠 밖을 누르면 머리띠 고름을 푼다
  if (!_bandSel || e.target?.closest?.('.fg-band, .fg-band-menu, #panel-right')) return;   // 12818 — 패널(그 열 비율·그 행 높이 칸) 누름은 고름을 안 푼다
  const h = _bandSel.host; _bandSel = null;
  document.querySelectorAll('#ss-handles-overlay > .fg-range').forEach((b) => b.remove());
  if (h?.isConnected) { const ov = document.getElementById('ss-handles-overlay'); if (ov) frameGridHandlesPosition(ov, h); }
}
/* P2a L11 — 칸만 고르고 ⌘[ ⌘] = 무동작(칸 자리는 track·span · DOM 순서만 바뀌면 레이어·내보내기가 어긋난다).
   editor.js moveSelectedBlocks 는 바이트 잠금(scratch-layer-order U0) · ⌘[ 갈래는 400자 창(W1)이라 여기 capture 로 먼저 먹는다. */
function _onCellOrderKey(e) {
  if (!(e.metaKey || e.ctrlKey) || (e.code !== 'BracketLeft' && e.code !== 'BracketRight')) return;
  const tg = e.target;
  if (tg && (tg.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(tg.tagName))) return;
  const f = window._activeFrame;
  if (!isFrameGridCell(f) || !f.classList.contains('selected') || f.querySelector('.selected')) return;
  e.preventDefault(); e.stopImmediatePropagation();
}
/* P2 D3 — 여러 칸 골라 일괄(옛 그리드 «모든 칸» 여백·배경·모서리 자리 · 열 기본값 없이 칸마다 박는다).
   칸 하나 고른 뒤 ⇧클릭 = 같은 그리드 칸 더하기/빼기(표식 = 저장에서 걷히는 런타임 클래스) · ⇧ 없이 캔버스를 누르면 풀림.
   칸 패널은 처음 칸 그대로 — 패널 입력이 처음 칸에 쓴 «바뀐 것만»(인라인 스타일·data-·클래스) 고른 칸에 똑같이 쓰고, 그 입력이 쌓은 히스토리 꼭대기를 다시 찍는다(⌘Z 한 번).
   shortcut: 패널 밖에서 쓰는 값(색 고르개 팝업·배경 이미지 자식 요소)은 안 옮긴다 — 필요해지면 그 입구에서 같은 _bulkApply 를 부른다. */
const PICK = 'fg-cell-selected';
const _cellOf = (host, el) => { while (el && el.parentElement !== host) el = el.parentElement; return el && isFrameGridCell(el) ? el : null; };
const _picks = () => document.querySelectorAll('.' + PICK);
/** #356 — 화면 점이 든 «고른 칸 범위» 칸(없으면 null) · 끌어 고른 범위는 그리드가 골라진 채라 칸이 누름을 못 받아 e.target = 호스트 → 자리로 가름 */
export const frameGridPickAt = (x, y) => [..._picks()].find((k) => { const b = k.getBoundingClientRect(); return x >= b.left && x <= b.right && y >= b.top && y <= b.bottom; }) || null;
let _pickSwallow = false;
function _onCellPickPress(e) {
  /* 9470 ①(지혜맥 표적 261207 W1·W2·W7·R1·R2) — 같은 누름 안에서 다른 길이 호스트를 먼저 골라도(_pressPicked 없이) click 의 «고른 그리드 덮개 위 = 칸으로 내려가기»(block-drag.js ②A)가
     첫 클릭에 칸·글로 내려갔다 ⇒ 누름 «맨 처음»(창 capture)에 그리드마다 «누르기 전에 골라져 있었나»를 적어 두고 ②A 는 그것만 본다 */
  /* 현빈 13133 97 — 그리드만이 아니라 모든 프레임(글 감싸개 제외)에 «누르기 전에 골라져 있었나» 적음(block-drag.js ②A 가 프레임 둘째 클릭 = 안 블럭에 씀) */
  if (e.type === 'pointerdown') for (let h = e.target?.closest?.('.frame-block:not([data-text-frame])'); h; h = h.parentElement?.closest('.frame-block:not([data-text-frame])')) h._selAtPress = h.classList.contains('selected');
  if (e.type !== 'pointerdown') { if (_pickSwallow) { e.preventDefault(); e.stopImmediatePropagation(); if (e.type === 'click') _pickSwallow = false; } return; }
  _pickSwallow = false;
  const cur = window._activeFrame;
  const tog = e.metaKey || e.ctrlKey;
  if (!e.shiftKey && !tog) { if (e.button === 2 && (e.target?.closest?.('.' + PICK) || frameGridPickAt(e.clientX, e.clientY))) return;   // #251 — 범위 안 칸 우클릭 = 범위 그대로(메뉴가 범위 통째 · Sheets 꼴) · 범위 밖 우클릭은 아래서 풂
    if (e.target?.closest?.('#canvas-area, #canvas')) { _picks().forEach(k => k.classList.remove(PICK)); _rangeRectSync(); } return; }
  if (e.button !== 0 || !isFrameGridCell(cur) || !cur.classList.contains('selected') || cur.querySelector('.selected')) return;   // 칸 «자신»이 고름(잎)일 때만 — 칸 안 블럭을 고른 채면 칸에도 .selected 가 붙어 있어(block-drag.js:188-199) 새던 것(S6 · 대성 261209)
  /* PARITY 22(미카사 131 · 지디 261209 · 엑셀·Figma 꼴) — «칸»을 고른 채(블럭 고름 아님) 같은 그리드 다른 칸 누름: ⇧ = 앵커(고른 칸)~누른 칸 직사각형 범위(합친 칸 걸치면 넓힘 = _rangeMark 같은 셈) · ⌘ = 그 칸 하나 더함/뺌
     누른 자리가 칸 빈 곳이든 칸 안 블럭 위든 같음 · 12248 #9 = 블럭 고름 때 그대로(⇧ = 블럭 다중) · 칸 고름 때만 범위(PARITY 22 · 지디 13617 엑셀처럼 · 대성 261209 판) */
  const k = _cellOf(cur.parentElement, e.target);
  if (!k || k === cur) return;
  e.preventDefault(); e.stopImmediatePropagation(); _pickSwallow = true;
  [..._picks()].filter(x => x.parentElement !== cur.parentElement).forEach(x => x.classList.remove(PICK));
  if (e.shiftKey) { _rangeMark(cur.parentElement, cur, k); _pickPanel(cur); return; }   // 13249 ⑧ — ⇧ 범위(PARITY 22)도 공통 절 + Mixed
  cur.classList.add(PICK); k.classList.toggle(PICK);
  if (cur.parentElement.querySelectorAll(':scope > .' + PICK).length < 2) cur.classList.remove(PICK);
  _rangeRectSync(); _pickPanel(cur);
}
/* 13249 ⑧(지디 원문 판 · «⌘ 로 칸 n 개 고르면 우측 절이 많이 사라짐 · 같은 형제면 mix») — 여러 칸 고름 = 처음 칸의 «온» 칸 패널(절 다) · 값이 칸마다 다르면 표준 Mixed 꼴
   숫자 칸 = _layout-section.js:43 mixed 와 같은 바이트(값 '' · placeholder Mixed · data-empty invalid) · 색 칸 = 탑 ce482ed7e colorFieldHTML mixed 와 같은 꼴(칸 data-mixed="1" · 스와치 인라인 색 없음 · HEX '' + Mixed — wireColorField 가 섞임 중 blur/Enter 를 지킴 · 색 넣으면 걷힘)
   ⚠ 섞임 색 칸의 투명도 칸 = 끔(친 값이 고르개 씨앗 색과 함께 고른 칸 전부에 들어감 · 대성 261209) — 색을 먼저 고른 뒤 다시 고르면 켜짐
   값 넣기 = 고른 칸 전부(아래 _bulkApply · 이미 있음)
   shortcut: 다른 칸 값을 «그 칸 패널을 그려서» 읽음(칸 수만큼 다시 그림) — prop-frame ⑦ 넘겨받은 뒤 부르는 쪽 mixed 인자(숫자 mixed · colorFieldHTML mixed)로 옮김 */
const _panelVals = () => {
  const o = {};
  document.querySelectorAll('#panel-right input[type="number"][id]:not([disabled])').forEach((i) => { o[i.id] = i.value; });   // ⑦ 칸 패널 흐림 칸(X/Y·W/H = 그려진 칸 크기)은 Mixed 판정 밖
  document.querySelectorAll('#panel-right .prop-color-field').forEach((f) => { const h = f.querySelector('.prop-color-hex[id]'); if (h) o['color:' + h.id] = h.value + '/' + (f.querySelector('.prop-color-alpha-input')?.value ?? ''); });
  return o;
};
function _pickPanel(cur) {
  const ks = [...cur.parentElement.querySelectorAll(':scope > .' + PICK)].filter((k) => k !== cur);
  const others = ks.map((k) => { window.showFrameProperties?.(k); return _panelVals(); });
  window._activeFrame = cur; window.showFrameProperties?.(cur);
  for (const [id, v] of Object.entries(_panelVals())) {
    if (!others.some((o) => id in o && o[id] !== v)) continue;
    if (!id.startsWith('color:')) { const i = document.getElementById(id); i.value = ''; i.placeholder = 'Mixed'; i.dataset.empty = 'invalid'; continue; }
    const h = document.getElementById(id.slice(6)), f = h.closest('.prop-color-field'), a = f.querySelector('.prop-color-alpha-input');
    f.dataset.mixed = '1'; f.querySelector('.prop-color-swatch')?.style.removeProperty('background'); h.value = ''; h.placeholder = 'Mixed';
    if (a) { a.value = ''; a.disabled = true; a.title = '칸마다 색이 달라요 — 색을 먼저 고르세요'; }
  }
}
/** ⑧ — 다른 길(레이어 ⌘·호스트 고른 채 ⌘ 등 블럭 다중 고름)으로 같은 그리드 칸만 둘 이상 골라졌으면 칸 고름(PICK)으로 받아 칸 패널 · 받았으면 true */
export function frameGridPickCells(ks, anchor) {
  if (ks.length < 2 || !ks.every((k) => isFrameGridCell(k) && k.parentElement === ks[0].parentElement)) return false;
  const cur = ks.includes(anchor) ? anchor : ks[0];
  _picks().forEach((x) => x.classList.remove(PICK)); ks.forEach((k) => k.classList.add(PICK));
  _rangeRectSync(); _pickPanel(cur);
  return true;
}
/* 현빈 13168 106 ① · 지디 (ㄱ) — «고른» 그리드 안 칸 빈 곳에서 시작한 끌기 = 칸 범위(.fg-cell-selected + 범위 상자 .grd-range-rect 바로 보임) · 그리드째 옮김 아님
   · 칸 안 블럭 위에서 시작 = 그 블럭 끌기 우선(이 누름 동안만 덮개를 풀어 블럭이 맞게) · 안 고른 그리드 = 지금처럼 그리드째(9470 ① · webflow-select W10) · 놓은 뒤 click 은 먹음(②A 내려가기 막음) */
let _range = null;
const _pickAt = (host, x, y) => { host.classList.add('frame-entered'); const t = document.elementFromPoint(x, y); host.classList.remove('frame-entered'); return t; };
function _rangeRectSync() {
  const ov = document.getElementById('ss-handles-overlay'); let rr = document.getElementById('fg-range-pick');
  const ks = [..._picks()];
  if (!ks.length) { rr?.remove(); return; }
  if (!rr && ov) { rr = document.createElement('div'); rr.id = 'fg-range-pick'; rr.className = 'grd-range-rect fg-range-pick'; ov.appendChild(rr); }
  if (!rr) return;
  const bs = ks.map((k) => k.getBoundingClientRect()), l = Math.min(...bs.map((b) => b.left)), t = Math.min(...bs.map((b) => b.top)), r = Math.max(...bs.map((b) => b.right)), b = Math.max(...bs.map((x) => x.bottom));
  Object.assign(rr.style, { position: 'fixed', left: l + 'px', top: t + 'px', width: (r - l) + 'px', height: (b - t) + 'px', pointerEvents: 'none', zIndex: '96' });
}
function _rangeMark(host, k0, k1) {
  const g = readFrameGrid(host), f = (k) => g.cells.find((x) => x.el === k);
  const a = f(k0), b = f(k1); if (!a || !b) return;
  let r0 = Math.min(a.r, b.r), c0 = Math.min(a.c, b.c), r1 = Math.max(a.r + a.rs, b.r + b.rs) - 1, c1 = Math.max(a.c + a.cs, b.c + b.cs) - 1;
  for (let grew = true; grew;) { grew = false; for (const k of g.cells) { const hit = k.r <= r1 && k.r + k.rs - 1 >= r0 && k.c <= c1 && k.c + k.cs - 1 >= c0;   // 합친 칸이 걸치면 감싸게 넓힘
    if (!hit) continue; const nr0 = Math.min(r0, k.r), nc0 = Math.min(c0, k.c), nr1 = Math.max(r1, k.r + k.rs - 1), nc1 = Math.max(c1, k.c + k.cs - 1); if (nr0 !== r0 || nc0 !== c0 || nr1 !== r1 || nc1 !== c1) { r0 = nr0; c0 = nc0; r1 = nr1; c1 = nc1; grew = true; } } }
  g.cells.forEach((k) => k.el.classList.toggle(PICK, k.r >= r0 && k.r + k.rs - 1 <= r1 && k.c >= c0 && k.c + k.cs - 1 <= c1));
  _rangeRectSync();
}
function _onRangePress(e) {
  if (e.type === 'mousedown') { if (_range?.swallowDown) { e.preventDefault(); e.stopImmediatePropagation(); _range.swallowDown = false; } return; }
  if (e.button !== 0 || e.shiftKey || e.metaKey || e.ctrlKey) return;
  const host = e.target?.closest?.('.frame-block[data-layout="grid"]');
  if (!host) return;
  /* PARITY 22 — «칸»을 고른 채(누르기 전부터) 그 칸에서 시작한 끌기도 범위(엑셀 꼴 · 옛: 호스트 고름일 때만 → 칸 고른 채 끌면 그리드째) */
  const cur = window._activeFrame, cellAnchor = isFrameGridCell(cur) && cur.parentElement === host && cur.classList.contains('selected') && !cur.querySelector('.selected') && cur._selAtPress !== false;
  if (!cellAnchor && (!host.classList.contains('selected') || host._selAtPress === false)) return;
  const t = _pickAt(host, e.clientX, e.clientY), k0 = t && _cellOf(host, t);
  if (!k0) return;
  if (!(cellAnchor && k0 === cur) && t !== k0 && t.closest?.(window.SECTION_BLOCK_TYPE_SEL || '.text-block, .asset-block, .frame-block')) {   // X1d 블럭 위 = 블럭 끌기 · 이 누름 동안만 덮개 풂
    host.classList.add('frame-entered');
    const off = () => { host.classList.remove('frame-entered'); ['pointerup', 'dragend', 'pointercancel'].forEach((ev) => window.removeEventListener(ev, off, true)); };
    ['pointerup', 'dragend', 'pointercancel'].forEach((ev) => window.addEventListener(ev, off, true));
    return;
  }
  _range = { host, k0, x0: e.clientX, y0: e.clientY, moved: false, swallowDown: true };   // 칸 빈 곳 = 범위 후보 · mousedown 을 먹어 그리드째 끌기가 안 서게
  const move = (ev) => {
    if (!_range) return;
    if (!_range.moved && Math.hypot(ev.clientX - _range.x0, ev.clientY - _range.y0) < 4) return;
    _range.moved = true;
    const tk = _pickAt(host, ev.clientX, ev.clientY), k1 = tk && _cellOf(host, tk);
    if (k1) _rangeMark(host, _range.k0, k1);
  };
  const up = () => {
    window.removeEventListener('pointermove', move, true); window.removeEventListener('pointerup', up, true);
    const moved = _range?.moved; _range = null;
    if (moved) { _pickSwallow = true; window.showFrameProperties?.(host); }   // 놓은 뒤 click(②A 내려가기) 먹음 · 패널에 범위 합치기 단추
  };
  window.addEventListener('pointermove', move, true); window.addEventListener('pointerup', up, true);
}
const _SKIP_DATA = new Set(['data-gr', 'data-gc', 'data-grs', 'data-gcs', 'data-grid-cell', 'data-layer-name', 'data-name']);
const _RUNTIME_CLS = /selected|dragging|entered|see-through|hover|drag-over/;
function _snapCell(k) {
  const st = {}; for (let i = 0; i < k.style.length; i++) { const p = k.style[i]; if (!p.startsWith('grid')) st[p] = [k.style.getPropertyValue(p), k.style.getPropertyPriority(p)]; }
  const at = {}; for (const a of k.attributes) if (a.name.startsWith('data-') && !_SKIP_DATA.has(a.name)) at[a.name] = a.value;
  return { st, at, cls: new Set([...k.classList].filter(c => !_RUNTIME_CLS.test(c))) };
}
/* #104 — 패널 밖 입구(색 고르개 팝업 그림 탭 등)도 고른 칸 범위 일괄: 처음 칸에 fn 이 쓴 «바뀐 것»을 다른 고른 칸에 똑같이 · fn 이 쌓은 이력 꼭대기 다시 찍음(⌘Z 한 번) — 위 shortcut 의 «그 입구에서 같은 _bulkApply» */
export function frameGridBulkFrom(cur, fn, redraw) {   // redraw(k) = 남 칸마다 제 키로 다시 그림(베낀 인라인이 그 칸 투명도·레이어·맞춤과 어긋나지 않게 · 샤샤 #104 ⑥)
  const others = isFrameGridCell(cur) && cur.classList.contains(PICK) ? [...cur.parentElement.querySelectorAll(':scope > .' + PICK)].filter((k) => k !== cur) : [];
  if (!others.length) return fn();
  const before = _snapCell(cur), seq0 = window.getHistoryTip?.()?.seq;
  const r = fn();
  _bulkApply(cur, before, others);
  if (redraw) others.forEach(redraw);
  const seq = window.getHistoryTip?.()?.seq;
  if (seq != null && seq !== seq0 && !window.restampHistoryTop?.(seq)) window.pushHistory?.('그리드 칸 일괄');
  return r;
}
export function _bulkApply(primary, before, others) {
  const now = _snapCell(primary);
  for (const k of others) {
    for (const p of new Set([...Object.keys(before.st), ...Object.keys(now.st)])) {
      const a = before.st[p], b = now.st[p];
      if (a && b && a[0] === b[0] && a[1] === b[1]) continue;
      if (b) k.style.setProperty(p, b[0], b[1]); else k.style.removeProperty(p);
    }
    for (const n of new Set([...Object.keys(before.at), ...Object.keys(now.at)])) {
      if (before.at[n] === now.at[n]) continue;
      if (n in now.at) k.setAttribute(n, now.at[n]); else k.removeAttribute(n);
    }
    for (const c of now.cls) if (!before.cls.has(c)) k.classList.add(c);
    for (const c of before.cls) if (!now.cls.has(c)) k.classList.remove(c);
  }
}
let _bulk = null, _mx = null, _replaying = false;
const _snapKey = (s) => JSON.stringify([s.st, s.at, [...s.cls]]);
function _onPanelCapture(e) {
  _bulk = null;
  if (_replaying) return;
  const cur = window._activeFrame;
  if (!isFrameGridCell(cur) || !cur.classList.contains(PICK) || !e.target?.closest?.('#panel-right')) return;
  const others = [...cur.parentElement.querySelectorAll(':scope > .' + PICK)].filter(k => k !== cur);
  if (!others.length) return;
  _bulk = { ev: e, cur, others, before: _snapCell(cur), seq: window.getHistoryTip?.()?.seq };
  if (e.type === 'change' && e.target.placeholder === 'Mixed' && e.target.id) _mx = { ev: e, cur, others, id: e.target.id, key: _snapKey(_bulk.before) };   // 따로 둠 — 숫자 칸 가드가 change 안에서 합성 input 을 쏴 _bulk 를 덮을 수 있음
}
/* 13249 중2 — Mixed 칸에 «처음 칸과 같은 값»을 넣으면 처음 칸은 안 바뀌어 위 diff 가 빈손 ⇒ 다른 칸마다 그 칸 패널을 그려 같은 칸에 같은 값으로 change 를 다시 쏨(칸 제 배선이 씀) → 처음 칸 패널(Mixed 표식) 다시 그림
   shortcut: 칸마다 제 이력 칸이 쌓이고 꼭대기만 다시 찍음(칸 셋 이상이면 ⌘Z 가 칸 수 − 1 번) — history.js 이력 멈춤 문이 생기면 그걸로 한 칸 */
function _replayMixed(b, v) {   // b = _mx
  _replaying = true;
  try {
    for (const k of b.others) {
      window._activeFrame = k; window.showFrameProperties?.(k);
      const i = document.getElementById(b.id); if (!i) continue;
      i.value = v; i.dispatchEvent(new Event('change', { bubbles: true }));
    }
  } finally { _replaying = false; window._activeFrame = b.cur; _pickPanel(b.cur); }
}
function _onPanelBubble(e) {
  if (_mx?.ev === e) { const m = _mx; _mx = null; if (m.key === _snapKey(_snapCell(m.cur))) _replayMixed(m, e.target.value); }
  const b = _bulk; if (!b || b.ev !== e) return; _bulk = null;
  _bulkApply(b.cur, b.before, b.others);
  b.others.forEach((k) => { window.applyFrameBgImageInline?.(k); window.syncFrameBgVars?.(k); window.__gdTextTone?.syncFrameTextTone?.(k); });   // 줄 (1) — 베낀 인라인 뒤 남 칸 제 키(그림·투명도)로 다시 그림 · apply→sync(prop-frame 고르개 길 redraw 와 같은 차례)
  const seq = window.getHistoryTip?.()?.seq;
  if (seq != null && seq !== b.seq && !window.restampHistoryTop?.(seq)) window.pushHistory?.('그리드 칸 일괄');
}
/* 미카사 79(C8b ⓑ 뒤 · 지디 판 = 새 그리드 쪽) — ⌘Z 뒤 새 그리드 칸·호스트 고름이 풀리던 것: history.js 고름 찍기는 블럭 목록(CANVAS_SEL_BLOCKS · .frame-block 없음)만 봐 칸·호스트는 안 찍혔다
   ⇒ history.js 확장 문 두 개(탑 요청 · 블럭 고름 0 일 때만 부름)에 칸·호스트 고름(+ 여러 칸 PICK id)을 담고 되살림 · 꼴 = { blockIds:[id] } 그대로(C8b ⓑ 차례·live 판정·stampTopSelection 이 같이 씀) */
/* #284·#285(인텔 f9 · 탑 261217) — 일반 프레임(버즈 39·배너 48·자유)도: 고른 프레임은 CANVAS_SEL_BLOCKS 밖이라 표본 고름 0 → ⌘Z 뒤 고름·패널 풀림(#228 꼴) · 복원 = 프레임 클릭 길(block-drag _isInsideUnselectedFrame 갈래)과 같은 한 벌 · 글 감싸개·그룹(제 패널 길) 빼고 */
const _selExtraOk = (f) => !!f && (isFrameGridCell(f) || isFrameGridHost(f) || (f.classList.contains('frame-block') && f.dataset.textFrame !== 'true' && f.dataset.group !== 'true'));
function _captureSelectionExtra() {
  const f = window._activeFrame;
  if (!_selExtraOk(f) || !f.classList.contains('selected') || !f.id || f.querySelector('.selected')) return null;
  const picks = isFrameGridCell(f) ? [...f.parentElement.querySelectorAll(':scope > .' + PICK)].map((k) => k.id).filter(Boolean) : [];
  return picks.length > 1 ? { blockIds: [f.id], fgPicks: picks } : { blockIds: [f.id] };
}
function _restoreSelectionExtra(el, src) {
  if (!_selExtraOk(el)) return false;
  const sec = el.closest('.section-block'); if (sec) { sec.classList.add('selected'); window.syncLayerActive?.(sec); }   // 손 고름 꼴(prop-frame.js 블럭 배경 끄기 뒤 호스트 고름과 같은 줄)
  el.classList.add('selected'); window._activeFrame = el; window.highlightBlock?.(el, el._layerItem);
  (src?.fgPicks || []).forEach((id) => { const k = document.getElementById(id); if (k && k.parentElement === el.parentElement) k.classList.add(PICK); });
  _rangeRectSync();
  window.showFrameProperties?.(el); window.showFrameHandles?.(el);
  return true;
}
if (typeof window !== 'undefined') {
  window.captureSelectionExtra = _captureSelectionExtra; window.restoreSelectionExtra = _restoreSelectionExtra;
  for (const t of ['pointerdown', 'mousedown', 'click']) window.addEventListener(t, _onCellPickPress, true);
  for (const t of ['pointerdown', 'mousedown']) window.addEventListener(t, _onRangePress, true);
  window.addEventListener('keydown', (e) => { if (e.key === 'Escape' && _picks().length) { _picks().forEach((k) => k.classList.remove(PICK)); _rangeRectSync(); } }, true);   // 106 X1c Esc = 범위 풂
  for (const t of ['input', 'change', 'click']) { document.addEventListener(t, _onPanelCapture, true); document.addEventListener(t, _onPanelBubble, false); }
}
/* 12248 ⓑ(현빈 12248 · 지디 261203) — 경로 «섹션 › 그리드 › 칸 r·c › 블럭»(#gf-path · 오른쪽 패널 맨 위) · 마디 누름 = 그 단계 고름(한 단계씩 올라감)
   다시 그리는 때 = 패널 몸(.panel-body)이 갈릴 때 = 고르기가 바뀔 때(모든 패널 길이 propPanel.innerHTML 을 간다) · Esc 손 0(editor.js:3276)
   잎 = 고른 것 중 다른 고른 것을 품지 않은 것 하나(블럭을 고르면 그 칸에도 .selected — block-drag.js:188-199) · 여럿이면 경로 없음 */
/* 12800(현빈 · 지디 판정 261207) — 칸 «보이는 이름» = 열 글자 • 행 숫자(A•1 · 현빈 글 그대로 · 옛 범위 이름 A1 과 따로) · 열 글자 = 옛 gridColLabel(grid-block.js:4527 · Z 다음 AA)
   ★보일 때만 — data-layer-name·주소(data-gr/gc)·저장 키 무변 · 저장 이름이 자동 꼴(«칸 r·c» · 없음)이면 새 이름 · 사용자가 바꾼 이름은 그대로 */
export const FRAME_GRID_CELL_NAME_SEP = '•';
export const frameGridCellName = (r, c) => `${window.gridColLabel?.(c) ?? ''}${FRAME_GRID_CELL_NAME_SEP}${window.gridRowLabel?.(r) ?? ''}`;
export const frameGridCellLabel = (k) => (k.parentElement?.classList.contains('cardlist-block') && window.cardNumberOf ? `Card ${window.cardNumberOf(k)}` : frameGridCellName(+k.dataset.gr || 0, +k.dataset.gc || 0));   // 0.9.16 카드 목록 칸 = Card N(읽는 차례)
/** ctx 가 진짜 칸(isFrameGridCell) 안이면 contentEl 에 칸 글 크기(FRAME_GRID_CELL_TEXT_PX[cls])를 인라인으로 · 썼으면 true. 칸 밖·표 밖 타입 = 손 0 */
export function frameGridCellTextSize(ctx, contentEl, cls) {
  const px = FRAME_GRID_CELL_TEXT_PX[cls]; if (!px || !contentEl?.style) return false;
  for (let f = ctx?.closest?.('[data-grid-cell="true"]'); f; f = f.parentElement?.closest('[data-grid-cell="true"]')) {
    if (isFrameGridCell(f)) { contentEl.style.fontSize = (window.cardListTextPx?.(f, cls) || px) + 'px'; return true; }   // 0.9.16 카드 목록 칸 = 카드 폭 따라(cardlist-block.js · 지디 판 r9 ⓓ)
  }
  return false;
}
export const frameGridCellDisplayName = (k) => (!k.dataset.layerName || _AUTO_NAME.test(k.dataset.layerName) ? frameGridCellLabel(k) : k.dataset.layerName);
function _pathSegs() {
  const sel = [...document.querySelectorAll('#canvas .selected:not(.section-block)')];
  const leaves = sel.filter((e) => !sel.some((o) => o !== e && e.contains(o)));
  const leaf = leaves.length === 1 ? leaves[0] : null;
  const host = leaf && (isFrameGridHost(leaf) ? leaf : leaf.parentElement?.closest('.frame-block[data-layout="grid"]'));
  const sec = host?.closest('.section-block');
  if (!sec) return [];
  const cell = leaf === host ? null : _cellOf(host, leaf);
  const segs = [['section', sec, sec._name || sec.dataset.name || 'Section'], ['grid', host, host.classList.contains('cardlist-block') ? 'Cards' : 'Grid']];   // #380 ① — 첫 마디 = 레이어 패널 섹션 글과 같은 길(layer-panel.js:139) · 이름 없으면 Section   // 미카사 118 ②(샤샤 N90p) — 레이어 이름 Grid(13111 90)와 같게 · '섹션' 은 판정 밖 손 0
  if (cell) segs.push(['cell', cell, frameGridCellLabel(cell)]);
  if (leaf !== host && leaf !== cell) segs.push(['block', leaf, leaf.dataset.layerName || 'Block']);
  return segs;
}
let _pathEls = [];
export function frameGridRenderPath() { const bar = document.getElementById('gf-path'); if (!bar) return; const segs = _pathSegs(); if (segs.map((x) => x[2]).join('›') === bar.textContent) { _pathEls = segs.map((x) => x[1]); return; } _renderPath(); }   /* #365 — 블럭 옮긴 뒤(패널 몸 안 갈림) 경로 다시 그림 = layer-panel.js _syncPanelCrumb 가 부름 */
function _renderPath() {
  const bar = document.getElementById('gf-path'); if (!bar) return;
  const segs = _pathSegs(); _pathEls = segs.map((s) => s[1]);
  bar.replaceChildren(...segs.flatMap(([lv, , t], i) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'gf-path-seg'; b.dataset.gfPath = lv; b.dataset.i = i; b.textContent = t;
    if (!i) return [b];
    const sep = document.createElement('span'); sep.className = 'gf-path-sep'; sep.textContent = '›';
    return [sep, b];
  }));
}
/* 프레임(그리드·칸) 고르기 = 레이어 줄 클릭과 같은 길(layer-panel-items.js:867-890) · 줄이 없으면(접힌 그리드) 그 길의 몸만 */
function _pickFrame(f) {
  if (f._layerItem?.isConnected) { f._layerItem.click(); return; }
  window.deselectAll?.();
  f.closest('.section-block')?.classList.add('selected');
  f.classList.add('selected'); window._activeFrame = f;
  window.showFrameProperties?.(f);
}
/** 대조표 ⑶(#9 · 지디 261207) — Esc 한 겹 올라가기(editor.js Esc 가 deselectAll 직전에 부름) · 칸 안 블럭 → 그 칸 · 칸 → 그리드 · 그리드·그 밖 = false(옛대로 풂) · 경로(#gf-path)와 같은 단계 셈 */
/** 12818 ⓒ — 지금 고른 머리띠 { host, axis, i } | null(패널이 «고른 것 따라» 그린다) */
export const frameGridBandSel = () => (_bandSel && _bandSel.host?.isConnected ? { ..._bandSel } : null);
export function frameGridEscUp() {
  const segs = _pathSegs(); if (segs.length < 3) return false;
  const leaf = segs[segs.length - 1];
  _pickFrame(leaf[0] === 'block' ? segs[2][1] : segs[1][1]);
  _renderPath();
  return true;
}
function _onPathClick(e) {
  const b = e.target?.closest?.('.gf-path-seg'); if (!b) return;
  const el = _pathEls[+b.dataset.i]; if (!el?.isConnected || b.dataset.gfPath === 'block') return;
  if (b.dataset.gfPath === 'section') window.selectSection?.(el); else _pickFrame(el);
  _renderPath();
}
if (typeof document !== 'undefined') {
  const _armPath = () => {
    const pb = document.querySelector('#panel-right .panel-body');
    if (pb) new MutationObserver(_renderPath).observe(pb, { childList: true });
    document.getElementById('gf-path')?.addEventListener('click', _onPathClick);
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', _armPath, { once: true }); else _armPath();
}
/* 12248 ⓓ(현빈 12248 · 지디 261203) — 칸 안팎으로 끌 때 표시만(놓기 길 손 0 · 칸 사이 틈에 놓기는 지금처럼 안 받음 block-drag.js:3137)
   들어갈 칸 = 이름표 «칸 r·c»(칸 왼쪽 위) + 레이어 칸 줄 표식(.fg-layer-drop) · 칸 테두리는 있는 .ss-drag-over · 틈 = «놓을 수 없음»(커서 옆) · 그리드 밖 = 아무것도
   대상 = dragover 의 e.target(끄는 블럭은 .dragging pointer-events none 이라 그 아래가 잡힌다) · 놓기/끝 = 다 걷음 */
let _dropLab = null, _dropCell = null;
function _dropMark(cell) {
  if (cell === _dropCell) return;
  _dropCell?._layerItem?.classList.remove('fg-layer-drop');
  _dropCell = cell; cell?._layerItem?.classList.add('fg-layer-drop');
}
function _dropClear() { _dropMark(null); if (_dropLab) _dropLab.hidden = true; }
function _onGridDragOver(e) {
  if (!document.querySelector('#canvas .dragging')) return;
  const t = e.target instanceof Element ? e.target : null;
  /* D4(12248 ⓓ) — 칸 안 블럭 고름 중엔 칸 사이 틈 위에 거터 손잡이(#ss-handles-overlay · ⑦ frameGridHandlesForInner)가 덮여 e.target 이 그리드 밖으로 잡혔다 → 거터 = 그 그리드의 틈(칸 0 = «놓을 수 없음») */
  const host = t?.closest('#canvas .frame-block[data-layout="grid"]') || t?._fgHost;
  if (!host) { _dropClear(); return; }
  const cell = _cellOf(host, t);
  _dropMark(cell);
  if (!_dropLab) { _dropLab = document.createElement('div'); _dropLab.id = 'fg-drop-label'; document.body.appendChild(_dropLab); }
  const r = cell?.getBoundingClientRect();
  _dropLab.textContent = cell ? frameGridCellLabel(cell) : '놓을 수 없음';
  _dropLab.classList.toggle('fg-no-drop', !cell);
  _dropLab.style.left = `${cell ? r.left : e.clientX + 12}px`; _dropLab.style.top = `${cell ? r.top : e.clientY + 12}px`;
  _dropLab.hidden = false;
}
if (typeof document !== 'undefined') {
  document.addEventListener('dragover', _onGridDragOver, true);
  for (const t of ['drop', 'dragend']) document.addEventListener(t, _dropClear, true);
}
if (typeof window !== 'undefined') { window.addEventListener('keydown', _onCellOrderKey, true); window.addEventListener('keydown', _onBandKey, true); window.addEventListener('mousedown', _onAnyDown, true); }

/* 경계 끌기 — 열: 이웃 두 열의 합을 지키며 나눔(두 열 다 fr = 그 둘의 fr 합 안에서만 · 12895 ③ⓑ — 옛: 모든 열을 px 숫자 fr 로 다시 써 뒤에 붙는 1fr 열이 ≈1px)
 *            행: 그 행의 최소 높이(px) = 지금 높이 + 끈 만큼(옛 그리드 행 끌기와 같은 뜻).
 * 히스토리 = js/CLAUDE.md «드래그는 양쪽 끝»: 누를 때 beginDragHistory · 첫 실제 이동에 arm · 놓을 때 pushHistory. */
function _onGutterDown(e, host, axis, i) {
  if (e.button !== 0) return;
  e.preventDefault(); e.stopPropagation();
  const _hist = window.beginDragHistory?.('그리드 경계');
  const t = _trackGeom(host);
  const sizes = (axis === 'col' ? t.cols : t.rows).slice();
  /* 레드팀 F5 · 지디 (ㄴ) — 행 바닥 = 끄는 순간 그 행 «내용 최소»(그 행 track 을 잠깐 0 으로 두고 그려진 track 을 잼 · 빈 행은 칸 최소 CSS --fg-cell-min 이 그대로 잡힘) → 모델 = 화면 · 옛 바닥 0 은 내용이 밀어 화면 ≠ 숫자 */
  let rowFloor = 0;
  if (axis === 'row') {
    const tpl0 = host.style.gridTemplateRows, parts = readFrameGrid(host).rows.map((x) => (x === 'auto' ? 'auto' : `minmax(${x}, auto)`));
    parts[i] = 'auto'; host.style.gridTemplateRows = parts.join(' ');
    rowFloor = Math.ceil(parseFloat(getComputedStyle(host).gridTemplateRows.split(/\s+/)[i]) || 0);
    host.style.gridTemplateRows = tpl0;
  }
  const tr0 = readFrameGrid(host).cols;   // 누를 때 열 글자(12895 ③ⓑ)
  const rows0 = host.dataset.gridRows;   // 레드팀 교차점(RF19) — 세로 0 이면 누를 때 행 글자 그대로
  const x0 = e.clientX, y0 = e.clientY;
  const MIN = 20;
  if (axis === 'row') { window.__fgRowDrag = { host, i }; window.__gapHeightLabel?.kick(); }   // #250 — 끄는 동안 그 행 칸 높이 라벨(gap-height-label.js)
  const onMove = (ev) => {
    if (!host.isConnected) { onUp(); return; }   // 레드팀 H7 — 복원 등으로 호스트가 떨어졌으면 끌기 끝(떨어진 호스트에 쓰지 않음)
    const d = ((axis === 'col' ? ev.clientX - x0 : ev.clientY - y0)) / (t.k || 1);
    _hist?.arm(axis === 'col' ? d : 0, axis === 'col' ? 0 : d);
    if (axis === 'col') {
      const pair = sizes[i] + sizes[i + 1];
      let a = Math.max(MIN, Math.min(pair - MIN, sizes[i] + d));
      /* 현빈 13145 — 균등 자리 자석(94·96 과 같은 거리 화면 8px · ⌥ 끔): 두 칸 50:50 · 이웃(다른 열) 하나와 같은 너비(왼 열 = 그 너비 또는 오른 열 = 그 너비) · 전 열 균등은 그 안에 듦
         붙으면 같은 너비 칸들 위에 같은 크기 힌트(smart-guide) · 저장 = 아래 ③ fr 규칙 그대로(소수 넷 · FR_EPS 바닥 · 다른 열 글자 손 0) */
      let eq = null;
      if (!ev.altKey) {
        const lim = (window.CELL_SNAP_SCREEN_PX || 8) / (t.k || 1);
        const cands = [{ a: pair / 2, cols: [i, i + 1] }];
        sizes.forEach((w, j) => { if (j === i || j === i + 1) return; cands.push({ a: w, cols: [j, i] }, { a: pair - w, cols: [j, i + 1] }); });
        const best = cands.filter((c) => c.a >= MIN && c.a <= pair - MIN).reduce((b, c) => (Math.abs(c.a - a) < Math.abs(b.a - a) ? c : b), { a: Infinity });
        if (Math.abs(best.a - a) <= lim) { a = best.a; eq = best.cols; }
      }
      let out;
      const fSum = tr0[i]?.endsWith('fr') && tr0[i + 1]?.endsWith('fr') ? parseFloat(tr0[i]) + parseFloat(tr0[i + 1]) : NaN;
      if (fSum >= 2 * FR_EPS) {
        /* 12895 ③ⓑ — 두 fr 열의 fr 합을 지키며 나눔 = 다른 열 글자·너비 손 0 · px 숫자를 fr 로 남기지 않음 */
        const fa = Math.min(_r4(fSum - FR_EPS), Math.max(FR_EPS, _r4(fSum * a / pair)));   // 반올림 «뒤» 양쪽 바닥
        out = tr0.slice(); out[i] = `${fa}fr`; out[i + 1] = `${Math.max(FR_EPS, _r4(fSum - fa))}fr`;
      } else {
        /* px 열이 낀 짝(또는 짝 fr 합 < 2·FR_EPS) — 옛처럼 모두 «지금 px 비율» fr 로 · 단 합 = 열 수(평균 1fr)로 맞춤 */
        const next = sizes.slice(); next[i] = a; next[i + 1] = pair - a;
        const sum = next.reduce((x, y) => x + y, 0) || 1;
        out = next.map((w) => `${Math.max(FR_EPS, _r4(w * next.length / sum))}fr`);
      }
      host.dataset.gridCols = JSON.stringify(out.map((v) => ({ s: v })));
      applyFrameGrid(host);
      if (eq) {   // 같은 너비 힌트 — 그 열들(맨 윗줄 칸)의 화면 상자
        const cs = [...host.children].filter(isFrameGridCell);
        const rs = eq.map((c) => cs.filter((k) => +k.dataset.gc === c).sort((x, y) => +x.dataset.gr - +y.dataset.gr)[0]?.getBoundingClientRect()).filter(Boolean);
        window.smartGuideMarkEqual?.(rs);
      } else window.hideSmartGuides?.();
    } else {
      /* 레드팀 교차점(RF19) — 열·행 경계가 겹친 자리를 잡아 옆으로만 끌면 d=0 에도 auto 행이 지금 px 로 굳었다 → 세로 0 이면 누를 때 행 글자로 */
      if (Math.round(d) === 0) { if (host.dataset.gridRows !== rows0) { if (rows0 === undefined) delete host.dataset.gridRows; else host.dataset.gridRows = rows0; applyFrameGrid(host); } }
      else frameGridSetRowHeight(host, i, Math.max(rowFloor, Math.round(sizes[i] + d)));   // F5 바닥 = 내용 최소
      window.cardListRowDrag?.(host, i, sizes[i] + d);   // 0.9.16 카드 목록 9499 — 카드 안쪽 그리드면 끈 비율 = 모든 카드(Image ratio %) · 아니면 손 0
    }
    const ov = document.getElementById('ss-handles-overlay');
    if (ov) frameGridHandlesPosition(ov, host);
  };
  const onUp = () => {
    if (window.__fgGutterDragEnd === onUp) window.__fgGutterDragEnd = null;
    if (window.__fgRowDrag?.host === host) window.__fgRowDrag = null;   // #250
    document.removeEventListener('mousemove', onMove);
    document.removeEventListener('mouseup', onUp);
    window.hideSmartGuides?.();   // 13145 힌트 걷음
    window.pushHistory?.('그리드 경계');
    window.scheduleAutoSave?.();
    if (host.classList.contains('selected')) window.showFrameProperties?.(host);   // 패널 숫자(비율·행 높이)를 새 값으로
    else if (host.closest('.cardlist-block') && window._activeFrame?.isConnected) window.showFrameProperties?.(window._activeFrame);   // 0.9.16 카드 목록 9499 — 고른 카드·호스트 패널 Image ratio 도 끈 값으로
  };
  document.addEventListener('mousemove', onMove);
  document.addEventListener('mouseup', onUp);
  window.__fgGutterDragEnd = onUp;   // 레드팀 H7(RF18) — 끌기 중 ⌘Z 면 history.js undo 가 먼저 이 끌기를 끝냄(한 칸 쌓고 그 칸을 되돌림 · ⇧⌘Z = 끈 뒤 꼴)
}

/** 넣기 문이 «호스트»를 받았을 때 대신 쓸 칸 — 고른 것이 든 칸, 없으면 첫 칸. 호스트가 아니면 그대로. */
export function frameGridInsertTarget(frame) {
  if (!isFrameGridHost(frame)) return frame;
  if (typeof window.frameTakesInsert === 'function' && !window.frameTakesInsert(frame)) return frame;   // H11 — 오브젝트로 고른 호스트 = 밖(다음 형제)
  ensureFrameGridCells(frame);   // 칸이 빠졌으면(옛 저장본·모르는 길) 넣기 «직전»에 빈 칸으로 다시 세운다 — 로드 때는 안 한다(D1)
  const cells = [...frame.children].filter(isFrameGridCell);
  const sel = frame.querySelector('.selected');
  return (sel && cells.find(k => k.contains(sel))) || cells[0] || frame;
}

/** ★명시 입구(1단계 유일 · 숨김) — 고른 섹션의 넣기 자리에 새 그리드. 반환 = 호스트 id | null. */
/* 13579 관리자 문(꼴 A · 지디 261209 · srv ADMIN-GATE-13579.md 결정) — 새 그리드 «새로 만드는 입구»만 막음 · 저장본은 누구나 보기·편집·저장
   판정 = feature-flags animGifVisible 한 술어(쿠폰 문 editor.js _applyAdminEntryGate 와 같음 · 새 명부 0) · 공개 범위일 뿐 접근통제 아님(export-html.js:91 같은 말 · 콘솔 직부름은 막혀도 좁은 쪽)
   ★처음부터 새로 만드는 길만(툴바·이 함수 · 옛→새 변환은 이미 admin) — 있는 새 그리드 베끼기(붙여넣기·⌘D·템플릿·A/B 시안) = 편집 = 안 막음(지디 «고쳐 정함») */
export const frameGridCreateOk = () => !!window.animGifVisible?.(true, window.__admin?.state?.() ?? null);   // 관리자 몸 그대로 — 옛→새 변환 메뉴(frame-grid-convert.js) · ⌥L·⌥접기가 씀
/* 13579 풂(현빈 · 지디 261219) — 새 그리드 «새로 만드는 입구»(툴바 단추 · 이 함수) = 누구나 · 입구 전용 술어(관리자 판정 0) */
export const frameGridEntryOk = () => true;
export function addFrameGrid(opts) {
  if (!frameGridEntryOk()) return null;
  const sec = window.getSelectedSection?.();
  if (!sec) { window.showNoSelectionHint?.(); return null; }
  if (window.cardListInsertBlocked?.()) { window.showToast?.('카드 목록 안에는 그리드·카드 목록을 넣을 수 없어요 — 카드 목록 밖을 고르세요'); return null; }   // 0.9.16 카드 목록 C16
  const fresh = opts == null;   // 단추(처음 넣기) — opts 준 호출(시험·MCP·변환)은 바이트 0
  const host = makeFrameGrid(fresh ? { colGap: FRAME_GRID_NEW_GAP, rowGap: FRAME_GRID_NEW_GAP, rows: [FRAME_GRID_NEW_ROW_H] } : opts);   // 잘못된 크기는 여기서 던진다 — pushHistory 전에
  window.pushHistory?.();
  insertAfterSelected(sec, host);
  [host, ...host.children].forEach(f => window.bindFrameDropZone?.(f));
  if (fresh) {
    /* 대조표 ⑴(#62·#66 · 지디 261207) — 옛 두 칸 꼴: 칸마다 본문 «내용을 입력하세요.»(grid-block.js:53·78-79 GRID_CELL_DEFAULT_TEXT) · 넣은 뒤 그 그리드 고름(옛 :3384-3387)
       글은 같은 넣기 한 걸음 안(pushHistory 뒤 · 더 안 쌓음 = ⌘Z 한 번에 그리드째) */
    const txt = window.GRID_CELL_DEFAULT_TEXT || '내용을 입력하세요.';
    [...host.children].filter(isFrameGridCell).forEach((k) => {
      k.style.justifyContent = 'center'; k.dataset.justifyContent = 'center';   // 현빈 13038 86 — 새 칸 세로 가운데(옛 그리드 기본 = top · grid-block.js:69 · opts 길·옛 문서 손 0)
      const { block } = makeTextBlock('body');
      const ce = block.querySelector('[class^="tb-"]');
      if (ce) { ce.style.whiteSpace = 'pre-wrap'; ce.textContent = txt; ce.dataset.isPlaceholder = 'true'; ce.dataset.placeholder = txt; }
      frameGridCellTextSize(k, ce, 'tb-body');   // 13249 ⑨ 칸 기본 글 24   // 12895 ① 플레이스홀더(옛 grid-block.js:2748 같은 표지)
      k.appendChild(block); window.bindBlock?.(block);
    });
    window.deselectAll?.();
    sec.classList.add('selected'); window.syncLayerActive?.(sec);
    host.classList.add('selected'); window._activeFrame = host;
    window.showFrameProperties?.(host); window.showFrameHandles?.(host);
    host.scrollIntoView?.({ block: 'nearest' });
  }
  window.buildLayerPanel?.();
  window.scheduleAutoSave?.();
  return host.id;
}

/* #245(현빈 GO · 지디 판) — Stack·Free 프레임 위·아래 ＋ → 그 프레임을 «제자리» 새 그리드 1열 2행으로(id·이름·자리·크기·꾸밈 그대로 · 블럭 복제 0)
   칸 1 = 옛 자식 통째(Stack = 칸이 흐름 정렬·간격 이어받음 · Free = 칸이 자유 배치 + 자식 좌표 그대로 + 행 = 옛 안 높이) · 칸 2 = 빈 칸(위 ＋ = 빈 칸이 행 0)
   저장 = 새 그리드 호스트 꼴 그대로(새 키 0) · ⌘Z 한 번 = 옛 프레임(체크포인트 + 표본 · 열/행 ＋ 와 같은 짝) · 문 = 새로 만드는 문(frameGridCreateOk)과 같음
   빼는 것 = 그리드 칸·칸 안 프레임(그리드 속 그리드 = 따로 정할 일) · 글/도형 래퍼 · 슬라이드 칸 · 컴포넌트 preset 꼴 */
const _STACK_FLOW_KEYS = ['alignItems', 'justifyContent', 'gap'];
export function frameToGridOk(ss) {
  return !!(ss && ss.classList && ss.classList.contains('frame-block') && frameLayoutOf(ss) !== 'grid'
    && ss.dataset.gridCell !== 'true' && ss.dataset.sldCell !== '1' && ss.dataset.textFrame !== 'true' && ss.dataset.group !== 'true'   /* #245 지디 판 — 그룹 = ＋ 0 · 변환 0 */
    && !ss.querySelector(':scope > .shape-block') && !Object.keys(ss.dataset).some((k) => /Preset$/.test(k))
    && !ss.parentElement?.closest('[data-grid-cell="true"]') && frameGridEntryOk());   // 13579 일반 공개: 새 그리드 넣기 입구 = frameGridEntryOk(변환 메뉴만 관리자)
}
export function frameToGrid(ss, dir) {
  if (!frameToGridOk(ss)) return false;
  const free = ss.dataset.freeLayout === 'true', right = dir === 'right';   /* #245 현빈 피드백 — ＋ = 아래(행) · 우측(열) · 위 ＋ 걷음 */
  const cs = getComputedStyle(ss);
  const innerH = Math.max(FRAME_GRID_CELL_MIN_H, Math.round(ss.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom)));
  window.ensureHistoryCheckpoint?.('그리드로 전');
  /* 옮길 자식 = 블럭만(frameGridBlockBgOff 거름과 같은 술어) — 배경 층·리사이즈 손잡이는 호스트에 남음 */
  const kids = [...ss.children].filter((c) => !c.classList.contains('frame-resize-handle') && !c.classList.contains('sec-bg-clip') && (isBlockEl(c) || !isEmptyShell(c)));
  const full = _makeCell(0, 0, 1, 1, {});
  /* #245 ⑥(현빈 · 지디) — Free = 칸 1 이 곧 자유 배치 칸(칸 data-free-layout · 자식 절대 좌표 그대로 · 감싼 틀 0 = Stack 출발과 같은 «칸 → 내용 바로»)
     절대 자식은 높이를 안 줘 행 auto 면 칸이 0 으로 접힘 → 그 행 = 옛 안 높이 px(아래 gridRows)
     shortcut: Free 호스트 패딩이 있으면 자식이 그만큼 안으로 밀림(Free 기본 패딩 0) — 패딩 든 Free 가 보이면 패딩만큼 좌표 보정 */
  full.append(...kids);
  if (free) { full.dataset.freeLayout = 'true'; delete ss.dataset.freeLayout; }
  if (!free) for (const k of _STACK_FLOW_KEYS) {   // 호스트에 남으면 grid 칸 자리(align-items 등)를 흔든다 → 칸 1 로
    if (ss.style[k]) { full.style[k] = ss.style[k]; ss.style[k] = ''; }
    if (ss.dataset[k] !== undefined) { full.dataset[k] = ss.dataset[k]; delete ss.dataset[k]; }
  }
  /* #245 현빈 ② (앞 ⑦ «호스트에 남김» 거둠) — 프레임 배경 = 칸으로 옮김(칸 1 ← 호스트 · 칸 2 = 아래 _copyPrevTrack 사본) · 호스트 = 투명(makeFrameBlock bg 꼴) */
  const _bgCss = Object.fromEntries(_BG_CSS.map((k) => [k, ss.style[k]]));   // 먼저 다 읽음 — background 단축을 지우면 긴 이름도 같이 비어 칸에 빈 값이 갔다(R15 칸 rgba0)
  const rot = ss.dataset.bgRotate, lay = ss.querySelector(':scope > .sec-bg-clip');   // 회전 키 · 그림 층(색보정 filter + data-adj-* 를 든 유일한 자리) — 아래 두 칸으로
  if (!_bgSeeThrough(ss)) {   // 지디 판(가) — 저장 키 잣대: data-bg 가 있고 투명(α0) 아니면(기본 흰·회색 포함) 또는 그림·체커 = 옮김 · 키 없음/투명 = 안 옮김(칸 투명)
    for (const k of _BG_CSS) { full.style[k] = _bgCss[k]; ss.style[k] = ''; }
    for (const k of _BG_DS) { if (ss.dataset[k] != null) full.dataset[k] = ss.dataset[k]; else delete full.dataset[k]; if (k !== 'bg') delete ss.dataset[k]; }
    _setCellDecoCls(full, _cellDecoCls(ss)); _setCellDecoCls(ss, { op: '', hasOp: false, empty: false });
    ss.dataset.bg = 'transparent'; ss.style.background = 'transparent';
    window.removeBgLayer?.(ss); delete ss.dataset.bgRotate;   // 그림이 칸으로 감 — 호스트에 층·회전 0
  }
  /* #245 현빈 피드백 ⑤ — 새 꼴 짜지 않고 새 그리드 제 ＋ 길 그대로: 1×1 호스트 → frameGridResize + _copyPrevTrack(아래 = 행 · 우측 = 열 · 칸 2 = 칸 1 사본 · id 새로) */
  ss.dataset.layout = 'grid';
  ss.dataset.gridCols = JSON.stringify([{ s: '1fr' }]);
  ss.dataset.gridRows = JSON.stringify([{ s: free ? innerH + 'px' : 'auto' }]);
  ss.dataset.gridColGap = String(FRAME_GRID_NEW_GAP); ss.dataset.gridRowGap = String(FRAME_GRID_NEW_GAP);
  ss.append(full);
  applyFrameGrid(ss);
  window.bindFrameDropZone?.(full);
  frameGridResize(ss, right ? 2 : 1, right ? 1 : 2);
  const cell2 = readFrameGrid(ss).cells.find((k) => k.r === (right ? 0 : 1) && k.c === (right ? 1 : 0))?.el;
  if (free && cell2) cell2.dataset.freeLayout = 'true';   // ⑥ 사본 칸도 자유 배치(베낀 자식 = 절대 좌표) · 칸 꾸밈 복제(_CELL_DECO_DS)엔 이 키가 없어 여기서
  _copyPrevTrack(ss, right ? 'col' : 'row');   // ② 칸 2 = 칸 1 꾸밈 사본(옮겨 온 배경 포함)
  /* 그림 다시 그림(R15b · #314 꼴) — 회전·층은 꼭 _copyPrevTrack «뒤»: 먼저 두면 회전+투명도 칸 2 에 층이 먼저 서서 «빈 칸 아님» → 내용을 안 베낌
     sync = 투명도 칸은 본체를 비워 ::before 만(이중 배경 0) · 층이 필요 없으면 apply 가 치움(판정 = needsBgLayer 한 자리) */
  for (const k of [full, cell2]) if (k?.dataset.bgImg) {
    if (rot) k.dataset.bgRotate = rot;
    if (lay) k.prepend(lay.cloneNode(true));
    window.applyFrameBgImageInline?.(k); window.syncFrameBgVars?.(k);
  }
  window.pushHistory?.('그리드로');
  window.hideFrameHandles?.(); window.showFrameHandles?.(ss);
  window.showFrameProperties?.(ss);
  window.buildLayerPanel?.();
  window.scheduleAutoSave?.();
  return true;
}
function _toGridBtns(overlay, ss) {
  const free = ss.dataset.freeLayout === 'true';
  for (const dir of ['down', 'right']) {
    const b = document.createElement('div');
    b.className = 'fg-add fg-to-grid'; b.dataset.dir = dir;   // data-axis 없음 = 그리드 호스트 열/행 ＋ 와 갈림
    b.title = `칸 추가 — ${dir === 'right' ? '우측' : '아래'}에 같은 칸(새 그리드로)`;
    b.innerHTML = '<svg viewBox="0 0 10 10" width="10" height="10" aria-hidden="true"><path d="M5 1v8M1 5h8" stroke="currentColor" stroke-width="1.5" fill="none"/></svg>';
    b.addEventListener('mousedown', (e) => { e.stopPropagation(); if (_mod(e)) _passUnder(e, ['pointerdown', 'mousedown']); });
    b.addEventListener('click', (e) => { e.stopPropagation(); if (_mod(e)) _passUnder(e, ['click']); else frameToGrid(ss, dir); });
    b.addEventListener('contextmenu', (e) => { if (!_mod(e)) return; e.preventDefault(); e.stopPropagation(); _passUnder(e, ['contextmenu']); });   // 맥 ctrl+클릭 = contextmenu 만 옴 · 맨 우클릭은 옛대로
    overlay.appendChild(b);
  }
}
/* #245 지디 판 — ⇧·⌘·ctrl·⌥ 누름은 ＋ 가 안 받고 그 점 밑 요소로 넘긴다(⇧클릭 다중고름이 밑 블럭에 닿게 · 맨 클릭만 ＋) */
const _mod = (e) => e.shiftKey || e.metaKey || e.ctrlKey || e.altKey;
function _passUnder(e, types) {
  const bs = [...document.querySelectorAll('.fg-to-grid')]; bs.forEach((b) => { b.style.pointerEvents = 'none'; });
  const under = document.elementFromPoint(e.clientX, e.clientY); bs.forEach((b) => { b.style.pointerEvents = 'auto'; });
  if (!under) return;
  const o = { bubbles: true, cancelable: true, view: window, clientX: e.clientX, clientY: e.clientY, screenX: e.screenX, screenY: e.screenY, button: e.button, buttons: e.buttons, detail: e.detail, shiftKey: e.shiftKey, metaKey: e.metaKey, ctrlKey: e.ctrlKey, altKey: e.altKey };
  for (const t of types) under.dispatchEvent(t.startsWith('pointer') ? new PointerEvent(t, { ...o, pointerId: 1, pointerType: 'mouse', isPrimary: true }) : new MouseEvent(t, o));
}
/* #245 — 아래 ＋ 상자(x·y·D 화면 px)가 섹션 안 다른 블럭의 «가운데»를 덮나 = 그 블럭을 누르려다 그리드가 되는 자리(갭 = 빈 자리라 안 셈)
   문서 차례 아니라 좌표로 봄 — 떠 있는 것은 .section-inner 밖(섹션 직속)이고 자유 배치·가로 줄은 차례 ≠ 자리
   블럭 아닌 그릇(.row·.col·합친 몸)과 ss 를 품은 블럭은 안으로 · 상자와 안 겹친 가지는 안 들어감(rAF 마다 돎) · ss 위 끝부터 선 것 = 뒤 배경판이라 안 셈
   shortcut: 다음 섹션의 블럭은 안 봄 — 붙은 섹션에서 같은 말이 나오면 다음 섹션까지 넓힘 */
function _plusCoversBlock(ss, r, x, y, D) {
  const covers = (n) => {
    if (n === ss || n.classList.contains('gap-block')) return false;
    const q = n.getBoundingClientRect();
    if (q.right < x || q.left > x + D || q.bottom < y || q.top > y + D) return false;
    if (!isBlockEl(n) || n.contains(ss)) return [...n.children].some(covers);
    const cx = q.left + q.width / 2, cy = q.top + q.height / 2;
    return q.width > 0 && q.height > 0 && q.top > r.top && cx >= x && cx <= x + D && cy >= y && cy <= y + D;
  };
  return [...(ss.closest('.section-block')?.children || [])].some(covers);
}
function _toGridBtnsPosition(overlay, ss) {
  const r = ss.getBoundingClientRect(), D = 18, down = overlay.querySelector(':scope > .fg-to-grid[data-dir="down"]');
  const hide = !!down && _plusCoversBlock(ss, r, r.left + r.width / 2 - D / 2, r.bottom + 6, D);   // 재기 먼저 · 쓰기는 아래
  overlay.querySelectorAll(':scope > .fg-to-grid').forEach((b) => {
    Object.assign(b.style, { position: 'fixed', zIndex: '98', pointerEvents: 'auto', width: D + 'px', height: D + 'px', borderRadius: '50%', cursor: 'pointer', userSelect: 'none',
      left: (b.dataset.dir === 'right' ? r.right + 6 : r.left + r.width / 2 - D / 2) + 'px', top: (b.dataset.dir === 'right' ? r.top + r.height / 2 - D / 2 : r.bottom + 6) + 'px' });
  });
  if (down) down.style.visibility = hide ? 'hidden' : '';   // display 아님 — 보이는데 안 잡히는 ＋ 0 · 가운데가 비면 다음 rAF 에 다시 뜸
}

if (typeof window !== 'undefined') {
  window.frameGridPickedRange = (host) => { const ks = [...host.querySelectorAll(':scope > .' + PICK)]; if (ks.length < 2) return null; const g = readFrameGrid(host), cs = g.cells.filter((k) => ks.includes(k.el));
    return { r0: Math.min(...cs.map((k) => k.r)), c0: Math.min(...cs.map((k) => k.c)), r1: Math.max(...cs.map((k) => k.r + k.rs - 1)), c1: Math.max(...cs.map((k) => k.c + k.cs - 1)), n: ks.length }; };
  window.frameGridClearPicks = () => { _picks().forEach((k) => k.classList.remove(PICK)); _rangeRectSync(); };
  Object.assign(window, { frameGridRenderPath, frameGridBulkFrom, frameGridPickAt, frameGridEntryOk, frameGridCopyRow, frameGridNoteCellCopy, frameGridBlockBg, frameGridBlockBgOff, frameGridSetChecker, frameGridBlockBgBlocked, frameGridBbgBleed, isGridBbgWrap, frameGridStripNegGap, frameGridHasMerges, frameGridReflowCells, frameGridHandlesForInner, frameLayoutOf, isFrameGridHost, isFrameGridCell, readFrameGrid, applyFrameGrid, makeFrameGrid, addFrameGrid, frameGridScaleRows, frameGridEscUp, frameGridBandSel, frameGridCellName, frameGridCellLabel, frameGridCellDisplayName, frameGridCellTextSize, frameGridPickCells, frameGridCreateOk, frameGridInsertTarget, ensureFrameGridCells, frameGridResize, frameGridSetGap, frameGridSetColRatio, frameGridSetRowHeight, frameGridMerge, frameGridUnmerge, frameGridHandlesCreate, frameGridHandlesPosition, frameGridHandlesRemove, frameToGrid, frameToGridOk, frameGridMoveTrack, frameGridRemoveTrack, frameGridCopyCells, frameGridPasteCells, frameGridClipInfo, isGridLinesLayer, readFrameGridLines, frameGridSetLines, frameGridLineRects, frameGridLinesSync, frameGridLinesSyncAll, frameGridHtmlSansLines, frameGridPinToggle, frameGridFitPinned, frameGridPinned });
}

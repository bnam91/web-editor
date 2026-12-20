/* ═══════════════════════════════════════════════════════════════════════════
   overlay-float.js — «오버레이(플로팅)» 공용 모듈 (텍스트 · 도형 · 에셋)
   ───────────────────────────────────────────────────────────────────────────
   «오버레이» = Figma 의 Ignore Auto Layout. 오토레이아웃(row/frame) 흐름에 속한 블록을
   흐름에서 빼서 섹션 위에 position:absolute 로 띄운다. 다시 누르면 원래 자리로 복귀한다.

   ★2026-09-20 (0920b-overlay-extend, 현빈 원문 3번 «도형 블럭과 에셋 블럭에도 오버레이
     버튼·기능», 카드 T-052) — 원래 이 코드는 js/props/prop-text-wireup-overlay.js 안에
     «텍스트 전용»으로 있었다. 도형·에셋으로 넓히면서 «베끼지 않고» 이 파일로 옮겼다.
     그 파일은 2026-09-15~16 사이 후속 P0 수정만 11커밋을 받았다(회전축 어긋남 · 클램프
     범위 · 재부모 좌표 점프 · contenteditable 가드 · 복귀 섹션 오인 …). 사본을 만들면
     그 11개를 두 번 더 만든다 ⇒ 타입 차이는 «어댑터 한 곳»(posElOf)으로만 흡수한다.

   ★타입별로 다른 것은 «위치를 쥔 요소»(posEl) 하나뿐이다.
     · 텍스트  : .frame-block[data-text-frame="true"] 래퍼 (텍스트는 항상 이 래퍼에 담긴다)
     · 도형    : 자유배치 래퍼 프레임 (shape-frame.js shapeFrameOf — 판정 SSOT, ⛔재구현 금지)
     · 에셋    : .asset-block 자신
   나머지(진입/이탈/드래그/좌표규약 dataset.offsetX·offsetY)는 «완전히 같다».

   ⛔import 는 순수 모듈만(frame-geometry.js · shape-frame.js). DOM 하네스 테스트가 이
     그래프를 그대로 서빙한다 — overlay-handles.js 처럼 무거운 모듈을 끌어들이지 마라.
═══════════════════════════════════════════════════════════════════════════ */

import { rotatedAABB, blockRotationDeg } from './frame-geometry.js';
import { shapeFrameOf, isShapeFrame } from './shape-frame.js';

function _zoom() {
  return (window.currentZoom || 40) / 100;
}

/* ★«위치를 쥔 요소» 해석 — 타입 어댑터. 이 함수가 이 파일의 유일한 타입 분기다. */
export function posElOf(block) {
  if (!block || block.nodeType !== 1 || !block.classList) return null;
  /* ⛔텍스트 판정은 «클래스 이름»이 아니라 조상 래퍼로 한다 — 옛 _posElOf 와 한 글자도 다르지
     않게. 호출부가 넘기는 것은 .text-block 일 때도 있고 그 «안쪽 글자 요소»(.tb-h2 …)일 때도
     있다(prop-text 배선·DOM 하네스 둘 다 후자를 넘긴다). 클래스로 좁히면 그 경우가 조용히
     자기 자신으로 떨어져 진입/이탈이 엉뚱한 요소에 걸린다(실측: 회귀 5건). */
  const tf = block.closest?.('.frame-block[data-text-frame="true"]');
  if (tf) return tf;
  if (block.classList.contains('shape-block')) {
    // ⛔래퍼 판정을 여기서 다시 적지 않는다 — shape-frame.js 가 SSOT.
    return shapeFrameOf(block) || block;
  }
  /* 에셋은 자기 자신이 단위다. ⚠️.col 안(img2/img3 프리셋)에 있으면 띄우는 동안 그 컬럼이
     비어 레이아웃이 재배치된다 — 복귀는 overlayReturnParent 로 정확히 되지만, 「에셋만 뺄지
     row 째 띄울지」는 현빈 미확정(0920b 보고서 notDone). 지금은 «그 블록만» 띄운다. */
  return block;
}

/* 선택 아웃라인(보라)을 받을 «선택 호스트» — selection-overlay.js _hostOf 와 같은 판정.
   텍스트는 래퍼가 호스트지만(=posEl), 도형은 «.shape-block 자신»이 호스트다(래퍼에만 심으면
   보라가 안 뜬다). 래퍼와 도형이 둘 다 .selected 가 될 수 있으므로 둘 다에 심는다. */
function _selHostsOf(posEl) {
  const out = [posEl];
  const inner = posEl.querySelector?.(':scope > .shape-block');
  if (inner) out.push(inner);
  return out;
}

function _ensureId(el) {
  if (!el.id) {
    el.id = (typeof window.genId === 'function')
      ? window.genId('anchor')
      : ('anchor_' + Math.random().toString(36).slice(2, 9));
  }
  return el.id;
}

export function isFloat(posEl) {
  return !!posEl && posEl.dataset?.overlayBlock === 'true';
}

/* ★위치를 쓰는 «단 하나의» 자리 — zoom-block.js _applyZoomPos(⑲)와 같은 규약.
   dataset.offsetX/offsetY 가 SSOT 고, style 은 그걸 되읽어 쓴다. */
export function _applyOverlayPos(posEl, x, y) {
  posEl.dataset.offsetX = String(Math.round(x));
  posEl.dataset.offsetY = String(Math.round(y));
  posEl.style.left = posEl.dataset.offsetX + 'px';
  posEl.style.top  = posEl.dataset.offsetY + 'px';
  _syncPanelXY(posEl);
  _secClip(posEl);
}

/* ★현빈 261123(t13E-07) — 섹션 직속 떠 있는 단위의 섹션 밖 크롭 값(--sec-clip)을 적는다. 식은 스티커와 한 벌(sticker-block.js _updateStickerSecClip).
   적는 때 = 움직임(_applyOverlayPos) · 크기 바뀜(아래 RO · bindFloatMoveDrag 에서 붙임) · 섹션 크기 바뀜(section-height.js). 켜고 끄기는 CSS(섹션 밖 보이기 · editor-blocks.css).
   ★#267·#268(T3-15590-04·05) — 돌린(transform 있는) 단위는 inset 이 아니라 polygon: clip-path 는 요소의 «돌기 전» 좌표에 걸려 같이 돈다 ⇒
     섹션 사각형 네 귀를 요소 좌표로 옮겨(계산된 transform 의 역 · transform-origin 둘레) 그 꼴로 자른다(스티커 1013t2C2 와 같은 생각 · 회전만 아니라 아무 transform).
     옛 «회전 전 상자 inset» = 섹션 밖 점은 남고(#267) 안쪽 점은 깎였다(#268). */
function _secClip(posEl) {
  const sec = posEl?.parentElement;
  if (posEl?.dataset?.overlayBlock !== 'true' || !sec?.classList?.contains('section-block')) { posEl?.style?.removeProperty?.('--sec-clip'); return; }
  /* ★자르는 선 = «섹션 사각형»(Figma Clip content). 스티커 식(inset ≥ 0)은 «제 상자»로 잘라 상자 밖에 그려지는 손잡이(자유변형 모서리 · 선택 손잡이)까지
     섹션 안에서 잘랐다 — 스티커는 고르면 크롭을 풀지만 오버레이는 고른 채로도 자른다(위 CSS). 안쪽 변은 음수 inset = 섹션 경계까지 넓힘.
     (열차 train/0913-a 전수 ft-overlay-corner-123 C·D · cmp-overlay F4 · w2c-1020t2 · scratch-layer-order L9b) */
  const x = posEl.offsetLeft, y = posEl.offsetTop, w = posEl.offsetWidth, h = posEl.offsetHeight, SW = sec.clientWidth, SH = sec.clientHeight;
  const cs = getComputedStyle(posEl), m = cs.transform && cs.transform !== 'none' ? new DOMMatrix(cs.transform) : null;
  let v;
  if (w && h && m && !m.isIdentity) {
    const [ox, oy] = cs.transformOrigin.split(' ').map(parseFloat), inv = m.inverse(), r1 = (n) => Math.round(n * 10) / 10;
    const box = [[0, 0], [w, 0], [w, h], [0, h]].map(([a, b]) => m.transformPoint(new DOMPoint(a - ox, b - oy))).map((p) => [p.x + ox + x, p.y + oy + y]);   // 보이는 네 귀(섹션 좌표)
    if (box.every(([X, Y]) => X >= 0 && Y >= 0 && X <= SW && Y <= SH)) { posEl.style.removeProperty('--sec-clip'); return; }
    const pt = (X, Y) => { const p = inv.transformPoint(new DOMPoint(X - x - ox, Y - y - oy)); return `${r1(p.x + ox)}px ${r1(p.y + oy)}px`; };   // 섹션 좌표 → 요소 좌표
    v = `polygon(${pt(0, 0)}, ${pt(SW, 0)}, ${pt(SW, SH)}, ${pt(0, SH)})`;
  } else {
    if (!w || !h || (x >= 0 && y >= 0 && x + w <= SW && y + h <= SH)) { posEl.style.removeProperty('--sec-clip'); return; }
    v = `inset(${Math.round(-y)}px ${Math.round(x + w - SW)}px ${Math.round(y + h - SH)}px ${Math.round(-x)}px)`;
  }
  if (posEl.style.getPropertyValue('--sec-clip') !== v) posEl.style.setProperty('--sec-clip', v);   // 같은 값이면 안 씀(섹션 감시자 헛쓰기 → 자동저장 안 깨움 · 스티커 식과 같은 규약)
}
if (typeof window !== 'undefined') window._overlaySecClip = _secClip;   // section-height.js 섹션 크기 바뀜 때(스티커 식 아님 — 섹션 사각형으로 자름)
const _secClipRO = typeof ResizeObserver === 'function' ? new ResizeObserver((es) => es.forEach((e) => _secClip(e.target))) : null;

/* ★371 ZORDER-BRACKET-IN-SECTION-01(지디 판정 ㉮ 261203 · Figma 기준) — 흐름 블럭의 «그리는 층». 흐름 자리는 그대로다.
   저장 키 data-z-layer = 흐름 단위(.section-inner 직속)가 «바로 위에» 그려지는 섹션 직속 떠 있는 것([data-overlay-block])의 id(닻). 없음 = 옛과 같음(떠 있는 것 전부 아래).
     ★리뷰 r1 M1 — 개수가 아니라 닻(id)이다: 떠 있는 것을 지우거나·풀거나·묶거나·순서를 바꿔도 손 안 댄 것과 T 의 위아래가 그대로다.
   그리기: 떠 있는 것은 CSS z 80(editor-blocks.css) — 층 올린 흐름이 있을 때만 그 아래 칸 떠 있는 것에 --ovz(80 미만)를, 흐름 단위에 --flz 를 적는다. 맨 위 칸은 80 그대로(값 안 씀) ⇒ 키 없는 문서는 바이트 무변.
   가림막(shape-redact) 떠 있는 것은 81 고정(리뷰 r1 H1) — 흐름 층은 첫 가림막 «아래»까지만 오른다(패널·캔버스 같은 순서 · L2).
   «겹침 있음» = 흐름 단위 상자와 떠 있는 것 상자가 섹션 좌표로 가로·세로 둘 다 ≥1px(tests/dom/zorder-flow-over-float-371). */
const _ovsOf = (sec) => [...(sec?.children || [])].filter((c) => c.dataset?.overlayBlock === 'true');
const _isRedact = (o) => !!(o.matches?.('.shape-block.shape-redact') || o.querySelector?.('.shape-block.shape-redact'));
const _capOf = (ovs) => { const r = ovs.findIndex(_isRedact); return r < 0 ? ovs.length : r; };   // 흐름 층이 오를 수 있는 끝 = 첫 가림막 앞
export function flowLayerUnitOf(el) {
  const inner = el?.closest?.('.section-block > .section-inner');
  if (!inner) return null;
  let u = el; while (u && u.parentElement !== inner) u = u.parentElement;
  return u && !u.classList.contains('drop-indicator') ? u : null;
}
/** 층 k = 닻 떠 있는 것의 DOM 순번(1부터) · 0 = 안 올림 */
export function flowLayerK(unit) {
  const id = unit?.dataset?.zLayer; if (!id) return 0;
  const ovs = _ovsOf(unit.closest('.section-block'));
  return Math.min(ovs.findIndex((o) => o.id === id) + 1, _capOf(ovs));
}
/** 흐름 단위와 겹친 떠 있는 것의 DOM 순번(1부터) */
export function flowOverlaps(unit) {
  const sec = unit?.closest?.('.section-block'); if (!sec) return [];
  const s = sec.getBoundingClientRect(), k = (s.width / (sec.offsetWidth || 1)) || 1, r = unit.getBoundingClientRect();
  return _ovsOf(sec).map((o, i) => { const q = o.getBoundingClientRect();
    const w = (Math.min(r.right, q.right) - Math.max(r.left, q.left)) / k, h = (Math.min(r.bottom, q.bottom) - Math.max(r.top, q.top)) / k;
    return (w >= 1 && h >= 1) ? i + 1 : 0; }).filter(Boolean);
}
/** ⌘] = dir 'down'(앞으로) · ⌘[ = 'up' · toEnd = ⌘⌥(섹션 안 맨 앞/맨 뒤). 돌려줌: null = 흐름 갈래로 · 'end' = 더 갈 곳 없음 · 수 = 새 층 */
export function planFlowLayer(unit, dir, toEnd) {
  const ovs = _ovsOf(unit.closest('.section-block')), cap = _capOf(ovs), k = flowLayerK(unit);
  const ov = flowOverlaps(unit).filter((i) => i <= cap);   // 리뷰 r2 N4 — 가림막(과 그 뒤)만 겹치면 겹침 없음과 같다 = 371 전 흐름 순서
  if (!ov.length) return (k && dir === 'up') ? 0 : null;   // L3 — 올린 채 안 겹치게 된 단위는 ⌘[ 로 층을 내린다
  let nk;
  if (dir === 'down') nk = toEnd ? cap : ov.find((i) => i > k && i <= cap);
  else if (toEnd) nk = 0;
  else { const j = [...ov].reverse().find((i) => i <= k); nk = j == null ? undefined : j - 1; }
  return (nk == null || nk === k) ? 'end' : nk;
}
/** #297 ① — 떠 있는 것 ov 를 ⌘](down)·⌘[(up) 할 때 «바로 위/아래 층에 올린 그라데이션»(겹친 것)을 먼저 지난다 = 그 단위의 층을 한 칸 옮김. 돌려줌 [단위, 새 층] 목록(빈 목록 = 옛 길) */
export function liftedPastPlan(ov, dir) {
  const sec = ov?.parentElement; if (!sec?.classList?.contains('section-block')) return [];
  const i = _ovsOf(sec).indexOf(ov) + 1, want = dir === 'down' ? i : i - 1;
  if (!i || want < 1) return [];
  const lifted = [...sec.querySelectorAll(':scope > .gradient-block[data-z-layer]')];   // 그라데이션만 — 흐름 단위(371)는 떠 있는 것 ⌘] 가 안 지남(zorder-flow-over-float-371 Z14 «손 안 댄 S2 는 T 위 그대로»)
  return lifted.filter((u) => flowLayerK(u) === want && flowOverlaps(u).includes(i)).map((u) => [u, dir === 'down' ? i - 1 : i]);
}
const _dropLayer = (u) => { delete u.dataset.zLayer; u.style.removeProperty('--flz'); };
export function setFlowLayer(unit, nk) {
  const sec = unit.closest('.section-block');
  if (nk > 0) unit.dataset.zLayer = _ensureId(_ovsOf(sec)[nk - 1]);
  else _dropLayer(unit);
  applySectionLayers(sec);
}
/* 닻 다시 잡기(리뷰 r1 M1·M2) — 마지막으로 적은 칸 값(--ovz < --flz = T 아래였던 것)이 «그때의 아래 묶음»을 들고 있다.
   ㉠ 닻이 다른 섹션에 있다(붙여넣기·끌어 옮김) → 층 0 ㉡ 닻이 이 섹션 떠 있는 것에서 빠졌다(지움·풀기·묶기) → 아래였던 것 중 남은 맨 뒤
   ㉢ 아래 묶음이 앞에서부터 이어지지 않는다(떠 있는 것 순서를 바꿨다) → 고른(옮긴) 것을 뺀 아래였던 것 중 맨 뒤 — 손 안 댄 것과 T 의 위아래는 그대로. */
const _homeOf = new WeakMap();   // 단위 → 마지막으로 층을 받은 섹션(런타임만 · 저장 안 함 · 끌어 옮긴 T 와 떠난 닻을 가른다)
function _reanchor(u, sec, ovs) {
  const id = u.dataset.zLayer, a = ovs.find((o) => o.id === id), flz = parseInt(u.style.getPropertyValue('--flz'), 10);
  const below = (o) => { const v = parseInt(o.style.getPropertyValue('--ovz'), 10); return v < flz; };
  if (a && (isNaN(flz) || !ovs.some((o, i) => i && below(o) && !below(ovs[i - 1])))) return a;
  if (!a) { const el = id && document.getElementById(id);
    const stayed = _homeOf.has(u) ? _homeOf.get(u) === sec : (!el && ovs.some(below));   // 리뷰 r2 N3 — T 는 그대로고 닻만 다른 섹션으로 갔으면 지우기와 같은 길 · r3 F2(414) 칸 값 어림은 닻이 없을 때만(⌘Z 뒤 다른 섹션 닻 = 옮긴 T → 층 0)
    if (isNaN(flz) || (el && el.closest('.section-block') !== sec && !stayed)) return null; }
  const moved = (o) => !!(o.matches('.selected') || o.querySelector('.selected'));
  return ovs.filter((o) => below(o) && !(a && moved(o))).pop() || null;
}
/** 섹션의 층 값(--ovz · --flz)을 data-z-layer 에서 다시 낸다 — 층 올린 흐름이 없으면 아무것도 안 남긴다 */
export function applySectionLayers(sec) {
  if (!sec?.classList?.contains('section-block')) return;
  const ovs = _ovsOf(sec), inner = sec.querySelector(':scope > .section-inner');
  const lifted = [...(inner ? inner.querySelectorAll(':scope > [data-z-layer]') : []), ...sec.querySelectorAll(':scope > .gradient-block[data-z-layer]')];   // #297 — 섹션 직속 그라데이션도 같은 닻 층(gradient-select.js gradientLayerOrder)
  lifted.forEach((u) => { const a = _reanchor(u, sec, ovs); if (!a) _dropLayer(u); else if (u.dataset.zLayer !== _ensureId(a)) u.dataset.zLayer = a.id; });   // 리뷰 r2 N1 같은 값은 안 쓴다(변이 0 · 130 값싼 문) · N5 id 없는 닻
  const live = lifted.filter((u) => flowLayerK(u) > 0);
  live.forEach((u) => _homeOf.set(u, sec));
  lifted.forEach((u) => { if (!live.includes(u)) _dropLayer(u); });
  const ks = [...new Set(live.map(flowLayerK))].sort((a, b) => a - b), base = 80 - 2 * ks.length;
  const band = (i) => ks.filter((k) => k < i).length;   // 떠 있는 것 i 아래에 낀 흐름 층 수
  ovs.forEach((o, ix) => { const z = base + 2 * band(ix + 1);
    if (z === 80) o.style.removeProperty('--ovz'); else if (o.style.getPropertyValue('--ovz') !== String(z)) o.style.setProperty('--ovz', String(z)); });
  /* zfront ③(지디 판 · 탑 261220 덧) — 띠는 안 넓힌다(떠 있는 것 값 = 옛 그대로 · 30번 넣어도 띠 밑 무변).
     맨 위 칸(떠 있는 것 다 위 · k ≥ 떠 있는 것 수)만 단위마다 한 칸씩 위로(79·80·81…) — 차례 = 이미 매긴 --flz 오름 · 새로 든 것(값 0)은 맨 뒤(= 맨 위) · DOM 앞에 넣어도 위.
     그 밖 칸 = 옛 값 하나(같은 z · DOM 차례) */
  const topK = ks.length ? ks[ks.length - 1] : -1, flzOf = (u) => parseInt(u.style.getPropertyValue('--flz'), 10) || Infinity;
  ks.forEach((k) => {
    const us = live.filter((u) => flowLayerK(u) === k), z0 = base + 2 * band(k) + 1;
    const ord = k === topK && k >= ovs.length ? us.map((u, i) => [u, i]).sort((a, b) => (flzOf(a[0]) - flzOf(b[0])) || (a[1] - b[1])).map(([u]) => u) : us;
    ord.forEach((u, i) => { const z = String(k === topK && k >= ovs.length ? z0 + i : z0); if (u.style.getPropertyValue('--flz') !== z) u.style.setProperty('--flz', z); });
  });
}
/** zfront ③(지디 판) — 층 올린 흐름이 있는 섹션에 새로 든 흐름 단위 = 맨 위 칸에 붙여 그 섹션 맨 위로 · 층 표식 없는 섹션은 옛대로(무접촉) */
export function liftNewFlowUnit(el) {
  const u = flowLayerUnitOf(el); if (!u || u !== el || u.dataset.zLayer) return;   // 새 것 자신이 흐름 단위일 때만(프레임 안에 든 것은 그 프레임 층을 안 건드림)
  const sec = u.closest('.section-block'), inner = sec?.querySelector(':scope > .section-inner');
  const top = [...(inner?.querySelectorAll(':scope > [data-z-layer]') || [])].filter((x) => x !== u).sort((a, b) => flowLayerK(b) - flowLayerK(a))[0];
  if (!top || !flowLayerK(top)) return;
  u.dataset.zLayer = top.dataset.zLayer;
  applySectionLayers(sec);
}
/** 문서 전체 맞춤(pushHistory 머리 · 리뷰 r1 M1·M2) — 섹션 직속 흐름이 아니게 된 단위(⌘G·띄우기)는 층을 지우고, 층·칸 값이 있는 섹션만 다시 낸다. 키 없는 문서는 아무것도 안 쓴다 */
export function reconcileLayers() {
  if (typeof document === 'undefined') return;
  const secs = new Set(), cv = document.getElementById('canvas'); if (!cv) return;   // r3 F5(416) — 캔버스만: 스크래치 칸 등 밖 단위의 키를 안 지운다(밖 변이 = 편집 세대 0)
  cv.querySelectorAll('[data-z-layer]').forEach((u) => {
    if (!u.parentElement?.matches('.section-block > .section-inner') && !u.matches('.section-block > .gradient-block')) _dropLayer(u); else secs.add(u.closest('.section-block'));   // #297 섹션 직속 그라데이션 층은 산다
  });
  cv.querySelectorAll('.section-block > [data-overlay-block][style*="--ovz"]').forEach((o) => secs.add(o.parentElement));
  secs.forEach(applySectionLayers);
}
/** 리뷰 r2 N2 — id 를 새로 주는 사본(섹션 ⌘D·붙여넣기·변형·템플릿) «앞»에서 부른다: 닻을 요소로 쥐고, 돌려준 함수를 id 재발급 «뒤»에 부르면 새 id 로 옮겨 적는다(옛→새 지도) */
export function holdLayerAnchors(root) {
  const pairs = [...(root?.querySelectorAll?.('[data-z-layer]') || [])].filter((u) => u.dataset.zLayer).map((u) => [u, root.querySelector(`#${CSS.escape(u.dataset.zLayer)}`)]).filter(([, a]) => a);
  return () => pairs.forEach(([u, a]) => { u.dataset.zLayer = a.id; });
}
/** 리뷰 r2 N6 — 닻(그룹)을 풀었다: 그 자리에 선 마지막 자식이 닻을 잇는다(Figma — 푼 자식은 그룹의 z 자리 그대로) */
export function passLayerAnchor(fromId, sec, to) {
  if (!fromId || !to || !sec) return;
  const us = sec.querySelectorAll(`:scope > .section-inner > [data-z-layer="${CSS.escape(fromId)}"]`);
  if (!us.length) return;
  us.forEach((u) => { u.dataset.zLayer = _ensureId(to); });
  applySectionLayers(sec);
}

/* 드래그로 움직인 좌표를 열려 있는 패널의 X/Y 칸에 되비친다 — block-drag.js:561 과 «같은 꼴»
   (거기도 열려 있는 패널의 첫 칸을 그냥 잡는다. 다른 블록 패널이 열려 있을 때 어긋날 수 있는
   약점까지 같다 — 고치려면 두 자리를 함께 고쳐야 하므로 여기서 혼자 갈라놓지 않는다).
   ⛔지금 타이핑 중인 칸은 건드리지 않는다(커서·중간 입력이 튄다). */
function _syncPanelXY(posEl) {
  if (typeof document === 'undefined') return;
  const pick = suf => document.getElementById('txt-' + suf)
                   || document.getElementById('shape-' + suf)
                   || document.getElementById('asset-' + suf)
                   || document.getElementById('icn-' + suf)
                   || document.getElementById('vb-' + suf)   // VECTOR-OVERLAY-TOGGLE-01 벡터 패널
                   || document.getElementById('lg-' + suf);
  const anyN = (a) => document.querySelector(`#panel-right .prop-section[data-sec="position"] input:is([id$="-${a.toLowerCase()}-number"], [id$="-${a.toLowerCase()}"])`);   // FIND-BY-TEXT B: aria 글 대신 Position 절 안 id 꼴(-x-number · -x = msp-x·stk-xy-x·stk-coin-x 까지 옛 aria 와 같은 자리 · 그림자 -x-number·stk-t-sh-x 는 Effects 절이라 밖)   // 192 ⑤ — 표·카드·모달… 공용 floatPositionRowHTML(${prefix}-x-number) 도 같은 칸
  const xN = pick('x-number') || document.getElementById('ss-pos-x') || anyN('X'), yN = pick('y-number') || document.getElementById('ss-pos-y') || anyN('Y');   // t13D-05 후속 — 떠 있는 프레임 패널(prop-frame.js 는 X/Y id 가 옛 ss-pos-*)
  if (xN && xN !== document.activeElement) xN.value = posEl.dataset.offsetX;
  if (yN && yN !== document.activeElement) yN.value = posEl.dataset.offsetY;
}

/* ★2026-09-16k 현빈 지시 — "커맨드 눌러야만 나가는 게 필요하냐, 마그네틱/방울처럼 턱이
   있는 느낌으로 기본으로 되면 좋겠다"(나갈 때·들어올 때 둘 다 저항). 하드 클램프(옛
   window._clampToSection, 경계에서 뚝 멈춤)를 기본 드래그의 «탄성 클램프»로 바꾼다 —
   경계를 넘는 만큼(over)을 RESIST_ZONE(40px, 로컬 단위) 안에서는 RESIST_FACTOR(0.35)로
   눌러 움직임이 «무겁게» 느껴지다가, 그 구간을 다 채우면(=턱을 넘으면) 그 지점부터
   다시 1:1 로 완전히 자유롭게 움직인다(방울이 막을 뚫고 나가는 느낌 — 무한정 늘어나며
   저항만 커지는 고전 러버밴드와 다르다, 실제로 "나가진다"). 이 함수는 위치 기반 순수
   함수라 되돌아올 때도 «같은 곡선»을 그대로 반대로 타 — 들어올 때도 같은 저항이 자동으로
   생긴다(설계 요구사항).
   ⌘(Cmd)는 이 저항을 완전히 끄는 파워유저 단축키로 남긴다(기존 "자유 이동" 자리를 그대로
   재사용 — 의미만 "저항 없음"으로 좁힘).

   ★2026-09-16l 현빈 실측 — "섹션 밖으로 옮길 때 약간의 저항도 없니 지금은? 마그네틱같은"
   → 실제론 있었는데 «줌 40%»에서는 못 느껴질 정도였다: RESIST_ZONE(40)을 로컬(문서) 단위
   상수로 고정해뒀더니, 화면 픽셀로는 zoom(0.4)을 곱한 16px밖에 안 돼(마우스를 16px만
   움직여도 저항구간을 다 지나 자유로워짐) — 100% 줌에서 테스트할 땐 40px 그대로라 느껴졌지만
   낮은 줌에서는 사실상 없는 것과 같았다. ⇒ 저항의 "손맛"은 화면(스크린) 픽셀 기준으로
   일정해야 하는 촉각적 UI 효과이지 문서 공간 거리가 아니다 — 매 드래그마다 그 시점의
   zoom으로 나눠(zone = OVERLAY_RESIST_ZONE_SCREEN_PX / zoom) 로컬 단위 존 폭을 다시 구한다
   (100% 줌에서는 40 그대로라 회귀 없음, 40% 줌에서는 100 로컬px = 여전히 화면 40px).

   ★2026-09-16m 현빈 실측 — "지금도 없는거 같은데?" → 재실측(CDP)해 보니 수학적으론 정확한
   자리에서 걸리고 있었다(회전 보정된 경계 근처에서 속도가 0.35배로 뚜렷이 떨어짐). 다만
   «부드럽게 느려지기만» 하는 커브는 실제 트랙패드/마우스로 빠르게 훑을 때는 잘 안 느껴진다
   — 현빈 제안: "살짝 마그네틱 기능이 있으면 나으려나?" ⇒ 경계 바로 옆(화면 10px)은 위치가
   «경계에 딱 붙어 고정»되는 캐치 구간을 추가한다 — 커서가 그만큼 지나가도 블록은 안 움직여
   "턱에 걸린" 게 뚜렷이 느껴지고, 그 구간을 넘으면 기존 탄성 구간(0.35배 저항)이 이어서
   걸리다 완전히 자유로워진다. 캐치 폭은 저항 폭의 1/4 비율(MAGNET_FRACTION)로 둬 zoom
   변환을 따로 안 해도 된다 — 두 폭 다 같은 1/zoom을 곱하므로 비율은 zoom과 무관하다. */
/* ★export — js/overlay-handles.js 의 오버레이 «크기조절» 핸들(T-068)이 이동과 «같은 곡선»을
   쓰도록 가져다 쓴다. 사본을 만들면 이동과 크기조절의 손맛이 조용히 갈라진다.
   (2026-09-20 통합 int/0920b: T-068 은 이 둘을 prop-text-wireup-overlay.js 에서 export 했는데,
    T-052 가 알맹이를 이 파일로 옮겼으므로 export 자리도 같이 옮긴다 — SSOT 는 한 곳이다.) */
export const OVERLAY_RESIST_ZONE_SCREEN_PX = 40;
const OVERLAY_MAGNET_ZONE_SCREEN_PX = 10;
const OVERLAY_MAGNET_FRACTION = OVERLAY_MAGNET_ZONE_SCREEN_PX / OVERLAY_RESIST_ZONE_SCREEN_PX;
const OVERLAY_RESIST_FACTOR = 0.35;
export function _elasticAxis(raw, boundMax, zone) {
  const magnet = zone * OVERLAY_MAGNET_FRACTION;
  if (raw < 0) {
    const over = -raw;
    if (over <= magnet) return 0;   // ★경계에 딱 붙어 고정 — 마그네틱 캐치
    return over <= zone
      ? -((over - magnet) * OVERLAY_RESIST_FACTOR)
      : -((zone - magnet) * OVERLAY_RESIST_FACTOR + (over - zone));
  }
  if (raw > boundMax) {
    const over = raw - boundMax;
    if (over <= magnet) return boundMax;   // ★경계에 딱 붙어 고정 — 마그네틱 캐치
    return over <= zone
      ? boundMax + (over - magnet) * OVERLAY_RESIST_FACTOR
      : boundMax + (zone - magnet) * OVERLAY_RESIST_FACTOR + (over - zone);
  }
  return raw;
}
/* ★_elasticAxis 의 «되돌림»(역함수) — 저장된 좌표를 다시 raw 로 되돌린다.
   ───────────────────────────────────────────────────────────────────────────
   왜 필요한가(2026-09-20 QA 실측, int/0920b): dataset.offsetX 에 «굳어 있는» 값은 이미
   _elasticAxis 의 «출력»이다. 그런데 다음 드래그가 그 값을 startLeft 로 잡아 «입력(raw)»
   자리에 도로 넣어 탄성이 «두 번» 걸렸다 — 섹션 밖에 있는 블록을 오른쪽으로 끌었는데
   왼쪽으로 되감기는 증상(실측 줌 40%: offsetX 914 에서 오른쪽 25로컬px 끌면 865 로 감).
   ⇒ 드래그를 시작할 때 «출력 → raw» 로 한 번 되돌려 놓고 그 위에 델타를 더한다.
     델타 0 이면 같은 자리가 그대로 나온다(항등) — 그게 이 함수가 지키는 성질이다.
   ⚠️마그네틱 캐치 구간(|over| ≤ magnet)은 여러 raw 가 «한 점»으로 모이는 자리라 역함수가
     하나로 안 정해진다 — 경계(over=0)로 편다. 사용자가 보는 자리는 그대로다. */
export function _elasticAxisInverse(out, boundMax, zone) {
  const magnet = zone * OVERLAY_MAGNET_FRACTION;
  const knee = (zone - magnet) * OVERLAY_RESIST_FACTOR;   // 저항구간이 만드는 «출력» 폭
  if (out < 0) {
    const d = -out;
    const over = d <= knee ? (d / OVERLAY_RESIST_FACTOR) + magnet : (d - knee) + zone;
    return -over;
  }
  if (out > boundMax) {
    const d = out - boundMax;
    const over = d <= knee ? (d / OVERLAY_RESIST_FACTOR) + magnet : (d - knee) + zone;
    return boundMax + over;
  }
  return out;
}

/* window._clampToSection(x,y,sec,blockW,blockH)과 같은 시그니처 — 안만 다르다(하드→탄성).
   zone은 «화면 픽셀 기준 저항폭»을 그 순간 zoom으로 로컬 단위로 환산한 값(호출부에서 계산). */
function _elasticClampToSection(x, y, sec, blockW, blockH, zone) {
  const secW = sec.clientWidth || 0, secH = sec.clientHeight || 0;
  const maxX = Math.max(0, secW - (blockW || 0)), maxY = Math.max(0, secH - (blockH || 0));
  return [_elasticAxis(x, maxX, zone), _elasticAxis(y, maxY, zone)];
}

/* ★화면상 회전각 — 규약이 셋이다(텍스트/에셋 rotation · 도형 shapeRotation · 프레임 rotateDeg).
   ⛔`posEl.dataset.rotation` 만 읽던 옛 코드를 그대로 넓히면 도형이 조용히 빠진다: 도형은
     회전값이 래퍼가 아니라 «안쪽 .shape-block» 의 dataset.shapeRotation 에 있다
     (prop-shape.js applyShapeRotation). 래퍼 → 안쪽 도형 순으로 본다. */
function _floatRotationDeg(posEl) {
  const own = blockRotationDeg(posEl);
  if (own) return own;
  const inner = posEl.querySelector?.(':scope > .shape-block');
  return inner ? blockRotationDeg(inner) : 0;
}

/* 폭 고정 — absolute 전환 시 콘텐츠 폭으로 쪼그라들거나(텍스트), %폭이 «섹션 폭» 기준으로
   다시 풀려 커지는 것(에셋: applyAssetPadX 가 width:93.02% 같은 값을 쓴다)을 막는다.
   ⛔dataset.width 는 타입마다 «다른 뜻»이다 — 텍스트프레임은 Position 절의 수동 너비
     (prop-text-wireup-position.js), 도형 래퍼는 _extendShapeFrameToSection 이 읽는 폭.
     그래서 dataset.width 에 쓰는 건 «텍스트프레임일 때만» 이다(기존 동작 그대로 보존).
     그 밖은 style.width 만 굳히고 원래 inline 값을 overlayPrevWidth 에 적어 둔다. */
function _freezeWidth(posEl, seenW) {   // seenW = «보이던 폭»을 부르는 쪽이 미리 잰 값(풀기 = 그룹에서 꺼내기 «전» · IAL-UNGROUP-WIDTH-01) · 없으면 지금 잰다(켤 때)
  const _seen = () => Math.round(seenW > 0 ? seenW : posEl.offsetWidth);
  if (posEl.dataset.textFrame === 'true') {
    if (posEl.dataset.width) {   // 원래 수동 너비가 있으면 그 값(dataset.width · style.width)은 건드리지 않는다
      /* IAL-WIDTH-CHANGES-ON-TOGGLE-01(현빈 12524 · 사본 tb_hutg1_7gn16xg) — 저장 폭이 흐름에서 max-width:100% 로 깎여 보이면(822 → 700) 띄우는 순간 섹션 기준으로 풀려 저장 폭으로 커졌다.
         ⇒ 띄우는 동안만 max-width 를 «보이던 폭»으로 · 끄면 _unfreezeWidth 첫머리가 되돌림(저장 폭 값 손 0 · 왕복 바이트 그대로) */
      const vw = _seen(), sw = parseFloat(posEl.style.width);
      if (vw > 0 && sw > vw + 0.5) { posEl.dataset.overlayPrevMaxWidth = posEl.style.maxWidth || ''; posEl.style.maxWidth = vw + 'px'; posEl.dataset.overlayCapWidth = posEl.style.maxWidth; }
      return;
    }
    const w = _seen();
    if (w > 0) {
      posEl.dataset.overlayPrevWidth = posEl.style.width || '';   // IAL-WIDTH (가) — 켜기 전 인라인 폭·상한(예 «100%»)을 적어 두고 끌 때 그대로(옛: '' 로 지워 «width: 100%» 가 사라졌다)
      posEl.dataset.overlayPrevMaxWidth = posEl.style.maxWidth || '';
      posEl.style.width = w + 'px';
      posEl.style.maxWidth = '100%';
      posEl.dataset.width = String(w);
      posEl.dataset.overlayIntroducedWidth = 'true';
      posEl.dataset.overlayFrozenWidth = posEl.style.width;   // ★우리가 «넣은» 값 — 되돌릴 때 대조한다
    }
    return;
  }
  const inlineW = (posEl.style.width || '').trim();
  const w = _seen();
  /* 이미 px 로 굳어 있다(도형 래퍼 대부분) — 단 «보이는 폭»과 같을 때만. 234 곁 ②(미카사 휴먼QA 01): 프레임 style.width 860px 를 흐름에선
     max-width:100% 가 796(716)으로 깎아 보이다가, 띄우면 안 깎여 860 으로 커졌다 — IAL 은 크기를 안 바꾼다(FigCraft·Figma).
     ⇒ 보이는 폭으로 굳히고 옛 값은 overlayPrevWidth 에 둔다(끄면 _unfreezeWidth 가 그대로 되돌림 = 저장 바이트 무변). */
  if (/^\d+(\.\d+)?px$/.test(inlineW) && (w <= 0 || Math.abs(parseFloat(inlineW) - w) < 1)) return;
  if (w > 0) {
    posEl.dataset.overlayPrevWidth = inlineW;
    posEl.style.width = w + 'px';
    posEl.dataset.overlayIntroducedWidth = 'true';
    posEl.dataset.overlayFrozenWidth = posEl.style.width;
  }
}
/* ★풀블리드 에셋·넓은 도형은 «음수 마진»으로 섹션 패딩을 침범한다(prop-asset.js
   applyAssetFullBleed · prop-shape.js _extendShapeFrameToSection). absolute 로 띄우면 left 가
   이미 «화면에서 보이던 자리»를 담고 있는데 그 위에 음수 마진이 «또» 걸려 좌로 한 번 더 밀린다
   — 실측(2026-09-20 라이브 9503, 줌 40%): 진입만 했는데 화면 x 가 545 → 516 으로 뛰었다
   (-29 화면px = 정확히 -72 로컬px = margin-left). ⇒ 띄우는 동안만 걷어내고 이탈할 때 되돌린다.
   ⚠️inline 이 아니라 CSS 에서 온 마진도 있으므로 computed 로 판정하고 «0px 를 명시»한다. */
function _freezeMargins(posEl) {
  const cs = (typeof getComputedStyle === 'function') ? getComputedStyle(posEl) : null;
  const ml = parseFloat(cs?.marginLeft) || 0;
  const mr = parseFloat(cs?.marginRight) || 0;
  if (!ml && !mr) return;
  posEl.dataset.overlayPrevMarginL = posEl.style.marginLeft || '';
  posEl.dataset.overlayPrevMarginR = posEl.style.marginRight || '';
  posEl.dataset.overlayIntroducedMargin = 'true';
  posEl.style.marginLeft = '0px';
  posEl.style.marginRight = '0px';
}
function _dropMarginMemo(posEl) {
  delete posEl.dataset.overlayPrevMarginL;
  delete posEl.dataset.overlayPrevMarginR;
  delete posEl.dataset.overlayIntroducedMargin;
}
function _unfreezeMargins(posEl) {
  if (posEl.dataset.overlayIntroducedMargin !== 'true') return;
  /* ★2026-09-20 픽스라운드 — «진입 당시 값으로 무조건 되돌리기»를 그만둔다(아래 _unfreezeWidth
     의 주석이 뿌리를 설명한다). 우리가 넣은 0px 가 아직 그대로일 때만 되돌린다 — 띄워 둔 사이에
     누가(패널·핸들·풀블리드 재계산) 마진을 바꿨으면 그 값이 «이긴다». */
  const untouched = (posEl.style.marginLeft || '').trim() === '0px'
                 && (posEl.style.marginRight || '').trim() === '0px';
  if (untouched) {
    posEl.style.marginLeft  = posEl.dataset.overlayPrevMarginL || '';
    posEl.style.marginRight = posEl.dataset.overlayPrevMarginR || '';
  }
  _dropMarginMemo(posEl);
}

/* ★2026-09-20 픽스라운드(0920b-overlay-extend 이벨류에이터 high+medium) — 「진입 당시 값을
   그대로 되살린다」가 두 가지 손실을 낳았다. 둘 다 뿌리가 같다: «떠 있는 동안 세상이 변했는데
   옛 스냅샷을 정답으로 굳힌다».
     ⑴ high — 떠 있는 사이 사용자가 바꾼 폭이 «해제하는 순간» 경고 없이 사라진다.
        기본 에셋(Standard)은 inline width 가 `calc(100% + 144px)` 라 px 조기반환에 안 걸려
        항상 overlayIntroducedWidth 가 서므로 «기본 에셋 전부»가 대상이었다.
        (실측 9503/줌40%: 860 → 패널 400 으로 줄임 → 해제 → `calc(100% + 144px)`·화면 344px 로 복귀)
     ⑵ medium — 떠 있는 사이 페이지 좌우 패딩이 바뀌면 옛 패딩 기준의 풀블리드 폭·음수마진이
        되살아나 섹션 밖으로 삐져나오고 `.section-inner{overflow-x:hidden}` 에 잘린다.
        (실측: padX 72→32 후 해제 → `calc(100% + 144px)`/-72px, 섹션 545..889 vs 에셋 529..905)
   ⇒ 규칙 둘. ㉮ 우리가 넣은 값(overlayFrozenWidth)이 아직 그대로일 때만 되돌린다 — 바뀌었으면
      사용자의 값이 이긴다. ㉯ 되돌릴 때도 «기억한 문자열»이 아니라 SSOT 를 다시 부른다:
      풀블리드 폭의 정본은 prop-page.js `applyAssetFullBleed`(width + 음수마진을 «세트로» 계산,
      그 파일 주석의 「세트 규약」) 이지 우리가 베껴 둔 옛 문자열이 아니다.
   반환 true = «마진까지 이 함수가 이미 정했다»(호출부는 _unfreezeMargins 를 건너뛴다). */
/* IAL-WIDTH 리뷰 r1 — 폭 노트 지우기 «한 함수»(네 자리가 같이 씀: _unfreezeWidth 첫머리 · exitFloat 손잡이 갈래 · block-factory 묶기 두 갈래 = window.dropOverlayWidthNotes)
   상한 노트(overlayCapWidth)가 우리가 넣은 그대로면 max-width 를 켜기 전 값으로 · 그다음 폭 노트 둘(overlayCapWidth · overlayPrevMaxWidth)을 지운다(남으면 저장본에 실려 다음 켬이 굳은 값을 «켜기 전»으로 적는다) */
export function dropOverlayWidthNotes(el) {
  if (!el?.dataset) return;
  if (el.dataset.overlayCapWidth !== undefined && (el.style.maxWidth || '') === el.dataset.overlayCapWidth) el.style.maxWidth = el.dataset.overlayPrevMaxWidth || '';
  delete el.dataset.overlayCapWidth; delete el.dataset.overlayPrevMaxWidth;
}
if (typeof window !== 'undefined') window.dropOverlayWidthNotes = dropOverlayWidthNotes;
/* IAL-UNGROUP-WIDTH-01(지디) — 풀기(section-drag.js ungroupBlock)가 자식을 «다시 떠 있게» 할 때 켤 때와 같은 결로 보이던 폭에 굳힌다(_freezeWidth 한 몸 · 노트 규칙 그대로) */
export function freezeOverlayWidth(el, seenW) { if (el?.dataset) _freezeWidth(el, seenW); }
if (typeof window !== 'undefined') window.freezeOverlayWidth = freezeOverlayWidth;
function _unfreezeWidth(posEl) {
  if (posEl.dataset.overlayCapWidth !== undefined) dropOverlayWidthNotes(posEl);   // IAL-WIDTH — _freezeWidth 가 건 «보이던 폭» 상한(우리가 넣은 그대로일 때만 되돌림 · 손잡이 등이 바꿨으면 그 값이 이긴다) · 상한 없을 땐 prev-max 는 아래 글 프레임 갈래가 쓴다
  if (posEl.dataset.overlayIntroducedWidth !== 'true') return false;
  const frozen = (posEl.dataset.overlayFrozenWidth || '').trim();
  const nowW   = (posEl.style.width || '').trim();
  const userChanged = !!frozen && nowW !== frozen;
  const prevW  = posEl.dataset.overlayPrevWidth || '';
  delete posEl.dataset.overlayFrozenWidth;
  delete posEl.dataset.overlayPrevWidth;
  delete posEl.dataset.overlayIntroducedWidth;

  if (userChanged) {
    /* 사용자가 띄워 둔 사이에 잡은 폭이 이긴다. 텍스트프레임은 dataset.width 가 Position 절의
       «수동 너비»이므로 style 과 갈리지 않게 같이 맞춰 준다(갈리면 패널이 옛 값을 보여준다). */
    if (posEl.dataset.textFrame === 'true') {
      delete posEl.dataset.overlayPrevMaxWidth;   // IAL-WIDTH (가) — 사람이 켠 동안 바꾼 W 가 이긴다(켜기 전 상한 메모만 걷음)
      const px = parseFloat(nowW);
      if (px > 0) posEl.dataset.width = String(Math.round(px));
      else delete posEl.dataset.width;
      posEl.style.maxWidth = '100%';
    }
    return false;
  }

  if (posEl.dataset.textFrame === 'true') {
    posEl.style.width = prevW;   // IAL-WIDTH (가) — 켜기 전 값 그대로(없었으면 '' = 걷음)
    posEl.style.maxWidth = posEl.dataset.overlayPrevMaxWidth || '';
    delete posEl.dataset.overlayPrevMaxWidth;
    delete posEl.dataset.width;
    return false;
  }

  /* 풀블리드(calc) 는 SSOT 로 «다시 계산»한다 — 그 사이 padX 가 바뀌었을 수 있다.
     ⚠️호출 시점이 중요하다: exitFloat 이 흐름으로 되돌려 놓은 «뒤»라야 assetFullBleedWidth 가
       올바른 row/section-inner 를 읽는다(그 함수는 부모를 보고 padX 출처를 고른다). */
  /* ★330(그리드 Fixed) — data-fb-w(min( 폭)는 SSOT 로 다시 — 떠 있는 동안 키는 잠자고(굳힌 px 가 정본) 풀 때 깨어난다(그 사이 패딩이 바뀌어도 새 패딩 마진 · 리뷰 330-r3 ①) */
  if (posEl.dataset.fbW && posEl.dataset.fullBleed === 'true' && typeof window !== 'undefined' && window.applyBlockFullBleed) {
    posEl.style.width = prevW;
    window.applyBlockFullBleed(posEl);
    _dropMarginMemo(posEl);
    return true;
  }
  if (/^calc\(/i.test(prevW)
      && posEl.classList.contains('asset-block')
      && typeof window !== 'undefined' && typeof window.applyAssetFullBleed === 'function') {
    const w = window.applyAssetFullBleed(posEl);   // width + marginLeft/Right 를 «세트로»
    if (!w) { posEl.style.marginLeft = ''; posEl.style.marginRight = ''; }  // 그 사이 패딩제외가 꺼졌다
    _dropMarginMemo(posEl);
    return true;
  }
  posEl.style.width = prevW;
  return false;
}

/* ★t13D-06(0.9.13 · 현빈 «프레임 안에서도 자식 블럭을 오버레이로 · 프레임을 옮기면 같이») — 오버레이의 «자리 주인».
   posEl 바깥 첫 일반 프레임(글 프레임·도형 래퍼 아님)이 같은 섹션 안에 있으면 그 프레임, 없으면 섹션.
   프레임 주인이면 좌표(dataset.offsetX/Y · left/top)는 그 프레임 기준이고 DOM 도 그 프레임 자식이다 ⇒ 프레임을 끌거나 순서를 바꾸면 같이 간다.
   ⛔섹션 오버레이는 무변(주인 = 섹션 · 섹션 넘나들기 그대로). */
/* ★IAL-03 ①(0.9.13 188행 · 지디 실키 재현 gepsa) — 떠 있는 상자가 섹션 직속이 아니라 .section-inner(또는 합친 몸) «흐름 줄 사이»에 끼어 있으면
   ⌘[ / ⌘] 겹침 순서(moveSelectedBlocks ㈎ = 섹션 직속만)가 그 상자를 지나쳤다. srv 재현(⌘D · ⌘C⌘V · ⌘↑↓ · 끌기 · ⌘Z/⇧⌘Z)으론 새는 길 0 —
   옛 판에서 생긴 데이터로 보고 «쓰기 전에 바로잡는» 방어를 둔다: 화면 자리 그대로 섹션 직속으로 옮긴다(프레임 안 떠 있음 t13D-06 은 정당 — 손 안 댐).
   돌려주는 값 = 옮겼으면 true. */
export function rehomeStrayFloat(posEl) {
  if (!isFloat(posEl)) return false;
  const p = posEl.parentElement;
  if (!p || !(p.classList.contains('section-inner') || p.classList.contains('section-merged-part'))) return false;
  const sec = posEl.closest('.section-block');
  if (!sec) return false;
  const zoom = (window.currentZoom || 100) / 100;
  const sr = sec.getBoundingClientRect(), er = posEl.getBoundingClientRect();
  const x = Math.round((er.left - sr.left) / zoom), y = Math.round((er.top - sr.top) / zoom);
  sec.appendChild(posEl);
  _applyOverlayPos(posEl, x, y);
  return true;
}

export function floatHostOf(posEl) {
  const sec = posEl?.closest?.('.section-block');
  if (!sec) return null;
  let fr = posEl.parentElement?.closest?.('.frame-block:not([data-text-frame])');
  while (fr && isShapeFrame(fr)) fr = fr.parentElement?.closest?.('.frame-block:not([data-text-frame])');
  return (fr && sec.contains(fr)) ? fr : sec;
}

// 오토레이아웃 → 오버레이(플로팅) 전환
/* enterFloat 첫 계산을 뽑음(바이트 같은 식) — 띄우기 전 «지금 그려진 자리»를 자리 주인 기준 좌표로 · 패널 흐름 X/Y 표시도 이걸 씀(C7 v1.6) */
function _hostXY(posEl, sec) {
  const _k = sec.offsetWidth ? sec.getBoundingClientRect().width / sec.offsetWidth : 0;
  const zoom = _k > 0 ? _k : _zoom();
  const host = floatHostOf(posEl) || sec;   // t13D-06 — 프레임 안이면 그 프레임 기준(패딩 상자 = 테두리 안쪽)
  const secRect = host.getBoundingClientRect();
  const elRect  = posEl.getBoundingClientRect();
  const x = (elRect.left - secRect.left) / zoom - (host === sec ? 0 : (host.clientLeft || 0));
  const y = (elRect.top  - secRect.top)  / zoom - (host === sec ? 0 : (host.clientTop || 0));
  return { x, y, zoom, host, elRect };
}
export function enterFloat(posEl) {
  if (!posEl) return false;
  const sec = posEl.closest('.section-block');
  if (!sec) return false;
  const parent = posEl.parentElement;
  if (!parent) return false;

  // 복귀용 원위치 기억 — 부모 + 직전 형제(없으면 "맨 앞"으로 복귀)
  const parentId = _ensureId(parent);
  const prevSib  = posEl.previousElementSibling;
  posEl.dataset.overlayReturnParent = parentId;
  posEl.dataset.overlayReturnAfter  = prevSib ? _ensureId(prevSib) : '';
  delete posEl.dataset.overlayReturnRow; delete posEl.dataset.overlayReturnSeq;   // 225행 — 옛 껍데기는 이번 자리와 무관(아래 foldEmptyReturnRow 가 다시 정한다)
  /* ★t13D-05 — 흐름 «프레임»은 흐름 끌기(네이티브 HTML5 · draggable=true)를 달고 있다 ⇒ 떠 있는 동안 그대로면 첫 움직임에 dragstart 가 끌기를 가로챈다
     (실측: 일반 프레임 오버레이 끌기 Δ 한 걸음만). 떠 있는 동안 끄고 해제 때 되돌린다(표식은 저장본에도 남아 다시 연 뒤 해제도 맞다). 글 프레임은 무접촉. */
  /* ★FLOAT-DRAG-NATIVE-DND-SWALLOW-01(0.9.13 · 지디 261123) — 위 t13D-05 를 «종류 무관»으로 넓힌다: 벡터(vector-block.js 가 블럭 자신에 draggable)·글 프레임도 떠 있는 동안 draggable 을 쥐면
     마우스 끌기가 몇 px 뒤 HTML5 네이티브 끌기로 넘어가 mousemove/mouseup 이 끊긴다(실측 dragstart 1 · mouseup 0) → 떠 있는 끌기 세션이 안 끝나 블럭이 안 옮겨지고
     다음 아무 클릭의 mouseup 에서 onUp → killClick 이 그 클릭을 삼켰다(패널 단추 첫 클릭 먹통). 되돌림은 exitFloat 의 overlayWasDraggable 그대로 · 시험 tests/dom/float-native-dnd */
  if (posEl.getAttribute('draggable') === 'true') { posEl.dataset.overlayWasDraggable = '1'; posEl.setAttribute('draggable', 'false'); }

  _freezeWidth(posEl);
  /* ★재진입에도 «섹션 폭 밖» 을 유지한다 (T-068 후속, 2026-09-22 실측).
     ⛔이 세 줄이 없으면: 손잡이로 1449 까지 키운 뒤 오버레이를 «껐다 켜면» 화면이 섹션 폭
       860 으로 깎이는데 style.width·dataset.width 는 1449 를 그대로 들고 있다
       (패널은 1449, 화면은 860 — overlay-float.js 가 아래 _unfreezeWidth 주석에서
        「갈리면 패널이 옛 값을 보여준다」며 경계하던 바로 그 상태다).
     ★뿌리는 «도장의 수명»이었다 — overlayFreeWidth 는 _exitOverlay 가 지우는
       «한 번 쓰고 버리는 도장»인데, 그것이 나타내는 것은 「이 블럭의 폭은 사용자가 섹션 폭
       밖으로 정했다」는 «지속되는 상태»다. 그래서 도장을 남기고(아래 _exitOverlay) 여기서
       다시 푼다. 깎던 주체는 CSS `.frame-block{max-width:100%}`(editor-blocks.css:8) 이고,
       _freezeWidth 는 dataset.width 가 있으면 조기반환하므로 거기서도 안 풀린다.
     ⛔_freezeWidth «안»에 넣지 마라 — 그 함수는 dataset.width 가 있으면 첫 줄에서 되돌아간다. */
  if (posEl.dataset.overlayFreeWidth === 'true') posEl.style.maxWidth = 'none';

  // 현재 화면 위치 → 섹션 기준 좌표로 고정 (줌 보정, freeLayout 드래그와 같은 계산식)
  /* 234 공용(대성 ial-d · 묶음 B 곁 · 탑 실측 261126): «지금 화면에 그려진» 배율로 잰다 — _zoom()(목표값)은 배율 전이 도중 화면과 갈려
     띄우는 순간 점프했다(100→60 직후 표 블럭 dx 21 · dy 177 · 전이 끝난 뒤 0). 섹션 그린 폭 ÷ 레이아웃 폭 = 실제 배율. */
  let { x, y, zoom, host, elRect } = _hostXY(posEl, sec);
  /* ★posEl «자신»이 회전(transform)을 쥔 타입(아이콘 B1)은 rect 가 회전된 «외접 사각형»이라 left/top(회전 전 상자 기준)보다
     (외접−원래)/2 만큼 바깥이다 — 그대로 굳히면 띄우는 순간 그만큼 점프한다(45° 80px 아이콘 실측 34px). 회전은 중심축이라 반만큼 되돌린다.
     래퍼가 회전하지 않는 텍스트·도형은 transform 이 'none' 이라 이 두 줄이 0 을 더한다(동작 불변). */
  if (typeof getComputedStyle === 'function' && getComputedStyle(posEl).transform !== 'none') {
    x += (elRect.width  / zoom - posEl.offsetWidth)  / 2;
    y += (elRect.height / zoom - posEl.offsetHeight) / 2;
  }
  /* 234 공용 ②(묶음 B joker J1) — 흐름에서 이미 translate 로 옮겨진 블럭은 rect 에 그 이동이 들어 있다 · left/top 으로 굳힌 뒤에도
     transform 은 남으므로 그대로 두면 이동이 «두 번» 걸린다 ⇒ 행렬의 이동분(e,f · 로컬 px)을 뺀다. 중심 회전만이면 e,f = 0(동작 불변). */
  if (typeof getComputedStyle === 'function' && typeof DOMMatrixReadOnly === 'function') {
    const _tf = getComputedStyle(posEl).transform;
    if (_tf && _tf !== 'none') { const _m = new DOMMatrixReadOnly(_tf); x -= _m.e; y -= _m.f; }
  }
  x = Math.round(x); y = Math.round(y);
  /* ⛔마진은 «좌표를 «재고 난 뒤»» 걷어낸다 — 지금 눈에 보이는 자리(=마진이 이미 반영된 rect)가
     우리가 유지해야 할 자리다. 먼저 걷어내고 재면 마진만큼 어긋난 자리를 «정답»으로 굳힌다. */
  _freezeMargins(posEl);

  /* 234 공용 ①·바이트(묶음 A quote·coupon · C mockup · B joker): 끄면 «처음 바이트» — 흐름에서 원래 갖던 인라인 position·offsetX/Y 를 적어 두고 exitFloat 이 되돌린다
     (옛: exitFloat 이 position 을 '' 로 · offsetX/Y 를 지워 «position: relative»·조커 offsetX/Y 0 이 사라졌다). */
  posEl.dataset.overlayPrevPos = posEl.style.position || '';
  if (posEl.dataset.offsetX !== undefined || posEl.dataset.offsetY !== undefined) posEl.dataset.overlayPrevOffset = JSON.stringify([posEl.dataset.offsetX ?? null, posEl.dataset.offsetY ?? null]);
  host.appendChild(posEl); // 섹션(또는 t13D-06 프레임) 직접 자식 — 스티커/확대블럭과 같은 스태킹(DOM 뒤 = 맨 위)
  foldEmptyReturnRow(posEl);   // 225행 — 행의 마지막 요소였으면 빈 행을 흐름에 안 남긴다
  posEl.style.position = 'absolute';
  _applyOverlayPos(posEl, x, y);
  posEl.dataset.overlayBlock = 'true';
  _secClip(posEl);   // t13E-07 — 위 _applyOverlayPos 는 표식 «전»이라 여기서 한 번 더
  // 선택 아웃라인 보라 — js/selection-overlay.js 선언형 경로(확대블럭이 이미 쓰는 길)
  _selHostsOf(posEl).forEach(h => { h.dataset.selVariant = 'sticker'; });
  window._bindOverlayMoveDrag?.(posEl); // 보통 bindBlock 에서 이미 걸렸지만 방어적으로 한 번 더
  return true;
}

/* «자리를 고르는 기준»이 되는 형제인가 — flowDropIndex 의 유일한 제외 규칙.
   ⛔여백(.gap-block)은 «기준에서 뺀다»(현빈 2026-09-22). 여백도 후보로 세면 「여백과 여백
     사이」에 끼는 자리가 생겨 위아래 간격이 두 배로 보인다 — 실제 내용 블럭 사이에만 끼운다.
   ⛔오버레이(절대배치) 블럭도 뺀다 — 흐름에 없는 것을 흐름의 자 눈금으로 쓸 수 없다.
   ⛔.drop-indicator/.ss-resize-handle 은 드래그가 잠깐 심는 껍데기다(shape-frame.js
     _TRANSIENT_SEL 와 같은 이유로 제외 — 그 상수를 import 하지는 않는다. 이 함수는
     «DOM 과 숫자만» 받는 순수 함수로 두어 단위 검사에서 가짜 노드로 부를 수 있어야 한다). */
function _isFlowAnchor(el) {
  if (!el || el.nodeType !== 1 || !el.classList) return false;
  if (el.dataset?.overlayBlock === 'true') return false;
  for (const c of ['gap-block', 'drop-indicator', 'ss-resize-handle']) {
    if (el.classList.contains(c)) return false;
  }
  return true;
}

/* ★«놓은 높이에 맞는 자리» — 컨테이너와 블록의 «세로 중심»을 받아 삽입 인덱스를 돌려준다.
   (현빈 2026-09-22 결정: 다른 섹션에 놓고 풀면 맨 위가 아니라 «놓은 높이»에 들어간다.)

   고르는 산식은 섹션 드래그(js/section-drag.js getDragAfterElement)와 «같은 벌»이다 —
   「내 중심보다 중심이 아래인 첫 내용 블럭」 앞. 다만 «두 끝»은 컨테이너의 진짜 끝으로 민다:
     · 첫 내용 블럭보다 위 → 0             (=지금까지의 target.prepend 와 «완전히 같은» 자리.
                                             앞에 여백이 깔려 있어도 그 여백보다 위로 간다)
     · 중간                → 그 내용 블럭의 인덱스 (앞선 여백 «뒤», 그 블럭 «앞»)
     · 마지막 내용 블럭보다 아래 → children.length (=맨 아래)
   ⇒ 여백과 여백 사이로는 절대 안 들어간다(그 자리는 간격이 두 배로 보인다).

   ★순수 함수다 — 읽기만 하고 DOM 을 바꾸지 않는다. 돌려주는 인덱스는 «부를 때의
     container.children 기준»이므로, 부르는 쪽은 그 배열을 한 번 떠서(snapshot) 써라.
   ⚠️centerY 는 getBoundingClientRect 와 같은 «화면 좌표»여야 한다. 형제도 같은 자로 재므로
     줌 배율은 양쪽에 똑같이 곱해져 서로 지워진다 — 줌 보정을 따로 하지 마라. */
export function flowDropIndex(container, centerY, skipEl = null) {
  const kids = container ? Array.from(container.children || []) : [];
  if (!Number.isFinite(centerY)) return 0; // 못 재면 «옛 동작»(맨 위)으로 — 모르는 값으로 자리를 지어내지 않는다
  let seenAnchor = false;                  // 기준이 될 내용 블럭을 하나라도 지나왔나
  for (let i = 0; i < kids.length; i++) {
    const el = kids[i];
    if (el === skipEl || !_isFlowAnchor(el)) continue;
    const r = el.getBoundingClientRect?.();
    if (!r) continue;
    if (r.width === 0 && r.height === 0) continue; // 0×0 유령(접힌/숨은 것)은 자 눈금이 못 된다
    if (centerY < r.top + r.height / 2) return seenAnchor ? i : 0;
    seenAnchor = true;
  }
  /* 여기까지 왔다 = 모든 내용 블럭이 나보다 위다(=맨 아래). 내용 블럭이 «하나도» 없을 때도
     같은 값이 나오는데, 그때는 견줄 자 눈금 자체가 없으니 의견을 내지 않고 뒤에 붙이는 것이다. */
  return kids.length;
}

/* ★OVERLAY-EMPTY-ROW-LEFT-IN-FLOW-01(0.9.13 225행) — 띄운 블럭이 행의 «마지막 요소»였으면 빈 .row(높이 0)가 흐름·저장본에 남아
   ⌘] 첫 번이 그 빈 행을 지나갔다. ⇒ 행 껍데기(cloneNode(false) = 속성만)를 dataset.overlayReturnRow 에 담고, 돌아갈 자리를
   «행의 부모 + 행의 앞 형제»로 바꾼 뒤 행을 걷는다. exitFloat 이 같은 섹션 복귀 때 껍데기로 행을 되살려 그 안에 넣는다(끈 뒤 DOM = 옛 그대로).
   ⛔다른 떠 있는 블럭이 이 행으로 돌아갈 자리를 쥐고 있으면 안 걷는다(그쪽 복귀가 끊긴다). 열기(save-load migrateColsFromDOM)도 부른다 — 멱등.
   돌려주는 값 = 걷었으면 true. */
/* 껍데기 = 속성 JSON(class·id·style·draggable·data-* 만 · 행 끌기가 다는 draggable 포함). ⛔HTML 로 담아 innerHTML 로 풀지 않는다 — 만든 파일이 값 안에 <img onerror> 를 넣으면 끄는 순간 돈다(리뷰 F1). */
const _shellAttrOk = (n) => n === 'class' || n === 'id' || n === 'style' || n === 'draggable' || n.startsWith('data-');
function _rowFromShell(json) {
  const row = document.createElement('div');
  let a = null; try { a = JSON.parse(json); } catch { /* JSON 아님(옛 HTML 꼴 등) = 빈 .row */ }
  if (a && typeof a === 'object' && !Array.isArray(a)) {
    for (const [k, v] of Object.entries(a)) if (typeof v === 'string' && _shellAttrOk(k)) { try { row.setAttribute(k, v); } catch { /* 못 쓰는 이름 */ } }
  }
  row.classList.add('row');
  /* 행은 만들 때 id(⌘Z 제자리 · tests/unit/row-id-at-creation) — 껍데기 id 가 없거나 이미 쓰이면(⌘D 사본 둘이 같은 껍데기) 새로 */
  if (!row.id || document.getElementById(row.id)) row.id = typeof window.genId === 'function' ? window.genId('row') : ('row_' + Math.random().toString(36).slice(2, 9));
  return row;
}
/* 고름 같은 일시 클래스(section-serialize runtimeMarkers 명부)는 껍데기에 안 베낀다 — 되살린 행이 묵은 고름 테두리를 달고 오고 파일에도 남는다(3회차 ①) */
const _isTransientCls = (c) => (window.runtimeMarkers?.isRuntimeMarker?.(c)) || c === 'selected' || c === 'multi-selected';
let _foldSeq = 0;   // 접은 차례(3회차 ②) — 같은 앞 형제를 기억한 두 블럭 중 «나중에 접힌» 쪽이 원래 뒤였다
export function foldEmptyReturnRow(posEl) {
  const row = document.getElementById(posEl?.dataset?.overlayReturnParent || '');
  if (!row?.classList.contains('row') || !row.parentElement || row.contains(posEl)) return false;
  if ([...row.children].some(k => !k.classList.contains('drop-indicator')) || row.textContent.trim()) return false;   // 요소 0 «그리고» 글 0(F6)
  /* 꾸민 행(인라인 style · row 밖 클래스)은 높이 0 빈 행이 아니다 — 접으면 화면·PNG·Figma 높이가 바뀐다(F4) */
  if (row.getAttribute('style') || [...row.classList].some(c => c !== 'row' && !_isTransientCls(c))) return false;
  /* 다른 떠 있는 블럭이 이 행을 «돌아갈 부모»로 쥐면 안 걷는다(그 블럭이 이 행 안으로 돌아온다).
     «앞 형제»로 쥔 것은 걷어도 된다 — exitFloat 이 사라진 앞 형제를 그 행 껍데기의 앞 형제로 따라간다(_resolveAfter).
     ⛔옛(F2) 은 앞 형제로 쥐어도 안 걷었다 → 아래 블럭을 먼저 띄우면 위 행이 빈 채 남았다(미카사 9판 캔버스 카드 — 이너카드 return-after = 카드 행). */
  const id = row.id;
  if (id && [...document.querySelectorAll('[data-overlay-return-parent]')]
    .some(f => f !== posEl && f.dataset.overlayReturnParent === id)) return false;
  const prev = row.previousElementSibling;
  const attrs = Object.fromEntries([...row.attributes].filter(x => _shellAttrOk(x.name)).map(x => [x.name, x.value]));
  if (attrs.class != null) attrs.class = attrs.class.split(/\s+/).filter(c => c && !_isTransientCls(c)).join(' ');
  posEl.dataset.overlayReturnRow = JSON.stringify(attrs);
  posEl.dataset.overlayReturnSeq = String(_foldSeq = Math.max(Date.now(), _foldSeq + 1));
  posEl.dataset.overlayReturnParent = _ensureId(row.parentElement);
  posEl.dataset.overlayReturnAfter = prev ? _ensureId(prev) : '';
  row.remove();
  return true;
}

/* 앞 형제가 DOM 에 없으면 — 그 자리가 «다른 떠 있는 블럭이 걷은 행»이면 그 껍데기의 앞 형제로 이어 간다(같은 부모만).
   그 행이 나중에 되살아나면 자기 앞 형제 바로 뒤로 오므로 원래 차례(앞 형제 → 그 행 → 나)가 그대로다. */
function _resolveAfter(posEl, parentId, afterId) {
  for (let i = 0; afterId && !document.getElementById(afterId) && i < 64; i++) {
    const via = [...document.querySelectorAll('[data-overlay-return-row]')].find(f => {
      if (f === posEl || f.dataset.overlayReturnParent !== parentId) return false;
      try { return JSON.parse(f.dataset.overlayReturnRow)?.id === afterId; } catch { return false; }
    });
    if (!via) break;
    afterId = via.dataset.overlayReturnAfter || '';
  }
  return afterId;
}

// 오버레이(플로팅) → 오토레이아웃 복귀
export function exitFloat(posEl) {
  if (!posEl) return false;
  if (posEl.dataset.overlayWasDraggable === '1') { posEl.setAttribute('draggable', 'true'); delete posEl.dataset.overlayWasDraggable; }   // t13D-05 — enterFloat 이 끈 흐름 끌기 되돌림
  const currentSec = posEl.closest('.section-block');
  const parentId = posEl.dataset.overlayReturnParent;
  const afterId  = posEl.dataset.overlayReturnAfter;
  const parent = parentId ? document.getElementById(parentId) : null;
  // 원래 부모가 그 사이 사라졌으면(행 정리 등) 섹션 본문 맨 앞으로 폴백
  const fallback = currentSec?.querySelector('.section-inner');
  /* ★2026-09-16o P0(현빈 실측 — "오버레이를 한 상태로 다른 섹션 위로 올려는 뒀어. 그
     상태에서 오버레이 버튼을 풀었더니 다시 처음 섹션으로 가지거든?") — overlayReturnParent
     는 «오버레이 진입 당시」의 원래 부모를 고정 기억한 값이다. 오버레이 상태로 다른
     섹션으로 드래그해 옮긴 뒤 해제하면, 원래 부모가 여전히 DOM에 살아있으니(isConnected)
     무조건 그리로 되돌아가 — 지금 눈에 보이는(옮겨간) 섹션이 아니라 «처음» 섹션 본문으로
     순간이동했다. ⇒ 원래 부모가 지금도 «같은 섹션» 소속일 때만 정확한 원위치로 복귀하고,
     오버레이 중 다른 섹션으로 옮겨졌으면 그 되돌리기를 포기하고 지금 있는 섹션 본문에
     넣는다(=fallback, 사라진 부모 케이스와 같은 경로). */
  const returnParentSameSection = parent && parent.isConnected && parent.closest('.section-block') === currentSec;
  const target = returnParentSameSection ? parent : fallback;
  /* ★E130(2026-10-05) — 띄운 채 «다른 섹션»으로 옮겼다 끄면 원래 섹션에 «빈 행»이 남았다(아이콘 블럭·서클 실측: 원래 행 자식 0).
   *   posElOf 가 블럭 «자신»인 것(아이콘·서클·에셋)은 띄울 때 행이 부모로 남는다 — 같은 섹션이면 그 행으로 돌아가니 문제없지만,
   *   다른 섹션 갈래는 지금 섹션에 넣고 옛 행을 안 치웠다. ⇒ 그 갈래에서만, 옛 부모가 .row 이고 «요소 자식이 하나도 없으면» 지운다.
   *   ⛔다른 블럭이 같이 든 행·행이 아닌 부모(프레임·섹션 본문)는 안 건드린다. */
  if (!returnParentSameSection && parent && parent.isConnected && parent.classList?.contains('row')
      && ![...parent.children].some(k => !k.classList.contains('drop-indicator'))) {
    parent.remove();
  }

  /* ⛔«자리를 옮기기 전»에 잰다 — 흐름으로 되돌린 뒤엔 절대배치가 풀려 rect 가 이미 새 자리다. */
  const _r = posEl.getBoundingClientRect?.();
  const _centerY = _r ? _r.top + _r.height / 2 : NaN;

  /* 225행 — 띄울 때 걷은 행이 있으면(같은 섹션 복귀만) 껍데기로 되살려 «행째» 제자리에 넣는다. 다른 섹션 갈래 = 옛 E130 과 같이 행 없이. */
  let node = posEl;
  if (returnParentSameSection && posEl.dataset.overlayReturnRow) {
    node = _rowFromShell(posEl.dataset.overlayReturnRow);
  }

  if (target) {
    const afterRef = returnParentSameSection ? _resolveAfter(posEl, parentId, afterId) : afterId;   // 걷힌 행을 앞 형제로 쥔 경우
    const afterEl = afterRef ? document.getElementById(afterRef) : null;
    /* «원위치 기억»이 성한가 — 같은 섹션이고, 기억한 앞 형제가 지금도 그 부모 밑에 있는가.
       (기억이 "맨 앞"(afterId === '')이었다면 형제가 없는 게 정상이다.) */
    const exactRestore = returnParentSameSection && (afterEl ? afterEl.parentElement === target : !afterRef);
    if (exactRestore) {
      // ✔이 갈래는 손대지 않는다 — 같은 섹션 안에서 켰다 끄면 «원래 정확한 자리»로 복귀(㉘).
      if (afterEl) afterEl.after(node);
      else target.insertBefore(node, target.firstElementChild);   // IAL-WIDTH (가) — «맨 앞 요소» 자리(옛 prepend 는 앞 빈칸 글자 앞으로 가 저장 바이트가 갈렸다 · 요소 순서는 같음)
    } else {
      /* ★2026-09-22 현빈 결정 — 여기가 바뀐 자리다. 그 전(2026-09-16 응급처치)에는
         target.prepend(posEl) 로 «무조건 맨 위»였다. 그건 "처음 섹션으로 순간이동"보다
         나은 임시 규칙이었을 뿐 설계가 아니었다 ⇒ «놓은 높이에 맞는 자리»로 끼운다.
         ⚠️위로 한참 벗어나게 놓으면 flowDropIndex 가 0 을 돌려주므로 옛 동작(맨 위)이
           그대로 살아남는다. 달라지는 것은 «중간·아래에 놓았을 때»뿐이다.
         가로 자리는 오토레이아웃이 정한다 — 여기서 되살리는 것은 «세로 의도»뿐이다. */
      const kids = Array.from(target.children);           // flowDropIndex 가 본 것과 같은 배열
      const ref  = kids[flowDropIndex(target, _centerY, posEl)] || null;
      if (ref) target.insertBefore(node, ref);
      else target.appendChild(node);
    }
    if (node !== posEl) {
      node.appendChild(posEl);
      /* 3회차 ② — 나와 같은 «부모·앞 형제»를 기억한 채 나보다 나중에 접힌 떠 있는 블럭은 원래 내 행 «뒤»였다 → 그 기준을 되살린 내 행으로(끄는 순서와 무관하게 원래 차례) */
      const seq = +posEl.dataset.overlayReturnSeq || 0;
      if (exactRestore) document.querySelectorAll('[data-overlay-return-row]').forEach(f => {
        if (f !== posEl && f.dataset.overlayReturnParent === parentId && (f.dataset.overlayReturnAfter || '') === (afterId || '') && (+f.dataset.overlayReturnSeq || 0) > seq) f.dataset.overlayReturnAfter = node.id;
      });
    }
  }

  /* ★t13D-06 — 돌아간 곳이 자유배치 프레임이면 «자유 자식»(좌표로 산다)으로 남긴다: 흐름으로 풀면 그 프레임 안에서 맨 위로 겹쳐 쌓인다.
     좌표 = 지금 자리(프레임 안 오버레이였으면 이미 그 프레임 기준 · dataset.offsetX/Y 그대로). 흐름 자리(섹션·스택 프레임)는 옛 그대로 푼다. */
  const _keepFree = !!target?.matches?.('.frame-block[data-free-layout="true"]') && !isShapeFrame(target) && posEl.parentElement === target;
  if (!_keepFree) {
    /* 234 — 흐름 때 인라인 position·offsetX/Y 는 «처음 부모로 정확히 돌아갈 때만» 되돌린다(끄면 처음 바이트).
       다른 섹션으로 옮겨진 뒤 끄면(다른 부모 = 흐름 새 자리) 옛처럼 비운다(overlay-exit-return-section Q3).
       offsetX/Y 는 «지우고 다시 쓰기»가 아니라 제자리 덮어쓰기 — 속성 순서까지 처음 그대로. */
    const _back = !!returnParentSameSection;
    posEl.style.position = _back ? (posEl.dataset.overlayPrevPos || '') : '';
    posEl.style.left = '';
    posEl.style.top  = '';
    let _prevOff = null;
    if (_back && posEl.dataset.overlayPrevOffset) { try { _prevOff = JSON.parse(posEl.dataset.overlayPrevOffset); } catch (_) {} }
    if (_prevOff && _prevOff[0] != null) posEl.dataset.offsetX = _prevOff[0]; else delete posEl.dataset.offsetX;
    if (_prevOff && _prevOff[1] != null) posEl.dataset.offsetY = _prevOff[1]; else delete posEl.dataset.offsetY;
  }
  delete posEl.dataset.overlayPrevPos;
  delete posEl.dataset.overlayPrevOffset;
  delete posEl.dataset.overlayBlock;
  posEl.style.removeProperty('--sec-clip');   // t13E-07 — 흐름으로 돌아오면 섹션 밖 크롭 값도 걷는다
  delete posEl.dataset.overlayReturnParent;
  delete posEl.dataset.overlayReturnAfter;
  delete posEl.dataset.overlayReturnRow;
  delete posEl.dataset.overlayReturnSeq;
  _selHostsOf(posEl).forEach(h => { delete h.dataset.selVariant; });
  if (!_unfreezeWidth(posEl)) _unfreezeMargins(posEl);
  /* ★모서리 리사이즈가 «섹션 폭 밖까지» 키우려고 풀어 둔 maxWidth 를 되돌린다
     (overlay-handles.js _onTextOverlayResizeMouseDown — 현빈 2026-09-20 결정, T-068).
     ⛔_unfreezeWidth 의 overlayIntroducedWidth 갈래에 얹으면 안 된다 — 리사이즈는 그 도장을
       «떼고» 가므로(폭을 남겨야 하니까) 그 갈래로는 절대 안 들어온다. 도장을 따로 둔다.
     2026-09-20 통합(int/0920b): T-068 이 _exitOverlay 에 붙인 갈래를 이 자리로 옮겼다. */
  if (posEl.dataset.overlayFreeWidth === 'true') {
    posEl.style.maxWidth = '';
    /* ⛔★도장을 «지우지 않는다»(2026-09-22, T-068 후속). 지우면 다시 켤 때 아무도
       maxWidth 를 안 풀어 화면만 섹션 폭으로 깎인다 — 위 _enterOverlay 의 짝이다.
       흐름으로 돌아온 «동안»은 캡이 도로 걸리는 게 맞다(현빈 2026-09-20 결정 · D7):
       그건 위에서 style.maxWidth 를 '' 로 비워 CSS 가 맡는다. 도장은 «상태의 기억»이지
       «지금 캡이 풀려 있다»는 뜻이 아니다. */
    /* ★리사이즈가 «도장을 떼고» 가는 바람에 _unfreezeWidth 가 첫 줄에서 되돌아가, 우리가 심은
       메모 두 개가 그대로 남아 있었다(2026-09-20 QA 실측: 해제 후에도
       dataset.overlayFrozenWidth="716px" 잔류 → 재진입 때 _freezeWidth 가 dataset.width 로
       조기반환해 갱신도 안 된다). 여기서 같이 치운다. */
    delete posEl.dataset.overlayFrozenWidth;
    delete posEl.dataset.overlayPrevWidth;
    delete posEl.dataset.overlayIntroducedWidth;
    dropOverlayWidthNotes(posEl);   // IAL-WIDTH 리뷰 r1 ① — 손잡이 갈래도 폭 노트(prev-max · 상한) 걷음(max-width 는 위에서 '' = 손잡이 규약 그대로)
    /* ⚠️«패널 값 811 vs 흐름 렌더 716» 은 여기서 «안» 고친다 — 흐름으로 돌아오면 CSS
       `.frame-block{max-width:100%}` 가 폭을 컨테이너로 깎는다. 실측으로 깎아 맞춰 봤더니
       그건 「사용자가 정한 폭은 남는다」(현빈 2026-09-20 결정 · 회귀 D7
       tests/dom/text-overlay-resize.dom.spec.js:271)를 정면으로 되돌리는 변경이었다
       (702 → 600 으로 조용히 줄어 D7 이 빨강). 두 결정이 부딪히는 자리라 «현빈 판단»으로
       남긴다 — 0920b QA 보고서에 수치와 함께 올린다. */
  }
  window.syncAutoGridWidth?.(posEl);   // F3 후속 — 자동 폭 그리드를 새 자리에 맞춘다(떠나면 100%). 규약: grid-block.js syncAutoGridWidth
  /* ★G2-b — 「떠 있는 동안 바꾼 폭이 해제 뒤에도 남는다」(지디 2026-10-04 추가 조건).
     떠 있는 동안 패널·손잡이는 굳힌 폭과 «키»에 같이 쓴다(grid-block.js applyGridOwnWidth). 키는 떠 있는 동안 렌더에서 잠잔다.
     그런데 위 _unfreezeWidth 는 굳힌 폭이 «우리가 넣은 그대로»면 진입 전 값('100%')으로 되돌리고 끝난다 — 그리드는 여기서
     다시 그려지지 않아 키가 안 깨어나고, 화면은 100% · 키는 px 인 «두 명부»가 된다(다음 렌더 때 갑자기 폭이 튄다).
     ⇒ 키가 있는 그리드만 한 번 다시 그린다. 키가 없으면(한 번도 폭을 안 정했다) 아무것도 안 한다 = 옛 동작 그대로. */
  if (posEl.classList?.contains('grid-block') && window.getGridWidth?.(posEl) != null) window.renderGridBlock?.(posEl);
  posEl.style.removeProperty('--ovz'); if (currentSec) applySectionLayers(currentSec);   // 371 — 떠 있는 것 순번이 줄었다 · 흐름 층 칸을 다시 맞춘다
  return true;
}

/* 오버레이(플로팅) 블록 — 크로스섹션 이동 드래그. zoom-block.js _bindZoomMoveDrag 와
   ★같은 패턴(재사용 아님 — 파일이 다르고 DOM 셀렉터 기반이라 옮겨적었다. 로직이 갈라지면
   여기서 따로 고친다는 뜻이다): 매 mousemove 마다 커서 아래 섹션을 hit-test 해서, 지금 담긴
   섹션과 다르면 그 섹션으로 실제로 appendChild 하고(재부모) 그 새 섹션 기준으로 좌표를 다시 잰다.
   ⛔섹션 clamp 를 안 하면(⌘ 드래그는 예외) 다음 섹션 영역을 침범해 배경 밑에 깔린다 — 그게
     이 함수가 고치는 버그다(파일 상단 주석 참고).
   posEl 자체에 건다 — block-drag.js 의 bindBlock 이 블록 1개당 1회 호출한다(그쪽 참고),
   함수 내부에서 dataset.overlayBlock 을 매번 live로 재확인하므로 오버레이가 아닌 상태에서
   걸어놔도 안전하다(그때는 그냥 조용히 빠진다). */
/* ★현빈 261123 F(IAL 1회차 S5-2 · S1-5 다름-치명) — 떠 있는 것을 «프레임 위에 놓으면» Figma 처럼 그 프레임 자식(떠 있는 채)이 된다.
   전엔 끌기 중 «섹션»만 갈아탔다 ⇒ 프레임 위에 놓아도 섹션 자식 · 그룹째 끌어도 프레임에 못 넣음.
   놓는 자리 아래 «맨 안쪽 일반 프레임»(글 프레임·도형 래퍼·그룹 틀 = 주인 아님 · floatHostOf 와 같은 잣대 + 그룹) → 없으면 그 섹션.
   화면 자리 그대로 = 옛 주인 원점 − 새 주인 원점(패딩 상자 = rect + clientLeft/Top) 만큼 좌표를 옮긴다. */
function _dropHostAt(posEl, sec, x, y) {
  /* 현빈 261123 ⓐ — 커서가 프레임 «안»이면 상자가 걸쳐도 프레임 자식(Clip 이면 잘려 보임 = 의도) · 밖이면 섹션. 섹션 사이는 끌기 중 섹션 넘나들기가 sec 를 이미 커서 아래 섹션으로 바꿔 둔다(프레임을 벗어나면 섹션 끌기로 바뀜 · onMove). */
  const OK = '.frame-block:not([data-text-frame])';
  for (const el of document.elementsFromPoint?.(x, y) || []) {
    if (posEl.contains(el) || !sec.contains(el)) continue;
    let f = el.closest?.(OK);
    while (f && (isShapeFrame(f) || f.dataset.group === 'true' || posEl.contains(f))) f = f.parentElement?.closest?.(OK);
    return (f && sec.contains(f)) ? f : sec;
  }
  return sec;
}
function _rehost(posEl, host, before) {
  const old = floatHostOf(posEl) || posEl.parentElement;
  if (!host || (host === old && before === undefined)) return false;
  const z = _zoom(), o = old.getBoundingClientRect(), n = host.getBoundingClientRect();
  const x = (parseFloat(posEl.style.left) || 0) + (o.left - n.left) / z + (old.clientLeft || 0) - (host.clientLeft || 0);
  const y = (parseFloat(posEl.style.top) || 0) + (o.top - n.top) / z + (old.clientTop || 0) - (host.clientTop || 0);
  if (before && before !== posEl && before.parentElement === host) host.insertBefore(posEl, before);
  else host.appendChild(posEl);
  _applyOverlayPos(posEl, x, y);
  window.__gdTextTone?.syncFrameTextTone?.(posEl);   // 0.9.14 278 ② — 주인 바뀜 = 바탕 바뀜 → 자동 색 다시(끌어 놓기·레이어 섹션 놓기·여럿 끌기 모두 이 문)
  return true;
}
/* ★IAL-03 ①(188행 · 새는 길 = 레이어 패널 끌기) — 떠 있는 것을 레이어 섹션 목록에 놓으면 흐름(.section-inner)에 넣지 않는다:
   섹션 직속 떠 있는 채 · 화면 자리 그대로 · before(섹션 직속 형제) 앞 = 그 뒤에 그려짐 · null = 맨 앞. */
export function placeFloatInSection(posEl, sec, before = null) {
  if (!isFloat(posEl) || !sec) return false;
  return _rehost(posEl, sec, before);
}

export function bindFloatMoveDrag(posEl) {
  if (!posEl || posEl._overlayMoveBound) return;
  posEl._overlayMoveBound = true;
  _secClipRO?.observe(posEl);   // t13E-07 — 크기 바뀌면 섹션 밖 크롭 다시(떠 있지 않으면 _secClip 이 값을 지운다)
  posEl.addEventListener('mousedown', e => {
    if (e.button !== 0) return;
    if (posEl.dataset.overlayBlock !== 'true') return; // 오버레이 아니면 일반 드래그(block-drag.js) 몫
    // ★T-037 P0(2026-09-16, 실측 QA 발견) — 텍스트 블록은 편집 중이 아닐 때도 항상
    //   contenteditable="false"를 달고 있다(block-factory.js 다수 자리). CSS 속성선택자
    //   [contenteditable]는 값과 무관하게 «속성 존재»만 보므로 false여도 걸려, 오버레이
    //   글자 «어디를 눌러도» 이 가드가 mousedown을 즉시 삼켜 크로스섹션 드래그가 통째로
    //   막혀 있었다(재현 100% — 실사용에서 마우스로 끌면 텍스트 네이티브 셀렉션만 되고
    //   블록은 1px도 안 움직임). 편집 중(=true로 전환된 상태)만 걸러야 하므로 값을 좁힌다.
    // ★2026-09-20 — 도형의 4코너 리사이즈 핸들(.shape-handle, block-drag.js)도 같이 뺀다.
    //   그쪽이 stopPropagation 을 하므로 지금은 여기 안 닿지만, 핸들이 «이동»으로 오인되면
    //   크기조절이 통째로 죽는 부류라 가드를 대칭으로 둔다.
    if (e.target.closest('.resize-handle, .shape-handle, .ss-resize-handle, [contenteditable="true"]')) return;
    e.stopPropagation();

    let sec = posEl.closest('.section-block');
    if (!sec) return;
    /* t13D-06 — 자리 주인(box): 섹션 오버레이 = 섹션(넘나들기 그대로) · 프레임 안 오버레이 = 그 프레임(그 안에서 탄성 · 섹션 넘나들기 없음 · 가이드도 그 프레임 기준) */
    let box = floatHostOf(posEl) || sec;
    let inFrame = box !== sec;   // ★현빈 261123 ⓐ — 커서가 프레임을 벗어나면 아래 onMove 에서 섹션 끌기로 바뀐다(let)
    const host0 = box;   // S5-2 — 놓은 뒤 주인이 바뀌었으면 레이어 패널을 다시 짠다
    const from0 = { p: posEl.parentElement, n: posEl.nextSibling, l: parseFloat(posEl.style.left) || 0, t: parseFloat(posEl.style.top) || 0 };   // T5-09 — 스크래치로 빠질 때 되돌릴 처음 자리
    const zoom = _zoom();
    /* ★2026-09-16h P0(현빈 실측 — "90도 회전 후 좌우 이동이 안 된다") — 회전된 오버레이는
       getBoundingClientRect()가 회전 «후» 화면상 축정렬 bounding box를 돌려준다(T-026과
       같은 병 — 90°에서 폭·높이가 통째로 뒤바뀐다). 그 rect로 잡은 grabX/grabY가 실제
       style.left/top 기준과 어긋나 90°에서는 가로로만 끌어도 top이 요동쳤다(실측: 가로
       100px만 끌었는데 top이 -100 바뀜).
       ⇒ getBoundingClientRect를 아예 안 쓴다. style.left/top은 «회전 전 프레임»의 위치이고
       transform:rotate()는 그 프레임을 자기 중심으로 돌리기만 할 뿐 위치는 안 옮기므로,
       left/top을 화면 스크린 델타만큼 그대로 더하면 회전각과 «무관하게» 박스 전체가
       스크린에서 정확히 그만큼 움직인다(회전은 그 델타에 영향을 안 준다 — 처음에 회전
       행렬로 델타를 보정하려 했던 건 잘못된 접근이었다, 실측으로 되짚어 확인).
       마우스다운 시점의 로컬 left/top과 스크린좌표를 저장해두고 매 프레임 순수 델타만
       더한다 — 회전 0°에서는 기존 산식과 완전히 같다(회귀 없음). */
    let startClientX = e.clientX, startClientY = e.clientY;
    let startLeft = parseFloat(posEl.style.left) || 0;
    let startTop = parseFloat(posEl.style.top) || 0;
    let moved = false;
    /* ★150 MULTISEL-DRAG-ONLY-GRABBED-01(미카사 7판 · 지디 261128 승인) — 고른 떠 있는 단위가 여럿이면 «같이» 끈다(FigCraft·Figma: 고른 것 전부 같은 델타).
       자석·탄성은 잡은 것 기준 한 번 · 나머지는 잡은 것의 «캔버스 이동»(화면 rect 차 ÷ 줌 · 캔버스 원점 기준이라 끄는 중 스크롤에도 맞음)만큼 · 놓을 때 각자 제 섹션 안 주인 다시(_rehost).
       잡은 것이 안 골라졌으면(고르지 않은 블럭을 바로 끔) 그것만 — 옛 그대로. ⌥끌기 복제도 이 길(사본들이 골라진 채 잡은 사본에 mousedown 이 넘어옴 · alt-click-layer-select.js). */
    const _isSel = posEl.classList.contains('selected') || !!posEl.querySelector('.selected');
    const peers = !_isSel ? [] : [...new Set([...document.querySelectorAll('#canvas .selected')].map((el) => el.closest?.('[data-overlay-block="true"]')).filter(Boolean))]
      .filter((u) => u !== posEl && !u.contains(posEl) && !posEl.contains(u))
      .filter((u, _i, a) => !a.some((o) => o !== u && o.contains(u)))
      .map((u) => ({ el: u, l: parseFloat(u.style.left) || 0, t: parseFloat(u.style.top) || 0 }));
    const _canvasEl = document.getElementById('canvas');
    const _g0 = posEl.getBoundingClientRect(), _c0 = _canvasEl?.getBoundingClientRect();
    const _movePeers = () => {
      if (!peers.length || !_c0) return;
      const r = posEl.getBoundingClientRect(), c = _canvasEl.getBoundingClientRect();
      const dx = ((r.left - c.left) - (_g0.left - _c0.left)) / zoom, dy = ((r.top - c.top) - (_g0.top - _c0.top)) / zoom;
      for (const p of peers) if (p.el.isConnected) _applyOverlayPos(p.el, p.l + dx, p.t + dy);
    };
    /* ★히스토리는 «양쪽 끝»을 찍는다(js/drag-history.js). 옛 판은 시작만 찍어서
       ⑴뒤에 우측패널(push-after)이 오면 ⌘Z 한 번이 둘을 같이 먹고 ⑵undo→redo 로
       이동이 영영 사라졌다. 형제 제스처(T-068 리사이즈)는 이미 이 규약이다. */
    const _hist = window.beginDragHistory?.('Ignore Auto Layout 이동');

    /* ★2026-09-16i P0(현빈 실측 — "움직임 범위에도 한정되어 있다") — _clampToSection에
       posEl.offsetWidth/offsetHeight(회전 «전» 크기)를 그대로 넘겨서, 예를 들어 가로로
       넓고 얇은(716×83) 텍스트를 90° 돌려 화면상 33×286짜리 세로 막대로 보여도 클램프는
       여전히 "가로 716짜리"로 여겨 움직일 수 있는 가로 범위를 거의 다 깎아먹었다(섹션
       860 중 716을 예약 → 남는 건 144뿐). 회전 후 «실제 화면 폭·높이»(축정렬 bounding box)
       로 클램프해야 한다.
       ★2026-09-16j 정정(작업목록매니저 지적) — 이 계산을 처음엔 손으로 다시 적었는데,
       이미 js/frame-geometry.js의 rotatedAABB(w,h,deg)가 SSOT다(그 파일 머리말 — "복사하면
       한 곳만 고쳐도 나머지가 안 따라온다, 이 레포에서 실제로 난 사고"). 180의 배수 가드
       (Math.sin(Math.PI)=1.2e-16 오차 방지)도 거기 이미 있어 손으로 다시 짜면 놓치기 쉽다.
       그 함수를 그대로 쓴다 — 사본을 만들지 않는다.
       ★2026-09-20 — 회전각을 읽는 자리도 같은 이유로 한 곳이다(_floatRotationDeg →
       frame-geometry.js blockRotationDeg). 도형은 shapeRotation 이라 dataset.rotation 만
       읽던 옛 코드로는 45° 도형의 클램프 폭이 회전 전 폭 그대로 남는다. */
    const rotDeg = _floatRotationDeg(posEl);
    const { w: clampW, h: clampH } = rotatedAABB(posEl.offsetWidth, posEl.offsetHeight, rotDeg);

    /* ★시작점을 «탄성 이전(raw)»으로 되돌린다 — 저장된 left/top 은 이미 _elasticAxis 의
       «출력»이라 그대로 raw 자리에 넣으면 탄성이 두 번 걸린다(_elasticAxisInverse 머리말).
       아래 클램프와 «같은 공간»(회전 보정된 화면 박스)에서 되돌려야 한다. */
    const _toRawStart = (l, t) => {
      const zone0 = OVERLAY_RESIST_ZONE_SCREEN_PX / zoom;
      const maxX0 = Math.max(0, (box.clientWidth || 0) - clampW);
      const maxY0 = Math.max(0, (box.clientHeight || 0) - clampH);
      const dxBox = posEl.offsetWidth / 2 - clampW / 2, dyBox = posEl.offsetHeight / 2 - clampH / 2;
      return [
        _elasticAxisInverse(l + dxBox, maxX0, zone0) - dxBox,
        _elasticAxisInverse(t + dyBox, maxY0, zone0) - dyBox,
      ];
    };
    /* ★역함수는 «정방향(_elasticClampToSection)을 거는 조건»에서만 짝으로 건다 — T-037 ⑨
       (2026-09-22 실측: ⌘를 누른 채 섹션 «밖»에서 끌기 시작하면 블록이 순간이동).
       ⛔옛 판은 역함수를 조건 없이 태웠다. ⌘(trulyFree)면 아래 정방향을 건너뛰므로 역함수
         «출력»이 그대로 좌표가 된다 — 델타 0 인데 자리가 inverse(P) 로 툭 튀었다
         (실측 줌 40%, 커서 +4 화면px 에 블록 +34px. 검산: inverse(300, 144, 100)=373.75).
       ⇒ 두 공간을 이름으로 구분한다 — freeSpace=true 면 startLeft/Top 은 «출력(보이는 자리)»
         공간, false 면 «raw» 공간. 정방향을 걸 쪽만 raw 로 되돌린다. */
    let freeSpace = e.metaKey;
    /* 180 회송(G3 · qa0920b A4) — 탄성 «밖»(섹션 밖)에서 시작하면 역함수가 raw 시작을 보이는 자리보다 바깥에 둔다(최대 저항 몫 29.5).
       놓는 자리 = 보이는 시작 + 커서 이동 ⇒ raw 에서 이 차를 뺀다. 역함수 다시 걸 때(⌘ 뗌) 새로 · 프레임 밖 갈아타기(날 자리 시작) = 0 · 섹션 넘나들기 = 그대로. */
    let _rawOff = [0, 0];
    const _toRawStartOff = (l, t) => { const r = _toRawStart(l, t); _rawOff = [r[0] - l, r[1] - t]; return r; };
    if (!freeSpace) [startLeft, startTop] = _toRawStartOff(startLeft, startTop);
    /* ★직전 이벤트의 커서 자리 — 드래그 «도중» ⌘를 누르거나 떼면 기준점을 다시 잡아야 하는데,
       그때 기준 커서를 «이번» 이벤트로 잡으면 직전 이벤트→이번 이벤트 사이의 이동량이
       통째로 삼켜진다(실측 20px 증발). 직전 자리를 기억해 그 델타를 살린다. */
    let lastClientX = e.clientX, lastClientY = e.clientY;
    /* 180(AUDIT1128-OVERLAY-DROP-LAG-01 · 지디 261202 = Figma): 끄는 «동안» 탄성(자석·저항)은 손맛으로 두고 «놓는 순간»만 커서 자리(자석 가이드 붙임은 남김 = 탄성 앞 좌표).
       없으면 저항 구간에서 놓을 때 커서보다 최대 29.5 화면px 뒤에 굳었다(실측 20·28·23 · tests/dom/overlay-drop-at-cursor). 섹션 기준 끌기만 — 프레임 안 끌기·⌘ 는 그대로. */
    let _dropAt = null;

    /* ★VECTOR-DUP-ID-AFTER-OVERLAY-UNDO-01(0.9.13 125 · 지디 261123 실측) — 끄는 «도중» 캔버스가 통째로 갈리면(⌘Z·⌘⇧Z = restoreSnapshot 의 innerHTML 교체)
       이 세션은 «떨어져 나간» 옛 posEl·옛 섹션을 쥔 채 남는다 → 다음 움직임에 «커서 아래 라이브 섹션 ≠ 옛 섹션» 이라 아래 hover.appendChild(옛 posEl)
       = 같은 id 사본이 라이브 섹션에 붙었다(DOM 2 · 저장본 2 · tests/dom/vector-dup-id D1). ⇒ 옛 posEl 이 문서에서 떨어졌으면 세션을 «조용히» 끝낸다
       (붙이기·쓰기·끝 표본·클릭 삼킴 0 — 캔버스는 이미 되돌린 상태가 정답). */
    const _endDetached = () => {
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseup', onUp);
      window.SmartGuides?.hideGuides();
      window.resumeAutoSave?.();
    };
    const onMove = ev => {
      if (!posEl.isConnected) { _endDetached(); return; }
      if (!moved) {
        if (Math.hypot(ev.clientX - e.clientX, ev.clientY - e.clientY) < 3) return;
        moved = true;
        /* ★156(2026-10-26 · 지디 처방 ⓑ) — 끄는 동안 자동저장을 «미룬다»(save-load.js deferAutoSave · 팬 제스처 editor.js 와 같은 기전).
           까닭(실측 · 21943f57 · 수지 저장본): 끌기 중 1.5s 디바운스가 터져 프로젝트 통째 직렬화가 끌기 «도중» 1.6~2.4s 정지(serializeProject · getSerializedCanvas).
           ⛔AutoSaveSuppress.begin(«버림»)이 아니다 — 미룬 동안 들어온 예약은 _autoSavePending 에 기억돼 놓을 때 한 번 다시 걸린다.
           재개 길 셋: 아래 onUp · 창 blur · 30s 안전망(save-load.js). */
        window.deferAutoSave?.();
      }
      /* ★«시작 표본» — 첫 실제 이동 직전 1회. 인자는 «캔버스 좌표» 델타다(규약 ⑴).
         ⛔반환값으로 아래 쓰기를 막지 마라(규약 ⑵). */
      /* #301(범위 · 실앱 계측 미카사 t301-instr) — 이 끌기는 mousedown 기본을 안 막아(click 살림) 브라우저 글 선택이 mousemove 마다 넓어졌다(selectionchange 가 mousemove 바로 뒤 · 8→18→6→39자 · 놓은 뒤 남음) → 문턱 넘은 틱마다 걷음 · 편집 중 글(isContentEditable) 손 0 = 지킴 */
      if (!document.activeElement?.isContentEditable) window.getSelection()?.removeAllRanges();
      _hist?.arm((ev.clientX - e.clientX) / zoom, (ev.clientY - e.clientY) / zoom);
      // ★2026-09-16k — ⌘ 드래그 = «저항 없는» 완전 자유 이동(하드 클램프였던 옛 뜻과 달리,
      //   기본 드래그도 이제 섹션 밖으로 나간다 — 다만 탄성 저항이 걸린다. ⌘는 그 저항마저
      //   끄는 파워유저용). 재부모(다른 섹션 위로 호버)는 여전히 ⌘가 아닐 때만 — ⌘는 "이
      //   섹션 좌표계에 그대로 둔 채 자유롭게"라는 기존 어휘를 그대로 지킨다.
      const trulyFree = ev.metaKey;
      /* ★드래그 «도중» ⌘를 눌렀다/뗐다 — 기준점을 새 공간으로 다시 잡는다(안 그러면 위와
         똑같이 정방향/역함수의 짝이 깨져 그 순간 블록이 튄다). 눈에 보이던 자리
         (style.left/top = 직전에 «적용된» 출력)를 이어받으므로 화면상 점프가 없다.
         ⚠️_applyOverlayPos 가 정수로 반올림하므로 이 이어붙임엔 최대 0.5px 오차가 있다. */
      if (trulyFree !== freeSpace) {
        const curL = parseFloat(posEl.style.left) || 0;
        const curT = parseFloat(posEl.style.top) || 0;
        [startLeft, startTop] = trulyFree ? [curL, curT] : _toRawStartOff(curL, curT);
        startClientX = lastClientX; startClientY = lastClientY;
        freeSpace = trulyFree;
      }
      /* ★현빈 261123 ⓐ «커서가 프레임 밖이면 섹션 자식으로 빠짐» — 프레임 안 오버레이는 프레임 상자 안에서 탄성으로 끌리는데(t13D-06), 커서가 프레임을 «벗어나면»
         상자가 프레임 가장자리에 묶여 커서를 못 따라간다 → 놓으면 섹션 자식이 되어도 자리는 프레임 가장자리(다른 섹션이면 그 섹션 밖 = 잘려 안 보임).
         ⇒ 커서가 프레임 밖으로 나간 순간 섹션 끌기로 바꾼다(지금 화면 자리 그대로 섹션 기준으로 다시 잡고 섹션 넘나들기도 아래 갈래 그대로). 놓을 때 주인은 _dropHostAt(커서) 이 정한다. */
      if (inFrame && !trulyFree) {
        const fr = box.getBoundingClientRect();
        if (ev.clientX < fr.left || ev.clientX > fr.right || ev.clientY < fr.top || ev.clientY > fr.bottom) {
          const sr = sec.getBoundingClientRect(), pr = posEl.getBoundingClientRect();
          const dx = (pr.left - sr.left) / zoom - (parseFloat(posEl.style.left) || 0), dy = (pr.top - sr.top) / zoom - (parseFloat(posEl.style.top) || 0);   // 회전과 무관하게 «지금 보이는 자리»를 섹션 기준으로(옮기기 전 rect 차)
          /* ★300행(IAL-GROUP-DROP-OUT-FRAME-Y22-01 · 미카사 14판) — 새 자리 = «커서가 가리키는 날 자리»(누른 점 오프셋 그대로). 옛 판은 «보이는 자리»(프레임 탄성에 뒤처진 값)를 이어받아
             그 뒤처짐(줌 100 ≈ 22px)이 놓을 때까지 굳었다. FigCraft crates/engine/src/canvas/tools/drag.rs:211 d = 커서 − 누른 점(부모 상자에 묶는 자 없음). */
          const nx = startLeft + (ev.clientX - startClientX) / zoom + dx, ny = startTop + (ev.clientY - startClientY) / zoom + dy;
          sec.appendChild(posEl); box = sec; inFrame = false;
          _applyOverlayPos(posEl, nx, ny);
          /* ★300행 차례(261127 · 지디 결정 ㉠) — nx/ny 는 이미 «커서 날 자리»(탄성 전)다. 옛 판은 이걸 탄성 «출력»으로 보고 _toRawStart 로 되돌려
             이 한 사건에 섹션 가장자리를 넘으면 탄성(자석·저항)을 건너뛰었다(손 1·2 걸음 = 커서 따라감 · 4 걸음 = 자석에 붙음). 날 자리 그대로 시작점 → 아래 탄성이 한 번 건다. */
          [startLeft, startTop] = [nx, ny]; startClientX = ev.clientX; startClientY = ev.clientY; _rawOff = [0, 0];
        }
      }
      const hover = (!trulyFree && !inFrame && window._findSectionAt) ? window._findSectionAt(ev.clientX, ev.clientY) : null;   // t13D-06 — 프레임 안 오버레이는 섹션을 안 넘나든다
      if (hover && hover !== sec) {
        // 재부모 — 지금까지의 로컬 좌표를 확정해 새 섹션 기준으로 다시 앵커를 잡는다.
        //
        // ★2026-09-16n P0(현빈 실측 — "오버레이하고 바로 밑 섹션으로 옮기려니 그 밑에
        //   섹션으로 좌표가 이동돼. 섹션 밑으로 위치되어서 가려서 잘 안보여") — 옛 섹션
        //   기준 로컬 좌표(curLeft/curTop)를 «변환 없이» 그대로 새 섹션 기준으로 썼다. 옛
        //   섹션이 새 섹션보다 훨씬 크면(여기 재현: 910px 섹션 → 283px 섹션) 옛 top값(예:
        //   909)이 새 섹션 높이를 한참 넘어 — DOM 부모는 올바른 "바로 다음 섹션"이 됐는데
        //   화면상으로는 그 섹션의 바닥을 한참 지나 «그 다음» 섹션 영역에 그려졌다(재현
        //   확정: parentId는 바로 다음 섹션인데 cy가 그 다음다음 섹션 범위에 찍힘).
        //   ⇒ 화면상 «같은 자리»를 유지한 채 새 섹션 기준으로 재앵커해야 한다 — 두 섹션의
        //   화면 좌상단 차이(screen, zoom 보정)를 옛 로컬 좌표에 더해 새 로컬 좌표로 바꾼다.
        const dxs0 = (ev.clientX - startClientX) / zoom, dys0 = (ev.clientY - startClientY) / zoom;
        const curLeft = startLeft + dxs0, curTop = startTop + dys0;
        const oldRect = sec.getBoundingClientRect();
        const newRect = hover.getBoundingClientRect();
        startLeft = curLeft + (oldRect.left - newRect.left) / zoom;
        startTop  = curTop  + (oldRect.top  - newRect.top ) / zoom;
        hover.appendChild(posEl);
        sec = hover; box = hover;
        startClientX = ev.clientX; startClientY = ev.clientY;
      }
      const rawX = startLeft + (ev.clientX - startClientX) / zoom;
      const rawY = startTop  + (ev.clientY - startClientY) / zoom;
      let cx = rawX, cy = rawY;
      /* ★t13D-04 — 스마트 가이드 = 프레임 안 끌기와 같은 것(smart-guides.js · 부모 = 섹션): 섹션 가장자리·가로세로 중앙 + 다른 떠 있는 블럭의 엣지·중앙에 자석 + 가이드선.
         ⌘(trulyFree) = 자석 끔(«저항 없는 완전 자유»와 같은 뜻 · Figma 도 ⌘ 로 스냅을 끈다).
         ★자석은 탄성 클램프 «앞»(날 좌표)에 건다 — 뒤에 걸면 가장자리에 붙은 큰 블럭(섹션 폭 모달 등)의 탄성 «내줌»(몇 px)을 자석이 도로 0 으로 당겨
           끌어도 상자가 안 움직였다(인텔 overlay-drag-autosave-defer-156 D1 · 4b7403ad7 부터). 안쪽(클램프 무동작)에서는 결과가 같다.
         shortcut: 회전한 것은 건너뛴다(가이드가 회전 «전» 상자로 잰다) — 회전 상자 기준선이 필요해지면 rotatedAABB 로 엣지를 바꿔 넘긴다. */
      const SG = window.SmartGuides, _guide = !!SG && !trulyFree && !(rotDeg % 360);
      if (_guide) { const sn = SG.snapPosition(cx, cy, posEl, box, zoom); cx = sn.left; cy = sn.top; }
      _dropAt = (!trulyFree && !inFrame) ? [cx, cy] : null;   // raw(가이드 붙임 포함) — 자석 판정은 raw 끼리 · 놓는 자리만 아래 onUp 에서 raw − _rawOff
      if (!trulyFree) {
        // ★회전 보정 — 탄성 클램프도 «화면에 실제로 보이는» 축정렬 박스(clampW×clampH)
        //   기준으로 해야 한다. 프레임 중심(회전 원점, transform-origin:center center)은
        //   회전과 무관하게 rawX+W/2, rawY+H/2 그대로다 — 그 중심에서 화면 박스의
        //   좌상단(visLeft/Top)을 구해 탄성 클램프하고, 다시 프레임 원점(left/top)으로 되돌린다.
        const cxCenter = cx + posEl.offsetWidth / 2, cyCenter = cy + posEl.offsetHeight / 2;   // t13D-04 — 자석 뒤 좌표에서
        const visLeft = cxCenter - clampW / 2, visTop = cyCenter - clampH / 2;
        const resistZone = OVERLAY_RESIST_ZONE_SCREEN_PX / zoom;
        const [clVisLeft, clVisTop] = _elasticClampToSection(visLeft, visTop, box, clampW, clampH, resistZone);
        cx = clVisLeft + clampW / 2 - posEl.offsetWidth / 2;
        cy = clVisTop + clampH / 2 - posEl.offsetHeight / 2;
      }
      _applyOverlayPos(posEl, cx, cy);
      _movePeers();   // 150 — 잡은 것이 간 만큼 나머지 고른 떠 있는 단위
      if (_guide) SG.showGuides(posEl, box, zoom); else SG?.hideGuides();
      lastClientX = ev.clientX; lastClientY = ev.clientY;
      window.scheduleAutoSave?.();
    };
    const onUp = () => {
      if (!posEl.isConnected) { _endDetached(); return; }   // 125 — 위 _endDetached 머리말
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseup', onUp);
      window.SmartGuides?.hideGuides();   // t13D-04
      /* ★T5-09(#295) — 에셋을 섹션 밖 바닥에 놓으면 흐름 에셋 끌기(scratch-pad.js C1)와 같은 길로 스크래치패드로 옮긴다.
         커서 밑 첫 요소는 «끌던 블럭 자신»(또는 그 손잡이)이라 빼고 본다. 옮기기 전에 처음 자리로 되돌려 ⌘Z 한 번 = 끌기 전.
         ⌘ 끌기(«이 좌표계 그대로»)·여럿 같이 끌기는 옛 그대로. */
      const _under = moved && !freeSpace && !peers.length && posEl.classList.contains('asset-block')
        ? document.elementsFromPoint(lastClientX, lastClientY).find((el) => !posEl.contains(el) && !el.closest('#ss-handles-overlay')) : null;
      if (_under?.closest('#canvas-wrap') && !_under.closest('.section-block')) {
        from0.p.insertBefore(posEl, from0.n);
        _applyOverlayPos(posEl, from0.l, from0.t);
        window._moveAssetToScratch?.(posEl, lastClientX, lastClientY);
        window.resumeAutoSave?.();
        return;
      }
      if (moved) {
        if (_dropAt && !freeSpace) {   // 180 — 위 _dropAt 머리말 · 지디 ⓑ: 축마다 «붙임»(자석 구간 = 탄성 앞뒤 차 ≤ 자석 폭)은 붙은 자리 그대로 · 저항(차 > 자석 폭)만 커서 자리
          const m = OVERLAY_MAGNET_ZONE_SCREEN_PX / zoom, l = parseFloat(posEl.style.left) || 0, t = parseFloat(posEl.style.top) || 0;
          _applyOverlayPos(posEl, Math.abs(_dropAt[0] - l) <= m ? l : _dropAt[0] - _rawOff[0], Math.abs(_dropAt[1] - t) <= m ? t : _dropAt[1] - _rawOff[1]); _movePeers();   // f7a8cb5bc D2 — 차를 미리 빼면 «보이는 자리 vs 탄성 뒤»로 견줘 섹션 밖 시작(회전 AABB) 도형이 자석 안인데도 커서로 감
        }
        if (!freeSpace) _rehost(posEl, _dropHostAt(posEl, sec, lastClientX, lastClientY));   // S5-2 · S1-5 — ⌘ = «이 좌표계 그대로»(재부모 안 함 · 끌기 중 섹션 넘나들기와 같은 어휘)
        /* 150 — 같이 끈 단위도 «각자» 제 섹션 안에서 놓인 자리(가운데) 아래 주인으로(섹션은 안 갈아탐 · ⌘ 면 그대로) */
        let _peerRehosted = false;
        if (!freeSpace) for (const p of peers) {
          const ps = p.el.isConnected && p.el.closest('.section-block');
          if (!ps) continue;
          const pr = p.el.getBoundingClientRect();
          if (_rehost(p.el, _dropHostAt(p.el, ps, pr.left + pr.width / 2, pr.top + pr.height / 2))) _peerRehosted = true;
        }
        if ((floatHostOf(posEl) || sec) !== host0) window.__gdTextTone?.syncFrameTextTone?.(posEl);   // 0.9.14 278 ② — 프레임 밖으로 나간 순간 onMove 가 sec.appendChild 로 이미 옮겨 _rehost 는 «같은 주인»이라 빠진다 → 시작 주인과 견줘 맞춤(인텔 탐침 FL1)
        if ((floatHostOf(posEl) || sec) !== host0 || _peerRehosted) window.buildLayerPanel?.();   // S5-2 «레이어 패널 갱신 안 됨»
        /* ★«끝 표본» — 시작 표본(_hist.arm)과 짝이다. 둘 다 있어야 앞뒤 어느 이웃
           (push-before 삽입 · push-after 패널)을 만나도 표본이 빈 칸 없이 이어진다. */
        window.syncSelectedSectionTo?.(posEl);   // #385 — 섹션 넘어 놓았으면 고른 섹션도 따라감(block-drag.js)
        window.pushHistory?.('Ignore Auto Layout 이동');
        window.triggerAutoSave?.();
        /* ★끌고 난 «뒤»의 합성 click 을 삼킨다 (2026-09-21 수리공 유닛 ②)
           브라우저는 누름·놓음의 «공통 조상»에서 click 을 새로 만든다. 오버레이는
           현빈 결정(2026-09-20)으로 섹션 밖까지 나갈 수 있고, 탄성 저항 때문에 상자가
           커서보다 뒤처진 채 멈춘다 ⇒ 놓는 자리가 «블럭 밖 = 캔버스 배경»이 되기 쉽다.
           그러면 js/editor.js 의 canvas-wrap click 핸들러
             (['canvas-wrap','canvas-scaler','canvas'].includes(e.target.id) → deselectAll)
           가 곧바로 선택을 통째로 푼다.
           ⚠️실앱 실측(9516, 40% 줌): 블럭 위에서 놓으면 20/20·10/10 유지, 섹션 밖
             배경에서 놓으면 12/12 풀림 — 신고된 «9회 중 2회»는 간헐이 아니라 «놓는
             자리»가 갈랐던 것이다.
           꼴은 레포 선례 그대로 — js/block-drag.js:409(도형 손잡이) ·
             js/blocks/mockup-block.js:190. capture 단계 + 120ms.
           ⚠️«끈 적이 없으면»(moved=false, 제자리 클릭) 삼키지 않는다 — 그건 선택 동작이다.
           회귀: tests/dom/overlay-drag-mouseup-selection.dom.spec.js S1~S4. */
        const killClick = (ce) => { ce.stopPropagation(); ce.preventDefault(); };
        document.addEventListener('click', killClick, true);
        setTimeout(() => document.removeEventListener('click', killClick, true), 120);
      }
      /* ★156 — 미룬 저장을 놓을 때 «한 번» 다시 건다(위 triggerAutoSave 가 미룸 중엔 pending 으로만 남는다 → 여기서 예약 1회).
         안 끌었으면(moved=false) 미룬 적이 없어 아무 일도 안 한다. */
      window.resumeAutoSave?.();
    };
    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup', onUp);
  });
}

/* 패널 토글 버튼 배선 — 텍스트·도형·에셋이 «같은 함수»를 쓴다.
   ⛔버튼 id 는 패널마다 다르다(텍스트 txt-overlay-toggle · 도형 shape-overlay-toggle ·
     에셋 asset-float-toggle). 에셋의 `asset-overlay-toggle` 은 «이미지 위 어두운 막+텍스트»
     (Text Overlay, prop-asset.js)가 쓰는 id 라 절대 재사용하지 않는다 — 같은 id 를 쓰면
     getElementById 가 먼저 것을 잡아 두 기능이 서로를 눌러 버린다. */
export function wireFloatToggle({ block, buttonId, rerender }) {
  const btn = document.getElementById(buttonId);
  if (!btn || !block) return;
  btn.addEventListener('click', () => {
    const posEl = posElOf(block);
    if (!posEl) return;
    const wasOverlay = isFloat(posEl);
    const label = wasOverlay ? 'Ignore Auto Layout 끔' : 'Ignore Auto Layout 켬';   // IAL-01 이름
    /* ★토글도 «양쪽 끝»을 찍는다(드래그와 같은 규약 — js/drag-history.js 머리말).
       옛 판은 «전»만 찍어서, 토글 뒤에 우측패널(push-after) 동작이 오면 그 사이에 표본이
       없어 ⌘Z 한 번이 둘을 같이 먹었다(실측: 에셋 오버레이 ON → radius 0→24 → ⌘Z =
       radius 도 0 «그리고» 오버레이도 해제). 시작 표본의 이름은 그 부품에 맡긴다
       (직전 항목 이름을 물려받아야 undo 툴팁이 맞는다). */
    if (typeof window.pushHistoryStartSample === 'function') window.pushHistoryStartSample(label);
    else window.pushHistory?.(label);
    if (wasOverlay) exitFloat(posEl); else enterFloat(posEl);
    window.pushHistory?.(label);   // ★끝 표본
    window.scheduleAutoSave?.();
    window.buildLayerPanel?.();
    rerender?.();   // 패널 재렌더 — 버튼 active 상태 갱신
  });
}

/* ═══════════════════════════════════════════════════════════════════════════
   오버레이 Position X/Y 입력칸 — «떠 있을 때만» 패널에 나오는 좌표 두 칸.
   ───────────────────────────────────────────────────────────────────────────
   ★2026-09-20 픽스라운드(이벨류에이터 low①) — 텍스트에는 txt-x-number/txt-y-number 가 있는데
     도형·에셋은 드래그로만 자리를 잡을 수 있어 «같은 기능»이라 하기 어려웠다. 현빈 원문은
     「쉐이프 블럭과 에셋블럭도 오버레이 버튼과 «기능»이 있어야할 것」이므로 비대칭을 없앤다.
   ★HTML 은 패널마다 있지만 «동작»은 여기 하나다 — 텍스트(prop-text-wireup-position.js)와
     같은 규약: dataset.offsetX/offsetY 가 SSOT, style.left/top 은 그걸 되읽어 쓴다.
   ⛔빈 칸을 0 으로 «커밋»하지 않는다 — 백스페이스로 지우는 도중 블록이 (0,0) 으로 튄다
     (T-077 grad-alpha 가 같은 병으로 올라온 카드다). NaN 이면 조용히 무시하고, 확정(change)
     때 비어 있으면 현재 좌표를 도로 써서 칸을 되살린다. */
/* ★현빈 261123 S1-4 — 떠 있는 블럭 «하나» 정렬 6칸(floatAlignRowHTML)의 배선. 기준 = 자리 주인(floatHostOf — 섹션 · 프레임 안이면 그 프레임)의 패딩 상자(좌표 원점과 같은 상자).
   회전한 것은 «보이는» 축정렬 상자(rotatedAABB)로 맞춘다(끌기 클램프와 같은 잣대). 한 번 = ⌘Z 한 칸(push-after). 여럿 고름은 다중 선택 «서로 맞춤»(prop-multisel)이 맡는다. */
export function wireFloatAlign({ block }) {
  const posEl = posElOf(block);
  if (!posEl || !isFloat(posEl) || typeof document === 'undefined') return;
  const own = [...document.querySelectorAll('#panel-right [data-float-align]')], wait = document.querySelector('#panel-right [data-align-target-box] > template')?.content;   // «자식» 모드로 그려졌으면 제 자리 줄은 template 안
  (wait ? own.concat([...wait.querySelectorAll('[data-float-align]')]) : own).forEach((btn) => btn.addEventListener('click', () => {
    const host = floatHostOf(posEl) || posEl.parentElement;
    if (!host) return;
    const W = host.clientWidth, H = host.clientHeight;
    const { w, h } = rotatedAABB(posEl.offsetWidth, posEl.offsetHeight, _floatRotationDeg(posEl));
    const ox = (posEl.offsetWidth - w) / 2, oy = (posEl.offsetHeight - h) / 2;   // left/top(회전 전 상자) ↔ 보이는 상자 왼·위의 차
    let x = parseInt(posEl.dataset.offsetX, 10) || 0, y = parseInt(posEl.dataset.offsetY, 10) || 0;
    const k = btn.dataset.floatAlign;
    if (k === 'l') x = -ox; else if (k === 'c') x = (W - w) / 2 - ox; else if (k === 'r') x = W - w - ox;
    else if (k === 't') y = -oy; else if (k === 'm') y = (H - h) / 2 - oy; else if (k === 'b') y = H - h - oy;
    _applyOverlayPos(posEl, x, y);
    window.pushHistory?.('떠 있는 블럭 정렬');
    window.scheduleAutoSave?.();
  }));
}

export function wireFloatPosition({ block, xId, yId }) {
  wireFloatAlign({ block });   // S1-4 — X/Y 줄과 한 벌로 그려지는 정렬 6칸
  const xN = document.getElementById(xId);
  const yN = document.getElementById(yId);
  if (!xN && !yN) return;
  const posEl = posElOf(block);
  if (!posEl || !isFloat(posEl)) return;
  const cur = axis => parseInt(posEl.dataset[axis === 'x' ? 'offsetX' : 'offsetY']) || 0;
  const bind = (inp, axis) => {
    if (!inp) return;
    inp.addEventListener('input', () => {
      const v = parseInt(inp.value, 10);
      if (Number.isNaN(v)) return;           // 입력 도중(빈 칸·'-')은 «아직 값이 아니다»
      _applyOverlayPos(posEl, axis === 'x' ? v : cur('x'), axis === 'y' ? v : cur('y'));
      window.scheduleAutoSave?.();
    });
    inp.addEventListener('change', () => {
      if (Number.isNaN(parseInt(inp.value, 10))) { inp.value = cur(axis); return; }
      window.pushHistory?.();
    });
  };
  bind(xN, 'x');
  bind(yN, 'y');
}

/* 패널 X/Y 두 칸의 마크업 — 세 패널이 «같은 것»을 쓴다(텍스트 Position 절과 같은 모양).
   떠 있지 않을 때는 아예 내지 않는다(오토레이아웃에서는 좌표가 뜻이 없다). */
/* ★표준 Position 6-2(현빈 확정 261124 · 0.9.14 73행 P2) — 흐름 안 블럭 = 정렬 6·X/Y 를 «같은 id 로 disabled + 툴팁»(숨김 아님). 소비자 전부가 이 함수 한 곳을 지난다.
   flowAlign false = 그 블럭엔 흐름용 정렬이 따로 산다(에셋 가로 3칸 · S1-4) → 부모 기준 6칸(disabled)은 안 그린다. */
export function floatPositionRowHTML({ prefix, posEl, flowAlign = true }) {
  if (!posEl) return '';
  /* ★C7 position_v1.6(현빈 13121 · 탑 ③ 담는 블럭 = 그리드 29) — 같은 정렬 6 = «안의 블럭» 정렬(떠 있든 흐름이든 · 배선 = 아래 _innerAlignTarget → 그 블럭 제 Cell alignment 단추) */
  const inner = !!posEl.classList?.contains('grid-block');
  if (inner && posEl.dataset.overlayBlock !== 'true') return _flowXYHTML(prefix, posEl);   // 0.9.14.1 — 정렬 줄 = _position-section alignTargetRowHTML
  if (posEl.dataset.overlayBlock !== 'true') return (flowAlign && typeof flowAlign === 'object' ? ((typeof window !== 'undefined' && (flowAlign.why ? window.flowAlignDisabledHTML?.(flowAlign.why) : window.flowAlignLiveHTML?.(flowAlign.key, flowAlign.id))) || '')   // 326 덧 — { key } = 흐름 산 단추(텍스트)
    : flowAlign ? ((typeof window !== 'undefined' && window.flowAlignDisabledHTML?.()) || '') : '') + _flowXYHTML(prefix, posEl);
  const x = parseInt(posEl.dataset.offsetX) || 0;
  const y = parseInt(posEl.dataset.offsetY) || 0;
  /* 윗줄 라벨 = 「Position」(323 POSITION-XY-LABEL-RENAME-01 · 현빈 11577 · 옛 「X / Y」) — 절 제목과 같은 낱말이라 게이트(라벨=제목 0)의 예외 «이 줄 하나»:
     표식 data-pos-xy 가 있는 라벨만 빠진다(panel-section-gate _panel-sections · panel-label-dup L1 — 다른 라벨의 «제목 되풀이»는 그대로 빨강).
     라벨 «자리»는 남긴다 — 패널마다 X/Y 줄 앞 형제가 같아야 grid-xy-position P1(에셋 꼴 == 그리드 꼴)이 선다. */
  /* ★현빈 261123 S1-4 — 떠 있으면 «Alignment» 6칸(부모 기준)을 X/Y 위에(시안 8910 floatalign) · 그림 조립은 _helpers.js floatAlignRowHTML(이 파일은 순수 모듈만 import → window) */
  /* ★대성 ② 5-6·5-1(지디 판정) — 떠 있는 담는 블럭 = 제 자리 6(부모 기준 · 배선 wireFloatAlign) ↔ 안의 블럭 6 · 줄 하나 + 토글(0.9.14.1) */
  const _fa = (o) => (typeof window !== 'undefined' && window.floatAlignRowHTML?.(o)) || '';
  const _align = inner ? (typeof window !== 'undefined' && window.alignTargetRowHTML?.({ id: posEl.id, self: (end) => _fa({ chain: end }) })) || '' : _fa(undefined);
  return `${_align}
      <span class="prop-field-label" data-pos-xy="1">Position</span>
      <div class="prop-lhls-row">
        <div class="prop-lhls-col">
          <div class="prop-icon-input">
            <span class="prop-xy-label">X</span>
            <input type="number" id="${prefix}-x-number" value="${x}" aria-label="X position">
          </div>
        </div>
        <div class="prop-lhls-col">
          <div class="prop-icon-input">
            <span class="prop-xy-label">Y</span>
            <input type="number" id="${prefix}-y-number" value="${y}" aria-label="Y position">
          </div>
        </div>
      </div>`;
}

/* 흐름 안 X/Y — floatPositionRowHTML «아래»에 둔다: panel-label-dup N1 변이(첫 «Position» 라벨 표식 걷기)가 떠 있는 줄을 집게(함수 선언은 끌어올려진다)
   ★C7 v1.6(현빈 13259 · 탑 ②) — disabled 걷음 · ★현빈 13550 — 값 = 흐름 자리에서 민 만큼(_flowOff) · 쓰면 IAL 안 켜고 그만큼 밂(아래 위임) */
function _flowXYHTML(prefix, posEl) {
  const p = { x: _flowOff(posEl, 'x'), y: _flowOff(posEl, 'y') };   // ★현빈 13550 — 값 = 흐름 자리에서 민 만큼(0.9.11 prop-text.js:257 꼴 · style.left/top → dataset.offsetX/Y → 0)
  return `
      <span class="prop-field-label" data-pos-xy="1">Position</span>
      <div class="prop-lhls-row" data-pos-flow="1">
        <div class="prop-lhls-col"><div class="prop-icon-input"><span class="prop-xy-label">X</span><input type="number" id="${prefix}-x-number" value="${p ? Math.round(p.x) : 0}" aria-label="X position"></div></div>
        <div class="prop-lhls-col"><div class="prop-icon-input"><span class="prop-xy-label">Y</span><input type="number" id="${prefix}-y-number" value="${p ? Math.round(p.y) : 0}" aria-label="Y position"></div></div>
      </div>`;
}
/* ★현빈 13547·13550 — 흐름 블럭 Position = IAL 안 켬(옛 C7 v1.6 db2e0a850 _flowToFloat = IAL 켜고 띄움 → 회귀 · 걷음)
   X/Y = 흐름 자리 그대로 두고 그만큼 밂(0.9.11 aded4a28a prop-text-wireup-position.js:36-52 꼴 · 옛 키 dataset.offsetX/Y + style.left/top · 새 키 0)
   left/top 이 먹는 까닭 = 흐름 자리 요소는 다 position relative(C8b 판1 탐침 · add*Block 41 종 computed static 0) — 인라인 position 은 안 씀
   정렬 = 흐름 안 부모 기준(editor alignSelectedToParent · align-self). 입력 = 자리 · change = 이력 한 칸(push-after) · 빈 칸 확정 = 옛 값 되살림 */
function _flowOff(posEl, axis) { return parseInt(posEl?.style?.[axis === 'x' ? 'left' : 'top'] || posEl?.dataset?.[axis === 'x' ? 'offsetX' : 'offsetY'] || '0', 10) || 0; }
function _flowPosEl() { const b = _panelBlock(), p = b && posElOf(b); return p && !isFloat(p) ? p : null; }
if (typeof document !== 'undefined') {
  /* 흐름 칸은 떠 있는 칸과 같은 id(예 txt-x-number)라 블럭 제 배선이 먼저 돌 수 있다 → 캡처에서 막고 이 위임 하나만 */
  document.addEventListener('input', (e) => {
    const inp = e.target; if (!inp?.closest?.('#panel-right [data-pos-flow]')) return;
    e.stopImmediatePropagation();
    const v = parseInt(inp.value, 10), posEl = _flowPosEl(); if (Number.isNaN(v) || !posEl) return;   // 입력 도중(빈 칸·'-') = 아직 값 아님
    const x = /-x-number$/.test(inp.id);
    posEl.dataset[x ? 'offsetX' : 'offsetY'] = String(v); posEl.style[x ? 'left' : 'top'] = v + 'px';
    window.scheduleAutoSave?.();
  }, true);
  document.addEventListener('change', (e) => {
    const inp = e.target; if (!inp?.closest?.('#panel-right [data-pos-flow]')) return;
    e.stopImmediatePropagation();
    const posEl = _flowPosEl(); if (!posEl) return;
    if (Number.isNaN(parseInt(inp.value, 10))) { inp.value = _flowOff(posEl, /-x-number$/.test(inp.id) ? 'x' : 'y'); return; }
    window.pushHistory?.('흐름 자리 밀기');
  }, true);
  /* 정렬 — 버블 단계 = 사슬(글자 정렬도 같이 · 캡처) 먼저 → 같은 이력 칸 */
  document.addEventListener('click', (e) => {
    const b = e.target?.closest?.('#panel-right [data-float-align-row="flow"] [data-float-align]'); if (!b || b.disabled) return;
    const blk = _panelBlock(), dir = { l: 'left', c: 'center', r: 'right', t: 'top', m: 'middle', b: 'bottom' }[b.dataset.floatAlign];   // t·m·b = S0-5 ⓑ 가로 줄 부모 세로(산 칸일 때만 · 흐림이면 위에서 끝)
    if (!blk || !dir) return;
    window.alignSelectedToParent?.(dir, [posElOf(blk) || blk]);   // 흐름 자리 요소(도형 = 감싸는 frame-block · 글 = 글 프레임) — C8b 판1 A1 shape 실측
    b.closest('[data-float-align-row]').querySelectorAll('[data-float-align]').forEach((x) => x.classList.toggle('active', x === b));
  });
}
/* ★C7 position_v1.6(현빈 13121·13259 · 8910 cf9459dd pos-16 · 탑 답) — 정렬 줄 끝 사슬 «글자 정렬도 같이» + 담는 블럭 «안의 블럭» 정렬. 새 동작 0 · 새 키 0:
   ① 사슬 누름 = 켬/끔(메모리 window.ALIGN_TEXT_CHAIN · 기본 켬)
   ② 사슬 켬 + 가로(l·c·r) 누름 = 글 블럭 글자 정렬도 같은 쪽(applyTextAlignToBlock 한 문) — 고른 게 글 블럭이면 그것 · 담는 블럭이면 바로 안 글 블럭들 · 캡처라 그 단추 제 이력보다 먼저(같은 ⌘Z 칸)
   ③ 담는 블럭 [data-float-align-row="child"](0.9.14.1 줄 끝 토글 «자식») = 그 블럭 제 정렬 단추를 누름(프레임 ss-align-* · 그리드 Cell alignment data-ha/va) */
const _TXT_SEL = '.tb-h1,.tb-h2,.tb-h3,.tb-body,.tb-caption,.tb-label,.tb-bullet,.tb-liner,.itb-text';   // prop-text.js 글 칸 찾기와 같은 목록
function _panelBlock() { const id = document.querySelector('#panel-right .prop-block-id[data-copy-id]')?.getAttribute('data-copy-id'); return id ? document.getElementById(id) : null; }
function _alignTextOf(tb, align) {
  if (tb.classList.contains('icon-text-block')) return;   // shortcut: 아이콘 텍스트 = 제 정렬 길(applyIconTextAlign) · 요청 나오면 그 문으로
  const c = tb.querySelector('[contenteditable]') || tb.querySelector(_TXT_SEL); if (!c) return;
  if (c.classList.contains('tb-label')) tb.style.textAlign = align; else window.applyTextAlignToBlock?.(tb, c, align);
  /* #304(범위 T ◑ · 이어받음 f7) — 패널이 이 글이면 Text align 켜진 단추도 같이(단추 제 클릭 배선과 같은 칠 · 옛 = 다시 골라야 갱신) */
  if (_panelBlock() === tb) document.querySelectorAll('#panel-right #txt-align-group .prop-align-btn[data-align]').forEach((b) => {
    const on = b.dataset.align === align; b.classList.toggle('active', on); if (b.hasAttribute('aria-pressed')) b.setAttribute('aria-pressed', String(on));
  });
}
if (typeof window !== 'undefined') window.__alignTextOf = _alignTextOf;   // 대성 T9 — 같은 함수 밖 문(옛 부름 그대로)
const _INNER_TARGET = { frame: { l: '#ss-align-left', c: '#ss-align-hcenter', r: '#ss-align-right', t: '#ss-align-top', m: '#ss-align-vcenter', b: '#ss-align-bottom' },
  grid: { l: '#grd-halign-group [data-ha="left"]', c: '#grd-halign-group [data-ha="center"]', r: '#grd-halign-group [data-ha="right"]', t: '#grd-valign-group [data-va="top"]', m: '#grd-valign-group [data-va="middle"]', b: '#grd-valign-group [data-va="bottom"]' } };
/* ★0.9.14.1 «나/자식» 토글(_helpers.js alignTargetRowHTML) — 줄 하나 · 다른 모드 줄은 <template> 에서 맞바꿈(노드째 = 배선 산 채) */
/* 사슬이 글에 닿는 블럭 = 누름 길(아래 click)과 같은 조건 — 자식 줄 = 담는 블럭 직속 글 · 그 밖 줄 = 고른 블럭이 글 */
const _chainTexts = (blk) => [...blk.querySelectorAll('.text-block')].filter((t) => { const f = t.parentElement?.closest('.frame-block:not([data-text-frame="true"]), .grid-block'); return f === blk || (f?.dataset.gridCell === 'true' && f.parentElement === blk); });   /* #310 — 새 그리드 호스트 = 칸 안 글도(칸 = 호스트의 담는 칸) · train→ng 합침 */   /* 글 프레임(글 감싸개 frame-block)은 담는 블럭 아님 — C7 P6 */
const _chainHasText = (blk, row) => !!blk && (blk.classList.contains('section-block') ? [...blk.querySelectorAll('.text-block')].some((t) => !blk.contains(t.parentElement?.closest('.frame-block:not([data-text-frame])') || null)) : row === 'child' ? _chainTexts(blk).length > 0 : blk.classList.contains('text-block') || blk.classList.contains('icon-text-block'));   /* 자식 줄 = 직속 글만 셈(지디 판 «#287 직계만» · 누름 길과 같은 셈) · 섹션 = 직계 글(prop-section.js 누름 길 directText · 범위T 308 같은 셈) */
/* #289(176 규약) — 글 없는 블럭 = 사슬 aria-disabled + 까닭 · 이미 다른 까닭으로 막힌 사슬(«나» 모드 · 그리드 대상)은 손 0 · 부르는 곳 = 패널 그린 뒤(renderPanel) · 모드 맞바꿈 */
const _paintChain = () => { const blk = _panelBlock(); document.querySelectorAll('#panel-right [data-align-text-chain]').forEach((x) => { const on = !!window.ALIGN_TEXT_CHAIN?.on; x.classList.toggle('active', on); x.setAttribute('aria-pressed', String(on));
  if (!x.hasAttribute('aria-disabled') && !_chainHasText(blk, x.closest('[data-float-align-row]')?.dataset.floatAlignRow)) { x.setAttribute('aria-disabled', 'true'); x.title = window.ALIGN_TEXT_NOTEXT_WHY; } }); };
if (typeof window !== 'undefined') window.paintAlignTextChain = _paintChain;
function _setAlignTarget(child) {
  const box = document.querySelector('#panel-right [data-align-target-box]'), wait = box?.querySelector(':scope > template'); if (!wait) return null;
  if (!!box.querySelector(':scope > [data-float-align-row="child"]') !== child) {
    const now = [...box.childNodes].filter((n) => n !== wait), next = [...wait.content.childNodes];
    wait.content.append(...now); box.prepend(...next);
    window.ALIGN_TARGET.childOf = child ? _panelBlock()?.id || null : null;
    _paintChain(); markChildAlign();
  }
  return box;
}
const _childTarget = (k) => document.querySelector('#panel-right ' + (document.querySelector('#panel-right #ss-align-left') ? _INNER_TARGET.frame : _INNER_TARGET.grid)[k]);
/* 그 축에 저장된 값 — 없음 = '' · 섞임 = null. 단추 .active 만 믿으면 안 됨: 자유배치 프레임은 늘 왼·위 · 새 그리드는 첫 칸 · 옛 그리드는 열/칸 덮어쓰기를 안 봄 */
function _childSaved(b, k) {
  const h = 'lcr'.includes(k);
  if (b.classList.contains('grid-block')) {
    const own = _childTarget(k)?.dataset[h ? 'ha' : 'va'], over = [...((b.dataset.cols || '') + (b.dataset.cells || '')).matchAll(h ? /"align":"(\w+)"/g : /"valign":"(\w+)"/g)].map((m) => m[1]);
    return over.every((v) => v === own) ? own : null;
  }
  const vs = (b.dataset.layout === 'grid' ? [...b.children].filter((c) => c.dataset.gridCell === 'true') : [b]).map((el) => (el.dataset.freeLayout === 'true' ? el.dataset[h ? 'childAlignX' : 'childAlignY']
    : el.style[h ? 'alignItems' : 'justifyContent'] || el.dataset[h ? 'alignItems' : 'justifyContent']) || '');
  return vs.every((v) => v === vs[0]) ? vs[0] : null;
}
const _CHILD_VAL = { l: 'flex-start', c: 'center', r: 'flex-end', t: 'flex-start', m: 'center', b: 'flex-end' };
/* «자식» 줄 눌림 — 자유배치 = 저장값만 · 그 밖 = 제 정렬 단추 .active 이고 섞임 아님 */
function markChildAlign() {
  const b = _panelBlock(); if (!b) return;
  document.querySelectorAll('#panel-right [data-float-align-row="child"] [data-float-align]').forEach((x) => { const k = x.dataset.floatAlign, v = _childSaved(b, k);
    x.classList.toggle('active', b.dataset.freeLayout === 'true' ? v === _CHILD_VAL[k] : v !== null && !!_childTarget(k)?.classList.contains('active')); });
}
if (typeof window !== 'undefined') window.markChildAlign = markChildAlign;
if (typeof document !== 'undefined') {
  document.addEventListener('click', (e) => {
    const chain = e.target?.closest?.('#panel-right [data-align-text-chain]');
    if (chain) { const st = window.ALIGN_TEXT_CHAIN; if (!st || chain.getAttribute('aria-disabled') === 'true') return; st.on = !st.on;
      _paintChain(); return; }
    const tv = e.target?.closest?.('#panel-right [data-align-target-v]');
    if (tv) { if (tv.getAttribute('aria-disabled') !== 'true') _setAlignTarget(tv.getAttribute('aria-pressed') !== 'true')?.querySelector('[data-align-target-v]')?.focus({ preventScroll: true }); return; }
    const b = e.target?.closest?.('#panel-right [data-float-align-row] [data-float-align]'); if (!b || b.disabled) return;
    const k = b.dataset.floatAlign, row = b.closest('[data-float-align-row]').dataset.floatAlignRow, blk = _panelBlock();
    const align = { l: 'left', c: 'center', r: 'right' }[k];
    if (align && window.ALIGN_TEXT_CHAIN?.on && blk) {
      if (row === 'child') _chainTexts(blk).forEach((t) => _alignTextOf(t, align));
      else if (blk.classList.contains('text-block') || blk.classList.contains('icon-text-block')) _alignTextOf(blk, align);
    }
    if (row === 'child') {
      e.stopImmediatePropagation();
      _childTarget(k)?.click();
      markChildAlign();
    }
  }, true);
}
/* classic script / 타 모듈용 전역 — 이름은 «옛 이름 그대로» 유지한다(block-drag.js 가 부른다). */
if (typeof window !== 'undefined') {
  window._bindOverlayMoveDrag = bindFloatMoveDrag;
  window.OverlayFloat = { flowLayerUnitOf, flowLayerK, flowOverlaps, planFlowLayer, liftedPastPlan, setFlowLayer, applySectionLayers, liftNewFlowUnit, reconcileLayers, holdLayerAnchors, passLayerAnchor, posElOf, isFloat, floatHostOf, rehomeStrayFloat, syncPanelXY: _syncPanelXY, foldEmptyReturnRow, enterFloat, exitFloat, bindFloatMoveDrag, wireFloatToggle, wireFloatPosition, wireFloatAlign, floatPositionRowHTML };
  /* ★1020t2f3 — 스티커 끌기(classic script js/sticker-select.js)가 오버레이와 «같은 탄성 곡선»을 쓰게 낸다.
     ⛔사본을 만들지 않는다 — 곡선이 둘이면 손맛이 조용히 갈라진다(T-068 이 이동·크기조절을 한 벌로 묶은 까닭과 같다). */
  window.OverlayFloat.elastic = { clamp: _elasticClampToSection, axisInverse: _elasticAxisInverse, zoneScreenPx: OVERLAY_RESIST_ZONE_SCREEN_PX };
}

/* ★window 로도 낸다 — 정적 import 를 늘리면 unit 하네스(축소판 복사)가 깨지는 자리(prop-grid.js 그리드 오버레이)가 부른다. */
if (typeof window !== 'undefined') {   // Node 에서 직접 불러오는 unit 시험엔 window 가 없다
  window.wireFloatToggle = wireFloatToggle;
  window.wireFloatPosition = wireFloatPosition;
  window.floatPositionRowHTML = floatPositionRowHTML;
  /* ★226 OVERLAY-SHRINK-GAP-NATIVE-DRAG-01 — 오버레이로 섹션이 줄어 섹션 직속 떠 있는 블럭이 «자기 섹션 밖»에 걸리면 다음 섹션(z 2 쌓임 맥락)의 것이 누름을 가로챘다
     (gap = 네이티브 끌기 · mouseup 0 / 섹션 사이 틈 = 다음 섹션 머리 히트존 → 섹션이 골라짐).
     판정 = FigCraft hit_leaf(crates/doc/src/geometry.rs:151 «The innermost visible … node under pt, honouring clip content») — 맨 위에 «그려진» 것이 받는다:
       ⑴ 섹션 사이 틈 = 다음 섹션 머리 히트존(투명 틀 · 라벨·배지 아님) 위 · 블럭이 안 잘림(clip-path none) ⇒ 그 자리 맨 위에 그려진 것 = 걸친 블럭 → 고른 것 아니어도
       ⑵ 다음 섹션 몸 위(블럭이 가려짐) ⇒ 다음 섹션 몫 · 단 «고른» 블럭의 상자 안이면 그 블럭(고른 것의 상자 안 끌기 = 그것을 끎)
     받을 때 = 원 누름 preventDefault(네이티브 끌기 막음) + 블럭 안 맨 위 요소에 같은 좌표 mousedown · 뒤따르는 click 도 그 요소로(그냥 클릭 = 블럭 고름).
     window 캡처 = 다른 누름 처리기보다 먼저. ⛔⇧ 누름·같은 섹션 안 = 손 0.
     shortcut: 회전한 블럭은 축정렬 상자로 잰다 — 모서리 빈 자리도 블럭이 받는다 · 문제 되면 elementsFromPoint 로 좁힌다. */
  window.addEventListener('mousedown', (e) => {
    if (e.button !== 0 || e.shiftKey || !e.isTrusted) return;
    const tSec = e.target?.closest?.('.section-block');
    if (!tSec) return;
    /* ★192 ③(미카사 9·10판 실앱) — 고른 떠 있는 그룹·프레임의 안쪽을 누르면 «고른 것 그대로» 그것을 끈다(안쪽 블럭을 새로 고르지 않는다).
       FigCraft: crates/doc/src/geometry.rs:340-353 level_target(고른 G 의 부모가 잎의 사슬에 있으면 대상 = G) · crates/engine/src/canvas/tools/drag.rs:105-129(대상이 고름 안이면 고름 유지 · 끎).
       옛 판: 안쪽 도형 래퍼(그룹 자유 배치 자식)의 누름 처리기(block-drag.js 절대배치 프레임 갈래)가 고름을 그 래퍼로 갈아치우고 그것만 끌었다 → 프레임 Clip 에 잘려 안 보임 · 프레임 밖으로 못 뺌.
       ⛔둘째 누름(detail 2 = 더블클릭 들어가기)·⌘(깊이 = 잎)·손잡이·글 편집·도형 래퍼(제 도형 = 한 단위) = 손 0. 안 움직인 그냥 클릭은 삼킴(고름 그대로 = drag.rs «release narrows to the clicked layer» 의 그 layer = G). */
    const box = e.detail === 1 && !e.metaKey ? e.target.closest?.('.frame-block:not([data-text-frame])[data-overlay-block="true"].selected') : null;
    if (box && box !== e.target && !isShapeFrame(box) && !e.target.closest('.resize-handle, .shape-handle, .ss-resize-handle, [contenteditable="true"]')) {
      e.preventDefault(); e.stopImmediatePropagation();
      window.addEventListener('mouseup', () => window.swallowNextClick({ immediate: true }), { capture: true, once: true });
      box.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true, view: window, clientX: e.clientX, clientY: e.clientY, screenX: e.screenX, screenY: e.screenY, button: 0, buttons: 1, altKey: e.altKey, ctrlKey: e.ctrlKey }));
      return;
    }
    const onHz = e.target.classList?.contains('section-hitzone');
    for (const pe of document.querySelectorAll('.section-block > [data-overlay-block="true"]')) {
      if (pe.parentElement === tSec) continue;
      const sel = pe.classList.contains('selected') || !!pe.querySelector('.selected');
      if (!sel && !(onHz && getComputedStyle(pe).clipPath === 'none')) continue;
      const r = pe.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) continue;
      e.preventDefault(); e.stopImmediatePropagation();   // preventDefault = 네이티브 끌기 시작 막음
      const inner = document.elementsFromPoint(e.clientX, e.clientY).find((el) => pe.contains(el)) || pe;
      const o = { bubbles: true, cancelable: true, view: window, clientX: e.clientX, clientY: e.clientY, screenX: e.screenX, screenY: e.screenY, button: 0, metaKey: e.metaKey, altKey: e.altKey, ctrlKey: e.ctrlKey };
      /* 놓을 때: 진짜 click(다음 섹션 쪽)은 공용 0ms 삼키기로 먹고 다음 틱에 블럭 쪽 click — 끌었으면 bindFloatMoveDrag 의 120ms 삼키기가 그것도 먹는다(옛 끈 뒤 꼴 그대로) */
      window.addEventListener('mouseup', () => { window.swallowNextClick({ immediate: true }); setTimeout(() => inner.dispatchEvent(new MouseEvent('click', { ...o, detail: 1 })), 0); }, { capture: true, once: true });
      inner.dispatchEvent(new MouseEvent('mousedown', { ...o, buttons: 1 }));
      return;
    }
  }, true);
}

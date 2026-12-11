/* ═══════════════════════════════════
   SMART GUIDES — 피그마 스타일 스냅/가이드선
   freeLayout frame 내 블록 드래그 시 정렬 가이드 + 스냅 제공
═══════════════════════════════════ */

const SNAP_THRESHOLD  = 10;  // px 이내 → 스냅(자석) — Figma 수준 자석 강도
const GUIDE_THRESHOLD = 12;  // px 이내 → 가이드선 표시

// 현재 표시 중인 가이드 DOM 요소 목록
let _activeGuides = [];

function _getOverlay() {
  return document.getElementById('ss-handles-overlay');
}

function _getScale() {
  const scaler = document.getElementById('canvas-scaler');
  return scaler
    ? parseFloat(scaler.style.transform?.match(/scale\(([^)]+)\)/)?.[1] || '1')
    : 1;
}

/**
 * 오버레이에 가이드선 하나를 생성한다.
 * @param {'vertical'|'horizontal'} dir
 * @param {number} x   — 오버레이 기준 left (px)
 * @param {number} y   — 오버레이 기준 top  (px)
 * @param {number} len — 선 길이 (px)
 * @param {boolean} spacing — 간격 가이드 여부 (핑크색)
 * @returns {HTMLElement}
 */
function _createGuideLine(dir, x, y, len, spacing = false) {
  const el = document.createElement('div');
  el.className = `smart-guide ${dir}${spacing ? ' spacing' : ''}`;
  el.style.position = 'absolute';
  el.style.pointerEvents = 'none';
  el.style.zIndex = '9999';
  if (dir === 'vertical') {
    el.style.left   = `${x}px`;
    el.style.top    = `${y}px`;
    el.style.width  = '1px';
    el.style.height = `${len}px`;
  } else {
    el.style.left   = `${x}px`;
    el.style.top    = `${y}px`;
    el.style.width  = `${len}px`;
    el.style.height = '1px';
  }
  return el;
}

/**
 * 오버레이에 간격 숫자 라벨을 생성한다.
 */
function _createLabel(text, x, y) {
  const el = document.createElement('div');
  el.className = 'smart-guide-label';
  el.textContent = text;
  el.style.left = `${x}px`;
  el.style.top  = `${y}px`;
  return el;
}

/**
 * 현재 드래그 요소(dragEl)와 parentFrame을 기반으로
 * 형제 블록 + 프레임 경계에 대한 정렬 가이드/스냅 정보를 계산한다.
 *
 * @param {number} left  — dragEl의 현재 left (프레임 로컬 좌표, px)
 * @param {number} top   — dragEl의 현재 top  (프레임 로컬 좌표, px)
 * @param {HTMLElement} dragEl
 * @param {HTMLElement} parentFrame — data-free-layout frame-block
 * @param {number} scale
 * @returns {{ left: number, top: number }} — 스냅 적용 후 위치
 */
export function snapPosition(left, top, dragEl, parentFrame, scale) {
  const siblings = _getSiblings(dragEl, parentFrame);
  const frameW = parentFrame.offsetWidth;
  const frameH = parentFrame.offsetHeight;
  const elW    = dragEl.offsetWidth;
  const elH    = dragEl.offsetHeight;

  // dragEl 엣지/중앙
  const elL  = left;
  const elR  = left + elW;
  const elCX = left + elW / 2;
  const elT  = top;
  const elB  = top  + elH;
  const elCY = top  + elH / 2;

  let snapLeft = left;
  let snapTop  = top;
  let bestDX   = SNAP_THRESHOLD + 1;
  let bestDY   = SNAP_THRESHOLD + 1;

  // ── 참조선 목록 수집 ──────────────────────────────────
  // X 참조: { ref: 참조값, el: 드래그요소의 어느 엣지/중앙에 맞출지 }
  const xRefs = [];
  const yRefs = [];

  // 프레임 엣지 + 중앙
  xRefs.push({ ref: 0,          align: 'left'   });
  xRefs.push({ ref: frameW,     align: 'right'  });
  xRefs.push({ ref: frameW / 2, align: 'center' });
  yRefs.push({ ref: 0,          align: 'top'    });
  yRefs.push({ ref: frameH,     align: 'bottom' });
  yRefs.push({ ref: frameH / 2, align: 'center' });

  // 형제 블록 엣지 + 중앙
  siblings.forEach(sib => {
    const sL  = sib.offsetLeft;
    const sT  = sib.offsetTop;
    const sR  = sL + sib.offsetWidth;
    const sB  = sT + sib.offsetHeight;
    const sCX = sL + sib.offsetWidth  / 2;
    const sCY = sT + sib.offsetHeight / 2;

    xRefs.push({ ref: sL,  align: 'left'   });
    xRefs.push({ ref: sR,  align: 'right'  });
    xRefs.push({ ref: sCX, align: 'center' });
    yRefs.push({ ref: sT,  align: 'top'    });
    yRefs.push({ ref: sB,  align: 'bottom' });
    yRefs.push({ ref: sCY, align: 'center' });
  });

  // ── X 스냅 ────────────────────────────────────────────
  xRefs.forEach(({ ref, align }) => {
    let dragEdge, candidate;
    if (align === 'left') {
      dragEdge  = elL;
      candidate = ref;
    } else if (align === 'right') {
      dragEdge  = elR;
      candidate = ref - elW;
    } else {
      dragEdge  = elCX;
      candidate = ref - elW / 2;
    }
    const d = Math.abs(dragEdge - ref);
    if (d < bestDX) {
      bestDX   = d;
      snapLeft = Math.round(candidate);
    }
  });

  // ── Y 스냅 ────────────────────────────────────────────
  yRefs.forEach(({ ref, align }) => {
    let dragEdge, candidate;
    if (align === 'top') {
      dragEdge  = elT;
      candidate = ref;
    } else if (align === 'bottom') {
      dragEdge  = elB;
      candidate = ref - elH;
    } else {
      dragEdge  = elCY;
      candidate = ref - elH / 2;
    }
    const d = Math.abs(dragEdge - ref);
    if (d < bestDY) {
      bestDY  = d;
      snapTop = Math.round(candidate);
    }
  });

  return {
    left: bestDX <= SNAP_THRESHOLD ? snapLeft : left,
    top:  bestDY <= SNAP_THRESHOLD ? snapTop  : top,
  };
}

/**
 * 가이드선을 오버레이에 렌더링한다.
 * dragEl의 현재 left/top (style)을 읽어서 계산한다.
 *
 * @param {HTMLElement} dragEl
 * @param {HTMLElement} parentFrame
 * @param {number} [scale]
 */
export function showGuides(dragEl, parentFrame, scale) {
  hideGuides();

  const overlay = _getOverlay();
  if (!overlay) return;

  const sc = scale ?? _getScale();
  const siblings = _getSiblings(dragEl, parentFrame);

  const frameW = parentFrame.offsetWidth;
  const frameH = parentFrame.offsetHeight;
  const elW    = dragEl.offsetWidth;
  const elH    = dragEl.offsetHeight;

  const left = parseInt(dragEl.style.left || '0');
  const top  = parseInt(dragEl.style.top  || '0');

  const elL  = left;
  const elR  = left + elW;
  const elCX = left + elW / 2;
  const elT  = top;
  const elB  = top  + elH;
  const elCY = top  + elH / 2;

  // 프레임 DOM 기준 → viewport 기준으로 변환
  const frameRect = parentFrame.getBoundingClientRect();

  /**
   * 프레임 로컬 좌표(px, scale 적용 전) → overlay viewport px
   */
  function toVX(localX) { return frameRect.left + localX * sc; }
  function toVY(localY) { return frameRect.top  + localY * sc; }

  const guides = [];

  // ─── 1. 엣지/중앙 정렬 가이드 ────────────────────────
  // 참조: 프레임 경계 + 형제 블록
  const xCandidates = [
    { ref: 0,          label: 'frame-left'   },
    { ref: frameW,     label: 'frame-right'  },
    { ref: frameW / 2, label: 'frame-cx'     },
  ];
  const yCandidates = [
    { ref: 0,          label: 'frame-top'    },
    { ref: frameH,     label: 'frame-bottom' },
    { ref: frameH / 2, label: 'frame-cy'     },
  ];

  siblings.forEach(sib => {
    const sL  = sib.offsetLeft;
    const sT  = sib.offsetTop;
    const sR  = sL + sib.offsetWidth;
    const sB  = sT + sib.offsetHeight;
    const sCX = sL + sib.offsetWidth  / 2;
    const sCY = sT + sib.offsetHeight / 2;
    xCandidates.push({ ref: sL,  sib });
    xCandidates.push({ ref: sR,  sib });
    xCandidates.push({ ref: sCX, sib });
    yCandidates.push({ ref: sT,  sib });
    yCandidates.push({ ref: sB,  sib });
    yCandidates.push({ ref: sCY, sib });
  });

  // X 가이드선 (수직선)
  xCandidates.forEach(({ ref, sib }) => {
    const distances = [
      { edge: elL,  d: Math.abs(elL  - ref) },
      { edge: elR,  d: Math.abs(elR  - ref) },
      { edge: elCX, d: Math.abs(elCX - ref) },
    ];
    const best = distances.reduce((a, b) => a.d < b.d ? a : b);
    if (best.d > GUIDE_THRESHOLD) return;

    // 수직 가이드선 위치 x
    const vx = toVX(ref);
    // 선 길이: dragEl 상단 ~ 하단 (최소 프레임 full height 포함)
    const minY = toVY(Math.min(elT, sib ? sib.offsetTop : 0, 0));
    const maxY = toVY(Math.max(elB, sib ? sib.offsetTop + sib.offsetHeight : frameH, frameH));
    guides.push(_createGuideLine('vertical', vx, minY, maxY - minY, false));
  });

  // Y 가이드선 (수평선)
  yCandidates.forEach(({ ref, sib }) => {
    const distances = [
      { edge: elT,  d: Math.abs(elT  - ref) },
      { edge: elB,  d: Math.abs(elB  - ref) },
      { edge: elCY, d: Math.abs(elCY - ref) },
    ];
    const best = distances.reduce((a, b) => a.d < b.d ? a : b);
    if (best.d > GUIDE_THRESHOLD) return;

    const vy = toVY(ref);
    const minX = toVX(Math.min(elL, sib ? sib.offsetLeft : 0, 0));
    const maxX = toVX(Math.max(elR, sib ? sib.offsetLeft + sib.offsetWidth : frameW, frameW));
    guides.push(_createGuideLine('horizontal', minX, vy, maxX - minX, false));
  });

  // ─── 2. 균등 간격 가이드 ─────────────────────────────
  _computeSpacingGuides(elL, elR, elT, elB, siblings, frameW, frameH, toVX, toVY, sc, guides);

  // ─── 렌더링 ──────────────────────────────────────────
  guides.forEach(g => {
    overlay.appendChild(g);
    _activeGuides.push(g);
  });
}

/** 266 — 선 하나만(밖에서 정렬을 잰 곳 · 슬라이드 가운데). 화면(viewport) px · 옛 선은 걷는다. */
export function showLineGuide(dir, x, y, len) {
  hideGuides();
  const overlay = _getOverlay();
  if (!overlay) return;
  const g = _createGuideLine(dir, x, y, len, false);
  overlay.appendChild(g);
  _activeGuides.push(g);
}

/**
 * 모든 스마트 가이드 선 제거
 */
export function hideGuides() {
  _activeGuides.forEach(el => el.remove());
  _activeGuides = [];
}

// ─── 내부 헬퍼 ──────────────────────────────────────────

function _getSiblings(dragEl, parentFrame) {
  // 형제 = parentFrame의 직접 자식 중 dragEl 제외, 절대좌표 배치 요소
  return [...parentFrame.children].filter(ch => {
    if (ch === dragEl) return false;
    if (ch.classList.contains('smart-guide')) return false;
    if (ch.classList.contains('drop-indicator')) return false;
    /* t13D-04 — 부모가 «섹션»(오버레이 끌기)이면 블럭(id 있음)만 — 섹션 머리띠(.section-hitzone · bottom:100%) 같은 장식 absolute 는 기준선이 아니다 */
    if (parentFrame.classList.contains('section-block') && !ch.id) return false;
    // text-block은 text-frame 래퍼가 absolute → 래퍼만 포함
    const s = window.getComputedStyle(ch);
    return s.position === 'absolute';
  });
}

/**
 * 균등 간격 가이드를 계산하고 guides 배열에 추가한다.
 */
function _computeSpacingGuides(elL, elR, elT, elB, siblings, frameW, frameH, toVX, toVY, sc, guides) {
  if (siblings.length < 2) return;

  // ── 수평 균등 간격 ──────────────────────────────────
  // dragEl 기준 왼쪽/오른쪽에 각각 블록이 있을 때
  const leftSibs  = siblings.filter(s => s.offsetLeft + s.offsetWidth <= elL);
  const rightSibs = siblings.filter(s => s.offsetLeft >= elR);

  if (leftSibs.length > 0 && rightSibs.length > 0) {
    // 가장 가까운 왼쪽 형제 오른쪽 엣지
    const nearLeft  = leftSibs.reduce((a, b) =>
      (a.offsetLeft + a.offsetWidth) > (b.offsetLeft + b.offsetWidth) ? a : b);
    const nearRight = rightSibs.reduce((a, b) =>
      a.offsetLeft < b.offsetLeft ? a : b);

    const gapLeft  = elL - (nearLeft.offsetLeft  + nearLeft.offsetWidth);
    const gapRight = nearRight.offsetLeft - elR;

    if (Math.abs(gapLeft - gapRight) <= GUIDE_THRESHOLD) {
      // 균등 간격 — 핑크 수평 점선 + 숫자 라벨
      const midY = (elT + elB) / 2;
      const vy   = toVY(midY);

      // 왼쪽 간격선
      const lx1 = toVX(nearLeft.offsetLeft + nearLeft.offsetWidth);
      const lx2 = toVX(elL);
      if (lx2 > lx1) {
        guides.push(_createGuideLine('horizontal', lx1, vy, lx2 - lx1, true));
        guides.push(_createLabel(
          `${Math.round(gapLeft)}`,
          (lx1 + lx2) / 2 - 8,
          vy - 10,
        ));
      }
      // 오른쪽 간격선
      const rx1 = toVX(elR);
      const rx2 = toVX(nearRight.offsetLeft);
      if (rx2 > rx1) {
        guides.push(_createGuideLine('horizontal', rx1, vy, rx2 - rx1, true));
        guides.push(_createLabel(
          `${Math.round(gapRight)}`,
          (rx1 + rx2) / 2 - 8,
          vy - 10,
        ));
      }
    }
  }

  // ── 수직 균등 간격 ──────────────────────────────────
  const topSibs    = siblings.filter(s => s.offsetTop + s.offsetHeight <= elT);
  const bottomSibs = siblings.filter(s => s.offsetTop >= elB);

  if (topSibs.length > 0 && bottomSibs.length > 0) {
    const nearTop = topSibs.reduce((a, b) =>
      (a.offsetTop + a.offsetHeight) > (b.offsetTop + b.offsetHeight) ? a : b);
    const nearBottom = bottomSibs.reduce((a, b) =>
      a.offsetTop < b.offsetTop ? a : b);

    const gapTop    = elT - (nearTop.offsetTop + nearTop.offsetHeight);
    const gapBottom = nearBottom.offsetTop - elB;

    if (Math.abs(gapTop - gapBottom) <= GUIDE_THRESHOLD) {
      const midX = (elL + elR) / 2;
      const vx   = toVX(midX);

      // 위쪽 간격선
      const ty1 = toVY(nearTop.offsetTop + nearTop.offsetHeight);
      const ty2 = toVY(elT);
      if (ty2 > ty1) {
        guides.push(_createGuideLine('vertical', vx, ty1, ty2 - ty1, true));
        guides.push(_createLabel(
          `${Math.round(gapTop)}`,
          vx + 4,
          (ty1 + ty2) / 2 - 6,
        ));
      }
      // 아래쪽 간격선
      const by1 = toVY(elB);
      const by2 = toVY(nearBottom.offsetTop);
      if (by2 > by1) {
        guides.push(_createGuideLine('vertical', vx, by1, by2 - by1, true));
        guides.push(_createLabel(
          `${Math.round(gapBottom)}`,
          vx + 4,
          (by1 + by2) / 2 - 6,
        ));
      }
    }
  }
}

/* t13D-04 — 섹션 오버레이 끌기(overlay-float.js)도 같은 가이드를 쓴다. 그 모듈은 «순수 import 만» 규칙(DOM 하네스가 그래프를 그대로 서빙)이라
   import 대신 이 전역으로 부른다 — 하네스엔 이 모듈이 없어 종전대로(가이드 없음). */
if (typeof window !== 'undefined') window.SmartGuides = { snapPosition, showGuides, hideGuides };

/* ── 새 그리드 칸 자석(현빈 13125 · 시트 0.9.15 NEWGRID-CELL-TEXT-MAGNET-SNAP-01 · 지디 안 OK 261208) ──
   칸 안 글 블럭을 끌 때(HTML5 끌기) 블럭 상자의 변·가운데가 칸 안쪽(패딩 뺀) 왼·가운데·오른 / 위·가운데·아래 선에서 화면 8px 안이면 붙음.
   칸은 흐름 배치라 좌표가 아니라 «정렬 값»으로 붙음 — 가로 = 블럭 align-self · 세로 = 칸 justify-content(블럭 하나일 때만). ⌥ = 끔. 선 = 위 smart-guide 꼴. */
export const CELL_SNAP_SCREEN_PX = 8;   // 화면 px(= 8 ÷ scale 캔버스 px) — 줌 40% 에서도 손에 붙는 거리(지디 ⓑ) · 지금은 거터 균등(frame-grid.js)·프레임 턱(96)만
const CELL_MAGNET_PX = 12;   // 13249 ⑥ⓑ(지디 원문 판) — 칸 자석(끌기·칸 안 늘리기)만 12 · 다른 자석은 위 8 그대로
/* 13249 ⑥ⓐ — 칸 안 블럭 끌기·늘리기 «동안만» 그 칸 + 변 맞댄 이웃 칸 경계 = 옅은 선 · 오버레이에 그려 매 움직임 hideGuides 가 걷음(캔버스 DOM·저장·이력 손 0) */
function _ghostCells(cell) {
  const ov = _getOverlay(), host = cell?.parentElement; if (!ov || !host) return;
  const box = (k) => { const r = +k.dataset.gr || 0, c = +k.dataset.gc || 0; return [r, c, r + (+k.dataset.grs || 1), c + (+k.dataset.gcs || 1)]; };
  const [r0, c0, r1, c1] = box(cell), or = ov.getBoundingClientRect(), os = ov.offsetWidth ? or.width / ov.offsetWidth : 1;
  for (const k of host.children) {
    if (k.dataset.gridCell !== 'true') continue;
    const [a0, b0, a1, b1] = box(k), rows = a0 < r1 && r0 < a1, cols = b0 < c1 && c0 < b1;
    if (k !== cell && !(rows && (b1 === c0 || b0 === c1)) && !(cols && (a1 === r0 || a0 === r1))) continue;
    const r = k.getBoundingClientRect(), g = document.createElement('div');
    g.className = 'fg-ghost-line';
    g.style.cssText = `position:absolute;pointer-events:none;box-sizing:border-box;left:${(r.left - or.left) / os}px;top:${(r.top - or.top) / os}px;width:${r.width / os}px;height:${r.height / os}px;border:1px solid var(--sel-color);opacity:.35;`;
    ov.appendChild(g); _activeGuides.push(g);
  }
}
const _CELL_DECO = '.fg-lines, .sec-bg-clip, .drop-indicator';
export const cellMagnet = {
  _s: null,
  start(block, cell, ev) {
    const r = block.getBoundingClientRect();
    const kids = [...cell.children].filter((k) => !k.matches(_CELL_DECO));
    this._s = { block, cell, ox: ev.clientX - r.left, oy: ev.clientY - r.top, w: r.width, h: r.height, single: kids.length === 1, h1: null, v1: null, seq: window.getHistoryTip?.()?.seq };
    this.startSeq = this._s.seq;   // 지디 94 덧(MZ) — 끌기 이력과 한 칸으로 합칠 때 «끌기 뒤 새 칸»을 가름
  },
  over(ev) {
    const s = this._s; if (!s) return;
    hideGuides(); s.h1 = s.v1 = null;
    if (!s.cell.isConnected) return;
    _ghostCells(s.cell);   // 13249 ⑥ⓐ — ⌥(자석 끔)여도 경계는 보임
    if (ev.altKey) return;
    const cr = s.cell.getBoundingClientRect(); if (!(cr.width > 0)) return;
    const cs = getComputedStyle(s.cell), sc = cr.width / (s.cell.offsetWidth || cr.width);
    const L = cr.left + parseFloat(cs.paddingLeft) * sc, R = cr.right - parseFloat(cs.paddingRight) * sc;
    const T = cr.top + parseFloat(cs.paddingTop) * sc, B = cr.bottom - parseFloat(cs.paddingBottom) * sc;
    const l = ev.clientX - s.ox, t = ev.clientY - s.oy;
    if (ev.clientX < cr.left || ev.clientX > cr.right || ev.clientY < cr.top || ev.clientY > cr.bottom) return;   // 칸 밖 = 자석 0(빼기·다른 칸 넣기는 옛 길)
    const pick = (cands) => cands.reduce((b, c) => (c.d < b.d ? c : b), { d: CELL_MAGNET_PX + 0.001 });
    const hx = pick([{ v: 'flex-start', d: Math.abs(l - L), x: L }, { v: 'center', d: Math.abs(l + s.w / 2 - (L + R) / 2), x: (L + R) / 2 }, { v: 'flex-end', d: Math.abs(R - (l + s.w)), x: R }]);
    const vy = s.single ? pick([{ v: 'flex-start', d: Math.abs(t - T), y: T }, { v: 'center', d: Math.abs(t + s.h / 2 - (T + B) / 2), y: (T + B) / 2 }, { v: 'flex-end', d: Math.abs(B - (t + s.h)), y: B }]) : { d: Infinity };
    const ov = _getOverlay(); const or = ov?.getBoundingClientRect(); const os = ov && ov.offsetWidth ? or.width / ov.offsetWidth : 1;
    const put = (dir, x, y, len) => { if (!ov) return; const g = _createGuideLine(dir, (x - or.left) / os, (y - or.top) / os, len / os); ov.appendChild(g); _activeGuides.push(g); };
    if (hx.v) { s.h1 = hx.v; put('vertical', hx.x, T, B - T); }
    if (vy.v) { s.v1 = vy.v; put('horizontal', L, vy.y, R - L); }
  },
  /* 현빈 13131 94 — 칸 안 블럭 크기 늘리기(모서리·변 손잡이) 중 끄는 변이 칸 안쪽 변·가운데 선에서 화면 8px 안이면 붙음 · 붙은 너비·높이 px 만(정렬 손 0)
     apply(w,h) = 그 크기를 블럭에 씀(손잡이 길마다 쓰는 법이 달라 부르는 쪽이 줌). 정렬(가운데·끝)에 따라 변이 크기 1 에 얼마나 움직이는지 다르므로 «재서» 맞춤.
     돌려줌 = 쓴 {w,h}(붙었으면 고친 값) · 칸 밖·⌥ 이면 손 0 */
  resizeSnap(block, dir, w, h, alt, apply) {
    hideGuides();
    /* 현빈 13135 96 (가) — 턱 = 부모가 넘침을 허락하는 곳(칸 · 프레임 안)에만 · 섹션 직속 프레임은 옛 벽(overlay-handles.js:422-431) 그대로 */
    const cell = block.parentElement?.closest('[data-grid-cell="true"], .frame-block:not([data-text-frame])');
    if (!cell) return { w, h };
    const _isCell = cell.dataset.gridCell === 'true';   // 현빈 13194 — 칸 = 끝에서 멈춤(넘어가지 않음 · ⌥ 여도) · 일반 프레임 = 턱(붙음)만
    const cr = cell.getBoundingClientRect(); if (!(cr.width > 0)) return { w, h };
    if (_isCell) _ghostCells(cell);   // 13249 ⑥ⓐ
    const cs = getComputedStyle(cell), sc = cr.width / (cell.offsetWidth || cr.width);
    const L = cr.left + parseFloat(cs.paddingLeft) * sc, R = cr.right - parseFloat(cs.paddingRight) * sc;
    const T = cr.top + parseFloat(cs.paddingTop) * sc, B = cr.bottom - parseFloat(cs.paddingBottom) * sc;
    const ov = _getOverlay(); const or = ov?.getBoundingClientRect(); const os = ov && ov.offsetWidth ? or.width / ov.offsetWidth : 1;
    const put = (dir2, x, y, len) => { if (!ov) return; const g = _createGuideLine(dir2, (x - or.left) / os, (y - or.top) / os, len / os); ov.appendChild(g); _activeGuides.push(g); };
    const axes = [];
    const _c = cell.dataset.gridCell === 'true';   // 가운데 선 = 칸만(13131) · 일반 프레임은 테두리 턱만(96)
    if (dir.includes('e')) axes.push({ k: 'w', side: 'right', lines: _c ? [R, (L + R) / 2] : [R] });
    if (dir.includes('w')) axes.push({ k: 'w', side: 'left', lines: _c ? [L, (L + R) / 2] : [L] });
    if (dir.includes('s')) axes.push({ k: 'h', side: 'bottom', lines: _c ? [B, (T + B) / 2] : [B] });
    if (dir.includes('n')) axes.push({ k: 'h', side: 'top', lines: _c ? [T, (T + B) / 2] : [T] });
    let out = { w, h };
    for (const ax of axes) {
      apply(out.w, out.h);
      const e1 = block.getBoundingClientRect()[ax.side];
      let best = ax.lines.map((v) => ({ v, d: v - e1 })).reduce((b, c) => (Math.abs(c.d) < Math.abs(b.d) ? c : b));
      /* 13194 칸 끝 막힘 — 칸 안쪽 테두리를 넘었으면(⌥ 여부 무관) 그 테두리로 · ⌥ = 붙는 힘만 끔(지디 D3 · Figma ⌥ 스냅 끔 꼴) */
      const edge = ax.lines[0], past = ax.side === 'right' || ax.side === 'bottom' ? e1 > edge + 0.5 : e1 < edge - 0.5;
      if (_isCell && past) best = { v: edge, d: edge - e1, wall: true };
      else if (alt || Math.abs(best.d) > (_isCell ? CELL_MAGNET_PX : CELL_SNAP_SCREEN_PX)) continue;
      const step = 8, probe = { ...out, [ax.k]: out[ax.k] + step };
      apply(probe.w, probe.h);
      const m = (block.getBoundingClientRect()[ax.side] - e1) / step;   // 크기 1(캔버스 px)당 이 변의 화면 이동
      apply(out.w, out.h);
      if (Math.abs(m) < 0.05) continue;   // 이 정렬에선 이 변이 안 움직임 = 붙일 수 없음
      out = { ...out, [ax.k]: (best.wall ? Math.floor : Math.round)(out[ax.k] + best.d / m) };   // 막힘은 내림(테두리를 1px 도 안 넘게)
      if (!best.wall) { if (ax.k === 'w') put('vertical', best.v, T, B - T); else put('horizontal', L, best.v, R - L); }
    }
    if (_isCell && (dir.includes('e') || dir.includes('w'))) { const maxW = Math.floor((R - L) / sc); if (out.w > maxW) out = { ...out, w: maxW }; }   // 13194 — 저장 너비도 칸 안쪽 폭까지(CSS max-width 가 그림만 깎아 패널 숫자 ≠ 그려진 크기가 되지 않게)
    apply(out.w, out.h);
    /* 13194 — 넘침 표시 걷음(칸은 끝에서 멈춤 · 13135 (가) «넘어감» 거둠) */
    return out;
  },
  /* 놓은 뒤(dragend) — 붙은 값 저장 · 블럭이 여전히 그 칸 안일 때만 · 바뀐 게 있으면 true */
  end() {
    const s = this._s; this._s = null; hideGuides();
    if (!s || !s.block.isConnected || s.block.parentElement?.closest('[data-grid-cell="true"]') !== s.cell) return false;
    let ch = false;
    if (s.h1 && s.block.style.alignSelf !== s.h1) { s.block.style.alignSelf = s.h1; ch = true; }
    if (s.v1 && s.cell.dataset.justifyContent !== s.v1) { s.cell.style.justifyContent = s.v1; s.cell.dataset.justifyContent = s.v1; ch = true; }
    return ch;
  },
};

/* 현빈 13145 — 거터 균등 자석의 «같은 너비» 힌트: 같은 너비가 된 칸들 위에 가로 선(smart-guide 꼴 · Figma 같은 크기 힌트) · rects = 화면 상자 */
export function markEqualSpans(rects) {
  hideGuides();
  const ov = _getOverlay(); if (!ov) return;
  const or = ov.getBoundingClientRect(); const os = ov.offsetWidth ? or.width / ov.offsetWidth : 1;
  rects.forEach((r) => { const g = _createGuideLine('horizontal', (r.left - or.left) / os, (r.top - 6 - or.top) / os, r.width / os); ov.appendChild(g); _activeGuides.push(g); });
}

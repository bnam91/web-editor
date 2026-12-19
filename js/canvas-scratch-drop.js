/* ══════════════════════════════════════
   스크래치 → 캔버스 섹션 자동 변환 (AssetBlock 드롭)

   트리거: scratch-pad.js의 mousemove/mouseup에서 직접 호출 (native DnD 사용 안 함).

   케이스 분기 (좌표 기반):
     A. asset-block 위 → 이미지 교체 (.sp2c-replace-target)
     B. section-block 내부 row/gap/frame 위 → 사이에 새 asset-block 삽입 (.sp2c-insert-indicator)
     C. section-block 빈 영역 → 섹션 끝(bottomGap 앞)에 새 asset-block 추가 (.sp2c-section-target)
     D. canvas-wrap 바깥 / 섹션 밖 → 가이드 숨김 (변환 안 함)

   외부 API:
     previewScratchDropAt(x, y, opts)  — mousemove에서 호출. 가이드 렌더 + 케이스 종류 반환
     commitScratchDropAt(x, y, src, opts)  — mouseup에서 호출. 실제 변환 수행. boolean 반환
     clearScratchDropGuides()  — 드래그 종료 시 가이드 정리

   opts.requireArm (기본 false — 기존 호출자 동작 100% 유지):
     체류(dwell) 기반 '아밍' 게이트. 같은 타깃 위에 ARM_DELAY_MS 이상 머물러야
     가이드(하이라이트)가 뜨고(=armed), commit도 armed 상태에서만 수행된다.
     섹션을 스치기만 한 릴리즈가 오드롭되는 것을 차단 (scratch-pad 드래그용).
══════════════════════════════════════ */

// 활성 가이드 상태 (드래그 1회 사이클 동안 유지)
let _activeReplaceAb = null;     // .sp2c-replace-target 부착된 asset-block
let _activeSectionTarget = null; // .sp2c-section-target 부착된 section-block
let _activeSectionLocked = false; // 그 섹션이 «배경이미지 편집 중»이라 배경 교체를 막고 있는가 (2026-10-10 이름 변경)
let _activeIndicator = null;     // .sp2c-insert-indicator DOM 노드
let _activeNewSection = null;    // newsection 배지 호스트(#canvas-scaler)

/* ★「스크래치 표시폭 → 실제로 박을 폭」 — DOM 이 «안» 필요한 순수 계산 (2026-09-20).
   ⛔이 계산을 applyScratchWidth 안에 묻어 두지 마라. 묻으면 단위로는 소스 문자열밖에 못 재고
     (리팩터하면 빨강 / 문자열만 남기고 동작을 깨면 초록), 진짜 숫자는 DOM 스펙에만 남는데
     tests/dom 은 `npm test` 스위트에 «안» 들어간다.
   ⇒ 세 밴드를 여기서 정하고, DOM 쪽은 «재서 넣고 받아 바르는» 일만 한다.
     ⑴ want ≤ full            → 그 폭 그대로, 음수마진 0
     ⑵ full < want ≤ full+2p  → 그 폭 그대로, 넘치는 만큼을 좌우로 «대칭»으로 먹는다(over)
     ⑶ want > full+2p         → 섹션 전체폭까지만(더 키우면 섹션 밖으로 잘린다)
   @param {number} want 스크래치패드에서 보이던 폭(캔버스 px)
   @param {number} full 블록이 «음수마진 없이» 쓸 수 있는 폭(부모 콘텐츠폭)
   @param {number} padX 그 블록이 든 상자의 좌우 패딩(한쪽) — 먹을 수 있는 여유
   @returns {{width:number, over:number}|null} null = 폭을 정할 근거가 없다(옵트인 미사용 포함) */
function planScratchWidth(want, full, padX) {
  const w0 = Number(want);
  if (!Number.isFinite(w0) || w0 <= 0) return null;
  if (!Number.isFinite(full) || full <= 0) return null;
  const p = Number.isFinite(padX) && padX > 0 ? padX : 0;
  const width = Math.round(Math.min(w0, full + p * 2));
  return { width, over: Math.max(0, (width - full) / 2) };
}

// ── 체류(dwell) 아밍 상태 (opts.requireArm 전용) ─────────────
const ARM_DELAY_MS = 250;        // 같은 타깃 위 최소 체류 시간
let _armEl = null;               // 현재 아밍 대상 엘리먼트 (replace→ab, insert/sectionbg→sec, newsection→scaler)
let _armKind = null;             // 현재 아밍 대상 kind
let _armSince = 0;               // 타깃 진입 시각 (performance.now())
let _armTimer = null;            // 정지 호버 시 아밍 완료 시점에 가이드를 띄우기 위한 타이머
let _lastPreviewArgs = null;     // 마지막 preview 좌표 (타이머 콜백에서 재분류용)

let _rafId = null;
let _pending = null;             // { clientX, clientY }

function _typesHasScratch(dataTransfer) {
  if (!dataTransfer) return false;
  // dataTransfer.types는 DOMStringList(타입) 또는 Array(브라우저별)이므로 둘 다 지원
  const t = dataTransfer.types;
  if (!t) return false;
  if (typeof t.contains === 'function') return t.contains(MIME);
  return Array.prototype.indexOf.call(t, MIME) !== -1;
}

function _clearReplaceBadge(ab) {
  if (!ab) return;
  ab.classList.remove('sp2c-replace-target');
  ab.querySelectorAll(':scope > .sp2c-badge').forEach(b => b.remove());
}

function _clearSectionBadge(sec) {
  if (!sec) return;
  sec.classList.remove('sp2c-section-target');
  sec.querySelectorAll(':scope > .sp2c-badge').forEach(b => b.remove());
}

function _clearGuides() {
  if (_activeReplaceAb) { _clearReplaceBadge(_activeReplaceAb); _activeReplaceAb = null; }
  if (_activeSectionTarget) { _clearSectionBadge(_activeSectionTarget); _activeSectionTarget = null; }
  _activeSectionLocked = false;
  if (_activeIndicator) { _activeIndicator.remove(); _activeIndicator = null; }
  if (_activeNewSection) { _activeNewSection.querySelectorAll(':scope > .sp2c-badge').forEach(b => b.remove()); _activeNewSection = null; }
  // 누수 안전망 — 외부에서 미정리된 가이드 흔적 일괄 정리
  document.querySelectorAll('.sp2c-replace-target').forEach(el => el.classList.remove('sp2c-replace-target'));
  document.querySelectorAll('.sp2c-section-target').forEach(el => el.classList.remove('sp2c-section-target'));
  document.querySelectorAll('.sp2c-badge').forEach(el => el.remove());
  document.querySelectorAll('.sp2c-insert-indicator').forEach(el => el.remove());
}

function _addBadge(host, label, posBottom) {
  // host 기준 상대 위치 — host position이 static이면 일시적으로 relative
  if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
  const badge = document.createElement('div');
  badge.className = 'sp2c-badge' + (posBottom ? ' sp2c-badge-append' : ' sp2c-badge-replace');
  badge.textContent = label;
  host.appendChild(badge);
  return badge;
}

/* 케이스 판정:
   { kind:'replace', ab }          — A
   { kind:'insert', sec, inner, after }  — B
   { kind:'append', sec, inner }   — C
   { kind:'none' }                 — D
*/
/* #351 #143c — 칸 안 점 (x,y) 아래 «맨 위에 보이는» 블럭(없으면 null). 안 고른 프레임 속은 포인터를 안 받아 elementsFromPoint 로 못 집으니 사각형 + 그리는 차례로 잰다:
   블럭(이름 끝 -block · 담는 틀 frame-block 제외)마다 칸까지 올라가며 처음 만나는 «자리 잡힌(position ≠ static)·z 숫자» 조상의 z → 큰 쪽이 위 · 같으면 DOM 뒤 것이 위(나중에 그림).
   shortcut: 칸 안 z 쌓임 맥락이 여러 겹이면 근사(가장 가까운 z 하나만 봄) — 겹겹 z 장면이 나오면 쌓임 맥락 사슬 비교로. */
const _zIn = (el, root) => { for (let e = el; e && e !== root; e = e.parentElement) { const cs = getComputedStyle(e); if (cs.position !== 'static' && cs.zIndex !== 'auto') return parseInt(cs.zIndex, 10) || 0; } return 0; };
const _inR = (r, x, y) => x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
/* 점이 el 에서 «보이나» — root 까지(포함) 자르는(overflow ≠ visible) 조상 사각형 밖이면 안 보임(#351 TOPMOST-HIT · 샤샤 가벼움 ②) */
const _shownAt = (el, root, x, y) => { for (let e = el.parentElement; e; e = e.parentElement) { if (getComputedStyle(e).overflow !== 'visible' && !_inR(e.getBoundingClientRect(), x, y)) return false; if (e === root) break; } return true; };
function _topBlockAt(cell, x, y) {
  const zOf = (el) => _zIn(el, cell);
  let best = null, bestZ = -Infinity;
  for (const b of cell.querySelectorAll('[class*="-block"]:not(.frame-block)')) {
    const r = b.getBoundingClientRect();
    if (!r.width || !r.height || x < r.left || x > r.right || y < r.top || y > r.bottom) continue;
    const z = zOf(b);
    if (z >= bestZ) { best = b; bestZ = z; }   // >= : 같은 z 면 DOM 뒤 것(querySelectorAll = 문서 차례)
  }
  return best;
}

/* #373·#406 한 벌 — 맨 사용자 틀 · 겉 틀 · 가까운 칸(지디 (ㄱ) · Figma · 점~칸 상자 거리 최소 · 같으면 위 행·왼 열 앞)
   부품 틀(칸 · 그리드 호스트 · 블럭 배경 틀 · *Preset · 묶음 · 버즈)은 «맨 사용자 틀» 아님 · 겉 틀 = 글 틀·도형 래퍼(shape-frame.js isShapeFrame 잣대 · 이 파일 import 0) */
const _userFrame = (f) => f.classList.contains('frame-block') && f.dataset.gridCell !== 'true' && f.dataset.group !== 'true' && f.dataset.buzz !== '1' && !window.isFrameGridHost?.(f) && !window.isGridBbgWrap?.(f) && !Object.keys(f.dataset).some((k) => k.endsWith('Preset'));
const _wrapFrame = (f) => f.dataset.textFrame === 'true' || (!f.dataset.group && !f.dataset.bannerPreset && !!f.querySelector(':scope > .shape-block'));
const _gridHostOf = (f) => (window.isFrameGridHost?.(f) ? f : window.isGridBbgWrap?.(f) ? [...f.children].find((k) => window.isFrameGridHost?.(k)) || null : null);
function _nearestCell(host, x, y) {
  let best = null, bd = Infinity;
  for (const k of host.children) {
    if (!window.isFrameGridCell?.(k)) continue;
    const r = k.getBoundingClientRect(), dx = Math.max(r.left - x, 0, x - r.right), dy = Math.max(r.top - y, 0, y - r.bottom), d = dx * dx + dy * dy;
    if (d < bd || (d === bd && best && (+k.dataset.gr < +best.dataset.gr || (+k.dataset.gr === +best.dataset.gr && +k.dataset.gc < +best.dataset.gc)))) { best = k; bd = d; }
  }
  return best;
}
const _cellInsert = (k, y) => { const ks = k?.closest('.section-block'); return ks && k.closest('#canvas-scaler') ? { kind: 'insert', sec: ks, inner: k, after: window.getDragAfterElement?.(k, y) ?? null } : null; };

function _classifyDrop(clientX, clientY) {
  const hit = document.elementFromPoint(clientX, clientY);
  if (!hit) return { kind: 'none' };

  // 다른 스크래치 아이템 위 릴리즈 — scaler 자식이라 newsection으로 오분류되던 경로 차단
  if (hit.closest('.scratch-item')) return { kind: 'none' };

  // 케이스 A: 에셋 블록 (이미지 교체) — 우선순위 최상
  const ab = hit.closest('.asset-block');
  if (ab && ab.closest('#canvas-scaler')) {
    return { kind: 'replace', ab };
  }

  /* 케이스 A1: Documents(A4 용지 묶음 · cert-block) 용지 칸 → 그 칸 그림 (현빈 결정 ④ 261114 · 스크래치 끌어오기 받음).
     rowLike(insert) 판정보다 먼저 — 블럭이 row 안에 있어 순서가 바뀌면 «사이에 새 에셋 삽입»으로 오분류된다(카드 A2 와 같은 까닭). */
  const certSheet = hit.closest('.cert-block .cert-sheet');
  if (certSheet) {
    const cb = certSheet.closest('.cert-block');
    if (cb && cb.closest('#canvas-scaler')) return { kind: 'certslot', block: cb, cell: certSheet, idx: parseInt(certSheet.dataset.idx) };
  }

  // 케이스 A2: 카드 캔버스(cvb) 셀 → 해당 카드 이미지 교체 (현빈 요청: 스크래치→카드).
  // rowLike(insert) 판정보다 먼저 — cvb는 row 안에 있어 순서 바뀌면 insert로 오분류.
  const cvbCell = hit.closest('[data-cvb-card-idx]');
  if (cvbCell) {
    const cvb = cvbCell.closest('.canvas-block[data-card-mode]');
    if (cvb && cvb.closest('#canvas-scaler')) {
      return { kind: 'cvbcard', cvb, cell: cvbCell, idx: parseInt(cvbCell.dataset.cvbCardIdx) };
    }
  }

  /* 케이스 A3: 그리드 칸 «안 이미지 줄» (그림이 든 프레임 · 빈 슬롯) → 그 줄 이미지로 (현빈 2026-10-03 G8 「그리드에 넣은 에셋블럭에
     스크래치를 놓아도 안 들어간다」). 그리드 칸의 이미지는 asset-block 이 아니라 «그리드 줄»(div.grd-img-frame[data-r][data-c][data-line])이라
     위 케이스 A 가 못 봤고, 아래 rowLike 도 못 걸려(.grid-block 은 row 가 아니다) «섹션 배경으로» 떨어졌다(실측).
     ⛔중첩(duo) 안 이미지 줄은 data-line 이 없다(data-nroot/npath 주소) — 이 판정은 «칸 직속 줄»만 집는다(updateGridBlock patchCell 이 그 주소만 받는다). */
  const gFrame = hit.closest('.grd-img-frame[data-line]');
  if (gFrame) {
    const gblock = gFrame.closest('.grid-block');
    const r = Number(gFrame.dataset.r), c = Number(gFrame.dataset.c), li = Number(gFrame.dataset.line);
    if (gblock && gblock.closest('#canvas-scaler') && gblock.id
        && Number.isInteger(r) && Number.isInteger(c) && Number.isInteger(li)) {
      return { kind: 'gridimg', block: gblock, frame: gFrame, r, c, li };
    }
  }

  /* 케이스 A4: 슬라이드 블럭 → 그 슬라이드 끝에 한 장 (SLIDE-SCRATCH-DND-01 · 현빈 261118).
     rowLike(insert) 판정보다 먼저 — 슬라이드는 늘 .row 안이라 순서가 바뀌면 «옆에 새 에셋»으로 오분류된다(certslot·카드와 같은 까닭). */
  const sld = hit.closest('.slide-block');
  if (sld && sld.closest('#canvas-scaler')) {
    /* SLIDE-CELL-AS-FRAME-01 적대 리뷰 [중간3] — 프레임 모드는 사진 목록(data-slides)에 쌓지 않는다(정본 = DOM · 쌓으면 화면 변화 0) ⇒ 놓은 «칸» 안에 · 칸 사이(트랙 틈)면 받지 않음 */
    if (sld.dataset.cellMode === 'frame') {
      /* ★접힌 슬라이드는 칸이 포인터를 안 받는다(SLIDE-CLICK-SELECT-DBL-UNFOLD-01 · pointer-events none) ⇒ elementFromPoint 가 칸을 못 집는다 — 칸 사각형으로 찾는다(접힘·펼침 둘 다 · 지혜맥 R3 흔들림 자리) */
      const cell = hit.closest('.sld-cell') || [...sld.querySelectorAll(':scope > .sld-track > .sld-cell')].find((c) => { const r = c.getBoundingClientRect(); return clientX >= r.left && clientX <= r.right && clientY >= r.top && clientY <= r.bottom; }) || null;
      return cell && sld.contains(cell) ? { kind: 'slidecell', block: sld, cell } : { kind: 'none' };
    }
    return { kind: 'slide', block: sld };
  }

  /* #143 NEWGRID-PARITY-SCRATCH-DROP-01(PARITY 53) — 새 그리드 칸 위 = 그 칸 «안» 놓은 자리에(옛 그리드 결).
     아래 rowLike 보다 먼저 — 칸도 .frame-block 이라 거기 걸리면 «섹션 몸 사이»(칸 밖)로 들어갔다. 칸 안 블럭 위면 가장 안쪽 칸.
     ★안 고른 프레임은 속이 포인터를 안 받아(.frame-block:not(.selected) *) elementFromPoint 가 호스트를 집는다 → 칸 사각형으로 찾는다(위 슬라이드 칸과 같은 꼴) · 칸 사이 틈 = 칸 0 → 옛 길 */
  let fgCell = hit.closest('.frame-block[data-grid-cell="true"]');
  if (!window.isFrameGridCell?.(fgCell)) {
    /* #143 덧·#351 덧 — 그리드가 부모 frame·블럭 배경 틀(data-grid-bbg) 안이면 안 고른 그 틀이 속 포인터를 다 막아 hit = 그 틀(그리드 호스트의 «조상»)
       → 위로만 찾던 closest 가 칸을 못 봐 섹션 몸 새 에셋으로 갔다. 점을 품은 가장 가까운 frame 아래 칸 중 점 품은 가장 안쪽(문서 뒤 것) 칸. */
    const fgFrame = hit.closest('.frame-block');
    fgCell = fgFrame ? [...fgFrame.querySelectorAll('.frame-block[data-grid-cell="true"]')].filter((k) => window.isFrameGridCell?.(k) && _inR(k.getBoundingClientRect(), clientX, clientY) && _shownAt(k, fgFrame, clientX, clientY)).pop() ?? null : null;
    /* 칸보다 위에 그려진 겹친 블럭(자유 배치 등 · z 크거나 같으면 DOM 뒤)이 점을 덮으면 그 블럭이 맨 위 — 에셋이면 교체 · 아니면 칸 아님(옛 길) */
    if (fgCell) {
      let over = null, oz = _zIn(fgCell, fgFrame);
      for (const e of fgFrame.querySelectorAll('[class*="-block"]')) {
        if (e === fgCell || e.contains(fgCell) || fgCell.contains(e) || !_inR(e.getBoundingClientRect(), clientX, clientY) || !_shownAt(e, fgFrame, clientX, clientY)) continue;
        const z = _zIn(e, fgFrame), after = !!((over || fgCell).compareDocumentPosition(e) & Node.DOCUMENT_POSITION_FOLLOWING);
        if (z > oz || (z === oz && after)) { over = e; oz = z; }
      }
      if (over) {
        if (over.classList.contains('asset-block') && over.closest('#canvas-scaler')) return { kind: 'replace', ab: over }; /* 다른 갈래와 같은 #canvas-scaler 지킴(샤샤) */
        /* #373 NEWGRID-SCRATCH-DROP-ON-NONASSET-TO-PARENT-FRAME-01(지디 잣대) — 겹친 «에셋 아닌» 맨 위 블럭 = 그 블럭의 부모 틀 안(옛: fgCell = null → 아래 섹션 몸 길) · 부모 틀 없으면 옛 길
           자유 배치 틀이면 놓은 점 자리(at · 아래 commit insert 갈래 · 샤샤 ①) */
        /* #373 덧(intel-탑-b-ngopen) — 글·도형은 늘 제 겉 틀(텍스트 프레임·도형 래퍼) 안이라 바로 위 frame = 그 블럭 «제 상자»(거기 넣으면 글 틀 안 새 에셋) → 겉 틀은 건너 그 바깥 틀
           도형 래퍼 판정 = shape-frame.js isShapeFrame 과 같은 잣대(이 파일은 유닛이 홀로 떼어 읽어 import 0) */
        /* 샤샤 ② — 겹친 것이 «맨 사용자 틀» 자체(빈 곳)면 그 틀 안 · 부품 틀(그리드 호스트·칸 · 블럭 배경 틀 · *Preset 키 · 묶음 · 버즈 data-buzz)은 옛처럼 부모로(샤샤 다시) */
        /* 지디 #406 (ㄱ) 261219 — 겹친 것이 새 그리드 호스트(거터·패딩 빈 곳) 또는 그 호스트를 감싼 블럭 배경 틀(패딩)이면 그 그리드의 가장 가까운 칸 안(Figma · 점~칸 상자 거리 최소 · 같으면 위 행·왼 열 앞) */
        const _gh = _gridHostOf(over);
        if (_gh) { const d = _cellInsert(_nearestCell(_gh, clientX, clientY), clientY); if (d) return d; }
        let pf = (_userFrame(over) || window.isFrameGridCell?.(over)) ? over : over.parentElement?.closest('.frame-block');   /* 겉 틀(텍스트 프레임·도형 래퍼)이면 아래서 건넘 · 샤샤 마지막 ① 다른 그리드의 칸 자체 = 그 칸 안(호스트 직속 row 0) */
        while (pf && _wrapFrame(pf)) pf = pf.parentElement?.closest('.frame-block');
        const psec = pf?.closest('.section-block');
        if (pf && psec && pf.closest('#canvas-scaler')) return { kind: 'insert', sec: psec, inner: pf, after: window.getDragAfterElement?.(pf, clientY) ?? null, at: [clientX, clientY] };
        fgCell = null;
      }
    }
  }
  if (fgCell && fgCell.closest('#canvas-scaler')) {
    /* #143b(지디 판) — 칸 안 «에셋 위» = 그 에셋 그림 바꿈(케이스 A 와 같은 replace · 테두리 포함) · 칸 속도 포인터를 안 받아(칸 안 고름) 케이스 A 가 못 봤다 · 고름 상관 0
       #351 #143c(지디 잣대 «놓는 점에서 맨 위에 보이는 것이 정함(z 차례)») — 점 아래 칸 안 블럭 중 맨 위(_topBlockAt)가 에셋이면 교체 · 글 등 다른 블럭이면 빈 자리 꼴(아래 insert = 새 에셋) */
    const top = _topBlockAt(fgCell, clientX, clientY);
    if (top && top.classList.contains('asset-block')) return { kind: 'replace', ab: top };
    const cellSec = fgCell.closest('.section-block');
    if (cellSec) return { kind: 'insert', sec: cellSec, inner: fgCell, after: window.getDragAfterElement?.(fgCell, clientY) ?? null };
  }

  /* #406(지디 (ㄱ) 261219) — 점 아래 칸이 없는 틀: 그리드 호스트·블럭 배경 틀(거터·패딩) = 가장 가까운 칸 · 맨 사용자 틀 빈 곳 = 그 틀 자식(자유 배치면 놓은 점 · commit insert at 갈래)
     옛: 아래 케이스 B(rowLike .frame-block → 섹션 몸 사이) · 겉 틀(글 틀·도형 래퍼)은 건너 바깥 틀 · 섹션 직속 글 틀처럼 바깥이 섹션이면 옛 길 */
  if (!fgCell) {
    /* R5 버즈 실측: 섹션이 골라진 채면 속 틀이 포인터를 안 받아 hit = section-inner → 거기서도 같은 내려감(속 틀 0 이면 옛 길) */
    let f0 = hit.closest('.frame-block') || (hit.classList.contains('section-inner') ? hit : null);
    /* #406 R4(245 · 지디 «가장 안쪽 틀») — 안 고른 틀은 속이 포인터를 안 받아 hit = 바깥 틀 → 점 든·보이는 자식 틀로 내려감(z 큰 쪽 · 같으면 DOM 뒤 · _topBlockAt 잣대) · 그리드 호스트에서 멈춤(칸 길 그대로) */
    while (f0 && !_gridHostOf(f0)) {
      let nx = null, nz = -Infinity;
      for (const k of f0.querySelectorAll('.frame-block')) {
        if (k.parentElement.closest('.frame-block, .section-inner') !== f0 || !(_userFrame(k) || _wrapFrame(k) || _gridHostOf(k)) || !_inR(k.getBoundingClientRect(), clientX, clientY) || !_shownAt(k, f0, clientX, clientY)) continue;   /* 샤샤: 부품 틀(배너·버즈·묶음 등)은 안 내려감 → 그 위 틀에서 멈춤 */
        const z = _zIn(k, f0); if (z >= nz) { nx = k; nz = z; }
      }
      if (!nx) break; f0 = nx;
    }
    if (f0 && !f0.classList.contains('frame-block')) f0 = null;
    if (f0 && f0.closest('#canvas-scaler')) {
      const gh = _gridHostOf(f0);
      if (gh) { const d = _cellInsert(_nearestCell(gh, clientX, clientY), clientY); if (d) return d; }
      let pf = f0;
      /* R5 버즈 실측: 점이 부품 속 글(버즈 글은 제 상자 밖으로 넘침) 위면 f0 = 그 글 틀 → 겉 틀·부품 틀(배너·버즈·묶음 등)은 건너 맨 사용자 틀까지(#373 «부품 = 부모로» 잣대) */
      while (pf && (_wrapFrame(pf) || !_userFrame(pf))) pf = pf.parentElement?.closest('.frame-block');
      const psec = pf?.closest('.section-block');
      if (pf && psec && _userFrame(pf)) return { kind: 'insert', sec: psec, inner: pf, after: window.getDragAfterElement?.(pf, clientY) ?? null, at: [clientX, clientY] };
    }
  }

  // 섹션 안에 있는가
  const sec = hit.closest('.section-block');
  if (!sec || !sec.closest('#canvas-scaler')) {
    // 섹션 밖이지만 메인 편집영역(#canvas-scaler) 안이면 → 새 섹션 생성
    if (hit.closest('#canvas-scaler')) return { kind: 'newsection' };
    return { kind: 'none' };
  }

  const sectionInner = sec.querySelector('.section-inner') || sec;

  // 케이스 B: row / gap / frame 위(=섹션 본문 콘텐츠) → 블록 사이에 에셋블럭 삽입
  const rowLike = hit.closest('.row, .gap-block, .frame-block');
  /* ★삽입 «컨테이너»는 놓은 자리를 «직접» 품은 곳이어야 한다.
     합쳐 넣은 몸(.section-merged-part)은 section-inner 의 자식 «하나»로 보이므로,
     거기에 놓아도 위치 계산이 상자 통째의 앞뒤로 떨어진다 — 놓은 데가 아니라 엉뚱한 자리에 생긴다
     (실측 2026-09-03: 상자 안 텍스트 위에 놓았는데 위쪽 본문에 생겼다). */
  const inner = (rowLike && rowLike.closest('.section-merged-part')) || sectionInner;
  if (rowLike && inner.contains(rowLike)) {
    // section-inner의 직속 자식 기준으로만 위치 계산 (frame 내부는 본 모듈 적용 X — 섹션 끝 동작이 자연스러움)
    const after = (typeof window.getDragAfterElement === 'function')
      ? window.getDragAfterElement(inner, clientY)
      : null;
    return { kind: 'insert', sec, inner, after };
  }

  /* 케이스 C: section-block의 빈 영역/가장자리 → 섹션 배경 이미지로 설정 (드롭 위치 구분 #5b)
     ★합쳐 넣은 몸의 «빈 여백»에 놓으면 rowLike 에 안 걸려 여기로 빠지는데,
       그대로 두면 «위 섹션 전체» 배경이 바뀐다 — 놓은 자리엔 안 보이고 위쪽만 변한다.
       그 자리는 배경 바꿀 자리가 아니라 «그 몸의 끝에 넣을» 자리다. */
  const inPart = hit.closest('.section-merged-part');
  if (inPart) {
    return { kind: 'insert', sec, inner: inPart, after: null };
  }
  /* ★섹션 «배경이미지 편집»(★2026-10-10 이름 변경 · 옛 「위치 편집」)이 켜져 있으면 «바꾸지 않는다».
     편집 모드가 섹션을 프록시로 덮고 있어 rowLike 판정이 전부 빠지고 여기로만 떨어진다 —
     그대로 두면 「편집하려고 켜 놨는데 배경이 바뀌었다」가 되고, 편집 세션은 «옛 이미지 기준»
     기하를 새 배경에 커밋해 어긋남이 조용히 남는다.
     ⚠️여기서 편집을 «대신 끝내지» 않는다 — 사용자가 시킨 적 없는 동작이라 더 놀랍다.
       무시하되 호버 배지 + 드롭 토스트로 «왜 안 되는지»를 말한다(조용한 무반응은 고장으로 읽힌다). */
  if (sec._secBgEditing) return { kind: 'sectionbg', sec, inner: sectionInner, locked: true };
  /* ★D6 ⒡2 = ⒠(2026-10-05 · 지디 승인 · 현빈 「내가 놓은 자리에 추가되어야지」) — x 가 «내용 칼럼»(section-inner 좌우 패딩 안쪽)이면
     배경이 아니라 «그 자리에 넣기». 배경은 좌우 패딩 띠에 놓을 때만(⒡3 토스트가 말한다).
     까닭(실앱 계측): 블록 사이 빈자리 · 경계 · 칼럼 맨 위(끄는 동안 elementFromPoint 가 gap ↔ section-inner 를 오감)가 배경으로 갔다.
     ⚠️위·아래 바깥 띠로 배경을 남기는 안(⒝)은 실측 0px 라 기각 — 배경 길은 좌우 패딩(z40 28.8px · z100 72px)뿐이다. */
  if (sectionInner !== sec) {
    const ir = sectionInner.getBoundingClientRect();
    const ics = window.getComputedStyle(sectionInner);
    const k = sectionInner.offsetWidth ? ir.width / sectionInner.offsetWidth : 1;   // 배율(화면/모델)
    const colL = ir.left + (parseFloat(ics.paddingLeft) || 0) * k;
    const colR = ir.right - (parseFloat(ics.paddingRight) || 0) * k;
    if (clientX >= colL && clientX <= colR) {
      const after = (typeof window.getDragAfterElement === 'function') ? window.getDragAfterElement(sectionInner, clientY) : null;
      return { kind: 'insert', sec, inner: sectionInner, after };
    }
  }
  return { kind: 'sectionbg', sec, inner: sectionInner };   // 배경은 «섹션» 것이지 상자 것이 아니다
}

function _renderGuide(decision) {
  // 새로운 결정과 기존 가이드가 동일하면 재배치 스킵 (깜빡임 방지)
  if (decision.kind === 'replace') {
    if (_activeReplaceAb === decision.ab) return;
    _clearGuides();
    decision.ab.classList.add('sp2c-replace-target');
    _addBadge(decision.ab, '이미지 교체', false);
    _activeReplaceAb = decision.ab;
    return;
  }
  if (decision.kind === 'certslot') {
    // 카드와 같은 시각 언어(.sp2c-replace-target) · 같은 활성 슬롯(정리 경로 동일)
    if (_activeReplaceAb === decision.cell) return;
    _clearGuides();
    decision.cell.classList.add('sp2c-replace-target');
    _addBadge(decision.cell, '용지 그림으로', false);
    _activeReplaceAb = decision.cell;
    return;
  }
  if (decision.kind === 'cvbcard') {
    // replace와 동일 시각 언어(.sp2c-replace-target) 재사용 — 활성 슬롯도 공유(정리 경로 동일)
    if (_activeReplaceAb === decision.cell) return;
    _clearGuides();
    decision.cell.classList.add('sp2c-replace-target');
    _addBadge(decision.cell, '카드 이미지로', false);
    _activeReplaceAb = decision.cell;
    return;
  }
  if (decision.kind === 'slidecell') {
    if (_activeReplaceAb === decision.cell) return;
    _clearGuides();
    decision.cell.classList.add('sp2c-replace-target');
    _addBadge(decision.cell, '칸에 넣기', false);
    _activeReplaceAb = decision.cell;
    return;
  }
  if (decision.kind === 'slide') {
    if (_activeReplaceAb === decision.block) return;
    _clearGuides();
    decision.block.classList.add('sp2c-replace-target');
    _addBadge(decision.block, '슬라이드에 추가', false);
    _activeReplaceAb = decision.block;
    return;
  }
  if (decision.kind === 'gridimg') {
    if (_activeReplaceAb === decision.frame) return;
    _clearGuides();
    decision.frame.classList.add('sp2c-replace-target');
    _addBadge(decision.frame, '칸 이미지로', false);
    _activeReplaceAb = decision.frame;
    return;
  }
  if (decision.kind === 'insert') {
    _clearGuides();
    const ind = document.createElement('div');
    ind.className = 'sp2c-insert-indicator';
    /* ★커밋(아래 commitScratchDropAt)과 «같은 가드» — after 가 inner 의 «직속 자식»일 때만 그 앞에.
       옛 판은 안내선만 이 가드가 없어 섹션 맨 아래(마지막 갭 끝)에서 insertBefore 가 던졌다(실측 2026-10-02 — 7699ea33 부터 있던 것).
       커밋은 가드가 있어 끝에 붙었으니, 안내선도 «끝»을 가리키는 게 맞다(보이는 자리 = 들어갈 자리). */
    if (decision.after && decision.after.parentNode === decision.inner) decision.inner.insertBefore(ind, decision.after);
    else decision.inner.appendChild(ind);
    _activeIndicator = ind;
    return;
  }
  if (decision.kind === 'sectionbg') {
    // locked 가 바뀌면(호버 중 Esc) 배지를 다시 그려야 하므로 잠금상태도 동일성 판정에 넣는다
    if (_activeSectionTarget === decision.sec && _activeSectionLocked === !!decision.locked) return;
    _clearGuides();
    decision.sec.classList.add('sp2c-section-target');
    _addBadge(decision.sec, decision.locked ? '배경이미지 편집 중 — Esc 로 마친 뒤 놓으세요' : '섹션 배경으로', true);
    _activeSectionTarget = decision.sec;
    _activeSectionLocked = !!decision.locked;
    return;
  }
  if (decision.kind === 'newsection') {
    // 캔버스 빈 영역 — 별도 타깃 DOM이 없어 body에 안내 배지만 (중복 방지 위해 1회만)
    if (_activeNewSection) return;
    _clearGuides();
    const scaler = document.getElementById('canvas-scaler');
    if (scaler) { _addBadge(scaler, '새 섹션으로 추가', true); _activeNewSection = scaler; }
    return;
  }
  // kind === 'none'
  _clearGuides();
}

// 아밍 비교 기준이 되는 타깃 엘리먼트 산출
function _decisionTarget(decision) {
  if (decision.kind === 'replace') return decision.ab;
  if (decision.kind === 'cvbcard' || decision.kind === 'certslot') return decision.cell;
  if (decision.kind === 'gridimg') return decision.frame;
  if (decision.kind === 'slide') return decision.block;
  if (decision.kind === 'slidecell') return decision.cell;
  if (decision.kind === 'insert' || decision.kind === 'sectionbg') return decision.sec;
  if (decision.kind === 'newsection') return document.getElementById('canvas-scaler');
  return null;
}

function _resetArm() {
  if (_armTimer) { clearTimeout(_armTimer); _armTimer = null; }
  _armEl = null;
  _armKind = null;
  _armSince = 0;
  _lastPreviewArgs = null;
}

// mousemove 시 호출 — 가이드 렌더 + 분류 종류 반환 ('replace'|'insert'|'sectionbg'|'newsection'|'none')
// opts.requireArm=true면 같은 타깃 위 ARM_DELAY_MS 체류 후에만 가이드 렌더(=armed) + kind 반환.
function previewScratchDropAt(clientX, clientY, opts = {}) {
  const decision = _classifyDrop(clientX, clientY);

  if (!opts.requireArm) {
    _renderGuide(decision);
    return decision.kind;
  }

  _lastPreviewArgs = { clientX, clientY };
  const target = _decisionTarget(decision);
  if (decision.kind === 'none' || !target) {
    _resetArm();
    _clearGuides();
    return 'none';
  }

  const now = performance.now();
  if (target !== _armEl || decision.kind !== _armKind) {
    // 새 타깃 진입 — 아밍 리셋, 가이드는 숨긴 채 체류 시작
    if (_armTimer) clearTimeout(_armTimer);
    _armEl = target;
    _armKind = decision.kind;
    _armSince = now;
    _clearGuides();
    // 정지 호버(마우스 이동 없음) 시에도 아밍 완료 시점에 가이드가 뜨도록 예약
    // (setTimeout은 지정 시간보다 일찍 발화하지 않으므로 발화 시점엔 경과 >= ARM_DELAY_MS 보장)
    _armTimer = setTimeout(() => {
      _armTimer = null;
      if (!_lastPreviewArgs) return;
      const d = _classifyDrop(_lastPreviewArgs.clientX, _lastPreviewArgs.clientY);
      if (_decisionTarget(d) === _armEl && d.kind === _armKind) _renderGuide(d);
    }, ARM_DELAY_MS);
    return 'none';
  }

  // 같은 타깃 유지 중
  if (now - _armSince >= ARM_DELAY_MS) {
    // armed — 하이라이트 표시 (insert는 인디케이터 위치가 계속 갱신됨)
    if (_armTimer) { clearTimeout(_armTimer); _armTimer = null; }
    _renderGuide(decision);
    return decision.kind;
  }
  return 'none';
}

// mouseup 시 호출 — 실제 변환 수행. 변환 성공이면 true 반환.
// opts.naturalWidth, opts.naturalHeight — 새 asset-block의 aspect-ratio 적용용 (insert/append 케이스).
// opts.width — «출발지에서 보이던 표시폭»(캔버스 px). ★옵트인: 아는 호출자만 넘긴다.
//   넘기면 insert/newsection 으로 만들어지는 asset-block 이 그 폭으로 들어간다(풀폭 이상이면 무시).
//   ⛔replace 경로는 «그 블록의 크기»를 지킨다(이미지 교체이지 삽입이 아니다) — 여기서도 안 쓴다.
// opts.requireArm — 아밍(같은 타깃 위 ARM_DELAY_MS 이상 체류) 상태에서만 커밋. 미아밍 릴리즈는 false.
// history pushHistory는 호출자가 책임 (sideEffects hook과 함께 push 가능하도록).
function commitScratchDropAt(clientX, clientY, src, opts = {}) {
  const decision = _classifyDrop(clientX, clientY);
  if (opts.requireArm) {
    // 커밋 시각 기준으로 경과 재평가 → '가만히 들고 있다 릴리즈' 케이스도 정상 커밋
    const target = _decisionTarget(decision);
    const armed = !!target
      && target === _armEl
      && decision.kind === _armKind
      && (performance.now() - _armSince >= ARM_DELAY_MS);
    _resetArm();
    if (!armed) { _clearGuides(); return false; }
  }
  _clearGuides();
  if (decision.kind === 'none' || !src) return false;

  /* ★「스크래치패드에서 보이던 폭 그대로」 — opts.width 옵트인 (현빈 신고 2026-09-20)
       ⚠️★순서가 계약이다: reapplyPadX «뒤», applyAspectSync «앞».
         applyAspectSync 는 높이를 block.offsetWidth 에서 «읽어» 계산한다 ⇒ 폭이 먼저 확정돼야
         비율이 스크래치에서 보이던 그대로 나온다. 뒤에 부르면 폭만 바뀌고 높이는 풀폭 기준으로
         남아 «더 이상한» 모양이 된다.
       ⛔860 같은 리터럴을 새로 적지 않는다 — 부모에서 «잰다»(섹션 padX·합쳐넣기로 콘텐츠폭이
         달라지는데 리터럴은 그걸 못 따라간다).

       ★★2026-09-20 픽스라운드 — 초판은 «콘텐츠폭 이상이면 아무 것도 안 했다».
         그래서 신고 증상이 «위쪽 밴드»에 그대로 살아 있었다: 새 프로젝트 기본 padX=72 면
         row 콘텐츠폭은 716 인데, 스크래치 일괄배치(scratch-pad.js SCRATCH_PLACE.WIDTH=860)로
         들어온 그림은 표시폭이 860 이다 ⇒ 드롭하면 716 (17% 축소, 실앱 9389 실측).
         「풀블리드를 그대로 둔다」던 초판 주석도 사실이 아니었다 — applyPadXToSection 은
         `:scope > .asset-block` 만 풀블리드로 만들고 row 안의 블록은 안 건드리므로,
         실제 결과는 860(풀블리드)이 아니라 716(콘텐츠폭)이었다.
       ⇒ 「콘텐츠폭 + 좌우 padX」(= 섹션 전체폭)까지를 «쓸 수 있는 범위»로 열고, 그 안에서는
         표시폭을 정확히 맞춘다. 넘치는 만큼은 좌우 음수마진으로 «대칭으로» 먹는다 —
         이 레포의 풀블리드 관용구(width + marginLeft + marginRight 를 «항상 세트로»,
         prop-page.js:applyAssetFullBleed 머리말)와 같은 꼴이고, padX 만큼 먹으면 곧 풀블리드다.
       ⚠️섹션 전체폭보다 큰 표시폭은 «거기까지만» 들어간다(더 키우면 섹션 밖으로 잘린다).
         그 한계는 보고서 notDone 에 적었다.
       ★px 폭 관용구는 prop-asset.js:203-214 applyW 와 «같은 벌»이다(width + alignSelf).
       ★usePadx 표식 = «음수마진을 먹었는가» 그대로 찍는다. 먹었으면 그 블록은 실제로
         좌우여백을 제외하고 있으므로 'true' 여야 우측패널 토글이 화면과 같은 말을 한다.
       ⚠️★하한을 여기서 «안» 건다 — 그래도 되는 이유가 2026-09-20 에 생겼다.
         스크래치 아이템은 60px 까지 줄어든다(scratch-pad.js 의 fMin). 예전엔 우측패널
         폭 슬라이더가 min=100 이라 «패널은 100 을 보여주는데 실제는 60» 이었고, 그래서
         「패널을 한 번 만지면 조용히 100 으로 커진다」가 됐다.
         ★현빈 결정 ㉠(T-075/T-078): 하한을 «패널에서도» 60 으로 낮춘다 ⇒ 이제 양쪽이 같은 수다
         (js/blocks/asset-width-limits.js 의 ASSET_W_MIN = 60, 패널·모서리핸들 공용).
         ⛔여기서 다시 클램프하지 마라 — 「보이던 폭 그대로」가 이 함수의 계약이고,
           하한은 «한 자리»(ASSET_W_MIN)에서만 정해진다.
         ⚠️«높이» 축은 아직 갈라져 있다 — 패널 높이 슬라이더 min 은 200 이라, 200 보다 낮은
           그림이 들어오면 prop-asset.js 의 적응형 H_MIN 이 «그 블록에서만» 눈금을 넓혀 준다
           (하한 자체는 안 낮춘다 — 현빈 결정의 범위가 «폭»이었기 때문). */
  const applyScratchWidth = (block) => {
    const want = Number(opts.width);
    if (!Number.isFinite(want) || want <= 0) return false;
    const host = block.parentElement;
    if (!host) return false;
    const hcs = window.getComputedStyle(host);
    const full = host.clientWidth
               - (parseFloat(hcs.paddingLeft) || 0)
               - (parseFloat(hcs.paddingRight) || 0);
    // 밖으로 비어져 나갈 수 있는 여유 = «그 블록이 실제로 든 상자»의 좌우 패딩(=padX)
    const padBox = block.closest('.section-merged-part') || block.closest('.section-inner');
    const padX = padBox ? (parseFloat(window.getComputedStyle(padBox).paddingLeft) || 0) : 0;
    const plan = planScratchWidth(want, full, padX);   // ★세 밴드 판정은 순수함수 한 곳에서만
    if (!plan) return false;
    const { width: w, over } = plan;
    /* ★폭의 «표현»이 내보내기를 가른다 (2026-09-20 통합 라운드, QA high — 780px 잘림)
         내보내기는 섹션을 복제하고 «클론의 폭만» 바꾼다
         (js/io/export-image.js prepareCloneForCapture: `clone.style.…width:' + w + 'px'`).
         그래서 폭이 상대값(calc(100%+…)/%)이면 따라 줄고, 절대 px 면 «안» 줄어든다.
       ⑴ 넘침 없는 밴드(over === 0) = 「보이던 폭 그대로」가 계약이다 ⇒ 절대 px 가 맞다.
          780 내보내기에서도 220px 그림은 220px 이다(패널로 폭을 정한 블록과 같은 규약).
       ⑵⑶ 넘치는 밴드(over > 0) = 뜻이 「좌우 패딩을 over 만큼씩 먹어 «상자 끝까지» 간다」이다.
          그 뜻을 절대 px 로 굳히면 780 내보내기에서 바깥 크기가 그대로라 좌우 40px 씩 잘렸다
          (실측: 860 밴드 40/40 · 830 밴드 25/25 — tests/dom/scratch-drop-export-width).
          ⇒ 레포 관용구와 «같은 벌»로 적는다 — prop-page.js applyPadXToSection·applyAssetFullBleed,
            block-factory.applyExcludePadX 가 전부 `calc(100% + 2·먹은량)` + 음수마진 세트다.
          860 화면에서 그려지는 폭은 한 픽셀도 안 바뀐다(100% = 콘텐츠폭 = w − 2·over).
       ⚠️★이 고침이 «안» 닫은 문이 하나 더 있다 — 신고문의 「40px」은 문이 둘이다 (실앱 재검증).
          ㉡ 높이는 바로 아래 applyAspectSync 가 «절대 px»로 잠근다. 폭만 780 으로 줄면 상자
             비율이 그림 비율보다 좁아져 object-fit:cover 가 (표시폭−내보내기폭)/2 = «또 40px»을 깎는다.
             그래서 내보낸 PNG 픽셀은 이 고침 전·후가 같다(그림 양끝 마커가 둘 다 사라진다).
          ㉡ 은 스크래치가 만든 게 아니다 — 패널로 만든 보통 풀블리드 에셋(prop-page.applyAssetFullBleed
             + 높이 px)도 780 에서 똑같이 40 씩 깎인다. 「내보내기는 클론 폭만 바꾼다」의 결과다.
          ⛔여기서 높이를 상대값(aspect-ratio)으로 바꾸지 마라 — 모든 내보내기의 세로 크기가 바뀐다.
             「780 에서 그림을 줄일 것인가 자를 것인가」는 현빈 결정 사안이다.
             기록: tests/dom/scratch-drop-export-width.dom.spec.js X7. */
    block.style.width = over > 0 ? `calc(100% + ${over * 2}px)` : w + 'px';
    block.style.marginLeft  = over > 0 ? (-over) + 'px' : '';
    block.style.marginRight = over > 0 ? (-over) + 'px' : '';
    block.style.alignSelf = over > 0 ? 'center'
      : block.dataset.align === 'left' ? 'flex-start'
      : block.dataset.align === 'right' ? 'flex-end' : 'center';
    block.dataset.usePadx = over > 0 ? 'true' : 'false';
    return true;
  };

  // block이 row에 삽입된 *후* sync로 호출 (offsetWidth 측정 위해 부모 layout 필요)
  const applyAspectSync = (block) => {
    const nw = opts.naturalWidth, nh = opts.naturalHeight;
    if (!Number.isFinite(nw) || !Number.isFinite(nh) || nw <= 0 || nh <= 0) return;
    // aspect-ratio 임시 적용 + offsetWidth 읽기로 reflow 강제 → 즉시 px로 잠금
    // (aspectRatio가 인라인에 남으면 핸들 resize 시 width도 같이 늘어남 — 그래서 px로 잠그고 제거)
    block.style.aspectRatio = `${nw} / ${nh}`;
    block.style.height = 'auto';
    const w = block.offsetWidth; // reflow trigger
    if (w > 0) {
      block.style.height = (w * (nh / nw)) + 'px';
    }
    block.style.aspectRatio = '';
  };

  // 변환 후 effective usePadx 기반으로 margin/width 재계산 (inner 단위)
  const reapplyPadX = (inner) => {
    if (!inner) return;
    const hasOverride = inner.dataset.paddingX !== '' && inner.dataset.paddingX !== undefined;
    const px = hasOverride ? parseInt(inner.dataset.paddingX) : (window.state?.pageSettings?.padX || 0);
    window.applyPadXToSection?.(inner, px || 0);
  };

  if (decision.kind === 'replace') {
    if (typeof window.setAssetImageFromSrc !== 'function') {
      console.warn('[canvas-scratch-drop] setAssetImageFromSrc 누락 — 변환 스킵');
      return false;
    }
    window.setAssetImageFromSrc(decision.ab, src);
    reapplyPadX(decision.ab.closest('.section-inner'));
  } else if (decision.kind === 'certslot') {
    // 같은 문 setCertSlotImage(형식 문 certImgOk · 다시 그리기 · 저장) · 기록은 호출자(scratch-pad onUp)가 한 걸음으로 쌓는다
    if (!window.setCertSlotImage?.(decision.block, decision.idx, src, { record: false })) return false;
  } else if (decision.kind === 'slidecell') {
    // 칸 안 그림(칸 꽉) · 이력은 호출자(scratch-pad onUp)가 한 걸음
    if (!window.appendSlideCellImage?.(decision.cell, src)) return false;
  } else if (decision.kind === 'slide') {
    // 같은 문 appendSlideImage(형식 문 slideImgOk · SLIDE_MAX · 다시 그리기) · 기록은 호출자(scratch-pad onUp)가 한 걸음으로
    if (!window.appendSlideImage?.(decision.block, src)) return false;
  } else if (decision.kind === 'cvbcard') {
    // 카드 imgSrc 교체 — dataset.cards JSON 갱신 후 재렌더. 아이콘이 이미지보다 우선
    // 렌더되므로(card.icon && card.icon.svg 선판정) 드롭 의도=이미지 표시 → 아이콘 해제.
    try {
      const arr = JSON.parse(decision.cvb.dataset.cards || '[]');
      if (!arr[decision.idx]) return false;
      arr[decision.idx].imgSrc = src;
      if (arr[decision.idx].icon) arr[decision.idx].icon = null;
      decision.cvb.dataset.cards = JSON.stringify(arr);
      window.renderCanvas?.(decision.cvb);
    } catch (_) {
      return false;
    }
  } else if (decision.kind === 'gridimg') {
    /* 그리드 칸 이미지는 dataset «모델»이 정본이다 — DOM 만 바꾸면 다음 renderGridBlock 에 날아간다.
       ⇒ 에디터의 다른 이미지 입구(우클릭·패널·더블클릭 파일창)와 «같은 문» updateGridBlock{patchCell:{lineIndex,imgSrc}}.
       trusted = 사람이 끌어 놓은 자기 스크래치 항목(파일창 입구와 같은 신뢰). noHistory = 호출자(scratch-pad onUp)가
       「스크래치→섹션 변환」 한 걸음을 직접 쌓는다 — 여기서도 쌓으면 ⌘Z 가 두 걸음이 된다. */
    /* ★window.updateGridBlock 이 아니라 «Raw» — 앞엣것은 model-update-history 래퍼가 호출마다 «끝 표본»을 한 칸 더 쌓는다.
       호출자(scratch-pad onUp)가 sideEffects 가 실린 칸을 따로 쌓으므로 둘이 되면 ⌘Z 첫 걸음이 먹통이다(실측). */
    if (typeof window.updateGridBlockRaw !== 'function') {
      console.warn('[canvas-scratch-drop] updateGridBlockRaw 누락 — 변환 스킵');
      return false;
    }
    const res = window.updateGridBlockRaw(decision.block.id,
      { patchCell: { r: decision.r, c: decision.c, lineIndex: decision.li, imgSrc: src } },
      { trusted: true, noHistory: true });
    if (!res || !res.ok) { window.grdToastImgFail?.(res); return false; }
  } else if (decision.kind === 'insert') {
    if (typeof window.makeAssetBlock !== 'function') {
      console.warn('[canvas-scratch-drop] makeAssetBlock 누락');
      return false;
    }
    const { row, block } = window.makeAssetBlock();
    /* #373 샤샤 ① — 자유 배치 틀(놓은 점을 아는 #373 갈래)이면 흐름 끝 대신 놓은 점 자리 · 에셋은 블럭째 absolute(block-drag 자유 프레임 끌기와 같은 꼴) */
    const _free = !!(decision.at && decision.inner.dataset.freeLayout === 'true');
    if (_free) decision.inner.appendChild(block);
    else if (decision.after && decision.inner.contains(decision.after) && decision.after.parentNode === decision.inner) {
      decision.inner.insertBefore(row, decision.after);
    } else {
      decision.inner.appendChild(row);
    }
    // 풀-블리드 width 먼저 적용 → 그 다음 aspect 비율로 height 계산해야 정확
    reapplyPadX(decision.inner.closest('.section-merged-part, .section-inner') || decision.sec);   // #143 — inner 가 새 그리드 칸이면 칸에 padX 를 박지 않고 그 섹션 몸 것만(replace 갈래와 같은 꼴)
    applyScratchWidth(block);   // ★스크래치 표시폭(옵트인) — 반드시 applyAspectSync 앞
    applyAspectSync(block);
    if (_free) {   /* block-drag _placeInFreeFrame 셈 그대로: 가운데 = 놓은 점 · 틀 왼쪽·위로 안 삐짐 (그 함수는 모듈 안이라 못 부름)
         shortcut: 회전한 틀 안은 화면 좌표(AABB)라 안 맞춤(원본도 같은 shortcut), 회전 놓기 요구가 오면 measureLocalBasis 로 */
      if (block.dataset.fbW) { block.style.width = block.dataset.fbW + 'px'; block.style.marginLeft = ''; block.style.marginRight = ''; }   // ★330 — 원본과 같은 한 줄(Fixed 폭 px 그대로 · 온 폭 마진 걷기)
      const fr = decision.inner, r = fr.getBoundingClientRect(), sc = fr.offsetWidth ? (r.width / fr.offsetWidth) || 1 : 1;
      const left = Math.max(0, Math.round((decision.at[0] - r.left) / sc - block.offsetWidth / 2)), top = Math.max(0, Math.round((decision.at[1] - r.top) / sc - block.offsetHeight / 2));
      block.style.position = 'absolute'; block.style.left = left + 'px'; block.style.top = top + 'px';
      block.dataset.offsetX = String(left); block.dataset.offsetY = String(top);
    }
    window.bindBlock?.(block);
    /* C1 — 스크래치 항목이 «효과»(fx)를 들고 왔으면(에셋을 밖으로 빼서 만든 항목) 효과째 되얹는다. */
    if (opts.fx && window.setAssetImageWithFx) window.setAssetImageWithFx(block, src, opts.fx);
    else window.setAssetImageFromSrc?.(block, src);
    window.buildLayerPanel?.();
  } else if (decision.kind === 'sectionbg') {
    if (decision.locked || decision.sec?._secBgEditing) {
      window.showToast?.('배경이미지 편집 중에는 배경을 바꿀 수 없습니다 — Esc 로 마친 뒤 놓으세요');
      return false;
    }
    // 섹션 빈 영역/가장자리 드롭 → 섹션 배경 이미지로 설정 (#5b)
    if (typeof window.setSectionBgImage !== 'function') {
      console.warn('[canvas-scratch-drop] setSectionBgImage 누락');
      return false;
    }
    window.setSectionBgImage(decision.sec, src);
  } else if (decision.kind === 'newsection') {
    // 캔버스 빈 영역 드롭 → 새 섹션 생성 + 그 안에 에셋블럭 + 이미지 (#5a)
    if (typeof window.addSection !== 'function') {
      console.warn('[canvas-scratch-drop] addSection 누락');
      return false;
    }
    window.addSection({ skipDefaultBlock: true });
    const sections = document.querySelectorAll('#canvas .section-block');
    const sec = sections[sections.length - 1];
    if (!sec) return false;
    window.selectSection?.(sec);
    if (typeof window.addAssetBlock === 'function') {
      window.addAssetBlock();
      const blocks = sec.querySelectorAll('.asset-block');
      const ab = blocks[blocks.length - 1];
      if (ab) {
        // 좌우여백은 «그 블록이 실제로 들어간 곳» 기준이어야 한다(합쳐 넣은 몸이면 그 상자)
        const inner = ab.closest('.section-merged-part') || sec.querySelector('.section-inner') || sec;
        reapplyPadX(inner);
        /* ★insert 분기와 «같은 자리»에 같은 것을 건다. 이 분기를 빼먹으면 「섹션 안에
           떨어뜨리면 맞는데 캔버스 빈 곳에 떨어뜨리면 여전히 커지는」 반쪽 수정이 된다.
           ⚠️addAssetBlock() 이 applyExcludePadX(block-factory.js:847-860)로
             calc(100% + 2·padX) + 음수마진을 «이미» 박아 둔다 ⇒ 그 뒤에 와야 덮인다. */
        applyScratchWidth(ab);   // ★반드시 applyAspectSync 앞
        applyAspectSync(ab);
        if (opts.fx && window.setAssetImageWithFx) window.setAssetImageWithFx(ab, src, opts.fx);   // C1
        else window.setAssetImageFromSrc?.(ab, src);
      }
    }
    window.buildLayerPanel?.();
  }

  window.triggerAutoSave?.();
  return true;
}

function clearScratchDropGuides() { _resetArm(); _clearGuides(); }

export { previewScratchDropAt, commitScratchDropAt, clearScratchDropGuides, planScratchWidth };

// 비-모듈 패널(예: assets-panel.js)에서도 사용 가능하도록 window에 노출
window.previewScratchDropAt   = previewScratchDropAt;
window.commitScratchDropAt    = commitScratchDropAt;
window.clearScratchDropGuides = clearScratchDropGuides;

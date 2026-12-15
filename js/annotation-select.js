// annotation-select.js — 어노테이션 선택 / 라벨 드래그 / 핸들 드래그 / 삭제
// 펜툴 모드 OFF 상태에서만 활성. block마다 idempotent 바인딩.

(function () {
  const SVG_NS = 'http://www.w3.org/2000/svg';
  let _globalsBound = false;

  // ── 전역 1회 바인딩 ──────────────────────────────────────────────────
  function _ensureGlobals() {
    if (_globalsBound) return;
    _globalsBound = true;

    // 맨 V 출구(js/tool-modes.js 명부) — 이 파일은 tool-modes.js «앞»에 실리므로 최상위가 아니라 첫 바인딩 때 등록한다
    window.registerToolModeExit?.('annotationSelect', () => {
      if (document.body.classList.contains('pen-mode')) return false;
      if (!document.querySelector('.annotation-block.selected')) return false;
      _deselectAllAnnotations();
      return true;
    });

    // 캔버스 다른 곳 mousedown → 어노테이션 선택 해제
    document.addEventListener('mousedown', (e) => {
      if (document.body.classList.contains('pen-mode')) return;
      // 어노테이션 내부 클릭은 통과
      if (e.target.closest('.annotation-block')) return;
      // 우측 속성 패널 클릭은 통과 (입력 중)
      if (e.target.closest('#panel-right')) return;
      _deselectAllAnnotations();
    }, true);

    // Delete/Backspace 캡처 — editor.js의 비-capture 핸들러보다 먼저 실행
    document.addEventListener('keydown', (e) => {
      if (document.body.classList.contains('pen-mode')) return;
      // 입력/편집 중이면 모든 단축키 통과 (v도 텍스트 입력 가능)
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.isContentEditable) return;
      const sel = document.querySelector('.annotation-block.selected');
      if (!sel) return;

      // ESC → 선택 해제 (맨 V 는 아래 'annotationSelect' 명부 출구 — V-KEY-HANDLERS-UNIFY-01)
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopImmediatePropagation();
        // ★1013t1A3 — 라벨을 «골라» 둔 상태면 ESC 한 번은 그 고르기만 푼다(다음 ESC 에 블럭 해제)
        const picked = sel.querySelector('.annot-label.annot-cell-selected');
        if (e.key === 'Escape' && picked) { picked.classList.remove('annot-cell-selected'); return; }
        _deselectAllAnnotations();
        return;
      }

      // Delete/Backspace → 어노테이션 삭제
      if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault();
        e.stopImmediatePropagation();
        if (typeof window.pushHistory === 'function') window.pushHistory('어노테이션 삭제');
        sel.remove();
        window.hideAnnotationProperties?.();
        window.buildLayerPanel?.();   // ★1013t1A1 — 지운 블럭을 가리키는 «죽은 행»을 남기지 않는다
        window.scheduleAutoSave?.();
      }
    }, true);
  }

  // ── 선택 / 해제 ─────────────────────────────────────────────────────
  function _deselectAllAnnotations() {
    document.querySelectorAll('.annotation-block.selected').forEach(b => {
      b.classList.remove('selected');
      b.querySelectorAll('.annot-cell-selected').forEach(l => l.classList.remove('annot-cell-selected'));   // ★1013t1A3
      _removeHandles(b);
      _removeSelectionBox(b);
    });
    window.hideAnnotationProperties?.();
  }
  window._deselectAllAnnotations = _deselectAllAnnotations;

  function _selectAnnotation(block, e) {
    if (!block) return;
    if (document.body.classList.contains('pen-mode')) return;
    if (block.classList.contains('selected')) return;
    /* 320 ANNOT-SELECT-KEEPS-PREV-SELECTED-01 — 다른 블럭처럼 하나만(⇧ 없을 때): 앞 블럭 .selected·손잡이·레이어 강조를 정본 deselectAll 로 걷는다.
       옛: «패널이 page 로 바뀐다»며 안 불러 앞 블럭(그래프 등) 파란 테·레이어 줄이 남았다 — 패널은 바로 아래 showAnnotationProperties 가 다시 그린다(같은 틱) */
    if (!e?.shiftKey) window.deselectAll?.();
    _deselectAllAnnotations();
    block.classList.add('selected');
    _ensureHandles(block);
    window.showAnnotationProperties?.(block);
    // ★1013t1A1 — 캔버스에서 골라도 좌측 레이어의 그 행이 켜진다(행은 makeLayerBlockItem 이 block._layerItem 에 단다)
    if (block._layerItem?.isConnected) window.highlightBlock?.(block, block._layerItem);
  }
  window._selectAnnotation = _selectAnnotation;

  // ── 선택 bounding box (points + 라벨 합집합) ──────────────────────
  function _computeBBox(block) {
    const points = _readPoints(block);
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    points.forEach(p => {
      if (p[0] < minX) minX = p[0];
      if (p[1] < minY) minY = p[1];
      if (p[0] > maxX) maxX = p[0];
      if (p[1] > maxY) maxY = p[1];
    });
    // 라벨 박스 (transform translate(0,-50%) — left가 라벨 왼쪽 끝, top이 라벨 수직 중앙)
    const label = block.querySelector('.annot-label');
    if (label) {
      const lx = parseFloat(label.style.left) || 0;
      const ly = parseFloat(label.style.top)  || 0;
      const lw = label.offsetWidth  || 0;
      const lh = label.offsetHeight || 0;
      const left = lx, top = ly - lh / 2;
      if (left < minX) minX = left;
      if (top  < minY) minY = top;
      if (left + lw > maxX) maxX = left + lw;
      if (top  + lh > maxY) maxY = top  + lh;
    }
    const PAD = 6;
    return { x: minX - PAD, y: minY - PAD, w: (maxX - minX) + PAD * 2, h: (maxY - minY) + PAD * 2 };
  }
  function _ensureSelectionBox(block) {
    _removeSelectionBox(block);
    const svg = block.querySelector('.annot-svg');
    if (!svg) return;
    const b = _computeBBox(block);
    if (!Number.isFinite(b.w) || !Number.isFinite(b.h) || b.w <= 0 || b.h <= 0) return;
    const rect = document.createElementNS(SVG_NS, 'rect');
    rect.setAttribute('class', 'annot-selbox');
    rect.setAttribute('x', b.x);
    rect.setAttribute('y', b.y);
    rect.setAttribute('width',  b.w);
    rect.setAttribute('height', b.h);
    rect.setAttribute('fill', 'none');
    rect.setAttribute('stroke', '#1592fe');
    rect.setAttribute('stroke-width', '1.5');
    rect.setAttribute('pointer-events', 'none');
    // 가장 먼저(line/anchor/handle 뒤로) 두어 시각 충돌 최소화
    svg.insertBefore(rect, svg.firstChild);
  }
  function _removeSelectionBox(block) {
    block.querySelectorAll('.annot-selbox').forEach(el => el.remove());
  }

  // ── 핸들 (각 점) ────────────────────────────────────────────────────
  function _ensureHandles(block) {
    _removeHandles(block);
    const svg = block.querySelector('.annot-svg');
    if (!svg) return;
    const points = _readPoints(block);
    points.forEach((p, idx) => {
      const c = document.createElementNS(SVG_NS, 'circle');
      c.setAttribute('class', 'annot-handle');
      c.setAttribute('cx', p[0]);
      c.setAttribute('cy', p[1]);
      c.setAttribute('r', '5');
      c.setAttribute('fill', '#ffffff');
      c.setAttribute('stroke', '#1592fe');
      c.setAttribute('stroke-width', '1.5');
      c.dataset.pointIdx = String(idx);
      svg.appendChild(c);
    });
    /* ★1013t2C7 — 시작점이 삼각형·화살촉이면 회전 손잡이 하나. 클래스에 annot-handle 을 같이 달아
       _removeHandles · 저장 철거 목록(save-load NON_CONTENT_UI_SELECTOR · section-serialize)이 저절로 덮는다.
       자리는 annotRedrawAnchor 가 시작점과 같이 옮긴다(annotRotHandlePos 한 벌). */
    /* ★★t3-01 261021 현빈 2차 — ★치수선 양끝(a·b)도 ★각각 끈다.
         원문: 「★최초에 찍은 d,c 앞의 점의 위치도 ★나중에 ★각각 잡고 ★위치 이동시킬 수 있어야해」
       ★d·c 는 ★위 `.annot-handle` 이 ★이미 끈다(pointIdx). ★여기는 ★a·b 다.
       ⛔`annot-handle` 클래스를 ★같이 단다 — ★철거·저장 제외 목록이 ★그 이름으로 덮는다(회전 손잡이 선례). */
    if (block.dataset.annotKind === 'dim' && typeof window.annotDimGeometry === 'function') {
      const st = window.annotPropsFromDataset?.(block);
      const g = st && window.annotDimGeometry(st.points, {
        dimAxis: st.dimAxis, dimOffset: st.dimOffset, dimSlide: st.dimSlide,
        dimGap: st.dimGap, dimOver: st.dimOver, dimLabelLift: st.dimLabelLift,
        dimA: st.dimA, dimB: st.dimB,
      });
      if (g) ['A', 'B'].forEach((end, i) => {
        const dh = document.createElementNS(SVG_NS, 'circle');
        dh.setAttribute('class', 'annot-handle annot-dim-handle');
        dh.setAttribute('cx', String(g.line[i][0]));
        dh.setAttribute('cy', String(g.line[i][1]));
        dh.setAttribute('r', '5');
        dh.setAttribute('fill', '#1592fe');       /* ★d·c(흰 속)와 ★눈으로 갈린다 */
        dh.setAttribute('stroke', '#ffffff');
        dh.setAttribute('stroke-width', '1.5');
        dh.dataset.dimEnd = end;
        svg.appendChild(dh);
      });
      /* ★★t3-01 ⑸(현빈 ㉠ GO · 261026) 「치수선 가운데 조절점」 — ★셋째 갈래. 자리 = 치수선 가운데 c(= a·b 의 중점 ·
           annot-dim-geometry.js annotDimPlaceAt 의 c 와 같은 뜻 — dimA = c − u·len/2 · dimB = c + u·len/2).
         ★끌면 a·b 를 ★같은 만큼 평행이동(길이·각도 그대로 · 설계 ⓐ) — 아래 _startDimMidDrag.
         ⛔`annot-handle` 클래스를 ★같이 단다(철거·저장 제외 목록이 그 이름으로 덮는다 — 위 a·b 와 같은 까닭).
         ⛔`dataset.pointIdx` 를 ★주지 않는다 — _updateBlockGeometry 가 pointIdx 있는 손잡이를 «점 자리»로 옮긴다(주면 끄는 동안 튄다). */
      if (g) {
        const mh = document.createElementNS(SVG_NS, 'circle');
        mh.setAttribute('class', 'annot-handle annot-dim-mid');   /* ⛔annot-dim-handle 는 안 단다 — 그 이름은 «a·b 끝 둘»의 명부다(t3-01 T3 «끝 손잡이 둘») */
        /* ★㉯′(지디 261026) 자리 = 중점에서 라벨 «맞은편» 같은 거리: mid − n·lift·lsgn(라벨은 mid + n·lift·lsgn · annot-dim-geometry.js 가 넷 다 돌려줌)
           — 라벨 상자(모델 65×25 · 반높이 12.5 > lift 11)가 중점을 덮어 «가운데 그 점»은 못 누른다(S3 실측: 한가운데 임자 = annot-label).
           길이 방향은 정확히 중점 · 조건 갈래 0. 크기는 CSS(.annot-dim-mid r = 5px × --inv-zoom · 회전 손잡이 선례). */
        const lift = Number(g.lift) || 0, ls = Number(g.lsgn) || 1;
        mh.setAttribute('cx', String(g.mid[0] - g.n[0] * lift * ls));
        mh.setAttribute('cy', String(g.mid[1] - g.n[1] * lift * ls));
        mh.setAttribute('fill', '#ffffff');       /* ★a·b(파랑 속)와 d·c(흰 속 · r 5)와 눈으로 갈린다 — 작고 흰 속 · 굵은 파랑 테 */
        mh.setAttribute('stroke', '#1592fe');
        mh.setAttribute('stroke-width', '2');
        mh.dataset.dimEnd = 'M';
        svg.appendChild(mh);
      }
    }

    _addLabelBoxHandles(block);   // ★1013t2C6 — 라벨 상자 좌·우 손잡이(너비)

    const shape = block.dataset.anchorShape;
    if (shape === 'triangle' || shape === 'arrowhead') {
      const rh = document.createElementNS(SVG_NS, 'circle');
      rh.setAttribute('class', 'annot-handle annot-rot-handle');
      const [hx, hy] = window.annotRotHandlePos?.(block, points) || points[0];
      rh.setAttribute('cx', String(hx));
      rh.setAttribute('cy', String(hy));
      rh.setAttribute('r', '5');
      if (window._ROTATE_CURSOR) rh.style.cursor = window._ROTATE_CURSOR;
      svg.appendChild(rh);
    }
  }
  /* ★1013t2C6 「라벨 너비도 조절이 되면 좋겠다 · 라벨박스에도 핸들이 있으면 좋겠고」 — 라벨 상자 좌·우 가운데에 손잡이 둘.
     끌면 라벨 너비(dataset.labelWidth)가 바뀐다. 점 손잡이(SVG)와 달리 HTML 이다 — 라벨(div)이 SVG «위»에 그려져
     SVG 손잡이는 라벨에 반쯤 덮인다. 클래스에 annot-handle 을 같이 단다 = 철거·저장 제외 목록(save-load ·
     section-serialize · editor-ui-roster)이 그 이름으로 덮는다(회전 손잡이 선례). 이미지 모드는 상자 = 그림 크기라 안 단다. */
  function _addLabelBoxHandles(block) {
    const label = block.querySelector('.annot-label');
    if (!label || block.dataset.labelMode === 'image') return;
    ['w', 'e'].forEach((edge) => {
      const h = document.createElement('div');
      h.className = 'annot-handle annot-lw-handle';
      h.dataset.edge = edge;
      h.title = '끌어서 라벨 너비 조절';
      h.addEventListener('mousedown', (e) => {
        if (document.body.classList.contains('pen-mode') || e.button !== 0) return;
        _startLabelWidthDrag(block, h, e);
      }, true);
      block.appendChild(h);
    });
    _placeLabelBoxHandles(block);
  }
  /* 손잡이 자리 = 라벨의 «보이는» 상자(transform·translate 다 먹은 뒤) 좌·우 가운데 — 블럭(= 섹션) 좌표 */
  function _placeLabelBoxHandles(block) {
    const hs = block.querySelectorAll('.annot-lw-handle');
    if (!hs.length) return;
    const label = block.querySelector('.annot-label');
    const br = block.getBoundingClientRect();
    const k = block.offsetWidth ? br.width / block.offsetWidth : _zoom();
    if (!label || !k) return;
    const lr = label.getBoundingClientRect();
    const y = (lr.top + lr.height / 2 - br.top) / k;
    hs.forEach((h) => {
      const x = ((h.dataset.edge === 'w' ? lr.left : lr.right) - br.left) / k;
      h.style.left = x + 'px';
      h.style.top = y + 'px';
    });
  }
  window.annotPlaceLabelBoxHandles = _placeLabelBoxHandles;
  /* 라벨이 «어느 쪽»에 붙었나(transform 의 가로 몫) — 0 = 왼쪽 끝이 점 · 0.5 = 가운데 · 1 = 오른쪽 끝이 점.
     너비가 바뀌면 붙은 쪽이 제자리이고 반대쪽이 움직인다 ⇒ 끄는 쪽 모서리가 손을 따라가게 개별 위치(labelDx)로 맞춘다. */
  function _labelAnchorFrac(label) {
    const m = /translate\(\s*(-?[\d.]+)%/.exec(label.style.transform || '');
    return m ? Math.min(1, Math.max(0, -parseFloat(m[1]) / 100)) : 0;
  }
  function _startLabelWidthDrag(block, handle, e) {
    e.stopImmediatePropagation();
    e.stopPropagation();
    e.preventDefault();
    const label = block.querySelector('.annot-label');
    const L = window.ANNOT_LIMITS?.labelWidth;
    if (!label || !L) return;
    const br = block.getBoundingClientRect();
    const k = block.offsetWidth ? br.width / block.offsetWidth : _zoom();
    const edge = handle.dataset.edge;
    const startX = e.clientX;
    const w0 = label.offsetWidth;
    const off0 = window.annotLabelOffsetOf?.(block) || { dx: 0, dy: 0 };
    const ax = _labelAnchorFrac(label);
    let moved = false;
    const _hist = window.beginDragHistory?.('라벨 너비');
    const onMove = (ev) => {
      const d = (ev.clientX - startX) / k;
      if (!moved) {
        if (Math.abs(ev.clientX - startX) < 2) return;
        moved = true;
        _hist?.arm(d, 0);
      }
      const w = Math.min(L.max, Math.max(L.min, Math.round(w0 + (edge === 'e' ? d : -d))));
      const dw = w - w0;
      block.dataset.labelWidth = String(w);
      window.annotSetLabelOffset?.(block, off0.dx + (edge === 'e' ? ax * dw : -(1 - ax) * dw), off0.dy);
      window.annotApplyLabelBox?.(block);
      _placeLabelBoxHandles(block);
      ev.preventDefault();
    };
    const onUp = () => {
      document.removeEventListener('mousemove', onMove, true);
      document.removeEventListener('mouseup',   onUp,   true);
      if (!moved) return;
      window.swallowNextClick();   // 220 — 0ms 꼴 한 벌(js/click-swallow.js)
      window.showAnnotationProperties?.(block);
      if (typeof window.pushHistory === 'function') window.pushHistory('라벨 너비');
      window.scheduleAutoSave?.();
    };
    document.addEventListener('mousemove', onMove, true);
    document.addEventListener('mouseup',   onUp,   true);
  }

  /* 모양을 바꾼 뒤(패널) 손잡이를 다시 세운다 — 고른 블럭만. */
  window.annotRefreshHandles = (block) => { if (block?.classList.contains('selected')) _ensureHandles(block); };
  function _removeHandles(block) {
    block.querySelectorAll('.annot-handle').forEach(h => h.remove());
  }

  // ── 데이터 헬퍼 ─────────────────────────────────────────────────────
  function _readPoints(block) {
    try {
      const arr = JSON.parse(block.dataset.points || '[]');
      if (Array.isArray(arr) && arr.length >= 2) {
        return arr.map(p => [Number(p[0]) || 0, Number(p[1]) || 0]);
      }
    } catch (_) {}
    const ax = parseFloat(block.dataset.anchorX) || 0;
    const ay = parseFloat(block.dataset.anchorY) || 0;
    const lx = parseFloat(block.dataset.labelX)  || 0;
    const ly = parseFloat(block.dataset.labelY)  || 0;
    return [[ax, ay], [lx, ly]];
  }

  function _writePoints(block, points) {
    block.dataset.points  = JSON.stringify(points);
    block.dataset.anchorX = String(points[0][0]);
    block.dataset.anchorY = String(points[0][1]);
    const last = points[points.length - 1];
    block.dataset.labelX  = String(last[0]);
    block.dataset.labelY  = String(last[1]);
  }

  // ── DOM 즉시 갱신 (drag 중) ─────────────────────────────────────────
  function _updateBlockGeometry(block, points) {
    const line = block.querySelector('.annot-line');
    if (line) line.setAttribute('points', points.map(p => `${p[0]},${p[1]}`).join(' '));

    // anchor (시작점) — ★1013t2C7-pre 한 벌(js/blocks/annotation-block.js annotRedrawAnchor · 각도 포함)
    window.annotRedrawAnchor?.(block, points);

    // 라벨 위치 + 부착 방향 (마지막 segment 기반 4방향)
    // 이미지 원형 모드면 중앙 부착 — 모서리 없으니 자연스러움
    const label = block.querySelector('.annot-label');
    const last = points[points.length - 1];
    if (label) {
      label.style.left = last[0] + 'px';
      label.style.top  = last[1] + 'px';
      const isImgCircleish = block.dataset.labelMode === 'image' && (parseFloat(block.dataset.labelImageRadius) || 0) >= 25;
      if (isImgCircleish) {
        label.style.transform = 'translate(-50%,-50%)';
      } else if (typeof window._calcAnnotLabelTransform === 'function') {
        label.style.transform = window._calcAnnotLabelTransform(points);
      }
    }

    // 핸들 위치
    block.querySelectorAll('.annot-handle').forEach(h => {
      const idx = parseInt(h.dataset.pointIdx, 10);
      if (!Number.isNaN(idx) && points[idx]) {
        h.setAttribute('cx', points[idx][0]);
        h.setAttribute('cy', points[idx][1]);
      }
    });
    _placeLabelBoxHandles(block);   // ★1013t2C6 — 라벨이 움직이면 상자 손잡이도
  }
  window._updateAnnotBlockGeometry = _updateBlockGeometry;

  // ★1017t1h1 — 점 손잡이 끌기 중 각도 라벨(.annot-svg 안 — 확정 블럭 생면, 선례 annotation-block.js:340).
  //   선례 js/gradient-line-overlay.js:44-53 꼴로 --inv-zoom 배율 무관 크기.
  function _pointAngleLabel(block) {
    const svg = block.querySelector('.annot-svg');
    if (!svg) return null;
    let label = svg.querySelector('.annot-point-angle');
    if (!label) {
      label = document.createElementNS(SVG_NS, 'text');
      label.setAttribute('class', 'annot-point-angle');
      label.setAttribute('fill', '#1592fe');
      label.setAttribute('text-anchor', 'middle');
      label.style.fontSize = 'calc(11px * var(--inv-zoom,1))';
      label.style.fontFamily = 'system-ui, sans-serif';
      label.style.display = 'none';
      svg.appendChild(label);
    }
    return label;
  }
  function _showPointAngleLabel(block, refArr, ptArr) {
    const label = _pointAngleLabel(block);
    if (!label || !refArr) return;
    const dx = ptArr[0] - refArr[0], dy = ptArr[1] - refArr[1];
    const degRaw = Math.atan2(dy, dx) * 180 / Math.PI;
    const deg = Math.round((((degRaw % 360) + 360) % 360) * 10) / 10;
    label.textContent = `${deg}°`;
    label.setAttribute('x', (refArr[0] + ptArr[0]) / 2);
    label.setAttribute('y', (refArr[1] + ptArr[1]) / 2 - 10);
    label.style.display = '';
  }
  function _hidePointAngleLabel(block) {
    block.querySelector('.annot-svg .annot-point-angle')?.remove();
  }

  // ── 드래그 헬퍼 ─────────────────────────────────────────────────────
  function _zoom() {
    return (window.currentZoom || 40) / 100;
  }

  // 어노테이션 points 전체를 sec 안으로 clamp (bbox 기준 보정).
  // points 배열을 in-place로 변경.
  function _clampAnnotPoints(points, sec) {
    const { adjX, adjY } = _clampDeltaForPoints(points, sec);
    if (adjX === 0 && adjY === 0) return;
    for (let i = 0; i < points.length; i++) {
      points[i][0] += adjX;
      points[i][1] += adjY;
    }
  }

  // points 배열의 bbox가 sec 밖으로 나가면 안쪽으로 밀어넣을 (adjX, adjY) 반환.
  // 양쪽 다 넘치는 경우(섹션보다 큰 bbox)는 left/top을 0으로 우선.
  function _clampDeltaForPoints(points, sec) {
    if (!points || !points.length) return { adjX: 0, adjY: 0 };
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (const p of points) {
      if (p[0] < minX) minX = p[0];
      if (p[1] < minY) minY = p[1];
      if (p[0] > maxX) maxX = p[0];
      if (p[1] > maxY) maxY = p[1];
    }
    const secW = sec.clientWidth  || 0;
    const secH = sec.clientHeight || 0;
    let adjX = 0, adjY = 0;
    if (minX < 0) adjX = -minX;
    else if (maxX > secW) adjX = secW - maxX;
    if (minY < 0) adjY = -minY;
    else if (maxY > secH) adjY = secH - maxY;
    // bbox가 sec보다 크면 minX 보정만 적용 (좌상단 우선)
    if (maxX + adjX > secW) adjX = -minX;
    if (maxY + adjY > secH) adjY = -minY;
    return { adjX, adjY };
  }

  // ── ★1013t1A3 라벨만 옮기기 (방사형 블럭 호 「항목 위치 조절」 차용 · b67106ab _startItemDrag) ──
  // 조건: 블럭이 선택돼 있고 라벨이 «이미 골라진»(.annot-cell-selected) 상태에서 누를 때만. 첫 클릭은 고르기다.
  // 끄는 동안엔 label.style.translate 만 바꾸고, 놓을 때 dataset(labelDx/Dy)에 쓰고 «끝 표본»을 찍는다.
  // 시작 표본은 onMove 첫 틱의 arm() — 끌기 한 번 = ⌘Z 한 걸음(js/CLAUDE.md 「드래그는 양쪽 끝」).
  function _startLabelOffsetDrag(block, label, e) {
    e.stopImmediatePropagation();
    e.stopPropagation();
    e.preventDefault();
    const startX = e.clientX, startY = e.clientY;
    const off0 = window.annotLabelOffsetOf?.(block) || { dx: 0, dy: 0 };
    const L = window.ANNOT_LIMITS;
    const clamp = (v, k) => Math.min(L[k].max, Math.max(L[k].min, Math.round(v)));
    let moved = false, cur = null;
    const _hist = window.beginDragHistory?.('어노테이션 라벨 위치');
    const onMove = (ev) => {
      const ddx = (ev.clientX - startX) / _zoom();
      const ddy = (ev.clientY - startY) / _zoom();
      if (!moved) {
        if (Math.abs(ev.clientX - startX) < 3 && Math.abs(ev.clientY - startY) < 3) return;
        moved = true;
        _hist?.arm(ddx, ddy);
      }
      cur = { dx: clamp(off0.dx + ddx, 'labelDx'), dy: clamp(off0.dy + ddy, 'labelDy') };
      label.style.translate = `${cur.dx}px ${cur.dy}px`;
      _placeLabelBoxHandles(block);   // ★1013t2C6
      ev.preventDefault();
    };
    const onUp = () => {
      document.removeEventListener('mousemove', onMove, true);
      document.removeEventListener('mouseup',   onUp,   true);
      if (!moved || !cur) return;
      // 끌기 끝의 click 은 삼킨다 — 라벨 밖에서 놓으면 그 click 이 선택을 풀어 버린다(radial 과 같은 처방).
      window.swallowNextClick();   // 220 — 0ms 꼴 한 벌(js/click-swallow.js)
      window.annotSetLabelOffset?.(block, cur.dx, cur.dy);
      window.showAnnotationProperties?.(block);
      if (typeof window.pushHistory === 'function') window.pushHistory('어노테이션 라벨 위치');
      window.scheduleAutoSave?.();
    };
    document.addEventListener('mousemove', onMove, true);
    document.addEventListener('mouseup',   onUp,   true);
  }

  // ── ★1013t2C7 시작점 회전 끌기 (A3 라벨 위치와 같은 길 · asset-rotate 의 atan2 꼴) ──
  // 중심 = 시작점의 화면 좌표(섹션 rect + 점 × 배율). 끄는 동안 annotSetAnchorRot 이 dataset·그림을 같이 바꾼다.
  // ⇧ = «절대» 방향(자동 + 회전)을 45° 단위로(window._snapRotate) — 그 값에서 자동각을 빼 회전으로 환산한다.
  // 시작 표본은 첫 움직임의 arm(), 끝 표본은 onUp 의 pushHistory — 끌기 한 번 = ⌘Z 한 걸음.
  function _startAnchorRotateDrag(block, e) {
    e.stopImmediatePropagation();
    e.stopPropagation();
    e.preventDefault();
    const sec = block.closest('.section-block');
    if (!sec) return;
    const points = _readPoints(block);
    const sr = sec.getBoundingClientRect();
    const cx = sr.left + points[0][0] * _zoom();
    const cy = sr.top  + points[0][1] * _zoom();
    const auto = window._calcAnnotAnchorAngle?.(points) || 0;
    const rot0 = window.annotAnchorRotOf?.(block) || 0;
    const snap = window._snapRotate || ((d, sh) => Math.round(d));
    const startX = e.clientX, startY = e.clientY;
    const startA = Math.atan2(startY - cy, startX - cx) * 180 / Math.PI;
    let moved = false;
    const _hist = window.beginDragHistory?.('어노테이션 시작점 회전');
    const onMove = (ev) => {
      if (!moved) {
        if (Math.abs(ev.clientX - startX) < 2 && Math.abs(ev.clientY - startY) < 2) return;
        moved = true;
        _hist?.arm((ev.clientX - startX) / _zoom(), (ev.clientY - startY) / _zoom());
      }
      const d = Math.atan2(ev.clientY - cy, ev.clientX - cx) * 180 / Math.PI - startA;
      const rot = ev.shiftKey ? snap(auto + rot0 + d, true) - auto : rot0 + snap(d, false);
      window.annotSetAnchorRot?.(block, rot);
      ev.preventDefault();
    };
    const onUp = () => {
      document.removeEventListener('mousemove', onMove, true);
      document.removeEventListener('mouseup',   onUp,   true);
      if (!moved) return;
      window.swallowNextClick();   // 220 — 0ms 꼴 한 벌(js/click-swallow.js)
      window.showAnnotationProperties?.(block);
      if (typeof window.pushHistory === 'function') window.pushHistory('어노테이션 시작점 회전');
      window.scheduleAutoSave?.();
    };
    document.addEventListener('mousemove', onMove, true);
    document.addEventListener('mouseup',   onUp,   true);
  }

  // ── 블록당 바인딩 ───────────────────────────────────────────────────
  function bindAnnotationSelect(block) {
    if (!block || block._annotSelBound) return;
    block._annotSelBound = true;
    _ensureGlobals();

    /* 15366 ① 치수선 클릭 = 고름(라벨 클릭과 같은 길 · 선은 다시 그려지니 블럭에 capture) */
    const pickDim = (e) => { if (e.button !== 0 || document.body.classList.contains('pen-mode') || !e.target.closest?.('.annot-dim-line')) return; e.stopPropagation(); e.stopImmediatePropagation(); if (!block.classList.contains('selected')) _selectAnnotation(block, e); };
    block.addEventListener('mousedown', pickDim, true); block.addEventListener('click', pickDim, true);

    const label = block.querySelector('.annot-label');
    if (!label) return;

    // ── 라벨 클릭 → 선택 / contenteditable 진입 ───────────────────────
    // capture + stopImmediatePropagation으로 다른 click 핸들러 격리 (deselectAll 차단)
    label.addEventListener('click', (e) => {
      if (document.body.classList.contains('pen-mode')) return;
      if (label.getAttribute('contenteditable') === 'true') return;
      e.stopPropagation();
      e.stopImmediatePropagation();
      if (!block.classList.contains('selected')) {
        _selectAnnotation(block, e);
      }
      // 선택 상태 + 다시 클릭 → 편집 진입은 dblclick으로 분리
    }, true);

    // 더블클릭으로 편집 진입 (이미지 모드에선 비활성)
    label.addEventListener('dblclick', (e) => {
      if (document.body.classList.contains('pen-mode')) return;
      if (block.dataset.labelMode === 'image') return;
      e.stopPropagation();
      annotBeginLabelEdit(block, label);
    });

    // ── 라벨 드래그 (어노테이션 전체 평행 이동) ──────────────────────
    // capture + stopImmediatePropagation으로 다른 mousedown 핸들러 차단 (deselect 방지)
    label.addEventListener('mousedown', (e) => {
      if (document.body.classList.contains('pen-mode')) return;
      if (label.getAttribute('contenteditable') === 'true') return;
      if (e.button !== 0) return;
      e.stopImmediatePropagation();
      let sec = block.closest('.section-block');
      if (!sec) return;

      // ★1013t1A3 — 골라 둔 라벨을 누르면(⌘ 없이) «라벨만» 옮긴다
      const wasSelected = block.classList.contains('selected');
      if (wasSelected && label.classList.contains('annot-cell-selected') && !(e.metaKey || e.ctrlKey)) {
        _startLabelOffsetDrag(block, label, e);
        return;
      }

      // 선택되지 않았다면 선택만 하고 드래그는 다음 mousedown부터
      if (!wasSelected) {
        _selectAnnotation(block, e);
      }

      e.stopPropagation();
      e.preventDefault();

      // 모드 분기: Cmd/Ctrl 누른 상태 = 마지막 점만 이동 (선 길이/방향 조정),
      // 일반 = 어노테이션 전체 평행 이동
      const lastOnly = !!(e.metaKey || e.ctrlKey);
      const startX = e.clientX;
      const startY = e.clientY;
      const points = _readPoints(block);
      let startPoints = points.map(p => [p[0], p[1]]);
      const lastIdx = points.length - 1;
      let dragging = false;
      // 드래그 시작 시 마우스의 section-local 좌표 (clamp/parent move 기준점)
      let startSecRect = sec.getBoundingClientRect();
      let startMouseSecX = (startX - startSecRect.left) / _zoom();
      let startMouseSecY = (startY - startSecRect.top)  / _zoom();

      const _hist = window.beginDragHistory?.('어노테이션 이동');
      const onMove = (ev) => {
        if (!dragging) {
          if (Math.abs(ev.clientX - startX) < 3 && Math.abs(ev.clientY - startY) < 3) return;
          dragging = true;
          /* ★«시작 상태»를 여기서 1회 찍는다 — 끝 상태는 onUp 의 pushHistory. 드래그는 «양쪽 끝»을
             다 남겨야 삽입(push-before) 뒤 첫 드래그에서 ⌘Z 가 삽입까지 먹지 않는다(js/drag-history.js). */
          _hist?.arm((ev.clientX - startX) / _zoom(), (ev.clientY - startY) / _zoom());
        }
        if (lastOnly) {
          // Cmd 드래그: 마지막 점만 이동 → 선 끝점만 이동, anchor 고정, 라벨 따라옴.
          // 섹션 변경/clamp 적용 안 함 (한 점만 움직임).
          const dx = (ev.clientX - startX) / _zoom();
          const dy = (ev.clientY - startY) / _zoom();
          points[lastIdx] = [startPoints[lastIdx][0] + dx, startPoints[lastIdx][1] + dy];
          _updateBlockGeometry(block, points);
          return;
        }

        // 일반 드래그: 전체 평행 이동 + 섹션 hover 감지 (B 정책)
        const hoverSec = window._findSectionAt ? window._findSectionAt(ev.clientX, ev.clientY) : null;
        if (hoverSec && hoverSec !== sec) {
          // 부모 섹션 변경 — DOM 이동 + 모든 points를 새 섹션 기준으로 재계산.
          // 새 좌표 = (현재 마우스 - 새 섹션 rect.left)/zoom - (시작 마우스의 sec-local 위치 - 점의 시작 좌표)
          const newSecRect = hoverSec.getBoundingClientRect();
          const mouseInNewSecX = (ev.clientX - newSecRect.left) / _zoom();
          const mouseInNewSecY = (ev.clientY - newSecRect.top)  / _zoom();
          for (let i = 0; i < points.length; i++) {
            const offX = startPoints[i][0] - startMouseSecX;
            const offY = startPoints[i][1] - startMouseSecY;
            points[i] = [mouseInNewSecX + offX, mouseInNewSecY + offY];
          }
          hoverSec.appendChild(block);
          sec = hoverSec;
          // 새 섹션 기준으로 startPoints/startMouseSec 갱신해서 다음 mousemove가 부드럽게 이어지게.
          startSecRect = newSecRect;
          startMouseSecX = mouseInNewSecX;
          startMouseSecY = mouseInNewSecY;
          startPoints = points.map(p => [p[0], p[1]]);
          // bbox clamp (모든 points)
          _clampAnnotPoints(points, sec);
          _updateBlockGeometry(block, points);
          // 선택 핸들/박스 갱신
          _ensureHandles(block);
          return;
        }

        // 같은 섹션 또는 섹션 밖 — 기존 섹션 유지 + clamp
        const dx = (ev.clientX - startX) / _zoom();
        const dy = (ev.clientY - startY) / _zoom();
        const candidate = startPoints.map(p => [p[0] + dx, p[1] + dy]);
        // 전체 points의 bbox를 sec 안으로 clamp (dx/dy를 추가 보정)
        const { adjX, adjY } = _clampDeltaForPoints(candidate, sec);
        for (let i = 0; i < points.length; i++) {
          points[i] = [candidate[i][0] + adjX, candidate[i][1] + adjY];
        }
        _updateBlockGeometry(block, points);
      };
      const startSec = sec;
      const onUp = () => {
        document.removeEventListener('mousemove', onMove, true);
        document.removeEventListener('mouseup',   onUp,   true);
        if (dragging) {
          _writePoints(block, points);
          if (typeof window.pushHistory === 'function') window.pushHistory('어노테이션 이동');
          if (sec !== startSec) window.buildLayerPanel?.();   // ★1013t1A1 — 섹션을 건넜으면 행도 그 섹션 밑으로
          window.scheduleAutoSave?.();
        } else if (wasSelected && !lastOnly) {
          // ★1013t1A3 — 이미 선택된 어노테이션의 라벨을 «안 움직이고» 한 번 더 누르면 라벨을 고른다(다음 끌기 = 라벨만)
          label.classList.add('annot-cell-selected');
        }
      };
      document.addEventListener('mousemove', onMove, true);
      document.addEventListener('mouseup',   onUp,   true);
    }, true);

    // ── 핸들 드래그 (event delegation: svg에 등록) ────────────────────
    const svg = block.querySelector('.annot-svg');
    if (svg) {
      svg.addEventListener('mousedown', (e) => {
        if (document.body.classList.contains('pen-mode')) return;
        const h = e.target.closest('.annot-handle');
        if (!h) return;
        if (e.button !== 0) return;
        // ★1013t2C7 — 회전 손잡이는 점 번호가 없다 → 점 끌기 판정보다 «먼저» 가른다
        if (h.classList.contains('annot-rot-handle')) { _startAnchorRotateDrag(block, e); return; }
        /* ★t3-01 — 치수선 양끝 손잡이도 ★점 번호가 ★없다 ⇒ ★점 끌기 판정보다 ★먼저 가른다 */
        if (h.classList.contains('annot-dim-mid')) { _startDimMidDrag(block, e); return; }   // ★t3-01 ⑸ 가운데
        if (h.classList.contains('annot-dim-handle')) { _startDimEndDrag(block, h, e); return; }
        e.stopPropagation();
        e.preventDefault();

        const idx = parseInt(h.dataset.pointIdx, 10);
        if (Number.isNaN(idx)) return;

        const startX = e.clientX;
        const startY = e.clientY;
        const points = _readPoints(block);
        if (!points[idx]) return;
        const startPoint = [points[idx][0], points[idx][1]];
        let dragging = false;

        // ★1017t1h1 — 이웃 점(drag 중 안 변하는 쪽)을 기준(ref)으로 8방향 자석.
        const neighborIdx = idx > 0 ? idx - 1 : (points[idx + 1] ? idx + 1 : null);
        const refArr = neighborIdx != null ? [points[neighborIdx][0], points[neighborIdx][1]] : null;

        const _hist = window.beginDragHistory?.('어노테이션 핸들 이동');
        const onMove = (ev) => {
          const dx = (ev.clientX - startX) / _zoom();
          const dy = (ev.clientY - startY) / _zoom();
          if (!dragging) {
            if (Math.abs(ev.clientX - startX) < 2 && Math.abs(ev.clientY - startY) < 2) return;
            dragging = true;
            /* ★«시작 상태»를 여기서 1회 찍는다 — 끝 상태는 onUp 의 pushHistory. 드래그는 «양쪽 끝»을
               다 남겨야 삽입(push-before) 뒤 첫 드래그에서 ⌘Z 가 삽입까지 먹지 않는다(js/drag-history.js). */
            _hist?.arm(dx, dy);
          }
          const raw = { x: startPoint[0] + dx, y: startPoint[1] + dy };
          const snapped = refArr ? window._snapVecToStep(raw, { x: refArr[0], y: refArr[1] }, { tolDeg: ev.shiftKey ? null : window.ANNOT_SNAP_TOL_DEG }) : raw;
          points[idx] = [snapped.x, snapped.y];
          /* ★t4-21 — 치수선의 흰 점(d·c)은 «일반 어노테이션 꼴»(_updateBlockGeometry: 라벨 = points[last])로 그리면 안 된다 —
             라벨이 치수선을 떠나 점 c 로 옮겨졌다(05eefbd5 실측: 라벨−중점 (0,−11) → (212.2, 55)).
             ⇒ a·b 끌기(_startDimEndDrag)와 «같은 한 자리»(annotRedrawDim)로 그린다 — 라벨은 labelAt(치수선 중점 + lift). */
          if (block.dataset.annotKind === 'dim' && typeof window.annotRedrawDim === 'function') {
            _writePoints(block, points);
            const st = window.annotPropsFromDataset?.(block);
            if (st) window.annotRedrawDim(block, st);
            window.annotRefreshHandles?.(block);
          } else {
            _updateBlockGeometry(block, points);
          }
          if (refArr) _showPointAngleLabel(block, refArr, points[idx]);
        };
        const onUp = () => {
          document.removeEventListener('mousemove', onMove, true);
          document.removeEventListener('mouseup',   onUp,   true);
          _hidePointAngleLabel(block);
          if (dragging) {
            _writePoints(block, points);
            if (typeof window.pushHistory === 'function') window.pushHistory('어노테이션 핸들 이동');
            window.scheduleAutoSave?.();
          }
        };
        document.addEventListener('mousemove', onMove, true);
        document.addEventListener('mouseup',   onUp,   true);
      }, true);
    }
  }
  /* ★★t3-01 — 치수선 ★양끝(a·b) 끌기. ★자리는 ★절대좌표로 `dimA`/`dimB` 에 ★그대로 넣는다.
     ⛔각도 자석을 ★안 탄다 — a·b 는 ★「보기 좋은 자리」지 ★각도를 재는 점이 ★아니다(현빈 2차 설계).
     ★한쪽만 끌면 ★치수선이 ★기울고 ★보조선 길이가 ★갈린다 — ★그것이 ★요구된 동작이다. */
  function _startDimEndDrag(block, handle, e) {
    e.stopPropagation(); e.preventDefault();
    const end = handle.dataset.dimEnd === 'B' ? 'dimB' : 'dimA';
    const startX = e.clientX, startY = e.clientY;
    const from = [parseFloat(handle.getAttribute('cx')), parseFloat(handle.getAttribute('cy'))];
    if (!Number.isFinite(from[0]) || !Number.isFinite(from[1])) return;
    let dragging = false;
    const _hist = window.beginDragHistory?.('치수선 끝 이동');
    const onMove = (ev) => {
      const dx = (ev.clientX - startX) / _zoom();
      const dy = (ev.clientY - startY) / _zoom();
      if (!dragging) {
        if (Math.abs(ev.clientX - startX) < 2 && Math.abs(ev.clientY - startY) < 2) return;
        dragging = true; _hist?.arm(dx, dy);
      }
      const pt = [Math.round((from[0] + dx) * 10) / 10, Math.round((from[1] + dy) * 10) / 10];
      block.dataset[end] = JSON.stringify(pt);
      /* ★한 끝만 끌면 ★나머지는 ★계산값이다 — ★그 값을 ★고정해 둬야 ★다음에 안 흔들린다 */
      const other = end === 'dimA' ? 'dimB' : 'dimA';
      if (!block.dataset[other]) {
        const st0 = window.annotPropsFromDataset?.(block);
        const g0 = st0 && window.annotDimGeometry?.(st0.points, {
          dimAxis: st0.dimAxis, dimOffset: st0.dimOffset, dimSlide: st0.dimSlide,
          dimA: st0.dimA, dimB: st0.dimB,
        });
        if (g0) block.dataset[other] = JSON.stringify(g0.line[other === 'dimA' ? 0 : 1]);
      }
      const st = window.annotPropsFromDataset?.(block);
      if (st) window.annotRedrawDim?.(block, st);
      window.annotRefreshHandles?.(block);
    };
    const onUp = () => {
      document.removeEventListener('mousemove', onMove, true);
      document.removeEventListener('mouseup',   onUp,   true);
      if (dragging) {
        window.pushHistory?.('치수선 끝 이동');
        window.scheduleAutoSave?.();
      }
    };
    document.addEventListener('mousemove', onMove, true);
    document.addEventListener('mouseup',   onUp,   true);
  }

  /* ★★t3-01 ⑸ — 치수선 ★가운데 끌기 = a·b ★둘 다 같은 만큼(설계 ⓐ · 길이·각도 유지).
     ★시작값은 mousedown 때 «숫자로» 뜬다 — 손잡이는 매 프레임 _ensureHandles 가 철거·재생성(DOM 노드가 죽는다) ⇒ ⛔onMove 안에서 손잡이를 다시 읽지 않는다.
     ⛔각도 자석을 ★안 탄다(위 a·b 와 같은 까닭 · 현빈 2차 설계).
     ★저장 자리 = 이미 있는 dimA·dimB 두 키(새 키 0) · 이력 = a·b 끌기와 같은 beginDragHistory 한 걸음. */
  function _startDimMidDrag(block, e) {
    e.stopPropagation(); e.preventDefault();
    const st0 = window.annotPropsFromDataset?.(block);
    const g0 = st0 && window.annotDimGeometry?.(st0.points, {
      dimAxis: st0.dimAxis, dimOffset: st0.dimOffset, dimSlide: st0.dimSlide,
      dimGap: st0.dimGap, dimOver: st0.dimOver, dimLabelLift: st0.dimLabelLift,
      dimA: st0.dimA, dimB: st0.dimB,
    });
    if (!g0) return;
    const fromA = [Number(g0.line[0][0]), Number(g0.line[0][1])], fromB = [Number(g0.line[1][0]), Number(g0.line[1][1])];
    if (![...fromA, ...fromB].every(Number.isFinite)) return;
    const startX = e.clientX, startY = e.clientY;
    let dragging = false;
    const _hist = window.beginDragHistory?.('치수선 이동');
    const r1 = (v) => Math.round(v * 10) / 10;
    const onMove = (ev) => {
      const dx = (ev.clientX - startX) / _zoom();
      const dy = (ev.clientY - startY) / _zoom();
      if (!dragging) {
        if (Math.abs(ev.clientX - startX) < 2 && Math.abs(ev.clientY - startY) < 2) return;
        dragging = true; _hist?.arm(dx, dy);
      }
      block.dataset.dimA = JSON.stringify([r1(fromA[0] + dx), r1(fromA[1] + dy)]);
      block.dataset.dimB = JSON.stringify([r1(fromB[0] + dx), r1(fromB[1] + dy)]);
      const st = window.annotPropsFromDataset?.(block);
      if (st) window.annotRedrawDim?.(block, st);
      window.annotRefreshHandles?.(block);
    };
    const onUp = () => {
      document.removeEventListener('mousemove', onMove, true);
      document.removeEventListener('mouseup',   onUp,   true);
      if (dragging) {
        window.pushHistory?.('치수선 이동');
        window.scheduleAutoSave?.();
      }
    };
    document.addEventListener('mousemove', onMove, true);
    document.addEventListener('mouseup',   onUp,   true);
  }

  window.bindAnnotationSelect = bindAnnotationSelect;

  // ── 라벨 편집 진입 (★1013t2C6 — 한 벌: 더블클릭 · 펜으로 만든 직후 둘 다 여기로) ──────────
  /* 키 규약 = 스텝·카드 블럭과 같다(js/blocks/step-block.js · canvas-block.js):
       Enter / ⇧Enter = 줄바꿈 · ⌘/Ctrl+Enter · Esc · 바깥 클릭(blur) = 마침.
     ⛔한글 조합 중 Enter(isComposing · keyCode 229)는 조합 확정이다 — 건드리지 않는다(그래프 라벨과 같은 가드).
     확정 = innerText → annotNormalizeText → textContent 로 다시 쓰기(<br> 잔재 0) → 바뀌었으면 끝 표본.
     히스토리: 들어갈 때 체크포인트(앞) + 바뀌었으면 '어노테이션 글'(끝) — 편집 한 번 = ⌘Z 한 걸음(그래프 라벨 꼴). */
  function annotBeginLabelEdit(block, label) {
    if (!block || !label) return;
    if (label.getAttribute('contenteditable') === 'true') return;   // 이미 편집 중
    window.ensureHistoryCheckpoint?.('어노테이션 글 편집 전');
    const before = block.dataset.text || '';
    /* ★1017t1h3 — 편집 «전» 부분 서식도 기억한다(line-host `beforeHtml` · 그리드 `_gridBeforeHtml` 꼴).
       ⛔평문만 견주면 «글자는 그대로, 서식만 바뀐» 커밋(⌘B 만 눌렀다 · 고른 글자만 색을 바꿨다)을
         «안 바뀌었다»로 읽어 ★그 서식이 ⌘Z 표본에 안 들어간다. */
    const beforeHtml = block.dataset.labelHtml || '';
    label.setAttribute('contenteditable', 'true');
    let done = false;
    const onKey = (ev) => {
      if (ev.isComposing || ev.keyCode === 229) return;
      if (ev.key === 'Enter') {
        ev.preventDefault();
        ev.stopPropagation();
        if (ev.metaKey || ev.ctrlKey) { label.blur(); return; }
        document.execCommand('insertText', false, '\n');
      } else if (ev.key === 'Escape') {
        ev.stopPropagation();
        label.blur();
      }
    };
    // 붙여넣기는 평문만(line-host 꼴) — 서식·<div> 가 라벨에 들어오지 않게
    const onPaste = (ev) => {
      ev.preventDefault();
      const t = ev.clipboardData?.getData('text/plain') || '';
      if (t) document.execCommand('insertText', false, t);
    };
    /* ★FIX5 1017t1h2 · 1017t1h3 — 편집 중 라벨 «안»에서 누른 누름의 click 은 ★라벨 것이다(캐럿 놓기 · 글자 끌어 고르기).
       ⛔옛 판: 위 라벨 click 캡처가 편집 중이면 그냥 return ⇒ click 이 섹션 click(editor.js selectSectionWithModifier)으로
         거품 올라가 deselectAll 이 어노테이션 선택·손잡이·패널을 걷었다
         (실측 ca702d40: 끌어 고른 mouseup 순간 selected false · 크기·색 칸 사라짐 / 줄 넣을 자리를 눌러도 같은 일).
       ★끌기가 라벨 밖에서 끝나면 click 표적이 라벨의 «조상»(섹션·캔버스)이 된다 ⇒ 라벨 click 만 막아서는 모자란다.
       ⇒ mouseup 뒤 click 한 번을 window 캡처에서 삼킨다(라벨 손잡이·핸들 끌기 onUp 의 eat 와 같은 꼴). 편집 밖에선 이 리스너가 없다. */
    /* ★검수 F1 — 걸어 둔 mouseup 은 ★들고 있다가 finish 에서 같이 뗀다.
       ⛔안 떼면 mouseup 을 잃은 누름(창 밖에서 놓음 · 합성 mousedown)이 편집이 끝난 «뒤»의 ★첫 진짜 클릭을 삼킨다
         (검수 탐침 C4b: 라벨 mousedown 만 → Esc → 펜 단추 첫 클릭이 안 먹었다). */
    let pendingUp = null;
    const dropPendingUp = () => {
      if (pendingUp) document.removeEventListener('mouseup', pendingUp, true);
      pendingUp = null;
    };
    const onDown = (ev) => {
      if (ev.button !== 0) return;
      dropPendingUp();
      const onUp = () => {
        dropPendingUp();
        window.swallowNextClick({ preventDefault: false });   // 220 — 옛 꼴 그대로 stopPropagation 만
      };
      pendingUp = onUp;
      document.addEventListener('mouseup', onUp, true);
    };
    const finish = () => {
      if (done) return;
      done = true;
      label.removeEventListener('keydown', onKey);
      label.removeEventListener('paste',   onPaste);
      label.removeEventListener('blur',    finish);
      label.removeEventListener('mousedown', onDown);
      dropPendingUp();   // ★검수 F1
      const raw = label.innerText ?? label.textContent ?? '';
      /* ★1017t1h3 — 부분 서식을 ★같이 싣는다(line-host lnBeginEdit finish 와 ★같은 규약).
         ★읽기는 contenteditable 을 ★끄기 «전»에 — 끄고 나면 브라우저가 편집 잔재를 ★정리할 수 있다.
         ★`annotReadLabelHtml` = 블럭 경계 펴기 ＋ 공용 sanitize(ANNOT_RICH_TEXT_OPTS) ★한 벌. */
      const html = window.annotReadLabelHtml(label);
      label.setAttribute('contenteditable', 'false');
      const val = window.annotNormalizeText(raw) || (window.ANNOT_DEFAULTS?.text || '텍스트');
      /* ★서식이 ★실제로 있을 때만 싣는다 — 없으면 '' ⇒ 키를 ★지워 ★평문 경로로 돌아간다(스티커 textHtml 규약).
         ⇒ ★서식을 ★전부 지우면(⌘B 두 번) ★키가 ★사라져 ★옛 저장본과 ★같은 꼴이 된다. */
      const nextHtml = window.annotLabelHtmlToStore(html);
      if (nextHtml) label.innerHTML = nextHtml;
      else label.textContent = val;      // ★평문 갈래는 ★예전 그대로(<br> 잔재 0)
      block.dataset.text = val;
      if (nextHtml) block.dataset.labelHtml = nextHtml;
      else delete block.dataset.labelHtml;
      if (val !== before || nextHtml !== beforeHtml) window.pushHistory?.('어노테이션 글');
      _placeLabelBoxHandles(block);   // ★1013t2C6 — 글이 바뀌면 상자 크기도 바뀐다
      window.scheduleAutoSave?.();
    };
    label.addEventListener('keydown', onKey);
    label.addEventListener('paste',   onPaste);
    label.addEventListener('blur',    finish);
    label.addEventListener('mousedown', onDown);
    setTimeout(() => {
      label.focus();
      try {
        const range = document.createRange();
        range.selectNodeContents(label);
        const sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(range);
      } catch (_) {}
    }, 0);
  }
  window.annotBeginLabelEdit = annotBeginLabelEdit;

  /* ── ★f5(1020t2f5 · 현빈 261026 답) 어노테이션 ⌘] / ⌘[ 레이어 순서 ─────────────────────────────
   *   현빈 원문: 「ant_ts0he_qqnwl1p ⌘] 했는데 레이어 순서가 안 바뀌고 zmb_wuy8kv 아래」 · 261026 답: ⑴ 주석이 확대블럭 위로 갈 수 있게
   *     (z 조절 허용) ⑵ ⌘[ / ⌘] 로 순서 조절. ⇒ 지디 갈래 ㉡(그 주석 하나만 · ⌘] 로).
   *   ★잰 층(S3 · 현빈 사본 ×3): 주석·확대블럭은 같은 섹션의 형제 · 주석 z 50(css .annotation-block) · 확대 z 60(.zoom-block) ⇒ 그림 위는
   *     z 가 정한다(DOM 순서 무관) — 선례(스티커·그라데이션 «같은 z 끼리만 DOM 앞뒤»)로는 층을 못 넘는다.
   *   ★꼴: 섹션 직계 «블럭»(id 가 있는 positioned 형제 — 섹션 UI 인 hitzone·toolbar 는 id 없음)을 (z, 문서 순서)로 늘어놓고
   *     ⌘] = 바로 위 블럭의 z 를 받고 그 «뒤»에 놓는다(같은 z · 문서 뒤 = 위) / ⌘[ = 바로 아래 블럭의 z 를 받고 그 «앞»에.
   *     블럭별 z 는 인라인 style.zIndex — 선례 js/blocks/buzz-frame.js:268·:390(카드마다 row.style.zIndex · 저장본에 실림).
   *     클래스 기본(50)과 같아지면 인라인을 걷는다(옛 바이트로).
   *   ★키 받기 = 스티커(sticker-select.js:1024)·그라데이션(gradient-select.js:448)의 capture 꼴 그대로 · 이력 이름도 그 글자 그대로.
   *   ⛔editor.js ⌘[/⌘] 갈래에 한 줄을 넣지 않았다 — W1(갈래 머리→moveSelectedBlocks 400자 창)이 351/354 → 425/430 으로 넘는다(S3 실측).
   *   ⛔SECTION_BLOCK_TYPE_SEL 에 .annotation-block 을 더하지 않는다(정본 · 파생 명부 여럿 — 단위 검사가 값 문자열로 잠근다). */
  const _ANNOT_DEFAULT_Z = () => { const t = document.createElement('div'); t.className = 'annotation-block'; t.style.display = 'none'; document.body.appendChild(t);   /* ⛔#canvas 에 붙이지 않는다 — 캔버스 변화 관찰(자동저장)이 깨어난다 · 규칙은 전역 .annotation-block */ const z = parseInt(getComputedStyle(t).zIndex, 10); t.remove(); return Number.isFinite(z) ? z : 50; };
  function annotLayerOrder(direction) {
    const sel = [...document.querySelectorAll('.section-block > .annotation-block.selected')];
    if (!sel.length) return false;
    const sec = sel[0].parentElement;
    if (sel.length > 1 || !sel.every((a) => a.parentElement === sec)) return true;   // 여럿·섞임은 키만 먹고 아무것도 안 한다(스티커 선례와 같은 꼴)
    const a = sel[0];
    const zOf = (el) => { const z = parseInt(getComputedStyle(el).zIndex, 10); return Number.isFinite(z) ? z : 0; };
    const stack = [...sec.children].filter((c) => c.id && getComputedStyle(c).position !== 'static')
      .map((el, i) => ({ el, z: zOf(el), i })).sort((p, q) => p.z - q.z || p.i - q.i).map((x) => x.el);
    const k = stack.indexOf(a);
    const nb = direction === 'down' ? stack[k + 1] : stack[k - 1];
    if (!nb) return true;                                                // 이미 맨 위/맨 아래 — 키는 가져간다
    window.ensureHistoryCheckpoint?.('이동 전');
    const z = zOf(nb);
    if (z === _ANNOT_DEFAULT_Z()) a.style.removeProperty('z-index'); else a.style.zIndex = String(z);
    if (direction === 'down') nb.after(a); else nb.before(a);
    window.pushHistory?.(direction === 'up' ? '뒤로 보내기' : '앞으로 가져오기');
    window.buildLayerPanel?.();
    a.classList.add('selected');
    window.scheduleAutoSave?.();
    return true;
  }
  window.annotLayerOrder = annotLayerOrder;
  document.addEventListener('keydown', (e) => {
    if (!(e.metaKey || e.ctrlKey) || e.altKey || (e.code !== 'BracketLeft' && e.code !== 'BracketRight')) return;
    const t = e.target;
    if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)) return;
    if (typeof window._scratchHasSelection === 'function' && window._scratchHasSelection()) return;
    if (!annotLayerOrder(e.code === 'BracketLeft' ? 'up' : 'down')) return;
    e.preventDefault(); e.stopImmediatePropagation();
  }, true);
})();

/* shape-quad.js — 모양 바꾸기(꼭짓점 편집) · 에셋·사각형 도형(331행 · 현빈 GO · 지디 · 시안 design/0915 c21d554fe design/proposals-0916/a-key-quad)
 *
 * 들어감 = 블럭 우클릭 «모양 바꾸기(꼭짓점 편집)»(block-factory.js openMenu · 단축키 0)
 * 편집 = 몸(에셋 = 블럭 · 도형 = .shape-block) 네 꼭짓점 손잡이(#ss-handles-overlay) 끌기 → 몸 clip-path polygon(상자 % 네 점) · ⇧ = 한 축 · 상자 밖 0
 * 끝 = Esc · 몸·패널 밖 누름(캔버스 빈 곳 포함) · 우측패널 «완료» — 모양은 남음 · «사각형으로 되돌리기» = clip-path 걷음
 * 사변형이면 모서리 둥글기 칸 막힘(흐림 + 까닭) · 자석 없음(시안)
 * ⛔새 저장 키 0 — 모양 = 몸의 인라인 clip-path 한 자리(저장·⌘Z 가 HTML 그대로 실어 나름) · 끌기 = 양쪽 끝 이력(beginDragHistory + onUp pushHistory)
 */
(function () {
  const RQ = [[0, 0], [100, 0], [100, 100], [0, 100]];   // nw ne se sw (상자 %)
  const DIRS = ['nw', 'ne', 'se', 'sw'];
  const RADIUS_WHY = '사변형에는 모서리 둥글기를 못 넣어요 — 사각형으로 되돌리면 다시 켜져요';
  let cur = null, raf = 0;   // cur = 편집 중인 몸

  /* 그려지는 몸 — 에셋 = 블럭 · 사각형 도형 = .shape-block(래퍼 프레임으로 와도) · 그 밖 null */
  function target(b) {
    if (!b?.classList) return null;
    if (b.classList.contains('asset-block')) return b;
    if (b.matches('.shape-block[data-shape-type="rectangle"]')) return b;
    if (window.ShapeFrame?.isShapeFrame(b)) return b.querySelector(':scope > .shape-block[data-shape-type="rectangle"]');   // 래퍼 판정 = 집안 정본(shape-frame.js)
    return null;
  }
  const ROT_WHY = '돌린 블럭은 아직 모양을 못 바꿔요';
  /* 돌린 몸(에셋 dataset.rotation · 도형 dataset.shapeRotation · 래퍼 프레임 dataset.rotation) = 메뉴 흐림 — 꼭짓점 셈이 둘러싼 상자 기준이라(지디 판 · 샤샤 #10) */
  const rotated = (el) => [el.dataset.rotation, el.dataset.shapeRotation, el.classList.contains('shape-block') ? el.parentElement?.dataset.rotation : 0].some((v) => (parseFloat(v) || 0) % 360 !== 0);
  function quadOf(el) {
    const m = /^polygon\((.*)\)$/.exec(el?.style.clipPath || '');
    if (!m) return null;
    const q = [...m[1].matchAll(/(-?[\d.]+)%\s+(-?[\d.]+)%/g)].map((p) => [+p[1], +p[2]]);
    return q.length === 4 ? q : null;
  }
  function setQuad(el, q) {
    if (!q || JSON.stringify(q) === JSON.stringify(RQ)) el.style.removeProperty('clip-path');
    else el.style.clipPath = `polygon(${q.map(([x, y]) => `${+x.toFixed(2)}% ${+y.toFixed(2)}%`).join(', ')})`;
  }
  const rerender = (el) => (el.classList.contains('shape-block') ? window.showShapeProperties : window.showAssetProperties)?.(el);

  function vertices() {
    const ov = document.getElementById('ss-handles-overlay');
    if (!cur || !ov) return;
    if (!cur.isConnected) { exit(); return; }   // ⌘Z 등으로 몸이 갈림 = 편집 끝
    const r = cur.getBoundingClientRect(), q = quadOf(cur) || RQ;
    DIRS.forEach((d, i) => {
      let h = ov.querySelector(`.shape-quad-vertex[data-i="${i}"]`);
      if (!h) {
        h = document.createElement('div'); h.className = `shape-quad-vertex ${d}`; h.dataset.i = i; h.title = '꼭짓점 끌기 · ⇧ = 한 축';
        h.addEventListener('mousedown', (e) => drag(e, i)); ov.appendChild(h);
      }
      const w = h.offsetWidth;
      h.style.left = (r.left + (q[i][0] / 100) * r.width - w / 2) + 'px';
      h.style.top = (r.top + (q[i][1] / 100) * r.height - w / 2) + 'px';
    });
    raf = requestAnimationFrame(vertices);   // 스크롤·줌·크기 바뀜마다 따라감(다른 손잡이와 같은 rAF 꼴)
  }
  function drag(e, i) {
    if (e.button !== 0 || !cur) return;
    e.preventDefault(); e.stopPropagation();
    const el = cur, r = el.getBoundingClientRect(), k = r.width / (el.offsetWidth || r.width) || 1;   // k = 화면/캔버스 배율
    const q = (quadOf(el) || RQ).map((p) => p.slice()), s0 = q[i].slice(), x0 = e.clientX, y0 = e.clientY;
    const _hist = window.beginDragHistory?.('모양 꼭짓점');
    let moved = false;
    const mv = (ev) => {
      let dx = ev.clientX - x0, dy = ev.clientY - y0;
      if (ev.shiftKey) { if (Math.abs(dx) > Math.abs(dy)) dy = 0; else dx = 0; }
      _hist?.arm(dx / k, dy / k);
      moved = moved || dx !== 0 || dy !== 0;
      q[i] = [Math.min(100, Math.max(0, s0[0] + (dx / r.width) * 100)), Math.min(100, Math.max(0, s0[1] + (dy / r.height) * 100))];
      setQuad(el, q);
    };
    const up = () => {
      document.removeEventListener('mousemove', mv); document.removeEventListener('mouseup', up);
      if (moved) window.pushHistory?.('모양 꼭짓점');
      rerender(el);
    };
    document.addEventListener('mousemove', mv); document.addEventListener('mouseup', up);
  }

  function enter(block) {
    const el = target(block);
    if (!el || rotated(el)) return;
    if (cur && cur !== el) exit();
    cur = el;
    document.body.classList.add('shape-quad-on');
    rerender(el);
    cancelAnimationFrame(raf); vertices();
  }
  function exit() {
    const el = cur;
    cur = null; cancelAnimationFrame(raf);
    document.body.classList.remove('shape-quad-on');
    document.querySelectorAll('#ss-handles-overlay .shape-quad-vertex').forEach((h) => h.remove());
    if (el?.isConnected) rerender(el);
  }

  /* 패널 — 에셋·도형 패널 끝에서 부름: 편집 중이거나 사변형이면 Appearance 앞에 상태 줄 · 사변형이면 둥글기 칸 막힘 */
  function panel(block) {
    const el = target(block), rp = document.getElementById('panel-right');
    if (!el || !rp) return;
    const editing = cur === el, quad = !!quadOf(el);
    if (!editing && !quad) return;
    const row = document.createElement('div');
    row.className = 'prop-section'; row.dataset.shapeQuad = editing ? 'editing' : 'quad';
    row.innerHTML = `<span class="prop-field-label">${editing ? '모양 편집 중 · Esc 로 끝' : '사변형'}</span><div class="prop-row">${editing ? '<button type="button" class="prop-action-btn" data-shape-quad-done>완료</button>' : ''}<button type="button" class="prop-action-btn secondary" data-shape-quad-reset>사각형으로 되돌리기</button></div>`;
    const app = rp.querySelector('[data-sec="appearance"]');
    if (app) app.before(row); else rp.appendChild(row);
    row.querySelector('[data-shape-quad-done]')?.addEventListener('click', exit);
    row.querySelector('[data-shape-quad-reset]')?.addEventListener('click', () => {
      window.ensureHistoryCheckpoint?.('사각형으로 되돌리기 전'); setQuad(el, null); window.pushHistory?.('사각형으로 되돌리기');   // 패널 단추 꼴(전 체크포인트 → 바꿈 → push)
      if (cur === el) exit(); else rerender(el);
    });
    if (quad) rp.querySelectorAll('#asset-r-number, #shape-radius-number, [id$="-corners"]').forEach((e) => { e.disabled = true; e.title = RADIUS_WHY; });
  }

  /* 끝 — Esc(편집 중이면 여기서 소진 · 고름은 그대로) · 몸·손잡이·패널·메뉴 밖 누름 */
  window.addEventListener('keydown', (e) => {
    if (!cur || e.key !== 'Escape') return;
    e.preventDefault(); e.stopImmediatePropagation(); exit();
  }, true);
  document.addEventListener('mousedown', (e) => {
    if (!cur || cur.contains(e.target) || e.target.closest?.('.shape-quad-vertex, #panel-right, #block-context-menu')) return;
    exit();
  }, true);

  window.shapeQuadTarget = target;
  window.shapeQuadBlockedWhy = (b) => { const el = target(b); return el && rotated(el) ? ROT_WHY : ''; };   // 메뉴 흐림 까닭(빈 = 산 줄)
  window.shapeQuadEnter = enter;
  window.shapeQuadExit = exit;
  window.shapeQuadPanel = panel;
  window.shapeQuadOf = (b) => quadOf(target(b));
})();

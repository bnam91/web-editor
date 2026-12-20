// table-cell-img.js — 0.9.14 표 통일 S6 «칸 그림»(PLAN S6 · 시안 v3 .bu-cellimg).
//   그림 행(tr[data-row-img])의 칸 단위 짝: td[data-cell-img="true"] > div.tbl-img-cell(같은 체커 CSS) + 그 칸 글(그림 위 · 글 아래).
//   값 = 그 div 인라인 background-image/position/size · height(없으면 정사각 aspect-ratio). 원형 = .tbl-img-round.
//   입구: 칸 패널 «그림 넣기» · 우클릭 «칸 그림 넣기». 편집: 고른 칸의 그림 끌기 = 위치 · 휠 = 확대 · 아래 변 끌기 = 높이.
//   그림 행은 손 0(옛 저장본 무변) · 칸 그림 없는 표 = 바이트 무변.
(function () {
  'use strict';
  const EDGE = 8;   // 아래 변 잡는 폭(화면 px)
  const imgOf = (td) => td && td.querySelector(':scope > .tbl-img-cell');
  const selTds = (block) => [...block.querySelectorAll('.tb-table tbody td.cell-selected')].filter((t) => t.closest('tr')?.dataset.rowImg !== 'true');
  const refresh = (block) => { if (block.classList.contains('selected')) window.showTableProperties?.(block); };

  function setImg(block, src, picked) {
    const tds = picked ? (block.isConnected ? picked.filter((td) => td.isConnected && block.contains(td)) : []) : selTds(block);   // #20 — 고르는 사이 표·칸이 지워지면 떨어진 노드에 안 씀(기록 0)
    if (!tds.length || !src) return false;
    tds.forEach((td) => {
      let d = imgOf(td);
      if (!d) {
        d = document.createElement('div');
        d.className = 'tbl-img-cell';
        d.setAttribute('contenteditable', 'false');
        d.style.cssText = 'aspect-ratio:1/1;width:100%;position:relative;';
        td.insertBefore(d, td.firstChild);
        td.dataset.cellImg = 'true';
        delete td.dataset.isPlaceholder;   // 그림이 들어간 칸은 안내 글 칸이 아니다
      }
      d.style.backgroundImage = `url(${src})`;
      d.style.backgroundSize = 'cover';
      d.style.backgroundPosition = '50% 50%';
    });
    window.pushHistory?.('칸 그림');
    window.scheduleAutoSave?.();
    refresh(block);
    return true;
  }
  window.tblCellImgSet = setImg;
  window.tblCellImgPick = (block) => {
    const tds = selTds(block);
    if (!tds.length) { window.showToast?.('그림 넣을 칸을 고르세요'); return; }
    window.grdPickImageFile?.((src) => setImg(block, src, tds));   // #20 — 누를 때 칸 = 넣을 칸
  };
  window.tblCellImgRemove = (block) => {
    const tds = selTds(block).filter(imgOf);
    if (!tds.length) return;
    tds.forEach((td) => { imgOf(td).remove(); delete td.dataset.cellImg; });
    window.pushHistory?.('칸 그림 빼기');
    window.scheduleAutoSave?.();
    refresh(block);
  };
  // 칸 글 쓰기(붙여넣기·병합) — 칸 그림은 남긴다
  window.tblSetCellText = (td, text) => {
    const d = imgOf(td);
    td.textContent = text;
    if (d) td.insertBefore(d, td.firstChild);
  };

  const scaleOf = () => (window.currentZoom || 100) / 100;
  const pct = (v, def) => { const n = parseFloat(v); return Number.isFinite(n) ? n : def; };

  // table-cell-select.js mousedown 이 «이미 골라진 칸의 그림» 위에서 부른다
  window.tblCellImgGesture = function (e, td) {
    const d = imgOf(td); if (!d) return false;
    e.preventDefault(); e.stopPropagation();
    const r = d.getBoundingClientRect();
    const block = td.closest('.table-block');
    const restore = window.suppressAncestorDrag?.(block) || (() => {});
    const resize = r.bottom - e.clientY <= EDGE;
    const sx = e.clientX, sy = e.clientY, h0 = r.height / scaleOf();
    const [px0, py0] = (d.style.backgroundPosition || '50% 50%').split(' ').map((v) => pct(v, 50));
    const hist = window.beginDragHistory?.(resize ? '칸 그림 높이' : '칸 그림 위치');
    let moved = false;
    const onMove = (ev) => {
      const dx = (ev.clientX - sx) / scaleOf(), dy = (ev.clientY - sy) / scaleOf();
      if (!dx && !dy) return;
      hist?.arm(dx, dy); moved = true;
      if (resize) { d.style.aspectRatio = ''; d.style.height = `${Math.max(16, Math.round(h0 + dy))}px`; return; }
      const w = r.width / scaleOf() || 1, h = r.height / scaleOf() || 1;
      const nx = Math.max(0, Math.min(100, px0 - (dx / w) * 100)), ny = Math.max(0, Math.min(100, py0 - (dy / h) * 100));
      d.style.backgroundPosition = `${nx.toFixed(1)}% ${ny.toFixed(1)}%`;
    };
    const onUp = () => {
      document.removeEventListener('mousemove', onMove, true);
      document.removeEventListener('mouseup', onUp, true);
      restore();
      window.swallowNextClick?.({ on: document });
      if (moved) { window.pushHistory?.(resize ? '칸 그림 높이' : '칸 그림 위치'); window.scheduleAutoSave?.(); }
    };
    document.addEventListener('mousemove', onMove, true);
    document.addEventListener('mouseup', onUp, true);
    return true;
  };

  // 휠 = 확대(100~300%) · 고른 칸의 그림 위에서만. 히스토리는 휠이 멎은 뒤 한 번(push-after).
  //   shortcut: 100% = «칸 폭에 맞춤»(cover 와 조금 다름) — 처음 휠에서 cover → 100% 로 바뀐다. 그림 실비율 셈이 필요해지면 naturalWidth 로.
  let wheelT = 0;
  document.addEventListener('wheel', (e) => {
    const d = e.target.closest && e.target.closest('.table-block.selected .tb-table tbody td.cell-selected[data-cell-img="true"] > .tbl-img-cell');   // 표 리뷰 1차 ③ — 칸 그림만(옛 «그림 행» 자리표시 = 손 0)
    if (!d) return;
    e.preventDefault();
    e.stopPropagation();   // ⓔ(QA 261125) — #canvas-wrap 트랙패드 팬이 같이 돌면 첫 틱에 그림이 마우스 밑을 벗어나 뒤 틱을 못 맞힌다(비교·카드 휠과 같게)
    const was = d.style.backgroundSize || 'cover';
    const cur = was === 'cover' ? 100 : pct(was, 100);
    const next = Math.min(300, cur + (e.deltaY < 0 ? 10 : -10));
    const val = next <= 100 ? 'cover' : `${next}%`;   // ③ — 100 이하 = cover(첫 축소 틱에 cover→100% 로 틈이 나던 것)
    if (val === was) return;   // 바뀐 게 없으면 기록·자동저장도 없음
    d.style.backgroundSize = val;
    clearTimeout(wheelT);
    wheelT = setTimeout(() => { window.pushHistory?.('칸 그림 확대'); window.scheduleAutoSave?.(); }, 250);
  }, { passive: false, capture: true });
})();

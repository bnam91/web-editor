/* frame-grid Figma 재현 장면(GRID-FRAME-MODE P2) — 개발자 도구 콘솔에 «통째로» 붙여 넣는다(이 가지 판 앱 · 섹션 하나를 고른 상태).
 * 만드는 것(같은 섹션에 그리드 넷 · 위에서 아래로):
 *   A  3열(1:2:1) × 2행(auto · 최소 120px) · 열 간격 16 · 행 간격 24 · 가운데 열 칸이 2행을 합침 · 칸마다 다른 배경 + 글자 «칸 r·c» · 칸 여백 12   (③ 그대로)
 *   B  칸 선 켬 · 간격 16 — 3×2 · 칸 테두리 1px #9ca3af · 열/행 사이 줄 2px #2563eb(간격 가운데) · 바깥 선 2px #111111 네 변   (D4)
 *   C  칸 선 켬 · 간격 0  — 3×2 · 칸 테두리 2px #ef4444 (맞닿은 변 한 줄)                                                 (D4)
 *   D  칸 배경 이미지 — 2×1 · 왼 칸 = 4px 바둑판 그림(이 스니펫이 만든 data URL) · 오른 칸 = 배경 없음                        (⑷)
 * 반환: [A, B, C, D] 호스트 id. ⛔현빈 실제 프로젝트에서 돌리지 말 것 — 새 프로젝트/빈 섹션에서. 되돌리기 한 번 = 장면 통째. */
(() => {
  const sec0 = document.querySelector('.section-block.selected');
  if (!sec0) throw new Error('섹션을 먼저 고르세요');
  const put = (k, text) => { window.deselectAll(); window.selectSection(sec0); window._activeFrame = k; window.addTextBlock('body', { content: text }); };
  const make = (o) => { window.deselectAll(); window.selectSection(sec0); window._activeFrame = null; const id = window.addFrameGrid(o); return document.getElementById(id); };
  // A
  const BG = { '0,0': '#dfe8f5', '0,1': '#fde2c8', '0,2': '#d7f0dc', '1,0': '#f3d6f0', '1,2': '#e9e9e9' };
  const a = make({ cols: [1, 2, 1], rows: ['auto', 120], colGap: 16, rowGap: 24, merges: [{ r: 0, c: 1, rs: 2, cs: 1 }], cellPad: 12 });
  [...a.children].forEach((k) => { const key = `${k.dataset.gr},${k.dataset.gc}`; k.dataset.bg = BG[key]; k.style.background = BG[key]; put(k, `칸 ${+k.dataset.gr + 1}·${+k.dataset.gc + 1}`); });
  // B · C
  const b = make({ cols: 3, rows: 2, colGap: 16, rowGap: 16, cellPad: 12 });
  [...b.children].forEach((k) => put(k, `B ${+k.dataset.gr + 1}·${+k.dataset.gc + 1}`));
  window.frameGridSetLines(b, { box: { w: 1, color: '#9ca3af' }, col: { on: true, w: 2, color: '#2563eb' }, row: { on: true, w: 2, color: '#2563eb' }, outer: { w: 2, color: '#111111', sides: [true, true, true, true] } });
  const c = make({ cols: 3, rows: 2, colGap: 0, rowGap: 0, cellPad: 12 });
  window.frameGridSetGap(c, 'col', 0); window.frameGridSetGap(c, 'row', 0);
  [...c.children].forEach((k) => put(k, `C ${+k.dataset.gr + 1}·${+k.dataset.gc + 1}`));
  window.frameGridSetLines(c, { box: { w: 2, color: '#ef4444' } });
  // D — 칸 배경 이미지(패널 «이미지 선택»과 같은 쓰기: style + data-bg-img)
  const d = make({ cols: 2, rows: 1, colGap: 16, rowGap: 0, cellPad: 12 });
  const cv = document.createElement('canvas'); cv.width = cv.height = 8; const x = cv.getContext('2d');
  x.fillStyle = '#111827'; x.fillRect(0, 0, 8, 8); x.fillStyle = '#fbbf24'; x.fillRect(0, 0, 4, 4); x.fillRect(4, 4, 4, 4);
  const k0 = d.children[0], src = cv.toDataURL('image/png');
  k0.dataset.bgImg = src; k0.style.backgroundImage = `url('${src}')`; k0.style.backgroundSize = window.frameBgSize ? window.frameBgSize(k0) : 'cover'; k0.style.backgroundPosition = 'center';
  [...d.children].forEach((k, i) => { const g = document.createElement('div'); g.className = 'gap-block'; g.dataset.type = 'gap'; g.style.height = '80px'; k.appendChild(g); put(k, i ? 'D 배경 없음' : 'D 배경 그림'); });
  window.deselectAll(); window._activeFrame = null; window.pushHistory?.('그리드 재현 장면');
  return [a.id, b.id, c.id, d.id];
})();

/* frame-grid Figma 재현 장면(GRID-FRAME-MODE P2 ③) — 개발자 도구 콘솔에 «통째로» 붙여 넣는다(이 가지 판 앱 · 섹션 하나를 고른 상태).
 * 만드는 것: 3열(1:2:1) × 2행(auto · 최소 120px) · 열 간격 16 · 행 간격 24 · 가운데 열 칸이 2행을 합침 · 칸마다 다른 배경 + 글자 «칸 r·c» · 칸 여백 12
 * 반환: 호스트 id. ⛔현빈 실제 프로젝트에서 돌리지 말 것 — 새 프로젝트/빈 섹션에서. */
(() => {
  const BG = { '0,0': '#dfe8f5', '0,1': '#fde2c8', '0,2': '#d7f0dc', '1,0': '#f3d6f0', '1,2': '#e9e9e9' };
  const id = window.addFrameGrid({ cols: [1, 2, 1], rows: ['auto', 120], colGap: 16, rowGap: 24, merges: [{ r: 0, c: 1, rs: 2, cs: 1 }], cellPad: 12 });
  if (!id) throw new Error('섹션을 먼저 고르세요');
  const h = document.getElementById(id);
  const sec = h.closest('.section-block');
  [...h.children].forEach((k) => {
    const key = `${k.dataset.gr},${k.dataset.gc}`;
    k.dataset.bg = BG[key]; k.style.background = BG[key];
    window.deselectAll(); window.selectSection(sec); window._activeFrame = k;
    window.addTextBlock('body', { content: `칸 ${+k.dataset.gr + 1}·${+k.dataset.gc + 1}` });
  });
  window.deselectAll(); window._activeFrame = null; window.pushHistory?.('그리드 재현 장면');
  return id;
})();

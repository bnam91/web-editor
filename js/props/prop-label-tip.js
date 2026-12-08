/* 우측 패널 잘린 라벨 이름표(123 ④ · 탑 261126) — .prop-label 은 --ui-form-label-w 고정폭 + 말줄임이라 긴 말이 «…»로 잘린다.
 * ⛔칸 폭은 안 바꾼다(그 고정폭이 패널 세로 정렬이고 좌표 spec 이 많다) ⇒ 잘린 «그 순간»에만 title 을 건다.
 * 꼴 = 레이어 패널 installLayerNameTooltips 와 같다: 패널은 innerHTML 로 통째 갈리므로 패널 자신에 mouseover 한 번 · 그때 잰다.
 * ⛔손으로 단 title(옛 툴팁 5개)은 안 건드린다 — 우리가 건 것만 걷는다(_lblTip). */
function syncPropLabelTip(el) {
  const full = (el.textContent || '').trim();
  const clipped = el.scrollWidth > el.clientWidth + 1;   // +1 = 소수점 폭 반올림 여유
  if (el.hasAttribute('title') && !el._lblTip) return;
  if (clipped && full) { el.setAttribute('title', full); el._lblTip = true; }
  else if (el._lblTip) { el.removeAttribute('title'); el._lblTip = false; }
}

function install() {
  const panel = document.getElementById('panel-right');
  if (!panel || panel._lblTipBound) return;
  panel._lblTipBound = true;
  panel.addEventListener('mouseover', e => {
    const el = e.target && e.target.closest && e.target.closest('.prop-label');
    if (el && panel.contains(el)) syncPropLabelTip(el);
  });
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', install, { once: true });
else install();

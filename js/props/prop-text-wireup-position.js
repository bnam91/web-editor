import { wireRotRow } from './_helpers.js';
import { wireLayoutSection } from './_layout-section.js';   // 표준 Layout(C3)
import { wirePositionSection as wirePositionPart } from './_position-section.js';   // 표준 Position 슬라이드 모드(시트 222)
/* prop-text-wireup-position.js
 * width / X / Y (overlay-tb는 호출하지 않음)
 */

/* 326 덧 — 흐름 안 글의 «자리 상자»(폭을 쥔 요소 = applyW 와 같은 판정: row 래퍼 > 텍스트프레임 > 글 블럭) · 정렬 키 dataset.align 도 이 상자에 */
export function textFlowBoxOf(tb) {
  return tb.closest('.row') || tb.closest('.frame-block[data-text-frame="true"]') || tb;
}
const FLOW_SELF = { left: 'flex-start', center: 'center', right: 'flex-end' };   // 에셋 applyAlign 과 같은 짝(prop-asset.js · block-factory updateAssetBlock)
export function applyTextFlowAlign(tb, a) {
  const box = textFlowBoxOf(tb);
  if (!FLOW_SELF[a]) return;
  box.dataset.align = a;
  box.style.alignSelf = FLOW_SELF[a];
  if (box.classList.contains('row')) box.style.margin = '0';   // row 래퍼 옛 문서 — margin auto 가 align-self 를 이긴다
}

export function wirePositionSection({ tb }) {
  document.querySelectorAll('#panel-right [data-float-align-row="flow-live"] [data-float-align]').forEach((btn) => btn.addEventListener('click', () => {
    applyTextFlowAlign(tb, { l: 'left', c: 'center', r: 'right' }[btn.dataset.floatAlign]);
    btn.parentElement.querySelectorAll('[data-float-align]').forEach((b) => b.classList.toggle('active', b === btn));
    window.pushHistory?.();   // 한 클릭 = ⌘Z 한 칸(에셋 단추와 같은 push-after)
    window.scheduleAutoSave?.();
  }));
  const wNumber = document.getElementById('txt-width-number');
  if (wNumber) {
    const applyW = v => {
      const row = tb.closest('.row');
      const tf  = tb.closest('.frame-block[data-text-frame="true"]');
      if (row) {
        row.style.width     = v + 'px';
        row.style.maxWidth  = '100%';
        row.dataset.width   = v;
        if (row.dataset.align) applyTextFlowAlign(tb, row.dataset.align);   // 326 덧 — 키 있으면 가운데로 덮지 않음
        else { row.style.margin = '0 auto'; row.style.alignSelf = 'center'; }
      } else if (tf) {
        // text-frame이 래퍼인 경우 — text-frame에 width 적용
        tf.style.width    = v + 'px';
        tf.style.maxWidth = '100%';
        tf.dataset.width  = v;
      } else {
        tb.style.width = v + 'px';
        tb.dataset.width = v;
      }
      window.scheduleAutoSave?.();
    };
    /* ★표준 Layout(C3) — 칸·라벨 끌기(#txt-width-number-scrub) = 부품 한 벌(범위 안 즉시 · change 잘라 + 이력 한 번 · 빈 칸 되돌림) · 높이 = 자동이라 사슬 없음 */
    wireLayoutSection({ commit: () => window.pushHistory?.(), w: { numberId: 'txt-width-number', min: 80, max: 860, apply: applyW } });
  }

  window.OverlayFloat?.wireFloatAlign?.({ block: tb });   // 현빈 261123 S1-4② — 떠 있는 글자 정렬 6칸(떠 있지 않으면 무동작)
  const xNumber = document.getElementById('txt-x-number');
  const yNumber = document.getElementById('txt-y-number');
  if (xNumber) {
    xNumber.addEventListener('input', () => {
      const el = tb.closest('.frame-block[data-text-frame="true"]') || tb;
      el.style.left = (parseInt(xNumber.value) || 0) + 'px';
      el.dataset.offsetX = xNumber.value;
      window.scheduleAutoSave?.();
    });
    xNumber.addEventListener('change', () => window.pushHistory?.());
  }
  if (yNumber) {
    yNumber.addEventListener('input', () => {
      const el = tb.closest('.frame-block[data-text-frame="true"]') || tb;
      el.style.top = (parseInt(yNumber.value) || 0) + 'px';
      el.dataset.offsetY = yNumber.value;
      window.scheduleAutoSave?.();
    });
    yNumber.addEventListener('change', () => window.pushHistory?.());
  }

  // 회전 각도 칸 — text-frame(있으면) 또는 tb에 transform: rotate 적용 (Q20 · 슬라이더 없음 · 시안 v10)
  const rotNumber = document.getElementById('txt-rot-number');
  if (rotNumber) {
    const applyRot = (v, typing) => {
      v = Math.min(180, Math.max(-180, v || 0));
      const el = tb.closest('.frame-block[data-text-frame="true"]') || tb;
      window.writeRotation(el, v, { key: 'rotation' });   // 회전 쓰기 한 함수(js/block-flip.js writeRotation · rotate → scale 고정 · QA2 ③)
      if (!typing) rotNumber.value = v;
      window.scheduleAutoSave?.();
    };
    rotNumber.addEventListener('input', () => applyRot(parseInt(rotNumber.value) || 0, true));   // QA2 M4 — 치는 중엔 칸을 다시 안 쓴다(«-30» 을 칠 수 있게) · 끝낼 때(change) 범위로 정규화
    rotNumber.addEventListener('change', () => { applyRot(parseInt(rotNumber.value) || 0); window.pushHistory?.(); });
    /* Q17 — 90° · 좌우 · 상하 반전 · 아이콘 끌기(회전 줄 한 벌 · _helpers.js wireRotRow) */
    wireRotRow({ p: 'txt', numberId: 'txt-rot-number', host: () => tb.closest('.frame-block[data-text-frame="true"]') || tb });
    wirePositionPart({ prefix: 'txt', numberId: 'txt-rot-number', rerender: () => window.showTextProperties?.(tb) });
  }
}

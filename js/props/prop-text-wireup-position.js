import { wireRotRow } from './_helpers.js';
import { wireLayoutSection } from './_layout-section.js';   // 표준 Layout(C3)
import { wirePositionSection as wirePositionPart } from './_position-section.js';   // 표준 Position 슬라이드 모드(시트 222)
/* prop-text-wireup-position.js
 * width / X / Y (overlay-tb는 호출하지 않음)
 */

import { textFlowBoxOf, applyTextFlowAlign, flowBoxFull } from './prop-text-wireup-align.js';   // 326 덧 — 키 쓰는 문 하나(지디 리뷰 1회차)
export { textFlowBoxOf };

export function wirePositionSection({ tb }) {
  document.querySelectorAll('#panel-right [data-float-align-row="flow-live"] [data-float-align]').forEach((btn) => btn.addEventListener('click', () => {
    const dir = { l: 'left', c: 'center', r: 'right' }[btn.dataset.floatAlign];
    /* ★132 실앱채점2(지디 판정) — «눌렀는데 눈에 안 움직임» 셋: ⑧ⓑ 아이콘텍스트 = 한 칸 줄에서 폭 꽉(stretch) → itb 제 정렬 문(applyIconTextAlign · 방향 맞는 축)
       ⑪ⓐ 버블 = 블럭 폭 100% · 몸(.tb-bubble)이 margin 으로 섬 → 몸을 그 쪽으로 · ⑦ 라이너 = 글 프레임(폭 694)이 margin auto 로 가운데 → 그 쪽으로(A1 _alignByMarginIfStuck 같은 길 · 이미 서면·꽉 차면 손 0)
       글 정렬 사슬(«글자 정렬도 같이» · 캡처)은 그대로 먼저 · IAL 0 · 이력 한 칸(아래 push) */
    let moved;
    if (tb.classList.contains('icon-text-block') && window.applyIconTextAlign) { moved = window.applyIconTextAlign(tb, dir); }   // ★132 ⑧ⓑ 다시 — 방향 맞는 축(가로 줄 = justify-content · 세로 쌓기 = align-items + 남은 align-self) · itb 제 정렬 단추와 같은 문
    else {
      moved = applyTextFlowAlign(tb, dir);
      const body = tb.classList.contains('speech-bubble-block') ? tb.querySelector(':scope > .tb-bubble') : textFlowBoxOf(tb);
      if (body && window.alignByMarginIfStuck) { const r0 = body.getBoundingClientRect().left; window.alignByMarginIfStuck(body, dir); moved = moved || body.getBoundingClientRect().left !== r0; }
    }
    if (moved) btn.parentElement.querySelectorAll('[data-float-align]').forEach((b) => b.classList.toggle('active', b === btn));
    /* ★미카사 130(현빈 13547 덧) — 꽉 찬 글 = 자리 0 이어도 사슬(«글자 정렬도 같이» · 캡처라 먼저)이 글 정렬을 바꿨을 수 있다 → 늘 push(무변화면 history.js 가 버림) · 옛: 자리 못 옮기면 return = 글 정렬 바뀜에 이력 0 */
    window.pushHistory?.('부모 기준 정렬');   // 한 클릭 = ⌘Z 한 칸(push-after)
    window.scheduleAutoSave?.();
  }));
  /* #274 — Hug(글에 꽉 맞춤) 켬/끔 · 키 = 블럭 data-hug(없음 = 옛 바이트) · 그림 = CSS(editor-blocks .text-block[data-hug]) · 이력 한 칸(적용 뒤) */
  document.getElementById('txt-ratio')?.addEventListener('click', () => {
    if (tb.dataset.hug === 'true') delete tb.dataset.hug; else tb.dataset.hug = 'true';
    window.pushHistory?.('텍스트 Hug'); window.scheduleAutoSave?.(); window.showTextProperties?.(tb);
  });
  const wNumber = document.getElementById('txt-width-number');
  if (wNumber) {
    const isItb = tb.classList.contains('icon-text-block');
    const drawnBox = isItb ? tb : (tb.closest('.frame-block[data-text-frame="true"]') || tb.closest('.row') || tb);   // 376 — 패널 «전 값» = 그리는 폭(prop-text.js currentW 와 같은 상자)
    /* 376 S4(지디) — 일반 텍스트 «바뀐 것 없음» 비교 기준 = 저장값 data-width(가진 첫 상자: 행 → 글 프레임 → 글) · 없으면 그리는 폭.
       넘친 옛 870 위에 화면 폭 570 을 치면 건너뛰지 않고 씀 · 아이콘 텍스트 = 블럭 data-width(S5). */
    const savedW = () => parseInt([tb.closest('.row'), tb.closest('.frame-block[data-text-frame="true"]'), tb].find((e) => e?.dataset.width)?.dataset.width);
    const readW = () => (isItb ? parseInt(tb.dataset.width) : savedW()) || Math.round(drawnBox.offsetWidth);   // S5(지디) — 아이콘 텍스트도 같은 꼴(블럭 data-width)
    const applyW = v => {
      const row = tb.closest('.row');
      const tf  = tb.closest('.frame-block[data-text-frame="true"]');
      if (isItb) {
        /* 375 ③ — 블럭 폭만(행 폭 그대로) · 흐름이면 행 상한(.icon-text-block max-width:100%)에서 멈춰 쓴 폭 = 그리는 폭 */
        tb.style.width = v + 'px'; tb.dataset.width = v;
        const d = tb.offsetWidth; if (d < v) { tb.style.width = d + 'px'; tb.dataset.width = d; }
      } else {
        const box = row || tf || tb;
        if (row) {
          row.style.width     = v + 'px';
          row.style.maxWidth  = '100%';
          row.style.margin    = '0 auto';
          row.style.alignSelf = 'center';
          row.dataset.width   = v;
        } else if (tf) {
          // text-frame이 래퍼인 경우 — text-frame에 width 적용
          tf.style.width    = v + 'px';
          tf.style.maxWidth = '100%';
          tf.dataset.width  = v;
        } else {
          tb.style.width = v + 'px';
          tb.dataset.width = v;
        }
        /* 376 ㉯(지디) — 375 ③ 아이콘 텍스트와 같은 꼴: 행 상한(max-width:100%)에 깎였으면 쓴 폭 = 그리는 폭(넘친 저장값 0) */
        const d = box.offsetWidth; if (d < v) { box.style.width = d + 'px'; box.dataset.width = d; }
      }
      window.linerFitOnResize?.(tb);   // ★현빈 13540 ⑦ — 폭 칸도 사람 조작 = 손잡이와 같은 길(라이너만 · 이력 push 는 부품 change 가 뒤에서 한 칸)
      window.scheduleAutoSave?.();
    };
    /* ★표준 Layout(C3) — 칸·라벨 끌기(#txt-width-number-scrub) = 부품 한 벌(범위 안 즉시 · change 잘라 + 이력 한 번 · 빈 칸 되돌림) · 높이 = 자동이라 사슬 없음 */
    /* 326-r4 ② — 폭을 확정한 뒤 «꽉 참» 이 뒤집혔으면 패널을 다시 그린다(막힘 ↔ 산 단추 · 끄는 동안엔 안 그림) */
    const refreshFlowRow = () => { const box = textFlowBoxOf(tb), live = !!document.querySelector('#panel-right [data-float-align-row="flow-live"]');
      if (box && getComputedStyle(box).position !== 'absolute' && live === flowBoxFull(box)) window.showTextProperties?.(tb); };
    /* 0.9.16 C 45 — 높이 칸 = 정한 높이(글 틀 data-fixed-h · 손잡이와 같은 키 · min-height 하한)일 때만 산 칸 · Hug(읽기 전용)면 배선 0 */
    const hBox = tb.closest('.frame-block[data-text-frame="true"]') || tb, hNum = document.getElementById('txt-height-number');
    const hAxis = hNum && !hNum.readOnly ? { numberId: 'txt-height-number', min: 20, max: 2000, apply: (v) => { hBox.dataset.fixedH = String(v); hBox.style.minHeight = v + 'px'; window.scheduleAutoSave?.(); }, read: () => Number(hBox.dataset.fixedH) || Math.round(hBox.offsetHeight) } : null;
    wireLayoutSection({ commit: () => window.pushHistory?.(), w: { numberId: 'txt-width-number', min: 80, max: 860, apply: applyW, read: readW }, h: hAxis });   // 375 ③ · 376 «전 값» = 저장값(없으면 그리는 폭)
    wNumber.addEventListener('change', refreshFlowRow);
    wNumber.addEventListener('change', () => { wNumber.value = Math.round(drawnBox.offsetWidth); });   // 375 ③ · 376 — 칸 = 그리는 폭(행 상한에 깎였거나 되돌림 갈래가 저장값을 칸에 써도) · 부품 change «뒤»
  }

  window.OverlayFloat?.wireFloatAlign?.({ block: tb });   // 현빈 261123 S1-4② — 떠 있는 글자 정렬 6칸(떠 있지 않으면 무동작)
  const xNumber = document.getElementById('txt-x-number');
  const yNumber = document.getElementById('txt-y-number');
  if (xNumber) {
    xNumber.addEventListener('input', () => {
      const el = tb.closest('.frame-block[data-text-frame="true"]') || tb;
      el.style.left = (parseInt(xNumber.value) || 0) + 'px';
      el.dataset.offsetX = xNumber.value;
      window._overlaySecClip?.(el);   // 419행 — 떠 있는 글 섹션 밖 크롭도 새 자리로(끌기 길 _applyOverlayPos 와 같은 문 · 떠 있지 않으면 무동작)
      window.scheduleAutoSave?.();
    });
    xNumber.addEventListener('change', () => window.pushHistory?.());
  }
  if (yNumber) {
    yNumber.addEventListener('input', () => {
      const el = tb.closest('.frame-block[data-text-frame="true"]') || tb;
      el.style.top = (parseInt(yNumber.value) || 0) + 'px';
      el.dataset.offsetY = yNumber.value;
      window._overlaySecClip?.(el);   // 419행 — 떠 있는 글 섹션 밖 크롭도 새 자리로(끌기 길 _applyOverlayPos 와 같은 문 · 떠 있지 않으면 무동작)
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

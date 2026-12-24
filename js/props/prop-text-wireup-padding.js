import { wireNumberScrub } from './_helpers.js';   // 0.9.16 C 46 — 패딩 칸 끌개(섹션·프레임과 같은 공용 문지르기)
/* prop-text-wireup-padding.js
 * padding 상하 + padding 좌우 (chain-link 토글 포함)
 * R2: phLinked는 인자로 받아 내부 let으로 복사 → 자유롭게 mutate
 * ★재설계 1차 ⑤(Q26 현빈 261120) — 잠금/풂을 블럭에 저장한다: tb.dataset.padXLinked '1'|'0'(data-pad-x-linked).
 *   읽기 = prop-text.js(칸 없으면 옛 저장본 → 좌 = 우 이면 잠금). 잠금 = «좌우패딩» 한 줄(#txt-ph-*) · 풂 = 좌측·우측 줄.
 */

export function wirePaddingSection({ tb, phLinked: phLinkedArg }) {
  let phLinked = phLinkedArg; // R2: 내부 가변 복사본

  /* ★표준 Layout(C3 · 현빈 261124 L-4/7) — 패딩 슬라이더 넷 걷음 · 숫자 칸·잠금 사슬·키 그대로 */
  const pvNumber = document.getElementById('txt-pv-number');
  /* ★366 L(판정 (가)) — 펼친 네 칸의 위(txt-pt)·아래(txt-pb) = 상하 한 값(txt-pv)에 묶음: 셋 중 하나를 고치면 셋 다 그 값 · 글 위·아래 패딩 같이(저장 키 그대로 · 따로 = 0.9.15) */
  const tbNums = ['txt-pt-number', 'txt-pb-number'].map((id) => document.getElementById(id)).filter(Boolean);
  const setPV = (src) => { const v=Math.min(120,Math.max(0,parseInt(src.value)||0)); tb.style.paddingTop=v+'px'; tb.style.paddingBottom=v+'px'; for (const n of [pvNumber, ...tbNums]) if (n && n !== src) n.value = v; };
  pvNumber?.addEventListener('input', () => setPV(pvNumber));
  tbNums.forEach((n) => n.addEventListener('input', () => setPV(n)));

  /* 좌우 패딩 */
  const plNumber = document.getElementById('txt-pl-number');
  const prNumber = document.getElementById('txt-pr-number');
  const chainBtn = document.getElementById('txt-ph-chain');
  const phNumber = document.getElementById('txt-ph-number');
  /* 잠금 = «좌우패딩» 한 줄만 · 풂 = 그 줄의 슬라이더 자리는 비우고(사슬 자리 그대로) 좌측·우측 줄 */
  const indivSlot = chainBtn?.hasAttribute('data-indiv-btn') ? chainBtn.closest('.ui-lay-slot') : null;   // ★366 L — 표준 꼴(Individual padding 엔드슬롯 = 이 잠금 단추 · 눌림 = 풂 = 네 칸)
  const showLinked = () => {
    if (indivSlot) {
      indivSlot.querySelectorAll('[data-indiv="off"]').forEach((e) => { e.hidden = !phLinked; });
      indivSlot.querySelectorAll('[data-indiv="on"]').forEach((e) => { e.hidden = phLinked; });
      chainBtn.classList.toggle('active', !phLinked); chainBtn.setAttribute('aria-pressed', String(!phLinked));
      return;
    }
    const phCell = phNumber?.closest('.ui-s2-cell') || phNumber;   // 공용 S15 — 표준 슬롯 칸째(라벨·끌기 손잡이 같이) · 자리는 남김
    if (phCell) phCell.style.visibility = phLinked ? '' : 'hidden';
    for (const id of ['txt-pl-row', 'txt-pr-row']) { const r = document.getElementById(id); if (r) r.hidden = phLinked; }
    chainBtn?.setAttribute('aria-pressed', String(phLinked));
  };

  const CHAIN_SVG_LINKED = `<svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.3"><rect x="0.5" y="3.5" width="4" height="5" rx="2"/><rect x="7.5" y="3.5" width="4" height="5" rx="2"/><line x1="4.5" y1="6" x2="7.5" y2="6" stroke-linecap="round"/></svg>`;
  const CHAIN_SVG_BROKEN = `<svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.3"><rect x="0.5" y="3.5" width="4" height="5" rx="2"/><rect x="7.5" y="3.5" width="4" height="5" rx="2"/><line x1="5.2" y1="4.8" x2="6.8" y2="7.2" stroke-linecap="round"/></svg>`;

  if (plNumber) {
    chainBtn.addEventListener('click', () => {
      phLinked = !phLinked;
      tb.dataset.padXLinked = phLinked ? '1' : '0';   // Q26 — 블럭에 저장(복사·복제·저장·⌘Z 가 dataset 으로 같이 간다)
      if (!indivSlot) {   // 옛 사슬 꼴만 그림 바꿈(표준 꼴 = Individual padding 그림 그대로 · 눌림은 showLinked)
        chainBtn.classList.toggle('active', phLinked);
        chainBtn.innerHTML = phLinked ? CHAIN_SVG_LINKED : CHAIN_SVG_BROKEN;
      }
      if (phLinked) {
        const v = parseInt(plNumber.value) || 0;
        tb.style.paddingRight = v + 'px';
        tb.dataset.customPadR = '1';   // 옛 잠금 경로(setL)와 같은 부수 처리 — 손댐 표시 · 말풍선 꼬리
        prNumber.value = v;
        if (phNumber) phNumber.value = v;
        _syncBubbleTail();
      }
      showLinked();
      window.pushHistory?.('좌우패딩 잠금');   // 적용 먼저 → 이력(push-after · 정렬 단추와 같은 순서)
    });

    // speech-bubble 말꼬리는 .speech-bubble-block 기준 absolute라 padding 변경 시 분리됨
    // padding 값에 맞춰 tail.left/right를 동시 갱신
    const _syncBubbleTail = () => {
      if (!tb.classList.contains('speech-bubble-block')) return;
      const tail = tb.querySelector('.tb-bubble-tail');
      if (!tail) return;
      const dir = tb.dataset.tail;
      if (dir === 'left') {
        const pl = parseInt(tb.style.paddingLeft) || 0;
        tail.style.left = (pl + 2) + 'px';
        tail.style.right = '';
      } else if (dir === 'right') {
        const pr = parseInt(tb.style.paddingRight) || 0;
        tail.style.right = (pr + 2) + 'px';
        tail.style.left = '';
      }
    };

    const setL = v => {
      tb.style.paddingLeft = v + 'px';
      tb.dataset.customPadL = '1';
      plNumber.value = v;
      if (phLinked) { tb.style.paddingRight = v + 'px'; tb.dataset.customPadR = '1'; prNumber.value = v; if (phNumber) phNumber.value = v; }
      _syncBubbleTail();
    };
    const setR = v => {
      tb.style.paddingRight = v + 'px';
      tb.dataset.customPadR = '1';
      prNumber.value = v;
      if (phLinked) { tb.style.paddingLeft = v + 'px'; tb.dataset.customPadL = '1'; plNumber.value = v; }
      _syncBubbleTail();
    };

    plNumber.addEventListener('input', () => setL(Math.min(120, Math.max(0, parseInt(plNumber.value) || 0))));
    prNumber.addEventListener('input', () => setR(Math.min(120, Math.max(0, parseInt(prNumber.value) || 0))));
    /* «좌우패딩» 한 줄 = 잠금일 때 둘을 같이(setL 이 잠금이면 우측도 쓴다) */
    phNumber?.addEventListener('input', () => setL(Math.min(120, Math.max(0, parseInt(phNumber.value) || 0))));
  }

  /* ★J146B ⒝ — 패딩이 글자칸을 옮기면 자유변형 보라·손잡이도 따라간다(위 setter 들 뒤에 돈다) */
  [pvNumber, plNumber, prNumber, phNumber, ...tbNums].forEach((el) => el?.addEventListener('input', () => { if (tb.dataset.tfCorners) window.ftHandlesSync?.(tb); }));
  /* ★151 TEXT-PAD-SLIDER-NO-HISTORY-01(dev 74ceafe81 · 지디 261120) — 숫자칸 change 한 번 = push-after(표준 Layout 뒤 슬라이더는 걷혀 숫자칸만) */
  [pvNumber, plNumber, prNumber, phNumber, ...tbNums].forEach((el) => el?.addEventListener('change', () => window.pushHistory?.('패딩')));
  /* 0.9.16 C 46 — 좌우·상하 끌개(#txt-ph-number-scrub · #txt-pv-number-scrub)가 배선 0 이라 끌어도 0→0 이던 것 · 끄는 동안 패딩 띠 = 섹션·프레임과 같은 _showPadXHint/_showPadTHint
     그릴 상자 = 글 틀(frame-block[data-text-frame] · 글과 같은 폭 · css/editor-canvas.css 프레임 띠 규칙 그대로 · 새 css 0) · 막힌 칸(말풍선 상하)은 wireNumberScrub 가 막음 */
  const band = tb.closest('.frame-block[data-text-frame="true"]');
  for (const [n, axis] of [[phNumber, 'x'], [pvNumber, 'y']]) {
    if (!n) continue;
    wireNumberScrub(document.getElementById(`${n.id}-scrub`), n, { min: 0, max: 120 });
    n.addEventListener('input', () => { if (!band) return; const v = Math.min(120, Math.max(0, parseInt(n.value) || 0)); if (axis === 'x') window._showPadXHint?.(band, v); else window._showPadTHint?.(band, v); });
  }
}

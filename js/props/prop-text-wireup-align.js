/* prop-text-wireup-align.js
 * text-align (label / icon-text / 일반)
 * + icon-text 블록 전용 gap
 */
import { wireLayoutSection } from './_layout-section.js';
import { wireNumberScrub, setFieldOff, setCtlOff, bindSlider } from './_helpers.js';   // #181 아이콘 세로 숫자 칸 끌기
import { wireAppearanceSection } from './_appearance-section.js';
import { wireLeadMark, applyLeadMark } from '../blocks/lead-mark.js';   // #234 앞 머리표
import { wireHexText, parseHex6, formatHex6 } from './color-picker.js';   // 282 — 색 코드 칸 배선 한 자리(color-hex-wiring-ssot A)   // A4 Opacity(C3)   // 표준 Layout(C3 · 아이콘 크기 한 칸 · Gap 슬롯)

/** ★가로 정렬 낱말 → 세로 flex 자식의 align-self — ★★이 사상표의 ★유일한 자리 (t7-03 · 2026-10-26 S3 · 지디 처방 ⒝).
 *  ★읽는 자 셋: 이 파일 정렬 단추(U10 · 커스텀 폭 박스) · js/editor.js alignSelectedToParent(⌥A/S/D) ·
 *    js/effects-freetransform.js applyFxFreeTransform(폭 100% → px 전이). ⛔다른 자리에 같은 표를 또 적지 마라
 *    (셋이 같은 답인지는 tests/unit/align-self-map-ssot.test.mjs 가 잰다). */
export const ALIGN_SELF_OF = Object.freeze({ left: 'flex-start', center: 'center', right: 'flex-end' });

/* 326 덧(지디 리뷰 1회차 ④⑤) — 흐름 안 글의 «자리 상자» = 가장 가까운 글 프레임 > 글 블럭 · «여러 칸» 줄(.row 가 flex 열이 아님 = 가로 flex·grid) 안 맨 글 = 상자 없음(null · 줄은 손 0)
   ★C8b ⓒ(지디 · 현빈 13540 ⑧ itb_rdm5r_lsxxhrs) — 한 칸 줄(stack = flex 열 · 계산된 꼴로 잼) 안 글(아이콘텍스트 등)은 글 블럭이 그 줄의 흐름 자식 → 자리 상자 = 글 블럭(옛: 줄이면 다 null → «여러 칸 줄» 까닭으로 정렬 3 흐림) */
export function textFlowBoxOf(tb) {
  const tf = tb.closest('.frame-block[data-text-frame="true"]');
  if (tf) return tf;
  const row = tb.closest('.row'); if (!row) return tb;
  const cs = getComputedStyle(row);   // 여러 칸 = 실제 꼴로 잼(flex 가로·grid) — data-layout 만 보면 인라인으로 가로 놓인 줄을 놓침(시험 I2)
  return /flex/.test(cs.display) && cs.flexDirection.startsWith('column') ? tb : null;
}
/* 326-r4 ② — 잰 폭이 부모 안쪽 폭을 다 차면 정렬해도 자리가 안 바뀐다(어림 % 문자열 비교 ⛔) */
export function flowBoxFull(box) {
  const p = box?.parentElement; if (!p) return false;
  const cs = getComputedStyle(p);
  return box.offsetWidth >= p.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) - 1;
}
/** 326 덧 — 흐름 정렬 키(dataset.align · 에셋과 같은 키)와 alignSelf 를 «같이» 쓰는 유일한 문(지디 리뷰 ①②③).
 *  부르는 자: Position 산 단추 · ⌥A/S/D · MCP updateFrameBlock(키 있는 글 프레임 폭) · 자리 상자 없음·절대 요소 = false(아무 것도 안 씀 · 부르는 쪽이 옛 길). 이력은 부르는 쪽.
 *  ⛔글 정렬 단추(Typography)는 이 문을 안 부른다 — 글만 정렬 · 상자 안 옮김(지디 판정 (a) · 326-r2 · Figma 글 정렬과 같음). */
export function applyTextFlowAlign(tb, a) {
  const box = textFlowBoxOf(tb);
  if (!box || !ALIGN_SELF_OF[a] || getComputedStyle(box).position === 'absolute' || flowBoxFull(box)) return false;
  box.dataset.align = a;
  box.style.alignSelf = ALIGN_SELF_OF[a];
  const ft = window.ftStateOf?.(tb); if (ft) delete ft.alignSetByFt;   // 326-r2 ① — 이제 이 alignSelf 의 임자는 키 · 자유 변형 끌 때 «제 것»이라 지우지 않게
  if (tb.dataset?.tfCorners) window.applyFxFreeTransform?.(tb);   // ★141 ㉮ — 프레임 translate 가 정렬을 먹는다 ⇒ 다시 그림
  return true;
}
if (typeof window !== 'undefined') window.applyTextFlowAlign = applyTextFlowAlign;

/** ★★말풍선의 ★★발신자 이름표에 ★가로 정렬을 ★★같이 ★건다 — ★★★이 규칙의 ★유일한 자리.
 *
 * ★★왜 ★따로 ★걸어야 ★하나 (★실측 2026-10-10 · `tests/dom/bubble-sender-align.dom.spec.js`):
 *   ★`js/block-factory.js:2814` — ★`.tb-sender-name` 과 ★`.tb-bubble` 은 ★★★형제다
 *   ⇒ ★★`.tb-bubble` 에 ★건 ★`text-align` 은 ★★★구조적으로 ★이름표에 ★안 닿는다
 *   ★실측(★제 상자 기준): ★넓은 풍선에서 ★★풍선 글자는 ★−10 → ★+0(★가운데로) ·
 *     ★★이름표 글자는 ★−165 → ★−160(★안 간다) ⇒ ★★현빈 2026-10-10 「★발신자이름은 ★안따라옴」
 *
 * ⛔★블록(`tb`)에 ★걸지 ★않는다 — ★★판정 2026-10-10(지디):
 *   ★그러면 ★★말꼬리 SVG 도 ★형제라 ★★같이 ★움직인다(★실측: ★svg cx ★546 → ★558)
 *   ⇒ ★★★현빈이 ★요청하지 ★않은 ★변화다 ⇒ ★★디자인 ★판단이므로 ★★그에게 ★묻는 중이다
 *   ⇒ ★★그때까지의 ★«지금 집행선» = ★★이름표만 ★따라오게 ★한다
 *
 * ★★그리고 ★★★이 함수가 ★있는 ★까닭: ★★그 규칙이 ★★두 자리에 ★있었다 —
 *   ⒜ ★여기(★한 블록 ★정렬) ⒝ ★`prop-page.js` 의 ★★쪽 전체 ★일괄 정렬
 *   ⇒ ★★★주석으로 ★막지 ★않고 ★★파생시켜 ★하나로 ★뒀다(⛔사본을 ★두면 ★한쪽이 ★조용히 ★늙는다) */
export function applyBubbleSenderAlign(tb, align) {
  if (!tb || !tb.classList?.contains('speech-bubble-block')) return false;
  const nm = tb.querySelector('.tb-sender-name');
  if (!nm) return false;
  nm.style.textAlign = align;
  /* ★1012t1M2-b — 표식도 같이 쓴다: CSS 가 center 일 때 말꼬리 쪽 22px 들여쓰기를 뺀다(editor-blocks.css 말풍선 절).
     인라인 textAlign 은 그대로 둔다(10-10 이후 저장본과 같은 꼴 · ⒨ 판별자는 «블럭» 인라인이라 무관). */
  if (align) tb.dataset.senderAlign = align; else delete tb.dataset.senderAlign;
  return true;
}

/** ★1012t1M2(결함 3) — 말꼬리를 바꾸면 «정렬 단추가 남긴 이름표 정렬»을 걷는다 ⇒ 이름은 말꼬리 규칙(CSS)을 따른다.
 *  ★이 규칙의 유일한 자리 — 패널 말꼬리 단추(prop-text-wireup-bubble.js _setTail)와 MCP/모델 문
 *    (block-factory.js updateSpeechBubbleBlock tail 갈래)이 같이 부른다. 옛: 패널만 지워 MCP tail:center 뒤 dLayout −113.7(이벨 실측).
 *  ⛔block-factory 는 이 파일을 import 하지 않는다 — window 다리(아래)로 부른다. */
export function clearBubbleSenderAlign(tb) {
  if (!tb || !tb.classList?.contains('speech-bubble-block')) return false;
  const nm = tb.querySelector('.tb-sender-name');
  if (nm) nm.style.textAlign = '';
  delete tb.dataset.senderAlign;
  return true;
}
if (typeof window !== 'undefined') window.clearBubbleSenderAlign = clearBubbleSenderAlign;

/** 일반·말풍선 글자 블럭의 «글자 정렬» 쓰기 — 정렬 단추의 일반 갈래 본체(1020t2d2 에서 함수로 꺼냈다 · 스타일 붙여넣기도 이 길).
 *  ⛔라벨(tb.textAlign)·아이콘텍스트(justifyContent)는 이 길이 아니다 — 아래 단추 핸들러의 앞 갈래들. 이력은 부르는 쪽이 찍는다. */
export function applyTextAlignToBlock(tb, contentEl, align) {
  contentEl.style.textAlign = align;
  window.syncTextGradGeometry?.(contentEl);   // t4-02: 글자 그라데이션 칠 구간이 글자를 따라간다(이력 «전»에 — 스냅샷에 실린다)
  /* ★말풍선 — ★이름표는 ★형제라 ★못 물려받는다 ⇒ ★★한 자리(위 함수)로 ★같이 ★건다 */
  applyBubbleSenderAlign(tb, align);
  /* 326-r2 (a)(지디 판정 · Figma 기준) — 글 정렬 = 글만 · 상자(글 프레임·tb)는 안 옮긴다. 옛 U10(커스텀 폭이면 alignSelf 로 상자째) 걷음 ·
     상자 가로 자리는 Position 정렬 셋·⌥A/S/D(applyTextFlowAlign 한 문)만 쓴다. */
  /* ★141 ㉮ — 자유변형 보정(글 프레임 translate)은 정렬 기준을 먹는다 ⇒ 정렬이 바뀌면 그리기 문 하나로 다시 그린다 */
  if (tb.dataset?.tfCorners) window.applyFxFreeTransform?.(tb);
  /* ★134(실앱채점2 · 라이너 Typography 정렬 ⌘Z 안 먹음) — 곡선 글 자리(startOffset · 0e1c67aaa)는 미러 MutationObserver(microtask)가 다시 그려 «부르는 쪽 pushHistory 뒤»에 바뀌었다 → 그 칸에 옛 자리가 찍혀 ⌘Z 가 돌아가도 다시 그 쪽으로 그림 · 여기서 바로 그림(이력 «전») */
  if (tb.classList?.contains('liner-block')) window.applyLiner?.(tb);
}

if (typeof window !== 'undefined') window.applyTextAlignToBlock = applyTextAlignToBlock;   // C7 position_v1.6 사슬 «글자 정렬도 같이»(overlay-float 위임)가 이 문 하나로

export function wireAlignSection({ tb, ctx, propPanel, isIconText }) {
  wireAppearanceSection({ op: { numberId: 'txt-opacity', apply: (v) => window.setBlockOpacity?.(tb, v) } });   // A4 Opacity — 텍스트 패널 늘 부르는 배선 자리에 얹음(칸 없으면 무동작)
  /* 정렬 */
  propPanel.querySelectorAll('.prop-align-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      if (!btn.dataset.align) return; // 말꼬리 방향 버튼은 data-align 없으므로 무시
      // label(inline-block)은 부모 tb에 text-align 적용해야 블록 자체가 정렬됨
      if (ctx.contentEl.classList.contains('tb-label')) {
        tb.style.textAlign = btn.dataset.align;
      } else if (isIconText && tb.dataset.itbDir === 'v') {
        /* ★S3V — 세로에서 justifyContent 는 «위아래 분배»라 안 먹는다(눌리는데 안 변함). 가로 위치 = alignItems + 글 textAlign. */
        window.applyIconTextAlign?.(tb, btn.dataset.align);
      } else if (isIconText) {
        // 아이콘+텍스트 전체를 함께 정렬 — justifyContent로 icon-text-block 내부 정렬
        const jcMap = { left: 'flex-start', center: 'center', right: 'flex-end' };
        tb.style.justifyContent = jcMap[btn.dataset.align] || 'flex-start';
        const itbText = tb.querySelector('.itb-text');
        if (itbText) itbText.style.flex = btn.dataset.align === 'left' ? '1' : '0 1 auto';
      } else {
        applyTextAlignToBlock(tb, ctx.contentEl, btn.dataset.align);
      }
      /* ★[2026-09-22 · T-135 의 빠진 넷째] 순서를 뒤집었다 — 2026-09-21 에 형제 셋
         (js/props/prop-asset.js · prop-mockup.js · prop-iconify.js)을 뒤집은 그 결정의 남은 하나다.
         까닭은 prop-asset.js 의 그 주석 그대로: 직전 편집이 push-after 인 순간(⌘Z «직후»도 같다)
         이 클릭의 push-before 가 꼭대기와 «같은 상태»를 찍어 무변화 중복 차단에 버려진다
         ⇒ 칸이 +0 이고, 차단은 redo 꼬리도 «안» 자르므로 ⌘⇧Z 한 번이 방금 한 정렬을
         «스택에 한 번도 안 찍힌 채» 덮어쓴다. 단추가 «한 클릭 = 한 걸음»인 성질은 안 깨진다.
         ⛔js/CLAUDE.md 의 「onUp 의 pushHistory 를 옮기지 마라」와 다른 꼴이다 — 그건 드래그
           제스처의 «두 끝» 얘기고, 여기는 클릭 핸들러 «한 걸음» 안의 순서다.
         게이트: tests/e2e/13-undo-family.spec.js U1 의 T-009 형제(editSlot). */
      window.pushHistory?.();
      propPanel.querySelectorAll('.prop-align-btn[data-align]').forEach(b => b.classList.toggle('active', b===btn));
    });
  });

  /* ★S3V — 「방향」 가로/세로. 쓰기 = js/block-factory.js setIconTextDirection «한 곳»(MCP 와 같은 길).
     ★적용 «먼저» → pushHistory(이 파일 정렬 단추와 같은 순서 — tests/unit/prop-push-after PA-1). 같은 방향이면 false = 이력 칸 0.
     패널을 다시 그린다 — 정렬 단추 active 는 방향마다 읽는 키가 다르다(prop-text.js currentAlign). */
  /* #234 — 앞 머리표(아이콘 | 도형) · 키 = 블럭 data-lead-*(없음 = 옛) · 이력 = 적용 뒤 한 칸 */
  if (isIconText) wireLeadMark('itb', {
    set: (patch) => { for (const [k, v] of Object.entries(patch)) { if (v == null) delete tb.dataset[k]; else tb.dataset[k] = v; } applyLeadMark(tb); },
    commit: () => { window.pushHistory?.('Icon Text 머리표'); window.scheduleAutoSave?.(); },
    rerender: () => window.showTextProperties?.(tb),
  });
  if (isIconText) {
    propPanel.querySelectorAll('#itb-dir-group .prop-align-btn[data-dir]').forEach(btn => {
      btn.addEventListener('click', () => {
        if (!window.setIconTextDirection?.(tb, btn.dataset.dir)) return;
        window.pushHistory?.('Icon Text 방향');
        window.scheduleAutoSave?.();
        window.showTextProperties?.(tb);
      });
    });
  }

  /* ★282(지디 261205) — «아이콘 바꾸기» = 캔버스 더블클릭과 같은 문(window.itbOpenIconPick · 앵커 = 단추) · «아이콘 색» = svg 뿌리 다시 칠함(ifgPaintSvgRoot ← ifgSvgToIconSrc) →
     updateIconTextBlock({imgSrc}) 한 곳 · 새 저장 키 0 · 적용 먼저 → pushHistory(이 파일 꼴 · PA-1) · 막힘(자리표 · 사진) = 칸 disabled */
  if (isIconText) {
    propPanel.querySelector('#itb-icon-pick-btn')?.addEventListener('click', (e) => window.itbOpenIconPick?.(tb, e.currentTarget));
    const cPick = propPanel.querySelector('#itb-icon-color-color');
    const cHex = propPanel.querySelector('#itb-icon-color-hex');
    const slot = propPanel.querySelector('[data-slot-kind="icon-color"]');
    if (slot && slot.hasAttribute('title')) { setCtlOff(cPick, true, slot.title); setFieldOff(cHex, true); if (cHex) cHex.title = slot.title; [cPick, cHex].forEach((el) => { if (el) el.style.cursor = 'not-allowed'; }); }   // #176 C5 꼴
    else if (cPick && cHex) {
      const svgOf = () => { const m = /^data:image\/svg\+xml;base64,(.*)$/.exec(tb.dataset.imgSrc || ''); if (!m) return ''; try { return new TextDecoder().decode(Uint8Array.from(atob(m[1]), (c) => c.charCodeAt(0))); } catch { return ''; } };
      const paint = (hex) => { const v = String(hex || '').toLowerCase(); if (!/^#[0-9a-f]{6}$/.test(v)) return;
        const src = window.ifgSvgToIconSrc?.(svgOf(), v); if (!src || src === tb.dataset.imgSrc) return;
        window.updateIconTextBlock?.(tb.id, { imgSrc: src }); cPick.value = v; const sw = cPick.closest('.prop-color-swatch'); if (sw) sw.style.background = v; };
      const commit = () => { window.pushHistory?.('아이콘 색'); window.scheduleAutoSave?.(); };
      cPick.addEventListener('input', () => { paint(cPick.value); cHex.value = formatHex6(cPick.value); });   // 고르개(swatch) = 태그 배경 꼴(prop-text-wireup-label)
      cPick.addEventListener('change', () => { paint(cPick.value); commit(); });
      wireHexText(cHex, { parse: parseHex6, format: formatHex6, getCurrent: () => cPick.value, onApply: (v) => paint(v), onCommit: () => commit() });   // 색 코드 칸 = wireHexText 한 자리
    }
  }

  /* ★ICONTEXT-ICON-SIZE-POSITION-01 — 아이콘 크기 · 세로(VALIGN-SLIDER-01 슬라이더). 쓰기 = block-factory.js «한 곳» · 적용 먼저 → pushHistory(위 방향 단추와 같은 순서). */
  if (isIconText) {
    /* ★표준 Layout(C3) — 아이콘 크기 슬라이더 걷음 · 한 칸 = 부품(범위 안 즉시 · change 한 번 이력) · 칸 값 = 블럭이 정규화한 값 */
    const num = propPanel.querySelector('#itb-icon-size-number');
    if (num) {
      const live = (v) => { if (window.setIconTextIconSize?.(tb, v)) window.scheduleAutoSave?.(); const n = window.iconTextIconSizeOf?.(tb); if (n != null) num.value = n; };
      /* #224 — 한 줄 = sliderRowHTML(슬라이더 + 숫자) → 공용 bindSlider(슬라이더·숫자 맞물림 · 누름·끝 이력 · 숫자 change 이력) · 옛 숫자 칸만이면 슬라이더 null = bindSlider 0 → 옛 배선 */
      const sl = propPanel.querySelector('#itb-icon-size-slider');
      if (sl) bindSlider(sl, num, (v) => { live(v); sl.value = num.value; }, { min: window.ITB_ICON_SIZE?.min ?? 16, max: window.ITB_ICON_SIZE?.max ?? 200 });
      else wireLayoutSection({ commit: () => window.pushHistory?.('아이콘 크기'),
        w: { numberId: 'itb-icon-size-number', min: window.ITB_ICON_SIZE?.min ?? 16, max: window.ITB_ICON_SIZE?.max ?? 200, apply: live } });
    }
    /* ★ICONTEXT-VALIGN-SLIDER-01 — 아이콘 세로 오프셋. 크기 줄과 같은 꼴(적용 먼저 → 끄기 끝 표본 한 번). 옛 valign 블럭은 첫 손에 등가 오프셋으로 옮겨진다(setIconTextDy). */
    const dsl = propPanel.querySelector('#itb-dy-slider');   // #181 — 늘 보이는 슬라이더 걷음(없음 · 옛 마크업이면 그대로 배선)
    const dnum = propPanel.querySelector('#itb-dy-number');
    if (dnum) {
      const liveDy = (v, snap = true) => { if (window.setIconTextDy?.(tb, v, { snap })) window.scheduleAutoSave?.(); const n = window.iconTextDyOf?.(tb); if (dsl) dsl.value = n; dnum.value = n; };
      /* 손이 닿는 «그 순간» 화면 자리를 다시 잰다 — 글 높이는 패널을 그린 뒤에도 바뀐다(서체 로드·다시 감기 · 실측 154→205px).
         옛 valign 블럭은 이 값이 «등가 오프셋»이라, 첫 손이 이 값에서 출발해야 안 튄다(V2). */
      const fresh = () => { const r = window.iconTextDyRange?.(tb); if (r) { if (dsl) { dsl.min = r.min; dsl.max = r.max; } dnum.min = r.min; dnum.max = r.max; } const n = window.iconTextDyOf?.(tb); if (n != null) { if (dsl) dsl.value = n; dnum.value = n; } };
      dsl?.addEventListener('pointerdown', fresh);
      dnum.addEventListener('focus', fresh);
      dsl?.addEventListener('input', () => liveDy(dsl.value));
      dsl?.addEventListener('change', () => window.pushHistory?.('아이콘 세로'));   // 끄기 끝 표본 한 번
      /* #235 — 자석(±3 → 0)은 끌기·슬라이드 몫 · 손으로 친 값은 그대로. 친 값의 커밋은 공용 번호칸 지킴(prop-number-commit-guard commitTyping)이
         change 잡기 단계에서 «합성 input» 으로 먼저 쏜다 ⇒ 합성 input 만으로는 끌기와 못 가른다 → 이 칸에 진짜 글쇠가 눌렸는지(typed)로 가른다 · blur 에 풂(change 뒤). */
      let typed = false;
      dnum.addEventListener('keydown', (e) => { if (e.isTrusted && ((e.key.length === 1 && !e.metaKey && !e.ctrlKey && !e.altKey) || e.key === 'Backspace' || e.key === 'Delete' || e.key === 'ArrowUp' || e.key === 'ArrowDown' || e.isComposing || e.keyCode === 229)) typed = true; });   // 지킴의 isEdit 와 같은 꼴 + ↑↓ 스텝(지디 ⓑ · 칸으로 넣은 값)
      dnum.addEventListener('paste', () => { typed = true; });
      dnum.addEventListener('input', (e) => { if (e.isTrusted && e.inputType) typed = true; });   // #379 — 글쇠 없이 들어온 진짜 입력(insertText·IME·받아쓰기 = inputType 있음)도 친 값 · 끌기·슬라이드 = 합성 input(isTrusted 0)이라 안 섞임
      dnum.addEventListener('blur', () => { typed = false; });
      dnum.addEventListener('change', () => { liveDy(dnum.value, !typed); typed = false; window.pushHistory?.('아이콘 세로'); });
      /* #181(B8 Q1 · 지디 ⓑ+ⓒ) — 끌기(아이콘)·슬라이드 모드 슬라이더가 쏘는 input(사람이 친 글자 아님 = isTrusted false) = 그때그때 적용 · 끝 change 한 번 = 이력 한 칸 · 손으로 치는 중엔 옛처럼 change 때 */
      dnum.addEventListener('input', (e) => { if (!e.isTrusted) liveDy(dnum.value, !typed); });
      const scr = propPanel.querySelector('#itb-dy-number-scrub');
      scr?.addEventListener('pointerdown', fresh, true);
      wireNumberScrub(scr, dnum, { min: window.iconTextDyRange?.(tb).min ?? -60, max: window.iconTextDyRange?.(tb).max ?? 60 });
    }
  }

  /* 아이콘-텍스트 간격 */
  if (isIconText) {
    /* ★표준 Layout Gap 슬롯(C3) — 슬라이더 걷음 */
    wireLayoutSection({ w: { numberId: 'itb-gap-number', max: 80, apply: (v) => { tb.style.gap = v + 'px'; window.triggerAutoSave?.(); } } });
  }
}

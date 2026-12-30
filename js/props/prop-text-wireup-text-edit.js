/* prop-text-wireup-text-edit.js
 * font-size + color (selection-aware, Figma "b" policy)
 *
 * 정책 (Figma 일치):
 *  - contentEditable 내 일부 텍스트가 선택(드래그)된 상태라면 → 그 선택 부분만 <span style="..."> 으로 감싸 적용
 *  - 선택이 없으면 → 슬라이더/컬러 조작은 효과 없음 (전체 적용 X)
 *  - ★선택 저장·복원은 «한 벌»이다 — js/props/_text-selection.js (TX1 · 2026-10-03).
 *    옛 판은 칸마다 저장 변수(_lastSelRange·_savedSizeSel·_sizeSpan·_savedColorSel·_colorSpan)를 두고
 *    적용 «뒤에 null 로 버렸다» ⇒ 연달아 두 번째 조작이 블럭 전체로 갔다(현빈 2026-10-03 증상).
 *    이제는 withTextSelection 이 적용한 span 으로 저장 범위를 «바꾼다»(버리지 않는다).
 *
 * Mix 표기는 prop-text.js prelude 에서 detectMix(prop-text-mix-detect.js) 로 계산 → template input 에 placeholder="Mix" 로 반영.
 */

import { wireColorVarChips, parseColorVarName } from './color-var-chips.js';
import { captureTextStyle, applyTextStyleVars } from './text-style-kinds.js';   /* ★«한 벌이 무슨 값인가»의 명부 하나 */
import { wireAllTextStyleChips } from './text-style-chips.js';                     /* ★「최근 효과」 줄 — 컬러의 최근 줄 꼴 그대로 */
import { wireTextStyleCodeFields } from './text-style-code-field.js';            /* ★스타일 번호 칸(1012t1E5) — 칩과 같은 입히기 길 */
import { wireHexText, parseHex6, formatHex6, wireColorField, alphaFromText, noticeAlphaText } from './color-picker.js';   /* 색 코드 칸 배선은 «한 자리»(유닛 colorhex) */
import { forgetLabelAutoColor } from './label-auto-color.js';
import { _stripInlineResidue } from './prop-text-utils.js';   // 부분서식 잔재 걷기 한 벌(t4-16 에서 이 파일 클로저를 옮김)
import { detectMix, mixKeyOf, paintMixFields } from './prop-text-mix-detect.js';
import { setFillKindName, fillKindOfCss } from './_fill-section.js';   // 표준 Fill F4 — 글자 그라데이션 이름칸(Linear/Radial)
import {
  withTextSelection, getSavedTextSelection, clearTextSelection, spanExactlyCovering, applyStyleToRange,
} from './_text-selection.js';
import { panelRenderedWeight } from './_panel-rendered.js';
import { expandSection } from './_panel-frame.js';
import {
  applyTextGradient, clearTextGradient, getTextGradient, hasTextGradient,
  textGradientBlockedReason,
} from './text-block-color.js';

/* ── 0920b textgrad-bar: 캔버스 그라데이션 바 → 패널 ────────────────────────────
 * 캔버스에서 바(끈 끝·칩)를 끌면 gradient-model.js 의 text-block 어댑터 set() 이 «이미»
 * applyTextGradient 로 글자를 다시 칠한다. 그래서 여기서는 «다시 칠하지 않는다» — 열려 있는
 * 패널의 스와치 미리보기만 맞춘다.
 * ⚠️반드시 두 가지로 좁힌다 — detail.source==='canvas' 이고 대상이 .text-block 인 것만.
 *   도형·에셋 «안»의 오버레이 텍스트(.overlay-tb)는 .text-block 이면서 조상이 도형일 수 있어
 *   좁히지 않으면 도형 리스너와 서로의 이벤트를 먹는다.
 * ★루프 걱정은 «없다»(0920b 이벨류 실측·코드 실독). 캔버스→패널은 color-picker.js 의
 *   syncPickerGradient → 'goya-cp:sync-gradient' → _seedGradientUI({emit:false}) 로만 흐르고
 *   'goya-cp:gradient' 를 되쏘지 않는다 ⇒ 아래 _onGrad 가 캔버스 드래그로는 애초에 안 불린다
 *   (실측: 피커가 열린 채 칩 드래그 → pushHistory 1회, 중복 0). prop-shape.js 는 같은 자리에
 *   _applyingExternalShapeGrad 플래그를 두지만 그 플래그가 막을 일이 일어나지 않는 «죽은 가드»라
 *   여기선 따라 베끼지 않는다 — 안심을 주는 문장이 경고 부재보다 나쁘다.
 *   (prop-shape.js 의 죽은 플래그 정리는 이 유닛 범위 밖: 도형 담당 브랜치와 충돌한다.)
 */
document.addEventListener('gradient-line:change', (e) => {
  if (e.detail?.source !== 'canvas') return;
  const block = e.target?.closest?.('.text-block');
  if (!block || !e.detail?.css) return;
  const sw = document.getElementById('txt-color')?.closest('.prop-color-swatch');
  if (sw) sw.style.background = e.detail.css;
});

/* ─────────────────────────────────────────────────────────────
 * 전역 색상 적용 헬퍼 (text-block content + 테이블 셀 공용)
 * ─────────────────────────────────────────────────────────────
 * applyColorToSel/_lastSelRange 로직을 wireup 클로저 밖 전역으로 승격.
 * text-block(prop-text-wireup)과 테이블 셀(prop-table)이 동일 primitive를
 * 공유해 부분 색상 <span style="color:..."> 배선을 재사용한다.
 * ★text-block 동작은 완전 불변(아래 applyColorToSel 이 이 헬퍼로 위임). */

// host 를 경계로, 새 span 의 조상 중 같은 style prop 을 가진 span 을 평탄화(외부 중첩 방지)
function _flattenAncestorWithPropIn(newSpan, prop, host) {
  let cur = newSpan.parentNode;
  while (cur && cur !== host && cur.nodeType === 1) {
    /* #282 — 조상이 새 span «밖» 글도 품으면 손 0(안쪽 span 이 이긴다) · 걷으면 고르지 않은 나머지 글이 그 색을 잃었다(줄 초록 span 안 «3분» 만 흰 → «훑어보기» 까지 흰) */
    if (cur.tagName === 'SPAN' && cur.style && cur.style[prop] && cur.textContent === newSpan.textContent) {
      cur.style[prop] = '';
      const styleStr = cur.getAttribute('style') || '';
      if (!styleStr.replace(/;|\s/g, '')) {
        const p = cur.parentNode;
        while (cur.firstChild) p.insertBefore(cur.firstChild, cur);
        p.removeChild(cur);
        cur = p;
        continue;
      }
    }
    cur = cur.parentNode;
  }
}

// 선택 없음: host(contentEl or 셀) 전체에 색 일괄 — 내부 color span 정리 후 host.style.color
function _applyColorWholeEditable(color, host) {
  if (!host) return;
  /* #265(지디 ⓐ) — 옛 execCommand 꼴 <font color> 싸개(붙여넣기·옛 문서)도 아래 span 과 같게 다 색 걷음(글 전체 = 한 색 · 부분 색도 span·font 가리지 않음) ·
     빈 싸개 = 풂 · face·size 가 남으면 싸개는 그대로(색만). 안 걷으면 그 색이 블럭 색을 가려 우측 색이 안 보였다. */
  host.querySelectorAll('font[color]').forEach(f => {
    f.removeAttribute('color');
    if (!f.attributes.length) { const p = f.parentNode; while (f.firstChild) p.insertBefore(f.firstChild, f); p.removeChild(f); }
  });
  // 0918r2 textgrad: 단색 전체 적용 = 글자 그라데이션 해제(안 풀면 그라데이션이 새 단색을 가린다)
  clearTextGradient(host);
  host.querySelectorAll('span[style*="color"]').forEach(s => {
    s.style.color = '';
    const styleStr = s.getAttribute('style') || '';
    if (!styleStr.replace(/;|\s/g, '')) {
      const parent = s.parentNode;
      while (s.firstChild) parent.insertBefore(s.firstChild, s);
      parent.removeChild(s);
    }
  });
  host.style.color = color;
  forgetLabelAutoColor(host);   // 0920r5 polish2: 사용자가 고른 색 — 라벨 표식 폐기(타입 전환 때 안 걷어내게)
}

// 선택 있음: savedRange 영역을 color span 으로 감싼다.
// prevSpan(연결됨) 재사용 → 연속 input 중복 wrap 방지.
// 반환 { span, range } — 호출측이 다음 input 시퀀스를 위해 보존.
function _applyColorSpanToRange(color, host, savedRange, prevSpan) {
  if (!host || !savedRange) return { span: null, range: savedRange || null };
  // 0918r2 textgrad: 그라데이션 글자(host 가 text-fill:transparent) 안의 부분 단색은
  //   채움색도 같이 줘야 보인다 — 안 주면 상속된 transparent 때문에 글자가 사라진다.
  const _gradHost = hasTextGradient(host);
  if (prevSpan && prevSpan.isConnected) {
    prevSpan.style.color = color;
    if (_gradHost) prevSpan.style.setProperty('-webkit-text-fill-color', color);
    return { span: prevSpan, range: savedRange };
  }
  const r = savedRange.cloneRange();
  const frag = r.extractContents();
  // frag 내부의 기존 color span 정리(이중 중첩 방지)
  frag.querySelectorAll('span').forEach(s => {
    if (s.style && s.style.color) {
      s.style.color = '';
      s.style.removeProperty('-webkit-text-fill-color');
      const styleStr = s.getAttribute('style') || '';
      if (!styleStr.replace(/;|\s/g, '')) {
        const parent = s.parentNode;
        while (s.firstChild) parent.insertBefore(s.firstChild, s);
        parent.removeChild(s);
      }
    }
  });
  /* #265(지디 · 범위 안 글자 = 새 색) — 범위 안 옛 execCommand 꼴 <font color> 도 위 span 처럼 색 걷음 · 빈 싸개 풂(범위 밖 글자는 손 0) */
  frag.querySelectorAll('font[color]').forEach(f => {
    f.removeAttribute('color');
    if (!f.attributes.length) { const p = f.parentNode; while (f.firstChild) p.insertBefore(f.firstChild, f); p.removeChild(f); }
  });
  const span = document.createElement('span');
  span.style.color = color;
  if (_gradHost) span.style.setProperty('-webkit-text-fill-color', color);
  span.appendChild(frag);
  r.insertNode(span);
  _flattenAncestorWithPropIn(span, 'color', host);
  /* ★DOM 선택은 여기서 «안» 옮긴다 — 호출측의 withTextSelection(_text-selection.js)이 저장 범위를 이 span 으로
     바꾸고, 포커스가 그 글자칸에 있을 때만 되돌린다(포커스가 hex 칸이면 그 칸을 뺏지 않는다). */
  const newRange = document.createRange();
  newRange.selectNodeContents(span);
  return { span, range: newRange };
}

/* 전역 진입점: savedRange(비-collapsed) 있으면 부분 span, 없으면 host 전체.
   반환 {span, range} (부분 적용 시 연속 input 재사용용 — prevSpan 으로 다시 넘길 것). */
export function applyColorToSelection(color, host, savedRange = null, prevSpan = null) {
  if (savedRange && !savedRange.collapsed) {
    return _applyColorSpanToRange(color, host, savedRange, prevSpan);
  }
  _applyColorWholeEditable(color, host);
  return { span: null, range: null };
}
if (typeof window !== 'undefined') window.applyColorToSelection = applyColorToSelection;

/* (옛 「전역 셀 selection 캐시 window.__lastCellSel」은 지웠다 — 표 칸도 js/props/_text-selection.js 한 벌을 쓴다.) */

/* ★형광펜 «켜짐» 판정 — 이 식이 사는 자리는 ★여기 하나다(2026-10-06).
 *   prop-text.js(단추 active 표시)와 아래 단추 핸들러(토글 방향)가 ★같은 것을 써야 한다.
 *   갈리면 「단추는 꺼짐인데 누르면 꺼진다」가 되고, 더 나쁘게는 ★옛 형광펜을 지우고 새로 칠한다.
 * ★세 꼴을 다 본다:
 *   ⑴ 새 꼴      span.tb-hl
 *   ⑵ 옛 꼴(부분) span[style*="background-color"]  — execCommand('hiliteColor') 가 만들던 것
 *   ⑶ 옛 꼴(전체) contentEl 자신의 인라인 background-color — 옛 «무선택» 갈래가 만들던 것
 *   ⑵ 를 빼면 옛 문서에서 단추가 «꺼짐»으로 보이고, 한 번 누르면 _hlStripAll 이 그 획을 ★지워버린다. */
export const HL_CLASS = 'tb-hl';
export function isHighlightOn(contentEl) {
  if (!contentEl) return false;
  if (contentEl.querySelector('span.' + HL_CLASS)) return true;
  if (contentEl.querySelector('span[style*="background-color"]')) return true;
  const bg = contentEl.style && contentEl.style.backgroundColor;
  return !!(bg && bg !== 'transparent');
}

/* ★점 찍기 «켜짐» 판정 — 이 식이 사는 자리는 ★여기 하나다(⑥ · 2026-10-08).
 *   prop-text.js(단추 active 표시)와 아래 단추 핸들러(토글 방향)가 ★같은 것을 써야 한다 —
 *   갈리면 「단추는 꺼짐인데 누르면 꺼진다」가 되고, 더 나쁘게는 ★있던 점을 지우고 새로 찍는다
 *   (형광펜 isHighlightOn 이 그 까닭을 먼저 적었다).
 * ★꼴이 ★하나다 — span.tb-dot. 옛 꼴이 ★없다(레포 전수 0건이었다: `점 찍|dot-over|overdot|emphasis|방점`). */
export const DOT_CLASS = 'tb-dot';
export function isDotOn(contentEl) {
  return !!(contentEl && contentEl.querySelector('span.' + DOT_CLASS));
}

/* ★범위 글로우 «켜짐» 판정 — 이 식이 사는 자리는 ★여기 하나다 (1012t1E2 · 2026-10-12).
 *   현빈 원문: 「네온글로우 효과가 하나의 텍스트 블럭 전체에만 들어가는데 하이라이트 효과처럼 특정 영역선택후 입력도 가능하게」
 *   ★꼴 = 형광펜과 같다 — «한 span 이 여러 글자»(span.tb-glow) · 값은 .text-block 인라인 --tb-glow-color / --tb-glow-k 한 벌.
 *   ★옛 꼴이 없다(새 기능). 블럭 «전체» 글로우는 Effects 카드(js/effects-glow.js · dataset fxGlow*)이고 ★별개 정본이다. */
export const GLOW_CLASS = 'tb-glow';
export function isGlowOn(contentEl) {
  return !!(contentEl && contentEl.querySelector('span.' + GLOW_CLASS));
}
/* ★text-shadow 는 «상속 덮어쓰기»다 — span.tb-glow 에 text-shadow 를 걸면 그 span 안에서는 글자칸(contentEl)의
 *   text-shadow(Effects 블럭 글로우 + 사용자 Shadow 합성)가 ★사라진다.
 *   ⇒ 글자칸에 ★--tb-glow-base = ", <글자칸의 지금 text-shadow>" 를 적어 두고, css .tb-glow 가 제 겹 «뒤에» var 로 잇는다.
 *   ★적는 때 = 글자칸 안에 span.tb-glow 가 «있을 때만». 없으면 걷는다(이미 없으면 아무것도 안 만진다)
 *     ⇒ 범위 글로우를 안 쓰는 블럭의 outerHTML 은 ★한 글자도 안 바뀐다(effects-glow G4·G7 바이트 동일).
 *   ★부르는 자리 ⑴ js/effects-glow.js fxComposeTextShadow (합성 결과를 막 쓴 직후 · css 인자로 그 값)
 *                ⑵ 아래 글로우 단추·최근 칩(span 을 두르거나 걷은 직후 · css 없음 → 글자칸 computed 를 읽는다)
 *   ★computed 를 읽는 까닭 = 이스트에그 네온(.tfx-neon 클래스 text-shadow)도 «글자칸의 지금 그림자»라서. */
export const GLOW_BASE_VAR = '--tb-glow-base';
export function syncRangeGlowBase(contentEl, css) {
  if (!contentEl || !contentEl.style) return '';
  let base = '';
  if (isGlowOn(contentEl)) {
    if (typeof css === 'string' && css) base = css;
    else {
      let cs = '';
      try { cs = contentEl.isConnected ? (getComputedStyle(contentEl).textShadow || '') : ''; } catch (_) { cs = ''; }
      base = (cs && cs !== 'none') ? cs : (contentEl.style.textShadow || '');
    }
  }
  if (base) contentEl.style.setProperty(GLOW_BASE_VAR, ', ' + base);
  else if (contentEl.style.getPropertyValue(GLOW_BASE_VAR)) {
    contentEl.style.removeProperty(GLOW_BASE_VAR);
    if (contentEl.getAttribute('style') === '') contentEl.removeAttribute('style');
  }
  return base;
}
if (typeof window !== 'undefined') window.syncRangeGlowBase = syncRangeGlowBase;   /* effects-glow.js 가 import 없이 부른다(모듈 그래프 무변) */

/* ── ★점 span 의 «불변식»과 그것을 지키는 ★한 자 ────────────────────────────────────────
 * ★불변식 = «span.tb-dot ★하나 = 점 찍힌 글자 ★하나». 그리는 자가 `.tb-dot::before` ★하나뿐이라
 *   한 span 에 두 글자가 들어가면 ★점이 안 늘어난다.
 *
 * ★★왜 ★점에만 이 자가 필요한가 — ★형광펜과 ★갈리는 자리다(2026-10-09 실측, CDP 실앱·진짜 키):
 *   'AAA BBB CCC' 의 "BBB" 에 효과를 걸고 ★둘째·셋째 B 사이에 'X' 한 자를 ★쳤다.
 *     형광펜: `span.tb-hl` ★1개 "BBB" → ★1개 ★"BBXB"  ⇒ 획이 새 글자까지 덮는다 ✅
 *             («한 span 이 여러 글자»를 덮는 꼴이라 ★브라우저가 span 안에 글자를 꽂으면 ★공짜로 상속한다)
 *     점    : span ★3개(B·B·B) → ★3개(B·★"BX"·B) · ★그려진 점 ★3개 / 점 찍힌 글자 ★4자  ❌
 *   ⇒ 갈린 것은 «한 줄»이 아니라 ★「없는 한 자」였다 — 쪼개기(_dotWrapRange)가 ★단추 누른 그 순간에만
 *     돌고, ★글자가 바뀐 뒤 불변식을 ★다시 세우는 자가 없었다
 *     (그 대가는 tests/dom/text-dot-over.dom.spec.js 머리말이 ★이미 적어 뒀다 — 이제 ★갚는다).
 * ⛔형광펜 꼴로 ★바꾸지 않았다 — 점은 «글자마다 하나»여야 수가 맞고, 간격(--tb-dot-i)이 ★그 자리를 쓴다.
 * ★누가 점을 받나는 ★브라우저가 정한다(글자가 span ★안에 들어갔나) — ★형광펜과 ★같은 규약이다.
 *   이 자는 ★그 뒤에 «수»만 맞춘다. ⇒ 두 효과가 ★같은 판정을 쓴다(명부가 둘이 안 된다).
 *
 * ★자리 — ★여기(모듈 바닥)다. ⛔block-drag.js 의 텍스트블럭 배선에 두면 ★그리드 칸·모달 안의
 *   리치텍스트가 ★빠져 명부가 둘이 된다. ⇒ `document` 위임 ★하나로 ★모든 글자칸을 덮는다.
 */
const _unwrap = (n) => { const p = n.parentNode; if (!p) return; while (n.firstChild) p.insertBefore(n.firstChild, n); p.removeChild(n); };
const _dotSpans = (el) => (el ? [...el.querySelectorAll('span.' + DOT_CLASS)] : []);
/* 자리 번호 — 가운데가 0 이 되게. ⇒ 간격을 줘도 ★가운데 점은 제자리고 양쪽으로 퍼진다. */
const _dotReindex = (spans) => {
  const n = spans.length;
  spans.forEach((sp, i) => sp.style.setProperty('--tb-dot-i', String(i - (n - 1) / 2)));
};
/* 텍스트 노드 ★하나를 글자마다 span 으로 쪼갠다 — ★두르는 자(_dotWrapRange)와 ★지키는 자
   (normalizeDotSpans)가 ★이 한 벌을 쓴다. ⛔두 자리에 베껴 적으면 공백 규약이 갈린다.
   ★공백엔 점을 ★안 찍는다(「세 글자 선택 → 점 3개」가 발주의 말이고, 공백은 글자가 아니다).
   ★코드포인트 단위로 돈다(for…of) — 한글·이모지가 반 토막 나지 않는다. */
const _dotSplitTextNode = (t, made) => {
  const parent = t.parentNode;
  if (!parent) return;
  const seq = document.createDocumentFragment();
  for (const ch of t.nodeValue) {
    if (!ch.trim()) { seq.appendChild(document.createTextNode(ch)); continue; }
    const sp = document.createElement('span');
    sp.className = DOT_CLASS;
    sp.textContent = ch;
    seq.appendChild(sp);
    if (made) made.push(sp);
  }
  parent.replaceChild(seq, t);
};
/* ★★빈 껍데기 걷기 — `Range.extractContents()` 는 «반쯤 걸친» 요소를 쪼개면서 ★빈 복제를 ★남긴다.
 *   점 span 은 글자 ★하나만 담으므로 쪼개진 쪽은 ★반드시 비는데, ★빈 .tb-dot 도 ::before 를 ★그린다
 *   ⇒ ★글자 없는 «유령 점»이 생긴다.
 *   2026-10-08 실측(D13, 'BBB' 에 점 → "A BBB" 로 겹쳐 다시 두르기):
 *     점 span ★5개 / 점 달린 글자 ★4자("ABBB") · 남은 자리번호 ["-1.5","-0.5","0.5","1.5",★"1"]
 *     — 마지막 "1" 이 첫 두르기에서 살아남은 ★빈 껍데기였다.
 *   ⛔「글자 수 = 점 수」만 세는 검사는 이걸 ★못 본다(글자는 4자로 맞다). span 수를 ★같이 세라.
 * ★★걷은 수를 ★돌려준다 — 부른 쪽이 「DOM 이 바뀌었나」로 캐럿 되살리기를 판정한다. */
const _dotPrune = (el) => {
  if (!el) return 0;
  let n = 0;
  for (const sp of _dotSpans(el)) {
    if ((sp.textContent || '').length) continue;
    if (!sp.firstChild) { sp.remove(); n++; }   // 아무것도 안 들었다 → 지운다
    else { _unwrap(sp); n++; }                  // <br> 등이 들었다 → 껍데기만 벗긴다(내용은 지키고)
  }
  return n;
};

/* ★불변식을 ★다시 세운다. 돌려주는 값 = ★DOM 을 건드린 횟수(0 이면 아무것도 안 했다).
   ★손볼 span 의 꼴 ★둘뿐이다:
     ⒜ 글자가 ★둘 이상 든 span   — 타자가 span ★안으로 들어간 자리(이 결함의 본체)
     ⒝ ★공백만 든 span          — 점은 공백에 안 찍는다(쪼개는 자의 규약) ⇒ 껍데기를 벗긴다
   ★요소를 품은 span(<br> 등)은 ★안 건드린다 — 그건 _dotPrune 몫이다. */
export function normalizeDotSpans(contentEl) {
  if (!contentEl) return 0;
  const needs = (sp) => {
    if (sp.children.length) return false;
    const s = sp.textContent || '';
    if (!s) return false;                       // 빈 껍데기 = _dotPrune 몫
    return [...s].length > 1 || !s.trim();
  };
  const over = _dotSpans(contentEl).filter(needs);
  const had = _dotSpans(contentEl).length;
  for (const sp of over) {
    const t = document.createTextNode(sp.textContent);
    sp.parentNode.replaceChild(t, sp);          // 껍데기를 벗겨 글자만 남기고
    _dotSplitTextNode(t, null);                 // ★쪼개는 자 한 벌로 다시 두른다
  }
  const pruned = _dotPrune(contentEl);
  const spans = _dotSpans(contentEl);
  if (over.length || pruned || spans.length !== had) _dotReindex(spans);
  return over.length + pruned;
}

/* ── 캐럿을 «글자 수»로 적어 두고 되살린다 ───────────────────────────────────────────
 * ★노드로 적으면 ★못 쓴다 — 우리가 그 노드를 ★바로 지운다(span 을 쪼개니까).
 * ★`Range.toString().length` 와 ★텍스트 노드 길이 합은 ★같은 자다(둘 다 텍스트만 잇는다). */
function _caretCharOffset(root) {
  const s = (typeof window !== 'undefined') ? window.getSelection() : null;
  if (!s || !s.rangeCount || !s.isCollapsed) return null;
  const n = s.focusNode;
  if (!n || !root || !root.contains(n)) return null;
  try {
    const r = document.createRange();
    r.setStart(root, 0);
    r.setEnd(n, s.focusOffset);
    return r.toString().length;
  } catch (_) { return null; }
}
function _putCaret(node, off) {
  try {
    const r = document.createRange();
    r.setStart(node, off); r.collapse(true);
    const s = window.getSelection();
    s.removeAllRanges(); s.addRange(r);
    return true;
  } catch (_) { return false; }
}
function _restoreCaretAtCharOffset(root, want) {
  if (want == null || !root) return false;
  let seen = 0, last = null;
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let t;
  while ((t = w.nextNode())) {
    const len = t.nodeValue.length;
    if (want <= seen + len) return _putCaret(t, want - seen);
    seen += len; last = t;
  }
  return last ? _putCaret(last, last.nodeValue.length) : false;
}

/* 위임 — 글자칸(contenteditable) 안에 점이 ★있을 때만 돈다. ⛔패널 숫자칸은 contentEditable 이 아니다.
   ★IME 조립 중(`isComposing`)엔 ★손대지 않는다 — 한글 조립 중 span 을 쪼개면 조립이 깨진다.
     ⇒ 조립이 ★끝난 뒤(`compositionend`) 같은 자로 다시 센다(두 번 돌아도 ★같은 결과다 — ★멱등).
   ★★`paste` 도 ★같이 듣는다 — 2026-10-09 실측: 붙여넣기는 ★`input` 이 ★안 온다.
     block-drag.js 의 글자칸 paste 핸들러가 `preventDefault()` 뒤 ★제 손으로 텍스트 노드를 꽂기 때문이다
     (잰 값: 점 span 에 'PQ' 를 붙여 span 이 ★'가PQ' ⇒ 글자 7 / 그려진 점 ★5).
     ⇒ ★위임이 ★버블에서 돌아 그 꽂기 ★뒤에 센다(`preventDefault` 는 전파를 ★안 막는다).
     ⛔합성 `input` 을 ★되쏘지 않았다 — 남의 input 리스너를 ★내가 부르는 꼴이 된다. */
const _dotHostOf = (t) => {
  const el = (t && t.nodeType === 1) ? t : (t && t.parentElement) || null;
  if (!el || !el.isContentEditable) return null;
  return el.closest('[contenteditable="true"], [contenteditable=""]') || el;
};
export function keepDotSpansOnEdit(ev) {
  if (ev && ev.isComposing) return 0;
  const host = _dotHostOf(ev && ev.target);
  if (!host || !host.querySelector('span.' + DOT_CLASS)) return 0;
  const want = _caretCharOffset(host);
  const touched = normalizeDotSpans(host);
  if (touched) _restoreCaretAtCharOffset(host, want);
  return touched;
}
if (typeof document !== 'undefined') {
  document.addEventListener('input', keepDotSpansOnEdit);
  document.addEventListener('compositionend', keepDotSpansOnEdit);
  document.addEventListener('paste', keepDotSpansOnEdit);
}

export function wireTextEditSection({ tb, ctx, currentColorAlpha }) {
  /* ★선택 저장·복원 = js/props/_text-selection.js 한 벌. 여기엔 저장 변수가 «없다». */
  const hasSel = () => !!getSavedTextSelection(ctx.contentEl);

  /* ★★「최근 효과」에 ★한 벌을 쌓는다 (2026-10-08 현빈 「저장한 스타일도 ★복사할수 있게」).
     ★부르는 자리 = ★그 효과의 ★commit 지점 ★뿐이다(input 중에는 ★안 쌓는다 — 끄는 중의 값이 큐를 채운다).
     ★«무엇이 한 벌인가»는 ★여기가 ★모른다 — text-style-kinds.js 가 ★그 명부다.
     ★«같으면 쓰기 없음»·«창 안이면 맨 앞을 덮는다»는 ★저장소가 한다(design-system.js).
       ⇒ ★여기서 ★조건을 ★또 걸지 않는다(걸면 ★명부가 둘이 된다). */
  const _pushStyle = (k) => {
    try {
      const v = captureTextStyle(k, tb, ctx.contentEl);
      if (v) window.DesignSystem?.pushTextStyleHistory?.(k, v);
    } catch (e) { console.warn('[text-style] 쌓기 실패:', k, e); }
  };

  const applyExecCmd = (savedSel, cmd, val = null) => {
    if (!savedSel) return false;
    const wasEditable = ctx.contentEl.contentEditable;
    ctx.contentEl.contentEditable = 'true';
    ctx.contentEl.focus();
    const sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(savedSel);
    if (val) document.execCommand(cmd, false, val);
    else document.execCommand(cmd, false, null);
    ctx.contentEl.contentEditable = wasEditable;
    return true;
  };

  /* ── 폰트 크기 ── 선택이 있으면 그 글자만 <span>, 없으면 블럭 전체 */
  const sizeNumber = document.getElementById('txt-size-number');
  /* 현빈 13133 95 · 지디 ⓐ(앞으로만) — 선택이 글자 «전체»(첫 글자~끝 글자 · 앞뒤 빈 줄·<br> 무시)를 덮으면 블럭 전체 길(아래 !range 갈래)로.
     옛 길은 ⌘A 로 다 골라도 span 으로 감싸 바깥 tb-body 는 기본 크기(36)로 남아 줄 높이가 바깥 기준으로 커졌다(qa13133 z5ccaqx 실측) · 부분 선택은 span 그대로 · 옛 저장본 손 0 */
  const _coversAll = (range, el) => {
    if (!range || !el || !(el.textContent || '').trim()) return false;
    try {
      const pre = document.createRange(); pre.setStart(el, 0); pre.setEnd(range.startContainer, range.startOffset);
      const post = document.createRange(); post.setStart(range.endContainer, range.endOffset); post.setEnd(el, el.childNodes.length);
      return !pre.toString().trim() && !post.toString().trim();
    } catch (_) { return false; }
  };
  const applySizeToSel = (v) => withTextSelection((range, host) => {
    const _whole = _coversAll(range, ctx.contentEl);
    if (!range || _whole) {
      // selection 없으면 전체 일괄 적용 — mix 상태 부분 span들 정리
      if (ctx.contentEl) {
        /* ★325 — 자유변형이 걸린 글상자: 글자와 «같은 k» 로 네 점·재는 폭을 곱한다(오버레이 끌기가 쓰던 그 문). 안 그러면 테두리·격자는 옛 크기로 남고 옛 폭에서 줄이 꺾인다. */
        const ftBase = window.ftScaleBase?.(tb);
        const fs0 = parseFloat(getComputedStyle(ctx.contentEl).fontSize);
        ctx.contentEl.querySelectorAll('span[style*="font-size"]').forEach(s => {
          s.style.fontSize = '';
          const styleStr = s.getAttribute('style') || '';
          if (!styleStr.replace(/;|\s/g, '')) {
            const parent = s.parentNode;
            while (s.firstChild) parent.insertBefore(s.firstChild, s);
            parent.removeChild(s);
          }
        });
        ctx.contentEl.style.fontSize = v + 'px';
        if (ftBase && fs0 > 0) window.ftScaleTo?.(tb, ftBase, v / fs0);
      }
      if (_whole) { const nr = document.createRange(); nr.selectNodeContents(ctx.contentEl); return nr; }   // 전체 덮은 선택 = 정리 뒤 글자 전체를 다시 고른 채로(span 을 풀며 옛 범위 마디가 옮겨짐)
      return null;
    }
    return applyStyleToRange(range, host, 'fontSize', v + 'px');
  }, { within: ctx.contentEl });

  /* ★적용 «시점»: 피그마 = 편집 나갈 때 적용 / 고디터 = Enter·blur 에 적용(커밋 가드)·Esc 되돌림.
     일부러 다르다(2026-10-03 지디 판정). — 타이핑 중 'input' 은 prop-number-commit-guard.js 가 유예하고,
     Enter·blur 의 합성 input 이 여기 온다. ⛔이 시점을 바꾸지 마라. */
  sizeNumber.addEventListener('input', () => {
    const v = Math.min(800, Math.max(8, parseInt(sizeNumber.value)||8));
    applySizeToSel(v);
  });
  sizeNumber.addEventListener('change', () => { window.pushHistory?.(); });

  /* ★편집으로 «돌아올 때» 크기 칸의 Mixed 를 다시 잰다(Evaluator 2026-10-03 x3: 36/60 이 섞였는데 ⌘A·Esc 뒤 「60」).
     옛 판은 패널 칸을 누르면 편집이 끝나 블럭을 다시 누를 때 패널이 통째로 다시 그려졌다(→ Mix). 지금은 편집이
     «세워져» 있다가 그대로 이어지므로(다시 편집·Q 입력이 되는 까닭) 패널이 안 다시 그려진다 ⇒ 같은 판정만 여기서 한다.
     (㉠ 「돌아올 때 세움을 끝내고 다시 그리기」는 R2 를 고치지만 «한 번 클릭으로 편집 이어가기»를 죽였다 — R7 빨강, 2026-10-03 실측.)
     판정·칸 꼴은 패널을 처음 그릴 때와 «같은» 것(detectMix · _typo-section 의 Mix 칸: value "" · placeholder "Mix" · data-empty="invalid"). */
  //   ⚠️패널은 블럭마다 여러 번 다시 그려진다 — 글자칸에 «한 벌»만 걸고 칸은 id 로 그때 찾는다(리스너 누적 금지).
  if (!ctx.contentEl._mixRefreshBound) {
    ctx.contentEl._mixRefreshBound = true;
    const el = ctx.contentEl;
    /* ★1020t2d3 ㉡(지디 (47)) — 「폰트크기 외 색상 등 mix 나는 칸 전부」: 크기 하나만 다시 재던 것을 셋(크기·굵기·색)으로.
       칠하기는 prop-text-mix-detect.js paintMixFields «한 벌»(편집 중 선택 따라가기와 같은 것). */
    el.addEventListener('focusin', () => requestAnimationFrame(() => {
      /* 범위 = 지금 선택이 이 글자칸 안이면 그것(prop-text.js 패널과 같은 ㉠ 규약) · 아니면 블럭 전체 —
         ⛔블럭 전체로만 재면 커서가 BBB 안인데 ㉠ 이 보인 60·700 을 여기서 Mix 로 덮는다.
         ★한 프레임 뒤에 잰다 — focusin 순간엔 선택이 잠깐 맨 앞에 접혀 있다(패널 다시 그리기 중 포커스 복귀 · 실측:
           전체 선택인데 이 자리가 AAA 만 보고 Mix 를 «빨강 FF0000» 으로 덮었다). prop-text.js selectionchange 도 rAF 로 잰다. */
      if (!el.isConnected) return;
      const s = window.getSelection();
      const r0 = s && s.rangeCount ? s.getRangeAt(0) : null;
      const mix = detectMix(el, { range: r0 && el.contains(r0.commonAncestorContainer) ? r0 : null });
      const tb = el.closest('.text-block');
      if (tb) tb._mixKey = mixKeyOf(mix);
      paintMixFields(el, mix);
    }));
  }

  /* ── 색상 ── (Figma b: selection 없으면 효과 X) */
  const colorPicker = document.getElementById('txt-color');
  const colorHex    = document.getElementById('txt-color-hex');
  const colorAlpha  = document.getElementById('txt-color-alpha');
  const colorSwatch = colorPicker.closest('.prop-color-swatch');
  let _txtAlpha = currentColorAlpha;
  /* 「마지막 유효값」 — hex 칸의 blur 복원 기준. ''=아무도 안 정했다(Mix·미지정 갈래).
     ⚠️선언은 «여기»다 — _syncGradUi 가 배선보다 «먼저» 불릴 수 있어 TDZ 를 피한다. */
  let _txtLastHex = parseHex6(colorHex.value || '') || '';

  // (선택 저장은 _text-selection.js 의 패널 pointerdown/mousedown 위임이 «먼저» 한다 — 칸마다 걸지 않는다.)

  const _buildColor = () => {
    const h = (colorPicker.value || '#000000').replace('#','');
    const r = parseInt(h.slice(0,2), 16);
    const g = parseInt(h.slice(2,4), 16);
    const b = parseInt(h.slice(4,6), 16);
    const a = Math.max(0, Math.min(1, _txtAlpha / 100));
    return a >= 1 ? colorPicker.value : `rgba(${r},${g},${b},${a})`;
  };

  const applyColorToSel = (color) => withTextSelection((range, host) => {
    if (!range) {
      // selection 없으면 전체 contentEl에 일괄 적용
      // mix 상태(내부 span별 부분 색)를 풀어줘야 contentEl.style.color가 우선됨
      // 0918r2 textgrad: 단색 전체 = 그라데이션 해제 + 재오픈 시드 폐기(다음에 솔리드 탭으로 열린다)
      _applyColorWholeEditable(color, ctx.contentEl);
      delete colorPicker.dataset.cpGradient;
      _syncGradUi();
      return null;
    }
    // 부분 선택 — 전역 primitive 로 위임. 범위가 이미 span 하나 전체면 그 span 을 다시 쓴다(겹 span 금지).
    return _applyColorSpanToRange(color, host, range, spanExactlyCovering(range)).span;
  }, { within: ctx.contentEl });

  colorPicker.addEventListener('input', () => {
    const c = _buildColor();
    applyColorToSel(c);
    colorHex.value = colorPicker.value.replace('#','').toUpperCase();
    _txtLastHex = colorPicker.value;      // 피커로 고른 색도 「마지막 유효값」(blur 복원 기준)
    colorSwatch.style.background = c;
  });
  colorPicker.addEventListener('change', () => { window.pushHistory?.(); });

  /* ── 글자 그라데이션 (0918r2 textgrad · T-059 확장, 현빈 결정 = 피그마 기준) ──
     탭 능력: 제목·본문·캡션 = 단색+그라데이션, 라벨·불릿·곡선·말풍선 = 단색만(이유 툴팁).
     그라데이션 탭 한 번 = color-picker _activateTab → goya-cp:gradient(+commit) 동기 1회 = 되돌리기 1단위.
     ★colorPicker.value 는 건드리지 않는다 — 솔리드 탭으로 돌아가면 그 값(=마지막 단색)이 다시 칠해진다. */
  function _syncGradUi() {
    const el = ctx.contentEl;
    const g = getTextGradient(el);
    if (g) {
      colorSwatch.style.background = g.css;
      if (g.stops[0]) { colorHex.value = g.stops[0].color.replace('#', '').toUpperCase(); _txtLastHex = g.stops[0].color; }
    }
    setFillKindName(colorHex, g ? fillKindOfCss(g.css) : 'solid');   // 표준 Fill F4 — 그라데이션 = 이름칸 «Linear/Radial»(읽기 전용) · 단색 = HEX 로 풂
    // 형광펜은 그라데이션과 함께 못 쓴다(블럭 형광펜은 글자 모양으로 잘려 «글자 속 색»이 된다)
    const hl = document.getElementById('txt-highlight-btn');
    if (hl) {
      hl.disabled = !!g;
      const en = Object.values(globalThis.dstdApply?.FAMILY || {}).some(Boolean);   // 켬(깃발 하나라도) = 영어(대성 낱말) · 그릴 때 읽음 · 끔 = 옛 한글 그대로
      hl.title = g ? (en ? "Gradient text can't be highlighted — switch to a solid color to turn it on" : '그라데이션 글자엔 형광펜을 쓸 수 없어요 (단색으로 바꾸면 켜져요)') : (en ? 'Highlight (as wide as the text — or just the selected text)' : '형광펜 (선택 영역 배경칠)');
    }
    /* ★범위 글로우도 그라데이션과 함께 못 쓴다(1012t1E2 · 계획 P2 실측) — 글자가 투명 채움이라 span 의 text-shadow 가
       ★글자 위로 비쳐 그라데이션이 지워져 보인다. 블럭 전체 글로우는 .tgs(SVG 필터)로 글자 «뒤»에 옮겨지지만 span 은 못 옮긴다. */
    const gl = document.getElementById('txt-glow-btn');
    if (gl) {
      gl.disabled = !!g;
      const en = Object.values(globalThis.dstdApply?.FAMILY || {}).some(Boolean);
      gl.title = g ? (en ? "Gradient text can't glow — the light would cover it. Switch to a solid color to turn it on" : '그라데이션 글자엔 글로우를 쓸 수 없어요 (빛이 글자를 덮어요 — 단색으로 바꾸면 켜져요)') : (en ? 'Glow (just the selected text, if any is selected)' : '글로우 (선택이 있으면 그 글자만)');
    }
  }
  function _gateTextModes() {
    const why = textGradientBlockedReason(ctx.contentEl);   // 라벨·불릿 등 / 칠하는 글자 효과(메탈릭 등)
    const ok = !why;
    colorPicker.dataset.cpModes = ok ? 'solid,gradient' : 'solid';
    colorPicker.dataset.cpModesNote = ok ? '글자색은 이미지 채우기를 지원하지 않아요' : why;
    // 재오픈 시드 = 블럭의 «실제» 그라데이션(기본값으로 덮어쓰지 않게) — 저장소(인라인 스타일)에서 매번 되읽는다.
    const g = ok ? getTextGradient(ctx.contentEl) : null;
    if (g) colorPicker.dataset.cpGradient = JSON.stringify({ type: g.type, angle: g.angle, stops: g.stops });
    else delete colorPicker.dataset.cpGradient;
  }
  _gateTextModes();
  _syncGradUi();
  // 타입 전환(본문→라벨 등)이 게이트를 다시 계산하게 노출
  colorPicker.__textGradRegate = () => { _gateTextModes(); _syncGradUi(); };

  // ★스와치 mousedown 은 color-picker 의 document(capture) 델리게이션이 «먼저» 받아 피커를 연다 —
  //   그보다 앞(window capture)에서 시드를 고쳐 둔다: 부분 선택이 있으면 솔리드로(부분 단색),
  //   없으면 블럭 실제 그라데이션으로.
  const _preOpen = (e) => {
    if (!colorSwatch.isConnected) { window.removeEventListener('mousedown', _preOpen, true); return; }
    if (!colorSwatch.contains(e.target)) return;
    _gateTextModes();
    if (hasSel()) delete colorPicker.dataset.cpGradient;
  };
  if (window.__textGradPreOpen) window.removeEventListener('mousedown', window.__textGradPreOpen, true);
  window.__textGradPreOpen = _preOpen;
  window.addEventListener('mousedown', _preOpen, true);

  const _onGrad = (e, commit) => {
    const d = e.detail;
    if (!d || !d.css) return;
    if (!applyTextGradient(ctx.contentEl, d, { commit })) return;
    if (commit) _pushStyle('grad');
    clearTextSelection();   // 그라데이션은 블럭 전체 — 이후 솔리드 복귀도 전체
    try {
      colorPicker.dataset.cpGradient = JSON.stringify({ type: d.type, angle: d.angle, stops: d.stops });
    } catch (_) {}
    _syncGradUi();
    // 팝업에서 각도·스탑을 바꾸면 캔버스 바도 따라 재배치(도형·배너와 같은 패턴).
    // 이 핸들러는 «팝업 조작»('goya-cp:gradient')에서만 불린다 — 캔버스 드래그는 sync 경로라 안 온다.
    window.showGradientLine?.(tb);
  };
  colorPicker.addEventListener('goya-cp:gradient', (e) => _onGrad(e, false));
  colorPicker.addEventListener('goya-cp:gradient-commit', (e) => _onGrad(e, true));
  /* ── 0920b textgrad-bar: 캔버스 그라데이션 바 ──
   * 블럭을 고르는 순간 켠다 — 그라데이션이 «안» 걸린 글자면 getGradientTarget 이 null 이라 no-op.
   * bindGradientLinePicker 는 재오픈 시드(dataset.cpGradient)와 «선택 스탑» 양방향 동기를 붙인다. */
  window.showGradientLine?.(tb);
  window.bindGradientLinePicker?.(tb, colorPicker);
  /* 글자색 hex — 배선은 color-picker.js 의 wireHexText 한 자리(2026-09-21 픽스 라운드).
     손사본이던 때는 무효값이 «말없이» 무시됐고(빨간 표시 없음) 커밋(change→pushHistory)도 없었다.
     ★빈 값 = 「안 정했다」(Mix 포함 placeholder 갈래) — 값으로 굳히지 않는다. */
  wireHexText(colorHex, {
    parse: (raw) => (String(raw ?? '').trim() === '' ? '' : parseHex6(raw)),
    format: (v) => (v ? formatHex6(v) : ''),
    getCurrent: () => _txtLastHex,
    onApply: (v) => {
      if (!v) return;                       // 빈 칸 = 미지정 — 옛 동작(no-op)과 같다
      _txtLastHex = v;
      colorPicker.value = v;
      const c = _buildColor();
      applyColorToSel(c);
      colorSwatch.style.background = c;
    },
    onCommit: (v) => { if (v) window.pushHistory?.(); },
  });
  colorAlpha.addEventListener('input', () => {
    const p = alphaFromText(colorAlpha.value);
    if (p === null) return;
    _txtAlpha = p;
    const c = _buildColor();
    applyColorToSel(c);
    colorSwatch.style.background = c;
  });
  colorAlpha.addEventListener('blur', () => { colorAlpha.value = String(_txtAlpha); });
  colorAlpha.addEventListener('change', () => { noticeAlphaText(colorAlpha.value, _txtAlpha); window.pushHistory?.(); });

  /* ── ⑨ 인라인 서식 버튼 (굵게 / 기울임 / 형광펜) ──
   * 규약은 취소선 버튼과 동일: 부분 선택이 있으면 그 영역만(execCommand), 없으면 블록 전체 토글.
   *   ⚠️버튼을 누르면 contentEl 이 blur 되므로 «mousedown 시점»에 selection 을 스냅샷해야 한다
   *     (click 때 읽으면 이미 사라진 뒤다 — 취소선이 쓰던 것과 같은 함정).
   *   ⚠️블록 전체로 켤 땐 내부 부분서식 잔재를 먼저 걷어내야 «블록 스타일이 단일 소스»가 된다.
   *     (안 걷어내면 껐는데도 일부 글자만 굵게 남는다.)
   * ★형광펜은 2026-10-06 에 이 규약에서 «빠졌다» — 아래 전용 배선을 보라(무선택도 «글자 길이»).
   * ★형광펜 기본색은 앱에 이미 있는 값(--ui-highlight)을 그대로 쓰되, 이제 그 기본값을 ★CSS 가 들고 있다
   *   (css/editor-layout.css `.text-block { --tb-hl-color: var(--ui-highlight) }`).
   *   ⇒ 여기서 토큰을 읽어 두던 HL_COLOR 상수는 ★지웠다. 색을 안 고른 블럭은 인라인이 «없어서»
   *     토큰이 바뀌면 같이 따라온다(옛 판은 단추를 누른 순간 hex 가 굳었다).
   */

  // 부분서식 잔재 정리(_stripInlineResidue)는 잎 모듈 prop-text-utils.js 한 벌이다 — 굵기·글꼴 전체 갈래(prop-text-wireup-font.js)도 같은 것을 쓴다.

  // btnId 버튼 하나를 «부분=execCommand / 전체=블록 인라인 스타일» 규약으로 배선한다.
  const wireInlineStyleBtn = ({ btnId, cmd, cmdVal = null, tagSel, styleProp, isOn, setOn, setOff }) => {
    const btn = document.getElementById(btnId);
    if (!btn) return;
    btn.addEventListener('click', () => {
      const saved = getSavedTextSelection(ctx.contentEl)?.range || null;
      if (saved) {
        applyExecCmd(saved, cmd, cmdVal);
        window.pushHistory?.();
        window.scheduleAutoSave?.();
        return;
      }
      const el = ctx.contentEl;
      if (!el) return;
      const nowOn = !isOn(el);
      if (nowOn) {
        _stripInlineResidue(el, tagSel, styleProp);
        setOn(el);
      } else {
        _stripInlineResidue(el, tagSel, styleProp);
        setOff(el);
      }
      btn.classList.toggle('active', nowOn);
      window.pushHistory?.();
      window.scheduleAutoSave?.();
    });
  };

  wireInlineStyleBtn({
    btnId: 'txt-bold-btn', cmd: 'bold', tagSel: 'b, strong', styleProp: 'font-weight',
    isOn: el => parseInt(panelRenderedWeight(el), 10) >= 600,   // 묶음 B #16 — 그려진 굵기(옛: 인라인만 → CSS 600 제목에서 첫 클릭이 600→700 «안 바뀐 듯»)
    setOn: el => {
      el.style.fontWeight = '700';
      // 블록 굵기의 단일 소스는 weight select 다 — 표시를 어긋나게 두지 않는다.
      const sel = document.getElementById('txt-font-weight');
      if (sel) sel.value = '700';
    },
    setOff: el => {
      el.style.fontWeight = '400';
      const sel = document.getElementById('txt-font-weight');
      if (sel) sel.value = '400';
    },
  });

  wireInlineStyleBtn({
    btnId: 'txt-italic-btn', cmd: 'italic', tagSel: 'i, em', styleProp: 'font-style',
    isOn: el => el.style.fontStyle === 'italic',
    setOn: el => { el.style.fontStyle = 'italic'; },
    setOff: el => { el.style.fontStyle = ''; },
  });

  /* ── ★형광펜 (2026-10-06 현빈 tb_5bkw8dq: 「하이라이트 기능은 ★텍스트 길이만큼 해주고,
   *    ★색변경 및 ★하이라이트 바 높이 조절가능하게」) ───────────────────────────────────────
   * ★무엇이 달라졌나 — 옛 판은 «갈래가 둘»이었다:
   *     부분 선택 → execCommand('hiliteColor') ⇒ span 이 글자를 감싸 «글자 길이»  ✅
   *     무선택   → contentEl.style.backgroundColor ⇒ «블럭 상자» 전체            ❌ (실측 716px vs 글자 298px)
   *   같은 단추가 다르게 동작했다. ⇒ ★두 갈래를 «하나»로 합친다 — 무선택이면 글자 «전체»를 범위로 잡아
   *   같은 span 을 두른다. 그러면 길이·색·높이 셋이 한 기전(css .tb-hl)에서 나온다.
   * ⛔wireInlineStyleBtn 으로 되돌리지 마라 — 그 규약의 「무선택=블럭 인라인」이 바로 이 결함이다. */
  const _hlSpans = (el) => (el ? [...el.querySelectorAll('span.' + HL_CLASS)] : []);
  const _hlIsOn = isHighlightOn;   // ★판정은 이 파일 맨 위 «한 자리»에서만 온다(prop-text.js 도 그걸 쓴다)
  /* 새 꼴·옛 꼴·블럭 인라인을 «다» 걷는다 — 걷고 다시 두르므로 겹 span 이 안 쌓인다. */
  const _hlStripAll = (el) => {
    if (!el) return;
    _hlSpans(el).forEach(_unwrap);
    _stripInlineResidue(el, null, 'background-color');
    el.style.backgroundColor = '';
    el.normalize?.();
  };
  const _hlWrap = (range) => {
    const sp = document.createElement('span');
    sp.className = HL_CLASS;
    /* surroundContents 는 «부분만 걸친» 범위에서 던진다(여러 노드를 반쯤 덮을 때) — 그 때는 꺼내서 다시 넣는다. */
    try { range.surroundContents(sp); } catch (_) { sp.appendChild(range.extractContents()); range.insertNode(sp); }
    return sp;
  };
  /* 블럭 «전체»를 범위로. ⛔글자가 없으면 두르지 않는다 — 빈 span 은 획이 0폭이라 「눌렀는데 아무 일 없음」이 된다. */
  const _hlWrapWhole = (el) => {
    if (!el || !el.firstChild || !(el.textContent || '').trim()) return null;
    const r = document.createRange();
    r.selectNodeContents(el);
    return _hlWrap(r);
  };
  const _hlVarsOf = (el) => (el ? el.closest('.text-block') : null) || tb;
  /* 패널의 색·높이 칸을 함께 여닫는다 — 꺼져 있으면 정할 것이 없다. */
  /* ★줄 명부를 ★한 자리에 둔다 — ⛔요소를 ★하나씩 집어 오지 않는다(칸을 더하는 사람이 ★여기를 ★빠뜨린다.
     ★점 쪽 DOT_OPT_ROWS 가 ★먼저 그 꼴로 적혀 있다 — ★그것을 ★베낀다). */
  const HL_OPT_ROWS = ['txt-hl-color-row', 'txt-hl-h-row', 'txt-hl-y-row'];
  const _hlSyncOpts = (on) => {
    for (const k of HL_OPT_ROWS) {
      const e = document.getElementById(k);
      if (e) e.style.display = on ? 'flex' : 'none';
    }
    if (on) expandSection('typography');   // U2 — 드러낸 하위 칸 줄이 접힌 Typography 절 안에 숨지 않게(틀 expandSection)
  };
  const hlBtn = document.getElementById('txt-highlight-btn');
  if (hlBtn) {
    hlBtn.addEventListener('click', () => {
      const el = ctx.contentEl;
      if (!el) return;
      const saved = getSavedTextSelection(el)?.range || null;
      if (saved) {
        /* 부분 선택 — 그 글자만. ⛔블럭 전체 상태를 건드리지 않는다(선택 밖 획이 살아 있어야 한다). */
        _hlWrap(saved);
        clearTextSelection?.(el);
        hlBtn.classList.add('active');
        _hlSyncOpts(true);
      } else {
        const nowOn = !_hlIsOn(el);
        _hlStripAll(el);                       // 켜든 끄든 «먼저 걷는다» — 켤 때 겹 span, 끌 때 잔재를 같이 없앤다
        if (nowOn) _hlWrapWhole(el);
        hlBtn.classList.toggle('active', nowOn);
        _hlSyncOpts(nowOn);
      }
      if (_hlIsOn(ctx.contentEl)) _pushStyle('hl');
      window.pushHistory?.();
      window.scheduleAutoSave?.();
    });
  }

  /* ★색 — 정본은 ★.text-block 의 인라인 --tb-hl-color ★하나다(dataset 사본을 두지 «않는다» —
       그리는 값과 패널이 읽는 값이 갈리는 자리가 된다. 패널은 prop-text.js 에서 이 인라인을 읽는다).
     ★왜 span 이 아니라 «블럭»에 박나 — 한 블럭 안에 획이 여럿일 수 있고(부분 선택 반복), 그 전부가
       같은 색이어야 「형광펜 색」이 한 값이다. span 마다 박으면 명부가 획 수만큼 늘어난다.
     ★안 고른 블럭은 인라인이 «없다» ⇒ CSS 기본값(--ui-highlight)이 산다. */
  const _hlApplyColor = (c) => {
    const host = _hlVarsOf(ctx.contentEl);
    if (!host) return;
    host.style.setProperty('--tb-hl-color', c);
  };
  wireColorField('txt-hl-color', {
    initialAlpha: 100,
    onApply: (c) => _hlApplyColor(c),
    onCommit: () => { _pushStyle('hl'); window.pushHistory?.('형광펜 색'); window.scheduleAutoSave?.(); },
  });

  /* ★바 높이(%) — 100 = 글자를 다 덮는다 · 40 = 아래 40%만. 슬라이더와 숫자칸이 «같은 값»을 쓴다. */
  const _hlClampH = (v) => Math.min(100, Math.max(5, parseInt(v, 10) || 100));
  const _hlApplyH = (v) => {
    const host = _hlVarsOf(ctx.contentEl);
    if (!host) return;
    const n = _hlClampH(v);
    host.style.setProperty('--tb-hl-h', n + '%');   // ★정본은 이 인라인 하나(색과 같은 규약)
    return n;
  };
  const hlHRange = document.getElementById('txt-hl-h');
  const hlHNum   = document.getElementById('txt-hl-h-num');
  if (hlHRange && hlHNum) {
    const sync = (v, commit) => {
      const n = _hlApplyH(v);
      if (n == null) return;
      hlHRange.value = String(n); hlHNum.value = String(n);
      if (commit) { _pushStyle('hl'); window.pushHistory?.('형광펜 바 높이'); window.scheduleAutoSave?.(); }
    };
    hlHRange.addEventListener('input',  () => sync(hlHRange.value, false));
    hlHRange.addEventListener('change', () => sync(hlHRange.value, true));
    hlHNum.addEventListener('input',    () => sync(hlHNum.value, false));
    hlHNum.addEventListener('change',   () => sync(hlHNum.value, true));
  }

  /* ★획 세로자리(px) — 양수 = 아래. ★꼴은 ★바로 위 «바 높이»를 ★그대로, ★단위만 % → px 다.
     ★정본은 ★--tb-hl-y ★하나(색·높이와 ★같은 규약 — 그리는 자는 css 의 background-position).
     ⛔min/max 를 ★여기 ★되적지 않는다 — ★칸의 속성을 ★읽어 쓴다(점 쪽 DOT_FIELDS 가 먼저 그 꼴로 적었다.
       맨숫자를 두 벌 두면 ★마크업과 ★조용히 갈린다). */
  const hlYRange = document.getElementById('txt-hl-y');
  const hlYNum   = document.getElementById('txt-hl-y-num');
  if (hlYRange && hlYNum) {
    const lo = parseInt(hlYNum.min, 10), hi = parseInt(hlYNum.max, 10);
    const clampY = (v) => {
      const n = parseInt(v, 10);
      const base = Number.isFinite(n) ? n : 0;
      return Math.min(Number.isFinite(hi) ? hi : base, Math.max(Number.isFinite(lo) ? lo : base, base));
    };
    const syncY = (v, commit) => {
      const host = _hlVarsOf(ctx.contentEl);
      if (!host) return;
      const n = clampY(v);
      host.style.setProperty('--tb-hl-y', n + 'px');
      hlYRange.value = String(n); hlYNum.value = String(n);
      if (commit) { _pushStyle('hl'); window.pushHistory?.('형광펜 획 위치'); window.scheduleAutoSave?.(); }
    };
    hlYRange.addEventListener('input',  () => syncY(hlYRange.value, false));
    hlYRange.addEventListener('change', () => syncY(hlYRange.value, true));
    hlYNum.addEventListener('input',    () => syncY(hlYNum.value, false));
    hlYNum.addEventListener('change',   () => syncY(hlYNum.value, true));
  }

  /* ── 장식선 토글 — ★취소선(S)과 ★밑줄(U) ────────────────────────────────────
   * 규약은 B/I 와 같다: 부분 선택이 있으면 그 영역만(execCommand), 없으면 블록 전체 토글.
   *
   * ★★왜 «한 자리»인가 (⑤ · 2026-10-08) — 둘은 ★한 CSS 속성(text-decoration-line)에 ★같이 산다.
   *   각자 `el.style.textDecorationLine = 'underline'` 로 쓰면 ★다른 하나를 ★조용히 지운다
   *   (취소선 켠 글에 밑줄을 켜면 취소선이 사라지고, 그 반대도). 옛 취소선 배선이 바로 그 꼴이었다
   *   — 그땐 이 속성을 ★혼자 썼으니 맞았다. ⇒ 이제 «토큰 집합»으로 읽고 쓴다.
   *   ⛔한쪽을 다시 `= '…'` 단일 대입으로 되돌리지 마라. 그러면 다른 하나가 사라지는데
   *     「켜졌다」만 재는 시험은 ★그걸 못 본다(tests/dom/text-underline.dom.spec.js U3 가 그 자다).
   * ★켜짐 판정은 ★포함으로 — `=== 'line-through'` 는 둘 다 켜진 판을 «꺼짐»으로 읽는다.
   *   패널의 단추 표시(prop-text.js isStrike·isUnderline)도 ★같은 잣대(포함)를 쓴다 — 갈리면 거꾸로 간다.
   */
  const DECO_TOKENS = ['underline', 'line-through'];
  const _decoTokens = (el) => {
    const raw = String((el && (el.style.textDecorationLine || el.style.textDecoration)) || '');
    return new Set(DECO_TOKENS.filter(t => raw.includes(t)));
  };
  const _decoWrite = (el, set) => {
    /* ★순서는 DECO_TOKENS 고정 — Set 순회 순서(=누른 순서)로 쓰면 같은 상태가 두 문자열이 되어
       저장본·골든이 «같은 뜻인데 다른 바이트»로 갈린다. */
    const v = DECO_TOKENS.filter(t => set.has(t)).join(' ');
    if (v) el.style.textDecorationLine = v;
    else el.style.removeProperty('text-decoration-line');
    /* 옛 저장본의 ★축약형(text-decoration: line-through)이 남아 있으면 그게 이긴다 — 같이 걷는다. */
    if (DECO_TOKENS.some(t => (el.style.textDecoration || '').includes(t))) el.style.textDecoration = '';
  };
  /* 부분 적용 잔재 정리 — 블록 스타일이 «단일 소스»가 되도록. ⛔내 토큰만 걷는다(다른 하나를 안 건드린다). */
  const _stripDecoResidue = (el, token, tagSel) => {
    el.querySelectorAll(tagSel).forEach(_unwrap);
    el.querySelectorAll(`span[style*="${token}"]`).forEach(sp => {
      const set = _decoTokens(sp); set.delete(token); _decoWrite(sp, set);
      const styleStr = sp.getAttribute('style') || '';
      if (!styleStr.replace(/;|\s/g, '')) _unwrap(sp);
    });
  };
  /* ★onToggle — ★블록 전체 토글 뒤 ★그 단추의 «칸»을 여닫는다(형광펜 _hlSyncOpts·점 _dotSyncOpts 와 같은 일).
     ⛔부분 선택 갈래에서는 ★안 부른다 — 그 갈래는 ★블록 상태를 ★안 건드리므로 단추도 ★안 끈다(아래 early return).
     ★왜 ★인자인가 — 이 함수는 ★취소선과 ★밑줄 ★둘이 쓰고, ★칸이 있는 쪽은 ★밑줄 ★하나다. */
  const wireDecoBtn = ({ btnId, cmd, token, tagSel, onToggle }) => {
    const btn = document.getElementById(btnId);
    if (!btn) return;
    btn.addEventListener('click', () => {
      const saved = getSavedTextSelection(ctx.contentEl)?.range || null;
      if (saved) {
        // 부분 선택: 선택 영역만 토글 (execCommand 가 <u>/<strike> 토글을 처리한다)
        applyExecCmd(saved, cmd);
        window.pushHistory?.();
        return;
      }
      const el = ctx.contentEl;
      if (!el) return;
      const set = _decoTokens(el);
      const nowOn = !set.has(token);
      _stripDecoResidue(el, token, tagSel);
      if (nowOn) set.add(token); else set.delete(token);
      _decoWrite(el, set);
      btn.classList.toggle('active', nowOn);
      onToggle?.(nowOn);
      window.pushHistory?.();
    });
  };

  /* ★밑줄 칸 셋 (2026-10-08 현빈 「언더라인 기능도 ★두께 조절」) — 꺼져 있으면 «없다»(형광펜·점과 같은 규약). */
  const UL_OPT_ROWS = ['txt-ul-color-row', 'txt-ul-row'];
  const _ulSyncOpts = (on) => {
    for (const k of UL_OPT_ROWS) {
      const e = document.getElementById(k);
      if (e) e.style.display = on ? 'flex' : 'none';
    }
    if (on) expandSection('typography');   // U2 — 드러낸 하위 칸 줄이 접힌 Typography 절 안에 숨지 않게(틀 expandSection)
  };
  wireDecoBtn({ btnId: 'txt-strike-btn',    cmd: 'strikeThrough', token: 'line-through', tagSel: 'strike, s' });
  wireDecoBtn({ btnId: 'txt-underline-btn', cmd: 'underline',     token: 'underline',    tagSel: 'u',
    onToggle: (on) => { _ulSyncOpts(on); if (on) _pushStyle('ul'); } });

  /* ★밑줄 손잡이 — ★정본은 ★.text-block 의 인라인 --tb-ul-* ★하나씩(형광펜·점과 ★같은 규약).
     ★★«빈 값»의 뜻 = ★auto 로 ★되돌린다 ⇒ ★인라인을 ★지운다. ⛔0 으로 ★메우지 마라 — 0 은 «정했다»가 되어
       ★CSS 의 auto 를 끄고, ★두께 0 은 ★선을 ★없애 「켰는데 안 보인다」가 된다.
     ⚠️CSS 는 장식선 두께·색을 ★선별로 못 준다 ⇒ ★취소선이 같이 켜져 있으면 ★그것도 같이 바뀐다(칸 title 에 적었다). */
  const _ulVarsOf = (el) => (el ? el.closest('.text-block') : null) || tb;
  const UL_FIELDS = [
    { name: '--tb-ul-thick',  id: 'txt-ul-thick',  label: '밑줄 두께' },
    { name: '--tb-ul-offset', id: 'txt-ul-offset', label: '밑줄 위치' },
  ];
  for (const f of UL_FIELDS) {
    const el = document.getElementById(f.id);
    if (!el) continue;
    const lo = parseFloat(el.min), hi = parseFloat(el.max);
    const sync = (commit) => {
      const host = _ulVarsOf(ctx.contentEl);
      if (!host) return;
      const raw = String(el.value ?? '').trim();
      if (raw === '') {
        host.style.removeProperty(f.name);     // ★빈 값 = 자동으로 되돌린다
      } else {
        let n = parseFloat(raw);
        if (!Number.isFinite(n)) { host.style.removeProperty(f.name); el.value = ''; }
        else {
          if (Number.isFinite(hi)) n = Math.min(hi, n);
          if (Number.isFinite(lo)) n = Math.max(lo, n);
          host.style.setProperty(f.name, n + 'px');
          el.value = String(n);
        }
      }
      if (commit) { _pushStyle('ul'); window.pushHistory?.(f.label); window.scheduleAutoSave?.(); }
    };
    el.addEventListener('input',  () => sync(false));
    el.addEventListener('change', () => sync(true));
  }
  wireColorField('txt-ul-color', {
    initialAlpha: 100,
    onApply: (c) => { const h = _ulVarsOf(ctx.contentEl); if (h) h.style.setProperty('--tb-ul-color', c); },
    onCommit: () => { _pushStyle('ul'); window.pushHistory?.('밑줄 색'); window.scheduleAutoSave?.(); },
  });

  /* ── ★★「최근 효과」 줄 — ★누르면 ★이 글에 ★그대로 입힌다 ────────────────────────────────
   * (2026-10-08 현빈 「★저장한 스타일도 ★복사할수 있게 … ★최근 스타일을 선택할 수 있게」
   *  ＋ 지디 notes ★T14 「★그 형광펜 스타일로 ★다른 텍스트에 … ★매번 설정을 ★복붙하기가 ★귀찮아」
   *    ★T15 「★마찬가지 ★최근 효과 뜨게」 ⇒ ★T14 와 ★★같은 기계여야 한다)
   *
   * ★★«다른 텍스트에»가 ★어떻게 되나 — ★패널은 ★언제나 ★고른 블럭의 것이다.
   *   블럭 B 를 고르면 ★wireTextEditSection 이 ★B 로 ★다시 돈다 ⇒ ★여기 tb·ctx 가 ★B 다
   *   ⇒ ★칩을 누르면 ★B 에 입힌다. ⛔블럭을 가로지르는 기계가 ★따로 필요 ★없다.
   *   ★그 축은 tests/dom/text-style-recent.dom.spec.js ★C3 가 ★잰다(A 에서 쓰고 B 에 입힌다).
   *
   * ★★«켜고 → 입힌다»의 ★순서가 ★여기 ★한 곳에만 있다.
   *   ⛔text-style-kinds.js 로 ★옮기지 마라 — ★켜기는 ★DOM 쪼개기(span 두르기)라
   *     ★이 클로저가 ★가진 자다(_hlWrapWhole·_dotWrapWhole·_decoWrite). ★그 머리말에 같은 말을 적었다.
   * ★끝에 ★패널을 ★다시 그린다 — 칸 값(바 높이·Y·점 넷·밑줄 둘)이 ★입힌 값과 ★어긋나지 않게.
   *   ⛔칸을 ★하나씩 ★손으로 ★맞추지 않는다(그 목록이 ★둘째 명부가 된다).
   */
  const _applyRecentStyle = (k, v) => {
    const el = ctx.contentEl;
    if (!el) return;
    if (k === 'grad') {
      if (!v || typeof v.css !== 'string') return;
      if (!applyTextGradient(el, { css: v.css }, { commit: true })) return;
    } else if (k === 'hl') {
      if (!_hlIsOn(el)) { _hlStripAll(el); _hlWrapWhole(el); _hlSyncOpts(true); }
      applyTextStyleVars(k, _hlVarsOf(el), v);
      window.pushHistory?.('최근 형광펜');
    } else if (k === 'dot') {
      if (!isDotOn(el)) { _dotStripAll(el); _dotWrapWhole(el); _dotPrune(el); _dotSyncOpts(true); }
      applyTextStyleVars(k, _dotVarsOf(el), v);
      window.pushHistory?.('최근 점');
    } else if (k === 'ul') {
      const set = _decoTokens(el);
      if (!set.has('underline')) { _stripDecoResidue(el, 'underline', 'u'); set.add('underline'); _decoWrite(el, set); _ulSyncOpts(true); }
      applyTextStyleVars(k, _ulVarsOf(el), v);
      window.pushHistory?.('최근 밑줄');
    } else if (k === 'glow') {
      if (hasTextGradient(el)) return;          // ★단추와 같은 게이트 — 그라데이션 글자엔 못 건다(1012t1E2)
      if (!isGlowOn(el)) { _glowStripAll(el); _glowWrapWhole(el); _glowSyncOpts(true); syncRangeGlowBase(el); }
      applyTextStyleVars(k, _glowVarsOf(el), v);
      window.pushHistory?.('최근 글로우');
    } else return;
    window.scheduleAutoSave?.();
    /* ★칸 값을 ★입힌 값으로 ★다시 세운다 — 패널을 ★통째로 다시 그린다(앱의 ★제 길). */
    try { window.showTextProperties?.(tb); } catch (_) {}
  };
  wireAllTextStyleChips({ p: 'txt', onPick: _applyRecentStyle });
  /* ★스타일 번호 칸(1012t1E5) — 붙여넣기도 «같은 입히기 함수»를 탄다(켜기 → 입히기 · 히스토리 1칸 · 패널 다시 그리기). */
  wireTextStyleCodeFields({ p: 'txt', tb, contentEl: ctx.contentEl, onPick: _applyRecentStyle });

  /* ── ★점 찍기(방점) — 글자 ★위에 점, ★글자마다 하나 ─────────────────────────────────
   * (2026-10-08 수지 ⑥: 「텍스트 위 ★점 찍기(세 글자 선택→점 3개·간격·xy·크기·색상 변경)」 · ⚠️출처 2차)
   * ★기전을 «고르기 전에» 쟀다 — 표준 `text-emphasis` 는 ★개수·색만 주고 ★크기(연속)·★xy·★간격을
   *   ★못 준다(css/editor-layout.css 의 그 절 머리말에 실측값을 적었다). ⇒ ★글자마다 span ＋ ::before.
   * ★★「간격」의 ★뜻 = ★점끼리 ★좌우 간격(--tb-dot-gap)으로 읽었다. ★★미확정 — 출처가 ★2차고
   *   발주서는 「간격」이라고만 했다. ★xy 가 이미 오프셋이라 「점↔글자 거리」는 ★y 가 덮는다는 것이 까닭이다.
   *   ★지디가 수지께 확인을 올렸다(2026-10-08) — ★답이 오면 이 손잡이의 뜻이 바뀐다.
   * ★규약은 형광펜과 ★같다 — 네 값의 정본은 ★.text-block 의 인라인 --tb-dot-* ★하나씩이고,
   *   ★--tb-dot-i 「만」 span 마다다(「양쪽으로 퍼뜨리기」가 그 글자의 자리를 알아야 한다).
   * ⛔wireInlineStyleBtn·wireDecoBtn 으로 되돌리지 마라 — 이것은 «스타일 한 줄»이 아니라 ★DOM 쪼개기다.
   */
  /* ★★쪼개기·자리번호·껍데기 걷기는 ★모듈 바닥 ★한 벌이다(normalizeDotSpans 와 ★같은 자를 쓴다).
     ⛔여기에 ★사본을 다시 두지 마라 — 공백 규약·자리번호가 ★조용히 갈린다(명부가 둘이 된다). */
  /* 걷기 — 쪼갠 글자를 ★다시 하나로 합친다(normalize). 안 합치면 다음에 켤 때 토막이 쌓인다. */
  const _dotStripAll = (el) => {
    if (!el) return;
    _dotSpans(el).forEach(_unwrap);
    el.normalize?.();
  };
  /* 범위를 ★글자마다 span 으로 쪼갠다.
     ⛔이미 점이 있는 자리를 다시 두르면 ★겹친다 ⇒ 꺼낸 조각 안의 옛 점을 ★먼저 걷는다(D9). */
  const _dotWrapRange = (range) => {
    const frag = range.extractContents();
    frag.querySelectorAll('span.' + DOT_CLASS).forEach(_unwrap);
    frag.normalize?.();
    const texts = [];
    const w = document.createTreeWalker(frag, NodeFilter.SHOW_TEXT);
    let n; while ((n = w.nextNode())) texts.push(n);
    const made = [];
    for (const t of texts) _dotSplitTextNode(t, made);
    _dotReindex(made);
    range.insertNode(frag);
    return made;
  };
  /* 블럭 «전체»를 범위로. ⛔글자가 없으면 아무것도 안 한다(빈 span 은 「눌렀는데 아무 일 없음」이 된다). */
  const _dotWrapWhole = (el) => {
    if (!el || !el.firstChild || !(el.textContent || '').trim()) return [];
    const r = document.createRange();
    r.selectNodeContents(el);
    return _dotWrapRange(r);
  };
  /* (빈 껍데기 걷기 _dotPrune = ★모듈 바닥 한 벌 — 그 머리말에 D13 실측값이 있다.) */
  const _dotVarsOf = (el) => (el ? el.closest('.text-block') : null) || tb;
  const DOT_OPT_ROWS = ['txt-dot-color-row', 'txt-dot-size-row', 'txt-dot-gap-row', 'txt-dot-xy-row'];
  const _dotSyncOpts = (on) => {
    for (const k of DOT_OPT_ROWS) {
      const e = document.getElementById(k);
      if (e) e.style.display = on ? 'flex' : 'none';
    }
    if (on) expandSection('typography');   // U2 — 드러낸 하위 칸 줄이 접힌 Typography 절 안에 숨지 않게(틀 expandSection)
  };
  const dotBtn = document.getElementById('txt-dot-btn');
  if (dotBtn) {
    dotBtn.addEventListener('click', () => {
      const el = ctx.contentEl;
      if (!el) return;
      const saved = getSavedTextSelection(el)?.range || null;
      if (saved) {
        /* 부분 선택 — 그 글자만. ⛔블럭 전체 상태를 건드리지 않는다(선택 밖 점이 살아 있어야 한다). */
        _dotWrapRange(saved);
        _dotPrune(el);                         // ★꺼내기가 남긴 빈 껍데기 = 유령 점(바로 위 머리말)
        clearTextSelection?.(el);
        dotBtn.classList.add('active');
        _dotSyncOpts(true);
      } else {
        const nowOn = !isDotOn(el);
        _dotStripAll(el);                      // 켜든 끄든 «먼저 걷는다» — 켤 때 겹 span, 끌 때 잔재를 같이 없앤다
        if (nowOn) { _dotWrapWhole(el); _dotPrune(el); }
        dotBtn.classList.toggle('active', nowOn);
        _dotSyncOpts(nowOn);
      }
      if (isDotOn(ctx.contentEl)) _pushStyle('dot');
      window.pushHistory?.();
      window.scheduleAutoSave?.();
    });
  }

  /* ★네 값 — 정본은 ★.text-block 의 인라인 --tb-dot-* ★하나씩(형광펜 색·높이와 ★같은 규약).
     ★안 고른 블럭은 인라인이 «없다» ⇒ CSS 기본값이 산다(색 기본 currentColor = ★글자색을 따라온다).
     ★슬라이더와 숫자칸은 ★같은 값을 쓴다 — 명부가 둘이면 조용히 갈린다. */
  const _dotApplyVar = (name, v) => {
    const host = _dotVarsOf(ctx.contentEl);
    if (host) host.style.setProperty(name, v);
  };
  wireColorField('txt-dot-color', {
    initialAlpha: 100,
    onApply: (c) => _dotApplyVar('--tb-dot-color', c),
    onCommit: () => { _pushStyle('dot'); window.pushHistory?.('점 색'); window.scheduleAutoSave?.(); },
  });
  /* ★칸 표 — ★한 자리. ⛔배선마다 min/max 를 되적지 않는다(마크업과 두 벌이 되어 갈린다 —
     이 레포가 챗 블럭에서 이미 앓은 병이다. 여기선 ★칸의 min/max 속성을 ★읽어서 쓴다). */
  const DOT_FIELDS = [
    { name: '--tb-dot-size', num: 'txt-dot-size-num', range: 'txt-dot-size', label: '점 크기' },
    { name: '--tb-dot-gap',  num: 'txt-dot-gap-num',  range: 'txt-dot-gap',  label: '점 간격' },
    { name: '--tb-dot-x',    num: 'txt-dot-x',        range: null,           label: '점 X' },
    { name: '--tb-dot-y',    num: 'txt-dot-y',        range: null,           label: '점 Y' },
  ];
  for (const f of DOT_FIELDS) {
    const numEl = document.getElementById(f.num);
    if (!numEl) continue;
    const rangeEl = f.range ? document.getElementById(f.range) : null;
    const lo = parseInt(numEl.min, 10), hi = parseInt(numEl.max, 10);
    const clamp = (v) => {
      const n = parseInt(v, 10);
      const base = Number.isFinite(n) ? n : 0;
      return Math.min(Number.isFinite(hi) ? hi : base, Math.max(Number.isFinite(lo) ? lo : base, base));
    };
    const sync = (v, commit) => {
      const n = clamp(v);
      _dotApplyVar(f.name, n + 'px');
      numEl.value = String(n);
      if (rangeEl) rangeEl.value = String(n);
      if (commit) { _pushStyle('dot'); window.pushHistory?.(f.label); window.scheduleAutoSave?.(); }
    };
    numEl.addEventListener('input',  () => sync(numEl.value, false));
    numEl.addEventListener('change', () => sync(numEl.value, true));
    if (rangeEl) {
      rangeEl.addEventListener('input',  () => sync(rangeEl.value, false));
      rangeEl.addEventListener('change', () => sync(rangeEl.value, true));
    }
  }

  /* ── ★범위 글로우 — 선택한 글자에만 빛 (1012t1E2 · 2026-10-12) ─────────────────────────────
   * 현빈 원문: 「네온글로우 효과가 하나의 텍스트 블럭 전체에만 들어가는데 하이라이트 효과처럼 특정 영역선택후 입력도 가능하게」
   * ★규약은 형광펜과 ★같다(그 단추를 베꼈다): 선택이 있으면 그 글자만 span.tb-glow 로 두르고,
   *   없으면 «먼저 다 걷고» 켤 때만 글자 전체를 두른다(토글). 값은 .text-block 인라인 --tb-glow-color / --tb-glow-k 한 벌.
   * ★형광펜과 다른 한 가지 — 두를 때 꺼낸 조각 안의 옛 tb-glow 를 걷는다(겹 span 이면 안쪽이 바깥 겹을 다시 그릴 뿐이지만
   *   걷기 «한 번»에 다 사라지게 — 점 _dotWrapRange 의 D9 꼴).
   * ★두르거나 걷은 뒤 syncRangeGlowBase — span 이 글자칸의 그림자(Effects 글로우·Shadow)를 잃지 않게(모듈 위 머리말).
   * ⛔그라데이션 글자엔 막는다 — 위 _syncGradUi 가 단추를 disabled 로 둔다(이유는 title). */
  const _glowSpans = (el) => (el ? [...el.querySelectorAll('span.' + GLOW_CLASS)] : []);
  const _glowStripAll = (el) => {
    if (!el) return;
    _glowSpans(el).forEach(_unwrap);
    el.normalize?.();
  };
  const _glowWrap = (range) => {
    const sp = document.createElement('span');
    sp.className = GLOW_CLASS;
    const frag = range.extractContents();
    frag.querySelectorAll('span.' + GLOW_CLASS).forEach(_unwrap);
    sp.appendChild(frag);
    range.insertNode(sp);
    return sp;
  };
  /* 블럭 «전체»를 범위로. ⛔글자가 없으면 두르지 않는다(형광펜 _hlWrapWhole 과 같은 까닭). */
  const _glowWrapWhole = (el) => {
    if (!el || !el.firstChild || !(el.textContent || '').trim()) return null;
    const r = document.createRange();
    r.selectNodeContents(el);
    return _glowWrap(r);
  };
  const _glowVarsOf = (el) => (el ? el.closest('.text-block') : null) || tb;
  const GLOW_OPT_ROWS = ['txt-glow-color-row', 'txt-glow-k-row'];
  const _glowSyncOpts = (on) => {
    for (const k of GLOW_OPT_ROWS) {
      const e = document.getElementById(k);
      if (e) e.style.display = on ? 'flex' : 'none';
    }
    if (on) expandSection('typography');   // U2 — 드러낸 하위 칸 줄이 접힌 Typography 절 안에 숨지 않게(틀 expandSection)
  };
  const glowBtn = document.getElementById('txt-glow-btn');
  if (glowBtn) {
    glowBtn.addEventListener('click', () => {
      const el = ctx.contentEl;
      if (!el || glowBtn.disabled || hasTextGradient(el)) return;
      const saved = getSavedTextSelection(el)?.range || null;
      if (saved) {
        /* 부분 선택 — 그 글자만. ⛔블럭 전체 상태를 건드리지 않는다(선택 밖 빛이 살아 있어야 한다). */
        _glowWrap(saved);
        clearTextSelection?.(el);
        glowBtn.classList.add('active');
        _glowSyncOpts(true);
      } else {
        const nowOn = !isGlowOn(el);
        _glowStripAll(el);                     // 켜든 끄든 «먼저 걷는다» — 형광펜과 같은 규약
        if (nowOn) _glowWrapWhole(el);
        glowBtn.classList.toggle('active', nowOn);
        _glowSyncOpts(nowOn);
      }
      syncRangeGlowBase(el);
      if (isGlowOn(ctx.contentEl)) _pushStyle('glow');
      window.pushHistory?.();
      window.scheduleAutoSave?.();
    });
  }
  /* ★색 — 정본은 .text-block 인라인 --tb-glow-color 하나(형광펜 색과 같은 규약 · 불투명도는 색칸 % 가 rgba 로 싣는다). */
  wireColorField('txt-glow-color', {
    initialAlpha: 100,
    onApply: (c) => { const host = _glowVarsOf(ctx.contentEl); if (host) host.style.setProperty('--tb-glow-color', c); },
    onCommit: () => { _pushStyle('glow'); window.pushHistory?.('글로우 색'); window.scheduleAutoSave?.(); },
  });
  /* ★세기(0~100) → --tb-glow-k(0~1). css 가 겹 반경에 곱한다(가장 큰 겹 = 28px × k — Effects 글로우 기본 Blur 20 ≈ 28×0.7).
     ⛔min/max 를 여기 되적지 않는다 — 칸의 속성을 읽는다(형광펜 Y·점 DOT_FIELDS 와 같은 꼴). */
  const glowKRange = document.getElementById('txt-glow-k');
  const glowKNum   = document.getElementById('txt-glow-k-num');
  if (glowKRange && glowKNum) {
    const lo = parseInt(glowKNum.min, 10), hi = parseInt(glowKNum.max, 10);
    const clampK = (v) => {
      const n = parseInt(v, 10);
      const base = Number.isFinite(n) ? n : 0;
      return Math.min(Number.isFinite(hi) ? hi : base, Math.max(Number.isFinite(lo) ? lo : base, base));
    };
    const syncK = (v, commit) => {
      const host = _glowVarsOf(ctx.contentEl);
      if (!host) return;
      const n = clampK(v);
      host.style.setProperty('--tb-glow-k', String(n / 100));
      glowKRange.value = String(n); glowKNum.value = String(n);
      if (commit) { _pushStyle('glow'); window.pushHistory?.('글로우 세기'); window.scheduleAutoSave?.(); }
    };
    glowKRange.addEventListener('input',  () => syncK(glowKRange.value, false));
    glowKRange.addEventListener('change', () => syncK(glowKRange.value, true));
    glowKNum.addEventListener('input',    () => syncK(glowKNum.value, false));
    glowKNum.addEventListener('change',   () => syncK(glowKNum.value, true));
  }

  /* ── 컬러 변수 칩 (L3 동적 바인딩) ──
   * 정의된 컬러 변수를 칩으로 노출하고, 클릭 시 글자색을 var(--color-<name>, #hex)로 바인딩한다.
   * 정적 hex 복사가 아니므로 변수 값이 바뀌면 자동 반영(L3 핵심).
   * fallback hex를 함께 넣어 export(HTML)/var 미정의 환경에서도 graceful degrade. */
  const chipContainer = document.getElementById('txt-color-chips');
  if (chipContainer) {
    // 현재 블록(또는 selection span)이 참조 중인 변수명 → 칩 active 표시
    const getActiveName = () => {
      // selection 적용 중이면 그 span의 color, 아니면 contentEl의 color
      const _s = getSavedTextSelection(ctx.contentEl);
      const _sp = _s && spanExactlyCovering(_s.range);
      if (_sp && _sp.style.color) return parseColorVarName(_sp.style.color);
      return parseColorVarName(ctx.contentEl?.style.color);
    };
    wireColorVarChips({
      container: chipContainer,
      getActiveName,
      // fallback hex는 변수의 현재 hex 사용 (export/HTML에서 var 미해석 시 대체)
      getFallbackHex: (name, hex) => hex,
      onPick: (cssRef /* var(--color-name, #hex) */) => {
        applyColorToSel(cssRef);
        window.pushHistory?.();
        // 피커 UI 동기화: 바인딩된 변수의 fallback hex를 swatch/hex 입력에 반영
        const fbHex = (cssRef.match(/#([0-9a-fA-F]{3,8})/) || [])[0];
        if (fbHex && /^#[0-9a-fA-F]{6}$/.test(fbHex)) {
          colorPicker.value = fbHex;
          colorHex.value = fbHex.replace('#', '').toUpperCase();
          _txtLastHex = fbHex;
        }
        // var 바인딩 시 불투명도는 100으로 — 칩 색이 안 보이는 일 방지
        _txtAlpha = 100;
        if (colorAlpha) colorAlpha.value = '100';
        colorSwatch.style.background = cssRef;
        // (옛 판은 여기서 선택을 «버렸다» — 이제는 남긴다: 다음 조작도 같은 글자에 간다)
      },
    });
  }
}

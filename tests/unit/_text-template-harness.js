/* _text-template-harness — `js/props/prop-text-template.js` 를 «진짜로» 돌려보는 단 하나의 하네스.
 *
 * ★왜 있나 (2026-09-08, B단위 «타이포/채우기 절 뽑기»)
 *   Typography·Fill 절을 `_typo-section.js` 로 뽑아낼 때 「산출 HTML 이 한 글자도 안 바뀌었는가」를
 *   증명해야 한다. 그러려면 buildTextPropsHtml 을 «실제로» 부를 수 있어야 한다.
 *   ⛔검사가 마크업을 «베껴» 들고 있으면, 뽑기가 틀려도 검사와 코드가 나란히 틀린다.
 *     그래서 소스를 그대로 vm 에 올려 실행한다 — 선례: `_modal-harness.js`.
 *
 * ⛔ESM 문법과 «의존 모듈»만 최소로 채운다 — 본문은 한 글자도 안 건드린다.
 *   import 줄을 벗기는 대신, 벗겨진 이름들을 컨텍스트에 «진짜 구현»으로 넣어 준다
 *   (_fontDisplayName 은 prop-text-utils.js 원본을 같은 vm 에 올려서 쓴다 — 베끼지 않는다).
 *
 * ⚠️호출할 때마다 «새» 컨텍스트를 만든다. 검사끼리 모듈 상태를 나눠 갖지 않게.
 *
 * (파일명이 _ 로 시작해 테스트 글롭(`*.test.js` / `*.test.mjs`)에 안 걸린다 — 도구다.)
 * ★ESM(.mjs)에서는 createRequire 로 부른다:
 *     const { loadTextTemplate } = createRequire(import.meta.url)('./_text-template-harness.js');
 */
'use strict';
const assert = require('node:assert/strict');
const path = require('node:path');
const vm = require('node:vm');
const { readSrc } = require('./_srcread.js');

const ROOT = path.join(__dirname, '../..');
const TEMPLATE_REL = 'js/props/prop-text-template.js';
const UTILS_REL = 'js/props/prop-text-utils.js';
const TYPO_REL = 'js/props/_typo-section.js';
/* ★2026-09-20 — 오버레이 토글 버튼 마크업이 _helpers.js overlayToggleBtnHTML 로 빠졌다
   (세 패널 공용, 0920b-overlay-extend). 템플릿이 그 함수를 «실제로» 부르므로 같은 vm 에 올린다.
   ⛔여기 안 올리면 buildTextPropsHtml 이 ReferenceError 로 죽어 T1 골든이 통째로 빨강이 된다. */
const HELPERS_REL = 'js/props/_helpers.js';
/* ★2026-11-13 right-panel-unify U2 — 텍스트 패널이 «틀»(_panel-frame.js buildPanelHTML · sec)로 절을 그린다.
   틀은 _section-spec.js(순서·제목)와 _helpers.js(disclosureSectionHtml)를 쓴다 ⇒ 같은 vm 에 올린다(⛔안 올리면 ReferenceError 로 T1 통째 빨강).
   틀의 localStorage 는 vm 에 없다 — 틀이 typeof 가드로 «모두 펼침» 대역을 쓴다(골든 = 기본 펼침 상태). */
const SPEC_REL = 'js/props/_section-spec.js';
const FRAME_REL = 'js/props/_panel-frame.js';
/* ★U2 — 텍스트 패널의 Effects 절은 fx 명부(effects-registry.js window.fxSectionParts)가 낸다 — 앱엔 늘 실려 있다.
   ⛔템플릿에 «명부 없을 때» 갈래를 두지 않는다 ⇒ 하네스가 «진짜» 명부를 싣는다. 명부 끝의 window.addEventListener 는 대역.
   ★U6(지디 261113 · 인텔 9ec2dcacc T1 23351 ≠ 22367): 식구 0 판이면 Effects 절이 안 선다 — 앱(식구 늘 등록 · 계획 §2-1 Effects 절)과 다르고
     ca61b210e 골든(판정기가 FX_STUB 으로 씀)과도 어긋났다 ⇒ 시험 식구 둘(FX_STUB)을 «여기 한 벌»에 두고 판정기도 이걸 가져다 쓴다.
     반사·그림자 진짜 식구 파일은 DOM 을 만져 vm 에 못 싣는다 — 꼴만 같은 대역(카드는 fx1 상태에서만). */
const FX_REL = 'js/effects-registry.js';
/** 명부(지금 판)에 시험 식구 둘 — 그림자(옛 Shadow 절을 갈음 · t4-01) · 반사. tb.__fxReflect 이면 반사가 «걸린» 블럭. */
const FX_STUB = `;registerFxType({ key: 'shadow', label: '그림자', replaces: 'txt-shadow-section', supports: () => true, has: () => false, add() {}, card: () => '', wire() {} });
registerFxType({ key: 'reflect', label: '반사', supports: () => true, has: (el) => !!el.__fxReflect, add() {},
  card: (el, P) => '\\n        <div class="prop-cell-card" id="' + P + '-fxrf-card"><input type="range" class="prop-slider" id="' + P + '-fxrf-gap"></div>', wire() {} });`;

/** ESM 문법만 벗긴다(import 줄 · export 키워드). 본문은 그대로. */
function stripEsm(src, what) {
  const body = String(src)
    .replace(/^import[^\n]*\n/gm, '')
    .replace(/^export\s+/gm, '')
    .replace(/^export\s*\{[\s\S]*?\};\s*$/gm, '');
  assert.ok(!/^\s*import\s/m.test(body), `${what}: import 줄을 다 못 벗겼다 — 하네스를 고쳐라`);
  assert.ok(!/^\s*export\s/m.test(body), `${what}: export 를 다 못 벗겼다 — 하네스를 고쳐라`);
  return body;
}

/**
 * buildTextPropsHtml 을 «실제로» 실행 가능한 형태로 돌려준다.
 * 같은 vm 에 prop-text-utils.js(_fontDisplayName)와, 있으면 _typo-section.js 도 함께 올린다.
 * @returns {{ buildTextPropsHtml: Function, ctx: object }}
 */
function loadTextTemplate() {
  const fs = require('node:fs');
  const parts = [stripEsm(readSrc(ROOT, UTILS_REL), UTILS_REL), stripEsm(readSrc(ROOT, HELPERS_REL), HELPERS_REL),
    stripEsm(readSrc(ROOT, SPEC_REL), SPEC_REL), stripEsm(readSrc(ROOT, FRAME_REL), FRAME_REL),
    stripEsm(readSrc(ROOT, 'js/props/_stroke-section.js'), 'js/props/_stroke-section.js'), stripEsm(readSrc(ROOT, 'js/props/_fill-section.js'), 'js/props/_fill-section.js'),
    stripEsm(readSrc(ROOT, 'js/props/_appearance-section.js'), 'js/props/_appearance-section.js'),
    stripEsm(readSrc(ROOT, 'js/props/_layout-section.js'), 'js/props/_layout-section.js'),
    stripEsm(readSrc(ROOT, 'js/overlay-float.js'), 'js/overlay-float.js'),   /* ★전제(0.9.14 B11): 텍스트 정렬·X/Y = 부품 몸 → floatPositionRowHTML(실물 · 사본 0) */
    stripEsm(readSrc(ROOT, 'js/props/_position-section.js'), 'js/props/_position-section.js'),   /* ★전제(표준 Position · 시트 222): 텍스트 회전 줄·머리 = 부품(xy:false 라 overlay-float 안 부름) */   /* ★전제(표준 Layout C3): 텍스트 W/H·태그 높이·아이콘 크기·Gap = 부품 · 실물 그대로 */   /* ★전제(표준 Appearance A3): 태그 모서리 = 부품 · 실물 그대로(사본 0) */   /* ★전제(표준 Fill F4): _typo-section 이 fillSectionHTML 을 부른다 */   // 표준 Stroke 부품(현빈 261123) — 텍스트 strokeSection 이 부른다 · 색 칸은 부르는 쪽 colorHtml 이라 color-picker 안 올림
    stripEsm(readSrc(ROOT, 'js/props/_effects-section.js'), 'js/props/_effects-section.js')];   /* ★전제(표준 Effects 0.9.14 224): 말풍선·태그·아이콘텍스트 그림자 = 효과 줄 부품 · 실물 그대로 */   /* ★전제(표준 Layout C3): 텍스트 W/H·태그 높이·아이콘 크기·Gap = 부품 · 실물 그대로 */   /* ★전제(표준 Appearance A3): 태그 모서리 = 부품 · 실물 그대로(사본 0) */   /* ★전제(표준 Fill F4): _typo-section 이 fillSectionHTML 을 부른다 */   // 표준 Stroke 부품(현빈 261123) — 텍스트 strokeSection 이 부른다 · 색 칸은 부르는 쪽 colorHtml 이라 color-picker 안 올림

  // _typo-section.js 는 «추출 후»에만 존재한다 — 있으면 올리고, 없으면 (추출 전) 그냥 넘어간다.
  const typoPath = path.join(ROOT, TYPO_REL);
  if (fs.existsSync(typoPath)) parts.push(stripEsm(readSrc(ROOT, TYPO_REL), TYPO_REL));

  parts.push(stripEsm(readSrc(ROOT, FX_REL), FX_REL) + FX_STUB);
  parts.push(stripEsm(readSrc(ROOT, TEMPLATE_REL), TEMPLATE_REL));

  const ctx = {
    window: { getBlockBreadcrumb: () => 'Section 1 / Row 1', addEventListener() {} },
    console,
  };
  vm.createContext(ctx);
  vm.runInContext(parts.join('\n;\n') + '\n;globalThis.__T = { buildTextPropsHtml };',
    ctx, { filename: TEMPLATE_REL });
  assert.equal(typeof ctx.__T.buildTextPropsHtml, 'function',
    'buildTextPropsHtml 을 못 꺼냈다 — 하네스가 죽었다');
  return { buildTextPropsHtml: ctx.__T.buildTextPropsHtml, ctx };
}

/* ★골든 비교에 쓰는 «고정 상태». 값을 바꾸면 픽스처도 다시 떠야 한다 —
   그래서 여기 «한 곳»에만 둔다(검사와 생성기가 같은 것을 본다). */
const GOLDEN_STATE = {
  tb: { id: 'tb_golden', dataset: { layerName: 'Golden Text' } },
  isOverlayTb: false,
  currentClass: 'tb-body',
  currentAlign: 'center',
  currentX: 12, currentY: 34, currentRotation: 15,
  currentW: 300,
  currentFont: 'Georgia, serif',
  currentWeight: '600',
  currentSize: 22,
  currentLH: 1.55, currentLS: 1.5,
  currentColor: '#ff3366', currentColorAlpha: 80,
  currentPadT: 4, currentPadL: 6, currentPadR: 8, phLinked: false,
  isLabel: false, currentBgColor: '#ffffff', currentRadius: 4, labelPillH: 24,
  isSpeechBubble: false, currentBubbleStyle: 'round', currentTail: 'left',
  bubbleBgHex: '#ffffff', showSender: false, senderName: '',
  isIconText: false, currentItbGap: 8,
  mix: { color: { mixed: false }, fontSize: { mixed: false }, fontWeight: { mixed: false } },
  shadow: { enabled: true, x: 3, y: 3, blur: 6, color: '#112233', alpha: 40 },
  isLiner: false,
  isStrike: true, isBold: true, isItalic: false, isHighlight: false,
  /* ★밑줄(⑤ · 2026-10-08) — 이쪽은 ★켜짐. 취소선도 켜져 있어 ★「둘이 같이 켜진」 판을 골든이 잠근다
     (한 CSS 속성을 나눠 쓰므로 그 판이 가장 잘 깨진다). MIX 쪽은 ★꺼짐 — 두 갈래를 다 본다. */
  isUnderline: true,
  /* ★점 찍기(⑥ · 2026-10-08) — 이쪽은 ★켜짐 ＋ ★네 수를 «서로 다른 값»으로 준다.
     ⛔다 0/기본값으로 두면 「값이 그 칸으로 간다」를 안 잠근다(네 칸이 뒤바뀌어도 골든이 같다).
     ⚠️dotColorHtml 은 ★비어 있다 — hlColorHtml 과 ★같은 사각지대(T1 머리말 참조): 이 하네스는
       vm 에 prop-text.js 를 안 올려 colorFieldHTML 산출이 안 들어온다. 그 칸은 DOM 시험이 잰다. */
  isDot: true, dotSize: 7, dotGap: 3, dotX: -2, dotY: 5,
};

/* ★두 번째 고정 상태 — «Mix» 와 «isLiner» 가 켜진 쪽.
   한 상태만 재면 mix/isLiner 분기가 통째로 안 보이는 채로 초록이 된다. */
const GOLDEN_STATE_MIX = {
  ...GOLDEN_STATE,
  tb: { id: 'tb_golden2', dataset: {} },
  isOverlayTb: true,
  isLiner: true,
  currentFont: '',
  currentWeight: '',
  mix: { color: { mixed: true }, fontSize: { mixed: true }, fontWeight: { mixed: true } },
  isStrike: false, isBold: false, isItalic: true, isHighlight: true,
  isUnderline: false,
  /* ★MIX 쪽은 점 ★꺼짐 ＋ isLiner:true ⇒ 손잡이 칸이 ★아예 안 찍힌다(showDotOpts:!isLiner).
     ⇒ 두 골든이 「켜짐＋칸 있음」과 「꺼짐＋칸 없음」 두 갈래를 다 덮는다. */
  isDot: false,
};

module.exports = { loadTextTemplate, GOLDEN_STATE, GOLDEN_STATE_MIX, ROOT, TEMPLATE_REL, TYPO_REL, SPEC_REL, FRAME_REL, FX_STUB };

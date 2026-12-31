/* _typo-section — Typography·Fill 절의 «마크업»이 사는 단 하나의 자리. (2026-09-08)
 *
 * ★왜 뽑았나
 *   현빈: 「텍스트를 선택하면 해당 플레이스홀더에 타이포그라피 절이 들어가야지.
 *          일반 텍스트블럭을 선택한 것처럼 기본적으로. … 이게 기본 세트여야되지 않겠어?」
 *   모달 패널에 «같은 절»을 붙여야 하는데, 그 마크업은 prop-text-template.js 의
 *   buildTextPropsHtml «하나의 거대 템플릿 리터럴 안»에 박혀 있었다.
 *   ⛔손으로 베끼면 두 벌이 된다. 이 레포는 정렬 아이콘 146개로 이미 그 병을 앓았고,
 *     stripComments 사본 11벌 중 9벌이 같은 형태로 부서져 있었다.
 *   ⇒ 마크업을 «id 접두사를 받는 순수 함수»로 뽑아 두 패널이 같은 것을 부르게 한다.
 *
 * ★id 접두사(p)가 이 파일의 전부다
 *   텍스트 패널은 p='txt' → 기존 id 가 «한 글자도» 안 바뀐다(배선 무변경).
 *   모달 패널은  p='mdl-typo'.
 *
 * ⛔여기엔 «배선»이 없다 — 마크업만 낸다. 적용(무엇에 쓰는가)은 패널마다 다르다:
 *   텍스트블록은 DOM 인라인 스타일이 진실이고, 모달은 dataset 이 진실이다.
 *   그 둘을 한 함수로 묶으려 들면 안 된다(재렌더가 인라인을 지운다).
 *
 * ★「텍스트 패널이 실제로 이걸 부르는가」는 tests/unit/typo-section-ssot.test.mjs 가 못박는다.
 *   안 그러면 다음 사람이 한쪽을 인라인 마크업으로 되돌려도 검사가 초록이다.
 */
import { _fontDisplayName, FONT_DEFAULT_LABEL } from './prop-text-utils.js';
import { escHtml } from './_helpers.js';

/** mix 기본값 — 셋 다 «안 섞임». 호출부가 안 주면 이걸 쓴다. */
import { textRemoveWhy, fillSectionHTML } from './_fill-section.js';   // 표준 Fill F4 — ⛔이 파일을 vm·사본으로 올리는 하네스는 _fill-section.js 도 함께(261124 grad-stop 하네스 교훈)
const _NO_MIX = { color: { mixed: false }, fontSize: { mixed: false }, fontWeight: { mixed: false } };

/* Letter Spacing 칸 그림 — 366 T 라이너(liner-transform.js)가 같은 LS 열 꼴을 지을 때 같이 씀(한 벌) */
export const TYPO_LS_ICON = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path fill="currentColor" d="M6.5 6a.5.5 0 0 1 .5.5v11a.5.5 0 0 1-1 0v-11a.5.5 0 0 1 .5-.5m11 0a.5.5 0 0 1 .5.5v11a.5.5 0 0 1-1 0v-11a.5.5 0 0 1 .5-.5m-5.25 3a.5.5 0 0 1 .472.335l1.75 5a.5.5 0 1 1-.944.33l-.407-1.165H10.88l-.407 1.165a.5.5 0 1 1-.944-.33l1.75-5 .032-.072A.5.5 0 0 1 11.75 9zm-1.02 3.5h1.54L12 10.298z"/></svg>`;
/** Letter Spacing 열 한 벌 — Typography 빌더와 366 T 라이너(liner-transform.js · 같은 꼴 · 칸 id 만 다름)가 같이 씀 */
export function typoLsColHTML({ colAttrs = '', id, min, max, step = 0.5, value, extra = '', scrubId = '' }) {   // scrubId = 아이콘을 끌기 손잡이로(366 T 라이너 · 현빈 12595) · 없으면 옛 바이트
  return `
        <div class="prop-lhls-col"${colAttrs}>
          <span class="prop-field-label">Letter Spacing</span>
          <div class="prop-icon-input">
            ${scrubId ? `<span class="prop-xy-label ui-app-scrub" id="${scrubId}" title="자간 — 좌우로 끌면 바뀐다">${TYPO_LS_ICON}</span>` : TYPO_LS_ICON}
            <input type="number" id="${id}" min="${min}" max="${max}" step="${step}" value="${value}"${extra} aria-label="자간">
          </div>
        </div>`;
}
/**
 * Typography 절 — Font 피커 · 굵기/크기 · B/I/S/H · 줄간격/자간.
 *
 * @param {object}  o
 * @param {string}  o.p                 id 접두사 ('txt' | 'mdl-typo')
 * @param {string}  o.font              현재 폰트(체인 문자열). 빈 값이면 '기본 (시스템)'
 * @param {string}  o.weight            현재 굵기('100'~'900')
 * @param {number}  o.size              현재 글자 크기
 * @param {boolean} o.isBold|isItalic|isStrike|isHighlight   스타일 버튼 활성
 * @param {boolean} o.isUnderline     ★밑줄 버튼 활성 (⑤ · 2026-10-08)
 * @param {boolean} o.showUnderlineOpts ★밑줄 «색·두께·위치» 칸 표시. ⛔기본 false = 모달·그리드·챗은 «바이트 동일»
 *                                      (텍스트 패널만 true — 그 셋을 쓰는 배선이 wireTextEditSection 에만 있다)
 * @param {string}  o.ulColorHtml     밑줄 «색 칸» 마크업. ★부르는 쪽이 colorFieldHTML 로 만들어 넘긴다
 *                                    (⛔hlColorHtml 과 같은 까닭 — 이 파일은 color-picker 를 import 하지 않는다)
 * @param {string|number} o.ulThick|o.ulOffset  밑줄 두께·위치(px). ★★''(빈 값) = «아무도 안 정했다»
 *                                    ⇒ 칸이 비고 placeholder 가 「자동」을 보여 준다. ⛔0 을 기본으로 박지 마라 —
 *                                      0 은 «정했다»가 되어 CSS 의 auto 를 끈다(그림이 바뀐다).
 * @param {boolean} o.showUnderline   ★밑줄(U) 버튼 «표시». ⛔기본 false = 이전과 «바이트 동일»
 *                                    (텍스트 패널만 true — 배선이 wireTextEditSection 에만 있다.
 *                                     모달·그리드·챗을 켜려면 그쪽 배선과 골든을 ★같이 손봐야 한다:
 *                                     tests/dom/fixtures/grid-panel-golden.json 등 ★공유 픽스처가 걸린다)
 * @param {number}  o.lh                줄간격
 * @param {number}  o.ls                자간
 * @param {number}  o.sizeMin|sizeMax   크기 입력 범위 (텍스트 8~800 · 모달 10~60)
 * @param {boolean} o.showStyleGroup    B/I/S/H 줄 표시 (liner 는 숨긴다)
 * @param {boolean} o.showLetterSpacing 자간 칸 표시
 * @param {boolean} o.showSize          크기 입력 표시
 * @param {boolean} o.showHighlight     형광펜(H) 버튼 표시. ★기본 true = 이전과 «바이트 동일»
 * @param {boolean} o.showHighlightOpts 형광펜 «색·바 높이» 칸 표시. ★기본 false = 모달·그리드는 이전과 «바이트 동일»
 *                                      (텍스트 패널만 true — 그 둘을 쓰는 배선이 wireTextEditSection 에만 있다)
 * @param {string}  o.hlColorHtml      형광펜 «색 칸» 마크업. ★부르는 쪽이 colorFieldHTML 로 만들어 넘긴다
 *                                      ⛔여기서 color-picker.js 를 import 하지 «마라» — 이 파일은 마크업만 내는 순수 함수이고,
 *                                        tests/unit/_text-template-harness.js 가 vm 에 올리는 의존 목록이 그만큼 늘어난다
 *                                        (2026-10-06 실측: import 를 더했더니 골든 검사가 ReferenceError 로 통째로 빨강).
 * @param {number}  o.hlH               형광펜 바 높이(%, 5~100)
 * @param {number}  o.hlY               ★형광펜 획 세로 자리(px, -40~40 · 양수=아래). ★기본 0 = 이전과 «바이트 동일»
 *                                      (2026-10-08 현빈: 「바높이 ★및 y값도 조절」)
 *                                      (T1 골든이 그 동일성을 지킨다). 끄는 쪽은 «왜 끄는지»를
 *                                      호출부에 적어야 한다 — 그리드가 그 사례다(prop-grid.js).
 * @param {boolean} o.isDot           ★점 찍기 버튼 활성 (⑥ · 2026-10-08)
 * @param {boolean} o.showDots       ★점 찍기 버튼 «표시». ⛔기본 false = 이전과 «바이트 동일»
 * @param {boolean} o.showDotOpts    ★점 «색·크기·간격·xy» 칸 표시. ⛔기본 false = 모달·그리드·챗은 «바이트 동일»
 *                                   (텍스트 패널만 true — 그 넷을 쓰는 배선이 wireTextEditSection 에만 있다)
 * @param {string}  o.dotColorHtml   점 «색 칸» 마크업. ★부르는 쪽이 colorFieldHTML 로 만들어 넘긴다
 *                                   (⛔hlColorHtml 과 같은 까닭 — 이 파일은 color-picker 를 import 하지 않는다)
 * @param {number}  o.dotSize|dotGap|dotX|dotY   점 지름·점끼리 간격·x·y (px)
 *                                   ★참값은 css/editor-layout.css 의 --tb-dot-* 기본값이다 —
 *                                   부르는 쪽(prop-text.js)이 getComputedStyle 로 ★거기서 뽑아 넘긴다(명부 하나)
 * @param {boolean} o.showFont          Font 피커 표시 · @param {boolean} o.showWeight 굵기 select 표시
 * @param {boolean} o.showLineHeight    줄간격 칸 표시
 *                                      ★셋 다 기본 true = 이전과 «바이트 동일». 끄는 쪽은 «왜 끄는지»를
 *                                      호출부에 적어야 한다 — 챗이 그 사례다(prop-chat.js: 렌더러가 fontSize 만 읽는다).
 * @param {string}  o.sizePh|lhPh|lsPh  ★값을 «안 정한» 칸의 회색 안내값(역할 기본값). value 는 비우고
 *                                      이것만 주면 「아무도 안 정했다」가 화면에 보인다. mix 가 이긴다.
 * @param {object}  o.mix               Figma "Mix" 정책 — 섞였으면 빈 값 + placeholder="Mix"
 * @param {object}  o.dimWhy            ★S0-1(184·198·491 · ULTRAPLAN-0914 S0-A) «못 받는 칸 흐림» — { 칸: 까닭 } · 칸 = font·weight·size·style·lineHeight·letterSpacing
 *                                      넘긴 칸만 disabled + aria-disabled="true" + title=까닭(숨김 아님 · 공용 막힘 꼴 = flowAlignDisabledHTML 과 같음)
 *                                      속성은 태그 이름 바로 뒤에 찍는다 — 뒤에 같은 이름(title)이 또 있어도 HTML 은 앞 것을 쓴다(까닭이 이김)
 *                                      ⛔안 넘기면(또는 빈 까닭) 한 글자도 안 찍는다 = 옛 바이트(T1 골든 무변) · 배선은 부르는 쪽(가족 옵트인)
 */
export function buildTypographySectionHtml({
  p, font, weight, size,
  isBold, isItalic, isStrike, isHighlight, isUnderline, isDot,
  lh, ls,
  sizeMin = 8, sizeMax = 800,
  showStyleGroup = true, showLetterSpacing = true, showSize = true, showHighlight = true,
  showFont = true, showWeight = true, showLineHeight = true,
  fontLabel = true,   /* false = «Font» 라벨 글 걷음(이름은 고르개 aria-label·title) — 텍스트 패널만(패널 재설계 1차 ⑩) · 기본 = 바이트 동일 */
  showHighlightOpts = false, hlColorHtml = '', hlH = 100, hlY = 0,
  showUnderline = false,
  showUnderlineOpts = false, ulColorHtml = '', ulThick = '', ulOffset = '',
  showDots = false, showDotOpts = false, dotColorHtml = '', dotSize = 4, dotGap = 0, dotX = 0, dotY = 0,
  isGlow = false, showGlow = false, showGlowOpts = false, glowColorHtml = '', glowK = 70,
  sizePh, lhPh, lsPh,
  mix,
  dimWhy,
  bare = false,
  omitHidden = false,   /* true = 끈 칸(show*:false)을 숨기지 않고 «아예 안 그림»(R15 현빈 261123 · 챗처럼 배선이 그 칸을 안 찾는 패널만) · 기본 false = 바이트 동일 */
} = {}) {
  const _mix = mix || _NO_MIX;
  const _sizeVal = _mix.fontSize.mixed ? '' : size;
  const _sizePh  = _mix.fontSize.mixed ? 'Mix' : (sizePh ?? '');
  /* ★「빈 값의 뜻」 선언 (prop-number-commit-guard.js 세 번째 축) —
     기본은 «비지 않은 placeholder = 비우면 역할 기본으로 돌아간다»이다. 그런데 Mix 의 'Mix' 는
     역할 기본값이 아니라 «값이 여럿이라 못 보여준다»는 표시다. 비우고 Enter 했다고 고른 블럭을
     전부 하한(8px)으로 깎으면 안 된다 ⇒ 그 상태에서만 명시로 덮어 「빈 값 = 무효」로 되돌린다. */
  const _sizeEmptyAttr = _mix.fontSize.mixed ? ' data-empty="invalid"' : '';
  /* ★placeholder 속성은 «값이 있을 때만» 찍는다 — 안 그러면 기본 호출의 산출이 한 글자 늘어
     T1 골든이 빨개진다. 이 절의 규약: 기본 인자에서는 «바이트 동일». */
  const _ph = (v) => (v === undefined || v === null || v === '') ? '' : ` placeholder="${v}"`;
  /* ★끄는 칸(showFont·showWeight·showLineHeight) — «켤 때는 한 글자도 안 찍는다». 바로 위 _ph 와 같은 규약이다:
     기본 인자에서 산출이 한 글자라도 늘면 T1 골든이 빨개진다(그게 이 절의 계약이다).
     ⛔지우지 «않고» 숨긴다 — 배선(wireFontPicker 등)이 요소를 찾다 죽지 않게(line-host.js _hideBlockTypo 가 같은 말을 적었다).
     ★왜 이 셋이 필요했나 — 챗 블럭이 네 번째 소비자로 들어왔는데(2026-10-06), 렌더러(chat-block.js)가 읽는 것은
       dataset.fontSize «하나»다. 안 읽는 칸을 펴 두면 「눌리는데 아무 일도 안 난다」가 된다(prop-grid.js 머리말의 그 고질). */
  const _hide = (show) => (show ? '' : ' style="display:none"');
  const O = (show, html) => (omitHidden && !show ? '' : html);   /* omitHidden 일 때만 끈 칸을 통째로 뺀다(기본은 html 그대로 = 바이트 동일) */
  /* ★data-own="typography"(U2 · 절 게이트 소유 덮어쓰기) — 형광펜/점/밑줄/글로우 «서식 단추가 켜는 하위 칸»(색·x/y·글로우 세기 — 점 크기는 소유표 dot>size 가 잡는다)과
     글로우 단추는 이 글자 서식의 일부라 Typography 절에 산다. 소유표 단어(color·size·x/y·glow)로 읽으면 fill/size/position/effects 로 오판된다.
     ⛔이 표식은 show*Opts·showGlow 분기 «안»에만 — 모달·그리드·챗 기본 산출은 바이트 동일(T1-e·공유 골든). */
  const _weightMixed = _mix.fontWeight.mixed;
  const _d = (k) => (dimWhy && dimWhy[k] ? ` disabled aria-disabled="true" title="${escHtml(dimWhy[k])}"` : '');   /* S0-1 못 받는 칸 흐림 — 안 넘기면 '' = 옛 바이트 */

  /* ★★서식 단추 ★순서 = B · I · ★U · S · H · 점 (2026-10-08) — ★아래 `${p}-style-group` 의 그 줄.
     ★왜 이 순서인가 — ★발주서(수지 피드백 ⑤⑥)에 ★순서가 ★없었다. ⛔«내가 정했다»가 아니라
       ★통상 편집기 순서(Word·Figma·Google Docs 가 B I U S)를 ★따랐을 뿐이다.
     ⇒ ★수지 뜻이 다르면 ★그 줄을 보고 바꿔라 — ★근거가 «관례»이므로 ★싸게 바꿀 수 있다.
     ⚠️출처는 ★2차다(server-manager 가 전한 요약) — ⛔「원문」이라 적지 마라.
     ★★⛔그리고 ★이것이 ★JS 주석인 ★까닭: ★처음엔 ★HTML 주석으로 템플릿 ★안에 뒀는데
       ★그것이 ★«무조건» 산출돼 ★모달·그리드·챗의 ★«바이트 동일»을 ★깼다 —
       ★실측(2026-10-08): `tests/dom/fixtures/bt2-grid-panel-golden.json` 이 ★+1,794B 로 갈려
       ★`bt2-safety` ★T6 가 ★빨개졌다(★단추는 ★안 늘었는데 ★주석만 나갔다 —
        가드가 ★「지워진 토막 0 · ★더해진 id ★없음」으로 ★그 꼴을 찍었다).
       ⇒ ★★«설명»은 ★소스에, ★«산출»엔 ★한 글자도. ★이 절의 계약이 그것이다. */
  /* ★★⑴ ★점 단추 ★미리보기 = ★SVG — ★실제로 점을 그리는 자는 ★.tb-dot::before 다(css/editor-layout.css).
     ★★⛔이 주석은 ★원래 ★템플릿 리터럴 ★안의 ★HTML 주석이었다 — ★★지운 것이 ★아니라 ★옮겼다.
       ★까닭 = ★그 자리에 두면 ★«무조건 산출»돼 ★패널 HTML 에 ★글자로 실린다
         (★실측 2026-10-08: 내 주석 셋을 리터럴 안에 뒀더니 텍스트 패널 산출이 ★22153 → ★25842자).
       ★이 파일이 ★이미 그 까닭으로 ★바로 위 «단추 순서» 주석을 ★JS 로 옮겨 뒀다 — ★같은 자리에 ★같이 둔다.
       ⇒ ★★«설명»은 ★소스에, ★«산출»엔 ★한 글자도. ★이 절의 계약이 그것이다.
     ⛔★다음 사람이 ★「점 찍기는 이 단추의 꼴로 구현됐다」고 ★읽지 않게 ★적어 둔다 — ★실측으로 ★그 반대가 참이다:
       ★표준 text-emphasis 는 ★개수·색만 주고 ★크기(연속)·★xy·★간격을 ★못 줘서 ★배제했다(실측값은 css 절 머리말).
     ★★2026-10-08 ★갈았다 — 현빈: 「점 효과의 ★SVG가 ★별로다. 고쳐줘.」
       ★무엇이었나: 단추 글자에 ★text-emphasis:filled dot 을 걸어 ★「점」 ★위에 점을 띄웠다.
       ★왜 별로인가(재서 적는다): ★filled dot 은 ★4×3px ★이산 한 꼴뿐이고 ★위치를 ★못 준다
         ⇒ ★24px 단추에서 ★한글 「점」 ★위 ★3px 짜리 ★납작한 자국이 된다. ★제품의 ★둥근 점과 ★닮지 않았다.
       ★무엇으로 갈았나: ★둥근 ★채운 원 ＋ ★글자 자리의 ★A 획.
         ★왜 그 꼴인가 ⑴ 제품의 점은 ★border-radius:50% 의 ★둥근 원이다 ⇒ ★원으로 그려야 ★닮는다
                    ⑵ ★「글자 ★위」가 ★이 기능의 ★전부다 ⇒ ★글자 자리를 ★같이 그려야 ★뜻이 읽힌다
                    ⑶ ★stroke 1.5·★linecap round·★currentColor = ★이 파일 ★폰트피커 ★꺾쇠와 ★같은 꼴
                       ⇒ ★새 아이콘 ★족을 ★만들지 않는다
         ★★수(r 1.9 · 꼭짓점 y 6.6)는 ★A/B 를 ★떠서 ★보고 ★골랐다 — ⛔「보기 좋다」로 ★박지 않았다:
           ★첫 판(r 2.1 · 꼭짓점 6.2)은 ★점이 ★A 의 ★꼭짓점에 ★닿아 ★«사람 형상»으로 읽혔다.
           ⇒ ★점을 ★줄이고 ★사이를 ★벌려 ★«글자 ★위의 ★점»으로 ★읽히게 했다.
           ★본 법 = ★소스에서 ★그 svg 를 ★뽑아 ★24px 단추(평·활성) ＋ ★×2.6 ＋ ★×5 를 ★한 그림에 나란히 떠서 봤다.
           ⚠️★그래도 ★«미감»은 ★사람이 봐야 한다 — ★현빈 눈 ★1건으로 올렸다.
         ⛔★제품의 .tb-dot 클래스를 ★단추에 ★쓰지 ★않았다 — 그 클래스는 ★--tb-dot-* 를 ★.text-block 에서 받고,
           ★패널에 ★그 이름이 ★또 생기면 ★점을 ★세는 자리가 ★속을 수 있다.

     ★★⑵ ★형광펜 ★획 세로자리 — ★p-hl-y 줄 (2026-10-08 현빈: 「하이라이트(형광펜) 기능 ★바높이 ★및 y값도 조절」)
       ⛔칸 꼴을 ★새로 만들지 않았다 — ★꼴은 ★바로 위 «바 높이» 줄(range/number 쌍)을 ★그대로,
         ★범위는 ★점 Y(p-dot-y)의 ★그 수(-40~40)를 ★그대로 썼다. ★맨숫자를 ★내가 ★정하지 않았다.
       ★양수 = ★아래로 — ★점 Y 와 ★같은 방향이다(둘이 반대면 쓰는 사람이 매번 헷갈린다).
       ★그리는 자는 css/editor-layout.css 의 ★--tb-hl-y(background-position) 다.

     ★★⑷ ★밑줄 손잡이 ★셋 — ★p-ul-color-row ＋ ★p-ul-row (2026-10-08 현빈: 「언더라인 기능도 ★두께 조절 및 요청한게 있었을텐데」)
       ★★⛔그 showUnderlineOpts 분기가 ★앞(점) 블록 ★끝에 ★붙어 있는 것은 ★일부러다 —
         ★자기 줄에서 시작하면 ★꺼져도 ★줄바꿈 ★하나를 ★남겨 ★모달·그리드·챗의 ★«바이트 동일»이 깨진다
         (★앞 블록 머리말의 그 실측 — ★빈 줄 ★하나로 ★bt2-safety T6 이 ★3개 상태에서 빨개졌다).
       ⚠️★화면 ★순서는 ★형광펜 → ★점 → ★밑줄이라 ★단추 순서(B I U S H 점)와 ★다르다.
         ★까닭 = ★앞 블록 끝에 ★이어 붙여야 ★바이트 동일이 지켜진다(바로 위 ⛔). ★꺼져 있으면 ★없는 칸이라
         ★한 번에 ★둘 이상 보이는 일이 드물다 ⇒ ★그 값을 ★치렀다. ⛔「순서가 맞다」로 ★적지 마라.
       ⛔칸 꼴을 ★새로 만들지 않았다: 색은 ★형광펜의 colorFieldHTML, 수는 ★점 X/Y 의 prop-icon-input 꼴.
       ★★두께·위치 칸은 ★«비어» 있을 수 있다 — ★빈 값 = ★auto(브라우저가 글자 크기로 정한다)로 ★되돌린다.
         ★그래서 ★맨숫자를 ★미리 ★박지 않는다(이 절의 _ph 규약과 ★같은 뜻: 안 정한 칸은 ★안 정했다고 보인다).
       ⚠️★CSS 는 ★장식선 두께·색을 ★선별로 못 준다(한 요소에 ★한 값) ⇒ ★취소선이 같이 켜져 있으면
         ★그것도 ★같이 바뀐다. ⛔「밑줄만 바뀐다」로 ★넓히지 마라 — ★검사가 그 축을 ★적는다. */
  /* ★★⑸ ★글로우 단추·손잡이 (1012t1E2 · 2026-10-12 현빈: 「하이라이트 효과처럼 특정 영역선택후 입력도 가능하게」)
       ★단추 = 점 단추 «바로 뒤»(B I U S H 점 글로우). 아이콘 = 점 단추 svg 와 ★같은 꼴(viewBox 13×15 · stroke 1.5 · round ·
         currentColor) — 글자 자리 A 획은 그대로 두고 점 대신 ★빛살 세 줄을 위에 그었다(새 아이콘 족을 만들지 않는다).
       ★showGlow·showGlowOpts 기본 false ⇒ 모달·그리드·챗·텍스트 골든은 «바이트 동일»(텍스트 패널은 prop-text.js 가 켠다).
       ★손잡이 블록은 ★밑줄 블록 끝에 이어 붙였다(새 줄에서 시작하면 꺼져도 줄바꿈이 남아 바이트 동일이 깨진다 — 위 점 블록 머리말).
       ★칸 꼴은 형광펜과 같다: colorFieldHTML(색＋불투명도%) ＋ range/number 쌍(세기 0~100 → --tb-glow-k 0~1).
       ⚠️240px 패널 폭: 단추 7개 × 28px ＋ 간격 6 × 4px = 220px · 섹션 좌우 패딩 8+8 을 빼면 224px 남는다(★코드로만 셌다 — 안 쟀다.
         스크롤바·상위 여백은 안 셌다. 모자라면 flex 기본 shrink 로 단추가 줄어든다 — 넘치지는 않을 것으로 «읽었다»). */
  const _body = `${fontLabel && !(omitHidden && !showFont) ? `
      <span class="prop-field-label"${_hide(showFont)}>Font</span>` : ''}${O(showFont, `
      <div class="font-picker" id="${p}-font-picker"${_hide(showFont)}>
        <button${_d('font')} class="font-picker-trigger" id="${p}-font-trigger" type="button"${fontLabel ? '' : ' aria-label="Font" title="Font"'}>
          <span class="font-picker-current" id="${p}-font-name">${font ? escHtml(_fontDisplayName(font)) : FONT_DEFAULT_LABEL}</span>
          <svg width="10" height="6" viewBox="0 0 10 6" fill="none" style="flex-shrink:0"><path d="M1 1l4 4 4-4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" fill="none"/></svg>
        </button>
        <div class="font-picker-dropdown" id="${p}-font-dropdown" style="display:none">
          <input class="font-picker-search" id="${p}-font-search" type="text" placeholder="Search fonts…" autocomplete="off" spellcheck="false">
          <div class="font-picker-list" id="${p}-font-list"></div>
          <button class="font-picker-noonnu" id="${p}-font-noonnu" type="button">🔗 눈누에서 폰트 더 받기</button>
        </div>
      </div>`)}

      <div class="prop-row">
        ${O(showWeight, `<select${_d('weight')} class="prop-select" id="${p}-font-weight" style="flex:2 1 0;min-width:0${showWeight ? '' : ';display:none'}">
          ${_weightMixed ? '<option value="" selected disabled>Mix</option>' : ''}
          <option value="100" ${!_weightMixed && weight==='100'?'selected':''}>Thin 100</option>
          <option value="200" ${!_weightMixed && weight==='200'?'selected':''}>ExtraLight 200</option>
          <option value="300" ${!_weightMixed && weight==='300'?'selected':''}>Light 300</option>
          <option value="400" ${!_weightMixed && (!weight||weight==='400')?'selected':''}>Regular 400</option>
          <option value="500" ${!_weightMixed && weight==='500'?'selected':''}>Medium 500</option>
          <option value="600" ${!_weightMixed && weight==='600'?'selected':''}>SemiBold 600</option>
          <option value="700" ${!_weightMixed && weight==='700'?'selected':''}>Bold 700</option>
          <option value="800" ${!_weightMixed && weight==='800'?'selected':''}>ExtraBold 800</option>
          <option value="900" ${!_weightMixed && weight==='900'?'selected':''}>Black 900</option>
        </select>`)}
        <input${_d('size')} type="number" class="prop-number prop-number-select" id="${p}-size-number" min="${sizeMin}" max="${sizeMax}" value="${_sizeVal}" placeholder="${_sizePh}"${_sizeEmptyAttr} style="flex:1 1 0;min-width:0;display:${showSize?'block':'none'}">
      </div>
${O(showStyleGroup, `
      <div class="prop-style-group" id="${p}-style-group" style="margin-top:6px;display:${showStyleGroup?'flex':'none'}">
        <button${_d('style')} class="prop-style-btn ${isBold?'active':''}" id="${p}-bold-btn" title="굵게 (⌘B)"><b>B</b></button>
        <button${_d('style')} class="prop-style-btn ${isItalic?'active':''}" id="${p}-italic-btn" title="기울임 (⌘I)"><i>I</i></button>${showUnderline ? `
        <button${_d('style')} class="prop-style-btn ${isUnderline?'active':''}" id="${p}-underline-btn" title="밑줄 (⌘U)"><u>U</u></button>` : ''}
        <button${_d('style')} class="prop-style-btn ${isStrike?'active':''}" id="${p}-strike-btn" title="취소선 (⌘⇧X)"><s>S</s></button>${showHighlight ? `
        <button${_d('style')} class="prop-style-btn ${isHighlight?'active':''}" id="${p}-highlight-btn" title="${Object.values(globalThis.dstdApply?.FAMILY || {}).some(Boolean) ? 'Highlight (as wide as the text — or just the selected text)' : '형광펜 (글자 길이만큼 — 선택이 있으면 그 글자만)'}">H</button>` : ''}${showDots ? `
        <button${_d('style')} class="prop-style-btn ${isDot?'active':''}" id="${p}-dot-btn" title="글자 위 점 찍기 (글자마다 하나 — 선택이 있으면 그 글자만)"><svg width="13" height="15" viewBox="0 0 13 15" fill="none" aria-hidden="true"><circle cx="6.5" cy="2.1" r="1.9" fill="currentColor"/><path d="M2 13.4 6.5 6.6l4.5 6.8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M4.1 11.1h4.8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg></button>` : ''}${showGlow ? `
        <button${_d('style')} class="prop-style-btn ${isGlow?'active':''}" id="${p}-glow-btn" title="${Object.values(globalThis.dstdApply?.FAMILY || {}).some(Boolean) ? 'Glow (just the selected text, if any is selected)' : '글로우 (선택이 있으면 그 글자만)'}" data-own="typography"><svg width="13" height="15" viewBox="0 0 13 15" fill="none" aria-hidden="true"><path d="M6.5 1v2.2M2.4 2.5l1.2 1.2M10.6 2.5 9.4 3.7" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><path d="M2 13.4 6.5 6.6l4.5 6.8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M4.1 11.1h4.8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg></button>` : ''}
      </div>`)}
${showHighlightOpts ? `      <!-- ★형광펜 색·바 높이 (2026-10-06 현빈 tb_5bkw8dq: 「색변경 및 하이라이트 바 높이 조절가능하게」).
           ★H 단추 «바로 아래» — 그 단추가 켜는 것을 고치는 칸이라 같은 자리가 맞다.
           ★형광펜이 꺼져 있으면 «없다» — 정할 것이 없다(섹션 체커 톤 라디오와 같은 규약).
           ⛔칸 꼴을 새로 만들지 않는다: 스티커 형광펜(prop-sticker.js stk-hl-*)이 쓰는
             colorFieldHTML ＋ range/number 쌍을 ★그대로 쓴다. -->
      <div class="prop-color-row" id="${p}-hl-color-row" style="margin-top:6px;display:${isHighlight?'flex':'none'}" data-own="typography">
        <span class="prop-label">형광펜</span>
        ${hlColorHtml}
      </div>
      <div class="prop-row" id="${p}-hl-h-row" style="display:${isHighlight?'flex':'none'}" title="글자 상자 높이 대비 획의 높이(%). 100 = 글자를 다 덮음 · 40 = 아래쪽 40%만">
        <span class="prop-label">바 높이</span>
        <input type="range" class="prop-slider" id="${p}-hl-h" min="5" max="100" step="1" value="${hlH}">
        <input type="number" class="prop-number" id="${p}-hl-h-num" min="5" max="100" value="${hlH}">
      </div>
      <div class="prop-row" id="${p}-hl-y-row" style="display:${isHighlight?'flex':'none'}" title="획을 위아래로 비껴 놓기(px). 양수 = 아래로 · 음수 = 위로" data-own="typography">
        <span class="prop-label">획 위치</span>
        <input type="range" class="prop-slider" id="${p}-hl-y" min="-40" max="40" step="1" value="${hlY}">
        <input type="number" class="prop-number" id="${p}-hl-y-num" min="-40" max="40" value="${hlY}">
      </div>
      <div class="prop-row ts-code-row" id="${p}-hl-code-row" title="스타일 번호 — 복사해 다른 글의 같은 칸에 붙여넣고 Enter">
        <span class="prop-label">형광펜</span>
        <input type="text" class="prop-text" id="${p}-hl-code" value="" placeholder="번호 붙여넣기" spellcheck="false" autocomplete="off" aria-label="형광펜 스타일 번호">
        <button type="button" class="prop-icon-btn" id="${p}-hl-code-copy" title="번호 복사" aria-label="형광펜 번호 복사">⧉</button>
      </div>
      <div class="cv-chips ts-recent-row" id="${p}-fx-recent-row" data-ts-kinds="hl${showDotOpts ? ' dot' : ''}${showGlowOpts ? ' glow' : ''}" hidden></div>
` : ''}${showDotOpts ? `      <!-- ★점 찍기 손잡이 넷 (2026-10-08 수지 ⑥: 「세 글자 선택→점 3개·★간격·★xy·★크기·★색상 변경」).
           ★★⛔이 showDotOpts 분기가 ★앞 블록의 ★끝에 ★붙어 있는 것은 ★일부러다 —
             ★자기 줄에서 시작하면 ★꺼져도 ★줄바꿈 ★하나를 ★남겨 ★모달·그리드·챗의 ★«바이트 동일»이 깨진다.
             ★실측(2026-10-08): 그 ★빈 줄 ★하나 때문에 ★bt2-safety ★T6 이 ★7개 상태 중 ★3개에서 빨개졌다
               (차이는 ★그 빈 줄 ★하나뿐이었다 — ★단추는 ★안 늘었다).
             ⇒ ★★블록을 ★더 붙일 사람은 ★★앞 블록 ★끝에 ★이어 붙여라. ⛔새 줄에서 시작하지 마라.
             ⚠️그리고 ★이 주석 안에서 ★백틱도 ★달러-중괄호도 쓰지 마라 — ★리터럴이 끊기거나 ★값이 끼어든다
               (★위 ⚠️ 와 ★같은 함정이고 ★내가 ★바로 거기서 ★또 밟았다).
             ⚠️⚠️★★그리고 ★이 주석 안에서 ★★«닫는 자»도 ★쓰지 마라 — ★주석이 ★거기서 ★끊겨
               ★★아래 글이 ★★«속성 패널에 ★글자로 ★인쇄»된다. ★★2026-10-08 현빈이 ★앱에서 ★직접 찾았다
               (★250자 · 201×211px · color #e0e0e0 · 패널 넘침 507px 중 ★211px = ★42%).
               ⇒ ★★«백틱·달러중괄호 금지»만 적고 ★★«닫는 자 금지»를 ★안 적어 ★바로 그 자리에서 ★또 밟았다.
           ★점 단추 «바로 아래» — 그 단추가 켜는 것을 고치는 칸이라 같은 자리가 맞다(형광펜 칸과 같은 규약).
           ★꺼져 있으면 «없다» — 정할 것이 없다.
           ⛔칸 꼴을 새로 만들지 않는다: 형광펜(txt-hl-* 쪽)이 쓰는 colorFieldHTML ＋ range/number 쌍,
             그리고 Position 절의 X/Y 꼴(prop-text-template.js)을 ★그대로 쓴다. -->
      <div class="prop-color-row" id="${p}-dot-color-row" style="margin-top:6px;display:${isDot?'flex':'none'}" data-own="typography">
        <span class="prop-label">점 색</span>
        ${dotColorHtml}
      </div>
      <div class="prop-row" id="${p}-dot-size-row" style="display:${isDot?'flex':'none'}" title="점 지름(px)">
        <span class="prop-label">점 크기</span>
        <input type="range" class="prop-slider" id="${p}-dot-size" min="1" max="24" step="1" value="${dotSize}">
        <input type="number" class="prop-number" id="${p}-dot-size-num" min="1" max="24" value="${dotSize}">
      </div>
      <div class="prop-row" id="${p}-dot-gap-row" style="display:${isDot?'flex':'none'}" title="점끼리 좌우 간격(px). 0 = 글자마다 그 위 · 양수 = 양쪽으로 퍼짐(가운데 점은 제자리 · 글자는 안 움직인다)">
        <span class="prop-label">점 간격</span>
        <input type="range" class="prop-slider" id="${p}-dot-gap" min="-20" max="40" step="1" value="${dotGap}">
        <input type="number" class="prop-number" id="${p}-dot-gap-num" min="-20" max="40" value="${dotGap}">
      </div>
      <div class="prop-row" id="${p}-dot-xy-row" style="display:${isDot?'flex':'none'}" title="점 위치 미세조정(px) — 글자 위에서 얼마나 비껴 놓을지" data-own="typography">
        <span class="prop-label">점 위치</span>
        <div class="prop-icon-input" style="flex:1;min-width:0">
          <span class="prop-xy-label">X</span>
          <input type="number" id="${p}-dot-x" min="-40" max="40" value="${dotX}" aria-label="점 X">
        </div>
        <div class="prop-icon-input" style="flex:1;min-width:0">
          <span class="prop-xy-label">Y</span>
          <input type="number" id="${p}-dot-y" min="-40" max="40" value="${dotY}" aria-label="점 Y">
        </div>
      </div>
      <div class="prop-row ts-code-row" id="${p}-dot-code-row" title="스타일 번호 — 복사해 다른 글의 같은 칸에 붙여넣고 Enter">
        <span class="prop-label">점</span>
        <input type="text" class="prop-text" id="${p}-dot-code" value="" placeholder="번호 붙여넣기" spellcheck="false" autocomplete="off" aria-label="점 스타일 번호">
        <button type="button" class="prop-icon-btn" id="${p}-dot-code-copy" title="번호 복사" aria-label="점 번호 복사">⧉</button>
      </div>
` : ''}${showUnderlineOpts ? `      <div class="prop-color-row" id="${p}-ul-color-row" style="margin-top:6px;display:${isUnderline?'flex':'none'}" data-own="typography">
        <span class="prop-label">밑줄 색</span>
        ${ulColorHtml}
      </div>
      <div class="prop-row" id="${p}-ul-row" style="display:${isUnderline?'flex':'none'}" title="밑줄 두께·위치(px). 비우면 자동(글자 크기가 정한다). ⚠️취소선이 같이 켜져 있으면 그것도 같이 바뀐다">
        <span class="prop-label">밑줄</span>
        <div class="prop-icon-input" style="flex:1;min-width:0">
          <span class="prop-xy-label">두께</span>
          <input type="number" id="${p}-ul-thick" min="1" max="12" step="0.5" value="${ulThick}" placeholder="자동" aria-label="밑줄 두께">
        </div>
        <div class="prop-icon-input" style="flex:1;min-width:0">
          <span class="prop-xy-label">위치</span>
          <input type="number" id="${p}-ul-offset" min="-10" max="20" step="1" value="${ulOffset}" placeholder="자동" aria-label="밑줄 위치">
        </div>
      </div>
      <div class="prop-row ts-code-row" id="${p}-ul-code-row" title="스타일 번호 — 복사해 다른 글의 같은 칸에 붙여넣고 Enter">
        <span class="prop-label">밑줄</span>
        <input type="text" class="prop-text" id="${p}-ul-code" value="" placeholder="번호 붙여넣기" spellcheck="false" autocomplete="off" aria-label="밑줄 스타일 번호">
        <button type="button" class="prop-icon-btn" id="${p}-ul-code-copy" title="번호 복사" aria-label="밑줄 번호 복사">⧉</button>
      </div>
      <div class="cv-chips ts-recent-row" id="${p}-ul-recent-row" hidden></div>
` : ''}${showGlowOpts ? `      <div class="prop-color-row" id="${p}-glow-color-row" style="margin-top:6px;display:${isGlow?'flex':'none'}" data-own="typography">
        <span class="prop-label">글로우</span>
        ${glowColorHtml}
      </div>
      <div class="prop-row" id="${p}-glow-k-row" style="display:${isGlow?'flex':'none'}" title="빛 번짐 세기(%). 100 = 가장 큰 겹 28px · 0 = 빛 없음" data-own="typography">
        <span class="prop-label">세기</span>
        <input type="range" class="prop-slider" id="${p}-glow-k" min="0" max="100" step="1" value="${glowK}">
        <input type="number" class="prop-number" id="${p}-glow-k-num" min="0" max="100" value="${glowK}">
      </div>
` : ''}${O(showLineHeight || showLetterSpacing, `
      <div class="prop-lhls-row">${O(showLineHeight, `
        <div class="prop-lhls-col"${_hide(showLineHeight)}>
          <span class="prop-field-label">Line Height</span>
          <div class="prop-icon-input">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path fill="currentColor" d="M17.5 17a.5.5 0 0 1 0 1h-11a.5.5 0 0 1 0-1zm-5.25-9a.5.5 0 0 1 .476.347l2.25 7a.5.5 0 0 1-.952.306L13.494 14h-2.987l-.531 1.653a.5.5 0 0 1-.952-.306l2.25-7 .03-.075A.5.5 0 0 1 11.75 8zm-1.422 5h2.344L12 9.354zM17.5 6a.5.5 0 0 1 0 1h-11a.5.5 0 0 1 0-1z"/></svg>
            <input${_d('lineHeight')} type="number" id="${p}-lh-number" min="1" max="3" step="0.05" value="${lh}"${_ph(lhPh)} aria-label="줄간격">
          </div>
        </div>`)}${O(showLetterSpacing, typoLsColHTML({ colAttrs: ` id="${p}-ls-col" style="display:${showLetterSpacing?'block':'none'}"`, id: `${p}-ls-number`, min: -10, max: 40, value: ls, extra: _ph(lsPh) + _d('letterSpacing') }))}
      </div>`)}
`;
  /* ★bare(right-panel-unify U2) — 틀(_panel-frame.js sec('typography', …))에 넣을 «몸통»만. 껍데기(절·제목)는 틀이 그린다.
     ⛔기본(bare 없음)은 옛 산출과 «바이트 동일» — 모달·그리드·챗(아직 틀 밖)의 골든이 그대로다. */
  if (bare) return _body;
  return `<div class="prop-section">
      <div class="prop-section-title">Typography</div>
${_body}
    </div>`;
}

/**
 * Fill 절 — 글자색(스와치 + hex + alpha) + 컬러변수 칩 자리.
 *
 * @param {object} o
 * @param {string} o.p         id 접두사
 * @param {string} o.colorHex  현재 색
 * @param {number} o.alpha     불투명도(%)
 * @param {string} o.colorHexVal ★hex 칸의 value 를 스와치와 «따로» 준다(''=아무도 안 정했다)
 * @param {string} o.colorHexPh  ★hex 칸의 회색 안내값(역할 기본색 HEX)
 * @param {object} o.mix       섞였으면 체커보드 스와치 + placeholder="Mix"
 * @param {boolean} o.showGradRecent ★「최근 그라데이션」 줄 표시. ⛔기본 false = 이전과 «바이트 동일»
 *                              (텍스트 패널만 true — 글자 그라데이션 배선이 wireTextEditSection 에만 있다)
 */
export function buildFillSectionHtml({ p, colorHex, alpha, colorHexVal, colorHexPh, mix, showGradRecent = false, bare = false, eye, std } = {}) {   // std = 366 F 옵트인(data-std-form · 줄 끝 눈·− 숨김) · 안 주면 바이트 그대로 —   // eye = 숨김 중(boolean) 이면 눈 산다(217 · 텍스트 패널만) · 안 주면 옛 꼴(막힘 · 모달·그리드 칸 = 옛 바이트)   // 옛 colorLabel 옵션 = 표준 Fill F4 로 라벨이 늘 없어져 걷음(부르는 쪽이 넘겨도 무시)
  const _mix = mix || _NO_MIX;
  /* ★스와치(colorHex)와 hex 칸(colorHexVal)이 «다른 것»을 말할 수 있다 — 층이 다르기 때문이다:
     스와치는 「지금 무슨 색인가」(진실), hex 칸은 「누가 그 색을 정했나」(명시/역할 기본).
     둘 다 안 주면 이전과 «바이트 동일»(hex 칸 = 스와치 색). */
  const _colorHexVal = _mix.color.mixed ? '' : (colorHexVal ?? colorHex.replace('#','').toUpperCase());
  const _colorHexPh  = _mix.color.mixed ? 'Mix' : (colorHexPh ?? '');
  const _colorSwatchBg = _mix.color.mixed ? 'linear-gradient(135deg,#bbb 25%,#777 25%,#777 50%,#bbb 50%,#bbb 75%,#777 75%)' : colorHex;
  const _swatchExtraClass = _mix.color.mixed ? ' swatch-mix' : '';

  /* 표준 Fill F4(현빈 GO 261124 · 이름 «Fill» = 글자색) — 옛 «글자색» 라벨 줄 → 표준 겹 줄(.ui-fill-layer · 색 칸 id 그대로 · 이름 = 칸 aria-label «글자색») · 눈 막힘(F6) · − 막힘(글자색 «없음» = 글자가 안 보임 · 지디 261124 (가) · «외곽선 글자»는 Stroke 켬 규칙과 따로 카드) */
  const _body = `
      ${fillSectionHTML({ prefix: `${p}-fill`, ...(eye === undefined ? {} : { hiddenWhy: '', hidden: eye }), ...(std === true ? { std } : {}), removeWhy: textRemoveWhy(), colorHtml: `<div class="prop-color-field">
          <div class="prop-color-swatch${_swatchExtraClass}" style="background:${_colorSwatchBg}" title="${_mix.color.mixed?'Mix — 일부 선택 후 색상 변경':''}">
            <input type="color" id="${p}-color" value="${colorHex}" aria-label="글자색">
          </div>
          <input type="text" class="prop-color-hex" id="${p}-color-hex" value="${_colorHexVal}" placeholder="${_colorHexPh}" maxlength="7" aria-label="Color">
          <label class="prop-color-alpha" title="Opacity">
            <input type="text" class="prop-color-alpha-input" id="${p}-color-alpha" value="${alpha}" aria-label="Opacity">
            <span class="prop-color-alpha-suffix">%</span>
          </label>
        </div>` })}
      <div class="cv-chips" id="${p}-color-chips" hidden></div>${showGradRecent ? `
      <div class="cv-chips ts-recent-row" id="${p}-grad-recent-row" hidden></div>` : ''}`;
  if (bare) return _body;   /* ★bare — 위 Typography 와 같은 규약(틀이 껍데기를 그린다 · 기본은 바이트 동일) */
  return `<div class="prop-section">
      <div class="prop-section-title">Fill</div>${_body}
    </div>`;
}

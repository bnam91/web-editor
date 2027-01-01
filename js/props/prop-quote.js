/* ── Quote 블록 프로퍼티 패널 — 인용구 (★v1) ──────────────────────────────────
   ★이름 = 「인용구」 / `quote` ★하나다(지디 판정 2026-10-07 · 근거는 현빈 자신의
     「★인용구 느낌의 블럭이야」). ★단 ★사람이 읽는 ★한 자리(아래 절 부제)에 ★입말
     「쉼표」를 남긴다 — 현빈이 「쉼표」로 찾을 때 못 찾으면 ★그게 다음 메모가 된다.

   ★prop-coupon.js 의 관례를 그대로 쓴다: colorFieldHTML/wireColorField · 슬라이더+숫자 «쌍» ·
     blockHeaderHTML · setRpIdBadge · ★dataset 에 쓰고 rerender() · pushHistory 는 ★push-after.
   ⛔블럭 DOM 에 인라인으로 박지 마라 — renderQuoteBlock 이 innerHTML 을 통째로 새로 만든다.

   ★min/max 는 ★리터럴로 쓰지 않는다 — quote-block.js 의 QUOTE_LIMITS ★한 표에서 온다.
   ★부호 8종의 이름·글리프도 ★QUOTE_SHAPES ★한 명부에서 온다. ⛔여기서 다시 적지 않는다.

   ══ ★「모양」 줄은 ★`.prop-align-group`(wrap) 이다 — ⛔세그먼트가 ★아니다 ════════
   ★★실측으로 골랐다(2026-10-07 · tests/dom/_probe-qt1-*.spec.js · ×3):
     ★우측 패널 줄 내용폭 = ★211px · 「모양」 라벨 56px ⇒ ★남는 폭 ★155px
     ⒜ `.prop-type-group` ＋ 8단추 → 자연폭 ★174 > 155 ⇒ ★★2개가 넘치고
        ★`〈 〉`(8번째)는 ★elementFromPoint 가 ★`panel-body` 를 돌려준다 = ★★안 눌린다
     ⒝ `.prop-align-group` ＋ 8단추 → ★2줄로 접히고 ★넘침 0 · ★안 닿는 단추 0 ⇒ ★★이 꼴
   ★★⚠️그리고 ★이 고장은 ★«기존 자 둘»이 ★못 본다 — ★그게 이 줄을 적는 까닭이다:
     `min-width:max-content` ⇒ ★안 눌린다(자 ㉠ «자연폭» = 0건)
     `white-space:nowrap`    ⇒ ★안 쪼개진다(자 ㉡ «구별되는 y» = 0건)
     `.prop-row{overflow:hidden}` ⇒ ★그냥 ★★«잘린다»
   ⇒ ★★자 ㉢ ★«잘렸나» 가 필요하다 = ★기하(오른끝 넘었나) ＋ ★`elementFromPoint(가운데)`
     ⛔`scrollWidth > clientWidth` 금지(flex:1 이면 ★항등식) · ⛔`getClientRects().length` 금지(글자 토막 수)
     ★그 자는 tests/dom/quote-block.dom.spec.js 가 ★들고 있다.

   ══ ⛔v1 패널에 ★없는 줄 (★이름으로 적는다) ═══════════════════════════════════
   ★★「에셋(SVG·이미지)」 — ⛔넣지 않는다. ★피그마 `generic` 분기가 `block.svg` 를
     ★한 번도 안 읽어 ★부호가 조용히 사라진다(P-export 실측 · sangpe_to_figma.mjs:1356).
     ⇒ ★없는 걸 보여 주면 ★「되는 줄 알았다」가 된다. ★v2 에서 ★피그마 분기와 ★같이 켠다.
   ★「줄마다 따로 꾸밈」 · 「좌우반전 이미지」 · 「프리셋」 · 「앞뒤 다른 모양 섞기」 — 전부 v2.

   ★히스토리 — ⛔이 파일은 `update*Block` 이라는 이름을 ★안 부른다(그런 이름이 없다).
     dataset 에 쓰고 renderQuoteBlock 으로 다시 그린 ★뒤에 pushHistory 를 ★한 번 한다
     (push-after · prop-coupon.js 와 같은 까닭) ⇒ 한 제스처 = 한 칸.
*/
import { propPanel } from '../globals.js';
import { colorFieldHTML, wireColorField, parseAlphaFromColor } from './color-picker.js';
import { textRemoveWhy, fillSectionHTML, wireFillSection, setFillHiddenKey } from './_fill-section.js';   // 표준 Fill(DS-FILL-STD-REST-01) — 글자색 = 겹 줄(텍스트 F4 와 같은 까닭 글) · VAR·최근 줄·부호 색 = 그대로
/* ★HTML 이스케이프는 ★정본 하나다 — ⛔제 사본을 만들지 마라
   (tests/unit/name-axes-to-markup X9 가 사본 수를 센다). */
/* ★정렬 단추는 ★`alignBtn` ★한 곳에서 나온다 — ⛔SVG 를 ★여기 적지 마라
   (tests/unit/align-btn-ssot.test.mjs T1·T2 가 ★이 파일을 ★MIGRATED 로 ★끌어들여 센다).
   ★`attrs` 는 ★`data-al` 이다 — ⛔`data-align` 을 ★쓰지 마라: prop-text-wireup-align.js:8 이
     `.prop-align-btn` 을 ★전부 잡아 `dataset.align` ★유무로만 거른다 ⇒ ★엉뚱한 블럭이
     ★조용히 정렬된다. ★prop-modal.js:263~265 가 ★같은 까닭으로 `data-al` 을 쓴다(그 선례를 베꼈다). */
import { blockHeaderHTML, escHtml as _esc, alignBtn, checkHTML, wireKindMenu } from './_helpers.js';
import { wireFloatToggle, wireFloatPosition, isFloat } from '../overlay-float.js';   // 234 IAL — 공용 꼴(prop-cert 와 같은 길)
import { positionSectionHTML, positionHeadToolsHTML } from './_position-section.js';   // 표준 Position(prop-cert 와 같은 꼴 · 회전 없음 = 슬라이드 disabled)
/* ★★Typography 절은 ★정본 ★하나에서 온다 — ⛔글꼴·굵기·크기·줄간격·자간 칸을 ★손으로 만들지 마라
   (`js/props/_typo-section.js` 머리말 · `tests/unit/typo-section-ssot.test.mjs` 가 그 정본을 잠근다).
   ★폰트 ★위젯도 ★같은 벌이다(`_font-picker.js` `wireFontPicker`) — 우리는 ★«적용»만 준다. */
import { buildTypographySectionHtml } from './_typo-section.js';
import { getSavedTextSelection, withTextSelection, clearTextSelection, applyStyleToRange } from './_text-selection.js';
import { normalizeDotSpans } from './prop-text-wireup-text-edit.js';   // 372② 점 = 글자마다 span 불변식 한 자(텍스트·모달과 같은 것)   // 372 — 고른 글자 H(모달 rp119 와 같은 길)
import { sanitizeRichTextHtml, richTextHasFormatting } from '../util/sanitize-rich-text.js';
import { strokeSection, typoVAlignOffHTML, TYPO_V_WHY } from './prop-text-template.js';   /* ★1012t1H5 Stroke 절 — 텍스트 패널과 한 벌 */
import { renderPanel, sec, compTabInScope } from './_panel-frame.js';
import { layoutSizeRowHTML, layoutGapSlotHTML, layoutSlotNumberHTML, layoutAlignHTML, layoutPadSlotHTML, wireLayoutSection } from './_layout-section.js';   // 표준 Layout(L3 간격 슬롯 · C1)
import { appearanceSectionHTML, appearanceHeadToolsHTML, wireAppearanceSection } from './_appearance-section.js';   // 표준 Appearance(A4 Opacity)
import { wireFontPicker } from './_font-picker.js';
/* ★1012t1H5 — Fill VAR·최근 줄 / Stroke 절은 텍스트·모달 패널과 «같은 벌»을 부른다(⛔제 사본 0). */
import { wireColorVarChips, parseColorVarName } from './color-var-chips.js';
import { wireStrokeSection } from './prop-text-wireup-stroke.js';
import {
  QUOTE_SHAPES, QUOTE_SHAPE_KEYS, QUOTE_DEFAULTS, QUOTE_LIMITS, clampQuote,
  quoteShapeOf, quoteShapesAll, quoteStrokeOf,
  quoteIsPlaceholder,   // 372 — 안내문구 글엔 고른 글자 H 안 함
} from '../blocks/quote-block.js';

const L = QUOTE_LIMITS;
const V_STACK_WHY_KO = '세로 정렬은 스택에서 쓰지 않습니다 — 부호가 글 위·아래에 차례로 서서 밀 틈이 없습니다. 세로로 밀려면 Marks 의 부호 위치를 쓰세요';

/* ★★⚰️2026-10-12 현빈 1012t1H6 — 「＋ 블럭 넣기 (인용구 밑)」 select(`#qt-kid-add-kind`)를 걷었다.
     ★원문(1012t1H6): 「quote 블럭 : 불필요한 게 우측 프로퍼티에 있음 없애줄 것 ＋ 블럭 넣기 (인용구 밑)… / + 텍스트 / + 제목 / + 이미지 / + 여백」(ref/body.txt).
   ★무엇이 있었나 ★셋(★한 쌍 이상이다 — ⛔일부만 되살리면 ★칸은 서는데 ★아무 일도 ★안 난다):
     ⒤ ★`_QT_KID_LABEL` ＋ `_qtKidsAddSectionHtml()` (★그리드 `_grdKidsAddSectionHtml` 꼴 · 종류는 `window.QUOTE_CHILD_KINDS` 파생)
     ⒥ ★패널 마크업 끝의 ★그 호출 한 줄
     ⒦ ★이 함수 끝의 ★`qt-kid-add-kind` change 배선 (`window.addQuoteChild?.(block, kind)`)
   ★★남긴 것(⛔지우지 마라): `addQuoteChild` · `QUOTE_CHILD_KINDS`(block-factory.js) · insert-history `EXTRA` ·
     `.qt-children` 그릇과 렌더 · 레이어·피그마 내보내기 — ★자식을 가진 기존 저장본이 계속 열려야 한다.
   ★되살리는 법: git 에서 이 커밋의 ★부모 판 prop-quote.js 의 ⒤⒥⒦ 를 ★세 자리 다 되돌려라. */

/** 스와치가 보여 줄 hex — prop-coupon._swatchHex 와 ★같은 규칙. */
function _swatchHex(v, dflt) {
  const s = String(v || '').trim();
  const m6 = s.match(/#([0-9a-fA-F]{6})\b/);
  if (m6) return '#' + m6[1].toLowerCase();
  const m3 = s.match(/#([0-9a-fA-F]{3})\b/);
  if (m3) return '#' + m3[1].toLowerCase().split('').map(ch => ch + ch).join('');
  const rgb = s.match(/rgba?\(([^)]+)\)/i);
  if (rgb) {
    const p = rgb[1].split(',').map(x => parseInt(x, 10));
    const to = n => Math.max(0, Math.min(255, n | 0)).toString(16).padStart(2, '0');
    return '#' + to(p[0]) + to(p[1]) + to(p[2]);
  }
  return dflt;
}

const _ICON = `          <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="#888" stroke-width="1.3">
            <path d="M3 8 Q3 4 5 3.5"/><path d="M7 8 Q7 4 9 3.5"/>
          </svg>`;

/**
 * 인용구 패널을 그린다.
 * @param {HTMLElement} block
 */
export function showQuoteProperties(block) {
  if (!block) return;
  const _EN = !!window.dstdApply?.FAMILY?.text;   // 켬만 영어(대성 WORDS-ctab-ANSWER-ds ㉯ 1e3be3c5 · f3 261230) · 끔 = 옛 한글 바이트
  const V_STACK_WHY = _EN ? "Vertical align isn't used in Stack: the marks sit above and below the text. To move them, use Mark position in Marks" : V_STACK_WHY_KO;

  const shape = quoteShapeOf(block);
  const layout = block.dataset.layout === 'stack' ? 'stack' : 'inline';
  const markSize = clampQuote(Number(block.dataset.markSize) ?? QUOTE_DEFAULTS.markSize, L.markSize);
  const gap = clampQuote(Number(block.dataset.gap) ?? QUOTE_DEFAULTS.gap, L.gap);
  const padX = clampQuote(block.dataset.padX ?? 0, L.padX), padY = clampQuote(block.dataset.padY ?? 0, L.padY);   // 156 — 키 없음 = 칸에 0(키는 사람이 만질 때만 생김)
  const fontSize = clampQuote(Number(block.dataset.fontSize) ?? QUOTE_DEFAULTS.fontSize, L.fontSize);
  const markColor = block.dataset.markColor || QUOTE_DEFAULTS.markColor;
  const textColor = block.dataset.textColor || QUOTE_DEFAULTS.textColor;
  /* ★가로 정렬 — ★모델은 ★이미 있었다(quote-block.js `_qtState.align`). ★없던 것은 ★이 칸이다.
     ⛔기본값을 ★여기 리터럴로 적지 마라 — ★QUOTE_DEFAULTS ★한 표에서 온다. */
  const align = ['left', 'center', 'right'].includes(block.dataset.align) ? block.dataset.align : QUOTE_DEFAULTS.align;
  /* ★★부호 ★y ＋ ★세로 정렬 (현빈 2026-10-09 ④⒝) — ⛔한도·기본값을 ★여기 리터럴로 적지 마라
     (QUOTE_LIMITS·QUOTE_DEFAULTS ★한 표에서 온다 · 머리말의 그 규약). */
  const markDy = clampQuote(Number(block.dataset.markDy ?? QUOTE_DEFAULTS.markDy), L.markDy);
  const vAlign = ['top', 'middle', 'bottom'].includes(block.dataset.vAlign) ? block.dataset.vAlign : QUOTE_DEFAULTS.vAlign;
  const preOn = block.dataset.preOn !== '0';
  const postOn = block.dataset.postOn !== '0';
  /* ★★타이포 (현빈 2026-10-10 `1010t2c1-②`) — ⛔기본값을 ★여기 리터럴로 적지 마라.
     ★`weight` 는 ★이 블럭이 ★이미 쓰던 키다(모달은 `fontWeight`) — ⛔새 키를 ★만들지 않았다.
       ★그 갈림의 까닭은 `quote-block.js` QUOTE_DEFAULTS 의 그 주석에 있다. */
  const fontFamily = block.dataset.fontFamily || QUOTE_DEFAULTS.fontFamily;
  const weight = /^[1-9]00$/.test(String(block.dataset.weight || '')) ? String(block.dataset.weight) : String(QUOTE_DEFAULTS.weight);
  const _lhRaw = parseFloat(block.dataset.lineHeight);
  const lineHeight = Number.isFinite(_lhRaw) ? _lhRaw : QUOTE_DEFAULTS.lineHeight;
  const _lsRaw = parseFloat(block.dataset.letterSpacing);
  const letterSpacing = Number.isFinite(_lsRaw) ? _lsRaw : QUOTE_DEFAULTS.letterSpacing;
  const bold = block.dataset.bold === '1';
  const italic = block.dataset.italic === '1';
  const strike = block.dataset.strike === '1';
  /* ★1012t1H5 — 텍스트블럭과 같은 단추 7 의 나머지 넷. 키 이름 = 단추 이름(dataset 이 진실 · quote-block.js _qtState 가 읽는다) */
  const underline = block.dataset.underline === '1';
  const highlight = block.dataset.highlight === '1';
  /* 372(현빈 12173③) — 형광펜 켜짐 = 블럭 전체(dataset.highlight) «또는» 고른 글자(textHtml 의 span.tb-hl) */
  const hlOn = highlight || /class="tb-hl"/.test(block.dataset.textHtml || '');
  const hlColor = block.dataset.hlColor || getComputedStyle(block).getPropertyValue('--tb-hl-color').trim();
  const dot = block.dataset.dot === '1';
  const glow = block.dataset.glow === '1';
  const stroke = quoteStrokeOf(block);
  /* ★★⚰️2026-10-11 현빈 1011t1a-2 — ★«글 › 내용» ★입력칸(textarea)을 ★걷었다.
       ★원문: 「그리고 ★캔버스에서 ★바로 수정가능하니 ★★없어도 ★우측패널에서는 될듯함」
     ★무엇이 ★있었나 ★둘(★한 쌍이다 — ⛔한쪽만 되살리면 ★칸은 서는데 ★아무 일도 ★안 난다):
       ⒤ ★«글» 절의 ★첫 `.prop-row` ＋ ★그 안의 `<textarea class="prop-textarea" id="qt-text" rows="3">`
          (★값은 `block.dataset.text` 를 ★이스케이프해 넣던 ★`raw` 였다 — ★그 지역변수도 ★같이 걷었다)
       ⒥ ★이 함수 ★끝의 ★`qt-text` ★`change` 배선 — ★`commitQuoteText` ＋ `rerender/commit/reopen`
     ★★왜 걷을 수 있었나 = ★★«전제를 ★실측했다»(⛔소스 독해가 ★아니다):
       ★캔버스 ★더블클릭 ⇒ ★타이핑 ⇒ ★`dataset.text` ★커밋이 ★돈다 —
       ★`tests/dom/quote-block.dom.spec.js` ★Q17 이 ★그 길을 ★행위로 ★잠그고 ★판 `3501b00d` 에서 ★초록이었다.
       ⇒ ★글을 ★넣는 ★길이 ★이미 ★하나 있다. ⛔`contenteditable` ★속성만 보고 ★닫지 ★않았다.
     ★★잃은 축 ★하나를 ★이름으로: ★★«패널 → 캔버스» ★방향이 ★사라졌다(★이제 ★캔버스에서만 고친다).
       ★그 방향을 ★재던 ★검사 자리는 ★Q17 의 ★`taVal` ★두 칸이었고, ★그 축을
       ★★«캔버스에서 고치면 ★패널의 ★줄 수 안내가 ★따라오나»로 ★옮겼다(⛔지우지 않았다).
     ⚠️★남긴 것 — ★바로 아래 ★«줄 수 안내»(`#qt-lines-hint`)와 ★«글자 색»(`qt-textcol`).
       ★`qt-textcol` 은 ★이름이 ★`qt-text` 와 ★겹치지만 ★★다른 칸이다(★글자 ★색). ⛔같이 지우지 마라.
     ★★되살리는 법: ⒤를 ★«글» 절 ★제목 바로 다음에, ⒥를 ★이 함수 ★끝에 ★둘 다 ★되돌려라. */

  /* ★★⚰️2026-10-12 현빈 1012t1H2 — 설명 문구 둘을 걷었다. ★원문(1012t1H2): 「quato 블럭 : 우측패널에 보이는 설명 문구 없애기 2건」(ref/body.txt — 지목한 두 문장: 「글 양옆에 부호가 섭니다. 부호 크기·간격은 글자 크기와 따로 갑니다 — …」 / 「한 줄 꼴에서는 …」).
     ⒤ ★절 제목 바로 밑의 `<div class="prop-hint">글 양옆에 부호가 섭니다. <b>부호 크기·간격은 글자 크기와 따로</b> 갑니다 …</div>`
     ⒥ ★«글» 절의 `<div class="prop-hint" id="qt-lines-hint">` — ★줄 수 안내(한 줄 꼴 / 스택 꼴 / 「안내문구를 그리고 있습니다」 꼬리까지 한 칸).
        ★이 칸만 쓰던 지역변수 `lines = quoteLines(block)` · `isPh = quoteIsPlaceholder(block)` 와 그 import 도 같이 걷었다.
     ★★잃은 축 하나: 「캔버스에서 줄을 나누면 패널의 줄 수 안내가 따라온다」(Q17) — 보여 줄 안내가 없어 뜻이 사라졌다.
        ★대신 «캔버스 → 패널 재그림»(`_quoteEndEdit` → `showQuoteProperties`)을 `#qt-shape-group` 도장으로 잰다.
     ★남긴 것(1012t1H2 당시): 「부호만 위아래로 밀립니다…」 · 스택의 「세로 정렬은 스택에서 쓰지 않습니다…」 (현빈 목록 밖).
     ★되살리는 법: git 에서 이 커밋의 부모 판 prop-quote.js 의 ⒤⒥ 마크업과 위 두 지역변수·import 를 되돌려라. */

  /* ★★⚰️2026-10-17 현빈 1017t1a1 — 1012t1H2 가 「현빈 목록 밖」이라 남겨 둔 두 안내 중 ★하나(부호 y 바로 밑)를 ★이제 지운다.
     ★이번 발주가 ★그 판정을 ★뒤집는다 — 현빈이 이 문구를 ★직접 집어 없애 달라고 했다(ref: 「부호만 위아래로 밀립니다 — 글은 제자리입니다. 한 줄·스택 둘 다 먹습니다.」).
     ★지운 원문(바이트 그대로 — ⛔grep 오염 방지로 class 속성 인용부호는 전각 「"」로 적는다):
       <div class="prop-hint" style="padding:2px 8px;line-height:1.5">부호만 위아래로 밀립니다 — <b>글은 제자리</b>입니다. 한 줄·스택 <b>둘 다</b> 먹습니다.</div>
     ★있던 자리: 「부호 y」(`qt-markdy`) 줄 바로 다음, 「간격」(`qt-gap`) 줄 바로 앞.
     ⛔:233(스택 전용 「세로 정렬은 스택에서 쓰지 않습니다…」)은 ★그대로 남는다 — 현빈이 이번에 집은 것은 ★이 문구 하나뿐이다.
     ★되살리는 법: 위 원문 그 줄을 `qt-markdy` pairRow 다음에 그대로 되돌려라. */

  /* ★★⚰️2026-10-12 현빈 1012t1H5 — 「글」 절(글자 색 한 칸만 남아 있었다)을 걷고 ★글자색을 텍스트블럭과 ★같은 자리로 옮겼다.
     ★원문(1012t1H5): 「quato 블럭 : 글자색 위치가 우측패널에서 이상하게 되어있는거 같은데 확인 및 텍스트 블럭처럼 해주면 될듯」(ref/body.txt). ★텍스트블럭 패널 = Typography 바로 다음의 `Fill` 절 · 라벨 「글자색」.
     ★옮긴 곳: Typography 절 «뒤» `Fill` 절 안 `.prop-color-row` — id `qt-textcol` ＋ 배선 `wireColor('qt-textcol','textColor')` 은 ★그대로(배선 변경 0).
     ⛔`buildFillSectionHtml` 을 안 쓴 까닭: 그 절은 `<p>-color-hex` id 를 내서 `wireColorField` 와 안 맞고(prop-modal.js:376 이 손배선 60줄로 갚았다),
       VAR 칩은 `var()` 를 내는데 인용구 `_QT_COLOR_RE` 가 `var()` 를 거부한다 ⇒ «눌리는데 안 먹는» 칸이 된다(계획 D3).
       ⇒ ⚰️(1012t1H5 후속 · 현빈 「var, 최근이 있어야되는거 아니겠니?」) `_QT_COLOR_RE` 를 넓히고 `#qt-textcol-chips` ＋ wireColorVarChips 를 붙였다.
     ★되살리는 법: Fill 절을 걷고 Typography 앞에 `<div class="prop-section-title">글</div>` + `.prop-row` + 「글자 색」 라벨로 되돌려라. */

  /* ★모양 — ★`.prop-align-group`(wrap · 여러 줄). ⛔`.prop-type-group` 으로 바꾸지 마라
     (머리말의 실측: 8번째 단추가 ★안 눌린다). 꼴은 prop-annotation.js:209~213 선례.
     ★★목록은 ★`quoteShapesAll()` ★하나에서 온다 — ★제품 8종 ＋ ★사용자가 더한 것(현빈 2026-10-09 ⒝).
       ⛔여기서 ★QUOTE_SHAPES 를 ★직접 돌지 마라 — ★사용자 것이 ★조용히 빠진다(명부가 둘이 된다).
     ★사용자 것에만 ★지우는 자(×)를 단다 — ⛔제품 8종은 ★못 지운다. */
  const _shapes = quoteShapesAll();
  const shapeBtns = _shapes.map(s => `
        <button class="prop-align-btn${s.key === shape.key ? ' active' : ''}" data-qt-shape="${s.key}"
                title="${_esc(s.label)}${s.user ? ' (내가 더한 것 — 길게 눌러 지우기)' : ''}"
                ${s.user ? `data-qt-user="1"` : ''}
                aria-pressed="${s.key === shape.key ? 'true' : 'false'}">${_esc(s.label)}</button>`).join('')
    + `
        <button class="prop-align-btn" id="qt-shape-add" title="${_EN ? 'Add a custom mark' : '부호 직접 더하기'}"
                aria-label="부호 더하기">＋</button>`;

  /* ★U2(right-panel-unify) — 절은 틀이 그린다(_panel-frame.js). 옛 「인용구(쉼표)」 한 절을 소유대로 갈랐다:
     부호 모양·색(현빈 13540 ⑤)·크기·y·켜기 = special 「Marks」 · 간격·꼴·정렬 = Layout. id·data-* 는 그대로. */
  /* 세로 정렬 = inline 에서만 먹는다(stack 은 1열×3행이라 밀 틈이 없다 · 실측은 quote-block.js QUOTE_DEFAULTS.vAlign 머리말).
     stack 에서는 줄을 «disabled + 까닭 title» 로 보인다(옛 prop-hint 문장 자리 · 표준 128 · 흐름 X/Y 6-2 와 같은 꼴). */
  const vOff = layout === 'stack';
  const vDis = vOff ? { disabled: '', 'aria-disabled': 'true' } : {};
  renderPanel(block, {
    header: blockHeaderHTML({
      icon: _ICON,
      name: block.dataset.layerName,
      defaultName: 'Quote',
      crumb: window.getBlockBreadcrumb ? window.getBlockBreadcrumb(block) : '',
      id: block.id,
      kinds: [{ k: 'text', label: 'Text' }, { k: 'quote', label: 'Quote', on: true }],   // ★117 — 종류 바꾸기 = 머리 이름 메뉴(옛 Type 절 #qt-to-text 단추 · 시안 22)
    }),
    sections: [
      sec('position', positionSectionHTML({ prefix: 'qt', posEl: block }), { headTools: positionHeadToolsHTML({ prefix: 'qt', ialId: 'qt-float-toggle', ialOn: isFloat(block), rotCan: false }) }),   // 234 IAL — 흐름 = X/Y disabled · 떠 있음 = 정렬·X/Y
      /* ★117 — 옛 Type 절(#qt-type-section · 「Text」 되돌림 단추 하나뿐) 걷음 → 머리 이름 메뉴 «Text» */
      /* ★C8 A(현빈 13417 · 지디) — 인용구 Layout = 다른 글 블럭과 같이 Dimensions(W·H Hug · 자연 폭 = 저장 키 없음 → 막힘 «Hug» 칸만 · 새 키 0) + Padding · Gap(부호↔글 간격) = 인용구 전용 → Marks · 13262 «Gap 하나» 해석 거둠 */
      sec('size', layoutSizeRowHTML({ prefix: 'qt', w: { id: 'qt-width-number', auto: true }, h: { id: 'qt-height-number', auto: true }, std: true, dims: true }), { std: true }),
      sec('padding', layoutPadSlotHTML({ xId: 'qt-padx-number', yId: 'qt-pady-number', x: padX, y: padY, xMin: L.padX.min, xMax: L.padX.max, yMin: L.padY.min, yMax: L.padY.max, indivNA: '인용구는 왼·오른·위·아래 패딩을 따로 못 정해요' })),   // 366 L ㉠ — Individual padding 흐림   // 156 QUOTE-PADDING-KEYS-01 — 표준 Layout 패딩 슬롯(좌우 ↔ · 상하 ↕ · divider·comparison 꼴 · 슬라이드 모드 = 부품이 저절로)
      sec('appearance', appearanceSectionHTML({ prefix: 'qt', op: { value: window.readBlockOpacity?.(block) ?? 100 }, std366: compTabInScope(block) }), { fold: compTabInScope(block) ? 'open' : undefined, headTools: appearanceHeadToolsHTML({ prefix: 'qt' }) }),   // A4 Opacity 만(모서리 없음)
      sec('typography', buildTypographySectionHtml({
        p: 'qt-typo', bare: true, fontLabel: false,   // 366 T — «Font» 라벨 글 걷음(typography_v1.3 · 이름 = 고르개 aria-label·title)
        font: fontFamily, weight: String(weight), size: fontSize,
        isBold: bold, isItalic: italic, isStrike: strike,
        /* ★1012t1H5 현빈 「[B I S] 이것도 왜이리 적니?」 ⇒ 텍스트블럭과 같은 7개(B I U S H 점 글로우).
           ★단추만 켠다 — 색·높이·크기·세기 «옵션 칸»(show*Opts)은 안 켠다: 그 칸의 배선은 텍스트 글자칸(부분 span) 전제라
             인용구 dataset 모델로 옮기는 일은 따로다(⛔칸만 떠서 「눌리는데 안 먹는」 것을 만들지 않는다). 그리는 값 = CSS 기본값. */
        isUnderline: underline, showUnderline: true,
        isHighlight: hlOn, showHighlight: true,
        /* 372 — 형광펜 색·바 높이·획 위치 칸(텍스트블럭과 같은 칸 · 값 = dataset hlColor·hlH·hlY → quote-block.js 가 --tb-hl-* 로 그림) */
        showHighlightOpts: true, hlH: block.dataset.hlH ?? 100, hlY: block.dataset.hlY ?? 0,
        hlColorHtml: colorFieldHTML({ idPrefix: 'qt-typo-hl-color', hex: _swatchHex(hlColor, hlColor), alpha: parseAlphaFromColor(hlColor) || 100 }),
        isDot: dot, showDots: true,
        isGlow: glow, showGlow: true,
        lh: lineHeight, ls: letterSpacing,
        /* ★범위는 ★리터럴이 ★아니다 — `QUOTE_LIMITS` ★한 표에서 온다(이 파일 머리말의 그 규약) */
        sizeMin: L.fontSize.min, sizeMax: L.fontSize.max,
      }) + `
      <span class="prop-field-label" style="margin-top: var(--ui-space-1_5)">Text alignment</span>
      <div class="prop-row" data-typo-align="" style="gap: var(--ui-space-1_5)"><div class="prop-align-group" id="qt-align-group" role="group" aria-label="Text align" style="flex-wrap: nowrap">
          ${alignBtn('object-h', 'left',   { label: 'Align left',   title: 'Align left',   active: align === 'left',   style: 'min-width: 0; flex: 1 1 0', attrs: { 'data-al': 'left' } })}
          ${alignBtn('object-h', 'center', { label: 'Align center', title: 'Align center', active: align === 'center', style: 'min-width: 0; flex: 1 1 0', attrs: { 'data-al': 'center' } })}
          ${alignBtn('object-h', 'right',  { label: 'Align right', title: 'Align right', active: align === 'right',  style: 'min-width: 0; flex: 1 1 0', attrs: { 'data-al': 'right' } })}</div>
          ${typoVAlignOffHTML(TYPO_V_WHY)}</div>`, { std: true, fold: 'open' }),   // ★366 T(지디 12601 덧 · R8 + Q2) — 인용구 가로 정렬 = 글 블럭처럼 Typography 맨 아래 «Text alignment» 줄(id·data-al·배선 그대로 · 자리만) · 409 ⑤ 표준 꼴(지디 · data-std-form) · 366 T 머리 끝 공용 접기(처음 열림 · typography_v1.10)
      sec('fill', `
      ${fillSectionHTML({ prefix: 'qt-fill', std: true, hiddenWhy: '', hidden: block.getAttribute('data-fill-hidden') === '1' /* ★132 ①ⓑ — 눈 = 임시 숨김(글·섹션과 같은 키 data-fill-hidden · 790532bb3 길) */, removeWhy: textRemoveWhy(block), colorHtml: colorFieldHTML({ idPrefix: 'qt-textcol', hex: _swatchHex(textColor, QUOTE_DEFAULTS.textColor), alpha: parseAlphaFromColor(textColor) }),
        /* 1012t1H5 VAR 줄 — 최근 줄(.cv-recent-row)은 wireColorVarChips 가 바로 밑에 붙인다 · 부호 색 = Marks(현빈 13540 ⑤) */
        slotsBelow: `
        <div class="cv-chips" id="qt-textcol-chips" hidden></div>` })}
`, { fold: 'open' }),   // 366 F ① 공용 접기(48ae1cdfd · UI 만) · 줄 끝 눈·− = data-std-form
      strokeSection({
        p: 'qt', stroke, fold: compTabInScope(block),
        colorHtml: colorFieldHTML({ idPrefix: 'qt-stroke-color', hex: _swatchHex(stroke.color, '#000000'), alpha: parseAlphaFromColor(stroke.color) || 100 }),
      }),
      sec('special', `   <!-- ★366 L(현빈 12601 · 지디·탑) — «꼴(한 줄/스택)» = 인용구에만 있는 칸 → Layout 에서 Component(Marks) 맨 위로 · id·data-qt-layout·저장 키 layout 그대로 · 자리만 -->
      <div class="prop-row">
        <span class="prop-label">꼴</span>
        <div class="prop-type-group" id="qt-layout-group">
          <button class="prop-type-btn${layout === 'inline' ? ' active' : ''}" data-qt-layout="inline">${_EN ? 'Inline' : '한 줄'}</button>
          <button class="prop-type-btn${layout === 'stack' ? ' active' : ''}" data-qt-layout="stack">${_EN ? 'Stack' : '스택'}</button>
        </div>
      </div>
      ${/* 13262 ⓑ — 반 칸에 단추 셋이 2+1 로 꺾이던 것 = layout_v1.16 꼴(아래 Text alignment 줄과 같은 min-width 0 · flex 1 1 0 · 새 px 0) */ ''}${layoutAlignHTML({
        v: { id: 'qt-valign-group', title: vOff ? V_STACK_WHY : '', html: `
          ${alignBtn('object-v', 'top',    { label: 'Align top',          title: vOff ? V_STACK_WHY : 'Align top',          active: !vOff && vAlign === 'top',    style: 'min-width: 0; flex: 1 1 0', attrs: { 'data-qv': 'top', ...vDis } })}
          ${alignBtn('object-v', 'middle', { label: 'Align middle', title: vOff ? V_STACK_WHY : 'Align middle', active: !vOff && vAlign === 'middle', style: 'min-width: 0; flex: 1 1 0', attrs: { 'data-qv': 'middle', ...vDis } })}
          ${alignBtn('object-v', 'bottom', { label: 'Align bottom',        title: vOff ? V_STACK_WHY : 'Align bottom',        active: !vOff && vAlign === 'bottom', style: 'min-width: 0; flex: 1 1 0', attrs: { 'data-qv': 'bottom', ...vDis } })}` },
      })}
      <span class="prop-field-label">모양</span>
      <div class="prop-row">
        <div class="prop-align-group" id="qt-shape-group">${shapeBtns}</div>
      </div>
      <div class="prop-color-row"><span class="prop-label">부호 색</span>${colorFieldHTML({ idPrefix: 'qt-markcol', hex: _swatchHex(markColor, QUOTE_DEFAULTS.markColor), alpha: parseAlphaFromColor(markColor) })}</div>   <!-- ★현빈 13540 ⑤ — 부호 색 = Fill 슬롯 → Component(Marks) · id qt-markcol·키 markColor·배선 무변 · 자리만 -->
${layoutSlotNumberHTML({ id: 'qt-marksize-number', label: '부호 크기', value: markSize, min: L.markSize.min, max: L.markSize.max })}
${layoutSlotNumberHTML({ id: 'qt-markdy-number', label: '부호 위치', value: markDy, min: L.markDy.min, max: L.markDy.max })}
      ${layoutGapSlotHTML({ id: 'qt-gap-number', value: gap, min: L.gap.min, max: L.gap.max })}   <!-- ★C8 A(13417) — 부호↔글 간격 = Marks(Component) · id·키·배선 무변 · ★표준 Layout L3(현빈 261124 L-4) — 옛 qt-gap-slider 걷음 · 숫자 칸 id·키·범위 무변 -->
      <div class="prop-row">
        <span class="prop-label">${_EN ? 'Show marks' : '부호 켜기'}</span>${/* 켬 영어 = labels lbl-show-marks «Show marks» (태양 짚음 · 탑 261231) · 끔 = 옛 바이트 */ ''}
        ${checkHTML({ id: 'qt-pre-on', label: _EN ? 'Opening' : '앞', checked: preOn, attrs: `title="${_EN ? 'Show the opening mark' : '앞쪽 부호를 보일지'}"` })}   <!-- 현빈 261123 «온/오프 = 체크» -->
        ${checkHTML({ id: 'qt-post-on', label: _EN ? 'Closing' : '뒤', checked: postOn, attrs: `title="${_EN ? 'Show the closing mark' : '뒤쪽 부호를 보일지'}"` })}
      </div>`, { title: 'Marks', id: 'qt-marks-section' }),
    ],
  });

  if (window.setRpIdBadge) window.setRpIdBadge(block.id || null);

  const rerender = () => window.renderQuoteBlock?.(block);
  /* ★push-after — 쓰고 그린 «뒤»에 한 번. ⛔쓰기 «전»에 부르지 마라. */
  const commit = () => { window.pushHistory?.(); window.scheduleAutoSave?.(); };
  const reopen = () => showQuoteProperties(block);

  /* ★1017t1m1ⓑ Quote → 텍스트 — prop-text-wireup-type.js 의 텍스트 → Quote 와 «거울».
     ★이력 = push-before(그쪽과 같은 규약 · 블럭을 갈아끼우는 구조 전환).
     ★글은 dataset.text 그대로(줄바꿈 유지) · 비었으면(안내문구 중) 새 텍스트 블럭도 안내문구로 둔다.
     ★잃는 것 — 부호·부호 색·간격·글자 꾸밈(인용구 전용 dataset) ⇒ 토스트로 알린다(⌘Z 로 복구). */
  wireKindMenu(propPanel, (k) => { if (k !== 'text') return;   // ★117 — 누르는 자리 = 머리 이름 메뉴 «Text»(몸 그대로)
    const raw = String(block.dataset.text ?? '');
    const text = raw.trim() === '' ? '' : raw.replace(/\r\n?/g, '\n');   /* 비었으면 = 안내문구 중(quote-block.js 의 같은 판정) */
    if (typeof window.makeTextBlock !== 'function' || typeof window._makeTextFrame !== 'function') return;
    window.pushHistory?.();
    const { block: tb } = window.makeTextBlock('body');
    const ce = tb.querySelector('[class^="tb-"]');
    if (ce && text) { ce.style.whiteSpace = 'pre-wrap'; ce.textContent = text; delete ce.dataset.isPlaceholder; }
    const tf = window._makeTextFrame();
    tf.appendChild(tb);
    const wrapper = block.closest('.row') || block;
    wrapper.replaceWith(tf);
    try { window.bindBlock?.(tb); } catch (_) {}
    window.buildLayerPanel?.();
    try { window.selectBlock?.(tb.id); } catch (_) {}
    window.triggerAutoSave?.();
    window.showToast?.('인용 부호·꾸밈이 사라졌습니다 — ⌘Z 로 되돌릴 수 있습니다');
  });

  // ── Marks 숫자 칸 = 표준 슬롯(옛 슬라이더＋숫자 쌍 걷음 · 숫자 칸 id·키·범위·이력 무변 · 표준 128) ──
  for (const [numberId, key, lim] of [['qt-marksize-number', 'markSize', L.markSize], ['qt-markdy-number', 'markDy', L.markDy]])
    wireLayoutSection({ commit, w: { numberId, min: lim.min, max: lim.max, apply: (v) => { block.dataset[key] = String(v); rerender(); } } });
  /* 간격 = 표준 Layout 슬롯(부품 배선: input = 범위 안이면 바로 · change = 잘라 + commit 한 번 · 빈 칸 = 옛 값 · 라벨 끌기) */
  wireLayoutSection({ commit, w: { numberId: 'qt-gap-number', min: L.gap.min, max: L.gap.max, apply: (v) => { block.dataset.gap = String(v); rerender(); } } });
  wireLayoutSection({ commit, w: { numberId: 'qt-padx-number', min: L.padX.min, max: L.padX.max, apply: (v) => { block.dataset.padX = String(v); rerender(); } } });   // 156 — 좌우
  wireLayoutSection({ commit, w: { numberId: 'qt-pady-number', min: L.padY.min, max: L.padY.max, apply: (v) => { block.dataset.padY = String(v); rerender(); } } });   // 156 — 상하
  wireAppearanceSection({ op: { numberId: 'qt-opacity', apply: (v) => window.setBlockOpacity?.(block, v), commit } });   // A4 — 계약(갈래 E) 없으면 그리기 0

  /* ── ★★Typography 절 ★배선 (현빈 `1010t2c1-②`) ─────────────────────────────────
     ★마크업은 ★정본(`_typo-section.js`)이 낸다 · ★«적용»은 ★여기서 준다 — ★모달과 ★같은 가름
       (그 파일 머리말: 「⛔여기엔 «배선»이 없다 … 적용은 패널마다 다르다」).
     ★id 는 ★«통짜로» 적는다 — ⛔템플릿으로 조립하면 ★grep 도 ★검사도 ★그 배선을 ★못 본다
       (prop-modal.js:353 이 ★그 까닭을 적어 뒀다).
     ★`setDs(key, null)` = ★그 키를 ★지운다 ⇒ ★`_qtState` 가 ★기본값으로 떨어진다(★모델 한 표). */
  const setDs = (key, val) => {
    if (val === null || val === '') delete block.dataset[key];
    else block.dataset[key] = String(val);
    rerender();
  };

  // 글꼴 — 위젯은 텍스트·모달 패널과 «같은 벌»(_font-picker.js)
  wireFontPicker({
    root: propPanel,
    p: 'qt-typo',
    getCurrent: () => block.dataset.fontFamily || '',
    onPick: (rawVal) => { setDs('fontFamily', rawVal); commit(); },
  });

  /* 굵기 select — ★`weight` ★그 키에 쓴다(⛔`fontWeight` 라는 둘째 키를 만들지 않는다) */
  document.getElementById('qt-typo-font-weight')?.addEventListener('change', (e) => {
    if (_qtPartial((r, h) => applyStyleToRange(r, h, 'fontWeight', e.target.value))) { commit(); return; }   // 372② 고른 글자만
    setDs('weight', e.target.value); commit();
  });

  /* 글자 크기 — ★★이 칸이 ★옛 `qt-fontsize` 슬라이더＋숫자 ★쌍을 ★대신한다.
     ★왜 ★옮겼나 = 현빈 「★다른 텍스트블럭처럼」 — ★그 블럭들은 ★이 절 ★안에 ★크기 칸을 둔다.
     ⇒ ⛔두 벌로 두지 ★않았다(한 값에 ★조종칸이 둘이면 ★어느 쪽이 참인지 ★사람이 못 안다).
     ★범위는 ★`QUOTE_LIMITS` ★한 표에서 온다(마크업의 min/max 도 ★거기서 나갔다). */
  const _fsNum = document.getElementById('qt-typo-size-number');
  _fsNum?.addEventListener('change', () => {
    const x = clampQuote(parseInt(_fsNum.value, 10), L.fontSize);
    _fsNum.value = x;
    if (_qtPartial((r, h) => applyStyleToRange(r, h, 'fontSize', x + 'px'))) { commit(); return; }   // 372② 고른 글자만(모달 rp119 크기와 같은 길)
    setDs('fontSize', x); commit();
  });

  /* B / I / S — ⚠️★블럭 ★«전체»에만 걸린다. ★글은 `textContent` 평문으로 dataset 에 사니
     ★«부분 선택 서식»은 ★원리적으로 불가하다(모달 슬롯과 ★같은 한계 · 텍스트블럭과 ★다른 점).
     ⇒ ★그래서 ★U(밑줄)·점·형광펜 ★손잡이도 ★안 켰다 — ★그 셋은 ★부분 서식을 전제한다. */
  /* ★1012t1H5 — U·H·점·글로우를 더했다. 위 «부분 서식 전제라 안 켰다»는 말은 ⚰️: 넷 다 «블럭 전체»로 건다
     (B/I/S 와 같은 한계 그대로 — 글 전체에 걸린다). 그리는 자 = quote-block.js _qtTypoCss(밑줄) · _lineFx(H·점·글로우). */
  for (const [id, key] of [['qt-typo-bold-btn', 'bold'], ['qt-typo-italic-btn', 'italic'],
                           ['qt-typo-underline-btn', 'underline'], ['qt-typo-strike-btn', 'strike'],
                           ['qt-typo-dot-btn', 'dot'],
                           ['qt-typo-glow-btn', 'glow']]) {
    const btn = document.getElementById(id);
    btn?.addEventListener('click', () => {
      if (_qtPartialFx(key)) { commit(); return; }   // 372② 고른 글자가 있으면 그 글자만(텍스트블럭 부분 갈래와 같은 기전) · 블럭 전체 dataset 무변
      const next = block.dataset[key] !== '1';
      btn.classList.toggle('active', next);
      btn.setAttribute('aria-pressed', next ? 'true' : 'false');
      setDs(key, next ? '1' : null); commit();
    });
  }

  /* ── 372(현빈 12173③ «부분 선택영역만 안먹네 … 바높이나 획위치 조절») — H = 모달 rp119 와 같은 길 ──
     고른 글자(인용구 글 편집 중 저장 선택)가 있으면 그 글자만 span.tb-hl 로 두르고 textHtml 로 커밋 ·
     없으면 켜고 끄기 = 블럭 전체(dataset.highlight) · 끌 때는 고른 글자 획도 같이 걷는다(단추 하나가 «형광펜 있음»을 보이므로). */
  const _qtSel = () => { const x = getSavedTextSelection(block); return (x && x.host.classList.contains('tb-qt-body') && !quoteIsPlaceholder(block)) ? x : null; };
  const _qtCommitHtml = (host) => {
    const html = sanitizeRichTextHtml(host.innerHTML, window.QUOTE_RICH_TEXT_OPTS);
    window.commitQuoteText?.(block, block.dataset.text || '', richTextHasFormatting(html, window.QUOTE_RICH_TEXT_OPTS) ? html : '');
  };
  /* 372②(탑 «다른 서식도 … 다른 칸만») — 고른 글자가 있으면 fn(range, host) 로 그 글자만 → textHtml 커밋 → 다시 그림 · 없으면 false(블럭 전체 갈래) */
  const _qtPartial = (fn) => {
    if (!_qtSel()) return false;
    withTextSelection((range, host) => {
      const out = fn(range, host);
      /* 다시 그린 뒤 되찾은 범위는 앞 글자 노드 «끝»에서 시작해 옛 span 을 반만 걸친다 ⇒ extractContents 가 빈 껍데기 span 을 남긴다(글자색 hex 2회째 실측) · 글자 없는 span 은 그림이 없으니 걷음 */
      host.querySelectorAll("span").forEach((sp) => { if (!sp.textContent) sp.remove(); });
      _qtCommitHtml(host); return out;
    }, { within: block });
    rerender(); return true;
  };
  /* B/I/U/S = execCommand(텍스트블럭 applyExecCmd 와 같은 꼴) · 점 = 글자 노드마다 두르고 normalizeDotSpans 가 한 글자 한 span·자리번호 · 글로우 = span 하나(옛 tb-glow 걷고) */
  const QT_EXEC = { bold: 'bold', italic: 'italic', underline: 'underline', strike: 'strikeThrough' };
  const _qtPartialFx = (key) => _qtPartial((range, host) => {
    if (QT_EXEC[key]) {
      const was = host.contentEditable; host.contentEditable = 'true'; host.focus();
      const s = getSelection(); s.removeAllRanges(); s.addRange(range);
      document.execCommand(QT_EXEC[key], false, null);
      host.contentEditable = was; return null;
    }
    const cls = key === 'dot' ? 'tb-dot' : 'tb-glow';
    const frag = range.extractContents();
    frag.querySelectorAll('span.' + cls).forEach((sp) => sp.replaceWith(...sp.childNodes));
    if (key === 'dot') {
      const tn = []; const w = document.createTreeWalker(frag, NodeFilter.SHOW_TEXT);
      for (let n = w.nextNode(); n; n = w.nextNode()) if (n.nodeValue.trim()) tn.push(n);
      for (const n of tn) { const sp = document.createElement('span'); sp.className = cls; n.replaceWith(sp); sp.appendChild(n); }
      range.insertNode(frag); normalizeDotSpans(host);
    } else { const sp = document.createElement('span'); sp.className = cls; sp.appendChild(frag); range.insertNode(sp); }
    clearTextSelection(); return null;
  });
  const HL_OPT_ROWS = ['qt-typo-hl-color-row', 'qt-typo-hl-h-row', 'qt-typo-hl-y-row'];
  const _hlRows = (on) => { for (const k of HL_OPT_ROWS) { const e = document.getElementById(k); if (e) e.style.display = on ? 'flex' : 'none'; } };
  document.getElementById('qt-typo-hl-code-row')?.remove();   // 372 — 스타일 번호 줄은 텍스트블럭 배선(인용구엔 없음) ⇒ 안 눌리는 칸을 세우지 않는다
  const hlBtn = document.getElementById('qt-typo-highlight-btn');
  hlBtn?.addEventListener('click', () => {
    const x = _qtSel();
    let on;
    if (x) {
      withTextSelection((range, host) => {
        const sp = document.createElement('span'); sp.className = 'tb-hl';
        try { range.surroundContents(sp); } catch (_) { sp.appendChild(range.extractContents()); range.insertNode(sp); }
        _qtCommitHtml(host); return null;
      }, { within: block });
      clearTextSelection(); on = true;
    } else {
      on = !(block.dataset.highlight === '1' || /class="tb-hl"/.test(block.dataset.textHtml || ''));
      if (on) block.dataset.highlight = '1';
      else {
        delete block.dataset.highlight;
        const t = document.createElement('div'); t.innerHTML = block.dataset.textHtml || '';
        t.querySelectorAll('span.tb-hl').forEach((sp) => sp.replaceWith(...sp.childNodes));
        const h = sanitizeRichTextHtml(t.innerHTML, window.QUOTE_RICH_TEXT_OPTS);
        window.commitQuoteText?.(block, block.dataset.text || '', richTextHasFormatting(h, window.QUOTE_RICH_TEXT_OPTS) ? h : '');
      }
    }
    hlBtn.classList.toggle('active', on);
    hlBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
    _hlRows(on);
    rerender(); commit();
  });
  /* 형광펜 색 · 바 높이(%) · 획 위치(px) — 슬라이더·숫자칸이 같은 값 · input = 그림만 · change = 저장 한 번 */
  wireColorField('qt-typo-hl-color', { initialAlpha: 100, onApply: (c) => { block.dataset.hlColor = c; rerender(); }, onCommit: commit });
  for (const [rid, nid, key, lim] of [['qt-typo-hl-h', 'qt-typo-hl-h-num', 'hlH', QUOTE_LIMITS.hlH], ['qt-typo-hl-y', 'qt-typo-hl-y-num', 'hlY', QUOTE_LIMITS.hlY]]) {
    const r = document.getElementById(rid), n = document.getElementById(nid);
    if (!r || !n) continue;
    const sync = (v, save) => { const x = clampQuote(parseInt(v, 10), lim); r.value = n.value = String(x); block.dataset[key] = String(x); rerender(); if (save) commit(); };
    r.addEventListener('input', () => sync(r.value, false)); r.addEventListener('change', () => sync(r.value, true));
    n.addEventListener('input', () => { if (n.value !== '' && n.value !== '-') sync(n.value, false); }); n.addEventListener('change', () => sync(n.value, true));
  }

  // 줄간격 / 자간 — ★범위는 ★칸의 min/max 그대로(_typo-section 이 낸 그 수)
  const _lhNum = document.getElementById('qt-typo-lh-number');
  _lhNum?.addEventListener('change', () => {
    const x = Math.min(3, Math.max(1, parseFloat(_lhNum.value) || QUOTE_DEFAULTS.lineHeight));
    _lhNum.value = x; setDs('lineHeight', x); commit();
  });
  const _lsNum = document.getElementById('qt-typo-ls-number');
  _lsNum?.addEventListener('change', () => {
    const x = Math.min(40, Math.max(-10, parseFloat(_lsNum.value) || 0));
    _lsNum.value = x; setDs('letterSpacing', x); commit();
  });

  // ── 색 (raw input[type=color] 금지 — 공용 컴포넌트) ──
  const wireColor = (prefix, key) => {
    if (!document.getElementById(`${prefix}-color`)) return;
    wireColorField(prefix, {
      initialAlpha: parseAlphaFromColor(block.dataset[key] || ''),
      onApply: (c) => {
        if (key === 'textColor' && _qtPartial((r, h) => applyStyleToRange(r, h, 'color', c))) return;   // 372② 글자색 = 고른 글자만(같은 span 을 다시 씀 · 커밋은 onCommit)
        block.dataset[key] = c; rerender();
      },
      onCommit: commit,
    });
  };
  wireColor('qt-markcol', 'markColor');
  wireColor('qt-textcol', 'textColor');
  wireFillSection({ prefix: 'qt-fill', adapter: { hide: (on) => { setFillHiddenKey(block, on); window.scheduleAutoSave?.(); }, commit: () => window.pushHistory?.() } });   // ★132 ①ⓑ(미카사 · 현빈 13540 ①) — 눈 = 글자 칠 잠시 숨김(이력 한 칸 · − 는 막힘 그대로)

  /* ── ★1012t1H5 Fill VAR·최근 — 모달 패널(prop-modal.js mdl-typo-color-chips)과 같은 꼴 ──
     VAR = var(--color-<name>, #hex) «바인딩»(quote-block.js _QT_COLOR_RE 가 var() 를 받게 넓혔다) · 최근 = 고정 hex.
     push-after(이 파일의 규약) — 쓰고 그린 뒤 commit 한 번. */
  const chipBox = document.getElementById('qt-textcol-chips');
  if (chipBox) {
    const cPick = document.getElementById('qt-textcol-color');
    const cHex = document.getElementById('qt-textcol-hex');
    const cAlpha = document.getElementById('qt-textcol-alpha');
    const cSwatch = cPick?.closest('.prop-color-swatch');
    wireColorVarChips({
      container: chipBox,
      getActiveName: () => parseColorVarName(block.dataset.textColor || ''),
      getFallbackHex: (name, hex) => hex,
      onPick: (cssRef) => {
        block.dataset.textColor = cssRef;
        rerender(); commit();
        const fb = (String(cssRef).match(/#[0-9a-fA-F]{6}/) || [])[0];
        if (fb && cPick) { cPick.value = fb; if (cHex) cHex.value = fb.replace('#', '').toUpperCase(); }
        // var 바인딩·최근 색이면 불투명도는 100(텍스트·모달 패널과 같은 관례)
        if (cAlpha) cAlpha.value = '100';
        if (cSwatch) cSwatch.style.background = cssRef;
      },
    });
  }

  /* ── ★1012t1H5 Stroke — 텍스트블럭과 같은 배선(wireStrokeSection) · 쓰는 곳만 다르다: 블럭 dataset `textStroke*` → 다시 그림.
     켜기 끄면 textStrokeOn 만 지운다(두께·색·위치는 남긴다 — 다시 켤 때 그 값, 텍스트블럭과 같은 규약). 히스토리는 그 함수가 push-after. */
  wireStrokeSection({
    p: 'qt', initial: stroke,
    apply: (s) => {
      if (s.on) block.dataset.textStrokeOn = 'true'; else delete block.dataset.textStrokeOn;
      block.dataset.textStrokeW = String(s.width);
      block.dataset.textStrokeColor = String(s.color);
      block.dataset.textStrokeAlign = s.align;
      rerender();
    },
  });

  /* ── ★가로 정렬 (현빈 2026-10-09 ④ 「수평 정렬」 · 티켓 1009t2-④ ⒜) ──────────────
     ★모델(`dataset.align`)은 ★이미 돌고 있었다 — ★없던 것은 ★이 ★칸 하나다.
     ★★한 번 ★잘못 닫힌 자리다: 이 파일의 `align` 8건이 ★전부 ★CSS 클래스명이라
       ★낱말로 세면 ★「이미 있다」가 된다. ⇒ ★판정은 ★«패널 조종칸 전수»로(Q14 가 그 자로 잰다).
     ★`#qt-align-group` «안»으로 ★좁힌다 — ⛔패널 전체의 `[data-al]` 을 잡지 마라
       (같은 속성을 ★prop-modal.js 도 쓴다 · 지금은 패널이 ★하나지만 ★범위를 ★좁혀 두는 쪽이 맞다).
     ⛔`reopen()` 을 ★부르지 않는다 — 정렬은 ★안내문을 ★안 바꾸고, ★다시 그리면 ★이 핸들러가
       ★새 노드에 ★다시 달리는 동안 ★연이은 클릭이 ★끊긴다(모양·꼴 단추와 ★다른 갈래다).
     ⇒ ★`active` 는 ★여기서 ★손으로 옮긴다(prop-text-wireup-align.js:49 와 ★같은 꼴). */
  propPanel.querySelectorAll('#qt-align-group [data-al]').forEach(btn => btn.addEventListener('click', () => {
    const a = btn.getAttribute('data-al');
    if (!['left', 'center', 'right'].includes(a)) return;
    block.dataset.align = a;
    rerender(); commit();
    propPanel.querySelectorAll('#qt-align-group [data-al]').forEach(b => {
      const on = b === btn;
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }));

  /* ── ★세로 정렬 (④⒝) ── ★inline 에서만 ★이 줄이 있다 ⇒ `forEach` 가 ★0바퀴면 ★그냥 안 돈다.
     ⛔「없으면 만들어 주기」를 ★하지 마라 — ★stack 에서 ★눌러도 안 움직이는 칸이 된다(실측 근거는
       quote-block.js `QUOTE_DEFAULTS.vAlign` 머리말). ★판정은 ★한 곳(`layout === 'inline'`)이다. */
  propPanel.querySelectorAll('#qt-valign-group [data-qv]').forEach(btn => btn.addEventListener('click', () => {
    const v = btn.getAttribute('data-qv');
    if (!['top', 'middle', 'bottom'].includes(v)) return;
    block.dataset.vAlign = v;
    rerender(); commit();
    propPanel.querySelectorAll('#qt-valign-group [data-qv]').forEach(b => {
      const on = b === btn;
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }));

  // ── 모양 — ★제품 8종 ＋ ★사용자가 더한 것 ──
  /* ⛔옛 판은 `QUOTE_SHAPE_KEYS.includes(k)` 로 ★제품 8종만 통과시켰다 — ★사용자 것을 누르면
     ★조용히 ★아무 일도 안 난다(「먹통」이 아니라 ★«해당 없음»). ⇒ ★명부를 ★quoteShapesAll 로 ★넓힌다.
     ★여전히 ★«명부에 있는 키»만 받는다(저장본이 손상돼도 엉뚱한 키가 안 박힌다). */
  const _shapeKeys = new Set(quoteShapesAll().map(s => s.key));
  propPanel.querySelectorAll('[data-qt-shape]').forEach(btn => btn.addEventListener('click', () => {
    const k = btn.getAttribute('data-qt-shape');
    if (!_shapeKeys.has(k)) return;
    block.dataset.shape = k;
    rerender(); commit(); reopen();
  }));

  /* ── ★부호 ★직접 더하기 (현빈 2026-10-09 ⒝ 「별도로 ★사용자가 추가 가능하게」) ──────────
   * ★인라인 이름 폼은 ★DesignSystem._openInlineNameForm ★한 벌이다(컬러 변수 「변수로 만들기」가 쓰는 그것).
   *   ⛔여기서 ★제 폼을 ★또 만들지 않는다 — 꼴·스타일·취소 규약이 ★갈린다.
   * ★입력은 ★한 칸이고 ★«앞 뒤»를 ★공백으로 가른다(예: `< >` · `[ ]`). ★한 글자만 주면 ★앞뒤 ★같은 것으로 읽는다.
   * ★저장은 ★DesignSystem 이 한다(정본 `meta.quoteShapes` · 캐시 localStorage) — ⛔여기서 localStorage 를 ★안 만진다. */
  document.getElementById('qt-shape-add')?.addEventListener('click', (e) => {
    const btn = e.currentTarget;
    window.DesignSystem?.openInlineNameForm?.(btn.closest('.prop-row') || btn.parentElement, {
      id: 'qt-shape-add',
      placeholder: '앞 뒤  (예: < >)',
      submitLabel: '더하기',
      hint: '앞·뒤 부호를 공백으로 갈라 적으세요. 한 글자만 적으면 앞뒤가 같아집니다.\n이 프로젝트에 저장됩니다.',
      onSubmit: (raw) => {
        const t = String(raw || '').trim();
        if (!t) return;
        const parts = t.split(/\s+/);
        const pre = parts[0] || '';
        const post = parts.length > 1 ? parts[parts.length - 1] : pre;
        const list = window.DesignSystem?.addQuoteShape?.({ pre, post }) || [];
        const made = list.find(r => r.pre === pre && r.post === post);
        if (made) block.dataset.shape = made.key;     // ★더한 것을 ★바로 입힌다(누르러 다시 찾지 않게)
        rerender(); commit(); reopen();
      },
    });
  });

  /* ★사용자 것 ★지우기 — ★길게 누르기(contextmenu)로. ⛔제품 8종에는 ★안 단다(위 마크업의 data-qt-user). */
  propPanel.querySelectorAll('[data-qt-user="1"]').forEach(btn => btn.addEventListener('contextmenu', (ev) => {
    ev.preventDefault();
    const k = btn.getAttribute('data-qt-shape');
    window.DesignSystem?.removeQuoteShape?.(k);
    /* ★지운 부호를 ★쓰고 있던 블럭은 ★기본값으로 떨어진다 — ⛔조용히 두지 않고 ★여기서 ★되돌려 적는다. */
    if (block.dataset.shape === k) block.dataset.shape = QUOTE_DEFAULTS.shape;
    rerender(); commit(); reopen();
  }));

  // ── 꼴(한 줄 / 스택) — ★줄 수 안내가 같이 바뀌므로 패널을 다시 그린다 ──
  propPanel.querySelectorAll('[data-qt-layout]').forEach(btn => btn.addEventListener('click', () => {
    block.dataset.layout = btn.getAttribute('data-qt-layout') === 'stack' ? 'stack' : 'inline';
    rerender(); commit(); reopen();
  }));

  // ── 앞/뒤 부호 끄기 ──
  document.getElementById('qt-pre-on')?.addEventListener('change', (e) => {
    block.dataset.preOn = e.target.checked ? '1' : '0';
    rerender(); commit();
  });
  document.getElementById('qt-post-on')?.addEventListener('change', (e) => {
    block.dataset.postOn = e.target.checked ? '1' : '0';
    rerender(); commit();
  });

  /* ★★⚰️2026-10-11 — ★«글» 배선(`qt-text` change)이 ★여기 있었다. ★걷은 까닭·되살리는 법은
     ★이 함수 ★위쪽의 ★⚰️ 주석 ★한 자리에 ★모아 뒀다(⛔까닭을 ★두 곳에 ★적지 않는다). */
  wireFloatToggle({ block, buttonId: 'qt-float-toggle', rerender: () => { showQuoteProperties(block); window.showHandlesFor?.(block); } });   // 234 IAL
  wireFloatPosition({ block, xId: 'qt-x-number', yId: 'qt-y-number' });
}

window.showQuoteProperties = showQuoteProperties;

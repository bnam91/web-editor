import { propPanel, state } from '../globals.js';
import { colorFieldHTML, wireColorField, parseAlphaFromColor, swatchHex } from './color-picker.js';
import { strokeSectionHTML, strokeHeadToolsHTML, wireStrokeSection, STROKE_POP_WHY } from './_stroke-section.js';
import { fillSectionHTML, fillHeadToolsHTML, checkerToneEndSlotHTML, wireFillSection, setFillKindName, fillLast, fillKindOfCss, fillHiddenOf, setFillHiddenKey } from './_fill-section.js';
import { hasSides, readSides, writeSides, cssSideWidths, sidesMixed } from '../stroke-look.js';
import { alignBtn, blockHeaderHTML, animGifBtnHTML, wireAnimGifBtn, checkHTML, wireNumberScrub, wireRotRow, FLOW_ALIGN_KEY, setFieldOff } from './_helpers.js';
import { renderPanel, sec, compTabInScope } from './_panel-frame.js';
import { posElOf, wireFloatToggle, wireFloatPosition } from '../overlay-float.js';
import { positionSectionHTML, positionHeadToolsHTML } from './_position-section.js';   // 표준 Position 절(시트 222) — 몸 = flowAlign:false(흐름 정렬 = 제 3칸)
import { videoTrimSectionHTML, wireVideoTrim } from './asset-video-trim.js';
import { clipsContent, CLIP_DEFAULTS, applyAssetClip } from '../clip-content.js';   /* ★「내용 자르기」 한 자리(2026-10-10 c2) */
import { appearanceSectionHTML, appearanceHeadToolsHTML, wireAppearanceSection } from './_appearance-section.js';   // 표준 Appearance(A3)
/* 모서리 따로(7-3) — js/corner-radii.js 는 index.html 이 한 번 싣는다(window.cornerRadii) · 여기선 늦게 부름(단위 하네스 사본엔 없어도 옛 한 값 그대로) */
const readStyleCorners = (...a) => globalThis.cornerRadii?.readStyleCorners(...a) ?? null;
const writeStyleCorners = (...a) => globalThis.cornerRadii?.writeStyleCorners(...a);
import { layoutSizeRowHTML, layoutSlotNumberHTML, layoutPadSlotHTML, layoutPadExcludeClipHTML, wireLayoutSection, ratioLockOn, setRatioLock, LAY_FULLW_WHY } from './_layout-section.js';   // 표준 Layout(L1 · 첫 소비자)
/* ★폭 하한은 «리터럴로 쓰지 않는다» — asset-width-limits.js 한 자리에서 온다.
   패널(슬라이더·숫자칸·커밋 clamp)과 모서리 핸들이 «같은 수»를 봐야 갈라지지 않는다.
   (선례: prop-modal.js 가 MODAL_LIMITS 를, prop-gap.js 가 GAP_MIN/MAX 를 그렇게 쓴다.) */
import { ASSET_W_MIN, assetRadiusMax } from '../blocks/asset-width-limits.js';
/* ★1013t2A2 로고 «콜라보» — 모델 수(1~3·간격·× 크기)는 logo-collab-model.js 한 자리, DOM 조작은 logo-collab.js */
import { COLLAB_MIN, COLLAB_MAX, COLLAB_GAP_MIN, COLLAB_GAP_MAX, COLLAB_X_MIN, COLLAB_X_MAX } from '../blocks/logo-collab-model.js';
import { isLogoBlock, collabParams, collabSlotSrc, setCollabCount, setCollabStyle, disableCollab,
         triggerCollabSlotUpload, clearCollabSlot, applyAssetCollab } from '../blocks/logo-collab.js';

export function applyAssetPadX(ab, padX) {
  const canvasW = 860;
  const baseH   = parseInt(ab.dataset.baseHeight) || parseInt(ab.style.height) || 780;
  const newW    = canvasW - padX * 2;
  const newH    = Math.round(baseH * newW / canvasW);
  const pct     = Math.round(newW / canvasW * 10000) / 100; // 소수점 2자리 %
  ab.style.paddingLeft  = '';
  ab.style.paddingRight = '';
  ab.style.width        = pct + '%';
  ab.style.alignSelf    = 'center';
  ab.style.height       = newH + 'px';
}

const ASSET_RATIO_DEFAULT = true;   // 비율 사슬 기본 = 켬(에셋·이미지 — PLAN §3)
const ASSET_PAD_NA_WHY = '에셋은 패딩 칸이 없어요 — 줄 폭은 «패딩 제외»로 정해요';   // C7 ② L5a(현빈 13108) — Padding 흐림 까닭

export function showAssetProperties(ab) {
  const currentH   = parseInt(ab.style.height) || ab.offsetHeight || 780;
  const hasImage   = ab.classList.contains('has-image');
  const currentR   = (() => { const c = readStyleCorners(ab); return c ? Math.max(...c) : parseInt(ab.style.borderRadius) || 0; })();   // 모서리 따로 켬 = 한 값 = max(짧은 꼴 parseInt 은 왼위 · 리뷰 2회차)
  const R_MAX      = assetRadiusMax(ab.offsetWidth, ab.offsetHeight);   // t13F-03 — 짧은 변 절반(바닥 120)
  const currentAlign = ab.dataset.align || 'center';
  /* 너비: inline px → 그대로 / inline % → px 환산 / 없거나 calc() → 860 (full)
     ★함수로 뽑은 이유 = 「빈 칸을 커밋했을 때 되돌릴 값」도 «같은 셈»이어야 한다.
       두 곳에 따로 적으면 패널이 여는 순간의 값과 되돌리는 값이 갈라진다. */
  const readW = () => {
    const raw = ab.style.width;
    /* 미카사 118 ①(샤샤 N88c) — 새 그리드 칸 안 = 칸이 그린 너비(빈 폭·calc 둘 다 칸 꽉) · 88 가드 d06883082 와 같은 바닥(offset 0 = 숨은 칸·접힌 섹션이면 옛 길) */
    if (!/px$/.test(raw) && ab.offsetWidth > 0 && window.isFrameGridCell?.(ab.parentElement?.closest('.frame-block'))) return Math.round(ab.offsetWidth);
    if (!raw) return 860;
    if (raw.endsWith('%')) return Math.round(parseFloat(raw) * 860 / 100);
    /* calc(100% + Npx) — 풀블리드·스크래치 «넘침» 밴드의 관용구(prop-page.js applyAssetFullBleed,
       canvas-scratch-drop.js applyScratchWidth). 문자열로는 못 읽으니 «잰다».
       ⛔getBoundingClientRect 를 쓰지 마라 — 캔버스 줌(transform)이 곱해져 40% 에서 344 를 준다.
         offsetWidth 는 layout 값이라 줌과 무관하다(prop-label-group.js 선례와 같은 이유).
       ⚠️이 갈래가 없으면 parseInt('calc(…)') = NaN → 폴백 860 이라, 830 으로 들어온 블록을
         패널이 «860» 이라고 말한다(= 슬라이더를 건드리는 순간 풀블리드로 튄다). */
    if (raw.startsWith('calc(')) return Math.round(ab.offsetWidth) || 860;
    return parseInt(raw) || 860;
  };
  const currentW = readW();
  if (!ab.dataset.align) { ab.dataset.align = 'center'; ab.style.alignSelf = 'center'; }
  /* ★눈금의 «하한»은 실제 값보다 커서는 안 된다 (2026-09-20, 0920b-scratch-modal)
       슬라이더는 min 보다 작은 value 를 «조용히 끌어올려» 보여준다 ⇒ 실제 165px 짜리 블록에
       높이 슬라이더는 200 을, 숫자칸은 165 를 띄워 «같은 줄에서 서로 다른 말»을 한다.
       그 상태에서 슬라이더를 건드리거나 숫자칸을 커밋하면 하한으로 튀어 방금 맞춘 비율이 깨진다.
     ⚠️이건 이번 수정이 «새로 만든» 자리가 아니다 — Logo 프리셋(200×64)이 이미 그 길이었다
       (높이 슬라이더에 64 를 넣는데 min 은 200). 스크래치 표시폭 그대로 넣기가
       그 자리를 «자주 밟게» 만들 뿐이다.
     ⇒ «높이 축»은 기본 하한 200 을 그대로 두고, 이미 그보다 낮은 블록에서만 눈금을 넓힌다.
       ⛔높이 하한 자체를 낮추지 않는다 — 보통 블록의 편집 감각은 한 픽셀도 안 바뀐다.
     ★«폭 축»은 2026-09-20 통합에서 갈라졌다 — 현빈 결정 ㉠(T-075/T-078)으로
       폭 하한이 «상수 60»(ASSET_W_MIN)이 됐다. 그래서 여기서 폭에 적응형 하한을 따로
       세우지 않는다(옛 `W_MIN = Math.min(100, currentW)` 는 삭제).
       ⑴ 하한이 60 이라 스크래치 최소(60px)와 같은 수다 ⇒ 패널이 거짓말할 자리가 없어졌다.
       ⑵ 적응형을 남기면 «하한이 두 자리»가 되어 asset-width-limits.js 의 단일 진실원이 깨진다
          (tests/unit/asset-width-min.test.js S-1·S-2 가 그걸 검사로 막는다).
       ⑶ 결정 문구의 「적응형은 min(60, 현재값) 으로 «낮추기만»」 = 60 보다 올리는 길을 막으라는 뜻.
          지금 폭이 60 밑으로 내려갈 수 있는 길은 패널·핸들 양쪽에 «없다»(둘 다 ASSET_W_MIN 클램프). */
  const H_MIN = Math.min(200, currentH > 0 ? currentH : 200);
  const currentSize   = ab.dataset.size    || '100';
  // (가) 설계: effective usePadx — dataset 명시값 우선, 미설정이면 글로벌 디폴트
  const usePadX       = typeof window.getEffectiveUsePadx === 'function'
    ? window.getEffectiveUsePadx(ab)
    : (ab.dataset.usePadx === 'true');
  /* 1120b A4(현빈 261120) — 옛 「텍스트 막」(이미지 위 어두운 막 · #asset-overlay-toggle · data-overlay)은 패널에서 걷었다.
     저장본의 data-overlay·.asset-overlay 는 그대로 읽고 그린다(옛 프로젝트 열림 보장) · 패널은 더 만들지 않는다.
     플로팅 토글 id 는 여전히 asset-float-toggle(.guard/FEATURE_REGISTRY.md 옛 계약의 이름 충돌 주의 그대로). */
  const floatPosEl     = posElOf(ab);
  const isFloatOverlay = floatPosEl?.dataset.overlayBlock === 'true';

  // 그레인(필름 노이즈) 덧층은 Effects «Noise» 카드가 다룬다(js/effects-noise.js · 패널을 열기만 해선 안 만든다 — 그 규약 그대로).

  /* C7 ④(현빈 13121 · 13123 · 8910 fill_v1.17) — 0.9.11 «어두운 막»(aded4a28a #asset-overlay-toggle · data-overlay · .asset-overlay) = Fill 머리 접기 토글 옆 엔드슬롯 켬/끔 · 슬라이더 0 · 세기 = css 기본 0.35(저장본 ovOpacity 는 그대로 그림) */
  const _ovOn = ab.dataset.overlay === 'true';
  // S1 덧(지디 · 0959a2eec 위): 어두운 막 엔드슬롯 = aria «Dark overlay» · title «Overlay»(그림 단추 · 보이는 글 0)
  const _ovBtn = `<button type="button" class="prop-chain-btn${_ovOn ? ' active' : ''}" id="asset-overlay-toggle" data-part="end-slot" aria-pressed="${_ovOn}" aria-label="Dark overlay" title="Overlay"><svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.2"><rect x="1.5" y="1.5" width="9" height="9" rx="1"/><path d="M1.5 6.5h9v3a1 1 0 0 1-1 1h-7a1 1 0 0 1-1-1z" fill="currentColor"/></svg></button>`;
  const currentBgColor = ab.dataset.bgColor || '#a0a0a0';
  /* ★t4-15 에셋 체커 톤 — 정본은 이 dataset 하나(섹션 sec.dataset.checkerTone 과 같은 이름 · 다른 요소).
     키가 없으면 라이트 = 지금까지 저장된 프로젝트는 픽셀 동일(마이그레이션 0). ⛔전역 보기설정을 되살리지 마라. */
  const _ckTone = ab.dataset.checkerTone === 'dark' ? 'dark' : 'light';
  const _dA = !!window.dstdApply?.FAMILY?.asset;   // U403 asset#0~11(지디 261227 owner 예외) — asset 묶음 깃발 켬만 Fill 머리 [막 · 체커 톤 · 접기] · 몸 체커 줄 0 · 끔 = 옛 바이트
  const _CK_TITLE = _dA ? 'Darkens the checker for this asset only — so white images stay visible. Not exported.' : '이 에셋블럭의 체크무늬만 어둡게 합니다 — 흰 그림이 체커 위에서 보이게. 내보내기에는 체커가 나가지 않습니다.';
  // T-059 2라운드: 그라데이션이면 _hex6 가 #000000 으로 떨어져 Solid 복귀 = 검정이었다 → wireColorField(gradientValue)가 첫 스탑으로 채운다
  const assetBgGrad = /gradient\s*\(/i.test(currentBgColor) ? currentBgColor : '';
  const currentBgAlpha = assetBgGrad ? 100 : parseAlphaFromColor(currentBgColor);
  const fillOn = !!ab.dataset.bgColor && ab.dataset.bgColor !== 'transparent';   // 표준 Fill F2-2 — «없음» = bgColor 'transparent'(지디 (ㄴ) 261124) · 74행 ASSET-BG-NOKEY-FALSE-ON-DISPLAY-01: 키 없음 = 캔버스 체커(칠 없음)이니 패널도 «칠 없음 · ＋»(옛: «켬·A0A0A0» 거짓 표시) · ＋ = 지난 색 또는 #A0A0A0
  const imgRow = !hasImage && !fillOn;   // 366 F 라 12303ⓐ(현빈 · MOCK-STD-FILL-IMAGE-ROW-01) — 빈 에셋 Fill = [체커 칩] Image | 100%(표준 칠 줄 · id asset-bg-* 그대로 · 저장 0) · 색 칸 = ＋ 와 같은 bgColor 칠(onApply) · 머리 ＋ 남김(12595 · 대성 ①)
  const currentFit = ab.dataset.fit || 'cover';
  // B23: 에셋 외곽선(stroke)
  const currentStrokeWidth = parseInt(ab.dataset.strokeWidth || '0');
  const currentStrokeColor = ab.dataset.strokeColor || '#000000';
  const currentStrokeAlpha = parseAlphaFromColor(currentStrokeColor);
  const isVideo = ab.dataset.assetType === 'video-pending';
  /* T-011: 배경색은 «이미지의 하위 속성»이 아니라 블록 속성이다 — 이미지를 넣으면 배경 절이
     통째로 사라져, 이미 걸어 둔 그라데이션을 고칠 길도 지울 길도 없었다(값은 dataset.bgColor 에
     살아서 계속 칠해지는데 «닿는 문»만 없는 막다른 골목). ⇒ hasImage 분기 «밖»에 둔다.
     선례: prop-icon-circle.js 의 Color/배경 절도 hasImage 삼항 밖에 있다. */
  /* ★118 RP-ASSET-IMAGE-AS-FILL-01(현빈 11101) — 그림 있는 에셋 Fill 맨 위 = [그림 칩] Image 칠 줄(Figma 꼴 · 빈 에셋 imgRow 짝 · 키 무변 · 새 저장 0)
   *  칩 = 그림 교체(triggerAssetUpload · Content «이미지 교체»와 같은 길) · − = 그림 제거(clearAssetImage) · 눈·% = 키 없음 → 흐림 + 까닭 · 이름칸 = 읽기만
   *  shortcut: 영상(video-pending)은 줄 없음(칩에 그릴 그림 없음) — 영상 칠 이름이 정해지면 같은 줄로 */
  const _imgSrc = hasImage && !isVideo ? (ab.dataset.imgSrc || ab.querySelector('.asset-img')?.getAttribute('src') || '') : '';
  const imgFillRow = !_imgSrc ? '' : fillSectionHTML({ prefix: 'asset-img-fill', kind: 'image', hiddenWhy: 'Hiding images comes later', std: true, varChips: (window.dstdApply?.FAMILY?.asset ? 'Image fills have no color variables' : '그림 칠엔 색 변수가 없어요'),   /* QA34 3-3 — 8910 Fill VAR 줄 = 막힌 줄 + 까닭(S0-4 옵트인 · 새 키 0) */
    colorHtml: colorFieldHTML({ idPrefix: 'asset-img', hex: '#a0a0a0', alpha: 100, gradientCss: `url("${_imgSrc.replace(/["\\]/g, encodeURIComponent)}") center / cover` })
      .replace(/<input type="color"[^>]*>/, '')   // 칩 누름 = 색 고르개가 아니라 그림 교체(델리게이션은 input[type=color] 있을 때만 엶)
      .replace('class="prop-color-swatch"', 'class="prop-color-swatch" id="asset-img-swatch" role="button" tabindex="0" title="' + (window.dstdApply?.FAMILY?.asset ? 'Replace image' : '이미지 교체') + '"')
      .replace('class="prop-color-field"', 'class="prop-color-field" title="' + (window.dstdApply?.FAMILY?.asset ? 'Image fills have no color value' : '그림 칠은 색 값이 없어요') + '"')   // QA34 덧(지디) — 감싸개 title(C34 꼴 · 칩·% 는 제 title 이 이김)
      .replace('class="prop-color-hex"', 'class="prop-color-hex" readonly aria-disabled="true" title="' + (window.dstdApply?.FAMILY?.asset ? 'Image fills have no color value' : '그림 칠은 색 값이 없어요') + '" style="opacity:var(--ui-disabled-opacity)"')   // 이름 «Image» 그대로(_fill-section focusin 이 aria-disabled 는 안 바꿈) · 흐림 = 기존 토큰
      .replace('id="asset-img-alpha"', 'id="asset-img-alpha" disabled aria-disabled="true" title="' + (window.dstdApply?.FAMILY?.asset ? 'Set image opacity in Appearance › Opacity' : '그림 투명도는 Appearance Opacity 로 고쳐요') + '"') })
    .replace(/(id="asset-img-fill-remove") aria-label="[^"]*" title="[^"]*"/, '$1 aria-label="Remove image" title="Remove image"')   // FIND-BY-TEXT B: 공용 − 글 대신 id
    .replace(/<button type="button" class="prop-icon-btn ui-fill-btn" id="asset-img-fill-eye"[\s\S]*?<\/button>/, (b) => `<span title="Hiding images comes later" style="display:inline-flex">${b.replace(' aria-disabled="true"', ' aria-disabled="true" style="opacity:var(--ui-disabled-opacity)"')}</span>`);   // QA34 3-2(지디 확정) — 눈 = 눌리는데 안 먹는 칸 금지 → aria-disabled(⛔disabled = 맥 따라 호버 title 안 뜸 · C34·281 F2) + 흐림 토큰 + 감싸개 title · 누름 = 아래 처리기 첫 줄 가드
  const bgSection = `
      <!-- ★207행 BLOCK-CONVERT ⓐ(지디 Q1 = 가) — 칠 종류: 이미지(지금 = 에셋) · 단색 = 사각형으로 바꿈(그림은 사각형 이미지 칠로 · 확인창 없이 · ⌘Z 한 칸) -->
      ${fillOn || hasImage ? `<!-- A7(지디 261129 · g1#25) — 칠 있을 때만(«칠 없음»과 같이 서지 않게 · 화면만) · 그림이 있으면 그림이 곧 칠(이미지 → 단색 바꿈 207 길 유지) -->
      <div class="prop-row"${hasImage && currentFit === 'cover' ? ` title="${window.dstdApply?.FAMILY?.asset ? 'In Fill the background is hidden behind the image — it shows in Fit' : '꽉 채우기에서는 배경이 이미지 뒤에 가려집니다 — 원본 비율에서 보입니다.'}"` : ''}><!-- 옛 prop-hint → title(B9 · std128-w7) -->
        <span class="prop-label">Fill type</span>
        <select class="prop-select" id="asset-fill-kind" aria-label="Fill type">
          <option value="image" selected>Image</option>
          <option value="solid">Solid — convert to rectangle</option>
        </select>
      </div>` : ''}${imgFillRow}
      ${fillSectionHTML({ prefix: 'asset-fill', hiddenWhy: '', hidden: fillHiddenOf(ab), on: fillOn || imgRow, kind: imgRow ? 'image' : fillKindOfCss(assetBgGrad), colorHtml: colorFieldHTML({ idPrefix: 'asset-bg', hex: assetBgGrad || imgRow ? '#a0a0a0' : currentBgColor, alpha: imgRow ? 100 : currentBgAlpha, gradientCss: imgRow ? 'repeating-conic-gradient(var(--goya-checker-asset-a) 0% 25%, var(--goya-checker-asset-b) 0% 50%) 0 0 / var(--goya-checker-small-size) var(--goya-checker-small-size)' : assetBgGrad }), std: true, ...(hasImage ? {} : { varChips: imgRow ? '그림 칠엔 색 변수가 없어요' : '에셋 칠은 색 변수 묶기가 아직 없어요' }), ...(_dA ? { dstd: true, canAdd: !fillOn } : {}) /* QA34 3-3(지디 확정) — 빈 에셋 Fill VAR = 막힌 줄 + 까닭(S0-4 · 그림 든 에셋 imgFillRow 와 같은 꼴) · 체커(Image) 줄 = 판정 글 그대로 · 단색 칠 = 도형 :260 꼴 글(판정·8910 에 단색 글 없음) · 새 키 0 */ })}
      <!-- 1120b A6(현빈 261120) — 「초기화」(#asset-bg-clear) 단추 걷음 -->
      ${hasImage || _dA ? '' : `<!-- ★t4-15 체커 톤(현빈 ④) — 꼴·어휘는 섹션 라디오 그대로(새 클래스 0).
           ★입구 조건 없음 — 현빈 「에셋블럭은 최초 추가시에 체크배경으로 두기를 켤 필요가 없지 않아?」(빈 에셋은 늘 체커다).
           ★이미지가 있으면 숨긴다 — 체커가 안 보이니 정할 것이 없다(현빈 QA 자 「불필요한 프롭힌트는 없는지」).
           (옛 라디오 name 함정은 체크박스가 되며 사라졌다 — 1120b A5) -->
      <div class="ui-fill-slot" data-slot="below" data-slot-kind="checker"><div id="asset-bg-empty-box"><div class="prop-row">
        <!-- C7 ④(현빈 13121 · 8910 fill_v1.17 · 탑 ⓑ) — 섹션·프레임 꼴 [체커 | 체크 배경으로 두기] + 톤 엔드슬롯 · 빈 에셋은 늘 체커 = «두기» 막힘 + 까닭 · 톤 = id asset-checker-tone-on·키 checkerTone 그대로(켬 = 'dark' · 끔 = 키 지움) -->
        <span class="prop-label">Checker</span><button type="button" class="prop-action-btn secondary" id="asset-bg-img-empty" style="flex:1" disabled aria-disabled="true" title="${window.dstdApply?.FAMILY?.asset ? 'An empty asset always shows the checker — add an image to remove it' : '빈 에셋은 늘 체크 배경이에요 — 이미지를 넣으면 사라져요'}">Show checker</button>${checkerToneEndSlotHTML({ id: 'asset-checker-tone-on', dark: _ckTone === 'dark', title: _CK_TITLE })}
      </div></div></div>`}
  `;
  const imageSection = hasImage ? `
      <div class="prop-row">
        <span class="prop-label">Fit</span>
        <div class="prop-align-group" id="asset-fit-group">
          <button class="prop-align-btn${currentFit==='cover'?' active':''}" data-fit="cover" title="${window.dstdApply?.FAMILY?.asset ? 'Fill' : '꽉 채우기'}">${window.dstdApply?.FAMILY?.asset ? 'Fill' : '꽉 채우기'}</button>
          <button class="prop-align-btn${currentFit==='contain'?' active':''}" data-fit="contain" title="${window.dstdApply?.FAMILY?.asset ? 'Fit' : '원본 비율'}">${window.dstdApply?.FAMILY?.asset ? 'Fit' : '원본 비율'}</button>
        </div>
      </div>
      ${(isVideo || ab.dataset.collab) ? '' : `<button class="prop-action-btn secondary" id="asset-pos-btn">${window.dstdApply?.FAMILY?.asset ? 'Image position' : '이미지 위치 조절'}</button>`}<!-- ★1013t2A2 콜라보면 숨김 — 위치 조절 틀이 블록 전체 폭을 잰다 -->
      <button class="prop-action-btn secondary" id="asset-replace-btn">${window.dstdApply?.FAMILY?.asset ? (isVideo ? 'Replace video' : 'Replace image') : `${isVideo ? '영상' : '이미지'} 교체`}</button>
      <button class="prop-action-btn danger"    id="asset-remove-btn">${window.dstdApply?.FAMILY?.asset ? (isVideo ? 'Remove video' : 'Remove image') : `${isVideo ? '영상' : '이미지'} 제거`}</button>` : (ab.dataset.cardRole === 'img' ? '<button class="prop-action-btn secondary" id="asset-card-choose-btn">Choose image</button>' : '');   // 0.9.16 카드 목록 — 카드 빈 그림 칸만 넣기 단추(옛 카드 «Choose» · 보통 빈 에셋은 1120b A3 그대로 Content 0)
    /* 1120b A3(현빈 261120) — 빈 에셋의 Content 절(안내 + 「이미지 선택...」 #asset-upload-btn) 걷음: 이미지는 캔버스에서 넣는다(더블클릭·끌어 놓기) ⇒ 빈 에셋엔 psec-content 가 없다 */

  /* ★1013t2A2 「Collab」 절 — 로고 블록(켜짐 ∪ data-preset=logo ∪ 200×64)에만. 꼴 = 별 「갯수」(prop-shape.js) 그대로. */
  const showCollab = isLogoBlock(ab);
  const cp = showCollab ? collabParams(ab) : null;
  const collabOn = !!cp && cp.n >= 2;
  const COLLAB_OFF_WHY = (window.dstdApply?.FAMILY?.asset ? 'Turn on Collab to edit' : '콜라보를 켜면 고칠 수 있어요');
  const collabXHex = collabOn
    ? swatchHex(cp.color || getComputedStyle(ab.querySelector('.asset-collab-x') || ab).color, '#555555')
    : '#555555';
  const collabSlotRows = () => {
    let h = '';
    for (let k = 2; k <= cp.n; k++) {
      const has = !!collabSlotSrc(ab, k);
      h += `
      <div class="prop-row"><span class="prop-label">${window.dstdApply?.FAMILY?.asset ? 'Logo' : '로고'} ${k}</span></div>
      <button class="prop-action-btn secondary" data-collab-upload="${k}">${window.dstdApply?.FAMILY?.asset ? (has ? 'Replace image' : 'Choose image…') : (has ? '이미지 교체' : '이미지 선택...')}</button>
      ${has ? `<button class="prop-action-btn danger" data-collab-remove="${k}">${window.dstdApply?.FAMILY?.asset ? 'Remove image' : '이미지 제거'}</button>` : ''}`;
    }
    return h;
  };
  const collabSection = showCollab ? `
      <div class="prop-row">
        ${checkHTML({ id: 'asset-collab-toggle', label: (window.dstdApply?.FAMILY?.asset ? 'Collab' : '콜라보'), checked: collabOn })}
      </div>
      ${layoutSlotNumberHTML({ id: 'asset-collab-count-num', label: (window.dstdApply?.FAMILY?.asset ? 'Count' : '개수'), value: cp.n, min: COLLAB_MIN, max: COLLAB_MAX }).replace('<div class="prop-row ui-lay-slot-num"', `<div class="prop-row ui-lay-slot-num"${collabOn ? '' : ` title="${COLLAB_OFF_WHY}"`}`).replace('id="asset-collab-count-num"', `id="asset-collab-count-num"${collabOn ? '' : ` readonly aria-disabled="true" title="${COLLAB_OFF_WHY}"`}`)}${/* 219 RPQA-G1-COLLAB-01 — 콜라보 꺼짐 = 개수 칸 흐림(disabled) + 까닭 title · 켜는 길 = 위 체크 하나(shape-star-rating-num 꼴) */ ''}${/* g1#27 — 표준어 «개수» · 꺼짐일 때 이 줄이 켜는 길 */ ''}<!-- 표준 블럭 슬롯 숫자(std128-w7 · 슬라이더 셋 걷음 · id·키·범위 무변) -->
      ${collabOn ? `
      ${layoutSlotNumberHTML({ id: 'asset-collab-gap-num', label: (window.dstdApply?.FAMILY?.asset ? 'Gap' : '간격'), value: cp.gap, min: COLLAB_GAP_MIN, max: COLLAB_GAP_MAX })}
      ${layoutSlotNumberHTML({ id: 'asset-collab-xsize-num', label: (window.dstdApply?.FAMILY?.asset ? 'X size' : 'X 크기'), value: cp.x, min: COLLAB_X_MIN, max: COLLAB_X_MAX })}
      <!-- data-own: 로고 사이 «×» 글자 색 — 콜라보 꾸밈의 한 줄이라 Collab 절에 둔다(color 단어가 Fill 로 끌어도) -->
      <div class="prop-color-row" data-own="special:Collab">
        <span class="prop-label">${window.dstdApply?.FAMILY?.asset ? 'X color' : 'X 색'}</span>
        ${colorFieldHTML({ idPrefix: 'asset-collab-xcolor', hex: collabXHex, alpha: 100 })}
      </div>
      ${collabSlotRows()}` : ''}
  ` : '';

  /* ★Effects 절 — 효과 목록 그리개(js/effects-registry.js)는 한 벌. 틀 절의 몸통(카드 목록)·머리 손잡이(추가 목록)로 받는다. */
  const _fx = window.fxSectionParts?.(ab, 'asset');
  const _vdur = ab.querySelector('.asset-video')?.duration;
  const trimReady = Number.isFinite(_vdur) && _vdur > 0;   // asset-video-trim.js videoTrimSectionHTML 의 ready 판정과 같은 식
  renderPanel(ab, {
    header: blockHeaderHTML({
      icon: `          <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="#888" stroke-width="1.3">
            <rect x="1" y="1" width="10" height="10" rx="1"/>
            <circle cx="4" cy="4" r="1"/>
            <polyline points="11 8 8 5 3 11"/>
          </svg>`,
      name: ab.dataset.layerName,
      defaultName: 'Asset Block',
      crumb: window.getBlockBreadcrumb(ab),
      id: ab.id,
    }),
    sections: [
      // 옛 「Preset」
      sec('kind', `
      <div class="prop-type-group">
        <button class="prop-preset-btn prop-type-btn" data-w="860" data-h="780">Standard</button>
        <button class="prop-preset-btn prop-type-btn" data-w="860" data-h="860">Square</button>
        <button class="prop-preset-btn prop-type-btn" data-w="860" data-h="1032">Tall</button>
        <button class="prop-preset-btn prop-type-btn" data-w="860" data-h="575">Wide</button>
        <button class="prop-preset-btn prop-type-btn" data-preset="logo" data-w="200" data-h="64">Logo</button>
        <button class="prop-preset-btn prop-type-btn" data-preset="a4" data-w="410" data-h="580">A4</button>
      </div>`),
      // 옛 「Image」/「Video」(Fit·교체·제거 / 올리기)
      // 영상 메타데이터 전(트림 준비 안 됨)엔 「불러오는 중」 안내만 있다 — 컨트롤 0 인 Trim 절(빈 머리)을 내지 않고 Content 끝에 붙인다
      sec('content', imageSection + (hasImage && isVideo && !trimReady ? videoTrimSectionHTML(ab) : '')),   // ★C7 ② layout_v1.31 L5a(현빈 13108 · 탑) — «패딩 제외» = Content 끝 → Layout(Padding) 으로 되돌림(아래 · id·배선·저장 그대로)
      // 플로팅 토글 = Position 절 머리 손잡이(§2-1) · X/Y(플로팅일 때만 — 몸통이 비어도 머리 손잡이가 있으면 절은 남는다)
      /* 1120b A1(현빈 261120) — 정렬 줄 = Position 절 · 라벨은 텍스트 블럭 Layout 과 같은 꼴(.prop-field-label «Alignment» + .prop-align-group) */
      sec('position', `      ${positionSectionHTML({ prefix: 'asset', posEl: floatPosEl, flowAlign6: compTabInScope(ab), flowAlign: { key: currentAlign, id: 'asset-align-group' } /* 13320 — 옛 제 흐름 정렬 3 사본 → 공용 flow-live(키 dataset.align · id 무변) */, rot: { p: 'asset', numberId: 'asset-rot-number', value: parseFloat(ab.dataset.rotation) || 0, flipWhy: (_dA ? 'Flip — coming soon' : '반전은 다음 판(새 저장 키 검토 뒤)') } })}`   /* C7 position_v1.5(현빈 13073 P1 · 탑 ①) — Rotation 줄 = 회전만(dataset.rotation 있는 키) · 반전 막힘 */, { headTools: positionHeadToolsHTML({ prefix: 'asset', ialId: 'asset-float-toggle', ialOn: isFloatOverlay, rotCan: false }) }),
      /* ★표준 Layout L1(현빈 261124 L-4 · 시안 #mkp-layoutstd) — 옛 슬라이더 걷음 · 숫자 칸 id·범위 무변 · 비율 사슬 기본 켬(에셋 · 키 = dataset.ratioLock 다를 때만) */
      sec('size', layoutSizeRowHTML({ prefix: 'asset', chain: { on: ratioLockOn(ab, ASSET_RATIO_DEFAULT), blocked: currentW >= 860 ? LAY_FULLW_WHY : null },   // 꽉참(줄 폭) = 사슬 막힘(지디 261125 ⒜ · 저장 키 무변)
        w: { id: 'asset-w-number', min: ASSET_W_MIN, max: 860, value: currentW },
        h: { id: 'asset-h-number', min: H_MIN, max: 1600, value: currentH }, std: true }), { std: true }),   // 409 ③ 표준 꼴(지디 · data-std-form)
      sec('padding', `
      ${layoutPadSlotHTML({ na: ASSET_PAD_NA_WHY })}${layoutPadExcludeClipHTML({ exclude: { id: 'asset-padx-toggle', checked: usePadX }, clip: { id: 'asset-clip-toggle', checked: clipsContent(ab) } })}   <!-- ★C7 ② 13320 — 공용 Layout 모듈(흐림 na · 패딩 제외·Clip 줄) · id·키·배선 무변 -->`, { std: true }),   // ★327(지디·탑 261201) — 내용 자르기 = Padding 절 맨 아래 «Clip content»(Figma 꼴 · 키 data-clip-content 그대로 · 옛 자리 Appearance)
      // 모서리(radius)는 어디서나 Appearance(§8 Q2) · 내용 자르기 · 옛 「그레인」
      sec('appearance', `
      ${appearanceSectionHTML({ prefix: 'asset', op: { value: window.readBlockOpacity?.(ab) ?? 100 }, radius: { numberId: 'asset-r-number', value: currentR, max: R_MAX, corners: readStyleCorners(ab) }, std366: compTabInScope(ab) })}   <!-- ★표준 Appearance A3(현빈 261124 · 시안 #mkp-appstd) — 옛 슬라이더 걷음 · 숫자 칸 id·키·범위 무변 -->
      <!-- ★★2026-10-10 (현빈 1010t1c2 「이미지 삽입할 수 있는 상황에서 ‘내용자르기’ 기능이 있으면 좋겠다」)
           ★★이름·값꼴은 ★프레임과 ★★같다(★data-clip-content) — ⛔새 이름 ★금지.
           ★★켬 판정은 ★js/clip-content.js 의 ★★술어 ★하나가 한다 — ⛔여기서 ★다시 세지 ★않는다.
           ⛔★★이 주석에 ★★백틱을 ★쓰지 ★마라 — ★★여기는 ★★템플릿 리터럴 ★안이고 ★백틱이 ★리터럴을 ★끊는다
             (★2026-10-10 에 ★실제로 ★끊었다 · ★내 명부의 ★「in-template 주석이 ★JS 를 깨뜨렸다」 그 자리) -->
`, { fold: compTabInScope(ab) ? 'open' : undefined, headTools: appearanceHeadToolsHTML({ prefix: 'asset' }), std: true }),   /* 옛 «그레인» 줄 → Effects «Noise» 카드(js/effects-noise.js · 현빈 261123) · 머리 눈 = 표준 Appearance A3 */
      // 옛 「Background」
      sec('fill', bgSection, { headTools: _ovBtn + fillHeadToolsHTML({ prefix: 'asset-fill', on: fillOn, std: true, offToggle: true, ...(_dA ? { dstd: true, checker: hasImage ? undefined : { id: 'asset-checker-tone-on', dark: _ckTone === 'dark', title: _CK_TITLE } } : {}) }), std: true }),   // U403 asset#0~11 — 깃발 켬 = 머리 [막 · 체커 톤 · 접기](A4 · frame 5258b4fa5 꼴 · 톤 id·배선 그대로) · ＋ = 몸 빈 줄(asset-fill-add 그대로) · 늘 막힌 «Show checker» 0(빈 에셋 = 늘 체커 · 켬/끔 기능 원래 없음)   // 표준 Fill F2-2 — 칠 없음(키 없음 = 체커) · 12777 R6(현빈 12821) = ＋ 대신 접힌 토글 꼴(누름 = :615 adapter.add 그대로)
      // 옛 「Border」
      /* 1120b A2(현빈 261120 「Stroke 절도 text-h1 처럼 [+]」) — 머리 «＋»(켜면 «−») · 몸 줄 = 텍스트 Stroke 와 같은 마크업(strokeSection: 두께 → 색상).
         켬 = strokeWidth > 0(저장 꼴 그대로 · 새 키 0). 위치(내부/외부)는 에셋 테두리에 없어 줄이 없다. */
      /* ★표준 Stroke 절 부품(현빈 261123 GO · 8910 strokestd2 · js/props/_stroke-section.js) — 옛 1120b A2 꼴(머리 ＋ · 꺼지면 몸 숨김 · 켜면 2)은 부품이 그대로 잇는다.
         위치 = 칸만 막힘: 에셋 테두리는 CSS border(전역 box-sizing:border-box) = 안쪽 · 옛 id(asset-stroke-controls·-on·-num·-color) 지킴 */
      sec('stroke', strokeSectionHTML({ prefix: 'asset-stroke', pop: { why: STROKE_POP_WHY.css, styleWhy: STROKE_POP_WHY.soon }, color: currentStrokeColor, alpha: currentStrokeAlpha, width: currentStrokeWidth, maxWidth: 20,
        align: 'inside', canAlign: false, alignWhy: '위치(안쪽·가운데·바깥) — 곧 지원 · 지금은 안쪽', on: currentStrokeWidth > 0, bodyId: 'asset-stroke-controls', widthId: 'asset-stroke-num' , sides: { w: hasSides(ab.dataset) ? readSides(ab.dataset, currentStrokeWidth) : null, std: currentStrokeWidth, open: hasSides(ab.dataset), mixed: sidesMixed(ab.dataset, currentStrokeWidth) } }),
        { id: 'asset-stroke-section', fold: compTabInScope(ab) ? 'open' : undefined   /* 현빈 13540 ⑨ 절 늘 펼침 */, headTools: strokeHeadToolsHTML({ prefix: 'asset-stroke', on: currentStrokeWidth > 0, fold: compTabInScope(ab) }) }),
      /* 효과 목록(1120b A4 — 옛 「텍스트 막」 줄 걷음) */
      sec('effects', _fx?.body || '', { fold: compTabInScope(ab) ? 'open' : undefined, headTools: _fx?.headTools || '', id: _fx?.id }),
      // 영상 트림(옛 「Video 트림」)
      sec('special', hasImage && isVideo && trimReady ? videoTrimSectionHTML(ab) : '', { title: 'Trim' }),
      // 로고 콜라보(옛 「Collab」) — id 보존(asset-collab-section). X 색(asset-collab-xcolor)은 data-own 으로 Collab 소유
      sec('special', collabSection, { title: 'Collab', id: 'asset-collab-section' }),
      // SLIDE-FX-COLOR-REVEAL-01 — GIF 움직임(컬러 리빌) 입구 · 슬라이드·그리드와 같은 공용 단추(그림 없으면 GIF 패널이 저장을 막는다)
      sec('gif', animGifBtnHTML(), { id: 'asset-anim-section', std: true, fold: 'closed' }),   // 현빈 12765 Q2 — Export → 표준 GIF 절(시안 gif_v1.3 자리 · 첫 접힘 · 접기 그림 = 앱 공용 ＋/−)
    ],
  });

  if (window.setRpIdBadge) window.setRpIdBadge(ab.id || null);
  wireAnimGifBtn(document.getElementById('open-anim-btn'), ab);

  const wNumber = document.getElementById('asset-w-number');
  const applyW = v => {
    if (v >= 860) {
      // 패딩제외면 calc()+음수마진 세트 복원, 아니면 제거 (overlay-handles 리사이즈와 동일 규약)
      if (window.applyAssetFullBleed) window.applyAssetFullBleed(ab); else ab.style.width = '';
    } else {
      /* ★폭과 마진은 «세트»다 — 단독으로 쓰면 풀블리드의 음수마진(-padX)이 남아 블록이
         한쪽으로 padX 만큼 밀린다(prop-page.js applyAssetWidth 머리말, 2026-09-20 QA). */
      if (window.applyAssetWidth) window.applyAssetWidth(ab, v);
      else { ab.style.width = v + 'px'; ab.style.marginLeft = ''; ab.style.marginRight = ''; }
      ab.style.alignSelf = ab.dataset.align === 'left' ? 'flex-start'
        : ab.dataset.align === 'right' ? 'flex-end' : 'center';
    }
    wNumber.value = v;
  };
  const hNumber = document.getElementById('asset-h-number');

  /* ★★★«내용 자르기» — ★★★기본값과 ★같아지면 ★★속성을 ★★지운다(지디 조건 ㉢ · ★옛 바이트 보존)
     ★★까닭: ★`'true'` 를 ★늘 쓰면 ★★기존 문서에 ★★없던 글자가 ★생겨 ★저장 바이트가 ★달라진다.
       ⇒ ★★미설정 ≡ ★계열 기본값 이므로 ★★지우는 것이 ★★«같은 뜻 ＋ 같은 바이트»다.
     ★★선례(프레임)는 ★늘 쓰지만(`'true'`/`'false'`) ★★그쪽은 ★이미 그 글자가 ★문서에 있다.
     ★그리기는 ★★렌더러가 한다 — ★`applyAssetClip` ★한 자리(⛔여기서 ★style 을 ★직접 ★만지지 ★않는다). */
  document.getElementById('asset-clip-toggle')?.addEventListener('change', e => {
    const want = !!e.target.checked;
    if (want === CLIP_DEFAULTS.asset) delete ab.dataset.clipContent;
    else ab.dataset.clipContent = want ? 'true' : 'false';
    applyAssetClip(ab);
    window.pushHistory?.('에셋 내용 자르기');   // push-after(0.9.14 94행) — tests/unit/prop-push-after PA-9
    window.scheduleAutoSave?.();
  });

  document.getElementById('asset-padx-toggle').addEventListener('change', e => {
    ab.dataset.usePadx = e.target.checked ? 'true' : 'false';
    /* ★[로고 표식 유실] 패딩 토글로 폭이 재계산되면 고정폭 프리셋 상태와 어긋나므로 preset 을
     *   해제한다(코덱스리뷰 b2-6). ⛔그런데 초판은 그걸 «조건 없이» 했다.
     *   Logo 프리셋은 정의부터 「200x64 고정, usePadx 무시」다(:293 아래) — 폭이 «재계산되지 않는다».
     *   그래서 로고에서는 해제할 이유가 없는데도 표식만 사라졌다:
     *     크기는 200x64 그대로 · data-preset 만 소실 ⇒ 「로고인데 로고로 안 세어진다」
     *   실측(프로젝트 70개 전수, 에셋 934개): 표식 1 / 200x64 규격 7 — 6개가 이렇게 잃었다.
     *   ★현빈이 신고한 「리사이즈하면 패딩제외가 풀린다」와 같은 뿌리다 — 상태가 조용히 버려진다.
     *   ⇒ 로고는 표식을 지키고, «폭도 다시 잡는다»(아래 재계산 구간을 아예 안 타게 한다).
     *     a4 는 실제로 폭이 재계산되므로 기존 동작(해제)을 그대로 둔다. */
    const wasLogo = ab.dataset.preset === 'logo';
    if (!wasLogo) delete ab.dataset.preset;
    if (wasLogo) {
      // 표식만 지키는 게 아니라 «고정 규격»도 다시 못 박는다 — 표식과 크기가 어긋나면
      // 개수 근사(표식 ∪ 200x64)가 다음에 또 틀린다.
      ab.style.width = '200px';
      ab.style.height = '64px';
      ab.style.marginLeft = '';
      ab.style.marginRight = '';
      if (wNumber) wNumber.value = 200;
      if (hNumber) hNumber.value = 64;
      applyAssetCollab(ab);           // ★1013t2A2 — 콜라보면 폭을 «칸 수»대로 다시(위 200 은 칸 하나 폭)
      window.pushHistory();
      return;                         // ★아래 폭·높이 재계산을 «안» 탄다(usePadx 무시가 정의다)
    }
    /* ★1013t2A2 — 콜라보 켠 (표식 없는 옛) 로고: 폭은 «칸 수»가 정한다 ⇒ 아래 폭 재계산을 안 탄다(로고 갈래와 같은 정의). */
    if (ab.dataset.collab) { window.pushHistory(); return; }
    // 이 블록이 속한 section-inner의 padX 값 결정
    const inner = ab.closest('.section-inner');
    const hasPadXOverride = inner?.dataset.paddingX !== '' && inner?.dataset.paddingX !== undefined;
    const padX = inner
      ? (hasPadXOverride ? parseInt(inner.dataset.paddingX) : (state.pageSettings.padX || 0))
      : (state.pageSettings.padX || 0);
    const prevWidth = ab.offsetWidth;
    if (e.target.checked && padX > 0) {
      ab.style.marginLeft  = -padX + 'px';
      ab.style.marginRight = -padX + 'px';
      ab.style.width = `calc(100% + ${padX * 2}px)`;
    } else {
      ab.style.marginLeft  = '';
      ab.style.marginRight = '';
      ab.style.width = '';
    }
    // 너비 변화 비율에 따라 높이 비례 조정
    const newWidth = ab.offsetWidth;
    if (prevWidth > 0 && newWidth > 0 && newWidth !== prevWidth) {
      const prevH = parseInt(ab.style.height) || ab.offsetHeight;
      if (prevH > 0) {
        const newH = Math.round(prevH * newWidth / prevWidth);
        ab.style.height = newH + 'px';
        if (hNumber) hNumber.value = newH;
      }
    }
    window.pushHistory();
  });

  const applyH = v => {
    ab.style.height = v + 'px';
    applyAssetCollab(ab);   // ★1013t2A2 — × 기본 크기가 높이를 따른다(꺼짐이면 아무것도 안 한다)
    hNumber.value = v;
  };
  /* ★표준 Layout L1 — 칸 배선은 부품 한 벌(input = 범위 안이면 바로 · change = 잘라 + 이력 한 번 · 라벨 끌기 · 비율 사슬).
     ★옛 폭 칸 규약(⚠️`parseInt(v) || 860` 은 0 과 빈 칸을 둘 다 꽉참으로 보냈다) 그대로 — 0 = 하한 ASSET_W_MIN 으로 막고 ·
       빈 칸·NaN = «값 없음» → 편집 전 값(readW())으로 되돌리고 pushHistory 도 안 한다(Number.isFinite 판정은 wireLayoutSection 안).
     높이 칸도 같은 규약(옛 `|| 780` 폴백 걷음 — 빈 칸이 780 으로 튀지 않는다) · 하한은 눈금과 «같은 한 벌»(H_MIN). */
  const _layAsset = wireLayoutSection({ commit: () => window.pushHistory?.(),
    w: { numberId: 'asset-w-number', min: ASSET_W_MIN, max: 860, apply: applyW, read: readW },
    h: { numberId: 'asset-h-number', min: H_MIN, max: 1600, apply: applyH, read: () => parseInt(ab.style.height) || ab.offsetHeight },
    chain: { id: 'asset-ratio', on: ratioLockOn(ab, ASSET_RATIO_DEFAULT), set: (on) => setRatioLock(ab, on, ASSET_RATIO_DEFAULT),
      blocked: () => (readW() >= 860 ? LAY_FULLW_WHY : null) } });   // 꽉참 = applyW 의 «v >= 860 → 풀블리드» 와 같은 셈(readW) · 고정 폭으로 돌아오면 다시 묶인다

  const setWSliderDisabled = disabled => {
    setFieldOff(wNumber, disabled);   // S1(DISABLED-TEXT-INPUT-TO-ARIA-01): 숫자 칸 흐림 = readonly + aria-disabled
    wNumber.style.opacity = disabled ? 'var(--ui-disabled-opacity)' : '';
    wNumber.title = disabled ? (ab.dataset.collab ? (window.dstdApply?.FAMILY?.asset ? 'In Collab the logo count sets the width' : '콜라보 폭은 로고 개수가 정한다') : (window.dstdApply?.FAMILY?.asset ? 'The Logo preset sets the width — choose another preset to edit it' : '로고 프리셋은 폭을 프리셋이 정한다 — 다른 프리셋을 고르면 칠 수 있다')) : '';   // g1#26 — 막힘 까닭
  };

  // 초기 상태: Logo 프리셋이면 width 슬라이더 비활성화
  if (ab.dataset.preset === 'logo' || ab.dataset.collab) setWSliderDisabled(true);   // ★1013t2A2 콜라보 폭 = 칸 수로 정해진다

  propPanel.querySelectorAll('.prop-preset-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const isLogo = btn.dataset.preset === 'logo';
      const isA4   = btn.dataset.preset === 'a4';
      /* ★1013t2A2 — 프리셋은 «블록 하나의 크기»다. 콜라보를 켠 채 크기를 바꾸면 칸 폭이 어긋나므로 먼저 끈다. */
      const hadCollab = !!ab.dataset.collab;
      const wasLogo = isLogoBlock(ab);   // 미카사 124 ⓒ — Logo 들고 남이 콜라보 절 보임을 바꾼다
      if (hadCollab) disableCollab(ab);
      const w = parseInt(btn.dataset.w);
      const h = parseInt(btn.dataset.h);
      ab.dataset.size       = '100';
      ab.dataset.baseHeight = h;  // 항상 baseHeight 갱신

      if (isA4) {
        // A4 세로: 고정폭 410 + 중앙정렬 (full-bleed 아님). Logo 패턴과 유사하나 폭 슬라이더는 활성(410에서 조절 가능).
        ab.dataset.preset = 'a4';
        ab.dataset.align = 'center';
        ab.style.marginLeft  = '';
        ab.style.marginRight = '';
        ab.style.height = h + 'px';
        applyH(h);          // 580 (baseHeight는 상단에서 이미 갱신)
        applyW(w);          // 410 → width:410px + alignSelf center + 폭슬라이더 값 410
        setWSliderDisabled(false);
      } else if (isLogo) {
        // Logo 프리셋: 200x64 고정, usePadx 무시
        ab.dataset.preset = 'logo';
        ab.style.width    = '200px';
        ab.style.height   = '64px';
        ab.style.alignSelf = ab.dataset.align === 'left' ? 'flex-start'
          : ab.dataset.align === 'right' ? 'flex-end' : 'center';
        applyH(64);
        applyW(200);
        setWSliderDisabled(true);
      } else {
        // 일반 프리셋: Logo 해제
        delete ab.dataset.preset;
        setWSliderDisabled(false);
        /* 0.9.15 88 NEWGRID-CELL-ASSET-PRESET-SAVED-WIDTH-01(샤샤 N88) — 칸 안 에셋은 섹션 padX(음수 마진·calc(100% + 2·padX))를 안 씀:
           섹션 여백용 꼴이 칸 안에 저장돼 패널 Size ≠ 그려진 크기 → 칸 안 = 빈 폭(칸 안 너비 100%) · 높이 = 아래 frameGridFitAsset(프리셋 비율) */
        const _inCell = !!window.isFrameGridCell?.(ab.parentElement?.closest('.frame-block'));

        if (_inCell) {
          ab.style.marginLeft = ''; ab.style.marginRight = ''; ab.style.width = '';
        } else if (ab.dataset.usePadx !== 'false') {
          // 패딩 제외 ON: 토글 핸들러와 동일하게 음수 마진 방식 적용
          const inner = ab.closest('.section-inner');
          const hasPadXOverride = inner?.dataset.paddingX !== '' && inner?.dataset.paddingX !== undefined;
          const padX = inner
            ? (hasPadXOverride ? parseInt(inner.dataset.paddingX) : (state.pageSettings.padX || 0))
            : (state.pageSettings.padX || 0);
          ab.dataset.baseHeight = h;
          if (padX > 0) {
            ab.style.marginLeft  = -padX + 'px';
            ab.style.marginRight = -padX + 'px';
            ab.style.width = `calc(100% + ${padX * 2}px)`;
          } else {
            ab.style.marginLeft  = '';
            ab.style.marginRight = '';
            ab.style.width = '';
          }
          ab.style.height = h + 'px';
          applyH(h);
        } else {
          // 패딩 포함: 컨텐츠 너비(756px)에 맞게 높이 비례 축소
          const inner = ab.closest('.section-inner');
          const hasPadXOverride = inner?.dataset.paddingX !== '' && inner?.dataset.paddingX !== undefined;
          const padX = inner
            ? (hasPadXOverride ? parseInt(inner.dataset.paddingX) : (state.pageSettings.padX || 0))
            : (state.pageSettings.padX || 0);
          const canvasW = 860;
          const contentW = canvasW - padX * 2;
          const scaledH = padX > 0 ? Math.round(h * contentW / canvasW) : h;
          ab.style.marginLeft  = '';
          ab.style.marginRight = '';
          ab.style.width  = '';
          ab.style.height = scaledH + 'px';
          ab.dataset.baseHeight = scaledH;
          applyH(scaledH);
          applyW(860);
        }
      }
      window.frameGridFitAsset?.(ab, h / w);   // 현빈 13038 81 — 칸 안 에셋이면 칸 안 너비 × 그 프리셋 비율(칸 밖 = 아무것도 안 함)
      /* 88 — 패널 Size = 칸 안에 그려진 크기 · 지디 0e6d6d1b0 ②: 숨은 칸·접힌 섹션·lazy 안 그림이면 offset 0 → 높이 0px 저장 막음(C26 덧 ① 같은 구멍) */
      if (!isLogo && !isA4 && ab.offsetWidth > 0 && ab.offsetHeight > 0 && window.isFrameGridCell?.(ab.parentElement?.closest('.frame-block'))) {
        wNumber.value = ab.offsetWidth; ab.dataset.baseHeight = ab.offsetHeight; applyH(ab.offsetHeight); }
      window.pushHistory();
      if (hadCollab || isLogoBlock(ab) !== wasLogo) showAssetProperties(ab);   // Collab 절을 «꺼짐»으로 · 124 ⓒ Logo 들고 남 = 절 보임/숨김 다시 그림(있는 갱신 함수)
    });
  });

  /* ★「지금 어느 프리셋이 적용돼 있는지」 표시 (T-101 ③, 2026-09-21 사용자관점훑기 smallux)
       재현(실앱 9550, New Design → 이미지블록 Square 추가 → Tall 클릭):
         ab.style.height 는 1032px 로 바뀌는데 .prop-preset-btn 여섯 개 전부 active 없음
         (실측 ["Standard:-","Square:-","Tall:-","Wide:-","Logo:-","A4:-"]).
       선례를 그대로 쓴다 — 같은 폴더 prop-page.js 의 _syncColPresets(칼럼 6/12):
         «현재 값이 정확히 그 프리셋일 때만» 켜고, 마지막으로 누른 단추를 기억하지 않는다.
         기억해 두면 슬라이더로 높이를 한 칸만 움직여도 그 표시가 곧바로 거짓말이 된다.
     ★왜 픽셀이 아니라 «비(比)»로 재나
       같은 프리셋이라도 「패딩 제외」가 꺼져 있으면 실제 픽셀이 컨텐츠폭(860-2·padX)으로
       줄어든 채 들어간다(바로 위 else 가지의 scaledH). 픽셀 동등비교만 하면 그 모드에서는
       어떤 단추도 영영 안 켜진다. 비는 두 모드에서 같다(반올림 여유 1%).
     ★Logo·A4 는 dataset.preset 이 따로 남으므로 그것까지 같아야 켠다 —
       비만 우연히 같은 보통 블록이 Logo 로 보이지 않게.
     ⛔크기가 바뀌는 «경로»를 손으로 나열하지 않는다(프리셋·슬라이더·숫자칸·모서리 핸들·
       undo/redo·패딩 토글…). 그런 목록은 늙는다. 대신 블록의 style/data-preset 변화를
       MutationObserver 로 본다 — 같은 파일 prop-page.js 의 내보내기 버튼이 쓰는 그 방식이다. */
  const presetBtns = [...propPanel.querySelectorAll('.prop-preset-btn')];
  const syncPresetActive = () => {
    /* ⛔여기서는 readW() 를 쓰지 «않는다» — 그건 슬라이더가 보여줄 «논리 폭»(패딩포함 모드에선
         style.width 가 비어 있어 860 을 돌려준다)이고, 그 모드의 실제 높이는 컨텐츠폭으로
         줄어든 scaledH 다 ⇒ 둘을 섞어 비를 내면 어떤 프리셋과도 안 맞는다(실측: 860 vs 650).
       ★대신 «그려진 상자»를 잰다. offsetWidth 는 layout 값이라 캔버스 줌(transform)과 무관하다
         (같은 파일 readW() 의 calc() 갈래가 이미 그 이유로 offsetWidth 를 쓴다). */
    const w = ab.offsetWidth || 0;
    const h = parseInt(ab.style.height) || ab.offsetHeight || 0;
    const cur = ab.dataset.preset || '';
    presetBtns.forEach(b => {
      const bw = parseInt(b.dataset.w), bh = parseInt(b.dataset.h);
      const ok = (b.dataset.preset || '') === cur
        && w > 0 && h > 0 && bw > 0 && bh > 0
        && Math.abs(h / w - bh / bw) <= (bh / bw) * 0.01;
      b.classList.toggle('active', ok);
      b.title = ok ? (window.dstdApply?.FAMILY?.asset ? 'This preset is applied now' : '지금 적용돼 있는 프리셋입니다') : '';
    });
  };
  if (window.__gdtAssetPresetObs) { try { window.__gdtAssetPresetObs.disconnect(); } catch (_) {} }
  const _presetObs = new MutationObserver(() => {
    /* 패널은 innerHTML 로 통째로 다시 그려진다 — 단추가 패널에서 떨어지면 스스로 끊는다. */
    if (!presetBtns[0] || !presetBtns[0].isConnected) {
      _presetObs.disconnect();
      if (window.__gdtAssetPresetObs === _presetObs) window.__gdtAssetPresetObs = null;
      return;
    }
    syncPresetActive();
    _layAsset?.refresh();   // 핸들·프리셋·패딩 토글이 폭을 바꾸면 사슬 막힘(꽉참)도 다시 잰다
  });
  try {
    _presetObs.observe(ab, { attributes: true, attributeFilter: ['style', 'data-preset'] });
    window.__gdtAssetPresetObs = _presetObs;
  } catch (_) {}
  syncPresetActive();


  const applyAlign = a => {
    ab.dataset.align = a;
    if (a === 'left')   ab.style.alignSelf = 'flex-start';
    if (a === 'center') ab.style.alignSelf = 'center';
    if (a === 'right')  ab.style.alignSelf = 'flex-end';
    /* ★B6(0e 2026-10-03 「좌측정렬인데 왼쪽으로 튀어나감」 proj_1786077501267/ab_lns8z1r) —
       정렬은 «폭이 px 로 고정된» 에셋에서만 뜻이 있다(꽉 찬 풀블리드는 정렬할 여백이 없다).
       그런데 그런 에셋에 풀블리드가 심은 음수마진(-padX)이 «반쪽 세트»로 남아 있으면(옛 폭 경로·패딩 변경이
       row 안 에셋을 안 만진 흔적: width 720px + margin ±72) 왼쪽 정렬이 padX 만큼 섹션 밖으로,
       오른쪽 정렬이 반대로 밀린다(가운데만 상쇄). 「폭과 마진은 세트」(prop-page.js applyAssetWidth)를
       정렬을 «정하는 자리»에서도 지킨다. ⛔풀블리드(폭이 calc/100%)는 의도된 바깥 뻗음이라 안 건드린다. */
    const _w = ab.style.width;
    /* ★적대QA(0e): 상한은 고정 860 이 아니라 «이 에셋이 든 상자의 콘텐츠 폭»이다 — 741~859px 에셋의 음수마진을 걷으면
       (마진이 폭을 보태 주던 자리가 사라져) 좌정렬 때 오른쪽이 섹션 밖으로 잘린다. 콘텐츠 폭을 넘는 폭은 건드리지 않는다. */
    const _par = ab.parentElement, _pcs = _par ? getComputedStyle(_par) : null;
    const _contentW = _par ? _par.clientWidth - (parseFloat(_pcs.paddingLeft) || 0) - (parseFloat(_pcs.paddingRight) || 0) : 0;
    if (/^\d+(\.\d+)?px$/.test(_w) && parseFloat(_w) < 860
        && !(_contentW > 0 && parseFloat(_w) > _contentW + 0.5)
        && (parseFloat(ab.style.marginLeft) < 0 || parseFloat(ab.style.marginRight) < 0)) {
      if (window.applyAssetWidth) window.applyAssetWidth(ab, parseFloat(_w));
      else { ab.style.marginLeft = ''; ab.style.marginRight = ''; }
    }
    propPanel.querySelectorAll('#asset-align-group .prop-align-btn').forEach(b => b.classList.toggle('active', FLOW_ALIGN_KEY[b.dataset.floatAlign] === a));
  };
  propPanel.querySelectorAll('#asset-align-group .prop-align-btn').forEach(btn => {
    /* ★[2026-09-21] 순서를 뒤집었다. «단추라 push-before 가 의도일 수 있다»고 봤으나
       실측에서 근거를 못 찾았다 — 직전 편집이 push-after 인 순간 이 클릭이 앞 편집과 뭉쳐
       ⌘Z 한 번에 둘 다 사라졌다(실측 A). 단추가 «한 클릭 = 한 걸음»인 성질(실측 C)은
       순서를 뒤집어도 안 깨진다 — 클릭 하나가 값을 확정하는 건 그대로다. */
    btn.addEventListener('click', () => { applyAlign(FLOW_ALIGN_KEY[btn.dataset.floatAlign]); window.pushHistory?.(); });   // 13320 — 공용 단추 data-float-align l·c·r → 옛 키 left·center·right
  });
  /* S0-5 흐름 정렬 6(flowAlign6) — 가로 줄 부모일 때 산 세로 셋 t·m·b = 공용 flow 줄과 같은 문(alignSelectedToParent · align-self) · 가로 셋은 위 제 키 그대로 · 흐린 단추는 click 0 */
  propPanel.querySelectorAll('[data-float-align-row="flow-live"] [data-float-align]').forEach(btn => {
    const dir = { t: 'top', m: 'middle', b: 'bottom' }[btn.dataset.floatAlign];
    if (!dir) return;
    btn.addEventListener('click', () => {
      window.alignSelectedToParent?.(dir, [floatPosEl || ab]);
      btn.parentElement.querySelectorAll('[data-float-align]').forEach(b => b.classList.toggle('active', b === btn));   // 이력·자동저장 = alignSelectedToParent 안(editor.js)
    });
  });

  wireAppearanceSection({ radius: { numberId: 'asset-r-number', max: () => assetRadiusMax(ab.offsetWidth, ab.offsetHeight),   /* 179 — 칠 때마다 다시 잼(패널 뒤 크기 바뀌어도 맞는 상한 · dev 69c061e2c 뜻) */ apply: (v) => { ab.style.borderRadius = v + 'px'; }, commit: () => window.pushHistory?.(),
    corners: { read: () => readStyleCorners(ab), apply: (a) => writeStyleCorners(ab, a, parseInt(ab.style.borderRadius) || 0) } },   // 모서리 따로(7-3) — 인라인 style 네 값(새 dataset 키 0)
    op: { numberId: 'asset-opacity', apply: (v) => window.setBlockOpacity?.(ab, v), commit: () => { window.pushHistory?.(); window.scheduleAutoSave?.(); } } });   // A4 Opacity — 계약(갈래 E) 없으면 그리기 0   // 표준 Appearance A3 — 슬라이더 걷음 · 상한 = t13F-03 짧은 변 절반(바닥 120) 그대로

  // ── B23: 외곽선(border) — 도형 stroke와 동등. 에셋은 div라 border-* 사용(box-sizing:border-box로 레이아웃 시프트 없음) ──
  const applyAssetBorder = v => {
    ab.dataset.strokeWidth = String(v);
    if (v > 0) {
      ab.style.borderStyle = 'solid';
      ab.style.borderWidth = cssSideWidths(ab.dataset, v) || (v + 'px');   // 단계 4-2 면별(키 있을 때만 4값 · 없으면 옛 바이트)
      ab.style.borderColor = ab.dataset.strokeColor || '#000000';
    } else {
      ab.style.border = '';
    }
  };
  const applyAssetStrokeColor = c => {
    ab.dataset.strokeColor = c;
    if ((parseInt(ab.dataset.strokeWidth) || 0) > 0) ab.style.borderColor = c;
  };
  if ((parseInt(ab.dataset.strokeWidth) || 0) > 0) applyAssetBorder(parseInt(ab.dataset.strokeWidth));
  /* 표준 Stroke 부품 배선 — 어댑터 = 위 applyAssetBorder/applyAssetStrokeColor 그대로(저장 키 strokeWidth·strokeColor 무변) · 없음 = 굵기 0 · 켜면 2(옛 1120b A2) */
  wireStrokeSection({ prefix: 'asset-stroke', alpha: currentStrokeAlpha, maxWidth: 20, widthId: 'asset-stroke-num', onWidth: 2,
    adapter: { color: (c) => applyAssetStrokeColor(c), width: (v) => applyAssetBorder(v), commit: () => window.pushHistory?.() , sides: { read: () => { const sd = parseInt(ab.dataset.strokeWidth) || 0; return hasSides(ab.dataset) ? readSides(ab.dataset, sd) : null; }, write: (o) => { writeSides(ab.dataset, o, parseInt(ab.dataset.strokeWidth) || 0); applyAssetBorder(parseInt(ab.dataset.strokeWidth) || 0); }, std: () => parseInt(ab.dataset.strokeWidth) || 0 } } });

  document.getElementById('asset-card-choose-btn')?.addEventListener('click', () => window.triggerAssetUpload(ab));   // 0.9.16 카드 빈 그림 칸 넣기(교체와 같은 길 · 빈 칸일 때만 그려짐)
  if (hasImage) {
    document.getElementById('asset-fit-group').addEventListener('click', e => {
      const btn = e.target.closest('[data-fit]');
      if (!btn) return;
      const fit = btn.dataset.fit;
      ab.dataset.fit = fit;
      const img = ab.querySelector('.asset-img');
      if (img) img.style.objectFit = fit;
      applyAssetCollab(ab);   // ★1013t2A2 — 로고 2·3 칸도 같은 맞춤
      document.querySelectorAll('#asset-fit-group [data-fit]').forEach(b => b.classList.toggle('active', b === btn));
      window.pushHistory?.();
    });
    document.getElementById('asset-pos-btn')?.addEventListener('click', () => window.enterPosDragMode(ab));
    document.getElementById('asset-replace-btn').addEventListener('click', () => window.triggerAssetUpload(ab));
    const _clearImg = () => { window.clearAssetImage(ab); window.pushHistory?.('이미지 제거'); };   // 0.9.16 F06 — clearAssetImage 는 push-before(바꾸기 앞만 찍음 · 앞 표본과 같으면 버려짐) → 끝 표본 하나 더(js/CLAUDE.md «양쪽 끝» · insert-history 와 같은 꼴) = 제거 한 번 = ⌘Z 한 칸
    document.getElementById('asset-remove-btn').addEventListener('click', _clearImg);
    /* 118 — Fill Image 줄: 칩 = 교체 · − = 제거(위 두 단추와 같은 함수) */
    const imgSw = document.getElementById('asset-img-swatch');
    imgSw?.addEventListener('click', () => window.triggerAssetUpload(ab));
    imgSw?.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); window.triggerAssetUpload(ab); } });
    document.getElementById('asset-img-fill-remove')?.addEventListener('click', _clearImg);
    document.getElementById('asset-img-fill-eye')?.addEventListener('click', (e) => { if (e.currentTarget.getAttribute('aria-disabled') === 'true') { e.preventDefault(); return; } });   // QA34 3-2 — 막힌 눈 = 첫 줄 가드(눌러도 바뀜 0 · 숨기기가 생기면 이 줄 아래에)
    if (isVideo) wireVideoTrim(ab);
  }

  /* T-011: 배경색 배선은 이미지 유무와 무관하게 «조건 없이» 돈다. else 안에 있던 탓에
     이미지가 들어가면 onGradient 가 사라졌고, color-picker.js 가 onGradient 유무로
     cpModes(solid / solid,gradient)를 정하므로 그라데이션 탭 자체가 안 열렸다. */
  document.getElementById('asset-fill-kind')?.addEventListener('change', (e) => {
    if (e.target.value !== 'solid') return;
    window.convertAssetToRect?.(ab);   // 이력·선택·패널은 그 함수가(사각형 패널로 넘어감)
  });
  wireColorField('asset-bg', {
    initialAlpha: currentBgAlpha,
    gradientValue: assetBgGrad,   // T-059 2라운드: 재오픈 시드
    onApply: (c) => {
      // 이전 그라데이션 제거 후 솔리드 적용 (prop-frame.js ss-bg와 동일 패턴)
      ab.style.background = '';
      ab.dataset.bgColor = c;
      ab.style.backgroundColor = c;
      setFillKindName(document.getElementById('asset-bg-hex'), 'solid');
    },
    onGradient: (css, commit) => {
      ab.style.backgroundColor = '';
      ab.style.background = css;
      ab.dataset.bgColor = css;
      setFillKindName(document.getElementById('asset-bg-hex'), fillKindOfCss(css));
      if (commit) window.pushHistory?.();
    },
    onCommit: () => window.pushHistory?.(),
  });
  /* 표준 Fill F2-2 — − = bgColor 'transparent'(지디 (ㄴ) · 그라데이션 걷음) · ＋ = 지난 색 · 없으면 #A0A0A0(옛 패널 기본) */
  wireFillSection({ prefix: 'asset-fill', adapter: {
    hide: (on) => { setFillHiddenKey(ab, on); window.scheduleAutoSave?.(); },   // F6-2b 숨김 — 키만(그리기 = css/editor-blocks.css 규칙 한 벌)
    none: () => { fillLast.set(ab.id, assetBgGrad || currentBgColor); ab.dataset.bgColor = 'transparent'; ab.style.background = ''; ab.style.backgroundColor = 'transparent'; window.scheduleAutoSave?.(); showAssetProperties(ab); },
    add: () => { const c = fillLast.get(ab.id, '#a0a0a0'); ab.style.background = ''; ab.dataset.bgColor = c; if (/gradient\s*\(/i.test(c)) ab.style.background = c; else ab.style.backgroundColor = c; window.scheduleAutoSave?.(); showAssetProperties(ab); },
    commit: () => window.pushHistory?.() } });
  /* ★t4-15 체커 톤 라디오 — 쓰는 문은 여기 하나(ab.dataset.checkerTone). CSS 가 속성을 보고 전용 쌍만 바꾼다.
     ★패널을 다시 안 그린다(섹션 선례 · js/props/prop-section.js) — 바뀐 것은 화면 색뿐이다. */
  const ckOn  = document.getElementById('asset-checker-tone-on');
  if (ckOn) {
    const applyTone = (dark) => {
      if (dark) ab.dataset.checkerTone = 'dark'; else delete ab.dataset.checkerTone;
      window.pushHistory?.(dark ? '에셋 체커 어둡게' : '에셋 체커 밝게');   // push-after(0.9.14 94행) — tests/unit/prop-push-after PA-9
      window.scheduleAutoSave?.();
    };
    ckOn.addEventListener('click', () => {   // 366 F 라 12354 — 단추 누름(aria-pressed · 켬 = primary · prop-frame 꼴) · 뜻 = 옛 토글 그대로(켬 = dark · 끔 = 키 지움)
      const on = ckOn.getAttribute('aria-pressed') !== 'true';
      ckOn.setAttribute('aria-pressed', String(on)); ckOn.classList.toggle('active', on);
      applyTone(on);
    });
  }

  /* 어두운 막 켬끔 — 0.9.11 배선 그대로(data-overlay 'true'/'false' · 막 요소 없으면 만듦) · 적용 먼저 · pushHistory 나중(push-after) */
  const ovBtn = document.getElementById('asset-overlay-toggle');
  ovBtn?.addEventListener('click', () => {
    const on = ovBtn.getAttribute('aria-pressed') !== 'true';
    if (on && !ab.querySelector(':scope > .asset-overlay')) { const ov = document.createElement('div'); ov.className = 'asset-overlay'; ab.appendChild(ov); }
    ab.dataset.overlay = on ? 'true' : 'false';
    ovBtn.setAttribute('aria-pressed', String(on)); ovBtn.classList.toggle('active', on);
    window.pushHistory?.(on ? '어두운 막 켬' : '어두운 막 끔');
    window.scheduleAutoSave?.();
  });

  window.wireFxSection?.(ab, 'asset', () => showAssetProperties(ab));   // ★E1 Effects

  // ── 그레인 = Effects «Noise» 카드(js/effects-noise.js · 위 wireFxSection) — 옛 Appearance 줄 배선은 걷었다(현빈 261123 · 자리만 옮김) ──
  // ── 블러(Redact) 배선은 Effects 카드가 한다(js/effects-blur.js · 위 wireFxSection) — 옛 따로 절 배선은 지웠다(1012t1C1) ──

  /* 오버레이(플로팅) 토글 — 텍스트·도형 패널과 «같은 함수»(js/overlay-float.js). */
  wireFloatToggle({
    block: ab,
    buttonId: 'asset-float-toggle',
    rerender: () => showAssetProperties(ab),
  });
  /* 떠 있을 때만 나오는 X/Y 두 칸 — 텍스트 Position 절과 «같은 규약»(overlay-float.js). */
  wireFloatPosition({ block: ab, xId: 'asset-x-number', yId: 'asset-y-number' });
  /* C7 position_v1.5 — 회전 = 공용 applyRotationDeg(dataset.rotation · 핫존 손잡이와 같은 키) · 90°·끌기 = wireRotRow · 한 확정 = ⌘Z 한 칸 */
  wireRotRow({ p: 'asset', numberId: 'asset-rot-number', host: () => ab });
  const _aRotN = document.getElementById('asset-rot-number');
  _aRotN?.addEventListener('input', () => window.applyRotationDeg?.(ab, _aRotN.value));
  _aRotN?.addEventListener('change', () => window.pushHistory?.());

  window.shapeQuadPanel?.(ab);   // 331행 모양 바꾸기 — 편집 중·사변형 줄 + 둥글기 막힘(shape-quad.js)
  if (showCollab) wireCollabSection(ab);
}

/* ★1013t2A2 「Collab」 절 배선 — 갯수는 별 「갯수」(prop-shape.js applyStarCount)와 같은 꼴:
   slider input → 적용 · slider change → pushHistory · 숫자칸 input(빈칸 아니면) → 적용 · 숫자칸 change → 적용 ＋ pushHistory.
   갯수가 바뀌면 줄(간격·X·로고 칸)이 생기고 사라지므로 패널을 다시 그린다. */
function wireCollabSection(ab) {
  /* 크기 핸들은 콜라보면 숨고(overlay-handles.js) 끄면 다시 단다 — 블록을 다시 누르지 않아도 맞게 */
  const syncHandles = () => {
    if (ab.dataset.collab) window.hideAssetResizeHandles?.();
    else if (ab.classList.contains('selected')) window.showAssetResizeHandles?.(ab);
  };
  const cNum    = document.getElementById('asset-collab-count-num');
  if (cNum) wireNumberScrub(document.getElementById('asset-collab-count-num-scrub'), cNum, { min: COLLAB_MIN, max: COLLAB_MAX });   // 라벨 끌기 = input/change 그대로
  const applyCount = (raw) => {
    const before = ab.dataset.collab || '1';
    setCollabCount(ab, raw);
    if ((ab.dataset.collab || '1') === before) { cNum.value = before; return; }
    syncHandles();
    window.scheduleAutoSave?.();
    showAssetProperties(ab);
  };
  cNum?.addEventListener('input',  () => { if (cNum.value !== '') applyCount(cNum.value); });
  cNum?.addEventListener('change', () => { applyCount(cNum.value); window.pushHistory?.(); });
  document.getElementById('asset-collab-toggle')?.addEventListener('change', e => {
    setCollabCount(ab, e.target.checked ? Math.max(2, parseInt(ab.dataset.collab) || 2) : 1);
    syncHandles();
    window.pushHistory?.('로고 콜라보');
    window.scheduleAutoSave?.();
    showAssetProperties(ab);
  });
  if (!ab.dataset.collab) return;
  const pair = (nid, key, min, max) => {
    const nu = document.getElementById(nid);
    if (!nu) return;
    wireNumberScrub(document.getElementById(`${nid}-scrub`), nu, { min, max });
    const apply = (raw) => { setCollabStyle(ab, { [key]: raw }); const v = collabParams(ab)[key === 'xSize' ? 'x' : 'gap']; nu.value = v; };
    nu.addEventListener('input',  () => { if (nu.value !== '') apply(nu.value); });
    nu.addEventListener('change', () => { apply(nu.value); window.pushHistory?.(); window.scheduleAutoSave?.(); });
  };
  pair('asset-collab-gap-num', 'gap', COLLAB_GAP_MIN, COLLAB_GAP_MAX);
  pair('asset-collab-xsize-num', 'xSize', COLLAB_X_MIN, COLLAB_X_MAX);
  wireColorField('asset-collab-xcolor', {
    initialAlpha: 100,
    onApply: (c) => setCollabStyle(ab, { xColor: c }),
    onCommit: () => { window.pushHistory?.(); window.scheduleAutoSave?.(); },
  });
  propPanel.querySelectorAll('[data-collab-upload]').forEach(btn => {
    btn.addEventListener('click', () => triggerCollabSlotUpload(ab, parseInt(btn.dataset.collabUpload)));
  });
  propPanel.querySelectorAll('[data-collab-remove]').forEach(btn => {
    btn.addEventListener('click', () => {
      if (!clearCollabSlot(ab, parseInt(btn.dataset.collabRemove))) return;
      window.pushHistory?.('로고 제거');
      window.scheduleAutoSave?.();
      showAssetProperties(ab);
    });
  });
}

// Backward compat: classic scripts call these via window.*
window.applyAssetPadX    = applyAssetPadX;
window.showAssetProperties = showAssetProperties;

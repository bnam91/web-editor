/* ══════════════════════════════════════
   LAYER PANEL ITEMS — 레이어 아이템 렌더러
   (layer-panel.js에서 분리, 2025-03-31)

   buildLayerPanel이 사용하는 makeLayer* 렌더러 함수 모음.
   외부 의존성은 모두 window.* 로 접근:
   - window.syncSection, window.selectSection, window.deselectAll
   - window.buildLayerPanel (재귀 재빌드 시 사용)
   - window.highlightBlock, window.clearLayerIndicators, window.getLayerDragAfterItem
   - window.ungroupBlock, window.pushHistory, window.state
   - window.show*Properties, window.layerDragSrc, window.layerMultiDragTargets
══════════════════════════════════════ */
import { isShapeFrame as _isShapeFrameEl } from '../shape-frame.js';
import { growGroupToFitChildren } from '../frame-geometry.js';   /* t13B-03 R1·R3 — 레이어로 넣어도 그룹 상자가 따라 늘어난다 */
import { gridCircleIconSvg } from '../blocks/grid-circle-icon.js';
import { isBuzzFrame, buzzIconSvg } from '../blocks/buzz-mark.js';   /* 버즈(1012t1Z5) — 판정 · 아이콘 한 벌(패널 머리와 같은 것) */

/* ═══════════════════════════════════
   LAYER PANEL
═══════════════════════════════════ */

/* depth 들여쓰기 span 생성 헬퍼 (피그마 스타일) */
/* 레이어 줄 클릭 → 캔버스를 그 블럭으로(뷰포트 밖·가장자리면) — 블럭 줄에만 있던 것을 프레임 줄(그리드·칸 포함)도 같이 씀(현빈 13111 91 · 샤샤 L91) */
function _scrollCanvasToBlock(block) {
  const _wrap = document.getElementById('canvas-wrap');
  if (!_wrap || !block) return;
  const r = block.getBoundingClientRect();
  const wr = _wrap.getBoundingClientRect();
  if (r.top < wr.top + 40 || r.bottom > wr.bottom - 40) {
    const targetTop = r.top - wr.top + _wrap.scrollTop - 80;
    /* 12524 ②(현빈 · 지디 ⓐ 261206 · C7c) — 즉시 이동: 부드러운 이동 동안 고정 층 아웃라인·핸들이 프레임마다 뒤따라 붙어 «덜덜 늦게» 보였다 · Figma 레이어 고름도 부드러운 이동 없음 */
    _wrap.scrollTo({ top: Math.max(0, targetTop), behavior: 'instant' });
  }
}
function makeIndents(depth) {
  const wrap = document.createElement('span');
  wrap.className = 'layer-indents';
  wrap.style.setProperty('--depth', depth);   // ★250 ㉠ — 칸마다 span 을 두면 깊은 트리에서 패널 노드가 깊이×행으로 는다. 그림은 CSS 한 벌.
  return wrap;
}
const layerIcons = {
  section: `<svg class="layer-section-icon" viewBox="1.5 1.5 13 13" fill="none"><path fill="currentColor" fill-rule="evenodd" d="M5.5 3a.5.5 0 0 1 .5.5V5h4V3.5a.5.5 0 0 1 1 0V5h1.5a.5.5 0 0 1 0 1H11v4h1.5a.5.5 0 0 1 0 1H11v1.5a.5.5 0 0 1-1 0V11H6v1.5a.5.5 0 0 1-1 0V11H3.5a.5.5 0 0 1 0-1H5V6H3.5a.5.5 0 0 1 0-1H5V3.5a.5.5 0 0 1 .5-.5m4.5 7V6H6v4z" clip-rule="evenodd"/></svg>`,
  heading: `<svg class="layer-item-icon" viewBox="0 0 12 12" fill="currentColor"><text x="6" y="10" font-size="10" font-weight="700" font-family="serif" text-anchor="middle">H</text></svg>`,
  body:    `<svg class="layer-item-icon" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.3"><line x1="1" y1="3" x2="11" y2="3"/><line x1="1" y1="6" x2="11" y2="6"/><line x1="1" y1="9" x2="7" y2="9"/></svg>`,
  caption: `<svg class="layer-item-icon" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.3"><line x1="1" y1="4" x2="11" y2="4"/><line x1="1" y1="7" x2="8" y2="7"/></svg>`,
  asset:   `<svg class="layer-item-icon" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.3"><rect x="2" y="2" width="8" height="8" rx="1"/><circle cx="4.5" cy="4.5" r="0.8"/><polyline points="10 8 7.5 5.5 4 9"/></svg>`,
  gap:     `<svg class="layer-item-icon" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.3"><line x1="1" y1="4" x2="11" y2="4" stroke-dasharray="2,1"/><line x1="1" y1="8" x2="11" y2="8" stroke-dasharray="2,1"/></svg>`,
  label:      `<svg class="layer-item-icon" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.3"><rect x="1" y="3" width="10" height="6" rx="1.5"/></svg>`,
  'icon-circle': gridCircleIconSvg({ cls: 'layer-item-icon' }),   // 그리드 칸 원형 이미지 svg 와 «같은 상수»(S2 2026-10-04)
  table:      `<svg class="layer-item-icon" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.3"><rect x="1" y="1" width="10" height="10" rx="1"/><line x1="1" y1="4.5" x2="11" y2="4.5"/><line x1="5" y1="4.5" x2="5" y2="11"/></svg>`,
  divider:    `<svg class="layer-item-icon" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.3"><line x1="1" y1="6" x2="11" y2="6"/></svg>`,
  bridge:     `<svg class="layer-item-icon" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.3"><path d="M1 4 H4.5 Q5.2 4 6 7 Q6.8 4 7.5 4 H11"/></svg>`,
  grid:       `<svg class="layer-item-icon" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.3"><rect x="1" y="2" width="4.5" height="8" rx="1"/><rect x="6.5" y="2" width="4.5" height="8" rx="1"/></svg>`,
  infocard:   `<svg class="layer-item-icon" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.3"><rect x="1.5" y="2" width="9" height="8" rx="1.5"/><path d="M3.5 7.5 H8.5 M3.5 5 H6.5"/></svg>`,
  innercard:  `<svg class="layer-item-icon" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.3"><rect x="1.5" y="1.5" width="9" height="9" rx="2"/><path d="M4 5 H8 M4 7 H6.5"/></svg>`,
  modal:      `<svg class="layer-item-icon" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.3"><rect x="1.5" y="2" width="9" height="8" rx="1.5"/><path d="M3.5 7.5 H8.5 M3.5 5 H6.5"/></svg>`,
  'label-group': `<svg class="layer-item-icon" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.3"><rect x="1" y="3" width="4" height="6" rx="1"/><rect x="7" y="3" width="4" height="6" rx="1"/></svg>`,
  card:       `<svg class="layer-item-icon" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.3"><rect x="1" y="1" width="10" height="10" rx="1.5"/><line x1="1" y1="7" x2="11" y2="7"/></svg>`,
  graph:      `<svg class="layer-item-icon" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.3"><polyline points="1,10 4,5 7,7 10,2"/></svg>`,
  'icon-text': `<svg class="layer-item-icon" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.3"><rect x="1" y="3" width="4" height="4" rx="0.8"/><line x1="7" y1="4" x2="11" y2="4"/><line x1="7" y1="7" x2="10" y2="7"/></svg>`,
  canvas:     `<svg class="layer-item-icon" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.3"><rect x="1" y="1" width="10" height="10" rx="2"/><rect x="3" y="3" width="3" height="6" rx="0.5" fill="currentColor" stroke="none"/><rect x="7" y="3" width="2" height="3" rx="0.5" fill="currentColor" stroke="none"/></svg>`,
  joker:      `<svg class="layer-item-icon" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.3"><circle cx="6" cy="6" r="4.5"/><text x="6" y="9" font-size="7" text-anchor="middle" fill="currentColor" stroke="none">♠</text></svg>`,
  'shape-rectangle': `<svg class="layer-item-icon" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.3"><rect x="1" y="2.5" width="10" height="7" rx="0.5"/></svg>`,
  'shape-ellipse':   `<svg class="layer-item-icon" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.3"><circle cx="6" cy="6" r="5"/></svg>`,
  'shape-line':      `<svg class="layer-item-icon" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.3"><line x1="1" y1="6" x2="11" y2="6"/></svg>`,
  'shape-arrow':     `<svg class="layer-item-icon" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.3"><line x1="1" y1="6" x2="9" y2="6"/><polyline points="7,3 11,6 7,9"/></svg>`,
  'shape-polygon':   `<svg class="layer-item-icon" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.3"><polygon points="6,1 11,10 1,10"/></svg>`,
  'shape-star':      `<svg class="layer-item-icon" viewBox="0 0 12 12" fill="currentColor"><polygon points="6,1 7.3,4.3 11,4.3 8.2,6.5 9.2,10 6,7.8 2.8,10 3.8,6.5 1,4.3 4.7,4.3"/></svg>`,
  mockup:            `<svg class="layer-item-icon" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.3"><rect x="2.5" y="1" width="7" height="10" rx="1.5"/><rect x="4" y="3" width="4" height="5" rx="0.5" fill="currentColor" stroke="none" opacity="0.4"/></svg>`,
  vector:            `<svg class="layer-item-icon" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.3"><polygon points="6,1 11,5 9,11 3,11 1,5"/></svg>`,
  'speech-bubble':   `<svg class="layer-item-icon" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.3"><rect x="1" y="1.5" width="10" height="7" rx="2"/><path d="M3 8.5 L2 11" stroke-linecap="round"/></svg>`,
  chat:              `<svg class="layer-item-icon" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.3"><path d="M1 2a1 1 0 011-1h8a1 1 0 011 1v6a1 1 0 01-1 1H7l-2 2V9H2a1 1 0 01-1-1V2z"/></svg>`,
  zoom:              `<svg class="layer-item-icon" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.3"><rect x="1" y="3.5" width="4.5" height="5" rx="0.6"/><path d="M5.5 4.6 L11 6 L5.5 7.4" stroke-linejoin="round"/></svg>`,
  step:              `<svg class="layer-item-icon" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.3"><circle cx="2.5" cy="2.5" r="1.5"/><line x1="4.5" y1="2.5" x2="11" y2="2.5"/><circle cx="2.5" cy="6" r="1.5"/><line x1="4.5" y1="6" x2="11" y2="6"/><circle cx="2.5" cy="9.5" r="1.5"/><line x1="4.5" y1="9.5" x2="11" y2="9.5"/></svg>`,
  qa:                `<svg class="layer-item-icon" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.3"><rect x="2.5" y="5.5" width="7" height="5" rx="1"/><path d="M4 5.5V3.5a2 2 0 0 1 4 0v2"/></svg>`,
  /* ★1013t1A1 — 어노테이션: 우측 패널 머리(prop-annotation.js)의 «점 + 사선 + 화살촉»과 같은 그림. 색은 currentColor. */
  annotation:        `<svg class="layer-item-icon" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"><circle cx="3" cy="9" r="1.5" fill="currentColor" stroke="none"/><line x1="4" y1="8" x2="9.5" y2="2.5"/><path d="M8 1.5 L10.5 4 L9.5 2.5 Z" fill="currentColor" stroke="none"/></svg>`,
  /* ★★261019 현빈 — 「★lrb_0d6fbm 이거 캔버스의 ★월계수 Svg 모양이 ★왜이래??」
       ★★실측: ★`layerIcons` 에 ★`laurel` 키가 ★★없어 ★212행의 ★`|| layerIcons.body` 로 ★떨어졌다
         ⇒ ★레이어 패널에 ★★«가로줄 셋»(글자 아이콘)이 ★나왔다.
       ★그림은 ★우측 패널(`js/props/prop-laurel.js:116-118`)의 ★★«두 줄기 곡선»과 ★★같은 것을 쓴다
         (★선례: ★바로 아래 ★`annotation` 도 ★「우측 패널 머리와 ★같은 그림」이라 ★적혀 있다).
       ⛔stroke 는 ★`currentColor` 다 — ★패널 쪽은 ★`#888` 고정이지만 ★레이어는 ★선택 상태로 ★색이 바뀐다.
       ★★같은 병이 ★이 키들에도 ★있다(261019 전수): ★comparison · coupon · gradient · quote · bullet · banner02
         ⇒ ★그 여섯은 ★★우측 패널에 ★아이콘 칸 ★자체가 ★없어 ★«베낄 원본»이 ★없다 ⇒ ★★따로 ★명부에 올렸다. */
  laurel:            `<svg class="layer-item-icon" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.3"><path d="M3 10c0-3 0-6 3-8M9 10c0-3 0-6-3-8" stroke-linecap="round"/></svg>`,
  /* ★★261020 — ★`iconify` 레이어 아이콘. ★261019 laurel 과 ★같은 병이었다(키가 없어 `|| layerIcons.body` 로 떨어진다).
     ★원본 = `js/props/prop-iconify.js` 의 `blockHeaderHTML({icon})` — ★그대로 옮겼다(★stroke 를 currentColor 로만).
     ⚠️★★같은 병이 ★아직 ★5종 남아 있다: banner02 · comparison · coupon · quote · radial.
       ⇒ ★그 다섯은 ★prop 패널에도 ★icon 원본이 ★없다(실측) ⇒ ★★디자인이 필요하다 = ★현빈 몫.
     ⚠️★★`gradient` 는 ★원본이 ★있으나 ★`<defs><linearGradient id="grad-ico">` 를 쓴다 —
       ★레이어 패널에 ★여럿 뜨면 ★★id 가 ★중복된다. ⇒ ★★«한 자리 고침»이 ★아니라 ★★보류한다. */
  iconify:           `<svg class="layer-item-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>`,
  marking:           `<svg class="layer-item-icon" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.3"><circle cx="6" cy="6" r="4.5"/></svg>`,   // 마킹 블럭(1013t2B1) — 우측 패널 머리와 같은 원
};

/* 레이어 아이템 이름 더블클릭 인라인 편집 헬퍼 */
function addLayerRename(nameSpan, targetEl, fallbackName, datasetKey = 'layerName') {
  nameSpan.addEventListener('dblclick', e => {
    e.stopPropagation();
    const orig = nameSpan.textContent;
    nameSpan.contentEditable = 'true';
    nameSpan.classList.add('editing');
    nameSpan.focus();
    const range = document.createRange();
    range.selectNodeContents(nameSpan);
    window.getSelection().removeAllRanges();
    window.getSelection().addRange(range);
    const finish = () => {
      nameSpan.contentEditable = 'false';
      nameSpan.classList.remove('editing');
      const newName = nameSpan.textContent.trim() || fallbackName;
      /* 현빈 13139 · 지디 99 ⓒ — 들어갔다 글자 안 바꾸고 나오면(Esc·바깥 클릭) 저장 0. 옛 길은 보이는 이름(칸 B•1)과 바탕 이름('Frame')이 달라 그대로 나와도 B•1 을 박았다 */
      if (newName === orig.trim()) { nameSpan.textContent = orig; return; }
      nameSpan.textContent = newName;
      if (newName !== fallbackName) {
        targetEl.dataset[datasetKey] = newName;
      } else {
        delete targetEl.dataset[datasetKey];
      }
      // 이스터에그: text-block의 layer label이 '**text_'로 시작하면 텍스트 효과 적용
      // (badge prefix와 동일 패턴, prefix는 트리거 전용 — 텍스트 콘텐츠는 건드리지 않음)
      if (targetEl.classList?.contains('text-block') && /^\*\*text_/i.test(newName) && !targetEl.dataset.textEffect && window.isEasterEggEnabled?.('textEffect') !== false) {
        window.applyTextEffect?.(targetEl, { ...(window.TEXT_EFFECT_DEFAULTS || {}) });
        // 우측 패널이 이 블록을 보고 있으면 컨트롤 즉시 노출
        if (targetEl.classList.contains('selected')) {
          window.enhanceTextEffectPropPanel?.(targetEl);
        }
      }
      // 이스터에그: laurel-block의 layer label이 '**text_'로 시작하면 텍스트 효과 적용
      // (text-block 분기와 동일 게이트 — textEffect 키 공유, 한 토글로 양쪽 on/off)
      // text-block 경로는 항상 DEFAULTS(grunge)지만, laurel은 이름의 _<preset> 토큰을
      // 파싱해 cfg.preset에 주입(CDP 시나리오 **text_neon→neon 충족, T1 회귀 회피용 laurel 한정).
      if (targetEl.classList?.contains('laurel-block') && /^\*\*text_/i.test(newName) && !targetEl.dataset.textEffect && window.isEasterEggEnabled?.('textEffect') !== false) {
        const m = newName.match(/^\*\*text_([a-z0-9-]+)/i);
        const presets = ['neon', 'metallic', 'grunge', 'vintage', 'cinematic'];
        const preset = (m && presets.includes(m[1].toLowerCase()))
          ? m[1].toLowerCase()
          : (window.TEXT_EFFECT_DEFAULTS?.preset || 'grunge');
        window.applyTextEffectToLaurel?.(targetEl, { ...(window.TEXT_EFFECT_DEFAULTS || {}), preset });
        // 우측 패널이 이 블록을 보고 있으면 갱신
        if (targetEl.classList.contains('selected')) {
          window.showLaurelProperties?.(targetEl);
        }
      }
      // 이스터에그: canvas-block(Card) layer label이 '**icon_'로 시작하면 아이콘 모드 ON
      // → 카드 이미지 자리에 iconify 아이콘을 넣을 수 있게 됨 (prefix는 트리거 전용)
      if (targetEl.classList?.contains('canvas-block') && /^\*\*icon_/i.test(newName) && targetEl.dataset.iconMode !== 'true' && window.isEasterEggEnabled?.('iconMode') !== false) {
        targetEl.dataset.iconMode = 'true';
        window.renderCanvas?.(targetEl);
        if (targetEl.classList.contains('selected')) {
          window.showCanvasProperties?.(targetEl);
        }
      }
      // 프로퍼티 패널이 같은 블록을 표시 중이면 이름 동기화
      if (targetEl.classList.contains('selected')) {
        const propName = document.querySelector('.prop-block-name');
        if (propName) propName.textContent = newName !== fallbackName ? newName : fallbackName;
      } else {
        const badge = document.getElementById('rp-block-id-badge');
        if (badge && targetEl.id && badge.textContent === targetEl.id) {
          const propName = document.querySelector('.prop-block-name');
          if (propName) propName.textContent = newName !== fallbackName ? newName : fallbackName;
        }
      }
      window.pushHistory?.();
    };
    const onKeyDown = ev => {
      if (ev.key === 'Enter' && !ev.isComposing)  { ev.preventDefault(); nameSpan.blur(); }   // 한글 조합 중 Enter 는 조합 확정 몫(리뷰3 IME)
      if (ev.key === 'Escape') { nameSpan.textContent = orig; nameSpan.blur(); }
    };
    nameSpan.addEventListener('keydown', onKeyDown);
    nameSpan.addEventListener('blur', () => {
      nameSpan.removeEventListener('keydown', onKeyDown);
      finish();
    }, { once: true });
  });
}

/* 레이어 아이템 생성 (단일 블록용) */
function makeLayerBlockItem(block, dragTarget, sec, depth = 1) {
  const isText       = block.classList.contains('text-block');
  const isGap        = block.classList.contains('gap-block');
  const isIconCb     = block.classList.contains('icon-circle-block');
  const isTable      = block.classList.contains('table-block');
  const isLabelGroup = block.classList.contains('label-group-block');
  const isDivider    = block.classList.contains('divider-block');
  const isGraph      = block.classList.contains('graph-block');
  const isIconText   = block.classList.contains('icon-text-block');
  const isJoker      = block.classList.contains('joker-block');
  const isShape      = block.classList.contains('shape-block');
  const isCanvas     = block.classList.contains('canvas-block');
  const isIconify    = block.classList.contains('icon-block');
  const isMockup     = block.classList.contains('mockup-block');
  const isVector     = block.classList.contains('vector-block');
  const isStep       = block.classList.contains('step-block');
  const isChat       = block.classList.contains('chat-block');
  const isLaurel     = block.classList.contains('laurel-block');
  const isZoom       = block.classList.contains('zoom-block');
  const isGradient   = block.classList.contains('gradient-block');
  const isBanner02   = block.classList.contains('banner02-block');
  const isComparison = block.classList.contains('comparison-block');
  // 버블(sb_)은 className에 'text-block'을 함께 가짐 → isText보다 먼저 판정해야 레이어가 'speech-bubble'로 렌더됨.
  // (isText가 먼저 걸리면 dataset.type 누락된 레거시 버블이 'body'로 오렌더 = 다른 아웃라인과 불일치, #7)
  const isBubble     = block.classList.contains('speech-bubble-block');
  const isBridge     = block.classList.contains('bridge-block');
  const isGrid        = block.classList.contains('grid-block');
  const isInfoCard   = block.classList.contains('infocard-block');
  const isInnerCard  = block.classList.contains('innercard-block');
  const isModal      = block.classList.contains('modal-block');
  const isQA         = block.classList.contains('qa-block');
  const isCoupon     = block.classList.contains('coupon-block');   // ★쿠폰(2026-10-07)
  const isCert       = block.classList.contains('cert-block');     // 인증서(261114)
  const isSlide      = block.classList.contains('slide-block');    // 슬라이드(0.9.13 MOTION)
  const isQuote      = block.classList.contains('quote-block');    // ★인용구(2026-10-07 · QT1)
  const isRadial     = block.classList.contains('radial-block');   // 프로토 Z6-A 방사형 블럭
  const isAnnotation = block.classList.contains('annotation-block'); // ★1013t1A1 — 없으면 'asset' 으로 떨어져 «Asset/Image» 로 보였다
  /* ★마킹 블럭(1013t2B1) — data-count 가 붙은 스티커만 자기 이름(Marking)으로 보인다.
     ⚠️그 밖의 스티커는 예전처럼 맨 끝 갈래로 떨어진다(이번 범위 밖 — 표시를 안 건드린다). 누르는 길은 아래 sticker 분기 그대로다. */
  const isMarking    = block.classList.contains('sticker-block') && !!block.dataset.count;
  /* ★★261021 지디 — ★일반 스티커(data-count 없음)가 ★「Asset / Image」로 보였다.
     ★패널 머리는 ★이미 「Sticker」다(count-sticker.dom.spec.js 「일반 스티커: 머리는 Sticker」) ⇒ ★레이어 줄만 어긋나 있었다.
     ★그리고 ★canvas-state.js:80 의 명부는 ★이미 `stk_: 'sticker'` 다 ⇒ ★★레이어 패널 ★하나만 ★외톨이였다.
     ⛔`data-count` 가 ★있으면 ★marking 이 ★먼저 잡는다(위 줄) — ★마킹 표시는 ★안 건드린다. */
  const isSticker    = block.classList.contains('sticker-block');
  /* ★★t3-01 261021 현빈: 「우측패널에는 여전히 ★Annotation 로 뜨는데 ★적절히 바꿔주면 될듯해」
     ⇒ 프로퍼티 패널은 ★Dimension 으로 고쳤고, ★레이어 줄도 ★같이 간다.
     ⛔`annotKind` 가 ★없으면 ★예전 그대로 「Annotation」이다(회귀 0). */
  const isDimension  = isAnnotation && block.dataset.annotKind === 'dim';
  const shapeType    = isShape ? (block.dataset.shapeType || 'rectangle') : null;
  const type     = isShape ? `shape-${shapeType}` : isBubble ? 'speech-bubble' : isText ? (block.dataset.type || 'body') : isGap ? 'gap' : isIconCb ? 'icon-circle' : isTable ? 'table' : isLabelGroup ? 'label-group' : isDivider ? 'divider' : isBridge ? 'bridge' : isGrid ? 'grid' : isInfoCard ? 'infocard' : isInnerCard ? 'innercard' : isModal ? 'modal' : isGraph ? 'graph' : isIconText ? 'icon-text' : isJoker ? 'joker' : isCanvas ? 'canvas' : isBanner02 ? 'banner02' : isComparison ? 'comparison' : isIconify ? 'iconify' : isMockup ? 'mockup' : isVector ? 'vector' : isStep ? 'step' : isChat ? 'chat' : isLaurel ? 'laurel' : isZoom ? 'zoom' : isGradient ? 'gradient' : isCoupon ? 'coupon' : isCert ? 'cert' : isSlide ? 'slide' : isQuote ? 'quote' : isRadial ? 'radial' : isQA ? 'qa' : isDimension ? 'dimension' : isAnnotation ? 'annotation' : isMarking ? 'marking' : isSticker ? 'sticker' : 'asset';
  const labels    = { dimension:'Dimension', heading:'Heading', body:'Body', caption:'Caption', label:'Label', bullet:'Bullet', asset:'Asset', gap:'Gap', 'icon-circle':'Asset-Circle', table:'Table', 'label-group':'Tags', divider:'Divider', bridge:'Bridge', grid:'Grid', infocard:'Info Card', innercard:'Inner Card', modal:'Modal', graph:'Graph', 'icon-text':'Icon Text', joker:'Joker', canvas:'Card', banner02:'Banner', comparison:'Comparison', iconify:'Icon', mockup:'Mockup', vector:'Vector', step:'Step', chat:'Chat', laurel:'Laurel', zoom:'Zoom', gradient:'Gradient', 'speech-bubble':'Bubble', 'shape-rectangle':'Rectangle', 'shape-ellipse':'Ellipse', 'shape-line':'Line', 'shape-arrow':'Arrow', 'shape-polygon':'Polygon', 'shape-star':'Star', qa:'QA Check', coupon:'Coupon', cert:'Documents', slide:'Slides', quote:'Quote', radial:'Radial', annotation:'Annotation', marking:'Marking', sticker:'Sticker' };
  /* ★[M55] grid 의 타입 라벨을 'Component' → 'Grid'. 현빈 2026-09-05:
       「여기에 컴퍼넌트라고 영어로 되어있는데 그리드라고 되어야되지 않겠니?」
     ★이 칸의 값어치는 «이름을 바꾼 뒤»에 나온다 — 레이어 이름은 「가격표」처럼 바꿀 수 있고,
       그러면 «그게 그리드였다»를 알려주는 건 이 칸뿐이다. 'Component' 는 10종이 공유해서
       그 순간 「열 종류 중 뭔지 모름」이 된다.
     ★이 표는 «이미» 반쪽만 구체적이다(canvas→'Card', mockup→'Mockup', vector→'Vector' 는
       자기 이름을 쓰고, table/bridge/infocard/innercard/graph/comparison/step/chat/laurel 은
       'Component' 로 뭉뚱그린다). 그리드를 구체 쪽으로 옮기는 것이라 표가 더 어긋나지 않는다.
     ⚠️나머지 9종도 같은 병이지만 «제보 지점»만 고친다 — 9종을 한꺼번에 바꾸는 것은
       현빈이 볼 화면을 통째로 바꾸는 일이라 별도 항목으로 올린다.
     ★안전 확인: 이 문자열을 «판정»에 쓰는 코드는 0건이다. 읽는 두 자리
       (layer-panel.js:614·:749)는 aria-label 문구를 조립하는 데만 쓴다 — 기능이 안 깨진다. */
  const typeLbls  = { dimension:'Dimension', heading:'Text',    body:'Text',  caption:'Text',   label:'Label', bullet:'Text', asset:'Image', gap:'Gap', 'icon-circle':'Image', table:'Component', 'label-group':'Tags', divider:'Divider', bridge:'Component', grid:'Grid', infocard:'Component', innercard:'Component', modal:'Component', graph:'Component', 'icon-text':'Text', joker:'Joker', canvas:'Card', banner02:'Banner', comparison:'Component', iconify:'Icon', mockup:'Mockup', vector:'Vector', step:'Component', chat:'Component', laurel:'Component', zoom:'Zoom', gradient:'Gradient', 'speech-bubble':'Text', 'shape-rectangle':'Shape', 'shape-ellipse':'Shape', 'shape-line':'Shape', 'shape-arrow':'Shape', 'shape-polygon':'Shape', 'shape-star':'Shape', qa:'Component', coupon:'Coupon', cert:'Documents', slide:'Slides', quote:'Quote', radial:'Radial', annotation:'Sticker', marking:'Sticker', sticker:'Sticker' };

  const item = document.createElement('div');
  item.className = 'layer-item';
  item.dataset.layerType = type;
  /* #261(T2-15510-33) — 인포그래픽 = grid-block + data-ifg-preset(grid-infographic.js) · 이름만 넣는 단추 글 «Infographic»(type·아이콘·종류 칸은 grid 그대로) */
  const nameLbl = isGrid && block.dataset.ifgPreset ? 'Infographic' : labels[type];
  const displayName = block.dataset.layerName || nameLbl || type;
  item.innerHTML = `${layerIcons[type] || layerIcons.body}<span class="layer-item-name"></span><span class="layer-item-type">${typeLbls[type] || 'Text'}</span>`;
  /* ★이름은 «틀»이 아니라 «글자»로 넣는다 (T-049) — 행 껍데기는 innerHTML 로 둔다
     (SVG 네임스페이스 때문에 필요하다 — 아래 «innerHTML로 파싱해야 SVG 네임스페이스가» 주석).
     이름 칸만 비워 두고 textContent 로 채운다. addLayerRename 이 그 span 을
     querySelector 로 잡으므로 자리는 안 바뀐다.
     ⛔이름을 «검사»하지 마라 — 따옴표·꺾쇠가 든 멀쩡한 이름이 죽는다. */
  item.querySelector('.layer-item-name').textContent = displayName;
  item.prepend(makeIndents(depth));
  // a11y(N8): 키보드 포커스/활성화 — tabindex 없는 div라 :focus-visible 규칙이 dead였음
  item.tabIndex = 0;
  item.setAttribute('role', 'button');
  item.setAttribute('aria-label', `${displayName} 레이어`);
  item.addEventListener('keydown', e => _rowKey(e, item, block));
  item._dragTarget = dragTarget;
  item._selUnit = block;
  addLayerRename(item.querySelector('.layer-item-name'), block, nameLbl || type);

  item.addEventListener('click', e => {
    e.stopPropagation();
    if (e.target.classList.contains('editing')) return;
    if (_rowPick(e, block, sec)) return;   // ⌘ = 넣고 빼기 · ⇧ = 범위(레이어 = Figma 레이어 꼴 · 현빈 11505)
    window.deselectAll();
    // fix(frame-p0#5): 캔버스 클릭 경로(block-drag.js)는 프레임 안 블록 선택 시
    // 부모 free-layout 프레임 selected/`_activeFrame`을 복원하는데, 레이어패널 클릭은
    // 이 복원이 없어 이후 캔버스에서 같은 블록을 클릭하면 "미선택 프레임 안"으로
    // 오판돼 블록 대신 프레임이 선택돼버렸다 — 캔버스와 동일하게 복원한다.
    window.restoreFrameSelectionFor?.(block);   // ★free-layout «만» 이 아니라 모든 프레임(적대검수 조건1)
    block.classList.add('selected');
    window.syncSection(sec);
    window.highlightBlock(block, item);
    window.setBlockAnchor?.(block);
    window.sectionPin?.revealFor(block);   // ⑦ 핀에 숨은 블럭이면 «전체 보기»를 켜고 스크롤(안 그러면 고른 것이 안 보인다)
    _scrollCanvasToBlock(block);   // 레이어 클릭 시 캔버스도 해당 블록으로 스크롤 (선택 아웃라인이 화면에 보이도록)
    /* ★그라데이션·스티커는 «선택+핸들+패널»을 자기 진입점이 한 벌로 처리한다 — 아래 타입
       분기에 갈래가 없어 최종 else 의 showAssetProperties 로 떨어지고 있었다(2026-09-20 QA
       실측: 레이어에서 Gradient 행을 누르면 우측에 «에셋 패널»이 뜨고, 거기 「너비」가 실제로
       먹어 style.width 와 dataset.gradWidth 가 어긋났다. 그라데이션 전용 UI 에는 이 경로로
       아예 못 간다). 판정·진입점은 js/history.js _restoreSelection 과 «같은 한 벌»을 쓴다.
       ⛔여기서 패널 함수를 새로 고르지 마라 — 그 두 타입의 정본은 gradient-select.js·
         sticker-select.js 다(핸들 부착까지 그 안에서 한다). */
    if (isGradient && window._selectGradient) {
      window._selectGradient(block);
      window.highlightBlock?.(block, item);
      window.setBlockAnchor?.(block);
      return;
    }
    if (block.classList.contains('sticker-block') && window._selectSticker) {
      window._selectSticker(block);
      window.highlightBlock?.(block, item);
      window.setBlockAnchor?.(block);
      return;
    }
    /* ★1013t1A1 — 어노테이션도 «선택+핸들+패널»을 자기 진입점(js/annotation-select.js _selectAnnotation)이
       한 벌로 한다. ⚠️위에서 붙인 .selected 를 먼저 뗀다 — _selectAnnotation 은 «이미 selected 면»
       곧장 돌아가서, 안 떼면 핸들도 패널도 없이 끝난다(2026-10-13 실측: 핸들 0 · 우측 «Page»). */
    if (isAnnotation && window._selectAnnotation) {
      block.classList.remove('selected');
      window._selectAnnotation(block);
      window.highlightBlock?.(block, item);
      return;
    }
    if (isShape) window.showShapeProperties?.(block);
    else if (isText || isIconText) window.showTextProperties(block);
    else if (isGap) window.showGapProperties(block);
    else if (isIconCb) window.showIconCircleProperties(block);
    else if (isTable) window.showTableProperties(block);
    
    else if (isGraph) window.showGraphProperties?.(block);
    else if (isCanvas) window.showCanvasProperties?.(block);
    else if (isBanner02) window.showBanner02Properties?.(block);
    else if (isComparison) window.showComparisonProperties?.(block);
    else if (isIconify) window.showIconifyProperties?.(block);
    else if (isMockup) window.showMockupProperties?.(block);
    else if (isDivider) window.showDividerProperties?.(block);
    else if (isBridge) window.showBridgeProperties?.(block);
    else if (isGrid) window.showGridProperties?.(block, null);   // ★0918: 블럭으로 선택 = 줄 선택 해제
    else if (isInfoCard) window.showInfoCardProperties?.(block);
    else if (isInnerCard) window.showInnerCardProperties?.(block);
    else if (isModal) window.showModalProperties?.(block);
    /* ★쿠폰 — ⛔칸 이름을 넘기지 않는다. 레이어에서 «블럭»을 고른 것이므로 «목록»이 열려야 한다
       (칸을 넘기면 레이어 클릭만으로 한 칸이 펼쳐진다 — 현빈 지시의 반대가 된다). */
    else if (isCoupon) window.showCouponProperties?.(block);
    else if (isCert) window.showCertProperties?.(block);
    else if (isSlide) window.showSlideProperties?.(block);
    else if (isQuote) window.showQuoteProperties?.(block);
    else if (isRadial) window.showRadialProperties?.(block);
    else if (isQA) window.showQAProperties?.(block);
    else if (isLabelGroup) window.showLabelGroupProperties?.(block);
    else if (isJoker) window.showJokerProperties?.(block);
    else if (isChat) window.showChatProperties?.(block);
    else if (isLaurel) window.showLaurelProperties?.(block);
    else if (isZoom) window.showZoomProperties?.(block);
    /* ★vector·step — 2026-09-20 최종 통합 라운드에서 «같은 꼴»로 더 샌 자리.
       위 gradient/sticker 와 뿌리가 같다: 최종 else 가 «목록에 없는 전부»를 에셋 패널로 보냈다.
       증거가 이 파일 안에 있었다 — isVector·isStep 은 «선언만» 돼 있고(위 :163·:164)
       행 이름표(type)를 고를 때만 쓰였을 뿐 패널 분기엔 한 번도 안 나왔다.
       ⇒ 레이어에서 Vector/Step 행을 누르면 우측에 에셋 패널이 뜨고, 거기 「너비/높이」가
         실제로 그 블럭에 먹는다(gradient 에서 실측된 손상과 같은 길). */
    else if (isVector) window.showVectorProperties?.(block);
    else if (isStep) window.showStepProperties?.(block);
    /* ★최종 갈래를 «에셋일 때만» 으로 좁힌다 (정본 표 js/panel-dispatch.js 머리말과 같은 원칙:
       ★2026-09-21 T-079: 그 표는 js/history.js 에 있었다 — 거기서 «이사»했다. 옛 자리 아니다.
         「표에 없는 타입은 패널을 건드리지 않는다 — 엉뚱한 패널을 여는 것보다 안 여는 쪽이 덜 틀린다」).
       옛 무조건 else 가 이 결함의 «구조»였다: 갈래를 하나 빠뜨리면 조용히 에셋 패널이 떴고,
       그 패널의 폭/높이가 남의 블럭에 먹어 저장값과 화면이 갈라졌다.
       ⛔새 블럭 타입이 생겨도 여기 갈래를 안 넣으면 «아무 패널도 안 뜬다» — 그게 신호다.
         갈래가 빠졌는지는 tests/unit/layer-panel-panel-table.test.mjs 가 기계로 센다. */
    else if (block.classList.contains('asset-block')) window.showAssetProperties(block);
    // fix(frame-p0#5): 캔버스 클릭 경로 6곳(asset/icon-circle/canvas/vector/iconify/mockup)이
    // 각자 부르던 코너·리사이즈 핸들 호출이 레이어패널 클릭엔 아예 없어 모서리 핸들 없는
    // "다른 아웃라인"만 뜨는 원인이었다 — 타입→핸들 맵(showHandlesFor)으로 동일하게 맞춘다.
    window.showHandlesFor?.(block);
  });
  /* ★250 — 행은 buildLayerPanel 마다 새로 나고 블럭은 산다. 빌드마다 블럭에 리스너를 걸면 그 클로저가 «옛 패널 통째»를 잡아 GC 가 못 걷는다
     (실측 e7987701 · 사슬 48 스냅샷: 산 gap-block → V8EventListener → context.item → 옛 행 트리 · GC 뒤 노드 14만). ⇒ 블럭당 한 벌만 걸고 지금 행을 필드로 본다. */
  if (!block._layerHoverRow) {
    block.addEventListener('mouseenter', () => { block._layerHoverRow.style.background = 'var(--ui-bg-card)'; });
    block.addEventListener('mouseleave', () => { if (!block._layerHoverRow.classList.contains('active')) block._layerHoverRow.style.background = ''; });
  }
  block._layerHoverRow = item;

  item.setAttribute('draggable', 'true');
  /* ★[H6] 레이어 드래그 억제도 토큰으로 — dragstart 는 오는데 dragend 가 «안 오는» 경우가 있다
   *   (드래그 중 요소가 DOM 에서 빠지면). 예전엔 그때 억제가 true 로 남아 자동저장이 조용히 멎었다.
   *   ⛔여기선 그 자체를 못 고친다(이벤트가 안 오는 건 이 파일 밖 일이다) —
   *     대신 억제가 오래 켜져 있으면 감시견이 «알린다»(js/autosave-suppress.js). */
  let _asTok = null;
  item.addEventListener('dragstart', e => {
    e.stopPropagation();
    if (!_asTok || _asTok.released) { _asTok = window.AutoSaveSuppress.begin('layer-drag', { longLived: true }); window.AutoSaveSuppress.endOnNextGesture(_asTok); }
    window.layerDragSrc = item;
    _armLayerMultiDrag(item);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', '');
    requestAnimationFrame(() => item.classList.add('layer-dragging'));
  });
  item.addEventListener('dragend', () => {
    if (_asTok) { window.AutoSaveSuppress.end(_asTok); _asTok = null; }
    item.classList.remove('layer-dragging');
    window.clearLayerIndicators();
    window.layerDragSrc = null;
    window.layerMultiDragTargets = null;
  });

  block._layerItem = item;

  return item;
}

/* 다중선택 드래그: 끄는 줄이 active 이고 다른 active 줄도 있으면 함께 이동 — 블럭 줄·프레임 줄(#359 · 머리 줄 .layer-row-header 도) 같은 한 벌 */
function _armLayerMultiDrag(row) {
  if (!row.classList.contains('active')) { window.layerMultiDragTargets = null; return; }
  const panel = document.getElementById('layer-panel-body');
  const allActive = panel ? [...panel.querySelectorAll('.layer-item.active, .layer-row-header.active')] : [];
  /* 레드팀 F1 — 칸(빈 칸 줄 = .layer-item)은 다중 끌기에 안 싣는다 · 실으면 칸째 그리드 밖으로 나가 구멍(단일 끌기 dragstart 가 칸을 막는 것과 같은 규약) */
  const tgs = [...new Set(allActive.map(el => el._dragTarget || el.parentElement?._dragTarget))].filter(t => t && t.dataset?.gridCell !== 'true');
  window.layerMultiDragTargets = tgs.length > 1 ? tgs : null;
}

/* 레이어 Group 아이템 생성 (group-block용) */
function makeLayerGroupItem(groupEl, sec, appendRowFn) {
  const wrapper = document.createElement('div');
  wrapper.className = 'layer-row-group';
  wrapper._dragTarget = groupEl;

  const header = document.createElement('div');
  header.className = 'layer-row-header';
  const name = groupEl.dataset.name || 'Group';
  header.innerHTML = `
    <svg class="layer-chevron" viewBox="0 0 12 12" fill="currentColor"><path d="M2 4l4 4 4-4"/></svg>
    <svg class="layer-item-icon" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.3">
      <rect x="1" y="1" width="10" height="10" rx="1.5"/>
      <line x1="3" y1="4" x2="9" y2="4"/><line x1="3" y1="6.5" x2="7" y2="6.5"/><line x1="3" y1="9" x2="8" y2="9"/>
    </svg>
    <span class="layer-item-name"></span>
    <span class="layer-item-type">Group</span>
    <button class="layer-ungroup-btn" title="그룹 해제">
      <svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor" stroke-width="1.5">
        <rect x="1" y="1" width="3.5" height="3.5" rx="0.5"/>
        <rect x="5.5" y="1" width="3.5" height="3.5" rx="0.5"/>
        <rect x="1" y="5.5" width="3.5" height="3.5" rx="0.5"/>
        <rect x="5.5" y="5.5" width="3.5" height="3.5" rx="0.5"/>
      </svg>
    </button>`;
  header.prepend(makeIndents(1));
  // a11y(N8): 키보드 포커스/활성화
  header.tabIndex = 0;
  header.setAttribute('role', 'button');
  header.setAttribute('aria-label', `${name} 그룹`);
  header.addEventListener('keydown', e => _rowKey(e, header, groupEl));
  header.querySelector('.layer-item-name').textContent = name;   // ★이름은 글자로 (T-049)
  addLayerRename(header.querySelector('.layer-item-name'), groupEl, 'Group', 'name');

  header.addEventListener('click', e => {
    if (e.target.closest('.layer-chevron')) { wrapper.classList.toggle('collapsed'); if (e.altKey && window.frameGridCreateOk?.()) window._layerFoldDeep?.(wrapper, !wrapper.classList.contains('collapsed')); return; }   // 13249 ④ · 경6 = 0.9.14 관리자만(새 그리드 문 술어) ⌥클릭 = 아래 전부 같은 꼴
    if (e.target.closest('.layer-ungroup-btn')) {
      window.ungroupBlock(groupEl);
      return;
    }
    // 그룹 선택 — 캔버스 그룹 강조 + 섹션 선택
    window.deselectAll();
    groupEl.classList.add('group-selected');
    const sec = groupEl.closest('.section-block');
    if (sec) window.selectSection(sec);
    document.querySelectorAll('.layer-row-group').forEach(g => g.classList.remove('active'));
    wrapper.classList.add('active');
  });

  const groupChildren = document.createElement('div');
  groupChildren.className = 'layer-row-children';

  const groupInner = groupEl.querySelector('.group-inner');
  if (groupInner) {
    [...groupInner.children].forEach(child => {
      if (child.classList.contains('row')) appendRowFn(child, groupChildren);
      else if (child.classList.contains('gap-block')) groupChildren.appendChild(makeLayerBlockItem(child, child, sec));
    });
  }

  wrapper.appendChild(header);
  wrapper.appendChild(groupChildren);
  return wrapper;
}

/* 에셋 블록 + overlay-tb 자식 포함 레이어 아이템 */
function makeLayerAssetItem(block, dragTarget, sec, depth = 1) {
  const overlayEl = block.querySelector('.asset-overlay');
  const overlayChildren = overlayEl
    ? [...overlayEl.children].filter(c =>
        c.classList.contains('overlay-tb') ||
        c.classList.contains('gap-block') ||
        (c.classList.contains('row') && c.querySelector('.overlay-tb'))
      )
    : [];
  if (overlayChildren.length === 0) return makeLayerBlockItem(block, dragTarget, sec, depth);

  const wrapper = document.createElement('div');
  wrapper.className = 'layer-row-group';
  wrapper._dragTarget = dragTarget;

  const header = document.createElement('div');
  header.className = 'layer-row-header';
  header.innerHTML = `
    <svg class="layer-chevron" viewBox="0 0 12 12" fill="currentColor"><path d="M2 4l4 4 4-4"/></svg>
    ${layerIcons.asset}
    <span class="layer-item-name"></span>
    <span class="layer-item-type">Image + Overlay</span>`;
  header.prepend(makeIndents(depth));
  header.querySelector('.layer-item-name').textContent = block.dataset.layerName || 'Asset';   // ★이름은 글자로 (T-049)
  addLayerRename(header.querySelector('.layer-item-name'), block, 'Asset');

  header.addEventListener('click', e => {
    if (e.target.closest('.layer-chevron')) { wrapper.classList.toggle('collapsed'); if (e.altKey && window.frameGridCreateOk?.()) window._layerFoldDeep?.(wrapper, !wrapper.classList.contains('collapsed')); return; }   // 13249 ④ · 경6 = 0.9.14 관리자만(새 그리드 문 술어) ⌥클릭 = 아래 전부 같은 꼴
    window.deselectAll();
    // fix(frame-p0#5): makeLayerBlockItem과 동일 — 프레임 안 asset(오버레이 포함)도
    // 부모 free-layout 프레임 selected/`_activeFrame`을 복원해야 캔버스 재클릭 시 안 튄다.
    window.restoreFrameSelectionFor?.(block);   // ★free-layout «만» 이 아니라 모든 프레임(적대검수 조건1)
    block.classList.add('selected');
    window.syncSection(sec);
    window.highlightBlock(block, header);
    window.showAssetProperties(block);
    // fix(frame-p0#5): 코너 핸들 없는 "다른 아웃라인"만 뜨던 문제 — asset 핸들 부착.
    window.showHandlesFor?.(block);
  });
  block._layerItem = header;

  header.setAttribute('draggable', 'true');
  header.addEventListener('dragstart', e => {
    e.stopPropagation();
    window.layerDragSrc = wrapper;
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', '');
    requestAnimationFrame(() => wrapper.classList.add('layer-dragging'));
  });
  header.addEventListener('dragend', () => {
    wrapper.classList.remove('layer-dragging');
    window.clearLayerIndicators();
    window.layerDragSrc = null;
  });

  const children = document.createElement('div');
  children.className = 'layer-row-children';

  const buildOverlayChildren = () => {
    children.innerHTML = '';
    [...overlayEl.children].forEach(child => {
      if (child.classList.contains('gap-block')) {
        // gap-block: use makeLayerBlockItem for consistent rendering
        const gapItem = makeLayerBlockItem(child, child, sec, depth + 1);
        gapItem.classList.add('layer-item-nested');
        children.appendChild(gapItem);
        return;
      }
      // row로 감싸진 overlay-tb 처리
      if (child.classList.contains('row')) {
        const tb = child.querySelector('.overlay-tb');
        if (!tb) return;
        const tbItem = makeLayerBlockItem(tb, tb, sec, depth + 1);
        tbItem.classList.add('layer-item-nested');
        children.appendChild(tbItem);
        return;
      }
      if (!child.classList.contains('overlay-tb')) return;
      const tbItem = makeLayerBlockItem(child, child, sec, depth + 1);
      tbItem.classList.add('layer-item-nested');
      children.appendChild(tbItem);
    });
  };
  buildOverlayChildren();

  // overlay-tb / gap-block 순서 변경 + 섹션 블록 ↔ 오버레이 크로스 드롭존
  // rAF throttle: getBoundingClientRect 호출 최적화
  let _overlayDragRafId = null;
  children.addEventListener('dragover', e => {
    e.preventDefault();
    e.stopPropagation();
    const dragTarget = window.layerDragSrc?._dragTarget;
    if (!dragTarget) return;
    const isOverlayContent = dragTarget.classList.contains('overlay-tb') ||
      (dragTarget.classList.contains('gap-block') && dragTarget.closest('.asset-overlay'));
    const isSectionRow = (dragTarget.classList.contains('row') || (dragTarget.classList.contains('frame-block') && dragTarget.dataset.textFrame === 'true')) &&
      !dragTarget.closest('.asset-overlay') && dragTarget.querySelector('.text-block');
    const isSectionGap = dragTarget.classList.contains('gap-block') && !dragTarget.closest('.asset-overlay');
    if (!isOverlayContent && !isSectionRow && !isSectionGap) return;
    if (_overlayDragRafId) return;
    const clientY = e.clientY;
    _overlayDragRafId = requestAnimationFrame(() => {
      _overlayDragRafId = null;
      window.clearLayerIndicators();
      const after = window.getLayerDragAfterItem(children, clientY);
      const indicator = document.createElement('div');
      indicator.className = 'layer-drop-indicator';
      if (after) children.insertBefore(indicator, after);
      else children.appendChild(indicator);
    });
  });
  children.addEventListener('dragleave', e => {
    if (!children.contains(e.relatedTarget)) window.clearLayerIndicators();
  });
  children.addEventListener('drop', e => {
    e.preventDefault();
    e.stopPropagation();
    const dragEl = window.layerDragSrc?._dragTarget;
    if (!dragEl) return;
    const indicator = children.querySelector('.layer-drop-indicator');
    const getNextOverlayChild = () => {
      if (!indicator) return null;
      const nextItem = indicator.nextElementSibling;
      const nextTb = nextItem?._dragTarget;
      return nextTb ? (nextTb.closest('.asset-overlay > *') || nextTb) : null;
    };
    const insertIntoOverlay = (el) => {
      const nextChild = getNextOverlayChild();
      if (nextChild) overlayEl.insertBefore(el, nextChild);
      else overlayEl.appendChild(el);
    };

    // Cross-boundary: section row / text-frame → overlay
    if ((dragEl.classList.contains('row') || (dragEl.classList.contains('frame-block') && dragEl.dataset.textFrame === 'true')) && !dragEl.closest('.asset-overlay')) {
      const block = dragEl.querySelector('.text-block');
      if (!block) { window.clearLayerIndicators(); return; }
      block.classList.add('overlay-tb');
      // text-frame 드래그 시: block을 row wrapper에 넣어 overlay에 삽입
      const container = dragEl.classList.contains('row') ? dragEl : (() => {
        const r = document.createElement('div');
        /* ★[2026-09-22] row 에 «만들 때» id 를 준다 — 형제 자리들과 같은 꼴이다. ⛔지우지 마라.
           안 주면 js/io/save-load.js rebindAll 의 「row ID 복원」이 `'row_' + Math.random()` 을 박는데,
           그 줄은 restoreSnapshot(⌘Z)·switchPage 가 «둘 다» 지난다 ⇒ 복원할 때마다 «다른 id» 다.
           그러면 「복원 직후 라이브 ≠ 방금 복원한 스냅샷」이 항상 참이 되어 ⌘Z 가 제자리를 맴돈다
           (2026-09-22 의 «되돌리기 전면 무동작»이 그 모양이었다 — step·laurel·overlayRow 넷이 그랬다).
           ⛔런타임에 «들어가는 문»에서 메우는 우회로로 고치지 마라 — 앞으로 id 없이 만드는 새 자리가
             생겨도 조용히 메워져 아무도 모른다(새 사각지대). 자리마다 «만들 때» 주고 명부로 잠근다.
           명부 게이트: tests/unit/row-id-at-creation.test.mjs
           ⚠️이 파일은 머리말대로 외부 의존성을 window.* 로만 잡는다 — genId 도 그렇게 잡고,
             없을 때의 폴백은 js/shape-frame.js _genRowId 와 같은 꼴이다. */
        r.className = 'row';
        r.id = window.genId ? window.genId('row') : 'row_' + Math.random().toString(36).slice(2, 9);
        r.dataset.layout = 'stack';
        r.appendChild(block);
        return r;
      })();
      insertIntoOverlay(container);
      window.__gdTextTone?.syncFrameTextTone?.(container);   // 0.9.14 278 ③ — 칠 프레임에서 그림 위 글로 = 옛 자동색 표식 걷기(문 ⓑ)
      window.clearLayerIndicators();
      window.buildLayerPanel();
      window.pushHistory();
      window.layerDragSrc = null;
      return;
    }

    // Cross-boundary: section gap-block → overlay
    if (dragEl.classList.contains('gap-block') && !dragEl.closest('.asset-overlay')) {
      insertIntoOverlay(dragEl);
      window.clearLayerIndicators();
      window.buildLayerPanel();
      window.pushHistory();
      window.layerDragSrc = null;
      return;
    }

    // Within overlay: reorder overlay-tb / gap-block
    if (!dragEl.classList.contains('overlay-tb') && !dragEl.classList.contains('gap-block')) return;
    insertIntoOverlay(dragEl);
    window.clearLayerIndicators();
    window.buildLayerPanel();
    window.pushHistory();
    window.layerDragSrc = null;
  });

  wrapper.appendChild(header);
  wrapper.appendChild(children);
  return wrapper;
}

/* ★여러 칸 Row 머리 줄(0.9.14 ROW-SELECT-UI-01) — 302127c3e 가 부름을 빼 죽어 있던 것을 layer-panel.js appendRowToLayer 가 다시 부른다.
   누르면 «그 층만» 고른다(FigCraft: 레이어에서 누른 층이 골라진다) — 자식 블럭에 .selected 를 안 단다(옛 판은 달았다). */
function makeLayerRowGroup(rowEl, blocks, sec, depth = 1) {
  const ratioStr = rowEl.dataset.ratioStr || `${blocks.length}*1`;
  const group = document.createElement('div');
  group.className = 'layer-row-group';
  group._dragTarget = rowEl;

  const header = document.createElement('div');
  header.className = 'layer-row-header';
  header.innerHTML = `
    <svg class="layer-chevron" viewBox="0 0 12 12" fill="currentColor"><path d="M2 4l4 4 4-4"/></svg>
    <svg class="layer-item-icon" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.3">
      <rect x="1" y="1" width="4" height="10" rx="0.5"/><rect x="7" y="1" width="4" height="10" rx="0.5"/>
    </svg>
    <span class="layer-item-name">Grid</span>
    <span class="layer-item-type"></span>`;
  // 문서 값(이름·비율)은 항상 글자로(X5 · name-axes-to-markup)
  if (rowEl.dataset.layerName) header.querySelector('.layer-item-name').textContent = rowEl.dataset.layerName;
  header.querySelector('.layer-item-type').textContent = ratioStr;
  header.prepend(makeIndents(depth));

  const groupChildren = document.createElement('div');
  groupChildren.className = 'layer-row-children';

  header.addEventListener('click', e => {
    e.stopPropagation();
    if (e.target.closest('.layer-chevron')) { group.classList.toggle('collapsed'); if (e.altKey && window.frameGridCreateOk?.()) window._layerFoldDeep?.(group, !group.classList.contains('collapsed')); return; }   // 13249 ④ · 경6 = 0.9.14 관리자만(새 그리드 문 술어)
    window.deselectAll();
    rowEl.classList.add('row-active');
    window.syncSection(sec);
    header.classList.add('active');
    window.showRowProperties(rowEl);
  });

  // Row 그룹 드래그 (섹션 내 Row 순서 변경)
  header.setAttribute('draggable', 'true');
  header.addEventListener('dragstart', e => {
    e.stopPropagation();
    window.layerDragSrc = group;
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', '');
    requestAnimationFrame(() => group.classList.add('layer-dragging'));
  });
  header.addEventListener('dragend', () => {
    group.classList.remove('layer-dragging');
    window.clearLayerIndicators();
    window.layerDragSrc = null;
  });

  group.appendChild(header);
  group.appendChild(groupChildren);
  return group;
}


/* ★그릇(프레임 · G19 그리드 .grd-children)의 «직계 자식»을 레이어 줄로 — 프레임과 그리드가 «한 벌»을 쓴다.
   ★text-frame 투명 규칙(js-structure.md 「전 레벨 적용」)이 여기 한 곳에 산다 — 두 벌로 베끼면 한쪽만 「Frame + Text」 두 겹이 된다.
   (makeLayerFrameItem 안에 있던 루프를 그대로 옮겼다 — 동작 무변경. 그리드 블럭만 makeLayerGridItem 으로 보낸다.) */
/* ★306 LAYER-FREE-LIST-TOP-IS-FRONT-01(현빈 11505 Figma 레이어 꼴 · 지디 261201) — 자유 층(자유 프레임·그룹 = data-free-layout · 섹션 직속 떠 있는 토막) 목록은
   «위 줄 = 위에 그려짐 = DOM 뒤»로 뒤집어 그린다. 흐름 프레임·섹션 흐름·그리드 칸·asset-overlay 는 DOM 차례 그대로(손 0).
   놓기 셈 한 벌: 선 «바로 아래 줄»의 대상(rowTarget) → DOM insertBefore 기준. 뒤집힌 목록에선 아래 줄 = DOM 앞 ⇒ 그 «뒤»에 넣는다 · 맨 아래(아래 줄 없음) = DOM 맨 앞. */
export const isFreeLayerBox = (el) => !!el && el.nodeType === 1 && el.classList.contains('frame-block') && el.dataset.freeLayout === 'true' && el.dataset.textFrame !== 'true';
export function freeDomRef(container, rowTarget) {
  if (!isFreeLayerBox(container)) return rowTarget;
  if (!rowTarget) return container.firstElementChild;
  return rowTarget.nextElementSibling;
}
/* ★#25·#359 다중 끌기 차례 셈 한 벌(지디 판 ⓐ 261217 · Figma 꼴) — 고른 것끼리 «원래 레이어 차례» = 레이어 패널 위→아래 «펼친» 차례(접힌 줄도 DOM 에 있음 = 문서 차례) · 끈 줄 특별 대우 0.
   ⛔다중 끌기 차례를 따로 짜지 마라 — 섹션 다중 옮기기(layer-panel.js)·프레임 넣기(_bindLayerInto)·그룹 넣기가 이 한 벌을 쓴다. 줄 없는 것이 섞이면 문서 차례(compareDocumentPosition).
   옛 orderForInsert = 줄의 «화면 top» 으로 잼 → 접힌 줄(top 0)이 맨 위로 섞였다 · 보이는 줄끼리는 같은 답 */
export function layerPanelOrder(els) {
  const idx = new Map();
  [...document.querySelectorAll('#layer-panel-body *')].forEach((r, i) => { const t = r._dragTarget; if (t && !idx.has(t)) idx.set(t, i); });
  const byRow = els.every((el) => idx.has(el));
  return [...els].sort((a, b) => byRow ? idx.get(a) - idx.get(b) : (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));
}
/* 여럿 끌기 — 보이던 줄 차례를 지킨다: 놓을 그릇이 뒤집힌 목록이면 아래 줄부터 넣어야 위 줄이 DOM 뒤(위)에 선다 */
export function orderForInsert(els, container) {
  const sorted = layerPanelOrder(els);
  return isFreeLayerBox(container) ? sorted.reverse() : sorted;
}
function appendFlowChildrenToLayer(containerEl, out, sec, appendRowFn, depth) {
  const kids = [...containerEl.children];
  (isFreeLayerBox(containerEl) ? kids.reverse() : kids).forEach(child => {
    if (child.classList.contains('frame-block')) {
      if (child.dataset.textFrame === 'true') {
        // text-frame 투명: 내부 text-block을 직접 렌더링 (drag target은 text-frame)
        const tb = child.querySelector(':scope > .text-block');
        if (tb) out.appendChild(makeLayerBlockItem(tb, child, sec, depth));
      } else {
        // 중첩 프레임 — 재귀 렌더링 (depth +1)
        out.appendChild(makeLayerFrameItem(child, sec, appendRowFn, depth));
      }
    } else if (child.classList.contains('row')) {
      appendRowFn(child, out, depth);
    } else if (layerHasKidsBox(child)) {   // ★표 한 자리에서 — G19 그리드 · G14 서클 · 1011t1C 인용구
      out.appendChild(makeLayerGridItem(child, child, sec, depth, appendRowFn));
    } else if (window.hasPanelForBlock?.(child)) {
      /* ★「이 자식이 블럭인가」는 정본 표(js/panel-dispatch.js _PANEL_BY_CLASS) 한 곳이 답한다.
         예전엔 여기 손으로 적은 21종 목록이 있었고, 정본 28종 중 7종(mockup·vector·icon·laurel·
         qa·icon-text·annotation)이 빠져 있었다 ⇒ 프레임 안에 목업만 두면 자식 0개로 읽혀
         쉐브론(토글)이 안 생겼다(현빈 2026-09-30, proj_1790568699549 ss_ts0he_hluhyl6). */
      out.appendChild(makeLayerBlockItem(child, child, sec, depth));
    }
  });
}

/* ★G19 그리드 줄 — 그리드 «밑» 자식(.grd-children)이 «하나라도» 있으면 프레임처럼 펼친다(쉐브론 + 자식 줄).
   ★0개면 «지금과 똑같은 말단 줄»을 그대로 돌려준다(makeLayerBlockItem 그 자체).
   ★머리 줄은 말단 줄을 «그대로» 품는다 — 선택·이름바꾸기·패널은 말단 줄의 처리기가 한다(새로 안 만든다).
     꼴은 makeLayerRowGroup 의 머리(.layer-row-header > .layer-item, editor-panels.css 의 그 규칙)와 같다. */
/* ★★★«자식 그릇을 ★가진 블럭»의 ★★표 ★한 자리 — ⛔삼항을 ★늘리지 ★마라(★지디 판정 2026-10-11).
   ★★손님이 ★★셋이다: ★G19 그리드 · ★G14 서클 · ★★`1011t1C` 인용구.
   ★★★까닭: ★옛 판은 ★`_isCircle ? icbKidsBox : gridKidsBox` ★삼항이었고, ★셋째가 오면 ★★또 늘어난다.
     ★그리고 ★★«어느 클래스가 ★자식을 ★펼치나»를 ★★네 자리가 ★따로 들고 있었다
       (★이 파일 ★하나 ＋ ★`js/panels/layer-panel.js` ★셋) ⇒ ★★명부가 ★넷이다.
     ⇒ ★★표를 ★여기 ★하나 두고 ★★그 넷이 ★★이 표에서 ★파생한다.
   ⛔그릇 ★찾는 ★함수를 ★★제 벌로 ★적지 ★마라 — ★각 블럭 모듈이 ★`window` 로 ★낸 ★그 자를 ★쓴다.
   ✅★★★그 ★«다섯째 자리»는 ★★합쳐졌다(2026-10-11 · `1011t1C` ★내보내기 칸) — ★`js/io/export-figma-json.js` 가
     ★제 사본(★`_gridKidsBoxOf`·★`_gridKidGap`)을 ★버리고 ★★제 표(★`KIDS_SHELL_BY_CLASS`)를 ★한 자리에 ★두었다.
     ★그 사본은 ★이제 ★레포에 ★없다(★`git grep` 으로 ★다시 ★쟀다 — ★남은 자리는 ★이 주석 ★하나였다).
   ⚠️★★그래도 ★★표는 ★★둘이다 — ★★이 표 ＋ ★그 표. ⛔«하나로»는 ★★못 합쳤다:
     ★이 표는 ★«window 함수 이름 ＋ 머리 줄 `dataset.type`»을 ★들고, ★그 표는 ★«그릇 클래스 ＋ 안쪽 래퍼 ＋ 벌어진 틈»을 ★든다
     (★까닭의 ★정본은 ★그 표의 ★머리말이다).
   ★★★그래서 ★★«경고»로 ★두지 ★않았다 — ★★★«재는 자»를 ★★붙였다. ★★한쪽 표에서 ★인용구 행을 ★빼면:
     ★이 표 ⇒ ★`tests/dom/quote-children.dom.spec.js` 의 ★★`QC2` 가 ★빨개진다(★무력화 `QCX` 실측 · ★잰 값 0)
     ★그 표 ⇒ ★`tests/dom/quote-children-figma.dom.spec.js` 의 ★★`QF1`·`QF2` ★★둘이 ★빨개진다(★무력화 `QFX` 실측)
   ⇒ ★★★둘이 ★갈리면 ★★«해당하는 쪽 벌»이 ★★반드시 ★빨개진다 ⇒ ★★이 주석은 ★«바람»이 ★아니라 ★★잠긴 사실이다.
   ⛔줄번호로 ★가리키지 ★마라 — ★★«파일 ＋ 무엇»으로. (★2026-10-11: ★줄번호를 ★박은 인용 ★셋이 ★같은 날 ★썩었다.) */
export const LAYER_KIDS_BOX_BY_CLASS = Object.freeze([
  /* [블럭 클래스, ★그릇 찾는 window 함수, ★머리 줄의 `dataset.type`] */
  ['icon-circle-block', 'icbKidsBox',   'icon-circle'],   /* G14 — 원 «안» (js/icb-children.js) */
  ['grid-block',        'gridKidsBox',  'grid'],          /* G19 — 그리드 «밑» (js/grid-children.js) */
  ['quote-block',       'quoteKidsBox', 'quote'],         /* 1011t1C — 인용구 «밑» (js/blocks/quote-block.js) */
]);
/** ★머리 줄의 ★`dataset.type` — ★★그 표에서 ★파생한다. ⛔삼항으로 ★적지 ★마라(★2026-10-11 ★실측: ★그 삼항의
 *  ★변수를 ★지우고 ★★한 자리를 ★빼먹어 ★`ReferenceError: _isCircle` 로 ★★레이어가 ★터졌다 — ★그래서 ★표로 ★옮긴다). */
export const layerKidsTypeOf = (el) => {
  for (const [cls, , type] of LAYER_KIDS_BOX_BY_CLASS) if (el?.classList?.contains(cls)) return type;
  return 'grid';   /* ★옛 기본값 — ⛔뜻이 ★없으면 ★그대로 둔다(★읽는 자가 ★0건이라 ★안전하다 · ★실측) */
};
/** ★그 표로 ★«자식을 ★펼치는 블럭인가»를 ★답한다 — ★분기하는 ★네 자리가 ★이걸 ★쓴다. */
export const layerHasKidsBox = (el) =>
  !!el && LAYER_KIDS_BOX_BY_CLASS.some(([cls]) => el.classList?.contains(cls));
/** ★그 표로 ★그릇을 ★찾는다 — ★없으면 ★`null`. */
export const layerKidsBoxOf = (el) => {
  if (!el) return null;
  for (const [cls, fn] of LAYER_KIDS_BOX_BY_CLASS) {
    if (el.classList?.contains(cls)) return (typeof window !== 'undefined' ? window[fn]?.(el) : null) ?? null;
  }
  return null;
};

function makeLayerGridItem(block, dragTarget, sec, depth = 1, appendRowFn) {
  const item = makeLayerBlockItem(block, dragTarget, sec, depth);
  /* ★그릇 해석은 ★★위 ★표 ★한 자리에서 — ⛔삼항으로 ★늘리지 ★마라(★그 표의 머리말). */
  const box = layerKidsBoxOf(block);
  if (!box || !appendRowFn) return item;
  const kidsOut = document.createElement('div');
  kidsOut.className = 'layer-row-children';
  appendFlowChildrenToLayer(box, kidsOut, sec, appendRowFn, depth + 1);
  if (!kidsOut.children.length) return item;
  const group = document.createElement('div');
  group.className = 'layer-row-group';
  group.dataset.type = layerKidsTypeOf(block);   /* ★표 한 자리에서 — ⛔삼항 금지(위 머리말의 그 실측) */
  group._dragTarget = dragTarget;
  const header = document.createElement('div');
  header.className = 'layer-row-header';
  const ind = item.querySelector(':scope > .layer-indents');
  if (ind) header.appendChild(ind);
  header.insertAdjacentHTML('beforeend', '<svg class="layer-chevron" viewBox="0 0 12 12" fill="currentColor"><path d="M2 4l4 4 4-4"/></svg>');
  header.appendChild(item);
  header.querySelector('.layer-chevron').addEventListener('click', e => {
    e.stopPropagation();
    group.classList.toggle('collapsed');
    if (e.altKey && window.frameGridCreateOk?.()) window._layerFoldDeep?.(group, !group.classList.contains('collapsed'));   // 13249 ④ · 경6 = 0.9.14 관리자만(새 그리드 문 술어)
  });
  group.appendChild(header);
  group.appendChild(kidsOut);
  return group;
}

/* 레이어 Frame 아이템 생성 */
/* 84(현빈 13038 ③ · 시트 0.9.15 84) — 새 그리드 칸 줄 = 놓을 자리. 칸 줄 위 = 칸 끝 · 칸 안 줄 사이 = 안내선 그 줄 앞.
   섹션 줄 목록 놓기(layer-panel.js)는 섹션 «직속» 줄 사이·sectionInner 만 받아 칸 밖 빼기만 됐다. 표시 = 캔버스 칸 끌기와 같은 .fg-layer-drop(frame-grid.js 12248 ⓓ).
   ⛔오버레이 글·제 조상(칸·호스트)을 끈 것은 안 받는다 → 섹션 놓기로 흘린다(stopPropagation 안 함). */
function _bindGridCellDrop(cell, rowEl, listEl) {
  if (window.frameGridHasMerges?.(cell.parentElement)) rowEl.title = '합친 칸이 있으면 핸들로 옮겨요';   // 13141 100 — 합친 칸 그리드는 칸 줄 끌기 막음 · 까닭
  const units = () => (window.layerMultiDragTargets?.length > 1 ? [...window.layerMultiDragTargets] : [window.layerDragSrc?._dragTarget]).filter(Boolean);
  const ok = () => { const u = units(); return u.length > 0 && u.every((el) => !el.contains(cell) && el.dataset?.gridCell !== 'true' && !el.classList.contains('overlay-tb') && !el.closest('.asset-overlay')); };   // 칸은 칸 안에 안 넣음(13141 = 위 자리 다시 채움)
  const unmark = () => document.querySelectorAll('#layer-panel-body .fg-layer-drop').forEach((r) => r.classList.remove('fg-layer-drop'));
  /* 13141 100 — 끈 것이 같은 그리드의 칸 하나면 «넣기»가 아니라 자리 다시 채움(줄 아래 반 = 그 뒤 · 위 반 = 그 앞) */
  const dragCellOf = () => { const u = units(); return u.length === 1 && u[0] !== cell && u[0].dataset?.gridCell === 'true' && u[0].parentElement === cell.parentElement ? u[0] : null; };
  /* R2b L2(f3 46687419f · 지디 09:4x) — 선 자리 = 놓일 틈: 둘 다 slotAfter 하나로 가름(따로 셈 금지) · 선 = 칸 줄 단위(자식 있으면 머리+자식 묶음) 앞/뒤 */
  const slotAfter = (e) => { const r = rowEl.getBoundingClientRect(); return e.clientY > r.top + r.height / 2; };
  const unitEl = () => (rowEl.parentElement?.classList.contains('layer-row-group') && rowEl.parentElement.firstElementChild === rowEl ? rowEl.parentElement : rowEl);
  rowEl.addEventListener('dragover', (e) => {
    if (!dragCellOf()) return;
    e.preventDefault(); e.stopImmediatePropagation(); unmark(); window.clearLayerIndicators();
    const u = unitEl(), ind = document.createElement('div'); ind.className = 'layer-drop-indicator';
    u.parentElement?.insertBefore(ind, slotAfter(e) ? u.nextSibling : u);
  }, true);
  rowEl.addEventListener('drop', (e) => {
    const dc = dragCellOf(); if (!dc) return;
    e.preventDefault(); e.stopImmediatePropagation(); unmark(); window.clearLayerIndicators();
    if (window.frameGridReflowCells?.(cell.parentElement, dc, cell, slotAfter(e))) { window.buildLayerPanel(); window.pushHistory?.('칸 순서'); }
    window.layerDragSrc = null; window.layerMultiDragTargets = null;
  }, true);
  const drop = (e, ref) => {
    unmark();
    if (!ok()) return;
    e.preventDefault(); e.stopPropagation();
    const sorted = units().sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));
    sorted.forEach((el) => {
      const wasFree = window.layerFromFree?.(el);
      if (ref && ref.parentElement === cell && !sorted.includes(ref)) cell.insertBefore(el, ref); else cell.appendChild(el);
      const live = window.layerDropFreeCoords?.(el, wasFree) || el;   // C7c 303 — 다시 태어났으면 산 쪽
      window.syncAutoGridWidth?.(live);
    });
    window.clearLayerIndicators();
    window._layerGroupRemember?.(cell.parentElement?.id, true); window._layerGroupRemember?.(cell.id, true);   // 레드팀 F6 — 놓은 블럭이 레이어에서 보이게 그 그리드·칸 펼침 유지
    window.buildLayerPanel();
    window.pushHistory?.('블록 순서 변경');
    window.layerDragSrc = null; window.layerMultiDragTargets = null;
  };
  rowEl.addEventListener('dragover', (e) => { if (!ok()) return; e.preventDefault(); e.stopPropagation(); window.clearLayerIndicators(); if (!rowEl.classList.contains('fg-layer-drop')) { unmark(); rowEl.classList.add('fg-layer-drop'); } });
  rowEl.addEventListener('dragleave', (e) => { if (!rowEl.contains(e.relatedTarget)) rowEl.classList.remove('fg-layer-drop'); });
  rowEl.addEventListener('drop', (e) => drop(e, null));
  if (!listEl) return;
  listEl.addEventListener('dragover', (e) => {
    if (!ok()) return; e.preventDefault(); e.stopPropagation(); unmark(); window.clearLayerIndicators();
    const after = window.getLayerDragAfterItem(listEl, e.clientY);
    const ind = document.createElement('div'); ind.className = 'layer-drop-indicator';
    if (after) listEl.insertBefore(ind, after); else listEl.appendChild(ind);
  });
  listEl.addEventListener('drop', (e) => { const ind = listEl.querySelector(':scope > .layer-drop-indicator'); drop(e, ind?.nextElementSibling?._dragTarget || null); });
}

/* 66행 LAYER-PANEL-DROP-INTO-FRAME-01 — 레이어 줄을 프레임 줄에 놓아 «안으로 넣기». 받기 몸 = 캔버스와 같은 ssEl._acceptIntoFrame(block-drag.js).
   거절(손 0): 섹션 줄 · 떠 있는 것(스티커·그라데이션·dataset x/y 정본·오버레이) · 자기/조상 · 이미 그 자유 프레임 자식 · 블럭/프레임/row 아닌 것
   ★#25 LAYER-MULTI-DRAG-INTO-FREE-FRAME-01(탑 261217 · 빨 f4) — 다중(⌘·⇧ 고름) + «자유 프레임 자식 칸(줄 사이)» 만 옛 «다중 > 1 = null» 걷음 → 고른 것 다(차례 = 원래 레이어 차례 · layerPanelOrder 한 벌 · 지디 ⓐ) · 하나라도 거절이면 통째 거절(옛 바깥 처리기) · 돌려주는 것 = 목록 */
function _layerIntoSrc(ssEl, kidsBox = false) {
  if (!ssEl._acceptIntoFrame) return null;
  const multi = window.layerMultiDragTargets?.length > 1 ? window.layerMultiDragTargets : null;
  if (multi && ssEl.dataset.freeLayout !== 'true') return null;   // #25 ◑(지디 261217 · f4 L5p) — 다중 = «자유» 프레임 자식 칸·머리 가운데 둘 다 안으로(Figma) · 흐름 프레임 다중 = 옛 거절(L5f · L5f2 지킴 = 옛 섹션 다중 옮기기)
  const list = multi ? layerPanelOrder(multi) : [window.layerDragSrc?._dragTarget];   // #25·#359 지디 ⓐ — 고른 것끼리 원래 레이어 차례(끈 줄 특별 대우 0)
  return list.every((src) => _layerIntoOk(ssEl, src, kidsBox)) ? list : null;
}
function _layerIntoOk(ssEl, src, kidsBox) {
  if (!src?.isConnected || src === ssEl || src.contains(ssEl)) return null;
  if (ssEl.dataset.gridCell === 'true' || ssEl.dataset.layout === 'grid' || window.isFrameGridCell?.(src)) return null;   // C7c merge · 9470 — 칸 줄 놓기는 84 _bindGridCellDrop 가 받고 · 호스트는 칸만 · 칸은 제 그리드 밖으로 안 나감(13249 ⑦)
  if (src.matches('.section-block, .sticker-block, .gradient-block, .overlay-tb') || src.closest('.asset-overlay')) return null;
  if ((src.dataset.x != null && src.dataset.y != null) || src.dataset.overlayBlock === 'true') return null;
  if (!src.matches(`.frame-block, .row, ${window.SECTION_BLOCK_TYPE_SEL}`)) return null;
  if (ssEl.dataset.freeLayout === 'true' && src.parentElement === ssEl && !kidsBox) return null;   // 300 — 자식 칸(줄 사이)이면 «차례 바꾸기»로 받는다 · 머리 가운데는 옛 그대로 거절
  /* 섹션 끝 여백(섹션 층 마지막 gap) — 섹션의 «끝» 자리라 프레임에 들면 섹션 놓기 기준이 사라진다 · 프레임 안 gap 은 넣을 수 있다 */
  if (src.classList.contains('gap-block') && src.parentElement?.matches('.section-inner, .section-merged-part')
      && [...src.parentElement.children].filter(c => c.classList.contains('gap-block')).pop() === src) return null;
  return src;
}
/* zone = 놓는 자리 · box = 자식 칸(있으면 그 안 선 자리 앞에 넣음 · 없으면 끝).
   ★문턱 하나(머리 줄 높이 기준): 위 1/4 · 가운데 1/2 · 아래 1/4 — 가운데(25%<y<75%)만 «안으로» · 위·아래 1/4 는 손 안 대고 바깥 칸(옛 순서 바꾸기 선)으로 버블
   ★300 LAYER-FREE-FRAME-ORDERED-DROP-01(현빈 11505 Figma 레이어 꼴 · 지디 (가) 261130) — 자유 프레임 «자식 칸»(줄 사이)도 흐름처럼 사이 표시선 · 놓으면 그 줄 자리대로 DOM 차례(= 그리는 차례 · 목록 = DOM 차례 그대로)
     이미 그 프레임 자식이면 차례만 바꿈(좌표 무변 · 같은 부모라 left/top 그대로) · 밖에서 오면 옛 받기 몸(66 자리 셈) + 그 차례. 머리 가운데 = 옛 그대로 «안으로»(끝). */
function _bindLayerInto(zone, ssEl, box, mark = zone) {
  const free = () => ssEl.dataset.freeLayout === 'true';
  const inMid = (e) => { const r = zone.getBoundingClientRect(); return e.clientY > r.top + r.height / 4 && e.clientY < r.bottom - r.height / 4; };
  const inZone = (e) => window.layerDragSrc && (box || inMid(e));
  /* 자식 칸 = 그 자리 선(흐름·자유 둘 다) · 머리 가운데 = 머리 줄 «안으로» 테두리 */
  const place = (e) => {
    window.clearLayerIndicators();
    if (!box) { mark.classList.add('layer-drop-into'); return; }
    const ind = document.createElement('div');
    ind.className = 'layer-drop-indicator';
    box.insertBefore(ind, window.getLayerDragAfterItem(box, e.clientY) || null);
  };
  zone.addEventListener('dragover', e => {
    if (!inZone(e) || !_layerIntoSrc(ssEl, !!box)) { mark.classList.remove('layer-drop-into'); return; }   // 리뷰 ❷ 거절·띠 밖 = 막지 않고 바깥(옛 섹션 순서 바꾸기)으로
    e.preventDefault(); e.stopPropagation();
    place(e);
  });
  zone.addEventListener('dragleave', e => { if (!zone.contains(e.relatedTarget)) mark.classList.remove('layer-drop-into'); });
  zone.addEventListener('drop', e => {
    if (!inZone(e)) return;
    const srcs = _layerIntoSrc(ssEl, !!box);
    if (!srcs) { mark.classList.remove('layer-drop-into'); return; }   // 리뷰 ❷ 바깥 처리기가 받는다
    e.preventDefault(); e.stopPropagation();
    let before = null;
    if (box) {
      if (!box.querySelector(':scope > .layer-drop-indicator')) place(e);
      before = box.querySelector(':scope > .layer-drop-indicator')?.nextElementSibling?._dragTarget || null;
      while (before && before.parentElement !== ssEl) before = before.parentElement;   // 줄은 row 안 블럭일 수 있다 → ssEl 직계까지 올림
      if (free()) before = freeDomRef(ssEl, before);   // 306 — 뒤집힌 목록: 아래 줄 «뒤» · 맨 아래 = DOM 맨 앞
    }
    window.clearLayerIndicators();
    window.layerDragSrc = null;
    if (srcs.length > 1) {   // #25 — 여럿: 고른 것 다 그 자리(before 앞)로 · 자유 = 목록 뒤집힘(306)이라 거꾸로 넣어 레이어 줄 차례 그대로 · ⌘Z 한 칸(ai-section-fill.js:453 꼴 — 넣는 동안 pushHistory 잠시 0)
      window.layerMultiDragTargets = null;
      while (before && srcs.includes(before)) before = before.nextElementSibling;   // 기준 줄도 옮기는 것이면 DOM 다음 «안 움직이는» 형제 = 같은 자리(옛 null = 레이어 맨 위로 튐 · 네갭 nit ①)
      if (free() && srcs.every((s) => s.parentElement === ssEl)) {   // #359 — 그 자유 프레임 자식끼리 = 차례만 다 같이(고른 것끼리 원래 쌓임 · 지디 ⓐ) · 넣기 아님 → 이력 «레이어 차례 바꾸기» 한 칸(push-after)
        orderForInsert(srcs, ssEl).forEach((s) => ssEl.insertBefore(s, before));
        window.buildLayerPanel?.(); window.pushHistory?.('레이어 차례 바꾸기');
        return;
      }
      const push = window.pushHistory; push?.('프레임에 넣기');
      window.pushHistory = () => {};
      try { for (const src of orderForInsert(srcs, ssEl)) { if (free() && src.parentElement === ssEl) ssEl.insertBefore(src, before); else ssEl._acceptIntoFrame(src, before); } }
      finally { window.pushHistory = push; }
      window.buildLayerPanel?.();
      push?.('프레임에 넣기');
      return;
    }
    const src = srcs[0];
    if (free() && src.parentElement === ssEl) {   // 300 — 차례만(좌표 무변)
      if (before === src || src.nextElementSibling === before) return;   // 제자리
      ssEl.insertBefore(src, before);
      window.buildLayerPanel?.();
      window.pushHistory?.('레이어 차례 바꾸기');   // 레이어 놓기 갈래들과 같은 꼴(바꾼 «뒤» 한 번 = ⌘Z 한 칸)
      return;
    }
    ssEl._acceptIntoFrame(src, before);   // 기록(넣기 전·뒤)은 받기 쪽이 한다(리뷰 ❸ · 두 길 같게) · 자유면 받기 몸이 before 차례로(300)
  });
}

function makeLayerFrameItem(ssEl, sec, appendRowFn, depth = 1) {
  const wrapper = document.createElement('div');
  wrapper.className = 'layer-item';
  wrapper._dragTarget = ssEl;
  wrapper._selUnit = (_isShapeFrameEl(ssEl) && ssEl.querySelector(':scope > .shape-block')) || ssEl;

  // 직접 자식에 shape-block이 있으면 Shape 타입으로 표시 (하위 트리 전체 탐색 금지)
  const innerShapeBlock = ssEl.querySelector(':scope > .shape-block');
  const shapeType = innerShapeBlock ? (innerShapeBlock.dataset.shapeType || 'rectangle') : null;
  const shapeKey  = shapeType ? `shape-${shapeType}` : null;
  const shapeTypeLbls = { 'shape-rectangle':'Shape', 'shape-ellipse':'Shape', 'shape-line':'Shape', 'shape-arrow':'Shape', 'shape-polygon':'Shape', 'shape-star':'Shape' };

  // 그룹 감지 (data-group) — 최우선. 레이어패널에 "Group"으로 표시
  const isGroup = ssEl.dataset.group === 'true';
  const GROUP_ICON = `<svg class="layer-item-icon" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.3"><rect x="2" y="2" width="5" height="5" rx="1"/><rect x="9" y="2" width="5" height="5" rx="1"/><rect x="2" y="9" width="5" height="5" rx="1"/><rect x="9" y="9" width="5" height="5" rx="1"/></svg>`;
  // Banner preset 감지 (frame-block 변형) — shape보다 우선
  const isBanner = !!ssEl.dataset.bannerPreset;
  const BANNER_ICON = `<svg class="layer-item-icon" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4"><rect x="2" y="4" width="12" height="8" rx="1.5"/><line x1="2" y1="7.5" x2="9" y2="7.5"/></svg>`;

  /* 버즈(1012t1Z5) — 버즈 표식(data-buzz) 프레임은 「Buzz」 이름 + 전용 아이콘. 그룹 · 배너 다음, 도형 · 보통 프레임 앞. */
  const isBuzz = isBuzzFrame(ssEl);

  const iconHtml  = isGroup
    ? GROUP_ICON
    : (isBanner
      ? BANNER_ICON
      : isBuzz
      ? buzzIconSvg({ cls: 'layer-item-icon' })
      : (shapeKey && layerIcons[shapeKey]
        ? layerIcons[shapeKey]
        : `<svg class="layer-item-icon" viewBox="1.5 1.5 13 13" fill="none"><path fill="currentColor" fill-rule="evenodd" d="M5.5 3a.5.5 0 0 1 .5.5V5h4V3.5a.5.5 0 0 1 1 0V5h1.5a.5.5 0 0 1 0 1H11v4h1.5a.5.5 0 0 1 0 1H11v1.5a.5.5 0 0 1-1 0V11H6v1.5a.5.5 0 0 1-1 0V11H3.5a.5.5 0 0 1 0-1H5V6H3.5a.5.5 0 0 1 0-1H5V3.5a.5.5 0 0 1 .5-.5m4.5 7V6H6v4z" clip-rule="evenodd"/></svg>`));
  const _cdl = window.cardListHostOf?.(ssEl);   // 0.9.16 카드 목록 — 호스트 Cards · 칸 Card(js/blocks/cardlist-block.js)
  const typeLabel = _cdl ? (_cdl === ssEl ? 'Cards' : 'Card') : isGroup ? 'Group' : (isBanner ? 'Banner' : isBuzz ? 'Buzz' : (shapeKey ? (shapeTypeLbls[shapeKey] || 'Shape') : 'Frame'));
  const defaultName = ssEl.dataset.gridCell === 'true' && window.frameGridCellLabel ? window.frameGridCellLabel(ssEl)   // 지디 99 ⓑ — 칸 = 지금 자리 이름(A•1)
    : isGroup ? (ssEl.dataset.name || 'Group') : (isBanner ? 'Banner' : isBuzz ? 'Buzz' : (shapeKey ? (shapeTypeLbls[shapeKey] || 'Shape') : 'Frame'));
  const name = (ssEl.dataset.gridCell === 'true' && window.frameGridCellDisplayName ? window.frameGridCellDisplayName(ssEl) : ssEl.dataset.layerName) || defaultName;   // 12800 — 새 그리드 칸 = 보일 때만 A•1(자동 이름 꼴일 때 · data-layer-name 무변)

  wrapper.innerHTML = `${iconHtml}<span class="layer-item-name"></span><span class="layer-item-type">${typeLabel}</span>`;
  wrapper.querySelector('.layer-item-name').textContent = name;   // ★이름은 글자로 (T-049)
  wrapper.prepend(makeIndents(depth));
  addLayerRename(wrapper.querySelector('.layer-item-name'), ssEl, defaultName, 'layerName');

  // a11y(N8): 키보드 포커스/활성화
  wrapper.tabIndex = 0;
  wrapper.setAttribute('role', 'button');
  wrapper.setAttribute('aria-label', `${name} ${typeLabel}`);
  wrapper.addEventListener('keydown', e => _rowKey(e, wrapper, ssEl));
  wrapper.setAttribute('draggable', 'true');
  wrapper.addEventListener('click', e => {
    if (e.target.classList.contains('editing')) return;
    /* ★보조키는 «다중선택» — 블록 줄(makeLayerBlockItem)과 같은 자리로 보낸다 (2026-09-21 T-091).
       예전엔 프레임 줄만 ⇧/⌘ 를 «안 보고» deselectAll 로 시작해서, 레이어패널에서
       글자를 고른 뒤 그룹 줄을 ⇧클릭하면 먼저 고른 것이 풀렸다(실측).
       ⇒ 판정은 캔버스와 같은 toggleBlockSelect 가 한다(⇧ = ⌘ = 넣고 빼기 · 현빈 7042 피그마식). */
    /* ★175행 LAYER-MULTISELECT-COUNT-WRONG-01 — 도형 줄의 보조키는 «도형»을 넣고 뺀다(맨클릭 selectShapeBlock · 캔버스 ⇧/⌘ bindBlock 과 같은 단위 = shape-block).
       옛: 래퍼(frame-block)만 켜져 도형 다중 패널이 그 도형을 안 셌다(셋 골라도 맨클릭한 하나만 · 탐침 88fabf442) */
    if (_rowPick(e, (_isShapeFrameEl(ssEl) && ssEl.querySelector(':scope > .shape-block')) || ssEl, sec)) return;
    // ★0919 QA(A안): 도형 줄 = 도형 선택 → 도형 속성. 래퍼 프레임 속성(Border·Layout…)을 열면
    //   Border 슬라이더가 도형 선과 별개로 래퍼에 테두리를 만들었다(«프레임처럼» 편집되는 마지막 경로).
    if (_isShapeFrameEl(ssEl) && typeof window.selectShapeBlock === 'function') {
      const sb = ssEl.querySelector(':scope > .shape-block');
      if (sb && window.selectShapeBlock(sb)) {
        document.querySelectorAll('.layer-item.active').forEach(g => g.classList.remove('active'));
        wrapper.classList.add('active');
        return;
      }
    }
    window.deselectAll?.();
    const parentSec = ssEl.closest('.section-block');
    if (parentSec) { parentSec.classList.add('selected'); window.syncLayerActive?.(parentSec); }
    ssEl.classList.add('selected');
    window._activeFrame = ssEl;
    document.querySelectorAll('.layer-item.active').forEach(g => g.classList.remove('active'));
    wrapper.classList.add('active');
    window.highlightBlock?.(ssEl, wrapper);
    _scrollCanvasToBlock(ssEl);
    window.showFrameProperties?.(ssEl);
    const isShapeFrame = _isShapeFrameEl(ssEl);
    if (!isShapeFrame) window.showFrameHandles?.(ssEl);
  });
  wrapper.addEventListener('dragstart', e => {
    e.stopPropagation();
    if (ssEl.dataset.gridCell === 'true' && window.frameGridHasMerges?.(ssEl.parentElement)) { e.preventDefault(); return; }   // 13141 100 — 칸 줄 끌기 = 자리 다시 채움 · 합친 칸 그리드만 막음(옛 P2a H2 = 늘 막음)
    window.layerDragSrc = wrapper;
    _armLayerMultiDrag(wrapper);   // #359 — 프레임 줄도 고른 것 다 같이(옛: 목록 안 만듦 = 늘 혼자)
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', '');
    requestAnimationFrame(() => wrapper.classList.add('layer-dragging'));
  });
  wrapper.addEventListener('dragend', () => {
    wrapper.classList.remove('layer-dragging');
    window.clearLayerIndicators?.();
    window.layerDragSrc = null;
    window.layerMultiDragTargets = null;
  });
  ssEl._layerItem = wrapper;
  ssEl._layerDepth = depth;   // P1.5 ㉯ refreshLayerFrames — 같은 깊이로 다시 짓기

  const ssChildren = document.createElement('div');
  ssChildren.className = 'layer-row-children';

  /* P1.5 ⑵-b(현빈 261124 14:42 A) — 그리드 호스트·칸은 «접힌 채 시작 · 접힌 건 안 그림». 펼친 적 있거나(_layerGroupExpanded) 고른 것이
     그 안에 있으면 지금처럼 다 그린다. 아니면 자식 줄을 만들지 않고 쉐브론으로 펼칠 때 그린다(S8 레이어 항목 708 → 1).
     옛 그리드 블럭은 글자 줄이 레이어에 안 올라왔다 — 그 «가벼운 레이어»를 접힘으로 되찾는다. */
  const _gridFold = (ssEl.dataset.layout === 'grid' || ssEl.dataset.gridCell === 'true')
    && !(ssEl.id && window._layerGroupExpanded?.(ssEl.id))
    && !(ssEl.querySelector('.selected') || (window._activeFrame && window._activeFrame !== ssEl && ssEl.contains(window._activeFrame)));
  const _lazyKids = _gridFold && [...ssEl.children].some((k) => !k.matches('.fg-lines, .sec-bg-clip'));
  if (!_gridFold) appendFlowChildrenToLayer(ssEl, ssChildren, sec, appendRowFn, depth + 1);   // 펼침 «기억»은 실제 고르기(highlightBlock → _revealGridAncestors)만 한다

  // shape-only frame이 아니고 자식이 있으면 chevron + group 구조로 반환
  // ★도형 래퍼는 «그냥 도형» — 자식 수와 무관하게 쉐브론 없는 단일 행(0918 A안, SSOT 직속 판정).
  //   (로드 정규화가 래퍼 안 침입 블록을 꺼내므로 여기서 숨겨지는 실제 자식은 없다)
  const isShapeOnly = _isShapeFrameEl(ssEl);

  if (!isShapeOnly && (ssChildren.children.length > 0 || _lazyKids)) {
    const group = document.createElement('div');
    group.className = 'layer-row-group';
    group.dataset.type = 'frame';
    group._dragTarget = ssEl;
    ssEl._layerGroup = group;
    if (_lazyKids) {
      group.classList.add('collapsed');
      group._lazyFill = () => {   // 펼칠 때 한 번 — 그 자리의 자식 줄만 그린다(a11y 는 다시 그리기 꼬리와 같은 꼴)
        appendFlowChildrenToLayer(ssEl, ssChildren, sec, appendRowFn, depth + 1);
        ssChildren.querySelectorAll('.layer-item, .layer-row-header').forEach((row) => {
          if (row.getAttribute('role')) return;
          row.tabIndex = 0; row.setAttribute('role', 'button');
          row.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); row.click(); } });
        });
      };
    }

    const header = document.createElement('div');
    header.className = 'layer-row-header';

    // innerHTML로 파싱해야 SVG 네임스페이스가 올바르게 설정됨
    header.innerHTML = `
      <svg class="layer-chevron" viewBox="0 0 12 12" fill="currentColor"><path d="M2 4l4 4 4-4"/></svg>
      ${iconHtml}
      <span class="layer-item-name"></span>
      <span class="layer-item-type">${typeLabel}</span>`;
    header.querySelector('.layer-item-name').textContent = name;   // ★이름은 글자로 (T-049)
    header.prepend(makeIndents(depth));
    addLayerRename(header.querySelector('.layer-item-name'), ssEl, defaultName, 'layerName');
    header.querySelector('.layer-chevron').addEventListener('click', e => {
      e.stopPropagation();
      group.classList.toggle('collapsed');
      if (!group.classList.contains('collapsed') && group._lazyFill) { const f = group._lazyFill; group._lazyFill = null; f(); }   // P1.5 ⑵-b
      window._layerGroupRemember?.(ssEl.id, !group.classList.contains('collapsed'));   // 레드팀 F6 — 꺾쇠 펼침 기억(놓기 뒤 다시 그려도 펼친 채)
      if (e.altKey && window.frameGridCreateOk?.()) window._layerFoldDeep?.(group, !group.classList.contains('collapsed'));   // 13249 ④ · 경6 = 0.9.14 관리자만(새 그리드 문 술어)
    });
    header.setAttribute('draggable', 'true');
    header.tabIndex = 0;   // a11y(N8) — 자식 있는 프레임·그룹 줄도 다른 줄처럼 초점·Enter(리뷰2 ①)
    header.setAttribute('role', 'button');
    header.addEventListener('keydown', e => _rowKey(e, header, ssEl));
    header._selUnit = ssEl;
    header.addEventListener('click', e => {
      if (e.target.closest('.layer-chevron')) return;
      if (e.target.classList.contains('editing')) return;
      /* ★보조키 = 다중선택 (2026-09-21 T-091) — 위 wrapper 갈래와 같은 이유·같은 자리.
         자식이 있는 프레임은 이 header 가 그 프레임의 줄이다(ssEl._layerItem = header). */
      if (_rowPick(e, ssEl, sec)) return;
      window.deselectAll?.();
      const parentSec = ssEl.closest('.section-block');
      if (parentSec) { parentSec.classList.add('selected'); window.syncLayerActive?.(parentSec); }
      ssEl.classList.add('selected');
      window._activeFrame = ssEl;
      document.querySelectorAll('.layer-row-header.active').forEach(h => h.classList.remove('active'));
      header.classList.add('active');
      window.highlightBlock?.(ssEl, header);
      _scrollCanvasToBlock(ssEl);
      window.showFrameProperties?.(ssEl);
      const _isShapeFrame = _isShapeFrameEl(ssEl);
      if (!_isShapeFrame) window.showFrameHandles?.(ssEl);
    });
    header.addEventListener('dragstart', e => {
      e.stopPropagation();
      if (ssEl.dataset.gridCell === 'true' && window.frameGridHasMerges?.(ssEl.parentElement)) { e.preventDefault(); return; }   // 13141 100(위와 같은 까닭)
      window.layerDragSrc = group;
      _armLayerMultiDrag(header);   // #359 — 자식 있는 프레임·그룹 머리 줄도 같은 한 벌
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', '');
      requestAnimationFrame(() => group.classList.add('layer-dragging'));
    });
    header.addEventListener('dragend', () => {
      group.classList.remove('layer-dragging');
      window.clearLayerIndicators?.();
      window.layerDragSrc = null;
      window.layerMultiDragTargets = null;
    });

    group.appendChild(header);
    group.appendChild(ssChildren);
    if (!isGroup) { _bindLayerInto(header, ssEl, null); _bindLayerInto(ssChildren, ssEl, ssChildren, header); }
    else bindGroupLayerDrop(ssEl, ssChildren, header);   // 174행 — 그룹 머리 가운데 1/2 = 그룹 안 끝(받기 몸 = 자식 칸과 같은 bindGroupLayerDrop)

    ssEl._layerItem = header;
    if (ssEl.dataset.gridCell === 'true') _bindGridCellDrop(ssEl, header, ssChildren);   // 84
    return group;
  }

  if (ssEl.dataset.gridCell === 'true') _bindGridCellDrop(ssEl, wrapper, null);   // 84 — 빈 칸 줄
  if (!isGroup && !isShapeOnly) _bindLayerInto(wrapper, ssEl, null);   // 빈 프레임 줄 = 머리 가운데(C7c 66행 · 칸·그리드 호스트는 _layerIntoSrc 가 거절 → 84 칸 줄 놓기가 받음)
  return wrapper;
}

/* ★리뷰2 261126(지디 76) ① — 레이어 줄 Enter: 그 줄 블럭이 이미 골라졌거나 ⇧Enter 면 줄이 손 안 대고 캔버스 Enter 길(editor.js — 자식/부모 고르기 · 글자 편집)로 넘긴다.
   안 그러면 줄이 preventDefault + 다시 고르기를 해서 Enter 한 겹 내려가기·⇧Enter 부모가 레이어 초점에선 아예 안 됐다. Space·안 골라진 줄 Enter = 옛 그대로(그 줄 고르기). */
/* ★295 LAYER-SHIFT-RANGE(현빈 11505 «Figma·스프레드시트 기준» · 지디 261130) — 레이어 = Figma 레이어 꼴:
   ⌘/Ctrl = 하나씩 넣고 빼기 · ⇧ = 기준(마지막 홑클릭 줄)부터 그 줄까지 «보이는» 줄 전부(접힌 줄 속은 안 보이니 안 든다 · 섹션 넘어도 화면 차례대로).
   새 ⇧ 는 앞 ⇧ 범위를 걷고 다시 잡는다(줄이기) · ⌘ 로 넣은 것은 둔다(스프레드시트 꼴). 범위 안 부모와 그 자식이 같이 보이면 부모만.
   캔버스 ⇧ 는 무변(toggleBlockSelect = 넣고 빼기). 줄은 다시 그려지니 기준은 줄이 아니라 단위(블럭)로 쥔다. */
let _rowRange = [], _rowRangeOf = null;
function _rowPick(e, unit, sec) {
  const tog = (u) => window.toggleBlockSelect?.(u, u.closest('.section-block') || sec);
  if (!(e.metaKey || e.ctrlKey || e.shiftKey)) { window.setBlockAnchor?.(unit); _rowRange = []; return false; }
  if (e.metaKey || e.ctrlKey) { tog(unit); return true; }
  /* ★295 곁 8(미카사 31판 · 지디 261130) — 기준 = 마지막 홑 고름(캔버스든 레이어든 · setBlockAnchor → window._selAnchor). 캔버스 고름은 줄 단위와 다를 수 있다
     (글 ↔ 글 프레임 · 도형 ↔ 래퍼) ⇒ 같은 단위 줄 → 그걸 품은 가장 깊은 줄 → 그 안의 첫 줄 차례로 찾는다. 기준이 바뀌면 앞 ⇧ 범위는 잊는다. */
  const anchor = window._selAnchor?.isConnected ? window._selAnchor : null;
  if (anchor !== _rowRangeOf) { _rowRange = []; _rowRangeOf = anchor; }
  const rows = [...document.querySelectorAll('#layer-panel-body *')].filter((r) => r._selUnit?.isConnected && r.getClientRects().length);
  let ia = anchor ? rows.findIndex((r) => r._selUnit === anchor) : -1;
  if (ia < 0 && anchor) ia = rows.map((r) => r._selUnit.contains(anchor)).lastIndexOf(true);
  if (ia < 0 && anchor) ia = rows.findIndex((r) => anchor.contains(r._selUnit));
  const ib = rows.findIndex((r) => r._selUnit === unit);
  if (ia < 0 || ib < 0) { tog(unit); window.setBlockAnchor?.(unit); _rowRange = []; _rowRangeOf = unit; return true; }   // 기준 없음 = 그 줄 하나(Figma)
  const span = [...new Set(rows.slice(Math.min(ia, ib), Math.max(ia, ib) + 1).map((r) => r._selUnit))];
  const keep = span.filter((u) => !span.some((o) => o !== u && o.contains(u)));
  keep.forEach((u) => { if (!u.classList.contains('selected')) tog(u); });   // 넣기 먼저 — 빼기 먼저면 선택 0 을 지나 패널이 닫힌다
  _rowRange.forEach((u) => { if (!keep.includes(u) && u.isConnected && u.classList.contains('selected')) tog(u); });
  _rowRange = keep;
  return true;
}

function _rowKey(e, row, el) {
  if (e.key !== 'Enter' && e.key !== ' ') return;
  if (e.isComposing) return;
  /* 골라짐 = 그 블럭 자신 · 옛 그룹(group-selected) · 래퍼 안 직속(글자 래퍼 = 글자 · 도형 래퍼 = 도형). 안 골라진 줄의 ⇧Enter 도 옛 그대로 «그 줄 먼저»(리뷰3 C) */
  if (e.key === 'Enter' && el && (el.classList?.contains('selected') || el.classList?.contains('group-selected') || el.querySelector?.(':scope > .selected'))) return;
  e.preventDefault(); row.click();
}
window.layerRowKey = _rowKey;   // layer-panel.js 의 «역할 없는 줄» 후처리도 같은 한 벌(리뷰3 D)
/* t13B-03 R3(현빈 261125 «레이어 패널: 그룹 안 순서 바꾸기 · 안으로 넣기») — 그룹 자식 목록에 놓으면 그 그룹 «안» 그 자리(쌓기 순서 = DOM 순서 · 레이어 순서와 같다).
   피그마식: 끌어서 그룹을 떠나는 길은 레이어 패널뿐이고(캔버스 끌기는 block-drag.js 가 막는다), 들어오는 것도 여기서. 화면 자리는 그대로(좌표를 그룹 안쪽 원점으로 바꾼다) · 상자는 자식을 따라 늘어난다(R1 · growGroupToFitChildren).
   ⛔다른 섹션 것·그룹 자신·그 조상·오버레이 줄은 안 받는다(그땐 섹션 목록 처리기로 안 넘기고 그냥 무시 — 놓을 자리가 그룹 안이었으니).
   shortcut: 회전·뒤집힌 조상 안에선 화면 자리가 어긋난다(_placeInFreeFrame 과 같은 한계) — 문제로 오면 measureLocalBasis 로. */
function bindGroupLayerDrop(groupEl, list, head = null) {
  let raf = null;
  const placeLine = (y) => {
    window.clearLayerIndicators?.();
    const after = window.getLayerDragAfterItem?.(list, y);
    const ind = document.createElement('div');
    ind.className = 'layer-drop-indicator';
    if (after) list.insertBefore(ind, after); else list.appendChild(ind);
  };
  const ok = (el) => el && el.id && el !== groupEl && !el.contains(groupEl) && el.closest('.section-block') === groupEl.closest('.section-block')
    && !el.closest('.asset-overlay') && el.dataset.overlayBlock !== 'true';
  list.addEventListener('dragover', (e) => {
    if (!ok(window.layerDragSrc?._dragTarget)) return;   // 못 받는 것은 섹션 목록 처리기 몫(옛 길)
    e.preventDefault(); e.stopPropagation();
    if (raf) return;
    const y = e.clientY;
    raf = requestAnimationFrame(() => { raf = null; placeLine(y); });
  });
  list.addEventListener('drop', (e) => {
    const src = window.layerDragSrc?._dragTarget;
    if (!ok(src)) return;
    e.preventDefault(); e.stopPropagation();
    if (raf) { cancelAnimationFrame(raf); raf = null; }
    if (!list.querySelector(':scope > .layer-drop-indicator')) placeLine(e.clientY);
    let rowT = list.querySelector(':scope > .layer-drop-indicator')?.nextElementSibling?._dragTarget || null;
    while (rowT && rowT.parentElement && rowT.parentElement !== groupEl) rowT = rowT.parentElement;
    accept(src, freeDomRef(groupEl, rowT));   // 306 — 그룹 = 자유 층 · 뒤집힌 목록
  });
  /* ★174행 LAYER-GROUP-ROW-DROP-NO-INTO-01 — Group 머리 줄도 프레임 머리 줄과 같은 문턱(66행 _bindLayerInto): 가운데 1/2 = 그룹 «안» 맨 끝(테두리 표시) · 위·아래 1/4 = 손 안 대고 바깥 칸(옛 순서 바꾸기)으로 버블.
     옛: 그룹 머리엔 받는 처리기가 없어 놓으면 바깥(부모 프레임 R 또는 섹션)으로 갔다 */
  if (head) {
    const inMid = (e) => { const r = head.getBoundingClientRect(); return e.clientY > r.top + r.height / 4 && e.clientY < r.bottom - r.height / 4; };
    head.addEventListener('dragover', (e) => {
      if (!inMid(e) || !ok(window.layerDragSrc?._dragTarget)) { head.classList.remove('layer-drop-into'); return; }
      e.preventDefault(); e.stopPropagation();
      window.clearLayerIndicators?.(); head.classList.add('layer-drop-into');
    });
    head.addEventListener('dragleave', (e) => { if (!head.contains(e.relatedTarget)) head.classList.remove('layer-drop-into'); });
    head.addEventListener('drop', (e) => {
      const src = window.layerDragSrc?._dragTarget;
      if (!inMid(e) || !ok(src)) return;
      e.preventDefault(); e.stopPropagation();
      accept(src, null);
    });
  }
  function accept(src, ref) {
    const multi = window.layerMultiDragTargets?.length > 1 ? window.layerMultiDragTargets.filter(ok) : null;
    const els = orderForInsert((multi?.length ? multi : [src]).filter((el, _i, a) => !a.some((o) => o !== el && o.contains(el))), groupEl);   // 리뷰2 ④ 조상째 · 306 보이던 줄 차례 지킴
    const sc = parseFloat(document.getElementById('canvas-scaler')?.style.transform?.match(/scale\(([^)]+)\)/)?.[1] || 1);
    /* ★리뷰 261126(지디 76) ② — 옮기기 «전»에 전부 잰다(앞 것을 옮기면 뒤 흐름 블럭이 그 높이만큼 올라와 어긋났다). 중심으로 잰다 — 회전 블럭은 rect 가 회전 상자다(⌘G block-factory _bleedBox 와 같은 뜻). */
    const pre = new Map(els.map((el) => { const r = el.getBoundingClientRect(); return [el, { cx: r.left + r.width / 2, cy: r.top + r.height / 2, w: el.offsetWidth, h: el.offsetHeight, inside: el.parentElement === groupEl, abs: getComputedStyle(el).position === 'absolute' }]; }));
    els.forEach((el) => { if (ref && ref !== el && ref.parentElement === groupEl) groupEl.insertBefore(el, ref); else if (ref !== el) groupEl.appendChild(el); });
    const gr = groupEl.getBoundingClientRect();
    els.forEach((el) => {
      const m = pre.get(el);
      if (m.inside) return;   // 안에서 순서만 — 좌표 그대로
      const left = Math.round((m.cx - gr.left) / sc - groupEl.clientLeft - m.w / 2), top = Math.round((m.cy - gr.top) / sc - groupEl.clientTop - m.h / 2);
      /* ① 자리 정본이 dataset.x/y 인 떠 있는 블럭(스티커·그라데이션·줌)은 정본째 민다 — style 만 바꾸면 다음 렌더·⌘Z·열기에 옛 자리로 튄다(⌘G block-factory _shiftXY 와 같은 규칙) */
      if (el.dataset.x != null && el.dataset.y != null) {
        const dx = left - (parseFloat(el.style.left) || 0), dy = top - (parseFloat(el.style.top) || 0);
        if (el.classList.contains('sticker-block') && window._translateSticker) window._translateSticker(el, dx, dy);
        else {
          el.dataset.x = String((parseFloat(el.dataset.x) || 0) + dx); el.dataset.y = String((parseFloat(el.dataset.y) || 0) + dy);
          el.style.left = left + 'px'; el.style.top = top + 'px';
          if (el.classList.contains('zoom-block')) window.renderZoomBlock?.(el);
        }
        return;
      }
      el.style.position = 'absolute'; el.style.left = left + 'px'; el.style.top = top + 'px';
      el.dataset.offsetX = String(left); el.dataset.offsetY = String(top);
      if (m.abs) return;
      /* ③ 흐름 → 좌표: 보이던 폭을 style·dataset 둘 다에(dataset '100%' 가 남으면 ⌘Z·열기 뒤 부푼다) · 흐름 마진(가운데 auto·패딩 제외 음수·회전 보정)은 좌표가 이미 담았으니 걷는다 · translate 도 left/top 이 담았다 */
      if (el.offsetWidth !== m.w || el.dataset.width != null) { el.style.width = m.w + 'px'; el.style.maxWidth = 'none'; if (el.dataset.width != null) el.dataset.width = String(m.w); }   // max-width:100% 면 그룹 폭에 잘린다 — 그룹이 자식을 따라 늘어난다(R1)
      el.style.marginLeft = '0'; el.style.marginRight = '0';   // 흐름 가로 마진(가운데 auto·패딩 제외 음수) — 좌표가 보이는 상자로 이미 담았다
      if (el.dataset.rotMarginY == null) el.style.removeProperty('margin-top');   // 리뷰3 A — 흐름 위 마진(⌘G 흐름 그룹의 −dy 등)도 top 이 담았다 · 회전 보정분은 아래 applyFrameRotationMargin 이 걷는다 · 아래 마진(반사 rfMarginY)은 남긴다(리뷰2 ③)
      if (el.style.transform) el.style.transform = el.style.transform.replace(/translate\([^)]*\)\s*/g, '').trim();
      delete el.dataset.translateX; delete el.dataset.translateY;
      window.applyFrameRotationMargin?.(el);   // absolute 면 rotMarginY 를 걷는다(frame-geometry)
      window.rebirthFlowUnit?.(el);   // 끌기 처리기는 묶일 때의 position 으로 갈린다(section-drag.js rebirthFlowUnit 머리말) — 흐름 → 좌표도 다시 묶는다
    });
    els.forEach((el) => { const live = document.getElementById(el.id) || el; growGroupToFitChildren(live); window.__gdTextTone?.syncFrameTextTone?.(live); });   // rebirth 가 el 을 사본으로 갈았다 → 산 쪽   // 0.9.14 278 ③ — 칠 그룹 안팎 = 문 ⓑ · pushHistory «앞»
    window.clearLayerIndicators?.();
    window.buildLayerPanel?.();
    window.pushHistory?.('레이어 그룹 안으로');
    window.triggerAutoSave?.();
    window.layerDragSrc = null;
    window.layerMultiDragTargets = null;
  }
}

export {
  makeIndents,
  layerIcons,
  addLayerRename,
  makeLayerBlockItem,
  makeLayerGroupItem,
  makeLayerFrameItem,
  makeLayerAssetItem,
  makeLayerGridItem,
  makeLayerRowGroup,
  appendFlowChildrenToLayer,
};

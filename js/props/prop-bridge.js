import { propPanel, state } from '../globals.js';
import { blockHeaderHTML } from './_helpers.js';
import { renderPanel, sec, compTabInScope } from './_panel-frame.js';
import { wireFloatToggle, wireFloatPosition, posElOf, isFloat } from '../overlay-float.js';   // 234 IAL 모든 블럭(현빈 00:57 · prop-cert 꼴)
import { positionSectionHTML, positionHeadToolsHTML } from './_position-section.js';   // 표준 Position 절(시트 222) — 234 IAL 머리 = positionHeadToolsHTML ialId(prop-cert 꼴)
import { colorFieldHTML, wireColorField, parseAlphaFromColor } from './color-picker.js';
import { fillSectionHTML, fillHeadToolsHTML, wireFillSection, fillLast, fillHiddenOf, setFillHiddenKey } from './_fill-section.js';
import { layoutSizeRowHTML, layoutSlotNumberHTML, wireLayoutSection } from './_layout-section.js';   // 표준 Layout(L2 · C1)
import { appearanceSectionHTML, appearanceHeadToolsHTML, wireAppearanceSection } from './_appearance-section.js';   // 표준 Appearance(A4 Opacity)

// 브릿지(V 커버) 블록 프로퍼티 — 색상 + 꼬리(V홈) 모양(너비/깊이/곡률 슬라이더) + 블록 높이. 공용 prop 클래스 재사용.
// 모양 파라미터는 data-bridge-width/depth/arc/height 에 저장(직렬화) → renderBridgeBlock이 path/높이 재생성.
// arc(곡률, 부호 -200~+100): 0=직선 V(뾰족), +밖으로 볼록(꼭지점 지나는 호→+100 아치), −안으로 오목(개구부 풀폭 유지·사이드만 안으로 휨, 꼭지점 뾰족, -200까지 더 깊게). (현빈 요청)
//   슬라이더 양방향으로 연속 조절, 프리셋 제거(중복).

export function showBridgeProperties(block) {
  const color  = block.dataset.bridgeColor || '#cccccc';
  const alpha  = parseAlphaFromColor(color);
  // 초기 표시값: 손상/범위초과 저장값도 슬라이더 범위로 클램프(코덱스 Q7). 기본값은 renderBridgeBlock과 일치(arc 0).
  const clamp = (v, lo, hi, dflt) => { const n = parseFloat(v); return Number.isFinite(n) ? Math.max(lo, Math.min(hi, n)) : dflt; };
  const width  = clamp(block.dataset.bridgeWidth,  30, 860, 120);
  const depth  = clamp(block.dataset.bridgeDepth,   8,  90,  88);
  const arc    = clamp(block.dataset.bridgeArc,  -200, 100,   0);
  const height = clamp(block.dataset.bridgeHeight, 20, 300,  90);
  // t13C-02 모양: V(지금) · 둥근 물결 · 뾰족 물결 — 없는 키 = V(옛 저장본) · 물결 손잡이 기본값 = block-factory BRIDGE_WAVE_DEFAULTS 한 벌
  const shape = block.dataset.bridgeShape === 'round' || block.dataset.bridgeShape === 'sharp' ? block.dataset.bridgeShape : 'v';
  const WD = (window.BRIDGE_WAVE_DEFAULTS || {})[shape] || { amp: 30, count: 3 };
  const wAmp = clamp(block.dataset.bridgeWaveAmp, 4, 80, WD.amp);
  const wCount = clamp(block.dataset.bridgeWaveCount, 1, 24, WD.count);
  const wPhase = block.dataset.bridgeWavePhase === 'trough' ? 'trough' : 'crest';

  renderPanel(block, {
    header: blockHeaderHTML({
      icon: `          <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="#888" stroke-width="1.3"><path d="M1 4 H4.5 Q5.2 4 6 7 Q6.8 4 7.5 4 H11"/></svg>`,
      name: block.dataset.layerName,
      defaultName: 'Bridge',
      crumb: window.getBlockBreadcrumb(block),
      id: block.id,
    }),
    sections: [
      sec('fill', fillSectionHTML({ prefix: 'brg-fill', hiddenWhy: '', hidden: fillHiddenOf(block), on: color !== 'transparent', colorHtml: colorFieldHTML({ idPrefix: 'brg', hex: color, alpha }), std: compTabInScope(block) }),   // F6-e — 깃발 f6 켜면 data-std-form(그라디언트 꼴)
        { headTools: fillHeadToolsHTML({ prefix: 'brg-fill', on: color !== 'transparent', std: compTabInScope(block) }) }),   // 표준 Fill F2 — 없음 = bridgeColor 'transparent'(svg path fill 그대로 받음)
      /* ★표준 Layout L2(현빈 261124 L-4) — 옛 brg-h-slider 걷음 · 숫자 칸 id·범위 무변 · H 만 = 한 칸(one) · 아이콘 ↕(one.icon h) */
      sec('size', layoutSizeRowHTML({ prefix: 'brg', one: { id: 'brg-h-number', label: 'Height', icon: 'h', min: 20, max: 300, value: height } })),
      sec('appearance', appearanceSectionHTML({ prefix: 'brg', op: { value: window.readBlockOpacity?.(block) ?? 100 }, std366: compTabInScope(block) }), { fold: compTabInScope(block) ? 'open' : undefined, headTools: appearanceHeadToolsHTML({ prefix: 'brg' }) }),   // 0.9.14 F6-e — 깃발 f6 켜면 Design 표준 한 줄·접기 · 끄면 옛 바이트   // A4 Opacity 만(모서리 없음)
      // 옛 제목 「꼬리 (V홈)」 — 절 제목 규칙(영어 Title Case · 괄호 금지)으로 «Tail». V홈 모양 세 손잡이(너비·깊이·곡률)
      sec('special', `
      <div class="prop-row">
        <span class="prop-label">모양</span>
        <select class="prop-select" id="brg-shape" style="flex:1">
          <option value="v"${shape === 'v' ? ' selected' : ''}>V</option>
          <option value="round"${shape === 'round' ? ' selected' : ''}>${window.dstdApply?.FAMILY?.shape ? 'Round wave' : '둥근 물결'}</option>
          <option value="sharp"${shape === 'sharp' ? ' selected' : ''}>${window.dstdApply?.FAMILY?.shape ? 'Sharp wave' : '뾰족 물결'}</option>
        </select>
      </div>` + (shape !== 'v' ? `
      ${layoutSlotNumberHTML({ id: 'brg-wa-number', label: '높이', value: wAmp, min: 4, max: 80, step: 1 })}
      ${layoutSlotNumberHTML({ id: 'brg-wn-number', label: '반복', value: wCount, min: 1, max: 24, step: 1 })}
      <div class="prop-row">
        <span class="prop-label">방향</span>
        <select class="prop-select" id="brg-wp" style="flex:1">
          <option value="crest"${wPhase === 'crest' ? ' selected' : ''}>마루로 시작</option>
          <option value="trough"${wPhase === 'trough' ? ' selected' : ''}>골로 시작</option>
        </select>
      </div>` : `
      ${layoutSlotNumberHTML({ id: 'brg-w-number', label: !!window.dstdApply?.FAMILY?.shape ? 'Width' : '너비', value: width, min: 30, max: 860, step: 2 })}
      ${layoutSlotNumberHTML({ id: 'brg-d-number', label: !!window.dstdApply?.FAMILY?.shape ? 'Depth' : '깊이', value: depth, min: 8, max: 90, step: 1 })}
      ${layoutSlotNumberHTML({ id: 'brg-a-number', label: !!window.dstdApply?.FAMILY?.shape ? 'Curve' : '곡률', value: arc, min: -200, max: 100, step: 1 })}`), { title: 'Tail' }),
      sec('position', positionSectionHTML({ prefix: 'brg', flowAlign6: compTabInScope(block), posEl: posElOf(block) }), { headTools: positionHeadToolsHTML({ prefix: 'brg', ialId: 'brg-float-toggle', ialOn: isFloat(posElOf(block)), rotCan: false }) }),   // 234 IAL — 표준 Position 절(dev 꼴) + IAL 단추
    ],
  });

  wireFloatToggle({ block, buttonId: 'brg-float-toggle', rerender: () => { showBridgeProperties(block); window.showHandlesFor?.(block); } });   // 234 IAL
  wireFloatPosition({ block, xId: 'brg-x-number', yId: 'brg-y-number' });
  // 색상
  wireColorField('brg', {
    initialAlpha: alpha,
    onApply: (c) => {
      block.dataset.bridgeColor = c;
      const path = block.querySelector('svg path');
      if (path) path.setAttribute('fill', c);
    },
    onCommit: () => { window.pushHistory?.(); window.scheduleAutoSave?.(); },
  });
  /* 표준 Fill F2 — − = 'transparent' · ＋ = 지난 색 · 없으면 #CCCCCC(BRIDGE_DEFAULTS) */
  const _brgFill = (c) => { block.dataset.bridgeColor = c; block.querySelector('svg path')?.setAttribute('fill', c); window.scheduleAutoSave?.(); showBridgeProperties(block); };
  wireFillSection({ prefix: 'brg-fill', adapter: {
    hide: (on) => { setFillHiddenKey(block, on); window.renderBridgeBlock?.(block); window.scheduleAutoSave?.(); },   // F6-2b 숨김 — 키 + 다시 그림(렌더러가 svg fill-opacity 0)
    none: () => { fillLast.set(block.id, color); _brgFill('transparent'); },
    add: () => _brgFill(fillLast.get(block.id, '#cccccc')),
    commit: () => window.pushHistory?.() } });

  const $ = (id) => document.getElementById(id);
  const rerender = () => { window.renderBridgeBlock?.(block); };
  const commit = () => { window.pushHistory?.(); window.scheduleAutoSave?.(); };

  /* 블럭 높이(Size) — 모양과 무관 · 표준 Layout 배선(부품: input = 범위 안이면 바로 · change = 잘라 + 이력 한 번 · 빈 칸 = 옛 값 · 라벨 끌기) */
  wireLayoutSection({ commit, w: { numberId: 'brg-h-number', min: 20, max: 300, apply: (v) => { block.dataset.bridgeHeight = String(v); rerender(); } } });
  wireAppearanceSection({ op: { numberId: 'brg-opacity', apply: (v) => window.setBlockOpacity?.(block, v), commit } });   // A4 — 계약(갈래 E) 없으면 그리기 0

  /* t13C-02 모양·물결 손잡이 — 모양 바꾸면 패널 다시(V 줄 ↔ 물결 줄) · 값 = data-bridge-wave-* (V 값은 그대로 둠 = 되돌아오면 옛 V) */
  $('brg-shape')?.addEventListener('change', (e) => {
    const v = e.target.value;
    if (v === 'round' || v === 'sharp') block.dataset.bridgeShape = v; else delete block.dataset.bridgeShape;
    rerender(); commit(); showBridgeProperties(block);
  });
  /* std128-W4 — Tail 수 칸 = 표준 슬롯 숫자(옛 슬라이더 다섯 걷음 · 키·범위·step 무변) · 부품 배선(input = 범위 안이면 바로 · change = 잘라 + commit 한 번 · 빈 칸 = 되돌림 · 라벨 끌기) */
  const wireTail = (numberId, key, min, max, step = 1) => wireLayoutSection({ commit, w: { numberId, min, max, step, apply: (v) => { block.dataset[key] = String(v); rerender(); } } });
  wireTail('brg-wa-number', 'bridgeWaveAmp', 4, 80);
  wireTail('brg-wn-number', 'bridgeWaveCount', 1, 24);
  $('brg-wp')?.addEventListener('change', (e) => { block.dataset.bridgeWavePhase = e.target.value === 'trough' ? 'trough' : 'crest'; rerender(); commit(); });
  if (shape !== 'v') return;   // 아래는 V 손잡이(물결일 땐 그 줄이 없다)

  wireTail('brg-w-number', 'bridgeWidth', 30, 860, 2);
  wireTail('brg-d-number', 'bridgeDepth', 8, 90);
  wireTail('brg-a-number', 'bridgeArc', -200, 100);   // 부호값: −안으로 오목 / 0 직선 / +밖으로 볼록
}

window.showBridgeProperties = showBridgeProperties;

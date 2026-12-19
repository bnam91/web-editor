// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// image-color-adjust.js
// 이미지 색상 조정 패널 + SVG 필터 엔진
//
// 구조:
//   Display  : SVG feColorMatrix + feComponentTransfer (실시간 미리보기)
//   Export   : Canvas API로 bake → export-image.js에서 호출
//   Persistence: img.dataset.adj* 속성 (HTML 직렬화 자동 포함)
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

import { writeImgFilter } from './effects/image-redact.js';   /* ★인라인 filter 는 «색보정 + 블러» 합성 한 자리로만 쓴다(1012t1 C1) */

const FILTER_PREFIX = 'img-color-adj-';
const SVG_EL_ID     = 'img-color-adj-svg';

// ★색보정 «대상»은 술어 하나로만 정의한다 — 에셋 <img.asset-img> 와 카드 배경이미지 div(.cvb-card-img).
//   이 두 상수를 저장복원(save-load)·내보내기(export-image)가 그대로 재사용한다.
//   (예전엔 7개 속성 셀렉터가 3곳에 복사돼 있었고, 카드가 생기면 세 곳을 다 고쳐야 했다.)
const ADJ_KEYS       = ['exposure','contrast','saturation','temperature','tint','highlights','shadows'];
const ADJ_TARGET_SEL = '.asset-img, .cvb-card-img, .comparison-block .cmp-img, .sec-bg-img, .icb-img';   // #257(지디 ②) — 에셋서클 그림: 편집 중엔 .asset-img 를 빌리고 나오면 떼니(image-handling.js enterCircleImageEditMode) 남은 data-adj-* 를 이 술어가 늘 봐야 다시 열기·불러오기·내보내기가 에셋과 같다   // ★1012t1D4 — 비교 블럭 이미지 칸(배경이미지 div · 카드와 같은 꼴) · ★1017t1k2 — 섹션/프레임 배경 레이어(js/bg-layer.js, 배경이미지 div 과 같은 꼴)
const ADJ_DIRTY_SEL  = ADJ_TARGET_SEL.split(',').map(s => s.trim())
  .flatMap(base => ADJ_KEYS.map(k => `${base}[data-adj-${k}]`)).join(', ');

const DEFAULTS = {
  exposure: 0, contrast: 0, saturation: 0,
  temperature: 0, tint: 0, highlights: 0, shadows: 0,
};

const SLIDERS = [
  { key: 'exposure',     label: '노출' },
  { key: 'contrast',     label: '대비' },
  { key: 'saturation',   label: '채도' },
  { key: 'temperature',  label: '색온도' },
  { key: 'tint',         label: '색조' },
  { key: 'highlights',   label: '하이라이트' },
  { key: 'shadows',      label: '그림자' },
];

// ─────────────────────────────────────────────
// SVG 필터 엔진
// ─────────────────────────────────────────────

// ★★필터는 «조정값 하나당 하나»다 — 전역 단일 필터였을 때는 이미지 2장에 서로 다른 값을 주면
//   둘 다 «마지막에 갱신된» 행렬로 그려졌다(url(#같은id) 를 공유하므로 구조적으로 필연).
//   에셋은 한 번에 한 장만 편집해 잘 안 드러났지만, 카드는 격자로 여러 장이 동시에 보여 바로 깨진다.
//   id 에 조정값을 인코딩해 «같은 값이면 공유·다른 값이면 별도» 가 되게 한다.
function _svgDefs() {
  let svg = document.getElementById(SVG_EL_ID);
  if (!svg) {
    svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.id = SVG_EL_ID;
    svg.setAttribute('aria-hidden', 'true');
    svg.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;pointer-events:none;';
    svg.innerHTML = '<defs></defs>';
    document.body.appendChild(svg);
  }
  return svg.querySelector('defs');
}

/** 조정값 → CSS id 로 쓸 수 있는 서명(음수 m, 소수점 p) */
function _adjKey(adj) {
  return ADJ_KEYS.map(k => (Number(adj[k]) || 0).toFixed(3))
    .join('_').replace(/-/g, 'm').replace(/\./g, 'p');
}

// 슬라이더를 드래그하면 값마다 필터가 하나씩 생긴다 → 화면에서 참조되지 않는 것은 주기적으로 회수.
function _pruneFilters(defs) {
  if (defs.childElementCount <= 48) return;
  const used = new Set();
  document.querySelectorAll('[style*="' + FILTER_PREFIX + '"]').forEach(el => {
    const m = /url\(#(img-color-adj-[A-Za-z0-9_]+)\)/.exec(el.style.filter || '');
    if (m) used.add(m[1]);
  });
  [...defs.children].forEach(f => { if (!used.has(f.id)) f.remove(); });
}

/**
 * 조정값 전용 SVG 필터를 보장하고 그 id 를 돌려준다 (피그마 Skia 파이프라인 근사)
 * 순서: Exposure → Contrast → Temperature → Tint → Saturation → Highlights/Shadows
 */
function _ensureSVGFilter(adj) {
  const id = FILTER_PREFIX + _adjKey(adj);
  const defs = _svgDefs();
  if (document.getElementById(id)) return id;   // 같은 값이면 재사용 — 카드 격자에서 필터 폭증 방지
  _pruneFilters(defs);

  const { exposure=0, contrast=0, saturation=0,
          temperature=0, tint=0, highlights=0, shadows=0 } = adj;

  // ── 선형 행렬 퓨전 ──────────────────────────────
  const e  = Math.pow(2, exposure);               // EV: 2^E
  const c  = Math.max(0.01, 1 + contrast * 3.33); // -0.3~0.3 → -1~1
  const p  = 0.5 * (1 - c);                       // contrast pivot offset
  const s  = Math.max(0, 1 + saturation);
  const t  = temperature * 0.5;                    // R↑B↓ (채도 0.5 감쇠)
  const gK = Math.max(0.01, 1 + tint * 0.5);     // G 채널 스케일 (tint: 마젠타↔그린)

  const lr=0.2126, lg=0.7152, lb=0.0722;
  // ★★행렬이 «전치»돼 있었다(2026-09-05 실측, origin/dev 부터 존재).
  //   각 행이 (lr,lg,lb) 대신 «자기 행의 luma 계수 하나»를 세 칸에 다 써서, 채도 -100 을 주면
  //   빨강(255,0,0)이 회색이 아니라 «초록(54,182,18)»이 됐다. 내보내기는 canvas saturate(0) 라
  //   회색(54,54,54)으로 제대로 구워져서 «화면과 결과물이 서로 다른 색»이었다.
  //   표준 채도 행렬은 행마다 (lr,lg,lb) 를 쓴다:
  //     R' = (lr+(1-lr)s)R + (lg-lg·s)G   + (lb-lb·s)B
  //     G' = (lr-lr·s)R    + (lg+(1-lg)s)G + (lb-lb·s)B
  //     B' = (lr-lr·s)R    + (lg-lg·s)G   + (lb+(1-lb)s)B
  // ★그리고 exposure/contrast/temp/tint 는 채도 «뒤»에 오는 대각행렬이므로 «행 전체»에 곱해야 한다
  //   (예전엔 (1+t)/gK/(1-t) 가 대각 한 칸에만 붙어, 단색 입력이 아니면 색온도·색조도 틀렸다).
  const kR = c * e * (1 + t);
  const kG = c * e * gK;
  const kB = c * e * (1 - t);
  const rr = kR * (lr + (1-lr)*s), rg = kR * (lg - lg*s),     rb = kR * (lb - lb*s);
  const gr = kG * (lr - lr*s),     gg = kG * (lg + (1-lg)*s), gb = kG * (lb - lb*s);
  const br = kB * (lr - lr*s),     bg = kB * (lg - lg*s),     bb = kB * (lb + (1-lb)*s);

  const matrix =
    `${_f(rr)} ${_f(rg)} ${_f(rb)} 0 ${_f(p)} ` +
    `${_f(gr)} ${_f(gg)} ${_f(gb)} 0 ${_f(p)} ` +
    `${_f(br)} ${_f(bg)} ${_f(bb)} 0 ${_f(p)} ` +
    `0 0 0 1 0`;

  // ── Highlights / Shadows: 17점 tone-curve LUT ──
  const lut = Array.from({ length: 17 }, (_, i) => {
    const v  = i / 16;
    const hl = v > 0.5 ? ((v - 0.5) / 0.5) * highlights * 0.3 : 0;
    const sh = v < 0.5 ? ((0.5 - v) / 0.5) * shadows    * 0.3 : 0;
    return Math.min(1, Math.max(0, v + hl + sh)).toFixed(4);
  }).join(' ');

  const f = document.createElementNS('http://www.w3.org/2000/svg', 'filter');
  f.id = id;
  f.setAttribute('color-interpolation-filters', 'sRGB');
  f.setAttribute('x', '0'); f.setAttribute('y', '0');
  f.setAttribute('width', '100%'); f.setAttribute('height', '100%');
  f.innerHTML =
    `<feColorMatrix type="matrix" values="${matrix}"/>` +
    `<feComponentTransfer>` +
      `<feFuncR type="table" tableValues="${lut}"/>` +
      `<feFuncG type="table" tableValues="${lut}"/>` +
      `<feFuncB type="table" tableValues="${lut}"/>` +
    `</feComponentTransfer>`;
  defs.appendChild(f);
  return id;
}

function _f(n) { return n.toFixed(4); }

// ─────────────────────────────────────────────
// 필터 적용 / 저장
// ─────────────────────────────────────────────

function _isDefault(adj) {
  return Object.keys(DEFAULTS).every(k => Math.abs((adj[k] || 0)) < 0.001);
}

function _readAdj(img) {
  return {
    exposure:    parseFloat(img.dataset.adjExposure    ?? 0),
    contrast:    parseFloat(img.dataset.adjContrast    ?? 0),
    saturation:  parseFloat(img.dataset.adjSaturation  ?? 0),
    temperature: parseFloat(img.dataset.adjTemperature ?? 0),
    tint:        parseFloat(img.dataset.adjTint        ?? 0),
    highlights:  parseFloat(img.dataset.adjHighlights  ?? 0),
    shadows:     parseFloat(img.dataset.adjShadows     ?? 0),
  };
}

function _saveAdj(img, adj) {
  img.dataset.adjExposure    = adj.exposure.toFixed(3);
  img.dataset.adjContrast    = adj.contrast.toFixed(3);
  img.dataset.adjSaturation  = adj.saturation.toFixed(3);
  img.dataset.adjTemperature = adj.temperature.toFixed(3);
  img.dataset.adjTint        = adj.tint.toFixed(3);
  img.dataset.adjHighlights  = adj.highlights.toFixed(3);
  img.dataset.adjShadows     = adj.shadows.toFixed(3);
}

/**
 * 색보정 «대상» 하나에 조정 적용 (dataset 저장 + SVG filter)
 * @param {HTMLElement} img - <img.asset-img> 또는 배경이미지 div(.cvb-card-img).
 *   filter 는 배경이미지에도 그대로 걸리므로 두 경우 모두 같은 코드로 동작한다.
 */
function applyImgColorAdjust(img, adj) {
  if (!img) return;
  if (_isDefault(adj)) {
    // 기본값이면 흔적을 «지운다» — 남겨두면 저장본에 무의미한 data-adj-* 7개가 박히고,
    // 내보내기 bake 대상 목록에도 계속 걸린다.
    ADJ_KEYS.forEach(k => { delete img.dataset['adj' + k[0].toUpperCase() + k.slice(1)]; });
    writeImgFilter(img, '');   // ★블러가 켜져 있으면 블러 몫은 남는다
    return;
  }
  _saveAdj(img, adj);
  writeImgFilter(img, `url(#${_ensureSVGFilter(adj)})`);
}

/** 호스트(에셋블럭 / 카드 셀 / 카드 이미지 div)에서 색보정 «대상»을 찾는 술어 — 유일 정의 */
function findAdjTarget(host) {
  if (!host || !host.matches) return null;
  return host.matches(ADJ_TARGET_SEL) ? host : host.querySelector(ADJ_TARGET_SEL);
}

// ─────────────────────────────────────────────
// Export 헬퍼: Canvas API로 필터 bake
// (export-image.js에서 html2canvas 전에 호출)
// ─────────────────────────────────────────────

/**
 * adj 값을 Canvas ctx.filter CSS 문자열로 변환
 * Canvas 2D API ctx.filter는 CSS filter 함수를 완전 지원함
 */
function buildExportCSSFilter(adj) {
  const { exposure=0, contrast=0, saturation=0, temperature=0, tint=0 } = adj;
  const brightness = Math.pow(2, exposure);
  const contrastV  = Math.max(0.01, 1 + contrast * 3.33);
  const saturateV  = Math.max(0, 1 + saturation);
  // Temperature 근사: 따뜻→sepia+hue, 차가움→hue
  const sepiaAmt   = Math.max(0, temperature * 0.35);
  const hueTemp    = temperature >= 0 ? -temperature * 12 : Math.abs(temperature) * 18;
  const hueTint    = -tint * 9;
  const hueTotal   = hueTemp + hueTint;

  return [
    `brightness(${brightness.toFixed(3)})`,
    `contrast(${contrastV.toFixed(3)})`,
    `saturate(${saturateV.toFixed(3)})`,
    sepiaAmt > 0.001 ? `sepia(${sepiaAmt.toFixed(3)})` : '',
    Math.abs(hueTotal) > 0.5 ? `hue-rotate(${hueTotal.toFixed(1)}deg)` : '',
  ].filter(Boolean).join(' ');
}

/**
 * export-image.js에서 호출: 색상 조정이 적용된 img를 Canvas로 bake
 * html2canvas가 SVG filter url()을 지원하지 않으므로 export 전에 교체 필요
 * @param {HTMLImageElement} img - clone 내의 .asset-img
 * @returns {Promise<void>}
 */
// goya-asset:// → data: URI. 커스텀 스킴은 file:// 렌더러 기준 cross-origin 이라 캔버스를
// 오염시키고 crossOrigin 으로도 못 읽는다. export/스크래치와 같은 IPC 우회를 쓴다.
// ★TODO(별건): 이제 공용 문이 있다 — io/goya-asset-inline.js 의 goyaAssetToDrawableSrc().
//   ⛔지금 갈아끼우지 마라: 여기는 실패 시 «원본 src» 를 돌려주고 공용 문은 «null» 을 돌려준다
//   (아래 `if (!loaded ...) return;` 가 그 원본을 전제로 «아무것도 안 하기»를 고른다).
async function _toDrawableSrc(src) {
  const m = /^goya-asset:\/\/([^/]+)\/(.+)$/.exec(String(src || ''));
  if (!m || !window.electronAPI?.assetsReadAsDataUri) return String(src || '');
  try {
    const res = await window.electronAPI.assetsReadAsDataUri({
      projectId: decodeURIComponent(m[1]), filename: decodeURIComponent(m[2]),
    });
    return (res?.ok && res.dataUri) ? res.dataUri : String(src);
  } catch { return String(src); }
}

/** 배경이미지 div 의 url(...) 추출 — 카드 이미지는 <img> 가 아니라 background-image 다 */
function _bgUrl(el) {
  const m = /url\(\s*(['"]?)([^'")]+)\1\s*\)/.exec(el.style.backgroundImage || '');
  return m ? m[2] : '';
}

const _BAKE_MAX_SIDE = 4000;   // 픽셀루프(하이라이트/그림자) 메모리 상한

async function bakeImgFilterToCanvas(el) {
  const adj = _readAdj(el);
  if (_isDefault(adj)) return; // 조정값 없으면 skip

  const isImg = el.tagName === 'IMG';
  const rawSrc = isImg ? el.src : _bgUrl(el);
  if (!rawSrc) return;

  // 원본 이미지 로드 (이미 로드된 경우 즉시)
  // ★goya-asset:// 는 crossOrigin='anonymous' 로 «로드 자체가» 실패한다(실측 2026-09-03).
  //   그런데 아래 await 는 onerror 도 성공처럼 넘겨서, 깨진 이미지로 drawImage 를 부르고
  //   InvalidStateError 가 던져진다 → 색보정한 외부화 이미지가 든 섹션은 «PNG 내보내기가 통째로 죽는다».
  //   슬라이스와 같은 병(캔버스 오염)이라 같은 우회를 쓴다: assets:readAsDataUri IPC.
  const drawableSrc = await _toDrawableSrc(rawSrc);
  const imgObj = new Image();
  if (!drawableSrc.startsWith('data:')) imgObj.crossOrigin = 'anonymous';
  imgObj.src = drawableSrc;
  const loaded = await new Promise(res => { imgObj.onload = () => res(true); imgObj.onerror = () => res(false); });
  // ★못 읽었으면 «아무것도 안 한다» — 빈 캔버스로 갈아치우면 원본이 사라진다(조용한 데이터 손실).
  if (!loaded || !imgObj.naturalWidth) {
    console.warn('[color-adjust] 원본을 못 읽어 bake 생략 — 필터 없이 원본 유지:', String(rawSrc).slice(0, 80));
    return;
  }

  // ★굽는 «해상도»가 두 경우에 다르다.
  //   <img> : 표시 크기 그대로(기존 동작 보존 — objectFit 을 캔버스가 대신 못 하므로).
  //   배경div: «원본 해상도». 표시 크기로 구우면 background-size:cover 가 한 번 더 늘려
  //           이중 리샘플되고, imgScale/imgX/imgY 가 어긋난다. 원본 크기로 구워야
  //           background-size/position 을 그대로 두고 색만 바뀐다.
  let dw, dh;
  if (isImg) {
    dw = el.offsetWidth  || imgObj.naturalWidth  || 800;
    dh = el.offsetHeight || imgObj.naturalHeight || 600;
  } else {
    dw = imgObj.naturalWidth;
    dh = imgObj.naturalHeight;
    const over = Math.max(dw, dh) / _BAKE_MAX_SIDE;
    if (over > 1) { dw = Math.round(dw / over); dh = Math.round(dh / over); }
  }

  const canvas = document.createElement('canvas');
  canvas.width  = dw;
  canvas.height = dh;
  const ctx = canvas.getContext('2d');

  // Canvas 2D ctx.filter 적용 (brightness/contrast/saturate/sepia/hue-rotate)
  const cssFilter = buildExportCSSFilter(adj);
  if (cssFilter) ctx.filter = cssFilter;
  ctx.drawImage(imgObj, 0, 0, dw, dh);
  ctx.filter = 'none';

  // Highlights / Shadows: 픽셀 직접 조작 (Canvas ctx.filter로 표현 불가)
  const { highlights=0, shadows=0 } = adj;
  if (Math.abs(highlights) > 0.001 || Math.abs(shadows) > 0.001) {
    const imgData = ctx.getImageData(0, 0, dw, dh);
    const px = imgData.data;
    for (let i = 0; i < px.length; i += 4) {
      const r = px[i]/255, g = px[i+1]/255, b = px[i+2]/255;
      const luma = 0.2126*r + 0.7152*g + 0.0722*b;
      const hl = luma > 0.5 ? ((luma-0.5)/0.5) * highlights * 0.3 : 0;
      const sh = luma < 0.5 ? ((0.5-luma)/0.5) * shadows    * 0.3 : 0;
      const d = hl + sh;
      px[i]   = Math.min(255, Math.max(0, Math.round(px[i]   + d*255)));
      px[i+1] = Math.min(255, Math.max(0, Math.round(px[i+1] + d*255)));
      px[i+2] = Math.min(255, Math.max(0, Math.round(px[i+2] + d*255)));
    }
    ctx.putImageData(imgData, 0, 0);
  }

  if (isImg) {
    // img를 canvas로 교체 (style 복사)
    canvas.style.cssText   = el.style.cssText;   // filter 는 아래 writeImgFilter 가 다시 쓴다
    canvas.style.objectFit = '';
    canvas.style.display   = 'block';
    el.parentNode?.replaceChild(canvas, el);
    /* ★색은 구웠으니 색보정 몫은 비우고, 블러 몫은 «남긴다» — 네이티브(CDP) PNG 는 이 클론을 그대로 찍는다.
       (css 클래스가 안 따라오므로 인라인으로 다시 합성해야 흐림이 산다 · 1012t1 C1) */
    writeImgFilter(canvas, '');
  } else {
    // 배경이미지 div: «구운 그림으로 배경만 갈아끼운다».
    // 엘리먼트를 교체하면 라운드/클립/텍스트 오버레이 같은 형제 스타일이 함께 날아간다.
    let baked;
    try { baked = canvas.toDataURL('image/png'); }
    catch (err) {
      console.warn('[color-adjust] canvas 오염으로 bake 생략 — 원본 유지:', err?.message);
      return;
    }
    el.style.backgroundImage = `url("${baked}")`;
    writeImgFilter(el, '');
  }
}

window.bakeImgFilterToCanvas = bakeImgFilterToCanvas;

// ─────────────────────────────────────────────
// 색상 조정 패널 UI
// ─────────────────────────────────────────────

let _currentAb = null;
let _onChange  = null;   // 카드처럼 dataset 이 재렌더로 날아가는 대상의 «되쓰기» 훅

function _buildPanelHTML(adj) {
  const rows = SLIDERS.map(({ key, label }) => {
    const val = Math.round((adj[key] || 0) * 100);
    return `
      <div class="prop-row">
        <span class="prop-label ca-label">${label}</span>
        <input type="range"  class="prop-slider" id="ca-${key}" min="-100" max="100" step="1" value="${val}">
        <input type="number" class="prop-number"  id="ca-${key}-num" min="-100" max="100" value="${val}" style="width:40px">
      </div>`;
  }).join('');

  return `
    <div class="prop-section">
      <div class="prop-block-label">
        <div class="prop-block-icon">
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
            <circle cx="6" cy="6" r="5" stroke="#888" stroke-width="1.2"/>
            <path d="M6 2v1M6 9v1M2 6h1M9 6h1M3.17 3.17l.7.7M8.13 8.13l.7.7M3.17 8.83l.7-.7M8.13 3.87l.7-.7"
              stroke="#888" stroke-width="1.1" stroke-linecap="round"/>
          </svg>
        </div>
        <span class="prop-block-name">색상 조정</span>
      </div>
      ${rows}
      <div style="padding-top:4px">
        <button class="prop-export-btn" id="ca-reset-btn"
          style="background:var(--ui-bg-input);color:var(--ui-text-sub);border:1px solid var(--ui-border-mid);">
          초기화
        </button>
      </div>
    </div>`;
}

function _bindSliders(img) {
  SLIDERS.forEach(({ key }) => {
    const slider = document.getElementById(`ca-${key}`);
    const numEl  = document.getElementById(`ca-${key}-num`);
    if (!slider || !numEl) return;

    const update = v => {
      slider.value = v;
      numEl.value  = v;
      const adj = _readAdj(img);
      adj[key] = v / 100;
      applyImgColorAdjust(img, adj);
      _onChange?.(adj);
      window.scheduleAutoSave?.();
    };

    slider.addEventListener('input', () => update(parseInt(slider.value)));
    numEl.addEventListener('input', () => {
      const v = Math.min(100, Math.max(-100, parseInt(numEl.value) || 0));
      update(v);
    });
  });

  const resetBtn = document.getElementById('ca-reset-btn');
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      applyImgColorAdjust(img, { ...DEFAULTS });
      _onChange?.({ ...DEFAULTS });
      SLIDERS.forEach(({ key }) => {
        const sl = document.getElementById(`ca-${key}`);
        const nu = document.getElementById(`ca-${key}-num`);
        if (sl) sl.value = 0;
        if (nu) nu.value = 0;
      });
      window.scheduleAutoSave?.();
    });
  }
}

// ─────────────────────────────────────────────
// 플로팅 패널 드래그
// ─────────────────────────────────────────────

let _panelPos = null; // { right, top } — null = 기본 CSS 위치 사용

function _initPanelDrag() {
  const panel  = document.getElementById('color-adjust-panel');
  const header = document.getElementById('color-adjust-header');
  const closeBtn = document.getElementById('color-adjust-close');
  if (!panel || !header) return;

  if (closeBtn) {
    closeBtn.addEventListener('click', e => {
      e.stopPropagation();
      hideColorAdjustPanel();
    });
  }

  let dragging = false;
  let startX, startY, startLeft, startTop;

  header.addEventListener('mousedown', e => {
    if (e.target === closeBtn) return;
    e.preventDefault();
    dragging = true;

    // fixed 좌표로 전환 (right/bottom → left/top 방식으로 드래그 처리)
    const rect = panel.getBoundingClientRect();
    panel.style.left   = rect.left + 'px';
    panel.style.top    = rect.top  + 'px';
    panel.style.right  = 'auto';
    panel.style.bottom = 'auto';
    startX    = e.clientX;
    startY    = e.clientY;
    startLeft = rect.left;
    startTop  = rect.top;

    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup', onUp);
  });

  function onMove(e) {
    if (!dragging) return;
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;
    const newLeft = startLeft + dx;
    const newTop  = Math.max(0, startTop  + dy);
    panel.style.left = newLeft + 'px';
    panel.style.top  = newTop  + 'px';
    _panelPos = { left: newLeft, top: newTop };
  }

  function onUp() {
    dragging = false;
    document.removeEventListener('mousemove', onMove);
    document.removeEventListener('mouseup', onUp);
  }
}

/**
 * @param {HTMLElement} host - 에셋블럭(.asset-block) 또는 카드 이미지 div(.cvb-card-img)
 * @param {{onChange?:(adj:object)=>void}} [opts] - 조정이 바뀔 때마다 호출.
 *   카드는 DOM dataset 이 재렌더로 날아가므로 이 훅으로 block.dataset.cards 에 되쓴다.
 */
function showColorAdjustPanel(host, opts = {}) {
  const panel = document.getElementById('color-adjust-panel');
  const body  = document.getElementById('color-adjust-body');
  if (!panel || !body) return;

  const img = findAdjTarget(host);
  if (!img) return;
  _currentAb = host;
  _onChange  = typeof opts.onChange === 'function' ? opts.onChange : null;

  // 편집 시작 전 스냅샷 저장 → Cmd+Z로 색상 조정 전체 취소 가능
  window.pushHistory?.('색상 조정');

  const adj = _readAdj(img);
  body.innerHTML = _buildPanelHTML(adj);

  // 드래그로 이동한 위치가 있으면 복원, 없으면 기본 CSS 위치
  if (_panelPos) {
    panel.style.left   = _panelPos.left + 'px';
    panel.style.top    = _panelPos.top  + 'px';
    panel.style.right  = 'auto';
    panel.style.bottom = 'auto';
  } else {
    panel.style.left   = '';
    panel.style.top    = '';
    panel.style.right  = '';
    panel.style.bottom = '';
  }

  panel.style.display = 'flex';
  if (!_panelPos) _avoidHandles(panel, host);
  /* 진입 비키기가 이 판의 «기준» — 앞 판의 표(배율·스크롤)·정착 창·비킨 기준을 들고 오지 않는다.
     ★hide→show 가 한 작업 안에 이어지면 rAF 가 «숨은 프레임»을 못 봐 상태가 안 비워진다 ⇒ 진입 직전 배율 변화가 «진입 뒤 변화»로 읽혀
       250ms 정착 창이 열리고, 그 안의 그림 끌기에 패널이 튀었다(7650b38f1 Z2 빨강 · 지디 261116). */
  _reavoidZk = null; _reavoidSettling = false; _reavoidPk = null; _reavoidAvoidedPk = null;
  if (!_reavoidRaf) _reavoidRaf = requestAnimationFrame(_reavoidTick);

  // 이미 적용된 필터가 있으면 SVG 필터 노드가 살아있는지 보장
  if (!_isDefault(adj)) _ensureSVGFilter(adj);

  _bindSliders(img);
}

/* IMAGE-EDIT-SE-HANDLE-UNDER-COLOR-PANEL-01 — 기본 자리(오른아래)가 편집 이미지의 모서리 손잡이를 덮으면 «위쪽»으로 비킨다.
 *   손잡이 층은 #canvas-area 격리 안이라 z-index 로는 패널 위로 못 올린다(css/editor-blocks.css #ss-handles-overlay 주석).
 *   위쪽도 덮으면 기본 자리 그대로(더 나빠지지 않게) · 사용자가 끌어 둔 자리(_panelPos)는 손대지 않는다(부르는 쪽이 거른다). */
const _HANDLE_PAD = 8;   // 손잡이 7px 반 + 여유
/* ★D4(발주30) — 손잡이는 «편집 그림»의 네 꼭지에 선다(image-handling.js syncHandles: 그림 중심 · offset 크기×줌 · ab.dataset.imgRotate 회전).
   옛 판은 host(에셋 블럭) 꼭지로 재서 그림이 블럭보다 짧거나 클 때 엉뚱한 자리를 피했다. 그림이 없으면 host 꼭지(옛 그대로). */
function _handleCorners(host) {
  const img = findAdjTarget(host) || host;
  const r = img.getBoundingClientRect();
  const deg = parseFloat(host.closest?.('.asset-block')?.dataset.imgRotate || 0) || 0;
  let k;   // 꼭지 넷 [tl, tr, bl, br]
  if (!deg || !img.offsetWidth) k = [[r.left, r.top], [r.right, r.top], [r.left, r.bottom], [r.right, r.bottom]];
  else {
    const zs = (window.currentZoom || 100) / 100, hw = img.offsetWidth * zs / 2, hh = img.offsetHeight * zs / 2;
    const cx = (r.left + r.right) / 2, cy = (r.top + r.bottom) / 2, c = Math.cos(deg * Math.PI / 180), s = Math.sin(deg * Math.PI / 180);
    k = [[-hw, -hh], [hw, -hh], [-hw, hh], [hw, hh]].map(([x, y]) => [cx + x * c - y * s, cy + x * s + y * c]);
  }
  /* 변 손잡이 넷(tc·rc·bc·lc)도 손잡이다 — syncHandles 대로 «꼭지 사이 가운데». 꼭지만 재면 오른쪽 변 가운데(rc)를 덮었다
     (IMAGE-EDIT-COLOR-PANEL-COVERS-EDGE-HANDLE-01). 세로 후보(_avoidHandles 의 min/max y)는 꼭지가 정하므로 무변. */
  const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  return [...k, mid(k[0], k[1]), mid(k[1], k[3]), mid(k[2], k[3]), mid(k[0], k[2])];
}
/** 패널이 덮는 손잡이 «수». */
function _coveredCount(panel, host) {
  const p = panel.getBoundingClientRect();
  return _handleCorners(host).filter(([x, y]) =>
    x + _HANDLE_PAD > p.left && x - _HANDLE_PAD < p.right && y + _HANDLE_PAD > p.top && y - _HANDLE_PAD < p.bottom).length;
}
/* 오른쪽 자리는 CSS 그대로 두고 세로만 고른다 — ⑴ 캔버스 위 ⑵ 위 손잡이 바로 아래 ⑶ 아래 손잡이 바로 위(큰 그림이면 두 줄 손잡이 «사이»).
   ★세로 셋이 «다» 덮으면 가로도 본다(IMAGE-EDIT-PANEL-NOT-REAVOID-ON-ZOOM-01 ◑ · 지디 261116 실앱: 손잡이 x 954 가 패널 왼끝 952 에 걸쳐
     세로 후보 셋이 tr·rc·rc 를 하나씩 덮었다 · 오른쪽 여유는 캔버스 영역 끝까지 12px 뿐):
     ⒜ 손잡이 «전부»의 왼쪽 바깥(그림 밖 · 그림을 안 가림) ⒝ 손잡이 «전부»의 오른쪽(캔버스 영역 안에 들 때만 — 오른쪽 속성 패널을 안 덮게)
     ⒞ 오른쪽 손잡이 줄 바로 왼쪽(그림 «안쪽»을 가림 · 손잡이는 안 가림) — 각 가로 자리 × (기본 세로 + 세로 셋).
     고르기 = 덮는 손잡이 수 최소 → 같으면 «그림을 가리는 넓이» 최소(현빈 기준 없음 · 지디 «가장 적게 가리는 쪽»).
   기본 자리보다 손잡이를 «적게» 덮을 때만 옮긴다(같으면 기본 · 더 나빠지지 않게).
   ★변 손잡이를 세면서 «0 아니면 기본»으로 두면 큰 그림(D4-b)은 어느 세로 자리든 rc 를 덮어 기본(se 덮음)으로 돌아간다 ⇒ 최소 수로 고른다. */
function _imgCoverArea(panel, host) {
  const p = panel.getBoundingClientRect(), r = (findAdjTarget(host) || host).getBoundingClientRect();
  return Math.max(0, Math.min(p.right, r.right) - Math.max(p.left, r.left)) * Math.max(0, Math.min(p.bottom, r.bottom) - Math.max(p.top, r.top));
}
function _avoidHandles(panel, host) {
  const base = _coveredCount(panel, host);
  if (!base) return;
  const pr = panel.getBoundingClientRect(), h = pr.height, w = pr.width;
  const pts = _handleCorners(host), ys = pts.map(c => c[1]), xs = pts.map(c => c[0]);
  const area = document.getElementById('canvas-area')?.getBoundingClientRect();
  const areaTop = area?.top || 0, areaLeft = area?.left || 0, areaRight = area?.right || window.innerWidth;
  const tops = [areaTop + 12, Math.min(...ys) + _HANDLE_PAD + 4, Math.max(...ys) - _HANDLE_PAD - 4 - h]
    .map(t => Math.round(Math.min(Math.max(8, t), window.innerHeight - h - 8)));
  const place = (left, top) => {
    panel.style.left = left === null ? '' : left + 'px'; panel.style.right = left === null ? '' : 'auto';
    panel.style.top = top === null ? '' : top + 'px'; panel.style.bottom = top === null ? '' : 'auto';
  };
  /* ① 세로 셋(오른쪽 자리 그대로) — 첫 0 이면 거기(옛 그대로) */
  let best = { n: base, a: Infinity, left: null, top: null };
  const tryAt = (left, top) => {
    place(left, top);
    const n = _coveredCount(panel, host), a = _imgCoverArea(panel, host);
    if (n < best.n || (n === best.n && n < base && a < best.a)) best = { n, a, left, top };
    return n;
  };
  for (const t of tops) if (!tryAt(null, t)) return;
  /* ② 가로 셋 × (기본 세로 + 세로 셋) — 캔버스 영역 안에 드는 자리만 */
  const rightCol = Math.max(...xs);
  const lefts = [Math.min(...xs) - _HANDLE_PAD - 1 - w, rightCol + _HANDLE_PAD + 1, rightCol - _HANDLE_PAD - 1 - w]
    .map(Math.round).filter(l => l >= areaLeft + 8 && l + w <= areaRight);
  for (const l of lefts) for (const t of [null, ...tops]) tryAt(l, t);
  place(best.n < base ? best.left : null, best.n < base ? best.top : null);
}

/* IMAGE-EDIT-PANEL-NOT-REAVOID-ON-ZOOM-01 — 패널이 떠 있는 동안 배율·스크롤이 바뀌면 같은 비키기 셈(_avoidHandles)을 다시 부른다
   (옛 판은 진입 때만 자리를 정해 40→55% 로 키우면 rc 손잡이가 패널 아래로 들어갔다).
   ★정착은 «시간 기준»(지디 261116 실측 ⑵): #canvas-scaler transform 보간(.15s)은 applyZoom 직후 첫 두 프레임이 «같은 값»이고
     (13ms·15ms 954,198 → 20ms 부터 움직임) 프레임 간격이 100ms 까지 벌어진다 ⇒ «한 프레임 안 바뀜 = 멈춤»으로 끝내면 보간 전에 끝났다(c1d291a02 경합).
     ⇒ 마지막 표(배율·스크롤) 변화 뒤 _REAVOID_SETTLE_MS 가 지나고 «그 프레임에도» 손잡이 자리가 안 바뀌었을 때만 끝낸다.
     그동안 손잡이 자리가 «마지막으로 비킨 자리 기준»과 달라지는 프레임마다 다시 비킨다. 스크롤만 바뀐 경우(보간 없음)도 같은 길.
   그림 끌기·크기 바꾸기(배율·스크롤 무변)엔 안 움직인다(끄는 중 패널이 튀지 않게) · 사용자가 옮긴 자리(_panelPos)는 안 건드린다. */
const _REAVOID_SETTLE_MS = 250;   // 보간 .15s + 프레임 간격 여유(실측 최대 ~100ms 벌어짐)
let _reavoidRaf = null, _reavoidZk = null, _reavoidZkAt = 0, _reavoidPk = null, _reavoidAvoidedPk = null, _reavoidSettling = false;
function _reavoidTick(now) {
  const panel = document.getElementById('color-adjust-panel');
  if (!panel || panel.style.display === 'none' || !_currentAb) { _reavoidRaf = null; _reavoidZk = null; _reavoidSettling = false; return; }
  const wrap = document.getElementById('canvas-wrap');
  const zk = `${window.currentZoom}|${wrap?.scrollTop}|${wrap?.scrollLeft}`;
  if (_reavoidZk !== null && zk !== _reavoidZk) { _reavoidSettling = true; _reavoidZkAt = now; }
  _reavoidZk = zk;
  if (_reavoidSettling && !_panelPos) {
    const pk = _handleCorners(_currentAb).map(([x, y]) => Math.round(x) + ',' + Math.round(y)).join(' ');
    if (pk !== _reavoidAvoidedPk) { panel.style.left = ''; panel.style.right = ''; panel.style.top = ''; panel.style.bottom = ''; _avoidHandles(panel, _currentAb); _reavoidAvoidedPk = pk; }
    if (now - _reavoidZkAt >= _REAVOID_SETTLE_MS && pk === _reavoidPk) _reavoidSettling = false;
    _reavoidPk = pk;
  }
  _reavoidRaf = requestAnimationFrame(_reavoidTick);
}

function hideColorAdjustPanel() {
  const panel = document.getElementById('color-adjust-panel');
  if (panel) panel.style.display = 'none';
  _currentAb = null;
  _onChange  = null;
}

// DOM 준비 후 드래그 초기화
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', _initPanelDrag);
} else {
  _initPanelDrag();
}

// 외부에서 이미지 로드 시 저장된 adj 복원 (loadImageToAsset 후 호출)
function restoreImgColorAdjust(img) {
  const adj = _readAdj(img);
  if (_isDefault(adj)) return;
  writeImgFilter(img, `url(#${_ensureSVGFilter(adj)})`);   // ★되돌리기·불러오기 뒤에도 블러 몫을 다시 합성
}

window.ADJ_DIRTY_SEL         = ADJ_DIRTY_SEL;   // ★저장복원·내보내기가 «같은 술어»를 쓴다
window.findAdjTarget         = findAdjTarget;
window.showColorAdjustPanel  = showColorAdjustPanel;
window.hideColorAdjustPanel  = hideColorAdjustPanel;
window.applyImgColorAdjust   = applyImgColorAdjust;
window.restoreImgColorAdjust = restoreImgColorAdjust;
window.bakeImgFilterToCanvas = bakeImgFilterToCanvas;

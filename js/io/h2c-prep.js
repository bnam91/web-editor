/* h2c-prep.js — html2canvas 에 넘길 «클론»을 그릴 수 있는 꼴로 고치는 전처리 한 벌.
 *
 * ★★왜 있나 — html2canvas 1.4.1 은 ★«svg 요소에 ★닿는 CSS transform»을 ★안 그린다.
 *   ★인라인이든 ★클래스든 ★같다(2026-10-09 실측 · 격리 도형으로 네 꼴을 갈라 쟀다):
 *     `style="transform:scaleX(-1)"` on svg  → ★안 그린다 (잉크·무게중심 ★무변)
 *     클래스로 준 `transform:scaleX(-1)`      → ★안 그린다 (★인라인과 같다)
 *     클래스로 준 `transform:translateX(…)`   → ★안 그리고 ★★내용이 ★잘린다(잉크 4800 → 500)
 *     `<g transform="…">` (SVG 속성)          → ★그린다
 *     감싸는 div/span 의 CSS transform        → ★그린다   ⇐ ★이 함수가 쓰는 길
 *   ⇒ ★거울은 ★조용히 사라지고(그려지되 ★뒤집히지 않는다) ★translate 는 ★내용을 잃는다.
 *
 * ★★무엇이 샜나 (2026-10-09 · 현빈 「썸네일이 뒤집혀 보이네 — 오른쪽 월계수잎」):
 *   ★월계수 오른 잎은 ★왼 잎과 ★같은 path 를 쓰고 거울을 ★CSS 하나로만 낸다
 *   (js/blocks/laurel-block.js `_laurelLeafSvg` 의 `mirror ? 'transform:scaleX(-1);' : ''`)
 *   ⇒ ★썸네일에서 ★오른 잎이 ★왼 잎의 ★복사본이 됐다(실측: 두 잎의 무게중심이 ★−0.1101 로 ★동일.
 *     ★참 렌더는 L −0.2048 / R ＋0.1907 로 ★부호가 갈린다).
 *
 * ★★왜 «소비자 전처리»인가 — ⛔«소비자를 각각 땜질»하는 것이 ★아니다:
 *   ★함수는 ★하나고 ★소비자가 ★그것을 ★부른다. 생산자(블록)를 고치는 길은 ★버렸다 —
 *   ⒜ 병이 ★«거울»보다 넓다(translate 도) ⒝ 말풍선은 거울이 ★CSS 파일에 살고 마크업이 ★세 곳이다
 *   ⒞ 생산자를 고치면 ★live 렌더를 건드려야 한다(이 길은 ★live 를 ★한 글자도 안 건드린다).
 *   ★선례 = js/io/save-load.js 의 `neutralizeBoxReflectForH2C` — ★같은 자리에서 ★같은 일을 한다.
 *
 * ⛔라이브 DOM 에 쓰지 마라 — ★«클론»에서만 돈다. 이 함수는 svg 를 ★감싸고 ★인라인 transform 을 쓴다.
 * ⚠️전제 — 클론이 ★document 에 ★붙어 있어야 한다. ★떼어진(detached) 요소의 `getComputedStyle` 은
 *   transform 을 ★빈 문자열로 준다(실측) ⇒ ★그러면 이 함수는 ★조용히 ★0 을 올린다.
 *   ★세 소비자 전부 ★붙인 뒤에 부른다(save-load:130 · capture-safety:530 · export-image:272).
 */

/**
 * 클론 안의 모든 svg 에서 «CSS transform»을 감싸는 span 으로 올린다.
 * @param {Element|Document} root 클론의 뿌리(★document 에 붙어 있어야 한다)
 * @returns {number} 올린 개수 — ★0 이면 «할 일이 없었다»거나 «클론이 떼어져 있다»다(위 ⚠️).
 *                   ★검사가 이 수를 센다(「초록」만으로는 이 함수가 ★불렸는지 못 잰다).
 */
export function liftSvgTransformsForH2C(root) {
  if (!root || typeof root.querySelectorAll !== 'function') return 0;
  let lifted = 0;
  for (const svg of root.querySelectorAll('svg')) {
    if (svg.parentElement && svg.parentElement.dataset
        && svg.parentElement.dataset.h2cLift === '1') continue;   // ★두 번 감싸지 않는다
    const cs = (typeof getComputedStyle === 'function') ? getComputedStyle(svg) : null;
    const t = cs && cs.transform ? cs.transform.trim() : '';
    if (!t || t === 'none') continue;
    const w = document.createElement('span');
    w.dataset.h2cLift = '1';
    w.style.display = 'inline-block';
    w.style.transform = t;                       // ★computed 그대로 — `matrix(a,b,c,d,e,f)` 꼴로 온다
    /* ★★이 줄을 빼지 마라 — 자리가 밀린다. 기본값은 `50% 50%`(요소 가운데)인데 CSS 가 다른 값을
       쓰고 있으면 감싸는 쪽이 ★그 값을 ★이어받지 않아 ★다른 점을 중심으로 돈다. 재는 자 = 아래 검사. */
    if (cs && cs.transformOrigin) w.style.transformOrigin = cs.transformOrigin;

    /* ★★★흐름 밖(position:absolute|fixed)인 svg 는 ★감싸기만 하면 ★안 된다 — ★실측(2026-10-09):
       ★말풍선 꼬리(`.tb-bubble-tail` · absolute)를 그냥 감싸니 ★감싸는 span 이 ★★0×0 이 됐다
       (흐름 밖 자식은 부모 상자를 ★안 채운다). ⇒ 복사해 둔 `transform-origin`(9.5px 8px)이
       ★★0×0 상자에 걸려 ★엉뚱한 점을 중심으로 돌고, ★거울이 ★여전히 ★안 그려졌다
       (잰 값: 무게중심 ＋0.1185 → ＋0.1064 · ★부호가 ★안 뒤집혔다). ＋꼬리 자리가 4px 밀렸다(x 34→30).
       ⇒ ★★감싸는 쪽이 ★그 자리·그 크기를 ★물려받고, svg 는 ★그 안에서 ★흐름 안으로 들어간다.
       ★그러면 상자가 ★svg 의 것과 ★같아져 origin 이 ★제 점을 가리킨다. 재는 자 = 아래 검사(꼬리 거울). */
    const pos = cs ? cs.position : '';
    if (pos === 'absolute' || pos === 'fixed') {
      const r = svg.getBoundingClientRect();
      w.style.position = pos;
      for (const k of ['left', 'top', 'right', 'bottom', 'zIndex', 'margin']) {
        const v = cs[k];
        if (v && v !== 'auto' && v !== 'normal') w.style[k] = v;
      }
      w.style.width  = r.width + 'px';
      w.style.height = r.height + 'px';
      svg.parentNode.insertBefore(w, svg);
      w.appendChild(svg);
      /* ★svg 를 ★흐름 안으로 — 감싸는 쪽이 ★자리를 ★맡았다 */
      svg.style.position = 'static';
      for (const k of ['left', 'top', 'right', 'bottom', 'margin']) svg.style[k] = '';
      svg.style.transform = 'none';
      lifted++;
      continue;
    }
    svg.parentNode.insertBefore(w, svg);
    w.appendChild(svg);
    /* ★svg 쪽은 끈다 — ★클래스가 걸려 있어도 ★인라인이 이긴다.
       ★★⚠️이 한 줄의 ★«지금 참인 전제» — ★2026-10-09 ★실측: 이 레포 ★`css/` 전수에
         ★`transform: … !important` ★선언이 ★★0건이다(⛔주석을 벗기고 센 값 — 안 벗기면 editor-blocks.css:101
         의 ★주석 산문이 ★거짓양성 1건을 낸다). ⇒ ★그래서 ★인라인 `none` 이 ★이긴다.
       ★★⇒ ⛔누가 ★`transform: … !important` 를 ★붙이면 ★이 줄이 ★조용히 ★진다 —
         ★거울이 ★두 번 걸려(−1×−1=＋1) ★「고친 적 없는 것」처럼 보인다.
       ★재는 자 = tests/dom/h2c-svg-transform.dom.spec.js ★H7(computed 가 none 인가 ＋ !important 0건). */
    svg.style.transform = 'none';
    lifted++;
  }
  return lifted;
}

/* ═══ t13B-05 리뷰(지디 261127) — 배열 그림자(data-fx-shadows)를 html2canvas 가 그릴 수 있는 꼴로 (★클론에서만) ═══
 *   ⒜ 프레임·에셋 Inner = 인라인 변수 --fxsh-inner → ::after/::before inset box-shadow. h2c 1.4.1 은 inset 을 «칠»로 잘못 그린다
 *      (실측: 240×200 프레임 Inner y 8 → 아래쪽 84px 통째 빨강 · export-image 의 .cvb-inner 손질과 같은 병) ⇒ 변수를 걷고
 *      같은 그림을 canvas 로 구워 맨 위 자식으로 끼운다(h2c 는 canvas 를 그대로 그린다).
 *   ⒝ 도형 Drop = svg 안 filter · svg 는 overflow visible 로 밖까지 그린다. h2c 는 svg 를 «제 상자 크기 그림»으로 그려 밖이 잘린다
 *      ⇒ 번지는 만큼 svg 상자와 viewBox 를 같이 넓힌다(preserveAspectRatio none 이라 배율 같음 = 같은 그림).
 * ⚠️전제 = 위와 같다(클론이 document 에 붙어 있어야 크기를 잰다). 반환 = 손본 개수(검사가 센다). */
const _fxRgba = (r) => {
  const h = String(r.color || '#000000').replace('#', '');
  const n = parseInt(h.length === 3 ? h.split('').map(c => c + c).join('') : h.slice(0, 6), 16) || 0;
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${Math.max(0, Math.min(1, (r.op ?? 100) / 100))})`;
};
export function prepFxShadowsForH2C(root) {
  if (!root || typeof root.querySelectorAll !== 'function' || typeof window.fxShadowsOf !== 'function') return 0;
  let n = 0;
  const els = [...root.querySelectorAll('[data-fx-shadows]')];
  if (root.matches?.('[data-fx-shadows]')) els.unshift(root);
  for (const el of els) {
    const vis = window.fxShadowsOf(el).filter(r => r.on);
    /* ⒜ */
    if (el.style.getPropertyValue('--fxsh-inner')) {
      el.style.removeProperty('--fxsh-inner');
      const W = el.clientWidth, H = el.clientHeight, inner = vis.filter(r => r.type === 'inner');
      if (W > 0 && H > 0 && inner.length) {
        const k = 2, cv = document.createElement('canvas');
        cv.width = Math.ceil(W * k); cv.height = Math.ceil(H * k);
        const cs = getComputedStyle(el), rad = parseFloat(cs.borderTopLeftRadius) || 0;
        cv.style.cssText = `position:absolute;left:0;top:0;width:${W}px;height:${H}px;pointer-events:none;z-index:${el.classList.contains('asset-block') ? 3 : 2147483647};border-radius:${cs.borderRadius}`;
        const g = cv.getContext('2d');
        g.scale(k, k);
        g.beginPath(); g.roundRect ? g.roundRect(0, 0, W, H, rad) : g.rect(0, 0, W, H); g.clip();
        for (const r of inner.slice().reverse()) {   /* box-shadow 목록은 앞이 위 */
          /* 고리(구멍 뚫린 큰 상자)는 캔버스 «밖»(왼쪽 D)에 그리고 그림자만 끌어온다 — 고리 오른 끝 −D+W+M < 0 */
          const M = W + H + 3 * r.blur + Math.abs(r.x) + Math.abs(r.y) + Math.abs(r.spread) + 10, D = W + 2 * M;
          g.save();
          g.shadowColor = _fxRgba(r); g.shadowBlur = r.blur * k; g.shadowOffsetX = (r.x + D) * k; g.shadowOffsetY = r.y * k;
          g.fillStyle = '#000';
          g.beginPath();
          g.rect(-D - M, -M, W + 2 * M, H + 2 * M);
          const s = r.spread;
          if (W - 2 * s > 0 && H - 2 * s > 0) g.rect(-D + s, s, W - 2 * s, H - 2 * s);
          g.fill('evenodd');
          g.restore();
        }
        el.appendChild(cv);
      }
      n++;
    }
    /* ⒝ */
    const svg = el.classList.contains('shape-block') ? el.querySelector(':scope > svg.shape-svg') : null;
    if (svg && svg.style.overflow === 'visible' && svg.querySelector(':scope > filter[id^="fxsh-"]')) {
      const P = Math.ceil(vis.filter(r => r.type === 'drop').reduce((m, r) => Math.max(m, Math.max(Math.abs(r.x), Math.abs(r.y)) + 1.5 * r.blur + Math.abs(r.spread)), 0)) + 1;
      const W = el.offsetWidth, H = el.offsetHeight;
      const vb = (svg.getAttribute('viewBox') || '0 0 100 100').split(/[\s,]+/).map(Number);
      if (W > 0 && H > 0 && vb[2] > 0 && vb[3] > 0) {
        const sx = vb[2] / W, sy = vb[3] / H;
        svg.setAttribute('viewBox', `${vb[0] - P * sx} ${vb[1] - P * sy} ${vb[2] + 2 * P * sx} ${vb[3] + 2 * P * sy}`);
        Object.assign(svg.style, { width: `${W + 2 * P}px`, height: `${H + 2 * P}px`, left: `${-P}px`, top: `${-P}px` });
        n++;
      }
    }
  }
  /* H2C-FALLBACK-TRANSPARENT-PNG-SHADOW-01 덧 — 자르기 상자의 «그림자만» 캔버스(⒞ 아래 층). 옛 «box-shadow 든 빈 div» 는 h2c 1.4.1 이 그 그림자를 제 상자 «안»에만 그려
   (인텔 탐침 94838417c 앞: 빨강 x 288~579 = 그림자 사각 ∩ 상자) 칠 있는 프레임에 덮여 밖 0 · 안 0 이었다 ⇒ 둥근 사각을 캔버스 «밖»(왼쪽 D)에 그리고 그림자만 끌어온 뒤
   상자 자리를 지운다(CSS 겉 그림자는 상자 밑에 안 그린다) · spread = 사각을 키워 그림 · blur = CSS 와 같은 표준편차(blur/2). 돌려줌 = canvas(._p = 여백) 또는 null(크기 0). */
function _boxShadowCanvas(t, cs, drops) {
  const W = t.offsetWidth, H = t.offsetHeight;
  if (!(W > 0 && H > 0)) return null;
  const P = Math.ceil(drops.reduce((m, r) => Math.max(m, Math.max(Math.abs(r.x), Math.abs(r.y)) + 1.5 * r.blur + Math.max(0, r.spread || 0)), 0)) + 1;
  const cw = W + 2 * P, ch = H + 2 * P, D = cw + 10, rad = parseFloat(cs.borderTopLeftRadius) || 0;
  const cv = document.createElement('canvas'); cv.width = cw; cv.height = ch;
  const g = cv.getContext('2d'); if (!g) return null;
  const rr = (x, y, w, h, r) => { g.beginPath(); if (g.roundRect) g.roundRect(x, y, w, h, Math.max(0, Math.min(r, w / 2, h / 2))); else g.rect(x, y, w, h); };
  for (const r of drops.slice().reverse()) {   // box-shadow 목록은 앞이 위
    const s = r.spread || 0;
    if (W + 2 * s <= 0 || H + 2 * s <= 0) continue;
    g.save(); g.shadowColor = _fxRgba(r); g.shadowBlur = r.blur; g.shadowOffsetX = r.x + D; g.shadowOffsetY = r.y; g.fillStyle = '#000';
    rr(P - s - D, P - s, W + 2 * s, H + 2 * s, rad + s); g.fill(); g.restore();
  }
  g.globalCompositeOperation = 'destination-out'; rr(P, P, W, H, rad); g.fill();
  cv.setAttribute('data-h2c-fxsh', ''); cv._p = P;
  cv.style.cssText = `position:absolute;left:${t.offsetLeft - P}px;top:${t.offsetTop - P}px;width:${cw}px;height:${ch}px;pointer-events:none`;
  return cv;
}
/* ⒞ FIGMA-EXPORT-SHADOW-REFLECTION-SHAPES-01 ④(지디 261206) — 옛 6키 길(data-fx-shadow=on · fxShadows 줄 없음): 블럭(에셋·프레임) 또는 벡터 .vb-inner 의
     인라인 filter drop-shadow 는 h2c 가 못 그린다(그림자 0) ⇒ 클론에서만 바꾼다(라이브 0):
       사각(에셋·프레임) = 같은 값 box-shadow · 벡터 = svg 안 feDropShadow 로 감싸고 그림자 닿는 만큼 svg 상자·viewBox 를 같은 비율로 넓힘(⒝ 와 같은 길 · 내용 자리 그대로)
     ⛔투명 PNG 윤곽 그림자(에셋 그림 알파) = 새 줄(지디 · 사각으로 그림). */
  /* ★옛 6키(data-fx-shadow=on) + 줄 꼴(data-fx-shadows · 프레임·에셋 drop 줄도 filter 사슬이라 h2c 0 — ⒜ 는 inner 만 · ⒝ 는 도형만) 둘 다 */
  const SEL = '[data-fx-shadow="on"]:not([data-fx-shadows]), [data-fx-shadows]';
  const olds = [...root.querySelectorAll(SEL)];
  if (root.matches?.(SEL)) olds.unshift(root);
  for (const el of olds) {
    if (el.hasAttribute('data-h2c-alpha')) continue;   // H2C-FALLBACK-TRANSPARENT-PNG-SHADOW-01 — 알파 윤곽으로 이미 구운 블럭(두 겹 ⛔)
    if (el.classList.contains('shape-block')) continue;   // r1 ① — 도형(타원·별·선…)은 상자 box-shadow 가 틀린 꼴 → 옛 그대로 · 도형 폴백 = ⒝(줄 꼴 svg filter)
    const vec = el.classList.contains('vector-block'), t = vec ? el.querySelector(':scope > .vb-inner') : el;
    if (!t || !/drop-shadow/.test(t.style.filter || '') || typeof window.fxShadowsOf !== 'function') continue;
    const drops = window.fxShadowsOf(el).filter((r) => r.on && r.type === 'drop');
    if (!drops.length) continue;
    t.style.removeProperty('filter');
    if (!vec) {   // 사각 = box-shadow(inner 는 ⒜ 가 캔버스로 그렸다)
      const bs = drops.map((r) => `${r.x}px ${r.y}px ${r.blur}px ${r.spread || 0}px ${_fxRgba(r)}`).join(', ');
      const cs = getComputedStyle(t);
      /* 내용 자르기(overflow ≠ visible) 상자는 h2c 1.4.1 이 제 겉 box-shadow 까지 잘라 0 으로 그린다(인텔 실측: 프레임 칠은 그려지고 그림자만 0) ⇒
         자르기는 그대로 두고 같은 자리·크기·모서리의 «그림자만 든 빈 상자»를 offsetParent 맨 앞(아래 층)에 깐다 · 안 자르는 상자는 제 box-shadow */
      const op = t.offsetParent;
      const sh = cs.overflow !== 'visible' && op ? _boxShadowCanvas(t, cs, drops) : null;
      if (sh) {
        /* r2 ②③ — 바로 앞 형제(배경층·앞 형제 위 · 블럭 아래) · 같은 z-index(떠 있는 카드 z80 의 그림자가 흐름 블럭 밑으로 안 가게) · 같은 transform(돌림·뒤집기) */
        sh.style.zIndex = cs.zIndex;
        if (cs.transform !== 'none') { const o = cs.transformOrigin.split(/\s+/).map(parseFloat), P = sh._p; sh.style.transform = cs.transform; sh.style.transformOrigin = `${(o[0] || 0) + P}px ${(o[1] || 0) + P}px`; }
        t.before(sh);
      } else t.style.boxShadow = bs;
      n++; continue;
    }
    const f = drops[0], rgba = _fxRgba(f);   // 벡터 = 옛 6키 한 줄(줄 꼴 벡터 0)
    const svg = t.querySelector(':scope > svg');
    const W = svg?.clientWidth || 0, H = svg?.clientHeight || 0;
    if (!svg || !W || !H) continue;
    const vb = (svg.getAttribute('viewBox') || `0 0 ${W} ${H}`).split(/[\s,]+/).map(Number);
    if (vb.length !== 4 || !(vb[2] > 0) || !(vb[3] > 0)) continue;
    /* r1 ② — preserveAspectRatio none(늘인 벡터)면 축마다 배율 kx·ky(⒝ 꼴) · 아니면 맞춤 배율 하나 → 여백·오프셋·흐림도 축마다 */
    const none = (svg.getAttribute('preserveAspectRatio') || '').trim().toLowerCase() === 'none';
    const kx = none ? W / vb[2] : Math.min(W / vb[2], H / vb[3]), ky = none ? H / vb[3] : kx;
    const P = Math.ceil(Math.max(Math.abs(f.x), Math.abs(f.y)) + 1.5 * f.blur) + 1, ux = P / kx, uy = P / ky;
    const NS = 'http://www.w3.org/2000/svg', id = `h2cvsh-${n}-${Math.random().toString(36).slice(2, 7)}`;
    const flt = document.createElementNS(NS, 'filter');
    flt.setAttribute('id', id); flt.setAttribute('filterUnits', 'userSpaceOnUse');
    flt.setAttribute('x', String(vb[0] - ux)); flt.setAttribute('y', String(vb[1] - uy)); flt.setAttribute('width', String(vb[2] + 2 * ux)); flt.setAttribute('height', String(vb[3] + 2 * uy));
    const ds = document.createElementNS(NS, 'feDropShadow');
    ds.setAttribute('dx', String(f.x / kx)); ds.setAttribute('dy', String(f.y / ky)); ds.setAttribute('stdDeviation', `${f.blur / 2 / kx} ${f.blur / 2 / ky}`);
    ds.setAttribute('flood-color', rgba);
    flt.appendChild(ds);
    const g = document.createElementNS(NS, 'g'); g.setAttribute('filter', `url(#${id})`);
    while (svg.firstChild) g.appendChild(svg.firstChild);
    svg.append(flt, g);
    svg.setAttribute('viewBox', `${vb[0] - ux} ${vb[1] - uy} ${vb[2] + 2 * ux} ${vb[3] + 2 * uy}`);
    Object.assign(svg.style, { flex: 'none', width: `${W + 2 * P}px`, height: `${H + 2 * P}px`, margin: `${-P}px` });
    n++;
  }
  return n;
}

/* ── H2C-FALLBACK-TRANSPARENT-PNG-SHADOW-01(지디 261206 GO) — 투명 PNG 에셋 그림자 = 알파 윤곽 ──────────────────────
   ⒞ 는 사각(box-shadow / 빈 상자)이라 투명 PNG(윤곽 < 상자)는 화면(filter drop-shadow = 알파)과 다르다 ⇒ 클론에서만 캔버스로 굽는다(라이브 DOM·저장 0):
     ① 그림을 W×H 임시 캔버스에 «화면 자리 그대로»(img 상자 − 블럭 상자) · 잘림 상자(.asset-img-clip 또는 블럭)의 border-radius 로 clip
     ② (W+2P)×(H+2P) 캔버스에 ctx.shadow*(알파를 따름 · blur 표준편차 = CSS drop-shadow 와 같은 blur/2) 로 ① 의 «그림자만» 줄마다(뒤 줄부터 · 원본은 캔버스 밖)
     ③ 그 한 장(그림자만 · 원본은 블럭이 위에 그대로)을 <img data-h2c-fxsh> 로 블럭 바로 앞 형제(자리 −P · 같은 z-index · transform · origin +P) · 블럭 filter 걷고 data-h2c-alpha(⒞ 건너뜀)
   투명 그룹(data-group · 칠 0) = 그룹만 따로 html2canvas(배경 null) 뜬 것을 ① 대신(ⓐ 둘째 · 안 A).
   대상 = 그림 든 에셋(has-image) · 켠 drop 줄 ≥1 · 배경 칠 없음(ⓑ 배경 칠 = 상자가 곧 윤곽 → ⒞ 사각). spread = 캔버스에 없음(ⓒ 실측 전 무시).
   ⛔실패(decode·tainted·크기 상한 maxPx 넘음) = 손 안 대고 넘김 → ⒞ 가 사각(«전과 같음» · ⓔ). 돌려줌 = 구운 블럭 수.
   neutralizeObjectFitForH2C «뒤»에 부른다(그림이 이미 상자 크기 · fill) · prepFxShadowsForH2C «앞». */
export const H2C_ALPHA_MAX_PX = 4096 * 4096;   // 캔버스 넓이 상한(메모리 · 지디 덧 ②) — 넘으면 사각
const _opaqueBg = (c) => !!c && c !== 'transparent' && !/rgba\([^)]*,\s*0(\.0*)?\s*\)$/.test(c);
export async function bakeAlphaShadowsForH2C(root, { maxPx = H2C_ALPHA_MAX_PX } = {}) {
  if (!root || typeof root.querySelectorAll !== 'function' || typeof window.fxShadowsOf !== 'function') return 0;
  let n = 0;
  const dropsOf = (el) => (el.hasAttribute('data-h2c-alpha') ? [] : window.fxShadowsOf(el).filter((r) => r && r.on && r.type === 'drop'));
  /* 알파 원본(W×H 캔버스) → 그림자«만» 구운 img 를 블럭 앞 형제로. 원본은 블럭 자기가 위에 그대로 그린다(두 번 그리면 반투명 픽셀이 진해짐 ⇒ 그림자만). */
  const place = async (el, cs, drops, src) => {
    const W = el.offsetWidth, H = el.offsetHeight;
    const P = Math.ceil(drops.reduce((m, r) => Math.max(m, Math.max(Math.abs(r.x), Math.abs(r.y)) + 1.5 * r.blur), 0)) + 1;
    const cw = W + 2 * P, ch = H + 2 * P, D = cw + 10;
    const cv = document.createElement('canvas'); cv.width = cw; cv.height = ch;
    const g = cv.getContext('2d'); if (!g) return false;
    for (const r of drops.slice().reverse()) {   // 뒤 줄부터(앞 줄이 위) · 원본은 캔버스 «밖»(왼쪽 D)에 그리고 그림자만 끌어온다
      g.save(); g.shadowColor = _fxRgba(r); g.shadowBlur = r.blur; g.shadowOffsetX = r.x + D; g.shadowOffsetY = r.y; g.drawImage(src, P - D, P, W, H); g.restore();
    }
    const url = cv.toDataURL('image/png');   // ⓔ tainted 면 여기서 던짐 → catch = 사각
    const u = document.createElement('img');
    u.setAttribute('data-h2c-fxsh', ''); u.alt = ''; u.src = url;
    const o = (cs.transformOrigin || '').split(/\s+/).map((v) => parseFloat(v));
    u.style.cssText = `position:absolute;left:${el.offsetLeft - P}px;top:${el.offsetTop - P}px;width:${cw}px;height:${ch}px;max-width:none;pointer-events:none;z-index:${cs.zIndex}`
      + (cs.transform && cs.transform !== 'none' ? `;transform:${cs.transform};transform-origin:${(o[0] || 0) + P}px ${(o[1] || 0) + P}px` : '');
    el.before(u);
    try { await u.decode(); } catch (_) {}
    el.style.removeProperty('filter');
    el.setAttribute('data-h2c-alpha', '');
    return true;
  };
  const fits = (el, drops) => {   // 덧 ② 넓이 상한
    const W = el.offsetWidth, H = el.offsetHeight, P = Math.ceil(drops.reduce((m, r) => Math.max(m, Math.max(Math.abs(r.x), Math.abs(r.y)) + 1.5 * r.blur), 0)) + 1;
    return W > 0 && H > 0 && (W + 2 * P) * (H + 2 * P) <= maxPx;
  };
  /* ① 에셋(ⓐ 첫째) — 그림을 화면 자리 그대로(잘림 상자 border-radius clip) W×H 캔버스에 */
  for (const el of [...root.querySelectorAll('.asset-block.has-image')]) {
    try {
      const drops = dropsOf(el);
      if (!drops.length || !fits(el, drops)) continue;
      const cs = getComputedStyle(el);
      if (_opaqueBg(cs.backgroundColor)) continue;   // ⓑ 배경 칠 = 사각(⒞)
      const img = el.querySelector('img.asset-img');
      if (!img || !img.getAttribute('src')) continue;
      try { await img.decode(); } catch (_) { continue; }   // ⓔ decode 실패 = 사각
      if (!img.naturalWidth) continue;
      const W = el.offsetWidth, H = el.offsetHeight;
      const er = el.getBoundingClientRect(), k = er.width / W || 1, ir = img.getBoundingClientRect();
      const clipEl = el.querySelector(':scope > .asset-img-clip') || el, kr = clipEl.getBoundingClientRect();
      const tmp = document.createElement('canvas'); tmp.width = W; tmp.height = H;
      const t = tmp.getContext('2d'); if (!t) continue;
      t.save(); t.beginPath();
      const rad = parseFloat(getComputedStyle(clipEl).borderTopLeftRadius) || 0, cx = (kr.left - er.left) / k, cy = (kr.top - er.top) / k, cW = kr.width / k, cH = kr.height / k;
      if (t.roundRect) t.roundRect(cx, cy, cW, cH, rad); else t.rect(cx, cy, cW, cH);
      t.clip();
      t.drawImage(img, (ir.left - er.left) / k, (ir.top - er.top) / k, ir.width / k, ir.height / k);
      t.restore();
      if (await place(el, cs, drops, tmp)) n++;
    } catch (_) { /* 이 한 장만 «전과 같이»(⒞ 사각) */ }
  }
  /* ② 투명 그룹(ⓐ 둘째 · 안 A) — 그룹만 따로 html2canvas(배경 null) 한 번 = 자식 알파 · 에셋을 먼저 구워 자식 그림자도 든다.
     shortcut: 돌린 그룹(transform) · 상자 밖으로 삐진 자식은 사각/잘림 그대로, 그 꼴 문서가 나오면 bbox 로 넓혀 뜨기. 자식 줄 꼴 그림자(⒞ 전)는 실루엣에 안 든다. */
  const groups = [...root.querySelectorAll('.frame-block[data-group="true"]')];
  for (const el of groups.reverse()) {   // 안쪽 그룹 먼저
    try {
      const drops = dropsOf(el);
      if (!drops.length || !fits(el, drops) || typeof window.html2canvas !== 'function') continue;
      const cs = getComputedStyle(el);
      if (_opaqueBg(cs.backgroundColor) || (cs.backgroundImage && cs.backgroundImage !== 'none') || (cs.transform && cs.transform !== 'none')) continue;   // ⓑ 칠 = 사각
      const src = await window.html2canvas(el, { scale: 1, backgroundColor: null, useCORS: true, logging: false });
      if (!src || !src.width) continue;
      if (await place(el, cs, drops, src)) n++;
    } catch (_) { /* «전과 같이»(⒞ 사각) */ }
  }
  return n;
}

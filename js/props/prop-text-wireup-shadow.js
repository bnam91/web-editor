/* prop-text-wireup-shadow.js
 * Text Shadow controls — toggle / X / Y / blur / color
 * Persist via inline text-shadow + data-shadow-* dataset on contentEl
 */

import { wireHexText, parseHex6, formatHex6, alphaFromText, noticeAlphaText } from './color-picker.js';
import { wireNumberScrub } from './_helpers.js';   // #181 숫자 칸 끌기   /* 색 코드 칸 배선은 «한 자리»(유닛 colorhex) */

export const SHADOW_DEFAULTS = {
  enabled: false,
  x: 2,
  y: 2,
  blur: 4,
  color: '#000000',
  alpha: 50, // 0-100
};

function _hex6(h) {
  if (!h) return '#000000';
  let s = String(h).trim();
  if (s[0] !== '#') s = '#' + s;
  if (s.length === 4) s = '#' + s[1]+s[1] + s[2]+s[2] + s[3]+s[3];
  return /^#[0-9a-f]{6}$/i.test(s) ? s.toLowerCase() : '#000000';
}

function _buildShadowCss({ x, y, blur, color, alpha }) {
  const h = _hex6(color).replace('#','');
  const r = parseInt(h.slice(0,2), 16);
  const g = parseInt(h.slice(2,4), 16);
  const b = parseInt(h.slice(4,6), 16);
  const a = Math.max(0, Math.min(1, (alpha ?? 100) / 100));
  const col = a >= 1 ? `#${h}` : `rgba(${r},${g},${b},${a})`;
  return `${x}px ${y}px ${blur}px ${col}`;
}

/** 현재 contentEl에서 shadow 상태를 읽어 객체로 반환 */
export function readShadowState(contentEl) {
  if (!contentEl) return { ...SHADOW_DEFAULTS };
  const ds = contentEl.dataset || {};
  const enabled = ds.shadowEnabled === 'true';
  const x     = ds.shadowX     !== undefined ? parseInt(ds.shadowX, 10)     : SHADOW_DEFAULTS.x;
  const y     = ds.shadowY     !== undefined ? parseInt(ds.shadowY, 10)     : SHADOW_DEFAULTS.y;
  const blur  = ds.shadowBlur  !== undefined ? parseInt(ds.shadowBlur, 10)  : SHADOW_DEFAULTS.blur;
  const color = ds.shadowColor || SHADOW_DEFAULTS.color;
  const alpha = ds.shadowAlpha !== undefined ? parseInt(ds.shadowAlpha, 10) : SHADOW_DEFAULTS.alpha;
  return {
    enabled,
    x: isNaN(x) ? SHADOW_DEFAULTS.x : x,
    y: isNaN(y) ? SHADOW_DEFAULTS.y : y,
    blur: isNaN(blur) ? SHADOW_DEFAULTS.blur : blur,
    color,
    alpha: isNaN(alpha) ? SHADOW_DEFAULTS.alpha : alpha,
  };
}

/** 사용자 그림자 css(Shadow 절이 켜진 때만 · 아니면 '') — 글자칸 dataset 에서 읽는다.
 *  ★Effects 글로우(js/effects-glow.js)가 text-shadow 를 «합성»할 때 사용자 몫을 다시 만드는 자리(같은 _buildShadowCss). */
export function textUserShadowCss(contentEl) {
  const st = readShadowState(contentEl);
  return st.enabled ? _buildShadowCss(st) : '';
}

export const TEXT_SHADOW_KEYS = ['shadowEnabled', 'shadowX', 'shadowY', 'shadowBlur', 'shadowColor', 'shadowAlpha'];

/** 데이터 → 화면 «한 문» — 패널 _apply 와 Effects 「그림자」 카드(추가·✕)가 같이 쓴다.
 *  s = readShadowState 꼴 · null = 키 «전부» 지움(✕ — 켜기 전 바이트로).
 *  ★text-shadow 는 «합성 문»(js/effects-glow.js fxComposeTextShadow)으로 쓴다: [Effects 글로우 겹, 이 사용자 그림자].
 *    ⛔통째로 대입하지 마라 — 글로우를 지운다(시험 effects-glow G3). 합성 문이 없는 판(단위 대역)은 옛 대입. */
export function writeTextShadow(el, s) {
  if (!el) return;
  const userCss = s && s.enabled ? _buildShadowCss(s) : '';
  if (typeof window !== 'undefined' && typeof window.fxComposeTextShadow === 'function') window.fxComposeTextShadow(el, userCss);
  else el.style.textShadow = userCss;
  if (!s) {
    TEXT_SHADOW_KEYS.forEach(k => { delete el.dataset[k]; });
    if (el.getAttribute('style') === '') el.removeAttribute('style');
  } else {
    el.dataset.shadowEnabled = s.enabled ? 'true' : 'false';
    // 항상 dataset에 값 저장 (off여도 복원 시 슬라이더 위치 유지)
    el.dataset.shadowX = String(s.x);
    el.dataset.shadowY = String(s.y);
    el.dataset.shadowBlur = String(s.blur);
    el.dataset.shadowColor = _hex6(s.color);
    el.dataset.shadowAlpha = String(s.alpha);
  }
  // 0919r3 textshadow: 글자 그라데이션이면 그림자를 글자 «뒤»(drop-shadow)로 — 파생값 갱신
  window.syncTextGradShadow?.(el);
}

/** Wire up the Shadow controls in the right panel */
export function wireShadowSection({ ctx, initial }) {
  /* ★t4-01 — 조절칸은 옛 절이나 Effects 「그림자」 카드(js/effects-shadow.js) 둘 중 «한 곳»에 산다(id 같음). */
  if (!document.getElementById('txt-shadow-controls')) return;

  const onChk  = document.getElementById('txt-shadow-on');
  const xSli   = document.getElementById('txt-shadow-x-slider');
  const xNum   = document.getElementById('txt-shadow-x-number');
  const ySli   = document.getElementById('txt-shadow-y-slider');
  const yNum   = document.getElementById('txt-shadow-y-number');
  const bSli   = document.getElementById('txt-shadow-blur-slider');
  const bNum   = document.getElementById('txt-shadow-blur-number');
  const cPick  = document.getElementById('txt-shadow-color');
  const cHex   = document.getElementById('txt-shadow-color-hex');
  const cAlpha = document.getElementById('txt-shadow-color-alpha');
  const cSwatch= cPick?.closest('.prop-color-swatch');
  const ctrls  = document.getElementById('txt-shadow-controls');

  // 내부 state (initial 복제)
  const s = { ...SHADOW_DEFAULTS, ...(initial || {}) };

  const _setCtrlsDisabled = (disabled) => {
    if (!ctrls) return;
    ctrls.style.display = disabled ? 'none' : 'block';
  };

  const _apply = () => {
    if (!ctx.contentEl) return;
    writeTextShadow(ctx.contentEl, s);
    if (cSwatch) {
      const h = _hex6(s.color).replace('#','');
      const r = parseInt(h.slice(0,2), 16);
      const g = parseInt(h.slice(2,4), 16);
      const b = parseInt(h.slice(4,6), 16);
      const a = Math.max(0, Math.min(1, s.alpha / 100));
      cSwatch.style.background = a >= 1 ? '#'+h : `rgba(${r},${g},${b},${a})`;
    }
  };

  // 초기 상태 — 옛 절(토글 있음)만. Effects 카드엔 토글이 없고 눈이 숨겨도 조절칸은 보인다(js/effects-shadow.js)
  if (onChk) _setCtrlsDisabled(!s.enabled);

  // 토글
  if (onChk) {
    onChk.addEventListener('change', () => {
      s.enabled = !!onChk.checked;
      _setCtrlsDisabled(!s.enabled);
      _apply();
      window.pushHistory?.();   // push-after(0.9.14 94행) — tests/unit/prop-push-after PA-9
    });
  }

  // X
  const _setX = (v) => {
    v = Math.max(-20, Math.min(20, isNaN(v) ? 0 : v));
    s.x = v;
    if (xSli) xSli.value = String(v);
    if (xNum) xNum.value = String(v);
    _apply();
  };
  xSli?.addEventListener('input',  e => _setX(parseInt(e.target.value, 10)));
  xSli?.addEventListener('change', () => window.pushHistory?.());
  xNum?.addEventListener('input',  e => _setX(parseInt(e.target.value, 10)));
  xNum?.addEventListener('change', () => window.pushHistory?.());

  // Y
  const _setY = (v) => {
    v = Math.max(-20, Math.min(20, isNaN(v) ? 0 : v));
    s.y = v;
    if (ySli) ySli.value = String(v);
    if (yNum) yNum.value = String(v);
    _apply();
  };
  ySli?.addEventListener('input',  e => _setY(parseInt(e.target.value, 10)));
  ySli?.addEventListener('change', () => window.pushHistory?.());
  yNum?.addEventListener('input',  e => _setY(parseInt(e.target.value, 10)));
  yNum?.addEventListener('change', () => window.pushHistory?.());

  // Blur
  const _setB = (v) => {
    v = Math.max(0, Math.min(40, isNaN(v) ? 0 : v));
    s.blur = v;
    if (bSli) bSli.value = String(v);
    if (bNum) bNum.value = String(v);
    _apply();
  };
  bSli?.addEventListener('input',  e => _setB(parseInt(e.target.value, 10)));
  bSli?.addEventListener('change', () => window.pushHistory?.());
  bNum?.addEventListener('input',  e => _setB(parseInt(e.target.value, 10)));
  bNum?.addEventListener('change', () => window.pushHistory?.());

  /* #181(B8 Q1 · 지디 ⓒ) — 숫자 칸 아이콘 좌우 끌기 = 칸 input/change(위 배선 그대로 · 끌기 끝 change 한 번 = 이력 한 칸) */
  for (const [n, mn, mx] of [[xNum, -20, 20], [yNum, -20, 20], [bNum, 0, 40]]) if (n) wireNumberScrub(document.getElementById(`${n.id}-scrub`), n, { min: mn, max: mx });

  // 색상
  cPick?.addEventListener('input', () => {
    s.color = _hex6(cPick.value);
    if (cHex) cHex.value = s.color.replace('#','').toUpperCase();
    _apply();
  });
  cPick?.addEventListener('change', () => window.pushHistory?.());
  /* 그림자색 hex — 배선은 color-picker.js 의 wireHexText 한 자리(2026-09-21 픽스 라운드).
     손사본이던 때는 blur 복원은 있었지만 무효값이 «말없이» 무시됐다(빨간 표시 없음). */
  wireHexText(cHex, {
    parse: parseHex6,
    format: formatHex6,
    getCurrent: () => _hex6(s.color),
    onApply: (v) => { s.color = v; if (cPick) cPick.value = v; _apply(); },
    onCommit: () => window.pushHistory?.(),
  });
  cAlpha?.addEventListener('input', () => {
    const p = alphaFromText(cAlpha.value);
    if (p === null) return;
    s.alpha = p;
    _apply();
  });
  cAlpha?.addEventListener('blur', () => { if (cAlpha) cAlpha.value = String(s.alpha); });
  cAlpha?.addEventListener('change', () => { noticeAlphaText(cAlpha.value, s.alpha); window.pushHistory?.(); });
}

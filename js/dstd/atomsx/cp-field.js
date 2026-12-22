/* tools/dstd-sync.sh 가 씀 · 손으로 고치지 마 */
/* atomsx/cp-field.js — 색판(채도·명도 네모 + 손잡이) · 앱 color-picker.js _ensurePopover() 단색 판 마크업 그대로 · 자리·색 = _syncSolidUI() 식 그대로 */
/* 앱 color-picker.js:25 rgbToHsv · :38 hsvToRgb 그대로 옮김(export 없음) */
function rgbToHsv(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  const d = max - min;
  let h = 0;
  if (d !== 0) {
    if (max === r) h = ((g - b) / d) % 6;
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h *= 60; if (h < 0) h += 360;
  }
  return { h, s: max === 0 ? 0 : d / max, v: max };
}
function hsvToRgb(h, s, v) {
  const c = v * s, x = c * (1 - Math.abs(((h / 60) % 2) - 1)), m = v - c;
  let r = 0, g = 0, b = 0;
  if      (h <  60) { r = c; g = x; }
  else if (h < 120) { r = x; g = c; }
  else if (h < 180) { g = c; b = x; }
  else if (h < 240) { g = x; b = c; }
  else if (h < 300) { r = x; b = c; }
  else              { r = c; b = x; }
  return { r: (r + m) * 255, g: (g + m) * 255, b: (b + m) * 255 };
}
const hex2 = (n) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0');
const hexFromHsv = (h, s, v) => { const { r, g, b } = hsvToRgb(h, s, v); return '#' + hex2(r) + hex2(g) + hex2(b); };

export const atom = {
  id: 'ctrl-cp-field', key: 'cpfield', name: '색판(채도·명도 + 손잡이)', group: 'picker',
  cls: 'goya-cp-spectrum', src: 'color-picker.js:165 _ensurePopover() (자리·색 = :279 _syncSolidUI)',
  mark: 'div.goya-cp-spectrum-wrap › div.goya-cp-spectrum(배경 = 색조 순색) › div.goya-cp-reticle(left = 채도% · top = (1−명도)% · 배경 = 지금 색)',
  vars: '색 HEX 6자리(예 3B82F6 · 없으면 3B82F6)',
  status: '됨',
  note: '앱 함수 없음 — color-picker.js _ensurePopover() 단색 판(data-panel="solid") 첫 덩어리 마크업 그대로(165~169줄) · 색조 배경·손잡이 자리·손잡이 색 = _syncSolidUI()(282~293줄) 식 그대로(rgbToHsv·hsvToRgb 는 export 없어 옮겨 적음).<br>★칸 높이 24px 넘음 — 실제 높이 = 212px(감쌈 위 여백 4 + 네모 208×208) · 폭 = 네모 208px + 감쌈 좌우 여백 16씩(팝오버 240 폭 기준) · 분자·모듈에서 줄 통째로 씀.<br>그림만 — 끌기(_drag) 배선 안 부름 · 앱 견본 class(goya-cp-swatch · prop-color-swatch) 안 씀 → 누름이 진짜 팝오버를 안 엶.',
  draw(A, v) {
    const m = /^#?([0-9a-f]{6})$/i.exec(typeof v === 'string' ? v.trim() : '');
    const hex = '#' + (m ? m[1] : '3B82F6');
    const n = parseInt(hex.slice(1), 16);
    const c = rgbToHsv(n >> 16, (n >> 8) & 255, n & 255);
    return `<div class="goya-cp-spectrum-wrap"><div class="goya-cp-spectrum" data-el="spectrum" style="background:${hexFromHsv(c.h, 1, 1)};"><div class="goya-cp-reticle" data-el="reticle" style="left:${c.s * 100}%;top:${(1 - c.v) * 100}%;background:${hexFromHsv(c.h, c.s, c.v)};"></div></div></div>`;
  },
  states: [['파랑(기본)', '3B82F6'], ['빨강', 'FF0000'], ['흰색', 'FFFFFF'], ['검정', '000000'], ['연두 흐림', '8FBF7A']],
};

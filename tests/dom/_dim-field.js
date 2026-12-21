/* _dim-field.js — 흐린 칸 읽기 한 벌(S1 0.9.15 · DISABLED-TEXT-INPUT-TO-ARIA-01 · 지디 261212 조건 ③)
 *   글·숫자 칸 흐림 = readonly + aria-disabled + title(native disabled 0) · color·select·button 흐림 = disabled 그대로.
 *   페이지 안 함수(page.evaluate 몸에서 부름) — test.beforeEach 에서 installDimField(page) 한 번(addInitScript = 다음 탐색마다 섬).
 *   window.__dimField(e)  = 글 칸 흐림 규약 그대로: aria-disabled==='true' && readOnly && !disabled
 *   window.__dimState(e)  = true(그 칸 꼴대로 흐림) · false(산 칸 = disabled·readOnly·aria-disabled 다 없음) · 'mixed:…'(반쪽 = 빨강 거리)
 *     ★OR 한 속성으로 «흐림» 이라 치지 않는다 — 글 칸은 셋 다 서야 true · 하나도 없어야 false. */
const SRC = () => {
  const textlike = (e) => (e.tagName === 'INPUT' && /^(text|number|search|tel|url|email|)$/.test(e.type)) || e.tagName === 'TEXTAREA';
  window.__dimField = (e) => !!e && e.getAttribute('aria-disabled') === 'true' && e.readOnly === true && !e.disabled;
  window.__dimState = (e) => {
    if (!e) return null;
    const aria = e.getAttribute('aria-disabled') === 'true', ro = !!e.readOnly, dis = !!e.disabled;
    if (!aria && !ro && !dis) return false;
    if (textlike(e) ? window.__dimField(e) : dis) return true;
    return `mixed:${e.tagName.toLowerCase()}${e.type ? '/' + e.type : ''} aria=${aria} ro=${ro} dis=${dis}`;
  };
  window.__dimMark = (e) => { const s = window.__dimState(e); return s === true ? '[dis]' : s ? `[${s}]` : ''; };   // 칸 이름 뒤 표 — 반쪽이면 그 꼴을 그대로 적어 기대와 어긋남
};
async function installDimField(page) { await page.addInitScript(SRC); }
module.exports = { installDimField };

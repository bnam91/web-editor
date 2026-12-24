/* settings-allow.js — 279 SEC-SETTINGS-SET-NO-ALLOWLIST-01: settings:set 으로 «렌더러가 보낸 패치»만 거른다(지디 261128 보안 리뷰 곁 · 261205 OK).
   허용 목록 정본 = 렌더러가 실제로 쓰는 키(js/settings/settings-modal.js onSave · PROVIDERS · SHORTCUT_ACTIONS · EASTER_EGGS).
   ⛔모달에 키·항목을 더하면 여기도 더한다 — 빠지면 그 설정이 저장 때마다 거절된다(warn · 답 _rejected 로 드러남).
   ⛔main 만 쓰는 키(version · betaChannel · autoExternalizeDefaultOn)·경로형 키는 목록 밖 = 거절. main 쪽 writeSettings 길은 거르지 않는다.
   시험: tests/unit/settings-allowlist-279.test.js */
'use strict';
const isObj = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
const str = (v) => typeof v === 'string';
const bool = (v) => typeof v === 'boolean';
const spec = (v) => str(v) && /^[A-Za-z0-9+]*$/.test(v);   // 단축키 꼴 'Meta+Shift+KeyG'
// DESIGN-TAB-STD-IMPORT-01: { form, lang } 두 열쇠만 · 열거형 밖·다른 열쇠(__proto__ 포함) 거절
const panelLabelStyle = (v) => isObj(v) && Object.getPrototypeOf(v) === Object.prototype
  && Object.keys(v).every((k) => k === 'form' || k === 'lang')
  && ['asis', 'short', 'top', 'none'].includes(v.form) && ['en', 'ko'].includes(v.lang);
const TOP = { autoExternalizeOnOpen: bool, showScratchLinkEdges: bool, higgsfieldModel: str, panelLabelStyle };
const NESTED = {
  apiKeys:    { names: ['openai', 'gemini', 'anthropic', 'removebg'], ok: str },
  shortcuts:  { names: ['addGap', 'addText', 'addAsset', 'addSection', 'pinToggle', 'groupBlocks', 'ungroup', 'wrapInFrame'], ok: spec },
  easterEggs: { names: ['fkeyHotkeys', 'jokerBlock', 'highlightBMode', 'penMode', 'hideGapLayers', 'freeLayoutAnalyze', 'textEffect', 'iconMode', 'badgeTransform', 'youtubeThumb'], ok: bool },
};

/** patch = 렌더러 패치 · cur = 지금 설정(readSettings) → { patch: 거른 것, rejected: ['키' | '윗키.안키'] } */
function filterSettingsPatch(patch, cur) {
  const out = {}, rejected = [];
  if (!isObj(patch)) return { patch: out, rejected };
  for (const [k, v] of Object.entries(patch)) {
    /* Object.hasOwn — TOP·NESTED 가 평범한 객체라 TOP['toString'] 이 Object.prototype 함수를 찾아 «허용»됐다(리뷰 r1 · 자기 키 __proto__ 는 던졌다) */
    if (Object.hasOwn(TOP, k)) { if (TOP[k](v)) out[k] = v; else rejected.push(k); continue; }
    const n = Object.hasOwn(NESTED, k) ? NESTED[k] : null;
    if (!n || !isObj(v)) { rejected.push(k); continue; }
    /* 지금 파일에 이미 든 이름도 받는다 — 모달 초안이 {...cur.shortcuts} 를 통째 다시 싣는다(옛 단축키 이름이 저장마다 거절로 쌓이지 않게) */
    const known = new Set([...n.names, ...Object.keys(isObj(cur) && isObj(cur[k]) ? cur[k] : {})]);
    out[k] = {};
    for (const [nk, nv] of Object.entries(v)) {
      if (nk !== '__proto__' && known.has(nk) && (nv === null || n.ok(nv))) out[k][nk] = nv; else rejected.push(k + '.' + nk);   // null = 지우기 뜻(옛 파일 apiKeys.openai null · 지디 261205)
    }
  }
  return { patch: out, rejected };
}

module.exports = { filterSettingsPatch };

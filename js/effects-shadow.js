/* ═══════════════════════════════════════════════════════════════════════════
   EFFECTS 식구② — 그림자 (2026-10-06 · 현빈 「쉐도우도 넣어주고」 · 지디 승인)
   ─────────────────────────────────────────────────────────────────────────────
   ★이 파일이 하는 일 = js/effects-registry.js 에 «식구 하나»를 등록하는 것. 그게 전부다.
     ⇒ 패널 세 곳·index.html 의 절 그리개는 ★한 줄도 안 바뀐다(「계속 추가예정」의 값).
   ★기법 = `filter: drop-shadow(x y blur color)` — 블럭 «자기» 인라인 속성 하나(반사와 같은 결).
     ⛔box-shadow 로 바꾸지 마라 — 도형은 svg 실루엣이고 에셋은 투명 png 가 올 수 있어
       «상자»에 그림자를 치면 모양이 틀린다(선례: js/blocks/modal-block.js:96 주석 — 줌은 clip-path 라
       box-shadow 를 못 써 drop-shadow 로 갔다).
     ★인라인이라 저장본에 그대로 남는다 ⇒ 문서를 열 때 다시 그릴 일이 없다(반사와 같다).
   ★대상 = ★도형·에셋·프레임(1017a7, 현빈 발주 「프레임블럭에 이펙트에 쉐도우 추가기능」).
     ★텍스트는 ★t4-01(2026-11-09)부터 «옛 텍스트 그림자»로 잇는다(아래 「텍스트 갈래」 — filter 아님 · 새 키 아님).
     그 전 판단(아래 둘)은 «filter 그림자를 텍스트에 걸지 마라»로서 여전히 참이다 —
     텍스트는 「Shadow」 절이 Effects 절 «바로 위»에 이미 있었다(js/props/prop-text-template.js).
     거기 또 카드를 만들면 같은 것이 두 벌이 된다(이 레포의 고질). 그리고 텍스트는 style.filter 를
     글자 그라데이션이 이미 쓴다(js/props/text-block-color.js:268,371) — 우리가 덮으면 그걸 끈다.
     ⇒ 명부의 `supports(el)` 가 그 가름을 «한 자리»에서 한다.
   ★★미해결 — frame-block 은 자식을 가진 «컨테이너»다. drop-shadow 는 «실루엣»(자식 포함) 전체에
     그림자를 친다. ⌘G 그룹처럼 배경이 투명한 프레임은 상자가 아니라 ★자식마다 그림자가 생긴다.
     box-shadow 로 바꾸는 길은 위 ⛔(도형·에셋 때문)이 막는다 ⇒ ★사실만 적어 둔다(별건으로 안 뗀다).
   ★값 — ⛔내가 지어내지 않았다. 텍스트 「Shadow」 절의 정본을 그대로 빌렸다:
     기본값 = js/props/prop-text-wireup-shadow.js `SHADOW_DEFAULTS`(x 2 · y 2 · blur 4 · #000000 · 50%)
     범위   = 그 절의 슬라이더 그대로(x·y −20~20 · blur 0~40 · 불투명도 0~100)
     라벨   = 그 절과 같은 말(X · Y · Blur · 색상) — 새 사용자 문장 0.
   ★정본 = dataset 키 여섯 `fxShadow`('on'|'off' · 없음 = 효과 없음) ·
     `fxShadowX` · `fxShadowY` · `fxShadowBlur` · `fxShadowColor` · `fxShadowOp`.
     키가 하나도 없고 흔적도 없으면 «아무것도 안 만진다» ⇒ 옛 문서 바이트 동일.
     'off' = 눈을 끈 상태(값 보존 · 그리지 않음) · ✕ = 키 «전부» 지움. (반사와 같은 규약 U8)
   ★여백 — 그림자는 ⛔자리를 «안» 먹는다(반사와 다르다). 아래 블럭을 밀지 않는다 —
     그림자가 이웃 위로 번지는 것이 정상이다(선례: js/blocks/mockup-block.js:109 가 그냥 번지게 둔다).
     ⇒ HOST_MARGIN_Y_KEYS 에 ★키를 더하지 않는다.
   ═══════════════════════════════════════════════════════════════════════════ */
import { registerFxType, fxIsCardOpen, fxSetCardOpen } from './effects-registry.js';
import { readShadowState, writeTextShadow, TEXT_SHADOW_KEYS } from './props/prop-text-wireup-shadow.js';
import { textShadowControlsHtml } from './props/prop-text-template.js';
import { clampEllipseShadow, ELL_SH_COLOR, ELL_SH_BLUR, ELL_SH_DY, ELL_SH_OPA_MAX } from './shape-ellipse.js';

export const FX_SHADOW_KEYS = ['fxShadow', 'fxShadowX', 'fxShadowY', 'fxShadowBlur', 'fxShadowColor', 'fxShadowOp'];
/* ★텍스트 「Shadow」 절(prop-text-wireup-shadow.js SHADOW_DEFAULTS)에서 빌린 값 — 손으로 고른 수가 아니다. */
export const FX_SHADOW_DEFAULTS = { x: 2, y: 2, blur: 4, color: '#000000', op: 50 };
/* t13B-05 — spread 범위는 옛 정본에 없던 칸이라 X 범위를 빌렸다(⛔R4 피그마 실측 전 임시 · 다른 칸은 옛 범위 그대로). */
export const FX_SHADOW_RANGES = { x: [-20, 20], y: [-20, 20], blur: [0, 40], spread: [-20, 20], op: [0, 100] };

/** ★★「반사에 그림자가 비치나」 — ★결론: ★안 비친다(실측). ★이 줄이 참값이다.
 *  ★역사 — 지디 1차 판정(2026-10-06)은 「비치는 것이 맞다 · 진짜 거울이 그렇다」였다. 같은 판정이 건 조건
 *    ㉠(「★먼저 재라 · ★이상하면 멈추고 알려라」)대로 재 보니 반대였고, 멈추고 알렸다.
 *    ⇒ ★지디가 그 자리에서 ★자기 판정을 ★철회했다(2026-10-06 · 「내 『자연스러움』은 내 머릿속 모형이었고
 *      브라우저는 다르게 한다」). ⛔그러니 이 파일은 ★「지디 판정과 어긋난 상태」가 ★아니다 — ★합의된 사실이다.
 *  ★실측(2026-10-06 · 크로미움 · 도형 100×100 · 반사 gap0/len100/op100 · 그림자 x=30 y=0 blur=0 검정 100%):
 *      블럭 «옆»(y −60~−10, x +100~+110) = 진한 그림자 ✔
 *      반사 띠(y 0~+80, 같은 x)          = ★흰색 그대로(반사 자체는 그 띠에 또렷이 보인다 — 양성대조 됨)
 *    ⇒ 크로미움은 `-webkit-box-reflect` 에 `filter: drop-shadow()` 를 ★안 비춘다.
 *  ★지금 값 = 실측된 사실. ⛔「끄는 길」은 필요 없어졌다(이미 안 비친다) — 열어야 할 때 드는 길을 적어 둔다:
 *    비추게 하려면 그림자를 filter 가 아니라 «반사가 비추는 것»(블럭이 그리는 그림 자체)으로 만들어야 한다
 *    — 도형은 svg 안 feDropShadow, 에셋은 블럭 안 한 겹.
 *    ★★그건 ★«별건»으로 뗐다(지디 2026-10-06) — ⛔이 레인에서 하지 마라. 현빈께는 ★사실만 전한다.
 *  지키는 그물: tests/dom/effects-registry.dom.spec.js A7(양성·음성대조 포함 — 이 사실이 바뀌면 빨강). */
export const SHADOW_SHOWS_IN_REFLECTION = false;   /* ★«스위치»가 아니라 ★실측 기록이다(코드가 안 읽는다 · A7 이 읽어 잠근다) */

const _int = (raw, [lo, hi], d) => {
  const n = typeof raw === 'string' && raw.trim() !== '' ? Number(raw) : (typeof raw === 'number' ? raw : NaN);
  if (!Number.isFinite(n)) return d;
  return Math.max(lo, Math.min(hi, Math.round(n)));
};
const _hex6 = (h) => {
  let s = String(h ?? '').trim();
  if (s && s[0] !== '#') s = '#' + s;
  if (s.length === 4) s = '#' + s[1] + s[1] + s[2] + s[2] + s[3] + s[3];
  return /^#[0-9a-f]{6}$/i.test(s) ? s.toLowerCase() : FX_SHADOW_DEFAULTS.color;
};

/** 효과 읽기 — {state:'none'|'on'|'off', x, y, blur, color, op}. ★패널·그리개·시험이 «같은 이 함수»를 본다.
 *  t13B-05 — 다중(fxShadows) 블럭이면 첫 줄을 옛 꼴로 돌려준다(옛 호출자·그리드 대리는 그대로). */
export function fxShadowOf(el) {
  const ds = (el && el.dataset) || {};
  if (ds.fxShadows !== undefined) {
    const r = fxShadowsOf(el)[0];
    return r ? { state: r.on ? 'on' : 'off', x: r.x, y: r.y, blur: r.blur, color: r.color, op: r.op } : { state: 'none', ...FX_SHADOW_DEFAULTS };
  }
  const state = ds.fxShadow === 'on' ? 'on' : (ds.fxShadow === 'off' ? 'off' : 'none');
  const D = FX_SHADOW_DEFAULTS, R = FX_SHADOW_RANGES;
  return { state, x: _int(ds.fxShadowX, R.x, D.x), y: _int(ds.fxShadowY, R.y, D.y),
    blur: _int(ds.fxShadowBlur, R.blur, D.blur), color: _hex6(ds.fxShadowColor || D.color), op: _int(ds.fxShadowOp, R.op, D.op) };
}

/* ═══ t13B-05 다중 그림자 (현빈 261119 · 피그마 Effects 꼴) ═══════════════════════
   정본 = dataset `fxShadows` 한 키 = JSON 배열 [{type:'drop'|'inner', on, x, y, blur, spread, color, op}] (배열 순서 = 목록 순서 · 앞 줄이 위에 그려진다).
   ★옛 납작 6키는 «drop 한 줄»로 읽힌다(fxShadowsOf) ⇒ 안 만진 옛 문서는 바이트 그대로.
   ★쓸 때(_writeRows) — 목록이 «spread 0 · 정수 · 옛 범위 안의 drop 한 줄»이면 옛 6키로 쓴다(옛 setFxShadow 와 같은 바이트 ·
     그 꼴의 시험·t13B-01/02 선택자가 그대로 산다). 그 밖(줄 둘 이상 · inner · spread · 소수)은 배열만 남기고 6키는 지운다 — ⛔두 벌 동시 0.
   ★저장값은 범위로 안 죈다(원 이너 그림자 변환값 4.8px·blur>40 이 살아야 한다) — 죄는 것은 사람이 고칠 때(patch)뿐.
   대상 = 도형·프레임·에셋(_multiEl). 텍스트·그리드·그리드 원 대리는 옛 한 벌 그대로(R6). inner·spread = 도형·프레임만(_innerOk · 에셋은 R2 실측 대기). */
export const FX_SHADOWS_KEY = 'fxShadows';
const _r3 = (n) => Math.round(n * 1000) / 1000;
const _num = (raw, d) => {
  const n = typeof raw === 'number' ? raw : (typeof raw === 'string' && raw.trim() !== '' ? Number(raw) : NaN);
  return Number.isFinite(n) ? _r3(n) : d;
};
/** 한 줄 정규화(읽기) — 모르는 값은 기본값 · 범위로는 안 죈다(위). */
export function fxShadowRow(r = {}) {
  const D = FX_SHADOW_DEFAULTS;
  return { type: r.type === 'inner' ? 'inner' : 'drop', on: r.on !== false,
    x: _num(r.x, D.x), y: _num(r.y, D.y), blur: Math.max(0, _num(r.blur, D.blur)), spread: _num(r.spread, 0),
    color: _hex6(r.color || D.color), op: Math.max(0, Math.min(100, _num(r.op, D.op))) };
}
/* ═══ t13B-05 W4 — 원 옛 «이너 그림자»(dataset.ellipseShadow 세기 1~100 · js/shape-ellipse.js 상수) 흡수 (현빈 D1 · R1 · 대성 261127) ═══
   ★열 때는 «읽기만» 새 꼴 — fxShadowsOf 가 inner 한 줄로 보여 줄 뿐 키·그림(옛 eish 필터)은 그대로(열기만으로 문서가 안 바뀜).
   ★저장 바이트는 사용자가 그 블럭의 그림자를 고칠 때만 바뀐다 — setFxShadows 가 옛 키를 걷고 배열로 적는다(옛 그리개가 eish 필터를 걷음).
   변환(viewBox 지름 100 · svg preserveAspectRatio none ⇒ 화면 px = 값 × H/100): y = DY·H/100 · blur = 2·BLUR·H/100(σ = blur/2) · op = 세기×OPA_MAX(%) ·
   정원은 새 필터 글자가 옛 글자와 같다(F1 · DOM E1 픽셀 차 0) · 타원은 옛 blur 가 축마다 달라 차이가 난다(R1 허용 · DOM E2 기록). */
export function fxShadowFromEllipse(strength, H) {
  const v = clampEllipseShadow(strength);
  if (v === null) return null;
  const h = Number(H) > 0 ? Number(H) : 100;
  return { type: 'inner', on: true, x: 0, y: _r3(ELL_SH_DY * h / 100), blur: _r3(2 * ELL_SH_BLUR * h / 100), spread: 0, color: _hex6(ELL_SH_COLOR), op: _r3(v * ELL_SH_OPA_MAX) };
}
const _oldEllipseRow = (el) => (el && el.dataset && el.dataset.ellipseShadow !== undefined && _cls(el, 'shape-block') && el.dataset.shapeType === 'ellipse'
  ? fxShadowFromEllipse(el.dataset.ellipseShadow, fxShadowBoxPx(el)[1]) : null);
/** 목록 읽기 — ★그리개·패널·시험이 보는 한 문. 깨진 JSON = 빈 목록(키는 남긴다 · 지우지 않는다). */
export function fxShadowsOf(el) {
  const ds = (el && el.dataset) || {};
  if (ds.fxShadows !== undefined) {
    let a = null; try { a = JSON.parse(ds.fxShadows); } catch (_) { a = null; }
    return Array.isArray(a) ? a.filter(r => r && typeof r === 'object').map(fxShadowRow) : [];
  }
  const fx = fxShadowOf(el);
  const rows = fx.state === 'none' ? [] : [{ type: 'drop', on: fx.state === 'on', x: fx.x, y: fx.y, blur: fx.blur, spread: 0, color: fx.color, op: fx.op }];
  const old = _oldEllipseRow(el);
  if (old) rows.push(old);
  return rows;
}
const _FLAT_NUM = [['x', 'fxShadowX'], ['y', 'fxShadowY'], ['blur', 'fxShadowBlur'], ['op', 'fxShadowOp']];
/** 옛 6키로 옮겨 적을 수 있는 목록인가(위 «쓸 때»). */
export function fxShadowsFlatAble(rows) {
  const r = rows && rows.length === 1 ? rows[0] : null;
  return !!r && r.type === 'drop' && r.spread === 0
    && _FLAT_NUM.every(([k]) => Number.isInteger(r[k]) && r[k] >= FX_SHADOW_RANGES[k][0] && r[k] <= FX_SHADOW_RANGES[k][1]);
}
/** 목록 → dataset. 옛 꼴로 쓸 땐 «있던 키 · 기본값과 다른 값»만 적는다(옛 setFxShadow 가 남기는 키 묶음과 같게). */
function _writeRows(ds, rows) {
  if (!rows.length) { FX_SHADOW_KEYS.forEach(k => { delete ds[k]; }); delete ds.fxShadows; return; }
  if (fxShadowsFlatAble(rows)) {
    const r = rows[0], D = FX_SHADOW_DEFAULTS;
    delete ds.fxShadows;
    ds.fxShadow = r.on ? 'on' : 'off';
    for (const [k, key] of _FLAT_NUM) if (ds[key] !== undefined || r[k] !== D[k]) ds[key] = String(r[k]);
    if (ds.fxShadowColor !== undefined || r.color !== D.color) ds.fxShadowColor = r.color;
    return;
  }
  FX_SHADOW_KEYS.forEach(k => { delete ds[k]; });
  ds.fxShadows = JSON.stringify(rows.map(r => ({ type: r.type, on: r.on, x: r.x, y: r.y, blur: r.blur, spread: r.spread, color: r.color, op: r.op })));
}
/* t13B-05 W1 — 줄(배열) 편집의 사람 값 범위 = 현빈 261119 R4(미카사 피그마 실측): X·Y·Spread −30000~30000 · Blur 0~250 · 소수 허용(소수 3자리).
   옛 6키 길(setFxShadow · fxShadowOf)은 옛 범위 FX_SHADOW_RANGES 그대로 — 옛 문서·옛 API 바이트 무변. 범위 밖·소수 값은 배열 꼴로만 저장된다(fxShadowsFlatAble). */
export const FX_SHADOWS_RANGES = { x: [-30000, 30000], y: [-30000, 30000], blur: [0, 250], spread: [-30000, 30000], op: [0, 100] };
const _numIn = (raw, [lo, hi], d) => { const n = _num(raw, NaN); return Number.isFinite(n) ? Math.max(lo, Math.min(hi, n)) : d; };
/** 사람이 고친 값 — R4 범위로 죈다(소수 허용). */
function _clampPatch(p = {}) {
  const R = FX_SHADOWS_RANGES, D = FX_SHADOW_DEFAULTS, o = {};
  for (const k of ['x', 'y', 'blur', 'spread', 'op']) if (p[k] !== undefined) o[k] = _numIn(p[k], R[k], k === 'spread' ? 0 : D[k]);
  if (p.color !== undefined) o.color = _hex6(p.color);
  if (p.type !== undefined) o.type = p.type === 'inner' ? 'inner' : 'drop';
  if (p.on !== undefined) o.on = !!p.on;
  return o;
}
const _cls = (el, c) => !!(el && el.classList && el.classList.contains(c));
const _multiEl = (el) => _cls(el, 'shape-block') || _cls(el, 'frame-block') || _cls(el, 'asset-block');
/* W3(대성 261127 ⓐ) — 에셋도 inner·spread 를 받는다: Drop spread 0 = 알파 drop-shadow(옛) · Drop spread≠0 = 상자 box-shadow(현빈 R2) ·
   Inner = spread 무관 «상자»(::before 한 겹). ⚠FigCraft 는 그림 칠 Inner 를 픽셀 알파에서(crates/render/src/draw.rs:567-571 · :745-748) —
   알파 Inner 는 svg filter 자식이 그림 다시 그리는 길에서 빠지면 그림째 안 그려질 위험 + html2canvas 썸네일 못 그림 → 상자(되돌리기 쉬움) · 투명 PNG 알파 Inner = 별건. */
const _innerOk = (el) => _cls(el, 'shape-block') || _cls(el, 'frame-block') || _cls(el, 'asset-block');

/** 목록 통째로 쓰기 — 다중 문의 바닥. ★이력: push-before(옛 setFxShadow 와 같은 규약 · 한 제스처 한 걸음). */
export function setFxShadows(el, rows, { history = true } = {}) {
  if (!el || !el.dataset) return { ok: false, code: 'NOT_FOUND' };
  if (!Array.isArray(rows)) return { ok: false, code: 'INVALID' };
  if (history) window.pushHistory?.('효과');
  const wasRows = el.dataset.fxShadows !== undefined;
  let list = rows.map(fxShadowRow);
  if (!_innerOk(el)) list = list.map(r => ({ ...r, type: 'drop', spread: 0 }));
  const absorb = el.dataset.ellipseShadow !== undefined && _cls(el, 'shape-block') && el.dataset.shapeType === 'ellipse';   /* W4 — 고칠 때만 옛 원 이너 그림자를 걷는다(위 머리말) · 타원만(_oldEllipseRow 와 같은 조건 — 다른 도형에 남은 키는 손대지 않는다 · 리뷰 V5) */
  if (absorb) delete el.dataset.ellipseShadow;
  _writeRows(el.dataset, list);
  if (absorb) window.refreshShapeInnerSVG?.(el);   /* 옛 eish 필터를 걷고 원 글자를 다시 짓는다 — 새 그림은 아래 applyFxShadow */
  if (wasRows && el.dataset.fxShadows === undefined && el.style) _clearRowsPaint(el);   /* 배열 → 옛 6키: 배열 그림을 걷고 옛 그리개가 다시 그린다 */
  applyFxShadow(el);
  window.scheduleAutoSave?.();
  return { ok: true, applied: fxShadowsOf(el) };
}
/** 한 줄 고치기 — patch: {type?, on?, x?, y?, blur?, spread?, color?, op?} (사람 값 → 죈다). */
export function setFxShadowRow(el, i, patch = {}, opts) {
  const rows = fxShadowsOf(el);
  if (!rows[i]) return { ok: false, code: 'NOT_FOUND' };
  rows[i] = { ...rows[i], ..._clampPatch(patch) };
  return setFxShadows(el, rows, opts);
}
/** 줄 더하기(맨 끝 · 기본 = Drop · 옛 기본값) */
export function addFxShadowRow(el, row = {}, opts) {
  return setFxShadows(el, [...fxShadowsOf(el), { ...FX_SHADOW_DEFAULTS, spread: 0, type: 'drop', on: true, ..._clampPatch(row) }], opts);
}
/** 줄 지우기 — 마지막 줄이면 키 전부 지움(✕ = 켜기 전 바이트). */
export function removeFxShadowRow(el, i, opts) {
  const rows = fxShadowsOf(el);
  if (!rows[i]) return { ok: false, code: 'NOT_FOUND' };
  rows.splice(i, 1);
  return setFxShadows(el, rows, opts);
}

/** 그림자를 «거는 상자» — ★블럭 자신. 반사와 «같은 자리»지만 서로 다른 속성을 쓴다(filter ↔ -webkit-box-reflect).
 *  ⛔래퍼로 옮기지 마라 — 도형 래퍼(frame-block)는 높이가 고정이라 그림자가 실루엣이 아니라 «상자» 모양이 된다. */
/* 284 — 벡터는 그림 쪽(.vb-inner · renderVector 가 안만 갈아 끼워 filter 가 남는다)에 — 블럭 뿌리면 선택 테두리(outline)에도 그림자가 번진다 */
function _target(el) { return (el && el.classList && el.classList.contains('vector-block') && el.querySelector(':scope > .vb-inner')) || el; }

const _rgba = ({ color, op }) => {
  const h = _hex6(color).slice(1);
  const a = Math.max(0, Math.min(1, op / 100));
  if (a >= 1) return '#' + h;
  return `rgba(${parseInt(h.slice(0, 2), 16)},${parseInt(h.slice(2, 4), 16)},${parseInt(h.slice(4, 6), 16)},${a})`;
};
const _css = (fx) => `drop-shadow(${fx.x}px ${fx.y}px ${fx.blur}px ${_rgba(fx)})`;

/** 우리가 걷어서 style 이 «빈 속성»만 남으면 속성째 지운다 — ✕ 뒤 outerHTML 이 켜기 전과 바이트 같게. */
/** ★t5-13ⓐ(2026-10-26 S3) — 키 묶음(dataset 꼴 · 그리드 원 «줄»의 같은 이름 필드) → filter 값. 켜져 있지 않으면 ''.
 *  ★그리드 렌더러(js/blocks/grid-block.js 원 갈래)가 window 창구로 «이 식»을 빌린다 — ⛔식을 거기 다시 적지 않는다(두 벌 금지). */
export function fxShadowFilterOf(keys) {
  const fx = fxShadowOf({ dataset: keys || {} });
  return fx.state === 'on' ? _css(fx) : '';
}

/** ★GRID-BG-RADIUS-SHADOW-01 — 같은 키 묶음 → box-shadow 값(«상자»에 거는 쪽 · 그리드 배경 층). 켜져 있지 않으면 ''.
 *  ⛔식은 위 _css 와 같은 값(x y blur rgba) — 상자 모양에선 drop-shadow 와 같은 그림이다. */
export function fxShadowBoxOf(keys) {
  const fx = fxShadowOf({ dataset: keys || {} });
  return fx.state === 'on' ? `${fx.x}px ${fx.y}px ${fx.blur}px ${_rgba(fx)}` : '';
}

function _dropEmptyStyle(el) { if (el && el.getAttribute && el.getAttribute('style') === '') el.removeAttribute('style'); }

/* ═══ t13B-05 그리기 — 배열 블럭(fxShadows) ══════════════════════════════════════
   대상 × 기법(코드로 정한 것 · 피그마 실측 전):
     도형(svg)      = svg 안 <filter> 하나(줄마다 사슬 → feMerge · 원의 옛 이너 그림자 사슬을 일반화) — 도형 모양(알파)을 따른다.
                      값은 px → viewBox 로 «축마다» 환산(svg 가 preserveAspectRatio none) ⇒ 화면에선 등방 · 크기가 바뀌면 다시 짓는다(ResizeObserver).
                      ⚠️도형 «요소마다» 걸린다(원 N개 = 원마다 · 옛 이너 그림자와 같은 결) · spread = feMorphology(네모 커널 — 큰 값은 각진다 · R5 허용).
                      가림막(.shape-redact)은 칠이 비어 알파가 없다 ⇒ box-shadow 목록(t13B-02 와 같은 갈래).
     프레임          = drop(spread 0) → filter drop-shadow 사슬(옛 기법 · 실루엣) · drop(spread≠0)·inner → box-shadow(상자 · inner 는 inset = 자식 «아래» · R3 미정).
     에셋            = drop 만 filter drop-shadow 사슬(투명 PNG 윤곽 · 옛 그대로 · R2 미정).
   ⚠️filter drop-shadow 를 여러 개 이으면 뒤 그림자가 앞 그림자의 그림자도 친다(CSS 사슬) — 프레임·에셋 다중 drop 의 알려진 차이. */
const _fxshId = (id) => `fxsh-${id || 'shp_anon'}`;
const _FILL_SEL = ':scope > rect, :scope > ellipse, :scope > circle, :scope > polygon, :scope > polyline, :scope > path, :scope > line';
/** 블럭의 화면 크기(디자인 px · 배율 transform 앞). 레이아웃이 없으면(숨은 페이지) 래퍼 프레임 dataset. */
export function fxShadowBoxPx(block) {
  const w = block.offsetWidth, h = block.offsetHeight;
  if (w > 0 && h > 0) return [w, h];
  const f = block.parentElement && block.parentElement.dataset;
  const fw = Number(f && f.width), fh = Number(f && f.height);
  return [fw > 0 ? fw : 100, fh > 0 ? fh : 100];
}
const _boxCss = (r) => `${r.type === 'inner' ? 'inset ' : ''}${r.x}px ${r.y}px ${r.blur}px ${r.spread}px ${_rgba(r)}`;
/** 줄 하나가 블럭 밖으로 번지는 px(필터 영역 여백) — 3σ + 옮김 + spread. */
const _extPx = (r) => Math.max(Math.abs(r.x), Math.abs(r.y)) + 1.5 * r.blur + Math.abs(r.spread);

/** 줄 목록 → svg <filter> 글자(순수 · 단위 시험이 잰다).
 *  k = [sx, sy] = viewBox 단위 / px (축마다) · region = 'bbox'(요소 상자 −20% · 옛 원 이너 그림자와 같은 글자) | [x, y, w, h](userSpaceOnUse · viewBox 단위).
 *  그리는 순서 = 앞 줄이 위: drop(뒤 줄부터) → 원래 그림 → inner(뒤 줄부터). 숨긴 줄(on:false)은 빠진다 · 다 숨기면 ''. */
export function fxShadowSvgFilter(rows, { id, k = [1, 1], region = 'bbox' } = {}) {
  const vis = (rows || []).map((r, i) => [fxShadowRow(r), i]).filter(([r]) => r.on);
  if (!vis.length) return '';
  const [sx, sy] = k;
  const two = (a, b) => (_r3(a) === _r3(b) ? `${_r3(a)}` : `${_r3(a)} ${_r3(b)}`);
  let body = '';
  const drops = [], inners = [];
  for (const [r, i] of vis) {
    const n = i ? String(i) : '';
    const mor = (src) => {   /* spread > 0 = 키운다 — drop 은 알파를, inner 는 뒤집은 알파를(그림자가 안쪽으로 두꺼워진다) */
      if (!r.spread) return src;
      body += `<feMorphology in="${src}" operator="${r.spread > 0 ? 'dilate' : 'erode'}" radius="${two(Math.abs(r.spread) * sx, Math.abs(r.spread) * sy)}" result="mor${n}"/>`;
      return `mor${n}`;
    };
    let src;
    if (r.type === 'inner') {
      body += `<feComponentTransfer in="SourceAlpha" result="inv${n}"><feFuncA type="table" tableValues="1 0"/></feComponentTransfer>`;
      src = mor(`inv${n}`);
    } else src = mor('SourceAlpha');
    if (r.blur > 0) { body += `<feGaussianBlur in="${src}" stdDeviation="${two(r.blur / 2 * sx, r.blur / 2 * sy)}" result="blur${n}"/>`; src = `blur${n}`; }
    body += `<feOffset in="${src}" dx="${_r3(r.x * sx)}" dy="${_r3(r.y * sy)}" result="off${n}"/>`
      + `<feFlood flood-color="${r.color}" flood-opacity="${_r3(r.op / 100)}" result="col${n}"/>`;
    if (r.type === 'inner') {
      body += `<feComposite in="col${n}" in2="off${n}" operator="in" result="sh${n}"/>`
        + `<feComposite in="sh${n}" in2="SourceAlpha" operator="in" result="inner${n}"/>`;
      inners.push(`inner${n}`);
    } else {
      body += `<feComposite in="col${n}" in2="off${n}" operator="in" result="drop${n}"/>`;
      drops.push(`drop${n}`);
    }
  }
  const merge = [...drops.reverse(), 'SourceGraphic', ...inners.reverse()].map(x => `<feMergeNode in="${x}"/>`).join('');
  const reg = region === 'bbox' ? 'x="-20%" y="-20%" width="140%" height="140%"'
    : `filterUnits="userSpaceOnUse" x="${_r3(region[0])}" y="${_r3(region[1])}" width="${_r3(region[2])}" height="${_r3(region[3])}"`;
  return `<filter id="${id}" ${reg} color-interpolation-filters="sRGB">${body}<feMerge>${merge}</feMerge></filter>`;
}

/** 배열 블럭이 남긴 그림(필터·box-shadow·svg 필터·감시)을 걷는다 — 배열 → 옛 6키로 돌아갈 때 · 다시 그리기 전. */
function _clearRowsPaint(el) {
  el.style.removeProperty('filter');
  el.style.removeProperty('box-shadow');
  el.style.removeProperty('--fxsh-inner');
  const svg = _cls(el, 'shape-block') ? el.querySelector('svg.shape-svg') : null;
  if (svg) {
    svg.querySelectorAll(':scope > filter[id^="fxsh-"]').forEach(f => f.remove());
    svg.querySelectorAll('[filter^="url(#fxsh-"]').forEach(n => n.removeAttribute('filter'));
    if (svg.style.overflow === 'visible') { svg.style.removeProperty('overflow'); if (svg.getAttribute('style') === '') svg.removeAttribute('style'); }
  }
  if (el._fxShRO) { el._fxShRO.disconnect(); delete el._fxShRO; }
  _dropEmptyStyle(el);
}

/** 도형 svg 필터 — 멱등(같은 글자면 안 쓴다 · 감시 콜백이 매번 부른다). */
function _paintShapeSvg(el, rows) {
  const svg = el.querySelector('svg.shape-svg');
  if (!svg) return;
  /* 리뷰 V1 — 레이아웃 없는 자리(숨은 섹션·페이지)에서 연 문서: 있는 filter 를 폴백 크기로 다시 지으면 «열기만 = 문서 바뀜» → 그대로 두고 보일 때 잰다 */
  const hold = svg.querySelector(':scope > filter[id^="fxsh-"]');
  if (!(el.offsetWidth > 0 && el.offsetHeight > 0) && hold) {
    const u = `url(#${hold.id})`;
    svg.querySelectorAll(_FILL_SEL).forEach(n => { if (n.getAttribute('filter') !== u) n.setAttribute('filter', u); });
    _watchSize(el); return;
  }
  const [W, H] = fxShadowBoxPx(el);
  const vb = (svg.getAttribute('viewBox') || '0 0 100 100').split(/[\s,]+/).map(Number);
  const vbW = vb[2] > 0 ? vb[2] : 100, vbH = vb[3] > 0 ? vb[3] : 100;
  const sx = vbW / W, sy = vbH / H;
  const vis = rows.filter(r => r.on);
  const ext = vis.reduce((m, r) => Math.max(m, _extPx(r)), 0);
  /* 요소 상자(px) — 원 N개는 원 하나(viewBox 100) · 선·화살표는 상자 높이 0 이라 bbox 영역을 못 쓴다 */
  const t = el.dataset.shapeType;
  const elW = (t === 'ellipse' ? 100 : vbW) / sx, elH = vbH / sy;
  const bboxOk = t !== 'line' && t !== 'arrow' && ext <= 0.2 * Math.min(elW, elH);   /* 옛 원 이너 그림자(3 + 3σ = 18 ≤ 20) 가 이 가지 — 같은 글자 */
  const pad = ext + 1;
  const region = bboxOk ? 'bbox' : [vb[0] - pad * sx, vb[1] - pad * sy, vbW + 2 * pad * sx, vbH + 2 * pad * sy];
  const id = _fxshId(el.id);
  const html = fxShadowSvgFilter(rows, { id, k: [sx, sy], region });
  const old = svg.querySelector(':scope > filter[id^="fxsh-"]');
  if (!html) { if (old) _clearRowsPaint(el); return; }
  const tmp = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  tmp.innerHTML = html;
  const f = tmp.firstChild;   /* 같은 직렬화꼴끼리 잰다(<feFuncA/> 는 넣었다 읽으면 </feFuncA> — block-factory F2 와 같은 병) */
  if (!old || old.outerHTML !== f.outerHTML) {
    if (old) old.replaceWith(f); else { const defs = svg.querySelector(':scope > defs'); defs ? defs.after(f) : svg.prepend(f); }
  }
  svg.querySelectorAll(':scope > filter[id^="fxsh-"]').forEach((f, i) => { if (i) f.remove(); });
  const url = `url(#${id})`;
  svg.querySelectorAll(_FILL_SEL).forEach(n => { if (n.getAttribute('filter') !== url) n.setAttribute('filter', url); });
  const drop = vis.some(r => r.type === 'drop');
  if (drop && svg.style.overflow !== 'visible') svg.style.overflow = 'visible';   /* svg 는 기본 overflow hidden — 밖으로 번지는 drop 이 잘린다 */
  if (!drop && svg.style.overflow === 'visible') { svg.style.removeProperty('overflow'); if (svg.getAttribute('style') === '') svg.removeAttribute('style'); }
  _watchSize(el);
}
/** 크기가 바뀌면 다시 짓는다 — 키는 실제 레이아웃(숨으면 0x0 → 보일 때 한 번 짓는다 · 리뷰 V1). */
function _watchSize(el) {
  if (el._fxShRO || typeof ResizeObserver === 'undefined') return;
  el._fxShKey = _sizeKey(el);
  el._fxShRO = new ResizeObserver(() => _settleOne(el));
  el._fxShRO.observe(el);
}
const _sizeKey = (el) => `${el.offsetWidth}x${el.offsetHeight}`;
function _settleOne(el) { const k = _sizeKey(el); if (k !== el._fxShKey) { el._fxShKey = k; _applyRows(el); } }
/** ★이력 칸을 찍기 «직전» 동기로 — RO 는 한 프레임 뒤라, 넓힘+push 같은 틱이면 칸엔 옛 크기 filter 가 찍히고
 *  다음 프레임 RO 가 다시 써서 ⌘Z 첫머리 체크포인트가 칸을 하나 더 쌓는다(⌘Z 한 칸 먹통 · settleFxReflect 와 같은 병·같은 꼴). */
export function settleFxShadows(root = document.getElementById('canvas')) {
  root?.querySelectorAll('.shape-block[data-fx-shadows]').forEach((el) => { if (el._fxShRO) _settleOne(el); });
}

function _applyRows(el) {
  const rows = fxShadowsOf(el);
  const vis = rows.filter(r => r.on);
  if (_cls(el, 'shape-block') && !_cls(el, 'shape-redact')) {
    el.style.removeProperty('filter'); el.style.removeProperty('box-shadow'); _dropEmptyStyle(el);
    _paintShapeSvg(el, rows);
    return;
  }
  const svg = _cls(el, 'shape-block') ? el.querySelector('svg.shape-svg') : null;
  if (svg && svg.querySelector(':scope > filter[id^="fxsh-"]')) _clearRowsPaint(el);   /* 가림막을 켠 도형 — svg 필터 → 상자 그림자 */
  const boxAll = _cls(el, 'shape-block');               /* 가림막 = 전부 상자 */
  const innerOk = _innerOk(el);
  /* W2 — 프레임 Inner = 자식 «위»(현빈 261119 R3 · 미카사 피그마 실측). ⚠FigCraft 는 «칠 위·자식 아래»(crates/render/src/draw.rs:745 ·
     crates/svg/src/lib.rs:571) — 최신 현빈 결정이 이김(대성 261127). 프레임 자신의 inset 은 자식 밑에 깔리므로
     인라인 변수 --fxsh-inner → css/editor-blocks.css «.frame-block[data-fx-shadows]::after» 한 겹(클릭 통과)이 그린다. */
  const frameInner = _cls(el, 'frame-block') || _cls(el, 'asset-block');   /* 에셋 Inner 도 같은 꼴(::before · W3) */
  const drops = vis.filter(r => r.type === 'drop' && (!innerOk || r.spread === 0) && !boxAll);
  const boxes = innerOk ? vis.filter(r => boxAll || (r.type === 'inner' && !frameInner) || (r.type === 'drop' && r.spread !== 0)) : [];
  const inners = frameInner ? vis.filter(r => r.type === 'inner') : [];
  if (drops.length) el.style.filter = drops.map(_css).join(' '); else el.style.removeProperty('filter');
  if (boxes.length) el.style.boxShadow = boxes.map(_boxCss).join(', '); else el.style.removeProperty('box-shadow');
  if (inners.length) el.style.setProperty('--fxsh-inner', inners.map(_boxCss).join(', ')); else el.style.removeProperty('--fxsh-inner');
  _dropEmptyStyle(el);
}

/** 데이터 → 화면. ★키 없음·흔적 없음 = 아무것도 안 만진다(옛 문서 바이트 동일). */
export function applyFxShadow(el) {
  if (!el || !el.style) return;
  /* ★그리드 = 블럭 자신이 아니라 배경 층(.grd-bg)에 — 그 층은 렌더러가 키를 읽어 다시 짓는다(⛔블럭 filter 금지: 칸·글자마다 그림자가 생긴다). */
  if (el.classList && el.classList.contains('grid-block')) { window.applyGridBlockBg?.(el); return; }
  if (el.dataset && el.dataset.fxShadows !== undefined) { _applyRows(el); return; }   /* t13B-05 */
  const fx = fxShadowOf(el);
  const t = _target(el);
  if (t !== el && el.style.filter) { el.style.removeProperty('filter'); _dropEmptyStyle(el); }   // 284 ⓐ 덧(좁은 리뷰 ①) — 타깃이 뿌리가 아니면(벡터 .vb-inner) 뿌리의 옛 filter 지움 = 두 겹 ⛔
  /* t13B-02 — 가림막(.shape-redact)은 칠이 비어(fill:none · 배경 α 0.001) drop-shadow 가 그릴 실루엣이 없다 → 그림자가 사라졌다.
     그때만 상자 그림자(box-shadow · 원은 그 CSS 의 border-radius 50% 를 따른다 · 그리드 배경 층 fxShadowBoxOf 와 같은 식).
     ⇒ 가림막을 켜고 끄는 자리는 이 함수를 다시 부른다(prop-shape applyRedact · block-factory shapeRedact). */
  const boxy = !!t.classList?.contains('shape-redact');
  const hasBox = !!t.classList?.contains('shape-block') && !!(t.style && t.style.boxShadow);
  const trace = !!(t.style && t.style.filter) || hasBox;
  if (fx.state === 'none' && !trace) return;
  if (fx.state === 'on' && boxy) { t.style.removeProperty('filter'); t.style.boxShadow = fxShadowBoxOf(t.dataset); return; }
  if (hasBox) t.style.removeProperty('box-shadow');
  if (fx.state === 'on') t.style.filter = _css(fx);
  else { t.style.removeProperty('filter'); _dropEmptyStyle(t); }
}

/** 바꾸는 문 «하나» — 패널·시험이 이리로. patch: {state?:'on'|'off'|'none', x?, y?, blur?, color?, op?}
 *  ★이력: 부르기 «전»에 pushHistory(push-before · 반사와 같은 규약) — 한 제스처 한 걸음. */
export function setFxShadow(el, patch = {}, { history = true } = {}) {
  if (!el || !el.dataset) return { ok: false, code: 'NOT_FOUND' };
  if (el.dataset.fxShadows !== undefined) {   /* t13B-05 — 다중 블럭이면 첫 줄을 고친다(none = 목록 통째 지움) */
    if (patch.state === 'none') return setFxShadows(el, [], { history });
    const { state, ...rest } = patch;
    if (!fxShadowsOf(el).length) return addFxShadowRow(el, { ...rest, on: state !== 'off' }, { history });
    return setFxShadowRow(el, 0, { ...rest, ...(state === 'on' || state === 'off' ? { on: state === 'on' } : {}) }, { history });
  }
  if (history) window.pushHistory?.('효과');
  const ds = el.dataset;
  if (patch.state === 'none') { FX_SHADOW_KEYS.forEach(k => { delete ds[k]; }); }
  else {
    if (patch.state === 'on' || patch.state === 'off') ds.fxShadow = patch.state;
    else if (!ds.fxShadow) ds.fxShadow = 'on';
    const R = FX_SHADOW_RANGES, D = FX_SHADOW_DEFAULTS;
    if (patch.x !== undefined) ds.fxShadowX = String(_int(patch.x, R.x, D.x));
    if (patch.y !== undefined) ds.fxShadowY = String(_int(patch.y, R.y, D.y));
    if (patch.blur !== undefined) ds.fxShadowBlur = String(_int(patch.blur, R.blur, D.blur));
    if (patch.op !== undefined) ds.fxShadowOp = String(_int(patch.op, R.op, D.op));
    if (patch.color !== undefined) ds.fxShadowColor = _hex6(patch.color);
  }
  applyFxShadow(el);
  window.scheduleAutoSave?.();
  return { ok: true, applied: fxShadowOf(el) };
}

/* ═══ 카드 — 반사 카드와 ★같은 꼴(.prop-cell-card · 눈 · ✕ · 접기) ═══════════ */
/* ═══ t13B-05 W1 — 여러 줄 카드(도형·프레임·에셋) ═══════════════════════════════
   꼴 = FigCraft Effects(crates/ui-egui/src/panels/right/effects.rs:11-112 · :141-202): ＋ 로 줄 더하기(기본 Drop) · 줄마다 종류(Drop/Inner)·눈·− ·
   설정 X·Y / Blur·Spread / 색+불투명도. 숫자 칸만(범위가 ±30000 이라 슬라이더는 뜻이 없다 — FigCraft 도 숫자 칸).
   카드 머리(눈·✕)는 옛 뜻 그대로 = 효과 «전체»(눈 = 전부 켬/끔 · ✕ = 줄 전부 지움 = 켜기 전 바이트).
   id: 첫 줄 = 옛 id 그대로(`${P}-fxsh-x-num` · `-fxsh-color` …) · 둘째 줄부터 `${P}-fxsh-r<i>-…`.
   종류·Spread 칸은 inner·spread 를 그릴 수 있는 블럭만(_innerOk · 에셋은 W3 R2 에서 연다). */
const _rowId = (P, i, k) => (i ? `${P}-fxsh-r${i}-${k}` : `${P}-fxsh-${k}`);
function _rowsCardHtml(el, P) {
  const rows = fxShadowsOf(el);
  const open = fxIsCardOpen(el, 'shadow');
  const allOff = rows.length > 0 && rows.every(r => !r.on);
  const eye = (window.EYE_ICONS || {})[allOff ? 'hidden' : 'shown'] || '';
  const R = FX_SHADOWS_RANGES, inn = _innerOk(el);
  const num = (P_, i, key, lbl, val) => `<span class="prop-label">${lbl}</span><input type="number" class="prop-number" id="${_rowId(P_, i, key + '-num')}" min="${R[key][0]}" max="${R[key][1]}" step="any" value="${val}">`;
  const rowHtml = (r, i) => {
    const hex = (window.formatHex6 ? window.formatHex6(r.color) : r.color.replace('#', '').toUpperCase());
    const reye = (window.EYE_ICONS || {})[r.on ? 'shown' : 'hidden'] || '';
    return `
          <div class="fxsh-row" data-fxsh-row="${i}">
            <div class="prop-row">
              ${inn ? `<select class="prop-select" id="${_rowId(P, i, 'type')}" aria-label="그림자 종류"><option value="drop"${r.type === 'drop' ? ' selected' : ''}>Drop shadow</option><option value="inner"${r.type === 'inner' ? ' selected' : ''}>Inner shadow</option></select>`
                : `<span class="fxsh-type-fixed" style="flex:1">Drop shadow</span>`}
              <button class="prop-icon-btn" id="${_rowId(P, i, 'row-eye')}" title="${r.on ? '이 그림자 끄기' : '이 그림자 켜기'}" aria-pressed="${r.on}">${reye}</button>
              <button class="prop-icon-btn" id="${_rowId(P, i, 'row-del')}" title="Remove" aria-label="Remove shadow">−</button>
            </div>
            <div class="prop-row">${num(P, i, 'x', 'X', r.x)}${num(P, i, 'y', 'Y', r.y)}</div>
            <div class="prop-row">${num(P, i, 'blur', 'Blur', r.blur)}${inn ? num(P, i, 'spread', 'Spread', r.spread) : ''}</div>
            <div class="prop-row">${num(P, i, 'op', '불투명도', r.op)}</div>
            <div class="prop-color-row">
              <span class="prop-label">색상</span>
              <div class="prop-color-field">
                <div class="prop-color-swatch" style="background:${r.color}">
                  <input type="color" id="${_rowId(P, i, 'color')}" value="${r.color}">
                </div>
                <input type="text" class="prop-color-hex" id="${_rowId(P, i, 'color-hex')}" value="${hex}" maxlength="7" aria-label="Shadow color">
              </div>
            </div>
          </div>`;
  };
  return `
      <div class="prop-cell-card${open ? ' expanded' : ''}" id="${P}-fxsh-card" data-fx-type="shadow">
        <div class="prop-cell-card-header" id="${P}-fxsh-head">
          <button class="prop-icon-btn" id="${P}-fxsh-eye" title="${allOff ? '효과 켜기' : '효과 끄기'}" aria-label="효과 켜기/끄기" aria-pressed="${!allOff}">${eye}</button>
          <span class="prop-cell-card-title" style="flex:1;${allOff ? 'text-decoration:line-through;opacity:.6;' : ''}">Drop shadow</span>
          <button class="prop-icon-btn" id="${P}-fxsh-add" title="그림자 더하기" aria-label="그림자 더하기">＋</button>
          <button class="prop-icon-btn" id="${P}-fxsh-del" title="삭제" aria-label="삭제">−</button>
        </div>
        <div class="prop-cell-card-body" id="${P}-fxsh-body"${open ? '' : ' hidden'}>${rows.map(rowHtml).join('')}
        </div>
      </div>`;
}
function _wireRowsCard(el, P, again) {
  const $ = (id) => document.getElementById(id);
  $(`${P}-fxsh-del`)?.addEventListener('click', (e) => { e.stopPropagation(); setFxShadows(el, []); window.pushHistory?.('효과 끔'); again(); });
  $(`${P}-fxsh-add`)?.addEventListener('click', (e) => { e.stopPropagation(); addFxShadowRow(el); fxSetCardOpen(el, 'shadow', true); again(); });
  $(`${P}-fxsh-eye`)?.addEventListener('click', (e) => {
    e.stopPropagation();
    const rows = fxShadowsOf(el), on = rows.every(r => !r.on);
    setFxShadows(el, rows.map(r => ({ ...r, on })));
    again();
  });
  $(`${P}-fxsh-head`)?.addEventListener('click', () => { const b = $(`${P}-fxsh-body`); if (!b) return; const open = b.hidden; b.hidden = !open; fxSetCardOpen(el, 'shadow', open); $(`${P}-fxsh-card`)?.classList.toggle('expanded', open); });
  fxShadowsOf(el).forEach((_, i) => {
    const q = (k) => $(_rowId(P, i, k));
    q('type')?.addEventListener('change', (e) => { setFxShadowRow(el, i, { type: e.target.value }); again(); });
    q('row-eye')?.addEventListener('click', (e) => { e.stopPropagation(); setFxShadowRow(el, i, { on: !fxShadowsOf(el)[i]?.on }); again(); });
    q('row-del')?.addEventListener('click', (e) => { e.stopPropagation(); removeFxShadowRow(el, i); again(); });
    for (const key of ['x', 'y', 'blur', 'spread', 'op']) {
      const n = q(`${key}-num`);
      n?.addEventListener('change', () => { setFxShadowRow(el, i, { [key]: n.value }); const v = fxShadowsOf(el)[i]?.[key]; if (v !== undefined) n.value = v; });
    }
    const col = q('color'), hex = q('color-hex');
    col?.addEventListener('change', () => { setFxShadowRow(el, i, { color: col.value }); again(); });
    hex?.addEventListener('change', () => { setFxShadowRow(el, i, { color: hex.value }); again(); });
  });
}

function _shadowCardHtml(el, P) {
  if (_multiEl(el)) return _rowsCardHtml(el, P);
  const fx = fxShadowOf(el);
  const open = fxIsCardOpen(el, 'shadow');
  const eye = (window.EYE_ICONS || {})[fx.state === 'off' ? 'hidden' : 'shown'] || '';
  const R = FX_SHADOW_RANGES;
  const hex = (window.formatHex6 ? window.formatHex6(fx.color) : fx.color.replace('#', '').toUpperCase());
  const slider = (lbl, key, val, [lo, hi]) => `
          <div class="prop-row">
            <span class="prop-label">${lbl}</span>
            <input type="range" class="prop-slider" id="${P}-fxsh-${key}-slider" min="${lo}" max="${hi}" step="1" value="${val}">
            <input type="number" class="prop-number" id="${P}-fxsh-${key}-num" min="${lo}" max="${hi}" value="${val}">
          </div>`;
  return `
      <div class="prop-cell-card${open ? ' expanded' : ''}" id="${P}-fxsh-card" data-fx-type="shadow">
        <div class="prop-cell-card-header" id="${P}-fxsh-head">
          <button class="prop-icon-btn" id="${P}-fxsh-eye" title="${fx.state === 'off' ? '효과 켜기' : '효과 끄기'}" aria-label="효과 켜기/끄기" aria-pressed="${fx.state === 'on'}">${eye}</button>
          <span class="prop-cell-card-title" style="flex:1;${fx.state === 'off' ? 'text-decoration:line-through;opacity:.6;' : ''}">Drop shadow</span>
          <button class="prop-icon-btn" id="${P}-fxsh-del" title="삭제" aria-label="삭제">−</button>
        </div>
        <div class="prop-cell-card-body" id="${P}-fxsh-body"${open ? '' : ' hidden'}>${slider('X', 'x', fx.x, R.x)}${slider('Y', 'y', fx.y, R.y)}${slider('Blur', 'blur', fx.blur, R.blur)}${slider('불투명도', 'op', fx.op, R.op)}
          <div class="prop-color-row">
            <span class="prop-label">색상</span>
            <div class="prop-color-field">
              <div class="prop-color-swatch" style="background:${fx.color}">
                <input type="color" id="${P}-fxsh-color" value="${fx.color}">
              </div>
              <input type="text" class="prop-color-hex" id="${P}-fxsh-color-hex" value="${hex}" maxlength="7" aria-label="Shadow color">
            </div>
          </div>
        </div>
      </div>`;
}

function _wireShadowCard(el, P, again) {
  if (_multiEl(el)) { _wireRowsCard(el, P, again); return; }
  const $ = (id) => document.getElementById(`${P}-${id}`);
  $('fxsh-del')?.addEventListener('click', (e) => { e.stopPropagation(); setFxShadow(el, { state: 'none' }); window.pushHistory?.('효과 끔'); again(); });
  $('fxsh-eye')?.addEventListener('click', (e) => { e.stopPropagation(); const cur = fxShadowOf(el).state; setFxShadow(el, { state: cur === 'off' ? 'on' : 'off' }); again(); });
  $('fxsh-head')?.addEventListener('click', () => { const b = $('fxsh-body'); if (!b) return; const open = b.hidden; b.hidden = !open; fxSetCardOpen(el, 'shadow', open); $('fxsh-card')?.classList.toggle('expanded', open); });
  for (const key of ['x', 'y', 'blur', 'op']) {
    const sl = $(`fxsh-${key}-slider`), n = $(`fxsh-${key}-num`);
    if (!sl || !n) continue;
    sl.addEventListener('mousedown', () => window.pushHistory?.('효과'));
    sl.addEventListener('change', () => window.pushHistory?.('효과'));   /* 끝 표본 — 없으면 다음 패널 편집의 ⌘Z 가 슬라이더까지 푼다 */
    sl.addEventListener('input', () => { setFxShadow(el, { [key]: sl.value }, { history: false }); n.value = fxShadowOf(el)[key]; });
    n.addEventListener('change', () => { setFxShadow(el, { [key]: n.value }); const v = fxShadowOf(el)[key]; n.value = v; sl.value = v; });
  }
  const col = $('fxsh-color'), hex = $('fxsh-color-hex');
  col?.addEventListener('input', () => { setFxShadow(el, { color: col.value }); });
  col?.addEventListener('change', () => { again(); });
  hex?.addEventListener('change', () => { setFxShadow(el, { color: hex.value }); again(); });
}

/* ═══ ★t4-01 텍스트 갈래 — 현빈 「텍스트 블록 Effects 드롭다운에 Shadow 추가 … 기존 텍스트 그림자 효과가 추가되고 설정할 수 있어야 함」 ═══
   ★새 그림자를 만들지 않았다 — 텍스트의 «옛» 그림자 그대로다(팀장 지시):
     정본 = 글자칸 dataset `shadowEnabled`·`shadowX`·`shadowY`·`shadowBlur`·`shadowColor`·`shadowAlpha` + 인라인 text-shadow(합성 문)
     · 기본값 = SHADOW_DEFAULTS · 조절칸 = 옛 절 마크업 «그대로»(textShadowControlsHtml · id 같음 ⇒ 배선 = wireShadowSection 하나).
   ★자리 = 블러(1012t1C1)와 같은 옮김 — 옛 「Shadow」 절은 Effects 가 품는 블럭에선 안 그린다(prop-text-template.js · 명부 fxReplaces · 두 벌 금지).
     걸림(has) = 그림자 키가 «하나라도» 있음 · 보임 = shadowEnabled 'true'. 옛 저장본은 저절로 카드로 뜬다(마이그레이션 0).
   ★눈(t4-01b · 팀장) = shadowEnabled 만 뒤집는다(값 남김 · 반사·글로우 U8 과 같은 결) — ⛔새 키 0.
     ⇒ 옛 토글로 «꺼 둔» 저장본(값 남음)은 이제 «걸렸지만 숨긴» 카드로 뜬다. ✕ = 키 전부 지움(켜기 전 바이트).
   ⛔filter(drop-shadow)로 바꾸지 마라 — 위 머리말(글자 그라데이션이 filter 를 쓴다). */
const _isText = (el) => !!(el && el.classList && (el.classList.contains('text-block') || el.classList.contains('icon-text-block')));   /* 공용 S12 — 아이콘글(.icon-text-block · 글자칸 .itb-text)도 같은 텍스트 그림자 */
/* 글자칸 — js/effects-glow.js _contentOf · prop-text.js showTextProperties 와 같은 순서 */
const _txtContent = (tb) => tb.querySelector('[contenteditable]')
  || tb.querySelector('.tb-h1,.tb-h2,.tb-h3,.tb-body,.tb-caption,.tb-label,.tb-bullet,.tb-liner,.itb-text');
const _txtHas = (tb) => { const ce = _txtContent(tb); return !!ce && TEXT_SHADOW_KEYS.some(k => ce.dataset[k] !== undefined); };
function _txtAdd(tb) {
  const ce = _txtContent(tb);
  if (!ce) return;
  window.pushHistory?.('효과');   /* push-before — 옛 토글과 같은 한 걸음 */
  writeTextShadow(ce, { ...readShadowState(ce), enabled: true });   /* 옛 토글 켜기와 같은 값(저장된 값 · 없으면 기본값) */
  window.scheduleAutoSave?.();
}
function _txtCardHtml(tb, P) {
  const open = fxIsCardOpen(tb, 'shadow');
  const st = readShadowState(_txtContent(tb));
  const off = !st.enabled;
  const eye = (window.EYE_ICONS || {})[off ? 'hidden' : 'shown'] || '';
  return `
      <div class="prop-cell-card${open ? ' expanded' : ''}" id="${P}-fxsh-card" data-fx-type="shadow">
        <div class="prop-cell-card-header" id="${P}-fxsh-head">
          <button class="prop-icon-btn" id="${P}-fxsh-eye" title="${off ? '효과 켜기' : '효과 끄기'}" aria-label="효과 켜기/끄기" aria-pressed="${!off}">${eye}</button>
          <span class="prop-cell-card-title" style="flex:1;${off ? 'text-decoration:line-through;opacity:.6;' : ''}">Drop shadow</span>
          <button class="prop-icon-btn" id="${P}-fxsh-del" title="삭제" aria-label="삭제">−</button>
        </div>
        <div class="prop-cell-card-body" id="${P}-fxsh-body"${open ? '' : ' hidden'}>
${textShadowControlsHtml({ ...st, enabled: true })/* 숨겨도 조절칸은 보인다(반사·글로우 카드 몸통과 같다) — enabled 는 표시에만 쓰인다 */}
        </div>
      </div>`;
}
function _txtWire(tb, P, again) {
  const $ = (id) => document.getElementById(`${P}-${id}`);
  /* 조절칸은 prop-text.js 의 wireShadowSection 이 이미 묶었다(같은 id) — 여기선 ✕ · 눈 · 접기만 */
  $('fxsh-del')?.addEventListener('click', (e) => { e.stopPropagation(); window.pushHistory?.('효과'); writeTextShadow(_txtContent(tb), null); window.scheduleAutoSave?.(); window.pushHistory?.('효과 끔'); again(); });
  $('fxsh-eye')?.addEventListener('click', (e) => { e.stopPropagation(); const c = _txtContent(tb); const st = readShadowState(c); window.pushHistory?.('효과'); writeTextShadow(c, { ...st, enabled: !st.enabled }); window.scheduleAutoSave?.(); again(); });
  $('fxsh-head')?.addEventListener('click', () => { const b = $('fxsh-body'); if (!b) return; const open = b.hidden; b.hidden = !open; fxSetCardOpen(tb, 'shadow', open); $('fxsh-card')?.classList.toggle('expanded', open); });
}

/* ═══ 명부의 둘째 식구 ══════════════════════════════════════════════════════
   ★이 한 벌이 전부다 — 목록·＋·접힘·배선은 명부가 한다(패널 파일 0줄 변경). */
registerFxType({
  key: 'shadow',
  label: 'Drop shadow',   // S1-add ✗16(지디): Effects 고르개 값 영어(8910 effects 낱말 · 표에 없는 것 = 같은 꼴 영어 이름)
  replaces: 'txt-shadow-section',   /* t4-01 — 텍스트 패널의 옛 「Shadow」 절은 이 카드가 갈음한다(prop-text-template.js 가 fxReplaces 로 묻는다) */
  /* ★도형·에셋·프레임만 — 텍스트는 제 「Shadow」 절이 있다(위 머리말). ⛔허용 목록으로 적는다(막는 목록은 블럭이 늘면 샌다). */
  /* ★284 — 벡터도(옛 6키 길 · 그림 쪽 .vb-inner 에 drop-shadow = SVG 윤곽 · _multiEl 아님 · 지디 261205 나눔 ⓐ). */
  /* ★t5-13ⓐ — 그리드 칸 «원형 이미지»(.grd-img-circle)도 받는다. 패널(js/props/prop-grid.js)이 그 줄의 키를 담은 대리를 넘긴다. */
  /* ★GRID-BG-RADIUS-SHADOW-01 — 그리드는 «블럭 배경»을 켰을 때만(그림자가 서는 상자 = 배경 층). */
  /* ★t4-01 — 텍스트(글자칸이 있는)도 — 옛 텍스트 그림자로 잇는다(위 텍스트 갈래). */
  supports: (el) => !!(el && el.classList && ((_isText(el) && _txtContent(el)) || el.classList.contains('shape-block') || el.classList.contains('asset-block') || el.classList.contains('vector-block') || el.classList.contains('frame-block') || el.classList.contains('grd-img-circle')
    || (el.classList.contains('grid-block') && el.dataset.blockBgOn === '1'))),
  has:  (el) => (_isText(el) ? _txtHas(el) : _multiEl(el) ? fxShadowsOf(el).length > 0 : fxShadowOf(el).state !== 'none'),
  add:  (el) => (_isText(el) ? _txtAdd(el) : setFxShadow(el, { state: 'on' })),
  card: (el, P) => (_isText(el) ? _txtCardHtml(el, P) : _shadowCardHtml(el, P)),
  wire: (el, P, again) => (_isText(el) ? _txtWire(el, P, again) : _wireShadowCard(el, P, again)),
  /* t13B-05 — 배열 블럭은 svg 필터·감시(ResizeObserver)를 문서를 연 뒤 다시 세운다(인라인 filter 와 달리 크기를 따라 다시 지어야 한다). */
  watchAll: (root = document) => {
    if (!root || !root.querySelectorAll) return 0;
    const els = root.querySelectorAll('[data-fx-shadows]');
    els.forEach(applyFxShadow);
    return els.length;
  },
});

if (typeof window !== 'undefined') {
  Object.assign(window, { fxShadowOf, applyFxShadow, setFxShadow, fxShadowFilterOf, fxShadowBoxOf, FX_SHADOW_KEYS, FX_SHADOW_DEFAULTS, FX_SHADOW_RANGES, FX_SHADOWS_RANGES,
    fxShadowsOf, setFxShadows, setFxShadowRow, addFxShadowRow, removeFxShadowRow, settleFxShadows });
}

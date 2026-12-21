/* ═══════════════════════════════════════════════════════════════════════════
   E1 Effects — 바닥 리플렉션 (2026-10-04 · 지디 판정 D1 ㉮ · 시안 = 지디 goditor-effects-reflection.html)
   ─────────────────────────────────────────────────────────────────────────────
   ★기법 = `-webkit-box-reflect`(블럭 «자기» 인라인 속성 하나).
     ⛔DOM 거울(블럭을 복제해 뒤집기)로 바꾸지 마라 — innerText 35·textContent 459 곳이 글자를 «두 번» 읽는다
       (오늘 ＋ '+' 누출 E65 와 같은 병). 지키는 시험: tests/dom/effects-reflection.dom.spec.js R6(켬/끔 innerText 같음).
     ★PNG 주 경로(CDP 네이티브 캡처)에 나온다(실측) · html2canvas 대체 경로엔 «안 나온다» — 의도됨(시험 R5 가 고정).
   ★컨트롤 셋 = 간격(px) · 길이(페이드 %) · 불투명도(%) — 흐림 없음(box-reflect 는 흐림을 못 한다 · 현빈 원문에 흐림 명시 없음).
     ★길이·불투명도의 값 범위·기본값 = 시안 슬라이더 그대로.
   ★★간격의 ★하한은 ★−40 이다 — ⛔「시안 그대로(−20)」가 ★아니다. ★그 까닭이 ★죽었다:
     ★현빈 2026-10-07 「★반사 ★−20밖에 안되는데 ★더 되게 해주기. ★★슬라이드로 조절가능하게도 해주기」
     ★★출처 = ★지디 결정 2026-10-07 — ★현빈이 ★−20 에 부딪혔고 ★그 ★두 배로 연다. 까닭 셋:
       ⑴ 요청이 「−20 한계 ＋ 슬라이더」였다 ⇒ 두 배면 그 불만이 풀린다
       ⑵ ⛔−100 은 「블럭 ★위를 덮는」 구간을 연다 ⇒ ★요청하지 않은 변화를 덧붙이지 않는다
       ⑶ ★슬라이더가 있으니 −40 에서 또 부딪히면 그가 다시 말한다 ⇒ ★되돌림이 싸다(작은 쪽에서 시작)
   ★★★⛔이 수는 ★«기하»가 ★정하지 ★않았다 — ★하한을 넓힐 때 ★★「깨진다」를 ★근거로 쓰지 마라:
     ★h·len ★28조합 ★전수(2026-10-07 실측): 여백 0 바닥(= gap ≤ −h×len/100)을 넘는 조합이
       ★−20 에서 ★이미 ★12 · ★−40 에서 ★17 이다. ★최악은 h=20·len=10 → 바닥이 ★−2.0 이다.
     ★★그것이 ★결함이 아니라 ★이 기능의 ★동작이다 — 아래 `_applyMargin` 의 `Math.max(0, …)` 가
       ★음수 여백을 막는다 ⇒ ★여백 0 = 「자리를 안 민다」지 ★«레이아웃이 깨진다»가 아니다.
     ⇒ ★★「h·len 에 ★무관하게 안전한 음수 하한」은 ★★0 뿐이다(그 전수가 그걸 보였다).
       ⇒ ★그래서 ★하한은 ★★«얼마나 겹치고 싶은가»가 정한다. ⛔한 조합의 꺾임에서 파생하지 마라
         (★2026-10-07: 「−44(h=80·len=55) 직전 10단위」로 파생했다가 ★17/28 에서 틀렸다)
     ★지키는 자: tests/unit/effects-reflect-gap.test.mjs (⒜ 정본 한 곳 ⒝ 슬라이더 min ↔ 정본
       ⒞ 여백이 음수가 안 된다 ⒟ ★−40 에서 여백 0 이 되는 조합이 ★실재한다)
   ★자리(D2 ㉠ 다음 블럭을 민다): box-reflect 는 자리를 안 먹는다 ⇒ 보이는 반사 길이만큼 «아래 여백»을 둔다.
     여백 = max(0, 간격 + 블럭높이 × 길이%) · 여백을 거는 자리(host) = 흐름 안의 상자:
       텍스트 = .text-block(텍스트 래퍼 높이는 auto) · 에셋 = .asset-block · 도형 = 도형 «래퍼» frame-block(높이 고정이라 안쪽 여백이 안 민다)
     도형 래퍼의 margin-bottom 은 회전 보정(frame-geometry.js applyFrameRotationMargin)과 «같은 자리»다 ⇒ 둘을 «더해서» 쓴다
       (dataset.rotMarginY + dataset.rfMarginY — 두 쓰는 쪽이 서로 지우지 않게).
   ★정본 = dataset 키 넷 `fxReflect`('on'|'off' · 없음 = 효과 없음) · `fxReflectGap` · `fxReflectLen` · `fxReflectOp`.
     키가 하나도 없고 흔적도 없으면 «아무것도 안 만진다» ⇒ 옛 문서 바이트 동일(시험 R2 가 6119145c 골든과 비교).
     'off' = 눈을 끈 상태(값 보존 · 그리지 않음) · ✕ = 키 «전부» 지움.
   ★2026-10-06 — 이 파일은 «효과 명부»(js/effects-registry.js)의 ★첫 식구다. 절을 그리는 일·＋ 배선·로드 감시는
     명부가 하고, 여기엔 «반사 하나»만 남는다(현빈 「계속 이펙트는 추가예정」 ⇒ 효과 1개 = 파일 1개 + index.html 1줄).
     ⛔패널 세 곳(prop-text-template · prop-shape · prop-asset)은 그대로 window 다리로 부른다 —
       단위 하네스가 그 파일들을 «대역»으로 싣기 때문이다(PLUS_ICON_SVG 와 같은 까닭).
   ═══════════════════════════════════════════════════════════════════════════ */
import { registerFxType, fxIsCardOpen, fxSetCardOpen } from './effects-registry.js';
import { applyHostMarginY } from './frame-geometry.js';

export const FX_REFLECT_KEYS = ['fxReflect', 'fxReflectGap', 'fxReflectLen', 'fxReflectOp'];
export const FX_REFLECT_DEFAULTS = { gap: 4, len: 55, op: 35 };
export const FX_REFLECT_RANGES = { gap: [-40, 40], len: [10, 100], op: [0, 100] };

const _int = (raw, [lo, hi], d) => {
  const n = typeof raw === 'string' && raw.trim() !== '' ? Number(raw) : (typeof raw === 'number' ? raw : NaN);
  if (!Number.isFinite(n)) return d;
  return Math.max(lo, Math.min(hi, Math.round(n)));
};

/** 효과 읽기 — {state:'none'|'on'|'off', gap, len, op}. ★패널·렌더·시험이 «같은 이 함수»를 본다. */
export function fxReflectOf(el) {
  const ds = (el && el.dataset) || {};
  const state = ds.fxReflect === 'on' ? 'on' : (ds.fxReflect === 'off' ? 'off' : 'none');
  const D = FX_REFLECT_DEFAULTS, R = FX_REFLECT_RANGES;
  return { state, gap: _int(ds.fxReflectGap, R.gap, D.gap), len: _int(ds.fxReflectLen, R.len, D.len), op: _int(ds.fxReflectOp, R.op, D.op) };
}

/** 여백을 거는 상자 — 도형은 래퍼(frame-block), 나머지는 블럭 자신. */
function _host(el) {
  if (el && el.classList && el.classList.contains('shape-block')) return el.closest('.frame-block') || el;
  return el;
}

/** host 의 margin-bottom 에 «우리 키»(rfMarginY)만 세우거나 지운다. ★둘 다 0 이고 우리가 건 적 없으면 안 만진다.
 *  ⛔합을 여기서 더하지 마라 — 이 자리는 회전 보정(rotMarginY)과 «나눠 쓰는» 한 자리다.
 *    합은 js/frame-geometry.js 의 applyHostMarginY 가 HOST_MARGIN_Y_KEYS 에서 «파생»한다(명부가 하나). */
function _setHostMargin(host, m) {
  if (!host || !host.style || !host.dataset) return;
  const had = host.dataset.rfMarginY != null;
  if (m > 0) host.dataset.rfMarginY = String(m);
  else if (had) delete host.dataset.rfMarginY;
  else return;                                    // 건 적 없음 + 0 → 바이트 그대로
  applyHostMarginY(host);
}

/** 우리가 걷어서 style 이 «빈 속성»만 남으면 속성째 지운다 — ✕ 뒤 outerHTML 이 켜기 전과 바이트 같게(U8 조건⑴). */
function _dropEmptyStyle(el) { if (el && el.getAttribute && el.getAttribute('style') === '') el.removeAttribute('style'); }

const _ro = (typeof ResizeObserver === 'function') ? new ResizeObserver((entries) => {
  for (const e of entries) { if (e.target.isConnected) _applyMargin(e.target); }
}) : null;
const _watched = new WeakSet();

function _applyMargin(el) {
  const fx = fxReflectOf(el);
  const host = _host(el);
  if (fx.state !== 'on') { _setHostMargin(host, 0); return; }
  const h = el.offsetHeight || 0;
  _setHostMargin(host, Math.max(0, Math.round(fx.gap + h * fx.len / 100)));
}

/** ★이력 칸을 찍기 «직전» — ResizeObserver 는 한 프레임 뒤라, 높이를 바꾼 push-after 칸엔 옛 여백이 찍힌다.
 *  그 칸을 복원하면 여백이 또 바뀌어 ⌘Z 첫머리 체크포인트가 칸을 새로 만들고 제자리로 돌아온다(⌘Z 가 묶인다 · js/history.js _restampRestored 주석의 «늦게 쓰는 원천»).
 *  ⛔높이 0(안 그려진 블럭)은 안 건드린다 — 재지 못한 것을 여백 0 으로 굳히지 않는다. */
export function settleFxReflect(root = document.getElementById('canvas')) {
  root?.querySelectorAll('[data-fx-reflect="on"]').forEach((el) => {
    if (!el.offsetHeight) return;
    const fx = fxReflectOf(el);
    if (String(Math.max(0, Math.round(fx.gap + el.offsetHeight * fx.len / 100))) !== _host(el).dataset.rfMarginY) _applyMargin(el);
  });
}

/** 데이터 → 화면. ★키 없음·흔적 없음 = 아무것도 안 만진다(옛 문서 바이트 동일). */
export function applyFxReflect(el) {
  if (!el || !el.style) return;
  const fx = fxReflectOf(el);
  const host = _host(el);
  const trace = !!el.style.webkitBoxReflect || (host && host.dataset && host.dataset.rfMarginY != null);
  if (fx.state === 'none' && !trace) return;
  if (fx.state === 'on') {
    /* 마스크: 반사 «윗변(블럭에 붙은 쪽)»이 진하고 길이% 에서 사라진다(실측: near 틴트 · far 흰). */
    el.style.webkitBoxReflect = `below ${fx.gap}px linear-gradient(to bottom, rgba(0,0,0,0) ${100 - fx.len}%, rgba(0,0,0,${fx.op / 100}))`;
    if (_ro && !_watched.has(el)) { _ro.observe(el); _watched.add(el); }
  } else {
    el.style.webkitBoxReflect = '';
    _dropEmptyStyle(el);
    if (_ro && _watched.has(el)) { _ro.unobserve(el); _watched.delete(el); }
  }
  _applyMargin(el);
}

/** 바꾸는 문 «하나» — 패널·시험이 이리로. patch: {state?:'on'|'off'|'none', gap?, len?, op?} · state 'none' = 키 전부 지움(✕).
 *  ★이력: 부르기 «전»에 pushHistory(push-before · 블럭 삽입류와 같은 규약) — 한 제스처 한 걸음. */
export function setFxReflect(el, patch = {}, { history = true } = {}) {
  if (!el || !el.dataset) return { ok: false, code: 'NOT_FOUND' };
  if (history) window.pushHistory?.('효과');
  const ds = el.dataset;
  if (patch.state === 'none') { FX_REFLECT_KEYS.forEach(k => { delete ds[k]; }); }
  else {
    if (patch.state === 'on' || patch.state === 'off') ds.fxReflect = patch.state;
    else if (!ds.fxReflect) ds.fxReflect = 'on';
    const R = FX_REFLECT_RANGES;
    if (patch.gap !== undefined) ds.fxReflectGap = String(_int(patch.gap, R.gap, FX_REFLECT_DEFAULTS.gap));
    if (patch.len !== undefined) ds.fxReflectLen = String(_int(patch.len, R.len, FX_REFLECT_DEFAULTS.len));
    if (patch.op !== undefined) ds.fxReflectOp = String(_int(patch.op, R.op, FX_REFLECT_DEFAULTS.op));
  }
  applyFxReflect(el);
  window.scheduleAutoSave?.();
  return { ok: true, applied: fxReflectOf(el) };
}

/** 문서를 연 뒤·붙여넣은 뒤 — 켜진 블럭을 감시에 올린다(높이가 바뀌면 여백을 다시 잰다). 그림은 이미 인라인이라 다시 안 그린다. */
export function watchAllFxReflect(root = document) {
  if (!root || !root.querySelectorAll) return 0;
  const els = root.querySelectorAll('[data-fx-reflect="on"]');
  els.forEach(el => { if (_ro && !_watched.has(el)) { _ro.observe(el); _watched.add(el); } });
  return els.length;
}

/* ═══ 패널 — 「Effects」 절(시안) · 새 클래스 0 ═══════════════════════════════
   절 머리 = 텍스트 「Shadow」 절과 같은 .prop-section-title-row(제목 + 오른쪽 손잡이) · ＋ = .prop-icon-btn 안 PLUS_ICON_SVG 정본 ·
   효과 카드 = .prop-cell-card(월계관 칸 카드 선례) · 눈·✕ = .prop-icon-btn(EYE_ICONS · ×) ·
   간격 = .prop-icon-input(「Y」 접두 — prop-multisel mkInput 꼴) · 길이·불투명도 = .prop-slider + .prop-number.
   ★U4(지디 2026-10-04 · 2026-10-06 실현): 절은 효과 카드 «목록»을 담는다. 그 목록·＋·로드 감시는
     js/effects-registry.js 가 가지고, 이 파일엔 «반사 카드 하나»만 남는다.
   ★U3: 효과 0개 = 절 머리(「Effects」 + ＋) 한 줄 — 추가할 길이 늘 있다.
   ★U8: 눈 = 'off'(값 남김 · 피그마 결) · ✕ = 그 효과 키 «모두» 지움 · 접기 = 패널 표시만(데이터 무변).
   ★접힘 상태는 명부가 쥔다(fxIsCardOpen/fxSetCardOpen) — 효과가 늘어도 한 자리. */

function _reflectCardHtml(el, P) {
  const fx = fxReflectOf(el);
  const open = fxIsCardOpen(el, 'reflect');
  const eye = (window.EYE_ICONS || {})[fx.state === 'off' ? 'hidden' : 'shown'] || '';
  const R = FX_REFLECT_RANGES;
  const slider = (lbl, key, val, [lo, hi]) => `
          <div class="prop-row">
            <span class="prop-label">${lbl}</span>
            <input type="range" class="prop-slider" id="${P}-fx-${key}-slider" min="${lo}" max="${hi}" step="1" value="${val}">
            <input type="number" class="prop-number" id="${P}-fx-${key}-num" min="${lo}" max="${hi}" value="${val}">
          </div>`;
  return `
      <div class="prop-cell-card${open ? ' expanded' : ''}" id="${P}-fx-card" data-fx-type="reflect">
        <div class="prop-cell-card-header" id="${P}-fx-head">
          <button class="prop-icon-btn" id="${P}-fx-eye" title="${fx.state === 'off' ? '효과 켜기' : '효과 끄기'}" aria-label="효과 켜기/끄기" aria-pressed="${fx.state === 'on'}">${eye}</button>
          <span class="prop-cell-card-title" style="flex:1;${fx.state === 'off' ? 'text-decoration:line-through;opacity:.6;' : ''}">Reflection</span>
          <button class="prop-icon-btn" id="${P}-fx-del" title="삭제" aria-label="삭제">−</button>
        </div>
        <div class="prop-cell-card-body" id="${P}-fx-body"${open ? '' : ' hidden'}>
          <!-- ★간격도 ★슬라이더다(현빈 2026-10-07 「★슬라이드로 조절가능하게도 해주기」).
               ★★꼴을 ★새로 짓지 않았다 — 바로 아래 「길이」·「불투명도」와 ★같은 slider() 헬퍼를 쓴다.
               ⚠️옛 꼴의 ★「Y」 접두(.prop-icon-input)는 ★빠진다 — ★세 줄의 꼴이 ★같아지는 쪽을 골랐다.
                 (그 접두는 ★장식이고, ★라벨 「간격」이 ★이미 무엇인지 말한다.)
               ★시안(goditor-effects-reflection.html:173)도 ★간격이 ★range 였다 ⇒ ★시안 복귀다. -->
          ${slider('간격', 'gap', fx.gap, R.gap)}${slider('길이', 'len', fx.len, R.len)}${slider('불투명도', 'op', fx.op, R.op)}
        </div>
      </div>`;
}

function _wireReflectCard(el, P, again) {
  const $ = (id) => document.getElementById(`${P}-${id}`);
  $('fx-del')?.addEventListener('click', (e) => { e.stopPropagation(); setFxReflect(el, { state: 'none' }); window.pushHistory?.('효과 끔'); again(); });
  $('fx-eye')?.addEventListener('click', (e) => { e.stopPropagation(); const cur = fxReflectOf(el).state; setFxReflect(el, { state: cur === 'off' ? 'on' : 'off' }); again(); });
  $('fx-head')?.addEventListener('click', () => { const b = $('fx-body'); if (!b) return; const open = b.hidden; b.hidden = !open; fxSetCardOpen(el, 'reflect', open); $('fx-card')?.classList.toggle('expanded', open); });
  /* ★간격을 ★같은 고리에 넣었다(2026-10-07) — 옛 판은 `change` ★하나뿐이라
     ★끄는 «동안» 미리보기도, ★mousedown 의 pushHistory 도 없었다. ⇒ 셋이 ★같은 배선을 탄다. */
  for (const key of ['gap', 'len', 'op']) {
    const sl = $(`fx-${key}-slider`), n = $(`fx-${key}-num`);
    if (!sl || !n) continue;
    sl.addEventListener('mousedown', () => window.pushHistory?.('효과'));
    sl.addEventListener('change', () => window.pushHistory?.('효과'));   /* 끝 표본 — 없으면 다음 패널 편집의 ⌘Z 가 슬라이더까지 푼다 */
    sl.addEventListener('input', () => { setFxReflect(el, { [key]: sl.value }, { history: false }); n.value = fxReflectOf(el)[key]; });
    n.addEventListener('change', () => { setFxReflect(el, { [key]: n.value }); const v = fxReflectOf(el)[key]; n.value = v; sl.value = v; });
  }
}

/* ═══ 명부의 첫 식구 — ★반사 ════════════════════════════════════════════════
   ⛔여기에 둘째 효과를 «끼워» 넣지 마라 — 새 파일에서 registerFxType 을 부르면 목록에 저절로 뜬다.
   ★supports 없음 = 이 효과를 «쓸 수 있는 블럭»을 패널 쪽이 가린다(prop-text-template.js 가
     말풍선·라벨·아이콘텍스트에선 절 자체를 안 그린다). */
registerFxType({
  key: 'reflect',
  label: 'Reflection',   // S1-add ✗16(지디): Effects 고르개 값 영어(8910 effects 낱말 · 표에 없는 것 = 같은 꼴 영어 이름)
  /* ★GRID-BG-RADIUS-SHADOW-01 — 그리드 Effects 절은 «배경 상자 그림자» 하나만(현빈 범위). 반사는 그리드에 안 뜬다. */
  supports: (el) => !(el && el.classList && el.classList.contains('grid-block')),
  has:  (el) => fxReflectOf(el).state !== 'none',
  add:  (el) => setFxReflect(el, { state: 'on' }),
  card: _reflectCardHtml,
  wire: _wireReflectCard,
  watchAll: watchAllFxReflect,
});

if (typeof window !== 'undefined') {
  Object.assign(window, { fxReflectOf, applyFxReflect, setFxReflect, watchAllFxReflect, settleFxReflect, FX_REFLECT_KEYS, FX_REFLECT_DEFAULTS, FX_REFLECT_RANGES });
  /* ★로드 뒤 감시는 명부(js/effects-registry.js watchAllFx)가 «한 자리»에서 돈다 — 효과가 늘어도 그대로다. */
}

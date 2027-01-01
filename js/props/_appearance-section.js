/* _appearance-section.js — 표준 Appearance 절 부품(현빈 확정 261124 10:47·10:59·14:39·18:38 · 정본 시안 8910 #mkp-appstd gdragon 88f5aa9 · 계획 handoff/PLAN-appearance-layout-std-261124 A1)
 *
 * 꼴 = FigCraft: 머리 엔드슬롯 [눈] = 7-2 보류 표식(aria-disabled + 까닭) · 몸 = 작은 라벨 + 한 줄 [아이콘 숫자] + 끝 Individual corners = 7-3 보류 표식(자리만)
 *   · 슬라이더 없음 — 숫자 칸 + 아이콘 라벨 끌기(wireNumberScrub)
 *   · Opacity(7-1 · A4) = op 를 주면 이 줄 앞 칸(0~100 %) — 값 적용은 블럭 어댑터(op.apply · 계약 window.setBlockOpacity 는 갈래 E 몫)
 * ⛔저장 키·옛 숫자 칸 id 무변 — 값 적용은 블럭 어댑터(radius.apply).
 * 모서리 따로(7-3 · 현빈 261125 14:53 GO) = radius.corners 를 주면 단추가 산다(배열 = 켬 · null = 꺼짐 · 안 주면 옛 보류 표식 그대로).
 *   켬 = 한 값 칸 아래 네 칸(왼위·오른위 / 왼아래·오른아래 — FigCraft 자리) · 한 값 칸 = 넷 같으면 그 값 · 다르면 Mixed
 *   한 값 칸 편집 = 넷 다 그 값 · 끔 = 네 키 지우고 한 값 = 넷 중 max(corner-radii.js foldCorners) · 저장 키는 블럭 어댑터(corners.apply)
 */
import { wireNumberScrub } from './_helpers.js';
/* 모서리 따로(7-3) — js/corner-radii.js 는 index.html 이 한 번 싣는다(window.cornerRadii) · 여기선 늦게 부름(단위 하네스 사본엔 없어도 옛 한 값 그대로) */
const foldCorners = (a) => globalThis.cornerRadii?.foldCorners(a) ?? Math.max(0, ...a);
const uniformCorners = (a) => globalThis.cornerRadii?.uniformCorners(a) ?? null;

const _appIcon = (d) => `<svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" aria-hidden="true">${d}</svg>`;
const APP_EYE_ICON = _appIcon('<path d="M1 6s2-3.5 5-3.5S11 6 11 6 9 9.5 6 9.5 1 6 1 6z"/><circle cx="6" cy="6" r="1.4"/>');
const APP_OP_ICON = _appIcon('<rect x="1.5" y="1.5" width="9" height="9" rx="1"/><path d="M1.5 10.5 10.5 1.5"/>');
const APP_RADIUS_ICON = _appIcon('<path d="M1.5 10.5V6a4.5 4.5 0 0 1 4.5-4.5h4.5"/>');
/* 362(현빈 11941·11958) — 모서리 칸 아이콘 = 자리마다 돌림(╭ 0 · ╮ 90 · ╯ 180 · ╰ 270 · Figma UI3) */
const _APP_CORNER_ICON = (deg) => (deg ? _appIcon(`<path transform="rotate(${deg} 6 6)" d="M1.5 10.5V6a4.5 4.5 0 0 1 4.5-4.5h4.5"/>`) : APP_RADIUS_ICON);
const APP_CORNERS_ICON = _appIcon('<path d="M1.5 4.5V2.5a1 1 0 0 1 1-1h2M7.5 1.5h2a1 1 0 0 1 1 1v2M10.5 7.5v2a1 1 0 0 1-1 1h-2M4.5 10.5h-2a1 1 0 0 1-1-1v-2"/>');
export const APP_EYE_WHY = 'Block visibility — on hold · sections only for now';   // P13(f4 ⑧ 제안)
export const APP_CORNERS_WHY = 'Individual corners — on hold';   // P13 덧(APP_EYE_WHY 꼴 · f4 빨 32785971b) · 보류 근거 = 7-3 · 현빈 261124 14:39
export const APP_CORNERS_LIVE = 'Individual corners — 모서리 따로';
export const APP_RADIUS_DIM_WHY = '이 블럭은 이 칸을 받지 않아요';
/* 영어 = 깃발 켬만 · 쓸 때 옮김(상수 한글 = 그대로 · 대성 ans-common-words 0fe56568) · shortcut: 묶음별 아닌 아무 깃발 켬 · 깃발 하나씩 끄는 판 생기면 블럭 제 묶음으로(0.9.17 STD6-KOFIX-FAMILY-FLAG) */
const _appTr = (s) => (Object.values(globalThis.dstdApply?.FAMILY || {}).some(Boolean) && { [APP_CORNERS_LIVE]: 'Individual corners', [APP_RADIUS_DIM_WHY]: 'Not available for this block' }[s]) || s;   // 12777 R3 — 표준 appearance_v1 «못 받는 칸 = 흐림»(현빈 11848) · 시안 dimWhy 글 그대로
const _CORNER_CELLS = [['tl', 'Top left', 0, 0], ['tr', 'Top right', 1, 90], ['bl', 'Bottom left', 3, 270], ['br', 'Bottom right', 2, 180]];   // [id 꼬리, 라벨, 배열 자리, 아이콘 돌림°]

/** 머리 엔드슬롯 [눈] — 보류 표식 · id = `${prefix}-app-eye` */
export function appearanceHeadToolsHTML({ prefix }) {
  return `<button type="button" class="prop-chain-btn ui-app-eye" id="${prefix}-app-eye" data-part="end-slot" aria-disabled="true" aria-label="${APP_EYE_WHY}" title="${APP_EYE_WHY}">${APP_EYE_ICON}</button>`;
}

/* 칸 하나(작은 라벨 + [아이콘(끌기) 숫자 (단위)]) — Mixed = 빈 값 + placeholder + data-empty="invalid"(N9) */
const _appCell = ({ label, field, id, icon, value, min, max, mixed, unit = '', bare = false }) =>   // bare = 라벨 글 없이 아이콘만(362 모서리 네 칸 · 이름 = aria-label·title)
  `<div class="ui-s2-cell">${bare ? '' : `<span>${label}</span>`}<div class="prop-icon-input" data-part="number" data-field="${field}"><span class="prop-xy-label ui-app-scrub" id="${id}-scrub" title="${label} · drag to change">${icon}</span><input type="number" class="prop-number" id="${id}" min="${min}" max="${max}" step="1" value="${mixed ? '' : value}"${mixed ? ' placeholder="Mixed" data-empty="invalid"' : ''} aria-label="${label}">${unit ? `<span class="ui-app-unit">${unit}</span>` : ''}</div></div>`;

/**
 * @param {object} o
 * @param {string} o.prefix  블럭의 옛 접두(예: 'ss') — 모서리 따로 단추 = `${prefix}-corners` · 불투명 칸 = `${prefix}-opacity`
 * @param {{value:number, mixed?:boolean}|null} [o.op]  A4 Opacity(0~100) — 주면 줄 맨 앞 칸 · 작은 라벨 «Opacity | Corner radius»
 * @param {{numberId:string, value:number, min?:number, max:number, mixed?:boolean, corners?:(number|null)[]|null}|null} [o.radius]  (배선 쪽 = + apply(v) · commit?() · corners?)  옛 숫자 칸 id 그대로 · 끌기 손잡이 = `${numberId}-scrub`
 *   corners = [tl,tr,br,bl](켬 · 칸 값 null = 그 모서리 Mixed) · null(꺼짐) · undefined(그 블럭 아직 안 붙음 = 보류 표식)
 * @param {boolean} [o.std366]  12777 R3(현빈 11848 appearance_v1~v1.5 · 지디 · 탑) — 범위 30 블럭만 부르는 쪽이 켬: 줄 = 표준 한 줄 [Opacity | Corner radius | ⧉](data-std366 · css) · 반지름 없는 블럭 = Corner radius 칸·모서리 단추 흐림(새 키 0) · 안 넘기면 옛 바이트
 *   op.id = Opacity 칸 id(안 주면 `${prefix}-opacity` · 06 태그 한 줄 합침에서 txt-opacity 지킴)
 */
export function appearanceSectionHTML({ prefix, op = null, radius: r = null, std366 = false }) {
  const live = r && r.corners !== undefined, on = live && Array.isArray(r.corners);
  const u = on ? uniformCorners(r.corners) : null;
  const one = on ? { value: u ?? '', mixed: r.mixed || u == null } : { value: r?.value, mixed: r?.mixed };
  const btn = !r ? '' : live
    ? `<button type="button" class="prop-chain-btn${on ? ' active' : ''}" id="${prefix}-corners" data-part="end-slot" aria-pressed="${on}" aria-label="${_appTr(APP_CORNERS_LIVE)}" title="${_appTr(APP_CORNERS_LIVE)}">${APP_CORNERS_ICON}</button>`
    : `<button type="button" class="prop-chain-btn" id="${prefix}-corners" data-part="end-slot" aria-pressed="false" aria-disabled="true" aria-label="${APP_CORNERS_WHY}" title="${APP_CORNERS_WHY}">${APP_CORNERS_ICON}</button>`;
  const cell = ([t, label, k, deg]) => _appCell({ label, bare: true, field: `appearance-radius-${t}`, id: `${r.numberId}-${t}`, icon: _APP_CORNER_ICON(deg), value: on ? r.corners[k] ?? '' : '', min: r.min ?? 0, max: r.max, mixed: on && r.corners[k] == null });
  const rows = live ? `
        <div class="ui-app-corners" data-part="corners"${on ? '' : ' hidden'}>
          <div class="ui-s2-main prop-row">${cell(_CORNER_CELLS[0])}${cell(_CORNER_CELLS[1])}<span class="ui-lay-spacer" aria-hidden="true"></span></div>
          <div class="ui-s2-main prop-row">${cell(_CORNER_CELLS[2])}${cell(_CORNER_CELLS[3])}<span class="ui-lay-spacer" aria-hidden="true"></span></div>
        </div>` : '';
  return `
      <div class="ui-appearance" data-part="appearance"${std366 ? ' data-std366' : ''}>
        <div class="ui-s2-main prop-row">
          ${op ? _appCell({ label: 'Opacity', field: 'appearance-opacity', id: op.id || `${prefix}-opacity`, icon: APP_OP_ICON, value: op.value, min: 0, max: 100, mixed: op.mixed, unit: '%' }) : ''}${r ? `
          ${_appCell({ label: 'Corner radius', field: 'appearance-radius', id: r.numberId, icon: on ? APP_CORNERS_ICON : APP_RADIUS_ICON, value: one.value, min: r.min ?? 0, max: r.max, mixed: one.mixed }).replace(`id="${r.numberId}" `, live ? `id="${r.numberId}" data-single="${r.mixed ? '' : r.value ?? ''}" ` : `id="${r.numberId}" `)}
          ${btn}` : std366 ? `
          <div class="ui-s2-cell" aria-disabled="true" title="${_appTr(APP_RADIUS_DIM_WHY)}"><span>Corner radius</span><div class="prop-icon-input" data-part="number"><span class="prop-xy-label">${APP_RADIUS_ICON}</span><input type="number" class="prop-number" readonly aria-disabled="true" aria-label="Corner radius — ${_appTr(APP_RADIUS_DIM_WHY)}" title="${_appTr(APP_RADIUS_DIM_WHY)}"></div></div>
          <button type="button" class="prop-chain-btn" id="${prefix}-corners" data-part="end-slot" aria-pressed="false" aria-disabled="true" aria-label="${_appTr(APP_RADIUS_DIM_WHY)}" title="${_appTr(APP_RADIUS_DIM_WHY)}">${APP_CORNERS_ICON}</button>` : ''}
        </div>${rows}
      </div>`;
}

/** 부위 R 슬롯 한 줄(표준 절 R 은 하나 — 지디 261124 (가)) — 이름 + [아이콘(끌기) 숫자] · 끝 단추 없음 · 배선은 블럭 쪽(끌기 = wireNumberScrub(`${id}-scrub`)) */
export function appearanceSlotNumberHTML({ id, label, value, min = 0, max, kind }) {
  return `
      <div class="prop-row ui-app-slot" data-slot="below" data-slot-kind="${kind}">
        <span class="prop-label">${label}</span>
        <div class="prop-icon-input" data-part="number"><span class="prop-xy-label ui-app-scrub" id="${id}-scrub" title="${label} · drag to change">${APP_RADIUS_ICON}</span><input type="number" class="prop-number" id="${id}" min="${min}" max="${max}" step="1" value="${value}" aria-label="${label}"></div>
      </div>`;
}

/* 숫자 칸 하나 배선 — 옛 bindSlider 의 숫자 칸 몫 그대로(input = 잘라 적용 · change = 먹은 값 보이기 + 이력 + 저장 한 번) + 라벨 끌기 */
function _appWireNum(id, { min = 0, max, scrubMax, apply, commit }) {   // scrubMax = 끌기만의 끝(없으면 max · 지디 ⓒ 프레임 반경 = 칸은 상한 없음 · 끌기는 짧은 변 반)
  const n = document.getElementById(id);
  if (!n) return;
  const clamp = (v) => Math.min(typeof max === 'function' ? max() : max, Math.max(min, v));   // max = 수 또는 함수(칠 때 다시 재는 상한 · 에셋 모서리 = 지금 짧은 변 절반 — 0.9.13 179)
  /* 빈 칸(값 없음) = 표준 Layout 과 같은 꼴: 치는 중엔 안 그림 · change 면 보이던 값으로 되돌림(Mixed 는 빈 칸 그대로) · 이력 0
     ⛔옛 꼴은 빈 칸을 min(0)으로 먹였다 — Mixed 칸을 비우면 고른 블럭 전부가 0 이 됐다(P-2) */
  let shown = n.value, dirty = false;   // shown = 편집 전 칸 값('' = Mixed) · dirty = 이 편집에서 input 이 이미 그렸다
  n.addEventListener('input', () => { const v = parseInt(n.value); if (Number.isNaN(v)) return; apply(clamp(v)); dirty = true; });
  const done = commit || (() => { window.pushHistory?.(); window.scheduleAutoSave?.(); });   // 블럭이 제 commit 을 넘기면 그것(모달 등)
  n.addEventListener('change', () => {
    const v = parseInt(n.value);
    if (Number.isNaN(v)) {   // 되돌림 — 그린 게 없으면 apply 0 · 그렸으면 보이던 값으로 되그림(Mixed 면 되그릴 한 값이 없다)
      const s = parseInt(shown);
      if (dirty && !Number.isNaN(s)) apply(s);
      n.value = shown; dirty = false; return;
    }
    n.value = clamp(v); apply(clamp(v)); shown = n.value; dirty = false; done();
  });
  const _sm = scrubMax ?? max;
  wireNumberScrub(document.getElementById(`${id}-scrub`), n, { min, max: typeof _sm === 'function' ? _sm() : _sm });   // 문지르기 범위 = 그릴 때 값 · 실제 자르기는 위 input 의 clamp(칠 때 다시 잼)
}

/** 배선 — radius:{ numberId, min?, max, apply(v), commit? } · op:{ numberId, apply(v 0~100), commit? }(A4) — 둘 다 고를 수 있다 */
export function wireAppearanceSection({ radius: r, op } = {}) {
  if (r) (r.corners ? _appWireCorners(r) : _appWireNum(r.numberId, r));
  if (op) _appWireNum(op.numberId, { ...op, min: 0, max: 100 });
}

/* 모서리 따로 배선 — r.corners = { read() → [tl,tr,br,bl]|null, apply(arr|null) } · 단추 id = 한 값 칸 줄의 end-slot */
function _appWireCorners(r) {
  const one = document.getElementById(r.numberId);
  if (!one) return;
  /* 켬(dstd) = 다리가 한 값 칸만 표준 줄로 옮김 → 단추·모서리 덩이는 옛 .ui-appearance 에 남음 · 모서리 칸(${numberId}-tl)으로 그 덩이를 찾음(끔 = 첫 길 그대로) · 지디 270101 ③ */
  const row = one.closest('.ui-appearance:has([data-part="corners"])') || document.getElementById(`${r.numberId}-tl`)?.closest('.ui-appearance');
  const btn = row?.querySelector('[data-part="end-slot"][id$="-corners"]'), box = row?.querySelector('[data-part="corners"]');
  const C = r.corners, min = r.min ?? 0;
  const show = (arr) => {   // 칸·단추를 지금 값으로(이력 0)
    const on = !!arr, u = on ? uniformCorners(arr) : null;
    if (btn) { btn.classList.toggle('active', on); btn.setAttribute('aria-pressed', String(on)); }
    if (box) box.hidden = !on;
    const g = document.getElementById(`${r.numberId}-scrub`); if (g) g.innerHTML = on ? APP_CORNERS_ICON : APP_RADIUS_ICON;   // 362 — 켬 = 한 값 칸 아이콘도 네 모서리(Figma)
    if (on) {
      one.value = u ?? ''; if (u == null) { one.placeholder = 'Mixed'; one.dataset.empty = 'invalid'; } else { one.removeAttribute('placeholder'); delete one.dataset.empty; }
      _CORNER_CELLS.forEach(([t, , k]) => { const n = document.getElementById(`${r.numberId}-${t}`); if (n) n.value = arr[k] ?? ''; });
    }
  };
  const done = r.commit || (() => { window.pushHistory?.(); window.scheduleAutoSave?.(); });
  /* 켬 상태 = 패널이 든다(그릴 때 단추 aria-pressed) — style 블럭은 넷 같으면 읽기가 null 이라 «읽기»로 못 가른다(리뷰 ❸) */
  let on = btn?.getAttribute('aria-pressed') === 'true';
  /* 한 값 키 = 그릴 때 블럭 값(data-single) · 한 값 칸 편집마다 따라감 — 끌 때 이것과 비교(켤 때 값 아님 · 리뷰 ❹) */
  const single = () => parseFloat(one.dataset.single);
  const seed = () => { const v = parseInt(one.value); const s = Number.isFinite(v) ? v : single(); return [s, s, s, s].map((x) => (Number.isFinite(x) ? x : 0)); };
  /* 한 값 칸 — 꺼짐 = 옛 길 그대로 · 켬 = 넷 다 그 값(한 값 키도 같이) */
  _appWireNum(r.numberId, { ...r, apply: (v) => { r.apply(v); one.dataset.single = String(v); if (on) { C.apply([v, v, v, v]); show([v, v, v, v]); } } });
  /* 모서리 칸 — 바탕 = 지금 네 값(Mixed 칸은 null = 자식마다 제 값) · 없으면 지금 한 값 넷(0 아님 · 리뷰 ❸) */
  _CORNER_CELLS.forEach(([t, , k]) => _appWireNum(`${r.numberId}-${t}`, { min, max: r.max, scrubMax: r.scrubMax, commit: r.commit,
    apply: (v) => { const a = (C.read() || seed()).slice(); a[k] = v; C.apply(a); show(C.read() || a); } }));
  btn?.addEventListener('click', () => {
    if (on) {
      const a = C.read() || seed(), m = foldCorners(a);   // 접기 = 늘 max(FigCraft radius_of)
      C.apply(null);
      /* 한 값 키와 같으면 안 씀(규칙① 바이트 그대로) · 여럿 Mixed(한 값 키 없음 = NaN)면 자식마다 제 max 로 이미 접었으니 안 씀(리뷰 N1) */
      /* 모서리 하나라도 Mixed(여럿 자식이 다름) = 자식마다 제 max 로 접었으니 안 씀(3회차 ①) · 블럭이 한 값을 지키라면(원형 % 등) 안 씀(③) */
      if (!a.some((v) => v == null) && !C.keepSingle?.() && Number.isFinite(single()) && m !== single()) { r.apply(m); one.dataset.single = String(m); }
      one.value = m; one.removeAttribute('placeholder'); delete one.dataset.empty; on = false; show(null);
    } else {
      /* Mixed(여럿 값 다름)에서 켜면 자식마다 제 값으로 시작(null = 제 값 · 리뷰 ❺) · 아니면 지금 한 값 넷 */
      if (one.dataset.empty === 'invalid') C.apply([null, null, null, null]); else C.apply(seed());   // Mixed 표식(placeholder Mixed · data-empty=invalid)
      on = true; show(C.read() || seed());
    }
    done();
  });
}

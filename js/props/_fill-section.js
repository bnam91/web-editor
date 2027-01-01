/* _fill-section.js — 표준 Fill 절 부품(현빈 GO 261124 · 시트 0.9.14 DS-FILL-STD-SECTION-01 · 정본 시안 8910 #mkp-fillstd 탑 55ad8d1 · 계획 gdragon PLAN §4d 65c973c)
 *
 * 꼴(시안 ①): .ui-fill[data-part=fill] › .ui-fill-layer[data-fill-index="0"](겹 줄 하나 · 여러 겹 = 안 함 · 자리만)
 *   겹 줄 = 옛 색 칸(colorFieldHTML · 견본 · 이름칸 · %) + 눈(숨김 · 어댑터 hide · 블럭이 hiddenWhy:'' 로 켤 때만 · 아니면 막힘) + −(칠 지우기 = 어댑터 none)
 *   숨김(F6): 키 = 블럭 data-fill-hidden="1" «숨길 때만»(보이면 키 없음 = 옛 바이트 · setFillHiddenKey 한 곳) · 색 값은 안 지움 · 그리는 법은 어댑터(블럭마다 칠이 사는 자리가 다름)
 *   이름칸: 단색 = HEX · 그라데이션 = «Linear»/«Radial» · 이미지 = «Image» — ⛔읽기 전용 아님: 누르면(포커스) 옛 HEX 가 들어와 «HEX 쳐서 단색으로» 옛 길이 산다(text-gradient G6 · 261124) · 안 바꾸고 나가면 이름으로 돌아감
 *   칠 없음 = 머리 ＋ 만(fillHeadToolsHTML · 어댑터 add · Figma 꼴) — 331 FILL-STD-NO-DIVIDER-NO-HINT-01(현빈 11585): 옛 «칠 없음 — ＋ 로 더하기» 줄(.ui-fill-none) 걷음
 * 견본 클릭 = 앱 color-picker(goya-cp · 단색/그라데이션/이미지 탭) 그대로 — 계획의 «종류 팝오버»를 새로 짓지 않는다(실측 261124).
 * ⛔color-picker 를 부품이 부르지 않는다: 색 칸 마크업은 부르는 쪽이 colorFieldHTML 로 만들어 colorHtml 로 준다(옛 id·배선 그대로 · 블럭마다 그라데이션/이미지 길이 다름).
 * 데이터 = 어댑터 { add(), none(), commit() } — 부품은 블럭을 모른다.
 */
const EYE = '<svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 6s1.8-3.5 5-3.5S11 6 11 6s-1.8 3.5-5 3.5S1 6 1 6z"/><circle cx="6" cy="6" r="1.4"/></svg>';
const EYE_OFF = '<svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 6s1.8-3.5 5-3.5S11 6 11 6s-1.8 3.5-5 3.5S1 6 1 6z"/><path d="M2 10L10 2"/></svg>';
import { MINUS_ICON_SVG, stdEnFor } from './_helpers.js';   // S1(0.9.15): 공용 − 는 _helpers.js 한 곳(복사 0)
const PLUS = '<svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M6 2v8M2 6h8"/></svg>';
/* 현빈 12935⑤ · claude-tg 9392 C4 실측 — 표준 Fill 머리 켬/끔 토글 그림 = 8910 표준 fill_v1.15 MKPART.fold 셰브론(쟝 261207 · prop-grid.js _GRD_FOLD_DN/UP · _helpers.js _FOLD_P/_FOLD_M 와 같은 바이트 · 005f576ef 에서 빠졌던 자리) · 켬·펼침 = 위 · 끔·접힘 = 아래 · 칠 더하기 ＋ 는 손 0 */
const FOLD_DN = '<svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"><path d="M3 4.5 6 7.5l3-3"/></svg>';
const FOLD_UP = '<svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"><path d="M3 7.5 6 4.5l3 3"/></svg>';
/* 표준 꼴 갈래 자리(409 ⑩ⓐ · 지디) — 부르는 쪽이 { std: true } 를 넘긴 부품만 뿌리에 data-std-form 표(참 true 만) · 새 동작 0 · ③·④ 고침이 이 표 위에 얹는다 */
const _fillStdMark = (std) => (std === true ? ' data-std-form=""' : '');
export const FILL_KIND_NAME = Object.freeze({ linear: 'Linear', radial: 'Radial', conic: 'Angular', image: 'Image' });   // conic = Figma GRADIENT_ANGULAR(옛 홀로그램 칠 · 새로 고르는 종류 아님)

/** 지난 색(＋ 로 되살림) — 블럭 id 열쇠(⌘Z/⇧⌘Z 가 요소를 새로 만들어 요소 열쇠는 잃는다 · F1 D3 실측) · shortcut: 세션 안에서만(저장 키 0) — 다시 열어서도 원하면 dataset 키로 */
const _LAST = new Map();
export const fillLast = { set: (id, c) => { if (id && c && c !== 'transparent') _LAST.set(id, c); }, get: (id, dflt) => _LAST.get(id) || dflt };
/** 숨김 키 — 숨길 때만 "1" · 보이면 속성 자체를 지움(빈 값 남기지 않음) */
export const fillHiddenOf = (el) => el?.getAttribute?.('data-fill-hidden') === '1';
export function setFillHiddenKey(el, on) { if (!el) return; if (on) el.setAttribute('data-fill-hidden', '1'); else el.removeAttribute('data-fill-hidden'); }
/** CSS 칠 문자열 → 이름칸 종류(그라데이션 아니면 'solid') */
export const fillKindOfCss = (css) => { const m = /(linear|radial|conic)-gradient\s*\(/i.exec(css || ''); return m ? m[1].toLowerCase() : 'solid'; };

/** 이름칸 즉시 맞춤(피커 탭을 바꾼 뒤 · 패널 재그리기 없이) — 이름으로 바꿀 때 그때 HEX 를 data-fill-hex 에 둠(포커스 때 되돌림) · 단색이면 표식만 걷고 HEX 는 피커가 채운다 */
export function setFillKindName(hexEl, kind) {
  if (!hexEl) return;
  if (FILL_KIND_NAME[kind]) { if (!hexEl.dataset.fillKind) hexEl.dataset.fillHex = hexEl.value; hexEl.value = FILL_KIND_NAME[kind]; hexEl.dataset.fillKind = kind; }
  else if (hexEl.dataset.fillKind) { if (hexEl.value === FILL_KIND_NAME[hexEl.dataset.fillKind]) hexEl.value = hexEl.dataset.fillHex || hexEl.value; delete hexEl.dataset.fillKind; delete hexEl.dataset.fillHex; }
}
/* 이름칸 포커스 = HEX(쳐서 단색으로 가는 옛 길) · 안 바꾸고 나가면 이름 — 패널마다 배선 없이 한 벌(document 위임) */
if (typeof document !== 'undefined' && typeof document.addEventListener === 'function') document.addEventListener('focusin', (e) => { const h = e.target; if (h?.classList?.contains('prop-color-hex') && h.dataset.fillKind && h.getAttribute('aria-disabled') !== 'true') { h.value = h.dataset.fillHex || ''; h.select?.(); } });   // 막힌 칸(aria-disabled · 그림 에셋 Image 줄) = 이름 그대로 — 받는 척 금지
if (typeof document !== 'undefined' && typeof document.addEventListener === 'function') document.addEventListener('focusout', (e) => { const h = e.target; if (h?.classList?.contains('prop-color-hex') && h.dataset.fillKind && FILL_KIND_NAME[h.dataset.fillKind] && h.getAttribute('aria-disabled') !== 'true') h.value = FILL_KIND_NAME[h.dataset.fillKind]; });

/* 글자색 − 막힘 까닭(글·인용구·카드 낱칸·표 네 곳 공용) — 부를 때 가름: 켬만 영어(대성 WHY-WORDS 9f89fa3d R18 글자째) · 끔 = 한글 바이트 그대로 · 영어 = 그 블럭 제 묶음(0.9.17 24행 stdEnFor · block 없이 부르면 옛 «아무 깃발» — _typo-section.js:393 가 그 꼴) · shortcut: 바로 아래 hiddenWhy 기본값은 아직 아무 깃발(block 못 닿음 · 부르는 곳 34 파일), 닿게 하려면 fillSectionHTML 에 block 인자 */
export const textRemoveWhy = (block) => (stdEnFor(block) ? "Can't remove — the text would become invisible" : '글자가 안 보이게 되는 길이라 지금은 못 지워요');
/**
 * @param {object} o
 * @param {string} o.prefix       부품 id 접두(예: 'shape-fill') — 눈 `${prefix}-eye` · − `${prefix}-remove` · ＋ `${prefix}-add`
 * @param {string} o.colorHtml    옛 색 칸 마크업(colorFieldHTML · 옛 id 그대로)
 * @param {boolean} [o.on]        false = 칠 없음(겹 줄 없음 · 머리 ＋ 만)
 * @param {string} [o.kind]       'solid' | 'linear' | 'radial' | 'image' — 이름칸(단색이면 옛 HEX 그대로)
 * @param {string} [o.hiddenWhy]  눈 막힘 까닭(기본 «곧 지원») · '' 면 산다(F6 · 어댑터 hide 필요)
 * @param {boolean|'mixed'} [o.hidden] 숨김 중(눈 눌림 · 줄 흐림 · fillHiddenOf(block)) · 'mixed' = 여러 고름에서 일부만(눈 aria-pressed=mixed · 누르면 전부 숨김)
 * @param {string} [o.slotsBelow] 블럭 슬롯(.ui-stroke-slot 꼴)
 * @param {string} [o.removeWhy]  − 막힘 까닭(칠을 못 지우는 블럭 · 예: 그라데이션 블럭) · '' 면 산다
 * @param {true|string} [o.varChips] S0-4(195·492 · 8910 fill_v1.16~1.18 «색 줄 바로 아래 VAR 줄») 옵트인 — true = 빈 줄 `${prefix}-color-chips`(부르는 쪽이 wireColorVarChips) · 글자 = 못 받는 블럭 흐림 줄(title = 까닭 · 칩 막힘) · 안 넘기면 옛 바이트
 * @param {string} [o.addTitle]   dstd 몸 ＋ title(옛 머리 ＋ addTitle 과 같음 · 그리드 «블럭 배경 칠 더하기»)
 * @param {boolean} [o.dstd]     U403 깃발 켬 꼴(부르는 쪽이 넘김) · 안 넘기면 옛 바이트
 * @param {boolean} [o.canAdd]   dstd 몸 ＋ 낼지(기본 !on)
 * @param {string} [o.dimAllWhy]  ⑥(comparison #43 · 지디) 블럭 칠 키가 없는 블럭 — Fill 절 통째 흐림 + 까닭(같은 꼴 겹 줄 하나 · 칸·눈·− 전부 disabled+aria-disabled+title · id 0 = 배선·저장 키 0) · 안 넘기면 옛 바이트
 */
export function fillSectionHTML({ prefix, colorHtml, on = true, kind = 'solid', hiddenWhy = Object.values(globalThis.dstdApply?.FAMILY || {}).some(Boolean) ? 'Hide — coming soon' : '숨기기 — 곧 지원',   /* 기본값 = 부를 때 가름(켬만 영어 · 대성 0fe56568 · shortcut: 묶음별 아닌 아무 깃발 켬 · 깃발 하나씩 끄는 판 생기면 블럭 제 묶음으로(0.9.17 STD6-KOFIX-FAMILY-FLAG)) */ hidden = false, slotsBelow = '', removeWhy = '', std, varChips, dimAllWhy, addTitle = 'Add fill', dstd, canAdd, noEnds }) {   // noEnds(U403 A5) = 눈·− 안 그림(늘 막힌 칸 · 부르는 쪽 묶음 깃발 · 까닭 = 그 묶음 bridge note)
  if (dimAllWhy) {
    const w = String(dimAllWhy).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
    const dis = ` disabled aria-disabled="true" title="${w}"`;
    return `
      <div class="ui-fill" data-part="fill" data-dim-all=""${_fillStdMark(std)} aria-disabled="true" title="${w}" style="opacity:var(--ui-disabled-opacity)">
        <div class="ui-fill-layer" data-fill-index="0">
          <div class="prop-color-row ui-f-row"><div class="prop-color-field" data-part="color"><div class="prop-color-swatch swatch-none"></div><input type="text" class="prop-color-hex" value="" placeholder="—" aria-label="Color"${dis}></div><button type="button" class="prop-icon-btn ui-fill-btn" aria-label="Hide"${dis}>${EYE}</button><button type="button" class="prop-icon-btn ui-fill-btn" aria-label="Remove fill"${dis}>${MINUS_ICON_SVG}</button></div>
        </div>
      </div>`;
  }
  let field = String(colorHtml || '').replace('class="prop-color-field"', 'class="prop-color-field" data-part="color" data-field="fill-color"');
  if (FILL_KIND_NAME[kind]) field = field.replace(/(<input type="text" class="prop-color-hex"[^>]*?) value="([^"]*)"/, `$1 value="${FILL_KIND_NAME[kind]}" data-fill-kind="${kind}" data-fill-hex="$2"`);
  const eyeDis = hiddenWhy ? ` aria-disabled="true" tabindex="0" title="${hiddenWhy}"` : '';
  const hid = !hiddenWhy && hidden === true;
  const pressed = !hiddenWhy && hidden === 'mixed' ? 'mixed' : String(hid);   // F6-3 여러 고름 — 일부만 숨김 = mixed
  const layer = `<div class="ui-fill-layer" data-fill-index="0"${hid ? ' data-hidden="1"' : ''}>
          <div class="prop-color-row ui-f-row">${field}${noEnds ? '' : `<button type="button" class="prop-icon-btn ui-fill-btn" id="${prefix}-eye" aria-label="${hid ? 'Show' : 'Hide'}" aria-pressed="${pressed}"${eyeDis}>${hid ? EYE_OFF : EYE}</button><button type="button" class="prop-icon-btn ui-fill-btn" id="${prefix}-remove" aria-label="Remove fill" title="${removeWhy || 'Remove fill'}"${removeWhy ? ' aria-disabled="true"' : ''}>${MINUS_ICON_SVG}</button>`}</div>
        </div>`;
  /* U403 A4(section-fill@main#head = [checker · fold]) — dstd:true(부르는 쪽 깃발 · prop-gap 꼴 !!dstdApply?.FAMILY?.<묶음>) 때만 ＋ 를 머리 밖 몸 빈 줄로(카탈로그 «빈칸 = 겹 더하기 ＋») · id·배선 ${prefix}-add 그대로
   *  canAdd = 몸이 켜져도 칠을 더할 수 있을 때(에셋 그림만·색 없음 = !fillOn) · 기본 = !on · 깃발 끔 = 옛 바이트 */
  const empty = dstd !== true || !(canAdd ?? !on) ? '' : `<div class="ui-fill-layer" data-fill-index="0" data-fill-empty=""><div class="prop-color-row ui-f-row"><button type="button" class="prop-chain-btn prop-sec-add ui-fill-add" id="${prefix}-add"${_fillStdMark(std)} aria-label="Add fill" title="${addTitle}">${PLUS}</button></div></div>`;
  return `
      <div class="ui-fill" data-part="fill"${on ? '' : ' data-empty="1"'}${_fillStdMark(std)}>
        ${on ? layer : ''}${empty}${slotsBelow}
      </div>${on && varChips ? fillVarChipsHTML(prefix, varChips) : ''}`;
}
/** VAR 줄(색 줄 바로 아래 · .ui-fill 다음 칸 = 시안 live 자리) — 산 줄 = 옛 `${p}-color-chips` 꼴(_typo-section.js) · 막힌 줄 = aria-disabled + 까닭 title + «VAR» 라벨만 보임(흐림 = 기존 토큰) · 까닭 글 = 손 이스케이프(이 파일은 import 0 — 하네스가 글자로 올림) */
export const fillVarChipsHTML = (prefix, why) => (why === true
  ? `<div class="cv-chips" id="${prefix}-color-chips" hidden></div>`
  : `<div class="cv-chips" id="${prefix}-color-chips" aria-disabled="true" title="${String(why).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')}" style="opacity:var(--ui-disabled-opacity)"><span class="cv-chips-label">VAR</span></div>`);

/** 머리 ＋ — 칠이 없을 때만(시안 ① «빈 Fill(＋만)») · 있을 땐 빈 문자열
 *  std:true(409 ④ · 지디 (ㄱ) · 현빈 12384② · fill_v1.11 ②) = 머리 끝 접기 토글: 칠 없음 = 옛 ＋ 그대로 + aria-expanded=false(켬 = 더하기) · 칠 있음 = ${prefix}-toggle(접기/펴기만 · 현빈 13540 ①)
 *  dstd:true(U403 A4 · section-fill@main#head = [end-slot-checker · end-slot-fold]) = 칠 있음·없음 같은 꼴 [체커? · ${prefix}-toggle 펼친 접기] · 체커 = checker:{ id, dark, title } 넘긴 블럭만(산 단추 · 안 넘기면 안 냄 = 지디 일함/안 함) · ＋ = 몸(fillSectionHTML dstd) · 안 넘기면 옛 바이트 */
export function fillHeadToolsHTML({ prefix, on, std, addTitle = 'Add fill', offToggle, checker, dstd }) {   // S1 덧(K2 · 샤샤 261212): ＋ aria·title 영어 «Add fill» · − «Remove fill»   // addTitle = ＋ title opt-in(341ⓐ 그리드 «블럭 배경 칠 더하기») · 안 주면 바이트 그대로
  if (dstd === true) return `${checker?.id ? checkerToneEndSlotHTML(checker) : ''}<button type="button" class="prop-chain-btn" id="${prefix}-toggle" data-part="end-slot"${_fillStdMark(std)} aria-expanded="true" aria-label="Collapse fill" title="Collapse">${FOLD_UP}</button>`;
  /* offToggle(12777 R6 · 현빈 12821 · 에셋만 opt-in) — 칠 없음도 ＋ 대신 접힌 토글 꼴(fill_v1.11 «모든 블럭 ＋ → 접기») · id ${prefix}-add·배선 그대로(누름 = adapter.add = 칠 켬) · 안 주면 바이트 그대로 */
  if (!on && std === true && offToggle === true) return `<button type="button" class="prop-chain-btn" id="${prefix}-add" data-part="end-slot"${_fillStdMark(std)} aria-expanded="false" aria-label="Expand fill" title="Expand">${FOLD_DN}</button>`;
  if (on && std === true) return `<button type="button" class="prop-chain-btn" id="${prefix}-toggle" data-part="end-slot"${_fillStdMark(std)} aria-expanded="true" aria-label="Collapse fill" title="Collapse">${FOLD_UP}</button>`;
  return on ? '' : `<button type="button" class="prop-chain-btn prop-sec-add ui-fill-add" id="${prefix}-add" data-part="end-slot"${_fillStdMark(std)}${std === true ? ' aria-expanded="false"' : ''} aria-label="Add fill" title="${addTitle}">${PLUS}</button>`;
}

/** 체커 톤 엔드슬롯(8910 fill_v1.15/1.17 · 현빈 13121 «프레임·섹션·에셋 같게») — [체커 | 단추] 줄 끝 켬끔(켬 = 어둡게 · aria-pressed) · 견본 = css .ui-checker-swatch(기존 체커 토큰 · 템플릿 인라인 체커 금지 = card-empty-export 조건①) · 키·배선은 부르는 쪽(checkerTone) */
export function checkerToneEndSlotHTML({ id, dark, title }) {
  return `<button type="button" class="prop-chain-btn${dark ? ' active' : ''}" id="${id}" data-part="end-slot" aria-pressed="${!!dark}" aria-label="Darken checker" title="${title}"><span class="ui-checker-swatch" aria-hidden="true"></span></button>`;
}

/** 배선 — ＋ = adapter.add · − = adapter.none(숨김 중이면 숨김 먼저 걷음 — 다시 ＋ 했을 때 숨은 채로 안 남게) · 눈 = adapter.hide(켬/끔 · 줄은 제자리에서 바꿈) · 각 이력 한 칸(commit) · 눈 막힘이면 열림·누름 막음 */
export function wireFillSection({ prefix, adapter }) {
  /* 산 눈 = title 없음 · 이름 = aria-label(숨기기/보이기 · 마크업 + 누를 때 아래) · title 은 막힌 눈의 까닭 전용(지디 261209 규약 · fill-std D1) */
  if (!adapter) return;
  document.getElementById(`${prefix}-add`)?.addEventListener('click', () => { adapter.add(); adapter.commit?.(); });
  const rm = document.getElementById(`${prefix}-remove`);
  const eye = document.getElementById(`${prefix}-eye`);
  const eyeLive = !!eye && eye.getAttribute('aria-disabled') !== 'true' && typeof adapter.hide === 'function';
  if (eye?.getAttribute('aria-pressed') === 'true') eye.closest('.prop-std [data-rid]')?.setAttribute('data-fill-hidden', '1');   // 다시 그림(⌘Z·다시 열기) = 숨긴 채 그려진 눈 → 같은 표식(배선은 dstdApply 뒤 = 눈이 이미 표준 줄 안)
  if (rm?.getAttribute('aria-disabled') !== 'true') rm?.addEventListener('click', () => { if (eyeLive && eye.getAttribute('aria-pressed') === 'true') adapter.hide(false); adapter.none(); adapter.commit?.(); });
  if (eyeLive) eye.addEventListener('click', () => {
    const on = eye.getAttribute('aria-pressed') !== 'true';
    adapter.hide(on);
    eye.setAttribute('aria-pressed', String(on)); eye.setAttribute('aria-label', on ? 'Show' : 'Hide');   // S1 덧(지디 XREVIEW-QA-S1): 눈 aria 영어 eye.innerHTML = on ? EYE_OFF : EYE;
    const std = eye.closest('.prop-std [data-rid]'); for (const lay of std ? std.querySelectorAll('.ui-fill-layer') : [eye.closest('.ui-fill-layer')]) { if (on) lay?.setAttribute('data-hidden', '1'); else lay?.removeAttribute('data-hidden'); }   // 켬: 색 칸 겹이 눈과 따로 표준 줄에 실림(22) → 그 줄 안 겹 다 — 숨긴 채 다시 그린 뒤 풀 때 겹 표식이 안 남게 · 끔 = 옛 그대로(눈의 겹 하나)
    if (on) std?.setAttribute('data-fill-hidden', '1'); else std?.removeAttribute('data-fill-hidden');   // fill-std D23 — 깃발 켬: 눈이 옮겨진 표준 줄(맨 안쪽)에 흐림 표식(끔 판엔 .prop-std 없음 = 손 0)
    adapter.commit?.();
  });
  else if (eye) {
    eye.addEventListener('click', (e) => e.preventDefault());
    eye.addEventListener('keydown', (e) => { if (e.key !== 'Tab') e.preventDefault(); });
  }
  wireFillToggle(prefix);
}
/* 409 ④ 표준 머리 토글(${prefix}-toggle) — 현빈 13540 ① 접기/펴기만(몸 hidden) · 칠 빼기·숨김 = 눈 엔드슬롯 몫(옛: 끔 = adapter.hide(true) + 눈 맞춤 → 접으면 칠이 빠짐) · 이력 0(UI 만) · 두 번 불려도 한 번만 걺 */
const _TOG_WIRED = new WeakSet();   // 표식 속성 0(dump 바이트 그대로)
export function wireFillToggle(prefix) {
  const tog = document.getElementById(`${prefix}-toggle`), body = tog?.closest('.prop-section')?.querySelector(':scope > .prop-sec-body');
  if (tog && body && !_TOG_WIRED.has(tog)) { _TOG_WIRED.add(tog); tog.addEventListener('click', () => {
    const open = tog.getAttribute('aria-expanded') !== 'true';
    body.hidden = !open; tog.setAttribute('aria-expanded', String(open)); tog.innerHTML = open ? FOLD_UP : FOLD_DN;
    tog.setAttribute('aria-label', open ? 'Collapse fill' : 'Expand fill'); tog.title = open ? 'Collapse' : 'Expand';   // S1 덧(지디 X7 공통 법): aria = 동사+대상 · title = 짧은 동사
  }); }
}

/* ── F6-3 여러 고름 — 종류 표(지디 261124 · 단색 일괄 v1) ─────────────────────────────────────────────
 * 단일 패널 어댑터엔 color() 가 없다(색은 각 패널이 wireColorField onApply 로 속에서 칠함) ⇒ 그 onApply 와 «같은 쓰기»를 종류마다 한 줄로 둔다.
 *   paint = 그 패널 onApply 의 블럭 쓰기 그대로(패널 UI 손질 줄은 뺌) · get = 그 색 키 · hide = 숨김 키 뒤 다시 그리기(단일 어댑터 hide 와 같은 렌더러)
 *   ⛔두 길(단일 패널 / 이 표)이 갈라질 수 있다 → fill-std D28 «두 길 같은 바이트»(종류 15 · 복제본 둘)가 잰다 — 패널 onApply 를 바꾸면 여기도.
 *   그라데이션·이미지(solid=false)가 섞이면 여러 고름 색 칸은 막힘(v1). */
const _r = (fn) => (b) => window[fn]?.(b);
const _grad = (v) => /gradient\s*\(/i.test(v || '');
export const FILL_KINDS = [
  { kind: 'shape', match: (b) => b.classList.contains('shape-block'), get: (b) => b.dataset.shapeColor || '#cccccc',
    solid: (b) => !b.dataset.shapeGradient && !b.dataset.shapeFill && !_grad(b.dataset.shapeColor),
    paint: (b, c) => window._applyShapeSolidFill?.(b, c), hide: (b, on) => { const s = b.querySelector('svg'); if (s) s.style.fillOpacity = on ? '0' : ''; } },
  { kind: 'frame', match: (b) => b.classList.contains('frame-block') && !b.dataset.textFrame && !b.dataset.group && !b.dataset.bannerPreset && !b.querySelector(':scope > .shape-block'),
    get: (b) => b.dataset.bg || '', solid: (b) => !_grad(b.dataset.bg),
    paint: (b, c) => { b.style.backgroundImage = ''; b.style.backgroundColor = c; b.dataset.bg = c; window.syncFrameBgVars?.(b); window.__gdTextTone?.syncFrameTextTone?.(b); } },   // ⓐ 여럿 칠
  /* 74행 곁 — 에셋 get: 키 없음 = '' = 칠 없음(단일 패널 fillOn 과 같은 규칙 · 옛: '#a0a0a0' 로 셈) */
  { kind: 'asset', match: (b) => b.classList.contains('asset-block'), get: (b) => b.dataset.bgColor || '', solid: (b) => !_grad(b.dataset.bgColor),
    paint: (b, c) => { b.style.background = ''; b.dataset.bgColor = c; b.style.backgroundColor = c; } },
  { kind: 'icon-circle', match: (b) => b.classList.contains('icon-circle-block'), get: (b) => b.dataset.bgColor || '', solid: () => true,
    paint: (b, c) => { b.dataset.bgColor = c; const ci = b.querySelector('.icb-circle'); if (ci) ci.style.backgroundColor = c; } },
  { kind: 'bridge', match: (b) => b.classList.contains('bridge-block'), get: (b) => b.dataset.bridgeColor || '#cccccc', solid: () => true,
    paint: (b, c) => { b.dataset.bridgeColor = c; b.querySelector('svg path')?.setAttribute('fill', c); }, hide: _r('renderBridgeBlock') },
  { kind: 'canvas', match: (b) => b.classList.contains('canvas-block'), get: (b) => (b.dataset.cardMode === 'simple' ? b.dataset.textBg : b.dataset.bg) || '',
    solid: (b) => !_grad(b.dataset.cardMode === 'simple' ? b.dataset.textBg : b.dataset.bg),
    paint: (b, c) => { if (b.dataset.cardMode === 'simple') { b.dataset.textBgLast = c; b.dataset.textBg = c; } else b.dataset.bg = c; window.renderCanvas?.(b); }, hide: _r('renderCanvas') },
  { kind: 'modal', match: (b) => b.classList.contains('modal-block'), get: (b) => b.dataset.bg || '', solid: () => true, paint: (b, c) => { b.dataset.bg = c; window.renderModalBlock?.(b); }, hide: _r('renderModalBlock') },
  { kind: 'innercard', match: (b) => b.classList.contains('innercard-block'), get: (b) => b.dataset.bg || '', solid: () => true, paint: (b, c) => { b.dataset.bg = c; window.renderInnerCardBlock?.(b); }, hide: _r('renderInnerCardBlock') },
  { kind: 'banner02', match: (b) => b.classList.contains('banner02-block'), get: (b) => b.dataset.bg || '', solid: (b) => !_grad(b.dataset.bg), paint: (b, c) => { b.dataset.bg = c; window.renderBanner02?.(b); }, hide: _r('renderBanner02') },
  { kind: 'step', match: (b) => b.classList.contains('step-block') && b.dataset.stepStyle === 'card', get: (b) => b.dataset.stepCardBg || '', solid: () => true, paint: (b, c) => { b.dataset.stepCardBg = c; window.renderStepBlock?.(b); }, hide: _r('renderStepBlock') },
  { kind: 'sticker-text', match: (b) => b.classList.contains('sticker-block') && b.dataset.shape === 'text', get: (b) => b.dataset.bgColor || '', solid: () => true,
    paint: (b, c) => { b.dataset.bgColor = (/rgba?\([^)]*?,\s*0\s*\)/.test(c) || /,\s*0\s*\)/.test(c)) ? 'transparent' : c; window.renderStickerBlock?.(b); window.rememberStickerStyle?.(b); }, hide: _r('renderStickerBlock') },
  { kind: 'radial', match: (b) => b.classList.contains('radial-block'), get: (b) => b.dataset.bg || '', solid: () => true, paint: (b, c) => { b.dataset.bg = c; window.renderRadialBlock?.(b); }, hide: _r('renderRadialBlock') },
  { kind: 'coupon', match: (b) => b.classList.contains('coupon-block'), get: (b) => b.dataset.bodyCol || '', solid: () => true, paint: (b, c) => { b.dataset.bodyCol = c; window.renderCouponBlock?.(b); }, hide: _r('renderCouponBlock') },
  { kind: 'zoom', match: (b) => b.classList.contains('zoom-block'), get: (b) => b.dataset.fill || '', solid: () => true, paint: (b, c) => { b.dataset.fill = c; window.renderZoomBlock?.(b); }, hide: _r('renderZoomBlock') },
];
/** 고른 단위(래퍼일 수 있음) → { block, k } · 도형 래퍼 = 안의 도형 · 글 프레임 = 글(표준 눈 막힘 = 표 밖) · 없으면 null */
export function fillKindOf(unit) {
  if (!unit) return null;
  const inner = unit.classList?.contains('frame-block') ? unit.querySelector(':scope > .shape-block') : null;
  const block = inner || unit;
  const k = FILL_KINDS.find((x) => x.match(block));
  return k ? { block, k } : null;
}
/** 숨김 켬/끔 — 키(한 곳) + 그 종류 다시 그리기 */
export function fillSetHidden(block, k, on) { setFillHiddenKey(block, on); k.hide?.(block, on); }

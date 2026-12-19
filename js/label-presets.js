/* label-presets.js — 라벨(태그) 블럭 «내 프리셋» (t3-01 · 2026-11-13 · 지디 승인 설계 ~/Downloads/goditor-t3/DONE-T3-W2a.md)
 * 저장 범위 = «꼴»만: 태그 배경·글자색·테두리·모서리·위아래 여백(높이) + 모양(pill|circle) + 블럭 간격.
 *   글·태그 수·정렬·위치·너비는 안 담는다(내용/배치).
 * 저장 위치 = localStorage 'goditor_label_presets' — 앱 전역(모든 프로젝트 공용) · 글꼴 최근(goditor_font_recent)과 같은 결.
 *   망가진 JSON · 막힌 저장소 → 빈 목록으로 읽고(지우지 않는다) 쓰기는 false 를 돌려준다(부른 쪽이 토스트).
 * 기본 4종(LABEL_BUILTIN_PRESETS)은 읽기 전용 — 사용자 프리셋은 select value 'user:<id>' 로 이름 충돌이 없다.
 * ⛔DOM 을 그리지 않는다(패널은 js/props/prop-label-group.js) — 그래서 tests/unit/label-presets.test.mjs 가 몸통을 그대로 돌린다. */

export const LABEL_BUILTIN_PRESETS = Object.freeze({
  Default: Object.freeze({ bg: '#111111', color: '#ffffff', border: 'none' }),
  Filled:  Object.freeze({ bg: '#333333', color: '#ffffff', border: 'none' }),
  Outline: Object.freeze({ bg: 'transparent', color: '#111111', border: '1.5px solid #111111' }),
  Ghost:   Object.freeze({ bg: 'rgba(0,0,0,0.06)', color: '#333333', border: 'none' }),
});
export const LABEL_PRESET_STORE_KEY = 'goditor_label_presets';
export const LABEL_USER_PREFIX = 'user:';
const STYLE_KEYS = ['bg', 'color', 'border', 'radius', 'padT', 'padB', 'shape', 'gap'];

function _cleanStyle(s) {
  if (!s || typeof s !== 'object') return null;
  const out = {};
  for (const k of STYLE_KEYS) if (typeof s[k] === 'string' && s[k].length <= 200) out[k] = s[k];
  return out.bg != null && out.color != null ? out : null;
}

/** 저장된 사용자 프리셋 [{id,name,style}] — 망가진 항목은 건너뛴다(저장소는 안 건드린다). */
export function listLabelUserPresets() {
  let raw;
  try { raw = JSON.parse(localStorage.getItem(LABEL_PRESET_STORE_KEY) || '[]'); } catch { return []; }
  if (!Array.isArray(raw)) return [];
  const out = [];
  for (const p of raw) {
    const style = _cleanStyle(p && p.style);
    if (style && typeof p.id === 'string' && p.id && typeof p.name === 'string' && p.name.trim()) out.push({ id: p.id, name: p.name, style });
  }
  return out;
}

function _write(list) {
  try { localStorage.setItem(LABEL_PRESET_STORE_KEY, JSON.stringify(list)); return true; } catch { return false; }
}

function _uniqueName(name, list, exceptId) {
  const base = String(name).trim().slice(0, 40);
  if (!base) return '';
  const taken = new Set(list.filter((p) => p.id !== exceptId).map((p) => p.name));
  if (!taken.has(base)) return base;
  for (let i = 2; ; i++) if (!taken.has(`${base} (${i})`)) return `${base} (${i})`;
}

/** 등록 — 성공하면 {id,name,style} · 이름 비었음/쓰기 실패면 null. 같은 이름은 « (2)» 를 붙인다. */
export function addLabelUserPreset(name, style) {
  const list = listLabelUserPresets();
  const n = _uniqueName(name, list);
  const s = _cleanStyle(style);
  if (!n || !s) return null;
  const p = { id: 'lp_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), name: n, style: s };
  return _write([...list, p]) ? p : null;
}

/** 수정 — patch = { name?, style? } · 없는 id/쓰기 실패면 false. */
export function updateLabelUserPreset(id, patch = {}) {
  const list = listLabelUserPresets();
  const p = list.find((x) => x.id === id);
  if (!p) return false;
  if (patch.name != null) { const n = _uniqueName(patch.name, list, id); if (!n) return false; p.name = n; }
  if (patch.style != null) { const s = _cleanStyle(patch.style); if (!s) return false; p.style = s; }
  return _write(list);
}

export function removeLabelUserPreset(id) {
  const list = listLabelUserPresets();
  const next = list.filter((p) => p.id !== id);
  return next.length !== list.length && _write(next);
}

/** select value('Default' | 'user:<id>') → 꼴(없으면 null). */
export function resolveLabelPreset(value) {
  if (typeof value !== 'string') return null;
  if (value.startsWith(LABEL_USER_PREFIX)) return listLabelUserPresets().find((p) => LABEL_USER_PREFIX + p.id === value)?.style || null;
  return Object.prototype.hasOwnProperty.call(LABEL_BUILTIN_PRESETS, value) ? LABEL_BUILTIN_PRESETS[value] : null;
}

/** 태그 하나(+그 블럭)의 지금 꼴. */
export function readLabelStyle(item, block) {
  const st = item.style;
  return {
    bg: item.dataset.bg || st.backgroundColor || '#e8e8e8',
    color: item.dataset.color || st.color || '#333333',
    border: st.border || 'none',
    radius: String(item.dataset.radius ?? '40'),
    padT: st.paddingTop || '',
    padB: st.paddingBottom || '',
    shape: item.dataset.shape || block?.dataset.shape || 'pill',
    gap: block?.style.gap || '',
  };
}

/** 태그 하나에 꼴을 입힌다. 기본 4종은 bg·color·border 만 있어 그 셋만 바뀐다(옛 동작 그대로). */
export function applyLabelStyleToItem(item, s) {
  if (!item || !s) return;
  item.style.background = s.bg;   // grad 2/5 — backgroundColor 는 그라데이션을 버린다
  item.style.color = s.color;
  item.style.border = s.border ?? 'none';
  item.dataset.bg = s.bg;
  item.dataset.color = s.color;
  if (s.shape != null) {
    const circle = s.shape === 'circle';
    item.dataset.shape = s.shape;
    item.classList.toggle('label-circle', circle);
    if (circle) { item.style.borderRadius = '50%'; item.dataset.radius = '50%'; globalThis.cornerRadii?.writeCorners(item.dataset, 'radius', null); }   // 원형 = 모서리 따로 끔(7-3 · 3회차 ②)
  }
  if (s.radius != null && item.dataset.shape !== 'circle') {
    const r = parseInt(s.radius, 10);
    const px = Number.isFinite(r) ? r : 40;
    item.style.borderRadius = px + 'px'; item.dataset.radius = String(px);
    globalThis.cornerRadii?.writeCorners(item.dataset, 'radius', null);   // 한 값 씀 = 모서리 따로 끔(7-3 · 리뷰 N2)
  }
  if (s.padT != null) item.style.paddingTop = s.padT;
  if (s.padB != null) item.style.paddingBottom = s.padB;
  renderTanghulu(item);   // #233 네갭 — 탕후루면 알 색(--lg-tg-bg)도 새 dataset.bg 로(아니면 손 0)
}

/** 블럭 단위 꼴(모양·간격) — 사용자 프리셋에만 있다. */
export function applyLabelStyleToBlock(block, s) {
  if (!block || !s) return;
  if (s.shape != null) block.dataset.shape = s.shape;
  if (s.gap != null) block.style.gap = s.gap;
}

/* ── #233 탕후루(현빈 GO · 지디 · 시안 label-tanghulu v2 6bcd07fa3) — 프리셋 select «Tanghulu» 갈래 ──
 * 태그 하나를 «알»(원·타원) 줄로 그린다: 글자마다(기본) = 한 글자짜리 알 · 통째 = 글 전체가 든 알 하나.
 * 저장 = 태그 dataset(새 값 넷 · 옛 문서 = 키 없음 = 바이트 무변): tg="1" · tgTilt(°, 0) · tgOval(%, 100) · tgSplit(each|whole, each) · tgOverlap(px ≤ 0, 0)
 *   겹침 = 알 사이 음수 간격(시안 «gap 음수» 뜻 · CSS gap 은 음수를 못 받아 태그 안 알 사이 margin 으로 그림 → 새 키 tgOverlap)
 * 그림 = .label-item-text 안 span.lg-bead > i.lg-bead-shape(모양 · 이것만 기욺) + b.lg-bead-ch(글자 · 늘 수평) · 글은 textContent 그대로(내보내기·찾기 손 0)
 * 뒤 알이 위 = DOM 차례(지디 ⓑ) · 이력·저장 = 부르는 쪽 */
export const TANGHULU = 'Tanghulu';
const TG_KEYS = ['tg', 'tgTilt', 'tgOval', 'tgSplit', 'tgOverlap'];
export const isTanghulu = (item) => item?.dataset?.tg === '1';
export function renderTanghulu(item) {
  if (!isTanghulu(item)) return;   // 탕후루 아님 = 손 0 먼저(프리셋 유닛 대역 item 은 DOM 아님 · CI t233m LG1·LG2·L8·L9)
  const span = item.querySelector(':scope > .label-item-text');
  if (!span) return;
  const text = span.textContent, d = item.dataset;
  item.classList.add('label-tanghulu');
  item.style.setProperty('--lg-tg-bg', d.bg || 'transparent');
  item.style.setProperty('--lg-tg-tilt', `${+d.tgTilt || 0}deg`);
  item.style.setProperty('--lg-tg-oval', String(+d.tgOval || 100));
  item.style.setProperty('--lg-tg-ov', `${Math.min(0, +d.tgOverlap || 0)}px`);
  const bead = (t, whole) => { const b = document.createElement('span'); b.className = 'lg-bead' + (whole ? ' lg-bead--whole' : '');
    const s = document.createElement('i'); s.className = 'lg-bead-shape'; s.setAttribute('aria-hidden', 'true');
    const c = document.createElement('b'); c.className = 'lg-bead-ch'; c.textContent = t; b.append(s, c); return b; };
  span.replaceChildren(...(d.tgSplit === 'whole' ? [bead(text, true)] : [...text].map((ch) => bead(ch, false))));
}
/** 탕후루 켬 — 옛 태그 = 0°·100%·글자마다·겹침 0 */
export function enterTanghulu(item) {
  if (!item) return;
  const d = item.dataset; d.tg = '1';
  if (d.tgTilt == null) d.tgTilt = '0'; if (d.tgOval == null) d.tgOval = '100'; if (d.tgSplit == null) d.tgSplit = 'each'; if (d.tgOverlap == null) d.tgOverlap = '0';
  renderTanghulu(item);
}
/** 탕후루 끔 — 글 한 덩이로 되돌리고 키·CSS 변수·class 걷음(다른 프리셋을 고르면) */
export function clearTanghulu(item) {
  if (!item || !isTanghulu(item)) return;
  const span = item.querySelector(':scope > .label-item-text'); if (span) span.textContent = span.textContent;
  TG_KEYS.forEach((k) => { delete item.dataset[k]; });
  item.classList.remove('label-tanghulu');
  ['--lg-tg-bg', '--lg-tg-tilt', '--lg-tg-oval', '--lg-tg-ov'].forEach((v) => item.style.removeProperty(v));
}
if (typeof window !== 'undefined') window.LabelTanghulu = { isTanghulu, renderTanghulu };   // 글 고침 뒤 다시 그림(block-drag.js 더블클릭 편집 blur)

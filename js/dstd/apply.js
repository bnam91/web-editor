/* dstd 바탕 고리(P4-BASE-DESIGN ②③④⑤-그리기·⑦·⑧) — 카탈로그 절 틀(asm.sectionLook)에 앱 살아 있는 칸을 옮겨 심는다.
 * 부르는 곳 = _panel-frame.js renderPanel 의 globalThis.dstdApply?.() 한 줄(props → dstd import 0 = 순환 0).
 * FAMILY 깃발 기본 전부 false = 아무것도 안 함 = 옛 바이트 그대로. 묶음 다리 내용(bridge.js)은 다음 단계. */
import * as ASM from './asm.js';
import SECTIONS from './sections.js';
import LABELS from './labels.js';
import * as AX from './atomsx/index.js';
import BRIDGE from './bridge.js';
import EXC from './exceptions.js';
import { redrawFor } from './redraw.js';
import { propPanel } from '../globals.js';
/* APP = 카탈로그 embed.js APP_MODS 와 같은 목록(앱 안 경로) */
import * as M1 from '../props/_helpers.js';
import * as M2 from '../props/_layout-section.js';
import * as M3 from '../props/_position-section.js';
import * as M4 from '../props/_panel-frame.js';
import * as M5 from '../props/_section-spec.js';
import * as M6 from '../props/color-picker.js';
import * as M7 from '../props/_fill-section.js';
import * as M8 from '../props/_stroke-section.js';
import * as M9 from '../props/_effects-section.js';
import * as M10 from '../props/_appearance-section.js';
import * as M11 from '../props/_typo-section.js';
import * as M12 from '../props/_img-pick.js';
import * as M13 from '../props/color-var-chips.js';
import * as M14 from '../props/_grid-picker.js';

const APP = Object.assign({}, M1, M2, M3, M4, M5, M6, M7, M8, M9, M10, M11, M12, M13, M14);

/* 묶음 깃발 — 꼴 = _panel-frame.js COMP_TAB_FAMILY · 켤 때는 그 묶음 다리·시험과 같은 커밋 */
export const FAMILY = { text: false, asset: false, shape: false, frame: false, card: false, sticker: false, chart: false, misc: false };
export const FAMILY_SEL = {
  text: ['.text-block', '.icon-text-block', '.label-group-block', '.quote-block'],
  asset: ['.asset-block', '.mockup-block', '.icon-circle-block', '.icon-block', '.vector-block', '.gradient-block'],
  shape: ['.shape-block', '.divider-block', '.gap-block', '.laurel-block', '.radial-block', '.bridge-block'],
  frame: ['.frame-block', '.section-block', '.banner02-block', '.slide-block', '.zoom-block', '.modal-block'],
  card: ['.infocard-block', '.innercard-block', '.canvas-block', '.cert-block', '.coupon-block', '.comparison-block', '.qa-block', '.step-block', '.chat-block'],
  sticker: ['.sticker-block', '.annotation-block'],
  chart: ['.graph-block', '.grid-block', '.table-block'],
  misc: [],
};

const famOf = (block) => Object.keys(FAMILY).find((f) => FAMILY[f] && FAMILY_SEL[f].some((q) => block?.matches?.(q)));
const SEC_DOC = (k) => SECTIONS[`section-${k}@main`];
const LBL = LABELS?.items ? Object.fromEntries(LABELS.items.map((i) => [i.id, i])) : (LABELS || {});
const labelStyle = () => ({ form: 'asis', lang: 'en', ...(globalThis._settings?.panelLabelStyle || {}) });
const CTRL = 'input,select,button,textarea,[contenteditable]';

/* 꽂은 원자(글 정렬·안내 글 등) — embed.js atomsx() 와 같은 꼴 · 실패해도 고리는 섬 */
try {
  const L = AX.loadAtomsX ? await AX.loadAtomsX() : (AX.default || []);
  ASM.addSlotParts(L.filter((x) => x.atom).map((x) => x.atom));
} catch (e) { console.warn('[dstd] atomsx 실패:', e); }

function dim(slot, why) {
  slot.querySelectorAll(CTRL).forEach((c) => { c.disabled = true; c.setAttribute('aria-disabled', 'true'); c.title = why; });
  slot.dataset.stdDim = why;
}

/* 계약 v2(대성 261223) — 묶음 파일 = { p, sec, byBlock: [{ sel, p, sec, exc }] } · 블럭 선택자 맞는 byBlock 이 묶음 공통 위에 덮임(블럭마다 id 다름)
 * 열쇠 "<rid>:<줄>-<칸>" = 칸 하나 · "<rid>" = 줄 통째(모듈 줄 · 앱 노드 하나를 그 줄 자리에) · 절 머리 = 앱 머리 그대로(틀은 머리 줄 안 그림) */
const pick = (br, block) => (br.byBlock || []).find((e) => e.sel && block?.matches?.(e.sel)) || null;
const mergeX = (a = {}, b = {}) => ({ skip: [...(a.skip || []), ...(b.skip || [])], comp: [...(a.comp || []), ...(b.comp || [])], dim: { ...(a.dim || {}), ...(b.dim || {}) }, mean: { ...(a.mean || {}), ...(b.mean || {}) } });
function applySection(sec, fam, st, block) {
  const K = sec.dataset.sec, doc = SEC_DOC(K);
  const body = sec.querySelector(':scope > .prop-sec-body');
  const br = BRIDGE[fam] || {}, ent = pick(br, block);
  const X = mergeX(EXC.blocks?.[fam]?.[K], ent?.exc?.[K]);
  if (!doc?.rows || !body || X.skip.includes('*')) return;
  const map = { ...(br.sec?.[K] || {}), ...(ent?.sec?.[K] || {}) }, P = ent?.p ?? br.p ?? '';
  const live = (key) => { const tm = map[X.mean[key] ?? key]; const id = tm && tm.replace('{p}', P); const n = id && sec.querySelector('#' + CSS.escape(id)); return n ? { n: n.matches('input[type="number"]') ? n.closest('.prop-icon-input') || n : n, id } : null; };
  const rows0 = doc.rows.filter((r) => r.kind !== 'sec');
  const rows = st.form === 'asis' ? rows0 : rows0.map((r) => (r.mod ? r : { ...r, label: st.form }));
  const std = document.createElement('div');
  std.className = 'prop-std';
  std.innerHTML = ASM.sectionLook(APP, rows);
  for (const row of std.querySelectorAll('[data-rid]')) {
    const rid = row.dataset.rid;
    if (X.skip.includes(rid)) { row.remove(); continue; }
    const whole = map[rid] !== undefined ? live(rid) : null;
    if (whole) { const look = row.querySelector('.look') || row; look.replaceChildren(whole.n); row.dataset.stdWhole = ''; continue; }
    for (const slot of row.querySelectorAll('.slot[data-k]')) {
      const key = `${rid}:${slot.dataset.k.split(':').pop()}`;   /* 짧은 라벨로 쪼갠 줄 = rid "<rid>-1" 그대로 */
      slot.replaceChildren();
      if (X.skip.includes(key)) continue;
      const L = live(key);
      if (L) { slot.appendChild(L.n); if (X.comp.includes(L.id.slice(P.length + 1))) slot.dataset.stdComp = ''; }
      if (X.dim[key]) dim(slot, X.dim[key]);
      if (!slot.firstChild) slot.dataset.stdEmpty = '';
    }
  }
  /* 못 옮긴 옛 노드 = rest(칸·id 를 품은 것만 · 빈 껍데기는 버림) */
  const rest = document.createElement('div');
  rest.className = 'prop-std-rest';
  [...body.children].forEach((c) => { if (c.matches(CTRL + ',[id]') || c.querySelector(CTRL + ',[id]')) rest.appendChild(c); else c.remove(); });
  body.replaceChildren(std);
  if (rest.firstChild) body.appendChild(rest);
  sec.dataset.stdDoc = doc.id || `section-${K}@main`;
  sec.dataset.stdForm = st.form;
}

export function dstdApply(panel, block) {
  const fam = famOf(block);
  if (!fam || !panel?.querySelectorAll) return;
  const st = labelStyle();
  ASM.setLabels(LBL, st.lang);
  panel.querySelectorAll('.prop-section[data-sec]').forEach((sec) => applySection(sec, fam, st, block));
  globalThis.refreshPanelTabs?.(panel);
}
dstdApply.FAMILY = FAMILY;
globalThis.dstdApply = dstdApply;

/* 톱니 panelLabelStyle 바뀜 → 열린 dstd 패널만 다시 그림 · 입구 = redraw.js 표 → 없으면 panel-dispatch.js openPanelForBlock(고른 블럭) */
let lastStyle = JSON.stringify(labelStyle());
globalThis.addEventListener?.('settings:changed', () => {
  const now = JSON.stringify(labelStyle());
  if (now === lastStyle) return;
  lastStyle = now;
  if (!propPanel?.querySelector('[data-std-doc]')) return;
  const b = [...document.querySelectorAll('#canvas .selected')].find((e) => redrawFor(e) || globalThis.hasPanelForBlock?.(e));
  if (b) (redrawFor(b) || (() => globalThis.openPanelForBlock?.(b)))();
});

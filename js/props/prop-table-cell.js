/* prop-table-cell.js — 0.9.14 표 통일 S4 «고른 칸 패널»(현빈 «칸 = 텍스트 블럭» · 시안 v3 table.tpl.html renderPanel).
 * 절 순서 = 표준 v1: Layout(가로·세로 정렬) → Fill(글자색 + 칸 배경) → Stroke(칸 테두리) → Typography(텍스트 블럭 글자 절 그대로) → Special «Cell».
 * 저장 = 고른 td 인라인 style 만(새 dataset 키 0). 글자색·배경·테두리는 css 변수 --tc-fg/--tc-bg/--tc-bd 로 쓴다 —
 *   열 색(_applyColColors)이 td 인라인 color/background-color 를 지우고 다시 쓰기 때문(칸 값이 «이김» = editor-blocks.css 의 !important 세 줄).
 * 여럿 고르면 값이 다른 칸은 Mixed. 칸을 안 고르면 이 패널은 안 뜬다(prop-table.js 옛 패널 그대로). */
import { propPanel } from '../globals.js';
import { blockHeaderHTML, alignBtn, checkHTML } from './_helpers.js';
import { renderPanel, sec, compTabInScope } from './_panel-frame.js';
import { buildTypographySectionHtml, buildFillSectionHtml } from './_typo-section.js';
import { wireFontPicker } from './_font-picker.js';
import { colorFieldHTML } from './color-picker.js';
import { strokeSectionHTML } from './_stroke-section.js';   // 13320 표준 Stroke 공용
import { withTextSelection, spanExactlyCovering } from './_text-selection.js';

const P = 'tblc';
const same = (arr) => (arr.length && arr.every((v) => v === arr[0]) ? arr[0] : null);
const toHex = (rgb) => {
  const m = String(rgb || '').match(/[\d.]+/g);
  if (!m || m.length < 3 || (m.length > 3 && +m[3] === 0)) return '';
  return '#' + m.slice(0, 3).map((n) => (+n).toString(16).padStart(2, '0')).join('');
};

function cellPos(block, tds) {
  const tbody = block.querySelector('.tb-table tbody');
  const grid = window.cellSpanGrid.build([...tbody.querySelectorAll(':scope > tr')]);
  let r0 = Infinity, c0 = Infinity, r1 = -1, c1 = -1;
  grid.forEach((row, r) => row && row.forEach((s, c) => {
    if (s && tds.includes(s.cell)) { r0 = Math.min(r0, r); c0 = Math.min(c0, c); r1 = Math.max(r1, r); c1 = Math.max(c1, c); }
  }));
  return { r0, c0, r1, c1 };
}

export function showTableCellProperties(block, tds) {
  const cs = tds.map((t) => getComputedStyle(t));
  const ha = same(cs.map((s) => (s.textAlign === 'start' ? 'left' : s.textAlign)));
  const va = same(cs.map((s) => s.verticalAlign));
  const fg = same(cs.map((s) => toHex(s.color)));
  const bgSet = same(tds.map((t) => t.style.getPropertyValue('--tc-bg').trim()));
  const bdSet = same(tds.map((t) => String(parseInt(t.style.getPropertyValue('--tc-bd')) || 0)));
  const fs = same(cs.map((s) => String(Math.round(parseFloat(s.fontSize)))));
  const fw = same(cs.map((s) => String(s.fontWeight)));
  const ff = same(tds.map((t) => t.style.fontFamily || ''));
  const lhRaw = same(tds.map((t) => t.style.lineHeight || ''));
  const lsRaw = same(tds.map((t) => t.style.letterSpacing || ''));
  const isItalic = cs.every((s) => s.fontStyle === 'italic');
  const isStrike = cs.every((s) => s.textDecorationLine.includes('line-through'));
  const pos = cellPos(block, tds);
  const dstd = !!window.dstdApply?.FAMILY?.chart;   // U403 표칸 정렬 ㉡(지디 261227) — 켬 = 단추가 칸으로 흩어짐(덮개 id 뗌) → 무리 고유 속성으로 찾음 · 끔 = 속성 0 · 옛 바이트
  const vBtn = (k, lab) => alignBtn('object-v', k, { label: lab, title: lab, active: va === k, attrs: { type: 'button', 'data-va': k, ...(dstd ? { 'data-tblc-va': '' } : {}) } });
  const hBtn = (k, lab) => alignBtn('text', k, { label: lab, title: lab, active: ha === k, attrs: { type: 'button', 'data-ha': k, ...(dstd ? { 'data-tblc-ha': '' } : {}) } });
  const mix = { color: { mixed: fg === null }, fontSize: { mixed: fs === null }, fontWeight: { mixed: fw === null } };
  const one = tds.length === 1;
  const merged = one && (tds[0].rowSpan > 1 || tds[0].colSpan > 1);
  const hasImg = tds.some((t) => t.querySelector(':scope > .tbl-img-cell'));

  const _fd = compTabInScope(block) ? { fold: 'open' } : {};   // ⑥ F6-a — 묶음 깃발 켬 = Fill·Stroke·Typography 머리 공용 접기(처음 열림) · 끔 = 옛 바이트
  renderPanel(block, {
    header: blockHeaderHTML({
      icon: `          <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="#888" stroke-width="1.3"><rect x="1" y="1" width="10" height="10" rx="1"/><rect x="4" y="4" width="4" height="4"/></svg>`,
      name: `${block.dataset.layerName || 'Table'} · ${tds.length} cell${tds.length === 1 ? '' : 's'}`,
      crumb: `Rows ${pos.r0 + 1}–${pos.r1 + 1} · Columns ${pos.c0 + 1}–${pos.c1 + 1} · Esc = block`,
      id: block.id,
    }),
    sections: [
      sec('layout', `
      <div class="prop-row"><span class="prop-label" title="Horizontal align">Horizontal</span>
        <div class="prop-align-group" id="tblc-halign-group">${hBtn('left', 'Align left')}${hBtn('center', 'Align center')}${hBtn('right', 'Align right')}</div></div>
      <div class="prop-row"><span class="prop-label" title="Vertical align">Vertical</span>
        <div class="prop-align-group" id="tblc-valign-group">${vBtn('top', 'Align top')}${vBtn('middle', 'Align middle')}${vBtn('bottom', 'Align bottom')}</div></div>`),
      sec('fill', `${buildFillSectionHtml({ p: P, colorHex: fg || '#000000', alpha: 100, colorHexVal: fg ? fg.slice(1).toUpperCase() : '', mix, bare: true })}
      <div class="prop-color-row" title="Cell fill"><span class="prop-label">Cell fill</span>
        ${colorFieldHTML({ idPrefix: 'tblc-bg', hex: bgSet || '#ffffff', placeholder: bgSet === null ? 'Mix' : (bgSet ? '' : 'None') })}
        <button type="button" class="prop-icon-btn" id="tblc-bg-clear" title="Clear" aria-label="Clear cell fill">−</button></div>`, _fd),
      /* 13320 C7(현빈 · 지디) — 표준 Stroke = 공용 strokeSectionHTML(쓰는 칸 = 굵기만 · 색·위치 없음) · id tblc-bd-number·키 --tc-bd·배선 무변 · 옛 슬라이더 = 표준 꼴 숫자칸만(std128 «슬라이더 0» · 탑 판정) → 걷음 */
      sec('stroke', strokeSectionHTML({ prefix: 'tblc-bd', noColor: true, noAlign: true, width: bdSet ?? 0, maxWidth: 12, widthId: 'tblc-bd-number', mixed: bdSet === null }), _fd),
      sec('typography', buildTypographySectionHtml({
        p: P, font: ff || '', weight: fw || '400', size: fs || '', isBold: fw !== null && +fw >= 700, isItalic, isStrike,
        lh: lhRaw ? parseFloat(lhRaw) : '', ls: lsRaw ? parseFloat(lsRaw) : '', sizeMin: 8, sizeMax: 200, showHighlight: false, mix, bare: true,
      }), _fd),
      sec('special', `
      <button type="button" class="prop-btn-full" id="tblc-img-add">${hasImg ? 'Replace image' : 'Choose image'}</button>
      <div class="prop-row">${checkHTML({ id: 'tblc-img-round', label: 'Circle image', checked: hasImg && tds.every((t) => t.querySelector(':scope > .tbl-img-cell.tbl-img-round')), blockedWhy: hasImg ? '' : 'Only for cells with an image' })}</div>
      <button type="button" class="prop-btn-full" id="tblc-img-del"${hasImg ? '' : ' disabled'}>Remove image</button>
      <button type="button" class="prop-btn-full" id="tblc-merge">${merged ? 'Unmerge cells (⌘M)' : 'Merge cells (⌘M)'}</button>`, { title: 'Cell' }),
    ],
  });
  if (window.setRpIdBadge) window.setRpIdBadge(block.id || null);
  if (!bgSet) { const h = document.getElementById('tblc-bg-hex'); if (h) h.value = ''; }   // 배경 없음/Mix = 빈 칸 + placeholder(값 칸에 흰색을 «정한 것»처럼 안 보인다)
  if (fw === null) { const w = document.getElementById(`${P}-font-weight`); if (w) { w.insertAdjacentHTML('afterbegin', '<option value="" selected>Mixed</option>'); w.value = ''; } }

  const live = () => [...block.querySelectorAll('.tb-table tbody td.cell-selected')];
  const apply = (fn, { rerender = true, push = true } = {}) => {
    live().forEach(fn);
    if (!push) return;   // 표 리뷰 1차 ④ — 색 끌기(input)는 칠만 · 기록·자동저장은 놓을 때(change) 한 번
    window.pushHistory?.('칸 서식');
    window.scheduleAutoSave?.();
    if (rerender) showTableCellProperties(block, live());
  };
  const $ = (id) => document.getElementById(id);

  propPanel.querySelectorAll('#tblc-halign-group [data-ha], [data-tblc-ha]').forEach((b) => b.addEventListener('click', () => apply((t) => { t.style.textAlign = b.dataset.ha; })));
  propPanel.querySelectorAll('#tblc-valign-group [data-va], [data-tblc-va]').forEach((b) => b.addEventListener('click', () => apply((t) => { t.style.verticalAlign = b.dataset.va; })));

  const okHex = (v) => /^#?[0-9a-f]{6}$/i.test(String(v).trim());
  const norm = (v) => '#' + String(v).trim().replace('#', '').toLowerCase();
  const setVar = (name, v) => (t) => { if (v) t.style.setProperty(name, v); else t.style.removeProperty(name); };
  /* 칸 편집 중 글 일부를 골랐으면 그 선택만 <span style="color">(옛 표 패널 tbl-text 와 같은 갈래 · 텍스트 블럭과 같은 applyColorToSelection) · 아니면 고른 칸 전체 --tc-fg
     — S4 칸 패널이 옛 패널을 갈아 끼우며 이 갈래를 잃었다(text-selection T5 · 열차 바닥 빨강) */
  const selFg = (c) => withTextSelection((range, host) => {
    if (!range || !host.matches('td, th')) return null;
    return window.applyColorToSelection?.(c, host, range, spanExactlyCovering(range))?.span || null;
  }, { within: block });
  const setFg = (c, opt) => { if (selFg(c)) { if (opt?.push !== false) { window.pushHistory?.('칸 서식'); window.scheduleAutoSave?.(); } return; } apply(setVar('--tc-fg', c), opt); };
  $(`${P}-color`)?.addEventListener('input', (e) => setFg(e.target.value, { rerender: false, push: false }));
  $(`${P}-color`)?.addEventListener('change', (e) => setFg(e.target.value, { rerender: false }));
  $(`${P}-color`)?.addEventListener('change', () => showTableCellProperties(block, live()));
  $(`${P}-color-hex`)?.addEventListener('change', (e) => okHex(e.target.value) && setFg(norm(e.target.value)));
  $('tblc-bg-color')?.addEventListener('input', (e) => apply(setVar('--tc-bg', e.target.value), { rerender: false, push: false }));
  $('tblc-bg-color')?.addEventListener('change', (e) => apply(setVar('--tc-bg', e.target.value), { rerender: false }));
  $('tblc-bg-color')?.addEventListener('change', () => showTableCellProperties(block, live()));
  $('tblc-bg-hex')?.addEventListener('change', (e) => okHex(e.target.value) && apply(setVar('--tc-bg', norm(e.target.value))));
  $('tblc-bg-clear')?.addEventListener('click', () => apply(setVar('--tc-bg', '')));

  const setBd = (v) => apply(setVar('--tc-bd', +v > 0 ? `${Math.min(12, +v)}px` : ''));
  $('tblc-bd-number')?.addEventListener('change', (e) => e.target.value !== '' && setBd(e.target.value));

  wireFontPicker({ root: propPanel, p: P, getCurrent: () => ff || '', onPick: (v) => apply((t) => { t.style.fontFamily = v || ''; }) });
  $(`${P}-font-weight`)?.addEventListener('change', (e) => e.target.value && apply((t) => { t.style.fontWeight = e.target.value; }));
  const num = (id, fn) => $(id)?.addEventListener('change', (e) => { const raw = String(e.target.value).trim(); apply((t) => fn(t, raw)); });
  num(`${P}-size-number`, (t, v) => { t.style.fontSize = v ? `${Math.max(8, Math.min(200, parseInt(v, 10) || 8))}px` : ''; });
  num(`${P}-lh-number`, (t, v) => { t.style.lineHeight = v ? String(Math.max(0.5, Math.min(3, parseFloat(v) || 1))) : ''; });
  num(`${P}-ls-number`, (t, v) => { t.style.letterSpacing = v ? `${Math.max(-10, Math.min(40, parseFloat(v) || 0))}px` : ''; });
  $(`${P}-bold-btn`)?.addEventListener('click', () => { const on = !(fw !== null && +fw >= 700); apply((t) => { t.style.fontWeight = on ? '700' : '400'; }); });
  $(`${P}-italic-btn`)?.addEventListener('click', () => apply((t) => { t.style.fontStyle = isItalic ? '' : 'italic'; }));
  $(`${P}-strike-btn`)?.addEventListener('click', () => apply((t) => { t.style.textDecoration = isStrike ? '' : 'line-through'; }));

  $('tblc-merge')?.addEventListener('click', () => {
    if (merged) window.unmergeCell?.(tds[0]); else window.mergeSelectedCells?.();
    const now = live(); if (now.length) showTableCellProperties(block, now);
  });
  $('tblc-img-add')?.addEventListener('click', () => window.tblCellImgPick?.(block));
  $('tblc-img-del')?.addEventListener('click', () => { window.tblCellImgRemove?.(block); showTableCellProperties(block, live()); });
  $('tblc-img-round')?.addEventListener('change', (e) => hasImg && apply((t) => t.querySelector(':scope > .tbl-img-cell')?.classList.toggle('tbl-img-round', e.target.checked)));
}

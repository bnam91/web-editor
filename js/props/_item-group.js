/**
 * _item-group.js — 항목 묶음 공용 부품(0.9.15 S1b · 현빈 14961 · 지디 판정 · 계약 srv S1B-CONTRACT-네갭.md ac6f3d57)
 *   정본 꼴 = 8910 std v1.3 itemGroup 아코디언(component_std.js · tp/0914-mock-pilot-12963).
 *   블럭마다 이 함수 하나를 부른다(스텝·카드·FAQ·말풍선 …) — 블럭 파일이 머리·끝 슬롯을 따로 그리지 않음(복사·변형 0).
 *   ＋ = 절 머리 하나(headTools) · 항목 머리 = 꺾쇠 + «<종류> N» + ▲ ▼ − 끝 슬롯(차례 고정) · 그릴 때마다 다 접힘 · 한 번에 하나 펼침
 *   막힘 = aria-disabled + title(disabled 0 · DISABLED-TEXT-INPUT-TO-ARIA-01 과 같은 규약) · 탭 = tabs 참인 블럭만.
 */
import { PLUS_ICON_SVG, MINUS_ICON_SVG, TRI_UP_ICON_SVG, TRI_DOWN_ICON_SVG, disclosureChevronHtml, escHtml, checkHTML } from './_helpers.js';

const _btn = ({ id, cls, act, label, title, off, why, icon }) =>
  `<button type="button" class="${cls}" data-part="end-slot" data-item-act="${act}" id="${id}" aria-label="${escHtml(label)}" title="${escHtml(off ? why : title)}"${off ? ' aria-disabled="true"' : ''}>${icon}</button>`;

/**
 * @param {{ prefix: string, kind: string, items: { body: string, name?: string, check?: { id: string, checked?: boolean, ariaLabel?: string } }[], min?: number, max?: number, addWhy?: string, delWhy?: string, tabs?: boolean, reorder?: boolean, add?: boolean, remove?: boolean }} o
 * @returns {{ headTools: string, body: string }}
 */
export function itemGroupHTML({ prefix, kind, items, min = 1, max = Infinity, addWhy = '', delWhy = '', tabs = false, reorder = true, add = true, remove = true }) {   // reorder:false = 옮김 없는 블럭 → ▲▼ 안 그림 · add:false = 머리 ＋ 0 · remove:false = 항목 − 0(늘 안 되는 단추 = 안 그림 · 지디 261212·261213) · 기본 = 다 그림(옛 바이트)
  const n = items.length, P = `${prefix}-item`;
  const addOff = n >= max;
  const headTools = !add ? '' : `<button type="button" class="prop-chain-btn prop-sec-add" id="${P}-add" data-part="end-slot" data-item-add="" aria-label="Add ${escHtml(kind)}" title="${escHtml(addOff ? (addWhy || `Up to ${max}`) : `Add ${kind}`)}"${addOff ? ' aria-disabled="true"' : ''}>${PLUS_ICON_SVG}</button>`;
  const tabRow = !tabs ? '' : `
    <div class="prop-panel-tabs ui-item-tabs" data-part="item-tabs" role="tablist">${items.map((_, i) => `<button type="button" class="panel-tab" role="tab" aria-selected="false" data-item-tab="${i + 1}">${escHtml(kind)} ${i + 1}</button>`).join('')}<button type="button" class="panel-tab active" role="tab" aria-selected="true" data-item-tab="all">All</button></div>`;
  const rows = items.map((it, i) => {
    const k = i + 1;
    const own = it.name, nm = own ?? kind + ' ' + k, noun = own ?? String(kind).toLowerCase();   // name = 항목 제 이름(31:10 · 40:3 · 지디 261213) · 없으면 «<kind> N»
    const ck = it.check ? checkHTML({ id: it.check.id, checked: it.check.checked, ariaLabel: it.check.ariaLabel }) : '';   // check = 머리 보이기 자리(40:3) · 공용 꼴
    return `
    <div class="ui-item" data-part="item" data-item-idx="${i}" id="${P}-${k}">
      <div class="prop-row ui-item-head" data-part="item-head" role="button" tabindex="0" aria-expanded="false" aria-controls="${P}-${k}-body" id="${P}-${k}-head">
        <span class="ui-item-chev" aria-hidden="true">${disclosureChevronHtml(false)}</span>
        ${ck}<span class="prop-label ui-item-name" data-part="item-name">${escHtml(nm)}</span>
        ${!reorder ? '' : _btn({ id: `${P}-${k}-up`, cls: 'prop-icon-btn', act: 'up', label: `${nm} Move up`, title: 'Move up', off: i === 0, why: 'Already first', icon: TRI_UP_ICON_SVG })}
        ${!reorder ? '' : _btn({ id: `${P}-${k}-down`, cls: 'prop-icon-btn', act: 'down', label: `${nm} Move down`, title: 'Move down', off: i === n - 1, why: 'Already last', icon: TRI_DOWN_ICON_SVG })}
        ${!remove ? '' : _btn({ id: `${P}-${k}-del`, cls: 'prop-icon-btn', act: 'del', label: `Remove ${noun}`,   /* 지디 01:0x: aria = «Remove <noun>»(공통 법 동사+대상) */ title: 'Remove', off: n <= min, why: delWhy || `Keep at least ${min}`, icon: MINUS_ICON_SVG })}
      </div>
      <div class="ui-item-body" data-part="item-body" id="${P}-${k}-body" hidden>${it.body ?? ''}</div>
    </div>`;
  }).join('');
  return { headTools, body: `<div class="ui-item-group" data-part="item-group" data-kind="${escHtml(kind)}" id="${prefix}-items">${tabRow}${rows}
  </div>` };
}

/**
 * 배선 — 펼침/접힘은 DOM 만 고침(패널 다시 그림 0 · 초점 유지) · ▲▼−＋ = handlers 로(블럭이 자료 바꾸고 다시 그림 = 다 접힘)
 * @param {ParentNode} root 절(또는 패널) — 머리 ＋ 와 몸을 다 품는 곳
 * @param {{ prefix: string }} o
 * @param {{ onAdd?: () => void, onMove?: (i: number, d: -1|1) => void, onRemove?: (i: number) => void }} h
 * @returns {() => void} 지우개
 */
export function wireItemGroup(root, { prefix }, h = {}) {
  const grp = root?.querySelector?.(`#${prefix}-items`), add = root?.querySelector?.(`#${prefix}-item-add`);
  const off = (b) => b.getAttribute('aria-disabled') === 'true';
  const set = (item, open) => {
    const hd = item.querySelector(':scope > [data-part="item-head"]'), bd = item.querySelector(':scope > [data-part="item-body"]');
    hd.setAttribute('aria-expanded', String(open)); bd.hidden = !open;
    const cv = hd.querySelector('.ui-item-chev'); if (cv) cv.innerHTML = disclosureChevronHtml(open);
  };
  const items = () => grp ? [...grp.querySelectorAll(':scope > [data-part="item"]')] : [];
  const mine = (el) => !!el && el.closest('[data-part="item-group"]') === grp;   // 겹 묶음 = 제 묶음 직속만(안쪽 묶음 머리·단추·탭은 안쪽 배선 몫 · 지디 261212 ③)
  const only = (target) => items().forEach((it) => set(it, it === target));
  const tabSel = (key) => grp?.querySelectorAll(':scope > [data-part="item-tabs"] [data-item-tab]').forEach((t) => { const on = t.dataset.itemTab === key; t.setAttribute('aria-selected', String(on)); t.classList.toggle('active', on); });
  const onClick = (e) => {
    const b = e.target.closest?.('[data-item-act]');
    if (b && mine(b)) {
      e.stopPropagation(); if (off(b)) return;
      const i = +b.closest('[data-part="item"]').dataset.itemIdx;
      if (b.dataset.itemAct === 'del') h.onRemove?.(i); else h.onMove?.(i, b.dataset.itemAct === 'up' ? -1 : 1);
      return;
    }
    const tab = e.target.closest?.('[data-item-tab]');
    if (tab && mine(tab)) { const key = tab.dataset.itemTab; tabSel(key); only(key === 'all' ? null : items()[+key - 1]); return; }
    if (e.target.closest?.('[data-part="check"]')) return;   // 머리 check 누름 = 보이기만 · 펼침 무변
    const hd = e.target.closest?.('[data-part="item-head"]');
    if (hd && mine(hd)) { const it = hd.parentElement, open = hd.getAttribute('aria-expanded') !== 'true'; only(open ? it : null); tabSel(open ? String(+it.dataset.itemIdx + 1) : 'all'); }
  };
  const onKey = (e) => {
    if ((e.key !== 'Enter' && e.key !== ' ') || !e.target.matches?.('[data-part="item-head"]') || !mine(e.target)) return;
    e.preventDefault(); e.target.click();
  };
  const onAdd = (e) => { if (off(add)) { e.preventDefault(); return; } h.onAdd?.(); };
  grp?.addEventListener('click', onClick); grp?.addEventListener('keydown', onKey); add?.addEventListener('click', onAdd);
  return () => { grp?.removeEventListener('click', onClick); grp?.removeEventListener('keydown', onKey); add?.removeEventListener('click', onAdd); };
}

/* ── InnerCard 블록 프로퍼티 패널 — 카드 컨테이너(bg/radius/padding/그림자) + 라인 텍스트 ──
   라인 구조 변경(추가/삭제/이미지)은 updateInnerCardBlock API 영역. */
import { propPanel } from '../globals.js';
import { blockHeaderHTML } from './_helpers.js';
import { renderPanel, sec } from './_panel-frame.js';
import { colorFieldHTML, wireColorField, parseAlphaFromColor } from './color-picker.js';
import { fillSectionHTML, fillHeadToolsHTML, wireFillSection, fillLast, fillHiddenOf, setFillHiddenKey } from './_fill-section.js';

export function showInnerCardProperties(block) {
  let lines = [];
  try { lines = JSON.parse(block.dataset.lines || '[]'); } catch (_) {}
  const bg = block.dataset.bg || '#ffffff';
  const radius = parseInt(block.dataset.radius) || 0;
  const padding = parseInt(block.dataset.padding) || 0;
  const shadow = block.dataset.shadow || 'none';
  const _esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  renderPanel(block, {
    header: blockHeaderHTML({
      icon: `          <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="#888" stroke-width="1.3">
            <rect x="1.5" y="1.5" width="9" height="9" rx="2"/><path d="M4 5 H8 M4 7 H6.5"/>
          </svg>`,
      name: block.dataset.layerName,
      defaultName: 'Inner Card',
      crumb: window.getBlockBreadcrumb ? window.getBlockBreadcrumb(block) : '',
      id: block.id,
    }),
    // 옛 「Card」 절 하나 → 소유 절로 나눔(배경=Fill · 모서리=Appearance · 패딩=Padding · 그림자=Effects)
    sections: [
      /* 0.9.13 234(현빈 00:57 «IAL 은 모든 블럭») — Position 절 머리 = 공용 IAL 단추(툴팁 = 공용 IAL_TITLE · 제 글 0) · 떠 있으면 공용 X/Y(floatPositionRowHTML) · 공용 부품은 부르기만 */
      sec('position', window.floatPositionRowHTML?.({ prefix: 'icd', posEl: block }) || '', { headTools: window.overlayToggleBtnHTML?.({ id: 'icd-float-toggle', active: block.dataset.overlayBlock === 'true' }) || '' }),
      sec('content', `${lines.map((l, li) => (l.type === 'image' || l.type === 'gap') ? '' : `
      <div class="prop-row">
        <span class="prop-label">${_esc(({ h1: 'H1', h2: 'H2', h3: 'H3', body: 'Body', caption: 'Cap', label: 'Label', bullet: 'Bullet' })[l.type || 'body'] || l.type)}</span>
        <input type="text" class="prop-input icd-line-input" data-line="${li}" value="${_esc(l.text || '')}" style="flex:1;min-width:0">
      </div>`).join('')}
      <div class="prop-hint">줄 더하기·빼기는 아직 패널에 없습니다 — 글은 위 칸이나 캔버스에서 고칩니다</div>`),
      sec('padding', `
      <div class="prop-row">
        <span class="prop-label">패딩</span>
        <input type="range" class="prop-slider" id="icd-pad-slider" min="0" max="120" step="4" value="${padding}">
        <input type="number" class="prop-number" id="icd-pad-number" min="0" max="120" value="${padding}">
      </div>`),
      sec('appearance', `
      <div class="prop-row">
        <span class="prop-label">모서리</span>
        <input type="range" class="prop-slider" id="icd-radius-slider" min="0" max="60" step="2" value="${radius}">
        <input type="number" class="prop-number" id="icd-radius-number" min="0" max="60" value="${radius}">
      </div>`),
      sec('fill', fillSectionHTML({ prefix: 'icd-fill', hiddenWhy: '', hidden: fillHiddenOf(block), on: bg !== 'transparent', colorHtml: colorFieldHTML({ idPrefix: 'icd-bg', hex: bg, alpha: parseAlphaFromColor(bg) }) }),
        { headTools: fillHeadToolsHTML({ prefix: 'icd-fill', on: bg !== 'transparent' }) }),   // 표준 Fill F2 — 없음 = bg 'transparent'(블럭 색 검사가 이미 받는 값)
      sec('effects', `
      <div class="prop-row">
        <span class="prop-label">그림자</span>
        <div class="prop-type-group">
          <button class="prop-type-btn ${shadow === 'none' ? 'active' : ''}" data-sh="none">없음</button>
          <button class="prop-type-btn ${shadow === 'soft' ? 'active' : ''}" data-sh="soft">소프트</button>
          <button class="prop-type-btn ${shadow === 'strong' ? 'active' : ''}" data-sh="strong">강하게</button>
        </div>
      </div>`),
    ],
  });
  window.wireFloatToggle?.({ block, buttonId: 'icd-float-toggle', rerender: () => { showInnerCardProperties(block); window.showHandlesFor?.(block); } });   // 0.9.13 234 IAL
  window.wireFloatPosition?.({ block, xId: 'icd-x-number', yId: 'icd-y-number' });

  if (window.setRpIdBadge) window.setRpIdBadge(block.id || null);

  if (document.getElementById('icd-bg-color')) {
    wireColorField('icd-bg', {
      initialAlpha: parseAlphaFromColor(bg),
      onApply: (c) => { block.dataset.bg = c; window.renderInnerCardBlock?.(block); },
      onCommit: () => { window.pushHistory?.(); window.scheduleAutoSave?.(); },
    });
  }
  /* 표준 Fill F2 — − = 'transparent' · ＋ = 지난 색 · 없으면 #FFFFFF(블럭 기본) */
  wireFillSection({ prefix: 'icd-fill', adapter: {
    hide: (on) => { setFillHiddenKey(block, on); window.renderInnerCardBlock?.(block); window.scheduleAutoSave?.(); },   // F6-2 숨김 — 키만 바꾸고 다시 그림(렌더러가 키를 보고 칠 안 함)
    none: () => { fillLast.set(block.id, bg); block.dataset.bg = 'transparent'; window.renderInnerCardBlock?.(block); window.scheduleAutoSave?.(); showInnerCardProperties(block); },
    add: () => { block.dataset.bg = fillLast.get(block.id, '#ffffff'); window.renderInnerCardBlock?.(block); window.scheduleAutoSave?.(); showInnerCardProperties(block); },
    commit: () => window.pushHistory?.() } });
  const wireNum = (prefix, key, min, max) => {
    const s = document.getElementById(`icd-${prefix}-slider`);
    const n = document.getElementById(`icd-${prefix}-number`);
    if (!s) return;
    const apply = (v) => {
      v = Math.min(max, Math.max(min, v || 0));
      block.dataset[key] = String(v);
      window.renderInnerCardBlock?.(block);
      s.value = v; n.value = v;
    };
    s.addEventListener('input', () => apply(parseInt(s.value)));
    s.addEventListener('change', () => { window.pushHistory?.(); window.scheduleAutoSave?.(); });
    n.addEventListener('change', () => { apply(parseInt(n.value)); window.pushHistory?.(); window.scheduleAutoSave?.(); });
  };
  wireNum('radius', 'radius', 0, 60);
  wireNum('pad', 'padding', 0, 120);

  propPanel.querySelectorAll('[data-sh]').forEach(btn => btn.addEventListener('click', () => {
    block.dataset.shadow = btn.dataset.sh;
    window.renderInnerCardBlock?.(block);
    window.pushHistory?.(); window.scheduleAutoSave?.();
    showInnerCardProperties(block);
  }));

  propPanel.querySelectorAll('.icd-line-input').forEach(inp => {
    inp.addEventListener('input', () => {
      try {
        const ls = JSON.parse(block.dataset.lines || '[]');
        if (ls[+inp.dataset.line]) { ls[+inp.dataset.line].text = inp.value; block.dataset.lines = JSON.stringify(ls); window.renderInnerCardBlock?.(block); }
      } catch (_) {}
    });
    inp.addEventListener('change', () => { window.pushHistory?.(); window.scheduleAutoSave?.(); });
  });
}

window.showInnerCardProperties = showInnerCardProperties;

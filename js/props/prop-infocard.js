/* ── InfoCard 블록 프로퍼티 패널 — countup(정적 빅넘버)/price/review 3변형 ── */
import { propPanel } from '../globals.js';
import { blockHeaderHTML } from './_helpers.js';
import { renderPanel, sec, compTabInScope } from './_panel-frame.js';
import { buildTypographySectionHtml } from './_typo-section.js';   // 표준 Typography 절(시트 221) — 크기칸만(챗 선례 prop-chat.js)
import { wireFloatToggle, wireFloatPosition, posElOf, isFloat } from '../overlay-float.js';   // 234 IAL 모든 블럭(현빈 00:57 · prop-cert 꼴)
import { positionSectionHTML, positionHeadToolsHTML } from './_position-section.js';   // 표준 Position 절(시트 222) — 234 IAL 머리 = positionHeadToolsHTML ialId(prop-cert 꼴)
import { colorFieldHTML, wireColorField, parseAlphaFromColor } from './color-picker.js';
import { fillSectionHTML, fillHeadToolsHTML, wireFillSection, fillLast, fillHiddenOf, setFillHiddenKey } from './_fill-section.js';   // A11 — 카드 배경 = 표준 Fill 겹(기존 bg 키)
import { appearanceSectionHTML, appearanceHeadToolsHTML, wireAppearanceSection } from './_appearance-section.js';   // 표준 Appearance(A4 Opacity · std128-W4 모 칸)
import { layoutPadSlotHTML, wireLayoutSection } from './_layout-section.js';   // rpqa g4#40 — Padding 절(prop-innercard 꼴)

const _accentWhy = () => (window.dstdApply?.FAMILY?.card ? 'Used only in the Price and Review variants' : '가격·리뷰 꼴에서만 써요');   /* 켬만 영어(우측패널 카드 en · 탑-b 표 c4a80dc7) · 끔 = 옛 한글 */
const _VARIANTS = [
  { id: 'countup', label: '스탯' },
  { id: 'price',   label: '가격' },
  { id: 'review',  label: '리뷰' },
];
// variant별 텍스트 필드 정의 (data 키 → 라벨). countup의 stats 배열(N개 가로)은 API 영역.
const _FIELDS = {
  countup: [['label', '라벨'], ['value', '값'], ['unit', '단위'], ['caption', '각주']],
  price:   [['label', '라벨'], ['originalPrice', '기존가'], ['price', '할인가'], ['currency', '통화'], ['discountPct', '할인율'], ['extrasText', '뱃지', '뱃지 — 쉼표로 나눠 여러 개']],
  review:  [['stars', '별점', '별점 0~5'], ['author', '작성자'], ['body', '본문'], ['date', '날짜']],   // rpqa g4 #24·#25 — 라벨 = 짧은 낱말 · 긴 뜻 = title(3째 칸)
};
/* G1 std6 49·51·52·53(대성 인계 std6-handover-261230) — 깃발 켬(FAMILY.card)일 때만 카탈로그 영어 글 · 끔 = 위 두 표 그대로(바이트 0) */
const _VARIANT_EN = { countup: 'Stat', price: 'Price', review: 'Review' };
const _FIELD_EN = {
  label: ['Label'], value: ['Value'], unit: ['Unit'], caption: ['Footnote'],
  originalPrice: ['Original price'], price: ['Sale price'], currency: ['Currency'], discountPct: ['Discount'], extrasText: ['Badges', 'Badges — separate with commas'],
  stars: ['Rating', 'Rating 0–5'], author: ['Author'], body: ['Body'], date: ['Date'],
};

export function showInfoCardProperties(block) {
  const variant = block.dataset.variant || 'countup';
  const _accOff = variant !== 'price' && variant !== 'review';   // 지디 조건부 칸 — 강조 색은 가격(할인율)·리뷰(별)만 그림 → 밖이면 흐림+까닭(C34 꼴) · 꼴 바꾸면 패널 다시 그림(#ifc-variant)
  let data = {};
  try { data = JSON.parse(block.dataset.data || '{}'); } catch (_) {}
  const _esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const accent = block.dataset.accentColor || '#2d6fe8';
  const text = block.dataset.textColor || '#222222';
  const sub = block.dataset.subColor || '#888888';
  const bgc = block.dataset.bg && block.dataset.bg !== 'transparent' ? block.dataset.bg : '';
  const numSize = parseInt(block.dataset.numSize) || 96;
  const padding = parseInt(block.dataset.padding) || 0;

  const fieldVal = (key) => key === 'extrasText'
    ? (Array.isArray(data.extras) ? data.extras.join(', ') : '')
    : (data[key] ?? '');

  const _f6 = compTabInScope(block), _fd = _f6 ? { fold: 'open' } : {};
  const _on = !!globalThis.dstdApply?.FAMILY?.card;
  const _fields = (_FIELDS[variant] || []).map(([key, label, why]) => (_on && _FIELD_EN[key] ? [key, ..._FIELD_EN[key]] : [key, label, why]));   // ⑥ F6-b — 묶음 깃발(COMP_TAB_FAMILY.f6) 켬 = 표준 절 꼴(머리 공용 접기 · Appearance 한 줄 · 블럭 전용 칸 = Component) · 끔 = 옛 바이트
  renderPanel(block, {
    header: blockHeaderHTML({
      icon: `          <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="#888" stroke-width="1.3">
            <rect x="1.5" y="2" width="9" height="8" rx="1.5"/><path d="M3.5 7.5 H8.5 M3.5 5 H6.5"/>
          </svg>`,
      name: block.dataset.layerName,
      defaultName: 'Info Card',
      crumb: window.getBlockBreadcrumb ? window.getBlockBreadcrumb(block) : '',
      id: block.id,
    }),
    sections: [
      sec('kind', `
      <div class="prop-row">
        <span class="prop-label">${_on ? 'Variant' : '변형'}</span>
        <select class="prop-select" id="ifc-variant">${_VARIANTS.map(v => `<option value="${v.id}"${variant === v.id ? ' selected' : ''}>${_on ? _VARIANT_EN[v.id] : v.label}</option>`).join('')}</select>
      </div>`),
      sec('content', _fields.map(([key, label, why]) => `
      <div class="prop-row"${why ? ` title="${why}"` : ''}${key === 'body' ? ' style="align-items:flex-start"' : ''}>
        <span class="prop-label">${label}</span>
        ${key === 'body' ? `<textarea class="prop-textarea ifc-field" data-key="${key}" rows="3" style="flex:1;min-width:0">${_esc(fieldVal(key))}</textarea>` /* rpqa g4 #25 — 긴 리뷰 글 = 여러 줄 칸(change 배선 그대로) */ : `<input type="text" class="prop-input ifc-field" data-key="${key}" value="${_esc(fieldVal(key))}" style="flex:1;min-width:0">`}
      </div>`).join('')),
      sec('padding', layoutPadSlotHTML({ allId: 'ifc-pad-number', all: padding, max: 200 })),   // rpqa g4#40 — 네 면 한 값 한 칸 · 키 dataset.padding(렌더러·MCP 0~200 그대로) · 크기 칸 = 키 없음(width 100%) → 물음
      // 옛 「Style」 절 — 숫자 크기는 글자 크기라 Typography, 색 셋은 Fill(위험 칸 R-2 GO 현빈 02:01 — fillSectionHTML 아님 · 이름 영어 · solid colorField · 저장 무변)
      sec('typography', variant === 'countup' ? buildTypographySectionHtml({
        p: 'ifc-typo', bare: true, size: numSize, sizeMin: 40, sizeMax: 200,
        showFont: false, showWeight: false, showStyleGroup: false,
        showLetterSpacing: false, showLineHeight: false, showHighlight: false,
        omitHidden: true,   // 배선은 크기칸(#ifc-typo-size-number) 하나만 찾는다 · 옛 슬라이더 ifc-num-slider 걷음 · 저장 키 numSize 그대로
      }).replace('<input type="number" class="prop-number prop-number-select" id="ifc-typo-size-number"', '<span class="prop-label" title="' + (window.dstdApply?.FAMILY?.card ? 'Number font size (px)' : '숫자 글자 크기(px)') + '">' + (window.dstdApply?.FAMILY?.card ? 'Size' : '크기') + '</span><input type="number" class="prop-number prop-number-select" id="ifc-typo-size-number" aria-label="' + (window.dstdApply?.FAMILY?.card ? 'Number font size' : '숫자 글자 크기') + '"') : '', _fd),   // g3#27 — 글꼴·굵기 줄 없이 크기 칸만 남아 무슨 크기인지 모름 → 라벨(부품 손 0)
      /* A11(지디 261129) — 카드 배경 = 표준 Fill 겹 on 기존 bg 키(빈 = 칠 없음 = 옛 모습) · 부위 색 셋 = Selection Colors(R-2 «Fill 아래» 자리 바꿈 · 되돌리기 = 아래 sec('selection' → sec('fill' 한 줄) */
      sec('fill', fillSectionHTML({ prefix: 'ifc-fill', std: _f6, ...(_f6 ? { hiddenWhy: '', hidden: fillHiddenOf(block) } : {}), on: !!bgc, colorHtml: colorFieldHTML({ idPrefix: 'ifc-bg', hex: bgc || '#ffffff', alpha: parseAlphaFromColor(bgc) }) }).replace('<div class="ui-fill" ', '<div class="ui-fill" id="ifc-fill-box" '), { headTools: fillHeadToolsHTML({ prefix: 'ifc-fill', std: _f6, on: !!bgc }) }),   // F6-b — 깃발 켬 = 머리 접기 토글(fill_v1.11)
      sec(_f6 ? 'special' : 'selection', `
      <div class="prop-row"${_accOff ? ` aria-disabled="true" title="${_accentWhy()}"` : ''}><span class="prop-label" title="${_accOff ? _accentWhy() : 'Accent'}">강조</span>${(_accOff ? colorFieldHTML({ idPrefix: 'ifc-accent', hex: accent, alpha: parseAlphaFromColor(accent) }).replace(/<(input|button)\b/g, '<$1 aria-disabled="true"').replace('class="prop-color-field"', `class="prop-color-field" title="${_accentWhy()}" style="opacity:var(--ui-disabled-opacity)"`) : colorFieldHTML({ idPrefix: 'ifc-accent', hex: accent, alpha: parseAlphaFromColor(accent) })).replace('<div class="prop-color-field"', '<div class="prop-color-field" id="ifc-accent-field"')}</div>
      <div class="prop-row"><span class="prop-label" title="Text">글자</span>${colorFieldHTML({ idPrefix: 'ifc-text', hex: text, alpha: parseAlphaFromColor(text) }).replace('<div class="prop-color-field"', '<div class="prop-color-field" id="ifc-text-field"')}</div>
      <div class="prop-row"><span class="prop-label" title="Sub">보조</span>${colorFieldHTML({ idPrefix: 'ifc-sub', hex: sub, alpha: parseAlphaFromColor(sub) }).replace('<div class="prop-color-field"', '<div class="prop-color-field" id="ifc-sub-field"')}</div>`, _f6 ? { title: 'Card' } : {}),   // F6-b — 부위 색 셋 = 블럭 전용 칸 → Component «Card»(13590 · id·배선 무변 · 자리만)
      sec('appearance', appearanceSectionHTML({ prefix: 'ifc', op: { value: window.readBlockOpacity?.(block) ?? 100 }, std366: _f6 }).replace('<div class="ui-appearance"', '<div class="ui-appearance" id="ifc-app-box"'), { ..._fd, headTools: appearanceHeadToolsHTML({ prefix: 'ifc' }) }),   // std128-W4 모 칸 — 다른 블럭 A4 와 같은 Opacity 만(모서리 없음 · 공용 readBlockOpacity/setBlockOpacity · 새 키 0)
      sec('position', positionSectionHTML({ prefix: 'ifc', flowAlign6: compTabInScope(block), posEl: posElOf(block) }).replace('<div class="prop-row" data-float-align-row=', '<div class="prop-row" id="ifc-align-row" data-float-align-row='), { headTools: positionHeadToolsHTML({ prefix: 'ifc', ialId: 'ifc-float-toggle', ialOn: isFloat(posElOf(block)), rotCan: false }) }),   // 234 IAL — 표준 Position 절(dev 꼴) + IAL 단추
    ],
  });

  if (window.setRpIdBadge) window.setRpIdBadge(block.id || null);
  wireFloatToggle({ block: block, buttonId: 'ifc-float-toggle', rerender: () => { showInfoCardProperties(block); window.showHandlesFor?.(block); } });   // 234 IAL
  wireFloatPosition({ block: block, xId: 'ifc-x-number', yId: 'ifc-y-number' });

  propPanel.querySelector('#ifc-variant')?.addEventListener('change', (e) => {   // 115 — 변형 = 라벨 + 드롭다운(키 variant 무변)
    window.updateInfoCardBlock?.(block.id, { variant: e.target.value });
    showInfoCardProperties(block);
  });

  propPanel.querySelectorAll('.ifc-field').forEach(inp => {
    inp.addEventListener('change', () => {
      const key = inp.dataset.key;
      const patch = key === 'extrasText'
        ? { extras: inp.value.split(',').map(s => s.trim()).filter(Boolean) }
        : key === 'stars'
          ? { stars: Math.max(0, Math.min(5, parseInt(inp.value) || 0)) }
          : { [key]: inp.value };
      window.updateInfoCardBlock?.(block.id, { data: patch });
    });
  });

  const nN = document.getElementById('ifc-typo-size-number');
  if (nN) {
    const applyNum = (v) => {
      v = Math.min(200, Math.max(40, v || 96));
      block.dataset.numSize = String(v);
      window.renderInfoCardBlock?.(block);
    };
    /* input = 바로 그림(화살표 스텝·Enter 합성 input — prop-number-commit-guard.js) · change = 적용 «뒤» 이력(push-after ·
       ⛔이 꼴을 바꾸면 tests/unit/prop-push-after.test.mjs PA-2 음성대조 표본이 사라진다) */
    nN.addEventListener('input', () => applyNum(parseInt(nN.value)));
    nN.addEventListener('change', () => { applyNum(parseInt(nN.value)); window.pushHistory?.(); window.scheduleAutoSave?.(); });
  }

  const wireC = (prefix, key) => {
    if (!document.getElementById(prefix + '-color')) return;
    wireColorField(prefix, {
      initialAlpha: parseAlphaFromColor(block.dataset[key] || ''),
      onApply: (c) => { if (key === 'accentColor' && !['price', 'review'].includes(block.dataset.variant)) return; block.dataset[key] = c; window.renderInfoCardBlock?.(block); },   // 조건부 칸 가드 — 흐린 강조 칸은 값 안 받음
      onCommit: () => { window.pushHistory?.(); window.scheduleAutoSave?.(); },
    });
  };
  wireC('ifc-accent', 'accentColor');
  wireC('ifc-text', 'textColor');
  wireC('ifc-sub', 'subColor');
  wireC('ifc-bg', 'bg');
  wireFillSection({ prefix: 'ifc-fill', adapter: {
    hide: (on) => { setFillHiddenKey(block, on); window.renderInfoCardBlock?.(block); window.scheduleAutoSave?.(); },   // 감사 ① — ⑥ 표준 꼴 − 숨음 → 눈 = 칠 숨김(키 = 렌더러가 읽음 · 값 지킴) · 이력 = commit 한 칸
    none: () => { fillLast.set(block.id, block.dataset.bg); block.dataset.bg = ''; window.renderInfoCardBlock?.(block); window.scheduleAutoSave?.(); showInfoCardProperties(block); },
    add: () => { block.dataset.bg = fillLast.get(block.id, '#ffffff'); window.renderInfoCardBlock?.(block); window.scheduleAutoSave?.(); showInfoCardProperties(block); },
    commit: () => window.pushHistory?.() } });
  wireLayoutSection({ w: { numberId: 'ifc-pad-number', max: 200, apply: (v) => { block.dataset.padding = String(v); window.renderInfoCardBlock?.(block); } } });   // rpqa g4#40 — prop-innercard 꼴(commit = 이력 + 저장)
  wireAppearanceSection({ op: { numberId: 'ifc-opacity', apply: (v) => window.setBlockOpacity?.(block, v) } });   // A4 — 계약 없으면 그리기 0
}

window.showInfoCardProperties = showInfoCardProperties;

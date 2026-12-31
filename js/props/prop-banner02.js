// prop-banner02.js — banner02 블록 우측 프로퍼티 패널 (prop-canvas 패턴 미러링)
import { appearanceSectionHTML, appearanceHeadToolsHTML, wireAppearanceSection } from './_appearance-section.js';   // 표준 Appearance(A2)
/* 모서리 따로(7-3) — js/corner-radii.js 는 index.html 이 한 번 싣는다(window.cornerRadii) · 여기선 늦게 부름(단위 하네스 사본엔 없어도 옛 한 값 그대로) */
const readCorners = (...a) => globalThis.cornerRadii?.readCorners(...a) ?? null;
const writeCorners = (...a) => globalThis.cornerRadii?.writeCorners(...a);
const cornersRedraw = (w, a) => globalThis.cornerRadii?.cornersRedraw(w, a) ?? true;
import { propPanel } from '../globals.js';
import { blockHeaderHTML, disclosureSectionHtml, discSecOpen, discSecToggle, alignBtn } from './_helpers.js';
import { renderPanel, sec, expandSection, compTabInScope } from './_panel-frame.js';
import { colorFieldHTML, wireColorField } from './color-picker.js';
import { fillSectionHTML, fillHeadToolsHTML, wireFillSection, setFillKindName, fillLast, fillKindOfCss, fillHiddenOf, setFillHiddenKey } from './_fill-section.js';
/* ★window.* 가 아니라 «import» 로 잡는다 — 로드 순서가 바뀌어도 토글이 조용히 사라지지 않는다. */
import { effectiveSectionPadX, clearBlockFullBleed } from '../drag-utils.js';
import { layoutSizeRowHTML, layoutPadExcludeClipHTML, wireLayoutSection } from './_layout-section.js';   // 표준 Layout L2
import { positionSectionHTML } from './_position-section.js';   // A9 — 텍스트 X/Y = liveXY
import { wireNumberScrub } from './_helpers.js';   // H 칸 라벨 끌기(«빈 값 = 자동» 칸이라 부품 배선 대신 옛 bindAutoNum + 끌기)
import { buildTypographySectionHtml } from './_typo-section.js';   // 표준 Typography(B7 · 0.9.14) — 줄마다 한 벌(step/graph «부위마다» 선례)
import { wireFontPicker } from './_font-picker.js';   // 표준 글꼴 위젯(텍스트·모달·인용구와 같은 벌)
const _fr = (en, ko) => (window.dstdApply?.FAMILY?.frame ? en : ko);   // 우측패널 프레임 몫 영어(켬 = 영어 · 끔 = 옛 한글 그대로 · 부를 때마다 고름 · 미카사 261230 · 표 rp-frame-en-table-mikasa · 낱말 대성 9180b141)
const BN2_CHAIN_WHY = () => _fr("Leave height empty to fit content (Hug) — ratio can't be locked", '높이 칸은 비우면 내용에 맞춰요(Hug) — 비율을 묶을 수 없어요');   // 모드 낱말만 영어(LAY_AUTO_WHY 와 같은 꼴 · 지디 판정 261125)

// ⑧ 줄 선택 상태 — 배너 안 «어느 줄»을 보고 있는지. 블록별로 기억한다(패널 재생성에도 유지).
//   activeIdx = null 이면 «전체 보기»(옛 동작: 모든 줄을 한꺼번에 펼침).
const _bn2ActiveLine = new WeakMap();
// ⑴⑵ 줄 편집칸 펼침 상태 — 공용 discSec*(js/props/_helpers.js · 블록 id 별 Map ⇒ ⌘Z 교체에도 유지 · 디스크에 안 남는다). 키 = 'bn2-line-<idx>'.
export function bn2SetActiveLine(block, idx) { _bn2ActiveLine.set(block, idx); }
export function bn2GetActiveLine(block) { return _bn2ActiveLine.has(block) ? _bn2ActiveLine.get(block) : 0; }
if (typeof window !== 'undefined') {
  window.bn2SetActiveLine = bn2SetActiveLine;
  window.bn2GetActiveLine = bn2GetActiveLine;
}

// 캔버스에서 선택된 줄에 아웃라인 — 기존 선택 토큰(--sel-color/--sel-outline-w)만 쓴다.
function _bn2SyncLineMark(block, activeIdx) {
  document.querySelectorAll('.bn2-line-selected').forEach(el => el.classList.remove('bn2-line-selected'));
  if (activeIdx == null) return;
  block.querySelector(`[data-line-idx="${activeIdx}"]`)?.classList.add('bn2-line-selected');
}
if (typeof window !== 'undefined') window._bn2SyncLineMark = _bn2SyncLineMark;

/* ⑸ 조건부 힌트 — 평소 0줄, «문제가 있을 때만» 한 줄. 넘침이 겹침보다 급하므로 넘침 우선.
   (겹침은 풀블리드 이미지 위 글씨처럼 «정상 상태로 계속 참»일 수 있어 항상 떠 있을 수 있다.)

   ★이 함수는 «패널 안»이 아니라 모듈 바깥에 있다 — renderBanner02 가 끝날 때마다 불리기 때문이다.
     예전엔 showBanner02Properties 안의 클로저라 ⑴W 칸 change ⑵패널 최초 구성 두 자리에서만 불렸고,
     글자크기 슬라이더·글자 입력·변형 전환·이미지 교체는 rerender 만 하고 힌트를 안 건드렸다
     ⇒ 넘치기 «시작하는 순간»에 아무 말이 없고(=조용히 잘림), 한 번 뜬 힌트는 숫자가 썩었다.
   ⇒ 지금은 «변경 후 항상 지나가는» 한 자리(renderBanner02 끝)에서만 불린다. */
let _bn2HintBlock = null;          // 지금 패널이 보고 있는 배너 — 남의 배너가 그려질 때 반응하지 않게
function _bn2RefreshHint(block) {
  if (!block || block !== _bn2HintBlock) return;
  const row = propPanel?.querySelector('#bn2-hint-row');
  const out = propPanel?.querySelector('#bn2-hint');
  if (!row || !out) return;                       // 패널이 다른 블록을 보고 있다
  const over = window.bn2OverflowInfo?.(block);
  const tX = parseInt(block.dataset.textX) || 0, tW = parseInt(block.dataset.textW) || 0;
  const iX = parseInt(block.dataset.imgX) || 0;
  const iW = parseInt(block.dataset.imgW) || 0;
  if (over && over.overflow) {
    out.textContent = _fr(`Content overflows (needs ${over.need}px)`, `내용이 넘칩니다 (${over.need}px 필요)`);
    row.style.display = '';
    let b = row.querySelector('#bn2-fit-h');
    if (!b) {
      b = document.createElement('button');
      b.className = 'prop-btn'; b.id = 'bn2-fit-h'; b.textContent = _fr('Fit', '맞추기');
      row.appendChild(b);
    }
    /* ⚠️핸들러가 «만들 때의» need 를 들고 있으면, 글자를 줄인 뒤 누를 때 옛 높이가 박힌다.
       → 누르는 «그 순간» 다시 잰다. 힌트 문구와 버튼이 같은 수를 쓰게 되는 유일한 방법이다. */
    b.onclick = () => {
      const now = window.bn2OverflowInfo?.(block);
      if (!now) return;
      delete block.dataset.autoHeight;      // 자동으로 되돌리면 렌더가 알아서 키운다
      block.dataset.bannerH = String(now.need);
      window.renderBanner02?.(block);
      window.pushHistory?.(); window.scheduleAutoSave?.();
      showBanner02Properties(block);
    };
  } else if (tW && iW && !(tX + tW <= iX || iX + iW <= tX)) {
    // ⚠️imgSrc 유무로 가르지 않는다 — 이미지가 비어도 «슬롯»(체커보드)은 그대로 그려지므로
    //   겹치면 시각적으로 똑같이 틀어진다. 실측에서 이 가드 때문에 경고가 안 떴다.
    // ★«구간» 겹침으로 판정한다 — tX+tW > iX 만 보면 「이미지가 항상 오른쪽」을 가정하는 것이라
    //   swap 으로 좌우가 뒤집힌 뒤엔 «항상 참»이 돼 정상 배치에도 경고가 상주한다(QA BUG-3).
    out.textContent = _fr('Text overlaps the image', '텍스트가 이미지와 겹칩니다');
    row.style.display = '';
    row.querySelector('#bn2-fit-h')?.remove();
  } else {
    row.style.display = 'none';
    row.querySelector('#bn2-fit-h')?.remove();
  }
}
if (typeof window !== 'undefined') window.refreshBanner02Hint = _bn2RefreshHint;

/* ★패널을 통째로 다시 만들면 포커스가 날아간다 — 숫자칸에서 ↑ 를 «연타»하려면 그게 치명적이다
   (한 번 누를 때마다 change → 패널 재생성 → 포커스 상실 ⇒ 220번 눌러 +1 이 된 실측 보고).
   ⇒ 재생성을 감싸 «같은 id 의 칸»으로 포커스와 캐럿을 되돌린다.
   ⚠️type=number 는 setSelectionRange 가 던진다(InvalidStateError) — 포커스만 살리고 삼킨다. */
function _bn2KeepFocus(rebuild) {
  const ae = document.activeElement;
  const id = ae && ae.id ? ae.id : null;
  let ss = null, se = null;
  if (id) { try { ss = ae.selectionStart; se = ae.selectionEnd; } catch (_) {} }
  rebuild();
  if (!id) return;
  const next = document.getElementById(id);
  if (!next || next === ae) return;
  try { next.focus({ preventScroll: true }); } catch (_) {}
  if (ss != null) { try { next.setSelectionRange(ss, se); } catch (_) {} }
}

export function showBanner02Properties(block, activeIdxArg) {
  const d = block.dataset;
  const bgIsGrad = /gradient\(/.test(d.bg || '');
  /* ── 「패딩 제외(full-bleed)」 — 프레임(prop-frame.js)과 «같은 규약». (2026-09-10 현빈 지시)
     ★기본 «끔»: dataset.fullBleed 가 없으면 지금 동작 그대로다(옛 배너 무변화).
     ⛔뚫을 수 없는 자리(프레임 «안» = overflow:hidden · 섹션 밖)에서는 토글을 «안 보여준다» —
       켜도 아무 일이 안 일어나는 스위치는 「고장」으로 읽힌다. 판정은 공용 부품에 맡긴다. */
  const _bn2IsFullBleed  = d.fullBleed === 'true';
  const _bn2CanFullBleed = _bn2IsFullBleed || effectiveSectionPadX(block) > 0;
  const variants = window.BANNER02_VARIANTS || { frame_8: {}, wide_4x1: {} };
  const variantOpts = Object.keys(variants).map(k =>
    `<option value="${k}"${d.variant === k ? ' selected' : ''}>${_fr({ frame_8: 'Horizontal banner', wide_4x1: 'Wide 4:1' }[k], variants[k].label) || variants[k].label || k}</option>`
  ).join('');

  // 가변 텍스트 lines
  const lines = window._bn2Lines?.read?.(block) || [];
  const KIND_LABELS = { label: 'Label', title: 'Title', sub: 'Subtitle' };
  const KIND_OPTS = ['label', 'title', 'sub'];
  const _escAttr = s => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
  const lineRow = (line, idx) => {
    // ★캔버스에서 바로 고칠 수 있으니(더블클릭 편집) 우측 입력칸은 «두 번째 입구»다 → 기본 접힘.
    //   ⚠️단 «빈 줄»은 자동으로 펼친다 — 글자가 없으면 캔버스에서 겨냥하기 어려워
    //     우측이 사실상 유일한 복구 수단이 되는 순간이 있다(⑸의 min-height 와 한 쌍).
    const _isEmpty = !String(line.text || '').trim();
    const _open = _isEmpty || discSecOpen(block, `bn2-line-${idx}`);
    const _preview = _isEmpty ? _fr('(empty line)', '(빈 줄)') : String(line.text).replace(/\s+/g, ' ').slice(0, 24);
    return `
    <div data-line-row="${idx}" data-sec-item>
      <!-- ★줄 머리 한 줄에 «역할 · 번호 · 미리보기 · 삭제» 를 모은다.
           ⑴ textarea 는 뺐다 — 캔버스에서 더블클릭으로 «이미» 편집된다(banner02-block.js:149).
           ⑵ 「종류」는 «줄의 역할»(Label/Title/Subtitle)이고 캔버스에 대응 경로가 없다 — 그래서 줄 머리에 남긴다.
           ⑶ 미리보기도 남긴다 — 줄 3개가 전부 Label 이면 「Label #1」만으론 구분이 안 된다.
           ★머리 = 공용 접이 머리 disclosureSectionHtml(3인자 · 쉐브론 한 벌 · right-panel-unify U5 — 옛 자작 머리를 걷었다).
           ⛔이 주석에 백틱을 쓰지 마라 — 템플릿 리터럴 안이다. -->
      <div class="prop-section-title-row">${disclosureSectionHtml(`bn2-line-head-${idx}`, `<select class="prop-select" data-line-kind="${idx}" onclick="event.stopPropagation()"
                style="flex:0 0 auto;width:auto;font-size:11px;padding:1px 4px;">
          ${KIND_OPTS.map(k => `<option value="${k}"${line.kind === k ? ' selected' : ''}>${KIND_LABELS[k] || k}</option>`).join('')}
        </select>
        <span style="color:var(--ui-text-muted);">#${idx + 1}</span>
        <span style="color:var(--ui-text-muted);">${_escAttr(_preview)}</span>`, _open).replace('role="button"', `role="button" aria-expanded="${_open}"`)}
        <button type="button" class="prop-icon-btn" data-line-remove="${idx}" title="${_fr('Remove', '삭제')}" aria-label="${_fr('Remove', '삭제')}"
                onclick="event.stopPropagation()"
                style="flex:0 0 auto;${lines.length <= 1 ? 'opacity:0.4;pointer-events:none;' : ''}">−</button>
      </div>
      <div data-line-editor="${idx}" style="display:${_open ? 'block' : 'none'};">
      <div class="prop-row">
        <span class="prop-label">${_fr('Top spacing', '여백위')}</span>
        <input type="number" class="prop-number" data-line-gap="${idx}" min="0" max="400" value="${line.gapTop}">
      </div>

      <div class="prop-color-row">
        <span class="prop-label">${_fr('Text color', '글자색')}</span>
        ${colorFieldHTML({ idPrefix: 'bn2-line-' + idx + '-col', hex: line.color || '#000000' })}
      </div>
      </div>
    </div>`;
  };
  // ⑧ 어느 줄을 펼칠지 — 인자 > 기억값 > 0번. 줄이 삭제돼 범위를 벗어나면 보정한다.
  let activeIdx = (activeIdxArg !== undefined) ? activeIdxArg : bn2GetActiveLine(block);
  if (activeIdx != null) {
    if (!lines.length) activeIdx = null;
    else if (activeIdx < 0 || activeIdx >= lines.length) activeIdx = lines.length - 1;
  }
  bn2SetActiveLine(block, activeIdx);
  _bn2SyncLineMark(block, activeIdx);

  // 줄 선택 칩 — 기존 정렬 세그먼트(.prop-align-group/.prop-align-btn)를 그대로 쓴다(신규 룩 없음).
  const chipStrip = lines.length ? `
      <div class="prop-align-group" id="bn2-line-chips">
        ${(() => {
          // 칩 라벨은 «짧게» — 흔한 3줄(Label/Title/Sub)에서 한 행에 들어가야 한다(4칩이 두 행이면
          // 「덜 복잡해 보이게」라는 목적과 어긋난다). 번호는 «같은 kind 가 둘 이상일 때만» 붙인다
          // — Subtitle 이 6개면 kind 만으론 구분이 안 되지만, 겹치지 않으면 번호는 소음이다.
          const SHORT = { label: 'Label', title: 'Title', sub: 'Sub' };
          const dup = {};
          lines.forEach(l => { dup[l.kind] = (dup[l.kind] || 0) + 1; });
          return lines.map((l, i) => {
            const nm = SHORT[l.kind] || KIND_LABELS[l.kind] || l.kind;
            const lbl = dup[l.kind] > 1 ? `${nm} ${i + 1}` : nm;
            return `<button class="prop-align-btn${activeIdx === i ? ' active' : ''}" data-line-chip="${i}" style="flex:0 1 auto;min-width:0;font-size:11px;padding:2px 8px;white-space:nowrap;" title="${(l.text || '').replace(/"/g, '&quot;').slice(0, 40) || _fr('(empty line)', '(빈 줄)')}">${lbl}</button>`;
          }).join('');
        })()}
        <button class="prop-align-btn${activeIdx === null ? ' active' : ''}" data-line-chip="all" style="flex:0 1 auto;min-width:0;font-size:11px;padding:2px 8px;white-space:nowrap;" title="${_fr('Expand all lines', '모든 줄을 한꺼번에 펼칩니다')}">${_fr('All', '전체')}</button>
      </div>` : '';

  const linesHTML = chipStrip + lines.map((l, i) => (activeIdx === null || activeIdx === i) ? lineRow(l, i) : '').join('') + `
      <button class="prop-btn" id="bn2-line-add" data-own="content" style="width:100%;">${_fr('+ Add text line', '+ 텍스트 줄 추가')}</button>`;   /* data-own: 줄 «추가» 단추 — 바로 앞 형제(줄 칸)에 글 색 칸이 들어 있어 게이트 색짝 어림이 line+color=Stroke 로 끈다 */

  /* right-panel-unify U5 — 옛 절(Variant · 좌우 바꾸기 · Size · Background · Text Lines · 줄 카드 · Image · Text Align)을 정본 절로.
     좌우 바꾸기 = 배치 구조 → Layout(Text Align 과 같은 절) · 패딩 제외 → Padding · 반경 → Appearance · 배경색 → Fill · 줄(칩·카드·추가)과 이미지 → Content. */
  const _f6 = compTabInScope(block), _fd = _f6 ? { fold: 'open' } : {};   // ⑥ F6-d — 묶음 깃발(COMP_TAB_FAMILY.f6) 켬 = 표준 절 꼴(머리 공용 접기 · Appearance 한 줄 · 부위 색 = Component) · 끔 = 옛 바이트
  renderPanel(block, {
    header: blockHeaderHTML({
      icon: `          <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.3">
            <rect x="1" y="2.5" width="10" height="7" rx="1"/><rect x="2.5" y="4" width="3" height="4"/><line x1="7" y1="5" x2="9.5" y2="5"/><line x1="7" y1="7" x2="9" y2="7"/>
          </svg>`,   // rpqa g4 #35 — 이름표 아이콘(다른 블럭 17판 모두 있음)
      name: d.layerName,
      defaultName: 'Banner',
      crumb: window.getBlockBreadcrumb?.(block) || '',
      id: block.id,
    }),
    sections: [
      sec('kind', `
      <div class="prop-row"><span class="prop-label">${_fr('Variant', '변형')}</span><select class="prop-select" id="bn2-variant">${variantOpts}</select></div>`),
      sec('content', `${linesHTML}
      <div class="prop-row" style="gap:4px;">
        <button class="prop-btn" id="bn2-img-upload" style="flex:1;">${d.imgSrc ? _fr('Replace image', '이미지 교체') : _fr('Add image', '이미지 추가')}</button>
        ${d.imgSrc ? `<button class="prop-btn prop-btn-danger" id="bn2-img-clear" style="flex:1;">${_fr('Remove', '제거')}</button>` : ''}
      </div>
      <div class="prop-align-group" id="bn2-fit-group" style="display:flex;gap:4px;margin-top:4px;">
        <button class="prop-align-btn${(d.imgFit || 'cover') === 'cover' ? ' active' : ''}" data-fit="cover" style="flex:1;font-size:11px;">${_fr('Cover', '꽉 채우기')}</button>
        <button class="prop-align-btn${d.imgFit === 'contain' ? ' active' : ''}" data-fit="contain" style="flex:1;font-size:11px;">${_fr('Contain', '원본 비율')}</button>
      </div>`),
      /* ★표준 Typography(B7) — 열린 줄(칩 scope · 위 lineRow 와 같은 규칙)마다 부품 한 벌 · 접두 bn2-line-<n>-typo.
         줄 크기 칸은 옛 표식 data-line-size-num 을 그대로 단다(옛 spec·배선이 그것으로 찾는다) · 저장 키 fontFamily/fontWeight/size/letterSpacing 무변.
         B/I/S·줄간격·형광펜은 끔 — 렌더러(banner02-block.js)가 줄마다 읽는 글 서식은 이 넷뿐이다. */
      sec('typography', lines.map((l, idx) => (activeIdx === null || activeIdx === idx) ? `
      <span class="prop-field-label">${_escAttr(KIND_LABELS[l.kind] || l.kind)} #${idx + 1}</span>${buildTypographySectionHtml({
        p: `bn2-line-${idx}-typo`, bare: true, omitHidden: true,
        font: l.fontFamily || '', weight: String(l.fontWeight || 400), size: l.size, ls: l.letterSpacing || 0,
        sizeMin: 8, sizeMax: 200,
        showStyleGroup: false, showLineHeight: false, showHighlight: false,
      }).replace(`id="bn2-line-${idx}-typo-size-number"`, `id="bn2-line-${idx}-typo-size-number" data-line-size-num="${idx}"`)}` : '').join('') + `
      <span class="prop-field-label">Text alignment</span>   <!-- ★C8 A(layout_v1.29 · 현빈 13077 · 12601 R8 «글 정렬 = Typography») — Layout 에서 옮김 · id·data-align·배선 무변 -->
      <div class="prop-align-group" id="bn2-align-group">
        ${/* std128 W8 — 손짠 svg 단추 → 공용 alignBtn(text · _helpers.js:344) · data-align 값 그대로 */
          [['left', _fr('Align left', '왼쪽 정렬')], ['center', _fr('Align center', '가운데 정렬')], ['right', _fr('Align right', '오른쪽 정렬')]].map(([k, lab]) => alignBtn('text', k, { label: lab, title: lab, active: (d.align || 'left') === k, attrs: { 'data-align': k } })).join('')}
      </div>`, _fd),
      sec('position', `
      <span class="prop-field-label" title="${_fr('Text box position in the banner — leave empty for the preset default', '글 상자 자리(배너 안) — 비우면 프리셋 기본값')}">Text</span>${positionSectionHTML({ prefix: 'bn2', posEl: null, xy: false, liveXY: { xId: 'bn2-tx', yId: 'bn2-ty', x: d.textXTuned === '1' ? (parseInt(d.textX) || 0) : '', y: d.textYTuned === '1' ? (parseInt(d.textY) || 0) : '' } })}`),   // A9 — 텍스트 X/Y = liveXY 부품(id·키 무변)
      sec('size', `
      ${/* ★표준 Layout L2(현빈 261124 L-4 · 시안 #mkp-layoutstd) — W/H 줄(숫자 칸 id·범위·dataset.bannerW/bannerH 무변) · H «비우면 자동» = 배선에서 placeholder·data-empty="auto"(아래 _bn2HAuto) · 사슬 막힘(H 가 비우면 자동) */
        layoutSizeRowHTML({ prefix: 'bn2', chain: { on: false, blocked: BN2_CHAIN_WHY() },
          w: { id: 'bn2-w', value: parseInt(d.bannerW) || 780, min: 100, max: 1600 },
          h: { id: 'bn2-h', value: d.autoHeight === 'false' ? (parseInt(d.bannerH) || 260) : '', min: 40, max: 1200 } })}
      ${/* A9(지디 261128 · g4#15) — 손짠 «텍스트 X · 폭 · Y» 줄 걷음 · 폭 = 표준 한 칸 · X/Y = Position 절 · id·키 textW/textWTuned 무변 · placeholder = 배선(_bn2Preset) */
        layoutSizeRowHTML({ one: { id: 'bn2-tw', label: 'Text W', value: d.textWTuned === '1' ? (parseInt(d.textW) || 0) : '', min: 20, max: 1600 } })}
      <div class="prop-row" id="bn2-hint-row" style="display:none">
        <span class="prop-hint" id="bn2-hint"></span>
      </div>`),
      sec('special', `
      <div class="prop-row"><button class="prop-btn" id="bn2-swap" style="width:100%;">${_fr('↔ Swap image and text', '↔ 이미지·텍스트 좌우 바꾸기')}</button></div>`, { title: 'Banner' }),   // 탭 이사(지디 갈림 판정 · f4 5d4171189): 좌우 바꾸기 = 블럭만의 손잡이 → Component special:Banner · 단추 꼴·id·배선 그대로(Layout 절 = 이 줄뿐이라 비면 안 그림)
      sec('padding', _bn2CanFullBleed ? layoutPadExcludeClipHTML({ exclude: { id: 'bn2-fullbleed-toggle', checked: _bn2IsFullBleed } }) : ''),   // C8 A(13320) — 공용 체크 줄
      sec('appearance', `
      ${appearanceSectionHTML({ prefix: 'bn2', std366: _f6, op: { value: window.readBlockOpacity?.(block) ?? 100 }, radius: { numberId: 'bn2-radius-num', corners: readCorners(block.dataset, 'radius', block.dataset.radius), value: parseInt(d.radius) || 0, max: 60 } })}   <!-- ★표준 Appearance A2(현빈 261124 · 시안 #mkp-appstd) — 옛 슬라이더 걷음 · 숫자 칸 id·dataset.radius·범위 무변 -->`, { ..._fd, headTools: appearanceHeadToolsHTML({ prefix: 'bn2' }) }),
      sec('fill', fillSectionHTML({ prefix: 'bn2-fill', std: _f6, hiddenWhy: '', hidden: fillHiddenOf(block), on: d.bg !== 'transparent', kind: fillKindOfCss(bgIsGrad ? d.bg : ''), colorHtml: colorFieldHTML({ idPrefix: 'bn2-bg', hex: bgIsGrad ? '#f3f4f6' : (d.bg || '#f3f4f6'), gradientCss: bgIsGrad ? d.bg : '' }) }),
        { headTools: fillHeadToolsHTML({ prefix: 'bn2-fill', std: _f6, on: d.bg !== 'transparent' }) }),   // 표준 Fill F2-2 — 없음 = bg 'transparent'
    ],
  });

  if (window.setRpIdBadge) window.setRpIdBadge(block.id || null);
  // ⚠️renderBanner02 는 배너 내부를 새로 그린다 → 선택 줄 아웃라인 마커도 같이 날아간다.
  //   모든 재렌더 경로가 이 헬퍼를 통과하므로 여기서 한 번만 복구한다.
  const rerender = () => { window.renderBanner02?.(block); _bn2SyncLineMark(block, activeIdx); };
  const commit = () => { window.pushHistory?.(); window.scheduleAutoSave?.(); };

  /* 패딩 제외 (full-bleed) — 프레임과 «같은 규약». 기본 «끔».
     ★켜기는 renderBanner02 안의 applyBlockFullBleed 가 «매 렌더» 다시 씌운다 ⇒ 여기선 표식만 세우고 재렌더.
     ★끄기는 «흔적 지우기»가 먼저다 — 그러지 않으면 calc 폭과 음수마진이 남아 배너가 삐져나간 채 굳는다
       (프레임에서 실제로 났던 회귀. 검사 F4 가 그 왕복을 문다). 자연 폭 복원은 rerender 몫. */
  const fbToggle = propPanel.querySelector('#bn2-fullbleed-toggle');
  fbToggle?.addEventListener('change', e => {
    if (e.target.checked) block.dataset.fullBleed = 'true';
    else { delete block.dataset.fullBleed; clearBlockFullBleed(block); }
    rerender();
    window.pushHistory?.('배너2 패딩 제외');   // push-after(0.9.14 94행) — tests/unit/prop-push-after PA-9
    window.scheduleAutoSave?.();
  });

  // Variant
  propPanel.querySelector('#bn2-variant')?.addEventListener('change', (e) => {   // 115 — 변형 = 라벨 + 드롭다운(키 variant 무변)
    const v = window.BANNER02_VARIANTS?.[e.target.value];
    if (!v) return;
    block.dataset.variant = e.target.value;
    // 기하/크기만 variant로 갱신 (텍스트·이미지 내용 보존)
    // ★사람이 텍스트 박스를 손으로 맞췄으면(textTuned) variant 전환이 그걸 덮지 않는다.
    //   ⑸의 autoHeight 와 같은 규약 — 「사람이 만진 값은 안 덮는다」가 이 패널에서 하나로 유지된다.
    //   되돌리려면 그 입력칸을 «비우면» 된다(빈 값 = 프리셋 복귀).
    const _keep = { textX: block.dataset.textXTuned === '1', textY: block.dataset.textYTuned === '1', textW: block.dataset.textWTuned === '1' };
    ['width:bannerW', 'height:bannerH', 'radius:radius', 'textX:textX', 'textY:textY', 'textW:textW',
     'labelSize:labelSize', 'titleSize:titleSize', 'subSize:subSize', 'gap1:gap1', 'gap2:gap2',
     'imgX:imgX', 'imgY:imgY', 'imgW:imgW', 'imgH:imgH'].forEach(m => {
      const [vk, dk] = m.split(':');
      if (_keep[dk]) return;   // 사람이 «그 칸»을 만졌으면 그 칸만 보존
      if (v[vk] !== undefined) block.dataset[dk] = v[vk];
    });
    rerender(); commit(); showBanner02Properties(block);
  });

  // Size
  // ⚠️힌트 갱신을 여기 따로 부르지 않는다 — rerender → renderBanner02 끝에서 «항상» 지나간다.
  //   (render:false 로 바인딩하는 칸이 생기면 그 칸은 렌더를 안 지나므로 그때 따로 봐야 한다.)
  /* 표준 Layout L2 — W = 부품 배선(input = 바로 · change = 잘라 100~1600 + commit 한 번 · 빈 칸 = 되돌림 · 라벨 끌기 · 옛 bindNum 자리) */
  wireLayoutSection({ commit, w: { numberId: 'bn2-w', min: 100, max: 1600, apply: (v) => { block.dataset.bannerW = String(v); rerender(); }, read: () => parseInt(block.dataset.bannerW) || 780 } });
  /* H «빈 값 = 자동»(옛 그대로 · 배선 = 아래 bindAutoNum) — 부품 칸엔 placeholder 가 없어 여기서 단다(가드: 비지 않은 placeholder = 빈 값 커밋 · N9 선언 data-empty="auto") + 라벨 끌기 */
  const _bn2HAuto = propPanel.querySelector('#bn2-h');
  if (_bn2HAuto) {
    _bn2HAuto.placeholder = String(parseInt(d.bannerH) || 260); _bn2HAuto.dataset.empty = 'auto'; _bn2HAuto.title = _fr('Leave empty to fit content', '비우면 내용에 맞춰 자동');
    wireNumberScrub(document.getElementById('bn2-h-scrub'), _bn2HAuto, { min: 40, max: 1200 });
  }

  /* ★「빈 값 = 자동」 — prop-table 의 «행별 높이»(placeholder="auto" · 비우면 자동복귀)와 같은 관용구.
     값을 넣으면 «사람이 만졌다» 플래그를 세우고, 비우면 플래그를 걷어 프리셋/자동값으로 돌아간다.
     ⇒ 리셋 경로가 새 버튼 없이 생기고, autoHeight 와 textTuned 가 같은 세움/해제 시점을 쓴다. */
  const bindAutoNum = (id, dk, flagKey, flagOnValue, presetKey = null) => {
    const el = propPanel.querySelector('#' + id);
    el?.addEventListener('change', () => {
      const v = parseInt(el.value, 10);
      if (!Number.isFinite(v) || el.value.trim() === '') {
        delete block.dataset[flagKey];          // 자동으로 복귀
        el.value = '';
        // ⚠️bannerH 는 렌더가 «자동 계산»으로 되돌려주지만, textX/Y/W 는 자동 계산이 없다.
        //   플래그만 걷으면 값이 그대로 남아 「비웠는데 안 돌아온다」가 된다 → variant 프리셋 값으로 되돌린다.
        if (presetKey) {
          const pv = window.BANNER02_VARIANTS?.[block.dataset.variant]?.[presetKey];
          if (pv !== undefined) block.dataset[dk] = String(pv);
        }
      } else {
        block.dataset[dk] = String(v);
        block.dataset[flagKey] = flagOnValue;   // 수동 고정
      }
      rerender(); commit();
      /* ★패널 재생성이 포커스를 삼키면 숫자칸에서 ↑ 연타가 «한 번»으로 끝난다
         (H 칸 실측: 220번 눌러 +1). 재생성은 그대로 두고 포커스·캐럿만 되돌린다. */
      _bn2KeepFocus(() => showBanner02Properties(block));
    });
  };
  bindAutoNum('bn2-h',  'bannerH', 'autoHeight', 'false');
  // ⚠️플래그는 «필드별»이다 — 하나로 묶으면 한 칸을 비웠을 때 옆 칸까지 「자동」으로 표시되는데
  //   값은 안 돌아가서 「비웠는데 안 돌아온다」가 된다(QA BUG-5). 「빈 값=자동」은 칸마다 온전해야 한다.
  /* A9 — 부품 칸엔 placeholder·범위가 없어 여기서 단다(H 칸 _bn2HAuto 와 같은 길) · 폭 칸 = 라벨 끌기 · rpqa g4#34 title 첫머리 = 흐린 까닭(g3#7 «Fill — » 꼴) */
  [['bn2-tx', 'textX', 0, 1600], ['bn2-ty', 'textY', 0, 1200], ['bn2-tw', 'textW', 20, 1600]].forEach(([id, k, min, max]) => {
    const el = propPanel.querySelector('#' + id); if (!el) return;
    Object.assign(el, { placeholder: String(parseInt(d[k]) || 0), title: _fr("Preset default — a dimmed number hasn't been changed · enter a value to set it · clear it to go back to the preset", '프리셋 기본값 — 흐린 숫자 = 아직 안 고친 값 · 넣으면 고정 · 비우면 다시 프리셋'), min: String(min), max: String(max) }); el.dataset.empty = 'auto';
  });
  wireNumberScrub(document.getElementById('bn2-tw-scrub'), propPanel.querySelector('#bn2-tw'), { min: 20, max: 1600 });
  bindAutoNum('bn2-tx', 'textX',   'textXTuned', '1', 'textX');
  bindAutoNum('bn2-ty', 'textY',   'textYTuned', '1', 'textY');
  bindAutoNum('bn2-tw', 'textW',   'textWTuned', '1', 'textW');

  /* ⑸ 힌트는 «패널을 여는 지금»도 한 번 재야 한다 — 저장본을 다시 열었을 때처럼
     렌더를 거치지 않고 패널만 다시 그리는 길이 있다. (재계산 본체는 모듈 위 _bn2RefreshHint) */
  _bn2HintBlock = block;
  _bn2RefreshHint(block);

  // Background color/gradient
  wireColorField('bn2-bg', {
    gradientValue: block.dataset.bg,   // T-059 2라운드: 재오픈 시드를 부수효과(bindGradientLinePicker)에 기대지 않는다 + Solid 복귀 = 첫 스탑
    onApply: (c) => { block.dataset.bg = c; rerender(); window.scheduleAutoSave?.(); setFillKindName(document.getElementById('bn2-bg-hex'), 'solid'); },
    onGradient: (css, c) => {
      block.dataset.bg = css; rerender(); window.scheduleAutoSave?.(); if (c) commit();
      setFillKindName(document.getElementById('bn2-bg-hex'), fillKindOfCss(css));
      if (!_applyingExternal) window.showGradientLine?.(block); // 모달 편집 → 캔버스 핸들 각도 재배치
    },
    onCommit: commit,
  });

  /* 표준 Fill F2-2 — − = 'transparent' · ＋ = 지난 색 · 없으면 #F3F4F6(블럭 기본) */
  wireFillSection({ prefix: 'bn2-fill', adapter: {
    hide: (on) => { setFillHiddenKey(block, on); rerender(); if (on) window.hideGradientLine?.(block); else window.showGradientLine?.(block); window.scheduleAutoSave?.(); },   // 감사 ② — 옛 − 가 걷던 캔버스 그라데이션 손잡이 = 숨김도 걷음 · 되살림 = 패널 열 때와 같이 다시 보임   // F6-2 숨김 — 키만 바꾸고 다시 그림(렌더러가 키를 보고 칠 안 함)
    none: () => { fillLast.set(block.id, block.dataset.bg); block.dataset.bg = 'transparent'; window.hideGradientLine?.(block); rerender(); window.scheduleAutoSave?.(); showBanner02Properties(block, activeIdx); },
    add: () => { block.dataset.bg = fillLast.get(block.id, '#f3f4f6'); rerender(); window.scheduleAutoSave?.(); showBanner02Properties(block, activeIdx); },
    commit } });

  // Radius — 표준 Appearance A2(슬라이더 걷음 · 숫자 칸 + 라벨 끌기)
  wireAppearanceSection({ radius: { numberId: 'bn2-radius-num', corners: { read: () => readCorners(block.dataset, 'radius', block.dataset.radius), apply: (a) => { const w = readCorners(block.dataset, 'radius'); writeCorners(block.dataset, 'radius', a); if (cornersRedraw(w, a)) rerender(); } }, max: 60, apply: (v) => { block.dataset.radius = v; rerender(); }, commit },
    op: { numberId: 'bn2-opacity', apply: (v) => window.setBlockOpacity?.(block, v), commit } });   // A4 Opacity — 계약(갈래 E) 없으면 그리기 0

  // 가변 lines — 각 줄 핸들러 바인딩
  const mutLines = (mutator) => {
    const cur = window._bn2Lines.read(block);
    mutator(cur);
    window._bn2Lines.write(block, cur);
    rerender();
  };
  lines.forEach((line, idx) => {
    const kindSel = propPanel.querySelector(`[data-line-kind="${idx}"]`);
    kindSel?.addEventListener('change', () => {
      mutLines(arr => { if (arr[idx]) arr[idx].kind = kindSel.value; });
      commit();
    });
    /* ★문구 입력칸(textarea)은 걷어냈다 — 캔버스에서 더블클릭으로 «이미» 편집된다
     *   (banner02-block.js:149 contenteditable · :156 백스페이스 줄 삭제).
     *   ⛔배선도 같이 지운다: 마크업만 빼고 리스너를 남기면 «아무 데도 안 닿는 죽은 배선»이 되고,
     *     다음 사람이 「여기서 텍스트를 고칠 수 있나 보다」로 읽는다.
     *   전수 확인: data-line-text 를 쓰는 다른 경로 0건(laurel 의 .lrl-line-text 는 별개 클래스).
     *   ※laurel 도 같은 길을 먼저 갔다 — laurel-block.js:234 「우측 입력으로만 수정은 다른 컴포넌트와 불일치」 */

    const sn = propPanel.querySelector(`[data-line-size-num="${idx}"]`);
    const setSize = v => {
      v = Math.max(8, Math.min(200, parseInt(v) || 16));
      mutLines(arr => { if (arr[idx]) arr[idx].size = v; });
      if (sn) sn.value = v;
    };
    sn?.addEventListener('input',  () => setSize(sn.value));
    sn?.addEventListener('change', commit);   // std128 W8 — 줄 크기 슬라이더 걷음(숫자 칸 data-line-size-num 그대로)

    const gn = propPanel.querySelector(`[data-line-gap="${idx}"]`);
    gn?.addEventListener('change', () => {
      const v = Math.max(0, Math.min(400, parseInt(gn.value) || 0));
      mutLines(arr => { if (arr[idx]) arr[idx].gapTop = v; });
      commit();
    });

    // 글꼴·굵기·자간 — 표준 Typography 칸(B7) · 키·범위 옛 그대로
    const tp = `bn2-line-${idx}-typo`;   // 칩으로 안 연 줄은 칸이 없다 ⇒ 고르개는 있을 때만(위젯이 빈 칸에 걸면 던진다)
    if (propPanel.querySelector(`#${tp}-font-trigger`)) wireFontPicker({ root: propPanel, p: tp, getCurrent: () => window._bn2Lines.read(block)[idx]?.fontFamily || '',
      onPick: (raw) => { mutLines(arr => { if (arr[idx]) arr[idx].fontFamily = raw; }); commit(); } });
    const wSel = propPanel.querySelector(`#${tp}-font-weight`);
    wSel?.addEventListener('change', () => {
      const v = Math.max(100, Math.min(900, parseInt(wSel.value) || 400));
      mutLines(arr => { if (arr[idx]) arr[idx].fontWeight = v; });
      commit();
    });
    const lsn = propPanel.querySelector(`#${tp}-ls-number`);
    lsn?.addEventListener('change', () => {
      const v = Math.max(-20, Math.min(50, parseFloat(lsn.value) || 0));
      mutLines(arr => { if (arr[idx]) arr[idx].letterSpacing = v; });
      commit();
    });

    wireColorField('bn2-line-' + idx + '-col', {
      onApply: (c) => mutLines(arr => { if (arr[idx]) arr[idx].color = c; }),
      onCommit: commit,
    });

    const rm = propPanel.querySelector(`[data-line-remove="${idx}"]`);
    rm?.addEventListener('click', () => {
      if (lines.length <= 1) return;
      mutLines(arr => arr.splice(idx, 1));
      commit();
      // 삭제된 줄이 보고 있던 줄이면 한 칸 앞으로 — 범위 보정은 렌더 진입부가 한 번 더 한다.
      showBanner02Properties(block, activeIdx === null ? null : Math.max(0, idx - 1)); // 인덱스 변경되니 패널 재생성
    });
  });

  // ⑴⑵ 요약 줄 클릭 → 편집칸 펼침/접힘 (빈 줄은 항상 펼침이라 접어도 다시 열린다 — 의도)
  //   ★상태 = 공용 discSecToggle(블록 id 별 · ⌘Z 교체에도 유지). 다시 그려서 연다(빈 줄 «항상 펼침» 규칙이 렌더 진입부 한 곳에 산다).
  propPanel.querySelectorAll('[id^="bn2-line-head-"]').forEach(el => {
    const i = parseInt(el.id.slice('bn2-line-head-'.length), 10);
    const flip = () => { discSecToggle(block, `bn2-line-${i}`); showBanner02Properties(block); };
    el.addEventListener('click', flip);
    el.addEventListener('keydown', e => { if (e.target === el && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); flip(); } });
  });

  // ⑧ 줄 선택 칩
  propPanel.querySelectorAll('[data-line-chip]').forEach(chip => {
    chip.addEventListener('click', () => {
      const v = chip.dataset.lineChip;
      showBanner02Properties(block, v === 'all' ? null : parseInt(v, 10));
    });
  });

  // 줄 추가 버튼
  propPanel.querySelector('#bn2-line-add')?.addEventListener('click', () => {
    expandSection('content');   // 새 항목은 Content 절에 생긴다 — 접혀 있으면 펼쳐 보인다(U5 · 틀 expandSection)
    const v = window.BANNER02_VARIANTS?.[block.dataset.variant] || window.BANNER02_VARIANTS?.frame_8 || {};
    /* ★두 라운드가 «같은 줄»을 서로 다른 이유로 고쳤다 — 둘 다 필요해서 합쳤다(2026-09-21 합치기).
       ⑴ ul-placeholder: 기본문구를 «여기서 짓지 않는다» — banner02-block.js 의 정본
          (BANNER02_NEW_LINE_TEXT → window._bn2Lines.newLineText)을 읽어 쓴다. 리터럴을 두면
          banner02-block.js 의 「이게 안내문구인가」 판정이 그 줄을 못 알아봐서, 추가한 줄만
          더블클릭해도 전체선택이 안 되고 「강아지 간식새 줄」로 이어붙는다(실측 버그).
       ⑵ ul-exportvisual: 그 줄에 placeholder:true 표시를 «단다» — 표시가 없으면 줄만 추가하고
          안 쓴 배너의 내보낸 PNG 에 안내문구가 그대로 찍힌다(EVAL low).
       ⇒ 한쪽만 취하면 다른 쪽 결함이 되살아난다. 정본 글자 + 표시를 «같이» 준다.
       ★_normLine 은 placeholder 를 «만들지 않고 받기만» 한다(banner02-block.js) — 그래서 여기서
         줘야 한다. 글자를 실제로 쓰면 그때 표시가 떨어진다(input/blur 규약). */
    mutLines(arr => arr.push(window._bn2Lines.normalize({
      kind: 'sub', text: window._bn2Lines.newLineText, size: v.subSize || 16,
      color: '#000000', gapTop: v.gap2 || 10, placeholder: true,
    })));
    commit();
    // 새로 추가한 줄을 바로 펼쳐준다(전체 보기 중이면 전체 유지).
    showBanner02Properties(block, activeIdx === null ? null : (window._bn2Lines.read(block).length - 1));
  });

  // Image upload/clear/fit
  propPanel.querySelector('#bn2-img-upload')?.addEventListener('click', () => {
    const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*';
    inp.onchange = () => {
      const f = inp.files?.[0]; if (!f) return;
      const r = new FileReader();
      r.onload = async () => { /* BIG-IMAGE-INSERT-RENDERER-OOM-01 — data URL 이면 표본마다 그림이 실린다. 칸 입구와 같은 몸통 · 저장 실패면 data URL. */
        const src = await window.grdAssetSrcFor(block, r.result); if (!src) return;
        block.dataset.imgSrc = src; rerender(); commit(); showBanner02Properties(block); };
      r.readAsDataURL(f);
    };
    inp.click();
  });
  propPanel.querySelector('#bn2-img-clear')?.addEventListener('click', () => {
    block.dataset.imgSrc = ''; rerender(); commit(); showBanner02Properties(block);
  });
  propPanel.querySelectorAll('#bn2-fit-group [data-fit]').forEach(btn => {
    btn.addEventListener('click', () => { block.dataset.imgFit = btn.dataset.fit; rerender(); commit(); showBanner02Properties(block); });
  });

  // 이미지·텍스트 좌우 바꾸기 — 가로 위치를 배너 중심 기준으로 미러링 (구버전 배너 _swapBannerChildren과 동일 개념)
  propPanel.querySelector('#bn2-swap')?.addEventListener('click', () => {
    const W = parseInt(block.dataset.bannerW) || 780;
    const tX = parseInt(block.dataset.textX) || 0, tW = parseInt(block.dataset.textW) || 0;
    const iX = parseInt(block.dataset.imgX) || 0,  iW = parseInt(block.dataset.imgW) || 0;
    block.dataset.textX = Math.round(W - (tX + tW));
    block.dataset.imgX  = Math.round(W - (iX + iW));
    rerender(); commit();
    showBanner02Properties(block);   // 좌우가 바뀌면 겹침 판정도 바뀐다 — 힌트 재계산(QA BUG-4)
  });

  // Align
  propPanel.querySelectorAll('#bn2-align-group [data-align]').forEach(btn => {
    btn.addEventListener('click', () => { block.dataset.align = btn.dataset.align; rerender(); commit(); showBanner02Properties(block); });
  });

  // 선택 시 배경이 그라데이션이면 캔버스 위 그라데이션 라인 표시 (gradient가 아니면 overlay가 no-op)
  window.showGradientLine?.(block);
  // 0918 canvasgrad: 캔버스 바 ↔ 피커 스탑 양방향 배선 + 재오픈 시드(dataset.cpGradient)
  window.bindGradientLinePicker?.(block, document.getElementById('bn2-bg-color'));
}

// 캔버스에서 그라데이션 라인을 드래그하면(source==='canvas') 모달 피커 스와치만 동기화.
// bg 쓰기/재렌더는 overlay→gradient-model.set()이 이미 처리하므로 여기서 중복 적용하지 않는다(루프 방지).
let _applyingExternal = false;
document.addEventListener('gradient-line:change', (e) => {
  if (e.detail?.source !== 'canvas') return;
  const block = e.target?.closest?.('.banner02-block');
  if (!block || !e.detail?.css) return;
  _applyingExternal = true;
  const sw = document.getElementById('bn2-bg-color')?.closest('.prop-color-swatch');
  if (sw) sw.style.background = e.detail.css; // 모달이 열려 있으면 스와치 미리보기 갱신
  _applyingExternal = false;
});

window.showBanner02Properties = showBanner02Properties;

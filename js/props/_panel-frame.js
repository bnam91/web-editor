/* _panel-frame.js — 우측 속성 패널의 «틀» 한 벌. (right-panel-unify U0, 2026-11-13)
 *
 * ★블록 패널은 패널 전체를 글자로 짜 맞추지 않는다 — 절을 sec() 로 등록하고 renderPanel() 이 그린다:
 *     renderPanel(block, { header: blockHeaderHTML({...}), sections: [ sec('size', html), sec('fill', html), … ] })
 *   ⇒ 빈 html 절은 버리고(단 headTools 가 있으면 머리만 그린다) · _section-spec.js SECTION_ORDER 로 줄 세우고(special 은 선언순) · 같은 key 두 번이면 throw ·
 *     절 머리 = 제목 글자만(쉐브론·클릭 접기 없음 — 패널 재설계 1차 · 현빈 확정 · Figma UI3 절은 안 접힌다).
 *     머리 = role="heading" aria-level="3" — 패널엔 heading 이 하나도 없다(grep 0) · 블록 이름표(prop-block-label)를 패널 제목(2단)으로 보고 절은 그 아래(3단).
 *     절 «안» 하위 접기(_helpers.js disclosureSectionHtml 3인자 · discSecOpen)는 그대로다.
 * ★renderPanel 은 동기다 — 호출 뒤 getElementById 배선 코드는 그대로 돈다(절 «안» 마크업·id·핸들러는 한 글자도 안 바뀐다).
 * ★옛 접기 기억(localStorage 'gd-panel-collapsed')은 더 읽지 않는다 — 남은 키가 절을 숨기면 열 길이 없다.
 * ⛔이 파일에는 색·px 리터럴 0 — 모양은 css/editor-props.css 「패널 절」 블록(var(--ui-*))만 (check-design-tokens.sh 하드게이트).
 */
import { propPanel } from '../globals.js';
import { escHtml, foldToggleHTML, wireFolds } from './_helpers.js';
import { SECTION_ORDER, SECTION_TITLE, isValidSectionTitle, sectionOrderFor, sectionRank } from './_section-spec.js';

/** 절 하나 등록. title 은 special 에 필수, 그 밖엔 SECTION_TITLE 기본(주면 같은 영어 Title Case 규칙으로 검사). */
/* 표준 «Selection Colors» 절 몸(공용 S14 · RPQA-G1-BUBBLE-01 · 탑 판정) — 블럭 고유 글 부위 색(여럿) = Fill 밖 이 절
 *   (지디 A11 선례 = Figma Selection colors · A1 «글자색은 Fill 아님» · Typography 는 글 하나의 색) · 칸 = 부르는 쪽이 쓰던 색 칸 그대로(id·배선·저장 무변)
 *   data-own = 판정기가 색 칸을 fill 로 읽지 않게(_section-spec.js 명시 덮어쓰기) · 쓰는 곳: prop-chat · prop-simple-card · 다음 = asks A11 인포카드 */
/** rows = [{ label, html, title? }] → 절 몸 HTML. 부르는 쪽이 sec('selection', …) 로 감싼다 · 빈 rows = '' (절 안 그림). */
/* 표준 꼴 갈래 자리(409 ⑩ⓐ · 지디) — 부르는 쪽이 { std: true } 를 넘긴 부품만 뿌리에 data-std-form 표(참 true 만) · 새 동작 0 · ③·④ 고침이 이 표 위에 얹는다 */
const _frameStdMark = (std) => (std === true ? ' data-std-form=""' : '');
/* own = 판정기 명시 절(기본 'selection' = 옛 바이트) — f6 가 절을 블럭 전용 special 로 옮긴 부름 자리만 'special:<제목>'(F6-b dd036621f · F6-c f1a8fa4be · F6-d cb3cdca50 · 13590 · 지디 G1 (가)) · 앱 실행 길에서 data-own 읽는 곳 = Layout Guide css 하나뿐(화면 0) */
export function selectionColorsSectionHTML(rows, { wrapStyle = '', std, own = 'selection' } = {}) {
  if (!rows.length) return '';
  return `<div data-own="${own}"${_frameStdMark(std)}${wrapStyle ? ` style="${wrapStyle}"` : ''}>${rows.map(({ label, html, title }) => `
      <div class="prop-color-row"${title ? ` title="${escHtml(title)}"` : ''}>
        <span class="prop-label">${escHtml(label)}</span>
        ${html}
      </div>`).join('')}</div>`;
}

export function sec(key, html, { title, headTools = '', id, std, fold, tab } = {}) {   // fold = 'open' | 'closed'(366 ⑯ 공용 접기 · 옵트인 · 안 넘기면 옛 바이트) · tab = 'design' → special 절인데 Design 탭 몫(data-sec-tab · 제목 글로 안 가름)
  if (!SECTION_ORDER.includes(key)) throw new Error(`[panel-frame] 모르는 절 key: ${key}`);
  const t = title ?? SECTION_TITLE[key];
  if (key === 'special' && !title) throw new Error('[panel-frame] special 절은 title 이 필수다');
  if (!isValidSectionTitle(t)) throw new Error(`[panel-frame] 절 제목 규칙 위반(영어 Title Case/약어 1~2단어 · 한글/괄호/기호 없음): ${t}`);
  html = html ?? '';
  return { key, html, title: t, headTools, id, std: std === true, ...(fold === 'open' || fold === 'closed' ? { fold } : {}), ...(tab === 'design' ? { tab } : {}) };
}

/* ── 시안 v10(현빈 GO 261120 «다 넣어 시안대로») — 머리 둘을 줄인다 ───────────────────────────────
 *  Q2 Type 띠: kind 절은 머리 없이 블록 이름표 바로 아래 띠(이름표 상자 안). data-sec="kind" · id · 몸 id 는 그대로(배선·시험이 #id 로 잰다).
 *  Q1 Layout 묶음: size · layout · padding 은 머리 «Layout» 하나 아래 몸 여럿(패널 순서 그대로). 몸마다 data-sec(key) · 옛 몸 id 그대로.
 *    작은 제목 «Size» · «Padding» 은 둘 이상 묶일 때만 · layout 몸은 작은 제목 없음(시안 v10 실측 — PLAN «시안 v10 실측표»).
 *    표준 Layout 부품 몸(data-part="layout")은 작은 제목 대신 부품 안 작은 라벨 줄(PLAN-appearance-layout-std-261124 §7-2 · L1).
 *  key · SECTION_ORDER · OWNERSHIP 은 안 바뀐다 — 게이트(tests/dom/_panel-sections.js)는 묶음 안 몸을 절 하나로 읽는다. */
export const LAYOUT_GROUP = Object.freeze(['size', 'layout', 'padding']);
const GROUP_SUB = Object.freeze({ size: 'Size' });   // S1(DESIGN-LABEL-WORDS-UNIFY-01 · 지디 261212): Padding 라벨 혼자 줄 걷음 · 칸 둘(가로·세로 아이콘 칸) 그대로
/* 표준 Layout 부품(_layout-section.js · L1)을 쓰는 몸은 FigCraft 작은 라벨 줄(Width | Height · Padding · Gap)을 제 안에 갖는다 → 작은 제목을 또 안 단다(몸 id·key 무변 · 옛 몸은 그대로) */
const _ownsLabels = (html) => String(html).includes('data-part="layout"');

/** 절 목록 → 패널 HTML(순수 함수 — 유닛 시험이 이걸 본다). */
export function buildPanelHTML({ header = '', sections = [], panel = '' } = {}) {   // panel = _section-spec SECTION_ORDER_EXCEPT 의 이름(없으면 전역 순서)
  sections = sections.filter((s) => s && typeof s === 'object');   // 0.9.13 현빈QA ⑰ — `조건 ? panelSec(…) : ''` 의 빈 칸('' · null)은 절이 아니다(옛: String(undefined) 가 거름을 지나 «undefined» 절을 그림)
  const order = sectionOrderFor(panel);
  const seen = new Set();
  for (const s of sections) {
    const k = s.key === 'special' ? `special:${s.title}` : s.key;
    if (seen.has(k)) throw new Error(`[panel-frame] 같은 절을 두 번 선언했다: ${k}`);
    seen.add(k);
  }
  let nSpecial = 0;
  const ord = order === SECTION_ORDER ? '' : ` data-order="${panel}"`;
  const list = sections
    .map((s, i) => ({ s, i }))
    .filter(({ s }) => String(s.html).trim() !== '' || String(s.headTools ?? '').trim() !== '')   // 몸이 비어도 머리 손잡이(예: Effects 추가 목록)가 있으면 그린다
    .sort((a, b) => sectionRank(order, a.s.key, a.s.title) - sectionRank(order, b.s.key, b.s.title) || a.i - b.i)
    .map(({ s }) => ({ ...s, id: s.id || (s.key === 'special' ? `psec-special-${nSpecial++}` : `psec-${s.key}`),
      stKey: s.key === 'special' ? `special:${s.title}` : s.key }));
  const head = (id, title, tools) => `
      <div class="prop-section-title-row prop-sec-head">
      <div class="prop-section-title" id="${id}-head" role="heading" aria-level="3"><span class="prop-sec-title-text">${title}</span></div>${tools}
      </div>`;
  const kind = list.find((s) => s.key === 'kind');
  const band = kind ? `
      <div class="prop-section prop-kind-band" data-sec="kind" data-sec-state="kind" data-title="${kind.title}"${ord} id="${kind.id}">
      <div class="prop-sec-body" id="${kind.id}-body">${kind.html}
      </div>${kind.headTools ? `<div class="prop-kind-band-tools">${kind.headTools}</div>` : ''}
      </div>` : '';
  const group = list.filter((s) => LAYOUT_GROUP.includes(s.key));
  const out = [];
  for (const s of list) {
    if (s.key === 'kind') continue;
    if (LAYOUT_GROUP.includes(s.key)) {
      if (s !== group[0]) continue;
      const multi = group.length > 1;
      const gFold = group.find((g) => g.fold)?.fold;   // 366 ⑯ — 묶음 머리 하나 = 접기 하나(몸 여럿을 같이)
      /* 겉 = 머리 하나(data-sec 없음 · data-sec-group) · 몸 = 옛 절 그대로의 .prop-section[data-sec](id · 몸 id · data-sec-state) — closest('.prop-section[data-sec]') 이 key 를 그대로 준다 */
      out.push(`
    <div class="prop-section prop-sec-group" data-sec-group="${group.map((g) => g.key).join(' ')}"${ord} id="${s.id}-group">${head(s.id, SECTION_TITLE.layout, group.map((g) => g.headTools).join('') + (gFold ? foldToggleHTML({ forId: `${s.id}-group`, title: SECTION_TITLE.layout, open: gFold === 'open' }) : ''))}${group.map((g) => `
      <div class="prop-section prop-sec-part" data-sec="${g.key}" data-sec-state="${g.stKey}" data-title="${g.title}"${_frameStdMark(g.std)}${ord} id="${g.id}"${gFold === 'closed' ? ' hidden' : ''}>${multi && GROUP_SUB[g.key] && !_ownsLabels(g.html) ? `
      <div class="prop-sec-sub-row"><span class="prop-field-label prop-sec-sub">${GROUP_SUB[g.key]}</span></div>` : ''}
      <div class="prop-sec-body" id="${g.id}-body">${g.html}
      </div>
      </div>`).join('')}
    </div>`);
      continue;
    }
    out.push(`
    <div class="prop-section" data-sec="${s.key}" data-sec-state="${s.stKey}"${s.tab ? ` data-sec-tab="${s.tab}"` : ''}${_frameStdMark(s.std)}${ord} id="${s.id}">${head(s.id, s.title, s.headTools + (s.fold ? foldToggleHTML({ forId: s.id, title: s.title, open: s.fold === 'open' }) : ''))}
      <div class="prop-sec-body" id="${s.id}-body"${s.fold === 'closed' ? ' hidden' : ''}>${s.html}
      </div>
    </div>`);
  }
  return (header || band ? `
    <div class="prop-section">
${header}${band}
    </div>` : '') + out.join('');
}

/** «절을 연다» 문(부르는 곳 15곳 · effects-registry window 다리) — ★366 ⑯ 접기가 생긴 뒤 뜻 생김: 그 절(또는 그 절이 든 Layout 묶음)이 접혀 있으면 편다
 *  · 토글을 누른 것과 같음(블럭 기억 Map 도 펼침 · 저장 0) · 펼친 절·접기 없는 절·없는 키 = 아무 일 없음 */
export function expandSection(key) {
  if (!key || typeof document === 'undefined') return;
  for (const btn of document.querySelectorAll('[data-fold-for]')) {
    if (btn.getAttribute('aria-expanded') === 'true') continue;
    const box = document.getElementById(btn.dataset.foldFor);
    if (box && (box.dataset.sec === key || box.querySelector(`[data-sec="${key}"]`) || box.matches(`[data-std-has~="${key}"]`) || box.querySelector(`[data-std-has~="${key}"]`))) btn.click();   /* data-std-has = dstd 가 보관함으로 옮긴 합친 절 키(깃발 끔 = 속성 0) */
  }
}
if (typeof window !== 'undefined') window.expandPanelSection = expandSection;

/** 패널을 그린다 — 동기. block 은 지금 그리는 대상(배선 코드가 이어서 쓴다 · 틀은 아직 안 읽는다). */
/* 패널 그리기 세대 — 비동기 렌더러(showSectionProperties 의 await)가 «기다리는 사이 다른 패널이 그려졌나»를 잰다(U6 R9). */
let _renderGen = 0;
export const panelRenderGen = () => _renderGen;
/* ★366 P·L(현빈 12581 · 지디 · 탑 판정 ⑯) — 범위 패널만(옵트인 · 범위 밖 = 옛 바이트): Position 절 = 처음 접힘(position_v1.3) · Layout 묶음 = 머리 끝 접기 · 처음 펼침(layout_v1.20)
 *  범위 = COMP_TAB_SCOPE 26(compTabInScope) — 갈래 끝 넷(23 선 · 24 화살표 · 34 간격 · 72 다중 선택)은 다음 커밋 · 이미 fold 를 넘긴 절은 그대로 */
const STD_FOLD_366 = { position: 'open',   /* C7 v1.6(13259) 처음 펼침 */ size: 'open', layout: 'open', padding: 'open' };
/* Layout 묶음 접기가 «없는» 블럭 = 56 조커뿐(Layout 절 = ③ 몫) — 14~19 에셋·26 다각형·69 벡터는 접기 켬(8910 layout_v1.27~ · 현빈 12383·12385 «모든 절에 엔드슬롯 토글» · STD-VS-APP-13684 12행 · 옛 58224a7 덤프 근거 걷음) */
const LAYOUT_FOLD_SKIP = '.joker-block';
const _withStdFolds = (sections, block) => {
  const noLay = !!block?.matches?.(LAYOUT_FOLD_SKIP);
  return sections.map((s) => (s && typeof s === 'object' && !s.fold && STD_FOLD_366[s.key] && !(noLay && s.key !== 'position') ? { ...s, fold: STD_FOLD_366[s.key] } : s));
};
/* U403 A2 — dstd 표준 Position 절(data-std-doc) 머리 끝 = 카탈로그 section-position@main [align-target][ial][fold] · 깃발 끔(표준 절 0) = 손 0.
 *  담는 블럭(자식 토글 있는 정렬 상자)만 = 정렬 줄 끝 «자식» 토글(_helpers _alignTargetEndHTML)을 머리로 옮김 — 누름은 overlay-float.js 위임([data-align-target-v]) 그대로 · 눌림 칠 = 상자에 자식 줄이 보이나.
 *  그 밖 블럭 = 토글 안 그림(꺼진 칸 0 · 지디) · 사슬(Also align text)은 줄 끝에 그대로. */
function _posHeadAlignTarget(panel) {
  const sec = panel.querySelector('.prop-section[data-sec="position"][data-std-doc]'), head = sec?.querySelector(':scope > .prop-sec-head');
  const title = head?.querySelector(':scope > .prop-section-title');
  const box = panel.querySelector('[data-align-target-box]'), g = box?.querySelector('[data-align-target]'), btn = g?.querySelector('[data-align-target-v]');
  if (!title || !btn || head.querySelector(':scope > [data-align-target]')) return;
  box.querySelector(':scope > template')?.content.querySelectorAll('[data-align-target]').forEach((x) => x.remove());
  const paint = () => { const on = !!box.querySelector(':scope > [data-float-align-row="child"]'); btn.classList.toggle('active', on); btn.setAttribute('aria-pressed', String(on)); };
  btn.addEventListener('click', () => setTimeout(paint, 0));
  title.after(g);
}
/* U403 A3 — dstd 표준 Appearance 절 머리 끝 = 카탈로그 section-appearance@main [app-eye][fold] · 접기를 안 넘긴 블럭(29·37·55 그리드 · 59~66·73 스티커)에 공용 접기(처음 펼침) · 깃발 끔 = 손 0 */
/* U403 A1 — dstd 표준 Templates 절(지디 판: 머리 끝 = 절 접기 · 폼 늘 펼침) · 새 폴더 이름 칸 = 늘 보임(꺼진 칸 0 · 글 넣으면 폴더 고르개가 New folder… 로) · 깃발 끔 = 손 0 */
function _tplHeadFold(panel) {
  const sec = panel.querySelector('.prop-section[data-sec="template"][data-std-doc]'), head = sec?.querySelector(':scope > .prop-sec-head');
  if (!head || !sec.id) return;
  const form = sec.querySelector('#blk-tpl-form'), folder = sec.querySelector('#blk-tpl-folder'), fnew = sec.querySelector('#blk-tpl-folder-new');
  if (form) form.hidden = false;
  if (fnew && folder && !fnew.dataset.stdOpen) { fnew.dataset.stdOpen = ''; fnew.style.display = 'block';
    fnew.addEventListener('input', () => { if (fnew.value.trim()) folder.value = '__new__'; });
    folder.addEventListener('change', () => { if (folder.value !== '__new__') fnew.value = ''; }); }
  if (!head.querySelector(':scope > [data-fold-for]')) head.insertAdjacentHTML('beforeend', foldToggleHTML({ forId: sec.id, title: sec.dataset.title || SECTION_TITLE.template, open: true }));
}
function _appHeadFold(panel) {
  const sec = panel.querySelector('.prop-section[data-sec="appearance"][data-std-doc]'), head = sec?.querySelector(':scope > .prop-sec-head');
  if (!head || !sec.id || head.querySelector(':scope > [data-fold-for]')) return;
  head.insertAdjacentHTML('beforeend', foldToggleHTML({ forId: sec.id, title: sec.dataset.title || SECTION_TITLE.appearance, open: true }));
}
/* U403 Component 머리 — dstd 가 돈 패널(data-std-doc 있음)만 · 문서 section-component-NN@main 머리 = [제목 … fold]:
 *  ① Component 절(content · kind · special:* · Design 탭 몫 빼고) 머리에 접기 없으면 공용 접기(처음 펼침)
 *  ② kind 띠(머리 없음 · 끝 단추만 .prop-kind-band-tools) = 그 줄을 맨 위 표준 머리로(제목 + 단추 + 접기) — 띠 class·자리는 그대로(Design 보기 숨김 css) */
function _compHeadFolds(panel) {
  if (!panel.querySelector('[data-std-doc]')) return;
  panel.querySelectorAll(':scope > .prop-section:is([data-sec-state="content"], [data-sec-state="kind"], [data-sec-state^="special:"]):not([data-sec-tab="design"])').forEach((sec) => {
    const head = sec.querySelector(':scope > .prop-sec-head');
    if (!head || !sec.id || head.querySelector(':scope > [data-fold-for]')) return;
    head.insertAdjacentHTML('beforeend', foldToggleHTML({ forId: sec.id, title: head.querySelector('.prop-sec-title-text')?.textContent || '', open: true }));
  });
  const band = panel.querySelector('.prop-kind-band'), title = band?.dataset.title;
  if (!band?.id || !title || band.querySelector(':scope > .prop-sec-head')) return;
  let row = band.querySelector(':scope > .prop-kind-band-tools');
  if (!row) { row = document.createElement('div'); row.className = 'prop-kind-band-tools'; }
  row.classList.add('prop-section-title-row', 'prop-sec-head');
  row.style.justifyContent = 'space-between'; row.style.marginTop = '0';
  row.insertAdjacentHTML('afterbegin', `<div class="prop-section-title" id="${band.id}-head" role="heading" aria-level="3"><span class="prop-sec-title-text">${escHtml(title)}</span></div>`);
  row.insertAdjacentHTML('beforeend', foldToggleHTML({ forId: band.id, title, open: true }));
  band.prepend(row);
}
/* 늦게 붙은 Component 절(13 라이너 Liner·Curve · liner-transform.js) 도 같은 접기 — 클래식 스크립트라 전역(ask text#14 · 지디 261227) */
if (typeof globalThis !== 'undefined') globalThis.compHeadFolds = _compHeadFolds;
export function renderPanel(block, { header = '', sections = [], panel = '', page = false } = {}) {
  _renderGen++;
  if (compTabInScope(block, page) || std366InScope(block)) sections = _withStdFolds(sections, block);   // 범위 30 = 26 + 갈래 끝(23 선·24 화살표 · 34 간격·72 다중 = 표준 몫 없음/표준 카드뿐 = 손 0) · 탭 줄 범위는 그대로 26
  const tpl = blockTemplateSection(block, sections);
  const std = compTabInScope(block, page) && sections.some((s) => s && s.key === 'typography');   // ★366 갈래 T — 범위 블럭 + typography 절 = 표준 절 순서(옵트인 · 그 밖 옛 바이트)
  propPanel.innerHTML = buildPanelHTML({ header, sections: tpl ? [...sections, tpl] : sections, panel: std && !/std$/.test(panel) ? (panel ? panel + '+std' : 'std') : panel });
  /* dstd 바탕 고리(P4) — 이름 import 0(순환 0) · apply.js 없거나 FAMILY 끔 = 손 0 = 옛 바이트 */
  /* U403 A4 ③ — 블럭 없는 패널(75 페이지 · 72 여럿 고름) 표식 = bridge/misc.js sel [data-dstd-panel] · misc 깃발 켬일 때만(끔 = 속성 0 = 옛 바이트) · 묶음 고름은 apply.js
   * shortcut: 블럭 없음 + 절 있음 = multi(renderPanel(null) 부르는 곳 = prop-page·prop-multisel·prop-annotation 비우기뿐) — 새 null 패널 생기면 부르는 쪽 인자로 */
  if (propPanel.dataset) { const dp = !globalThis.dstdApply?.FAMILY?.misc || block ? '' : page ? 'page' : sections.length ? 'multi' : ''; if (dp) propPanel.dataset.dstdPanel = dp; else delete propPanel.dataset.dstdPanel; }
  globalThis.dstdApply?.(propPanel, block, sections);
  if (propPanel.querySelector) { _posHeadAlignTarget(propPanel); _appHeadFold(propPanel); _tplHeadFold(propPanel); _compHeadFolds(propPanel); }
  if (propPanel.querySelector) { if (compTabInScope(block, page)) mountPanelTabs(block, sections); else if (propPanel.hasAttribute('data-rp-view')) propPanel.removeAttribute('data-rp-view'); }   // 유닛 vm 의 가짜 propPanel(innerHTML 만)엔 DOM 이 없다 · 범위 밖 = 409② 전 바이트 그대로
  if (tpl) wireBlockTemplate(block);
  if (propPanel.querySelector) wireFolds(propPanel, block?.id || (page ? '__page' : ''));   // 366 ⑯ 공용 접기(fold 절 있을 때만 일함)
  globalThis.paintAlignTextChain?.();   // 289행 — 글 없는 블럭 «Also align text» 사슬 흐림(그린 뒤 한 곳 · overlay-float.js)
  return propPanel;
}

/* ── 우측 패널 Design / Component 탭 틀(STD-SECTION-SHARED-PARTS-01 ② · 지디 12455 · 꼴 = 시안 a1828b8 #comptab) ──────────
 *  탭 줄 = 앱 .panel-tabs / .panel-tab(왼쪽 패널 탭과 같은 부품) · 블럭 이름표(.prop-block-label) 바로 아래.
 *  Component 절 = content · kind · special:*(tab: 'design' 준 절 = 페이지 Layout Guide 빼고 — 12407).
 *  그 절이 0 인 블럭 = Component 탭 흐림 · disabled · title 한 줄(현빈 12431 ⑦ (가)) · 몸통 글 0.
 *  ★366 C 차례 5(③~⑥ · 7bc524c4c ② «틀만» 뒤): Component 몸 = 그 블럭 Component 절(제자리 · 보기만 가름 · css) · Design = 그 절 숨김 · 절·마크업·배선·저장 손 0.
 *  ★탭 고름 저장 0(UI 만) — 같은 블럭을 다시 그리면 유지 · 블럭이 바뀌면 Design. */
export const COMP_NONE_WHY = 'This block has no Component settings';   // P13(typo #4)
/* ★0.9.14 탭 줄 범위(지디 409② 판정 · 현빈 12490/12414 «Component 탭 있는 블럭은 0.9.14 에 안 넣음» · 12421 글·섹션·프레임·에셋·페이지 + 시안 Component 0)
 *  = 75 상태 표(/tmp/탑-typo-comp-tab-table.md «0.9.14 범위 예» 26)와 같은 목록 — 범위 밖 블럭 = 탭 줄 0(409② 전 패널 그대로) · 목록은 여기 한 곳 */
export const COMP_TAB_SCOPE = [
  ['.text-block', '01~08 글 · 11 말풍선 · 13 라이너'], ['.icon-text-block', '10 아이콘텍스트'], ['.quote-block', '12 인용구'], ['.asset-block', '14~19 에셋'],
  ['.shape-block[data-shape-type="polygon"]', '26 다각형'], ['.frame-block:not([data-buzz]):not([data-banner-preset])', '28 프레임(buzz 39 · banner 48 빼고)'],
  ['.label-group-block', '09 태그 묶음(C8b 현빈 13544)'], ['.joker-block', '56 조커'], ['.vector-block', '69 벡터'], ['.section-block', '70 · 71 · 74 섹션'],
];   // + 75 페이지 = renderPanel(null, { page: true })(prop-page.js)
/* ★0.9.14 S0-6(ULTRAPLAN-0914-PARALLEL §2) — 묶음 ①~⑦ 범위 = 묶음 깃발 뒤(묶음 머지 때 그 깃발만 켬) · 다 끔 = 위 목록만 = 옛 바이트 · 위 목록은 깃발과 무관하게 늘 범위
 *  Component 칸 0 블럭(23 선 · 24 화살표 · 34 간격 등)도 깃발 켜면 탭 줄 + Component 흐림(COMP_NONE_WHY · mountPanelTabs panelHasComp) */
export const COMP_TAB_FAMILY = { f1: true, f2: true, f3: true, f4: true, f5: true, f6: true, f7: true };   // ② f2 켬(② QA·자·8910 = 켬 꼴 · 지디 261209) · ⑦ f7 켬(⑦ QA·자·census = 켬 꼴 · 지디 261210) · ⑥ f6 켬(F6 · 지디 merge 문 · 261210) · ① f1 켬(① QA·누락 0·8910 = 켬 꼴로 잼 · 지디 261209) · ⑤ f5 켬(F5-a·b · tp/0914-F5-sticker) · ③ f3 켬(F3 · 아이콘원·아이콘·목업) · ④ f4 켬(F4 · 도형·그라디언트·구분선·간격)
export const COMP_TAB_FAMILY_SEL = Object.freeze({
  f1: ['.frame-block[data-buzz]', '.frame-block[data-banner-preset]'],   // ① 프레임(prop-frame · prop-frame-buzz) — 그 밖 프레임은 위 28 줄
  f2: ['.grid-block'],   // ② 옛 그리드(prop-grid)
  f3: ['.icon-circle-block', '.icon-block', '.mockup-block'],   // ③ 에셋·이미지·영상(prop-icon-circle · prop-iconify · prop-mockup) — 에셋·조커는 위 목록
  f4: ['.shape-block', '.gradient-block', '.divider-block', '.gap-block'],   // ④ 도형·선·화살표·그라디언트·구분선·간격(prop-shape · prop-gradient · prop-divider · prop-gap) — 벡터·다각형은 위 목록
  f5: ['.sticker-block', '.annotation-block', '.zoom-block'],   // ⑤ 스티커(prop-sticker·-coin·-arrow·-count·-glow · prop-annotation · prop-zoom)
  f6: ['.table-block', '.comparison-block', '.canvas-block', '.infocard-block', '.innercard-block', '.coupon-block', '.graph-block', '.radial-block', '.step-block', '.laurel-block',
    '.chat-block', '.label-group-block', '.banner02-block', '.modal-block', '.cert-block', '.slide-block', '.bridge-block', '.qa-block'],   // ⑥ 복합(F6-a~e) — 인용구는 위 목록
  f7: ['.frame-block[data-layout="grid"]', '.frame-block[data-grid-cell="true"]'],   // ⑦ 새 그리드 호스트·칸(frame-grid.js) — 지금도 위 28 줄에 걸림 · 깃발은 표지만
});
const _FAM_SEL = Object.keys(COMP_TAB_FAMILY).filter((k) => COMP_TAB_FAMILY[k]).flatMap((k) => COMP_TAB_FAMILY_SEL[k]);   // 다 끔 = [] (부를 일 0)
export const compTabInScope = (block, page = false) => (block ? COMP_TAB_SCOPE.some(([q]) => block.matches?.(q)) || _FAM_SEL.some((q) => block.matches?.(q)) : !!page);
/* 366 범위 30 = 탭 줄 26 + 23 선 · 24 화살표 · 34 간격 · 72 다중(갈래 끝 넷 · 탑 366 지시) — 표준 절 꼴(접기 등)만 이 목록 · 탭 줄은 위 26 그대로 */
export const STD366_EXTRA = ['.shape-block[data-shape-type="line"]', '.shape-block[data-shape-type="arrow"]', '.gap-block'];
export const std366InScope = (block) => compTabInScope(block) || STD366_EXTRA.some((q) => block?.matches?.(q));
const _isCompKey = (s) => s.key === 'content' || s.key === 'kind' || (s.key === 'special' && s.tab !== 'design');
/** 그 패널에 Component 절이 있나 — 틀이 그리는 절(빈 절 = 안 그림)만 센다. */
export function panelHasComp(sections = []) {
  return sections.some((s) => s && typeof s === 'object' && _isCompKey(s) && (String(s.html ?? '').trim() !== '' || String(s.headTools ?? '').trim() !== ''));
}
/** 탭 줄 HTML(순수) — tab = 'design' | 'component'. */
export function panelTabsHTML(hasComp, tab = 'design') {
  const b = (k, name, extra = '') => `<button type="button" class="panel-tab${tab === k ? ' active' : ''}" role="tab" data-rp-tab="${k}" aria-selected="${tab === k}"${extra}>${name}</button>`;
  return `<div class="panel-tabs prop-panel-tabs" role="tablist">${b('design', 'Design')}${b('component', 'Component', hasComp ? '' : ` disabled aria-disabled="true" title="${COMP_NONE_WHY}"`)}</div>`;
}
let _tabBlock = null, _tab = 'design';
let _tabPrev = null;
let _tabWant = null;   // 시트 283 HF09141-UNDO-TAB-RESET-13-01 — 그릴 때 Component 절 0(라이너 Curve 처럼 뒤에 덧붙음)이라 design 으로 돌린 «같은 블럭 기억 탭» · refreshPanelTabs 가 절 생기면 되돌림 · 손 누름·블럭 바뀜 = 걷음   // 같은 틱 안 «다른 패널 거쳐 같은 블럭으로» 되돌아옴(⌘Z 복원 = deselect → 섹션 패널 → 그 블럭) = 다시 그림으로 침 · 틱 넘으면 걷음(T4 블럭 바꿈 = Design 그대로)
function mountPanelTabs(block, sections) {
  /* dstd 덧 머리 절(applyComp compBody · data-std-comp-sec)은 sections 밖에서 위(dstdApply)가 지음 → 같이 셈(70·71·74 숨은 블럭 줄 · 깃발 끔 = 그 절 0 = 옛 셈) */
  const has = (panelHasComp(sections) || !!propPanel.querySelector('.prop-section[data-std-comp-sec]')) && (!propPanel.querySelector('[data-std-hid]') || _liveHasComp(propPanel));   // ㉮ 첫 그림 = dstdApply(renderPanel) 뒤 · 그때 refresh 는 탭 줄 없어 손 0 → 여기서도 숨긴 절 뺀 셈(숨김 0 = 옛 셈 그대로)
  const tabKey = block?.id || block;   // 366 C 차례 5 · l4b M2 — 열쇠 = id(⌘Z 복원 = 새 요소 · 같은 id)
  if (tabKey !== _tabBlock) {
    const back = _tabPrev && _tabPrev.key === tabKey ? _tabPrev.tab : null;
    if (!_tabPrev) { _tabPrev = { key: _tabBlock, tab: _tab }; setTimeout(() => { _tabPrev = null; }, 0); }
    _tabBlock = tabKey; _tab = back || 'design';
  }
  _tabWant = !has && _tab !== 'design' ? { key: tabKey, tab: _tab } : null;
  if (!has) _tab = 'design';
  const lab = propPanel.querySelector('.prop-block-label');
  if (lab) lab.insertAdjacentHTML('afterend', panelTabsHTML(has, _tab)); else propPanel.insertAdjacentHTML('afterbegin', panelTabsHTML(has, _tab));
  _setPanelTab(_tab);
  propPanel.querySelectorAll('.prop-panel-tabs [data-rp-tab]').forEach((b) => b.addEventListener('click', () => { if (!b.disabled) { _tabWant = null; _setPanelTab(b.dataset.rpTab); } }));   // 단추마다(패널 위임 0 · F6) — 그릴 때마다 새 단추
}
/** 탭 셈 다시(LINER-COMP-TAB-GREY-LATE-SECTION-01 · 지디 261205) — 그린 «뒤» 덧붙은 절(placeTextPanelSection · 13 라이너 Curve)까지 센다.
 *  셈 = panelHasComp 한 곳(지금 패널 DOM 의 절 → 같은 {key, title, html} 꼴) · 탭 줄 없으면(범위 밖) 손 0 · 켬/끔은 단추 속성만(그릴 때 panelTabsHTML 과 같은 값) */
/* 지디 판 ㉮ — 지금 패널 DOM 의 산 Component 절 셈(한 곳) · dstd 가 숨긴 빈 절(data-std-hid · 절째·묶음째 · apply.js hideEmptySecs)은 셈 밖 → 산 절 0 = 흐림 + COMP_NONE_WHY · 깃발 끔 = 그 표지 0 = 옛 셈 */
const _liveHasComp = (panel) => panelHasComp([...panel.querySelectorAll('.prop-section[data-sec]')].filter((e) => !(e.hasAttribute('data-std-comp-sec') && e.style.display === 'none') && !e.closest('[data-std-hid]')).map((e) => ({ key: e.dataset.sec, tab: e.dataset.secTab, title: e.querySelector(':scope > .prop-sec-head .prop-sec-title-text')?.textContent.trim(), html: e.innerHTML })));
export function refreshPanelTabs(panel = propPanel) {
  const btn = panel?.querySelector?.('.prop-panel-tabs [data-rp-tab="component"]'); if (!btn) return;
  const has = _liveHasComp(panel);
  btn.disabled = !has;
  if (has) { btn.removeAttribute('aria-disabled'); btn.removeAttribute('title'); if (_tabWant && _tabWant.key === _tabBlock && _tab === 'design') _setPanelTab(_tabWant.tab); _tabWant = null; } else { btn.setAttribute('aria-disabled', 'true'); btn.setAttribute('title', COMP_NONE_WHY); if (_tab === 'component') _setPanelTab('design'); }
}
if (typeof window !== 'undefined') window.refreshPanelTabs = refreshPanelTabs;   // 클래식·증강 길(placeTextPanelSection)이 이름 import 없이 부름
function _setPanelTab(k) {
  _tab = k;
  propPanel.querySelectorAll('.prop-panel-tabs [data-rp-tab]').forEach((b) => { const on = b.dataset.rpTab === k; b.classList.toggle('active', on); b.setAttribute('aria-selected', String(on)); });
  /* ★366 C 차례 5 — Component 몸 = 그 블럭 Component 절 제자리(빈 .prop-comp-body 걷음 · 절 옮김 0) · 보기 가름 = css editor-props.css panel-frame 블록(Component 보기 = Component 절만 · Design = 그 절 숨김) */
  if (k === 'component') propPanel.setAttribute('data-rp-view', 'component'); else propPanel.removeAttribute('data-rp-view');
}

/* ── Q37(시안 v10 «제안» 꼴 · 현빈 GO 261120) — 블록 저장을 «Template» 절로 ────────────────────────────
 *  모든 블럭 패널(틀을 타는 블럭 · SECTION_BLOCK_TYPE_SEL)에 머리 «Template» + ＋ → 이름 · 폴더 · 태그 · «블록 템플릿으로 저장».
 *  ★저장 길 = 우클릭 «블록 템플릿으로 저장»(index.html #bcm-name-row → block-factory.js nameConfirm)과 같은 window.saveBlockAsTemplate
 *    (js/panels/template-system.js) — 새 저장 경로 0. 폴더 목록도 같은 listTemplateFolders(.., '블록').
 *  ★한 패널에 Template 절 하나: 패널이 이미 template 절을 내면(프레임 «컴포넌트로 저장» · QA 티켓) 안 붙인다. 섹션은 블럭 아님. */
const _P8 = '<svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"><path d="M3 4.5 6 7.5l3-3"/></svg>';   // ★현빈 12777(탑 ③) — 머리 여닫이 그림 = 셰브론(접힘 아래 · 펼침 위 · prop-grid _GRD_FOLD_DN/UP · _helpers _FOLD_P/M 와 같은 바이트)
const _M8 = '<svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"><path d="M3 7.5 6 4.5l3 3"/></svg>';
/* S0 옵션(대성 ① T2) — opts.force = 고르개·«template 절 이미 있음» 검사 건너뜀(프레임 자기 Template 절) · opts.bodyOnly = sec 없이 여닫이 단추 + 폼 마크업만(→ 그 뒤 wireBlockTemplate(block)) */
export function blockTemplateSection(block, sections = [], opts = {}) {
  const sel = typeof window !== 'undefined' ? window.SECTION_BLOCK_TYPE_SEL : '';
  if (!opts.force && (!sel || !block?.matches?.(sel) || sections.some((x) => x.key === 'template'))) return null;
  const en = Object.values(globalThis.dstdApply?.FAMILY || {}).some(Boolean);   /* 빈칸 글 영어 = 깃발 켬만(대성 e030771 ⑤(나) · KO-LEFT 7d738e43) · 끔 = 옛 한글 바이트 · shortcut: 묶음별 아닌 아무 깃발 켬 · 깃발 하나씩 끄는 판 생기면 블럭 제 묶음으로(0.9.17 STD6-KOFIX-FAMILY-FLAG) */
  const form = `
      <div class="prop-tpl-form" id="blk-tpl-form" hidden>
        <input type="text" class="tpl-name-input" id="blk-tpl-name" placeholder="${en ? 'Template name' : '템플릿 이름'}" aria-label="${en ? 'Template name' : '템플릿 이름'}">
        <select class="prop-select prop-tpl-folder" id="blk-tpl-folder" aria-label="${en ? 'Folder' : '폴더'}"></select>
        <div id="blk-tpl-folder-new-wrap" style="display:contents"><input type="text" class="tpl-name-input" id="blk-tpl-folder-new" placeholder="${en ? 'New folder name...' : '새 폴더 이름...'}" aria-label="${en ? 'New folder name' : '새 폴더 이름'}" hidden></div>
        <input type="text" class="tpl-name-input" id="blk-tpl-tags" placeholder="${en ? 'Tags (comma separated)' : '태그 (쉼표 구분)'}" aria-label="${en ? 'Tags' : '태그'}">
        <button type="button" class="prop-action-btn primary" id="blk-tpl-save">Save as block template</button>
      </div>`, tog = `
        <button type="button" class="prop-chain-btn" id="blk-tpl-toggle" title="Expand save as block template" aria-expanded="false">${_P8}</button>`;
  if (opts.bodyOnly) return tog + form;
  return sec('template', form, { id: 'blk-tpl-section', headTools: tog });
}
export function wireBlockTemplate(block) {   // S0-6 T2 — 프레임 Template 절이 표준 «블록 템플릿으로 저장» 폼을 끼울 때 부름(대성 DESIGN-①-frame §5)
  const $ = (id) => document.getElementById(id);
  const tog = $('blk-tpl-toggle'), form = $('blk-tpl-form'), folder = $('blk-tpl-folder'), fnew = $('blk-tpl-folder-new');
  if (!tog || !form) return;
  folder.addEventListener('change', () => { fnew.hidden = folder.value !== '__new__'; });
  tog.addEventListener('click', () => {
    const open = form.hidden; form.hidden = !open;
    tog.innerHTML = open ? _M8 : _P8; tog.setAttribute('aria-expanded', String(open)); tog.title = open ? (Object.values(globalThis.dstdApply?.FAMILY || {}).some(Boolean) ? 'Collapse templates' : 'Template 접기') : 'Expand save as block template';
    if (open) $('blk-tpl-name')?.focus();
  });
  const fillFolders = (pick) => {
    const fs = window.listTemplateFolders?.(window.loadTemplatesPublic?.() || [], '블록') || [];
    if (!fs.includes('블록')) fs.unshift('블록');
    folder.innerHTML = fs.map((f) => `<option value="${escHtml(f)}">${escHtml(f === '블록' ? 'Block' : ((Object.values(globalThis.dstdApply?.FAMILY || {}).some(Boolean) && { '레거시': 'Legacy', '내 템플릿': 'My templates' }[f]) || f))}</option>`).join('') + '<option value="__new__">New folder…</option>';   // P13: 값(폴더 이름 = 저장 자료 «블록») 그대로 · 보이는 글만
    if (pick && fs.includes(pick)) folder.value = pick;
    fnew.hidden = folder.value !== '__new__';
  };
  fillFolders();
  const save = $('blk-tpl-save');
  save?.addEventListener('click', async () => {
    if (save.disabled) return;   // QA2 — 연타로 두 번 저장되지 않게(저장 중 막기)
    const name = $('blk-tpl-name').value.trim();
    if (!name) { $('blk-tpl-name').focus(); return; }
    const f = folder.value === '__new__' ? (fnew.value.trim() || '블록') : (folder.value || '블록');
    save.disabled = true;
    try {
      await window.saveBlockAsTemplate?.(block, name, f, $('blk-tpl-tags').value.trim());   // 우클릭 저장과 같은 함수 · 같은 인자 꼴(block-factory.js nameConfirm) · 성공 알림도 그 함수가 낸다(우클릭과 같음)
    } catch (err) {
      console.warn('[block-template] 저장 실패', err); window.showToast?.('블록 템플릿 저장 실패');   // 칸은 그대로(다시 누르면 재시도)
      return;
    } finally { save.disabled = false; }   // 끝나면 · 실패해도 풀림
    $('blk-tpl-name').value = ''; $('blk-tpl-tags').value = ''; fnew.value = '';
    fillFolders(f);   // QA2 — 방금 만든 새 폴더가 같은 패널 목록에 바로 보인다
  });
}

/** «절 통째»(.prop-section + 제목줄) 빌더 산출을 틀(sec)에 넣으려고 껍데기만 벗긴다 → { id, head, body }.
 *  id = 바깥 절 id(있으면) · head = 제목줄의 손잡이(제목 뒤 형제) · body = 몸. 이미 몸통만이면 { id: undefined, head: '', body: 그대로 }.
 *  ★한 벌 — prop-frame.js · prop-modal.js 의 _unwrapSec 두 벌을 여기로 올렸다(U0c ⑨ · 같은 몸).
 *  shortcut: 빌더 산출의 «문자열 꼴»에 기댄다 — fxSectionHtml · radialArrangeSectionHTML · _typo-section 빌더가 모두
 *  몸통 API(fxSectionParts 꼴)를 내면 U6 에서 걷는다. */
export function unwrapSection(html) {
  const m = /^\s*<div class="prop-section"(?: id="([^"]*)")?>([\s\S]*)<\/div>\s*$/.exec(html || '');
  if (!m) return { id: undefined, head: '', body: html || '' };
  let inner = m[2], head = '';
  const row = /^\s*<div class="prop-section-title-row">\s*<div class="prop-section-title">[^<]*<\/div>([\s\S]*?)<\/div>/.exec(inner);
  if (row) { head = row[1].trim(); inner = inner.slice(row[0].length); }
  else inner = inner.replace(/^\s*<div class="prop-section-title">[^<]*<\/div>/, '');
  return { id: m[1], head, body: inner };
}

/* ── 공용 조각(A-2) — 절 «안» 마크업. 기존 .prop-row/.prop-hint/.prop-type-* 클래스를 그대로 쓴다 ── */

/** 라벨 + 컨트롤 한 줄. */
export function fieldRowHTML(label, control, { labelCls = '' } = {}) {
  return `<div class="prop-row"><span class="prop-label${labelCls ? ' ' + labelCls : ''}">${label}</span>${control}</div>`;
}

/** 힌트 한 줄(패널당 ≤2 — 게이트가 센다). */
export function hintHTML(text) {
  return `<div class="prop-hint">${text}</div>`;
}

/** 스코프칩 — items: [{ scope, label, id?, disabled? }] · active = 지금 scope. */
export function scopeChipsHTML(items, active) {
  return `<div class="prop-type-group" role="group">${items.map((it) => {
    const on = it.scope === active;
    return `<button type="button" class="prop-type-btn${on ? ' active' : ''}"${it.id ? ` id="${it.id}"` : ''} data-scope="${it.scope}" aria-pressed="${on}"${it.disabled ? ' disabled' : ''}>${it.label}</button>`;
  }).join('')}</div>`;
}

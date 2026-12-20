/* ═══════════════════════════════════
   LAYER PANEL
   makeLayer* 렌더러는 layer-panel-items.js로 분리 (2025-03-31)
═══════════════════════════════════ */
import { makeIndents, layerIcons, addLayerRename, makeLayerBlockItem, makeLayerGroupItem, makeLayerGridItem, layerHasKidsBox,
         makeLayerFrameItem, makeLayerAssetItem, makeLayerRowGroup } from './layer-panel-items.js';
import { isFreeLayerBox } from './layer-panel-items.js';   // 306 — 자유 층 목록 판정 한 벌
import { posElOf, isFloat, placeFloatInSection } from '../overlay-float.js';   // IAL-05 — 떠 있음 판정 정본

// LP-COLLAPSE-DEFAULT (2026-05): 신규 row-group은 collapsed로 시작.
// 사용자가 chevron을 직접 펼쳐야 _expandedRowGroupIds 에 등록되고, 이후 빌드에서도 펼침 유지.
// 첫 프로젝트 로드 시 모든 row-group이 "신규"로 판정되어 collapsed (사용자 요청: 너무 많이 펼쳐져 보이는 문제 해소).
const _seenRowGroupIds = new Set();
const _expandedRowGroupIds = new Set();

/* P1.5 ⑵-b — 그리드 호스트·칸 접힘(layer-panel-items.js makeLayerFrameItem)이 «펼친 적 있나»를 묻는 문. */
window._layerGroupExpanded = (id) => _expandedRowGroupIds.has(id);
/* 현빈 13111 ⑤ · 대성 판정 (가)(261208) — 프로젝트를 «열 때»(탭 열기·전환·로드 = save-load.js applyProjectData) 펼침 기억을 비움 = Figma «처음 접힘».
   ⛔restoreSnapshot(⌘Z) 길은 안 부름 — 되돌릴 때마다 접히면 안 됨. 고름 펼침(_revealGridAncestors)은 세션 안에선 그대로 기억(Figma 와 같음). */
window._layerFoldReset = () => { _expandedRowGroupIds.clear(); _seenRowGroupIds.clear(); };
/* 레드팀 F6 — 꺾쇠로 펼친 그리드·칸도 «기억» (위임 동기화가 다시 그리기 뒤 패널 몸통이 바뀌면 놓쳐, 놓기 뒤 다시 그리면 펼쳐 둔 그리드가 접혔다) · 꺾쇠 처리기가 바로 부름 */
window._layerGroupRemember = (id, open) => { if (!id) return; _seenRowGroupIds.add(id); if (open) _expandedRowGroupIds.add(id); else _expandedRowGroupIds.delete(id); };
/* 캔버스에서 그리드 칸 안 블럭을 고르면 그 칸까지 펼친다(Figma 꼴) — 안 그린 칸이면 그때 그린다. 그 블럭의 레이어 줄을 돌려준다. */
/* 13249 ④(Figma 실측 · 미카사) — ⌥클릭 꺾쇠 = 그 줄 아래 전부 같은 꼴(펼침이면 안 그린 칸도 그림) · 펼침 기억도 같이 */
window._layerFoldDeep = (root, open) => {
  const all = () => [root, ...root.querySelectorAll('.layer-row-group')];
  for (let g; open && (g = all().find((x) => x._lazyFill)); ) { const f = g._lazyFill; g._lazyFill = null; f(); }
  all().forEach((g) => { g.classList.toggle('collapsed', !open); window._layerGroupRemember(g._dragTarget?.id, open); });
};
function _revealGridAncestors(block) {
  // 12248 ⓔ — 그리드 호스트 자신을 고르면 자기 칸 목록도 펼친다(옛: 조상만)
  const chain = []; let f = block && (block.dataset?.layout === 'grid' ? block : block.parentElement && block.parentElement.closest('.frame-block'));
  while (f) { if (f.dataset.layout === 'grid' || f.dataset.gridCell === 'true') chain.unshift(f); f = f.parentElement && f.parentElement.closest('.frame-block'); }
  for (const fr of chain) {
    if (fr.id) { _expandedRowGroupIds.add(fr.id); _seenRowGroupIds.add(fr.id); }
    const g = fr._layerGroup; if (!g || !g.isConnected) continue;
    if (g._lazyFill) { const fn = g._lazyFill; g._lazyFill = null; fn(); }
    g.classList.remove('collapsed');
  }
  return block && block._layerItem;
}

function _rowGroupKey(wrapper) {
  // 안정적인 식별자: _dragTarget.id 우선. 없으면 별도 키 생성 불가 → 매번 신규로 간주(=collapsed)
  return wrapper && wrapper._dragTarget && wrapper._dragTarget.id ? wrapper._dragTarget.id : null;
}

/* ★FRAME-ABSOLUTE-COORDS-IN-STACK-SECTION-01(현빈 0.9.10 · 재현: 자유 프레임 안 자식 프레임을 레이어에서 섹션 흐름으로 끌면
     position:absolute·left·top 이 그대로 남아 섹션 밖으로 삐져나갔다 — 실측 860×520 · top:704px 와 같은 꼴).
   ⇒ 자유 프레임에서 «흐름»으로 나온 것만 좌표를 걷는다 — 캔버스 끌어내기(block-drag.js 드래그아웃)와 같은 넷(position·left·top·offsetX/Y).
   ⛔자리 정본이 dataset.x/y 인 떠 있는 블럭(스티커·그라데이션·줌 · 오버레이)은 안 건드린다(section-drag.js ungroup 과 같은 가름).
   ⛔이미 저장된 문서 자동 바로잡기는 안 한다(현빈 결정).
   C7c merge — 몸은 C7c 꼴(101 폭 복원 · 303 rebirthFlowUnit · 산 노드 돌려줌) · 자리는 9470 꼴(모듈 하나 · 칸 줄 놓기도 같은 한 벌) */
function _fromFree(el) { return !!el?.parentElement?.closest?.('.frame-block[data-free-layout="true"]'); }
const _dropFreeCoords = (el, wasFree) => {
  if (!wasFree || !el?.style || el.style.position !== 'absolute') return;
  if (el.parentElement?.closest?.('.frame-block[data-free-layout="true"]')) return;   // 여전히 자유 프레임 안이면 좌표가 맞다
  if ((el.dataset.x != null && el.dataset.y != null) || el.dataset.overlayBlock === 'true' || el.matches?.('.gradient-block, .sticker-block')) return;
  window.restoreFlowFillWidth?.(el);   // 101 — 자유 프레임에 넣을 때 맞춘 폭 그대로면 원래 폭(block-drag.js 머리말)
  el.style.position = ''; el.style.left = ''; el.style.top = '';
  delete el.dataset.offsetX; delete el.dataset.offsetY;
  /* 0.9.14 303 ① — 끌기 처리기·draggable 은 바인드 때 position 으로 갈린다(bindPlacementDrag: absolute = draggable 없음).
     좌표만 걷으면 흐름에 나와도 HTML5 끌기가 안 선다 → 캔버스 _acceptIntoFrame·그룹 풀기와 같은 rebirthFlowUnit 으로 다시 묶는다(새 노드). */
  window.rebirthFlowUnit?.(el);
  return el.isConnected ? el : document.getElementById(el.id);
};
/* 84 — 칸 줄 놓기(layer-panel-items.js makeLayerFrameItem)도 같은 규칙을 쓴다 · 돌려준 값 = 산 노드(303 다시 태어남) */
window.layerFromFree = _fromFree;
window.layerDropFreeCoords = _dropFreeCoords;

/* ★295 — 섹션 줄 ⇧ 범위(블럭 줄 _rowPick 과 같은 뜻 · layer-panel-items.js). 기준 = 마지막 홑클릭 섹션 · 새 ⇧ 는 앞 범위를 걷고 다시 · ⌘ 로 넣은 것은 둔다. */
let _secAnchor = null, _secRange = [];
function _secPick(e, sec) {
  const tog = (s) => window.selectSectionWithModifier?.(s, { metaKey: true });
  if (!(e.shiftKey || e.metaKey || e.ctrlKey)) { _secAnchor = sec; _secRange = []; return false; }
  const secs = [...document.querySelectorAll('#canvas .section-block')];
  const ia = e.shiftKey && !e.metaKey && !e.ctrlKey && _secAnchor?.isConnected ? secs.indexOf(_secAnchor) : -1;
  if (ia < 0) { tog(sec); if (e.shiftKey && !e.metaKey && !e.ctrlKey) { _secAnchor = sec; _secRange = []; } return true; }
  const ib = secs.indexOf(sec);
  const keep = secs.slice(Math.min(ia, ib), Math.max(ia, ib) + 1);
  keep.forEach((s) => { if (!s.classList.contains('selected')) tog(s); });
  _secRange.forEach((s) => { if (!keep.includes(s) && s.isConnected && s.classList.contains('selected')) tog(s); });
  _secRange = keep;
  return true;
}

export function buildLayerPanel() {
  const panel = document.getElementById('layer-panel-body');

  // 재빌드 전 collapsed 상태 저장 (섹션 단위는 그대로 유지)
  const collapsedSections = new Set(
    [...panel.querySelectorAll('.layer-section.collapsed')].map(s => s.dataset.section)
  );

  panel.innerHTML = '';

  document.querySelectorAll('.section-block:not([data-ghost])').forEach((sec, si) => buildLayerSectionRow(sec, si, panel, collapsedSections));
  _buildLayerPanelTail(panel, collapsedSections);
  _markIalLayerIcons(panel);
  _syncPanelCrumb();
}
/* #365 NEWGRID-PANEL-BREADCRUMB-STALE-AFTER-CELL-OUT-01 — 우측 패널 머리 경로(blockHeaderHTML crumb)는 패널을 그릴 때 한 번 찍힘 → 블럭을 옮긴 뒤(레이어·캔버스 끌기 · 칸 밖 빼기) 옛 자리 경로가 남았다.
   옮기는 길은 다 끝에 레이어 패널을 다시 짓는다 ⇒ 여기 한 자리에서 지금 보이는 블럭 경로만 다시 셈(같은 글이면 손 0 · 패널 통째 다시 그리기 아님) */
function _syncPanelCrumb() {
  /* #365 R6(샤샤) — 고른 블럭을 다른 칸·섹션으로 옮기면 옛 칸 «맥락 .selected» 가 남아 #gf-path 끝이 둘(숨김)·_activeFrame = 옛 칸 → 그 블럭이 떠난 맥락 프레임만 걷고 새 자리 맥락으로 */
  const left = new Set();
  document.querySelectorAll('#canvas .frame-block.selected').forEach((f) => { const b = f._ctxFor; if (b?.isConnected && b.classList.contains('selected') && !f.contains(b)) { f.classList.remove('selected'); f._ctxFor = null; if (window._activeFrame === f) window._activeFrame = null; left.add(b); } });   // 샤샤 ④ — 새 자리가 섹션 바로 밑이면 restore 가 _activeFrame 을 안 씀 → 고름 풀린 옛 칸이 남지 않게
  left.forEach((b) => window.restoreFrameSelectionFor?.(b));
  window.frameGridRenderPath?.();   // #365 지디 ❌ — 보이는 그리드 머리 경로(#gf-path)도 지금 자리로(숨은 .prop-breadcrumb 만 고치던 것)
  const id = document.querySelector('#panel-right .prop-block-id[data-copy-id]')?.dataset.copyId;
  const el = id && document.getElementById(id), c = document.querySelector('#panel-right .prop-breadcrumb');
  if (!el || !c || !window.getBlockBreadcrumb) return;
  const v = window.getBlockBreadcrumb(el);
  // 샤샤 리뷰: 표 칸(행·열)·카드(Card n)·이름 바꾼 섹션 등 다른 crumb 은 손 0 — getBlockBreadcrumb 꼴(Section N…)일 때만 갈음
  if (/^Section \d+(\s|$)/.test(c.textContent) && c.innerHTML !== v) c.innerHTML = v;
}

/* ★IAL-05(0.9.13 189행 · 현빈 261122 · 시안 8910 «ial» 열 레이어 띠) — Ignore Auto Layout 켠 블럭·프레임의 레이어 아이콘 = 그 아이콘 + 네 모서리 괄호(Figma «#» ↔ «# + 괄호»).
   판정 = 떠 있음의 정본(overlay-float posElOf + isFloat) — 텍스트·도형·에셋·프레임 모두 같은 규칙. 아이템마다 따로 안 고치고 다 그린 뒤 한 번 훑는다(아이콘 표 무변). */
const IAL_BRACKETS = '<path class="layer-ial-brackets" d="M.5 2.5V.5h2M9.5 .5h2v2M11.5 9.5v2h-2M2.5 11.5h-2v-2" fill="none" stroke="currentColor" stroke-width="1"></path>';
function _markIalLayerIcons(panel) {
  panel.querySelectorAll('.layer-item, .layer-row-header').forEach((item) => {
    const t = item._dragTarget || item.parentElement?._dragTarget;
    const pe = t ? posElOf(t) : null;
    if (!pe || !isFloat(pe)) return;
    const ic = item.querySelector(':scope > svg, :scope > .layer-item-icon, :scope svg.layer-item-icon');
    if (!ic || ic.dataset.ial) return;
    ic.dataset.ial = '1';
    ic.innerHTML = IAL_BRACKETS + '<g transform="translate(1.5 1.5) scale(.75)">' + ic.innerHTML + '</g>';
    item.setAttribute('data-ial', '1');
  });
}

// GAP-003: per-section 레이어행 1개를 build+append. buildLayerPanel 전체루프와 appendLayerSection이 공용(본문 동일).
// 추출 전 buildLayerPanel forEach 본문 그대로 — 동작 불변(panel/collapsedSections를 인자로 받음).
function buildLayerSectionRow(sec, si, panel, collapsedSections) {
    const sIdx = si + 1;
    // 캔버스 섹션 data-section을 현재 인덱스로 동기화 — 값이 같으면 쓰기 생략 (MUT-01: MutationObserver 재귀 트리거 방지)
    if (sec.dataset.section !== String(sIdx)) sec.dataset.section = sIdx;
    const sectionEl = document.createElement('div');
    sectionEl.className = 'layer-section';
    sectionEl.dataset.section = sIdx;
    if (sec.id) sectionEl.dataset.secId = sec.id;
    sec._layerSectionEl = sectionEl;

    const header = document.createElement('div');
    header.className = 'layer-section-header';

    const chevron = document.createElement('div');
    chevron.innerHTML = `<svg class="layer-chevron" viewBox="0 0 12 12" fill="currentColor"><path d="M2 4l4 4 4-4"/></svg>${layerIcons.section}`;
    chevron.style.cssText = 'display:flex;align-items:center;gap:6px;flex-shrink:0;';

    const nameEl = document.createElement('span');
    nameEl.className = 'layer-section-name';
    nameEl.textContent = sec._name || sec.dataset.name || 'Section';

    // 눈 아이콘 (섹션 숨김 토글)
    const eyeBtn = document.createElement('button');
    eyeBtn.className = 'layer-eye-btn';
    const isHidden = sec.dataset.hidden === '1';
    eyeBtn.innerHTML = isHidden
      ? `<svg viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.3"><path d="M1 7s2.5-4 6-4 6 4 6 4-2.5 4-6 4-6-4-6-4z"/><line x1="2" y1="2" x2="12" y2="12"/></svg>`
      : `<svg viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.3"><path d="M1 7s2.5-4 6-4 6 4 6 4-2.5 4-6 4-6-4-6-4z"/><circle cx="7" cy="7" r="1.8"/></svg>`;
    eyeBtn.title = isHidden ? '섹션 표시' : '섹션 숨기기';
    if (isHidden) { sec.style.visibility = 'hidden'; sec.style.opacity = '0'; sectionEl.classList.add('layer-section-hidden'); sectionEl.classList.add('collapsed'); }

    header.appendChild(chevron);
    header.appendChild(nameEl);
    header.appendChild(eyeBtn);
    window.SectionMemoView?.syncLayerHeader(header, sec);   // t3-06 ㉱ 메모 있으면 📝 (눈 단추 앞) — js/section-memo-view.js
    syncSectionFkeyLayerHeader(header, sec);   // #264 F 핫키 딱지(맨 끝 = 타입 라벨 열) — 아래 한 벌

    eyeBtn.addEventListener('click', e => {
      e.stopPropagation();
      const hidden = sec.dataset.hidden === '1';
      if (hidden) {
        sec.dataset.hidden = '0';
        sec.style.visibility = ''; sec.style.opacity = '';
        eyeBtn.innerHTML = `<svg viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.3"><path d="M1 7s2.5-4 6-4 6 4 6 4-2.5 4-6 4-6-4-6-4z"/><circle cx="7" cy="7" r="1.8"/></svg>`;
        eyeBtn.title = '섹션 숨기기';
        sectionEl.classList.remove('layer-section-hidden');
        sectionEl.classList.remove('collapsed');
      } else {
        sec.dataset.hidden = '1';
        sec.style.visibility = 'hidden'; sec.style.opacity = '0';
        eyeBtn.innerHTML = `<svg viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.3"><path d="M1 7s2.5-4 6-4 6 4 6 4-2.5 4-6 4-6-4-6-4z"/><line x1="2" y1="2" x2="12" y2="12"/></svg>`;
        eyeBtn.title = '섹션 표시';
        sectionEl.classList.add('layer-section-hidden');
        sectionEl.classList.add('collapsed');
      }
      window.scheduleAutoSave?.(); // FIX-LP-03: 섹션 숨김 상태 변경 후 저장 보장
    });

    header.addEventListener('click', (e) => {
      if (_secPick(e, sec)) {
        /* ★레이어 = Figma 레이어 꼴 · 현빈 11505(295) — ⌘/Ctrl = 하나씩 넣고 빼기 · ⇧ = 기준 섹션(마지막 홑클릭)부터 그 섹션까지 범위.
             쓰기 = editor.js selectSectionWithModifier 의 ⌘ 갈래 «한 곳»(multiSel · 여러 섹션 패널). 캔버스 ⇧ 는 무변(넣고 빼기). 이름 글자 click 도 아래에서 같은 길. */
      } else {
        // 비활성 variant 클릭 시 해당 variant를 활성화한 뒤 이동 (nameEl 외 header 영역 클릭 포함)
        if (sec.dataset.variationActive === '0' && sec.dataset.variationGroup) {
          const gid = sec.dataset.variationGroup;
          [...document.querySelectorAll(`.section-block[data-variation-group="${gid}"]`)]
            .forEach(s => {
              s.dataset.variationActive = (s === sec ? '1' : '0');
              window.bindVariationToolbarBtn?.(s);
            });
          window.scheduleAutoSave?.();
          window.buildLayerPanel?.();
          selectSection(sec, true);
        } else {
          selectSection(sec, true);
        }
      }
    });
    chevron.addEventListener('click', e => {
      e.stopPropagation();
      sectionEl.classList.toggle('collapsed');
      if (e.altKey && window.frameGridCreateOk?.()) window._layerFoldDeep?.(sectionEl, !sectionEl.classList.contains('collapsed'));   // 13249 ④ · 경6 = 0.9.14 관리자만(새 그리드 문 술어)
    });
    nameEl.addEventListener('click', e => {
      e.stopPropagation();
      /* ★이름 글자 위 ⇧/⌘ 도 머리와 같은 토글 — 옛날엔 여기서 수식키를 무시해 «이름 위 ⇧클릭»이 단일 선택이 됐다(사람은 대개 이름을 누른다). */
      if (_secPick(e, sec)) return;
      // 비활성 variant 클릭 시 해당 variant를 활성화한 뒤 이동
      if (sec.dataset.variationActive === '0' && sec.dataset.variationGroup) {
        const gid = sec.dataset.variationGroup;
        [...document.querySelectorAll(`.section-block[data-variation-group="${gid}"]`)]
          .forEach(s => {
            s.dataset.variationActive = (s === sec ? '1' : '0');
            window.bindVariationToolbarBtn?.(s);
          });
        window.scheduleAutoSave?.();
        window.buildLayerPanel?.();
        selectSection(sec, true);
        return;
      }
      selectSection(sec, true);
    });
    nameEl.addEventListener('dblclick', e => {
      e.stopPropagation();
      nameEl.contentEditable = 'true';
      nameEl.classList.add('editing');
      nameEl.focus();
      const range = document.createRange();
      range.selectNodeContents(nameEl);
      window.getSelection().removeAllRanges();
      window.getSelection().addRange(range);
      const prevName = sec._name || 'Section';
      let _cancelled = false;
      const finish = () => {
        nameEl.contentEditable = 'false';
        nameEl.classList.remove('editing');
        const newName = nameEl.textContent.trim() || 'Section';
        nameEl.textContent = newName;
        if (!_cancelled && newName !== prevName) {
          sec._name = newName;
          sec.dataset.name = newName; // FIX-LP-01: autoSave가 innerHTML 직렬화 → dataset.name으로 복원되므로 동기 필수
          const label = sec.querySelector('.section-label');
          if (label) label.textContent = newName;
          // 우측 프로퍼티 패널 즉각 반영
          const propName = document.querySelector('.prop-block-name');
          if (propName && sec.classList.contains('selected')) propName.textContent = newName;
          const propBreadcrumb = document.querySelector('.prop-breadcrumb');
          if (propBreadcrumb && sec.classList.contains('selected')) propBreadcrumb.textContent = newName;
          // 이스터에그: '**badge_' prefix → 정품 인증 블록으로 덮어쓰기 (숨은 명령어)
          if (/^\*\*badge_/i.test(newName) && window.isEasterEggEnabled?.('badgeTransform') !== false) {
            window.transformSectionToBadge?.(sec, newName.replace(/^\*\*badge_/i, '').trim() || '정품인증');
            window.buildLayerPanel?.();   // BADGE-SECTION-LAYER-TREE-STALE-01: inner 를 통째로 갈았다 — 트리가 옛 자식(Gap/Heading…)을 그대로 보였다
          }
          window.applyYoutubeThumbName?.(sec, prevName);   // ★«ytb_» 이스터에그(현빈 261123) — 이름이 ytb_ 로 시작하면 썸네일 섹션 · 떼면 원상복구 · 아래 pushHistory «앞» = ⌘Z 한 칸
          window.pushHistory?.('섹션명 변경');
          window.scheduleAutoSave?.(); // FIX-LP-01: 이름 변경 후 저장 보장
        } else {
          sec._name = prevName;
          nameEl.textContent = prevName;
          const label = sec.querySelector('.section-label');
          if (label) label.textContent = prevName;
        }
      };
      const onKeyDown = ev => {
        if (ev.key === 'Enter')  { ev.preventDefault(); nameEl.blur(); }
        if (ev.key === 'Escape') { _cancelled = true; nameEl.textContent = prevName; nameEl.blur(); }
      };
      nameEl.addEventListener('keydown', onKeyDown);
      nameEl.addEventListener('blur', () => {
        nameEl.removeEventListener('keydown', onKeyDown);
        finish();
      }, { once: true });
    });

    const children = document.createElement('div');
    children.className = 'layer-children';

    // section-inner 직접 자식 순회 (Row 단위로 처리)
    const sectionInner = sec.querySelector('.section-inner');

    function appendRowToLayer(child, container, depth = 1) {
      // col 제거 후: 블록이 row 직속 자식
      const directBlocks = [...child.querySelectorAll(':scope > *')]
        .filter(el => !el.classList.contains('drop-indicator'));

      /* ★여러 칸 Row(.col 둘↑ — 옛 저장본 flex/grid · Figma 가져오기 'cols')는 Row 머리 줄 밑에 편다(0.9.14 ROW-SELECT-UI-01).
         302127c3e 전 isMultiCol 규칙 그대로 — 한 블럭 stack Row 는 지금처럼 블럭 줄만(트리 무변). */
      if (child.querySelectorAll(':scope > .col').length > 1) {
        const group = makeLayerRowGroup(child, directBlocks, sec, depth);
        const outer = container;
        container = group.querySelector(':scope > .layer-row-children');
        depth += 1;
        outer.appendChild(group);
      }

      const renderBlock = (block) => {
        if (block.classList.contains('col')) {
          // 멀티 카드 등 row > .col 래퍼 — 내부 블록으로 내려가 렌더 (래퍼 자체는 비표시)
          [...block.children]
            .filter(el => !el.classList.contains('drop-indicator'))
            .forEach(renderBlock);
          return;
        }
        if (block.classList.contains('frame-block')) {
          const ssItem = makeLayerFrameItem(block, sec, appendRowToLayer, depth);   // 12675 — row 속 줄도 제 깊이(칸 안 row = 칸+1)
          ssItem._dragTarget = child;
          container.appendChild(ssItem);
        } else if (block.classList.contains('asset-block')) {
          container.appendChild(makeLayerAssetItem(block, child, sec, depth));
        } else if (layerHasKidsBox(block)) {
          // ★표 한 자리에서 — G19 그리드 «밑» · G14 서클 «원 안» · ★1011t1C 인용구 «밑»(0개면 makeLayerBlockItem 과 같은 말단 줄)
          //   ⛔클래스를 여기 또 적지 마라 — 명부는 `layer-panel-items.js` 의 `LAYER_KIDS_BOX_BY_CLASS` 하나다
          container.appendChild(makeLayerGridItem(block, child, sec, depth, appendRowToLayer));
        } else {
          container.appendChild(makeLayerBlockItem(block, child, sec, depth));
        }
      };

      directBlocks.forEach(renderBlock);
    }

    sec._layerAppendRow = appendRowToLayer;   // P1.5 ㉯ refreshLayerFrames 가 그 섹션 줄 짓기를 다시 쓴다
    // ★합쳐 넣은 상자(.section-merged-part)는 «레이어에 안 보인다» — 안의 것들을 같은 깊이로 편다.
    //   상자는 배경·좌표를 이고 있는 «껍데기»지 사용자가 다루는 대상이 아니다.
    function walkInnerChild(child) {
      if (child.classList.contains('section-merged-part')) {
        [...child.children].forEach(walkInnerChild);
        return;
      }
      if (child.classList.contains('gap-block')) {
        children.appendChild(makeLayerBlockItem(child, child, sec, 1));
      } else if (child.classList.contains('badge-hologram-row')) {
        /* BADGE-SECTION-LAYER-TREE-STALE-01 — 배지 줄(badge-transform.js · -block 클래스 없음)은 아래 갈래 어디에도 안 걸려
           배지로 바꾼 섹션이 트리에서 «빈 섹션»으로 보였다. 배지 설정은 섹션 패널(enhanceBadgePropPanel)이 받는다 ⇒ 누르면 그 섹션을 고른다. */
        const it = document.createElement('div');
        it.className = 'layer-item';
        it.dataset.layerType = 'badge';
        it.innerHTML = `${layerIcons.body}<span class="layer-item-name">Badge</span><span class="layer-item-type">Badge</span>`;
        it.prepend(makeIndents(1));   // 포커스·role·Enter 는 아래 a11y 후처리(role 없는 행)가 단다
        it.addEventListener('click', e => { e.stopPropagation(); window.deselectAll?.(); window.selectSection?.(sec); });
        it._dragTarget = child;   // 레이어 끌기는 행의 _dragTarget 을 옮긴다 — section-inner 직속이라 gap 과 같은 자리
        children.appendChild(it);
      } else if (child.classList.contains('row')) {
        appendRowToLayer(child, children);
      } else if (child.classList.contains('group-block')) {
        children.appendChild(makeLayerGroupItem(child, sec, appendRowToLayer));
      } else if (child.classList.contains('frame-block')) {
        if (child.dataset.textFrame === 'true') {
          // text-frame 투명: 내부 text-block을 직접 렌더링 (drag target은 text-frame)
          const tb = child.querySelector(':scope > .text-block');
          if (tb) children.appendChild(makeLayerBlockItem(tb, child, sec, 1));
        } else {
          children.appendChild(makeLayerFrameItem(child, sec, appendRowToLayer));
        }
      } else if (child.classList.contains('text-block')
              || child.classList.contains('asset-block')
              || child.classList.contains('icon-circle-block')
              || child.classList.contains('table-block')
              || child.classList.contains('label-group-block')
              || child.classList.contains('graph-block')
              || child.classList.contains('divider-block')
              || child.classList.contains('bridge-block')
              || child.classList.contains('grid-block')
              || child.classList.contains('infocard-block')
              || child.classList.contains('innercard-block')
              || child.classList.contains('icon-text-block')
              || child.classList.contains('shape-block')
              || child.classList.contains('qa-block')) {
        // section-inner 직접 자식 블록 (frame-block으로 감싸지지 않은 케이스) — 안전망
        children.appendChild(layerHasKidsBox(child)   /* ★표 한 자리에서 */
          ? makeLayerGridItem(child, child, sec, 1, appendRowToLayer)
          : makeLayerBlockItem(child, child, sec, 1));
      }
    }
    /* 371 — 층 올린 흐름 단위(data-z-layer)의 줄을 모아 두었다가 아래 떠 있는 토막의 제 층 자리로 옮긴다(Figma 한 줄 순서 · 지디 ㉮ ②) */
    const _liftRows = [];
    [...(sectionInner ? sectionInner.children : [])].forEach(ch => {
      const n0 = children.childElementCount;
      walkInnerChild(ch);
      if (ch.dataset?.zLayer) _liftRows.push([window.OverlayFloat?.flowLayerK?.(ch) || 0, [...children.children].slice(n0)]);
    });

    /* ★섹션 직속 플로팅 블록(확대·스티커·그라데이션·오버레이 텍스트…) — section-inner 의
       «형제»라 위 walkInnerChild 순회(section-inner 자식만 돈다)에 안 걸려 레이어패널에서
       통째로 빠졌다(2026-09-15, 현빈 실사용 재현 — 오버레이 전환 즉시 사라짐, 토글만 해도
       드래그 전부터 이미 그렇다). export-figma-json.js 가 같은 구조(「섹션 직속」이
       section-inner 순회 밖에 있다)로 먼저 겪은 맹점과 «같은 병»이다.
       ★«이름 나열» 대신 «성질»로 잡는다 — -block 로 끝나는 클래스가 있으면 콘텐츠.
       주석 도구 미리보기(annot-preview 등)·A/B 배지(variation-badge)·배경편집 프록시
       (sec-bg-proxy)는 -block 클래스가 «없어서» 이 판정 하나로 자동 제외된다. */
    const _ovRowAt = new Map();   // 371 — 떠 있는 것 → 그 줄이 들어간 자리(children 순번)
    [...sec.children]
      .filter(c => c !== sectionInner && c.nodeType === 1 && c.classList
        && [...c.classList].some(cn => cn.endsWith('-block')))
      .reverse()   // ★306 — 섹션 직속 떠 있는 토막 = 자유 층 · 위 줄 = 위에 그려짐(DOM 뒤)
      .map((c, i) => [c, i, parseInt(getComputedStyle(c).zIndex, 10) || 0])
      .sort((a, b) => b[2] - a[2] || a[1] - b[1]).map(([c]) => c)   // #297 ② — 층(z)이 다르면 그린 차례가 먼저(떠 있는 80 · 스티커 55 · 그라데이션 2/⌘] 79) · 같은 층은 DOM 뒤가 위
      .forEach(fc => {
        if (fc.dataset.overlayBlock === 'true') _ovRowAt.set(fc, children.childElementCount);
        if (fc.classList.contains('frame-block') && fc.dataset.textFrame === 'true') {
          // 오버레이 텍스트 — text-frame 래퍼는 투명, 내부 text-block을 직접 렌더 (drag target은 래퍼)
          const tb = fc.querySelector(':scope > .text-block');
          if (tb) children.appendChild(makeLayerBlockItem(tb, fc, sec, 1));
        } else if (fc.classList.contains('frame-block')) {
          children.appendChild(makeLayerFrameItem(fc, sec, appendRowToLayer));
        } else if (fc.classList.contains('group-block')) {
          children.appendChild(makeLayerGroupItem(fc, sec, appendRowToLayer));
        } else if (fc.classList.contains('asset-block')) {
          children.appendChild(makeLayerAssetItem(fc, fc, sec));
        } else if (layerHasKidsBox(fc)) {   /* ★표 한 자리에서 */
          children.appendChild(makeLayerGridItem(fc, fc, sec, 1, appendRowToLayer));   // G19 떠 있는 그리드 · G14 떠 있는 서클(B1) · ★1011t1C 인용구
        } else {
          children.appendChild(makeLayerBlockItem(fc, fc, sec, 1));
        }
      });

    if (_liftRows.length) {   // 371 — 떠 있는 것 k 번째(DOM 앞에서) 줄 «위»에 둔다 = 그것 위에 그려짐
      const _ovs = [...sec.children].filter(c => c.dataset?.overlayBlock === 'true');
      const _rowOf = (o) => (_ovRowAt.has(o) ? children.children[_ovRowAt.get(o)] : null);
      const _anchors = _liftRows.map(([k]) => _rowOf(_ovs[Math.min(k, _ovs.length) - 1]));   // 옮기기 «전»에 닻을 다 집는다(순번이 밀리기 전)
      _liftRows.forEach(([, rows], i) => { const at = _anchors[i]; if (at) rows.forEach(r => children.insertBefore(r, at)); });
    }

    // 레이어 패널 드롭존 (Row/Gap 단위 재배치)
    // rAF throttle: getLayerDragAfterItem 내 getBoundingClientRect 호출 최적화 (DBG-11)
    let _layerDragRafId = null;
    const _placeLayerLine = (clientY) => {
      clearLayerIndicators();
      /* 맨 끝이면 안내선도 끝 여백 앞에 — 놓으면 아래 insertIntoSec 이 여백 앞에 넣는다. 끝에 그리면 놓일 자리와 한 칸 어긋난다(S3 B-6). */
      const _lastItem = children.lastElementChild;
      const after = getLayerDragAfterItem(children, clientY)
        || (_lastItem?._dragTarget?.classList?.contains('gap-block') ? _lastItem : null);
      const indicator = document.createElement('div');
      indicator.className = 'layer-drop-indicator';
      if (after) children.insertBefore(indicator, after);
      else children.appendChild(indicator);
    };
    children.addEventListener('dragover', e => {
      e.preventDefault();
      e.stopPropagation();
      if (!window.layerDragSrc) return;
      if (_layerDragRafId) return;
      const clientY = e.clientY;
      _layerDragRafId = requestAnimationFrame(() => {
        _layerDragRafId = null;
        _placeLayerLine(clientY);
      });
    });
    children.addEventListener('dragleave', e => {
      if (!children.contains(e.relatedTarget)) clearLayerIndicators();
    });
    children.addEventListener('drop', e => {
      e.preventDefault();
      e.stopPropagation();
      if (!window.layerDragSrc) return;
      const dragTarget = window.layerDragSrc._dragTarget;
      /* 13249 ⑦ NEWGRID-CELL-DRAG-OUT-OF-GRID-01 — 칸은 자리: 섹션 목록에 놓으면 거절(옮김 0 · 이력 0). 같은 그리드 칸 순서는 _bindGridCellDrop 이 먼저 받음(13141 100) · 다중 끌기는 F1 이 칸 뺌 */
      if (window.isFrameGridCell?.(dragTarget)) {
        if (_layerDragRafId) { cancelAnimationFrame(_layerDragRafId); _layerDragRafId = null; }
        clearLayerIndicators(); window.layerDragSrc = null; window.layerMultiDragTargets = null;
        return;
      }
      /* 부하 때 rAF 전에 놓으면 안내선이 아직 없어 아래 insertIntoSec 이 끝 여백 뒤로 넣었다(S3 B-6 새 발견, 33 번 중 1 번). 놓는 자리로 지금 세운다. */
      if (_layerDragRafId) { cancelAnimationFrame(_layerDragRafId); _layerDragRafId = null; }
      if (!children.querySelector('.layer-drop-indicator')) _placeLayerLine(e.clientY);
      const indicator = children.querySelector('.layer-drop-indicator');

      /* ★「섹션의 끝」은 마지막 «직계» 갭이 아니라 마지막 «여백»이다.
         합쳐 넣은 몸(.section-merged-part)이 있으면 그 안이 진짜 끝이라,
         직계만 보면 이음매 갭을 집어 «두 몸 사이»에 꽂힌다. */
      const _lastGapDeep = (root) => {
        let cur = root, found = null;
        while (cur) {
          const gaps = [...cur.children].filter(c => c.classList.contains('gap-block'));
          if (gaps.length) found = gaps[gaps.length - 1];
          const lastPart = [...cur.children].reverse().find(c => c.classList.contains('section-merged-part'));
          if (!lastPart) break;
          cur = lastPart;
        }
        return found;
      };
      /* ★IAL-03 ①(188행) — 떠 있는 것은 흐름 순서 바꾸기로 .section-inner 에 넣지 않는다(그게 «흐름 줄 사이에 낀 떠 있는 상자»를 만들던 길).
         섹션 직속 떠 있는 채 화면 자리 그대로: 다음 줄이 섹션 직속이면 그 앞 · 흐름 줄이면 떠 있는 것 중 맨 뒤 · 맨 끝이면 맨 앞. */
      const _placeFloat = (domEl) => {
        const pe = posElOf(domEl);
        if (!isFloat(pe)) return false;
        const nextT = indicator?.nextElementSibling?._dragTarget || null;
        /* ★306 — 떠 있는 토막은 뒤집힌 목록(위 줄 = 위에 그려짐): 아래 줄이 떠 있는 것 = 그 «뒤»(위) · 아래 줄이 흐름(토막 위 = 맨 위) = 맨 뒤에 붙임(null) · 맨 아래 = 떠 있는 것 맨 앞(맨 아래 그림) */
        const firstFloat = () => [...sec.children].find(c => c !== pe && c !== sectionInner && [...c.classList].some(cn => cn.endsWith('-block'))) || null;
        let before;
        if (nextT && nextT.parentElement === sec) { before = nextT.nextElementSibling; if (before === pe) before = pe.nextElementSibling; }
        else before = nextT ? null : firstFloat();
        placeFloatInSection(pe, sec, before);
        return true;
      };
      const _tone = (el) => window.__gdTextTone?.syncFrameTextTone?.(el);   // 0.9.14 278 ③ — 레이어 끌어 넣기로 칠 프레임 안팎을 넘나든 글 = 문 ⓑ(캔버스 끌기와 같은 함수) · 각 갈래 pushHistory «앞»
      const insertIntoSec = (domEl) => {
        if (_placeFloat(domEl)) { _tone(domEl); return; }
        const wasFree = _fromFree(domEl);
        _insertIntoSec(domEl);
        const _live = _dropFreeCoords(domEl, wasFree) || domEl;   // 303 — 다시 태어났으면 산 쪽
        window.ensureTextFrame?.(_live);   // 레드팀 F7 — 칸에서 꺼낸 맨 글은 글 래퍼로(이 drop 의 이력 push 앞)
        _tone(_live);
      };
      const _insertIntoSec = (domEl) => {
        if (!indicator) { sectionInner.appendChild(domEl); window.syncAutoGridWidth?.(domEl); return; }   // ⛔이 return 이 아래 sync 를 건너뛰었다(D2)
        const nextEl = indicator.nextElementSibling;
        const nextTarget = nextEl?._dragTarget || null;
        /* ★기준 노드의 «실제 부모»에 넣는다.
           레이어는 상자 안을 같은 깊이로 «펴서» 보여주는데 삽입은 늘 sectionInner 로 했다.
           그래서 상자 안 항목을 한 칸만 옮겨도 블록이 상자 «밖»으로 튀어나와
           배경·좌우여백·좌표기준을 한꺼번에 잃었다(이 브랜치가 상자로 지키려던 셋). */
        const parent = nextTarget?.parentElement;
        const okParent = parent && (parent === sectionInner
          || (parent.classList.contains('section-merged-part') && sectionInner.contains(parent)));
        if (okParent) {
          parent.insertBefore(domEl, nextTarget);
        } else {
          const bottomGap = _lastGapDeep(sectionInner);
          if (bottomGap && bottomGap !== domEl && bottomGap.parentElement) {
            bottomGap.parentElement.insertBefore(domEl, bottomGap);
          } else sectionInner.appendChild(domEl);
        }
        window.syncAutoGridWidth?.(domEl);   // F3 후속 — 자동 폭 그리드를 새 자리에 맞춘다(떠나면 100%). 규약: grid-block.js syncAutoGridWidth
      };

      // Cross-boundary: overlay-tb → section
      if (dragTarget?.classList.contains('overlay-tb')) {
        dragTarget.classList.remove('overlay-tb');
        const rowInOverlay = dragTarget.closest('.asset-overlay > .row');
        if (rowInOverlay) {
          // overlay row → text-frame wrapper로 교체해서 삽입
          const tb = rowInOverlay.querySelector('.text-block');
          if (tb) {
            const tf = document.createElement('div');
            tf.className = 'frame-block'; tf.id = 'ss_' + Math.random().toString(36).slice(2, 9);
            tf.dataset.textFrame = 'true'; tf.dataset.bg = 'transparent';
            tf.style.cssText = 'background:transparent;width:100%;box-sizing:border-box;';
            tf.appendChild(tb);
            insertIntoSec(tf);
            rowInOverlay.remove();
          }
        } else {
          // direct overlayEl child: wrap in text-frame
          const tf = document.createElement('div');
          tf.className = 'frame-block'; tf.id = 'ss_' + Math.random().toString(36).slice(2, 9);
          tf.dataset.textFrame = 'true'; tf.dataset.bg = 'transparent';
          tf.style.cssText = 'background:transparent;width:100%;box-sizing:border-box;';
          tf.appendChild(dragTarget);
          insertIntoSec(tf);
        }
        clearLayerIndicators();
        buildLayerPanel();
        window.pushHistory();
        window.layerDragSrc = null;
        return;
      }

      // Cross-boundary: overlay gap-block → section
      if (dragTarget?.classList.contains('gap-block') && dragTarget?.closest('.asset-overlay')) {
        insertIntoSec(dragTarget);
        clearLayerIndicators();
        buildLayerPanel();
        window.pushHistory();
        window.layerDragSrc = null;
        return;
      }

      // 다중선택 이동: shift+클릭으로 선택된 여러 블록 한번에 이동
      if (window.layerMultiDragTargets?.length > 1) {
        const targets = window.layerMultiDragTargets;
        // 삽입 기준점 확정 (이동 대상 중 하나면 skip)
        let refNode = null;
        if (indicator) {
          const nextEl = indicator.nextElementSibling;
          refNode = nextEl?._dragTarget || null;
          if (refNode && targets.includes(refNode)) refNode = null;
        }
        // 현재 DOM 순서 유지하며 정렬
        const sorted = [...targets].sort((a, b) => {
          const pos = a.compareDocumentPosition(b);
          if (pos & Node.DOCUMENT_POSITION_FOLLOWING) return -1;
          if (pos & Node.DOCUMENT_POSITION_PRECEDING) return 1;
          return 0;
        });
        sorted.forEach(target => {
          if (_placeFloat(target)) { _tone(target); return; }   // IAL-03 ① — 위 한 줄 갈래와 같은 규칙
          const wasFree = _fromFree(target);
          if (refNode && sectionInner.contains(refNode)) sectionInner.insertBefore(target, refNode);
          else sectionInner.appendChild(target);
          const live = _dropFreeCoords(target, wasFree) || target;   // FRAME-ABSOLUTE-COORDS-IN-STACK-SECTION-01 — 위 한 줄 갈래와 같은 규칙 · 303 다시 태어났으면 산 쪽
          window.syncAutoGridWidth?.(live);   // F3 후속 — 자동 폭 그리드를 새 자리에 맞춘다(떠나면 100%). 규약: grid-block.js syncAutoGridWidth
          _tone(live);
        });
        clearLayerIndicators();
        buildLayerPanel();
        window.pushHistory();
        window.layerDragSrc = null;
        window.layerMultiDragTargets = null;
        return;
      }

      // Normal: reorder within section
      insertIntoSec(dragTarget);
      clearLayerIndicators();
      buildLayerPanel();
      window.pushHistory?.('블록 순서 변경'); // FIX-LP-02: normal drop 시 undo 지원
      window.layerDragSrc = null;
      window.layerMultiDragTargets = null;
    });

    sectionEl.appendChild(header);
    sectionEl.appendChild(children);
    panel.appendChild(sectionEl);

    // collapsed 상태 복원 (섹션 헤더만)
    if (collapsedSections.has(String(sIdx))) sectionEl.classList.add('collapsed');

    sec._layerEl = sectionEl;
    sec._layerHeader = header;
    sectionEl._canvasSec = sec;

    // 섹션 헤더 드래그 (섹션 순서 변경)
    header.setAttribute('draggable', 'true');
    header.addEventListener('dragstart', e => {
      if (nameEl.classList.contains('editing')) { e.preventDefault(); return; }
      e.stopPropagation();
      window.layerSectionDragSrc = { sec, sectionEl };
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', '');
      const ghost = document.createElement('div');
      ghost.style.cssText = 'position:fixed;top:-9999px;width:1px;height:1px;';
      document.body.appendChild(ghost);
      e.dataTransfer.setDragImage(ghost, 0, 0);
      setTimeout(() => ghost.remove(), 0);
      requestAnimationFrame(() => sectionEl.classList.add('layer-section-dragging'));
    });
    header.addEventListener('dragend', () => {
      sectionEl.classList.remove('layer-section-dragging');
      clearLayerSectionIndicators();
      window.layerSectionDragSrc = null;
    });
}

// GAP-003: buildLayerPanel 후처리(variation 그룹화·row-group collapse 기본값·a11y) — 전체 재빌드 경로 전용.
/* 꼬리 후처리 둘 — 통째(_buildLayerPanelTail)와 «바뀐 줄만»(refreshLayerFrames)이 같은 몸을 쓴다(P1.5 ㉯ 에서 꺼냄 · 몸 무변). */
function _applyRowGroupCollapse(root) {
  [...(root.matches?.('.layer-row-group') ? [root] : []), ...root.querySelectorAll('.layer-row-group')].forEach(g => {
    const id = _rowGroupKey(g);
    if (!id) {
      // id 없으면 매번 신규로 간주 → collapsed
      if (!g.classList.contains('collapsed')) g.classList.add('collapsed');
      return;
    }
    if (_seenRowGroupIds.has(id)) {
      // 이미 본 row-group: 사용자가 펼친 적이 있으면 펼침 유지, 아니면 닫힌 채 유지
      if (_expandedRowGroupIds.has(id)) g.classList.remove('collapsed');
      else if (!g.classList.contains('collapsed')) g.classList.add('collapsed');
    } else {
      // 신규 row-group → collapsed
      if (!g.classList.contains('collapsed')) g.classList.add('collapsed');
      _seenRowGroupIds.add(id);
    }
  });
}
function _applyRowA11y(root) {
  [...(root.matches?.('.layer-item, .layer-row-header') ? [root] : []), ...root.querySelectorAll('.layer-item, .layer-row-header')].forEach(row => {
    if (row.getAttribute('role')) return;
    row.tabIndex = 0;
    row.setAttribute('role', 'button');
    const nm = row.querySelector('.layer-item-name')?.textContent?.trim();
    const ty = row.querySelector('.layer-item-type')?.textContent?.trim();
    if (nm) row.setAttribute('aria-label', `${nm}${ty ? ' ' + ty : ''}`);
    row.addEventListener('keydown', e => window.layerRowKey?.(e, row, (row.closest('.layer-row-group') || row)._dragTarget));   // 리뷰3 D(C7c) — 이미 골라진 줄 Enter 는 캔버스 길로(layer-panel-items _rowKey)
  });
}

function _buildLayerPanelTail(panel, collapsedSections) {

  // variation 그룹 포스트 처리: A/B 쌍을 wrapper로 묶기
  const varGroups = new Map();
  document.querySelectorAll('.section-block[data-variation-group]').forEach(sec => {
    const gid = sec.dataset.variationGroup;
    if (!varGroups.has(gid)) varGroups.set(gid, []);
    varGroups.get(gid).push(sec);
  });
  varGroups.forEach((secs, gid) => {
    const firstLayerEl = secs[0]?._layerEl;
    if (!firstLayerEl) return;

    // Normalize variation labels — fix A/A/B style duplicates
    const VLABELS = ['A', 'B', 'C', 'D', 'E'];
    secs.sort((a, b) => {
      const ai = VLABELS.indexOf(a.dataset.variation);
      const bi = VLABELS.indexOf(b.dataset.variation);
      if (ai !== bi) return ai - bi;
      const pos = a.compareDocumentPosition(b);
      return pos & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;
    });
    secs.forEach((s, i) => {
      const expected = VLABELS[i] || String.fromCharCode(65 + i);
      if (s.dataset.variation !== expected) {
        s.dataset.variation = expected;
        const badge = s.querySelector('.variation-badge');
        if (badge) {
          badge.className = `variation-badge variation-badge-${expected.toLowerCase()}`;
          badge.textContent = expected;
          badge.title = `${expected}안 — 클릭하여 다음 안으로 전환`;
        }
      }
    });

    const wrapper = document.createElement('div');
    wrapper.className = 'layer-variation-group';
    wrapper._gid = gid;
    wrapper._secs = secs;
    const groupHeader = document.createElement('div');
    groupHeader.className = 'layer-variation-header';
    const activeV = secs.find(s => s.dataset.variationActive === '1')?.dataset.variation || 'A';
    const activeIdx = VLABELS.indexOf(activeV);
    const nextV = VLABELS[(activeIdx + 1) % secs.length];
    const labelSpan = document.createElement('span');
    labelSpan.textContent = `Variant (${secs.map(s => s.dataset.variation).join('/')})`;
    labelSpan.style.cursor = 'pointer';
    labelSpan.title = '활성 베리에이션 선택';
    labelSpan.addEventListener('click', e => {
      e.stopPropagation();
      const active = secs.find(s => s.dataset.variationActive === '1') || secs[0];
      if (active && window.selectSection) window.selectSection(active, true);
    });
    groupHeader.appendChild(labelSpan);
    const toggleBtn = document.createElement('button');
    toggleBtn.className = 'layer-variation-toggle';
    toggleBtn.textContent = `▷ ${nextV}`;
    toggleBtn.title = '다음 베리에이션으로 전환';
    toggleBtn.onclick = () => { if (window.toggleVariation) window.toggleVariation(secs[0]); };
    groupHeader.appendChild(toggleBtn);
    const addBtn = document.createElement('button');
    addBtn.className = 'layer-variation-add';
    addBtn.textContent = '+';
    addBtn.title = '베리에이션 추가 (최대 E)';
    addBtn.disabled = secs.length >= 5;
    addBtn.onclick = () => { if (window.addVariation) window.addVariation(secs[0]); };
    groupHeader.appendChild(addBtn);
    const delBtn = document.createElement('button');
    delBtn.className = 'layer-variation-del';
    delBtn.textContent = '×';
    delBtn.title = 'Variant 그룹 전체 삭제';
    delBtn.onclick = e => {
      e.stopPropagation();
      if (secs.some(s => window.isSectionProtected?.(s))) { window.showToast?.('🔒 보호된 섹션입니다 — 🔒 버튼으로 보호 해제 후 삭제하세요'); return; }
      if (window.pushHistory) window.pushHistory();
      secs.forEach(s => s.remove());
      if (window.deselectAll) window.deselectAll();
      if (window.buildLayerPanel) window.buildLayerPanel();
      window.scheduleAutoSave?.();
    };
    groupHeader.appendChild(delBtn);
    const resolveBtn = document.createElement('button');
    resolveBtn.className = 'layer-variation-resolve';
    resolveBtn.textContent = '✓ 확정';
    resolveBtn.title = '현재 활성 베리에이션으로 확정 (나머지 삭제)';
    resolveBtn.onclick = e => {
      e.stopPropagation();
      const active = secs.find(s => s.dataset.variationActive === '1') || secs[0];
      if (active && window.resolveVariation) window.resolveVariation(active);
    };
    groupHeader.appendChild(resolveBtn);
    panel.insertBefore(wrapper, firstLayerEl);
    secs.forEach(s => { if (s._layerEl) wrapper.appendChild(s._layerEl); });
    wrapper.insertBefore(groupHeader, wrapper.firstChild);
    secs.forEach((s, idx) => {
      if (s._layerEl && s.dataset.variationActive === '0') {
        s._layerEl.classList.add('layer-section-inactive-var');
        s._layerEl.classList.add('collapsed');
      }
      // 개별 variant 삭제 버튼 (그룹에 2개 이상 남아있을 때만 표시)
      if (s._layerHeader) {
        const existingDelBtn = s._layerHeader.querySelector('.layer-variant-del');
        if (existingDelBtn) existingDelBtn.remove();
        const varDelBtn = document.createElement('button');
        varDelBtn.className = 'layer-variant-del';
        varDelBtn.textContent = '×';
        varDelBtn.title = `${['A','B','C','D','E'][idx] || idx+1}안 삭제`;
        varDelBtn.onclick = e => {
          e.stopPropagation();
          if (secs.length <= 1) return; // 마지막 하나는 삭제 불가
          if (window.isSectionProtected?.(s)) { window.showToast?.('🔒 보호된 섹션입니다 — 🔒 버튼으로 보호 해제 후 삭제하세요'); return; }
          if (window.pushHistory) window.pushHistory();
          // 삭제 대상이 active이면 다른 variant를 active로 전환
          if (s.dataset.variationActive === '1') {
            const next = secs.find(other => other !== s);
            if (next) { next.dataset.variationActive = '1'; next.style.display = ''; }
          }
          s.remove();
          if (window.deselectAll) window.deselectAll();
          if (window.buildLayerPanel) window.buildLayerPanel();
          window.scheduleAutoSave?.();
        };
        s._layerHeader.appendChild(varDelBtn);
      }
    });
  });

  // LP-COLLAPSE-DEFAULT: row-group collapsed 기본값 적용
  // - 처음 보는 row-group → collapsed (사용자 미접촉 = 닫혀있어야 함)
  // - 기존 seen + expanded 상태 → 펼친 채로 유지
  // - variation inactive 처럼 buildLayerPanel 도중 강제로 .collapsed 가 부여된 경우는 그대로 보존
  _applyRowGroupCollapse(panel);

  // a11y(N8): 키보드 포커스/활성화를 모든 인터랙티브 레이어 행에 보장 (개별 생성부 누락 방지 후처리).
  _applyRowA11y(panel);

  if (window.buildFilePageSection) window.buildFilePageSection();

  // Inspector 탭이 활성화 상태이면 실시간 갱신
  if (document.querySelector('.tab-btn[data-tab="inspector"]')?.classList.contains('active')) {
    window.renderInspectorPanel?.();
  }
}

// LP-COLLAPSE-DEFAULT: chevron 클릭 후 collapsed 상태를 _expandedRowGroupIds에 동기화
// 한 번만 panel-body 에 바인딩 (delegated, bubble phase). row-group 내부의 inline 토글이 먼저 실행된 후
// 이 핸들러가 .collapsed 최종 상태를 읽어 set 을 업데이트한다.
(function bindRowGroupCollapseSync() {
  const init = () => {
    const panel = document.getElementById('layer-panel-body');
    if (!panel || panel._lpCollapseSyncBound) return;
    panel._lpCollapseSyncBound = true;
    // capture phase: row-group 내부 inline 핸들러가 stopPropagation을 부르더라도 capture는 먼저 실행됨.
    // microtask로 후처리하여 inline 토글이 적용된 최종 .collapsed 상태를 읽고 sync.
    panel.addEventListener('click', e => {
      const chev = e.target.closest && e.target.closest('.layer-chevron');
      if (!chev) return;
      const group = chev.closest('.layer-row-group');
      if (!group || !panel.contains(group)) return;
      Promise.resolve().then(() => {
        const id = _rowGroupKey(group);
        if (!id) return;
        if (group.classList.contains('collapsed')) _expandedRowGroupIds.delete(id);
        else _expandedRowGroupIds.add(id);
      });
    }, true);
  };
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();

/* ★긴 레이어 이름이 «…»로 잘렸을 때 전체를 보여준다 (T-101 ②, 2026-09-21 smallux)
     재현(실앱 9550, 레이어 이름을 「상단 히어로 대표 이미지 — 가을 신상 컬렉션 메인컷」으로
       바꾼 뒤 실측): .layer-item-name 의 clientWidth 120 < scrollWidth 222 = 잘림,
       그런데 그 span 에도 조상 행(.layer-item/.layer-children/.layer-section)에도 title 이
       전부 null → 마우스를 올려도 볼 길이 없다. 잘림은 css/editor-panels.css:1250 의
       text-overflow:ellipsis 다(그건 그대로 둔다 — 폭이 좁은 패널이라 자르는 게 맞다).
   ⛔이름표를 «이름을 찍는 자리»마다 붙이지 않는다 — layer-panel-items.js 안에만
     .layer-item-name 을 만드는 곳이 여섯 군데고(makeLayerBlockItem·Group·Asset·RowGroup·
     Frame…), 이름은 addLayerRename 이 textContent 만 갈아끼워 바꾸기도 한다. 그런 손목록은
     반드시 늙는다(이 레포가 반복해서 다친 자리).
   ⇒ 성질로 판정한다 — 마우스가 올라온 «그 노드»에서 그 순간 실제로 잘렸는지를 재고
     (scrollWidth > clientWidth) 그때만 이름표를 건다. 새 렌더러가 생겨도, 이름을 바꿔도,
     패널 폭을 넓혀 잘림이 풀려도 따라온다.
   ★delegated + mouseover 인 이유 — 패널은 buildLayerPanel 이 innerHTML 로 통째로 갈아치우므로
     행마다 건 리스너는 매번 날아간다. 패널 자신에 한 번만 건다(bindRowGroupCollapseSync 와 같은 꼴).
   ⛔이름을 «고치는 중»(contenteditable)엔 안 건다 — 편집 중 이름표가 뜨면 커서를 가린다. */
export function installLayerNameTooltips(panelEl) {
  const panel = panelEl || document.getElementById('layer-panel-body');
  if (!panel || panel._lpNameTipBound) return panel || null;
  panel._lpNameTipBound = true;
  panel.addEventListener('mouseover', e => {
    const el = e.target && e.target.closest && e.target.closest('.layer-item-name, .layer-section-name');
    if (!el || !panel.contains(el)) return;
    syncLayerNameTooltip(el);
  });
  return panel;
}

/** 한 이름 노드의 이름표를 «지금 잘렸는가»로 다시 판정한다. (검사에서도 직접 부른다) */
export function syncLayerNameTooltip(el) {
  if (!el) return null;
  if (el.isContentEditable || el.classList.contains('editing')) { el.removeAttribute('title'); return null; }
  const full = (el.textContent || '').trim();
  /* +1 = 소수점 폭 반올림 여유. 안 주면 안 잘린 이름에도 이름표가 붙는 일이 생긴다. */
  const clipped = el.scrollWidth > el.clientWidth + 1;
  if (clipped && full) { el.setAttribute('title', full); return full; }
  el.removeAttribute('title');
  return null;
}

(function bindLayerNameTooltips() {
  const init = () => installLayerNameTooltips();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();

window.installLayerNameTooltips = installLayerNameTooltips;
window.syncLayerNameTooltip     = syncLayerNameTooltip;

let _syncScrollRaf = 0;
export function syncLayerActive(sec) {
  document.querySelectorAll('.layer-section-header').forEach(h => h.classList.remove('active'));
  document.querySelectorAll('.layer-variation-group').forEach(g => g.classList.remove('active'));
  if (sec && sec._layerHeader) {
    sec._layerHeader.classList.add('active');
    // 섹션 선택 시 좌측 레이어 패널에서 해당 섹션으로 즉시 스크롤
    const layerEl = sec._layerSectionEl || sec._layerHeader.closest('.layer-section');
    if (layerEl) {
      // GAP-003: 강제 동기 reflow(offsetTop 읽기)+scrollIntoView를 rAF로 지연·코얼레스.
      // add마다 패널 전체 레이아웃을 강제하던 per-add O(n) 비용을 임계경로에서 제거(연속 선택은 마지막만 스크롤).
      // layer-panel-body는 overflow:visible이라 scrollBody가 실제 스크롤 컨테이너 — minHeight 갱신 후 스크롤.
      if (_syncScrollRaf) cancelAnimationFrame(_syncScrollRaf);
      _syncScrollRaf = requestAnimationFrame(() => {
        _syncScrollRaf = 0;
        const layerBody = document.getElementById('layer-panel-body');
        if (layerBody) {
          const lastSec = layerBody.querySelector('.layer-section:last-child');
          const contentH = lastSec ? (lastSec.offsetTop + lastSec.offsetHeight) : 0;
          if (contentH > layerBody.clientHeight) {
            layerBody.style.minHeight = contentH + 'px';
          }
        }
        layerEl.scrollIntoView({ behavior: 'instant', block: 'nearest' });
      });
    }
  }
  if (sec && sec.dataset.variationGroup) {
    const gid = sec.dataset.variationGroup;
    document.querySelectorAll('.layer-variation-group').forEach(g => {
      if (g._gid === gid) g.classList.add('active');
    });
  }
}

export function highlightBlock(block, layerItem) {
  /* 현빈 13038 79 — 칸 안 콘텐츠 고름의 «모든» 길(글·에셋·도형·아이콘… 블럭마다 제 손잡이 길이 따로라 showHandlesFor 를 안 타는 길이 있었다 — 에셋 클릭 block-drag.js:1716)이
     여기를 부른다(고름 → 레이어 줄 맞춤) ⇒ 그 그리드 열·행 손잡이 유지를 한 자리에서. 칸·호스트·그리드 밖 = frameGridHandlesForInner 가 아무것도 안 함 */
  window.frameGridHandlesForInner?.(document.getElementById('ss-handles-overlay'), block);
  if (block && block.closest && block.closest('[data-layout="grid"]')) layerItem = _revealGridAncestors(block) || layerItem;   // P1.5 ⑵-b 칸 자동 펼침
  document.querySelectorAll('.layer-item').forEach(i => { i.classList.remove('active'); i.style.background = ''; });
  document.querySelectorAll('.layer-row-header.active').forEach(h => h.classList.remove('active'));
  if (layerItem) {
    layerItem.classList.add('active');
    // scrollBody(layers-section-body)가 실제 스크롤 컨테이너 — 콘텐츠 높이 보장 후 스크롤
    const layerBody = document.getElementById('layer-panel-body');
    if (layerBody) {
      const lastSec = layerBody.querySelector('.layer-section:last-child');
      const contentH = lastSec ? (lastSec.offsetTop + lastSec.offsetHeight) : 0;
      if (contentH > layerBody.clientHeight) {
        layerBody.style.minHeight = contentH + 'px';
      }
    }
    layerItem.scrollIntoView({ behavior: 'instant', block: 'nearest' });
  }
}

/* 캔버스에서 row 선택 시 레이어 패널 row 헤더 하이라이트 */
export function syncLayerRow(rowEl) {
  document.querySelectorAll('.layer-row-header').forEach(h => h.classList.remove('active'));
  if (!rowEl) return;
  /* wrapper._dragTarget === rowEl 인 wrapper의 첫번째 .layer-row-header */
  const panel = document.getElementById('layer-panel-body');
  if (!panel) return;
  panel.querySelectorAll('.layer-section').forEach(sec => {
    sec.querySelectorAll('.layer-row-wrapper, .layer-row-group').forEach(wrapper => {
      if (wrapper._dragTarget === rowEl) {
        const h = wrapper.querySelector(':scope > .layer-row-header');
        if (h) h.classList.add('active');
      }
    });
  });
}

// GAP-003: 신규 섹션 1개만 레이어행 추가 — 전체 재구성(O(n)/call → O(n²)) 회피, per-add O(1).
// 안전 폴백(정확성 우선): 패널 미구축 / 섹션 못찾음 / 마지막 아님(중간삽입) / variation 그룹 → 전체 재빌드.
export function appendLayerSection(sec) {
  const panel = document.getElementById('layer-panel-body');
  if (!panel) return;
  const sections = [...document.querySelectorAll('.section-block:not([data-ghost])')];
  const si = sections.indexOf(sec);
  if (si === -1 || si !== sections.length - 1 || (sec.dataset && sec.dataset.variationGroup) || !panel.querySelector('.layer-section')) {
    buildLayerPanel();
    return;
  }
  buildLayerSectionRow(sec, si, panel, new Set());
  // 신규 섹션 행 한정 후처리(a11y role + row-group collapse 기본값) — 전체 panel 순회 회피
  const el = sec._layerEl;
  if (el) {
    el.querySelectorAll('.layer-item, .layer-row-header').forEach(row => {
      if (row.getAttribute('role')) return;
      row.tabIndex = 0;
      row.setAttribute('role', 'button');
      const nm = row.querySelector('.layer-item-name')?.textContent?.trim();
      const ty = row.querySelector('.layer-item-type')?.textContent?.trim();
      if (nm) row.setAttribute('aria-label', `${nm}${ty ? ' ' + ty : ''}`);
      row.addEventListener('keydown', e => window.layerRowKey?.(e, row, (row.closest('.layer-row-group') || row)._dragTarget));
    });
    el.querySelectorAll('.layer-row-group').forEach(g => { if (!g.classList.contains('collapsed')) g.classList.add('collapsed'); });
  }
  if (window.buildFilePageSection) window.buildFilePageSection();
}

/* P1.5 ㉯(261125 · 지디 GO) — 드롭으로 바뀐 «프레임 줄만» 갈아 끼운다(통째 다시 짓기 0). 인텔 S8: 드롭 작업 안 레이어 통째 = 패스 요소 ≈935.
   frames = 옛 부모·새 부모(글 프레임은 투명 줄이라 그 위 비글자 프레임으로). 바깥 것만 다시 짓는다(안 것은 따라 지어진다).
   아직 안 지은(접힌 채 늦게 짓는 _lazyFill) 줄은 할 일 없음 — 펼칠 때 지금 DOM 으로 짓는다.
   안전 폴백(정확성 우선): 섹션 밖에서 왔거나 · 줄을 못 찾거나 · 짓기 문맥(섹션 줄 짓기·깊이)이 없으면 통째. 반환 = 통째로 갔으면 false. */
export function refreshLayerFrames(frames) {
  const panel = document.getElementById('layer-panel-body');
  const fs = [...new Set(frames.map((f) => f && (f.matches?.('.frame-block[data-text-frame]') ? f.parentElement?.closest('.frame-block:not([data-text-frame])') : f)))];
  if (!panel || fs.some((f) => !f || !f.isConnected || !f.matches('.frame-block'))) { buildLayerPanel(); return false; }
  const outer = fs.filter((f) => !fs.some((g) => g !== f && g.contains(f)));
  const plan = [];
  for (const f of outer) {
    const node = (f._layerGroup && f._layerGroup.isConnected) ? f._layerGroup : (f._layerItem && f._layerItem.isConnected && !f._layerItem.matches('.layer-row-header') ? f._layerItem : null);
    if (!node) {
      const lazyAnc = (() => { for (let p = f.parentElement?.closest('.frame-block'); p; p = p.parentElement?.closest('.frame-block')) if (p._layerGroup?._lazyFill) return true; return false; })();
      if (lazyAnc) continue;   // 아직 안 지은 자리 — 펼칠 때 지금 DOM 으로
      buildLayerPanel(); return false;
    }
    const sec = f.closest('.section-block');
    if (!panel.contains(node) || !sec?._layerAppendRow || typeof f._layerDepth !== 'number') { buildLayerPanel(); return false; }
    plan.push({ f, node, sec });
  }
  for (const { f, node, sec } of plan) {
    const fresh = makeLayerFrameItem(f, sec, sec._layerAppendRow, f._layerDepth);
    fresh._dragTarget = node._dragTarget;
    node.replaceWith(fresh);
    _applyRowGroupCollapse(fresh);
    _applyRowA11y(fresh);
  }
  if (window.buildFilePageSection) window.buildFilePageSection();
  if (document.querySelector('.tab-btn[data-tab="inspector"]')?.classList.contains('active')) window.renderInspectorPanel?.();
  return true;
}

// Backward compat
window.buildLayerPanel = buildLayerPanel;

/* ★#264(현빈 «시안대로 가자» · 지디 · 시안 8910 c21d554fe/91dad2e2a) — 섹션 F 핫키 딱지 한 벌(레이어 섹션 줄 · 우측패널 섹션 머리).
   읽기만 = 옛 localStorage 'section-fkey-map' 그대로(등록·풀기 = js/editor.js keydown · 지운 섹션 걷기 = editor.js forgetSectionFkeys). */
function sectionFkeyOf(sec) {
  if (!sec) return '';
  if (window.isEasterEggEnabled && !window.isEasterEggEnabled('fkeyHotkeys')) return '';   // (나) 키 기능 끔 = 딱지 0(keydown 과 같은 문)
  let m = {}; try { m = JSON.parse(localStorage.getItem('section-fkey-map') || '{}') || {}; } catch (_) {}
  return Object.keys(m).filter((k) => m[k] && (m[k] === sec.id || m[k] === sec.dataset?.name)).sort().map((k) => 'F' + k).join(' ');
}
/** 레이어 섹션 줄 머리 하나의 F 딱지(layer-panel.js buildLayerSectionRow 도 이것만 부름 = 한 벌) */
function syncSectionFkeyLayerHeader(h, sec) {
  if (!h) return;
  const fk = sectionFkeyOf(sec);
  let b = h.querySelector(':scope > [data-sec-fkey]');
  if (!fk) { b?.remove(); return; }
  if (!b) { b = document.createElement('span'); b.className = 'layer-item-type'; b.dataset.secFkey = '1'; }   // 다른 줄 타입 라벨(GAP·TEXT)과 같은 꼴·열
  b.textContent = fk; b.title = fk + ' = 이 섹션으로 이동 · ⇧' + fk.split(' ')[0] + ' 다시 = 풀기';
  h.appendChild(b);   // 맨 끝 = 라벨 열(눈 단추·메모 앞에 안 낌)
}
function syncSectionFkeyBadges() {
  document.querySelectorAll('.layer-section[data-sec-id] > .layer-section-header').forEach((h) => syncSectionFkeyLayerHeader(h, document.getElementById(h.parentElement.dataset.secId)));
  const P = document.getElementById('panel-right'), idEl = P?.querySelector('.prop-block-label .prop-block-id[data-copy-id]'), nm = P?.querySelector('.prop-block-label .prop-block-name');
  if (!nm) return;
  const sec = idEl && document.getElementById(idEl.dataset.copyId), fk = sec?.classList.contains('section-block') ? sectionFkeyOf(sec) : '';
  let pb = nm.querySelector(':scope > [data-sec-fkey]');
  if (!fk) { pb?.remove(); return; }
  if (!pb) { pb = document.createElement('span'); pb.className = 'tb-badge tb-badge--pill'; pb.dataset.secFkey = '1'; nm.appendChild(pb); }   // 공용 배지(#196 과 같은 꼴)
  pb.textContent = fk;
}
window.syncSectionFkeyBadges = syncSectionFkeyBadges;
/* 네갭 리뷰(e083b2e77): 설정 창에서 F 핫키 끄고 켜거나 «끔 저장» 사용자가 앱을 열 때 = 다음 다시 그림 기다리지 않고 딱지 맞춤(scratchpad-link.js:859 와 같은 두 줄) */
window.addEventListener('settings:ready', syncSectionFkeyBadges);
window.addEventListener('settings:changed', syncSectionFkeyBadges);
window.refreshLayerFrames = refreshLayerFrames;
window.appendLayerSection = appendLayerSection;
window.syncLayerActive = syncLayerActive;
window.syncLayerRow    = syncLayerRow;
window.highlightBlock  = highlightBlock;

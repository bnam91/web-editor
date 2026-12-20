/* ══════════════════════════════════════
   AI Section Fill — 섹션 안 text-block 일괄 채우기
   - 버튼 클릭 → 프롬프트 UI 오픈 → Gemini 호출 → 미리보기 → 적용
   - UI 구현체는 _openAIFillUI_impl() 한 함수에 모여있어 브랜치별로 교체 가능.
══════════════════════════════════════ */

import { isGoyaAssetUrl, parseGoyaAssetUrl, makeElectronAssetReader } from './io/goya-asset-inline.js';
/* ★텍스트 블록의 «글자 자리»는 ai-text-slots.js 한 곳에서 정한다 — 읽기(collect)·쓰기(apply)가 같은 정본을 쓴다.
   (2026-10-03 AI 묶음 A: 두 벌이던 셀렉터 명부가 어긋나 말풍선·불릿·라이너 구조가 래퍼째 지워졌다.) */
import { findTextSlot, readTextSlot, writeTextSlot, writeFilledText as _writeFilledText } from './ai-text-slots.js';
/* ★242(+243) — 미리보기에 모델 글을 심을 때 쓰는 이스케이프. ⛔새로 짓지 않는다 — 패널들이 이미 쓰는 정본(js/props/_helpers.js · 다섯 글자 & < > " ') */
import { escHtml } from './props/_helpers.js';
/** #436 — 섹션 툴바 AI 단추 아이콘 한 벌(처음 그림 block-factory · 다시 세움 _ensureAIFillButton 둘 다 이것) */
export const AI_FILL_ICON_SVG = '<svg viewBox="0 0 12 12" width="11" height="11" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:middle"><path d="M6 1.2 L7 4.6 L10.4 5.6 L7 6.6 L6 10 L5 6.6 L1.6 5.6 L5 4.6 Z"/><path d="M10 1.2 L10 2.8 M9.2 2 L10.8 2"/></svg>';

/* ── 스크래치 토큰(#sp_xxxxxx) 첨부 시 goya-asset:// → base64 data URL 재인라인 ──
 * 왜 필요한가 — 「저장 전엔 되고 저장 후엔 안 됐다」:
 *   스크래치 패드 이미지의 src는 «붙여넣은 직후엔» base64 data URL이지만,
 *   프로젝트를 한 번 저장하면 externalizeScratchpad(js/scratch-pad.js)가 이미지를
 *   `goya-asset://<projectId>/<hash>.<ext>` 로 «외부화»하고 IndexedDB src까지 갱신한다.
 *   그 뒤 프롬프트에 #sp_xxxxxx 토큰을 넣으면 그 goya-asset URL이 그대로
 *   imageDataUrls 에 실려 Gemini 호출로 넘어가고, services/geminiService.js 의
 *   base64 파서가 거절해 「이미지 dataURL 형식 오류」가 났다.
 *   ⇒ 첨부에 넣기 «전» 마지막 문에서 data URL로 되돌린다. 변환 도구는
 *     export-html.js / export-figma-json.js 가 쓰는 것과 동일(goya-asset-inline.js).
 * ★실패는 조용히 넘기지 않는다 — 첨부에서 빼고 어느 토큰이 실패했는지 토스트로 알린다
 *   (`?? alert(...)` 금지: showToast 가 undefined 를 반환해 네이티브 alert 이 렌더러를 얼린다).
 * ────────────────────────────────────────────────────────────────── */
async function _scratchSrcToDataUrl(url) {
  const parsed = parseGoyaAssetUrl(url);
  const reader = makeElectronAssetReader();   // 웹/IPC 미가용이면 null
  if (!parsed || !reader) return null;
  try {
    const dataUri = await reader(parsed.projectId, parsed.filename);
    return (typeof dataUri === 'string' && dataUri.startsWith('data:')) ? dataUri : null;
  } catch (err) {
    console.warn('[ai-section-fill] 스크래치 asset 인라인 실패:', url, err);
    return null;
  }
}

/** 섹션에서 채우기 대상 수집 (DOM 순서)
   - .text-block — 직접 textContent 교체
   - .canvas-block[data-card-mode="simple"] — data-cards JSON 배열의 title/desc
   - .step-block — data-steps 배열의 title/desc
   - .chat-block — data-messages 배열의 text
   ID 규칙(가상):
     text-block:     <tb.id>
     canvas card:    cv:<cvb.id>:<idx>:title  /  cv:<cvb.id>:<idx>:desc
     step:           st:<sb.id>:<idx>:title   /  st:<sb.id>:<idx>:desc
     chat msg:       ch:<chb.id>:<idx>:text
*/
function collectSectionTextBlocks(sec) {
  if (!sec) return [];
  const items = [];
  // DOM 순서 보존을 위해 통합 셀렉터로 한 번에 순회
  const all = sec.querySelectorAll(
    '.text-block, .canvas-block, .step-block, .chat-block, .table-block, .label-group-block, .graph-block, .icon-text-block, .laurel-block'
  );
  all.forEach(el => {
    if (el.classList.contains('text-block')) {
      // 글자 자리(일반·불릿·말풍선·라이너)는 정본 findTextSlot 이 정한다 — 쓰기(applyAIReplacements)와 같은 것.
      // ⛔자리를 못 찾은 블록은 «보내지 않는다» — 보내면 돌아온 글자를 쓸 곳이 래퍼뿐이다.
      const slot = findTextSlot(el);
      if (!slot) return;
      items.push({ id: el.id, style: slot.style, current: readTextSlot(slot).trim() });
      return;
    }
    if (el.classList.contains('canvas-block') && el.dataset.cardMode === 'simple') {
      let cards = [];
      try { cards = JSON.parse(el.dataset.cards || '[]'); } catch (_) {}
      const cols = parseInt(el.dataset.gridCols) || 1;
      const rows = parseInt(el.dataset.gridRows) || 1;
      const total = cols * rows;
      for (let i = 0; i < total; i++) {
        const c = cards[i] || {};
        items.push({ id: `cv:${el.id}:${i}:title`, style: 'card-title', current: (c.title || '').trim() });
        items.push({ id: `cv:${el.id}:${i}:desc`,  style: 'card-desc',  current: (c.desc  || '').trim() });
      }
      return;
    }
    if (el.classList.contains('step-block')) {
      let steps = [];
      try { steps = JSON.parse(el.dataset.steps || '[]'); } catch (_) {}
      steps.forEach((s, i) => {
        items.push({ id: `st:${el.id}:${i}:title`, style: 'step-title', current: (s.title || '').trim() });
        items.push({ id: `st:${el.id}:${i}:desc`,  style: 'step-desc',  current: (s.desc  || '').trim() });
      });
      return;
    }
    if (el.classList.contains('chat-block')) {
      let msgs = [];
      try { msgs = JSON.parse(el.dataset.messages || '[]'); } catch (_) {}
      msgs.forEach((m, i) => {
        if (Array.isArray(m && m.lines) && m.lines.length) return;   // ★BT2 D4 — 줄 있는 메시지는 AI 가 안 쓴다(text 는 줄의 거울)
        items.push({ id: `ch:${el.id}:${i}:text`, style: 'chat-msg', current: (m.text || '').trim() });
      });
      return;
    }
    // table-block: thead의 th + tbody의 td 셀 텍스트
    if (el.classList.contains('table-block')) {
      el.querySelectorAll(':scope > table > thead > tr > th').forEach((th, i) => {
        items.push({ id: `tbl:${el.id}:h${i}`, style: 'table-header', current: (th.textContent || '').trim() });
      });
      Array.from(el.querySelectorAll(':scope > table > tbody > tr')).forEach((tr, r) => {
        Array.from(tr.children).forEach((td, c) => {
          items.push({ id: `tbl:${el.id}:r${r}c${c}`, style: 'table-cell', current: (td.textContent || '').trim() });
        });
      });
      return;
    }
    // label-group-block: 각 .label-item의 .label-item-text
    if (el.classList.contains('label-group-block')) {
      el.querySelectorAll(':scope > .label-item > .label-item-text').forEach((sp, i) => {
        items.push({ id: `lg:${el.id}:${i}`, style: 'label', current: (sp.textContent || '').trim() });
      });
      return;
    }
    // icon-text-block: .itb-text 본문 1개
    if (el.classList.contains('icon-text-block')) {
      const inner = el.querySelector(':scope > .itb-text');
      items.push({ id: `itb:${el.id}`, style: 'body', current: (inner?.textContent || '').trim() });
      return;
    }
    // graph-block: dataset.items의 label + value 모두 추출
    if (el.classList.contains('graph-block')) {
      let g = [];
      try { g = JSON.parse(el.dataset.items || '[]'); } catch (_) {}
      g.forEach((item, i) => {
        items.push({ id: `grb:${el.id}:${i}:label`, style: 'graph-label', current: (item.label || '').trim() });
        items.push({ id: `grb:${el.id}:${i}:value`, style: 'graph-value', current: String(item.value ?? '') });
      });
      return;
    }
    // laurel-block: cells의 각 line text를 슬롯으로 노출
    // slot id 형식: lrl:<blockId>:<cellIdx>:<lineIdx>
    // AI가 lineIdx >= lines.length로 응답하면 push로 자동 추가 (auto-expand)
    if (el.classList.contains('laurel-block')) {
      let cells = [];
      try { cells = JSON.parse(el.dataset.cells || '[]'); } catch (_) {}
      /* ★1013t1B2 C3 — 슬롯은 «글자 줄»만(여백·구분선·그림 줄엔 글자를 안 쓴다). 번호(li)는 저장 배열의 진짜 번호 그대로 — 쓰기가 그 번호로 간다. */
      const isText = (ln) => (typeof window._lrlIsTextLine === 'function' ? window._lrlIsTextLine(ln) : true);
      cells.forEach((cell, ci) => {
        const lines = Array.isArray(cell.lines) ? cell.lines : [];
        lines.forEach((ln, li) => {
          if (!isText(ln)) return;
          items.push({ id: `lrl:${el.id}:${ci}:${li}`, style: 'laurel-line', current: (ln.text || '').trim() });
        });
      });
      return;
    }
  });
  return items;
}

/* ★글자를 쓰면 «안내문구 표식»을 뗀다 (2026-09-22 · T-039) — 그 함수(_writeFilledText)는 js/ai-text-slots.js 의
 *   writeFilledText 로 옮겼다(텍스트 블록 쓰기와 표·라벨·아이콘텍스트 쓰기가 같은 문을 탄다). 까닭은 그쪽 주석. */

/** Gemini 결과를 섹션에 적용 — ID prefix로 라우팅
 *  additions: [{ style, text }, ...]   — autoExpand 시 부족한 만큼 새 text-block 생성
 */
function applyAIReplacements(sec, replacements, additions, stats) {
  if (!sec || !Array.isArray(replacements)) return 0;
  let applied = 0;
  /* ★건너뛴 text-block 응답(id) — 글자 자리를 못 찾았거나(래퍼에 쓰지 않는다) 받을 블록이 남지 않았을 때.
     부르는 쪽이 stats 를 주면 거기 담는다(토스트가 «실제로 쓴 수»와 건너뛴 수를 따로 말하게). */
  const skippedTextIds = [];
  // 동일 컴포넌트(canvas/step/chat/table/label/graph) 변경분 묶어서 한 번만 re-render
  const dirty = new Set();
  const cardMutations  = new Map();  // cvb_id -> Map(idx -> {title?, desc?})
  const stepMutations  = new Map();  // sb_id  -> Map(idx -> {title?, desc?})
  const chatMutations  = new Map();  // chb_id -> Map(idx -> text)
  const tableMutations = new Map();  // tbl_id -> Map(slot -> text)  slot = "h<col>" or "r<row>c<col>"
  const labelMutations = new Map();  // lg_id  -> Map(idx -> text)
  const graphMutations = new Map();  // grb_id -> Map(idx -> { label?, value? })
  const iconTextMutations = new Map();  // itb_id -> text
  const laurelMutations = new Map();    // lrb_id -> Map(cellIdx -> Map(lineIdx -> text))
  const pendingTextReps = [];        // 일반 text-block 응답 큐 (2-pass 적용용)

  replacements.forEach(rep => {
    if (!rep?.id || typeof rep.text !== 'string') return;
    const id = rep.id;

    // canvas card
    let m = id.match(/^cv:([^:]+):(\d+):(title|desc)$/);
    if (m) {
      const [, cvbId, idxStr, field] = m;
      if (!cardMutations.has(cvbId)) cardMutations.set(cvbId, new Map());
      const slot = cardMutations.get(cvbId);
      const idx = parseInt(idxStr);
      if (!slot.has(idx)) slot.set(idx, {});
      slot.get(idx)[field] = rep.text;
      applied += 1;
      return;
    }
    // step
    m = id.match(/^st:([^:]+):(\d+):(title|desc)$/);
    if (m) {
      const [, sbId, idxStr, field] = m;
      if (!stepMutations.has(sbId)) stepMutations.set(sbId, new Map());
      const slot = stepMutations.get(sbId);
      const idx = parseInt(idxStr);
      if (!slot.has(idx)) slot.set(idx, {});
      slot.get(idx)[field] = rep.text;
      applied += 1;
      return;
    }
    // chat
    m = id.match(/^ch:([^:]+):(\d+):text$/);
    if (m) {
      const [, chbId, idxStr] = m;
      if (!chatMutations.has(chbId)) chatMutations.set(chbId, new Map());
      chatMutations.get(chbId).set(parseInt(idxStr), rep.text);
      applied += 1;
      return;
    }
    // table: header(h<col>) 또는 body(r<row>c<col>)
    m = id.match(/^tbl:([^:]+):(h\d+|r\d+c\d+)$/);
    if (m) {
      const [, tblId, slot] = m;
      if (!tableMutations.has(tblId)) tableMutations.set(tblId, new Map());
      tableMutations.get(tblId).set(slot, rep.text);
      applied += 1;
      return;
    }
    // label-group
    m = id.match(/^lg:([^:]+):(\d+)$/);
    if (m) {
      const [, lgId, idxStr] = m;
      if (!labelMutations.has(lgId)) labelMutations.set(lgId, new Map());
      labelMutations.get(lgId).set(parseInt(idxStr), rep.text);
      applied += 1;
      return;
    }
    // icon-text-block
    m = id.match(/^itb:(.+)$/);
    if (m) {
      const [, itbId] = m;
      iconTextMutations.set(itbId, rep.text);
      applied += 1;
      return;
    }
    // graph: 항목 label / value
    m = id.match(/^grb:([^:]+):(\d+):(label|value)$/);
    if (m) {
      const [, grbId, idxStr, field] = m;
      if (!graphMutations.has(grbId)) graphMutations.set(grbId, new Map());
      const slot = graphMutations.get(grbId);
      const idx = parseInt(idxStr);
      if (!slot.has(idx)) slot.set(idx, {});
      slot.get(idx)[field] = rep.text;
      applied += 1;
      return;
    }
    // laurel-block: 'lrl:<blockId>:<cellIdx>:<lineIdx>'
    m = id.match(/^lrl:([^:]+):(\d+):(\d+)$/);
    if (m) {
      const [, lrbId, ciStr, liStr] = m;
      const ci = parseInt(ciStr);
      const li = parseInt(liStr);
      if (!laurelMutations.has(lrbId)) laurelMutations.set(lrbId, new Map());
      const cellMap = laurelMutations.get(lrbId);
      if (!cellMap.has(ci)) cellMap.set(ci, new Map());
      cellMap.get(ci).set(li, rep.text);
      applied += 1;
      return;
    }
    // 일반 text-block: 우선 큐에 모았다가 1차 ID매칭 → 2차 DOM순서 fallback
    pendingTextReps.push(rep);
  });

  // text-block 적용: Gemini가 같은 ID로 중복 응답하거나 hallucinated ID를 줘도
  // DOM 순서대로 흘려보내 모든 응답이 실제 블록에 들어가도록 한다.
  // ★쓰는 자리는 정본 findTextSlot/writeTextSlot(js/ai-text-slots.js) — 읽기와 같다. ⛔래퍼(.text-block)엔 안 쓴다.
  //   applied 는 «실제로 쓴» 뒤에만 센다(자리 없음·받을 블록 없음 = skippedTextIds).
  const tbList = Array.from(sec.querySelectorAll('.text-block')).filter(tb => findTextSlot(tb));
  const filledTbIds = new Set();
  const unmatched = [];
  // pass 1: ID 매칭
  pendingTextReps.forEach(rep => {
    const tb = sec.querySelector(`#${CSS.escape(rep.id)}`);
    if (tb && tb.classList.contains('text-block') && !filledTbIds.has(tb.id)) {
      filledTbIds.add(tb.id);
      if (writeTextSlot(findTextSlot(tb), rep.text)) applied += 1;
      else skippedTextIds.push(rep.id);   // id 는 맞는데 글자 자리가 없다 — 남의 블록으로 흘리지도 않는다
    } else {
      unmatched.push(rep);
    }
  });
  // pass 2: DOM 순서 fallback (중복ID·hallucinated ID 구제) — 글자 자리가 있는 블록만 받는다
  let cursor = 0;
  unmatched.forEach(rep => {
    while (cursor < tbList.length && filledTbIds.has(tbList[cursor].id)) cursor++;
    if (cursor >= tbList.length) { skippedTextIds.push(rep.id); return; }
    const tb = tbList[cursor++];
    filledTbIds.add(tb.id);
    if (writeTextSlot(findTextSlot(tb), rep.text)) applied += 1;
    else skippedTextIds.push(rep.id);
  });
  if (stats && typeof stats === 'object') stats.skipped = skippedTextIds;

  // canvas-block 적용
  cardMutations.forEach((slotMap, cvbId) => {
    const cvb = sec.querySelector(`#${CSS.escape(cvbId)}`);
    if (!cvb) return;
    let cards = [];
    try { cards = JSON.parse(cvb.dataset.cards || '[]'); } catch (_) { cards = []; }
    slotMap.forEach((fields, idx) => {
      cards[idx] = { ...(cards[idx] || {}), ...fields };
    });
    cvb.dataset.cards = JSON.stringify(cards);
    window.renderCanvas?.(cvb);
  });
  // step-block 적용
  stepMutations.forEach((slotMap, sbId) => {
    const sb = sec.querySelector(`#${CSS.escape(sbId)}`);
    if (!sb) return;
    let steps = [];
    try { steps = JSON.parse(sb.dataset.steps || '[]'); } catch (_) {}
    slotMap.forEach((fields, idx) => {
      steps[idx] = { ...(steps[idx] || {}), ...fields };
    });
    sb.dataset.steps = JSON.stringify(steps);
    window.renderStepBlock?.(sb);
  });
  // chat-block 적용
  chatMutations.forEach((idxMap, chbId) => {
    const chb = sec.querySelector(`#${CSS.escape(chbId)}`);
    if (!chb) return;
    let msgs = [];
    try { msgs = JSON.parse(chb.dataset.messages || '[]'); } catch (_) {}
    idxMap.forEach((text, idx) => {
      if (Array.isArray(msgs[idx] && msgs[idx].lines) && msgs[idx].lines.length) return;   // ★BT2 D4 — 거절(위 읽기와 짝)
      msgs[idx] = { ...(msgs[idx] || { align: 'left' }), text };
    });
    chb.dataset.messages = JSON.stringify(msgs);
    window.renderChatBlock?.(chb);
  });

  // table-block 적용 — DOM 직접 textContent 변경
  tableMutations.forEach((slotMap, tblId) => {
    const tbl = sec.querySelector(`#${CSS.escape(tblId)}`);
    if (!tbl) return;
    const ths = tbl.querySelectorAll(':scope > table > thead > tr > th');
    const trs = tbl.querySelectorAll(':scope > table > tbody > tr');
    slotMap.forEach((text, slot) => {
      if (slot.startsWith('h')) {
        const i = parseInt(slot.slice(1));
        if (ths[i]) _writeFilledText(ths[i], text);
      } else {
        const mm = slot.match(/^r(\d+)c(\d+)$/);
        if (mm) {
          const tr = trs[parseInt(mm[1])];
          if (tr) {
            const td = tr.children[parseInt(mm[2])];
            if (td) _writeFilledText(td, text);
          }
        }
      }
    });
  });

  // label-group-block 적용 — .label-item-text 의 textContent 변경
  labelMutations.forEach((idxMap, lgId) => {
    const lg = sec.querySelector(`#${CSS.escape(lgId)}`);
    if (!lg) return;
    const spans = lg.querySelectorAll(':scope > .label-item > .label-item-text');
    idxMap.forEach((text, idx) => {
      if (spans[idx]) _writeFilledText(spans[idx], text);
    });
  });

  // icon-text-block 적용 — .itb-text textContent 변경
  iconTextMutations.forEach((text, itbId) => {
    const itb = sec.querySelector(`#${CSS.escape(itbId)}`);
    if (!itb) return;
    const inner = itb.querySelector(':scope > .itb-text');
    if (inner) _writeFilledText(inner, text);
  });

  // graph-block 적용 — dataset.items의 label + value 갱신 후 renderGraph
  graphMutations.forEach((slotMap, grbId) => {
    const grb = sec.querySelector(`#${CSS.escape(grbId)}`);
    if (!grb) return;
    let g = [];
    try { g = JSON.parse(grb.dataset.items || '[]'); } catch (_) {}
    slotMap.forEach((fields, idx) => {
      const cur = g[idx] || { value: 0 };
      const next = { ...cur };
      if (fields.label !== undefined) next.label = fields.label;
      if (fields.value !== undefined) {
        // 응답이 string이라 number 변환 (NaN이면 기존 값 유지)
        const n = parseFloat(fields.value);
        if (!Number.isNaN(n)) next.value = n;
      }
      g[idx] = next;
    });
    grb.dataset.items = JSON.stringify(g);
    window.renderGraph?.(grb);
  });

  // laurel-block 적용 — cells[ci].lines[li].text 갱신.
  // li >= lines.length면 push로 자동 추가 (auto-expand)
  laurelMutations.forEach((cellMap, lrbId) => {
    const lrb = sec.querySelector(`#${CSS.escape(lrbId)}`);
    if (!lrb) return;
    let cells = [];
    try { cells = JSON.parse(lrb.dataset.cells || '[]'); } catch (_) {}
    cellMap.forEach((lineMap, ci) => {
      if (!cells[ci]) return;
      if (!Array.isArray(cells[ci].lines)) cells[ci].lines = [];
      const lines = cells[ci].lines;
      // li 순으로 정렬해서 push 순서 보장
      const sortedKeys = [...lineMap.keys()].sort((a, b) => a - b);
      sortedKeys.forEach(li => {
        const text = lineMap.get(li);
        // 빈 텍스트 응답은 무시 — 기존 슬롯도 push도 모두. AI가 빈 응답 보내는 garbage 방지.
        if (typeof text !== 'string' || text.trim() === '') return;
        /* ★1013t1B2 C3 — 쓰기는 새 꼴(그리드 줄)로(laurel «쓰기 하나» — updateLaurelBlock 과 같은 규약).
           ⛔글자 아닌 줄(여백·구분선·그림)엔 안 쓴다(원형 그림 줄은 글자를 «보여 준다» — 쓰면 그림 위에 글자가 뜬다).
           ★글자를 바꾸면 textHtml(범위 서식 · B1)을 지운다 — 묵은 서식이 새 글자를 가리지 않게. */
        const G = window._lrlGridLine || ((l) => l);
        const isText = window._lrlIsTextLine || (() => true);
        if (li < lines.length) {
          if (!isText(lines[li])) return;
          const g = { ...G(lines[li]), text };
          delete g.textHtml;
          lines[li] = g;
        } else {
          // 새 line 추가 — 마지막 «글자» 줄 꾸밈을 시드로(새 꼴 · textHtml 은 안 옮긴다)
          const seedRaw = [...lines].reverse().find(l => isText(l)) || { fontSize: 28, fontWeight: 500, color: '#1a1a1a' };
          const g = { ...G(seedRaw), text };
          delete g.textHtml;
          lines.push(g);
        }
      });
    });
    // «쓰기 하나» — 줄이 있는 모든 칸을 새 꼴로(lines 키 없는 칸은 그대로 · 렌더 폴백)
    if (typeof window._lrlGridLine === 'function') {
      cells = cells.map(c => (c && Array.isArray(c.lines)) ? { ...c, lines: c.lines.map(window._lrlGridLine) } : c);
    }
    lrb.dataset.cells = JSON.stringify(cells);
    window.renderLaurelBlock?.(lrb);
  });

  // ── additions: 부족한 만큼 새 text-block을 마지막 텍스트 블록 다음에 차례로 추가 ──
  // call-site에서 이미 pushHistory()를 1회 호출했으므로,
  // addTextBlock 내부의 pushHistory를 잠시 noop으로 만들어 한 번의 Cmd+Z로 모두 롤백되게 한다.
  if (Array.isArray(additions) && additions.length > 0 && typeof window.addTextBlock === 'function') {
    const VALID_STYLES = ['h1','h2','h3','body','caption','label'];
    const prevFrame = window._activeFrame;
    window._activeFrame = null; // frame path 안 타게
    if (typeof window.selectSection === 'function') window.selectSection(sec);
    const origPush = window.pushHistory;
    window.pushHistory = () => {};
    try {
      additions.forEach(add => {
        if (!add || typeof add.text !== 'string') return;
        sec.querySelectorAll('.selected').forEach(el => el.classList.remove('selected'));
        const tbs = sec.querySelectorAll('.text-block');
        if (tbs.length > 0) tbs[tbs.length - 1].classList.add('selected');
        else sec.classList.add('selected');
        const styleType = VALID_STYLES.includes(add.style) ? add.style : 'body';
        window.addTextBlock(styleType, { content: add.text });
        applied += 1;
      });
    } finally {
      window.pushHistory = origPush;
      window._activeFrame = prevFrame;
    }
  }

  if (applied > 0) window.scheduleAutoSave?.();
  return applied;
}

/** AI 응답의 extensions 객체를 섹션에 적용 — 컴포넌트 슬롯 구조 자동 확장
 *  extensions = { graphs:[], tables:[], canvases:[], steps:[], chats:[], labels:[] }
 *  각 sub-array는 자기 컴포넌트의 mutator (window._aiApplyExt_<type>)에 의해 처리됨.
 *  반환값: 적용된 컴포넌트 개수
 */
function applyAIExtensions(sec, extensions) {
  if (!sec || !extensions || typeof extensions !== 'object') return 0;
  const TYPE_TO_KEY = {
    graph:  'graphs',
    table:  'tables',
    canvas: 'canvases',
    step:   'steps',
    chat:   'chats',
    label:  'labels',
  };
  let applied = 0;
  for (const [type, key] of Object.entries(TYPE_TO_KEY)) {
    const arr = extensions[key];
    if (!Array.isArray(arr) || arr.length === 0) continue;
    const fn = window['_aiApplyExt_' + type];
    if (typeof fn !== 'function') continue;
    for (const ext of arr) {
      try {
        if (fn(sec, ext)) applied += 1;
      } catch (e) {
        console.warn(`[ai-ext:${type}] 적용 실패`, ext?.id, e);
      }
    }
  }
  if (applied > 0) window.scheduleAutoSave?.();
  return applied;
}
window.applyAIExtensions = applyAIExtensions;

/** Gemini 호출 (preload IPC) — 결과 { ok, replacements?, error? } */
async function callGeminiFill(payload) {
  if (!window.electronAPI?.aiFillSectionTexts) {
    return { ok: false, error: 'electronAPI.aiFillSectionTexts 가 없습니다 (preload).' };
  }
  return window.electronAPI.aiFillSectionTexts(payload);
}

/* ── UI 구현 (B안: 우측 사이드 패널, 즉시 적용) ─────────────── */
const TONE_PRESETS = [
  { id: 'trust',    label: '신뢰감' },
  { id: 'friendly', label: '친근함' },
  { id: 'punchy',   label: '강력셀링' },
  { id: 'simple',   label: '심플' },
];

let _aiFillState = { secEl: null, tone: '', imageDataUrls: [] };

function _ensureAIFillPanel() {
  let panel = document.getElementById('ai-fill-panel');
  if (panel) return panel;
  panel = document.createElement('div');
  panel.id = 'ai-fill-panel';
  panel.className = 'ai-fill-panel';
  panel.innerHTML = `
    <div class="ai-fill-panel-header">
      <span class="ai-fill-panel-title">✨ AI 텍스트 채우기</span>
      <button class="ai-fill-panel-close" type="button">×</button>
    </div>
    <div class="ai-fill-panel-body">
      <div class="ai-fill-panel-meta" id="ai-fill-panel-meta"></div>
      <div class="ai-fill-panel-model-row">
        <label class="ai-fill-panel-model-label" for="ai-fill-panel-model">모델</label>
        <select id="ai-fill-panel-model" class="ai-fill-panel-model-select">
          <optgroup label="Google">
            <option value="gemini-2.5-flash">Gemini 2.5 Flash · 무료티어</option>
          </optgroup>
          <optgroup label="OpenAI">
            <option value="gpt-5.4-mini">GPT-5.4 Mini · 추천</option>
            <option value="gpt-5.4-nano">GPT-5.4 Nano · 빠름</option>
          </optgroup>
          <optgroup label="Anthropic">
            <option value="claude-haiku-4-5">Claude Haiku 4.5 · 빠름</option>
            <option value="claude-sonnet-4-6">Claude Sonnet 4.6 · 균형</option>
          </optgroup>
        </select>
      </div>
      <div class="ai-fill-panel-scope">
        <label class="ai-fill-panel-mode">
          <input type="radio" name="ai-fill-scope" value="all" checked> 전체 섹션
        </label>
        <label class="ai-fill-panel-mode">
          <input type="radio" name="ai-fill-scope" value="specific"> 특정 블록만
        </label>
        <div class="ai-fill-panel-scope-ids hidden" id="ai-fill-panel-scope-ids"></div>
        <button type="button" class="ai-fill-panel-id-add hidden" id="ai-fill-panel-id-add">+ 블록 ID 추가</button>
      </div>
      <textarea id="ai-fill-panel-prompt" rows="4"
        placeholder="예: 헬스보충제 주제로 채워줘&#10;(이미지 paste / drag-drop 가능)"></textarea>
      <div class="ai-fill-panel-thumbs hidden" id="ai-fill-panel-thumbs"
        style="display:flex;flex-wrap:wrap;gap:6px;margin-top:6px;"></div>
      <input type="text" id="ai-fill-panel-image"
        placeholder="이미지 파일 경로 (선택)">
      <label class="ai-fill-panel-mode">
        <input type="checkbox" id="ai-fill-panel-empty"> 빈 블록만
      </label>
      <label class="ai-fill-panel-mode" title="이미지/요청 텍스트를 한 글자도 변형 없이 그대로 옮김 (길이힌트·톤 무시)">
        <input type="checkbox" id="ai-fill-panel-verbatim"> 이미지 텍스트 그대로 옮기기
      </label>
      <label class="ai-fill-panel-mode" title="카피 단락이 슬롯보다 많거나 더 풍부한 구조가 자연스러우면 텍스트 블록을 자동 생성 (verbatim/natural 모두 동작)">
        <input type="checkbox" id="ai-fill-panel-auto-expand"> 부족하면 텍스트 블록 추가 생성
      </label>
      <button class="ai-fill-panel-run" id="ai-fill-panel-run" type="button">생성 → 적용</button>
      <div class="ai-fill-panel-preview hidden" id="ai-fill-panel-preview"></div>
    </div>`;
  document.body.appendChild(panel);
  panel.querySelector('.ai-fill-panel-close').addEventListener('click', () => panel.classList.remove('open'));

  // ── 적용 범위(전체/특정) 토글 + 블록 ID 입력행 추가/제거 ──
  const idsBox  = panel.querySelector('#ai-fill-panel-scope-ids');
  const idAddBtn = panel.querySelector('#ai-fill-panel-id-add');
  function _addIdRow(initial = '') {
    const row = document.createElement('div');
    row.className = 'ai-fill-panel-id-row';
    row.innerHTML = `
      <input type="text" class="ai-fill-panel-id-input" placeholder="tb_xxxxxxx" value="${initial.replace(/"/g, '&quot;')}">
      <button type="button" class="ai-fill-panel-id-remove" title="이 행 제거">×</button>`;
    row.querySelector('.ai-fill-panel-id-remove').addEventListener('click', () => row.remove());
    idsBox.appendChild(row);
  }
  // ── 모델 선택: localStorage 저장/복원 ──
  const modelSel = panel.querySelector('#ai-fill-panel-model');
  try {
    const saved = localStorage.getItem('aiFillModel');
    if (saved && [...modelSel.options].some(o => o.value === saved)) modelSel.value = saved;
  } catch (_) {}
  modelSel.addEventListener('change', () => {
    try { localStorage.setItem('aiFillModel', modelSel.value); } catch (_) {}
  });

  panel.querySelectorAll('input[name="ai-fill-scope"]').forEach(r => {
    r.addEventListener('change', () => {
      const v = panel.querySelector('input[name="ai-fill-scope"]:checked').value;
      const isSpecific = v === 'specific';
      idsBox.classList.toggle('hidden', !isSpecific);
      idAddBtn.classList.toggle('hidden', !isSpecific);
      if (isSpecific && idsBox.children.length === 0) _addIdRow();
    });
  });
  idAddBtn.addEventListener('click', () => _addIdRow());

  // ── 헤더 드래그 (color-adjust-panel 패턴 동일) ──
  const header = panel.querySelector('.ai-fill-panel-header');
  let _dragging = false, _sx = 0, _sy = 0, _sl = 0, _st = 0;
  header.addEventListener('mousedown', e => {
    if (e.target.classList.contains('ai-fill-panel-close')) return;
    e.preventDefault();
    _dragging = true;
    const rect = panel.getBoundingClientRect();
    panel.style.left   = rect.left + 'px';
    panel.style.top    = rect.top  + 'px';
    panel.style.right  = 'auto';
    panel.style.bottom = 'auto';
    _sx = e.clientX; _sy = e.clientY;
    _sl = rect.left; _st = rect.top;
    document.addEventListener('mousemove', _onMove);
    document.addEventListener('mouseup', _onUp);
  });
  function _onMove(e) {
    if (!_dragging) return;
    const newLeft = _sl + (e.clientX - _sx);
    const newTop  = Math.max(0, _st + (e.clientY - _sy));
    panel.style.left = newLeft + 'px';
    panel.style.top  = newTop  + 'px';
    try {
      localStorage.setItem('aiFillPanelPos', JSON.stringify({ left: newLeft, top: newTop }));
    } catch (_) {}
  }
  function _onUp() {
    _dragging = false;
    document.removeEventListener('mousemove', _onMove);
    document.removeEventListener('mouseup', _onUp);
  }
  // 저장된 위치 복원
  try {
    const saved = JSON.parse(localStorage.getItem('aiFillPanelPos') || 'null');
    if (saved && typeof saved.left === 'number' && typeof saved.top === 'number') {
      panel.style.left  = saved.left + 'px';
      panel.style.top   = saved.top  + 'px';
      panel.style.right = 'auto';
      panel.style.bottom = 'auto';
    }
  } catch (_) {}

  // Tone preset chips 제거됨 (사용자 요청) — _aiFillState.tone은 항상 빈 문자열

  // ── 클립보드 paste / drag-drop 이미지 → data URL 다중 첨부 ──
  const thumbsBox = panel.querySelector('#ai-fill-panel-thumbs');
  function _renderThumbs() {
    const urls = _aiFillState.imageDataUrls || [];
    thumbsBox.innerHTML = '';
    if (urls.length === 0) { thumbsBox.classList.add('hidden'); return; }
    thumbsBox.classList.remove('hidden');
    urls.forEach((url, idx) => {
      const wrap = document.createElement('div');
      wrap.className = 'ai-fill-panel-thumb';
      wrap.style.cssText = 'position:relative;width:64px;height:64px;';
      const img = document.createElement('img');
      img.src = url;
      img.alt = `첨부 ${idx + 1}`;
      img.style.cssText = 'width:100%;height:100%;object-fit:cover;border-radius:4px;display:block;';
      const x = document.createElement('button');
      x.type = 'button';
      x.className = 'ai-fill-panel-thumb-x';
      x.textContent = '×';
      x.title = '제거';
      x.addEventListener('click', () => {
        _aiFillState.imageDataUrls.splice(idx, 1);
        _renderThumbs();
      });
      wrap.appendChild(img);
      wrap.appendChild(x);
      thumbsBox.appendChild(wrap);
    });
  }
  function _addImageDataUrl(dataUrl) {
    if (!dataUrl) return;
    if (!Array.isArray(_aiFillState.imageDataUrls)) _aiFillState.imageDataUrls = [];
    _aiFillState.imageDataUrls.push(dataUrl);
    _renderThumbs();
  }
  function _clearImages() { _aiFillState.imageDataUrls = []; _renderThumbs(); }
  // 외부(스크래치 패드 등)에서 첨부할 수 있도록 노출
  window._aiFillAttachImageDataUrl = _addImageDataUrl;
  function _readBlobToDataUrl(blob) {
    return new Promise(res => {
      const r = new FileReader();
      r.onload = () => res(r.result);
      r.readAsDataURL(blob);
    });
  }
  const promptEl = panel.querySelector('#ai-fill-panel-prompt');
  promptEl.addEventListener('paste', async e => {
    const items = [...(e.clipboardData?.items || [])].filter(it => it.type.startsWith('image/'));
    if (items.length === 0) return;
    e.preventDefault();
    let added = 0;
    for (const it of items) {
      const blob = it.getAsFile();
      if (!blob) continue;
      const dataUrl = await _readBlobToDataUrl(blob);
      _addImageDataUrl(dataUrl);
      added += 1;
    }
    if (added > 0) window.showToast?.(`🖼️ 이미지 ${added}장 첨부 (총 ${_aiFillState.imageDataUrls.length})`);
  });
  // 패널 전체에 drag-drop (다중 파일)
  ['dragover', 'drop'].forEach(ev => panel.addEventListener(ev, async e => {
    if (ev === 'dragover') { e.preventDefault(); return; }
    e.preventDefault();
    const files = [...(e.dataTransfer?.files || [])].filter(f => f.type.startsWith('image/'));
    if (files.length === 0) return;
    let added = 0;
    for (const f of files) {
      const dataUrl = await _readBlobToDataUrl(f);
      _addImageDataUrl(dataUrl);
      added += 1;
    }
    if (added > 0) window.showToast?.(`🖼️ 이미지 ${added}장 첨부 (총 ${_aiFillState.imageDataUrls.length})`);
  }));

  panel.querySelector('#ai-fill-panel-run').addEventListener('click', async () => {
    const sec = _aiFillState.secEl;
    if (!sec) return;
    const promptText = panel.querySelector('#ai-fill-panel-prompt').value.trim();
    const imagePath = panel.querySelector('#ai-fill-panel-image').value.trim() || null;
    const mode = panel.querySelector('#ai-fill-panel-empty').checked ? 'fillEmpty' : 'replaceAll';
    const fidelity = panel.querySelector('#ai-fill-panel-verbatim').checked ? 'verbatim' : 'natural';
    const autoExpand = panel.querySelector('#ai-fill-panel-auto-expand').checked;
    const allBlocks = collectSectionTextBlocks(sec);

    // 적용 범위 결정 — 전체 섹션 또는 사용자 지정 ID들
    const scope = panel.querySelector('input[name="ai-fill-scope"]:checked')?.value || 'all';
    let blocks = allBlocks;
    if (scope === 'specific') {
      const inputIds = Array.from(idsBox.querySelectorAll('.ai-fill-panel-id-input'))
        .map(i => i.value.trim()).filter(Boolean);
      if (inputIds.length === 0) {
        window.showToast?.('⚠️ 특정 블록 ID를 1개 이상 입력하세요');
        return;
      }
      // slot id 직접 매칭 + 컴포넌트 ID(lrb_/cvb_/sb_/chb_/tbl_/lg_/grb_/itb_)로 슬롯 전체 expand 매칭
      // slot id 형식: 'lrl:lrb_xxx:0:0', 'cv:cvb_xxx:0:title' 등 → split(':')의 index 1이 컴포넌트 block ID
      const known = new Set(allBlocks.map(b => b.id));
      const expandedValid = new Set();
      const invalid = [];
      inputIds.forEach(input => {
        if (known.has(input)) { expandedValid.add(input); return; }
        // 컴포넌트 ID로 prefix 매칭 — 그 블록의 모든 슬롯 추가
        const matched = allBlocks.filter(b => {
          const parts = b.id.split(':');
          return parts.length > 1 && parts[1] === input;
        });
        if (matched.length > 0) matched.forEach(m => expandedValid.add(m.id));
        else invalid.push(input);
      });
      if (invalid.length > 0) window.showToast?.(`⚠️ 섹션에 없는 ID 무시: ${invalid.join(', ')}`);
      if (expandedValid.size === 0) { window.showToast?.('❌ 유효한 블록 ID 없음'); return; }
      blocks = allBlocks.filter(b => expandedValid.has(b.id));
    }
    if (blocks.length === 0) { window.showToast?.('⚠️ 텍스트 블록 없음'); return; }
    const runBtn = panel.querySelector('#ai-fill-panel-run');
    runBtn.disabled = true;
    runBtn.classList.add('is-loading');
    runBtn.innerHTML = '<span class="ai-fill-spinner"></span><span>생성 중…</span>';
    window.showToast?.('✨ AI가 작성 중…');
    // 프롬프트에 #sp_xxxxxx 토큰이 있으면 스크래치 패드 이미지를 자동 첨부
    const baseUrls = (_aiFillState.imageDataUrls || []).slice();
    const tokenMatches = [...promptText.matchAll(/#(sp_[a-z0-9]{6})\b/g)];
    const seen = new Set(); let tokenAttached = 0;
    const tokenFailed = [];
    for (const m of tokenMatches) {
      const id = m[1];
      if (seen.has(id)) continue;
      seen.add(id);
      const it = window._scratchGetItemById?.(id);
      if (!it?.src || baseUrls.includes(it.src)) continue;
      // 저장 후 src는 goya-asset:// 참조라 base64로 되돌려야 Gemini 파서를 통과한다(위 주석 참조)
      let src = it.src;
      if (isGoyaAssetUrl(src)) {
        src = await _scratchSrcToDataUrl(src);
        if (!src) { tokenFailed.push(id); continue; }   // 첨부에서 제외 — 아래에서 «보이게» 알린다
      }
      if (baseUrls.includes(src)) continue;
      baseUrls.push(src);
      tokenAttached += 1;
    }
    if (tokenAttached > 0) {
      window.showToast?.(`🔗 스크래치 ID로 ${tokenAttached}장 자동 첨부`);
    }
    if (tokenFailed.length > 0) {
      window.showToast?.(`❌ 스크래치 이미지를 읽지 못해 첨부 제외: ${tokenFailed.map(t => '#' + t).join(', ')}`);
    }
    const model = panel.querySelector('#ai-fill-panel-model')?.value || 'gemini-2.5-flash';
    const res = await callGeminiFill({
      blocks: blocks.map(b => ({ id: b.id, style: b.style, current: b.current })),
      prompt: promptText, tone: _aiFillState.tone, mode, fidelity, autoExpand,
      imageDataUrls: baseUrls,
      imagePath,
      model,
    });
    runBtn.disabled = false;
    runBtn.classList.remove('is-loading');
    runBtn.textContent = '재생성';
    if (!res?.ok) { window.showToast?.(`❌ ${res?.error || '오류'}`); return; }
    window.pushHistory?.();
    const additions = Array.isArray(res.additions) ? res.additions : [];
    const fillStats = {};
    const n = applyAIReplacements(sec, res.replacements || [], additions, fillStats);
    const skipNote = fillStats.skipped?.length ? ` · ${fillStats.skipped.length}개 건너뜀` : '';
    // 컴포넌트 슬롯 자동 확장(extensions) 적용
    const extApplied = applyAIExtensions(sec, res.extensions);
    const preview = panel.querySelector('#ai-fill-panel-preview');
    const byId = new Map(blocks.map(b => [b.id, b]));
    const repRows = (res.replacements || []).map(rep => {
      const b = byId.get(rep.id);
      const styleLbl = (b?.style || '').replace('tb-', '');
      /* ★242(+243) — rep.text 는 모델이 도구 호출로 채운 글(그림을 붙이면 OCR 로 «남이 준» 글)이다 ⇒ innerHTML 에 «글자로» 심는다.
         styleLbl 은 문서 블럭 style 에서 오지만 같은 innerHTML 로 가니 같이 막는다. */
      return `<div class="ai-fill-panel-preview-row">
        <span class="ai-fill-panel-preview-style">${escHtml(styleLbl)}</span>
        <span class="ai-fill-panel-preview-text">${escHtml(rep.text)}</span>
      </div>`;
    }).join('');
    const addRows = additions.map(add => `<div class="ai-fill-panel-preview-row">
      <span class="ai-fill-panel-preview-style">+${escHtml(add.style || 'body')}</span>
      <span class="ai-fill-panel-preview-text">${escHtml(add.text || '')}</span>
    </div>`).join('');
    const expandedNote = additions.length > 0 ? ` (블록 ${additions.length}개 추가)` : '';
    const extNote = extApplied > 0 ? ` (컴포넌트 ${extApplied}개 구조 변경)` : '';
    preview.innerHTML = `<div class="ai-fill-panel-preview-title">적용됨 (Cmd+Z 되돌리기)${expandedNote}${extNote}</div>${repRows}${addRows}`;
    preview.classList.remove('hidden');
    window.showToast?.(`✅ ${n}개 블록 적용됨${skipNote}${expandedNote}${extNote}`);
  });

  return panel;
}

async function _openAIFillUI_impl(secEl) {
  const blocks = collectSectionTextBlocks(secEl);
  if (blocks.length === 0) {
    window.showToast?.('⚠️ 이 섹션에는 텍스트 블록이 없습니다.');
    return;
  }
  _aiFillState.secEl = secEl;
  _aiFillState.tone = '';
  _aiFillState.imageDataUrls = [];
  const panel = _ensureAIFillPanel();
  panel.classList.add('open');
  // 뷰포트 밖으로 저장/기본 위치(localStorage aiFillPanelPos)가 벗어나면 패널이 화면 밖에 떠서
  // "안 뜬다"로 보이던 버그(현빈: 창 리사이즈/드래그 후 stale). 열 때마다 화면 안으로 클램프.
  requestAnimationFrame(() => {
    const r = panel.getBoundingClientRect();
    const M = 8;
    const l = Math.min(Math.max(M, r.left), Math.max(M, window.innerWidth  - r.width  - M));
    const t = Math.min(Math.max(M, r.top),  Math.max(M, window.innerHeight - r.height - M));
    if (Math.round(l) !== Math.round(r.left) || Math.round(t) !== Math.round(r.top)) {
      panel.style.left = l + 'px'; panel.style.top = t + 'px';
      panel.style.right = 'auto'; panel.style.bottom = 'auto';
    }
  });
  // 섹션 이름(Section 05 등) + 내부 ID 같이 표기
  const secName = (secEl.dataset?.name || secEl.querySelector('.section-label')?.textContent || '').trim();
  panel.querySelector('#ai-fill-panel-meta').textContent =
    secName ? `${secName} (${secEl.id}) · 텍스트 ${blocks.length}개` : `${secEl.id} · 텍스트 ${blocks.length}개`;
  panel.querySelector('#ai-fill-panel-prompt').value = '';
  panel.querySelector('#ai-fill-panel-image').value = '';
  panel.querySelector('#ai-fill-panel-empty').checked = false;
  panel.querySelector('#ai-fill-panel-verbatim').checked = false;
  panel.querySelector('#ai-fill-panel-auto-expand').checked = false;
  // 적용 범위 리셋: 전체 섹션
  const scopeAll = panel.querySelector('input[name="ai-fill-scope"][value="all"]');
  if (scopeAll) scopeAll.checked = true;
  const idsBox = panel.querySelector('#ai-fill-panel-scope-ids');
  const idAddBtn = panel.querySelector('#ai-fill-panel-id-add');
  if (idsBox) { idsBox.innerHTML = ''; idsBox.classList.add('hidden'); }
  if (idAddBtn) idAddBtn.classList.add('hidden');
  const thumbsBox = panel.querySelector('#ai-fill-panel-thumbs');
  if (thumbsBox) { thumbsBox.innerHTML = ''; thumbsBox.classList.add('hidden'); }
  panel.querySelectorAll('.ai-fill-panel-chip').forEach(c => c.classList.remove('selected'));
  panel.querySelector('#ai-fill-panel-preview').classList.add('hidden');
  panel.querySelector('#ai-fill-panel-preview').innerHTML = '';
  const runBtn = panel.querySelector('#ai-fill-panel-run');
  runBtn.disabled = false; runBtn.textContent = '생성 → 적용';
  panel.querySelector('#ai-fill-panel-prompt').focus();
}

/** UI에서 호출하는 공용 실행기 — payload 받아 호출/적용/토스트 */
async function runAIFill(secEl, { prompt, tone, mode, imagePath, fidelity }) {
  const blocks = collectSectionTextBlocks(secEl);
  if (blocks.length === 0) {
    window.showToast?.('⚠️ 텍스트 블록 없음');
    return { ok: false };
  }
  window.showToast?.('✨ AI가 작성 중…');
  const payload = {
    blocks: blocks.map(b => ({ id: b.id, style: b.style, current: b.current })),
    prompt:   prompt   || '',
    tone:     tone     || '',
    mode:     mode     || 'replaceAll',
    fidelity: fidelity || 'natural',
    imagePath: imagePath || null,
  };
  const res = await callGeminiFill(payload);
  if (!res?.ok) {
    window.showToast?.(`❌ ${res?.error || '알 수 없는 오류'}`);
    return res;
  }
  window.pushHistory?.();
  const fillStats = {};
  const n = applyAIReplacements(secEl, res.replacements || [], undefined, fillStats);
  const skipNote = fillStats.skipped?.length ? ` · ${fillStats.skipped.length}개 건너뜀` : '';
  window.showToast?.(`✅ ${n}개 블록 적용됨${skipNote}`);
  return res;
}

/** 외부에서 호출하는 진입점 — 섹션 toolbar 버튼이 사용 */
function openAIFillUI(btnEl) {
  const sec = btnEl.closest('.section-block');
  if (!sec) return;
  _openAIFillUI_impl(sec);
}

window.openAIFillUI            = openAIFillUI;
window.runAIFill               = runAIFill;
window.collectSectionTextBlocks = collectSectionTextBlocks;
window.applyAIReplacements     = applyAIReplacements;

/* ── 마이그레이션: 기존 저장 프로젝트의 toolbar에 ✨ 버튼 주입 ──
   block-factory.js 변경 이전에 저장된 섹션 HTML에는 ✨ 버튼이 없으므로
   load 후 toolbar를 스캔해서 마지막 자식으로 추가한다 (시각 우측 끝). */
function _ensureAIFillButton(sec) {
  if (!sec) return;
  const tb = sec.querySelector(':scope > .section-toolbar');
  if (!tb) return;
  let btn = tb.querySelector('.st-ai-fill-btn');
  if (!btn) {
    btn = document.createElement('button');
    btn.className = 'st-btn st-ai-fill-btn';
    btn.title = 'AI로 섹션 텍스트 채우기';
    btn.innerHTML = AI_FILL_ICON_SVG;
  }
  // ⚠️ onclick 인라인 핸들러는 로드 시 보안 소독(GAP-006, 비신뢰 HTML)이 제거한다 →
  //   저장·재로드된 버튼은 onclick=null이 되어 실클릭 무반응(현빈). 기존 코드는 신규 생성 시만
  //   onclick을 달아서(if(!btn)) 이미 있는(소독된) 버튼엔 재부여 안 됨.
  //   → 신규/기존 무관하게 addEventListener 실핸들러로 보장(소독에 안 벗겨짐, 중복방지 플래그).
  if (!btn._aiFillBound) {
    btn._aiFillBound = true;
    btn.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); window.openAIFillUI?.(btn); });
  }
  btn.removeAttribute('onclick'); // 남은 인라인 핸들러 제거(소독 대상·중복 방지)
  // 기존 위치에 있든 새로 만들든 항상 마지막으로 이동 → 시각상 우측 끝
  /* ★«이미 마지막 요소»면 안 건드린다 — 이유는 js/section-memo.js 의 같은 자리 주석(T-140 둘째 축).
     ⛔그냥 appendChild 하면 뒤따르던 공백 텍스트노드가 앞으로 밀려 직렬화가 바뀐다.
     ⚠️이 자리도 «모양이 같아서» 같이 고친 것이다 — ✨ 가 실제로 그 잡음을 냈다는 실측은 없다. */
  if (tb.lastElementChild !== btn) tb.appendChild(btn);
}
function _hydrateAllSectionsForAIBtn() {
  document.querySelectorAll('.section-block').forEach(_ensureAIFillButton);
}
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    _hydrateAllSectionsForAIBtn();
    setTimeout(_hydrateAllSectionsForAIBtn, 1500);
  });
} else {
  _hydrateAllSectionsForAIBtn();
  setTimeout(_hydrateAllSectionsForAIBtn, 1500);
}
const _aiBtnObserver = new MutationObserver(muts => {
  for (const m of muts) {
    m.addedNodes.forEach(n => {
      if (n.nodeType !== 1) return;
      if (n.classList?.contains('section-block')) _ensureAIFillButton(n);
      n.querySelectorAll?.('.section-block').forEach(_ensureAIFillButton);
    });
  }
});
_aiBtnObserver.observe(document.body, { childList: true, subtree: true });

/* prop-qa.js — QA 블록(admin 전용) 우측 패널. 조작(체크·피드백 입력)은 여전히 캔버스에서 직접 —
   여기는 «읽기 전용 전문(全文) 보기»다. 캔버스의 제목(.qa-title)은 한 줄 말줄임(ellipsis)이고
   항목 텍스트도 카드 폭에 눌려 읽기 힘들 수 있어(현빈 2026-09-16 지적, qa_ts0he_3hihtxr),
   패널에서는 줄바꿈 제한 없이 전체 텍스트를 보여준다. gap-block(prop-gap.js) 과 같은 얼개. */
import { blockHeaderHTML } from './_helpers.js';
import { renderPanel, sec, compTabInScope } from './_panel-frame.js';
import { wireFloatToggle, wireFloatPosition, posElOf, isFloat } from '../overlay-float.js';   // 234 IAL 모든 블럭(현빈 00:57 · prop-cert 꼴)
import { positionSectionHTML, positionHeadToolsHTML } from './_position-section.js';   // 표준 Position 절(시트 222) — 234 IAL 머리 = positionHeadToolsHTML ialId(prop-cert 꼴)

/* qa-block.js 의 _escHtml 과 동일 — 모듈이 갈려 있어 import 대신 짧은 사본을 둔다(5종 이스케이프뿐). */
function _esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function _items(block) {
  try {
    const arr = JSON.parse(block.dataset.items || '[]');
    if (!Array.isArray(arr)) return [];
    return arr.map(it => ({
      text: String((it && it.text) != null ? it.text : ''),
      done: !!(it && it.done),
      comment: String((it && it.comment) != null ? it.comment : ''),
    }));
  } catch (_) { return []; }
}

const _VERDICT_LABEL = { none: '미정', pass: 'PASS', fail: 'FAIL', revise: 'REVISE' };
const _verdictLabel = (v) => (v === 'none' && window.dstdApply?.FAMILY?.card ? 'Undecided' : _VERDICT_LABEL[v]);   /* 켬만 영어(탑-b 표 c4a80dc7) */

export function showQAProperties(block) {
  const ticket = block.dataset.ticket || '';
  const title = block.dataset.title || '';
  const feedback = block.dataset.feedback || '';
  const items = _items(block);
  const verdict = _VERDICT_LABEL[block.dataset.verdict] ? block.dataset.verdict : 'none';

  const itemsHtml = items.length ? items.map((it, i) => `
    <div class="prop-row" style="align-items:flex-start; gap:8px; padding:4px 0;">
      <span style="flex:0 0 auto; margin-top:1px; opacity:.7;">${it.done ? '☑' : '☐'}</span>
      <span class="prop-value-text" style="white-space:normal; word-break:break-word; ${it.done ? 'text-decoration:line-through; opacity:.6;' : ''}">${_esc(it.text)}</span>
    </div>
    ${it.comment.trim() ? `<div style="margin:0 0 6px 22px; font-size:11px; color:var(--ui-text-dim); white-space:normal; word-break:break-word;">💬 ${_esc(it.comment)}</div>` : ''}
  `).join('') : '';   // rpqa g4 #13 — 항목 없으면 빈 문자열 = 틀이 절째 숨김(빈 «Checklist» 머리 0 · Feedback 과 같은 꼴)

  const TICKET = `
      <div class="prop-row"><span class="prop-label">티켓</span><span class="prop-value-text">${_esc(ticket) || '—'}</span></div>
      <div class="prop-row" style="align-items:flex-start;">
        <span class="prop-label" style="padding-top:2px;">${window.dstdApply?.FAMILY?.card ? 'Title' : '제목'}</span>
        <span class="prop-value-text" style="white-space:normal; word-break:break-word;">${_esc(title) || '—'}</span>
      </div>
      <div class="prop-row" title="${window.dstdApply?.FAMILY?.card ? 'Enter checks and feedback on the canvas (this is a read-only view) · admin QA only · excluded from PNG/Figma/HTML export' : '체크·피드백 입력은 캔버스에서 직접(여기는 전문 확인용) · admin QA 전용 · 내보내기(PNG/Figma/HTML)에서 자동 제외'}"><span class="prop-label">${window.dstdApply?.FAMILY?.card ? 'Verdict' : '판정'}</span><span class="prop-value-text">${_esc(_verdictLabel(verdict))}</span></div>`;

  renderPanel(block, {
    header: blockHeaderHTML({
      icon: `          <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="#888" stroke-width="1.3">
            <rect x="2.5" y="5.5" width="7" height="5" rx="1"/><path d="M4 5.5V3.5a2 2 0 0 1 4 0v2"/>
          </svg>`,
      name: block.dataset.layerName,
      defaultName: 'QA Block',
      crumb: window.getBlockBreadcrumb?.(block) || '',
      id: block.id,
    }),
    // 옛 「체크리스트 (전문)」·「피드백」·「QA Ticket」 → special(영어 제목 규칙 · 선언순 = Ticket 먼저) — B16: 티켓은 template 키 오용이라 걷음 · Templates = 표준 블록 템플릿 절(_panel-frame 이 붙임)
    sections: [
      sec('special', TICKET, { title: 'Ticket' }),
      sec('special', itemsHtml && window.dstdApply?.FAMILY?.card ? `<div id="qa-checklist">${itemsHtml}</div>` : itemsHtml, { title: 'Checklist' }),   // 켬만 감싸개 id(54 다리 열쇠 qa-checklist-ro · 끔 바이트 0)
      sec('special', feedback.trim() ? `
      <p class="prop-value-text"${window.dstdApply?.FAMILY?.card ? ' id="qa-feedback"' : ''} style="white-space:normal; word-break:break-word;">${_esc(feedback)}</p>` : '', { title: 'Feedback' }),
      sec('position', positionSectionHTML({ prefix: 'qa', flowAlign6: compTabInScope(block), posEl: posElOf(block) }).replace('<div class="prop-row" data-float-align-row=', '<div class="prop-row" id="qa-align-row" data-float-align-row='), { headTools: positionHeadToolsHTML({ prefix: 'qa', ialId: 'qa-float-toggle', ialOn: isFloat(posElOf(block)), rotCan: false }) }),   // 234 IAL — 표준 Position 절(dev 꼴) + IAL 단추
    ],
  });

  if (window.setRpIdBadge) window.setRpIdBadge(block.id || null);
  wireFloatToggle({ block, buttonId: 'qa-float-toggle', rerender: () => { showQAProperties(block); window.showHandlesFor?.(block); } });   // 234 IAL
  wireFloatPosition({ block, xId: 'qa-x-number', yId: 'qa-y-number' });
}

window.showQAProperties = showQAProperties;

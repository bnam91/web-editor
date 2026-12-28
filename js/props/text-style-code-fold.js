/* text-style-code-fold.js — 텍스트 패널의 «Style code» 칸(형광펜·점·밑줄 번호 붙여넣기)을 한꺼번에 접는다 (1020t2d1)
 *
 * 현빈 원문(T1-NOTE-1020 :18): 「텍스트 블럭 관련해서 우측 프로퍼티에서 형광펜 번호 붙여넣기, 점번호 붙여넣기, 밑줄번호 붙여넣기 등.
 *   번호 부분나오는 부분은 일괄로 토글로 접어둘수 있게 해줘 너무 복잡해 보여.」
 * ★이식 — 접기 꼴은 이 레포 한 벌: prop-section-title ＋ disclosureChevronHtml(_helpers.js) ＋ 본문 display:none
 *   (선례 prop-table.js 행별 높이 · prop-banner02.js). role=button · aria-expanded · tabindex 도 그 규율 그대로.
 * ★마크업(_typo-section.js)은 안 건드린다 — 그 빌더는 모달·그리드·챗과 «바이트 동일»을 지키는 공용 부품이라
 *   (typo-section-ssot · bt2-safety 가 잠근다), 접기 머리는 «텍스트 패널을 그린 뒤» 여기서 끼워 넣는다.
 * ★기본 = 접힘(원문 「너무 복잡해 보여」) · 펼친 상태는 이 세션 동안 그리고 이 사람 브라우저에 기억(편의 · 실패해도 동작).
 * ★«숨김»은 style.display — hidden 속성은 display 클래스에 진다(이 레포 메모).
 * 검사: tests/dom/text-style-code-fold.dom.spec.js */
import { tsCodeRowId } from './text-style-code-field.js';   /* 줄 id 정본 — ⛔여기서 다시 짓지 않는다 */

const LS_KEY = 'goditor.textStyleCodeFold.open';
let _open = null;
function _readOpen() {
  if (_open !== null) return _open;
  try { _open = localStorage.getItem(LS_KEY) === '1'; } catch (_) { _open = false; }
  return _open;
}
function _writeOpen(v) {
  _open = !!v;
  try { localStorage.setItem(LS_KEY, _open ? '1' : '0'); } catch (_) { /* 저장 못 해도 이 세션은 기억한다 */ }
}

/** 패널 안 «번호» 줄(prefix-hl/dot/ul-code-row)을 한 자리(맨 div · #<p>-code-fold-body)에 모으고, 그 줄이 든 절 머리 «엔드슬롯» 단추(#<p>-code-fold-toggle)로 보이기/숨기기. 줄이 없으면 아무것도 안 한다. 돌려주는 값 = 단추|null.
 *  ★16:42 ⑳(현빈 QA · 261126) — 옛 «Style code N» 카드(1120b B5 · .prop-cell-card) → 절 머리 엔드슬롯 토글(Position «슬라이드 모드» txt-rot-slide 꼴 · .prop-chain-btn[data-part=end-slot]).
 *   근거: 현빈 1020 원문 「일괄로 토글로 접어둘수 있게」(머리말) — 토글 «하나»는 그대로 · 자리만 카드 머리 → 절 머리 끝 칼럼.
 *  줄은 «옮길» 뿐이다(요소째 이동 — id·복사/붙여넣기 배선 그대로). 기본 = 꺼짐(숨김) · 켬/끔 기억 키 그대로(LS_KEY). */
const _CODE_ICON = '<svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true"><path d="M5.5 2 4.5 12M9.5 2l-1 10M2.5 5h9.5M2 9h9.5"/></svg>';   // «#» = 번호
export function wireStyleCodeFold(propPanel, p = 'txt') {
  if (!propPanel) return null;
  const rows = ['hl', 'dot', 'ul'].map((k) => propPanel.querySelector('#' + tsCodeRowId(p, k))).filter(Boolean);
  if (!rows.length) return null;
  const was = propPanel.querySelector(`#${p}-code-fold-toggle`);
  if (was) return was;   // 같은 패널에 두 번 불려도 단추는 하나
  const body = document.createElement('div');
  body.id = `${p}-code-fold-body`;
  rows[0].parentNode.insertBefore(body, rows[0]);
  rows.forEach((r) => { r.style.display = ''; body.appendChild(r); });
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'prop-chain-btn';
  btn.id = `${p}-code-fold-toggle`;
  btn.dataset.part = 'end-slot';
  btn.setAttribute('aria-controls', body.id);
  btn.innerHTML = _CODE_ICON;
  /* 자리 = 줄이 든 절의 머리(묶음 안 몸이면 묶음 머리) · 머리가 없으면(옛 꼴) 줄 묶음 바로 위 */
  const sect = body.closest('.prop-section[data-sec]');
  const head = sect?.querySelector(':scope > .prop-sec-head') || sect?.closest('.prop-sec-group')?.querySelector(':scope > .prop-sec-head');
  if (head) { const f = head.querySelector(':scope > [data-fold-for]'); head.insertBefore(btn, f ? (head.querySelector(':scope > [id$="-lorem-toggle"]') || f) : null); }   // 366 T v1.11 — 접기 있으면 번호 → 더미 → 접기(맨 끝) · 없으면 옛 꼴(끝에 붙임)
  else body.parentNode.insertBefore(btn, body);
  const paint = () => {
    const open = _readOpen();
    btn.setAttribute('aria-pressed', open ? 'true' : 'false');
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    btn.classList.toggle('active', open);
    btn.title = open ? `Hide style code (${rows.length})` : `Show style code (${rows.length})`;
    btn.setAttribute('aria-label', `Style code (${rows.length})`);
    body.hidden = !open;
    body.style.display = open ? '' : 'none';   // hidden 속성은 display 클래스에 진다(머리말)
  };
  btn.addEventListener('click', () => { _writeOpen(!_readOpen()); paint(); });
  paint();
  return btn;
}

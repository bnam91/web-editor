/**
 * _img-pick.js — 이미지 고르기 공용 부품(0.9.15 S1c · 현빈 15004 GO · 지디 판정 · 계약 srv S1C-CONTRACT-DRAFT-네갭.md f9d87a38)
 *   정본 꼴 = 8910 std v1.2.1 IMG(현빈 14576 ①): 라벨 · 썸네일 · 이름 · 끝 슬롯 ⇄(바꾸기) · −(빼기) · Adjust(있는 블럭만 셋째)
 *   빈 장면 = ⇄ 자리에 «Choose image» · − 막힘(aria-disabled + title · disabled 0) · empty 'hide' = 줄 hidden(캔버스 넣기·바꾸기·빼기 셋 다 되는 블럭만)
 *   썸네일 = Design Fill 이미지 견본 .prop-color-swatch(새 토큰 0) · 아이콘 고르개 = 다른 역할 → 이 부품 밖(끝 슬롯 꼴만 공용)
 *   블럭 파일은 이 함수만 부름(⇄·− 그림 정의 0) · 숨은 file 입력 = 블럭 쪽 옛 것 그대로(handlers.onPick 이 누름).
 */
import { SWAP_ICON_SVG, MINUS_ICON_SVG, escHtml } from './_helpers.js';

// label = aria(동사+대상 «Remove image») · verb = title(짧은 동사 «Remove» · WORDS 공통 법) · 막힘 = title 까닭(aria 그대로)
// 날 글 받아 여기서 한 번만 이스케이프(지디 리뷰 ② 두 번 이스케이프 0)
const _end = (act, id, label, verb, body, off, why) =>
  `<button type="button" class="prop-icon-btn" data-part="end-slot" data-img-act="${act}" id="${id}" aria-label="${escHtml(label)}" title="${escHtml(off ? why : verb)}"${off ? ' aria-disabled="true"' : ''}>${body}</button>`;

/**
 * @param {{ prefix: string, label?: string, src?: string, name?: string, empty?: 'show'|'hide', adjust?: boolean, delWhy?: string,
 *           media?: 'image'|'video', remove?: boolean, mixed?: boolean, pickLabel?: string, thumb?: boolean, cls?: string, attrs?: Record<string,string> }} o
 *   덧(지디 261212 · f3 REVIEW G1~G6 · 새 px·hex·저장 키 0):
 *   G1 name = 있을 때만 그림 · G2 media 'video' = Replace/Remove video · 썸네일 빈 견본 · G3 remove:false = − 안 그림(흐림 ✗)
 *   G4 mixed = Design Mixed 견본(.ui-fill-mixed) · ⇄ 글 = pickLabel · − = 하나라도 있으면 켬 · G6 prefix 에 idx · cls(옛 class 남김) · attrs(data-idx 등)
 *   ⓐ thumb:false = 썸네일 안 그림(드롭존 블럭 = 드롭존 그대로) · ⓑ 썸네일 누름 = onPick(배선)
 * @returns {string} 한 줄 .prop-row
 */
export function imgPickRowHTML({ prefix, label = '', src = '', name = '', empty = 'show', adjust = false, delWhy = '',
  media = 'image', remove = true, mixed = false, pickLabel = '', thumb = true, cls = '', attrs = {} }) {
  const P = `${prefix}-img`, has = !!src || mixed, M = media === 'video' ? 'video' : 'image';
  // ★src = 블럭 제 그림(저장된 dataURL·제 자산 URL)만 — 남의 URL(사용자 입력 주소·외부 링크) 넣지 말 것(패널이 그 주소를 불러옴 · 지디 리뷰 ④)
  const swBg = has && !mixed && M === 'image' ? ` style="background-image:url('${escHtml(src)}')"` : '';
  const th = !thumb ? '' : `<span class="prop-color-swatch ui-img-thumb${mixed ? ' ui-fill-mixed' : ''}" data-img-act="thumb"${mixed ? ' data-mixed="1"' : ''} aria-hidden="true"${swBg}></span>`;
  const nm = has && !mixed && name ? `<span class="ui-img-name" title="${escHtml(name)}">${escHtml(name)}</span>` : '';
  const first = has
    ? _end('swap', `${P}-swap`, pickLabel || `Replace ${M}`, pickLabel || 'Replace', SWAP_ICON_SVG)
    : `<button type="button" class="prop-chain-btn ui-img-choose" data-part="end-slot" data-img-act="pick" id="${P}-pick" aria-label="${escHtml(pickLabel || `Choose ${M}`)}" title="${escHtml(pickLabel || 'Choose')}">${escHtml(pickLabel || `Choose ${M}`)}</button>`;
  const del = remove ? _end('del', `${P}-del`, `Remove ${M}`, 'Remove', MINUS_ICON_SVG, !has, delWhy || `No ${M}`) : '';
  // shortcut: Adjust 그림 = NEW-ICON-ASK #1 승인 전 → 몸 비움(자리·이름만) · 그림 정해지면 _helpers 공용 상수로 채움
  const adj = has && adjust ? _end('adjust', `${P}-adjust`, `Adjust ${M}`, 'Adjust', '') : '';
  const { class: aCls = '', ...rest } = attrs || {};   // attrs.class = 줄 class 에 합침(prop-row ui-img-pick 남김) · cls 와 같은 뜻
  const extra = [cls, aCls].filter(Boolean).join(' ');
  const at = Object.entries(rest).map(([k, v]) => ` ${k}="${escHtml(v)}"`).join('');
  return `<div class="prop-row ui-img-pick${extra ? ' ' + escHtml(extra) : ''}" data-part="img-pick" id="${P}-row"${at}${!has && empty === 'hide' ? ' hidden' : ''}><span class="prop-label">${escHtml(label || (M === 'video' ? 'Video' : 'Image'))}</span>${th}${nm}${first}${del}${adj}</div>`;
}

/**
 * 배선 — ⇄·«Choose image»·썸네일(ⓑ) = onPick · − = onRemove · Adjust = onAdjust · 막힌 단추 = 아무 일 0(초점은 감 · title 보임)
 * @param {ParentNode} root
 * @param {{ prefix: string }} o
 * @param {{ onPick?: () => void, onRemove?: () => void, onAdjust?: () => void }} h
 * @returns {() => void} 지우개
 */
export function wireImgPickRow(root, { prefix }, h = {}) {
  const row = root?.querySelector?.(`#${prefix}-img-row`);
  const onClick = (e) => {
    const b = e.target.closest?.('[data-img-act]');
    if (!b || !row.contains(b) || b.getAttribute('aria-disabled') === 'true') return;
    const act = b.dataset.imgAct;
    if (act === 'pick' || act === 'swap' || act === 'thumb') h.onPick?.(); else if (act === 'del') h.onRemove?.(); else if (act === 'adjust') h.onAdjust?.();
  };
  row?.addEventListener('click', onClick);
  return () => row?.removeEventListener('click', onClick);
}

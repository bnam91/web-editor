import { propPanel } from '../globals.js';
import { blockHeaderHTML, checkHTML, stdFold } from './_helpers.js';
import { wireFloatToggle, wireFloatPosition, isFloat } from '../overlay-float.js';   // 234 IAL — 공용 꼴(prop-cert 와 같은 길)
import { renderPanel, sec, expandSection, selectionColorsSectionHTML, compTabInScope } from './_panel-frame.js';
import { positionHeadToolsHTML, positionSectionHTML } from './_position-section.js';   // 표준 Position 머리(시트 222) — 몸 = 부품에 칸 없음(옛 그대로 · 탑 보고)
import { appearanceSectionHTML, appearanceHeadToolsHTML, wireAppearanceSection } from './_appearance-section.js';   // 표준 Appearance(A2 · A4 Opacity)
/* 모서리 따로(7-3) — js/corner-radii.js 는 index.html 이 한 번 싣는다(window.cornerRadii) · 여기선 늦게 부름(단위 하네스 사본엔 없어도 옛 한 값 그대로) */
const readCorners = (...a) => globalThis.cornerRadii?.readCorners(...a) ?? null;
const writeCorners = (...a) => globalThis.cornerRadii?.writeCorners(...a);
const cornersRedraw = (w, a) => globalThis.cornerRadii?.cornersRedraw(w, a) ?? true;
import { layoutPadSlotHTML, layoutPadExcludeClipHTML, layoutGapSlotHTML, layoutSlotNumberHTML, wireLayoutSection } from './_layout-section.js';   // 표준 Layout(L2~L4 · C1)
import { colorFieldHTML, wireColorField, parseAlphaFromColor } from './color-picker.js';
import { fillSectionHTML, wireFillSection, fillKindOfCss, setFillKindName, fillHiddenOf, setFillHiddenKey } from './_fill-section.js';   // 표준 Fill 칠 줄(미카사 18판 220)
const _gradOf = (c) => (fillKindOfCss(c) === 'solid' ? '' : c);   // grad 패널 — 그라데이션 글자면 칩·시드 · 단색이면 ''
import { buildTypographySectionHtml } from './_typo-section.js';   // ⛔글자 크기 칸을 «손으로» 만들지 마라 — 정본은 여기 하나다(tests/unit/typo-section-ssot.test.mjs T2)
import { CHAT_NUM_BOUNDS } from '../blocks/chat-bounds.js';
/* ★★별점 ★채운 색의 ★임자는 ★`shape-star.js` ★한 자리다(1010t2a — ★★값이 아니라 ★«자리»를 합쳤다).
 * ⛔여기에 ★`#ff8a00` 을 ★손으로 ★다시 적지 ★마라 — ★★그러면 ★여섯째 자리가 ★생긴다.
 * ★들이기가 ★안전한 ★까닭(★실측): ★`shape-star.js` 는 ★★import 가 ★0 인 ★잎 모듈이고,
 *   ★`number-field-contract` 하네스는 ★★이미 ★`prop-shape.js` 를 ★들이며 ★그것을 ★같이 ★띄운다
 *   ⇒ ★★모듈 그래프가 ★★한 개도 ★안 늘어난다(★위 ★chat-bounds 경고와 ★다른 자리다). */
import { STAR_FILL_ON } from '../shape-star.js';   /* ⛔chat-block.js 에서 끌지 마라 — number-field-contract 하네스의 모듈 그래프를 통째로 키워 __ready 가 안 켜진다(그 파일 머리말) */
/* ★⒝(2026-10-06) — 숫자 손잡이의 min/max 는 ★모델의 경계 표에서 «파생»한다. ⛔여기 숫자를 적지 마라.
 *   무엇이 있었나(실측): 패널이 모델보다 좁아 ★일곱 자리에서 사람이 못 넣는 값이 있었다 —
 *     fontSize 10~60(모델 4~400) · gap 0~40(0~400) · radius 0~40(0~400) · padding 0~60(0~400) ·
 *     profileOffsetY ±40(±400) · profileGap 0~40(0~400) · profileSize 24~120(24~400).
 *   «값은 받는데 누를 데가 좁다» ⇒ MCP 로는 되고 사람은 안 되는 자리가 일곱이었다.
 * ⛔슬라이더와 숫자칸에 ★다른 상한을 주지 마라 — range 는 value>max 를 max 로 «조용히 깎는다»
 *   (숫자칸에 400 을 넣고 슬라이더를 건드리면 60 으로 되돌아간다). 둘은 ★같은 B 를 쓴다. */
const B = CHAT_NUM_BOUNDS;
const CHB_FONT_MIN = B.fontSize.min, CHB_FONT_MAX = B.fontSize.max;
/* ═══ ★다음 판 쪽지 — 「챗 블럭 ★폭을 숫자로 정하기」 (2026-10-06 ⒜ 조사 · 지디 ㉡ 보류 판정) ═══════════════
 * ★여기에 ★「너비」 줄이 ★없다. ⛔빠뜨린 것이 아니라 ★판정으로 미룬 것이다 — 까닭을 적어 둔다.
 * ★현빈 ⒜ 원문은 「챗 블럭 너비가 ★더 늘어날 순 없는지?」였고, ★그 요구는 ⒜-1 로 섰다(실측):
 *     말풍선 최대폭 100 ＋ 블럭 패딩 0 ＋ 「패딩 제외」 토글 ⇒ ★535 → 860px(캔버스 전부 · 1.61배)
 *   ★그리고 ★캔버스가 ★하드 상한이다(실측: 캔버스 860 · 섹션 블럭 860 · 챗 full-bleed 860).
 *   ⇒ ★★블럭 자체 너비 손잡이는 ★「더 넓게」를 ★0px 도 못 준다 — 상한이 «그릇 폭»이고 full-bleed 가 이미 그릇을 벗는다.
 *     (그리드도 같다 — width:3000 을 모델은 받지만 ★그려진 폭은 그릇 폭이다. grid-block.js renderGridBlock 의 max-width min)
 * ⇒ ★그래서 이것은 「더 넓게」가 아니라 ★「폭을 ★숫자로 ★정하기(＝좁히기)」라는 ★다른 요구다.
 * ★★짓게 되면 ⛔새로 만들지 마라 — ★그리드의 그 줄에서 ★파생시켜라:
 *     js/props/prop-grid.js `_grdWidthRowHtml` (슬라이더 ＋ 숫자 ＋ 「100%」 단추)
 *     ＋ `_grdWidthMax`(상한 = 담는 그릇의 «그려진» 내용 폭) ＋ 빈 칸 = 「자동」 규약
 *   ⇒ ★공용 함수로 뽑아 ★그리드·챗이 같이 부르고, ★무력화하면 ★2곳 빨강인 쌍을 같이 걸어라.
 *   ＋모델에 `width` 필드 1개(CHAT_NUM_BOUNDS 에 한 줄) · ★렌더는 full-bleed 분기와 ★한 자리에서 폭을 정해야 한다
 *     (지금도 chat-block.js 에 그 인라인 쓰기가 두 줄이다 — 각자 쓰면 조용히 갈린다).
 * ⛔그리고 ★이 쪽지를 지우기 전에 ★현빈께 ★「폭을 숫자로 정하고 싶으신가」를 ★먼저 물어라. ★아직 안 여쭸다.
 * ═════════════════════════════════════════════════════════════════════════════════════════ */
/* ⚰️chbClamp(⒝ 뒤처리 2026-10-06 · 슬라이더 길 클램프) — 표준 128 로 마지막 슬라이더(프로필 Y)가 걷혀 걷음 · 숫자 칸 경계 = min/max 속성 + wireLayoutSection */

function _chatToken(name, fallback) {
  if (typeof getComputedStyle !== 'function') return fallback;
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return v || fallback;
}

export function showChatProperties(block) {
  const messages   = JSON.parse(block.dataset.messages  || '[]');
  const gap        = parseInt(block.dataset.gap)        || 8;
  const fontSize   = parseInt(block.dataset.fontSize)   || 32;
  const bgLeft     = block.dataset.bgLeft               || _chatToken('--preset-chat-bg-left', '#e5e5ea');
  const bgRight    = block.dataset.bgRight              || _chatToken('--preset-chat-bg-right', '#1888fe');
  const bgLeftAlpha  = parseAlphaFromColor(bgLeft);
  const bgRightAlpha = parseAlphaFromColor(bgRight);
  const colorLeft  = block.dataset.colorLeft            || _chatToken('--preset-chat-text-left', '#111111');
  const colorRight = block.dataset.colorRight           || _chatToken('--preset-chat-text-right', '#ffffff');
  const radius     = parseInt(block.dataset.radius)     || 16;
  const padding    = parseInt(block.dataset.padding)    || 16;
  // 말풍선 내부 패딩 — UI 표시 기본 12(dataset에는 실제 조절 시에만 기록 → 미설정 블록 무회귀)
  const bubblePadding = (block.dataset.bubblePadding != null && block.dataset.bubblePadding !== '')
    ? parseInt(block.dataset.bubblePadding) : 12;
  // 말풍선 최대폭(%) — 미설정 시 70(기존 CSS max-width:70%와 동일)
  const bubbleMaxW = (block.dataset.bubbleMaxW != null && block.dataset.bubbleMaxW !== '')
    ? parseInt(block.dataset.bubbleMaxW) : 70;
  // 카톡식 프로필 (default OFF — 호환성)
  const showProfile = block.dataset.showProfile === '1';
  const showName    = block.dataset.showName === '1';
  const defaultProfileSize = Math.max(48, Math.round(fontSize * 1.6));
  const profileSize    = parseInt(block.dataset.profileSize) || defaultProfileSize;
  const profileOffsetY = parseInt(block.dataset.profileOffsetY) || 0;
  const profileGap     = (block.dataset.profileGap != null) ? parseInt(block.dataset.profileGap) : 8;
  // 말풍선 꼬리 크기(%) — 미설정 시 100(기본)
  const tailScale = (block.dataset.tailScale != null && block.dataset.tailScale !== '')
    ? parseInt(block.dataset.tailScale) : 100;
  // 패딩 제외(full-bleed) — 섹션 좌우패딩 무시
  const fullBleed = block.dataset.fullBleed === 'true';

  function rerender() {
    window.renderChatBlock(block);
    window.triggerAutoSave?.();
  }

  /* ★프로필 이름은 틀에 안 넣는다 (T-049) — 사용자가 짓는 글자다.
     옛 판은 큰따옴표만 실체참조로 바꿨는데, 그건 «앰퍼샌드를 안 덮어» 멀쩡한 이름의 표시가
     깨지는 쪽이기도 했다. value 프로퍼티로 넣으면 둘 다 없어진다.
     ⛔이름을 «검사»하지 마라 — 따옴표 든 멀쩡한 이름이 죽는다. */
  function fillProfileNames(root) {
    root?.querySelectorAll('.chb-profile-name-input').forEach(inp => {
      const m = messages[parseInt(inp.dataset.idx)];
      inp.value = (m && m.profileName) || '';
    });
  }

  function msgListHtml() {
    return messages.map((m, i) => {
      const isLeft = m.align !== 'right';
      const showProfileFields = (block.dataset.showProfile === '1');
      const hideThisProfile = m.hideProfile === true;
      const pImg  = m.profileImg || '';
      const hasStars = (m.stars != null && m.stars !== '');
      const starsVal = hasStars ? Math.max(0, Math.min(5, parseInt(m.stars) || 0)) : 5;
      const starsPreview = '★'.repeat(starsVal) + '☆'.repeat(5 - starsVal);
      const starsRowHtml = `
        <div class="chb-prop-stars-row" data-idx="${i}" style="display:flex;align-items:center;gap:6px;margin-top:6px;font-size:11px;white-space:nowrap">
          ${checkHTML({ label: 'Rating', checked: hasStars, cls: 'chb-stars-toggle', attrs: `data-idx="${i}" title="${window.dstdApply?.FAMILY?.card ? 'Show a rating above the bubble' : '말풍선 상단에 별점 표시'}"` })}
          <input type="number" class="chb-stars-num prop-number" data-idx="${i}" min="0" max="5" value="${starsVal}" ${hasStars ? '' : `readonly aria-disabled="true" title="${window.dstdApply?.FAMILY?.card ? 'Turn on Rating to edit the score' : '«별점» 을 켜면 점수를 고칠 수 있어요'}"`} style="width:48px">
          <span class="chb-stars-preview" data-idx="${i}" style="color:${STAR_FILL_ON};letter-spacing:1px;${hasStars ? '' : 'opacity:0.3'}">${starsPreview}</span>
        </div>`;
      const profileFieldsHtml = showProfileFields ? `
        <div class="chb-prop-profile-row" data-idx="${i}" style="display:flex;align-items:center;gap:6px;margin-top:6px;padding-top:6px;border-top:1px dashed #333;font-size:11px;white-space:nowrap">
          <div class="chb-profile-thumb" data-idx="${i}" title="${window.dstdApply?.FAMILY?.card ? 'Click to upload a profile image' : '클릭하여 프로필 이미지 업로드'}"
            style="width:28px;height:28px;border-radius:50%;background:${pImg ? `url('${pImg}') center/cover` : 'linear-gradient(135deg,#666,#888)'};border:1px solid #444;cursor:pointer;flex-shrink:0"></div>
          <input type="text" class="chb-profile-name-input" data-idx="${i}" placeholder="${window.dstdApply?.FAMILY?.card ? 'Profile name' : '프로필 이름'}"
            style="flex:1;min-width:0;width:auto;max-width:none;min-height:24px;background:#1c1c1c;border:1px solid #2a2a2a;border-radius:3px;color:#ccc;font-size:11px;padding:2px 6px">
          ${checkHTML({ label: 'Hide profile', checked: hideThisProfile, cls: 'chb-hide-profile', attrs: `data-idx="${i}" title="${window.dstdApply?.FAMILY?.card ? 'Hide the profile for this message only (keeps the space, so it looks indented)' : '이 메시지만 프로필 숨김(공간 유지 → 들여쓰기 효과)'}"` })}
          <input type="file" class="chb-profile-file" data-idx="${i}" accept="image/*" style="display:none">
        </div>` : '';
      return `
      <div class="chb-prop-item" data-sec-item data-idx="${i}"
        style="margin-bottom:8px;padding:8px;background:#1a1a1a;border:1px solid #2a2a2a;border-radius:6px">
        <div style="display:flex;align-items:center;gap:6px">
          <div style="display:flex;gap:2px">
            <button class="prop-align-btn chb-align-btn ${isLeft ? 'active' : ''}" data-idx="${i}" data-dir="left" title="${window.dstdApply?.FAMILY?.card ? 'Left' : '좌측 정렬'}"><svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.3"><line x1="1" y1="3" x2="13" y2="3"/><line x1="1" y1="6" x2="9" y2="6"/><line x1="1" y1="9" x2="11" y2="9"/><line x1="1" y1="12" x2="7" y2="12"/></svg></button>
            <button class="prop-align-btn chb-align-btn ${!isLeft ? 'active' : ''}" data-idx="${i}" data-dir="right" title="${window.dstdApply?.FAMILY?.card ? 'Right' : '우측 정렬'}"><svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.3"><line x1="1" y1="3" x2="13" y2="3"/><line x1="5" y1="6" x2="13" y2="6"/><line x1="3" y1="9" x2="13" y2="9"/><line x1="7" y1="12" x2="13" y2="12"/></svg></button>
          </div>
          <span style="flex:1;font-size:10px;color:#666">Message ${i + 1}</span>
          <button type="button" class="prop-icon-btn chb-del-btn" data-idx="${i}" title="${window.dstdApply?.FAMILY?.card ? 'Remove' : '삭제'}" aria-label="${window.dstdApply?.FAMILY?.card ? 'Remove' : '삭제'}">−</button>
        </div>
        ${profileFieldsHtml}
        ${starsRowHtml}
        ${(Array.isArray(m.lines) && m.lines.length)
          /* ★BT2 D4 — 줄이 있는 메시지의 text 는 «줄 글자 거울»이다. 여기 글자칸을 두면 «쳐도 화면이 안 바뀐다». */
          /* 표준 128 — 옛 prop-hint → 읽기 전용 글칸(줄 수) + title(왜 글칸이 없나) · 클래스 chb-lines-hint 그대로 */
          ? `<input type="text" class="prop-text chb-lines-hint" data-idx="${i}" readonly value="${window.dstdApply?.FAMILY?.card ? `${m.lines.length} ${m.lines.length === 1 ? 'line' : 'lines'}` : `줄 ${m.lines.length}개`}" title="${window.dstdApply?.FAMILY?.card ? 'Split into lines — click this message again on the canvas to edit' : '줄로 나뉜 메시지 — 캔버스에서 이 메시지를 한 번 더 누르면 줄 편집'}" aria-label="${window.dstdApply?.FAMILY?.card ? `${m.lines.length} ${m.lines.length === 1 ? 'line' : 'lines'} — edit on canvas` : `줄 ${m.lines.length}개 — 캔버스에서 줄 편집`}" style="width:100%;box-sizing:border-box;margin-top:6px">`
          : `<textarea class="prop-color-hex chb-text-input" data-idx="${i}" rows="2"
          style="width:100%;box-sizing:border-box;min-height:42px;resize:vertical;font-family:inherit;line-height:1.4;padding:6px 8px;margin-top:6px">${(m.text || '').replace(/</g, '&lt;')}</textarea>`}
      </div>`;
    }).join('');
  }

  /* U5 — 공용 Typography 절은 아직 자기 껍데기(prop-section·제목)를 들고 온다(_typo-section.js · U2 몫) — 틀 절 안에선 몸통만.
     shortcut: 문자열 벗기기 · U2 가 몸통만 내게 바꾸면 이 replace 는 아무 일도 안 한다(그때 지운다). */
  const _bodyOnly = (h) => h.replace(/^\s*<div class="prop-section">\s*<div class="prop-section-title">[^<]*<\/div>/, '<div>');
  const _f6 = compTabInScope(block), _fd = _f6 ? { fold: 'open' } : {}, _ud = stdFold(block);   // ⑥ F6-d — 묶음 깃발(COMP_TAB_FAMILY.f6) 켬 = 표준 절 꼴(머리 공용 접기 · Appearance 한 줄 · 부위 색 = Component) · 끔 = 옛 바이트
  renderPanel(block, {
    header: blockHeaderHTML({
      icon: `          <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="#888" stroke-width="1.3">
            <path d="M1 2a1 1 0 011-1h8a1 1 0 011 1v6a1 1 0 01-1 1H7l-2 2V9H2a1 1 0 01-1-1V2z"/>
          </svg>`,
      name: block.dataset.layerName,
      defaultName: 'Chat Block',
      crumb: window.getBlockBreadcrumb?.(block) || '',
      id: block.id,
    }),
    /* 옛 Style·Color·Profile·Messages → 소유 절: 메시지·프로필 켜기 = Content · 말풍선 폭·꼬리·프로필 크기 = Size · 프로필 Y = Position ·
       간격 = Layout · 패딩 = Padding · 곡률 = Appearance · 색 넷 = Fill */
    sections: [
      sec('content', `
      <div class="prop-row" style="gap:12px;flex-wrap:wrap">
        ${checkHTML({ id: 'chb-show-profile', label: 'Profile image', checked: showProfile })}   <!-- 현빈 261123 «온/오프 = 체크» -->
        ${checkHTML({ id: 'chb-show-name', label: 'Show name' })}   <!-- 켬 여부는 배선이 .checked 로(이름 축 철자 dataset.showName 을 템플릿에 안 둠 · name-axes X5) -->
      </div>
      <div id="chb-msg-list">${msgListHtml()}</div>
      <button class="prop-btn-full" id="chb-add-msg" style="margin-top:6px">+ Add message</button>`, _ud),
      sec('position', `${positionSectionHTML({ prefix: 'chb', flowAlign6: compTabInScope(block), posEl: block }).replace('<div class="prop-row" data-float-align-row=', '<div class="prop-row" id="chb-align-row" data-float-align-row=')}
`, { headTools: positionHeadToolsHTML({ prefix: 'chb', ialId: 'chb-float-toggle', ialOn: isFloat(block), rotCan: false }) }),
      /* ★표준 Layout L2~L4(현빈 261124 L-4 · 시안 #mkp-layoutstd) — 옛 *-range 슬라이더 여섯 걷음 · 숫자 칸 id·키·범위(CHAT_NUM_BOUNDS) 무변
         최대폭·꼬리·프로필·프로필 간격·말풍선 패딩 = 블럭 슬롯 숫자(layoutSlotNumberHTML) · 패딩 = 네 면 한 값(allId) · 간격(chb-gap) = 표준 Gap 슬롯 */
      /* 미카사 20판 B 곁 — «말풍선 최대폭» 이 라벨 칸에서 잘림 → 짧은 낱말 «최대폭» + title 툴팁 · 읽기 이름(aria-label)은 온 낱말 그대로 · 부품(_layout-section) 손 0 */
      sec('size', `${layoutSlotNumberHTML({ id: 'chb-bubble-maxw-val', label: 'Max width', min: B.bubbleMaxW.min, max: B.bubbleMaxW.max, value: bubbleMaxW }).replace('<span class="prop-label">Max width</span>', '<span class="prop-label" title="' + (window.dstdApply?.FAMILY?.card ? 'Bubble max width (%)' : '말풍선 최대폭(%)') + '">Max width</span>').replace('aria-label="Max width"', 'aria-label="' + (window.dstdApply?.FAMILY?.card ? 'Bubble max width' : '말풍선 최대폭') + '"')}${layoutSlotNumberHTML({ id: 'chb-tail-val', label: 'Tail size', min: B.tailScale.min, max: B.tailScale.max, value: tailScale })}${layoutSlotNumberHTML({ id: 'chb-profile-size-num', label: 'Profile', min: B.profileSize.min, max: B.profileSize.max, value: profileSize })}`),
      sec('layout', `${layoutGapSlotHTML({ id: 'chb-gap', value: gap, min: B.gap.min, max: B.gap.max })}${layoutSlotNumberHTML({ id: 'chb-profile-gap-num', label: 'Profile gap', min: B.profileGap.min, max: B.profileGap.max, value: profileGap })}<div data-own="layout">${layoutSlotNumberHTML({ id: 'chb-profile-y-num', label: 'Profile position', min: B.profileOffsetY.min, max: B.profileOffsetY.max, value: profileOffsetY })}</div>`),   /* 표준 128 — 프로필 Y(말풍선 옆 프로필 세로 어긋남)는 블럭 위치가 아니다 → Position 에서 Layout 으로 · 슬라이더 걷음 · data-own = id 의 y 단어가 Position 으로 끄는 것을 막는다 */
      sec('padding', `${layoutPadSlotHTML({ allId: 'chb-padding-val', all: padding, min: B.padding.min, max: B.padding.max })}${layoutSlotNumberHTML({ id: 'chb-bubble-padding-val', label: 'Bubble padding', min: B.bubblePadding.min, max: B.bubblePadding.max, value: bubblePadding })}${/* C8 A(13320) — 패딩 제외 = 공용 체크 줄(id·키·배선 무변) */ layoutPadExcludeClipHTML({ exclude: { id: 'chb-fullbleed-toggle', checked: fullBleed } })}
`),
      sec('appearance', `
      ${appearanceSectionHTML({ prefix: 'chb', std366: _f6, op: { value: window.readBlockOpacity?.(block) ?? 100 }, radius: { numberId: 'chb-radius', corners: readCorners(block.dataset, 'radius', block.dataset.radius), value: radius, min: B.radius.min, max: B.radius.max } }).replace('<div class="ui-appearance"', '<div class="ui-appearance" id="chb-app-box"')}   <!-- ★표준 Appearance A2 — 말풍선 곡률 = 표준 R(시안 #mkp-appstd ②) · id chb-radius·dataset.radius·B.radius 무변 -->
`, { ..._fd, headTools: appearanceHeadToolsHTML({ prefix: 'chb' }) }),
      /* ★⒝(2026-10-06 · 지디 GO) — 「폰트 크기」가 여기 «손으로 만든 숫자칸»이었다(min 10 · max 60).
          ⛔그게 ㉡ 복사본이었다: 절의 정본은 _typo-section.js 하나이고 텍스트·모달·그리드가 그걸 쓴다.
            챗만 날 <input> 을 들고 있어서 ⑴슬라이더도 폰트도 굵기도 없고 ⑵모델이 받는 4~400 중 «10~60 만» 열려 있었다
            (chat-block.js :503 `_setInt('fontSize','fontSize',4,400)`). ⇒ 사람은 60 까지, MCP 는 400 까지 — 패널이 340 을 가렸다.
          ★★왜 아무 검사도 안 빨개졌나 — typo-section-ssot 의 PANELS 가 «셋»이었고 `assert.equal(PANELS.length, 3)` 이
            그 셋을 못박았다. prop-chat.js 는 ★분모 밖이라, 「절을 베끼지 마라」 검사가 초록인 채로 사본이 살았다.
            ⇒ 그 명부에 챗을 넣었다(이제 넷). ★「검사가 있다」는 «그 분모 안에서만» 참이다.
          ⛔renderChatBlock 이 읽는 글자 값은 dataset.fontSize «하나»다(chat-block.js :47 → :127 의 font-size).
            그래서 Font 피커·굵기·B/I/S/H·줄간격·자간을 «끈다» — 펴 두면 「눌리는데 아무 일도 안 난다」가 된다
            (그리드의 showHighlight:false 가 같은 까닭으로 같은 일을 한다 — prop-grid.js).
            ⇒ 그 넷을 켜려면 렌더러가 새 dataset 키를 «읽기 시작»해야 한다. 그건 별건 발주다. */
      sec('typography', (_f6 ? (h) => h : _bodyOnly)(`<span class="prop-field-label" title="메시지 글자 크기">Font size</span>${/* rpqa g4 #6 — 크기 칸 하나뿐이라 무엇의 크기인지 라벨 */ ''}${(_f6 ? _bodyOnly : (h) => h)(buildTypographySectionHtml({
      p: 'chb-typo',
      size: fontSize,
      sizeMin: CHB_FONT_MIN, sizeMax: CHB_FONT_MAX,
      showFont: false, showWeight: false, showStyleGroup: false,
      showLetterSpacing: false, showLineHeight: false, showHighlight: false,
      omitHidden: true,   // R15(현빈 261123) — 끈 칸을 숨겨 두지 않고 안 그림 · 챗 배선은 크기칸(#chb-typo-size-number) 하나만 찾는다(아래 :411)
    }))}`), _fd),   /* 미카사 F6-ⓐ(실앱채점2) — Typography 두 번 = 위 라벨(g4 #6)이 앞에 붙어 _bodyOnly 의 ^ 닻이 빗나가 공용 절 껍데기(제목 Typography)가 절 안에 한 번 더 · f6 = 공용 출력만 벗김 · 끔 = 옛 바이트 */
      /* 미카사 18판 220 — 몸 색(좌측 배경) = 표준 칠 줄(눈·−) · 눈 = 숨김 키 data-fill-hidden(157 · 숨길 때만) · 나머지 셋 = 부위 색 줄 그대로 */
      sec('fill', `
      <span class="prop-field-label">Left fill</span>
      ${fillSectionHTML({ prefix: 'chb-fill', hiddenWhy: '', hidden: fillHiddenOf(block), kind: fillKindOfCss(_gradOf(bgLeft)), colorHtml: colorFieldHTML({ idPrefix: 'chb-bg-left', hex: _gradOf(bgLeft) ? '#e5e5ea' : bgLeft, alpha: bgLeftAlpha, gradientCss: _gradOf(bgLeft) }) }).replace('<div class="ui-fill" ', '<div class="ui-fill" id="chb-fill-box" ')}
      <span class="prop-field-label">Right fill</span>${/* rpqa g4 #10 — 부위 색 줄(키·id·자리 그대로 · 지디 판정) · 라벨 자리만 첫 겹과 같은 «위» 꼴 · 눈·− 없음(숨김 키 없음) */ ''}
      <div class="prop-color-row">${colorFieldHTML({ idPrefix: 'chb-bg-right', hex: _gradOf(bgRight) ? '#1888fe' : bgRight, alpha: bgRightAlpha, gradientCss: _gradOf(bgRight) })}</div>`, _fd),
      /* 공용 S14(RPQA-G1-BUBBLE-01) — 좌측/우측 글자 = 글 부위 색 둘 → Fill 밖 «Selection Colors»(칸·id·배선 그대로) */
      sec(_f6 ? 'special' : 'selection', selectionColorsSectionHTML([
        { label: 'Left text color', html: colorFieldHTML({ idPrefix: 'chb-color-left', hex: colorLeft, alpha: parseAlphaFromColor(colorLeft) }).replace('<div class="prop-color-field"', '<div class="prop-color-field" id="chb-color-left-field"') },
        { label: 'Right text color', html: colorFieldHTML({ idPrefix: 'chb-color-right', hex: colorRight, alpha: parseAlphaFromColor(colorRight) }).replace('<div class="prop-color-field"', '<div class="prop-color-field" id="chb-color-right-field"') },
      ], { own: _f6 ? 'special:Chat' : 'selection' }), _f6 ? { ..._ud, title: 'Chat' } : {}),   // F6-d — 글 부위 색 둘 → 깃발 켬 = Component «Chat»(13590 · id·배선 무변)
    ],
  });
  fillProfileNames(propPanel);

  // ─── 프로필 토글 ───────────────────────────────────────────
  propPanel.querySelector('#chb-show-profile')?.addEventListener('change', e => {
    block.dataset.showProfile = e.target.checked ? '1' : '0';
    rerender();
    window.pushHistory?.('프로필 토글');   // 미카사 F6-2 — push-after = 다시 그린 «뒤»(앞이면 칸 = 새 키 + 옛 그림 → ⌘Z 가 다시 그려 그대로)
    rebindMsgList();
  });
  { const nm = propPanel.querySelector('#chb-show-name'); if (nm) nm.checked = showName; }
  propPanel.querySelector('#chb-show-name')?.addEventListener('change', e => {
    block.dataset.showName = e.target.checked ? '1' : '0';
    rerender();
    window.pushHistory?.('이름 토글');   // 미카사 F6-2 — push-after = 다시 그린 «뒤»(앞이면 칸 = 새 키 + 옛 그림 → ⌘Z 가 다시 그려 그대로)
  });
  /* 표준 Layout 배선(부품) — input = 범위 안이면 바로 · change = 잘라 + 이력 한 번(옛 이력 이름 그대로) · 빈 칸 = 옛 값 되돌림 · 라벨 끌기 */
  const lay = (id, k, apply, label) => wireLayoutSection({ commit: () => window.pushHistory?.(label), w: { numberId: id, min: B[k].min, max: B[k].max, apply } });
  // 프로필 크기
  lay('chb-profile-size-num', 'profileSize', (n) => { block.dataset.profileSize = String(n); rerender(); });
  // 프로필 Y 위치 — 표준 128: 슬라이더 걷음 · 숫자 칸 = 부품 배선(경계 B.profileOffsetY · 이력 이름 없음 옛 그대로)
  lay('chb-profile-y-num', 'profileOffsetY', (n) => { block.dataset.profileOffsetY = String(n); rerender(); });
  // 프로필 ↔ 말풍선 간격
  lay('chb-profile-gap-num', 'profileGap', (n) => { block.dataset.profileGap = String(n); rerender(); });

  // ─── 스타일 이벤트 ────────────────────────────────────────────
  // 바깥 패딩 — 인라인 padding 만(rerender 없음)
  lay('chb-padding-val', 'padding', (v) => { block.dataset.padding = v; block.style.padding = v + 'px ' + v + 'px'; window.triggerAutoSave?.(); });
  // 말풍선 내부 패딩 — .chb-bubble 인라인이라 rerender 필수(outer 패딩과 핸들러 패턴 다름).
  lay('chb-bubble-padding-val', 'bubblePadding', (n) => { block.dataset.bubblePadding = String(n); rerender(); }, '말풍선 패딩');
  // 말풍선 최대폭(%) — 기존 CSS 캡(70%)을 조절 가능하게.
  lay('chb-bubble-maxw-val', 'bubbleMaxW', (n) => { block.dataset.bubbleMaxW = String(n); rerender(); }, '말풍선 최대폭');
  // 말풍선 꼬리 크기
  lay('chb-tail-val', 'tailScale', (n) => { block.dataset.tailScale = String(n); rerender(); }, '꼬리 크기');

  // 패딩 제외(full-bleed) 토글 — 섹션 좌우패딩 무시. 적용/해제 모두 renderChatBlock이 처리.
  propPanel.querySelector('#chb-fullbleed-toggle')?.addEventListener('change', e => {
    block.dataset.fullBleed = e.target.checked ? 'true' : 'false';
    rerender();   // ★C8 A 덧(grad c8-layout-std L1) — 그린 «뒤» 찍는다(push-after): 먼저 찍으면 렌더가 단 margin·width 가 꼭대기와 달라 ⌘Z 가 «현재 상태» 표본부터 찍고 반쪽 표본(키만 켬)으로 돌아감 · laurel·slide 와 같은 차례
    window.pushHistory?.('패딩 제외');
  });

  /* ★⒝ 글자 크기 — 공용 Typography 절의 숫자칸(#chb-typo-size-number). 핸들러는 옛 #chb-fontsize 와 «한 글자도 다르지 않다».
     ⛔클램프·빈칸 처리·칸 되쓰기를 여기 적지 «않는다» — prop-number-commit-guard.js 머리말의 규약이다:
       「값의 SSOT 는 칸 자신의 min/max 속성이다. 핸들러 안의 Math.min/Math.max 를 고치면 칸이 보이는 범위와
        실제 범위가 다시 갈린다.」 그 가드는 «목록이 아니라 type=number 로» 센다 ⇒ 이 칸도 자동 회원이다.
     ★그래서 범위를 넓히는 일은 ★min/max 속성 하나로 끝난다(CHAT_NUM_BOUNDS → sizeMin/sizeMax). */
  const _fsEl = propPanel.querySelector('#chb-typo-size-number');
  _fsEl?.addEventListener('input', e => {
    block.dataset.fontSize = e.target.value;
    rerender();
  });
  _fsEl?.addEventListener('change', () => {
    window.pushHistory?.();
  });
  wireAppearanceSection({ radius: { numberId: 'chb-radius', corners: { read: () => readCorners(block.dataset, 'radius', block.dataset.radius), apply: (a) => { const w = readCorners(block.dataset, 'radius'); writeCorners(block.dataset, 'radius', a); if (cornersRedraw(w, a)) rerender(); } }, min: B.radius.min, max: B.radius.max, apply: (v) => { block.dataset.radius = String(v); rerender(); }, commit: () => window.pushHistory?.() },   // 표준 Appearance A2(경계 = B.radius 그대로 · 옛 change = 이력만)
    op: { numberId: 'chb-opacity', apply: (v) => window.setBlockOpacity?.(block, v) } });   // A4 — 계약(갈래 E) 없으면 그리기 0
  lay('chb-gap', 'gap', (n) => { block.dataset.gap = String(n); rerender(); });   // 메시지 간격 = 표준 Gap 슬롯

  // ─── 색상 이벤트 ─────────────────────────────────────────────
  wireColorField('chb-bg-left', {
    initialAlpha: bgLeftAlpha,
    gradientValue: _gradOf(bgLeft),   // grad 3/5 — 꼬리까지 그린다(chat-block syncChatTailGrads)
    onApply: (c) => { block.dataset.bgLeft = c; rerender(); setFillKindName(document.getElementById('chb-bg-left-hex'), 'solid'); },
    onGradient: (css, commit) => { block.dataset.bgLeft = css; rerender(); setFillKindName(document.getElementById('chb-bg-left-hex'), fillKindOfCss(css)); if (commit) window.pushHistory?.(); },
    onCommit: () => window.pushHistory?.(),
  });
  /* 미카사 19판 C 220 — − = 칠 지우기: bgLeft 키 지움(키 없음 = 렌더러 기본 색 · 새 키 0) · 이력 한 칸 · 눈 = 157 숨김 키 */
  wireFillSection({ prefix: 'chb-fill', adapter: { hide: (on) => { setFillHiddenKey(block, on); rerender(); }, none: () => { delete block.dataset.bgLeft; rerender(); showChatProperties(block); }, commit: () => window.pushHistory?.() } });
  wireColorField('chb-bg-right', {
    initialAlpha: bgRightAlpha,
    gradientValue: _gradOf(bgRight),
    onApply: (c) => { block.dataset.bgRight = c; rerender(); setFillKindName(document.getElementById('chb-bg-right-hex'), 'solid'); },
    onGradient: (css, commit) => { block.dataset.bgRight = css; rerender(); setFillKindName(document.getElementById('chb-bg-right-hex'), fillKindOfCss(css)); if (commit) window.pushHistory?.(); },
    onCommit: () => window.pushHistory?.(),
  });
  wireColorField('chb-color-left', {
    initialAlpha: parseAlphaFromColor(colorLeft),
    onApply: (c) => { block.dataset.colorLeft = c; rerender(); },
    onCommit: () => window.pushHistory?.(),
  });
  wireColorField('chb-color-right', {
    initialAlpha: parseAlphaFromColor(colorRight),
    onApply: (c) => { block.dataset.colorRight = c; rerender(); },
    onCommit: () => window.pushHistory?.(),
  });

  // ─── 대화 목록 이벤트 ────────────────────────────────────────
  function rebindMsgList() {
    const list = propPanel.querySelector('#chb-msg-list');
    list.innerHTML = msgListHtml();
    fillProfileNames(list);
    bindMsgEvents();
  }

  function bindMsgEvents() {
    // 텍스트 수정
    propPanel.querySelectorAll('.chb-text-input').forEach(inp => {
      // input: blur 전이라도 in-memory messages·dataset를 실시간 동기화
      // (add/delete가 rebindMsgList로 messages를 재직렬화할 때 미커밋 편집 유실 방지)
      inp.addEventListener('input', e => {
        const i = parseInt(e.target.dataset.idx);
        messages[i].text = e.target.value;
        block.dataset.messages = JSON.stringify(messages);
      });
      inp.addEventListener('change', e => {
        const i = parseInt(e.target.dataset.idx);
        messages[i].text = e.target.value;
        block.dataset.messages = JSON.stringify(messages);
        rerender();
      });
    });
    // 방향 버튼
    propPanel.querySelectorAll('.chb-align-btn').forEach(btn => {
      btn.addEventListener('click', e => {
        const i   = parseInt(btn.dataset.idx);
        const dir = btn.dataset.dir;
        messages[i].align = dir;
        block.dataset.messages = JSON.stringify(messages);
        rerender();
        rebindMsgList();
      });
    });
    // 삭제
    propPanel.querySelectorAll('.chb-del-btn').forEach(btn => {
      btn.addEventListener('click', e => {
        const i = parseInt(btn.dataset.idx);
        window.grdSetActiveLine?.(block, null);   // ★BT2 — 메시지 번호가 밀린다. 고른 줄 주소를 놓는다(낡은 주소 = 엉뚱한 메시지)
        messages.splice(i, 1);
        block.dataset.messages = JSON.stringify(messages);
        rerender();
        window.pushHistory?.();
        rebindMsgList();
      });
    });
    // 메시지별 hideProfile 체크박스
    propPanel.querySelectorAll('.chb-hide-profile').forEach(cb => {
      cb.addEventListener('change', e => {
        const i = parseInt(cb.dataset.idx);
        messages[i].hideProfile = e.target.checked;
        block.dataset.messages = JSON.stringify(messages);
        rerender();
        window.pushHistory?.('프로필 숨김 토글');   // 미카사 F6-2 — push-after = 다시 그린 «뒤»(앞이면 칸 = 새 키 + 옛 그림 → ⌘Z 가 다시 그려 그대로)
      });
    });
    // 별점 토글 — on이면 stars 부여(현재 num값 또는 5), off면 stars 제거
    propPanel.querySelectorAll('.chb-stars-toggle').forEach(cb => {
      cb.addEventListener('change', e => {
        const i = parseInt(cb.dataset.idx);
        if (e.target.checked) {
          const numEl = propPanel.querySelector(`.chb-stars-num[data-idx="${i}"]`);
          messages[i].stars = Math.max(0, Math.min(5, parseInt(numEl?.value) || 5));
        } else {
          delete messages[i].stars;
        }
        block.dataset.messages = JSON.stringify(messages);
        rerender();
        window.pushHistory?.('별점 토글');   // 미카사 F6-2 — push-after = 다시 그린 «뒤»(앞이면 칸 = 새 키 + 옛 그림 → ⌘Z 가 다시 그려 그대로)
        rebindMsgList();
      });
    });
    // 별점 점수 — 0~5
    propPanel.querySelectorAll('.chb-stars-num').forEach(inp => {
      const apply = e => {
        const i = parseInt(inp.dataset.idx);
        const n = Math.max(0, Math.min(5, parseInt(e.target.value) || 0));
        messages[i].stars = n;
        block.dataset.messages = JSON.stringify(messages);
        const pv = propPanel.querySelector(`.chb-stars-preview[data-idx="${i}"]`);
        if (pv) pv.textContent = '★'.repeat(n) + '☆'.repeat(5 - n);
        rerender();
      };
      inp.addEventListener('input', apply);
      inp.addEventListener('change', () => window.pushHistory?.('별점'));
    });
    // 프로필 이름 input
    propPanel.querySelectorAll('.chb-profile-name-input').forEach(inp => {
      inp.addEventListener('input', e => {
        const i = parseInt(inp.dataset.idx);
        messages[i].profileName = e.target.value;
        block.dataset.messages = JSON.stringify(messages);
        rerender();
      });
      inp.addEventListener('change', () => window.pushHistory?.());
    });
    // 프로필 이미지 — thumb 클릭 시 file input 트리거
    propPanel.querySelectorAll('.chb-profile-thumb').forEach(th => {
      th.addEventListener('click', () => {
        const i = parseInt(th.dataset.idx);
        const fileInput = propPanel.querySelector(`.chb-profile-file[data-idx="${i}"]`);
        fileInput?.click();
      });
    });
    propPanel.querySelectorAll('.chb-profile-file').forEach(fi => {
      fi.addEventListener('change', e => {
        const i = parseInt(fi.dataset.idx);
        const file = e.target.files?.[0];
        if (!file || !file.type.startsWith('image/')) return;
        const msg = messages[i];
        const list = propPanel.querySelector('#chb-msg-list');
        const reader = new FileReader();
        reader.onload = async (ev) => { /* BIG-IMAGE-INSERT-RENDERER-OOM-01 — 프로필은 말풍선마다 복사돼 data URL 두어 장이면 렌더러가 죽는다(13MB 2장 V8 OOM). */
          const src = await window.grdAssetSrcFor(block, ev.target.result);
          if (!src) return;
          /* 기다리는 사이 말풍선이 지워지거나 패널이 다시 그려졌을 수 있다 — 잡아 둔 배열로 쓰면 그 사이 편집을 덮는다. 정본(dataset)을 다시 읽는다. */
          if (propPanel.contains(document.activeElement)) document.activeElement.blur();   // 쓰던 칸을 먼저 확정 — 패널을 다시 그릴 때 나는 change 가 옛 배열로 덮는다
          const samePanel = propPanel.querySelector('#chb-msg-list') === list;
          const k = samePanel ? messages.indexOf(msg) : i;   // shortcut: 다시 그린 패널에서 앞 말풍선까지 지우면 번호가 밀린다, 말풍선에 id 가 생기면 그걸로
          const cur = JSON.parse(block.dataset.messages || '[]');
          if (!cur[k]) { window.showToast?.('⚠️ 말풍선이 지워져 프로필 이미지를 넣지 못했습니다'); return; }
          cur[k].profileImg = src;
          block.dataset.messages = JSON.stringify(cur);
          rerender();
          window.pushHistory?.('프로필 이미지');   // 미카사 F6-2 — push-after = 다시 그린 «뒤»(앞이면 칸 = 새 키 + 옛 그림 → ⌘Z 가 다시 그려 그대로)
          if (samePanel) { cur.forEach((m, j) => { messages[j] = Object.assign(messages[j] || {}, m); }); messages.length = cur.length; rebindMsgList(); }   // 객체를 바꾸지 않는다 — 함께 기다리는 다른 말풍선의 indexOf 가 -1 이 된다
          else if (block.classList.contains('selected')) window.showChatProperties(block);   // 새 패널의 배열은 이 그림을 모른다
        };
        reader.readAsDataURL(file);
      });
    });
  }
  bindMsgEvents();

  // ─── 대화 추가 ───────────────────────────────────────────────
  propPanel.querySelector('#chb-add-msg').addEventListener('click', () => {
    expandSection('content');   // 새 항목은 Content 절에 생긴다 — 접혀 있으면 펼쳐 보인다(U5 · 틀 expandSection)
    const lastAlign = messages.length ? messages[messages.length - 1].align : 'left';
    messages.push({ text: '새 대화', align: lastAlign === 'left' ? 'right' : 'left' });
    block.dataset.messages = JSON.stringify(messages);
    rerender();
    window.pushHistory?.();
    rebindMsgList();
  });

  // ★BT2 — 고른 메시지/줄의 줄바·줄 꾸미기·Typography (버블과 «같은» 함수, js/blocks/line-host.js)
  window.lnAugmentChatPanel?.(block);
  wireFloatToggle({ block, buttonId: 'chb-float-toggle', rerender: () => { showChatProperties(block); window.showHandlesFor?.(block); } });   // 234 IAL
  wireFloatPosition({ block, xId: 'chb-x-number', yId: 'chb-y-number' });
}

window.showChatProperties = showChatProperties;

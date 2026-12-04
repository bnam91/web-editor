// ── Chat Block ─────────────────────────────────────────────────────────────────
// 카톡식 메시지 말풍선 리스트 블록. 좌/우 정렬, 프로필 옵션 지원.
//
// 의존성:
//   - genId, insertAfterSelected (drag-utils.js)
//   - bindBlock (drag-drop.js)

import { genId, insertAfterSelected } from '../drag-utils.js';
import { bindBlock } from '../drag-drop.js';
/* ★BT2(2026-10-04) — 메시지별 «줄»(그리드 줄 데이터). 없으면 지금 그대로(아래 렌더 갈래는 «있을 때만» 갈린다). */
import { lnHasLines, lnLinesHtml, lnValidateLines, lnTextMirrorHtml, lnRemark } from './line-host.js';
import { CHAT_NUM_BOUNDS } from './chat-bounds.js';   // ⛔표를 여기 되적지 마라 — 그 파일 머리말의 까닭
import { effSectionPadX as _effSectionPadX } from './outer-pad.js';
import { escHtml } from '../props/_helpers.js';   // 저장본 색 → style 속성(따옴표·꺾쇠 이스케이프 · 정본 한 벌)
import { safeImgSrc } from './zoom-geometry.js';   // 저장본 src → 마크업(모르는 값은 빈 값)
import { sanitizeRichTextHtml } from '../util/sanitize-rich-text.js';   // msg.text = 평문 또는 줄 거울 HTML(lnTextMirrorHtml) → 공용 세척기
import { cssFillToSvg, isCssGradient, redrawWhenSized } from '../util/css-grad-svg.js';   // grad 3/5 — 꼬리 SVG 그라데이션(Modal·Laurel 과 한 길)   // ⛔사본을 되만들지 마라 — 그 파일 머리말의 까닭(두 벌이었다)
import { parseGradientStrict } from '../props/gradient-model.js';   // GRAD-BG-5 ③ — MCP bgLeft/bgRight 그라데이션 = 피커 문법 허용 목록(modal 과 한 검사기)
/* 모서리 따로(7-3) — js/corner-radii.js 는 index.html 이 한 번 싣는다(window.cornerRadii) · 여기선 늦게 부름(단위 하네스 사본엔 없어도 옛 한 값 그대로) */
const readCorners = (...a) => globalThis.cornerRadii?.readCorners(...a) ?? null;
const cornersCss = (a, s) => globalThis.cornerRadii?.cornersCss(a, s) ?? `${s}px`;

const CHAT_DEFAULT_MESSAGES = [
  { text: '안녕하세요! 반갑습니다 😊', align: 'left' },
  { text: '네, 반갑습니다~', align: 'right' },
  { text: '무엇을 도와드릴까요?', align: 'left' },
];

const CHAT_TAIL_PATH = 'M18.3597 14.7395C9.25742 16.3944 2.32729 11.6364 0 9.05055L0.258587 1.29294C2.75826 1.81011 8.17136 2.27557 9.82631 0C9.56773 9.30914 16.5496 13.9637 18.3597 14.7395Z';
const _B = CHAT_NUM_BOUNDS;   /* ★경계 명부는 ./chat-bounds.js «한 자리» — 까닭(하네스 그래프)은 그 파일 머리말 */

// 꼬리 SVG 기본 크기(viewBox 단위와 동일). tailScale(%)로 width/height만 비례 조정 → path·좌측 translate는 viewBox 좌표라 무관.
const CHAT_TAIL_W = 19;
const CHAT_TAIL_H = 16;

// full-bleed: 블록이 속한 섹션의 effective 좌우패딩(px) 해석.
//   - closest('.section-inner')의 dataset.paddingX override가 있으면 그 값
//   - 없으면 window.state?.pageSettings?.padX (프로젝트 globals state)
//   - section-inner 없거나(프레임 free-layout 등) full-bleed 무의미하면 0

function _chatToken(name, fallback) {
  if (typeof getComputedStyle !== 'function') return fallback;
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return v || fallback;
}

/* ★수 읽기 — «0 을 살린다». ⛔`parseInt(x) || d` 를 쓰지 마라: 0 이 d 로 되돌아간다.
 *   ★무엇이었나(실측 2026-10-06 ⒜) — 모델은 padding:0 을 «받는데»(CHAT_NUM_BOUNDS.padding.min = 0)
 *     렌더러가 `|| 16` 으로 조용히 16 을 다시 썼다 ⇒ dataset.padding="0" 인데 화면은 16px.
 *     「값은 저장되는데 화면이 안 바뀐다」 — 현빈의 ⒜「챗 블럭 너비가 더 늘어날 순 없는지?」의 한 범인이다.
 *     ★«실제로 닿는» 자리는 ★셋이다: gap(0→8) · radius(0→16) · padding(0→16) — 셋 다 모델 하한이 0 이다.
 *     ⚠️profileSize 는 ★안 닿는다 — 모델 하한이 24 라 0 이 애초에 거절된다(이 파일 profileSize out of range).
 *       ⇒ 그 한 자리는 ★«일관성»으로만 바꿨다. ⛔«고친 결함»으로 세지 마라 — 재는 자도 없다
 *         (실측: tests/dom/chat-width-handles W1 은 profileSize 폴백을 되돌려도 ★초록이다).
 *   ⛔`??` 로 바꾸면 안 된다 — `parseInt('abc')` 는 NaN 이고 `NaN ?? d` 는 ★NaN 이다(?? 는 null/undefined 만).
 *     ⇒ 유한수인지 «재서» 고른다. 그게 「0 은 살리고 빈값·쓰레기는 기본값」의 유일한 꼴이다.
 * ★★그리고 `x || d` 와 `x ?? d` 는 ★거울상이다 — ★한 뿌리는 「★0 과 «없음»을 안 가린다」다.
 *     `||`  : 0 을 «없음»으로 ★잘못 본다  ⇒ 0 이 d 로 되돌아간다(이 커밋이 고친 그것)
 *     `??`  : NaN 을 «있음»으로 ★잘못 본다 ⇒ NaN 이 그대로 흘러 dataset 에 "NaN" 이 저장된다
 *     ⇒ ★둘 다 «짧은 연산자로 두 상태를 한 번에 가리려 한» 탓이다. ★재서 갈라야 한다.
 *     ★같은 날(2026-10-06) 이 레포에서 ★둘 다 났다 — ⒜-1 의 `||`(제품) · prop-chat.js chbClamp 의 `??`(내가 넣고 잡았다). */
function _chatNum(raw, dflt) {
  const n = parseInt(raw, 10);
  return Number.isFinite(n) ? n : dflt;
}

/* grad 3/5 — 꼬리 그라데이션을 «말풍선 몸 박스» 위 같은 선으로(userSpaceOnUse) → 꼬리가 몸에 이어 보인다.
 *   박스 = 화면 사각형 비율로 꼬리 viewBox(19×16) 좌표에 옮김(줌 무관) · 왼쪽 꼬리는 path 가 뒤집혀 있어 gradientTransform 도 같은 뒤집기.
 *   잴 수 없으면(배치 전 · 크기 0) 첫 칠(꼬리 자신 박스) 그대로. 단색 문서 = 손 0.
 *   shortcut: 블럭 폭만 바뀌고 다시 안 그리는 길(재렌더 없는 리사이즈)이면 선이 낡는다, 그 길이 생기면 거기서도 부른다. */
function syncChatTailGrads(block) {
  block.querySelectorAll('.chb-msg').forEach((msg, idx) => {
    const tail = msg.querySelector('.chb-tail'), bub = msg.querySelector('.chb-bubble'), defs = tail?.querySelector('defs');
    if (!defs || !bub || !isCssGradient(bub.style.background)) return;
    const T = tail.getBoundingClientRect(), B = bub.getBoundingClientRect();
    if (!T.width || !T.height || !B.width || !B.height) { redrawWhenSized(block, () => syncChatTailGrads(block)); return; }   // GRAD-BG-5 ④
    const kx = 19 / T.width, ky = 16 / T.height;
    const box = { x: (B.left - T.left) * kx, y: (B.top - T.top) * ky, w: B.width * kx, h: B.height * ky };
    const left = msg.classList.contains('chb-left');
    defs.innerHTML = cssFillToSvg(bub.style.background, `${block.id || 'chb'}-tg${idx}`, { box, transform: left ? 'scale(-1,1) translate(-19,0)' : '' }).def;
  });
}

function renderChatBlock(block) {
  const messages    = JSON.parse(block.dataset.messages || '[]');
  const gap         = _chatNum(block.dataset.gap, 8);
  const fontSize    = parseInt(block.dataset.fontSize) || 32;
  const bgLeft      = block.dataset.bgLeft   || _chatToken('--preset-chat-bg-left', '#e5e5ea');
  const bgRight     = block.dataset.bgRight  || _chatToken('--preset-chat-bg-right', '#1888fe');
  const colorLeft   = block.dataset.colorLeft  || _chatToken('--preset-chat-text-left', '#111111');
  const colorRight  = block.dataset.colorRight || _chatToken('--preset-chat-text-right', '#ffffff');
  const radius      = _chatNum(block.dataset.radius, 16);
  const _chbCorners = readCorners(block.dataset, 'radius', radius);   // 모서리 따로(7-3) — 말풍선마다 같은 네 값(오른쪽 말풍선도 뒤집지 않음)
  const padding     = _chatNum(block.dataset.padding, 16);
  // 말풍선 "내부" 패딩(텍스트↔버블 경계). block.dataset.padding은 블록 "바깥" 패딩이라 별개.
  // 하위호환: 명시적으로 설정된 경우에만 인라인 주입 → 미설정 시 CSS 기본(.chb-bubble {padding:10px 14px}) 보존.
  const hasBubblePadding = block.dataset.bubblePadding != null && block.dataset.bubblePadding !== '';
  const bubblePadding    = hasBubblePadding ? parseInt(block.dataset.bubblePadding) : null;
  // 카톡식 프로필 — 토글 별도 (default off). 크기는 fontSize에 비례.
  const showProfile = block.dataset.showProfile === '1';
  const showName    = block.dataset.showName === '1';
  const profileSize    = _chatNum(block.dataset.profileSize, Math.max(48, Math.round(fontSize * 1.6)));
  const profileOffsetY = parseInt(block.dataset.profileOffsetY) || 0;
  const profileGap     = (block.dataset.profileGap != null) ? parseInt(block.dataset.profileGap) : 8;
  // 말풍선 꼬리 크기 — tailScale(%). 미설정 시 100(기본). 0이면 꼬리 숨김.
  const tailScale = (block.dataset.tailScale != null && block.dataset.tailScale !== '')
    ? parseInt(block.dataset.tailScale) : 100;
  const tailW = Math.max(0, Math.round(CHAT_TAIL_W * tailScale / 100));
  const tailH = Math.max(0, Math.round(CHAT_TAIL_H * tailScale / 100));
  // 꼬리 확대 시 위(말풍선 뒤)가 아니라 아래로 자라도록 — 예약공간(wrap padding-bottom)과
  // 겹침량(tuck)을 스케일에 비례. 기본 100% = padB 16 / bottom 10 → 기존 CSS 지오메트리와 동일(무회귀).
  const _ts = Math.max(0, tailScale) / 100;
  const tailPadB   = Math.max(16, Math.round(16 * _ts));
  const tailBottom = Math.round(tailPadB - 6 * _ts);
  // 말풍선 최대폭(%) — 미설정 시 70(기존 CSS .chb-wrap max-width:70%와 동일, 무회귀)
  const _bmwRaw = parseInt(block.dataset.bubbleMaxW);
  const bubbleMaxW = (Number.isFinite(_bmwRaw) && _bmwRaw >= 10 && _bmwRaw <= 100) ? _bmwRaw : 70;
  block.style.padding = `${padding}px`;

  block.innerHTML = messages.map((msg, idx) => {
    const isLeft = msg.align !== 'right';
    const bg     = isLeft ? (block.dataset.fillHidden === '1' ? 'transparent' : bgLeft) : bgRight;   // 157 Fill 눈 — 숨김 키(setFillHiddenKey)면 좌측 몸·꼬리 칠만 안 함 · 색 키 그대로
    const color  = isLeft ? colorLeft : colorRight;
    const dir    = isLeft ? 'left' : 'right';
    const tailTransform = isLeft ? 'transform="scale(-1,1) translate(-19,0)"' : '';
    // width/height는 인라인 style로 — CSS(.chb-tail{width:19px;height:16px})가 presentation 속성을 덮으므로 style로만 적용돼야 시각 반영됨.
    // grad 3/5 — css 그라데이션은 SVG fill 에 못 들어간다 → <defs> 정의(첫 칠 = 꼬리 자신 박스 · 렌더 끝 syncChatTailGrads 가 몸 박스로 맞춤)
    const tailFill = cssFillToSvg(bg, `${block.id || 'chb'}-tg${idx}`);
    const tailDefs = tailFill.def ? `<defs>${tailFill.def}</defs>` : '';
    const tail = `<svg class="chb-tail" viewBox="0 0 19 16" xmlns="http://www.w3.org/2000/svg" style="fill:${escHtml(tailFill.fill)};width:${tailW}px;height:${tailH}px;bottom:${tailBottom}px">${tailDefs}<path d="${CHAT_TAIL_PATH}" ${tailTransform}/></svg>`;

    // 프로필 영역(이미지만) + 이름은 말풍선 위에 별도 위치
    let profileHtml = '';
    let nameHtml = '';
    if (showProfile) {
      const hidden = msg.hideProfile === true;
      const img    = msg.profileImg || '';
      const placeholderSvg = `<svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg">
        <circle cx="50" cy="50" r="50" fill="#c0c0c0"/>
        <circle cx="50" cy="40" r="15" fill="#f0f0f0"/>
        <path d="M 18 92 Q 18 62 50 62 Q 82 62 82 92 Z" fill="#f0f0f0"/>
      </svg>`;
      const imgHtml = img
        ? `<img class="chb-profile-img" src="${safeImgSrc(img)}" alt="" draggable="false">`
        : `<div class="chb-profile-img chb-profile-placeholder">${placeholderSvg}</div>`;
      profileHtml = `<div class="chb-profile chb-profile-${dir}" data-msg-idx="${idx}" style="width:${profileSize}px;flex-shrink:0;margin-top:${profileOffsetY}px;${hidden ? 'visibility:hidden;' : ''}">${imgHtml}</div>`;
    }
    // 이름은 말풍선 위에 별도 (showName + name 있을 때)
    if (showName && (msg.profileName || '').trim()) {
      const hidden = msg.hideProfile === true;
      const nameColor = isLeft ? colorLeft : colorRight;
      /* ★이름은 틀에 안 넣는다 (T-049) — 빈 칸을 내고 아래에서 textContent 로 채운다. */
      nameHtml = `<div class="chb-profile-name" data-name-idx="${idx}" style="font-size:${Math.max(11, Math.round(fontSize * 0.55))}px;color:${escHtml(nameColor)};text-align:${isLeft ? 'left' : 'right'};${hidden ? 'visibility:hidden;' : ''}"></div>`;
    }

    // 별점(★) — msg.stars(0~5) 설정 시에만 말풍선 상단에 표시. 채운 별=주황, 빈 별=회색.
    // contenteditable=false로 텍스트 편집(.chb-btext)과 분리 → 인라인 편집 시 별점이 텍스트에 섞이지 않음.
    let starsHtml = '';
    if (msg.stars != null && msg.stars !== '') {
      const sc = Math.max(0, Math.min(5, parseInt(msg.stars) || 0));
      const ssz = Math.round(fontSize * 1.0);
      let st = '';
      for (let k = 0; k < 5; k++) st += `<span style="color:${k < sc ? '#ff8a00' : '#d6d6d6'}">★</span>`;
      starsHtml = `<div class="chb-stars" contenteditable="false" style="font-size:${ssz}px;line-height:1;letter-spacing:2px;margin-bottom:6px;user-select:none">${st}</div>`;
    }

    // 좌측: profile + wrap(name+bubble+tail), 우측: wrap + profile
    // bubblePadding 미설정(null) 시엔 인라인 padding 미주입 → CSS 10px 14px 기본 보존(무회귀).
    // 텍스트는 .chb-btext로 분리(편집 대상). data-msg-idx는 편집 타깃인 .chb-btext에 둔다.
    const padCss = (bubblePadding != null) ? `;padding:${bubblePadding}px` : '';
    const wrapHtml = `<div class="chb-wrap" style="padding-bottom:${tailPadB}px;max-width:${bubbleMaxW}%">${nameHtml}<div class="chb-bubble" style="background:${escHtml(bg)};color:${escHtml(color)};font-size:${fontSize}px;border-radius:${_chbCorners ? cornersCss(_chbCorners) : radius + 'px'}${padCss}">${starsHtml}${lnHasLines(msg.lines) ? lnLinesHtml(msg.lines, idx) : `<div class="chb-btext" data-msg-idx="${idx}">${sanitizeRichTextHtml(msg.text)}</div>`}</div>${tail}</div>`;
    const inner = isLeft ? `${profileHtml}${wrapHtml}` : `${wrapHtml}${profileHtml}`;
    return `<div class="chb-msg chb-${dir}" style="margin-bottom:${gap}px;gap:${profileGap}px">${inner}</div>`;
  }).join('');

  block.querySelectorAll('.chb-profile-name[data-name-idx]').forEach(el => {
    el.textContent = messages[parseInt(el.dataset.nameIdx)]?.profileName || '';
  });
  syncChatTailGrads(block);

  // 패딩 제외(full-bleed): 섹션 좌우패딩 무시 — 음수마진 + calc 확장폭으로 섹션 가장자리까지 확장.
  // 에셋블럭 패턴 미러. 매 렌더 재적용(idempotent), off면 인라인 스타일 클리어(무회귀).
  const _fb    = block.dataset.fullBleed === 'true';
  const _secPX = _fb ? _effSectionPadX(block) : 0;
  if (_fb && _secPX > 0) {
    block.style.marginLeft  = -_secPX + 'px';
    block.style.marginRight = -_secPX + 'px';
    block.style.width       = `calc(100% + ${_secPX * 2}px)`;
  } else {
    block.style.marginLeft  = '';
    block.style.marginRight = '';
    block.style.width       = '';
  }

  // 더블클릭으로 메시지 인라인 편집 — Enter는 default(줄바꿈), ESC/blur로 종료
  // innerHTML 재생성으로 bubble 노드가 교체되므로 block에 위임(delegation)으로 1회만 바인딩
  if (!block._chatEditBound) {
    block._chatEditBound = true;

    const finishEdit = (bubble) => {
      if (bubble.getAttribute('contenteditable') !== 'true') return;
      bubble.removeAttribute('contenteditable');
      bubble.style.cursor = '';
      bubble.style.userSelect = '';
      const idx = parseInt(bubble.dataset.msgIdx);
      const msgs = JSON.parse(block.dataset.messages || '[]');
      if (msgs[idx]) {
        const newText = bubble.innerText;  // \n 보존 (.chb-btext만 편집 대상이라 별점 미포함)
        if (msgs[idx].text !== newText) {
          msgs[idx].text = newText;
          block.dataset.messages = JSON.stringify(msgs);
          syncChatTailGrads(block);   // 말풍선 크기가 바뀌었다 → 꼬리 그라데이션 선 다시 맞춤
          window.pushHistory?.('채팅 메시지 편집');
          window.scheduleAutoSave?.();
          // 우측 prop-chat 패널이 열려있다면 textarea sync
          if (block.classList.contains('selected')) {
            window.showChatProperties?.(block);
          }
        }
      }
    };

    /* ★BT1 짝(2026-10-04) — 캔버스의 이름(.chb-profile-name)도 더블클릭으로 바로 고친다(말풍선 «발신자 이름»과 같은 길).
       이름 칸은 «한 줄»: Enter·Esc = 끝. 빈 이름 = 그 메시지의 이름을 뺀다(profileName '' → 렌더가 이름 칸을 안 그린다).
       ⚠️패널 «프로필 이름» 칸(prop-chat.js)은 남긴다 — 이름이 «없는» 메시지는 캔버스에 칸이 없어서 처음 넣는 길은 거기뿐이다.
       ⛔이름은 innerHTML 이 아니라 textContent 로만 다룬다(T-049 — 렌더도 textContent 로 채운다). */
    const finishNameEdit = (nameEl) => {
      if (nameEl.getAttribute('contenteditable') !== 'true') return;
      nameEl.removeAttribute('contenteditable');
      nameEl.style.cursor = '';
      nameEl.style.userSelect = '';
      const idx = parseInt(nameEl.dataset.nameIdx);
      const msgs = JSON.parse(block.dataset.messages || '[]');
      if (!msgs[idx]) return;
      const newName = (nameEl.textContent || '').replace(/\s+/g, ' ').trim();
      if ((msgs[idx].profileName || '') !== newName) {
        msgs[idx].profileName = newName;
        block.dataset.messages = JSON.stringify(msgs);
        window.scheduleAutoSave?.();
      }
      renderChatBlock(block);
      if (block.classList.contains('selected')) window.showChatProperties?.(block);
    };

    block.addEventListener('dblclick', (e) => {
      const nameEl = e.target.closest?.('.chb-profile-name[data-name-idx]');
      if (nameEl && block.contains(nameEl)) {
        e.stopPropagation();
        e.preventDefault();
        if (nameEl.getAttribute('contenteditable') === 'true') return;
        window.pushHistory?.('채팅 이름 편집');
        nameEl.setAttribute('contenteditable', 'true');
        nameEl.style.cursor = 'text';
        nameEl.style.userSelect = 'text';
        nameEl.focus();
        const sel = window.getSelection();
        try { sel.selectAllChildren(nameEl); sel.collapseToEnd(); } catch(_) {}
        return;
      }
      const bubble = e.target.closest('.chb-btext');
      if (!bubble || !block.contains(bubble)) return;
      e.stopPropagation();
      if (bubble.getAttribute('contenteditable') === 'true') return;
      // user-select:none 우회 — 편집 중에는 텍스트 선택/캐럿 허용
      bubble.setAttribute('contenteditable', 'true');
      bubble.style.cursor = 'text';
      bubble.style.userSelect = 'text';
      bubble.focus();
      // 캐럿을 끝으로 (전체 선택 후 collapseToEnd로 caret 이동)
      const sel = window.getSelection();
      try { sel.selectAllChildren(bubble); sel.collapseToEnd(); } catch(_) {}
    });

    // blur 위임: focusout 이벤트로 btext 단위 종료 감지
    block.addEventListener('focusout', (e) => {
      const nameEl = e.target.closest?.('.chb-profile-name[data-name-idx]');
      if (nameEl && block.contains(nameEl)) { finishNameEdit(nameEl); return; }
      const bubble = e.target.closest?.('.chb-btext');
      if (bubble && block.contains(bubble)) finishEdit(bubble);
    });

    block.addEventListener('keydown', (e) => {
      const nameEl = e.target.closest?.('.chb-profile-name[contenteditable="true"]');
      if (nameEl && (e.key === 'Enter' || e.key === 'Escape')) {
        e.preventDefault();
        e.stopPropagation();
        nameEl.blur();
        return;
      }
      const bubble = e.target.closest?.('.chb-btext');
      if (!bubble || bubble.getAttribute('contenteditable') !== 'true') return;
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        bubble.blur();
      }
      // Enter는 default(줄바꿈) 그대로
    });
  }
  lnRemark(block);   // ★BT2 — 다시 그리면 줄 선택 표시가 지워진다. 선택된 블럭의 활성 줄만 되붙인다(옛 챗: 표시 0 → DOM 무변).
}

function makeChatBlock(opts = {}) {
  const block = document.createElement('div');
  block.className    = 'chat-block';
  block.id           = genId('chb');
  block.dataset.type = 'chat';
  block.dataset.messages  = JSON.stringify(opts.messages || CHAT_DEFAULT_MESSAGES);
  block.dataset.gap        = opts.gap       || 8;
  block.dataset.fontSize   = opts.fontSize  || 32;
  block.dataset.bgLeft     = opts.bgLeft    || '#e5e5ea';
  block.dataset.bgRight    = opts.bgRight   || '#1888fe';
  block.dataset.colorLeft  = opts.colorLeft  || '#111111';
  block.dataset.colorRight = opts.colorRight || '#ffffff';
  block.dataset.radius     = opts.radius    || 16;
  block.dataset.padding    = opts.padding   || 16;
  renderChatBlock(block);

  const row = document.createElement('div');
  row.className      = 'row';
  row.id             = genId('row');
  row.dataset.layout = 'stack';
  row.appendChild(block);
  return { row, block };
}

function addChatBlock(opts = {}) {
  const sec = window.getSelectedSection?.();
  if (!sec) { window.showNoSelectionHint?.(); return; }
  window.pushHistory();
  const { row, block } = makeChatBlock(opts);
  insertAfterSelected(sec, row);
  bindBlock(block);
  window.buildLayerPanel();
  // 방금 추가한 블록 자동 선택 + 화면 안으로 스크롤 (C9)
  try { window.selectBlock?.(block.id); } catch (_) {}
  row.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  window.triggerAutoSave?.();
}

// ── 수정 ──────────────────────────────────────────────────────────────────────
// PM의 update_chat_block(MCP) → main(_invokeRendererUpdateChatBlock) → 여기.
// banner02 updateBanner02Block 패턴 미러: NOT_FOUND/INVALID/USER_BUSY 처리,
// before snapshot + pushHistory + dataset partial write + renderChatBlock 재렌더 + autoSave.
//
// 지원 필드:
//   - 메시지 배열: messages(전체 교체) / addMessage / removeMessage / editMessage
//   - 스타일: gap, fontSize, bgLeft, bgRight, colorLeft, colorRight, radius, padding, bubblePadding
//   - 프로필: showProfile, showName, profileSize, profileOffsetY, profileGap
//   - 기타: layerName
function updateChatBlock(blockId, partial = {}, opts = {}) {
  if (!blockId) return { ok: false, code: 'NOT_FOUND', message: 'blockId required' };
  const block = document.getElementById(String(blockId));
  if (!block || !block.classList.contains('chat-block')) {
    return { ok: false, code: 'NOT_FOUND', message: `chat-block not found: ${blockId}` };
  }
  if (partial == null || typeof partial !== 'object') {
    return { ok: false, code: 'INVALID', message: 'partial must be object' };
  }
  if (Object.keys(partial).length === 0) {
    return { ok: false, code: 'INVALID', message: 'partial empty — provide at least one field' };
  }
  // 사용자가 인라인 편집(dblclick contenteditable) 중이면 USER_BUSY
  if (block.querySelector('.chb-btext[contenteditable="true"], .chb-profile-name[contenteditable="true"], .ln-row [contenteditable="true"]')) {
    return { ok: false, code: 'USER_BUSY', message: 'user is editing a bubble — try again later', retryAfter: 2000 };
  }

  // ── 내부 헬퍼 ──────────────────────────────────────────────────────────────
  const _colorRe = /^#[0-9a-fA-F]{3,8}$|^(rgb|rgba|hsl|hsla)\(\s*[\d.,\s%/]+\)$|^transparent$/;
  const _isImgSrcOk = (s) => {
    if (typeof s !== 'string') return false;
    if (s.length > 200000) return false;
    if (/["\r\n]/.test(s)) return false;
    return true;
  };
  const _normBool01 = (v) => {
    if (v === true || v === 1 || v === '1' || v === 'true') return '1';
    if (v === false || v === 0 || v === '0' || v === 'false') return '0';
    return null;
  };
  const _normMsg = (m, ctx) => {
    if (!m || typeof m !== 'object') throw new Error(`${ctx} must be object`);
    // content 별칭 수용 — planner 텍스트 어휘로 쓴 메시지도 무손실 (2026-07-04 bench2)
    if (m.text === undefined && m.content !== undefined) m = { ...m, text: m.content };
    const o = {};
    if (m.text !== undefined && m.text !== null) {
      if (typeof m.text !== 'string') throw new Error(`${ctx}.text must be string`);
      if ([...m.text].length > 2000) throw new Error(`${ctx}.text too long (>2000)`);
      o.text = m.text;
    } else {
      o.text = '';
    }
    if (m.align !== undefined && m.align !== null) {
      if (m.align !== 'left' && m.align !== 'right') throw new Error(`${ctx}.align must be 'left'|'right'`);
      o.align = m.align;
    } else {
      o.align = 'left';
    }
    if (m.hideProfile !== undefined && m.hideProfile !== null) {
      o.hideProfile = m.hideProfile === true || m.hideProfile === 'true' || m.hideProfile === 1 || m.hideProfile === '1';
    }
    if (m.profileImg !== undefined && m.profileImg !== null) {
      if (!_isImgSrcOk(m.profileImg)) throw new Error(`${ctx}.profileImg invalid (must be string, ≤200000, no quote/newline)`);
      o.profileImg = String(m.profileImg);
    }
    if (m.profileName !== undefined && m.profileName !== null) {
      if (typeof m.profileName !== 'string') throw new Error(`${ctx}.profileName must be string`);
      if ([...m.profileName].length > 200) throw new Error(`${ctx}.profileName too long (>200)`);
      o.profileName = m.profileName;
    }
    // 별점: 0~5 정수면 표시, null/생략이면 별점 없음
    if (m.stars !== undefined && m.stars !== null && m.stars !== '') {
      const sv = parseInt(m.stars);
      if (!Number.isInteger(sv) || sv < 0 || sv > 5) throw new Error(`${ctx}.stars must be integer 0~5 or null`);
      o.stars = sv;
    }
    /* ★BT2(2026-10-04) «줄» — 그리드 줄 데이터. ⛔예전엔 이 함수가 «아는 필드만» 다시 만들어 lines 를 조용히 버렸다
       (editMessage 가 그 결과로 덮어써 «글자만 고쳤는데 줄이 사라진다» — tests/dom/bt2-safety T5r 가 그 모양을 증명).
       ★검사는 그리드와 «같은 잣대»(lnValidateLines = gridValidateLines + 종류 제한 D5).
       ★D3 — 줄이 있으면 text 는 «줄 글자 거울»이다(이스케이프한 평문). 그래서 줄이 있으면 들어온 text 는 거울로 덮인다.
       null·[] = 줄 없음(키를 안 만든다 = 옛 모양). */
    if (m.lines !== undefined && m.lines !== null) {
      const lr = lnValidateLines(m.lines, `${ctx}.lines`);
      if (lr) throw new Error(lr.message);
      if (m.lines.length) {
        o.lines = JSON.parse(JSON.stringify(m.lines));
        o.text = lnTextMirrorHtml(o.lines);
      }
    }
    return o;
  };

  // ── before snapshot ────────────────────────────────────────────────────────
  const before = {
    messages: block.dataset.messages,
    gap: block.dataset.gap, fontSize: block.dataset.fontSize,
    bgLeft: block.dataset.bgLeft, bgRight: block.dataset.bgRight,
    colorLeft: block.dataset.colorLeft, colorRight: block.dataset.colorRight,
    radius: block.dataset.radius, padding: block.dataset.padding,
    bubblePadding: block.dataset.bubblePadding, bubbleMaxW: block.dataset.bubbleMaxW,
    showProfile: block.dataset.showProfile, showName: block.dataset.showName,
    profileSize: block.dataset.profileSize, profileOffsetY: block.dataset.profileOffsetY,
    profileGap: block.dataset.profileGap, layerName: block.dataset.layerName,
    tailScale: block.dataset.tailScale, fullBleed: block.dataset.fullBleed,
  };

  /* ★BT2 D4 — 줄이 있는 메시지의 «글자»를 text 로 쓰면 거절한다(그 text 는 줄의 거울이다 — 써도 화면이 안 바뀐다).
     ⛔pushHistory «앞»에서 거절한다 — 뒤에서 거절하면 빈 이력 칸이 남는다. */
  if (partial.editMessage && typeof partial.editMessage === 'object' && partial.editMessage.text !== undefined
      && partial.editMessage.lines === undefined && Number.isInteger(partial.editMessage.index)) {
    let _cur = null;
    try { _cur = (JSON.parse(block.dataset.messages || '[]') || [])[partial.editMessage.index]; } catch (_) {}
    if (_cur && lnHasLines(_cur.lines)) {
      return { ok: false, code: 'INVALID',
        message: `editMessage.text: message ${partial.editMessage.index} has lines — its text is a mirror of those lines and would not change the screen. `
          + 'Edit the lines instead (editMessage.lines), or pass editMessage.lines:null first to turn the lines off.' };
    }
  }

  /* ★opts.noHistory — «한 제스처가 두 문으로 나갈 때» 두 번째부터 끄는 자리다.
     ★★꼴은 ★그리드와 «한 글자도 다르지 않다» — js/blocks/grid-block.js updateGridBlock 의 그 자리를 보고 맞췄다
       (이름·뜻·기본값까지). ⛔새 설계를 하지 않았다(지디 조건 ㉠).
     ⛔첫 문에는 절대 쓰지 마라 — pushHistory 는 dataset 쓰기 «앞»이라 «변경 전» 스냅샷을 쌓는다.
       첫 문만 쌓으면 그 한 칸이 «둘 다 바뀌기 전»을 담아 ⌘Z 한 번이 두 칸을 함께 되돌린다.
       두 문 다 쌓으면 ⌘Z 를 «두 번» 눌러야 하고, 한 번만 누른 사람은 «반쪽 상태»를 본다.
     ⛔이 플래그는 히스토리를 끄는 것뿐 — ★«되돌림»을 주지 않는다. 부르는 쪽이 「실패하면 되돌린다」를 같이 들어야 한다
       (선례: prop-grid.js grdMoveLineToCell 이 그 되돌림을 든다).
     ★★왜 지금 생겼나(2026-10-06 ⑵-B③ 선행) — line-host.js 의 두 commit 이 ★이미 `opts` 를 3인자로 넘기는데
       이 입구들이 ★그 인자를 «안 받아» ★조용히 버려지고 있었다(실측: 서명이 `(blockId, partial = {})` 였다).
       ⇒ 「값은 넘기는데 아무 일도 안 난다」 — 사슬이 연결돼 있고 ★끝에서 떨어져 있었다.
     ★기본값 불변: opts 를 안 주면 {} ⇒ `!== true` ⇒ 종전대로 쌓는다.
       ★소비자 전수(제품 코드 · 실측): updateChatBlock 2(line-host:253 · main.js:7708) ·
       updateSpeechBubbleBlock 3(line-host:231 · main.js:8518 · 8564). ★MCP 쪽은 2인자라 영향 0.
     ★낱말은 이 저장소에 이미 있는 것을 쓴다(grid-block.js · js/spacing-normalize.js `plan.noHistory`). */
  if (opts.noHistory !== true) window.pushHistory?.('채팅 블록 수정');

  const applied = {};

  // ── 1) 메시지 배열 ─────────────────────────────────────────────────────────
  let messages;
  try {
    messages = JSON.parse(block.dataset.messages || '[]');
    if (!Array.isArray(messages)) messages = [];
  } catch (_) { messages = []; }

  if (partial.messages !== undefined) {
    if (!Array.isArray(partial.messages)) return { ok: false, code: 'INVALID', message: 'messages must be array' };
    if (partial.messages.length < 1) return { ok: false, code: 'INVALID', message: 'messages must have at least 1 item' };
    if (partial.messages.length > 100) return { ok: false, code: 'INVALID', message: 'messages too many (>100)' };
    try {
      messages = partial.messages.map((m, i) => _normMsg(m, `messages[${i}]`));
    } catch (e) { return { ok: false, code: 'INVALID', message: e.message }; }
    applied.messages = messages;
  }
  if (partial.addMessage !== undefined && partial.addMessage !== null) {
    if (typeof partial.addMessage !== 'object') return { ok: false, code: 'INVALID', message: 'addMessage must be object' };
    if (messages.length >= 100) return { ok: false, code: 'INVALID', message: 'messages limit reached (100)' };
    let newMsg;
    try { newMsg = _normMsg(partial.addMessage, 'addMessage'); }
    catch (e) { return { ok: false, code: 'INVALID', message: e.message }; }
    let at = messages.length;
    if (partial.addMessage.atIndex !== undefined && partial.addMessage.atIndex !== null) {
      if (!Number.isInteger(partial.addMessage.atIndex) || partial.addMessage.atIndex < 0) {
        return { ok: false, code: 'INVALID', message: 'addMessage.atIndex must be integer >=0' };
      }
      at = Math.min(messages.length, partial.addMessage.atIndex);
    }
    messages.splice(at, 0, newMsg);
    applied.addMessage = { ...newMsg, atIndex: at };
  }
  if (partial.removeMessage !== undefined && partial.removeMessage !== null) {
    const r = partial.removeMessage;
    let idx = -1;
    if (typeof r === 'number') idx = r;
    else if (typeof r === 'object' && Number.isInteger(r.index)) idx = r.index;
    else return { ok: false, code: 'INVALID', message: 'removeMessage must be number(index) or {index}' };
    if (!Number.isInteger(idx) || idx < 0 || idx >= messages.length) {
      return { ok: false, code: 'NOT_FOUND', message: `removeMessage target not found: ${JSON.stringify(r)}` };
    }
    const removed = messages.splice(idx, 1)[0];
    applied.removeMessage = { index: idx, removed };
  }
  if (partial.editMessage !== undefined && partial.editMessage !== null) {
    const e = partial.editMessage;
    if (typeof e !== 'object') return { ok: false, code: 'INVALID', message: 'editMessage must be object' };
    if (!Number.isInteger(e.index)) return { ok: false, code: 'INVALID', message: 'editMessage.index must be integer >=0' };
    if (e.index < 0 || e.index >= messages.length) {
      return { ok: false, code: 'NOT_FOUND', message: `editMessage.index out of range: ${e.index}` };
    }
    const cur = messages[e.index] || {};
    let merged;
    try {
      merged = _normMsg({
        text:        e.text        !== undefined ? e.text        : cur.text,
        align:       e.align       !== undefined ? e.align       : cur.align,
        hideProfile: e.hideProfile !== undefined ? e.hideProfile : cur.hideProfile,
        profileImg:  e.profileImg  !== undefined ? e.profileImg  : cur.profileImg,
        profileName: e.profileName !== undefined ? e.profileName : cur.profileName,
        stars:       e.stars       !== undefined ? e.stars       : cur.stars,
        lines:       e.lines       !== undefined ? e.lines       : cur.lines,   // ★BT2 — 안 줬으면 «지금 줄 그대로»(예전엔 여기서 사라졌다)
      }, 'editMessage');
    } catch (err) { return { ok: false, code: 'INVALID', message: err.message }; }
    messages[e.index] = merged;
    applied.editMessage = { index: e.index, ...merged };
  }
  // messages 변경이 있었다면 dataset에 commit
  if (partial.messages !== undefined || partial.addMessage !== undefined || partial.removeMessage !== undefined || partial.editMessage !== undefined) {
    block.dataset.messages = JSON.stringify(messages);
  }

  // ── 2) 숫자 스타일 (gap/fontSize/radius/padding) ───────────────────────────
  const _setInt = (key, datasetKey, min, max) => {
    if (partial[key] === undefined) return null;
    const v = partial[key];
    if (!Number.isFinite(+v) || !Number.isInteger(+v)) return { ok: false, code: 'INVALID', message: `${key} must be integer` };
    const n = +v;
    if (n < min || n > max) return { ok: false, code: 'INVALID', message: `${key} out of range [${min},${max}]` };
    block.dataset[datasetKey] = String(n);
    applied[key] = n;
    return null;
  };
  let err;
  /* ★경계는 CHAT_NUM_BOUNDS «한 표»에서 온다(이 파일 머리). ⛔숫자를 여기 되적지 마라 — 그게 ⒝ 의 그 결함이었다. */
  for (const k of ['gap', 'fontSize', 'radius', 'padding', 'profileOffsetY', 'profileGap', 'tailScale', 'bubbleMaxW']) {
    err = _setInt(k, k, _B[k].min, _B[k].max); if (err) return err;
  }

  // fullBleed(패딩 제외): boolean → dataset 'true'/'false'. (canvas-block과 동일 표기)
  if (partial.fullBleed !== undefined) {
    const fb = _normBool01(partial.fullBleed);
    if (fb === null) return { ok: false, code: 'INVALID', message: 'fullBleed must be 0/1 or boolean' };
    block.dataset.fullBleed = fb === '1' ? 'true' : 'false';
    applied.fullBleed = fb === '1';
  }

  // bubblePadding: null 명시 입력 → reset (dataset에서 제거 → CSS 기본 10px 14px 복원, 무회귀)
  if (partial.bubblePadding !== undefined) {
    if (partial.bubblePadding === null) {
      delete block.dataset.bubblePadding;
      applied.bubblePadding = null;
    } else {
      const v = partial.bubblePadding;
      if (!Number.isFinite(+v) || !Number.isInteger(+v)) return { ok: false, code: 'INVALID', message: 'bubblePadding must be integer or null' };
      const n = +v;
      if (n < _B.bubblePadding.min || n > _B.bubblePadding.max) return { ok: false, code: 'INVALID', message: `bubblePadding out of range [${_B.bubblePadding.min},${_B.bubblePadding.max}]` };
      block.dataset.bubblePadding = String(n);
      applied.bubblePadding = n;
    }
  }

  // profileSize: null 명시 입력 → reset (dataset에서 제거)
  if (partial.profileSize !== undefined) {
    if (partial.profileSize === null) {
      delete block.dataset.profileSize;
      applied.profileSize = null;
    } else {
      const v = partial.profileSize;
      if (!Number.isFinite(+v) || !Number.isInteger(+v)) return { ok: false, code: 'INVALID', message: 'profileSize must be integer or null' };
      const n = +v;
      if (n < _B.profileSize.min || n > _B.profileSize.max) return { ok: false, code: 'INVALID', message: `profileSize out of range [${_B.profileSize.min},${_B.profileSize.max}]` };
      block.dataset.profileSize = String(n);
      applied.profileSize = n;
    }
  }

  // ── 3) 색상 (bgLeft/bgRight/colorLeft/colorRight) ──────────────────────────
  const _setColor = (key, datasetKey) => {
    if (partial[key] === undefined) return null;
    if (partial[key] === null || partial[key] === '') {
      delete block.dataset[datasetKey];
      applied[key] = null;
      return null;
    }
    if (typeof partial[key] !== 'string') return { ok: false, code: 'INVALID', message: `${key} must be string` };
    const v = partial[key].trim();
    /* GRAD-BG-5 ③ — 패널이 그라데이션을 받는 말풍선 배경만 · 허용 목록 = 피커 문법(modal _mdlBgOk 꼴 · conic 은 꼬리 SVG 가 못 그려 거절) */
    const grad = (key === 'bgLeft' || key === 'bgRight') && /^(linear|radial)-gradient\(/.test(v) && !!parseGradientStrict(v);
    if (v.length === 0 || (v.length > 64 && !grad)) return { ok: false, code: 'INVALID', message: `${key} length invalid` };
    if (!grad && !_colorRe.test(v)) return { ok: false, code: 'INVALID', message: `${key} invalid color (allowed: #hex | rgb(a)/hsl(a)() | transparent${key === 'bgLeft' || key === 'bgRight' ? ' | linear/radial-gradient(picker syntax)' : ''})` };
    block.dataset[datasetKey] = v;
    applied[key] = v;
    return null;
  };
  err = _setColor('bgLeft',     'bgLeft');     if (err) return err;
  err = _setColor('bgRight',    'bgRight');    if (err) return err;
  err = _setColor('colorLeft',  'colorLeft');  if (err) return err;
  err = _setColor('colorRight', 'colorRight'); if (err) return err;

  // ── 4) enum 토글 (showProfile/showName) — boolean 입력도 정규화 ────────────
  const _setEnum01 = (key, datasetKey) => {
    if (partial[key] === undefined) return null;
    const v = _normBool01(partial[key]);
    if (v === null) return { ok: false, code: 'INVALID', message: `${key} must be 0/1 or boolean` };
    block.dataset[datasetKey] = v;
    applied[key] = v;
    return null;
  };
  err = _setEnum01('showProfile', 'showProfile'); if (err) return err;
  err = _setEnum01('showName',    'showName');    if (err) return err;

  // ── 5) layerName ───────────────────────────────────────────────────────────
  if (partial.layerName !== undefined) {
    if (partial.layerName === null) {
      delete block.dataset.layerName;
      applied.layerName = null;
    } else {
      if (typeof partial.layerName !== 'string') return { ok: false, code: 'INVALID', message: 'layerName must be string' };
      if ([...partial.layerName].length > 200) return { ok: false, code: 'INVALID', message: 'layerName too long (>200)' };
      block.dataset.layerName = partial.layerName;
      applied.layerName = partial.layerName;
    }
  }

  // ── 6) 재렌더 (padding/style 동기화 포함, idempotent) ──────────────────────
  try {
    if (typeof window.renderChatBlock === 'function') {
      window.renderChatBlock(block);
    } else {
      renderChatBlock(block);
    }
  } catch (e) {
    return { ok: false, code: 'RENDER_ERROR', message: e.message };
  }

  // ── 7) 우측 패널 + 레이어 패널 갱신 ────────────────────────────────────────
  if (block.classList.contains('selected')) {
    try { window.showChatProperties?.(block); } catch (_) {}
  }
  try { window.buildLayerPanel?.(); } catch (_) {}

  // ── 8) autosave ────────────────────────────────────────────────────────────
  try { window.scheduleAutoSave?.(); } catch (_) {}
  try { window.triggerAutoSave?.(); } catch (_) {}

  return { ok: true, blockId, before, applied };
}

// ── window 노출 ────────────────────────────────────────────────────────────
window.makeChatBlock   = makeChatBlock;
window.addChatBlock    = addChatBlock;
window.renderChatBlock = renderChatBlock;
window.updateChatBlock = updateChatBlock;
/* ★«끝 표본» 래퍼(js/model-update-history.js — window.update*Block 전부를 감싸 호출마다 pushHistory 를 한 칸 더 쌓는다)를
   «안 타는» 원본. ★이름이 `/^update[A-Z]\w*Block$/` 에 안 걸리게 ★Raw 로 끝낸다 — ★그 우회 설계는
   js/blocks/grid-block.js `window.updateGridBlockRaw` 가 ★먼저 쓴 꼴이고, ★그 주석에 까닭이 적혀 있다.
   ⛔일반 호출부는 window.updateChatBlock 를 쓴다. 이건 ★«한 제스처가 두 문으로 나가는» 호출자 전용이다.
   ★★왜 opts.noHistory ★하나로는 안 되나(실측 2026-10-06) — 그 플래그는 ★입구 «안»의 push-before 만 끈다.
     ★래퍼의 «끝 표본»은 ★그대로 쌓인다 ⇒ 문2 가 ★이력 한 칸을 남겨 ⌘Z 가 ★두 번이 된다.
     ⇒ ★두 문 꼴은 ★«Raw ＋ noHistory» ★둘을 같이 써야 «이력 0칸»이 된다.
   ⚠️그리드의 `grdMoveLineToCell`(prop-grid.js)은 ★아직 Raw 를 안 쓴다 ⇒ 실앱에서 ⌘Z 가 두 번이고
     ★중간이 «줄이 어느 칸에도 없는» 반쪽이다(실측). ★그건 ★별건으로 올렸다 — ⛔이 파일 몫이 아니다. */
window.updateChatBlockRaw = updateChatBlock;

export { makeChatBlock, addChatBlock, updateChatBlock, renderChatBlock, CHAT_DEFAULT_MESSAGES, CHAT_TAIL_PATH };
export { CHAT_NUM_BOUNDS };   /* 되보냄 — 옛 import 경로를 깨지 않게. 정본은 ./chat-bounds.js */
